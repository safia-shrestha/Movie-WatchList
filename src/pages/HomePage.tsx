import { useEffect, useMemo } from 'react';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { MovieCard } from '../components/MovieCard';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { useWatchlistStore } from '../store/useWatchlistStore';

export function HomePage() {
  const movies = useWatchlistStore((state) => state.movies);
  const loadStatus = useWatchlistStore((state) => state.loadStatus);
  const errorMessage = useWatchlistStore((state) => state.errorMessage);
  const loadMovies = useWatchlistStore((state) => state.loadMovies);

  const searchQuery = useWatchlistStore((state) => state.searchQuery);
  const genreFilter = useWatchlistStore((state) => state.genreFilter);
  const statusFilter = useWatchlistStore((state) => state.statusFilter);
  const setSearchQuery = useWatchlistStore((state) => state.setSearchQuery);
  const setGenreFilter = useWatchlistStore((state) => state.setGenreFilter);
  const setStatusFilter = useWatchlistStore((state) => state.setStatusFilter);
  const resetFilters = useWatchlistStore((state) => state.resetFilters);

  useEffect(() => {
    const controller = new AbortController();
    void loadMovies(false, controller.signal);
    return () => controller.abort();
  }, [loadMovies]);

  const genres = useMemo(() => {
    return Array.from(new Set(movies.map((m) => m.genre))).sort();
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return movies.filter((movie) => {
      const matchesSearch = !q || movie.title.toLowerCase().includes(q);
      const matchesGenre = genreFilter === 'All' || movie.genre === genreFilter;
      const matchesStatus = statusFilter === 'All' || movie.status === statusFilter;
      return matchesSearch && matchesGenre && matchesStatus;
    });
  }, [movies, searchQuery, genreFilter, statusFilter]);

  return (
    <section aria-labelledby="browse-heading">
      <h1 id="browse-heading">Browse Movies</h1>

      <SearchFilterBar
        searchQuery={searchQuery}
        genreFilter={genreFilter}
        statusFilter={statusFilter}
        genres={genres}
        onSearchChange={setSearchQuery}
        onGenreChange={setGenreFilter}
        onStatusChange={setStatusFilter}
        onReset={resetFilters}
      />

      {loadStatus === 'loading' && (
        <div className="state-box" role="status">
          <p>Loading movies…</p>
        </div>
      )}

      {loadStatus === 'error' && (
        <ErrorAlert
          message={errorMessage ?? 'Could not load movies.'}
          onRetry={() => void loadMovies(true)}
        />
      )}

      {loadStatus === 'success' && filteredMovies.length === 0 && (
        <EmptyState
          title="No matching movies"
          description="Try clearing your search or changing the filters."
          action={
            <button type="button" className="btn-secondary" onClick={resetFilters}>
              Reset Filters
            </button>
          }
        />
      )}

      {loadStatus === 'success' && filteredMovies.length > 0 && (
        <div className="movie-grid">
          {filteredMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}