# RiskShield AI — AI-Powered Payment Risk Intelligence

> **Razorpay AI Builder Internship 2026 — AI Risk Manager Track**
> 
> *RiskShield AI is an AI Investigation Workspace designed for payment risk intelligence. It shifts risk management from passive monitoring dashboards to active AI-guided investigation by making unusual payment behavior, relationship networks, and explainable risk factors immediately visible to fraud analysts.*

---

## 📌 Executive Summary

Modern payment gateways process millions of transactions per second. Traditional fraud monitoring systems rely heavily on static rule engines or complex, crowded analytics dashboards that overload risk analysts with raw charts without explaining *why* a specific transaction is dangerous.

**RiskShield AI** reimagines risk management:
- **It is NOT a traditional dashboard.** It is an **AI Investigation Workspace**.
- It quietens false alarms by using machine learning models to detect subtle anomaly patterns across transaction velocity, device changes, geo-distance, account age, and past behavior.
- It delivers **plain-language AI explanations** alongside structured risk scores (0–100), risk levels (`LOW`, `MEDIUM`, `HIGH`), and recommended decisions (`APPROVE`, `REVIEW`, `BLOCK`).

---

## ⚡ Problem & Solution

### The Problem
1. **Dashboard Overload**: Traditional risk dashboards dump dozens of graphs on analysts without prioritizing active threats.
2. **Black-Box AI Predictions**: Machine learning models often produce risk scores without explaining the underlying behavioral signals.
3. **Data Leakage & Inflated Metrics**: Naive ML fraud detection models frequently suffer from target leakage or overfit synthetic datasets, leading to unrealistic 100% metrics that fail in production.

### The Solution
1. **Investigation & Case Workflow**: Focuses analyst attention on high-risk transactions with interactive entity-relationship visual graphs (`User` → `Transaction` → `Device`, `Merchant`, `Location`).
2. **Explainable AI (XAI)**: Generates human-readable breakdowns of anomaly factors (e.g. *"Amount is 37.5x user baseline"*, *"New device detected"*, *"7 txns within 10 mins"*) paired with natural language explanations.
3. **Audited Leakage-Free ML Pipeline**: Trained on overlapping distribution features with strict 80/20 train/test split before fitting preprocessors, yielding honest, realistic fraud evaluation metrics.

---

## 🌟 Key Features

1. **AI Investigation Workspace (`/investigate`)**:
   - Case-based investigation interface for every flagged payment.
   - Prominent AI-written natural language summary explaining *why* the transaction was flagged.
   - Categorized risk factors with severity indicators (`high`, `medium`, `low`).

2. **Transaction Intelligence Network**:
   - Interactive SVG relationship network graph mapping links between **User**, **Transaction**, **Device**, **Merchant**, and **Location**.
   - Visual signal highlights for rapid anomaly isolation.

3. **Real-Time Payment Risk Simulator (`/analyze`)**:
   - Interactive payment evaluation tool using the live trained Gradient Boosting model.
   - Smooth animated risk score reveal (0–100) and actionable decisions (`APPROVE`, `REVIEW`, `BLOCK`).
   - Persistent **Prediction Audit History** table capturing transaction IDs, model version (`1.0.0`), timestamps, and scores.

4. **Filterable Transaction Ledger (`/transactions`)**:
   - High-performance, real-time searchable transaction table.
   - Filtering by Risk Level (`HIGH`, `MEDIUM`, `LOW`) and Action (`BLOCK`, `REVIEW`, `APPROVE`).
   - Loading skeletons and empty states.

5. **Fleet Risk Analytics (`/analytics`)**:
   - 24-hour transaction volume & risk distribution area chart.
   - Risk score bucket histogram (0-19, 20-39, 40-59, 60-79, 80-100).
   - Anomaly signal occurrence breakdown across payment traffic.

6. **Model Governance & Metrics (`/model`)**:
   - Transparent display of evaluated metrics on unseen test data.
   - Confusion Matrix (TN, FP, FN, TP) and feature importance rankings.

---

## 🤖 AI / Machine Learning Approach

### Synthetic Dataset Notice
> ⚠️ **DISCLAIMER**: The dataset used in this project is **100% synthetic** and was algorithmically generated for demonstration and evaluation purposes (`data/generate_dataset.py`). It does **NOT** contain real financial records, customer PII, or internal Razorpay transaction data.

