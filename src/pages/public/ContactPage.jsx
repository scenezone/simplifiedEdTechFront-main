import { Link } from 'react-router-dom';
import ContactForm from './ContactForm';
import PublicPage from './PublicPage';
import { BUSINESS, digitsOnly } from '../../config/business';

export default function ContactPage() {
  const b = BUSINESS;
  return (
    <PublicPage>
      <section>
        <p className="public-eyebrow">Contact us</p>
        <h1>We’re here to help.</h1>
        <p>Have a question about lessons, pricing or your account? Send it to our team.</p>
        <div className="contact-layout">
          <ContactForm />
          <div className="contact-ways">
            <a className="public-card" href={`tel:+${digitsOnly(b.phone)}`}>
              <h3>Phone</h3>
              <p>{b.phone}</p>
            </a>
            <a
              className="public-card"
              href={`https://wa.me/${digitsOnly(b.whatsapp)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <h3>WhatsApp</h3>
              <p>{b.whatsapp}</p>
            </a>
            <a className="public-card" href={`mailto:${b.email}`}>
              <h3>Email</h3>
              <p>{b.email}</p>
            </a>
            {b.address ? (
              <div className="public-card">
                <h3>Address</h3>
                <p>{b.address}</p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section>
        <h2>Help with a booking</h2>
        <p>
          Include the booking reference, date, issue and preferred resolution. Leave out passwords, card details and
          personal documents.
        </p>
        <p>
          Parents or guardians should write to us on behalf of children. Please leave out a child’s home address and
          identity documents. Read the <Link to="/privacy">Privacy Notice</Link> and{' '}
          <Link to="/terms">Terms and Conditions</Link>.
        </p>
      </section>
    </PublicPage>
  );
}
