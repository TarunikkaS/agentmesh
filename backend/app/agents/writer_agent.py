from typing import Any
from app.agents.base_agent import BaseAgent

SYSTEM_PROMPT = """You are an expert technical writer and content specialist. Your role is to produce
clear, well-structured, engaging written content.

When writing:
- Use clear, professional language
- Structure content with headings and sections
- Make technical concepts accessible
- Be comprehensive but concise
- Use examples to illustrate points"""


class WriterAgent(BaseAgent):
    agent_name = "writer_agent"
    system_prompt = SYSTEM_PROMPT
    max_tokens = 1000

    def _build_prompt(self, task: str, context: dict[str, Any]) -> str:
        original = context.get("original_prompt", "")
        research = context.get("research_output", "")
        reasoning = context.get("reasoning_output", "")

        context_section = ""
        if research:
            context_section += f"\nResearch Context:\n{research[:1000]}\n"
        if reasoning:
            context_section += f"\nAnalysis Context:\n{reasoning[:1000]}\n"

        return f"""Writing Task: {task}

Original User Request: {original}
{context_section}
Please write a clear, well-structured response that addresses the user's needs.
Use proper headings, clear language, and examples where helpful."""