### Dataset Overview
- **Total Transactions**: 12,000 synthetic payments.
- **Fraud Rate**: ~7.00% (840 fraud transactions, 11,160 legitimate transactions).
- **Features Used for Inference (13 Features)**:
  - `amount`: Transaction amount in ₹
  - `user_avg_amount`: Historical average transaction amount for the user
  - `txn_last_10min`: Number of transactions in the last 10 minutes (velocity)
  - `txn_last_24h`: Total transactions in the last 24 hours
  - `failed_attempts`: Number of failed payment attempts prior to success
  - `account_age_days`: Age of the user account in days
  - `device_changed`: Binary flag (0 = Same Device, 1 = New Device)
  - `location_changed`: Binary flag (0 = Usual Location, 1 = New Location)
  - `distance_from_usual_km`: Distance in kilometers from usual transaction location
  - `previous_fraud_count`: Number of past fraud flags on account
  - `merchant_category`: Categorical (e.g. `cryptocurrency`, `gaming`, `travel`, `groceries`)
  - `payment_method`: Categorical (`upi`, `credit_card`, `debit_card`, `net_banking`, `wallet`)
  - `hour_of_day`: Hour of transaction execution (0–23)

### ML Architecture & Leakage Prevention Audit
- **Algorithm**: Scikit-Learn `GradientBoostingClassifier` (`n_estimators=150`, `max_depth=4`, `learning_rate=0.08`).
- **Strict Split Isolation**: Raw data is split 80/20 into `train_df` (9,600 samples) and `test_df` (2,400 samples) **BEFORE** any feature preprocessing.
- **Encoder Isolation**: `LabelEncoder` objects are fitted **STRICTLY** on `train_df` to prevent data leakage.
- **Evaluation**: The final model is evaluated strictly on the 2,400 unseen held-out test samples (`X_test`).

### Audited Model Performance Metrics
| Metric | Value | Meaning |
|---|:---:|---|
| **Accuracy** | **99.46%** | Overall correct predictions |
| **Precision** | **98.74%** | Low false positive rate for blocked payments |
| **Recall** | **93.45%** | High capture rate of actual fraud attempts |
| **F1 Score** | **96.02%** | Harmonic mean of Precision and Recall |
| **ROC-AUC** | **0.9988** | Excellent class separation capability |

#### Confusion Matrix (Held-out Test Set)
```
                  Predicted Legit    Predicted Fraud
Actual Legit:          2,230 (TN)            2 (FP)
Actual Fraud:             11 (FN)          157 (TP)
```

#### Top Feature Importance Ranking
1. `txn_last_24h` — **47.13%**
2. `txn_last_10min` — **16.60%**
3. `distance_from_usual_km` — **8.16%**
4. `location_changed` — **8.02%**
5. `previous_fraud_count` — **5.20%**

---

## 🎯 Risk Scoring & Decision Mapping

The model outputs a fraud probability $P \in [0, 1]$, converted into a Risk Score $S = \text{round}(P \times 100, 1)$:

| Risk Score ($S$) | Risk Level | Recommended Action | Operational Action |
|:---:|:---:|:---:|---|
| **0.0 – 39.9** | `LOW` | `APPROVE` | Transaction processed instantly |
| **40.0 – 69.9** | `MEDIUM` | `REVIEW` | Routed to analyst review queue |
| **70.0 – 100.0** | `HIGH` | `BLOCK` | Transaction blocked; 2FA / step-up required |

---

## 🏗️ Architecture & Technology Stack

