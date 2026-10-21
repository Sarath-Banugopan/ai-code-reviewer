import React, { useState } from 'react';
import {
  FolderGit2,
  Plus,
  RefreshCw,
  HeartPulse,
  GitPullRequest,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { Repository, RepositoryHealth, GitHubSyncResult } from '../api/types';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/Skeleton';
import { ErrorAlert } from '../components/common/ErrorAlert';

interface RepositoriesPageProps {
  repositories: Repository[];
  healthMap: Record<number, RepositoryHealth>;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onCreateRepository: (name: string, owner: string) => Promise<void>;
  onSyncRepository: (owner: string, repo: string, repositoryId: number) => Promise<GitHubSyncResult>;
  onNavigateToPRsForRepo: (repoId: number) => void;
}

export const RepositoriesPage: React.FC<RepositoriesPageProps> = ({
  repositories,
  healthMap,
  loading,
  error,
  onRefresh,
  onCreateRepository,
  onSyncRepository,
  onNavigateToPRsForRepo,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [owner, setOwner] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Syncing state per repo id
  const [syncingId, setSyncingId] = useState<number | null>(null);
  const [syncFeedback, setSyncFeedback] = useState<{ id: number; result?: GitHubSyncResult; error?: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !owner.trim()) {
      setFormError('Both repository name and owner are required.');
      return;
    }
    try {
      setIsSubmitting(true);
      setFormError(null);
      await onCreateRepository(name.trim(), owner.trim());
      setName('');
      setOwner('');
      setIsModalOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to register repository');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSync = async (repo: Repository) => {
    try {
      setSyncingId(repo.id);
      setSyncFeedback(null);
      const res = await onSyncRepository(repo.owner, repo.name, repo.id);
      setSyncFeedback({ id: repo.id, result: res });
    } catch (err: unknown) {
      setSyncFeedback({
        id: repo.id,
        error: err instanceof Error ? err.message : 'Sync failed. Check GitHub token permissions or network.',
      });
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-default pb-5">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-fg-default">Connected Repositories</h1>
          <p className="text-sm text-fg-muted mt-1">
            Manage tracked codebases, view health deductions, and sync remote GitHub pull requests.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent-primary hover:bg-accent-focus text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Repository
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={onRefresh} />}

      {/* Sync result feedback alert */}
      {syncFeedback && (
        <div
          className={`p-4 rounded-lg border text-sm flex items-start justify-between gap-3 ${
            syncFeedback.error
              ? 'bg-rose-950/40 border-rose-800 text-rose-300'
              : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {syncFeedback.error ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <div>
              {syncFeedback.error ? (
                <span>{syncFeedback.error}</span>
              ) : (
                <span className="font-mono">
                  Sync successful: {syncFeedback.result?.prs_found} found, {syncFeedback.result?.prs_created} imported, {syncFeedback.result?.prs_skipped} already up to date.
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => setSyncFeedback(null)}
            className="text-xs hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading && repositories.length === 0 ? (
        <TableSkeleton rows={4} />
      ) : repositories.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="h-8 w-8 text-fg-muted" />}
          title="No repositories connected"
          description="Add a repository to begin automated pull request monitoring and risk analysis."
          action={{
            label: 'Add First Repository',
            onClick: () => setIsModalOpen(true),
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {repositories.map((repo) => {
            const health = healthMap[repo.id];
            const isSyncing = syncingId === repo.id;

            return (
              <div
                key={repo.id}
                className="bg-canvas-subtle border border-border-default hover:border-border-default/80 rounded-lg p-5 flex flex-col justify-between transition-all shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-canvas-default rounded border border-border-default text-accent-primary">
                        <FolderGit2 className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-mono font-bold text-fg-default text-sm hover:text-accent-hover transition-colors truncate max-w-[200px]">
                          {repo.name}
                        </h3>
                        <p className="text-xs text-fg-muted font-mono">{repo.owner}</p>
                      </div>
                    </div>

                    {/* Health Pill */}
                    {health ? (
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-xs px-2.5 py-0.5 rounded-full border ${
                          health.health_score >= 80
                            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                            : health.health_score >= 50
                            ? 'bg-amber-950/60 text-amber-300 border-amber-800'
                            : 'bg-rose-950/60 text-rose-300 border-rose-800'
                        }`}
                        title="Repository Health Score calculated from review findings"
                      >
                        <HeartPulse className="h-3 w-3" />
                        {health.health_score}/100
                      </span>
                    ) : (
                      <span className="text-xs text-fg-subtle font-mono">Score: pending</span>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-border-muted flex items-center justify-between text-xs font-mono text-fg-muted">
                    <span>ID: #{repo.id}</span>
                    <a
                      href={`https://github.com/${repo.owner}/${repo.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-fg-muted hover:text-fg-default transition-colors"
                    >
                      GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-5 pt-3 border-t border-border-muted flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleSync(repo)}
                    disabled={isSyncing}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-canvas-default border border-border-default hover:bg-border-muted text-xs font-mono text-fg-default transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin text-accent-primary' : ''}`} />
                    {isSyncing ? 'Syncing PRs...' : 'Sync GitHub PRs'}
                  </button>

                  <button
                    onClick={() => onNavigateToPRsForRepo(repo.id)}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-accent-primary/10 hover:bg-accent-primary/20 text-accent-hover border border-accent-primary/30 text-xs font-mono transition-colors"
                  >
                    <GitPullRequest className="h-3.5 w-3.5" />
                    PRs
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Repository Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Connect New Repository"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 text-xs bg-rose-950/60 border border-rose-800 text-rose-300 rounded">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-fg-muted mb-1.5 uppercase">
              Repository Owner / Organization
            </label>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="e.g. microsoft, octocat, your-org"
              required
              className="w-full px-3 py-2 bg-canvas-default border border-border-default rounded-md text-sm text-fg-default placeholder:text-fg-subtle focus:outline-none focus:border-accent-primary font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-fg-muted mb-1.5 uppercase">
              Repository Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. vscode, ai-code-reviewer"
              required
              className="w-full px-3 py-2 bg-canvas-default border border-border-default rounded-md text-sm text-fg-default placeholder:text-fg-subtle focus:outline-none focus:border-accent-primary font-mono"
            />
          </div>

          <p className="text-xs text-fg-subtle">
            PR Sentinel connects to this repository and analyzes incoming pull requests using Gemini 2.5 Flash.
          </p>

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
              {isSubmitting ? 'Connecting...' : 'Connect Repository'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
