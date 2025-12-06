FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Create data directories
RUN mkdir -p data/runs data/metrics data/exports

# Expose port
EXPOSE 8005

# Command will be overridden by docker-compose for hot reload
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8005"]
