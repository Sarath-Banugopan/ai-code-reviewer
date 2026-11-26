import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, TabType } from './components/layout/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { RepositoriesPage } from './pages/RepositoriesPage';
import { PullRequestsPage } from './pages/PullRequestsPage';
import { ReviewDetailsPage } from './pages/ReviewDetailsPage';
import { RepositoryHealthPage } from './pages/RepositoryHealthPage';
import { SettingsPage } from './pages/SettingsPage';
import { api } from './api/client';
import { Repository, PullRequest, ReviewFinding, RepositoryHealth, GitHubSyncResult } from './api/types';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [selectedPrId, setSelectedPrId] = useState<number | null>(null);
  const [selectedRepoFilter, setSelectedRepoFilter] = useState<number | null>(null);

  // Core Data
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [pullRequests, setPullRequests] = useState<PullRequest[]>([]);
  const [reviews, setReviews] = useState<ReviewFinding[]>([]);
  const [healthMap, setHealthMap] = useState<Record<number, RepositoryHealth>>({});

  // Loading & Global Errors
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Review execution state
  const [reviewingPrId, setReviewingPrId] = useState<number | null>(null);

  const fetchAllData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setError(null);

      const [reposData, prsData, reviewsData] = await Promise.all([
        api.getRepositories(),
        api.getPullRequests(),
        api.getReviews(),
      ]);

      setRepositories(reposData);
      setPullRequests(prsData);
      setReviews(reviewsData);

      // Fetch health score for each repository
      const healthPromises = reposData.map((r) =>
        api.getRepositoryHealth(r.id).catch(() => ({ repository_id: r.id, health_score: 100 }))
      );
      const healthResults = await Promise.all(healthPromises);
      const map: Record<number, RepositoryHealth> = {};
      healthResults.forEach((h) => {
        map[h.repository_id] = h;
      });
      setHealthMap(map);
    } catch (err: unknown) {
      console.error('Failed to load application data:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to backend server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Actions
  const handleCreateRepository = async (name: string, owner: string) => {
    const newRepo = await api.createRepository({ name, owner });
    setRepositories((prev) => [...prev, newRepo]);
    // fetch health for new repo
    try {
      const h = await api.getRepositoryHealth(newRepo.id);
      setHealthMap((prev) => ({ ...prev, [newRepo.id]: h }));
    } catch {
      setHealthMap((prev) => ({ ...prev, [newRepo.id]: { repository_id: newRepo.id, health_score: 100 } }));
    }
  };

  const handleSyncRepository = async (owner: string, repo: string, repositoryId: number): Promise<GitHubSyncResult> => {
    const result = await api.syncRepositoryPullRequests(owner, repo, repositoryId);
    // Refresh PRs and reviews after sync
    const [updatedPRs, updatedReviews] = await Promise.all([
      api.getPullRequests(),
      api.getReviews(),
    ]);
    setPullRequests(updatedPRs);
    setReviews(updatedReviews);
    return result;
  };

  const handleCreatePR = async (repository_id: number, pr_number: number, author: string, status: string) => {
    const newPr = await api.createPullRequest({
      repository_id,
      pr_number,
      author,
      status,
    });
    setPullRequests((prev) => [...prev, newPr]);
  };

  const handleReviewPR = async (prId: number) => {
    if (reviewingPrId) return; // Prevent concurrent requests
    try {
      setReviewingPrId(prId);
      await api.reviewPullRequest(prId);
      // Refresh PRs and reviews
      const [updatedPRs, updatedReviews] = await Promise.all([
        api.getPullRequests(),
        api.getReviews(),
      ]);
      setPullRequests(updatedPRs);
      setReviews(updatedReviews);

      // Refresh health for affected repo
      const targetPr = updatedPRs.find((p) => p.id === prId);
      if (targetPr) {
        try {
          const h = await api.getRepositoryHealth(targetPr.repository_id);
          setHealthMap((prev) => ({ ...prev, [targetPr.repository_id]: h }));
        } catch {
          // ignore
        }
      }
    } catch (err: unknown) {
      alert(`AI Review failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setReviewingPrId(null);
    }
  };

  const handleNavigateToTab = (tab: TabType, prId?: number) => {
    if (tab === 'review-details' && prId) {
      setSelectedPrId(prId);
    }
    setCurrentTab(tab);
  };

  const handleNavigateToPRsForRepo = (repoId: number) => {
    setSelectedRepoFilter(repoId);
    setCurrentTab('pull-requests');
  };

  const handleSelectPR = (prId: number) => {
    setSelectedPrId(prId);
    setCurrentTab('review-details');
  };

  const selectedPr = pullRequests.find((p) => p.id === selectedPrId);
  const selectedRepo = selectedPr ? repositories.find((r) => r.id === selectedPr.repository_id) : undefined;

  return (
    <div className="min-h-screen p-3 sm:p-6 lg:p-10 text-fg-default flex flex-col font-sans">
      <div className="glass-window flex min-h-[calc(100vh-3rem)] flex-1 flex-col overflow-hidden rounded-[24px] sm:min-h-[calc(100vh-5rem)]">
        <Navbar onRefreshAll={() => fetchAllData(true)} isRefreshing={refreshing} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={(tab) => {
            if (tab === 'pull-requests') setSelectedRepoFilter(null);
            setCurrentTab(tab);
          }}
          repoCount={repositories.length}
          prCount={pullRequests.length}
        />

        <main className="flex-1 overflow-y-auto bg-transparent">
          {currentTab === 'dashboard' && (
            <DashboardPage
              repositories={repositories}
              pullRequests={pullRequests}
              reviews={reviews}
              healthMap={healthMap}
              loading={loading}
              error={error}
              onRetry={() => fetchAllData()}
              onNavigateToTab={handleNavigateToTab}
              onReviewPR={handleReviewPR}
              reviewingPrId={reviewingPrId}
            />
          )}

          {currentTab === 'repositories' && (
            <RepositoriesPage
              repositories={repositories}
              healthMap={healthMap}
              loading={loading}
              error={error}
              onRefresh={() => fetchAllData(true)}
              onCreateRepository={handleCreateRepository}
              onSyncRepository={handleSyncRepository}
              onNavigateToPRsForRepo={handleNavigateToPRsForRepo}
            />
          )}

          {currentTab === 'pull-requests' && (
            <PullRequestsPage
              pullRequests={pullRequests}
              repositories={repositories}
              loading={loading}
              error={error}
              onRefresh={() => fetchAllData(true)}
              onSelectPR={handleSelectPR}
              onReviewPR={handleReviewPR}
              onCreatePR={handleCreatePR}
              reviewingPrId={reviewingPrId}
              initialFilterRepoId={selectedRepoFilter}
            />
          )}

          {currentTab === 'review-details' && selectedPrId !== null && (
            <ReviewDetailsPage
              pullRequestId={selectedPrId}
              pullRequest={selectedPr}
              repository={selectedRepo}
              onBack={() => setCurrentTab('pull-requests')}
              onReviewPR={handleReviewPR}
              isReviewing={reviewingPrId === selectedPrId}
            />
          )}

          {currentTab === 'health' && (
            <RepositoryHealthPage
              repositories={repositories}
              healthMap={healthMap}
              loading={loading}
              error={error}
              onRefresh={() => fetchAllData(true)}
              onNavigateToRepoPRs={handleNavigateToPRsForRepo}
            />
          )}

          {currentTab === 'settings' && <SettingsPage />}
        </main>
      </div>
      </div>
    </div>
  );
};
