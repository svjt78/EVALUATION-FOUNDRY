from typing import List
from fastapi import APIRouter, HTTPException
from app.models.run import RunCreate, RunResponse
from app.core.evaluator import evaluator
from app.core.file_storage import storage

router = APIRouter(prefix="/run", tags=["runs"])


@router.post("", response_model=RunResponse)
async def create_run(run_request: RunCreate):
    """Execute an evaluation run for a test case."""
    try:
        run_data = evaluator.execute_run(
            scenario_id=run_request.scenario_id,
            test_case_id=run_request.test_case_id,
            model_config_id=run_request.model_config_id,
        )
        return run_data
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error executing run: {str(e)}")


@router.get("/{run_id}", response_model=RunResponse)
async def get_run(run_id: str):
    """Get details of a specific run."""
    run_data = storage.get_run(run_id)
    if not run_data:
        raise HTTPException(status_code=404, detail=f"Run {run_id} not found")
    return run_data


@router.get("", response_model=List[RunResponse])
async def get_all_runs():
    """Get all evaluation runs."""
    return storage.get_all_runs()
