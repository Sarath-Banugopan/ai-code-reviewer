import React, { useState } from 'react';
import {
  GitPullRequest,
  Search,
  Filter,
  Plus,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  FolderGit2,
} from 'lucide-react';
import { PullRequest, Repository } from '../api/types';
import { StatusBadge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/Skeleton';
import { ErrorAlert } from '../components/common/ErrorAlert';

interface PullRequestsPageProps {
  pullRequests: PullRequest[];
  repositories: Repository[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSelectPR: (prId: number) => void;
  onReviewPR: (prId: number) => Promise<void>;
  onCreatePR: (repoId: number, prNumber: number, author: string, status: string) => Promise<void>;
  reviewingPrId: number | null;
  initialFilterRepoId?: number | null;
}

export const PullRequestsPage: React.FC<PullRequestsPageProps> = ({
  pullRequests,
  repositories,
  loading,
  error,
  onRefresh,
  onSelectPR,
  onReviewPR,
  onCreatePR,
  reviewingPrId,
  initialFilterRepoId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRepo, setFilterRepo] = useState<string>(initialFilterRepoId ? String(initialFilterRepoId) : 'all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterReviewStatus, setFilterReviewStatus] = useState<string>('all');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formRepoId, setFormRepoId] = useState<number>(repositories[0]?.id || 1);
  const [formPrNumber, setFormPrNumber] = useState<string>('');
  const [formAuthor, setFormAuthor] = useState<string>('');
  const [formStatus, setFormStatus] = useState<string>('open');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const repoMap = new Map(repositories.map((r) => [r.id, r]));

  // Filtering
  const filteredPRs = pullRequests.filter((pr) => {
    // Search by author or PR number
    const matchesSearch =
      pr.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(pr.pr_number).includes(searchTerm);

    // Filter by repo
    const matchesRepo = filterRepo === 'all' || String(pr.repository_id) === filterRepo;

    // Filter by status (open/closed)
    const matchesStatus = filterStatus === 'all' || pr.status.toLowerCase() === filterStatus.toLowerCase();

    // Filter by review status (pending/reviewed/failed)
    const matchesReview =
      filterReviewStatus === 'all' || pr.review_status.toLowerCase() === filterReviewStatus.toLowerCase();

    return matchesSearch && matchesRepo && matchesStatus && matchesReview;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(formPrNumber, 10);
    if (isNaN(num) || num <= 0) {
      setFormError('Please enter a valid pull request number');
      return;
    }
    if (!formAuthor.trim()) {
      setFormError('Author username is required');
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError(null);
      await onCreatePR(formRepoId, num, formAuthor.trim(), formStatus);
      setFormPrNumber('');
      setFormAuthor('');
      setIsModalOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to register pull request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-default pb-5">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-fg-default">Pull Requests</h1>
          <p className="text-sm text-fg-muted mt-1">
            Trigger real-time AI security audits, inspect code diffs, and inspect findings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent-primary hover:bg-accent-focus text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Register PR
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={onRefresh} />}

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-canvas-subtle p-3.5 rounded-lg border border-border-default">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <Search className="h-4 w-4 text-fg-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by author or PR number..."
            className="w-full bg-transparent border-none text-sm text-fg-default placeholder:text-fg-subtle focus:outline-none font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-fg-muted font-mono">
            <Filter className="h-3.5 w-3.5" />
            <span>Repo:</span>
            <select
              value={filterRepo}
              onChange={(e) => setFilterRepo(e.target.value)}
              className="bg-canvas-default border border-border-default rounded px-2 py-1 text-xs text-fg-default font-mono focus:outline-none"
            >
              <option value="all">All Repositories</option>
              {repositories.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.owner}/{r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-fg-muted font-mono">
            <span>Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-canvas-default border border-border-default rounded px-2 py-1 text-xs text-fg-default font-mono focus:outline-none"
            >
              <option value="all">All States</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-fg-muted font-mono">
            <span>Review:</span>
            <select
              value={filterReviewStatus}
              onChange={(e) => setFilterReviewStatus(e.target.value)}
              className="bg-canvas-default border border-border-default rounded px-2 py-1 text-xs text-fg-default font-mono focus:outline-none"
            >
              <option value="all">All Reviews</option>
              <option value="reviewed">Reviewed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* PR Table */}
      <div className="bg-canvas-subtle rounded-lg border border-border-default overflow-hidden">
        {loading && pullRequests.length === 0 ? (
          <TableSkeleton rows={5} />
        ) : filteredPRs.length === 0 ? (
          <EmptyState
            icon={<GitPullRequest className="h-8 w-8 text-fg-muted" />}
            title="No pull requests match criteria"
            description="Adjust your search filters or register a pull request to test the automated AI review flow."
            action={
              pullRequests.length === 0
                ? {
                    label: 'Register PR',
                    onClick: () => setIsModalOpen(true),
                  }
                : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-canvas-default/70 border-b border-border-default text-xs font-mono text-fg-muted uppercase">
                <tr>
                  <th className="px-5 py-3.5">PR</th>
                  <th className="px-5 py-3.5">Repository</th>
                  <th className="px-5 py-3.5">Author</th>
                  <th className="px-5 py-3.5">PR Status</th>
                  <th className="px-5 py-3.5">AI Review Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-muted font-mono text-xs">
                {filteredPRs.map((pr) => {
                  const repo = repoMap.get(pr.repository_id);
                  const isReviewing = reviewingPrId === pr.id;
                  const isReviewed = pr.review_status?.toLowerCase() === 'reviewed';

                  return (
                    <tr
                      key={pr.id}
                      className="hover:bg-canvas-default/50 transition-colors cursor-pointer group"
                      onClick={() => onSelectPR(pr.id)}
                    >
                      <td className="px-5 py-4 font-bold text-accent-hover flex items-center gap-2">
                        <GitPullRequest className="h-4 w-4 text-fg-muted group-hover:text-accent-primary" />
                        <span>#{pr.pr_number}</span>
                      </td>

                      <td className="px-5 py-4 text-fg-default">
                        {repo ? (
                          <div className="flex items-center gap-1.5">
                            <FolderGit2 className="h-3.5 w-3.5 text-fg-muted" />
                            <span className="font-semibold">{repo.owner}/{repo.name}</span>
                          </div>
                        ) : (
                          <span className="text-fg-muted">Repo #{pr.repository_id}</span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-fg-default font-sans">
                        @{pr.author}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={pr.status} variant="pr" />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={pr.review_status} variant="review" />
                      </td>

                      <td
                        className="px-5 py-4 text-right space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isReviewed ? (
                          <button
                            onClick={() => onSelectPR(pr.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-canvas-default hover:bg-border-muted text-fg-default border border-border-default rounded font-sans text-xs transition-colors"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            Inspect Findings
                          </button>
                        ) : (
                          <button
                            onClick={() => onReviewPR(pr.id)}
                            disabled={isReviewing}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent-primary hover:bg-accent-focus text-white rounded font-sans text-xs font-semibold transition-colors disabled:opacity-50 shadow-sm"
                          >
                            {isReviewing ? (
                              <>
                                <Sparkles className="h-3.5 w-3.5 animate-spin" />
                                Reviewing Diff...
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-3.5 w-3.5" />
                                Run AI Review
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

      {/* Register PR Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register Pull Request"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 text-xs bg-rose-950/60 border border-rose-800 text-rose-300 rounded">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-fg-muted mb-1.5 uppercase">
              Target Repository
            </label>
            <select
              value={formRepoId}
              onChange={(e) => setFormRepoId(Number(e.target.value))}
              required
              className="w-full px-3 py-2 bg-canvas-default border border-border-default rounded-md text-sm text-fg-default font-mono focus:outline-none focus:border-accent-primary"
            >
              {repositories.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.owner}/{r.name} (ID: #{r.id})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-fg-muted mb-1.5 uppercase">
                Pull Request #
              </label>
              <input
                type="number"
                value={formPrNumber}
                onChange={(e) => setFormPrNumber(e.target.value)}
                placeholder="e.g. 42"
                required
                className="w-full px-3 py-2 bg-canvas-default border border-border-default rounded-md text-sm text-fg-default placeholder:text-fg-subtle focus:outline-none focus:border-accent-primary font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-fg-muted mb-1.5 uppercase">
                Status
              </label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value)}
                className="w-full px-3 py-2 bg-canvas-default border border-border-default rounded-md text-sm text-fg-default font-mono focus:outline-none focus:border-accent-primary"
              >
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-fg-muted mb-1.5 uppercase">
              PR Author Username
            </label>
            <input
              type="text"
              value={formAuthor}
              onChange={(e) => setFormAuthor(e.target.value)}
              placeholder="e.g. developer-octocat"
              required
              className="w-full px-3 py-2 bg-canvas-default border border-border-default rounded-md text-sm text-fg-default placeholder:text-fg-subtle focus:outline-none focus:border-accent-primary font-mono"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-3 py-1.5 bg-canvas-default border border-border-default text-fg-muted hover:text-fg-default text-xs font-semibold rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 bg-accent-primary hover:bg-accent-focus text-white text-xs font-semibold rounded-md transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Registering...' : 'Register Pull Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
