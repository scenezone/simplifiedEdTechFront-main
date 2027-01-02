import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { money } from '../../utils/format';
import { mediaUrl } from '../../utils/mediaUrl';
import './TutorGlobe.css';

const SPIN = 0.16; // radians per second
const START_PITCH = -0.3;
const MAX_PITCH = 0.75;
const CAMERA = 3.4; // distance in globe radii; smaller = stronger perspective
const HIT_RADIUS = 58; // px around a tutor that counts as hovering over them
const SETTLE_MS = 110; // the mouse must rest this long before switching, so the card can be reached
const CLOSE_MS = 350;
const NARROW = 520; // below this stage width the card sits under the globe

const MIN_POINTS = 14; // fewer tutors than this and the subjects they teach fill in the globe

const CARD_SUBJECTS = 6;

const MODE_LABEL = { online: 'Online', offline: 'In person', both: 'Online and in person' };

/** Evenly spread n points over a unit sphere (Fibonacci lattice). */
function spherePoints(n) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r];
  });
}

/** Globe points: every tutor, then (while there are few tutors) the subjects they teach, in turn. */
function buildNodes(tutors) {
  const faces = tutors.map((tutor) => ({ key: tutor.id, tutor }));
  const subjects = [];
  const longest = Math.max(0, ...tutors.map((t) => t.subjects.length));
  for (let i = 0; i < longest; i += 1) {
    tutors.forEach((tutor) => {
      if (tutor.subjects[i]) subjects.push({ key: `${tutor.id}-${i}`, tutor, subject: tutor.subjects[i] });
    });
  }
  const extra = subjects.slice(0, Math.max(0, MIN_POINTS - faces.length));
  if (!extra.length) return faces;
  // Spread the faces out among the subjects instead of bunching them at the top of the globe.
  const gap = (faces.length + extra.length) / faces.length;
  faces.forEach((face, i) => extra.splice(Math.round(gap * (i + 0.5)), 0, face));
  return extra;
}

/** Meridians and parallels as polylines on the unit sphere. */
function gridLines() {
  const lines = [];
  const step = Math.PI / 24;
  for (let lon = 0; lon < Math.PI * 2 - 0.01; lon += Math.PI / 6) {
    const line = [];
    for (let k = -12; k <= 12; k += 1) {
      const lat = k * step;
      line.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
    }
    lines.push(line);
  }
  for (let lat = -Math.PI / 3; lat < Math.PI / 2 - 0.01; lat += Math.PI / 6) {
    const line = [];
    for (let k = 0; k <= 48; k += 1) {
      const lon = k * step;
      line.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
    }
    lines.push(line);
  }
  return lines;
}

const GRID = gridLines();

/** Turn a sphere point by yaw and pitch and project it. z > 0 faces the viewer. */
function project([x, y, z], view) {
  const x1 = x * view.cosYaw + z * view.sinYaw;
  const z1 = z * view.cosYaw - x * view.sinYaw;
  const y2 = y * view.cosPitch - z1 * view.sinPitch;
  const z2 = y * view.sinPitch + z1 * view.cosPitch;
  const k = (view.radius * CAMERA) / (CAMERA - z2);
  return [view.cx + x1 * k, view.cy + y2 * k, z2];
}

