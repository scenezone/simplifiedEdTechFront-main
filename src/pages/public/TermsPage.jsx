import { Link } from 'react-router-dom';
import PublicPage from './PublicPage';

/* Client's Terms and Conditions, with sign-in, payments, rescheduling and data matched to what this site does. */
const TERMS = [
  [
    'Who these terms cover',
    'Scholaris is operated by Simplified Learning. These terms cover learners, parents, legal guardians and tutors using this website. “You” means the person using the account. If you manage an account for a child, you are responsible for its bookings, communications and any fee approval.',
    'You can read these terms and browse public pages without signing in. By creating an account or asking for a sign-in code, you accept these terms. If you disagree, do not create an account.',
  ],
  [
    'Age and parental responsibility',
    'You must be at least 18 and able to enter into an agreement where you live to accept these terms yourself. If you are under 18, your parent or legal guardian must read and accept them for you, and give permission before you create an account, share personal details or pay.',
    'For a minor, the parent or legal guardian oversees communications and supervises home sessions. A parent can use their own account to follow a linked child’s classes and payments. A declaration alone does not verify guardianship.',
  ],
  [
    'Sign-in, OTPs and account security',
    'Use a phone number you control and keep the information you provide accurate. You sign in with your phone number and a password, or with a one-time password (OTP) that Scholaris sends by SMS.',
    'By requesting an OTP, you agree to receive a code for that sign-in only. Never share it with a tutor, staff member or third party. Signing in does not authorise a payment or marketing messages.',
    'Sign out on shared devices. If you suspect misuse, change your password and tell Scholaris through Contact.',
  ],
  [
    'Voluntary agreement for tutors, students and guardians',
    'Make each choice only when you feel well enough to understand it and decide freely. No one may pressure, threaten or force you to share information. This is a declaration of willingness and capacity, not a medical assessment. Do not disclose medical records. If you feel unable to decide, stop and return later.',
    'You may leave optional details blank and still use your account. Without the required details we cannot arrange a class. Contact us to withdraw consent and close your account. This does not undo a completed action or cancel a confirmed booking.',
  ],
  [
    'Identity checks and reference sharing',
    'Tutors send identity documents, qualifications and references for review from the Verification page in their account. Scholaris uses them only to decide whether the tutor can teach on the platform. Do not send identity numbers, copies or images by message, WhatsApp or email.',
    'Tutors must obtain each referee’s permission before providing their name, relationship or contact details, and explain why they will be contacted. Scholaris may contact the referee to confirm the reference. An adult guardian must act for a minor. Do not nominate children as referees.',
    'Obtain permission from the referee and the person concerned before sharing feedback with anyone else. Do not publish references or reuse them for marketing.',
  ],
  [
    'Device permissions and optional data',
    'Your browser may ask for location access when a tutor chooses to fill in a teaching location. It is read once, when the button is pressed. We do not read your phone contacts.',
    'Use Cookie settings in the footer to control optional storage. No permission grants access to other apps or allows monitoring after you leave.',
  ],
  [
    'Finding a tutor and personal information',
    'We use your name, contact details, school year, subjects, curriculum, city and country, time zone and preferred currency to help you find a suitable tutor and arrange classes. We do not sell them or use them for advertising.',
    'You can correct your details in your profile. To close your account and ask for your details to be deleted, contact us. The Privacy Notice explains what we store and why.',
  ],
  [
    'Profiles, availability and bookings',
    'While we add teachers, the signed-in tutor directory also includes sample profiles. They show how the service works and do not mean that a specific tutor is available at the displayed price. Contact us if you are unsure whether a tutor is available.',
    'Creating an account and searching is free. A two-minute online match is a target. Availability varies by subject, curriculum, format, time zone and location.',
    'Before booking a lesson, check the tutor, subject, dates, local time zone, lesson duration, format and price. For a plan, check the number of lessons, validity period and treatment of unused lessons. Keep the confirmation.',
  ],
  [
    'Fees and payment approval',
    'Each paid class, course or plan creates an invoice on your Payments page. Before paying, review the price, number of lessons, taxes, any handling fees, discounts, currency and final amount. An amount shown in another currency is an estimate, not a guaranteed exchange rate.',
    'You approve each invoice separately, from your wallet balance or by submitting a payment that Scholaris confirms. Accepting these terms does not permit an automatic charge or renewal. If the amount is wrong, ask for an updated invoice before you pay.',
    'This website does not ask for card details. Never send card details, banking PINs or verification codes by message. Report unexpected charges promptly.',
  ],
  [
    'Rescheduling a lesson',
    'A learner or guardian may request one reschedule per calendar month from the Bookings page. Ask at least 24 hours before the lesson when you can. Unused months do not carry forward.',
    'The tutor offers available slots. The original appointment remains in place until you choose a replacement and it is confirmed in your account. If no slot works, contact support before the original start time to review the available options.',
    'If the tutor requests a change, you choose whether a proposed time suits you. A tutor-initiated change does not use your monthly rescheduling request.',
  ],
  [
    'Cancellations, missed lessons and refunds',
    'Cancel from the Bookings page. Removing a calendar entry or sending a WhatsApp message is not a cancellation notice. With at least 24 hours’ notice, the usual remedy is a reschedule rather than a cash refund.',
    'A lesson that a learner cancels with less than 24 hours’ notice, or misses, may count as used unless Scholaris approves an exception.',
    'If a tutor misses a class, a lesson is not delivered or a payment is duplicated, contact support with the booking reference and payment date. Request a replacement, credit or refund as appropriate. Any applicable statutory remedies remain available.',
  ],
  [
    'Online and home lesson safety',
    'Use agreed meeting links and locations. Do not forward private links, disclose another person’s contact details or record, photograph or publish a lesson without prior permission from everyone involved and a guardian for any minor.',
    'For home tutoring, an adult responsible for a minor must be present. Hold the lesson in an appropriate shared space. The tutor checks in with a photo at the door, and you confirm that they have arrived. Keep communications with children within guardian-approved channels.',
    'If a session feels unsafe, end it and report the concern. Contact local emergency services if anyone is in immediate danger.',
  ],
  [
    'Tutor responsibilities and academic integrity',
    'Tutors must accurately describe qualifications, experience, rates and availability, cooperate with checks, maintain professional boundaries and protect learner information. Applying does not guarantee acceptance, referrals or income.',
    'Tutors may explain concepts, provide practice and give feedback. Learners must produce their own assessed work. Do not request or provide impersonation, exam answers, fabricated results or work to submit as the learner’s own. Follow the relevant school and examination rules.',
    'Progress depends on many factors. A tutoring arrangement does not guarantee a grade, test score, admission or scholarship.',
  ],
  [
    'Content, resources and acceptable use',
    'Use materials only as permitted by their creators. Unless a separate licence allows it, do not redistribute, resell or publish lesson resources, recordings, profiles or Scholaris branding. Share only material you have permission to use.',
    'Do not harass others, misrepresent your identity, collect profiles for unsolicited contact, compromise accounts or interfere with the service. Third-party websites linked from Scholaris have their own terms and privacy practices.',
  ],
  [
    'Service interruptions and account restrictions',
    'If a technical issue interrupts a lesson, tell the tutor and support promptly. Note when the disruption began and how much teaching time was lost so the parties can discuss a practical remedy.',
    'Scholaris may restrict access to investigate suspected fraud, unsafe conduct or misuse. You can request a review through Contact. Nothing in these terms removes responsibility or consumer protections that cannot lawfully be excluded.',
  ],
  [
    'Complaints, changes and your rights',
    'For help, use Contact and include the relevant booking reference, date, issue and preferred resolution. Leave out passwords, card details and personal documents. You may also use the remedies available through the competent consumer authority or court.',
    'We publish revisions with an effective date. Review the current version before signing in. An update does not by itself change the price or cancellation terms of an existing booking. Applicable mandatory consumer and privacy rights remain unaffected.',
  ],
];

export default function TermsPage() {
  return (
    <PublicPage>
      <section>
        <p className="public-eyebrow">Scholaris by Simplified Learning</p>
        <h1>Terms and Conditions</h1>
        <p>
          Before you sign in, review how tutor search, lessons and payments work. A parent or legal guardian must accept
          these terms for students under 18.
        </p>
        <p className="public-note">Effective 2 January 2027</p>
      </section>
      {TERMS.map(([title, ...paragraphs]) => (
        <section key={title}>
          <h2>{title}</h2>
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </section>
      ))}
      <section>
        <p>
          <Link to="/privacy">Privacy Notice</Link> · <Link to="/cookies">Cookie settings</Link> ·{' '}
          <Link to="/contact">Contact us</Link>
        </p>
      </section>
    </PublicPage>
  );
}
