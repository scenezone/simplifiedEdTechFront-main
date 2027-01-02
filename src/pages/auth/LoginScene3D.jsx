import { useEffect, useRef } from 'react';
import { Icon } from '../../components/Icon';
import './LoginScene3D.css';

const FACES = ['graduation-cap', 'atom', 'book-open', 'flask', 'globe', 'trophy'];
const SUBJECTS = ['Maths', 'Physics', 'Chemistry', 'Biology', 'English', 'Economics'];

function Cube({ className = '', faces }) {
  return (
    <div className={`scene3d-cube ${className}`}>
      {FACES.map((icon, i) => (
        <span key={icon} className={`scene3d-face scene3d-face-${i + 1}`}>
          {faces ? <Icon name={icon} size={30} /> : null}
        </span>
      ))}
    </div>
  );
}

/** Decorative 3D scene (CSS only): a turning cube with subjects orbiting it. Tilts with the mouse. */
export default function LoginScene3D() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--tilt-y', `${((e.clientX / window.innerWidth - 0.5) * 24).toFixed(1)}deg`);
        el.style.setProperty('--tilt-x', `${((0.5 - e.clientY / window.innerHeight) * 14).toFixed(1)}deg`);
      });
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="scene3d" ref={ref} aria-hidden="true">
      <div className="scene3d-stage">
        <span className="scene3d-ring" />
        <span className="scene3d-ring scene3d-ring-inner" />
        <div className="scene3d-float">
          <Cube className="scene3d-cube-main" faces />
        </div>
        <Cube className="scene3d-cube-mini scene3d-cube-a" />
        <Cube className="scene3d-cube-mini scene3d-cube-b" />
        <div className="scene3d-orbit">
          {SUBJECTS.map((subject, i) => (
            <div key={subject} className="scene3d-slot" style={{ '--i': i }}>
              <div className="scene3d-upright">
                <span className="scene3d-chip">{subject}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
