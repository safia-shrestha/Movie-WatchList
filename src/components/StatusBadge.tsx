import type { WatchStatus } from '../types/movie';

interface StatusBadgeProps {
  status: WatchStatus;
}

const STATUS_CLASS: Record<WatchStatus, string> = {
  'To Watch': 'badge-to-watch',
  Watching: 'badge-watching',
  Watched: 'badge-watched',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`status-badge ${STATUS_CLASS[status]}`}>{status}</span>;
}