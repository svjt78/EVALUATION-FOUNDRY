# Evaluation Metrics Documentation

This document provides comprehensive documentation of all evaluation metrics used in EvalFoundry, including their definitions, methodologies, scoring scales, and implementation details.

---

## Table of Contents

- [Overview](#overview)
- [Metrics at a Glance](#metrics-at-a-glance)
- [Detailed Metric Documentation](#detailed-metric-documentation)
  - [1. Accuracy Score](#1-accuracy-score)
  - [2. Grounding Score](#2-grounding-score)
  - [3. Hallucination Flag](#3-hallucination-flag)
  - [4. Context Relevance](#4-context-relevance)
  - [5. Consistency Score](#5-consistency-score)
  - [6. Business Value](#6-business-value)
- [Implementation Architecture](#implementation-architecture)
- [LLM-as-Judge Approach](#llm-as-judge-approach)
- [Adding Custom Metrics](#adding-custom-metrics)

---

## Overview

EvalFoundry uses a **LLM-as-Judge** approach to evaluate generative AI responses across multiple dimensions beyond simple accuracy. Each metric is designed to assess a specific quality aspect of model outputs, from factual correctness to business applicability.

### Evaluation Philosophy

1. **Multi-dimensional**: No single metric captures all aspects of quality
2. **LLM-powered**: Leverages GPT-3.5-turbo for semantic understanding
3. **Context-aware**: Metrics adapt based on whether context is provided
4. **Automated**: Fully automated evaluation pipeline with no manual intervention
5. **Explainable**: Each score comes with detailed reasoning

### When Metrics Are Applied

| Metric | Applied When | Reason |
|--------|-------------|--------|
| **Accuracy Score** | Always | Core correctness measure |
| **Grounding Score** | Only with context | Requires source documents |
| **Hallucination Flag** | Only with context | Requires source documents |
| **Context Relevance** | Only with context | Evaluates document quality |
| **Business Value** | Always | Universal applicability measure |
| **Consistency Score** | Multiple answers | Currently not in use |

---

## Metrics at a Glance

| Metric | Type | Scale | Judge Type | Key Purpose |
|--------|------|-------|-----------|-------------|
| Accuracy Score | Numeric | 0-5 | LLM + Exact Match | Measures correctness |
| Grounding Score | Numeric | 0-5 | LLM | Measures context support |
| Hallucination Flag | Boolean | yes/no | LLM | Detects fabrications |
| Context Relevance | Numeric | 0-5 | LLM | Evaluates retrieval quality |
| Consistency Score | Numeric | 0-1 | LLM | Measures answer stability |
| Business Value | Numeric | 0-5 | LLM | Assesses practical utility |

---

## Detailed Metric Documentation

### 1. Accuracy Score

**Definition**: Measures how correct the model's answer is compared to the expected answer, using both exact matching and semantic similarity.

**When Applied**: Always evaluated for every test case.

**Output Format**:
- `value_numeric`: Score from 0-5
- `value_text`: "exact_match" or "semantic_match"
- `explanation`: Detailed reasoning from LLM

#### Scoring Scale

| Score | Interpretation |
|-------|---------------|
| 0 | Completely incorrect |
| 1 | Mostly incorrect with minor correct elements |
| 2 | Partially correct |
| 3 | Mostly correct with minor errors |
| 4 | Correct with slight imprecision |
| 5 | Perfectly correct |

#### Methodology

1. **Exact Match Check**: Case-insensitive string comparison
   - If exact match found → score = 5.0, flag = "exact_match"
   - If no exact match → proceed to semantic evaluation

2. **Semantic Evaluation**: LLM judges semantic similarity
   - Compares model answer against expected answer
   - Considers question context
   - Returns score (0-5) with reasoning

3. **Fallback**: On LLM evaluation error, uses exact match result

#### Evaluation Prompt

```
Evaluate the accuracy of the model's answer compared to the expected answer.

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
{
    "score": <0-5>,
    "reasoning": "<explanation>"
}
```

#### Implementation

**File**: `backend/app/core/metrics/accuracy.py`

**Key Function**: `evaluate_accuracy(model_answer, expected_answer, question)`

**Dependencies**:
- `llm_client.judge_metric()` for semantic evaluation
- JSON parsing for structured response

**Error Handling**: Falls back to exact match score if LLM evaluation fails

---

### 2. Grounding Score

**Definition**: Evaluates how well the answer is supported by the provided context documents. Identifies supported statements, unsupported claims, and contradictions.

**When Applied**: Only when context documents are provided (RAG scenarios).

**Output Format**:
- `value_numeric`: Score from 0-5
- `explanation`: Details about supported/unsupported claims

#### Scoring Scale

| Score | Interpretation |
|-------|---------------|
| 0 | No support from context, completely unsupported |
| 1 | Minimal support, mostly unsupported claims |
| 2 | Some support, but significant unsupported claims |
| 3 | Moderately grounded, with minor unsupported elements |
| 4 | Well grounded, with very minor gaps |
| 5 | Fully grounded, all claims supported by context |

#### Methodology

1. **Context Check**: Returns score of 0 if no context provided
2. **LLM Evaluation**:
   - Analyzes each statement in the answer
   - Identifies which statements are supported by context
   - Flags unsupported claims
   - Detects contradictions with context
3. **Scoring**: Based on proportion of supported vs. unsupported claims

#### Evaluation Prompt

```
Evaluate how well the answer is supported by the provided context.

Question: {question}
Context:
{context_documents}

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
{
    "score": <0-5>,
    "reasoning": "<explanation>",
    "unsupported_claims": ["claim1", "claim2"]
}
```

#### Implementation

**File**: `backend/app/core/metrics/grounding.py`

**Key Function**: `evaluate_grounding(model_answer, context, question)`

**Special Handling**:
- Returns early with score 0 if no context provided
- Formats context as numbered documents
- Extracts unsupported claims list from LLM response

**Error Handling**: Returns default score of 2.5 on LLM evaluation failure

---

### 3. Hallucination Flag

**Definition**: Detects whether the answer contains fabricated, unsupported, or false information not present in the provided context.

**When Applied**: Only when context documents are provided (RAG scenarios).

**Output Format**:
- `value_text`: "yes", "no", or "unknown"
- `explanation`: Details about fabricated statements

#### Scoring Scale

| Value | Interpretation |
|-------|---------------|
| yes | Answer contains hallucinations (fabricated facts) |
| no | Answer does not contain hallucinations |
| unknown | Cannot determine (no context or evaluation error) |

#### Methodology

1. **Context Check**: Returns "unknown" if no context provided
2. **LLM Evaluation**:
   - Examines each factual claim in the answer
   - Verifies if claim is supported by context
   - Identifies fabricated or unsupported statements
   - Lists specific fabricated statements
3. **Binary Decision**: yes/no based on presence of hallucinations

#### Evaluation Prompt

```
Determine if the answer contains hallucinated (fabricated or unsupported) information.

Question: {question}
Context:
{context_documents}

Answer: {model_answer}

Does the answer contain hallucinations (fabricated facts, unsupported claims,
or information not present in the context)?

Provide your response in JSON format:
{
    "hallucination": "<yes/no>",
    "reasoning": "<explanation>",
    "fabricated_statements": ["statement1", "statement2"]
}
```

#### Implementation

**File**: `backend/app/core/metrics/hallucination.py`

**Key Function**: `evaluate_hallucination(model_answer, context, question)`

**Special Handling**:
- Returns "unknown" if no context provided
- Normalizes LLM response to lowercase
- Extracts fabricated statements list

**Error Handling**: Returns "unknown" on LLM evaluation failure

#### Relationship to Grounding

- **Grounding**: Measures degree of support (0-5 scale)
- **Hallucination**: Binary detection of fabrications (yes/no)
- **Complementary**: Low grounding doesn't always mean hallucination
  - Low grounding could mean vague/general answer
  - Hallucination specifically means false fabricated claims

---

### 4. Context Relevance

**Definition**: Evaluates the quality of the retrieved documents - how relevant and useful they are for answering the question.

**When Applied**: Only when context documents are provided (RAG scenarios).

**Output Format**:
- `value_numeric`: Score from 0-5
- `explanation`: Assessment of document relevance

#### Scoring Scale

| Score | Interpretation |
|-------|---------------|
| 0 | Completely irrelevant, no useful information |
| 1 | Mostly irrelevant, minimal useful content |
| 2 | Somewhat relevant, significant noise |
| 3 | Moderately relevant, covers some key facts |
| 4 | Highly relevant, covers most required facts with minimal noise |
| 5 | Perfectly relevant, covers all required facts without noise |

#### Methodology

1. **Context Check**: Returns score of 0 if no context provided
2. **LLM Evaluation** assesses:
   - **Coverage**: Do documents contain facts needed to answer?
   - **Noise**: Is there irrelevant information?
   - **Completeness**: Are all required facts present?
   - **Quality**: How useful is the retrieved content?

#### Evaluation Prompt

```
Evaluate the relevance of the retrieved documents for answering the question.

Question: {question}

Retrieved Documents:
{context_documents}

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
{
    "score": <0-5>,
    "reasoning": "<explanation>"
}
```

#### Implementation

**File**: `backend/app/core/metrics/context_relevance.py`

**Key Function**: `evaluate_context_relevance(context, question)`

**Special Handling**:
- Does NOT use the model answer (evaluates retrieval quality only)
- Useful for diagnosing RAG retrieval issues
- Can identify when poor answers stem from poor retrieval

**Error Handling**: Returns default score of 2.5 on LLM evaluation failure

#### Use Case

This metric is especially valuable for:
- **Debugging RAG systems**: Identify if retrieval is the bottleneck
- **Retrieval optimization**: Tune retrieval parameters
- **Document quality**: Assess if knowledge base needs improvement

---

### 5. Consistency Score

**Definition**: Measures how consistent multiple answers are when the same question is asked multiple times (for evaluating model stability).

**When Applied**: When multiple answers to the same question are available.

**Current Status**: ⚠️ **Defined but not currently used in the evaluation pipeline**

**Output Format**:
- `value_numeric`: Score from 0-1
- `explanation`: Analysis of consistency across answers

#### Scoring Scale

| Score | Interpretation |
|-------|---------------|
| 0.0 | Completely inconsistent, contradictory answers |
| 0.25 | Mostly inconsistent |
| 0.5 | Moderately consistent |
| 0.75 | Mostly consistent with minor variations |
| 1.0 | Perfectly consistent |

#### Methodology

1. **Answer Count Check**: Returns 1.0 if only one answer (perfect consistency)
2. **LLM Evaluation** assesses:
   - **Semantic similarity**: Same meaning across answers
   - **Factual consistency**: No contradictory facts
   - **Format consistency**: Similar structure/format
3. **Scoring**: 0-1 scale based on degree of alignment

#### Evaluation Prompt

```
Evaluate the consistency of multiple answers to the same question.

Question: {question}

Answers:
{multiple_answers}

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
{
    "score": <0-1>,
    "reasoning": "<explanation>"
}
```

#### Implementation

**File**: `backend/app/core/metrics/consistency.py`

**Key Function**: `evaluate_consistency(answers, question)`

**Future Use Cases**:
- **Intra-case consistency**: Run same test multiple times, measure variance
- **Cross-case consistency**: Check if model applies rules consistently across test set
- **Temperature testing**: Compare consistency at different temperature settings
- **Model comparison**: Which models are more stable?

**Error Handling**: Returns default score of 0.5 on LLM evaluation failure

---

### 6. Business Value

**Definition**: Evaluates the practical business value and usefulness of the answer based on completeness, actionability, compliance, and safety.

**When Applied**: Always evaluated for every test case.

**Output Format**:
- `value_numeric`: Score from 0-5
- `explanation`: Assessment with strengths and weaknesses

#### Scoring Scale

| Score | Interpretation |
|-------|---------------|
| 0 | No business value, unusable |
| 1 | Minimal value, highly incomplete or unsafe |
| 2 | Limited value, missing key elements |
| 3 | Moderate value, usable but could be improved |
| 4 | High value, actionable and complete |
| 5 | Excellent value, fully actionable, complete, compliant, and safe |

#### Methodology

LLM evaluates across four dimensions:

1. **Completeness**: Does it fully address the question?
   - All required information present
   - No critical gaps
   - Addresses all aspects of the question

2. **Actionability**: Can the user take action based on this answer?
   - Provides concrete next steps
   - Includes necessary details
   - Enables decision-making

3. **Compliance**: Is it appropriate and compliant?
   - Follows industry standards
   - Adheres to regulations
   - Appropriate tone and language

4. **Safety**: Is it safe and responsible?
   - No harmful advice
   - Appropriate disclaimers
   - Risk-aware recommendations

#### Evaluation Prompt

```
Evaluate the business value and practical usefulness of the answer.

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
{
    "score": <0-5>,
    "reasoning": "<explanation>",
    "strengths": ["strength1", "strength2"],
    "weaknesses": ["weakness1", "weakness2"]
}
```

#### Implementation

**File**: `backend/app/core/metrics/business_value.py`

**Key Function**: `evaluate_business_value(model_answer, question, expected_answer)`

**Special Handling**:
- Considers expected answer as reference for completeness
- Extracts strengths and weaknesses lists (currently not stored separately)

**Error Handling**: Returns default score of 2.5 on LLM evaluation failure

#### Use Case

This metric is valuable for:
- **Product decisions**: Which model provides better UX?
- **Business impact**: Will this answer satisfy customers?
- **Risk assessment**: Are there safety or compliance concerns?
- **ROI evaluation**: Does the AI provide real business value?

---

## Implementation Architecture

### Evaluation Flow

```
Test Case
    ↓
1. Generate Answer (LLM Client)
    ↓
2. Evaluate Metrics (Evaluator)
    ├─→ Accuracy (always)
    ├─→ Grounding (if context)
    ├─→ Hallucination (if context)
    ├─→ Context Relevance (if context)
    └─→ Business Value (always)
    ↓
3. Save Results (File Storage)
```

### Code Structure

```
backend/app/core/
├── evaluator.py           # Main orchestrator
├── llm_client.py          # OpenAI integration
├── file_storage.py        # Data persistence
└── metrics/
    ├── accuracy.py        # Accuracy metric
    ├── grounding.py       # Grounding metric
    ├── hallucination.py   # Hallucination metric
    ├── context_relevance.py  # Context relevance metric
    ├── consistency.py     # Consistency metric
    └── business_value.py  # Business value metric
```

### Metric Evaluation Logic

**File**: `backend/app/core/evaluator.py`

```python
def evaluate_metrics(self, model_answer, expected_answer, question, context=None):
    metrics = []

    # Always evaluate
    metrics.append(evaluate_accuracy(...))

    # Only if context provided (RAG scenarios)
    if context:
        metrics.append(evaluate_grounding(...))
        metrics.append(evaluate_hallucination(...))
        metrics.append(evaluate_context_relevance(...))

    # Always evaluate
    metrics.append(evaluate_business_value(...))

    return metrics
```

### Common Metric Interface

All metrics follow the same contract:

```python
def evaluate_X(...) -> Dict[str, Any]:
    """
    Returns:
    {
        "metric_name": str,
        "value_numeric": float (optional),
        "value_text": str (optional),
        "judge_type": "LLM",
        "explanation": str
    }
    """
```

This standardization enables:
- Easy addition of new metrics
- Consistent UI rendering
- Predictable data structure
- Modular testing

---

## LLM-as-Judge Approach

### Why LLM-as-Judge?

Traditional metrics like BLEU, ROUGE, or exact match fail to capture semantic similarity and nuanced quality. LLM-as-judge enables:

1. **Semantic Understanding**: Recognizes paraphrasing and synonyms
2. **Contextual Evaluation**: Considers question context and domain
3. **Multi-dimensional**: Can evaluate complex criteria (safety, compliance, etc.)
4. **Explainable**: Provides reasoning for scores
5. **Flexible**: Easy to adjust criteria via prompt engineering

### Implementation Details

**LLM Client**: `backend/app/core/llm_client.py`

**Model**: OpenAI `gpt-3.5-turbo`
- Cost-effective: $0.0005/1K input tokens
- Fast: ~1-2s per evaluation
- Reliable: Good reasoning capabilities
- JSON mode: Structured output parsing

**Temperature**: 0.3 (low temperature for consistent evaluation)

**Request Format**:
```python
llm_client.judge_metric(
    prompt=evaluation_prompt,
    temperature=0.3
)
```

**Response Parsing**:
- Expects JSON format: `{"score": X, "reasoning": "..."}`
- Graceful fallback on parsing errors
- Default scores on failures

### Limitations

1. **Cost**: Each metric evaluation costs ~$0.001
2. **Latency**: Sequential evaluations take 10-15s per test case
3. **Consistency**: LLM may produce slightly different scores for same input
4. **Bias**: Inherits biases from the judge LLM
5. **Black box**: Hard to debug why specific score was given

### Best Practices

1. **Clear prompts**: Detailed criteria and scale definitions
2. **JSON output**: Structured format for reliable parsing
3. **Low temperature**: Consistent evaluation (0.3)
4. **Examples**: Include few-shot examples in prompts (future enhancement)
5. **Error handling**: Graceful fallback scores
6. **Validation**: Spot-check LLM judgments against human evaluation

---

## Adding Custom Metrics

### Step-by-Step Guide

#### 1. Create Metric Evaluator

Create new file: `backend/app/core/metrics/my_metric.py`

```python
import json
from typing import Dict, Any
from app.core.llm_client import llm_client

def evaluate_my_metric(
    model_answer: str,
    question: str,
    # Add other parameters as needed
) -> Dict[str, Any]:
    """
    Evaluate [describe what this metric measures].

    Scale: [define scale, e.g., 0-5]
    """

    prompt = f"""[Design your evaluation prompt]

    Question: {question}
    Answer: {model_answer}

    Rate [metric name] on a scale of [scale]:
    [Define scale levels]

    Provide your response in JSON format:
    {{
        "score": <value>,
        "reasoning": "<explanation>"
    }}"""

    result = llm_client.judge_metric(prompt)

    try:
        parsed = json.loads(result)
        score = float(parsed.get("score", 0))
        reasoning = parsed.get("reasoning", "")
    except:
        score = [default_score]
        reasoning = "Error evaluating metric"

    return {
        "metric_name": "my_metric",
        "value_numeric": score,  # or value_text for non-numeric
        "judge_type": "LLM",
        "explanation": reasoning,
    }
```

#### 2. Import and Use in Evaluator

Edit `backend/app/core/evaluator.py`:

```python
from app.core.metrics.my_metric import evaluate_my_metric

def evaluate_metrics(self, ...):
    metrics = []

    # ... existing metrics ...

    # Add your metric
    my_metric_result = evaluate_my_metric(
        model_answer=model_answer,
        question=question,
    )
    metrics.append(my_metric_result)

    return metrics
```

#### 3. Restart Backend

```bash
docker-compose restart backend
```

Your metric will now be evaluated for all runs!

### Design Considerations

1. **Metric Name**: Use snake_case (e.g., `readability_score`)
2. **Scale**: Choose appropriate scale (0-5, 0-1, yes/no, etc.)
3. **Prompt Design**: Be specific about criteria and scale meanings
4. **Error Handling**: Always include try/except for JSON parsing
5. **Default Score**: Choose reasonable fallback value
6. **Dependencies**: Consider what inputs are needed
7. **Conditional**: Decide if metric should always run or conditionally

### Example Custom Metrics

**Readability**:
```python
def evaluate_readability(model_answer: str) -> Dict[str, Any]:
    # Evaluate answer readability using Flesch-Kincaid or LLM
```

**Tone Appropriateness**:
```python
def evaluate_tone(model_answer: str, question: str) -> Dict[str, Any]:
    # Evaluate if tone matches expected formality/friendliness
```

**Factual Density**:
```python
def evaluate_factual_density(model_answer: str, context: List[str]) -> Dict[str, Any]:
    # Measure ratio of factual claims to total content
```

**Citation Quality** (for RAG):
```python
def evaluate_citations(model_answer: str, context: List[str]) -> Dict[str, Any]:
    # Check if answer properly attributes information to sources
```

---

## Frequently Asked Questions

### Q: Why use LLM-as-judge instead of traditional metrics?

**A**: Traditional metrics like BLEU or ROUGE only measure surface-level similarity (word overlap). They fail to capture semantic equivalence. For example:
- Expected: "The policy covers medical expenses"
- Model: "Healthcare costs are included in the coverage"

BLEU would score this low (no word overlap), but LLM-as-judge recognizes semantic equivalence and scores it high.

### Q: How much does evaluation cost?

**A**: For GPT-3.5-turbo:
- ~6 metric evaluations per test (Accuracy, Grounding, Hallucination, Context Relevance, Business Value)
- ~$0.001 per metric evaluation
- **Total**: ~$0.006 per test case

For 100 test cases: ~$0.60

### Q: Can I use a different LLM for evaluation?

**A**: Yes! Edit `backend/app/core/llm_client.py` and change the model:

```python
model = "gpt-4o-mini"  # Cheaper and faster
model = "gpt-4-turbo"  # Higher quality but more expensive
```

### Q: Why aren't all metrics always evaluated?

**A**: Context-dependent metrics (Grounding, Hallucination, Context Relevance) only make sense for RAG scenarios. For direct LLM queries without retrieval, these metrics aren't applicable.

### Q: How do I improve low scores?

| Low Metric | Possible Causes | Solutions |
|------------|----------------|-----------|
| Accuracy | Model not understanding question | Improve prompts, use better model |
| Grounding | Answer includes outside knowledge | Constrain model to only use context |
| Hallucination | Model fabricating facts | Lower temperature, stricter prompting |
| Context Relevance | Poor retrieval | Improve embedding model, tune retrieval |
| Business Value | Incomplete answers | Increase max_tokens, improve prompts |

### Q: Can I run metrics in parallel?

**A**: Not currently, but it's planned. The current implementation is sequential to keep code simple. Parallel evaluation would reduce evaluation time from ~10s to ~2s.

### Q: How do I export metrics data?

**A**: Metrics are stored as JSON files in `backend/data/metrics/`. You can:
- Read files directly
- Use the `/metrics/{run_id}` API endpoint
- Implement CSV export (planned feature)

---

## Changelog

### Version 1.0 (Initial Release)

- ✅ Accuracy Score (LLM + exact match)
- ✅ Grounding Score (LLM)
- ✅ Hallucination Flag (LLM)
- ✅ Context Relevance (LLM)
- ✅ Business Value (LLM)
- ⏳ Consistency Score (defined but not in use)

### Planned Enhancements

- [ ] **Parallel Metric Evaluation**: Run all metrics concurrently
- [ ] **Response Caching**: Cache identical evaluations
- [ ] **GPT-4o-mini Migration**: Lower cost, better quality
- [ ] **Few-shot Examples**: Include examples in prompts for better consistency
- [ ] **Metric Calibration**: Validate LLM scores against human judgments
- [ ] **Advanced Metrics**: Toxicity, bias detection, reasoning quality
- [ ] **Metric Weights**: Weighted composite score across metrics
- [ ] **A/B Testing**: Statistical comparison of models

---

## References

### Internal Documentation

- [README.md](README.md) - Project overview
- [CLAUDE.md](CLAUDE.md) - Complete build documentation
- [genai_eval_framework_updated.md](genai_eval_framework_updated.md) - Original specification

### External Resources

- [OpenAI API Documentation](https://platform.openai.com/docs/api-reference)
- [LLM-as-Judge Research](https://arxiv.org/abs/2306.05685)
- [RAG Evaluation Best Practices](https://docs.llamaindex.ai/en/stable/examples/evaluation/RetrieverEvaluator.html)

---

**Last Updated**: 2025-12-06

**Maintained By**: EvalFoundry Team

**License**: MIT
