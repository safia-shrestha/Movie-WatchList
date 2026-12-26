import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { Movie, MovieFormData, WatchStatus } from '../types/movie';

interface MovieFormProps {
  initialMovie?: Movie | null;
  isSubmitting?: boolean;
  onSubmit: (data: MovieFormData) => Promise<void> | void;
  onCancel?: () => void;
}

type FormField = 'title' | 'genre' | 'releaseYear' | 'rating' | 'posterUrl';

const DEFAULT_FORM: MovieFormData = {
  title: '',
  genre: '',
  releaseYear: new Date().getFullYear(),
  rating: 7,
  status: 'To Watch',
  posterUrl: '',
  notes: '',
};

function isValidPosterUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

function validateMovieForm(form: MovieFormData): Partial<Record<FormField, string>> {
  const errors: Partial<Record<FormField, string>> = {};
  const maxYear = new Date().getFullYear() + 5;

  if (!form.title.trim()) {
    errors.title = 'Title is required.';
  } else if (form.title.trim().length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (!form.genre.trim()) {
    errors.genre = 'Genre is required.';
  }

  const year = Number(form.releaseYear);
  if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
    errors.releaseYear = `Release year must be a whole number between 1888 and ${maxYear}.`;
  }

  const rating = Number(form.rating);
  if (Number.isNaN(rating) || rating < 0 || rating > 10) {
    errors.rating = 'Rating must be between 0 and 10.';
  }

  if (!isValidPosterUrl(form.posterUrl)) {
    errors.posterUrl = 'Poster URL must start with https://, http://, or /.';
  }

  return errors;
}

export function MovieForm({
  initialMovie = null,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: MovieFormProps) {
  const [form, setForm] = useState<MovieFormData>(DEFAULT_FORM);
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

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
    setTouched({});
    setSubmitAttempted(false);
  }, [initialMovie]);

  const errors = useMemo(() => validateMovieForm(form), [form]);
  const isFormValid = Object.keys(errors).length === 0;

  function markTouched(field: FormField) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function showError(field: FormField): string | undefined {
    if (!touched[field] && !submitAttempted) {
      return undefined;
    }
    return errors[field];
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitAttempted(true);

    if (!isFormValid) {
      return;
    }

    await onSubmit({
      title: form.title.trim(),
      genre: form.genre.trim(),
      releaseYear: Number(form.releaseYear),
      rating: Number(form.rating),
      status: form.status,
      posterUrl: form.posterUrl.trim(),
      notes: form.notes.trim(),
    });

    if (!initialMovie) {
      setForm(DEFAULT_FORM);
      setTouched({});
      setSubmitAttempted(false);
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
            aria-invalid={Boolean(showError('title'))}
            aria-describedby={showError('title') ? 'movie-title-error' : undefined}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            onBlur={() => markTouched('title')}
            required
          />
          {showError('title') && (
            <span id="movie-title-error" role="alert" className="field-error">
              {showError('title')}
            </span>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="movie-genre">Genre</label>
          <input
            id="movie-genre"
            type="text"
            value={form.genre}
            aria-invalid={Boolean(showError('genre'))}
            aria-describedby={showError('genre') ? 'movie-genre-error' : undefined}
            onChange={(e) => setForm((prev) => ({ ...prev, genre: e.target.value }))}
            onBlur={() => markTouched('genre')}
            required
          />
          {showError('genre') && (
            <span id="movie-genre-error" role="alert" className="field-error">
              {showError('genre')}
            </span>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="movie-year">Release Year</label>
          <input
            id="movie-year"
            type="number"
            min={1888}
            max={new Date().getFullYear() + 5}
            value={form.releaseYear}
            aria-invalid={Boolean(showError('releaseYear'))}
            aria-describedby={showError('releaseYear') ? 'movie-year-error' : undefined}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, releaseYear: Number(e.target.value) }))
            }
            onBlur={() => markTouched('releaseYear')}
            required
          />
          {showError('releaseYear') && (
            <span id="movie-year-error" role="alert" className="field-error">
              {showError('releaseYear')}
            </span>
          )}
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
            aria-invalid={Boolean(showError('rating'))}
            aria-describedby={showError('rating') ? 'movie-rating-error' : undefined}
            onChange={(e) => setForm((prev) => ({ ...prev, rating: Number(e.target.value) }))}
            onBlur={() => markTouched('rating')}
            required
          />
          {showError('rating') && (
            <span id="movie-rating-error" role="alert" className="field-error">
              {showError('rating')}
            </span>
          )}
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
            aria-invalid={Boolean(showError('posterUrl'))}
            aria-describedby={showError('posterUrl') ? 'movie-poster-error' : undefined}
            onChange={(e) => setForm((prev) => ({ ...prev, posterUrl: e.target.value }))}
            onBlur={() => markTouched('posterUrl')}
          />
          {showError('posterUrl') && (
            <span id="movie-poster-error" role="alert" className="field-error">
              {showError('posterUrl')}
            </span>
          )}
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

      <div className="actions-row">
        <button type="submit" disabled={isSubmitting || !isFormValid}>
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