export interface Transaction {
  transaction_id: string;
  user_id: string;
  device_id: string;
  merchant_id: string;
  location: string;
  amount: number;
  user_avg_amount: number;
  txn_last_10min: number;
  txn_last_24h: number;
  failed_attempts: number;
  account_age_days: number;
  device_changed: number;
  location_changed: number;
  distance_from_usual_km: number;
  previous_fraud_count: number;
  merchant_category: string;
  payment_method: string;
  hour_of_day: number;
  fraud_label: number;
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  decision: 'APPROVE' | 'REVIEW' | 'BLOCK';
  risk_factors?: RiskFactor[];
  ai_explanation?: string;
}

export interface RiskFactor {
  factor: string;
  detail: string;
  severity: 'low' | 'medium' | 'high';
}

export interface RiskPredictRequest {
  amount: number;
  user_avg_amount: number;
  txn_last_10min: number;
  txn_last_24h: number;
  failed_attempts: number;
  account_age_days: number;
  device_changed: number;
  location_changed: number;
  distance_from_usual_km: number;
  previous_fraud_count: number;
  merchant_category: string;
  payment_method: string;
  hour_of_day: number;
}

export interface RiskPredictResponse {
  transaction_id: string;
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  decision: 'APPROVE' | 'REVIEW' | 'BLOCK';
  fraud_probability: number;
  risk_factors: RiskFactor[];
  ai_explanation: string;
  model_version: string;
  timestamp: string;
}

export interface AuditRecord {
  transaction_id: string;
  amount: number;
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  decision: 'APPROVE' | 'REVIEW' | 'BLOCK';
  fraud_probability: number;
  model_version: string;
  timestamp: string;
  ai_explanation: string;
}

export interface DashboardStats {
  total_transactions: number;
  high_risk: number;
  needs_review: number;
  exposure: number;
  risk_distribution: {
    low: number;
    medium: number;
    high: number;
  };
  hourly_risk: Array<{
    hour_of_day: number;
    total: number;
    high_risk: number;
  }>;
  category_risk: Array<{
    merchant_category: string;
    total: number;
    high_risk: number;
    avg_risk: number;
  }>;
  top_signals: {
    device_anomalies: number;
    location_anomalies: number;
    velocity_anomalies: number;
    failed_attempt_anomalies: number;
    amount_anomalies: number;
  };
  ai_insight: string;
}

export interface RiskSummary {
  distribution: Array<{
    bucket: string;
    count: number;
  }>;
  by_payment_method: Array<{
    payment_method: string;
    avg_risk: number;
    total: number;
    high_risk: number;
  }>;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  confusion_matrix: {
    true_negatives: number;
    false_positives: number;
    false_negatives: number;
    true_positives: number;
  };
  feature_importance: Record<string, number>;
  dataset_info: {
    total_samples: number;
    test_samples: number;
    fraud_rate: number;
    note: string;
  };
}

export interface HealthStatus {
  status: string;
  model_loaded: boolean;
  database_ready: boolean;
  version: string;
}
