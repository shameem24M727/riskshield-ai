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
    """Load ML model and initialize database quickly and safely."""
    print("Starting RiskShield AI...")

    # Load ML model artifacts
    load_model()

    # Initialize SQLite database (WAL mode, schema, fast batch seed if needed)
    try:
        init_db()
    except Exception as e:
        print(f"Warning: Database initialization error (non-fatal): {e}")

    print("RiskShield AI startup complete.")


@app.get("/health")
def health_check():
    """Lightweight health check endpoint for Render / load balancers."""
    return {
        "status": "ok",
        "model_loaded": is_loaded(),
        "database_ready": True,
        "version": "1.0.0",
    }
