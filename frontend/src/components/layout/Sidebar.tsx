import React from 'react';
import {
  LayoutDashboard,
  FolderGit2,
  GitPullRequest,
  HeartPulse,
  Settings,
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
    <aside className="w-[210px] border-r border-border-default bg-white/15 flex flex-col justify-between shrink-0">
      <div className="p-4 space-y-2">
        <div className="text-[10px] uppercase tracking-[0.16em] text-fg-subtle px-3 py-2 font-semibold">
          Workspace
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = currentTab === item.id || (item.id === 'pull-requests' && currentTab === 'review-details');
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-white/65 text-accent-hover font-semibold shadow-sm'
                    : 'text-fg-muted hover:text-fg-default hover:bg-white/35'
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

    </aside>
  );
};
