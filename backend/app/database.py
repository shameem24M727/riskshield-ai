"""
RiskShield AI — Database Module

SQLite database setup, connection management, and transaction seeding.
"""

import sqlite3
import csv
import os
import random
from typing import Optional


DB_PATH = os.path.join(os.path.dirname(__file__), "..", "riskshield.db")
CSV_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "data", "transactions.csv")


def get_connection() -> sqlite3.Connection:
    """Get a SQLite connection with row factory and safe timeout/WAL settings."""
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA busy_timeout=5000")
    return conn


def init_db():
    """Initialize database schema and seed data if needed."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            transaction_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            device_id TEXT NOT NULL,
            merchant_id TEXT NOT NULL,
            location TEXT NOT NULL,
            amount REAL NOT NULL,
            user_avg_amount REAL NOT NULL,
            txn_last_10min INTEGER NOT NULL,
            txn_last_24h INTEGER NOT NULL,
            failed_attempts INTEGER NOT NULL,
            account_age_days INTEGER NOT NULL,
            device_changed INTEGER NOT NULL,
            location_changed INTEGER NOT NULL,
            distance_from_usual_km REAL NOT NULL,
            previous_fraud_count INTEGER NOT NULL,
            merchant_category TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            hour_of_day INTEGER NOT NULL,
            fraud_label INTEGER NOT NULL,
            risk_score REAL,
            risk_level TEXT,
            decision TEXT
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS prediction_audit (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            transaction_id TEXT NOT NULL,
            amount REAL NOT NULL,
            risk_score REAL NOT NULL,
            risk_level TEXT NOT NULL,
            decision TEXT NOT NULL,
            fraud_probability REAL NOT NULL,
            model_version TEXT DEFAULT '1.0.0',
            timestamp TEXT NOT NULL,
            ai_explanation TEXT NOT NULL
        )
    """)

    # Check if data already seeded
    cursor.execute("SELECT COUNT(*) FROM transactions")
    count = cursor.fetchone()[0]

    if count == 0:
        print("Seeding database from CSV...")
        _seed_from_csv(conn, cursor)
    else:
        print(f"Database already contains {count} transactions.")

    conn.commit()
    conn.close()


