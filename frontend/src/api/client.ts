import {
  Repository,
  RepositoryCreateInput,
  RepositoryHealth,
  PullRequest,
  PullRequestCreateInput,
  ReviewFinding,
  ReviewSummary,
  GitHubUser,
  GitHubSyncResult,
  ReviewGenerationResult,
  SystemHealth,
} from './types';

// Fallback to /api (proxied by Vite) or configured backend URL
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request<T>(path: string, options: RequestInit = {}, timeoutMs = 25000): Promise<T> {
  const url = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      let errorDetail = `Request failed with status ${res.status}`;
      let errorData: unknown = null;
      try {
        errorData = await res.json();
        if (typeof errorData === 'object' && errorData !== null && 'detail' in errorData) {
          errorDetail = String((errorData as { detail: unknown }).detail);
        }
      } catch {
        // Response was not JSON
      }
      throw new ApiError(errorDetail, res.status, errorData);
    }

    return await res.json() as T;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof Error) {
      if (err.name === 'AbortError') {
        throw new ApiError('Request timed out after 25s', 408);
      }
      throw new ApiError(err.message, 0);
    }
    throw new ApiError('An unknown network error occurred', 0);
  }
}

export const api = {
  // System Health
  async getHealth(): Promise<SystemHealth> {
    return request<SystemHealth>('/health');
  },

  // Repositories
  async getRepositories(): Promise<Repository[]> {
    return request<Repository[]>('/repositories');
  },

  async createRepository(input: RepositoryCreateInput): Promise<Repository> {
    return request<Repository>('/repositories', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async getRepositoryHealth(repositoryId: number): Promise<RepositoryHealth> {
    return request<RepositoryHealth>(`/repositories/${repositoryId}/health`);
  },

  // Pull Requests
  async getPullRequests(): Promise<PullRequest[]> {
    return request<PullRequest[]>('/pull-requests');
  },

  async createPullRequest(input: PullRequestCreateInput): Promise<PullRequest> {
    return request<PullRequest>('/pull-requests', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  // Real review trigger by PR ID
  async reviewPullRequest(pullRequestId: number): Promise<ReviewGenerationResult> {
    return request<ReviewGenerationResult>(`/pull-requests/${pullRequestId}/review`, {
      method: 'POST',
    }, 60000); // 60s timeout for AI generation
  },

  // Reviews
  async getReviews(): Promise<ReviewFinding[]> {
    return request<ReviewFinding[]>('/reviews');
  },

  async getReviewsForPullRequest(pullRequestId: number): Promise<ReviewFinding[]> {
    return request<ReviewFinding[]>(`/reviews/pull-request/${pullRequestId}`);
  },

  async getReviewSummary(pullRequestId: number): Promise<ReviewSummary> {
    return request<ReviewSummary>(`/reviews/pull-request/${pullRequestId}/summary`);
  },

  // GitHub Integration & Sync
  async getGitHubMe(): Promise<GitHubUser> {
    return request<GitHubUser>('/github/me');
  },

  async syncRepositoryPullRequests(owner: string, repo: string, repositoryId: number): Promise<GitHubSyncResult> {
    return request<GitHubSyncResult>(`/github/repository/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/sync?repository_id=${repositoryId}`, {
      method: 'POST',
    }, 45000);
  },
};
