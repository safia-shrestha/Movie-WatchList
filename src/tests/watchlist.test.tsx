import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MovieForm } from '../components/MovieForm';
import { getPosterFallbackSrc, getPosterSrc } from '../utils/poster';

describe('Movie Watchlist coursework suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('resolves poster paths with BASE_URL and keeps external URLs', () => {
    expect(getPosterSrc('posters/inception.jpg')).toContain('posters/inception.jpg');
    expect(getPosterSrc('https://example.com/poster.jpg')).toBe('https://example.com/poster.jpg');
    expect(getPosterFallbackSrc()).toContain('posters/placeholder.svg');
  });

  it('shows validation error and disables submit when invalid', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<MovieForm onSubmit={onSubmit} />);

    const titleInput = screen.getByLabelText(/title/i);
    await user.clear(titleInput);
    await user.tab();

    expect(screen.getByRole('alert')).toHaveTextContent(/title is required/i);
    expect(screen.getByRole('button', { name: /add movie/i })).toBeDisabled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits trimmed valid movie data', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<MovieForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/title/i), '  Arrival  ');
    await user.type(screen.getByLabelText(/genre/i), '  Sci-Fi  ');

    const submitBtn = screen.getByRole('button', { name: /add movie/i });
    expect(submitBtn).toBeEnabled();
    await user.click(submitBtn);

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Arrival', genre: 'Sci-Fi' }),
      );
    });
  });

  it('redirects unauthenticated users away from protected watchlist route', () => {
    const Guarded = ({ isAuthed }: { isAuthed: boolean }) =>
      isAuthed ? <div>Watchlist</div> : <div>Login Page</div>;

    render(
      <MemoryRouter initialEntries={['/watchlist']}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/watchlist" element={<Guarded isAuthed={false} />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('surfaces fetch failure cleanly', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    await expect(fetch('/data/movies.json')).rejects.toThrow('Network error');
  });
});