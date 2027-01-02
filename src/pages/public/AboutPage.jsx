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
];

export default function AboutPage() {
  return (
    <PublicPage>
      <section>
        <p className="public-eyebrow">About us</p>
        <h1>Born in Delhi. Built for the world.</h1>
        <h2>A personal approach to finding a teacher</h2>
        <p>
          Simplified Learning began in Delhi in 2015. We spoke with families, learnt what each student needed and
          matched them with tutors by hand. Scholaris brings that same attention to an online search for one-to-one
          lessons, at home or online.
        </p>
        <h2>Learning that fits your family</h2>
        <p>
          Our main focus is Grades 1–12, including IB, IGCSE, CBSE, ICSE and AP. Tell us the subject, curriculum, lesson
          format and times that work for you. We use those details to look for a suitable tutor.
        </p>
        <p>
          We are introducing early learning, IELTS, PTE and SAT preparation, college counselling, project guidance, hobby
          classes and teaching resources in phases.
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
