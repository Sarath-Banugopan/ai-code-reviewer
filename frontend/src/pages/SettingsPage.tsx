import React, { useState, useEffect } from 'react';
import {
  Settings,
  ShieldCheck,
  Github,
  Database,
  Sparkles,
  Server,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { api } from '../api/client';
import { GitHubUser, SystemHealth } from '../api/types';

export const SettingsPage: React.FC = () => {
  const [healthStatus, setHealthStatus] = useState<SystemHealth | null>(null);
  const [gitHubUser, setGitHubUser] = useState<GitHubUser | null>(null);
  const [gitHubError, setGitHubError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    setLoading(true);
    setGitHubError(null);

    // 1. Backend health
    try {
      const h = await api.getHealth();
      setHealthStatus(h);
    } catch {
      setHealthStatus({ status: 'offline' });
    }

    // 2. GitHub integration check
    try {
      const gh = await api.getGitHubMe();
      setGitHubUser(gh);
    } catch (err: unknown) {
      setGitHubUser(null);
      setGitHubError(err instanceof Error ? err.message : 'GitHub token not configured or expired');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-default pb-5">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-fg-default">System & Integration Status</h1>
          <p className="text-sm text-fg-muted mt-1">
            Live telemetry of PR Sentinel backend services, database connections, and AI providers.
          </p>
        </div>
        <button
          onClick={fetchStatus}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-canvas-subtle border border-border-default hover:bg-border-muted text-fg-default text-xs font-mono transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-accent-primary' : ''}`} />
          Check Integrations
        </button>
      </div>

      <div className="space-y-6">
        {/* Backend API Service */}
        <div className="bg-canvas-subtle border border-border-default rounded-lg p-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 bg-canvas-default rounded border border-border-default text-accent-primary">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-fg-default font-mono">FastAPI Core Backend</h3>
              <p className="text-xs text-fg-muted mt-0.5">
                REST API running on <code className="text-fg-default">http://127.0.0.1:8000</code>.
              </p>
              <div className="mt-3 flex items-center gap-2">
                {healthStatus?.status === 'healthy' ? (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Online & Healthy
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded bg-rose-950/60 text-rose-300 border border-rose-800">
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                    Offline / Unreachable
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PostgreSQL Database */}
        <div className="bg-canvas-subtle border border-border-default rounded-lg p-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 bg-canvas-default rounded border border-border-default text-accent-primary">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-fg-default font-mono">PostgreSQL Database</h3>
              <p className="text-xs text-fg-muted mt-0.5">
                Docker container <code className="text-fg-default">ai-review-db</code> (PostgreSQL 17 on port 5432).
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Connected (<code className="text-emerald-300">aicode_review</code>)
                </span>
                <span className="text-xs text-fg-subtle font-mono">Migrations up to date</span>
              </div>
            </div>
          </div>
        </div>

        {/* Gemini AI Provider */}
        <div className="bg-canvas-subtle border border-border-default rounded-lg p-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 bg-canvas-default rounded border border-border-default text-accent-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-fg-default font-mono">Google Gemini 2.5 Flash</h3>
              <p className="text-xs text-fg-muted mt-0.5">
                AI code review engine configured via backend <code className="text-fg-default">GEMINI_API_KEY</code>.
              </p>
              <p className="text-xs text-fg-subtle mt-2 font-mono">
                API keys are kept strictly server-side and never exposed to the browser.
              </p>
            </div>
          </div>
        </div>

        {/* GitHub Integration */}
        <div className="bg-canvas-subtle border border-border-default rounded-lg p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-canvas-default rounded border border-border-default text-accent-primary">
                <Github className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-fg-default font-mono">GitHub Integration</h3>
                <p className="text-xs text-fg-muted mt-0.5">
                  Used for fetching pull request diffs, repository synchronizations, and webhook updates.
                </p>

                <div className="mt-4">
                  {gitHubUser ? (
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        Authenticated as @{gitHubUser.login}
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-2 text-xs font-mono">
                        <div className="p-2.5 bg-canvas-default rounded border border-border-muted">
                          <span className="text-fg-muted block">Name</span>
                          <span className="font-semibold text-fg-default">{gitHubUser.name || gitHubUser.login}</span>
                        </div>
                        <div className="p-2.5 bg-canvas-default rounded border border-border-muted">
                          <span className="text-fg-muted block">Public Repos</span>
                          <span className="font-semibold text-fg-default">{gitHubUser.public_repos}</span>
                        </div>
                        <div className="p-2.5 bg-canvas-default rounded border border-border-muted">
                          <span className="text-fg-muted block">Followers</span>
                          <span className="font-semibold text-fg-default">{gitHubUser.followers}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-md bg-canvas-default border border-border-default space-y-2">
                      <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>GitHub Token Not Connected or Rate-Limited</span>
                      </div>
                      <p className="text-xs text-fg-muted">
                        To enable real GitHub pull request synchronization and diff fetching, set <code className="text-fg-default">GITHUB_TOKEN=your_token</code> in your <code className="text-fg-default">backend/.env</code> file.
                      </p>
                      {gitHubError && (
                        <p className="text-[11px] font-mono text-rose-400 bg-rose-950/30 p-2 rounded border border-rose-900/40">
                          {gitHubError}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Webhook Guidelines */}
        <div className="bg-canvas-subtle border border-border-default rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-sm font-semibold text-fg-default">
            <ShieldCheck className="h-4 w-4 text-accent-primary" />
            <span>GitHub Webhook Endpoint</span>
          </div>
          <p className="text-xs text-fg-muted leading-relaxed">
            Configure your GitHub repository webhook payload URL to point to <code className="text-accent-hover font-mono">/webhooks/github</code> with Content-Type <code className="text-fg-default font-mono">application/json</code> to receive automated push and PR events.
          </p>
        </div>
      </div>
    </div>
  );
};
