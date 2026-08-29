"""
RiskShield AI — Pydantic Models

Request/response schemas for the API.
"""

from pydantic import BaseModel, Field
from typing import Optional, List


class TransactionResponse(BaseModel):
    transaction_id: str
    user_id: str
    device_id: str
    merchant_id: str
    location: str
    amount: float
    user_avg_amount: float
    txn_last_10min: int
    txn_last_24h: int
    failed_attempts: int
    account_age_days: int
    device_changed: int
    location_changed: int
    distance_from_usual_km: float
    previous_fraud_count: int
    merchant_category: str
    payment_method: str
    hour_of_day: int
    fraud_label: int
    risk_score: Optional[float] = None
    risk_level: Optional[str] = None
    decision: Optional[str] = None


class RiskPredictRequest(BaseModel):
    amount: float = Field(..., gt=0, description="Transaction amount in INR")
    user_avg_amount: float = Field(..., gt=0, description="User's average transaction amount")
    txn_last_10min: int = Field(0, ge=0, description="Transactions in last 10 minutes")
    txn_last_24h: int = Field(0, ge=0, description="Transactions in last 24 hours")
    failed_attempts: int = Field(0, ge=0, description="Failed payment attempts")
    account_age_days: int = Field(1, ge=0, description="Account age in days")
    device_changed: int = Field(0, ge=0, le=1, description="1 if device changed")
    location_changed: int = Field(0, ge=0, le=1, description="1 if location changed")
    distance_from_usual_km: float = Field(0, ge=0, description="Distance from usual location")
    previous_fraud_count: int = Field(0, ge=0, description="Previous fraud incidents")
    merchant_category: str = Field("electronics", description="Merchant category")
    payment_method: str = Field("upi", description="Payment method")
    hour_of_day: int = Field(12, ge=0, le=23, description="Hour of day (0-23)")


class RiskFactor(BaseModel):
    factor: str
    detail: str
    severity: str  # "low", "medium", "high"


class RiskPredictResponse(BaseModel):
    model_config = {"protected_namespaces": ()}
    transaction_id: str
    risk_score: float
    risk_level: str
    decision: str
    fraud_probability: float
    risk_factors: List[RiskFactor]
    ai_explanation: str
    model_version: str = "1.0.0"
    timestamp: str


class AuditRecord(BaseModel):
    model_config = {"protected_namespaces": ()}
    transaction_id: str
    amount: float
    risk_score: float
    risk_level: str
    decision: str
    fraud_probability: float
    model_version: str
    timestamp: str
    ai_explanation: str


class DashboardStats(BaseModel):
    total_transactions: int
    high_risk: int
    needs_review: int
    exposure: float
    risk_distribution: dict
    hourly_risk: List[dict]
    category_risk: List[dict]
    top_signals: dict
    ai_insight: str


class HealthResponse(BaseModel):
    model_config = {"protected_namespaces": ()}
    status: str
    model_loaded: bool
    database_ready: bool
    version: str
