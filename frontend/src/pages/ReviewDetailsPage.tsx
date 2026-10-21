import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShieldAlert,
  Sparkles,
  GitPullRequest,
  CheckCircle2,
  RefreshCw,
  Lightbulb,
  FileCode,
  AlertTriangle,
  FolderGit2,
} from 'lucide-react';
import { ReviewFinding, ReviewSummary, PullRequest, Repository } from '../api/types';
import { api } from '../api/client';
import { SeverityBadge, StatusBadge } from '../components/common/Badge';
import { SeverityBar } from '../components/common/SeverityBar';
import { EmptyState } from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/Skeleton';
import { ErrorAlert } from '../components/common/ErrorAlert';

interface ReviewDetailsPageProps {
  pullRequestId: number;
  pullRequest?: PullRequest;
  repository?: Repository;
  onBack: () => void;
  onReviewPR: (prId: number) => Promise<void>;
  isReviewing: boolean;
}

export const ReviewDetailsPage: React.FC<ReviewDetailsPageProps> = ({
  pullRequestId,
  pullRequest,
  repository,
  onBack,
  onReviewPR,
  isReviewing,
}) => {
  const [findings, setFindings] = useState<ReviewFinding[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchReviewData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [findingsData, summaryData] = await Promise.all([
        api.getReviewsForPullRequest(pullRequestId),
        api.getReviewSummary(pullRequestId).catch(() => null),
      ]);
      setFindings(findingsData);
      setSummary(summaryData);
      if (findingsData.length > 0) {
        setExpandedId(findingsData[0].id);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load review findings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewData();
  }, [pullRequestId]);

  const filteredFindings = findings.filter((f) => {
    if (filterSeverity === 'all') return true;
    return f.severity.toLowerCase() === filterSeverity.toLowerCase();
  });

  const criticalCount = summary?.critical ?? findings.filter((f) => f.severity.toLowerCase() === 'critical').length;
  const highCount = summary?.high ?? findings.filter((f) => f.severity.toLowerCase() === 'high').length;
  const mediumCount = summary?.medium ?? findings.filter((f) => f.severity.toLowerCase() === 'medium').length;
  const lowCount = summary?.low ?? findings.filter((f) => f.severity.toLowerCase() === 'low').length;
  const riskScore = summary?.risk_score ?? (criticalCount > 0 ? 'CRITICAL' : highCount > 0 ? 'HIGH' : mediumCount > 0 ? 'MEDIUM' : 'LOW');

  let riskBadgeStyle = 'bg-emerald-950/70 text-emerald-300 border-emerald-800';
  if (riskScore === 'CRITICAL') {
    riskBadgeStyle = 'bg-rose-950/70 text-rose-300 border-rose-800 animate-pulse';
  } else if (riskScore === 'HIGH') {
    riskBadgeStyle = 'bg-orange-950/70 text-orange-300 border-orange-800';
  } else if (riskScore === 'MEDIUM') {
    riskBadgeStyle = 'bg-amber-950/70 text-amber-300 border-amber-800';
  }

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-default pb-5">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-md bg-canvas-subtle border border-border-default hover:bg-border-muted text-fg-muted hover:text-fg-default transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xl font-bold text-fg-default">
                Review Report: PR #{pullRequest?.pr_number ?? pullRequestId}
              </span>
              {pullRequest && <StatusBadge status={pullRequest.status} variant="pr" />}
              {pullRequest && <StatusBadge status={pullRequest.review_status} variant="review" />}
            </div>
            <div className="flex items-center gap-2 text-xs text-fg-muted font-mono mt-1">
              {repository && (
                <>
                  <FolderGit2 className="h-3.5 w-3.5 text-fg-muted" />
                  <span>{repository.owner}/{repository.name}</span>
                  <span>•</span>
                </>
              )}
              {pullRequest && <span>Author: @{pullRequest.author}</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchReviewData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-canvas-subtle border border-border-default hover:bg-border-muted text-fg-default text-xs font-mono transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-accent-primary' : ''}`} />
            Refresh
          </button>

          <button
            onClick={() => onReviewPR(pullRequestId).then(fetchReviewData)}
            disabled={isReviewing}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-accent-primary hover:bg-accent-focus text-white text-xs font-semibold transition-colors disabled:opacity-50 shadow-sm"
          >
            <Sparkles className={`h-3.5 w-3.5 ${isReviewing ? 'animate-spin' : ''}`} />
            {isReviewing ? 'Analyzing Code Diff...' : 'Re-run AI Review'}
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={fetchReviewData} />}

      {/* Summary Banner */}
      <div className="bg-canvas-subtle border border-border-default rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
          <div className="space-y-1">
            <span className="text-xs uppercase font-mono text-fg-muted">Overall Risk Evaluation</span>
            <div>
              <span className={`inline-flex items-center px-3 py-1 rounded-md text-sm font-mono font-bold border ${riskBadgeStyle}`}>
                {riskScore} RISK
              </span>
            </div>
            <p className="text-xs text-fg-muted mt-1 font-sans">
              Computed by PR Sentinel backend scoring engine.
            </p>
          </div>

          <div className="space-y-1 md:col-span-3">
            <div className="flex items-center justify-between text-xs font-mono text-fg-muted mb-2">
              <span>Severity Breakdown</span>
              <span>{findings.length} Total Findings</span>
            </div>
            <SeverityBar
              critical={criticalCount}
              high={highCount}
              medium={mediumCount}
              low={lowCount}
              total={findings.length}
            />
          </div>
        </div>
      </div>

      {/* Findings Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-accent-primary" />
            <h2 className="text-base font-semibold font-mono text-fg-default">
              AI Review Findings ({filteredFindings.length})
            </h2>
          </div>

          {/* Severity Filter Tabs */}
          <div className="flex items-center gap-1 bg-canvas-subtle border border-border-default p-1 rounded-lg text-xs font-mono">
            {['all', 'critical', 'high', 'medium', 'low'].map((sev) => {
              const count =
                sev === 'all'
                  ? findings.length
                  : sev === 'critical'
                  ? criticalCount
                  : sev === 'high'
                  ? highCount
                  : sev === 'medium'
                  ? mediumCount
                  : lowCount;

              const active = filterSeverity === sev;
              return (
                <button
                  key={sev}
                  onClick={() => setFilterSeverity(sev)}
                  className={`px-2.5 py-1 rounded capitalize transition-colors ${
                    active
                      ? 'bg-canvas-default text-fg-default font-semibold shadow-sm'
                      : 'text-fg-muted hover:text-fg-default'
                  }`}
                >
                  {sev} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={4} />
        ) : findings.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-8 w-8 text-emerald-400" />}
            title="No findings generated yet"
            description="Run the AI Review to analyze this pull request's diff with Gemini 2.5 Flash."
            action={{
              label: isReviewing ? 'Analyzing...' : 'Run AI Review Now',
              onClick: () => onReviewPR(pullRequestId).then(fetchReviewData),
            }}
          />
        ) : filteredFindings.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-8 w-8 text-emerald-400" />}
            title={`No ${filterSeverity} severity findings`}
            description="There are no findings matching this severity filter."
          />
        ) : (
          <div className="space-y-3">
            {filteredFindings.map((finding, idx) => {
              const isExpanded = expandedId === finding.id;
              return (
                <div
                  key={finding.id}
                  className="bg-canvas-subtle border border-border-default rounded-lg overflow-hidden transition-all shadow-sm"
                >
                  {/* Finding Title Row */}
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : finding.id)}
                    className="p-4 flex items-start justify-between gap-3 cursor-pointer hover:bg-canvas-default/40 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs text-fg-subtle pt-0.5">#{idx + 1}</span>
                      <SeverityBadge severity={finding.severity} size="sm" />
                      <div>
                        <h3 className="text-sm font-semibold text-fg-default font-sans leading-snug">
                          {finding.issue}
                        </h3>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-fg-muted shrink-0 pt-0.5">
                      {isExpanded ? 'Collapse' : 'Expand'}
                    </span>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="px-6 pb-5 pt-2 border-t border-border-muted bg-canvas-default/30 space-y-4">
                      {/* Detailed Issue */}
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-fg-muted mb-1">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                          <span>Detected Concern</span>
                        </div>
                        <p className="text-sm text-fg-default font-sans bg-canvas-default p-3.5 rounded border border-border-muted leading-relaxed">
                          {finding.issue}
                        </p>
                      </div>

                      {/* AI Recommendation */}
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-emerald-400 mb-1">
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>Recommended Remediation</span>
                        </div>
                        <div className="bg-canvas-default p-3.5 rounded border border-emerald-900/40 text-sm text-emerald-200 font-mono text-xs whitespace-pre-wrap leading-relaxed">
                          {finding.recommendation}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
