# EvalFoundry Setup Guide

## Prerequisites

- Docker and Docker Compose installed
- OpenAI API Key

## Quick Setup

### 1. Configure OpenAI API Key

Edit the `.env` file in the root directory and add your OpenAI API key:

```bash
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
```

**Important:** Replace `your-openai-api-key-here` with your actual OpenAI API key.

### 2. Start the Application

```bash
docker-compose up --build
```

This will:
- Build both backend and frontend containers
- Start the services with hot reload enabled
- Mount volumes for data persistence

### 3. Access the Application

Once the containers are running:

- **Frontend Dashboard:** http://localhost:3005
- **Backend API:** http://localhost:8005
- **API Documentation:** http://localhost:8005/docs
- **API Health Check:** http://localhost:8005/health

## First Run

1. Open the dashboard at http://localhost:3005
2. Navigate to "Scenarios" to see the pre-loaded test scenarios
3. Select a model configuration and click "Run Test" on any test case
4. View the results in the "Runs" page
5. Click on any run to see detailed metrics including:
   - Accuracy Score
   - Grounding Score
   - Hallucination Detection
   - Context Relevance
   - Business Value

## Development

### Hot Reload

Both services support hot reload:

- **Backend:** Changes to Python files will automatically restart the FastAPI server
- **Frontend:** Changes to React/TypeScript files will trigger Fast Refresh

### Running Tests

Backend tests:

```bash
docker-compose exec backend pytest
```

### Stopping the Application

```bash
docker-compose down
```

To remove volumes as well:

```bash
docker-compose down -v
```

## Data Storage

All evaluation data is stored in `backend/data/`:

```
backend/data/
├── scenarios.json          # Test scenarios
├── model_configs.json      # Model configurations
├── runs/                   # Evaluation run results
├── metrics/                # Evaluation metrics
└── exports/                # Exported data
```

Data persists between container restarts via Docker volumes.

## Troubleshooting

### Backend won't start

- Check that your OpenAI API key is correctly set in `.env`
- Verify port 8005 is not in use by another application

### Frontend won't start

- Check that port 3005 is not in use
- Try rebuilding: `docker-compose up --build`

### API connection errors

- Ensure both containers are running: `docker-compose ps`
- Check backend logs: `docker-compose logs backend`
- Verify the API URL in frontend is correct (set in `.env`)

## Architecture

### Backend (FastAPI - Port 8005)

- REST API with automatic OpenAPI documentation
- LLM-as-Judge evaluation using OpenAI GPT-3.5-turbo
- Flat-file storage (JSON) for simplicity
- Comprehensive metrics evaluation

### Frontend (Next.js - Port 3005)

- Modern React with TypeScript
- TailwindCSS for styling
- Real-time dashboard with metrics visualization
- Test scenario management and execution

## Next Steps

- Add custom scenarios by editing `backend/data/scenarios.json`
- Create new model configurations in `backend/data/model_configs.json`
- Run evaluations and analyze results via the dashboard
- Export metrics for further analysis
