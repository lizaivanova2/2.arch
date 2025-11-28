import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import useAuth from '../hooks/useAuth';
import { logout } from '../store/userSlice';
import logo from '../assets/LOGO.png';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/catalogue', label: 'Catalogue', disabled: true },
  { to: '/cart', label: 'Cart' },
  { to: '/orders', label: 'Orders' },
  { to: '/admin', label: 'Admin' },
];

function Header() {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isAdmin } = useAuth();

  return (
    <header>
      <div className="logo">
        <Link to="/">
          <img src={logo} alt="Simple Brown Box" />
        </Link>
      </div>
      <nav>
        <ul className="nav-links">
          {navLinks.map((link) => {
            if (link.to === '/admin' && !isAdmin) return null;
            if (link.to === '/orders' && !isAuthenticated) return null;
            return (
              <li key={link.to}>
                {link.disabled ? (
                  <span style={{ opacity: 0.3 }}>{link.label}</span>
                ) : (
                  <Link to={link.to}>{link.label}</Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <div style={{ display: 'flex', gap: 12 }}>
        {isAuthenticated ? (
          <>
            <span>Привет, {user?.name}</span>
            <button className="button" onClick={() => dispatch(logout())}>
              Выйти
            </button>
          </>
        ) : (
          <>
            <Link className="button" to="/login">
              Войти
            </Link>
            <Link className="button primary" to="/register">
              Регистрация
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;

