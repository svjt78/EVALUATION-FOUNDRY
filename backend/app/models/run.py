from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from datetime import datetime


class RunInput(BaseModel):
    """Input data for an evaluation run."""
    question: str
    context: Optional[List[str]] = None
    expected_answer: Optional[str] = None


class RunOutput(BaseModel):
    """Output data from an evaluation run."""
    answer: str
    retrieved_docs: Optional[List[str]] = None
    confidence: Optional[float] = None


class IntermediateSteps(BaseModel):
    """Intermediate steps during execution."""
    retrieved_docs: Optional[List[str]] = None
    agent_trace: Optional[List[Dict[str, Any]]] = None


class RunCreate(BaseModel):
    """Request to create a new evaluation run."""
    scenario_id: str
    test_case_id: str
    model_config_id: str


class RunResponse(BaseModel):
    """Complete evaluation run response."""
    run_id: str
    scenario_id: str
    test_case_id: str
    model_config_id: str
    input: RunInput
    output: RunOutput
    intermediate_steps: Optional[IntermediateSteps] = None
    timestamp: str

    class Config:
        json_schema_extra = {
            "example": {
                "run_id": "2025-12-07T10-12-01",
                "scenario_id": "policy_QA",
                "test_case_id": "TC_01",
                "model_config_id": "RAG_v1",
                "input": {
                    "question": "What is the deductible?",
                    "expected_answer": "$1000"
                },
                "output": {
                    "answer": "$1000",
                    "retrieved_docs": ["doc1", "doc2"]
                },
                "timestamp": "2025-12-07T10:12:01Z"
            }
        }
