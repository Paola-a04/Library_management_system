import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/login');
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <Link to={user ? '/dashboard' : '/'} className="navbar__brand" onClick={closeMenu}>
        <span className="navbar__mark">B</span>
        BOOKSHELF
      </Link>

      {user && (
        <>
          <button
            className="navbar__toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? '✕' : '☰'}
          </button>

          <nav className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
            <Link to="/dashboard" onClick={closeMenu}>My Shelf</Link>
            {isAdmin && <Link to="/admin" onClick={closeMenu}>Admin</Link>}
            {isAdmin && <Link to="/insights" onClick={closeMenu}>Insights</Link>}
            <span className="navbar__user">{user.name}</span>
            <button className="btn btn--ghost" onClick={handleLogout}>
              Log out
            </button>
          </nav>
        </>
      )}
    </header>
  );
}