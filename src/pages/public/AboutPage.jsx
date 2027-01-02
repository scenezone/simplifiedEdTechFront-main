import { Link } from 'react-router-dom';
import PublicPage from './PublicPage';

const SERVICES = [
  ['School tutoring', 'One-to-one lessons for Grades 1–12 across IB, IGCSE, CBSE, ICSE, AP and other curricula.'],
  ['Early learning', 'Play-based activities for children under three and preschoolers, including phonics and early numeracy.'],
  ['Exam preparation', 'Practise IELTS speaking, build PTE fluency or work through SAT maths with a specialist.'],
  ['College counselling', 'Explore courses, shortlist universities and plan your applications with a counsellor.'],
  ['Projects & assignments', 'Get feedback on research, planning and writing while keeping the work your own.'],
  ['Hobbies & skills', 'Explore music, art, languages and coding with an instructor who shares your interests.'],
];

const STEPS = [
  ['Tell us what you need', 'Share your grade, subject, curriculum and preferred schedule.'],
  ['Choose your format', 'Meet online or choose a home tutor.'],
  ['Confirm your lesson', 'Confirm the tutor, timing and fees before starting.'],
];

const QUESTIONS = [
  ['Can I choose online or home tutoring?', 'Yes. Home visits depend on local tutor availability.'],
  ['How much does tutoring cost?', 'Fees depend on the tutor, subject and format. Contact us if you would like a quote.'],
  [
    'How are users verified?',
    'We vet tutors for identity, teaching quality and safety. Students and guardians are also verified to support trust on both sides.',
  ],
];

export default function AboutPage() {
  return (
    <PublicPage>
      <section>
        <p className="public-eyebrow">About us</p>
        <h1>Born in Delhi. Built for the world.</h1>
        <p>
          In 2015, Simplified Learning began matching families with tutors in Delhi. We made each introduction by hand,
          taking time to understand how each student learned.
        </p>
        <p>
          Scholaris brings that personal approach to an on-demand tutoring app for families around the world. Find a
          teacher who knows your curriculum and fits your schedule, online or at home.
        </p>
        <p>
          We vet every tutor for teaching quality, identity and safety. We also verify learners and guardians so both
          sides can feel confident.
        </p>
      </section>

      <section>
        <h2>Learning with Scholaris</h2>
        <div className="public-grid">
          {SERVICES.map(([title, text]) => (
            <div className="public-card" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="public-note">
          Services are coming in phases. <Link to="/contact">Contact us</Link> to ask about availability.
        </p>
      </section>

      <section>
        <h2>How it works</h2>
        <ol className="public-grid public-steps">
          {STEPS.map(([title, text]) => (
            <li className="public-card" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Common questions</h2>
        <dl className="public-faq">
          {QUESTIONS.map(([question, answer]) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PublicPage>
  );
}
