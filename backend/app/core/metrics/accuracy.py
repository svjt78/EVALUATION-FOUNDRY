import json
from typing import Dict, Any
from app.core.llm_client import llm_client


def evaluate_accuracy(
    model_answer: str,
    expected_answer: str,
    question: str,
) -> Dict[str, Any]:
    """
    Evaluate accuracy using both exact match and LLM-based semantic scoring.

    Returns:
        - accuracy_score (0-5 float)
        - accuracy_flag (bool for exact match)
        - explanation (string)
    """

    # Exact match check
    exact_match = model_answer.strip().lower() == expected_answer.strip().lower()

    # LLM-based semantic accuracy
    prompt = f"""Evaluate the accuracy of the model's answer compared to the expected answer.

Question: {question}

Expected Answer: {expected_answer}

Model Answer: {model_answer}

Rate the accuracy on a scale of 0-5:
- 0: Completely incorrect
- 1: Mostly incorrect with minor correct elements
- 2: Partially correct
- 3: Mostly correct with minor errors
- 4: Correct with slight imprecision
- 5: Perfectly correct

Provide your response in JSON format:
{{
    "score": <0-5>,
    "reasoning": "<explanation>"
}}"""

    result = llm_client.judge_metric(prompt)

    try:
        parsed = json.loads(result)
        score = float(parsed.get("score", 0))
        reasoning = parsed.get("reasoning", "No explanation provided")
    except:
        score = 5.0 if exact_match else 0.0
        reasoning = "Exact match" if exact_match else "No match"

    return {
        "metric_name": "accuracy_score",
        "value_numeric": score,
        "value_text": "exact_match" if exact_match else "semantic_match",
        "judge_type": "LLM",
        "explanation": reasoning,
    }
