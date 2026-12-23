import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Movie } from '../types/movie';
import { getPosterSrc } from '../utils/poster';
import { StatusBadge } from './StatusBadge';

interface MovieCardProps {
  movie: Movie;
  onEdit?: (movie: Movie) => void;
  onDelete?: (movie: Movie) => void;
}

export function MovieCard({ movie, onEdit, onDelete }: MovieCardProps) {
  const fallbackSrc = `${import.meta.env.BASE_URL}posters/placeholder.svg`;
  const [imgSrc, setImgSrc] = useState(() => getPosterSrc(movie.posterUrl));

  useEffect(() => {
    setImgSrc(getPosterSrc(movie.posterUrl));
  }, [movie.posterUrl]);

  return (
    <article className="movie-card">
      <div className="movie-poster-wrap">
        <img
          src={imgSrc}
          alt={`${movie.title} poster`}
          className="movie-poster"
          loading="lazy"
          onError={() => setImgSrc(fallbackSrc)}
        />
      </div>

      <div className="movie-card-header">
        <span className="movie-genre">{movie.genre}</span>
        <StatusBadge status={movie.status} />
      </div>

      <h3 className="movie-card-title">
        <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
      </h3>

      <p className="movie-meta">
        {movie.releaseYear} • Rating: <strong>{movie.rating}/10</strong>
      </p>

      <div className="movie-card-actions">
        <Link to={`/movies/${movie.id}`} className="btn-link">
          Details
        </Link>
        {onEdit && (
          <button type="button" className="btn-secondary" onClick={() => onEdit(movie)}>
            Edit
          </button>
        )}
        {onDelete && (
          <button type="button" className="btn-danger-outline" onClick={() => onDelete(movie)}>
            Delete
          </button>
        )}
      </div>
    </article>
  );
}