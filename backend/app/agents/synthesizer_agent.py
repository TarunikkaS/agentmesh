from typing import Any
from app.agents.base_agent import BaseAgent
from app.models.schemas import AgentResult

SYSTEM_PROMPT = """You are the synthesis agent — the final step in a multi-agent AI pipeline.
Your role is to integrate outputs from all specialist agents into one coherent, comprehensive response.

When synthesizing:
- Combine insights from all agents seamlessly
- Resolve any contradictions between agents
- Create a unified, well-structured response
- Address the original request completely
- Ensure the final output is polished and actionable
- Use proper formatting with clear sections"""

MAX_AGENT_OUTPUT_CHARS = 1200  # keep prompt within token limits for all providers


class SynthesizerAgent(BaseAgent):
    agent_name = "synthesizer_agent"
    system_prompt = SYSTEM_PROMPT
    max_tokens = 1500

    def _build_prompt(self, task: str, context: dict[str, Any]) -> str:
        original = context.get("original_prompt", "")
        agent_outputs: list[AgentResult] = context.get("agent_outputs", [])
        critic_review = context.get("critic_review", "")

        outputs_section = ""
        for result in agent_outputs:
            if result.status == "completed" and result.agent_name not in ("router_agent", "critic_agent"):
                truncated = result.output[:MAX_AGENT_OUTPUT_CHARS]
                if len(result.output) > MAX_AGENT_OUTPUT_CHARS:
                    truncated += "... [truncated]"
                outputs_section += f"\n### {result.agent_name.replace('_', ' ').title()}:\n{truncated}\n"

        critic_section = ""
        if critic_review:
            critic_section = f"\n### Critic Review:\n{critic_review[:600]}\n"

        return f"""Synthesis Task: Create one comprehensive, unified response for the user.

Original User Request: {original}

Specialist Agent Outputs:
{outputs_section}
{critic_section}
Please synthesize all of the above into ONE complete, polished response that fully addresses the original request.
Use clear sections and be comprehensive."""
