from pydantic import BaseModel
from typing import Any, Optional
from datetime import datetime


class SubTask(BaseModel):
    agent: str
    task: str
    priority: int


class RouterOutput(BaseModel):
    main_task: str
    detected_categories: list[str]
    subtasks: list[SubTask]


class AgentResult(BaseModel):
    agent_name: str
    task: str
    provider: str
    model: str
    status: str
    output: str
    latency_ms: int
    fallback_used: bool
    error: Optional[str] = None


class FallbackEventSchema(BaseModel):
    agent_name: str
    failed_provider: str
    fallback_provider: str
    reason: str


class ProviderStatusMap(BaseModel):
    gemini: str
    groq: str
    openrouter: str
    huggingface: str
    ollama: str


class TaskRunRequest(BaseModel):
    prompt: str
    provider_preference: str = "auto"


class TaskRunResponse(BaseModel):
    task_id: int
    original_prompt: str
    task_breakdown: list[SubTask]
    agent_outputs: list[AgentResult]
    critic_review: str
    final_output: str
    models_used: list[str]
    provider_status: dict[str, str]
    fallback_events: list[FallbackEventSchema]
    execution_time_ms: int
    status: str


class TaskSummary(BaseModel):
    id: int
    original_prompt: str
    status: str
    execution_time_ms: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True


class AgentRunSchema(BaseModel):
    id: int
    agent_name: str
    task: str
    provider: Optional[str]
    model: Optional[str]
    output: Optional[str]
    latency_ms: Optional[int]
    status: str
    fallback_used: bool
    error: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class TaskDetail(BaseModel):
    id: int
    original_prompt: str
    final_output: Optional[str]
    critic_review: Optional[str]
    status: str
    execution_time_ms: Optional[int]
    created_at: datetime
    agent_runs: list[AgentRunSchema]

    class Config:
        from_attributes = True


class SSEEvent(BaseModel):
    event: str
    agent: Optional[str] = None
    data: Optional[dict] = None
