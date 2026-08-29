import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { RiskShieldLogo } from './RiskShieldLogo';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#0a0e17] text-slate-100 overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar for Mobile */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#0a0e17] border-b border-slate-800/60 shrink-0">
          <RiskShieldLogo collapsed />
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 text-slate-400 hover:text-slate-200 rounded-lg bg-slate-900/60 border border-slate-800/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        {/* Main Content Workspace */}
        <main className="flex-1 overflow-y-auto bg-[#0a0e17] p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
