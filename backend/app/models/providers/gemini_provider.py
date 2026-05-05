import asyncio
import logging
from .base import BaseProvider

logger = logging.getLogger(__name__)

# gemini-1.5-flash has the most generous free tier (15 RPM, 1M tokens/day)
# gemini-2.0-flash-lite is the lowest-quota fallback
MODELS_TO_TRY = ["gemini-1.5-flash", "gemini-2.0-flash-lite", "gemini-2.0-flash"]


class GeminiProvider(BaseProvider):
    name = "gemini"
    model_name = "gemini-1.5-flash"

    def __init__(self, api_key: str | None):
        self.api_key = api_key
        self.available = bool(api_key)

    async def generate(
        self,
        prompt: str,
        system_prompt: str = "",
        temperature: float = 0.3,
        max_tokens: int = 2048,
    ) -> str:
        if not self.available:
            raise RuntimeError("Gemini API key not configured")

        from google import genai
        from google.genai import types

        client = genai.Client(api_key=self.api_key)
        last_err = None

        for model in MODELS_TO_TRY:
            try:
                config = types.GenerateContentConfig(
                    temperature=temperature,
                    max_output_tokens=max_tokens,
                )
                if system_prompt:
                    config.system_instruction = system_prompt

                response = await client.aio.models.generate_content(
                    model=model,
                    contents=prompt,
                    config=config,
                )
                self.model_name = model
                return response.text
            except Exception as e:
                err_str = str(e)
                last_err = e
                # Rate limit / quota: try next model in list
                if any(x in err_str for x in ["429", "RESOURCE_EXHAUSTED", "quota"]):
                    logger.warning(f"Gemini model {model} quota hit, trying next model...")
                    continue
                # Any other error — propagate immediately
                raise

        raise last_err
