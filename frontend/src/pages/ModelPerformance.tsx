import React, { useEffect, useState } from 'react';
import { Cpu, Award, HelpCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../api/client';
import type { ModelMetrics } from '../types';

export const ModelPerformance: React.FC = () => {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadModelMetrics() {
      try {
        const data = await api.getModelMetrics();
        setMetrics(data);
      } catch (err) {
        console.error('Failed to load model metrics:', err);
      } finally {
        setLoading(false);
      }
    }

    loadModelMetrics();
  }, []);

  const featureImportanceData = metrics?.feature_importance
    ? Object.entries(metrics.feature_importance).map(([feature, importance]) => ({
        feature: feature.replace(/_/g, ' '),
        importance: Math.round(importance * 1000) / 10,
      }))
    : [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="border-b border-slate-800/60 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <Cpu className="w-6 h-6 text-blue-400" />
            <span>Risk Engine Model</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            How accurately the Gradient Boosting model identifies suspicious payment behavior.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs font-mono text-blue-400">
          <Award className="w-4 h-4" />
          <span>Gradient Boosting Classifier</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">Accuracy</span>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {loading ? '...' : `${((metrics?.accuracy || 0) * 100).toFixed(1)}%`}
          </div>
          <span className="text-[10px] text-slate-500 block">Overall Correctness</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">Precision</span>
          <div className="text-2xl font-bold font-mono text-blue-400">
            {loading ? '...' : `${((metrics?.precision || 0) * 100).toFixed(1)}%`}
          </div>
          <span className="text-[10px] text-slate-500 block">False Alarm Prevention</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">Recall</span>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {loading ? '...' : `${((metrics?.recall || 0) * 100).toFixed(1)}%`}
          </div>
          <span className="text-[10px] text-slate-500 block">Fraud Catch Rate</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">F1 Score</span>
          <div className="text-2xl font-bold font-mono text-slate-100">
            {loading ? '...' : `${((metrics?.f1_score || 0) * 100).toFixed(1)}%`}
          </div>
          <span className="text-[10px] text-slate-500 block">Harmonic Mean</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">ROC-AUC</span>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {loading ? '...' : `${((metrics?.roc_auc || 0) * 100).toFixed(1)}%`}
          </div>
          <span className="text-[10px] text-slate-500 block">Separability Score</span>
        </div>
      </div>

      {/* Grid: Confusion Matrix & Feature Importance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Confusion Matrix */}
        <div className="lg:col-span-5 rounded-xl bg-slate-900/40 border border-slate-800/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
              Confusion Matrix
            </h2>
            <span className="text-[11px] font-mono text-slate-500">Test Set Evaluation</span>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 space-y-1">
              <span className="text-[10px] text-emerald-400 font-bold uppercase block">
                True Negatives (TN)
              </span>
              <span className="text-xl font-bold text-slate-100 block">
                {metrics?.confusion_matrix.true_negatives.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400">Legitimate payments approved</span>
            </div>

            <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800/60 space-y-1">
              <span className="text-[10px] text-amber-400 font-bold uppercase block">
                False Positives (FP)
              </span>
              <span className="text-xl font-bold text-slate-100 block">
                {metrics?.confusion_matrix.false_positives.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400">Legitimate flagged as fraud</span>
            </div>

            <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800/60 space-y-1">
              <span className="text-[10px] text-amber-400 font-bold uppercase block">
                False Negatives (FN)
              </span>
              <span className="text-xl font-bold text-slate-100 block">
                {metrics?.confusion_matrix.false_negatives.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400">Fraud missed by engine</span>
            </div>

            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 space-y-1">
              <span className="text-[10px] text-red-400 font-bold uppercase block">
                True Positives (TP)
              </span>
              <span className="text-xl font-bold text-slate-100 block">
                {metrics?.confusion_matrix.true_positives.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400">Fraud correctly caught</span>
            </div>
          </div>
        </div>

        {/* Feature Importance Chart */}
        <div className="lg:col-span-7 rounded-xl bg-slate-900/40 border border-slate-800/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
              Top Predictive Feature Importances
            </h2>
            <span className="text-[11px] font-mono text-slate-500">Weight (%)</span>
          </div>

          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-slate-600 font-mono text-xs">
                Loading feature weights...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={featureImportanceData} layout="vertical" margin={{ left: 40 }}>
                  <XAxis type="number" stroke="#475569" fontSize={10} tickLine={false} unit="%" />
                  <YAxis
                    type="category"
                    dataKey="feature"
                    stroke="#475569"
                    fontSize={10}
                    tickLine={false}
                    width={110}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="importance" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Dataset & Plain English Explanations */}
      <div className="rounded-xl bg-slate-950/60 border border-slate-800/60 p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 uppercase font-semibold">
          <HelpCircle className="w-4 h-4 text-blue-400" />
          <span>Understanding Model Governance & Plain-English Explanations</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-400 leading-relaxed">
          <div className="space-y-1">
            <span className="font-semibold text-slate-200 font-mono block">Dataset Disclosure</span>
            <p>
              {metrics?.dataset_info.note ||
                'This model is trained on a synthetic demonstration dataset containing 12,000 transactions designed to mimic real-world financial behavior vectors. It is intended for demonstration purposes only and not trained on real Razorpay customer records.'}
            </p>
          </div>

          <div className="space-y-1">
            <span className="font-semibold text-slate-200 font-mono block">Why Distance & Velocity Matter</span>
            <p>
              Distance anomaly from usual location accounts for over 80% of model weight because rapid geographic shifts cannot physically occur without credential theft or proxy tunneling.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
