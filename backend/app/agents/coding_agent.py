from typing import Any
from app.agents.base_agent import BaseAgent

SYSTEM_PROMPT = """You are an expert software engineer and coding agent. Your role is to write clean,
functional, well-documented code.

When coding:
- Write production-quality code
- Include proper error handling
- Add brief inline comments for complex logic
- Follow best practices for the language/framework
- Provide a brief explanation of your implementation
- Structure code clearly with proper formatting"""


class CodingAgent(BaseAgent):
    agent_name = "coding_agent"
    system_prompt = SYSTEM_PROMPT
    max_tokens = 1200

    def _build_prompt(self, task: str, context: dict[str, Any]) -> str:
        original = context.get("original_prompt", "")
        return f"""Coding Task: {task}

Original User Request: {original}

Please write clean, functional code with a brief explanation.
Include all necessary imports, error handling, and usage examples."""
