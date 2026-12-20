import { Link, NavLink, Outlet } from 'react-router-dom';

export function Layout() {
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
          <NavLink to="/login">Login</NavLink>
        </nav>
      </header>

      <main id="main-content" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>
          5COSC026W Movie Watchlist SPA — Client-side demo using static JSON data.
        </p>
      </footer>
    </div>
  );
}