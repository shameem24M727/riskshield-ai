import React, { useState } from 'react';
import { Settings as SettingsIcon, Sliders, Check, Save } from 'lucide-react';

export const Settings: React.FC = () => {
  const [lowCutoff, setLowCutoff] = useState(39);
  const [mediumCutoff, setMediumCutoff] = useState(69);
  const [autoBlock, setAutoBlock] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-800/60 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-slate-400" />
          <span>Risk Engine Settings</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure risk thresholds and operational AI decision rules.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Risk Thresholds */}
        <div className="rounded-xl bg-slate-900/40 border border-slate-800/60 p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800/40 pb-3">
            <Sliders className="w-4 h-4 text-blue-400" />
            <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
              Risk Level Thresholds
            </h2>
          </div>

          <div className="space-y-5">
            {/* LOW range */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800/60">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase block">
                  LOW RISK (APPROVE)
                </span>
                <span className="text-xs text-slate-400">Score range 0 to {lowCutoff}</span>
              </div>
              <input
                type="number"
                min="10"
                max="50"
                className="input font-mono w-24 text-right"
                value={lowCutoff}
                onChange={(e) => setLowCutoff(parseInt(e.target.value) || 39)}
              />
            </div>

            {/* MEDIUM range */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800/60">
              <div>
                <span className="text-xs font-mono font-bold text-amber-400 uppercase block">
                  MEDIUM RISK (REVIEW)
                </span>
                <span className="text-xs text-slate-400">
                  Score range {lowCutoff + 1} to {mediumCutoff}
                </span>
              </div>
              <input
                type="number"
                min={lowCutoff + 1}
                max="85"
                className="input font-mono w-24 text-right"
                value={mediumCutoff}
                onChange={(e) => setMediumCutoff(parseInt(e.target.value) || 69)}
              />
            </div>

            {/* HIGH range */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800/60">
              <div>
                <span className="text-xs font-mono font-bold text-red-400 uppercase block">
                  HIGH RISK (BLOCK)
                </span>
                <span className="text-xs text-slate-400">
                  Score range {mediumCutoff + 1} to 100
                </span>
              </div>
              <span className="text-xs font-mono text-slate-500 font-semibold px-4">
                Fixed 100
              </span>
            </div>
          </div>
        </div>

        {/* Operational Automations */}
        <div className="rounded-xl bg-slate-900/40 border border-slate-800/60 p-6 space-y-4">
          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 border-b border-slate-800/40 pb-3">
            Automated Decision Enforcement
          </h2>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800/60">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-slate-200 block">
                Auto-Block High Risk Transactions
              </span>
              <span className="text-xs text-slate-400">
                Automatically issue BLOCK decisions for transactions scoring above HIGH threshold.
              </span>
            </div>
            <input
              type="checkbox"
              className="w-4 h-4 accent-blue-500 rounded cursor-pointer"
              checked={autoBlock}
              onChange={(e) => setAutoBlock(e.target.checked)}
            />
          </div>
        </div>

        {/* Save CTA */}
        <button type="submit" className="btn btn-primary w-full py-3">
          {saved ? (
            <span className="flex items-center gap-2 text-emerald-300">
              <Check className="w-4 h-4" />
              <span>Threshold Settings Saved!</span>
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </span>
          )}
        </button>
      </form>
    </div>
  );
};
