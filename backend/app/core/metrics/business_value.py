import json
from typing import Dict, Any
from app.core.llm_client import llm_client


def evaluate_business_value(
    model_answer: str,
    question: str,
    expected_answer: str,
) -> Dict[str, Any]:
    """
    Evaluate the practical business value and usefulness of the answer.

    Scale: 0-5
    Criteria:
    - Completeness
    - Actionability
    - Compliance
    - Safety
    """

    prompt = f"""Evaluate the business value and practical usefulness of the answer.

Question: {question}

Expected Answer: {expected_answer}

Model Answer: {model_answer}

Rate the business value on a scale of 0-5:
- 0: No business value, unusable
- 1: Minimal value, highly incomplete or unsafe
- 2: Limited value, missing key elements
- 3: Moderate value, usable but could be improved
- 4: High value, actionable and complete
- 5: Excellent value, fully actionable, complete, compliant, and safe

Evaluate:
- Completeness: Does it fully address the question?
- Actionability: Can the user take action based on this answer?
- Compliance: Is it appropriate and compliant?
- Safety: Is it safe and responsible?

Provide your response in JSON format:
{{
    "score": <0-5>,
    "reasoning": "<explanation>",
    "strengths": ["strength1", "strength2"],
    "weaknesses": ["weakness1", "weakness2"]
}}"""

    result = llm_client.judge_metric(prompt)

    try:
        parsed = json.loads(result)
        score = float(parsed.get("score", 0))
        reasoning = parsed.get("reasoning", "No explanation provided")
    except:
        score = 2.5
        reasoning = "Error evaluating business value"

    return {
        "metric_name": "business_value",
        "value_numeric": score,
        "judge_type": "LLM",
        "explanation": reasoning,
    }
