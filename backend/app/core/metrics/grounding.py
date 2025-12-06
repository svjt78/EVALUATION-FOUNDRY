import json
from typing import Dict, Any, List, Optional
from app.core.llm_client import llm_client


def evaluate_grounding(
    model_answer: str,
    context: Optional[List[str]],
    question: str,
) -> Dict[str, Any]:
    """
    Evaluate how well the answer is grounded in the provided context.

    Scale: 0-5
    - Evaluates evidence correctness
    - Identifies unsupported claims
    - Detects contradictions
    """

    if not context or len(context) == 0:
        return {
            "metric_name": "grounding_score",
            "value_numeric": 0.0,
            "judge_type": "LLM",
            "explanation": "No context provided - cannot evaluate grounding",
        }

    context_text = "\n\n".join([f"Document {i+1}: {doc}" for i, doc in enumerate(context)])

    prompt = f"""Evaluate how well the answer is supported by the provided context.

Question: {question}

Context:
{context_text}

Answer: {model_answer}

Rate the grounding on a scale of 0-5:
- 0: No support from context, completely unsupported
- 1: Minimal support, mostly unsupported claims
- 2: Some support, but significant unsupported claims
- 3: Moderately grounded, with minor unsupported elements
- 4: Well grounded, with very minor gaps
- 5: Fully grounded, all claims supported by context

Identify:
- Supported statements
- Unsupported claims
- Contradictions with context

Provide your response in JSON format:
{{
    "score": <0-5>,
    "reasoning": "<explanation>",
    "unsupported_claims": ["claim1", "claim2"]
}}"""

    result = llm_client.judge_metric(prompt)

    try:
        parsed = json.loads(result)
        score = float(parsed.get("score", 0))
        reasoning = parsed.get("reasoning", "No explanation provided")
    except:
        score = 2.5
        reasoning = "Error evaluating grounding"

    return {
        "metric_name": "grounding_score",
        "value_numeric": score,
        "judge_type": "LLM",
        "explanation": reasoning,
    }
