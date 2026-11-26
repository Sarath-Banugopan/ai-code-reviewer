import React, { useEffect, useState } from 'react';
import { ShieldCheck, Activity, RefreshCw } from 'lucide-react';
import { api } from '../../api/client';

interface NavbarProps {
  onRefreshAll?: () => void;
  isRefreshing?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onRefreshAll, isRefreshing }) => {
  const [backendHealthy, setBackendHealthy] = useState<boolean | null>(null);

  const checkHealth = async () => {
    try {
      const res = await api.getHealth();
      setBackendHealthy(res.status === 'healthy');
    } catch {
      setBackendHealthy(false);
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-[72px] border-b border-border-default bg-white/25 backdrop-blur sticky top-0 z-30 flex items-center justify-between px-5 sm:px-7">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-[#a66f4d] flex items-center justify-center text-white shadow-[0_8px_18px_rgba(115,72,45,.22)]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold tracking-tight text-fg-default text-[15px]">PR Sentinel</span>
            <span className="text-[10px] uppercase px-1.5 py-0.5 rounded-full bg-white/50 text-accent-hover font-semibold">
              v1.0
            </span>
          </div>
          <p className="text-[11px] text-fg-muted hidden sm:block">AI-powered code intelligence</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Backend status indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs bg-white/45 border border-white/65 shadow-sm">
          <Activity className="h-3.5 w-3.5 text-fg-muted" />
          <span className="text-fg-muted">Backend:</span>
          {backendHealthy === null ? (
            <span className="text-fg-muted">Checking...</span>
          ) : backendHealthy ? (
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Healthy
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-rose-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
              Disconnected
            </span>
          )}
        </div>

        {onRefreshAll && (
          <button
            onClick={onRefreshAll}
            disabled={isRefreshing}
            title="Refresh All Data"
            className="p-2 rounded-md bg-canvas-default border border-border-default hover:bg-border-muted text-fg-muted hover:text-fg-default transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-accent-primary' : ''}`} />
          </button>
        )}
      </div>
    </header>
  );
};
