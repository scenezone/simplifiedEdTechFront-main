import { useState } from 'react';
import { Link } from 'react-router-dom';
import PublicPage from './PublicPage';
import { saveConsent, useConsent } from '../../utils/cookieConsent';

const ESSENTIAL = [
  ['Sign-in', 'Keeps you signed in for up to 7 days, or until you sign out.'],
  ['Your cookie choice', 'Remembers your answer on this page for 180 days.'],
  ['Selected child', 'For parents: remembers which child’s page you opened last.'],
  ['Read messages', 'Remembers which messages you have already seen on this device.'],
  ['Welcome steps', 'Remembers that you closed the welcome steps. Cleared when you close the tab.'],
];

export default function CookiesPage() {
  const consent = useConsent();
  const [allow, setAllow] = useState(consent === 'accepted');
  const [saved, setSaved] = useState(false);
  const save = (choice) => {
    setAllow(choice === 'accepted');
    saveConsent(choice);
    setSaved(true);
  };

  return (
    <PublicPage>
      <section>
        <p className="public-eyebrow">Your privacy choices</p>
        <h1>Cookie settings</h1>
        <p>
          Essential storage supports sign-in and saves your choice for 180 days. With your permission, we also remember
          whether you prefer light or dark mode. You can decline and still use Scholaris.
        </p>
        <p>
          Scholaris keeps this information in your browser’s own storage. We do not use advertising or analytics cookies.
        </p>
      </section>

      <section>
        <h2>Essential · Always on</h2>
        <dl className="public-faq">
          {ESSENTIAL.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>Optional · Your choice</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(allow ? 'accepted' : 'rejected');
          }}
        >
          <label className="public-check">
            <input
              type="checkbox"
              checked={allow}
              onChange={(e) => {
                setAllow(e.target.checked);
                setSaved(false);
              }}
            />
            <span>I allow optional storage on this device to remember my light or dark mode.</span>
          </label>
          <div className="public-actions">
            <button type="submit" className="pub-btn pub-btn-primary">
              Save cookie choices
            </button>
            <button type="button" className="pub-btn pub-btn-outline" onClick={() => save('rejected')}>
              Reject optional cookies
            </button>
            <button type="button" className="pub-btn pub-btn-outline" onClick={() => save('accepted')}>
              Accept optional cookies
            </button>
          </div>
          <p role="status">{saved ? 'Your choice is saved.' : ''}</p>
        </form>
      </section>

      <section>
        <h2>Separate permissions</h2>
        <p>
          Accepting cookies does not give access to your location or device contacts. Your browser asks you separately
          before it shares a location. Read more in the <Link to="/privacy">Privacy Notice</Link>.
        </p>
      </section>
    </PublicPage>
  );
}
