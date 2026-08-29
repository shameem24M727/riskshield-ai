import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import { BarChart3, TrendingUp, AlertOctagon, Activity } from 'lucide-react';
import { api } from '../api/client';
import type { DashboardStats, RiskSummary } from '../types';

export const Analytics: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [riskSummary, setRiskSummary] = useState<RiskSummary | null>(null);
  const [riskFactors, setRiskFactors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const [statsRes, summaryRes, factorsRes] = await Promise.all([
          api.getDashboardStats(),
          api.getRiskSummary(),
          api.getRiskFactors(),
        ]);
        setStats(statsRes);
        setRiskSummary(summaryRes);
        setRiskFactors(factorsRes.factors);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const hourlyData = stats?.hourly_risk.map((h) => ({
    hour: `${h.hour_of_day}:00`,
    total: h.total,
    highRisk: h.high_risk,
  })) || [];

  const bucketData = riskSummary?.distribution || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="border-b border-slate-800/60 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">
          Risk Analytics
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          High-value intelligence on payment fraud vectors and velocity trends.
        </p>
      </div>

      {/* AI Insight Paragraph */}
      <div className="rounded-xl bg-blue-500/5 border border-blue-500/20 p-5 flex items-start gap-4">
        <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0 mt-0.5">
          <Activity className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-blue-400 font-semibold uppercase tracking-wider block">
            BEHAVIORAL TREND OBSERVATION
          </span>
          <p className="text-sm text-slate-300 leading-relaxed">
            High-risk activity spikes noticeably during late night hours (23:00 - 04:00), primarily driven by distance anomalies and un-recognized device switches.
          </p>
        </div>
      </div>

      {/* Main Visualizations Grid — Restrained to 2 key charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Risk Trend Chart */}
        <div className="lg:col-span-7 rounded-xl bg-slate-900/40 border border-slate-800/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <span>24-Hour Risk Trend</span>
            </h2>
            <span className="text-[11px] font-mono text-slate-500">Hourly Distribution</span>
          </div>

          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-slate-600 font-mono text-xs">
                Loading trend visualization...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyData}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="hour" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorTotal)"
                    name="Total Volume"
                  />
                  <Area
                    type="monotone"
                    dataKey="highRisk"
                    stroke="#ef4444"
                    fillOpacity={1}
                    fill="url(#colorHigh)"
                    name="High Risk Volume"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Risk Score Distribution */}
        <div className="lg:col-span-5 rounded-xl bg-slate-900/40 border border-slate-800/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span>Risk Score Buckets</span>
            </h2>
            <span className="text-[11px] font-mono text-slate-500">Score Range</span>
          </div>

          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-slate-600 font-mono text-xs">
                Loading score buckets...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bucketData}>
                  <XAxis dataKey="bucket" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {bucketData.map((entry, index) => {
                      let color = '#22c55e';
                      if (entry.bucket === '60-79') color = '#f59e0b';
                      if (entry.bucket === '80-100') color = '#ef4444';
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Top Risk Signals Breakdown */}
      <div className="rounded-xl bg-slate-900/40 border border-slate-800/60 p-6 space-y-4">
        <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-amber-400" />
          <span>Top Anomaly Signals Across Fleet</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {riskFactors.map((item, idx) => (
            <div key={idx} className="p-4 rounded-lg bg-slate-950/60 border border-slate-800/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-slate-200">
                  {item.signal}
                </span>
                <span className="text-xs font-mono text-red-400 bg-red-500/10 px-2 py-0.5 rounded font-bold">
                  {item.count} flagged
                </span>
              </div>
              <p className="text-xs text-slate-400">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
