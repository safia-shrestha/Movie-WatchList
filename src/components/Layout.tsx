
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useWatchlistStore } from '../store/useWatchlistStore';

export function Layout() {
  const session = useWatchlistStore((state) => state.session);
  const logout = useWatchlistStore((state) => state.logout);
  const navigate = useNavigate();

  function handleSignOut() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand-link">
          Movie Watchlist
        </Link>
        <nav aria-label="Primary navigation" className="site-nav">
          <NavLink to="/" end>
            Browse
          </NavLink>
          <NavLink to="/watchlist">Watchlist</NavLink>
          {session ? (
            <>
              <span className="nav-user">Signed in: {session.user.displayName}</span>
              <button type="button" className="nav-signout" onClick={handleSignOut}>
                Sign Out
              </button>
            </>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
        </nav>
      </header>

      <main id="main-content" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>
          5COSC026W Movie Watchlist SPA - Client-side demo using static JSON data.
        </p>
      </footer>
    </div>
  );
}
