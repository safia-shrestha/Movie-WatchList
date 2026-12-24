import { useEffect, useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { MovieCard } from '../components/MovieCard';
import { MovieForm } from '../components/MovieForm';
import { useWatchlistStore } from '../store/useWatchlistStore';
import type { Movie, MovieFormData } from '../types/movie';

export function WatchlistPage() {
  const movies = useWatchlistStore((state) => state.movies);
  const loadStatus = useWatchlistStore((state) => state.loadStatus);
  const errorMessage = useWatchlistStore((state) => state.errorMessage);
  const operationNotice = useWatchlistStore((state) => state.operationNotice);
  const loadMovies = useWatchlistStore((state) => state.loadMovies);
  const addMovie = useWatchlistStore((state) => state.addMovie);
  const updateMovie = useWatchlistStore((state) => state.updateMovie);
  const clearOperationNotice = useWatchlistStore((state) => state.clearOperationNotice);

  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void loadMovies(false, controller.signal);
    return () => controller.abort();
  }, [loadMovies]);

  async function handleSave(data: MovieFormData) {
    setIsSaving(true);
    try {
      if (editingMovie) {
        await updateMovie(editingMovie.id, data);
        setEditingMovie(null);
      } else {
        await addMovie(data);
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section aria-labelledby="watchlist-heading">
      <h1 id="watchlist-heading">Manage Watchlist</h1>

      <p role="note" className="security-notice">
        Changes are stored in client-side memory only and will reset when you refresh the page.
      </p>

      {operationNotice && (
        <div className="notice-banner" role="status">
          <span>{operationNotice}</span>
          <button type="button" className="btn-secondary" onClick={clearOperationNotice}>
            Dismiss
          </button>
        </div>
      )}

      <MovieForm
        initialMovie={editingMovie}
        isSubmitting={isSaving}
        onSubmit={handleSave}
        onCancel={editingMovie ? () => setEditingMovie(null) : undefined}
      />

      {loadStatus === 'loading' && (
        <div className="state-box" role="status">
          <p>Loading watchlist…</p>
        </div>
      )}

      {loadStatus === 'error' && (
        <ErrorAlert
          message={errorMessage ?? 'Could not load watchlist.'}
          onRetry={() => void loadMovies(true)}
        />
      )}

      {loadStatus === 'success' && movies.length === 0 && (
        <EmptyState
          title="Your watchlist is empty"
          description="Use the form above to add your first movie."
        />
      )}

      {loadStatus === 'success' && movies.length > 0 && (
        <div className="movie-grid">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onEdit={(target) => setEditingMovie(target)}
            />
          ))}
        </div>
      )}
    </section>
  );
}