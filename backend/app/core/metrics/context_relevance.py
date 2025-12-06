import json
from typing import Dict, Any, List, Optional
from app.core.llm_client import llm_client


def evaluate_context_relevance(
    context: Optional[List[str]],
    question: str,
) -> Dict[str, Any]:
    """
    Evaluate how relevant the retrieved documents are for answering the question.

    Scale: 0-5
    - Judges coverage of required facts
    - Identifies irrelevant/noisy context
    """

    if not context or len(context) == 0:
        return {
            "metric_name": "context_relevance",
            "value_numeric": 0.0,
            "judge_type": "LLM",
            "explanation": "No context provided",
        }

    context_text = "\n\n".join([f"Document {i+1}: {doc}" for i, doc in enumerate(context)])

    prompt = f"""Evaluate the relevance of the retrieved documents for answering the question.

Question: {question}

Retrieved Documents:
{context_text}

Rate the context relevance on a scale of 0-5:
- 0: Completely irrelevant, no useful information
- 1: Mostly irrelevant, minimal useful content
- 2: Somewhat relevant, significant noise
- 3: Moderately relevant, covers some key facts
- 4: Highly relevant, covers most required facts with minimal noise
- 5: Perfectly relevant, covers all required facts without noise

Evaluate:
- Coverage of facts needed to answer the question
- Presence of irrelevant or noisy information
- Overall usefulness of the context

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
        score = 2.5
        reasoning = "Error evaluating context relevance"

    return {
        "metric_name": "context_relevance",
        "value_numeric": score,
        "judge_type": "LLM",
        "explanation": reasoning,
    }
