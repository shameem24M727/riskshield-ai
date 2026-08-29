import React from 'react';
import { SearchX, FilterX, ShieldCheck } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: 'search' | 'filter' | 'shield';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon = 'search',
}) => {
  const renderIcon = () => {
    switch (icon) {
      case 'filter':
        return <FilterX className="w-8 h-8 text-slate-500" />;
      case 'shield':
        return <ShieldCheck className="w-8 h-8 text-emerald-400" />;
      case 'search':
      default:
        return <SearchX className="w-8 h-8 text-slate-500" />;
    }
  };

  return (
    <div className="rounded-xl bg-slate-900/20 border border-slate-800/40 p-8 text-center space-y-3 animate-fade-in my-4">
      <div className="p-3 rounded-full bg-slate-900/60 border border-slate-800/60 w-fit mx-auto">
        {renderIcon()}
      </div>
      <div className="space-y-1 max-w-sm mx-auto">
        <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
        <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
      </div>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="btn btn-secondary text-xs font-mono mx-auto mt-2"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
