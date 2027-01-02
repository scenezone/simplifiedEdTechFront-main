import { useEffect, useId, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { homePathFor, pathBelongsToRole, useAuth } from '../../context/AuthContext';
import { ErpButton, ErpThemePicker } from '../../components/erp';
import { Icon } from '../../components/Icon';
import { errorMessage } from '../../utils/errors';
import { getAuthConfig } from '../../api';
import BusinessFooter from '../../components/BusinessFooter';
import { BUSINESS } from '../../config/business';
import './LoginPage.css';
import LoginScene3D from './LoginScene3D';

const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'tutor', label: 'Tutor' },
  { id: 'parent', label: 'Parent' },
  { id: 'admin', label: 'Admin' },
];

const VALUE_POINTS = [
  { icon: 'graduation-cap', text: 'Expert tutors for IB, AP, A-Level and more, online or in person.' },
  { icon: 'calendar', text: 'Bookings, homework and progress in one calm, shared timeline.' },
  { icon: 'shield-check', text: 'Transparent payments and wallets for students and parents.' },
];

const PHONE_RE = /^\+?\d{8,15}$/;
const cleanPhone = (v) => v.replace(/[\s()-]/g, '');

/** A plain 401 / expired-token reason is routine — show it calmly, not as an error. */
const ROUTINE_REASON = /session (has )?expired|sign in again|jwt|token|unauthori[sz]ed/i;
const BLOCKED_REASON = /blocked|suspended|inactive/i;

