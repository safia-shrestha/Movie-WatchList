export type WatchStatus = 'To Watch' | 'Watching' | 'Watched';

export interface Movie {
  id: string;
  title: string;
  genre: string;
  releaseYear: number;
  rating: number;
  status: WatchStatus;
  posterUrl: string;
  notes: string;
}

export type MovieFormData = Omit<Movie, 'id'>;