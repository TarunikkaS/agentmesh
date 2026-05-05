from abc import ABC, abstractmethod


class BaseProvider(ABC):
    name: str = "base"
    model_name: str = "unknown"
    available: bool = False

    @abstractmethod
    async def generate(
        self,
        prompt: str,
        system_prompt: str = "",
        temperature: float = 0.3,
        max_tokens: int = 2048,
    ) -> str:
        ...

    def is_available(self) -> bool:
        return self.available

    def status(self) -> str:
        return "available" if self.available else "missing_key"
