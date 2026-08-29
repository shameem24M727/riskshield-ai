import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, Eye } from 'lucide-react';
import { api } from '../api/client';
import type { Transaction } from '../types';
import { RiskBadge, DecisionBadge } from '../components/RiskBadge';
import { RiskScore } from '../components/RiskScore';
import { EmptyState } from '../components/EmptyState';

export const Transactions: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [riskLevel, setRiskLevel] = useState(searchParams.get('risk_level') || '');
  const [decision, setDecision] = useState(searchParams.get('decision') || '');

  useEffect(() => {
    async function fetchTransactions() {
      setLoading(true);
      try {
        const res = await api.getTransactions({
          limit: 50,
          search: search || undefined,
          risk_level: riskLevel || undefined,
          decision: decision || undefined,
        });
        setTransactions(res.transactions);
      } catch (err) {
        console.error('Failed to fetch transactions:', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(fetchTransactions, 250);
    return () => clearTimeout(timer);
  }, [search, riskLevel, decision]);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearch('');
    setRiskLevel('');
    setDecision('');
    setSearchParams({});
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="border-b border-slate-800/60 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Transactions
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review payment activity and investigate unusual behavior.
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Showing {loading ? '...' : transactions.length} transactions
        </span>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Transaction ID, User ID, or Merchant..."
            className="input pl-10 text-xs font-mono focus:ring-2 focus:ring-blue-500/40"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Risk Level Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            className="select text-xs font-mono w-full sm:w-36 focus:ring-2 focus:ring-blue-500/40"
            value={riskLevel}
            onChange={(e) => {
              setRiskLevel(e.target.value);
              handleFilterChange('risk_level', e.target.value);
            }}
          >
            <option value="">All Risk Levels</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>

          {/* Decision Filter */}
          <select
            className="select text-xs font-mono w-full sm:w-36 focus:ring-2 focus:ring-blue-500/40"
            value={decision}
            onChange={(e) => {
              setDecision(e.target.value);
              handleFilterChange('decision', e.target.value);
            }}
          >
            <option value="">All Actions</option>
            <option value="BLOCK">BLOCK</option>
            <option value="REVIEW">REVIEW</option>
            <option value="APPROVE">APPROVE</option>
          </select>
        </div>
      </div>

      {/* Transactions Table / Empty State */}
      {!loading && transactions.length === 0 ? (
        <EmptyState
          title="No Transactions Found"
          description="No transactions match your current search and filter criteria."
          actionLabel="Clear Filters"
          onAction={clearFilters}
          icon="search"
        />
      ) : (
        <div className="rounded-xl bg-slate-900/40 border border-slate-800/60 overflow-hidden">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>User ID</th>
                  <th>Amount</th>
                  <th>Merchant</th>
                  <th>Risk Score</th>
                  <th>Risk Level</th>
                  <th>Decision</th>
                  <th className="text-right">Investigate</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [1, 2, 3, 4, 5].map((i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={8} className="py-3.5 px-4">
                        <div className="h-4 bg-slate-800/60 rounded w-full" />
                      </td>
                    </tr>
                  ))
                ) : (
                  transactions.map((txn) => (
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
                      <td className="font-mono text-slate-400">
                        {txn.user_id}
                      </td>
                      <td className="font-mono font-medium text-slate-100">
                        ₹{txn.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="font-mono text-slate-400 capitalize">
                        {txn.merchant_category.replace('_', ' ')}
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
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/investigate?id=${txn.transaction_id}`);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-mono text-blue-400 hover:text-blue-300 focus:outline-none focus:underline"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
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
  );
};
