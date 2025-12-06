import json
from typing import Dict, Any, List
from app.core.llm_client import llm_client


def evaluate_consistency(
    answers: List[str],
    question: str,
) -> Dict[str, Any]:
    """
    Evaluate consistency of multiple answers to the same question.

    Types:
    - Intra-case: Multiple runs with same input
    - Cross-case: Rule consistency across test set

    Returns similarity score (0-1)
    """

    if len(answers) < 2:
        return {
            "metric_name": "consistency_score",
            "value_numeric": 1.0,
            "judge_type": "LLM",
            "explanation": "Only one answer provided - perfect consistency",
        }

    answers_text = "\n".join([f"Answer {i+1}: {ans}" for i, ans in enumerate(answers)])

    prompt = f"""Evaluate the consistency of multiple answers to the same question.

Question: {question}

Answers:
{answers_text}

Rate the consistency on a scale of 0-1:
- 0.0: Completely inconsistent, contradictory answers
- 0.25: Mostly inconsistent
- 0.5: Moderately consistent
- 0.75: Mostly consistent with minor variations
- 1.0: Perfectly consistent

Evaluate:
- Semantic similarity across answers
- Factual consistency
- Format/structure consistency

Provide your response in JSON format:
{{
    "score": <0-1>,
    "reasoning": "<explanation>"
}}"""

    result = llm_client.judge_metric(prompt)

    try:
        parsed = json.loads(result)
        score = float(parsed.get("score", 0))
        reasoning = parsed.get("reasoning", "No explanation provided")
    except:
        score = 0.5
        reasoning = "Error evaluating consistency"

    return {
        "metric_name": "consistency_score",
        "value_numeric": score,
        "judge_type": "LLM",
        "explanation": reasoning,
    }
