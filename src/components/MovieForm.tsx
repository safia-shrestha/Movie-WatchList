import { useEffect, useState, type FormEvent } from 'react';
import type { Movie, MovieFormData, WatchStatus } from '../types/movie';

interface MovieFormProps {
  initialMovie?: Movie | null;
  isSubmitting?: boolean;
  onSubmit: (data: MovieFormData) => Promise<void> | void;
  onCancel?: () => void;
}

const DEFAULT_FORM: MovieFormData = {
  title: '',
  genre: '',
  releaseYear: new Date().getFullYear(),
  rating: 7,
  status: 'To Watch',
  posterUrl: '',
  notes: '',
};

export function MovieForm({
  initialMovie = null,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: MovieFormProps) {
  const [form, setForm] = useState<MovieFormData>(DEFAULT_FORM);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialMovie) {
      setForm({
        title: initialMovie.title,
        genre: initialMovie.genre,
        releaseYear: initialMovie.releaseYear,
        rating: initialMovie.rating,
        status: initialMovie.status,
        posterUrl: initialMovie.posterUrl,
        notes: initialMovie.notes,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setError(null);
  }, [initialMovie]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = form.title.trim();
    const genre = form.genre.trim();
    const year = Number(form.releaseYear);
    const rating = Number(form.rating);

    if (!title) {
      setError('Title is required.');
      return;
    }
    if (!genre) {
      setError('Genre is required.');
      return;
    }
    if (!Number.isInteger(year) || year < 1888 || year > new Date().getFullYear() + 5) {
      setError('Enter a valid release year.');
      return;
    }
    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
      setError('Rating must be between 0 and 10.');
      return;
    }

    setError(null);
    await onSubmit({
      title,
      genre,
      releaseYear: year,
      rating,
      status: form.status,
      posterUrl: form.posterUrl.trim(),
      notes: form.notes.trim(),
    });

    if (!initialMovie) {
      setForm(DEFAULT_FORM);
    }
  }

  return (
    <form className="movie-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
      <h2>{initialMovie ? `Edit "${initialMovie.title}"` : 'Add a Movie'}</h2>

      <div className="form-grid">
        <div className="field-group">
          <label htmlFor="movie-title">Title</label>
          <input
            id="movie-title"
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="movie-genre">Genre</label>
          <input
            id="movie-genre"
            type="text"
            value={form.genre}
            onChange={(e) => setForm((prev) => ({ ...prev, genre: e.target.value }))}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="movie-year">Release Year</label>
          <input
            id="movie-year"
            type="number"
            min={1888}
            max={new Date().getFullYear() + 5}
            value={form.releaseYear}
            onChange={(e) => setForm((prev) => ({ ...prev, releaseYear: Number(e.target.value) }))}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="movie-rating">Rating (0–10)</label>
          <input
            id="movie-rating"
            type="number"
            min={0}
            max={10}
            step={0.5}
            value={form.rating}
            onChange={(e) => setForm((prev) => ({ ...prev, rating: Number(e.target.value) }))}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="movie-status">Status</label>
          <select
            id="movie-status"
            value={form.status}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, status: e.target.value as WatchStatus }))
            }
          >
            <option value="To Watch">To Watch</option>
            <option value="Watching">Watching</option>
            <option value="Watched">Watched</option>
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="movie-poster">Poster URL (optional)</label>
          <input
            id="movie-poster"
            type="url"
            placeholder="https://..."
            value={form.posterUrl}
            onChange={(e) => setForm((prev) => ({ ...prev, posterUrl: e.target.value }))}
          />
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="movie-notes">Notes (optional)</label>
        <textarea
          id="movie-notes"
          rows={3}
          value={form.notes}
          onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
        />
      </div>

      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}

      <div className="actions-row">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : initialMovie ? 'Save Changes' : 'Add Movie'}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}