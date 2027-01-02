import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listShowcaseTutors } from '../../api';
import BusinessFooter from '../../components/BusinessFooter';
import { Icon } from '../../components/Icon';
import PublicHeader, { afterLogin } from './PublicHeader';
import TutorGlobe from './TutorGlobe';
import './HomePage.css';

// Only what people can already do on the site after signing in.
const SERVICES = [
  ['graduation-cap', 'One-to-one tutoring', 'Book a learning session with an expert tutor, online or in person.'],
  ['book-open', 'Study resources', 'Explore educational resources for your subjects.'],
  ['layers', 'Courses and projects', 'Go further with tutor-led courses and project work.'],
  ['trending-up', 'Progress tracking', 'Students and parents follow homework and progress in one place.'],
];

/** Public home page. Always dark and gold, as the Scholaris brand guide sets out for the landing page. */
export default function HomePage() {
  const [tutors, setTutors] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    listShowcaseTutors()
      .then((list) => alive && setTutors(list || []))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="home-page">
      <div className="home-wrap">
        <PublicHeader themePicker={false} />

        <main>
          <section className="home-hero">
            <div className="home-hero-text">
              <h1>Learn anything. Anytime. Anywhere.</h1>
              <p>
                Connect with an expert tutor who knows your curriculum and fits your schedule, online or in person.
              </p>
              <div className="home-actions">
                <Link className="pub-btn pub-btn-primary" to="/login" state={afterLogin('/student/tutors')}>
                  <Icon name="search" size={20} /> Find a tutor
                </Link>
                <Link className="pub-btn pub-btn-outline" to="/login" state={afterLogin('/student/resources')}>
                  <Icon name="book-open" size={20} /> Explore resources
                </Link>
              </div>
            </div>
            <div className="home-hero-globe">
              <TutorGlobe tutors={tutors || []} />
              {failed || tutors?.length === 0 ? (
                <p className="home-globe-note" role="status">
                  {failed
                    ? 'We couldn’t load tutor profiles just now. Please refresh the page to try again.'
                    : 'Tutor profiles will appear here soon.'}
                </p>
              ) : null}
            </div>
          </section>

          <section aria-labelledby="home-services">
            <h2 id="home-services">What you can do with Scholaris</h2>
            <div className="home-services">
              {SERVICES.map(([icon, title, text]) => (
                <div key={title} className="home-service">
                  <Icon name={icon} size={24} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>
        </main>

        <BusinessFooter />
      </div>
    </div>
  );
}
