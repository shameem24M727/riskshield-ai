import React from 'react';

interface LogoProps {
  collapsed?: boolean;
}

export const RiskShieldLogo: React.FC<LogoProps> = ({ collapsed = false }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 fill-none stroke-current stroke-[1.75]"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <circle cx="12" cy="11" r="3" className="fill-blue-500/30 stroke-blue-400 stroke-1" />
          <path d="M12 8v6M9 11h6" className="stroke-blue-300 stroke-1" />
        </svg>
        <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
      </div>

      {!collapsed && (
        <div className="flex flex-col">
          <span className="font-semibold text-sm tracking-wide text-slate-100 font-mono">
            RISKSHIELD AI
          </span>
          <span className="text-[10px] tracking-wider text-slate-500 font-mono font-medium uppercase">
            AI Risk Intelligence
          </span>
        </div>
      )}
    </div>
  );
};
