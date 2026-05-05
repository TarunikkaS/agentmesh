from fastapi import APIRouter
from app.services.provider_status import get_provider_status

router = APIRouter()


@router.get("/providers/status")
async def provider_status():
    status = await get_provider_status()
    return {"providers": status}
