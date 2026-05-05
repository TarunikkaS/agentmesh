import asyncio
import time
import json
import logging
from typing import Any

from app.models.schemas import (
    AgentResult,
    FallbackEventSchema,
    RouterOutput,
    TaskRunResponse,
)
from app.services.provider_router import get_providers_for_agent, get_all_available_providers
from app.agents.router_agent import RouterAgent
from app.agents.research_agent import ResearchAgent
from app.agents.coding_agent import CodingAgent
from app.agents.reasoning_agent import ReasoningAgent
from app.agents.writer_agent import WriterAgent
from app.agents.critic_agent import CriticAgent
from app.agents.synthesizer_agent import SynthesizerAgent

logger = logging.getLogger(__name__)

AGENT_CLASS_MAP = {
    "research_agent": ResearchAgent,
    "coding_agent": CodingAgent,
    "reasoning_agent": ReasoningAgent,
    "writer_agent": WriterAgent,
}


def _sse_msg(event_type: str, data: dict) -> str:
    payload = json.dumps({"event": event_type, **data})
    return f"data: {payload}\n\n"


async def run_workflow_stream(prompt: str, task_id: int, queue: asyncio.Queue) -> dict | None:
    """
    Run the full multi-agent workflow.
    Emits SSE events directly into `queue` in real-time as each agent completes.
    Returns the final result dict (or None on failure) for DB persistence.
    """
    start_time = time.time()
    fallback_log: list[FallbackEventSchema] = []
    agent_outputs: list[AgentResult] = []
    final_response_dict: dict | None = None

    async def emit(event_type: str, data: dict):
        await queue.put(_sse_msg(event_type, data))

    try:
        provider_status = await get_all_available_providers()
        available_any = any(v == "available" for v in provider_status.values())
        if not available_any:
            await emit("error", {
                "message": "No AI providers are available. Please add at least one API key to backend/.env.",
                "provider_status": provider_status,
            })
            return None

        await emit("status", {"message": "Initializing workflow...", "provider_status": provider_status})

        # === ROUTER AGENT ===
        await emit("agent_start", {"agent": "router_agent", "task": "Classifying and routing task"})
        router_providers = await get_providers_for_agent("router_agent")
        router = RouterAgent(router_providers)
        router_output: RouterOutput = await router.route(prompt, fallback_log)

        router_result = AgentResult(
            agent_name="router_agent",
            task="Classify and route the user prompt",
            provider=router_providers[0].name if router_providers else "rule-based",
            model=router_providers[0].model_name if router_providers else "rule-based",
            status="completed",
            output=json.dumps({
                "main_task": router_output.main_task,
                "detected_categories": router_output.detected_categories,
                "subtasks": [s.dict() for s in router_output.subtasks],
            }),
            latency_ms=0,
            fallback_used=False,
        )
        agent_outputs.append(router_result)

        await emit("agent_complete", {
            "agent": "router_agent",
            "result": router_result.dict(),
            "task_breakdown": router_output.dict(),
        })

        # === SPECIALIST AGENTS ===
        context: dict[str, Any] = {"original_prompt": prompt}

        for subtask in router_output.subtasks:
            agent_key = subtask.agent
            AgentClass = AGENT_CLASS_MAP.get(agent_key)
            if not AgentClass:
                logger.warning(f"Unknown agent: {agent_key}, skipping")
                await emit("agent_skipped", {"agent": agent_key, "reason": "Unknown agent type"})
                continue

            await emit("agent_start", {"agent": agent_key, "task": subtask.task})

            providers = await get_providers_for_agent(agent_key)
            agent = AgentClass(providers)
            result = await agent.run(subtask.task, context=context, fallback_log=fallback_log)
            agent_outputs.append(result)

            if result.status == "completed":
                output_key = f"{agent_key.split('_')[0]}_output"
                context[output_key] = result.output

            await emit("agent_complete", {"agent": agent_key, "result": result.dict()})

        # === CRITIC AGENT ===
        await emit("agent_start", {"agent": "critic_agent", "task": "Reviewing all agent outputs"})
        critic_providers = await get_providers_for_agent("critic_agent")
        critic = CriticAgent(critic_providers)
        critic_result = await critic.run(
            "Review and evaluate all agent outputs",
            context={**context, "agent_outputs": agent_outputs},
            fallback_log=fallback_log,
        )
        agent_outputs.append(critic_result)
        await emit("agent_complete", {"agent": "critic_agent", "result": critic_result.dict()})

        # === SYNTHESIZER AGENT ===
        await emit("agent_start", {"agent": "synthesizer_agent", "task": "Synthesizing final response"})
        synth_providers = await get_providers_for_agent("synthesizer_agent")
        synthesizer = SynthesizerAgent(synth_providers)
        final_result = await synthesizer.run(
            prompt,
            context={**context, "agent_outputs": agent_outputs, "critic_review": critic_result.output},
            fallback_log=fallback_log,
        )
        agent_outputs.append(final_result)
        await emit("agent_complete", {"agent": "synthesizer_agent", "result": final_result.dict()})

        execution_time_ms = int((time.time() - start_time) * 1000)
        models_used = list({f"{r.provider}/{r.model}" for r in agent_outputs if r.provider not in ("none", "rule-based")})

        final_response = TaskRunResponse(
            task_id=task_id,
            original_prompt=prompt,
            task_breakdown=router_output.subtasks,
            agent_outputs=agent_outputs,
            critic_review=critic_result.output,
            final_output=final_result.output,
            models_used=models_used,
            provider_status=provider_status,
            fallback_events=fallback_log,
            execution_time_ms=execution_time_ms,
            status="success" if final_result.status == "completed" else "partial",
        )

        final_response_dict = final_response.dict()
        await emit("workflow_complete", {"result": final_response_dict})
        return final_response_dict

    except Exception as e:
        logger.exception(f"Orchestrator error for task {task_id}: {e}")
        await emit("error", {"message": str(e)})
        return None
    finally:
        # Always signal the SSE consumer that the stream is done
        await queue.put(None)