function drawGlobe(ctx, view, width, height) {
  ctx.clearRect(0, 0, width, height);
  // Outline of a sphere seen with perspective.
  const edge = (view.radius * CAMERA) / Math.sqrt(CAMERA * CAMERA - 1);
  const body = ctx.createRadialGradient(
    view.cx - edge * 0.35,
    view.cy - edge * 0.4,
    edge * 0.1,
    view.cx,
    view.cy,
    edge
  );
  body.addColorStop(0, 'rgba(168, 139, 74, 0.26)');
  body.addColorStop(0.55, 'rgba(89, 73, 44, 0.16)');
  body.addColorStop(1, 'rgba(11, 13, 16, 0.5)');
  ctx.beginPath();
  ctx.arc(view.cx, view.cy, edge, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = 'rgba(196, 173, 120, 0.5)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  const front = new Path2D();
  const back = new Path2D();
  GRID.forEach((line) => {
    let prev = project(line[0], view);
    for (let i = 1; i < line.length; i += 1) {
      const next = project(line[i], view);
      const path = prev[2] + next[2] > 0 ? front : back;
      path.moveTo(prev[0], prev[1]);
      path.lineTo(next[0], next[1]);
      prev = next;
    }
  });
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(168, 139, 74, 0.1)';
  ctx.stroke(back);
  ctx.strokeStyle = 'rgba(168, 139, 74, 0.34)';
  ctx.stroke(front);
}

/** Shortest signed turn from one angle to another. */
function turn(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

/** The first few subjects, then how many more, so a long list does not swamp the card. */
function listSubjects(names) {
  const more = names.length - CARD_SUBJECTS;
  return names.slice(0, CARD_SUBJECTS).join(', ') + (more > 0 ? ` and ${more} more` : '');
}

const nameOf = (tutor) => tutor.name || tutor.refCode;

const clamp = (v, min, max) => Math.max(min, Math.min(Math.max(min, max), v));

const years = (n) => `${n} year${n === 1 ? '' : 's'}`;

function Avatar({ tutor, size }) {
  const [broken, setBroken] = useState(false);
  const src = mediaUrl(tutor.avatar);
  return (
    <span className="globe-avatar">
      {src && !broken ? (
        <img src={src} alt="" draggable="false" onError={() => setBroken(true)} />
      ) : (
        <Icon name="user" size={size} />
      )}
    </span>
  );
}

function TutorCard({ tutor }) {
  const facts = [
    ['book-open', listSubjects(tutor.subjects)],
    ['award', tutor.experienceYears > 0 && `${years(tutor.experienceYears)} of experience`],
    ['video', MODE_LABEL[tutor.teachingMode]],
    ['message-square', tutor.languages.join(', ')],
    ['map-pin', [tutor.city, tutor.country].filter(Boolean).join(', ')],
  ].filter(([, text]) => text);
  return (
    <>
      <div className="globe-card-head">
        <Avatar tutor={tutor} size={26} />
        <div>
          <h3>{nameOf(tutor)}</h3>
          {tutor.verified ? (
            <span className="globe-verified">
              <Icon name="shield-check" size={14} /> Verified tutor
            </span>
          ) : (
            <span className="globe-ref">{tutor.refCode}</span>
          )}
        </div>
      </div>
      <ul className="globe-facts">
        {facts.map(([icon, text]) => (
          <li key={icon}>
            <Icon name={icon} size={15} /> <span>{text}</span>
          </li>
        ))}
      </ul>
      <div className="globe-card-foot">
        <span>
          {tutor.ratingCount > 0 ? (
            <span className="globe-rating">
              <Icon name="star" size={14} /> {tutor.ratingAvg.toFixed(1)} ({tutor.ratingCount})
            </span>
          ) : null}
          {tutor.rateFrom > 0 ? (
            <span>
              From <strong>{money(tutor.rateFrom, tutor.currency)}</strong>/hour
            </span>
          ) : null}
        </span>
        <Link to="/login" state={{ from: { pathname: `/student/tutors/${tutor.id}` } }}>
          View profile
        </Link>
      </div>
    </>
  );
}

/**
 * A turning globe with a tutor at each point. Hover, tap or focus a tutor to stop the globe and
 * see their card; drag to turn it. Tutors are real buttons placed over a canvas that draws the sphere.
 */
export default function TutorGlobe({ tutors }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const cardRef = useRef(null);
  const nodeRefs = useRef([]);
  const nodes = useMemo(() => buildNodes(tutors), [tutors]);
  const points = useMemo(() => spherePoints(nodes.length), [nodes.length]);
  const [active, setActive] = useState(null);
  const [tabStop, setTabStop] = useState(0);
  // Everything that changes per frame lives here, not in React state.
  const motion = useRef({
    yaw: 0,
    pitch: START_PITCH,
    goal: null,
    active: null,
    pinned: false,
    pointer: null,
    movedAt: 0,
    hitAt: 0,
    overCard: false,
    drag: null,
    dragged: false,
  });

  const show = useCallback((index, pinned = false) => {
    const m = motion.current;
    m.pinned = index != null && pinned;
    if (index == null) m.overCard = false;
    if (m.active === index) return;
    m.active = index;
    setActive(index);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const m = motion.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;

    const placeCard = (x, y) => {
      const card = cardRef.current;
      if (!card) return;
      if (width < NARROW) {
        card.style.transform = '';
        return;
      }
      const box = stage.getBoundingClientRect();
      const w = card.offsetWidth;
      const gap = 40;
      const fitsRight = box.left + x + gap + w < document.documentElement.clientWidth - 12;
      const left = fitsRight ? x + gap : Math.max(12 - box.left, x - gap - w);
      const top = clamp(y - card.offsetHeight / 2, 0, height - card.offsetHeight);
      card.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    };

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (m.goal) {
        const ease = reduced.matches ? 1 : Math.min(1, dt * 7);
        const dYaw = turn(m.yaw, m.goal.yaw);
        const dPitch = m.goal.pitch - m.pitch;
        m.yaw += dYaw * ease;
        m.pitch += dPitch * ease;
        if (Math.abs(dYaw) + Math.abs(dPitch) < 0.002) m.goal = null;
      } else if (m.active == null && !m.drag && !reduced.matches) {
        m.yaw += SPIN * dt;
      }

      const view = {
        cx: width / 2,
        cy: height / 2,
        radius: Math.min(width, height) * 0.4,
        cosYaw: Math.cos(m.yaw),
        sinYaw: Math.sin(m.yaw),
        cosPitch: Math.cos(m.pitch),
        sinPitch: Math.sin(m.pitch),
      };
      drawGlobe(ctx, view, width, height);

      let hit = null;
      let hitDistance = HIT_RADIUS;
      points.forEach((point, i) => {
        const node = nodeRefs.current[i];
        if (!node) return;
        const [x, y, z] = project(point, view);
        const near = (z + 1) / 2;
        node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${(0.55 + near * 0.5).toFixed(3)})`;
        node.style.opacity = (z > 0 ? 0.4 + near * 0.6 : 0.1 + near * 0.6).toFixed(3);
        node.classList.toggle('is-far', z <= 0);
        node.style.zIndex = String(Math.round(near * 100));
        node.style.pointerEvents = z > 0 ? 'auto' : 'none';
        if (m.pointer && z > 0) {
          const distance = Math.hypot(x - m.pointer.x, y - m.pointer.y);
          if (distance < hitDistance) {
            hit = i;
            hitDistance = distance;
          }
        }
        if (i === m.active) placeCard(x, y);
      });

      // Mouse hover: open at once, switch only when the mouse settles, close after a short grace.
      if (m.drag) return;
      if (m.overCard || hit === m.active) m.hitAt = now;
      if (!m.overCard && hit != null && hit !== m.active) {
        if (m.active == null || now - m.movedAt > SETTLE_MS) show(hit);
      } else if (!m.pinned && m.active != null && now - m.hitAt > CLOSE_MS) {
        show(null);
      }
    };

    const resize = new ResizeObserver(() => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    });
    resize.observe(stage);

    // No work while the globe is scrolled out of view.
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    visible.observe(stage);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visible.disconnect();
    };
  }, [points, show]);

  // A tapped or clicked card stays open until the visitor presses elsewhere or hits Escape.
  useEffect(() => {
    if (active == null) return undefined;
    const onDown = (e) => {
      if (!stageRef.current?.contains(e.target) && !cardRef.current?.contains(e.target)) show(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') show(null);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [active, show]);

  const onPointerDown = (e) => {
    const m = motion.current;
    m.dragged = false;
    if (e.button !== 0) return;
    m.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: m.yaw, pitch: m.pitch, moving: false };
  };

  const onPointerMove = (e) => {
    const m = motion.current;
    if (e.pointerType === 'mouse') {
      const box = stageRef.current.getBoundingClientRect();
      m.pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
      m.movedAt = performance.now();
    }
    const d = m.drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moving) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moving = true;
      m.dragged = true;
      m.goal = null;
      show(null);
      stageRef.current.setPointerCapture(e.pointerId);
    }
    const radius = stageRef.current.clientHeight * 0.4;
    m.yaw = d.yaw + dx / radius;
    // Up and down stays with page scrolling on touch screens.
    if (e.pointerType === 'mouse') m.pitch = clamp(d.pitch - dy / radius, -MAX_PITCH, MAX_PITCH);
  };

  const endDrag = () => {
    motion.current.drag = null;
    // Cleared after the click that follows a drag, so that click does not open a card.
    setTimeout(() => {
      motion.current.dragged = false;
    });
  };

  const focusTutor = (i) => {
    const [x, y, z] = points[i];
    motion.current.goal = {
      yaw: Math.atan2(-x, z),
      pitch: clamp(Math.asin(y), -MAX_PITCH, MAX_PITCH),
    };
    setTabStop(i);
    show(i, true);
  };

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step || !nodes.length) return;
    e.preventDefault();
    nodeRefs.current[(tabStop + step + nodes.length) % nodes.length]?.focus({ preventScroll: true });
  };

  // Tabbing past the globe closes the card; tabbing into the card does not.
  const onBlur = (e) => {
    const to = e.relatedTarget;
    if (to && !stageRef.current.contains(to) && !cardRef.current?.contains(to)) show(null);
  };

  const tutor = active == null ? null : nodes[active].tutor;

  return (
    <div className="globe" onBlur={onBlur}>
      <div
        ref={stageRef}
        className="globe-stage"
        role="group"
        aria-label="Our tutors. Use the arrow keys to move between tutors."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          motion.current.pointer = null;
          if (!motion.current.drag?.moving) endDrag();
        }}
        onClick={(e) => {
          if (!motion.current.dragged && e.target === canvasRef.current) show(null);
        }}
        onKeyDown={onKeyDown}
      >
        <canvas ref={canvasRef} aria-hidden="true" />
        {nodes.map(({ key, tutor: t, subject }, i) => (
          <button
            key={key}
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
            type="button"
            className={`globe-node${subject ? ' is-subject' : ''}${i === active ? ' is-active' : ''}`}
            tabIndex={i === tabStop ? 0 : -1}
            aria-label={subject ? `${subject}, taught by ${nameOf(t)}` : `Tutor ${nameOf(t)}`}
            aria-expanded={i === active}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) focusTutor(i);
            }}
            onClick={() => {
              if (!motion.current.dragged) show(i, true);
            }}
          >
            {subject ? null : <Avatar tutor={t} size={22} />}
            <span className="globe-label">{subject || nameOf(t)}</span>
          </button>
        ))}
      </div>
      <div className="globe-card-slot">
        {tutor ? (
          <article
            ref={cardRef}
            className="globe-card"
            onPointerEnter={() => {
              motion.current.overCard = true;
            }}
            onPointerLeave={() => {
              motion.current.overCard = false;
            }}
          >
            <TutorCard tutor={tutor} />
          </article>
        ) : null}
        {tutors.length ? (
          <p className="globe-hint">
            <span className="globe-hint-mouse">Hover over a tutor or subject to see who teaches it. Drag to turn the globe.</span>
            <span className="globe-hint-touch">Tap a tutor or subject to see who teaches it. Swipe to turn the globe.</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
