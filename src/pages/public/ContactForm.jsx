import { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendContactMessage } from '../../api';
import { ErpBanner, ErpButton, ErpInput, ErpSelect, ErpTextarea } from '../../components/erp';
import { errorMessage } from '../../utils/errors';

const TOPICS = [
  { value: 'general', label: 'General question' },
  { value: 'booking', label: 'Booking a class' },
  { value: 'payment', label: 'Fees and payments' },
  { value: 'tutor_application', label: 'Becoming a tutor' },
  { value: 'complaint', label: 'Complaint' },
];
const EMPTY = { name: '', phone: '', email: '', topic: 'general', message: '', website: '' };

function problems(f) {
  const out = {};
  const digits = f.phone.replace(/\D/g, '').length;
  if (f.name.trim().length < 2) out.name = 'Enter your name';
  if (f.phone.trim() && (digits < 8 || digits > 15 || !/^\+?[\d\s()-]+$/.test(f.phone.trim()))) {
    out.phone = 'Enter a valid phone number';
  }
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) out.email = 'Enter a valid email address';
  if (!f.phone.trim() && !f.email.trim()) out.phone = 'Enter a phone number or an email so we can reply';
  if (f.message.trim().length < 10) out.message = 'Write at least 10 characters';
  return out;
}

/** Messages go to Support tickets in the admin area. */
export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const errors = checked ? problems(form) : {};
  const field = (key) => ({
    id: `contact-${key}`,
    value: form[key],
    error: errors[key],
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const submit = async (e) => {
    e.preventDefault();
    setChecked(true);
    setError('');
    const first = Object.keys(problems(form))[0];
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      await sendContactMessage(form);
      setSent(true);
      setForm(EMPTY);
      setChecked(false);
    } catch (err) {
      setError(errorMessage(err, 'Could not send your message. Please try again, or call us.'));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="public-card contact-form">
        <div role="status">
          <h2>Thank you. We have your message.</h2>
          <p>Our team will reply by the phone number or email you gave.</p>
        </div>
        <ErpButton type="button" variant="secondary" onClick={() => setSent(false)}>
          Send another message
        </ErpButton>
      </div>
    );
  }

  return (
    <form className="public-card contact-form" onSubmit={submit} noValidate>
      <h2>Send us a message</h2>
      {error ? <ErpBanner variant="danger">{error}</ErpBanner> : null}
      <ErpInput label="Your name" autoComplete="name" maxLength={80} required {...field('name')} />
      <div className="contact-form-pair">
        <ErpInput label="Phone number" type="tel" autoComplete="tel" maxLength={20} {...field('phone')} />
        <ErpInput label="Email" type="email" autoComplete="email" maxLength={120} {...field('email')} />
      </div>
      <ErpSelect label="What is it about?" options={TOPICS} {...field('topic')} />
      <ErpTextarea label="Message" rows={5} maxLength={3000} required {...field('message')} />
      <label className="contact-form-trap" aria-hidden="true">
        Website
        <input tabIndex={-1} autoComplete="off" value={form.website} onChange={field('website').onChange} />
      </label>
      <p className="public-note">
        We use these details only to reply to you. Read the <Link to="/privacy">Privacy Notice</Link>.
      </p>
      <ErpButton type="submit" size="lg" loading={busy} disabled={busy}>
        {busy ? 'Sending…' : 'Send message'}
      </ErpButton>
    </form>
  );
}
