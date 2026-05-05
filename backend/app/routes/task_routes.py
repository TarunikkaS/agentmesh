import asyncio
import json
import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from sse_starlette.sse import EventSourceResponse

from app.database import get_db, AsyncSessionLocal
from app.models.db_models import Task, AgentRun, FallbackEvent
from app.models.schemas import TaskRunRequest, TaskSummary, TaskDetail, AgentRunSchema
from app.services.orchestrator import run_workflow_stream

router = APIRouter()
logger = logging.getLogger(__name__)

# task_id → asyncio.Queue of SSE event strings (None = stream done)
_task_queues: dict[int, asyncio.Queue] = {}


@router.post("/tasks/run")
async def run_task(request: TaskRunRequest, db: AsyncSession = Depends(get_db)):
    task = Task(original_prompt=request.prompt, status="running")
    db.add(task)
    await db.commit()
    await db.refresh(task)
    task_id = task.id

    queue: asyncio.Queue = asyncio.Queue()
    _task_queues[task_id] = queue

    asyncio.create_task(_background_run(task_id, request.prompt, queue))

    return {"task_id": task_id, "status": "running"}


async def _heartbeat(queue: asyncio.Queue, interval: int = 20):
    """Send periodic pings so the browser doesn't close the SSE connection during long LLM calls."""
    try:
        while True:
            await asyncio.sleep(interval)
            await queue.put('data: {"event": "ping"}\n\n')
    except asyncio.CancelledError:
        pass


async def _background_run(task_id: int, prompt: str, queue: asyncio.Queue):
    """
    Run the full orchestrator workflow.
    Events stream directly into `queue` in real-time.
    A heartbeat task keeps the SSE connection alive during slow LLM calls.
    """
    heartbeat = asyncio.create_task(_heartbeat(queue))

    try:
        final_result = await run_workflow_stream(prompt, task_id, queue)
    except Exception as e:
        logger.exception(f"Background run error for task {task_id}: {e}")
        final_result = None
    finally:
        heartbeat.cancel()

    await _persist(task_id, final_result)


async def _persist(task_id: int, final_result: dict | None):
    async with AsyncSessionLocal() as session:
        task = await session.get(Task, task_id)
        if not task:
            return

        if final_result:
            task.final_output = final_result.get("final_output", "")
            task.critic_review = final_result.get("critic_review", "")
            task.status = final_result.get("status", "completed")
            task.execution_time_ms = final_result.get("execution_time_ms", 0)

            for agent_data in final_result.get("agent_outputs", []):
                run = AgentRun(
                    task_id=task_id,
                    agent_name=agent_data.get("agent_name", ""),
                    task=agent_data.get("task", ""),
                    provider=agent_data.get("provider"),
                    model=agent_data.get("model"),
                    output=agent_data.get("output", ""),
                    latency_ms=agent_data.get("latency_ms", 0),
                    status=agent_data.get("status", "unknown"),
                    fallback_used=agent_data.get("fallback_used", False),
                    error=agent_data.get("error"),
                )
                session.add(run)

            for fb in final_result.get("fallback_events", []):
                ev = FallbackEvent(
                    task_id=task_id,
                    agent_name=fb.get("agent_name", ""),
                    failed_provider=fb.get("failed_provider", ""),
                    fallback_provider=fb.get("fallback_provider", ""),
                    reason=fb.get("reason", ""),
                )
                session.add(ev)
        else:
            task.status = "failed"

        await session.commit()


@router.get("/tasks/{task_id}/stream")
async def stream_task(task_id: int):
    async def event_generator():
        queue = _task_queues.get(task_id)
        if queue is None:
            yield {"data": json.dumps({"event": "error", "message": "Task not found or stream expired"})}
            return

        while True:
            try:
                item = await asyncio.wait_for(queue.get(), timeout=300.0)
            except asyncio.TimeoutError:
                yield {"data": json.dumps({"event": "ping"})}
                continue

            if item is None:
                break

            raw = item.strip()
            if raw.startswith("data: "):
                raw = raw[6:]
            yield {"data": raw}

    return EventSourceResponse(event_generator())


@router.get("/tasks", response_model=list[TaskSummary])
async def list_tasks(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Task).order_by(desc(Task.created_at)).limit(50))
    tasks = result.scalars().all()
    return [TaskSummary.model_validate(t) for t in tasks]


@router.get("/tasks/{task_id}", response_model=TaskDetail)
async def get_task(task_id: int, db: AsyncSession = Depends(get_db)):
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    result = await db.execute(select(AgentRun).where(AgentRun.task_id == task_id))
    runs = result.scalars().all()
    return TaskDetail(
        id=task.id,
        original_prompt=task.original_prompt,
        final_output=task.final_output,
        critic_review=task.critic_review,
        status=task.status,
        execution_time_ms=task.execution_time_ms,
        created_at=task.created_at,
        agent_runs=[AgentRunSchema.model_validate(r) for r in runs],
    )
