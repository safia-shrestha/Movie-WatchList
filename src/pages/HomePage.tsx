import { useEffect, useMemo, useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { MovieCard } from '../components/MovieCard';
import { Pagination } from '../components/Pagination';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { useWatchlistStore } from '../store/useWatchlistStore';

const PAGE_SIZE = 6;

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

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    void loadMovies(false, controller.signal);
    return () => controller.abort();
  }, [loadMovies]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, genreFilter, statusFilter]);

  const genres = useMemo(() => {
    return Array.from(new Set(movies.map((m) => m.genre))).sort();
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return movies.filter((movie) => {
      const matchesSearch =
        !q ||
        movie.title.toLowerCase().includes(q) ||
        movie.genre.toLowerCase().includes(q);
      const matchesGenre = genreFilter === 'All' || movie.genre === genreFilter;
      const matchesStatus = statusFilter === 'All' || movie.status === statusFilter;
      return matchesSearch && matchesGenre && matchesStatus;
    });
  }, [movies, searchQuery, genreFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMovies.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedMovies = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredMovies.slice(start, start + PAGE_SIZE);
  }, [filteredMovies, safePage]);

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
        onReset={() => {
          resetFilters();
          setCurrentPage(1);
        }}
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
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                resetFilters();
                setCurrentPage(1);
              }}
            >
              Reset Filters
            </button>
          }
        />
      )}

      {loadStatus === 'success' && filteredMovies.length > 0 && (
        <>
          <div className="movie-grid">
            {pagedMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredMovies.length}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </section>
  );
}