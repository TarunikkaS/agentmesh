import httpx
import logging
from .base import BaseProvider

logger = logging.getLogger(__name__)

# Verified working free models as of 2025 — checked via /api/v1/models
FREE_MODEL = "google/gemma-4-26b-a4b-it:free"
CODING_MODEL = "google/gemma-4-26b-a4b-it:free"  # best currently available free model


class OpenRouterProvider(BaseProvider):
    name = "openrouter"
    model_name = FREE_MODEL
    base_url = "https://openrouter.ai/api/v1/chat/completions"

    def __init__(self, api_key: str | None, model: str | None = None):
        self.api_key = api_key
        self.available = bool(api_key)
        if model:
            self.model_name = model

    async def generate(
        self,
        prompt: str,
        system_prompt: str = "",
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> str:
        if not self.available:
            raise RuntimeError("OpenRouter API key not configured")

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://agentmesh.local",
            "X-Title": "AgentMesh",
        }
        payload = {
            "model": self.model_name,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        async with httpx.AsyncClient(timeout=90.0) as client:
            response = await client.post(self.base_url, json=payload, headers=headers)
            response.raise_for_status()
            data = response.json()
            content = data["choices"][0]["message"]["content"]
            if not content:
                raise RuntimeError("Empty response from OpenRouter")
            return content


class OpenRouterCodingProvider(OpenRouterProvider):
    name = "openrouter_coding"
    model_name = CODING_MODEL
