# EvalFoundry

<div align="center">

**A Comprehensive GenAI Evaluation Framework**

*Evaluate LLM-based solutions, RAG pipelines, and agentic workflows with production-grade metrics*

[![Python](https://img.shields.io/badge/Python-3.11-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green.svg)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Evaluation Metrics](#evaluation-metrics)
- [Project Structure](#project-structure)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

**EvalFoundry** is a lightweight yet powerful evaluation framework designed to assess GenAI solutions beyond simple accuracy metrics. It provides a comprehensive suite of evaluation criteria specifically tailored for:

- **LLM Applications**: Direct language model outputs
- **RAG (Retrieval-Augmented Generation) Pipelines**: Context-aware question answering
- **Agentic Workflows**: Multi-step AI agent behaviors (future support)

Unlike traditional evaluation frameworks that focus solely on accuracy, EvalFoundry evaluates **real-world business value** through six critical dimensions: accuracy, grounding, hallucination detection, context relevance, consistency, and business value.

### Why EvalFoundry?

✅ **No Database Required** - Uses flat-file JSON storage for rapid prototyping
✅ **LLM-as-Judge** - Automated evaluation using OpenAI's GPT-3.5-turbo
✅ **Comprehensive Metrics** - 6 evaluation dimensions with detailed explanations
✅ **Production-Ready UI** - Modern dashboard for metric visualization
✅ **Docker-Native** - Full containerization with hot reload for development
✅ **Open Source** - MIT licensed, fully customizable

---

## ✨ Key Features

### 🎯 Comprehensive Evaluation Metrics

| Metric | Scale | Description |
|--------|-------|-------------|
| **Accuracy** | 0-5 | Semantic correctness compared to expected answer |
| **Grounding Score** | 0-5 | How well the answer is supported by retrieved context |
| **Hallucination Detection** | Yes/No | Identifies fabricated or unsupported statements |
| **Context Relevance** | 0-5 | Quality and relevance of retrieved documents |
| **Consistency** | 0-1 | Answer stability across multiple runs |
| **Business Value** | 0-5 | Practical usefulness, actionability, and compliance |

### 🏗️ Flexible Architecture

- **Flat-File Storage**: JSON-based persistence - no database setup required
- **Modular Design**: Each metric is independently evaluable
- **Extensible**: Easy to add custom metrics or evaluation criteria
- **Stateless API**: RESTful design for easy integration

### 🚀 Developer Experience

- **Hot Reload**: Instant feedback during development
- **Auto-Generated API Docs**: Interactive OpenAPI documentation
- **Type Safety**: Full TypeScript frontend, Pydantic backend
- **Containerized**: One command to start everything

---

## 🚀 Quick Start

### Prerequisites

- **Docker** (v20.10+) and **Docker Compose** (v2.0+)
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))

### Installation

1. **Clone the repository** (or navigate to project directory)

```bash
cd EvalFoundry
```

2. **Configure your OpenAI API Key**

Edit the `.env` file in the root directory:

```bash
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
```

> ⚠️ **Important**: Replace with your actual OpenAI API key. The application will not work without a valid key.

3. **Start the application**

```bash
docker-compose up --build
```

The first build may take 2-3 minutes. Subsequent starts will be faster.

4. **Access the application**

- **Frontend Dashboard**: http://localhost:3005
- **Backend API**: http://localhost:8005
- **Interactive API Docs**: http://localhost:8005/docs
- **Health Check**: http://localhost:8005/health

### Your First Evaluation

1. Open http://localhost:3005 in your browser
2. Navigate to **Scenarios** page
3. Select a model configuration (e.g., "RAG GPT-3.5 Standard")
4. Click **Run Test** on any test case
5. View results in the **Runs** page
6. Click on a run to see detailed metrics and explanations

---

## 🏗️ Architecture

### System Design

```
┌─────────────────────────────────────────────────────────────┐
│                     User Browser                             │
│                    (localhost:3005)                          │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ HTTP/REST
                            │
┌───────────────────────────▼─────────────────────────────────┐
│               Next.js Frontend (React)                       │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐  │
│  │Dashboard │  Runs    │Run Detail│Scenarios │ Configs  │  │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘  │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ API Calls
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                  FastAPI Backend                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  API Routes: /run, /scenarios, /metrics, /summary    │  │
│  └────────────────┬─────────────────────────────────────┘  │
│                   │                                          │
│  ┌────────────────▼──────────────┐  ┌──────────────────┐  │
│  │   Evaluation Engine            │  │  LLM Client      │  │
│  │  ┌──────────────────────────┐ │  │  (OpenAI)        │  │
│  │  │ Accuracy Evaluator       │ │  │  GPT-3.5-turbo   │  │
│  │  │ Grounding Evaluator      │ │  └──────────────────┘  │
│  │  │ Hallucination Evaluator  │ │                         │
│  │  │ Context Evaluator        │ │                         │
│  │  │ Business Value Evaluator │ │                         │
│  │  │ Consistency Evaluator    │ │                         │
│  │  └──────────────────────────┘ │                         │
│  └────────────────┬──────────────┘                         │
│                   │                                          │
│  ┌────────────────▼──────────────┐                         │
│  │   File Storage Layer          │                         │
│  │   (JSON/NDJSON)               │                         │
│  └───────────────────────────────┘                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Persisted via Docker Volumes
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                   Local File System                          │
│            backend/data/                                     │
│            ├── scenarios.json                                │
│            ├── model_configs.json                            │
│            ├── runs/                                         │
│            ├── metrics/                                      │
│            └── exports/                                      │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Frontend** | Next.js | 14.0 | React-based UI framework |
| | React | 18.2 | Component library |
| | TailwindCSS | 3.4 | Utility-first CSS |
| | TypeScript | 5.3 | Type safety |
| **Backend** | FastAPI | 0.104 | High-performance API framework |
| | Python | 3.11 | Programming language |
| | Pydantic | 2.5 | Data validation |
| | OpenAI SDK | 1.3 | LLM integration |
| **Infrastructure** | Docker | 20.10+ | Containerization |
| | Docker Compose | 2.0+ | Multi-container orchestration |
| **Storage** | JSON | - | Flat-file persistence |
| **Testing** | pytest | 7.4 | Backend testing |

---

## 📊 Evaluation Metrics

### 1. Accuracy Score (0-5)

**Purpose**: Measures how correct the model's answer is compared to the expected answer.

- **0**: Completely incorrect
- **1-2**: Partially correct with major errors
- **3**: Mostly correct with minor errors
- **4**: Correct with slight imprecision
- **5**: Perfectly correct

**Evaluation Method**:
- Exact match check (binary)
- LLM-as-judge semantic comparison

**Example Output**:
```json
{
  "metric_name": "accuracy_score",
  "value_numeric": 4.5,
  "explanation": "Answer is semantically correct with minor wording differences"
}
```

### 2. Grounding Score (0-5)

**Purpose**: Evaluates how well the answer is supported by the provided context.

- **0**: No support from context
- **1-2**: Minimal support, mostly unsupported claims
- **3**: Moderately grounded with minor gaps
- **4**: Well grounded with very minor unsupported elements
- **5**: Fully grounded, all claims supported

**Evaluation Criteria**:
- Evidence correctness
- Unsupported claims detection
- Contradiction identification

### 3. Hallucination Detection (Yes/No)

**Purpose**: Identifies whether the model fabricated information not present in the context.

**Detection Focus**:
- Fabricated facts
- Unsupported statistics
- Made-up references
- Invented details

**Example Output**:
```json
{
  "metric_name": "hallucination_flag",
  "value_text": "no",
  "explanation": "All statements are supported by the provided context"
}
```

### 4. Context Relevance (0-5)

**Purpose**: Assesses the quality and relevance of retrieved documents.

- **0**: Completely irrelevant
- **1-2**: Mostly irrelevant with significant noise
- **3**: Moderately relevant, covers some key facts
- **4**: Highly relevant with minimal noise
- **5**: Perfectly relevant, all necessary information present

**Evaluation Criteria**:
- Coverage of required facts
- Presence of irrelevant information
- Overall usefulness for answering the question

### 5. Consistency Score (0-1)

**Purpose**: Measures the stability of answers across multiple runs.

- **0.0**: Completely inconsistent, contradictory
- **0.5**: Moderately consistent
- **1.0**: Perfectly consistent

**Use Cases**:
- Intra-case: Multiple runs with same input
- Cross-case: Rule adherence across test set

### 6. Business Value (0-5)

**Purpose**: Evaluates practical usefulness in real-world scenarios.

**Evaluation Dimensions**:
- **Completeness**: Does it fully address the question?
- **Actionability**: Can users take action based on this answer?
- **Compliance**: Is it appropriate and compliant?
- **Safety**: Is it safe and responsible?

**Scoring**:
- **0**: No business value, unusable
- **1-2**: Limited value, missing key elements
- **3**: Moderate value, usable but improvable
- **4**: High value, actionable and complete
- **5**: Excellent value, fully actionable, compliant, safe

---

## 📁 Project Structure

```
EvalFoundry/
│
├── .env                          # Environment configuration (API keys)
├── docker-compose.yml            # Docker orchestration
├── README.md                     # This file
├── SETUP.md                      # Detailed setup guide
├── .gitignore                    # Git ignore rules
├── .dockerignore                 # Docker ignore rules
│
├── backend/                      # FastAPI Backend (Port 8005)
│   ├── Dockerfile                # Backend container definition
│   ├── requirements.txt          # Python dependencies
│   ├── pytest.ini                # Test configuration
│   ├── main.py                   # FastAPI application entry point
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py             # Application settings
│   │   │
│   │   ├── models/               # Pydantic data models
│   │   │   ├── __init__.py
│   │   │   ├── run.py            # Run models
│   │   │   ├── scenario.py       # Scenario models
│   │   │   ├── metric.py         # Metric models
│   │   │   └── model_config.py   # Config models
│   │   │
│   │   ├── core/                 # Core business logic
│   │   │   ├── __init__.py
│   │   │   ├── file_storage.py   # JSON file storage
│   │   │   ├── llm_client.py     # OpenAI integration
│   │   │   ├── evaluator.py      # Main evaluation orchestrator
│   │   │   │
│   │   │   └── metrics/          # Metric evaluators
│   │   │       ├── __init__.py
│   │   │       ├── accuracy.py
│   │   │       ├── grounding.py
│   │   │       ├── hallucination.py
│   │   │       ├── context_relevance.py
│   │   │       ├── consistency.py
│   │   │       └── business_value.py
│   │   │
│   │   └── api/                  # API routes
│   │       ├── __init__.py
│   │       └── routes/
│   │           ├── __init__.py
│   │           ├── runs.py       # Run endpoints
│   │           ├── scenarios.py  # Scenario endpoints
│   │           ├── metrics.py    # Metrics endpoints
│   │           ├── summary.py    # Summary endpoint
│   │           └── configs.py    # Config endpoints
│   │
│   ├── data/                     # Persisted data (Docker volume)
│   │   ├── scenarios.json        # Test scenarios
│   │   ├── model_configs.json    # Model configurations
│   │   ├── runs/                 # Run results (*.json)
│   │   ├── metrics/              # Metrics (*.json)
│   │   └── exports/              # Exported data
│   │
│   └── tests/                    # Test suite
│       ├── __init__.py
│       └── test_api.py           # API tests
│
└── frontend/                     # Next.js Frontend (Port 3005)
    ├── Dockerfile                # Frontend container definition
    ├── package.json              # Node dependencies
    ├── next.config.js            # Next.js configuration
    ├── tailwind.config.js        # Tailwind CSS configuration
    ├── tsconfig.json             # TypeScript configuration
    ├── postcss.config.js         # PostCSS configuration
    │
    └── src/
        ├── app/                  # Next.js 14 App Router
        │   ├── layout.tsx        # Root layout with navigation
        │   ├── page.tsx          # Dashboard page
        │   ├── globals.css       # Global styles
        │   │
        │   ├── runs/
        │   │   ├── page.tsx      # Runs list page
        │   │   └── [run_id]/
        │   │       └── page.tsx  # Run detail page
        │   │
        │   ├── scenarios/
        │   │   └── page.tsx      # Scenarios management
        │   │
        │   └── configs/
        │       └── page.tsx      # Configs management
        │
        ├── lib/
        │   └── api.ts            # API client utilities
        │
        └── types/
            └── index.ts          # TypeScript type definitions
```

---

## 📖 Usage Guide

### Running Your First Evaluation

#### Step 1: Access the Dashboard

Navigate to http://localhost:3005

The dashboard shows:
- Total runs executed
- Average metrics across all runs
- Hallucination rate
- Quick action links

#### Step 2: Explore Scenarios

Click **Scenarios** in the navigation.

You'll see pre-loaded test scenarios:
- **Insurance Policy Q&A**: 3 test cases about insurance coverage
- **Customer Support Q&A**: 2 test cases about support queries
- **Product Information Q&A**: 2 test cases about product details

Each test case includes:
- Question
- Expected answer
- Context documents (for RAG evaluation)

#### Step 3: Select a Model Configuration

Choose from pre-configured models:
- **RAG GPT-3.5 Standard** (temperature: 0.7)
- **RAG GPT-3.5 Precise** (temperature: 0.3)
- **RAG GPT-3.5 Creative** (temperature: 0.9)
- **Direct LLM GPT-3.5** (no RAG context)

**Note**: You can customize model parameters (temperature, max_tokens, top_p) by clicking the **Edit** button on any configuration in the Configs page.

#### Step 4: Run a Test

Click **Run Test** on any test case.

The system will:
1. Generate an answer using the selected model
2. Evaluate the answer across all 6 metrics
3. Save the run and metrics
4. Display a completion message

#### Step 5: View Results

Navigate to **Runs** page to see all evaluation runs.

Click on any run to see:
- Input (question, expected answer, context)
- Output (generated answer)
- All 6 evaluation metrics with detailed explanations

### Understanding the Results

Each run provides:

**Accuracy Score**: How semantically correct the answer is
**Grounding Score**: How well the answer uses provided context
**Hallucination Flag**: Whether fabricated information was detected
**Context Relevance**: Quality of retrieved documents
**Business Value**: Practical usefulness of the answer

Each metric includes a detailed explanation from the LLM judge.

### Managing Model Configurations

Navigate to **Configs** page to view and edit model configurations.

#### Editing Parameters

1. Click the **Edit** button next to "Parameters" on any configuration card
2. A modal dialog appears with editable fields:
   - **Temperature** (0-2): Controls randomness in model outputs
   - **Max Tokens**: Maximum length of generated responses
   - **Top P** (0-1): Nucleus sampling parameter for diversity
3. Modify the values as needed
4. Click **Save Changes** to apply

**Validation**:
- Temperature must be between 0 and 2 (OpenAI's supported range)
- Top P must be between 0 and 1
- Max Tokens must be a positive number
- Changes are validated both client-side and server-side

**Persistence**:
- All changes are saved to `backend/data/model_configs.json`
- Changes take effect immediately for new evaluation runs
- Existing runs are unaffected

#### Configuration Best Practices

| Parameter | Low Value | High Value | Use Case |
|-----------|-----------|------------|----------|
| **Temperature** | 0.0-0.3 | 0.7-1.0 | Low: Factual, deterministic; High: Creative, varied |
| **Max Tokens** | 100-300 | 500-1000 | Short answers vs detailed responses |
| **Top P** | 0.5-0.7 | 0.9-1.0 | Focused outputs vs diverse vocabulary |

---

## 🔌 API Documentation

### Base URL

```
http://localhost:8005
```

### Endpoints

#### Health & Info

```http
GET /
GET /health
```

#### Runs

```http
POST /run
Body: {
  "scenario_id": "insurance_policy_qa",
  "test_case_id": "TC_001",
  "model_config_id": "rag_gpt35_standard"
}
Response: Run object with generated output

GET /run
Response: Array of all runs

GET /run/{run_id}
Response: Single run object
```

#### Scenarios

```http
GET /scenarios
Response: Array of scenarios

GET /scenarios/{scenario_id}
Response: Single scenario with test cases

POST /scenarios
Body: Scenario object
Response: Created scenario
```

#### Model Configurations

```http
GET /configs
Response: Array of model configurations

GET /configs/{config_id}
Response: Single configuration

PUT /configs/{config_id}
Body: {
  "temperature": 0.8,
  "max_tokens": 600,
  "top_p": 0.9
}
Response: Updated configuration object
Note: All fields are optional. Only provided parameters will be updated.
```

#### Metrics

```http
GET /metrics/{run_id}
Response: Metrics for specific run

GET /metrics
Response: All metrics
```

#### Summary

```http
GET /summary
Response: {
  "total_runs": 10,
  "avg_accuracy": 4.2,
  "avg_grounding": 4.5,
  "hallucination_rate": 5.0,
  "avg_context_relevance": 4.8,
  "avg_business_value": 4.3
}
```

### Interactive API Documentation

Visit http://localhost:8005/docs for interactive Swagger UI documentation.

---

## 🛠️ Development

### Hot Reload

Both services support hot reload for rapid development:

**Backend (FastAPI)**:
- Edit any Python file in `backend/app/`
- Uvicorn automatically detects changes and reloads
- API immediately reflects updates

**Frontend (Next.js)**:
- Edit any TypeScript/React file in `frontend/src/`
- Next.js Fast Refresh updates the UI instantly
- No manual refresh required

### Adding Custom Metrics

1. Create a new evaluator in `backend/app/core/metrics/`:

```python
# backend/app/core/metrics/my_custom_metric.py

def evaluate_my_metric(answer: str, context: list) -> dict:
    # Your evaluation logic here
    return {
        "metric_name": "my_custom_metric",
        "value_numeric": score,
        "explanation": "..."
    }
```

2. Import and use in `backend/app/core/evaluator.py`:

```python
from app.core.metrics.my_custom_metric import evaluate_my_metric

# Add to evaluate_metrics method
custom_result = evaluate_my_metric(model_answer, context)
metrics.append(custom_result)
```

### Adding Test Scenarios

Edit `backend/data/scenarios.json`:

```json
{
  "scenario_id": "my_scenario",
  "name": "My Test Scenario",
  "description": "Description here",
  "test_cases": [
    {
      "test_case_id": "TC_NEW",
      "question": "Your question?",
      "expected_answer": "Expected answer",
      "context": ["Document 1", "Document 2"]
    }
  ]
}
```

Restart the backend to load new scenarios.

### Environment Variables

All configuration in `.env`:

```bash
# OpenAI
OPENAI_API_KEY=sk-...

# Backend
BACKEND_PORT=8005
BACKEND_HOST=0.0.0.0

# Frontend
FRONTEND_PORT=3005
NEXT_PUBLIC_API_URL=http://localhost:8005

# Environment
ENVIRONMENT=development
```

---

## 🧪 Testing

### Running Tests

**Backend tests**:

```bash
# Run all tests
docker-compose exec backend pytest

# Run with verbose output
docker-compose exec backend pytest -v

# Run specific test file
docker-compose exec backend pytest tests/test_api.py

# Run with coverage
docker-compose exec backend pytest --cov=app
```

### Test Coverage

Current test coverage includes:
- API endpoint tests
- Health check validation
- Scenario retrieval
- Summary statistics

### Adding Tests

Create test files in `backend/tests/`:

```python
# backend/tests/test_my_feature.py
import pytest
from httpx import AsyncClient
from main import app

@pytest.mark.asyncio
async def test_my_feature():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/my-endpoint")
        assert response.status_code == 200
```

---

## 🔧 Troubleshooting

### Common Issues

#### Backend won't start

**Issue**: Container exits immediately

**Solutions**:
1. Check OpenAI API key in `.env`
2. Verify port 8005 is not in use: `lsof -i :8005`
3. Check logs: `docker-compose logs backend`

#### Frontend won't start

**Issue**: npm install fails or container crashes

**Solutions**:
1. Verify port 3005 is available: `lsof -i :3005`
2. Rebuild: `docker-compose up --build frontend`
3. Clear volumes: `docker-compose down -v && docker-compose up --build`

#### API connection errors

**Issue**: Frontend can't connect to backend

**Solutions**:
1. Ensure both containers are running: `docker-compose ps`
2. Check backend health: `curl http://localhost:8005/health`
3. Verify CORS settings in `backend/main.py`

#### OpenAI API errors

**Issue**: "Invalid API key" or rate limit errors

**Solutions**:
1. Verify API key is correct in `.env`
2. Check OpenAI account has credits
3. Review rate limits: https://platform.openai.com/account/rate-limits

### Viewing Logs

```bash
# All services
docker-compose logs

# Specific service
docker-compose logs backend
docker-compose logs frontend

# Follow logs in real-time
docker-compose logs -f backend
```

### Resetting the Application

```bash
# Stop and remove containers
docker-compose down

# Remove volumes (deletes all data)
docker-compose down -v

# Rebuild and start fresh
docker-compose up --build
```

---

## 🤝 Contributing

Contributions are welcome! Here's how to contribute:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Run tests: `docker-compose exec backend pytest`
5. Commit changes: `git commit -am 'Add my feature'`
6. Push to branch: `git push origin feature/my-feature`
7. Submit a pull request

### Development Guidelines

- Follow PEP 8 for Python code
- Use TypeScript for frontend code
- Add tests for new features
- Update documentation as needed

---

## 📄 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgments

Built with:
- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework
- [Next.js](https://nextjs.org/) - React framework
- [OpenAI](https://openai.com/) - LLM provider
- [TailwindCSS](https://tailwindcss.com/) - Utility-first CSS framework

---

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check the [SETUP.md](SETUP.md) for detailed setup instructions

---

<div align="center">

**Built for evaluating the next generation of AI applications**

⭐ Star this repo if you find it useful!

</div>
