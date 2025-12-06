from typing import List
from fastapi import APIRouter, HTTPException
from app.models.model_config import ModelConfig, ModelConfigParametersUpdate
from app.core.file_storage import storage

router = APIRouter(prefix="/configs", tags=["configs"])


@router.get("", response_model=List[ModelConfig])
async def get_configs():
    """Get all model configurations."""
    return storage.get_model_configs()


@router.get("/{config_id}", response_model=ModelConfig)
async def get_config(config_id: str):
    """Get a specific model configuration."""
    config = storage.get_model_config(config_id)
    if not config:
        raise HTTPException(status_code=404, detail=f"Config {config_id} not found")
    return config


@router.put("/{config_id}", response_model=ModelConfig)
async def update_config_parameters(config_id: str, parameters: ModelConfigParametersUpdate):
    """Update the parameters of a model configuration."""
    # Convert the Pydantic model to dict, excluding None values
    params_dict = parameters.model_dump(exclude_none=True)

    if not params_dict:
        raise HTTPException(status_code=400, detail="No parameters provided for update")

    updated_config = storage.update_model_config_parameters(config_id, params_dict)

    if not updated_config:
        raise HTTPException(status_code=404, detail=f"Config {config_id} not found")

    return updated_config
