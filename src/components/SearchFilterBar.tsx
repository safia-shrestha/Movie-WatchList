import type { WatchStatus } from '../types/movie';

interface SearchFilterBarProps {
  searchQuery: string;
  genreFilter: string;
  statusFilter: 'All' | WatchStatus;
  genres: string[];
  onSearchChange: (value: string) => void;
  onGenreChange: (value: string) => void;
  onStatusChange: (value: 'All' | WatchStatus) => void;
  onReset: () => void;
}

export function SearchFilterBar({
  searchQuery,
  genreFilter,
  statusFilter,
  genres,
  onSearchChange,
  onGenreChange,
  onStatusChange,
  onReset,
}: SearchFilterBarProps) {
  return (
    <div className="filter-bar" role="search" aria-label="Filter movies">
      <div className="filter-field filter-search">
        <label htmlFor="search-movies">Search</label>
        <input
          id="search-movies"
          type="search"
          placeholder="Search by title…"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-field">
        <label htmlFor="filter-genre">Genre</label>
        <select
          id="filter-genre"
          value={genreFilter}
          onChange={(e) => onGenreChange(e.target.value)}
        >
          <option value="All">All genres</option>
          {genres.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-status">Status</label>
        <select
          id="filter-status"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as 'All' | WatchStatus)}
        >
          <option value="All">All statuses</option>
          <option value="To Watch">To Watch</option>
          <option value="Watching">Watching</option>
          <option value="Watched">Watched</option>
        </select>
      </div>

      <button type="button" className="btn-secondary filter-reset" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}