import React from 'react';

interface RiskBadgeProps {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | string;
  size?: 'sm' | 'md';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, size = 'md' }) => {
  const normalizedLevel = (level || 'LOW').toUpperCase();

  const getStyle = () => {
    switch (normalizedLevel) {
      case 'HIGH':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'MEDIUM':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'LOW':
      default:
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    }
  };

  const getDot = () => {
    switch (normalizedLevel) {
      case 'HIGH':
        return 'bg-red-400';
      case 'MEDIUM':
        return 'bg-amber-400';
      case 'LOW':
      default:
        return 'bg-emerald-400';
    }
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-mono font-medium tracking-wide uppercase ${getStyle()} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${getDot()}`} />
      {normalizedLevel}
    </span>
  );
};

export const DecisionBadge: React.FC<{ decision: 'APPROVE' | 'REVIEW' | 'BLOCK' | string; size?: 'sm' | 'md' }> = ({
  decision,
  size = 'md',
}) => {
  const normalized = (decision || 'APPROVE').toUpperCase();

  const getStyle = () => {
    switch (normalized) {
      case 'BLOCK':
        return 'bg-red-500/20 text-red-300 border border-red-500/30';
      case 'REVIEW':
        return 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
      case 'APPROVE':
      default:
        return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
    }
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center font-mono font-semibold tracking-wider uppercase rounded-md ${getStyle()} ${sizeClasses}`}>
      {normalized}
    </span>
  );
};
