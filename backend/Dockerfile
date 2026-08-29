# RiskShield AI — Production Dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements from root build context
COPY backend/requirements.txt /app/backend/requirements.txt

# Install Python packages
RUN pip install --no-cache-dir -r /app/backend/requirements.txt

# Copy ML dataset generator, trained model artifacts, and backend code
COPY data /app/data
COPY models /app/models
COPY backend /app/backend

# Verify dataset and ML model pipeline accessibility during build
RUN python /app/data/generate_dataset.py && python /app/models/train.py

WORKDIR /app/backend

EXPOSE 8000

ENV PORT=8000
ENV CORS_ORIGINS="*"

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
