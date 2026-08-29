"""
RiskShield AI — Risk Engine

Loads the trained ML model, makes predictions, and generates
human-readable risk factor explanations.
"""

import os
import numpy as np
import joblib
from typing import Optional


MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "models", "gradient_boosting_model.joblib")
ENCODERS_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "models", "encoders.joblib")

_model = None
_encoders = None


def load_model():
    """Load the trained model and encoders."""
    global _model, _encoders
    try:
        _model = joblib.load(os.path.abspath(MODEL_PATH))
        _encoders = joblib.load(os.path.abspath(ENCODERS_PATH))
        print("Risk engine: Model loaded successfully.")
        return True
    except Exception as e:
        print(f"Risk engine: Failed to load model — {e}")
        return False


def is_loaded() -> bool:
    return _model is not None


def predict(features: dict) -> dict:
    """
    Predict risk score, level, and decision from transaction features.
    Returns prediction result with risk factors, AI explanation, and audit metadata.
    """
    import datetime
    import random
    from .database import save_audit_record

    if not is_loaded():
        raise RuntimeError("Model not loaded")

    # Prepare feature vector
    feature_values = _prepare_features(features)

    # Get fraud probability from real model
    prob = float(_model.predict_proba([feature_values])[0][1])
    risk_score = float(round(prob * 100, 1))

    # Determine level and decision
    if risk_score >= 70:
        risk_level = "HIGH"
        decision = "BLOCK"
    elif risk_score >= 40:
        risk_level = "MEDIUM"
        decision = "REVIEW"
    else:
        risk_level = "LOW"
        decision = "APPROVE"

    # Generate risk factors
    risk_factors = _generate_risk_factors(features)

    # Generate AI explanation
    ai_explanation = _generate_explanation(features, risk_score, risk_level, risk_factors)

    # Audit metadata
    txn_id = features.get("transaction_id") or f"TXN-AUDIT-{random.randint(10000, 99999)}"
    timestamp_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    model_version = "1.0.0"

    result = {
        "transaction_id": txn_id,
        "amount": float(features.get("amount", 0.0)),
        "risk_score": risk_score,
        "risk_level": risk_level,
        "decision": decision,
        "fraud_probability": float(round(prob, 4)),
        "risk_factors": risk_factors,
        "ai_explanation": ai_explanation,
        "model_version": model_version,
        "timestamp": timestamp_str,
    }

    try:
        save_audit_record(result)
    except Exception as e:
        print(f"Warning: Failed to save audit record: {e}")

    return result


def explain_transaction(txn: dict) -> dict:
    """Generate explanation for a stored transaction."""
    features = {
        "amount": txn["amount"],
        "user_avg_amount": txn["user_avg_amount"],
        "txn_last_10min": txn["txn_last_10min"],
        "txn_last_24h": txn["txn_last_24h"],
        "failed_attempts": txn["failed_attempts"],
        "account_age_days": txn["account_age_days"],
        "device_changed": txn["device_changed"],
        "location_changed": txn["location_changed"],
        "distance_from_usual_km": txn["distance_from_usual_km"],
        "previous_fraud_count": txn["previous_fraud_count"],
        "merchant_category": txn["merchant_category"],
        "payment_method": txn["payment_method"],
        "hour_of_day": txn["hour_of_day"],
    }

    risk_factors = _generate_risk_factors(features)
    risk_score = txn.get("risk_score", 0)
    risk_level = txn.get("risk_level", "LOW")
    ai_explanation = _generate_explanation(features, risk_score, risk_level, risk_factors)

    return {
        "risk_factors": risk_factors,
        "ai_explanation": ai_explanation,
    }


def _prepare_features(features: dict) -> list:
    """Convert feature dict to model input vector matching exact training pipeline."""
    merchant_cat = str(features.get("merchant_category", "electronics"))
    payment_method = str(features.get("payment_method", "upi"))

    # Safely transform using saved LabelEncoders
    if _encoders and "merchant_category" in _encoders:
        le = _encoders["merchant_category"]
        cat_str = merchant_cat if merchant_cat in le.classes_ else le.classes_[0]
        merchant_encoded = int(le.transform([cat_str])[0])
    else:
        merchant_encoded = 0

    if _encoders and "payment_method" in _encoders:
        le = _encoders["payment_method"]
        pay_str = payment_method if payment_method in le.classes_ else le.classes_[0]
        payment_encoded = int(le.transform([pay_str])[0])
    else:
        payment_encoded = 0

    return [
        float(features.get("amount", 0)),
        float(features.get("user_avg_amount", 0)),
        float(features.get("txn_last_10min", 0)),
        float(features.get("txn_last_24h", 0)),
        float(features.get("failed_attempts", 0)),
        float(features.get("account_age_days", 365)),
        float(features.get("device_changed", 0)),
        float(features.get("location_changed", 0)),
        float(features.get("distance_from_usual_km", 0)),
        float(features.get("previous_fraud_count", 0)),
        float(merchant_encoded),
        float(payment_encoded),
        float(features.get("hour_of_day", 12)),
    ]


