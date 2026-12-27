import { useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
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
  const deleteMovie = useWatchlistStore((state) => state.deleteMovie);
  const clearOperationNotice = useWatchlistStore((state) => state.clearOperationNotice);

  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [pendingDeleteMovie, setPendingDeleteMovie] = useState<Movie | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);

  const formSectionRef = useRef<HTMLDivElement | null>(null);

  const counts = {
    toWatch: movies.filter((m) => m.status === 'To Watch').length,
    watching: movies.filter((m) => m.status === 'Watching').length,
    watched: movies.filter((m) => m.status === 'Watched').length,
  };

  useEffect(() => {
    const controller = new AbortController();
    void loadMovies(false, controller.signal);
    return () => controller.abort();
  }, [loadMovies]);

  function handleStartEdit(target: Movie) {
    setOperationError(null);
    setEditingMovie(target);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleSave(data: MovieFormData) {
    setIsSaving(true);
    setOperationError(null);
    try {
      if (editingMovie) {
        await updateMovie(editingMovie.id, data);
        setEditingMovie(null);
      } else {
        await addMovie(data);
      }
    } catch (err: unknown) {
      setOperationError(err instanceof Error ? err.message : 'Failed to save movie.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDeleteMovie) {
      return;
    }

    setIsDeleting(true);
    setOperationError(null);
    try {
      await deleteMovie(pendingDeleteMovie.id);
      if (editingMovie?.id === pendingDeleteMovie.id) {
        setEditingMovie(null);
      }
      setPendingDeleteMovie(null);
    } catch (err: unknown) {
      setOperationError(err instanceof Error ? err.message : 'Failed to delete movie.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section aria-labelledby="watchlist-heading">
      <div className="watchlist-header">
        <div>
          <h1 id="watchlist-heading">Manage Watchlist</h1>
          <p className="watchlist-count">
            {movies.length} {movies.length === 1 ? 'movie' : 'movies'} in session
          </p>
          <div className="watchlist-stats" aria-label="Watchlist status summary">
            <span className="stat-pill">To Watch: {counts.toWatch}</span>
            <span className="stat-pill">Watching: {counts.watching}</span>
            <span className="stat-pill">Watched: {counts.watched}</span>
          </div>
        </div>
      </div>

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

      {operationError && (
        <ErrorAlert message={operationError} onRetry={() => setOperationError(null)} />
      )}

      <div ref={formSectionRef} className="form-anchor">
        <MovieForm
          initialMovie={editingMovie}
          isSubmitting={isSaving}
          onSubmit={handleSave}
          onCancel={
            editingMovie
              ? () => {
                  setEditingMovie(null);
                  setOperationError(null);
                }
              : undefined
          }
        />
      </div>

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
              onEdit={handleStartEdit}
              onDelete={(target) => {
                setOperationError(null);
                setPendingDeleteMovie(target);
              }}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={pendingDeleteMovie !== null}
        title="Delete movie?"
        message={
          pendingDeleteMovie
            ? `Remove "${pendingDeleteMovie.title}" (${pendingDeleteMovie.releaseYear}) from your session watchlist? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isBusy={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => {
          if (!isDeleting) {
            setPendingDeleteMovie(null);
          }
        }}
      />
    </section>
  );
}