import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BUSINESS, digitsOnly } from '../config/business';
import './BusinessFooter.css';

/** Registered business details (GST name, GSTIN, address, contact) shown at the bottom of every page. */
export default function BusinessFooter({ className = '' }) {
  const b = BUSINESS;
  const { user } = useAuth();
  return (
    <footer className={`biz-footer${className ? ` ${className}` : ''}`}>
      <div className="biz-footer-brand">
        <img className="biz-footer-logo" src={b.logoUrl} alt="" width="28" height="28" />
        <div>
          <strong className="biz-footer-name">{b.legalName}</strong>
          <span className="biz-footer-tagline">{b.brandName}</span>
        </div>
      </div>

      <dl className="biz-footer-details">
        <div>
          <dt>GSTIN</dt>
          <dd>{b.gstin}</dd>
        </div>
        {b.address ? (
          <div className="biz-footer-wide">
            <dt>Address</dt>
            <dd>{b.address}</dd>
          </div>
        ) : null}
        <div>
          <dt>Phone</dt>
          <dd>
            <a href={`tel:+${digitsOnly(b.phone)}`}>{b.phone}</a>
          </dd>
        </div>
        <div>
          <dt>WhatsApp</dt>
          <dd>
            <a href={`https://wa.me/${digitsOnly(b.whatsapp)}`} target="_blank" rel="noopener noreferrer">
              {b.whatsapp}
            </a>
          </dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${b.email}`}>{b.email}</a>
          </dd>
        </div>
      </dl>

      <nav className="biz-footer-links" aria-label="Company">
        <Link to="/about">About us</Link>
        <Link to="/contact">Contact us</Link>
        {user ? null : <Link to="/login?mode=signup&role=tutor">Become a tutor</Link>}
        <Link to="/terms">Terms and Conditions</Link>
        <Link to="/privacy">Privacy Notice</Link>
        <Link to="/cookies">Cookie settings</Link>
      </nav>

      <p className="biz-footer-copy">
        © {new Date().getFullYear()} {b.legalName}. All rights reserved.
      </p>
    </footer>
  );
}
