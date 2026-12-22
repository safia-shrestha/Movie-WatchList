import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useWatchlistStore } from '../store/useWatchlistStore';

interface LocationState {
  from?: string;
}

export function LoginPage() {
  const session = useWatchlistStore((state) => state.session);
  const authError = useWatchlistStore((state) => state.authError);
  const login = useWatchlistStore((state) => state.login);
  const logout = useWatchlistStore((state) => state.logout);

  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const redirectTarget = state?.from && state.from !== '/login' ? state.from : '/watchlist';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedUser = username.trim();
    if (!trimmedUser) {
      setFormError('Username is required.');
      return;
    }
    if (password.trim().length < 4) {
      setFormError('Demo password must be at least 4 characters.');
      return;
    }

    setFormError(null);
    const ok = login(trimmedUser, password);
    if (ok) {
      setPassword('');
      navigate(redirectTarget, { replace: true });
    }
  }

  return (
    <section className="auth-page" aria-labelledby="login-heading">
      <h1 id="login-heading">Sign In</h1>

      <p role="note" className="security-notice">
        <strong>Coursework demo notice:</strong> Authentication is simulated client-side with a
        non-production demo token in memory (no backend verification). In real apps, store
        tokens carefully and protect against XSS.
      </p>

      {session ? (
        <div className="session-card">
          <p>
            Signed in as <strong>{session.user.displayName}</strong>.
          </p>
          <p className="token-preview">
            Demo token: <code>{session.token}</code>
          </p>
          <div className="actions-row">
            <button type="button" onClick={() => navigate('/watchlist')}>
              Go to Watchlist
            </button>
            <button type="button" onClick={logout}>
              Sign Out
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="auth-form">
          <div className="field-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-invalid={Boolean(formError || authError)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="password">Demo Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(formError || authError)}
            />
          </div>

          {(formError || authError) && (
            <p role="alert" className="form-error">
              {formError ?? authError}
            </p>
          )}

          <button type="submit" disabled={!username.trim() || password.trim().length < 4}>
            Sign In
          </button>
        </form>
      )}
    </section>
  );
}