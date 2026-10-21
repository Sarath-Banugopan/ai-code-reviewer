import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center border border-dashed border-border-default rounded-lg bg-canvas-subtle/50 my-4">
      <div className="p-3 bg-canvas-default rounded-full border border-border-default text-fg-muted mb-3">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-fg-default">{title}</h3>
      <p className="text-sm text-fg-muted max-w-sm mt-1">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 px-3.5 py-1.5 bg-accent-primary hover:bg-accent-focus text-white text-xs font-semibold rounded-md transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
