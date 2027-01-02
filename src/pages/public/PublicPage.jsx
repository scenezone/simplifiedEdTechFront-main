import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ErpThemePicker } from '../../components/erp';
import BusinessFooter from '../../components/BusinessFooter';
import { BUSINESS } from '../../config/business';
import './public.css';

/** Frame for pages anyone can open without signing in (About, Contact). */
export default function PublicPage({ children }) {
  const { user, homePath } = useAuth();

  // The links sit in the footer, so start the new page from the top.
  // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="public-page">
      <header className="public-header">
        <Link className="public-brand" to={user ? homePath : '/login'}>
          <img src={BUSINESS.logoUrl} alt="" width="36" height="36" />
          <span>
            <strong>{BUSINESS.legalName}</strong>
            <small>{BUSINESS.brandName}</small>
          </span>
        </Link>
        <div className="public-header-actions">
          <ErpThemePicker />
          <Link className="erp-btn-primary" to={user ? homePath : '/login'}>
            {user ? 'Dashboard' : 'Sign in'}
          </Link>
        </div>
      </header>
      <main className="public-main">{children}</main>
      <BusinessFooter className="biz-footer-public" />
    </div>
  );
}
