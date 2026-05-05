import json
import re
import logging
from typing import Any
from app.agents.base_agent import BaseAgent
from app.models.providers.base import BaseProvider
from app.models.schemas import RouterOutput, SubTask, FallbackEventSchema

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an expert task classification and routing AI for a multi-agent system.
Analyze the user's prompt and return ONLY a valid JSON object. No markdown, no explanation, just JSON.

JSON format:
{
  "main_task": "brief description of overall goal",
  "detected_categories": ["category1", "category2"],
  "subtasks": [
    {"agent": "agent_name", "task": "specific task description", "priority": 1},
    ...
  ]
}

Available agents: research_agent, coding_agent, reasoning_agent, writer_agent
Task categories: research, coding, debugging, writing, reasoning, summarization, planning, formatting, data_analysis, presentation, report_generation

Rules:
- Always include at least one agent
- Priority starts at 1 (highest)
- Match agents to the task nature
- Return ONLY the JSON object"""


def _rule_based_router(prompt: str) -> RouterOutput:
    """Fallback rule-based routing when model output is unparseable."""
    lower = prompt.lower()
    categories = []
    subtasks = []
    priority = 1

    if any(w in lower for w in ["research", "find", "search", "what is", "explain", "overview", "history"]):
        categories.append("research")
        subtasks.append(SubTask(agent="research_agent", task=f"Research and gather information: {prompt}", priority=priority))
        priority += 1

    if any(w in lower for w in ["code", "implement", "function", "class", "program", "script", "build", "create", "develop"]):
        categories.append("coding")
        subtasks.append(SubTask(agent="coding_agent", task=f"Implement the requested code: {prompt}", priority=priority))
        priority += 1

    if any(w in lower for w in ["analyze", "compare", "evaluate", "assess", "reason", "think", "consider"]):
        categories.append("reasoning")
        subtasks.append(SubTask(agent="reasoning_agent", task=f"Analyze and reason about: {prompt}", priority=priority))
        priority += 1

    if any(w in lower for w in ["write", "draft", "compose", "report", "document", "explain", "describe"]):
        categories.append("writing")
        subtasks.append(SubTask(agent="writer_agent", task=f"Write and document: {prompt}", priority=priority))
        priority += 1

    if not subtasks:
        categories.append("reasoning")
        subtasks.append(SubTask(agent="reasoning_agent", task=prompt, priority=1))
        subtasks.append(SubTask(agent="writer_agent", task=f"Summarize and present findings for: {prompt}", priority=2))

    return RouterOutput(
        main_task=prompt[:100],
        detected_categories=list(set(categories)),
        subtasks=subtasks,
    )


class RouterAgent(BaseAgent):
    agent_name = "router_agent"
    system_prompt = SYSTEM_PROMPT

    async def route(
        self,
        prompt: str,
        fallback_log: list[FallbackEventSchema] | None = None,
    ) -> RouterOutput:
        if fallback_log is None:
            fallback_log = []

        if not self.providers:
            logger.warning("RouterAgent: no providers available, using rule-based routing")
            return _rule_based_router(prompt)

        try:
            raw_output, _, _, _ = await self._run_with_fallback(prompt, prompt, fallback_log)
            json_match = re.search(r"\{.*\}", raw_output, re.DOTALL)
            if json_match:
                data = json.loads(json_match.group())
                subtasks = [SubTask(**s) for s in data.get("subtasks", [])]
                if not subtasks:
                    raise ValueError("Empty subtasks from model")
                return RouterOutput(
                    main_task=data.get("main_task", prompt[:100]),
                    detected_categories=data.get("detected_categories", []),
                    subtasks=subtasks,
                )
        except Exception as e:
            logger.warning(f"RouterAgent model parsing failed: {e}. Falling back to rule-based routing.")

        return _rule_based_router(prompt)

    def _build_prompt(self, task: str, context: dict[str, Any]) -> str:
        return f"Classify and route this user request:\n\n{task}"
