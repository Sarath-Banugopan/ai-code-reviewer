import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  trend?: {
    text: string;
    positive?: boolean;
  };
  highlight?: 'default' | 'danger' | 'warning' | 'success';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon,
  highlight = 'default',
}) => {
  let borderHighlight = 'border-border-default';
  let valueColor = 'text-fg-default';

  if (highlight === 'danger') {
    borderHighlight = 'border-rose-900/60 hover:border-rose-700/80';
    valueColor = 'text-rose-400';
  } else if (highlight === 'warning') {
    borderHighlight = 'border-amber-900/60 hover:border-amber-700/80';
    valueColor = 'text-amber-400';
  } else if (highlight === 'success') {
    borderHighlight = 'border-emerald-900/60 hover:border-emerald-700/80';
    valueColor = 'text-emerald-400';
  }

  return (
    <div className={`bg-canvas-subtle p-5 rounded-lg border ${borderHighlight} transition-all duration-150 flex flex-col justify-between`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-fg-muted font-mono">{label}</span>
        <div className="p-2 rounded-md bg-canvas-default border border-border-default text-fg-muted">
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <div className={`text-2xl font-bold font-mono tracking-tight ${valueColor}`}>{value}</div>
        {subtext && <p className="text-xs text-fg-muted mt-1 font-sans">{subtext}</p>}
      </div>
    </div>
  );
};
