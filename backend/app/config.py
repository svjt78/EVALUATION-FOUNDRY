import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # OpenAI
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    openai_model: str = "gpt-3.5-turbo"

    # Backend
    backend_host: str = os.getenv("BACKEND_HOST", "0.0.0.0")
    backend_port: int = int(os.getenv("BACKEND_PORT", "8005"))

    # Environment
    environment: str = os.getenv("ENVIRONMENT", "development")

    # Data paths
    data_dir: str = "data"
    scenarios_file: str = "data/scenarios.json"
    model_configs_file: str = "data/model_configs.json"
    runs_dir: str = "data/runs"
    metrics_dir: str = "data/metrics"
    exports_dir: str = "data/exports"

    class Config:
        env_file = ".env"


settings = Settings()
