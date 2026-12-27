const PLACEHOLDER_PATH = 'posters/placeholder.svg';

export function getPosterSrc(posterUrl?: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const trimmed = posterUrl?.trim();

  if (!trimmed) {
    return `${base}${PLACEHOLDER_PATH}`;
  }

  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }

  const normalized = trimmed.replace(/^\/+/, '');
  return `${base}${normalized}`;
}

export function getPosterFallbackSrc(): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${PLACEHOLDER_PATH}`;
}