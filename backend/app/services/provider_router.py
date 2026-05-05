"""
Per-agent provider fallback chains.
Order: most capable → fastest → most available (local).
Each Groq model has its own independent daily quota (100K TPD each).
"""
import logging
from app.config import settings
from app.models.providers.base import BaseProvider
from app.models.providers.gemini_provider import GeminiProvider
from app.models.providers.groq_provider import GroqProvider, GroqFastProvider
from app.models.providers.openrouter_provider import OpenRouterProvider, OpenRouterCodingProvider
from app.models.providers.huggingface_provider import HuggingFaceProvider
from app.models.providers.ollama_provider import OllamaProvider

logger = logging.getLogger(__name__)

_ollama_instance: OllamaProvider | None = None


async def get_ollama() -> OllamaProvider:
    global _ollama_instance
    if _ollama_instance is None:
        _ollama_instance = OllamaProvider(settings.OLLAMA_BASE_URL)
        await _ollama_instance.check_availability()
    return _ollama_instance


def _gemini()    -> GeminiProvider:       return GeminiProvider(settings.GEMINI_API_KEY)
def _groq()      -> GroqProvider:         return GroqProvider(settings.GROQ_API_KEY)
def _groq_fast() -> GroqFastProvider:     return GroqFastProvider(settings.GROQ_API_KEY)
def _openrouter()-> OpenRouterProvider:   return OpenRouterProvider(settings.OPENROUTER_API_KEY)
def _hf()        -> HuggingFaceProvider:  return HuggingFaceProvider(settings.HF_TOKEN)


async def get_providers_for_agent(agent_name: str) -> list[BaseProvider]:
    ollama = await get_ollama()

    # Two Groq models = two independent daily quotas
    # openrouter/google/gemma-4-26b-a4b-it:free is verified working as of 2025
    standard = [_gemini(), _groq(), _groq_fast(), _openrouter(), ollama]

    routing_table: dict[str, list[BaseProvider]] = {
        "router_agent":     standard,
        "research_agent":   standard,
        "coding_agent":     [_groq(), _groq_fast(), _gemini(), _openrouter(), ollama],
        "reasoning_agent":  standard,
        "writer_agent":     standard,
        "critic_agent":     [_groq(), _groq_fast(), _gemini(), _openrouter(), ollama],
        "synthesizer_agent":standard,
    }

    return [p for p in routing_table.get(agent_name, standard) if p is not None]


async def get_all_available_providers() -> dict[str, str]:
    ollama = await get_ollama()
    return {
        "gemini":      _gemini().status(),
        "groq":        _groq().status(),
        "openrouter":  _openrouter().status(),
        "huggingface": _hf().status(),
        "ollama":      ollama.status(),
    }
