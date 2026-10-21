import React from 'react';

interface SeverityBarProps {
  critical: number;
  high: number;
  medium: number;
  low: number;
  total?: number;
}

export const SeverityBar: React.FC<SeverityBarProps> = ({
  critical,
  high,
  medium,
  low,
  total,
}) => {
  const sum = total !== undefined ? total : critical + high + medium + low;

  if (sum === 0) {
    return (
      <div className="w-full">
        <div className="h-2.5 w-full bg-border-muted rounded-full overflow-hidden" />
        <div className="flex justify-between items-center mt-2 text-xs text-fg-muted font-mono">
          <span>0 findings detected</span>
          <span className="text-emerald-400 font-medium">Clean codebase</span>
        </div>
      </div>
    );
  }

  const pCrit = (critical / sum) * 100;
  const pHigh = (high / sum) * 100;
  const pMed = (medium / sum) * 100;
  const pLow = (low / sum) * 100;

  return (
    <div className="w-full">
      <div className="h-3 w-full bg-border-muted rounded-full overflow-hidden flex shadow-inner">
        {critical > 0 && (
          <div
            style={{ width: `${pCrit}%` }}
            className="bg-rose-500 hover:opacity-90 transition-all"
            title={`Critical: ${critical} (${pCrit.toFixed(1)}%)`}
          />
        )}
        {high > 0 && (
          <div
            style={{ width: `${pHigh}%` }}
            className="bg-orange-500 hover:opacity-90 transition-all"
            title={`High: ${high} (${pHigh.toFixed(1)}%)`}
          />
        )}
        {medium > 0 && (
          <div
            style={{ width: `${pMed}%` }}
            className="bg-amber-400 hover:opacity-90 transition-all"
            title={`Medium: ${medium} (${pMed.toFixed(1)}%)`}
          />
        )}
        {low > 0 && (
          <div
            style={{ width: `${pLow}%` }}
            className="bg-emerald-400 hover:opacity-90 transition-all"
            title={`Low: ${low} (${pLow.toFixed(1)}%)`}
          />
        )}
      </div>

      <div className="grid grid-cols-4 gap-2 mt-3 pt-2 border-t border-border-muted text-xs font-mono">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          <span className="text-fg-muted">Critical:</span>
          <span className="font-semibold text-rose-400">{critical}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          <span className="text-fg-muted">High:</span>
          <span className="font-semibold text-orange-400">{high}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="text-fg-muted">Medium:</span>
          <span className="font-semibold text-amber-300">{medium}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-fg-muted">Low:</span>
          <span className="font-semibold text-emerald-300">{low}</span>
        </div>
      </div>
    </div>
  );
};
