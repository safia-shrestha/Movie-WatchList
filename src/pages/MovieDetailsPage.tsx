import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { StatusBadge } from '../components/StatusBadge';
import { useWatchlistStore } from '../store/useWatchlistStore';
import { getPosterSrc } from '../utils/poster';

export function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const movies = useWatchlistStore((state) => state.movies);
  const loadStatus = useWatchlistStore((state) => state.loadStatus);
  const errorMessage = useWatchlistStore((state) => state.errorMessage);
  const loadMovies = useWatchlistStore((state) => state.loadMovies);

  const fallbackSrc = `${import.meta.env.BASE_URL}posters/placeholder.svg`;
  const movie = movies.find((m) => m.id === id);

  const [imgSrc, setImgSrc] = useState(() =>
    movie ? getPosterSrc(movie.posterUrl) : fallbackSrc,
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadMovies(false, controller.signal);
    return () => controller.abort();
  }, [loadMovies]);

  useEffect(() => {
    setImgSrc(movie ? getPosterSrc(movie.posterUrl) : fallbackSrc);
  }, [movie, fallbackSrc]);

  if (loadStatus === 'loading' || loadStatus === 'idle') {
    return (
      <div className="state-box" role="status">
        <p>Loading movie details…</p>
      </div>
    );
  }

  if (loadStatus === 'error') {
    return (
      <ErrorAlert
        message={errorMessage ?? 'Could not load movie details.'}
        onRetry={() => void loadMovies(true)}
      />
    );
  }

  if (!movie) {
    return (
      <EmptyState
        title="Movie not found"
        description={`No movie exists with id "${id}".`}
        action={
          <Link to="/" className="btn-link">
            Back to Browse
          </Link>
        }
      />
    );
  }

  return (
    <article className="movie-details">
      <Link to="/" className="btn-link">
        ← Back to Browse
      </Link>

      <div className="movie-details-card movie-details-layout">
        <img
          src={imgSrc}
          alt={`${movie.title} poster`}
          className="movie-details-poster"
          onError={() => setImgSrc(fallbackSrc)}
        />

        <div className="movie-details-body">
          <div className="movie-card-header">
            <span className="movie-genre">{movie.genre}</span>
            <StatusBadge status={movie.status} />
          </div>
          <h1>{movie.title}</h1>
          <p className="movie-meta">
            Released {movie.releaseYear} • Rating: <strong>{movie.rating}/10</strong>
          </p>
          {movie.notes && <p>{movie.notes}</p>}
        </div>
      </div>
    </article>
  );
}