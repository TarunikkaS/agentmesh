import httpx
import logging
from .base import BaseProvider

logger = logging.getLogger(__name__)

# Use the HF Serverless Inference API chat completions endpoint (OpenAI-compatible)
DEFAULT_MODEL = "mistralai/Mistral-7B-Instruct-v0.3"
CODING_MODEL = "Qwen/Qwen2.5-Coder-7B-Instruct"
HF_API_BASE = "https://api-inference.huggingface.co/models"


class HuggingFaceProvider(BaseProvider):
    name = "huggingface"
    model_name = DEFAULT_MODEL

    def __init__(self, token: str | None, model: str | None = None):
        self.token = token
        self.available = bool(token)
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
            raise RuntimeError("HuggingFace token not configured")

        headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
        }

        # Use the OpenAI-compatible chat completions endpoint
        url = f"https://api-inference.huggingface.co/models/{self.model_name}/v1/chat/completions"
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model_name,
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": max(temperature, 0.01),
            "stream": False,
        }

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(url, json=payload, headers=headers)
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]


class HuggingFaceCodingProvider(HuggingFaceProvider):
    name = "huggingface_coding"
    model_name = CODING_MODEL
