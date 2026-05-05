import re
import time
import asyncio
import logging
from typing import Any
from app.models.providers.base import BaseProvider
from app.models.schemas import AgentResult, FallbackEventSchema

logger = logging.getLogger(__name__)

_RATE_LIMIT_SIGNALS = ("429", "rate limit", "quota", "resource_exhausted", "too many requests", "tokens per minute")


def _is_rate_limit(err: Exception) -> bool:
    s = str(err).lower()
    return any(sig in s for sig in _RATE_LIMIT_SIGNALS)


def _retry_delay(err: Exception) -> float:
    """Extract retry-after seconds from the error message, capped at 20s."""
    match = re.search(r"(?:retry(?:_delay)?|try again)[^\d]*(\d+(?:\.\d+)?)\s*s", str(err), re.IGNORECASE)
    if match:
        return min(float(match.group(1)) + 1.0, 20.0)
    return 8.0


class BaseAgent:
    agent_name: str = "base_agent"
    system_prompt: str = "You are a helpful AI assistant."
    max_tokens: int = 800  # conservative default; subclasses override as needed

    def __init__(self, providers: list[BaseProvider]):
        self.providers = [p for p in providers if p.is_available()]

    async def _run_with_fallback(
        self,
        prompt: str,
        task_label: str,
        fallback_log: list[FallbackEventSchema],
    ) -> tuple[str, str, str, bool]:
        """Try each provider in order, with one rate-limit retry per provider.
        Returns (output, provider_name, model_name, fallback_used)."""
        last_error: str = "No providers attempted"
        fallback_used = False
        provider_list = self.providers

        for idx, provider in enumerate(provider_list):
            for attempt in range(2):  # allow one retry on rate-limit
                try:
                    output = await provider.generate(
                        prompt=prompt,
                        system_prompt=self.system_prompt,
                        max_tokens=self.max_tokens,
                    )
                    if output:
                        fallback_used = idx > 0
                        return output, provider.name, provider.model_name, fallback_used
                    raise RuntimeError("Provider returned empty output")
                except Exception as e:
                    last_error = str(e)
                    if _is_rate_limit(e) and attempt == 0:
                        wait = _retry_delay(e)
                        logger.info(f"[{self.agent_name}] {provider.name} rate-limited, retrying in {wait:.0f}s…")
                        await asyncio.sleep(wait)
                        continue  # retry same provider
                    # Not rate-limit or already retried → log and try next provider
                    logger.warning(f"[{self.agent_name}] Provider {provider.name} failed: {e}")
                    next_providers = provider_list[idx + 1:]
                    if next_providers:
                        fallback_log.append(
                            FallbackEventSchema(
                                agent_name=self.agent_name,
                                failed_provider=provider.name,
                                fallback_provider=next_providers[0].name,
                                reason=str(e)[:200],
                            )
                        )
                    break  # move to next provider

        raise RuntimeError(f"[{self.agent_name}] All providers failed. Last error: {last_error}")

    async def run(
        self,
        task: str,
        context: dict[str, Any] | None = None,
        fallback_log: list[FallbackEventSchema] | None = None,
    ) -> AgentResult:
        if fallback_log is None:
            fallback_log = []
        if not self.providers:
            return AgentResult(
                agent_name=self.agent_name,
                task=task,
                provider="none",
                model="none",
                status="failed",
                output="",
                latency_ms=0,
                fallback_used=False,
                error="No providers available",
            )

        prompt = self._build_prompt(task, context or {})
        start = time.time()
        try:
            output, provider_name, model_name, fallback_used = await self._run_with_fallback(
                prompt, task, fallback_log
            )
            return AgentResult(
                agent_name=self.agent_name,
                task=task,
                provider=provider_name,
                model=model_name,
                status="completed",
                output=output,
                latency_ms=int((time.time() - start) * 1000),
                fallback_used=fallback_used,
                error=None,
            )
        except Exception as e:
            logger.error(f"[{self.agent_name}] All providers exhausted: {e}")
            return AgentResult(
                agent_name=self.agent_name,
                task=task,
                provider="none",
                model="none",
                status="failed",
                output=f"Agent failed: {e}",
                latency_ms=int((time.time() - start) * 1000),
                fallback_used=False,
                error=str(e),
            )

    def _build_prompt(self, task: str, context: dict[str, Any]) -> str:
        return task
