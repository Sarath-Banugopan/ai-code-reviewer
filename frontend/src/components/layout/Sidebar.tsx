import React from 'react';
import {
  LayoutDashboard,
  FolderGit2,
  GitPullRequest,
  HeartPulse,
  Settings,
  Sparkles,
} from 'lucide-react';

export type TabType = 'dashboard' | 'repositories' | 'pull-requests' | 'health' | 'settings' | 'review-details';

interface SidebarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  prCount?: number;
  repoCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  prCount,
  repoCount,
}) => {
  const navItems = [
    {
      id: 'dashboard' as TabType,
      label: 'Dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'repositories' as TabType,
      label: 'Repositories',
      icon: <FolderGit2 className="h-4 w-4" />,
      count: repoCount,
    },
    {
      id: 'pull-requests' as TabType,
      label: 'Pull Requests',
      icon: <GitPullRequest className="h-4 w-4" />,
      count: prCount,
    },
    {
      id: 'health' as TabType,
      label: 'Repository Health',
      icon: <HeartPulse className="h-4 w-4" />,
    },
    {
      id: 'settings' as TabType,
      label: 'Settings & Integrations',
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <aside className="w-64 border-r border-border-default bg-canvas-subtle flex flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="p-4 space-y-1">
        <div className="text-[11px] font-mono uppercase text-fg-subtle px-3 py-2 font-semibold">
          Platform
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = currentTab === item.id || (item.id === 'pull-requests' && currentTab === 'review-details');
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent-primary/10 text-accent-hover font-semibold border-l-2 border-accent-primary'
                    : 'text-fg-muted hover:text-fg-default hover:bg-border-muted/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={isActive ? 'text-accent-primary' : 'text-fg-muted'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-canvas-default border border-border-muted text-fg-subtle">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-border-default bg-canvas-default/40">
        <div className="flex items-center gap-2 text-xs text-fg-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent-primary shrink-0" />
          <span className="truncate">Powered by Gemini 2.5 Flash</span>
        </div>
      </div>
    </aside>
  );
};
