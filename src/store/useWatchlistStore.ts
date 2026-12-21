import { create } from 'zustand';
import { fetchMovies } from '../services/movieService';
import type { AuthSession } from '../types/auth';
import type { Movie, MovieFormData, WatchStatus } from '../types/movie';

type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

interface WatchlistState {
  movies: Movie[];
  loadStatus: LoadStatus;
  errorMessage: string | null;
  hasLoadedSeed: boolean;
  hasLocalMutations: boolean;
  operationNotice: string | null;

  searchQuery: string;
  genreFilter: string;
  statusFilter: 'All' | WatchStatus;

  session: AuthSession | null;
  authError: string | null;

  loadMovies: (forceReload?: boolean, signal?: AbortSignal) => Promise<void>;
  addMovie: (input: MovieFormData) => Promise<Movie>;
  updateMovie: (id: string, input: MovieFormData) => Promise<Movie>;
  deleteMovie: (id: string) => Promise<void>;
  clearOperationNotice: () => void;

  setSearchQuery: (query: string) => void;
  setGenreFilter: (genre: string) => void;
  setStatusFilter: (status: 'All' | WatchStatus) => void;
  resetFilters: () => void;

  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const DEMO_TOKEN_PREFIX = 'sim-jwt-demo';
const MUTATION_DELAY_MS = 200;

function simulateDelay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms);
  });
}

function createDemoToken(username: string): string {
  const encoded = globalThis.btoa(`${username}:demo-scope:client-only`);
  return `${DEMO_TOKEN_PREFIX}.${encoded}`;
}

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
  movies: [],
  loadStatus: 'idle',
  errorMessage: null,
  hasLoadedSeed: false,
  hasLocalMutations: false,
  operationNotice: null,

  searchQuery: '',
  genreFilter: 'All',
  statusFilter: 'All',

  session: null,
  authError: null,

  loadMovies: async (forceReload = false, signal?: AbortSignal) => {
    const { hasLoadedSeed, hasLocalMutations } = get();
    if (hasLoadedSeed && !forceReload && !hasLocalMutations) {
      return;
    }

    set({ loadStatus: 'loading', errorMessage: null });

    try {
      const data = await fetchMovies(signal);
      if (signal?.aborted) {
        return;
      }
      set({
        movies: data,
        loadStatus: 'success',
        errorMessage: null,
        hasLoadedSeed: true,
        hasLocalMutations: false,
      });
    } catch (err: unknown) {
      if (signal?.aborted) {
        return;
      }
      const message = err instanceof Error ? err.message : 'Unable to load movies.';
      set({ loadStatus: 'error', errorMessage: message });
    }
  },

  addMovie: async (input) => {
    await simulateDelay(MUTATION_DELAY_MS);
    const newMovie: Movie = {
      ...input,
      id: `m-${Date.now()}`,
    };
    set((state) => ({
      movies: [newMovie, ...state.movies],
      hasLocalMutations: true,
      operationNotice: `Added "${newMovie.title}" (client-side only; resets on refresh).`,
    }));
    return newMovie;
  },

  updateMovie: async (id, input) => {
    await simulateDelay(MUTATION_DELAY_MS);
    const existing = get().movies.find((m) => m.id === id);
    if (!existing) {
      throw new Error(`Movie with id "${id}" was not found.`);
    }
    const updated: Movie = { ...existing, ...input, id };
    set((state) => ({
      movies: state.movies.map((m) => (m.id === id ? updated : m)),
      hasLocalMutations: true,
      operationNotice: `Updated "${updated.title}" (client-side only; resets on refresh).`,
    }));
    return updated;
  },

  deleteMovie: async (id) => {
    await simulateDelay(MUTATION_DELAY_MS);
    const target = get().movies.find((m) => m.id === id);
    if (!target) {
      throw new Error(`Movie with id "${id}" was not found.`);
    }
    set((state) => ({
      movies: state.movies.filter((m) => m.id !== id),
      hasLocalMutations: true,
      operationNotice: `Removed "${target.title}" (client-side only; resets on refresh).`,
    }));
  },

  clearOperationNotice: () => set({ operationNotice: null }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setGenreFilter: (genreFilter) => set({ genreFilter }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  resetFilters: () => set({ searchQuery: '', genreFilter: 'All', statusFilter: 'All' }),

  login: (username, password) => {
    const cleanUser = username.trim();
    if (!cleanUser || password.trim().length < 4) {
      set({ authError: 'Enter a username and a demo password of at least 4 characters.' });
      return false;
    }

    set({
      session: {
        token: createDemoToken(cleanUser),
        user: { username: cleanUser, displayName: cleanUser },
        issuedAt: Date.now(),
      },
      authError: null,
    });
    return true;
  },

  logout: () => {
    set({ session: null, authError: null, operationNotice: 'Signed out.' });
  },
}));