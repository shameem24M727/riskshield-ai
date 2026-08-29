import React, { useEffect, useState } from 'react';
import { Cpu, AlertTriangle, RefreshCw, History, ShieldAlert } from 'lucide-react';
import { api } from '../api/client';
import type { RiskPredictRequest, RiskPredictResponse, AuditRecord } from '../types';
import { RiskBadge, DecisionBadge } from '../components/RiskBadge';
import { RiskScore } from '../components/RiskScore';

const MERCHANT_CATEGORIES = [
  'electronics', 'groceries', 'travel', 'food_delivery', 'gaming',
  'fashion', 'health', 'education', 'entertainment', 'utilities',
  'jewelry', 'cryptocurrency', 'gambling', 'digital_goods', 'subscription'
];

const PAYMENT_METHODS = ['upi', 'credit_card', 'debit_card', 'net_banking', 'wallet'];

export const AnalyzePayment: React.FC = () => {
  const [formData, setFormData] = useState<RiskPredictRequest>({
    amount: 45000,
    user_avg_amount: 5000,
    txn_last_10min: 4,
    txn_last_24h: 12,
    failed_attempts: 2,
    account_age_days: 14,
    device_changed: 1,
    location_changed: 1,
    distance_from_usual_km: 350,
    previous_fraud_count: 1,
    merchant_category: 'cryptocurrency',
    payment_method: 'credit_card',
    hour_of_day: 2,
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<RiskPredictResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [auditHistory, setAuditHistory] = useState<AuditRecord[]>([]);
  const [engineUnavailable, setEngineUnavailable] = useState(false);

  const steps = [
    'Checking behavioral signals...',
    'Comparing transaction patterns...',
    'Evaluating risk...',
  ];

  const loadHistory = async () => {
    try {
      const res = await api.getPredictionHistory(10);
      setAuditHistory(res.history);
      setEngineUnavailable(false);
    } catch (err) {
      console.warn('Backend prediction history offline or unavailable:', err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzing(true);
    setResult(null);
    setError(null);
    setEngineUnavailable(false);
    setAnalysisStep(0);

    const interval = setInterval(() => {
      setAnalysisStep((prev) => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 350);

    try {
      const response = await api.predictRisk(formData);
      setTimeout(() => {
        setResult(response);
        setAnalyzing(false);
        loadHistory();
      }, 1100);
    } catch (err: any) {
      console.error('Analysis failed:', err);
      setError(err.message || 'Risk engine server unreachable.');
      setEngineUnavailable(true);
      setAnalyzing(false);
    }
  };

  const handleInputChange = (field: keyof RiskPredictRequest, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-800/60 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">
          Analyze Payment
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Let RiskShield AI investigate the transaction in real time using the trained Gradient Boosting engine.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Container */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          <div className="rounded-xl bg-slate-900/40 border border-slate-800/60 p-6 space-y-5">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800/40 pb-3">
              Transaction Features
            </h2>

            {/* Row 1: Amount & User Avg */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Transaction Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  className="input font-mono"
                  value={formData.amount}
                  onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  User Avg Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  className="input font-mono"
                  value={formData.user_avg_amount}
                  onChange={(e) => handleInputChange('user_avg_amount', parseFloat(e.target.value) || 0)}
                  required
                />
              </div>
            </div>

            {/* Row 2: Velocity & Daily Txns */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Txns in Last 10 Min
                </label>
                <input
                  type="number"
                  min="0"
                  className="input font-mono"
                  value={formData.txn_last_10min}
                  onChange={(e) => handleInputChange('txn_last_10min', parseInt(e.target.value) || 0)}
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Txns in Last 24 Hours
                </label>
                <input
                  type="number"
                  min="0"
                  className="input font-mono"
                  value={formData.txn_last_24h}
                  onChange={(e) => handleInputChange('txn_last_24h', parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            {/* Row 3: Failed Attempts & Account Age */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Failed Attempts
                </label>
                <input
                  type="number"
                  min="0"
                  className="input font-mono"
                  value={formData.failed_attempts}
                  onChange={(e) => handleInputChange('failed_attempts', parseInt(e.target.value) || 0)}
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Account Age (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  className="input font-mono"
                  value={formData.account_age_days}
                  onChange={(e) => handleInputChange('account_age_days', parseInt(e.target.value) || 1)}
                />
              </div>
            </div>

            {/* Row 4: Device & Location Flags */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Device Changed?
                </label>
                <select
                  className="select font-mono w-full"
                  value={formData.device_changed}
                  onChange={(e) => handleInputChange('device_changed', parseInt(e.target.value))}
                >
                  <option value={0}>No (Same Device)</option>
                  <option value={1}>Yes (New Device)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Location Changed?
                </label>
                <select
                  className="select font-mono w-full"
                  value={formData.location_changed}
                  onChange={(e) => handleInputChange('location_changed', parseInt(e.target.value))}
                >
                  <option value={0}>No (Usual Location)</option>
                  <option value={1}>Yes (New Location)</option>
                </select>
              </div>
            </div>

            {/* Row 5: Distance & Prior Fraud */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Distance From Usual (km)
                </label>
                <input
                  type="number"
                  min="0"
                  className="input font-mono"
                  value={formData.distance_from_usual_km}
                  onChange={(e) => handleInputChange('distance_from_usual_km', parseFloat(e.target.value) || 0)}
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Previous Fraud Count
                </label>
                <input
                  type="number"
                  min="0"
                  className="input font-mono"
                  value={formData.previous_fraud_count}
                  onChange={(e) => handleInputChange('previous_fraud_count', parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            {/* Row 6: Merchant & Method */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Merchant Category
                </label>
                <select
                  className="select font-mono w-full capitalize"
                  value={formData.merchant_category}
                  onChange={(e) => handleInputChange('merchant_category', e.target.value)}
                >
                  {MERCHANT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Payment Method
                </label>
                <select
                  className="select font-mono w-full uppercase"
                  value={formData.payment_method}
                  onChange={(e) => handleInputChange('payment_method', e.target.value)}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={analyzing}
            className="btn btn-primary w-full py-3 text-sm font-semibold tracking-wide shadow-lg shadow-blue-500/10"
          >
            {analyzing ? (
              <span className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Investigating...</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                <span>Analyze Risk</span>
              </span>
            )}
          </button>
        </form>

        {/* AI Analysis Result Panel */}
        <div className="lg:col-span-5 space-y-6">
          {analyzing && (
            <div className="rounded-xl bg-slate-900/60 border border-blue-500/30 p-8 text-center space-y-4 animate-fade-in">
              <div className="w-12 h-12 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mx-auto" />
              <div className="space-y-1">
                <h3 className="text-xs font-mono uppercase tracking-widest text-blue-400 font-semibold">
                  ANALYZING PAYMENT
                </h3>
                <p className="text-sm text-slate-300 font-mono animate-pulse">
                  {steps[analysisStep]}
                </p>
              </div>
            </div>
          )}

          {engineUnavailable && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-6 text-center space-y-3 animate-fade-in">
              <ShieldAlert className="w-10 h-10 text-red-400 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-sm font-mono font-bold text-red-400 uppercase">
                  Risk Engine Unavailable
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Unable to connect to backend ML service (`{import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}`). Please ensure the Python backend server is running.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEngineUnavailable(false)}
                className="btn btn-secondary text-xs mx-auto mt-2"
              >
                Dismiss & Retry
              </button>
            </div>
          )}

          {error && !engineUnavailable && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-red-400 text-xs font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!analyzing && result && (
            <div className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-6 space-y-6 animate-fade-in-scale">
              {/* Score Display Header */}
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
                <div>
                  <span className="text-xs font-mono text-slate-500 uppercase block">
                    {result.transaction_id}
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <RiskBadge level={result.risk_level} />
                    <DecisionBadge decision={result.decision} />
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-1">
                    Model v{result.model_version} • {result.timestamp}
                  </div>
                </div>

                <RiskScore score={result.risk_score} size="lg" />
              </div>

              {/* Why Flagged */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
                  Why the AI flagged this
                </h3>
                <div className="space-y-2">
                  {result.risk_factors.length > 0 ? (
                    result.risk_factors.map((factor, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/60 text-xs space-y-0.5"
                      >
                        <div className="font-semibold text-slate-200 font-mono flex items-center justify-between">
                          <span>{factor.factor}</span>
                          <span className={`text-[10px] font-mono uppercase px-1.5 py-0.2 rounded ${
                            factor.severity === 'high' ? 'bg-red-500/20 text-red-300' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {factor.severity}
                          </span>
                        </div>
                        <div className="text-slate-400">{factor.detail}</div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/60 text-xs text-slate-500 font-mono">
                      No high-risk factors detected.
                    </div>
                  )}
                </div>
              </div>

              {/* AI Explanation */}
              <div className="rounded-lg bg-blue-500/5 border border-blue-500/20 p-4 space-y-1">
                <span className="text-[10px] font-mono text-blue-400 uppercase font-semibold block">
                  AI Explanation
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {result.ai_explanation}
                </p>
              </div>
            </div>
          )}

          {!analyzing && !result && !engineUnavailable && (
            <div className="rounded-xl bg-slate-900/20 border border-slate-800/40 p-8 text-center text-slate-500 text-xs font-mono space-y-2">
              <Cpu className="w-8 h-8 text-slate-700 mx-auto opacity-60" />
              <p>Fill in transaction parameters and click "Analyze Risk" to trigger real-time AI evaluation.</p>
            </div>
          )}
        </div>
      </div>

      {/* Prediction Audit History Section */}
      {auditHistory.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-slate-800/60">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <History className="w-4 h-4 text-blue-400" />
              <span>Prediction Audit History</span>
            </h2>
            <span className="text-xs font-mono text-slate-500">
              {auditHistory.length} Recent Evaluated Cases
            </span>
          </div>

          <div className="rounded-xl bg-slate-900/40 border border-slate-800/60 overflow-hidden">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Txn ID</th>
                    <th>Amount</th>
                    <th>Risk Score</th>
                    <th>Level</th>
                    <th>Decision</th>
                    <th>Model Version</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {auditHistory.map((item, idx) => (
                    <tr key={idx}>
                      <td className="font-mono font-semibold text-slate-200">
                        {item.transaction_id}
                      </td>
                      <td className="font-mono text-slate-300">
                        ₹{item.amount.toLocaleString('en-IN')}
                      </td>
                      <td>
                        <RiskScore score={item.risk_score} size="sm" animate={false} />
                      </td>
                      <td>
                        <RiskBadge level={item.risk_level} size="sm" />
                      </td>
                      <td>
                        <DecisionBadge decision={item.decision} size="sm" />
                      </td>
                      <td className="font-mono text-xs text-slate-400">
                        v{item.model_version}
                      </td>
                      <td className="font-mono text-xs text-slate-500">
                        {item.timestamp}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
