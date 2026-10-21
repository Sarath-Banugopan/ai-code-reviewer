export interface Repository {
  id: number;
  name: string;
  owner: string;
}

export interface RepositoryCreateInput {
  name: string;
  owner: string;
}

export interface RepositoryHealth {
  repository_id: number;
  health_score: number;
}

export interface PullRequest {
  id: number;
  repository_id: number;
  pr_number: number;
  author: string;
  status: string; // 'open' | 'closed'
  review_status: string; // 'pending' | 'reviewed' | 'failed'
}

export interface PullRequestCreateInput {
  repository_id: number;
  pr_number: number;
  author: string;
  status: string;
}

export interface ReviewFinding {
  id: number;
  pull_request_id: number;
  severity: 'critical' | 'high' | 'medium' | 'low' | string;
  issue: string;
  recommendation: string;
}

export interface ReviewSummary {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  risk_score: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | string;
}

export interface GitHubUser {
  login: string;
  name: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubSyncResult {
  prs_found: number;
  prs_created: number;
  prs_skipped: number;
}

export interface ReviewGenerationResult {
  pull_request_id?: number;
  reviews_created: number;
  message?: string;
}

export interface SystemHealth {
  status: string;
}
