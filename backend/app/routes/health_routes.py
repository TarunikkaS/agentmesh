from fastapi import APIRouter
from app.services.provider_status import get_provider_status

router = APIRouter()


@router.get("/health")
async def health():
    provider_status = await get_provider_status()
    available_count = sum(1 for v in provider_status.values() if v == "available")
    return {
        "status": "online",
        "version": "1.0.0",
        "available_providers": available_count,
        "provider_status": provider_status,
    }
