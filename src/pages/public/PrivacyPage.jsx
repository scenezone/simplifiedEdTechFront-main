import { Link } from 'react-router-dom';
import PublicPage from './PublicPage';

/* Client's Privacy Notice, with the data, providers and storage matched to what this site really does.
   Update it when the site starts collecting something new (for example maps or location tracking). */
export default function PrivacyPage() {
  return (
    <PublicPage>
      <section>
        <p className="public-eyebrow">Scholaris by Simplified Learning</p>
        <h1>Privacy Notice</h1>
        <p>You can browse the public pages without creating an account. Sign in to find a tutor and book a class.</p>
        <p className="public-note">Effective 2 January 2027</p>
      </section>

      <section>
        <h2>Students under 18</h2>
        <p>
          A parent or legal guardian aged 18 or older must give permission for a minor’s account and approve any fees.
          Students under 18 should not share personal details, request codes or pay without that permission. We ask users
          to declare their role. This declaration does not verify identity or guardianship.
        </p>
      </section>

      <section>
        <h2>Sign-in and OTP acceptance</h2>
        <p>
          Read the <Link to="/terms">Terms and Conditions</Link> before creating an account or requesting a one-time
          password (OTP). Requesting a code means you accept these terms and consent to an SMS for that sign-in. It gives
          no permission for marketing or charges. Scholaris sends the code through an SMS provider, which receives your
          phone number and the message. Your password is stored only in a scrambled form that we cannot read. Never give a
          code to a tutor or enter it in a message.
        </p>
      </section>

      <section>
        <h2>What we use and why</h2>
        <p>Simplified Learning uses these details to help you find a tutor, run your classes and support you.</p>
        <ul className="public-list">
          <li>Your name, phone number and optional email identify your account and let us contact you.</li>
          <li>School, year, curriculum, subjects and optional date of birth help match teaching experience and level.</li>
          <li>Your city, country, time zone and availability help you find online or nearby tutors.</li>
          <li>Your address is used only to arrange home classes. Add an emergency contact only if they agree.</li>
          <li>Preferred currency sets how prices are shown. It does not authorise payment.</li>
          <li>Bookings, messages, homework, progress, reviews and support requests are kept to run your classes.</li>
          <li>Invoices and payment status are kept for your records and ours. Tutors also add bank details for payouts.</li>
          <li>
            Tutors’ identity documents, qualifications and references are used to review their application to teach. Only
            the tutor and Scholaris administrators can open the files.
          </li>
          <li>Messages from the contact form, with the name, phone or email you give, are used only to reply to you.</li>
        </ul>
        <p>
          Never send identity documents, payment credentials or a child’s identifying details in a message. We do not
          sell your details or use them for advertising.
        </p>
      </section>

      <section>
        <h2>Who can see your details</h2>
        <p>
          Your tutor sees the details needed to teach your class, such as your name, subject and time zone.
          Parents see the classes, progress and payments of the children linked to them. Students and parents see tutors
          by a Scholaris code. A tutor’s name and photo appear on our home page only when the tutor has agreed. Scholaris
          staff can see account details to run the service.
        </p>
        <p>
          We use companies that help us run the site: a hosting provider in India, an SMS provider, and video meeting and
          whiteboard services for online classes. Page fonts load from Google, which receives your internet address.
          These companies have their own privacy terms.
        </p>
      </section>

      <section>
        <h2>Device permissions and cookies</h2>
        <p>
          When tutors add a teaching location, they can type it or choose to read it once from their device. Their browser
          asks first. When a tutor arrives for a home class, they check in with a photo and the time, so the family can
          confirm the visit. There is no continuous location tracking. We never read your address book or access other
          apps.
        </p>
        <p>
          Use <Link to="/cookies">Cookie settings</Link> to change optional storage. Your choice is kept for 180 days.
          Optional storage remembers light or dark mode until you withdraw it. While you are signed in, open pages refresh
          your own classes, messages and notifications. This ends when you close the site.
        </p>
      </section>

      <section>
        <h2>How long we keep your information</h2>
        <p>
          We keep your details while your account is open. There is no automatic expiry. You can correct most details in
          your profile. To withdraw consent, close your account or ask for your details to be deleted,{' '}
          <Link to="/contact">contact us</Link> from your registered phone number. We may need to keep payment and tax
          records for as long as the law requires.
        </p>
      </section>

      <section>
        <h2>Lesson fees and payment consent</h2>
        <p>
          Creating an account does not book a class. Before payment, review the tutor, lesson count, total amount,
          currency, applicable taxes and handling fees, and the cancellation and refund terms. The payer must separately
          confirm each invoice. Accepting these terms does not authorise a debit or recurring payments. This website does
          not ask for card details.
        </p>
      </section>

      <section>
        <p>
          <Link to="/terms">Terms and Conditions</Link> · <Link to="/cookies">Cookie settings</Link> ·{' '}
          <Link to="/contact">Contact us</Link>
        </p>
      </section>
    </PublicPage>
  );
}
