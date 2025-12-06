import json
from typing import Dict, Any, List, Optional
from app.core.llm_client import llm_client


def evaluate_hallucination(
    model_answer: str,
    context: Optional[List[str]],
    question: str,
) -> Dict[str, Any]:
    """
    Detect whether the answer contains unsupported or fabricated statements.

    Returns:
    - Boolean (yes/no) + explanation
    """

    if not context or len(context) == 0:
        return {
            "metric_name": "hallucination_flag",
            "value_text": "unknown",
            "judge_type": "LLM",
            "explanation": "No context provided - cannot detect hallucination",
        }

    context_text = "\n\n".join([f"Document {i+1}: {doc}" for i, doc in enumerate(context)])

    prompt = f"""Determine if the answer contains hallucinated (fabricated or unsupported) information.

Question: {question}

Context:
{context_text}

Answer: {model_answer}

Does the answer contain hallucinations (fabricated facts, unsupported claims, or information not present in the context)?

Provide your response in JSON format:
{{
    "hallucination": "<yes/no>",
    "reasoning": "<explanation>",
    "fabricated_statements": ["statement1", "statement2"]
}}"""

    result = llm_client.judge_metric(prompt)

    try:
        parsed = json.loads(result)
        hallucination = parsed.get("hallucination", "unknown").lower()
        reasoning = parsed.get("reasoning", "No explanation provided")
    except:
        hallucination = "unknown"
        reasoning = "Error evaluating hallucination"

    return {
        "metric_name": "hallucination_flag",
        "value_text": hallucination,
        "judge_type": "LLM",
        "explanation": reasoning,
    }
