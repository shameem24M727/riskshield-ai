import React, { useEffect, useState } from 'react';

interface RiskScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

export const RiskScore: React.FC<RiskScoreProps> = ({ score, size = 'md', animate = true }) => {
  const [displayScore, setDisplayScore] = useState(animate ? 0 : score);

  useEffect(() => {
    if (!animate) {
      setDisplayScore(score);
      return;
    }

    let start = 0;
    const end = Math.round(score);
    const duration = 800; // ms
    const stepTime = 16;
    const steps = duration / stepTime;
    const increment = (end - start) / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayScore(end);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.round(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score, animate]);

  const getColor = () => {
    if (score >= 70) return 'text-red-400 border-red-500/30 bg-red-500/10';
    if (score >= 40) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  };

  const getRingColor = () => {
    if (score >= 70) return '#ef4444';
    if (score >= 40) return '#f59e0b';
    return '#22c55e';
  };

  if (size === 'lg') {
    const radius = 42;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (displayScore / 100) * circumference;

    return (
      <div className="relative inline-flex items-center justify-center">
        <svg className="w-28 h-28 transform -rotate-90">
          <circle
            cx="56"
            cy="56"
            r={radius}
            stroke="currentColor"
            strokeWidth="6"
            className="text-slate-800 fill-none"
          />
          <circle
            cx="56"
            cy="56"
            r={radius}
            stroke={getRingColor()}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="fill-none transition-all duration-300 ease-out"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-bold font-mono tracking-tight text-slate-100">
            {displayScore}
          </span>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            / 100
          </span>
        </div>
      </div>
    );
  }

  if (size === 'sm') {
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded font-mono text-xs font-semibold border ${getColor()}`}>
        {displayScore}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border font-mono font-bold text-sm ${getColor()}`}>
      <span>{displayScore}</span>
      <span className="text-[11px] opacity-60 font-normal">/ 100</span>
    </div>
  );
};
