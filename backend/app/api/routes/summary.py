from fastapi import APIRouter
from typing import Dict, Any
from app.core.file_storage import storage

router = APIRouter(prefix="/summary", tags=["summary"])


@router.get("", response_model=Dict[str, Any])
async def get_summary():
    """Get aggregated summary statistics across all runs."""
    return storage.get_summary()
