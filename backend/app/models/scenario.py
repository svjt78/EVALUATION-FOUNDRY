from typing import Optional, List
from pydantic import BaseModel


class TestCase(BaseModel):
    """Individual test case within a scenario."""
    test_case_id: str
    question: str
    expected_answer: str
    context: Optional[List[str]] = None
    metadata: Optional[dict] = None


class Scenario(BaseModel):
    """Evaluation scenario containing multiple test cases."""
    scenario_id: str
    name: str
    description: str
    test_cases: List[TestCase]

    class Config:
        json_schema_extra = {
            "example": {
                "scenario_id": "policy_QA",
                "name": "Insurance Policy Q&A",
                "description": "Test cases for insurance policy questions",
                "test_cases": [
                    {
                        "test_case_id": "TC_01",
                        "question": "What is the deductible?",
                        "expected_answer": "$1000"
                    }
                ]
            }
        }
