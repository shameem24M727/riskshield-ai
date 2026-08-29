"""
RiskShield AI — Synthetic Transaction Dataset Generator

Generates 12,000 synthetic payment transactions with realistic, continuous,
and overlapping behavioral feature distributions.
This dataset is SYNTHETIC and intended for demonstration purposes only.
It is NOT trained on real Razorpay or any real financial data.
"""

import pandas as pd
import numpy as np
import os

np.random.seed(42)

NUM_TRANSACTIONS = 12000
FRAUD_RATE = 0.07  # ~7% fraud rate

MERCHANT_CATEGORIES = [
    "electronics", "groceries", "travel", "food_delivery", "gaming",
    "fashion", "health", "education", "entertainment", "utilities",
    "jewelry", "cryptocurrency", "gambling", "digital_goods", "subscription"
]

PAYMENT_METHODS = ["upi", "credit_card", "debit_card", "net_banking", "wallet"]


def generate_legitimate_transactions(n: int) -> pd.DataFrame:
    """Generate legitimate transactions with realistic variance & noise."""
    amounts = np.random.lognormal(mean=7.2, sigma=0.9, size=n).clip(50, 200000)
    user_avg = np.random.lognormal(mean=7.1, sigma=0.75, size=n).clip(100, 150000)

    # 5% of legit users make a large purchase (e.g., vacation, gadget)
    large_purchase_idx = np.random.choice(n, size=int(n * 0.05), replace=False)
    amounts[large_purchase_idx] = user_avg[large_purchase_idx] * np.random.uniform(3.0, 6.0, size=len(large_purchase_idx))

    # Distance from usual: Lognormal distribution (median ~4.5 km, but 8% travel/vacation > 100 km)
    distances = np.random.lognormal(mean=1.5, sigma=1.8, size=n).clip(0.1, 1500.0)

    data = {
        "amount": amounts,
        "user_avg_amount": user_avg,
        "txn_last_10min": np.random.poisson(lam=0.4, size=n).clip(0, 8),
        "txn_last_24h": np.random.poisson(lam=3.5, size=n).clip(0, 30),
        "failed_attempts": np.random.choice([0, 1, 2, 3], size=n, p=[0.82, 0.12, 0.04, 0.02]),
        "account_age_days": np.random.exponential(scale=350, size=n).clip(1, 3000).astype(int),
        "device_changed": np.random.choice([0, 1], size=n, p=[0.88, 0.12]),
        "location_changed": np.random.choice([0, 1], size=n, p=[0.92, 0.08]),
        "distance_from_usual_km": distances,
        "previous_fraud_count": np.random.choice([0, 1], size=n, p=[0.98, 0.02]),
        "merchant_category": np.random.choice(MERCHANT_CATEGORIES, size=n),
        "payment_method": np.random.choice(PAYMENT_METHODS, size=n, p=[0.35, 0.25, 0.20, 0.12, 0.08]),
        "hour_of_day": np.random.choice(range(24), size=n, p=_hour_distribution_normal()),
        "fraud_label": np.zeros(n, dtype=int),
    }
    return pd.DataFrame(data)


def generate_fraudulent_transactions(n: int) -> pd.DataFrame:
    """Generate fraudulent transactions with overlapping signal patterns & noise."""
    amounts = np.random.lognormal(mean=8.2, sigma=1.3, size=n).clip(200, 350000)
    user_avg = np.random.lognormal(mean=6.8, sigma=0.8, size=n).clip(100, 80000)

    # Distance from usual: Lognormal (median ~66 km, overlaps with legit travel)
    distances = np.random.lognormal(mean=4.2, sigma=1.6, size=n).clip(0.5, 3500.0)

    data = {
        "amount": amounts,
        "user_avg_amount": user_avg,
        "txn_last_10min": np.random.poisson(lam=2.2, size=n).clip(0, 12),
        "txn_last_24h": np.random.poisson(lam=9.0, size=n).clip(1, 45),
        "failed_attempts": np.random.choice([0, 1, 2, 3, 4], size=n, p=[0.30, 0.30, 0.22, 0.12, 0.06]),
        "account_age_days": np.random.exponential(scale=90, size=n).clip(1, 1000).astype(int),
        "device_changed": np.random.choice([0, 1], size=n, p=[0.35, 0.65]),
        "location_changed": np.random.choice([0, 1], size=n, p=[0.30, 0.70]),
        "distance_from_usual_km": distances,
        "previous_fraud_count": np.random.choice([0, 1, 2, 3], size=n, p=[0.60, 0.25, 0.10, 0.05]),
        "merchant_category": np.random.choice(
            MERCHANT_CATEGORIES, size=n,
            p=[0.16, 0.03, 0.12, 0.04, 0.09, 0.05, 0.03, 0.02, 0.05, 0.02, 0.11, 0.11, 0.09, 0.05, 0.03]
        ),
        "payment_method": np.random.choice(PAYMENT_METHODS, size=n, p=[0.20, 0.35, 0.22, 0.13, 0.10]),
        "hour_of_day": np.random.choice(range(24), size=n, p=_hour_distribution_fraud()),
        "fraud_label": np.ones(n, dtype=int),
    }
    return pd.DataFrame(data)


