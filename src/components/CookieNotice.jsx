import { Link, useLocation } from 'react-router-dom';
import { saveConsent, useConsent } from '../utils/cookieConsent';
import './CookieNotice.css';

/** Asks once about optional storage. Does not block the page; /cookies has the same choice, so it hides there. */
export default function CookieNotice() {
  const consent = useConsent();
  const { pathname } = useLocation();
  if (consent || pathname === '/cookies') return null;
  return (
    <section className="cookie-notice" aria-labelledby="cookie-notice-title">
      <div>
        <h2 id="cookie-notice-title">May we use optional cookies?</h2>
        <p>
          Essential storage supports sign-in and saves your choice for 180 days. With your permission, we also remember
          whether you prefer light or dark mode. You can decline and still use Scholaris. Change your decision anytime in{' '}
          <Link to="/cookies">Cookie settings</Link>. <Link to="/privacy">Privacy Notice</Link>
        </p>
      </div>
      <div className="cookie-notice-actions">
        <button type="button" className="erp-btn-secondary" onClick={() => saveConsent('rejected')}>
          Reject optional cookies
        </button>
        <button type="button" className="erp-btn-secondary" onClick={() => saveConsent('accepted')}>
          Accept optional cookies
        </button>
      </div>
    </section>
  );
}
