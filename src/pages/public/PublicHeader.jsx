import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ErpThemePicker } from '../../components/erp';
import { BUSINESS } from '../../config/business';
import './PublicHeader.css';

/** Link state for the login page: after signing in, go on to this page. */
export const afterLogin = (pathname) => ({ from: { pathname } });

/** Header for pages anyone can open. Tutor search and resources need an account, so they lead through sign-in. */
export default function PublicHeader({ themePicker = true }) {
  const { user, homePath } = useAuth();
  const gated = (path) => (user ? { to: homePath } : { to: '/login', state: afterLogin(path) });
  const active = ({ isActive }) => (isActive ? 'is-active' : undefined);
  return (
    <header className="pub-header">
      <Link className="pub-brand" to="/">
        <img src={BUSINESS.logoUrl} alt="" width="44" height="44" />
        <span>
          <strong>{BUSINESS.legalName}</strong>
          <small>{BUSINESS.brandName}</small>
        </span>
      </Link>
      <nav className="pub-nav" aria-label="Main">
        <NavLink to="/" end className={active}>
          Home
        </NavLink>
        <Link {...gated('/student/tutors')}>Find tutors</Link>
        <Link {...gated('/student/resources')}>Resources</Link>
        <NavLink to="/about" className={active}>
          About us
        </NavLink>
        <NavLink to="/contact" className={active}>
          Contact us
        </NavLink>
      </nav>
      <div className="pub-actions">
        {themePicker ? <ErpThemePicker /> : null}
        <Link className="pub-btn pub-btn-primary" to={user ? homePath : '/login'}>
          {user ? 'Dashboard' : 'Sign in'}
        </Link>
      </div>
    </header>
  );
}
