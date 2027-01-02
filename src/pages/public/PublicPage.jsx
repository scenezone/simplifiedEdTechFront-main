import { useEffect } from 'react';
import BusinessFooter from '../../components/BusinessFooter';
import PublicHeader from './PublicHeader';
import './public.css';

/** Frame for pages anyone can open without signing in (About, Contact). */
export default function PublicPage({ children }) {
  // The links sit in the footer, so start the new page from the top.
  // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="public-page">
      <PublicHeader />
      <main className="public-main">{children}</main>
      <BusinessFooter className="biz-footer-public" />
    </div>
  );
}
