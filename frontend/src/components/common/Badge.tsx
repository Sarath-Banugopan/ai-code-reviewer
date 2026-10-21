import React from 'react';

interface SeverityBadgeProps {
  severity: string;
  size?: 'sm' | 'md';
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, size = 'md' }) => {
  const norm = severity.toLowerCase();
  
  let styles = 'bg-slate-800 text-slate-300 border-slate-700';
  let dotColor = 'bg-slate-400';

  if (norm === 'critical') {
    styles = 'bg-rose-950/70 text-rose-300 border-rose-800/80';
    dotColor = 'bg-rose-500 animate-pulse';
  } else if (norm === 'high') {
    styles = 'bg-orange-950/70 text-orange-300 border-orange-800/80';
    dotColor = 'bg-orange-500';
  } else if (norm === 'medium') {
    styles = 'bg-amber-950/60 text-amber-300 border-amber-800/80';
    dotColor = 'bg-amber-400';
  } else if (norm === 'low') {
    styles = 'bg-emerald-950/60 text-emerald-300 border-emerald-800/80';
    dotColor = 'bg-emerald-400';
  }

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs tracking-wider';

  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold font-mono uppercase rounded-md border ${styles} ${sizeClasses}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {severity}
    </span>
  );
};

interface StatusBadgeProps {
  status: string;
  variant?: 'pr' | 'review';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, variant = 'pr' }) => {
  const norm = status.toLowerCase();

  let styles = 'bg-canvas-subtle text-fg-muted border-border-default';

  if (variant === 'review') {
    if (norm === 'reviewed') {
      styles = 'bg-emerald-950/50 text-emerald-400 border-emerald-800/70';
    } else if (norm === 'pending') {
      styles = 'bg-amber-950/50 text-amber-400 border-amber-800/70';
    } else if (norm === 'failed') {
      styles = 'bg-rose-950/50 text-rose-400 border-rose-800/70';
    }
  } else {
    if (norm === 'open') {
      styles = 'bg-emerald-950/50 text-emerald-400 border-emerald-800/70';
    } else if (norm === 'closed') {
      styles = 'bg-purple-950/50 text-purple-400 border-purple-800/70';
    }
  }

  return (
    <span className={`inline-flex items-center font-mono text-xs px-2 py-0.5 rounded-full border capitalize ${styles}`}>
      {status}
    </span>
  );
};
