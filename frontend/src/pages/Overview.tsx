import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Activity, AlertTriangle, Eye } from 'lucide-react';
import { api } from '../api/client';
import type { DashboardStats, Transaction } from '../types';
import { RiskBadge, DecisionBadge } from '../components/RiskBadge';
import { RiskScore } from '../components/RiskScore';
import { TransactionNetwork } from '../components/TransactionNetwork';
import { StatsSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';

export const Overview: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [highRiskTxns, setHighRiskTxns] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsRes, highRiskRes] = await Promise.all([
          api.getDashboardStats(),
          api.getHighRiskTransactions(5),
        ]);
        setStats(statsRes);
        setHighRiskTxns(highRiskRes.transactions);
      } catch (err) {
        console.error('Failed to load overview data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Risk Intelligence
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Here's what the AI noticed across payment activity.
          </p>
        </div>
        <button
          onClick={() => navigate('/analyze')}
          className="btn btn-primary shadow-lg shadow-blue-500/10 focus:ring-2 focus:ring-blue-500/40"
        >
          <span>Analyze Payment</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Prominent AI Insight Section */}
      <div className="rounded-xl bg-slate-900/60 border border-blue-500/20 p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-400">
                AI INSIGHT
              </span>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded">
                Real-Time Observation
              </span>
            </div>
            <p className="text-base font-medium text-slate-200 leading-relaxed">
              {loading ? (
                <span className="animate-pulse text-slate-400">Analyzing real-time transaction network signals...</span>
              ) : (
                stats?.ai_insight ||
                '12 unusual transactions were detected across 3 connected devices, with most activity occurring within a short time window.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Compact Metrics Row */}
      {loading ? (
        <StatsSkeleton />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
            <div className="text-xs font-mono text-slate-400 uppercase">Total Transactions</div>
            <div className="text-2xl font-bold font-mono text-slate-100 mt-1">
              {stats?.total_transactions.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
            <div className="text-xs font-mono text-red-400 uppercase">High Risk</div>
            <div className="text-2xl font-bold font-mono text-red-400 mt-1">
              {stats?.high_risk.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
            <div className="text-xs font-mono text-amber-400 uppercase">Needs Review</div>
            <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
              {stats?.needs_review.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
            <div className="text-xs font-mono text-slate-400 uppercase">Exposure</div>
            <div className="text-2xl font-bold font-mono text-slate-100 mt-1">
              ₹{Math.round(stats?.exposure || 0).toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      )}

      {/* Transaction Intelligence Network Visual */}
      <TransactionNetwork
        transactionId={highRiskTxns[0]?.transaction_id || 'TXN-8291'}
        userId={highRiskTxns[0]?.user_id || 'USR-4182'}
        deviceId={highRiskTxns[0]?.device_id || 'DEV-981'}
        merchantId={highRiskTxns[0]?.merchant_id || 'MER-304'}
        location={highRiskTxns[0]?.location || 'Mumbai, IN'}
        amount={highRiskTxns[0]?.amount || 42500}
        riskLevel={highRiskTxns[0]?.risk_level || 'HIGH'}
        onSelectNode={(nodeId) => {
          if (nodeId.startsWith('TXN-')) {
            navigate(`/investigate?id=${nodeId}`);
          }
        }}
      />

      {/* Needs Attention Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-semibold text-slate-100">
              Needs Attention
            </h2>
          </div>
          <button
            onClick={() => navigate('/transactions?risk_level=HIGH')}
            className="text-xs font-mono text-blue-400 hover:text-blue-300 transition-colors focus:outline-none focus:underline"
          >
            View All High Risk →
          </button>
        </div>

        {!loading && highRiskTxns.length === 0 ? (
          <EmptyState
            title="Queue Clear"
            description="No high-risk payment transactions currently require urgent investigation."
            icon="shield"
          />
        ) : (
          <div className="rounded-xl bg-slate-900/40 border border-slate-800/60 overflow-hidden">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Amount</th>
                    <th>Risk Score</th>
                    <th>Risk Level</th>
                    <th>Action</th>
                    <th className="text-right">Investigate</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [1, 2, 3, 4].map((i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={6} className="py-3 px-4">
                          <div className="h-4 bg-slate-800/60 rounded w-full" />
                        </td>
                      </tr>
                    ))
                  ) : (
                    highRiskTxns.map((txn) => (
                      <tr
                        key={txn.transaction_id}
                        tabIndex={0}
                        onClick={() => navigate(`/investigate?id=${txn.transaction_id}`)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            navigate(`/investigate?id=${txn.transaction_id}`);
                          }
                        }}
                        className="clickable focus:outline-none focus:bg-slate-800/80"
                      >
                        <td className="font-mono font-semibold text-slate-200">
                          {txn.transaction_id}
                        </td>
                        <td className="font-mono font-medium text-slate-100">
                          ₹{txn.amount.toLocaleString('en-IN')}
                        </td>
                        <td>
                          <RiskScore score={txn.risk_score} size="sm" animate={false} />
                        </td>
                        <td>
                          <RiskBadge level={txn.risk_level} size="sm" />
                        </td>
                        <td>
                          <DecisionBadge decision={txn.decision} size="sm" />
                        </td>
                        <td className="text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-blue-400 group-hover:text-blue-300">
                            <Eye className="w-3.5 h-3.5" />
                            <span>Investigate</span>
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
