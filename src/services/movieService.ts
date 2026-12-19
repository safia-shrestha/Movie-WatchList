import type { Movie } from '../types/movie';

const MOVIES_DATA_URL = `${import.meta.env.BASE_URL}data/movies.json`;
const SIMULATED_DELAY_MS = 350;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms);
  });
}

export async function fetchMovies(signal?: AbortSignal): Promise<Movie[]> {
  await delay(SIMULATED_DELAY_MS);

  const response = await fetch(MOVIES_DATA_URL, { signal });
  if (!response.ok) {
    throw new Error(`Failed to load movies (${response.status} ${response.statusText})`);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Invalid movies dataset format: expected an array.');
  }

  return data as Movie[];
}

export async function fetchMovieById(id: string, signal?: AbortSignal): Promise<Movie | undefined> {
  const movies = await fetchMovies(signal);
  return movies.find((movie) => movie.id === id);
}