def _generate_risk_factors(features: dict) -> list[dict]:
    """Generate human-readable risk factors from transaction features."""
    factors = []
    amount = features.get("amount", 0)
    avg = features.get("user_avg_amount", 1)

    # Amount anomaly
    if avg > 0:
        ratio = amount / avg
        if ratio > 3:
            factors.append({
                "factor": "Amount anomaly",
                "detail": f"{ratio:.1f}x the user's normal transaction amount",
                "severity": "high" if ratio > 5 else "medium"
            })

    # Device change
    if features.get("device_changed", 0) == 1:
        factors.append({
            "factor": "New device",
            "detail": "Device was not previously associated with this account",
            "severity": "high"
        })

    # Velocity
    txn_10min = features.get("txn_last_10min", 0)
    if txn_10min >= 3:
        factors.append({
            "factor": "Velocity anomaly",
            "detail": f"{txn_10min} transactions occurred within 10 minutes",
            "severity": "high" if txn_10min >= 5 else "medium"
        })

    # Location change
    if features.get("location_changed", 0) == 1:
        dist = features.get("distance_from_usual_km", 0)
        detail = "Transaction originated from an unusual location"
        if dist > 50:
            detail += f" ({dist:.0f} km from usual)"
        factors.append({
            "factor": "Location anomaly",
            "detail": detail,
            "severity": "high" if dist > 200 else "medium"
        })

    # Failed attempts
    failed = features.get("failed_attempts", 0)
    if failed >= 2:
        factors.append({
            "factor": "Failed attempts",
            "detail": f"{failed} failed payment attempts were detected before this transaction",
            "severity": "high" if failed >= 4 else "medium"
        })

    # Account age
    age = features.get("account_age_days", 365)
    if age < 30:
        factors.append({
            "factor": "New account",
            "detail": f"Account is only {age} days old",
            "severity": "medium" if age > 7 else "high"
        })

    # High volume in 24h
    txn_24h = features.get("txn_last_24h", 0)
    if txn_24h > 10:
        factors.append({
            "factor": "High daily volume",
            "detail": f"{txn_24h} transactions in the last 24 hours",
            "severity": "medium"
        })

    # Previous fraud
    prev = features.get("previous_fraud_count", 0)
    if prev > 0:
        factors.append({
            "factor": "Prior suspicious activity",
            "detail": f"User has {prev} previous fraud incident{'s' if prev > 1 else ''} on record",
            "severity": "high"
        })

    # Late night
    hour = features.get("hour_of_day", 12)
    if hour >= 0 and hour <= 4:
        factors.append({
            "factor": "Unusual timing",
            "detail": f"Transaction occurred at {hour}:00, outside typical activity hours",
            "severity": "low"
        })

    # High risk merchant
    high_risk_cats = ["gambling", "cryptocurrency", "jewelry"]
    if features.get("merchant_category", "") in high_risk_cats:
        factors.append({
            "factor": "High-risk merchant category",
            "detail": f"Merchant category '{features['merchant_category']}' is associated with higher fraud rates",
            "severity": "medium"
        })

    return factors


def _generate_explanation(features: dict, risk_score: float, risk_level: str, risk_factors: list[dict]) -> str:
    """Generate a concise AI-written explanation."""
    if not risk_factors:
        return f"RiskShield AI considers this transaction low risk. No significant anomalies were detected in the payment behavior."

    level_word = {
        "HIGH": "high risk",
        "MEDIUM": "moderate risk",
        "LOW": "low risk"
    }.get(risk_level, "uncertain")

    # Build explanation from top factors
    factor_phrases = []
    for f in risk_factors[:4]:
        name = f["factor"].lower()
        if "amount" in name:
            ratio = features.get("amount", 0) / max(features.get("user_avg_amount", 1), 1)
            factor_phrases.append(f"the payment amount is {ratio:.1f}x above normal behavior")
        elif "device" in name:
            factor_phrases.append("a new device was detected")
        elif "velocity" in name:
            factor_phrases.append(f"{features.get('txn_last_10min', 0)} transactions occurred in rapid succession")
        elif "location" in name:
            factor_phrases.append("the transaction originated from an unusual location")
        elif "failed" in name:
            factor_phrases.append("multiple failed payment attempts preceded this transaction")
        elif "account" in name:
            factor_phrases.append("the account is relatively new")
        elif "prior" in name:
            factor_phrases.append("the user has prior suspicious activity on record")
        elif "timing" in name:
            factor_phrases.append("the transaction occurred at an unusual hour")
        elif "merchant" in name:
            factor_phrases.append(f"the merchant category is associated with elevated risk")

    if len(factor_phrases) == 0:
        return f"RiskShield AI assigned a risk score of {risk_score}. No major anomalies detected."

    # Join phrases naturally
    if len(factor_phrases) == 1:
        reasons = factor_phrases[0]
    elif len(factor_phrases) == 2:
        reasons = f"{factor_phrases[0]} and {factor_phrases[1]}"
    else:
        reasons = ", ".join(factor_phrases[:-1]) + f", and {factor_phrases[-1]}"

    return f"RiskShield AI considers this transaction {level_word} because {reasons}."
