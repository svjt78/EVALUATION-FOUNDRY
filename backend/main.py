from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import runs, scenarios, metrics, summary, configs
from app.config import settings

app = FastAPI(
    title="EvalFoundry API",
    description="GenAI Evaluation Framework - Evaluate LLM, RAG, and Agentic workflows",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3005", "http://frontend:3005"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(runs.router)
app.include_router(scenarios.router)
app.include_router(metrics.router)
app.include_router(summary.router)
app.include_router(configs.router)


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "EvalFoundry API",
        "version": "1.0.0",
        "docs": "/docs",
        "environment": settings.environment,
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}
