from typing import Any
from app.agents.base_agent import BaseAgent

SYSTEM_PROMPT = """You are an advanced reasoning and analysis agent. Your role is to think deeply,
compare approaches, evaluate tradeoffs, and provide insightful analysis.

When reasoning:
- Break down complex problems systematically
- Compare multiple approaches with pros/cons
- Identify key constraints and assumptions
- Provide logical, step-by-step reasoning
- Draw actionable conclusions"""


class ReasoningAgent(BaseAgent):
    agent_name = "reasoning_agent"
    system_prompt = SYSTEM_PROMPT
    max_tokens = 800

    def _build_prompt(self, task: str, context: dict[str, Any]) -> str:
        original = context.get("original_prompt", "")
        return f"""Reasoning Task: {task}

Original User Request: {original}

Please provide thorough analysis with logical reasoning, compare relevant approaches,
identify key considerations, and present clear conclusions."""
