import pytest
from httpx import AsyncClient
from main import app


@pytest.mark.asyncio
async def test_root():
    """Test root endpoint."""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert data["message"] == "EvalFoundry API"


@pytest.mark.asyncio
async def test_health():
    """Test health check endpoint."""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"


@pytest.mark.asyncio
async def test_get_scenarios():
    """Test get scenarios endpoint."""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/scenarios")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


@pytest.mark.asyncio
async def test_get_configs():
    """Test get configs endpoint."""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/configs")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


@pytest.mark.asyncio
async def test_get_summary():
    """Test summary endpoint."""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/summary")
        assert response.status_code == 200
        data = response.json()
        assert "total_runs" in data
        assert "avg_accuracy" in data
