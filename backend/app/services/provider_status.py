import logging
from app.config import settings
from app.models.providers.gemini_provider import GeminiProvider
from app.models.providers.groq_provider import GroqProvider
from app.models.providers.openrouter_provider import OpenRouterProvider
from app.models.providers.huggingface_provider import HuggingFaceProvider
from app.models.providers.ollama_provider import OllamaProvider

logger = logging.getLogger(__name__)


async def get_provider_status() -> dict[str, str]:
    gemini    = GeminiProvider(settings.GEMINI_API_KEY)
    groq      = GroqProvider(settings.GROQ_API_KEY)
    openrouter= OpenRouterProvider(settings.OPENROUTER_API_KEY)
    hf        = HuggingFaceProvider(settings.HF_TOKEN)
    ollama    = OllamaProvider(settings.OLLAMA_BASE_URL)

    await ollama.check_availability()

    return {
        "gemini":      gemini.status(),
        "groq":        groq.status(),
        "openrouter":  openrouter.status(),
        "huggingface": hf.status(),
        "ollama":      ollama.status(),
    }
