from typing import List
from fastapi import APIRouter, HTTPException
from app.models.metric import MetricsResponse
from app.core.file_storage import storage

router = APIRouter(prefix="/metrics", tags=["metrics"])


@router.get("/{run_id}", response_model=MetricsResponse)
async def get_metrics(run_id: str):
    """Get metrics for a specific run."""
    metrics_data = storage.get_metrics(run_id)
    if not metrics_data:
        raise HTTPException(status_code=404, detail=f"Metrics for run {run_id} not found")
    return metrics_data


@router.get("", response_model=List[MetricsResponse])
async def get_all_metrics():
    """Get all metrics."""
    return storage.get_all_metrics()
