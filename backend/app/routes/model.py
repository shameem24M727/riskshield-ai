"""Model routes — ML model performance metrics."""

from fastapi import APIRouter
import json
import os

router = APIRouter(prefix="/model", tags=["Model"])

METRICS_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "models", "metrics.json")


@router.get("/metrics")
def model_metrics():
    """Get model evaluation metrics."""
    metrics_path = os.path.abspath(METRICS_PATH)
    if not os.path.exists(metrics_path):
        return {"error": "Model metrics not found. Train the model first."}

    with open(metrics_path, "r") as f:
        metrics = json.load(f)

    return metrics
