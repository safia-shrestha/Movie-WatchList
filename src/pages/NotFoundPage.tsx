import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section>
      <h1>Page Not Found</h1>
      <p>That route doesn’t exist.</p>
      <Link to="/">← Back to Browse</Link>
    </section>
  );
}