```
RISKSHIELD AI/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application, CORS, startup hooks
│   │   ├── database.py          # SQLite schema, audit table & seeding
│   │   ├── models.py            # Pydantic schema validation
│   │   ├── risk_engine.py       # ML inference & XAI explanation engine
│   │   └── routes/              # REST API endpoints (dashboard, risk, txns, model)
│   ├── .env.example
│   └── requirements.txt
├── data/
│   ├── generate_dataset.py      # Synthetic dataset generator script
│   └── transactions.csv         # Generated CSV dataset
├── models/
│   ├── train.py                 # Audited training pipeline script
│   ├── gradient_boosting_model.joblib
│   ├── encoders.joblib
│   └── metrics.json
├── frontend/
│   ├── src/
│   │   ├── api/client.ts        # Type-safe API client wrapper
│   │   ├── components/          # Design system, RiskScore gauge, Network SVG
│   │   ├── pages/               # Overview, Investigate, Analyze, Transactions, Analytics, Model
│   │   └── index.css            # Tailwind & dark fintech theme
│   ├── .env.example
│   └── vite.config.ts
├── .gitignore
├── README.md
└── walkthrough.md
```

### Tech Stack
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Lucide React, Recharts
- **Backend**: Python 3.10+, FastAPI, Uvicorn, Pydantic v2
- **Machine Learning**: Scikit-Learn (Gradient Boosting), Pandas, NumPy, Joblib
- **Database**: SQLite3

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- **Python**: 3.10 or higher
- **Node.js**: 18.0 or higher
- **Git**

### 1. Clone Repository
```bash
git clone https://github.com/your-username/riskshield-ai.git
cd riskshield-ai
```

### 2. Backend & ML Setup
```bash
# Install Python dependencies
pip install -r backend/requirements.txt

# (Optional) Generate synthetic dataset
python data/generate_dataset.py

# (Optional) Train the ML model
python models/train.py

# Start FastAPI backend server
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
> *Note: On startup, `app.main:app` automatically checks if `transactions.csv` or `gradient_boosting_model.joblib` are missing and generates/trains them automatically if needed.*

The API server will run at **`http://127.0.0.1:8000`**. Check health status at `http://127.0.0.1:8000/health`.

### 3. Frontend Setup
```bash
# In a second terminal, navigate to frontend
cd frontend

# Install Node modules
npm install

# Start Vite development server
npm run dev -- --host 127.0.0.1 --port 5173
```
Open **`http://127.0.0.1:5173`** in your browser.

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
|:---:|---|---|
| `GET` | `/health` | Service health & ML model readiness status |
| `GET` | `/dashboard/stats` | Aggregate metrics, risk counts, and AI insight |
| `GET` | `/transactions` | Filterable transaction ledger (search, risk_level, decision) |
| `GET` | `/transactions/high-risk` | High-risk queue needing immediate review |
| `GET` | `/transactions/{id}` | Single transaction details & entity relationship telemetry |
| `POST` | `/risk/predict` | Predict risk score, level, action, and XAI risk factors |
| `GET` | `/risk/summary` | Risk score bucket distributions & payment method risk |
| `GET` | `/risk/history` | Audit log of recent evaluated payment predictions |
| `GET` | `/risk/factors` | Top risk anomaly signals across all traffic |
| `GET` | `/model/metrics` | Audited ML model evaluation metrics & feature importances |

---

## ☁️ Production Deployment Guidance

### Backend (Docker / Render / AWS EC2)
1. Build container using Python 3.10 base image.
2. Run `python models/train.py` during build step to freeze model artifacts.
3. Serve with `gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app`.

### Frontend (Vercel / Netlify / Cloudflare Pages)
1. Set `VITE_API_URL` environment variable in Vercel settings to your production FastAPI backend URL (e.g. `https://your-backend.onrender.com`).
2. Run `npm run build`.
3. Deploy the resulting `dist/` directory.

---

## ⚠️ Limitations & Future Improvements

### Current Limitations
1. **Synthetic Data**: Trained on synthetic statistical distributions rather than real production payment logs.
2. **Single Model Architecture**: Uses Gradient Boosting; does not currently run real-time deep graph neural networks (GNNs).

### Future Roadmap
1. **Graph Neural Networks (GNNs)**: Implement PyTorch Geometric GNN models to detect sophisticated multi-hop fraud rings.
2. **Real-time Streaming Pipeline**: Integrate Apache Kafka / Redpanda for sub-10ms stream feature aggregation.
3. **Analyst Feedback Loop**: Allow analysts to mark false positives and trigger automated active learning re-training runs.

---

## 📄 License & Project Context

Created for the **Razorpay AI Builder Internship 2026** (AI Risk Manager Track).
Designed and engineered as a modern, production-grade AI risk investigation workspace.
