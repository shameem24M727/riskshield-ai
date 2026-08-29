import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  SearchCode,
  ListFilter,
  BarChart3,
  Cpu,
  Settings as SettingsIcon,
  X
} from 'lucide-react';
import { RiskShieldLogo } from './RiskShieldLogo';
import { api } from '../api/client';

const navItems = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/investigate', label: 'Investigate', icon: SearchCode },
  { path: '/transactions', label: 'Transactions', icon: ListFilter },
  { path: '/analyze', label: 'Analyze Payment', icon: SearchCode },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/model', label: 'Model', icon: Cpu },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onCloseMobile }) => {
  const [operational, setOperational] = useState<boolean | null>(null);

  useEffect(() => {
    async function checkHealth() {
      try {
        const health = await api.getHealth();
        setOperational(health.status === 'operational' && health.model_loaded);
      } catch {
        setOperational(false);
      }
    }

    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 w-64 bg-[#0a0e17] border-r border-slate-800/60 flex flex-col justify-between h-screen shrink-0 select-none transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header & Brand */}
        <div>
          <div className="p-5 border-b border-slate-800/40 flex items-center justify-between">
            <RiskShieldLogo />
            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden p-1 text-slate-400 hover:text-slate-200 rounded"
                aria-label="Close Sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Nav Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
                      isActive
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Operational Status */}
        <div className="p-4 border-t border-slate-800/40">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900/40 border border-slate-800/50">
            {operational === null ? (
              <>
                <span className="h-2 w-2 rounded-full bg-slate-500 animate-pulse" />
                <span className="text-xs font-mono text-slate-400 font-medium">
                  Checking Engine...
                </span>
              </>
            ) : operational ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-mono text-slate-300 font-medium">
                  AI Engine Operational
                </span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <span className="text-xs font-mono text-red-400 font-medium">
                  Risk Engine Offline
                </span>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
