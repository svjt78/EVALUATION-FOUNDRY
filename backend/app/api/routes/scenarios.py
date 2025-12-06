from typing import List
from fastapi import APIRouter, HTTPException
from app.models.scenario import Scenario
from app.core.file_storage import storage

router = APIRouter(prefix="/scenarios", tags=["scenarios"])


@router.get("", response_model=List[Scenario])
async def get_scenarios():
    """Get all scenarios."""
    return storage.get_scenarios()


@router.get("/{scenario_id}", response_model=Scenario)
async def get_scenario(scenario_id: str):
    """Get a specific scenario."""
    scenario = storage.get_scenario(scenario_id)
    if not scenario:
        raise HTTPException(status_code=404, detail=f"Scenario {scenario_id} not found")
    return scenario


@router.post("", response_model=Scenario)
async def create_scenario(scenario: Scenario):
    """Create a new scenario."""
    storage.add_scenario(scenario.model_dump())
    return scenario
