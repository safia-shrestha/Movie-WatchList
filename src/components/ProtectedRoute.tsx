import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useWatchlistStore } from '../store/useWatchlistStore';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const session = useWatchlistStore((state) => state.session);
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}