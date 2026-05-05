import asyncio
import logging
from .base import BaseProvider

logger = logging.getLogger(__name__)


class GroqProvider(BaseProvider):
    name = "groq"
    model_name = "llama-3.3-70b-versatile"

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
            raise RuntimeError("Groq API key not configured")

        from groq import Groq

        def _call():
            client = Groq(api_key=self.api_key)
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})
            response = client.chat.completions.create(
                model=self.model_name,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
            )
            return response.choices[0].message.content

        return await asyncio.to_thread(_call)


class GroqFastProvider(GroqProvider):
    """llama-3.1-8b-instant — separate daily quota from the 70b model."""
    name = "groq_fast"
    model_name = "llama-3.1-8b-instant"