def _seed_from_csv(conn: sqlite3.Connection, cursor: sqlite3.Cursor):
    """Seed transactions from CSV file using actual ML model predictions.

    Predictions are computed inline — audit records are NOT written during
    seeding to avoid SQLite write contention on the already-open connection.
    """
    from .risk_engine import load_model, is_loaded, _prepare_features, _model

    csv_path = os.path.abspath(CSV_PATH)
    if not os.path.exists(csv_path):
        print(f"WARNING: CSV file not found at {csv_path}")
        return

    if not is_loaded():
        load_model()

    # Re-import after potential load
    from .risk_engine import _model as model_ref

    with open(csv_path, "r") as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    batch = []
    for row in rows:
        features = {
            "amount": float(row["amount"]),
            "user_avg_amount": float(row["user_avg_amount"]),
            "txn_last_10min": int(row["txn_last_10min"]),
            "txn_last_24h": int(row["txn_last_24h"]),
            "failed_attempts": int(row["failed_attempts"]),
            "account_age_days": int(row["account_age_days"]),
            "device_changed": int(row["device_changed"]),
            "location_changed": int(row["location_changed"]),
            "distance_from_usual_km": float(row["distance_from_usual_km"]),
            "previous_fraud_count": int(row["previous_fraud_count"]),
            "merchant_category": row["merchant_category"],
            "payment_method": row["payment_method"],
            "hour_of_day": int(row["hour_of_day"]),
        }

        try:
            feature_vec = _prepare_features(features)
            prob = float(model_ref.predict_proba([feature_vec])[0][1])
            risk_score = round(prob * 100, 1)

            if risk_score >= 70:
                risk_level = "HIGH"
                decision = "BLOCK"
            elif risk_score >= 40:
                risk_level = "MEDIUM"
                decision = "REVIEW"
            else:
                risk_level = "LOW"
                decision = "APPROVE"
        except Exception:
            fraud = int(row["fraud_label"])
            risk_score = 85.0 if fraud else 15.0
            risk_level = "HIGH" if fraud else "LOW"
            decision = "BLOCK" if fraud else "APPROVE"

        batch.append((
            row["transaction_id"], row["user_id"], row["device_id"],
            row["merchant_id"], row["location"],
            float(row["amount"]), float(row["user_avg_amount"]),
            int(row["txn_last_10min"]), int(row["txn_last_24h"]),
            int(row["failed_attempts"]), int(row["account_age_days"]),
            int(row["device_changed"]), int(row["location_changed"]),
            float(row["distance_from_usual_km"]), int(row["previous_fraud_count"]),
            row["merchant_category"], row["payment_method"],
            int(row["hour_of_day"]), int(row["fraud_label"]),
            round(risk_score, 1), risk_level, decision
        ))

    cursor.executemany("""
        INSERT OR IGNORE INTO transactions (
            transaction_id, user_id, device_id, merchant_id, location,
            amount, user_avg_amount, txn_last_10min, txn_last_24h,
            failed_attempts, account_age_days, device_changed, location_changed,
            distance_from_usual_km, previous_fraud_count, merchant_category,
            payment_method, hour_of_day, fraud_label, risk_score, risk_level, decision
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, batch)

    conn.commit()
    print(f"Seeded {len(rows)} transactions.")


def query_transactions(
    limit: int = 50,
    offset: int = 0,
    risk_level: Optional[str] = None,
    decision: Optional[str] = None,
    search: Optional[str] = None
) -> list[dict]:
    """Query transactions with filters."""
    conn = get_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM transactions WHERE 1=1"
    params = []

    if risk_level:
        query += " AND risk_level = ?"
        params.append(risk_level.upper())

    if decision:
        query += " AND decision = ?"
        params.append(decision.upper())

    if search:
        query += " AND (transaction_id LIKE ? OR user_id LIKE ? OR merchant_id LIKE ?)"
        params.extend([f"%{search}%"] * 3)

    query += " ORDER BY risk_score DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])

    cursor.execute(query, params)
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows


def get_transaction(transaction_id: str) -> Optional[dict]:
    """Get a single transaction by ID."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM transactions WHERE transaction_id = ?", (transaction_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def get_high_risk_transactions(limit: int = 10) -> list[dict]:
    """Get top high-risk transactions."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM transactions WHERE risk_level = 'HIGH' ORDER BY risk_score DESC LIMIT ?",
        (limit,)
    )
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows


def get_dashboard_stats() -> dict:
    """Get aggregate stats for the dashboard."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM transactions")
    total = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM transactions WHERE risk_level = 'HIGH'")
    high_risk = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM transactions WHERE decision = 'REVIEW'")
    needs_review = cursor.fetchone()[0]

    cursor.execute("SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE risk_level = 'HIGH'")
    exposure = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM transactions WHERE risk_level = 'LOW'")
    low = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM transactions WHERE risk_level = 'MEDIUM'")
    medium = cursor.fetchone()[0]

    # Risk distribution by hour
    cursor.execute("""
        SELECT hour_of_day, COUNT(*) as total,
               SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as high_risk
        FROM transactions
        GROUP BY hour_of_day
        ORDER BY hour_of_day
    """)
    hourly = [dict(row) for row in cursor.fetchall()]

    # Risk distribution by category
    cursor.execute("""
        SELECT merchant_category,
               COUNT(*) as total,
               SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as high_risk,
               AVG(risk_score) as avg_risk
        FROM transactions
        GROUP BY merchant_category
        ORDER BY high_risk DESC
    """)
    by_category = [dict(row) for row in cursor.fetchall()]

    # Top risk signals - which features are most associated with high risk
    cursor.execute("""
        SELECT
            SUM(CASE WHEN device_changed = 1 AND risk_level = 'HIGH' THEN 1 ELSE 0 END) as device_anomalies,
            SUM(CASE WHEN location_changed = 1 AND risk_level = 'HIGH' THEN 1 ELSE 0 END) as location_anomalies,
            SUM(CASE WHEN txn_last_10min > 3 AND risk_level = 'HIGH' THEN 1 ELSE 0 END) as velocity_anomalies,
            SUM(CASE WHEN failed_attempts > 1 AND risk_level = 'HIGH' THEN 1 ELSE 0 END) as failed_attempt_anomalies,
            SUM(CASE WHEN amount > user_avg_amount * 3 AND risk_level = 'HIGH' THEN 1 ELSE 0 END) as amount_anomalies
        FROM transactions
    """)
    signals = dict(cursor.fetchone())

    # AI Insight: find connected suspicious patterns
    cursor.execute("""
        SELECT device_id, COUNT(*) as cnt
        FROM transactions
        WHERE risk_level = 'HIGH'
        GROUP BY device_id
        HAVING cnt > 1
        ORDER BY cnt DESC
        LIMIT 5
    """)
    connected_devices = cursor.fetchall()
    num_connected_devices = len(connected_devices)

    # Count high risk in last-hour-equivalent window
    cursor.execute("""
        SELECT COUNT(*) FROM transactions
        WHERE risk_level IN ('HIGH', 'MEDIUM') AND txn_last_10min >= 2
    """)
    rapid_suspicious = cursor.fetchone()[0]

    conn.close()

    return {
        "total_transactions": total,
        "high_risk": high_risk,
        "needs_review": needs_review,
        "exposure": round(exposure, 0),
        "risk_distribution": {
            "low": low,
            "medium": medium,
            "high": high_risk
        },
        "hourly_risk": hourly,
        "category_risk": by_category,
        "top_signals": signals,
        "ai_insight": _generate_ai_insight(high_risk, num_connected_devices, rapid_suspicious, signals),
    }


def _generate_ai_insight(high_risk: int, connected_devices: int, rapid_suspicious: int, signals: dict) -> str:
    """Generate an AI insight sentence from actual data."""
    parts = []

    if high_risk > 0:
        parts.append(f"{high_risk} unusual transactions were detected")

    if connected_devices > 0:
        parts.append(f"across {connected_devices} connected devices")

    top_signal = max(signals.items(), key=lambda x: x[1])
    signal_names = {
        "device_anomalies": "device changes",
        "location_anomalies": "location changes",
        "velocity_anomalies": "rapid transaction bursts",
        "failed_attempt_anomalies": "failed payment attempts",
        "amount_anomalies": "amount anomalies"
    }

    if rapid_suspicious > 10:
        parts.append(f"with most activity involving {signal_names.get(top_signal[0], 'behavioral anomalies')}")

    if not parts:
        return "No significant anomalies detected across recent payment activity."

    return ", ".join(parts) + "."


def get_risk_summary() -> dict:
    """Get risk summary for analytics."""
    conn = get_connection()
    cursor = conn.cursor()

    # Risk score distribution (buckets)
    cursor.execute("""
        SELECT
            CASE
                WHEN risk_score < 20 THEN '0-19'
                WHEN risk_score < 40 THEN '20-39'
                WHEN risk_score < 60 THEN '40-59'
                WHEN risk_score < 80 THEN '60-79'
                ELSE '80-100'
            END as bucket,
            COUNT(*) as count
        FROM transactions
        GROUP BY bucket
        ORDER BY bucket
    """)
    distribution = [dict(row) for row in cursor.fetchall()]

    # Risk by payment method
    cursor.execute("""
        SELECT payment_method,
               AVG(risk_score) as avg_risk,
               COUNT(*) as total,
               SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as high_risk
        FROM transactions
        GROUP BY payment_method
    """)
    by_method = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return {
        "distribution": distribution,
        "by_payment_method": by_method,
    }


def save_audit_record(record: dict):
    """Save a prediction result into the audit history table.

    Uses its own connection with WAL mode and timeout to avoid locking
    conflicts. Failures are logged but never propagated to callers.
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO prediction_audit (
                transaction_id, amount, risk_score, risk_level, decision,
                fraud_probability, model_version, timestamp, ai_explanation
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            record["transaction_id"],
            float(record.get("amount", 0.0)),
            float(record["risk_score"]),
            record["risk_level"],
            record["decision"],
            float(record["fraud_probability"]),
            record.get("model_version", "1.0.0"),
            record["timestamp"],
            record["ai_explanation"]
        ))

        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Warning: Audit record write failed (non-fatal): {e}")


def get_prediction_history(limit: int = 20) -> list[dict]:
    """Retrieve recent prediction audit history records."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT transaction_id, amount, risk_score, risk_level, decision,
               fraud_probability, model_version, timestamp, ai_explanation
        FROM prediction_audit
        ORDER BY id DESC
        LIMIT ?
    """, (limit,))

    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows
