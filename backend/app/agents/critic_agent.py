from typing import Any
from app.agents.base_agent import BaseAgent
from app.models.schemas import AgentResult

SYSTEM_PROMPT = """You are a critical review agent responsible for quality assurance in a multi-agent AI system.
Your role is to evaluate outputs from other agents and provide constructive feedback.

When reviewing:
- Assess accuracy and completeness
- Identify gaps or errors
- Note the overall quality
- Suggest specific improvements
- Provide an overall quality score (1-10)
- Be constructive and specific"""


class CriticAgent(BaseAgent):
    agent_name = "critic_agent"
    system_prompt = SYSTEM_PROMPT
    max_tokens = 600

    def _build_prompt(self, task: str, context: dict[str, Any]) -> str:
        original = context.get("original_prompt", "")
        agent_outputs: list[AgentResult] = context.get("agent_outputs", [])

        outputs_section = ""
        for result in agent_outputs:
            if result.status == "completed" and result.agent_name != "router_agent":
                outputs_section += f"\n### {result.agent_name.replace('_', ' ').title()} Output:\n{result.output[:800]}\n"

        return f"""Review Task: Evaluate the outputs from specialist agents for the following request.

Original User Request: {original}

Agent Outputs to Review:
{outputs_section}

Please provide:
1. Quality assessment of each agent's output
2. Accuracy and completeness evaluation
3. Identified gaps or weaknesses
4. Specific improvement suggestions
5. Overall quality score (1-10)"""
