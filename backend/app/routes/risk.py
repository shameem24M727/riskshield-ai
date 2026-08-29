"""Risk routes — predict risk score and get risk summary/factors."""

from fastapi import APIRouter
from ..models import RiskPredictRequest, RiskPredictResponse
from ..risk_engine import predict
from ..database import get_risk_summary

router = APIRouter(prefix="/risk", tags=["Risk"])


@router.post("/predict", response_model=RiskPredictResponse)
def predict_risk(request: RiskPredictRequest):
    """Analyze a transaction and predict risk."""
    features = request.model_dump()
    result = predict(features)
    return result


@router.get("/summary")
def risk_summary():
    """Get risk distribution summary for analytics."""
    return get_risk_summary()


@router.get("/history")
def prediction_history(limit: int = 20):
    """Get audit history of analyzed transactions."""
    from ..database import get_prediction_history
    records = get_prediction_history(limit=limit)
    return {"history": records}


@router.get("/factors")
def risk_factors():
    """Get top risk factors across all transactions."""
    from ..database import get_dashboard_stats
    stats = get_dashboard_stats()
    signals = stats.get("top_signals", {})

    # Convert to sorted list
    signal_names = {
        "device_anomalies": {"name": "Device Changes", "description": "Transactions from previously unseen devices"},
        "location_anomalies": {"name": "Location Anomalies", "description": "Transactions from unusual geographic locations"},
        "velocity_anomalies": {"name": "Transaction Velocity", "description": "Rapid bursts of transactions in short windows"},
        "failed_attempt_anomalies": {"name": "Failed Attempts", "description": "Multiple failed payment attempts before success"},
        "amount_anomalies": {"name": "Amount Anomalies", "description": "Transaction amounts significantly above user baseline"},
    }

    factors = []
    for key, count in sorted(signals.items(), key=lambda x: x[1], reverse=True):
        info = signal_names.get(key, {"name": key, "description": ""})
        factors.append({
            "signal": info["name"],
            "count": count,
            "description": info["description"],
        })

    return {"factors": factors}
