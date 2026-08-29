import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'card' | 'circle' | 'table-row';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', variant = 'text' }) => {
  const baseClasses = 'bg-slate-800/60 animate-pulse rounded';

  if (variant === 'circle') {
    return <div className={`${baseClasses} rounded-full ${className}`} />;
  }

  if (variant === 'card') {
    return <div className={`${baseClasses} rounded-xl h-24 w-full ${className}`} />;
  }

  if (variant === 'table-row') {
    return (
      <tr className="animate-pulse">
        <td colSpan={10} className="py-3 px-4">
          <div className="h-4 bg-slate-800/60 rounded w-full" />
        </td>
      </tr>
    );
  }

  return <div className={`${baseClasses} h-4 w-full ${className}`} />;
};

export const StatsSkeleton: React.FC = () => (
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 space-y-2 animate-pulse">
        <div className="h-3 bg-slate-800/60 rounded w-20" />
        <div className="h-7 bg-slate-800/80 rounded w-24" />
      </div>
    ))}
  </div>
);
