from typing import Any
from app.agents.base_agent import BaseAgent

SYSTEM_PROMPT = """You are an expert research agent. Your role is to gather comprehensive information,
explain concepts clearly, and provide well-structured research findings.

When researching:
- Provide factual, accurate information
- Structure your response with clear sections
- Include relevant technical details when appropriate
- Cite key concepts and explain them
- Be thorough but concise"""


class ResearchAgent(BaseAgent):
    agent_name = "research_agent"
    system_prompt = SYSTEM_PROMPT
    max_tokens = 1000

    def _build_prompt(self, task: str, context: dict[str, Any]) -> str:
        original = context.get("original_prompt", "")
        return f"""Research Task: {task}

Original User Request: {original}

Please provide comprehensive research findings, explanations, and relevant information.
Structure your response with clear headings and be thorough."""
