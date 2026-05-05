import httpx
import logging
from .base import BaseProvider

logger = logging.getLogger(__name__)

DEFAULT_MODEL = "llama3.2"
MAX_PROMPT_CHARS = 3000  # keep within local model context window


class OllamaProvider(BaseProvider):
    name = "ollama"
    model_name = DEFAULT_MODEL

    def __init__(self, base_url: str = "http://localhost:11434", model: str | None = None):
        self.base_url = base_url.rstrip("/")
        if model:
            self.model_name = model
        self.available = False

    async def check_availability(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                r = await client.get(f"{self.base_url}/api/tags")
                if r.status_code == 200:
                    raw_models = r.json().get("models", [])
                    model_names = [m["name"] for m in raw_models]
                    logger.info(f"Ollama models found: {model_names}")

                    if not model_names:
                        self.available = False
                        return False

                    # Prefer our default model; fall back to first available
                    preferred = self.model_name.split(":")[0]
                    match = next((m for m in model_names if preferred in m), None)
                    # Use full tag name so Ollama resolves it unambiguously
                    self.model_name = match if match else model_names[0]
                    self.available = True
                    logger.info(f"Ollama using model: {self.model_name}")
        except Exception as e:
            logger.warning(f"Ollama unavailable: {e}")
            self.available = False
        return self.available

    async def generate(
        self,
        prompt: str,
        system_prompt: str = "",
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> str:
        if not self.available:
            raise RuntimeError("Ollama is not available or no models are loaded")

        # Truncate long prompts to fit local model context
        if len(prompt) > MAX_PROMPT_CHARS:
            prompt = prompt[:MAX_PROMPT_CHARS] + "\n[context truncated]"

        payload: dict = {
            "model": self.model_name,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": temperature, "num_predict": max_tokens},
        }
        if system_prompt:
            payload["system"] = system_prompt[:500]

        async with httpx.AsyncClient(timeout=180.0) as client:
            response = await client.post(f"{self.base_url}/api/generate", json=payload)

        if response.status_code != 200:
            raise RuntimeError(f"Ollama HTTP {response.status_code}: {response.text[:200]}")

        data = response.json()
        if "error" in data:
            raise RuntimeError(f"Ollama error: {data['error']}")

        text = data.get("response", "").strip()
        if not text:
            raise RuntimeError(f"Ollama returned empty response (model={self.model_name})")

        return text

    def status(self) -> str:
        return "available" if self.available else "offline"
