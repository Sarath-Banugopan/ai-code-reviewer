import React from 'react';
import {
  FolderGit2,
  GitPullRequest,
  CheckCircle2,
  AlertOctagon,
  HeartPulse,
  ArrowRight,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { Repository, PullRequest, ReviewFinding, RepositoryHealth } from '../api/types';
import { MetricCard } from '../components/common/MetricCard';
import { SeverityBar } from '../components/common/SeverityBar';
import { SeverityBadge, StatusBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/Skeleton';
import { ErrorAlert } from '../components/common/ErrorAlert';

interface DashboardPageProps {
  repositories: Repository[];
  pullRequests: PullRequest[];
  reviews: ReviewFinding[];
  healthMap: Record<number, RepositoryHealth>;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onNavigateToTab: (tab: 'repositories' | 'pull-requests' | 'health' | 'review-details', prId?: number) => void;
  onReviewPR: (prId: number) => void;
  reviewingPrId: number | null;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  repositories,
  pullRequests,
  reviews,
  healthMap,
  loading,
  error,
  onRetry,
  onNavigateToTab,
  onReviewPR,
  reviewingPrId,
}) => {
  if (loading && repositories.length === 0 && pullRequests.length === 0) {
    return (
      <div className="p-8 space-y-6">
        <div className="h-8 w-48 bg-border-muted/60 animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 bg-canvas-subtle border border-border-default rounded-lg animate-pulse" />
          ))}
        </div>
        <TableSkeleton rows={5} />
      </div>
    );
  }

  // Calculate real metrics from actual backend responses
  const totalRepos = repositories.length;
  const totalPRs = pullRequests.length;
  const reviewedPRs = pullRequests.filter((pr) => pr.review_status?.toLowerCase() === 'reviewed').length;

  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  reviews.forEach((r) => {
    const sev = r.severity.toLowerCase();
    if (sev === 'critical') criticalCount++;
    else if (sev === 'high') highCount++;
    else if (sev === 'medium') mediumCount++;
    else if (sev === 'low') lowCount++;
  });

  const highAndCrit = criticalCount + highCount;

  // Real average health score across scanned repositories
  const healthValues = Object.values(healthMap).map((h) => h.health_score);
  const avgHealth =
    healthValues.length > 0
      ? Math.round(healthValues.reduce((acc, curr) => acc + curr, 0) / healthValues.length)
      : null;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-default pb-5">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-fg-default">Platform Overview</h1>
          <p className="text-sm text-fg-muted mt-1">
            Real-time security insights and automated Gemini review telemetry.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateToTab('pull-requests')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent-primary hover:bg-accent-focus text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <GitPullRequest className="h-3.5 w-3.5" />
            Inspect Pull Requests
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={onRetry} />}

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          label="Connected Repos"
          value={totalRepos}
          subtext="Active repositories in database"
          icon={<FolderGit2 className="h-4 w-4" />}
        />
        <MetricCard
          label="Pull Requests"
          value={totalPRs}
          subtext="Total tracked PRs"
          icon={<GitPullRequest className="h-4 w-4" />}
        />
        <MetricCard
          label="AI Reviewed"
          value={reviewedPRs}
          subtext={`${totalPRs > 0 ? Math.round((reviewedPRs / totalPRs) * 100) : 0}% completion rate`}
          highlight="success"
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />}
        />
        <MetricCard
          label="High / Critical"
          value={highAndCrit}
          subtext={`${criticalCount} critical, ${highCount} high`}
          highlight={highAndCrit > 0 ? 'danger' : 'default'}
          icon={<AlertOctagon className={`h-4 w-4 ${highAndCrit > 0 ? 'text-rose-400' : ''}`} />}
        />
        <MetricCard
          label="Avg Health"
          value={avgHealth !== null ? `${avgHealth}/100` : 'N/A'}
          subtext="Calculated from real severity deductions"
          highlight={avgHealth !== null && avgHealth < 70 ? 'warning' : 'default'}
          icon={<HeartPulse className="h-4 w-4 text-accent-primary" />}
        />
      </div>

      {/* Severity Breakdown Card */}
      <div className="bg-canvas-subtle p-6 rounded-lg border border-border-default">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-accent-primary" />
            <h2 className="text-sm font-semibold font-mono uppercase tracking-wider text-fg-default">
              System Severity Distribution
            </h2>
          </div>
          <span className="text-xs font-mono text-fg-muted">
            Total Findings: {reviews.length}
          </span>
        </div>
        <SeverityBar
          critical={criticalCount}
          high={highCount}
          medium={mediumCount}
          low={lowCount}
          total={reviews.length}
        />
      </div>

      {/* Grid: Recent Pull Requests & Recent Findings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Pull Requests */}
        <div className="bg-canvas-subtle rounded-lg border border-border-default flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-default bg-canvas-default/40">
              <div className="flex items-center gap-2">
                <GitPullRequest className="h-4 w-4 text-fg-muted" />
                <h3 className="text-sm font-semibold text-fg-default font-mono">Recent Pull Requests</h3>
              </div>
              <button
                onClick={() => onNavigateToTab('pull-requests')}
                className="text-xs font-mono text-accent-hover hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {pullRequests.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<GitPullRequest className="h-6 w-6" />}
                  title="No pull requests found"
                  description="Register a pull request or sync from GitHub to start reviewing."
                  action={{
                    label: 'Go to Pull Requests',
                    onClick: () => onNavigateToTab('pull-requests'),
                  }}
                />
              </div>
            ) : (
              <div className="divide-y divide-border-muted overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-canvas-default/60 text-xs font-mono text-fg-muted uppercase">
                    <tr>
                      <th className="px-5 py-3">PR #</th>
                      <th className="px-5 py-3">Author</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Review</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-muted font-mono text-xs">
                    {pullRequests.slice(0, 5).map((pr) => {
                      const isReviewingThis = reviewingPrId === pr.id;
                      return (
                        <tr key={pr.id} className="hover:bg-canvas-default/40 transition-colors">
                          <td className="px-5 py-3.5 font-bold text-accent-hover">
                            #{pr.pr_number}
                          </td>
                          <td className="px-5 py-3.5 text-fg-default">{pr.author}</td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={pr.status} variant="pr" />
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={pr.review_status} variant="review" />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {pr.review_status?.toLowerCase() === 'reviewed' ? (
                              <button
                                onClick={() => onNavigateToTab('review-details', pr.id)}
                                className="px-2.5 py-1 text-xs bg-canvas-default border border-border-default hover:bg-border-muted text-fg-default rounded transition-colors"
                              >
                                View Report
                              </button>
                            ) : (
                              <button
                                onClick={() => onReviewPR(pr.id)}
                                disabled={isReviewingThis}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-accent-primary hover:bg-accent-focus text-white rounded font-sans transition-colors disabled:opacity-50"
                              >
                                {isReviewingThis ? (
                                  <>
                                    <Sparkles className="h-3 w-3 animate-spin" />
                                    Reviewing...
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="h-3 w-3" />
                                    Review
                                  </>
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Review Findings */}
        <div className="bg-canvas-subtle rounded-lg border border-border-default flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-default bg-canvas-default/40">
              <div className="flex items-center gap-2">
                <AlertOctagon className="h-4 w-4 text-fg-muted" />
                <h3 className="text-sm font-semibold text-fg-default font-mono">Recent Review Findings</h3>
              </div>
              <span className="text-xs font-mono text-fg-muted">Real backend findings</span>
            </div>

            {reviews.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<CheckCircle2 className="h-6 w-6 text-emerald-400" />}
                  title="No findings logged"
                  description="When Gemini reviews pull requests, detected security bugs and vulnerabilities appear here."
                />
              </div>
            ) : (
              <div className="divide-y divide-border-muted p-4 space-y-3">
                {reviews.slice(0, 5).map((rev) => (
                  <div
                    key={rev.id}
                    onClick={() => onNavigateToTab('review-details', rev.pull_request_id)}
                    className="p-3.5 rounded-md bg-canvas-default/70 border border-border-muted hover:border-border-default transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <SeverityBadge severity={rev.severity} size="sm" />
                      <span className="text-xs font-mono text-fg-muted group-hover:text-accent-hover transition-colors">
                        PR #{rev.pull_request_id} &rarr;
                      </span>
                    </div>
                    <p className="text-sm font-medium text-fg-default line-clamp-2">
                      {rev.issue}
                    </p>
                    <p className="text-xs text-fg-muted mt-1.5 line-clamp-1 italic">
                      Fix: {rev.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
