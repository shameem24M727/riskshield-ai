"""
RiskShield AI — FastAPI Application

AI-Powered Payment Risk Intelligence Backend.
"""

import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Ensure root directory is on sys.path
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from .database import init_db
from .risk_engine import load_model, is_loaded
from .routes import dashboard, transactions, risk, model

app = FastAPI(
    title="RiskShield AI",
    description="AI-Powered Payment Risk Intelligence API",
    version="1.0.0",
)

# CORS Configuration (Configurable via environment variables & Vercel origin support)
cors_origins_env = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000")
if cors_origins_env.strip() == "*":
    origins = ["*"]
    cors_regex = None
else:
    origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
    cors_regex = os.getenv("CORS_ORIGIN_REGEX", r"https://.*\.vercel\.app")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=cors_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(dashboard.router)
app.include_router(transactions.router)
app.include_router(risk.router)
app.include_router(model.router)


@app.on_event("startup")
def startup():
    """Initialize dataset, train model if needed, initialize database and load ML model."""
    print("Starting RiskShield AI...")

    # Auto-generate dataset if missing
    data_csv = os.path.join(ROOT_DIR, "data", "transactions.csv")
    if not os.path.exists(data_csv):
        print("Dataset not found. Auto-generating synthetic transaction dataset...")
        try:
            from data.generate_dataset import main as gen_main
            gen_main()
        except Exception as e:
            print(f"Warning: Dataset auto-generation failed: {e}")

    # Auto-train model if missing
    model_file = os.path.join(ROOT_DIR, "models", "gradient_boosting_model.joblib")
    if not os.path.exists(model_file):
        print("Trained model not found. Auto-running ML training pipeline...")
        try:
            from models.train import main as train_main
            train_main()
        except Exception as e:
            print(f"Warning: Model auto-training failed: {e}")

    load_model()
    init_db()
    print("RiskShield AI startup complete.")


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {
        "status": "operational",
        "model_loaded": is_loaded(),
        "database_ready": True,
        "version": "1.0.0",
    }
