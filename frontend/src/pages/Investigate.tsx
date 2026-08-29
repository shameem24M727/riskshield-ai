import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu, AlertTriangle, Network } from 'lucide-react';
import { api } from '../api/client';
import type { Transaction } from '../types';
import { RiskBadge, DecisionBadge } from '../components/RiskBadge';
import { RiskScore } from '../components/RiskScore';
import { TransactionNetwork } from '../components/TransactionNetwork';

export const Investigate: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const transactionId = searchParams.get('id') || 'TXN-8291';

  const [txn, setTxn] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTransaction() {
      setLoading(true);
      setError(null);
      try {
        const data = await api.getTransaction(transactionId);
        setTxn(data);
      } catch (err: any) {
        console.error('Failed to load transaction for investigation:', err);
        // Fallback fetch top high risk transaction if ID not found
        try {
          const highRisk = await api.getHighRiskTransactions(1);
          if (highRisk.transactions.length > 0) {
            setTxn(highRisk.transactions[0]);
          } else {
            setError('Transaction not found');
          }
        } catch {
          setError('Transaction not found');
        }
      } finally {
        setLoading(false);
      }
    }

    loadTransaction();
  }, [transactionId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500 font-mono text-sm space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        <span>Loading AI Investigation Workspace...</span>
      </div>
    );
  }

  if (error || !txn) {
    return (
      <div className="space-y-6 text-center py-16">
        <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
        <h2 className="text-lg font-semibold text-slate-200">Transaction Not Found</h2>
        <p className="text-sm text-slate-400">Unable to locate transaction ID: {transactionId}</p>
        <button onClick={() => navigate('/transactions')} className="btn btn-secondary mx-auto">
          Back to Transactions
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Bar Navigation */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-500">
            Case ID: <span className="text-slate-300 font-semibold">{txn.transaction_id}</span>
          </span>
          <span className="text-xs font-mono text-slate-500">•</span>
          <span className="text-xs font-mono text-slate-400">
            User: {txn.user_id}
          </span>
        </div>
      </div>

      {/* Main Investigation Header */}
      <div className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold font-mono text-slate-100">
              ₹{txn.amount.toLocaleString('en-IN')}
            </h1>
            <RiskBadge level={txn.risk_level} />
            <DecisionBadge decision={txn.decision} />
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span>Location: {txn.location}</span>
            <span>•</span>
            <span>Method: {txn.payment_method.toUpperCase()}</span>
            <span>•</span>
            <span>Merchant: {txn.merchant_category}</span>
          </div>
        </div>

        {/* Prominent Risk Score Gauge */}
        <div className="flex items-center gap-4 bg-slate-950/80 border border-slate-800/60 px-6 py-4 rounded-xl">
          <RiskScore score={txn.risk_score} size="lg" />
          <div className="space-y-1 font-mono">
            <div className="text-xs text-slate-400 uppercase">AI Risk Score</div>
            <div className="text-sm font-bold text-slate-200">{txn.risk_level} RISK</div>
            <div className="text-[11px] text-slate-500">{txn.decision} RECOMMENDED</div>
          </div>
        </div>
      </div>

      {/* Why the AI Flagged This Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Why the AI flagged this</span>
          </h2>
          <span className="text-xs font-mono text-slate-500">
            {txn.risk_factors?.length || 0} Risk Signals Detected
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {txn.risk_factors && txn.risk_factors.length > 0 ? (
            txn.risk_factors.map((factor, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 flex items-start gap-3.5"
              >
                <div
                  className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                    factor.severity === 'high'
                      ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                      : factor.severity === 'medium'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-200">
                      {factor.factor}
                    </span>
                    <span
                      className={`text-[10px] font-mono uppercase font-medium px-1.5 py-0.5 rounded ${
                        factor.severity === 'high'
                          ? 'bg-red-500/20 text-red-300'
                          : factor.severity === 'medium'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {factor.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{factor.detail}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 p-4 rounded-xl bg-slate-900/30 border border-slate-800/60 text-slate-400 text-xs font-mono text-center">
              No anomaly signals flagged for this transaction.
            </div>
          )}
        </div>
      </div>

      {/* AI Explanation Paragraph */}
      <div className="rounded-xl bg-blue-500/5 border border-blue-500/20 p-5 space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono font-medium text-blue-400 uppercase tracking-wider">
          <Cpu className="w-4 h-4" />
          <span>AI Explanation</span>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          {txn.ai_explanation ||
            `RiskShield AI considers this transaction ${txn.risk_level.toLowerCase()} risk based on standard behavioral evaluations.`}
        </p>
      </div>

      {/* Relationship Graph Section */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
          <Network className="w-4 h-4 text-blue-400" />
          <span>Relationship Network</span>
        </h2>
        <TransactionNetwork
          transactionId={txn.transaction_id}
          userId={txn.user_id}
          deviceId={txn.device_id}
          merchantId={`${txn.merchant_id} (${txn.merchant_category})`}
          location={txn.location}
          amount={txn.amount}
          riskLevel={txn.risk_level}
          compact={false}
        />
      </div>

      {/* Behavioral Signals Breakdown Table */}
      <div className="space-y-4 pt-4 border-t border-slate-800/60">
        <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
          Raw Feature Telemetry
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
          <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/40">
            <span className="text-slate-500 block">User Avg Amount</span>
            <span className="text-slate-200 font-semibold mt-1 block">
              ₹{txn.user_avg_amount.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/40">
            <span className="text-slate-500 block">10-Min Velocity</span>
            <span className="text-slate-200 font-semibold mt-1 block">
              {txn.txn_last_10min} txns
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/40">
            <span className="text-slate-500 block">Failed Attempts</span>
            <span className="text-slate-200 font-semibold mt-1 block">
              {txn.failed_attempts} attempts
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/40">
            <span className="text-slate-500 block">Account Age</span>
            <span className="text-slate-200 font-semibold mt-1 block">
              {txn.account_age_days} days
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
