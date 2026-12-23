export function getPosterSrc(posterUrl: string): string {
  const trimmed = posterUrl.trim();
  if (trimmed && (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/'))) {
    return trimmed;
  }
  return `${import.meta.env.BASE_URL}posters/placeholder.svg`;
}