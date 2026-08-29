import type {
  AuditRecord,
  DashboardStats,
  HealthStatus,
  ModelMetrics,
  RiskPredictRequest,
  RiskPredictResponse,
  RiskSummary,
  Transaction
} from '../types';

const rawBase = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
export const API_BASE = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Network response was not ok');
    throw new Error(`API Error (${res.status}): ${errorText}`);
  }

  return res.json();
}

export const api = {
  getBaseUrl: (): string => API_BASE,

  getHealth: (): Promise<HealthStatus> =>
    fetchJson<HealthStatus>('/health'),

  getDashboardStats: (): Promise<DashboardStats> =>
    fetchJson<DashboardStats>('/dashboard/stats'),

  getTransactions: (params?: {
    limit?: number;
    offset?: number;
    risk_level?: string;
    decision?: string;
    search?: string;
  }): Promise<{ transactions: Transaction[]; count: number }> => {
    const query = new URLSearchParams();
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.offset) query.append('offset', params.offset.toString());
    if (params?.risk_level) query.append('risk_level', params.risk_level);
    if (params?.decision) query.append('decision', params.decision);
    if (params?.search) query.append('search', params.search);

    const queryString = query.toString();
    return fetchJson<{ transactions: Transaction[]; count: number }>(
      `/transactions${queryString ? `?${queryString}` : ''}`
    );
  },

  getHighRiskTransactions: (limit = 10): Promise<{ transactions: Transaction[] }> =>
    fetchJson<{ transactions: Transaction[] }>(`/transactions/high-risk?limit=${limit}`),

  getTransaction: (id: string): Promise<Transaction> =>
    fetchJson<Transaction>(`/transactions/${id}`),

  predictRisk: (data: RiskPredictRequest): Promise<RiskPredictResponse> =>
    fetchJson<RiskPredictResponse>('/risk/predict', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getRiskSummary: (): Promise<RiskSummary> =>
    fetchJson<RiskSummary>('/risk/summary'),

  getRiskFactors: (): Promise<{ factors: Array<{ signal: string; count: number; description: string }> }> =>
    fetchJson('/risk/factors'),

  getModelMetrics: (): Promise<ModelMetrics> =>
    fetchJson<ModelMetrics>('/model/metrics'),

  getPredictionHistory: (limit = 20): Promise<{ history: AuditRecord[] }> =>
    fetchJson<{ history: AuditRecord[] }>(`/risk/history?limit=${limit}`),
};
