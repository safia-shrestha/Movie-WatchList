import { useParams } from 'react-router-dom';

export function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  return <h1>Movie Details — {id}</h1>;
}