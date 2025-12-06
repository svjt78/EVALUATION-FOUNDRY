# GenAI Evaluation Framework — Updated Specifications (Flat-File Prototype)

## 1. Overview

This document defines the full specification for a **lightweight Rapid Prototype** of a GenAI Evaluation Framework that supports:

- LLM-based solutions  
- RAG pipelines  
- Agentic / multi-step GenAI workflows  

The system evaluates models beyond accuracy, using rich qualitative and business-relevant metrics.

**NO database.**  
Instead, the prototype uses a **Flat File Storage Layer (JSON / NDJSON / CSV)** for ease of development, maintenance, and local execution.

---

## 2. Core Evaluation Metrics

### 2.1 Accuracy (Exact + Semantic)

Accuracy measures correctness of a model output compared to a gold-standard answer.

- **Types:**
  - Exact match (0/1)
  - Semantic accuracy (0–5 LLM score)
  - Step-level accuracy (agent workflows)
- **Captured Values:**
  - `accuracy_score` (float)
  - `accuracy_flag` (bool for exact match)
  - `explanation` (string)

---

### 2.2 Grounding Score

Measures how well the model’s output is supported by retrieved context.

- **Scale:** 0–5  
- **Evaluates:**
  - Evidence correctness  
  - Unsupported claims  
  - Contradictions  

---

### 2.3 Hallucination Rate

Indicates whether unsupported or fabricated statements appear.

- **Run level:** Boolean + explanation  
- **Batch level:**  
  `hallucination_rate = (# hallucinated / total runs)`

---

### 2.4 Context Relevance

Evaluates how relevant retrieved documents or tool outputs are for answering a question.

- **Scale:** 0–5  
- **Judges:**
  - Coverage of required facts  
  - Presence of irrelevant/noisy context  

---

### 2.5 Consistency

Evaluates stable and predictable behaviors.

- **Types:**
  - Intra-case (multiple runs with same input)  
  - Cross-case (rule consistency across test set)
- **Metrics:**
  - Similarity score (0–1)
  - Rule-adherence score

---

### 2.6 Business Value

Measures practical usefulness of the output in real workflows.

- **Scale:** 0–5  
- **Criteria:**
  - Completeness  
  - Actionability  
  - Compliance  
  - Safety  

---

## 3. Storage Layer — Flat File Architecture

### No Database.

All inputs, runs, outputs, and metrics are stored as **local JSON files**, optionally NDJSON for logs or CSV for exports.

### Folder Structure

```
data/
  scenarios.json
  model_configs.json

  runs/
    run_2025-12-07T10-12-01.json
    run_2025-12-07T10-15-33.json

  metrics/
    run_2025-12-07T10-12-01_metrics.json
    run_2025-12-07T10-15-33_metrics.json

  exports/
    all_metrics.csv
    summary.json
```

### Example Run File

```json
{
  "run_id": "2025-12-07T10-12-01",
  "scenario_id": "policy_QA",
  "test_case_id": "TC_01",
  "model_config_id": "RAG_v1",
  "input": { "question": "What is the deductible?" },
  "output": { "answer": "$1000" },
  "intermediate_steps": {
    "retrieved_docs": ["doc1", "doc2"]
  },
  "timestamp": "2025-12-07T10:12:01Z"
}
```

### Example Metrics File

```json
{
  "run_id": "2025-12-07T10-12-01",
  "metrics": [
    { "metric_name": "accuracy_score", "value_numeric": 5.0 },
    { "metric_name": "grounding_score", "value_numeric": 4.0 },
    { "metric_name": "context_relevance", "value_numeric": 5.0 },
    { "metric_name": "hallucination_flag", "value_text": "no" },
    { "metric_name": "business_value", "value_numeric": 4.5 }
  ]
}
```

---

## 4. Backend — FastAPI

FastAPI serves as the backend engine for:

- Triggering runs  
- Calling LLMs for generation  
- Calling LLM-as-judge  
- Reading/writing JSON files  
- Serving a REST API for the dashboard  

### Key Endpoints

- `POST /run` — execute evaluation for a test case  
- `GET /run/{run_id}` — fetch run details  
- `GET /metrics/{run_id}` — fetch metrics  
- `GET /scenarios` — list scenarios  
- `POST /scenarios` — add new test cases  
- `GET /summary` — aggregated statistics  

---

## 5. Frontend — Next.js + TailwindCSS

A lightweight dashboard for:

- Viewing model performance  
- Inspecting individual runs  
- Comparing model configurations  
- Viewing retrieval logs & agent traces  

### Pages

```
/
  Dashboard summary (avg accuracy, grounding, hallucination rate)

/runs
  List of runs with filter: scenario, model, date

/run/[run_id]
  Full details: input, output, metrics, retrievals, agent steps

/scenarios
  Test case management

/configs
  Model configuration list
```

---

## 6. Evaluation Engine

Evaluation is performed through pluggable Python evaluators:

```
core/evaluator.py
core/metrics/accuracy.py
core/metrics/grounding.py
core/metrics/hallucination.py
core/metrics/context_relevance.py
core/metrics/consistency.py
core/metrics/business_value.py
```

Each evaluator returns:

```python
{
  "metric_name": "grounding_score",
  "value_numeric": 4.5,
  "judge_type": "LLM",
  "value_text": "Mostly grounded"
}
```

---

## 7. LLM-as-Judge Templates

### Accuracy

```
Compare the model answer to the expected answer.
Return:
- accuracy_score (0–5)
- reasoning
```

### Grounding

```
Rate 0–5: How well is the answer supported by the provided context?
Identify unsupported statements.
```

### Hallucination

```
Does the answer contain unsupported or fabricated statements?
Return yes/no + explanation.
```

### Context Relevance

```
Given the question and retrieved docs, rate their relevance (0–5).
```

### Business Value

```
Evaluate the usefulness, actionability, and compliance of the answer.
Score 0–5.
```

---

## 8. Agent Evaluation

Agentic flows are evaluated at both:

### Step-Level Evaluation
- Was each tool used correctly?
- Were parameters valid?
- Did the sequence make sense?

### Final Output Evaluation
- Accuracy  
- Grounding  
- Business value  
- Hallucination  
- Rule adherence  

Agent traces stored in:

```
run_file["intermediate_steps"]["agent_trace"]
```

---

## 9. Prototype Tech Stack Summary

| Layer | Technology |
|-------|------------|
| Backend API | **FastAPI (Python)** |
| LLM Provider | **OpenAI (GPT‑4.1 / GPT‑4o-mini)** |
| Retrieval (optional) | In-memory vector store or FAISS |
| Agentic (optional) | LangGraph |
| Storage | **Flat Files (JSON / NDJSON / CSV)** |
| Frontend | **Next.js + Tailwind** |
| Charts | Recharts / Chart.js |
| Analysis | Jupyter Notebooks |

---

## 10. Prototype Milestones

### Iteration 0
- File storage layer  
- Basic FastAPI endpoints  

### Iteration 1
- RAG evaluation  
- Accuracy, grounding, hallucination  

### Iteration 2
- Business value  
- Next.js dashboard  

### Iteration 3
- Agent support  
- Export features  

---

## 11. End

This specification defines a fully minimal yet scalable architecture for evaluating GenAI, RAG, and Agentic workflows **without requiring a database**, using clean flat-file storage and modular evaluation components.
