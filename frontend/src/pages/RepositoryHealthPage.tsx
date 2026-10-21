import React from 'react';
import {
  HeartPulse,
  FolderGit2,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  GitPullRequest,
  Info,
} from 'lucide-react';
import { Repository, RepositoryHealth } from '../api/types';
import { EmptyState } from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/Skeleton';
import { ErrorAlert } from '../components/common/ErrorAlert';

interface RepositoryHealthPageProps {
  repositories: Repository[];
  healthMap: Record<number, RepositoryHealth>;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onNavigateToRepoPRs: (repoId: number) => void;
}

export const RepositoryHealthPage: React.FC<RepositoryHealthPageProps> = ({
  repositories,
  healthMap,
  loading,
  error,
  onRefresh,
  onNavigateToRepoPRs,
}) => {
  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-default pb-5">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-fg-default">Repository Health Telemetry</h1>
          <p className="text-sm text-fg-muted mt-1">
            Real health scores computed directly by backend endpoint <code className="text-accent-hover text-xs font-mono">/repositories/:id/health</code>.
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-canvas-subtle border border-border-default hover:bg-border-muted text-fg-default text-xs font-mono transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-accent-primary' : ''}`} />
          Refresh Scores
        </button>
      </div>

      {error && <ErrorAlert message={error} onRetry={onRefresh} />}

      {/* Backend Health Score Methodology Note */}
      <div className="bg-canvas-subtle border border-border-default rounded-lg p-5 flex items-start gap-3.5 text-xs text-fg-muted">
        <Info className="h-4 w-4 text-accent-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-fg-default font-mono">Backend Health Formula</p>
          <p>
            The PR Sentinel backend initializes each repository at a baseline score of <strong>100</strong> and applies exact severity penalties per detected finding across all pull requests:
          </p>
          <div className="flex flex-wrap gap-3 pt-1 font-mono text-[11px]">
            <span className="text-rose-400 bg-canvas-default px-2 py-0.5 rounded border border-rose-900/50">Critical: -20 pts</span>
            <span className="text-orange-400 bg-canvas-default px-2 py-0.5 rounded border border-orange-900/50">High: -10 pts</span>
            <span className="text-amber-300 bg-canvas-default px-2 py-0.5 rounded border border-amber-900/50">Medium: -5 pts</span>
            <span className="text-emerald-300 bg-canvas-default px-2 py-0.5 rounded border border-emerald-900/50">Low: -1 pt</span>
          </div>
        </div>
      </div>

      {loading && repositories.length === 0 ? (
        <TableSkeleton rows={4} />
      ) : repositories.length === 0 ? (
        <EmptyState
          icon={<HeartPulse className="h-8 w-8 text-fg-muted" />}
          title="No repositories to evaluate"
          description="Connect a repository to inspect its health scores and review findings."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {repositories.map((repo) => {
            const health = healthMap[repo.id];
            const score = health ? health.health_score : 100;

            let statusColor = 'text-emerald-400 border-emerald-800 bg-emerald-950/40';
            let statusText = 'Excellent Health';
            let barColor = 'bg-emerald-500';

            if (score < 50) {
              statusColor = 'text-rose-400 border-rose-800 bg-rose-950/40';
              statusText = 'Needs Urgent Attention';
              barColor = 'bg-rose-500';
            } else if (score < 80) {
              statusColor = 'text-amber-400 border-amber-800 bg-amber-950/40';
              statusText = 'Moderate Health';
              barColor = 'bg-amber-400';
            }

            return (
              <div
                key={repo.id}
                className="bg-canvas-subtle border border-border-default rounded-lg p-6 space-y-5 transition-all shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-canvas-default rounded-md border border-border-default text-accent-primary">
                      <FolderGit2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-mono font-bold text-fg-default text-base">{repo.name}</h3>
                      <p className="text-xs text-fg-muted font-mono">{repo.owner}</p>
                    </div>
                  </div>

                  <span className={`font-mono text-xs px-2.5 py-1 rounded-full border ${statusColor}`}>
                    {statusText}
                  </span>
                </div>

                {/* Score Big Display */}
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-mono uppercase text-fg-muted">Current Score</span>
                    <span className="text-3xl font-mono font-bold tracking-tight text-fg-default">
                      {score}<span className="text-base text-fg-muted">/100</span>
                    </span>
                  </div>

                  {/* Progress Meter */}
                  <div className="h-3 w-full bg-border-muted rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.max(score, 0)}%` }}
                      className={`h-full ${barColor} transition-all duration-500`}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-border-muted flex items-center justify-between">
                  <span className="text-xs font-mono text-fg-muted">
                    Repo ID: #{repo.id}
                  </span>
                  <button
                    onClick={() => onNavigateToRepoPRs(repo.id)}
                    className="flex items-center gap-1.5 text-xs font-mono text-accent-hover hover:underline"
                  >
                    <GitPullRequest className="h-3.5 w-3.5" />
                    Inspect Pull Requests
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
