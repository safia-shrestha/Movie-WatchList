import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="state-box empty-state" role="status">
      <h2>{title}</h2>
      <p>{description}</p>
      {action && <div className="state-action">{action}</div>}
    </div>
  );
}