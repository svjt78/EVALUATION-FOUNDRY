from typing import Optional, List
from pydantic import BaseModel, field_validator


class TestCase(BaseModel):
    """Individual test case within a scenario."""
    test_case_id: str
    question: str
    expected_answer: str
    context: Optional[List[str]] = None
    metadata: Optional[dict] = None


class TestCaseCreate(BaseModel):
    """Model for creating a new test case."""
    test_case_id: str
    question: str
    expected_answer: str
    context: Optional[List[str]] = None
    metadata: Optional[dict] = None

    @field_validator('test_case_id')
    @classmethod
    def validate_test_case_id(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('test_case_id cannot be empty')
        return v.strip()

    @field_validator('question')
    @classmethod
    def validate_question(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('question cannot be empty')
        return v.strip()

    @field_validator('expected_answer')
    @classmethod
    def validate_expected_answer(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('expected_answer cannot be empty')
        return v.strip()


class TestCaseUpdate(BaseModel):
    """Model for updating a test case."""
    question: Optional[str] = None
    expected_answer: Optional[str] = None
    context: Optional[List[str]] = None
    metadata: Optional[dict] = None

    @field_validator('question')
    @classmethod
    def validate_question(cls, v):
        if v is not None and len(v.strip()) == 0:
            raise ValueError('question cannot be empty')
        return v.strip() if v else v

    @field_validator('expected_answer')
    @classmethod
    def validate_expected_answer(cls, v):
        if v is not None and len(v.strip()) == 0:
            raise ValueError('expected_answer cannot be empty')
        return v.strip() if v else v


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


class ScenarioCreate(BaseModel):
    """Model for creating a new scenario."""
    scenario_id: str
    name: str
    description: str
    test_cases: Optional[List[TestCaseCreate]] = []

    @field_validator('scenario_id')
    @classmethod
    def validate_scenario_id(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('scenario_id cannot be empty')
        return v.strip()

    @field_validator('name')
    @classmethod
    def validate_name(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('name cannot be empty')
        if len(v.strip()) < 3:
            raise ValueError('name must be at least 3 characters')
        return v.strip()

    @field_validator('description')
    @classmethod
    def validate_description(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('description cannot be empty')
        return v.strip()


class ScenarioUpdate(BaseModel):
    """Model for updating a scenario's metadata."""
    name: Optional[str] = None
    description: Optional[str] = None

    @field_validator('name')
    @classmethod
    def validate_name(cls, v):
        if v is not None and len(v.strip()) < 3:
            raise ValueError('name must be at least 3 characters')
        return v.strip() if v else v

    @field_validator('description')
    @classmethod
    def validate_description(cls, v):
        if v is not None and len(v.strip()) == 0:
            raise ValueError('description cannot be empty')
        return v.strip() if v else v
