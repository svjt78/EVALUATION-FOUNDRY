from typing import Optional, List
from pydantic import BaseModel


class MetricResult(BaseModel):
    """Single metric evaluation result."""
    metric_name: str
    value_numeric: Optional[float] = None
    value_text: Optional[str] = None
    judge_type: Optional[str] = "LLM"
    explanation: Optional[str] = None


class MetricsResponse(BaseModel):
    """Complete metrics response for a run."""
    run_id: str
    metrics: List[MetricResult]

    class Config:
        json_schema_extra = {
            "example": {
                "run_id": "2025-12-07T10-12-01",
                "metrics": [
                    {
                        "metric_name": "accuracy_score",
                        "value_numeric": 5.0,
                        "explanation": "Perfect match"
                    },
                    {
                        "metric_name": "grounding_score",
                        "value_numeric": 4.0,
                        "explanation": "Well supported by context"
                    }
                ]
            }
        }
