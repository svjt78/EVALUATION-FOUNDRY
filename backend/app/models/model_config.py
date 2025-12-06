from typing import Optional, Dict, Any
from pydantic import BaseModel, field_validator


class ModelConfigParametersUpdate(BaseModel):
    """Model for updating only the parameters of a configuration."""
    temperature: Optional[float] = None
    max_tokens: Optional[int] = None
    top_p: Optional[float] = None

    @field_validator('temperature')
    @classmethod
    def validate_temperature(cls, v):
        if v is not None and (v < 0 or v > 2):
            raise ValueError('temperature must be between 0 and 2')
        return v

    @field_validator('top_p')
    @classmethod
    def validate_top_p(cls, v):
        if v is not None and (v < 0 or v > 1):
            raise ValueError('top_p must be between 0 and 1')
        return v


class ModelConfig(BaseModel):
    """Model configuration for evaluation."""
    config_id: str
    name: str
    description: str
    model_type: str  # "RAG", "LLM", "Agent"
    model_name: str  # e.g., "gpt-3.5-turbo"
    parameters: Optional[Dict[str, Any]] = None

    class Config:
        json_schema_extra = {
            "example": {
                "config_id": "RAG_v1",
                "name": "RAG GPT-3.5 Turbo",
                "description": "RAG pipeline with GPT-3.5 Turbo",
                "model_type": "RAG",
                "model_name": "gpt-3.5-turbo",
                "parameters": {
                    "temperature": 0.7,
                    "max_tokens": 500
                }
            }
        }