function RoleChips({ role, onChange, labelId, options = ROLES }) {
  return (
    <div
      className="role-chips"
      role="group"
      aria-labelledby={labelId}
      style={{ '--chips': options.length }}
    >
      {options.map((r) => (
        <button
          key={r.id}
          type="button"
          aria-pressed={role === r.id}
          className={`role-chip ${role === r.id ? 'active' : ''}`}
          onClick={() => onChange(r.id)}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

function Banner({ tone, icon, children, role }) {
  return (
    <div className={`erp-banner erp-banner-${tone} login-banner`} role={role}>
      <span className="erp-banner-icon">
        <Icon name={icon} size={16} />
      </span>
      <div className="erp-banner-body">{children}</div>
    </div>
  );
}

const GIS_SRC = 'https://accounts.google.com/gsi/client';
let gisPromise = null;

function loadGis() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (!gisPromise) {
    gisPromise = new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = GIS_SRC;
      el.async = true;
      el.defer = true;
      el.onload = () => resolve(window.google);
      el.onerror = () => {
        gisPromise = null;
        reject(new Error('Could not load Google sign-in'));
      };
      document.head.appendChild(el);
    });
  }
  return gisPromise;
}

/** Google Identity Services button; hands the signed ID token (credential) to onCredential. */
function GoogleSignInButton({ clientId, onCredential, onError, disabled }) {
  const ref = useRef(null);
  const cb = useRef(onCredential);
  const errCb = useRef(onError);
  useEffect(() => {
    cb.current = onCredential;
    errCb.current = onError;
  });

  useEffect(() => {
    let cancelled = false;
    loadGis()
      .then((google) => {
        if (cancelled || !ref.current || !google?.accounts?.id) return;
        google.accounts.id.initialize({
          client_id: clientId,
          callback: (res) => res?.credential && cb.current(res.credential),
          ux_mode: 'popup',
        });
        ref.current.innerHTML = '';
        google.accounts.id.renderButton(ref.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          width: Math.min(400, ref.current.offsetWidth || 320),
        });
      })
      .catch((e) => errCb.current?.(e));
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  return (
    <div
      ref={ref}
      className={`login-gis${disabled ? ' is-disabled' : ''}`}
      aria-label="Continue with Google"
      aria-busy={disabled || undefined}
    />
  );
}

const SIGNUP_ROLES = ROLES.filter((r) => r.id !== 'admin');
const RESEND_SECONDS = 30;
const DEMO_CODE = import.meta.env.DEV ? '123456' : '';

function PasswordInput({ id, value, onChange, autoComplete, placeholder, describedBy }) {
  const [show, setShow] = useState(false);
  return (
    <div className="login-password">
      <input
        id={id}
        className="erp-input"
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-describedby={describedBy}
        maxLength={72}
        required
      />
      <button
        type="button"
        className="login-password-toggle"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-pressed={show}
      >
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', '12345678', '123456789', '1234567890', '87654321', 'qwerty123',
  'qwertyuiop', 'iloveyou', 'abc12345', 'abcd1234', 'admin123', 'welcome1', 'welcome123', 'letmein1',
  'scholaris', 'scholaris123', 'simplified', '11111111', '00000000', 'india123', 'asdfghjkl',
]);

/** Rough guide only (the server just needs 8+ characters): 1 weak, 2 moderate, 3 strong. */
function passwordStrength(pw, { phone = '', name = '' } = {}) {
  if (!pw) return null;
  const lower = pw.toLowerCase();
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(pw)).length;
  const digits = String(phone).replace(/\D/g, '').slice(-10);
  const firstName = String(name).trim().split(/\s+/)[0]?.toLowerCase() || '';
  const sequence = '01234567890abcdefghijklmnopqrstuvwxyzqwertyuiopasdfghjkl';
  const guessable =
    COMMON_PASSWORDS.has(lower) ||
    /^(.)\1+$/.test(pw) ||
    (lower.length >= 6 && sequence.includes(lower)) ||
    (digits.length >= 6 && pw.includes(digits.slice(-6))) ||
    (firstName.length >= 3 && lower.includes(firstName));

  if (pw.length < 8) return { level: 1, label: 'Weak', tip: 'Use at least 8 characters.' };
  if (guessable) return { level: 1, label: 'Weak', tip: 'Easy to guess. Avoid common words, your name or phone number.' };
  if (kinds === 1 && pw.length < 14) return { level: 1, label: 'Weak', tip: 'Mix letters with numbers or symbols.' };
  if ((pw.length >= 12 && kinds >= 3) || (pw.length >= 10 && kinds === 4) || pw.length >= 16) {
    return { level: 3, label: 'Strong', tip: 'Great, this is a strong password.' };
  }
  const missing = [];
  if (!/[A-Z]/.test(pw)) missing.push('a capital letter');
  if (!/\d/.test(pw)) missing.push('a number');
  if (!/[^A-Za-z0-9]/.test(pw)) missing.push('a symbol (like @ or #)');
  const tip = missing.length
    ? `Add ${missing.slice(0, 2).join(' and ')}${pw.length < 12 ? ', or make it 12+ characters' : ''}.`
    : 'Make it 12 or more characters to be strong.';
  return { level: 2, label: 'Moderate', tip };
}

function PasswordStrength({ id, password, phone, name }) {
  const s = passwordStrength(password, { phone, name });
  if (!s) {
    return (
      <small id={id} className="erp-field-help">
        At least 8 characters. Don’t reuse a password from another site.
      </small>
    );
  }
  return (
    <div id={id} className={`pw-strength pw-strength-${s.level}`} aria-live="polite">
      <div className="pw-strength-bar" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <small className="pw-strength-text">
        <strong>{s.label}</strong> · {s.tip}
      </small>
    </div>
  );
}

function PhoneField({ ids, phone, setPhone, phoneError, onBlur }) {
  return (
    <div className="field">
      <label className="erp-label" htmlFor={`${ids}-phone`}>
        Phone number
      </label>
      <div className={`login-phone${phoneError ? ' is-invalid' : ''}`}>
        <span className="login-phone-prefix" aria-hidden="true">
          <Icon name="phone" size={16} />
        </span>
        <input
          id={`${ids}-phone`}
          className="erp-input"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onBlur={onBlur}
          placeholder="+91 98765 43210"
          inputMode="tel"
          autoComplete="tel"
          aria-invalid={!!phoneError}
          aria-describedby={phoneError ? `${ids}-phone-err` : `${ids}-phone-help`}
          required
        />
      </div>
      {phoneError ? (
        <small id={`${ids}-phone-err`} className="erp-field-error">
          {phoneError}
        </small>
      ) : (
        <small id={`${ids}-phone-help`} className="erp-field-help">
          Use the same number every time, e.g. 98765 43210 or +91 98765 43210.
        </small>
      )}
    </div>
  );
}

const HEADINGS = {
  signin: ['Sign in', 'Use your phone number and password.'],
  otp: ['Sign in with OTP', 'We’ll text a one-time code to your phone.'],
  signup: ['Create your account', 'We’ll text a code to verify your phone number.'],
  reset: ['Reset your password', 'We’ll text a code to your registered phone number.'],
};

export default function LoginPage() {
  const { user, loading, sendOtp, login, signup, loginPassword, resetPassword, loginGoogle, loginGoogleToken } =
    useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const reason = searchParams.get('reason') || '';
  const ids = useId();
  // signin = phone + password · otp = phone + texted code · signup = new account · reset = forgot password
  const [mode, setMode] = useState(searchParams.get('mode') === 'signup' ? 'signup' : 'signin');
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [otp, setOtp] = useState(DEMO_CODE);
  const [role, setRole] = useState(searchParams.get('role') === 'tutor' ? 'tutor' : 'student');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [codeBySms, setCodeBySms] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  // null until /auth/config answers; Google UI stays hidden until then (and when disabled).
  const [authCfg, setAuthCfg] = useState(null);

  useEffect(() => {
    let alive = true;
    getAuthConfig()
      .then((cfg) => alive && setAuthCfg(cfg || { googleEnabled: false }))
      .catch(() => alive && setAuthCfg({ googleEnabled: false }));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const googleReal = Boolean(authCfg?.googleEnabled && authCfg?.googleClientId);
  const googleDemo = Boolean(authCfg?.googleEnabled && authCfg?.demo && !authCfg?.googleClientId);

  const phoneValid = PHONE_RE.test(cleanPhone(phone));
  const phoneError =
    phoneTouched && phone && !phoneValid
      ? 'Enter 8–15 digits, with an optional leading + and country code.'
      : '';
  const routineReason = reason && ROUTINE_REASON.test(reason) && !BLOCKED_REASON.test(reason);
  const purpose = mode === 'otp' ? 'login' : mode;

  if (!loading && user) {
    const from = location.state?.from;
    const fromPath = from ? `${from.pathname || ''}${from.search || ''}` : '';
    const target = pathBelongsToRole(fromPath, user.role) ? fromPath : homePathFor(user.role);
    return <Navigate to={target} replace />;
  }

  const clearMessages = () => {
    setError('');
    setHint('');
  };

  const switchMode = (next) => {
    setMode(next);
    setStep(1);
    setOtp(DEMO_CODE);
    setPassword('');
    setConfirm('');
    setResendIn(0);
    setGoogleOpen(false);
    clearMessages();
    if (next === 'signup' && role === 'admin') setRole('student');
  };

  const handleError = (err) => {
    const match = err?.status === 409 && /already registered as (\w+)/i.exec(err.message || '');
    if (match && ROLES.some((r) => r.id === match[1].toLowerCase())) {
      const existing = match[1].toLowerCase();
      setRole(existing);
      setError('');
      setHint(
        `This account is already registered as a ${existing}. We've selected ${existing} for you — continue to sign in.`
      );
      return;
    }
    setHint('');
    setError(errorMessage(err));
  };

  const run = async (fn) => {
    clearMessages();
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const checkNewPassword = () => {
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirm) return 'The two passwords do not match.';
    return '';
  };

  const requestCode = (e) => {
    e?.preventDefault();
    setPhoneTouched(true);
    if (!phoneValid) return;
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }
    // Sign-up asks for the password up front, so check it before spending an SMS.
    const pwProblem = mode === 'signup' ? checkNewPassword() : '';
    if (pwProblem) {
      setError(pwProblem);
      return;
    }
    run(async () => {
      const data = await sendOtp(cleanPhone(phone), purpose, mode === 'signup' ? name.trim() : '');
      setCodeBySms(Boolean(data?.sms));
      setOtp(data?.sms ? '' : DEMO_CODE);
      setStep(2);
      setResendIn(data?.sms ? RESEND_SECONDS : 0);
    });
  };

  const onPasswordLogin = (e) => {
    e.preventDefault();
    setPhoneTouched(true);
    if (!phoneValid || !password) return;
    run(() => loginPassword({ phone: cleanPhone(phone), password, role }));
  };

  const onVerifyCode = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit code.');
      return;
    }
    if (mode === 'otp') {
      run(() => login({ phone: cleanPhone(phone), otp, role, name }));
      return;
    }
    const problem = checkNewPassword();
    if (problem) {
      setError(problem);
      return;
    }
    if (mode === 'signup') {
      run(() => signup({ phone: cleanPhone(phone), otp, role, name: name.trim(), password }));
    } else {
      run(() => resetPassword({ phone: cleanPhone(phone), otp, password }));
    }
  };

  const onGoogleCredential = (credential) => run(() => loginGoogleToken({ credential, role, name }));

  const onGoogle = (e) => {
    e.preventDefault();
    if (!googleEmail.trim()) return;
    run(() => loginGoogle({ email: googleEmail.trim(), role, name }));
  };

  const newPasswordFields = (
    <>
      <div className="field">
        <label className="erp-label" htmlFor={`${ids}-newpw`}>
          {mode === 'reset' ? 'New password' : 'Create a password'}
        </label>
        <PasswordInput
          id={`${ids}-newpw`}
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          describedBy={`${ids}-pw-help`}
        />
        <PasswordStrength
          id={`${ids}-pw-help`}
          password={password}
          phone={phone}
          name={mode === 'signup' ? name : ''}
        />
      </div>
      <div className="field">
        <label className="erp-label" htmlFor={`${ids}-confirm`}>
          Confirm password
        </label>
        <PasswordInput
          id={`${ids}-confirm`}
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          placeholder="Type it again"
        />
      </div>
    </>
  );

  const [title, subtitle] = HEADINGS[mode];
  const inSignIn = mode === 'signin' || mode === 'otp';
  const showGoogle = inSignIn && step === 1 && (googleReal || googleDemo);

  return (
    <div className="login-page">
      <aside className="login-hero" aria-label="About Simplified Learning">
        <Link className="login-hero-top" to="/">
          <span className="login-logo login-logo-img" aria-hidden="true">
            <img src={BUSINESS.logoUrl} alt="" />
          </span>
          <span className="login-wordmark">
            {BUSINESS.legalName}
            <span className="login-wordmark-tagline">{BUSINESS.brandName}</span>
          </span>
        </Link>
        <LoginScene3D />
        <div className="login-hero-body">
          <p className="eyebrow">Learning without boundaries</p>
          <h1 className="login-headline">Timeless elegance. Limitless learning.</h1>
          <ul className="login-points">
            {VALUE_POINTS.map((p) => (
              <li key={p.icon}>
                <span className="login-point-icon">
                  <Icon name={p.icon} size={16} />
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="login-hero-foot">For students, parents, tutors and the team behind them.</p>
      </aside>

      <main className="login-main">
        <div className="login-main-top">
          <span className="login-mobile-brand">
            <span className="login-logo login-logo-sm login-logo-img" aria-hidden="true">
              <img src={BUSINESS.logoUrl} alt="" />
            </span>
            <span className="login-mobile-brand-text">
              {BUSINESS.legalName}
              <span className="login-wordmark-tagline">{BUSINESS.brandName}</span>
            </span>
          </span>
          <ErpThemePicker />
        </div>

        <div className="login-scene-mobile">
          <LoginScene3D />
        </div>

        <div className="login-card">
          {mode !== 'reset' ? (
            <div className="role-chips login-tabs" role="tablist" aria-label="Sign in or create account">
              <button
                type="button"
                role="tab"
                aria-selected={inSignIn}
                className={`role-chip ${inSignIn ? 'active' : ''}`}
                onClick={() => !inSignIn && switchMode('signin')}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`role-chip ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => mode !== 'signup' && switchMode('signup')}
              >
                Create account
              </button>
            </div>
          ) : null}

          <div className="login-card-head">
            <h2>{step === 2 ? 'Enter your code' : title}</h2>
            <p className="muted">
              {step === 1 ? (
                subtitle
              ) : (
                <>
                  {codeBySms ? 'We sent a 6-digit code by SMS to ' : 'Enter the demo code for '}
                  <strong>{cleanPhone(phone)}</strong>.{' '}
                  <button
                    type="button"
                    className="erp-link"
                    onClick={() => {
                      setStep(1);
                      clearMessages();
                    }}
                  >
                    Change
                  </button>
                </>
              )}
            </p>
          </div>

          {reason && !error ? (
            routineReason ? (
              <Banner tone="neutral" icon="info" role="status">
                Your session ended. Please sign in again.
              </Banner>
            ) : (
              <Banner tone="danger" icon="alert-triangle" role="alert">
                {reason}
              </Banner>
            )
          ) : null}
          {error && (
            <Banner tone="danger" icon="alert-triangle" role="alert">
              {error}
            </Banner>
          )}
          {hint && (
            <Banner tone="success" icon="check-circle" role="status">
              {hint}
            </Banner>
          )}

          {/* ── Sign in with password ── */}
          {mode === 'signin' ? (
            <form onSubmit={onPasswordLogin} noValidate>
              <div className="field">
                <span className="erp-label" id={`${ids}-role`}>
                  I am a
                </span>
                <RoleChips role={role} onChange={setRole} labelId={`${ids}-role`} />
              </div>
              <PhoneField
                ids={ids}
                phone={phone}
                setPhone={setPhone}
                phoneError={phoneError}
                onBlur={() => setPhoneTouched(true)}
              />
              <div className="field">
                <div className="login-label-row">
                  <label className="erp-label" htmlFor={`${ids}-password`}>
                    Password
                  </label>
                  <button type="button" className="erp-link login-forgot" onClick={() => switchMode('reset')}>
                    Forgot password?
                  </button>
                </div>
                <PasswordInput
                  id={`${ids}-password`}
                  value={password}
                  onChange={setPassword}
                  autoComplete="current-password"
                  placeholder="Your password"
                />
              </div>
              <ErpButton
                type="submit"
                size="lg"
                disabled={busy || !password}
                loading={busy && !googleOpen}
                className="erp-full"
                iconRight={busy ? undefined : 'arrow-right'}
              >
                {busy && !googleOpen ? 'Signing in…' : 'Sign in'}
              </ErpButton>
              <p className="login-alt">
                <button type="button" className="erp-link" onClick={() => switchMode('otp')}>
                  Sign in with OTP instead
                </button>
              </p>
            </form>
          ) : null}

          {/* ── Step 1 of OTP sign-in, sign-up and reset: ask for the phone (and name) ── */}
          {mode !== 'signin' && step === 1 ? (
            <form onSubmit={requestCode} noValidate>
              {mode !== 'reset' ? (
                <div className="field">
                  <span className="erp-label" id={`${ids}-role1`}>
                    I am a
                  </span>
                  <RoleChips
                    role={role}
                    onChange={setRole}
                    labelId={`${ids}-role1`}
                    options={mode === 'signup' ? SIGNUP_ROLES : ROLES}
                  />
                </div>
              ) : null}
              {mode === 'signup' ? (
                <div className="field">
                  <label className="erp-label" htmlFor={`${ids}-name`}>
                    Full name
                  </label>
                  <input
                    id={`${ids}-name`}
                    className="erp-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aanya Sharma"
                    autoComplete="name"
                    maxLength={80}
                    required
                  />
                </div>
              ) : null}
              <PhoneField
                ids={ids}
                phone={phone}
                setPhone={setPhone}
                phoneError={phoneError}
                onBlur={() => setPhoneTouched(true)}
              />
              {mode === 'signup' ? newPasswordFields : null}
              {mode !== 'reset' ? (
                <p className="login-terms">
                  By asking for a code you accept the <Link to="/terms">Terms and Conditions</Link> and confirm you have read
                  the <Link to="/privacy">Privacy Notice</Link>. Under 18? Ask your parent or legal guardian first.
                </p>
              ) : null}
              <ErpButton
                type="submit"
                size="lg"
                disabled={busy}
                loading={busy && !googleOpen}
                className="erp-full"
                iconRight={busy ? undefined : 'arrow-right'}
              >
                {busy && !googleOpen ? 'Sending…' : 'Send code'}
              </ErpButton>
              <p className="login-alt">
                {mode === 'otp' ? (
                  <button type="button" className="erp-link" onClick={() => switchMode('signin')}>
                    Sign in with password instead
                  </button>
                ) : mode === 'signup' ? (
                  <>
                    Already have an account?{' '}
                    <button type="button" className="erp-link" onClick={() => switchMode('signin')}>
                      Sign in
                    </button>
                  </>
                ) : (
                  <button type="button" className="erp-link" onClick={() => switchMode('signin')}>
                    Back to sign in
                  </button>
                )}
              </p>
            </form>
          ) : null}

          {/* ── Step 2: enter the code (+ new password for sign-up / reset) ── */}
          {mode !== 'signin' && step === 2 ? (
            <form onSubmit={onVerifyCode} noValidate>
              <div className="field">
                <label className="erp-label" htmlFor={`${ids}-otp`}>
                  Verification code
                </label>
                <input
                  id={`${ids}-otp`}
                  className="erp-input login-otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="\d{6}"
                  maxLength={6}
                  title="6-digit code"
                  placeholder="••••••"
                  required
                />
                {codeBySms ? (
                  <small className="erp-field-help">
                    {resendIn > 0 ? (
                      `Didn’t get it? You can ask for a new code in ${resendIn}s.`
                    ) : (
                      <>
                        Didn’t get it?{' '}
                        <button type="button" className="erp-link" disabled={busy} onClick={() => requestCode()}>
                          Send a new code
                        </button>
                      </>
                    )}
                  </small>
                ) : null}
              </div>

              {mode === 'otp' ? (
                <>
                  <div className="field">
                    <span className="erp-label" id={`${ids}-role2`}>
                      I am a
                    </span>
                    <RoleChips role={role} onChange={setRole} labelId={`${ids}-role2`} />
                  </div>
                  <div className="field">
                    <label className="erp-label" htmlFor={`${ids}-oname`}>
                      Your name <span className="erp-label-optional">(new accounts only)</span>
                    </label>
                    <input
                      id={`${ids}-oname`}
                      className="erp-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aanya Sharma"
                      autoComplete="name"
                    />
                  </div>
                </>
              ) : mode === 'reset' ? (
                newPasswordFields
              ) : null}

              <div className="login-actions">
                <ErpButton
                  type="button"
                  variant="secondary"
                  size="lg"
                  icon="arrow-left"
                  onClick={() => {
                    setStep(1);
                    clearMessages();
                  }}
                >
                  Back
                </ErpButton>
                <ErpButton type="submit" size="lg" disabled={busy} loading={busy}>
                  {busy
                    ? 'Please wait…'
                    : mode === 'signup'
                      ? 'Create account'
                      : mode === 'reset'
                        ? 'Save password & sign in'
                        : 'Continue'}
                </ErpButton>
              </div>
            </form>
          ) : null}

          {showGoogle ? (
            <div className="login-divider" role="separator">
              <span>or</span>
            </div>
          ) : null}

          {!showGoogle ? null : googleReal ? (
            <GoogleSignInButton
              clientId={authCfg.googleClientId}
              onCredential={onGoogleCredential}
              onError={(err) => setError(errorMessage(err))}
              disabled={busy}
            />
          ) : googleOpen ? (
            <form onSubmit={onGoogle} className="login-google-form">
              <div className="field">
                <label className="erp-label" htmlFor={`${ids}-gmail`}>
                  Demo Google email
                </label>
                <input
                  id={`${ids}-gmail`}
                  className="erp-input"
                  type="email"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder={`${role}@ibdp.demo`}
                  autoComplete="email"
                  required
                />
              </div>
              <div className="row">
                <ErpButton type="submit" variant="secondary" disabled={busy} loading={busy}>
                  {busy ? 'Signing in…' : 'Continue with Google'}
                </ErpButton>
                <ErpButton type="button" variant="ghost" onClick={() => setGoogleOpen(false)}>
                  Cancel
                </ErpButton>
              </div>
            </form>
          ) : (
            <button
              type="button"
              className="erp-btn-secondary erp-btn-lg erp-full"
              disabled={busy}
              onClick={() => {
                setGoogleEmail((v) => v || `${role}@ibdp.demo`);
                setGoogleOpen(true);
              }}
            >
              <span className="login-google-mark" aria-hidden="true">
                G
              </span>
              Continue with Google (demo)
            </button>
          )}
        </div>
        <BusinessFooter className="biz-footer-login" />
      </main>
    </div>
  );
}