def _hour_distribution_normal():
    """Normal transaction hour distribution — peaks during daytime."""
    weights = np.array([
        1.5, 0.8, 0.5, 0.4, 0.4, 0.6, # 0-5 (night)
        1.5, 3.0, 5.0, 7.0, 8.0, 8.5, # 6-11 (morning)
        8.5, 7.5, 6.5, 5.5, 5.5, 6.5, # 12-17 (afternoon)
        7.5, 8.0, 7.0, 5.0, 3.5, 2.5  # 18-23 (evening)
    ], dtype=float)
    return weights / weights.sum()


def _hour_distribution_fraud():
    """Fraudulent transaction hour distribution — higher late night activity."""
    weights = np.array([
        5.5, 6.0, 6.5, 6.5, 5.5, 4.5, # 0-5 (late night)
        3.0, 2.5, 2.5, 2.5, 3.0, 3.0, # 6-11
        3.0, 3.0, 3.5, 3.5, 4.0, 4.5, # 12-17
        5.0, 5.5, 6.0, 6.0, 6.0, 6.0  # 18-23
    ], dtype=float)
    return weights / weights.sum()


def add_transaction_ids(df: pd.DataFrame) -> pd.DataFrame:
    """Add realistic transaction IDs and metadata."""
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    df["transaction_id"] = [f"TXN-{8000 + i}" for i in range(len(df))]
    df["user_id"] = [f"USR-{np.random.randint(1000, 5000)}" for _ in range(len(df))]
    df["device_id"] = [f"DEV-{np.random.randint(100, 999)}" for _ in range(len(df))]
    df["merchant_id"] = [f"MER-{np.random.randint(100, 999)}" for _ in range(len(df))]

    cities = [
        "Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Pune",
        "Kolkata", "Ahmedabad", "Jaipur", "Lucknow", "Surat", "Kochi",
        "Chandigarh", "Indore", "Nagpur", "Coimbatore", "Goa", "Vadodara"
    ]
    df["location"] = np.random.choice(cities, size=len(df))

    df["amount"] = df["amount"].round(0).astype(int)
    df["user_avg_amount"] = df["user_avg_amount"].round(0).astype(int)
    df["distance_from_usual_km"] = df["distance_from_usual_km"].round(1)

    return df


def main():
    n_fraud = int(NUM_TRANSACTIONS * FRAUD_RATE)
    n_legit = NUM_TRANSACTIONS - n_fraud

    print(f"Generating {n_legit} legitimate transactions...")
    legit = generate_legitimate_transactions(n_legit)

    print(f"Generating {n_fraud} fraudulent transactions...")
    fraud = generate_fraudulent_transactions(n_fraud)

    df = pd.concat([legit, fraud], ignore_index=True)
    df = add_transaction_ids(df)

    cols = [
        "transaction_id", "user_id", "device_id", "merchant_id", "location",
        "amount", "user_avg_amount", "txn_last_10min", "txn_last_24h",
        "failed_attempts", "account_age_days", "device_changed", "location_changed",
        "distance_from_usual_km", "previous_fraud_count", "merchant_category",
        "payment_method", "hour_of_day", "fraud_label"
    ]
    df = df[cols]

    output_dir = os.path.dirname(os.path.abspath(__file__))
    output_path = os.path.join(output_dir, "transactions.csv")
    df.to_csv(output_path, index=False)

    print(f"\nDataset saved to {output_path}")
    print(f"Total transactions: {len(df)}")
    print(f"Fraud transactions: {df['fraud_label'].sum()} ({df['fraud_label'].mean()*100:.2f}%)")
    print(f"Legitimate transactions: {(1 - df['fraud_label']).sum().astype(int)}")


if __name__ == "__main__":
    main()
