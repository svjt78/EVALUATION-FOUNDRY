from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException
from app.models.scenario import (
    Scenario,
    ScenarioCreate,
    ScenarioUpdate,
    TestCase,
    TestCaseCreate,
    TestCaseUpdate
)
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
async def create_scenario(scenario: ScenarioCreate):
    """Create a new scenario."""
    # Check if scenario_id already exists
    existing = storage.get_scenario(scenario.scenario_id)
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Scenario with ID '{scenario.scenario_id}' already exists"
        )

    scenario_dict = scenario.model_dump()
    storage.add_scenario(scenario_dict)
    return scenario_dict


@router.put("/{scenario_id}", response_model=Scenario)
async def update_scenario(scenario_id: str, updates: ScenarioUpdate):
    """Update a scenario's metadata (name, description)."""
    updates_dict = updates.model_dump(exclude_none=True)
    if not updates_dict:
        raise HTTPException(status_code=400, detail="No updates provided")

    updated = storage.update_scenario(scenario_id, updates_dict)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Scenario {scenario_id} not found")
    return updated


@router.delete("/{scenario_id}")
async def delete_scenario(scenario_id: str):
    """Delete a scenario."""
    success = storage.delete_scenario(scenario_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Scenario {scenario_id} not found")
    return {"message": f"Scenario {scenario_id} deleted successfully"}


# Test Case endpoints
@router.post("/{scenario_id}/test-cases", response_model=Scenario)
async def create_test_case(scenario_id: str, test_case: TestCaseCreate):
    """Add a test case to a scenario."""
    # Check if scenario exists
    scenario = storage.get_scenario(scenario_id)
    if not scenario:
        raise HTTPException(status_code=404, detail=f"Scenario {scenario_id} not found")

    # Check if test_case_id already exists in this scenario
    for tc in scenario.get("test_cases", []):
        if tc.get("test_case_id") == test_case.test_case_id:
            raise HTTPException(
                status_code=400,
                detail=f"Test case with ID '{test_case.test_case_id}' already exists in this scenario"
            )

    test_case_dict = test_case.model_dump()
    updated = storage.add_test_case(scenario_id, test_case_dict)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Scenario {scenario_id} not found")
    return updated


@router.put("/{scenario_id}/test-cases/{test_case_id}", response_model=TestCase)
async def update_test_case(scenario_id: str, test_case_id: str, updates: TestCaseUpdate):
    """Update a test case within a scenario."""
    updates_dict = updates.model_dump(exclude_none=True)
    if not updates_dict:
        raise HTTPException(status_code=400, detail="No updates provided")

    updated = storage.update_test_case(scenario_id, test_case_id, updates_dict)
    if not updated:
        raise HTTPException(
            status_code=404,
            detail=f"Test case {test_case_id} not found in scenario {scenario_id}"
        )
    return updated


@router.delete("/{scenario_id}/test-cases/{test_case_id}")
async def delete_test_case(scenario_id: str, test_case_id: str):
    """Delete a test case from a scenario."""
    success = storage.delete_test_case(scenario_id, test_case_id)
    if not success:
        raise HTTPException(
            status_code=404,
            detail=f"Test case {test_case_id} not found in scenario {scenario_id}"
        )
    return {"message": f"Test case {test_case_id} deleted successfully"}
