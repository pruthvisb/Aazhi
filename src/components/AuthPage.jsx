import React, { useState, useEffect, useMemo } from 'react';
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  Check,
  LogOut,
  AlertTriangle
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const REMEMBER_EMAIL_KEY = 'aazhi_remember_email';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', tone: '', checks: { len: false, letter: false, num: false, sym: false } };
  const checks = {
    len: pw.length >= 6,
    letter: /[A-Za-z]/.test(pw),
    num: /\d/.test(pw),
    sym: /[^A-Za-z0-9]/.test(pw)
  };
  let score = 0;
  if (checks.len) score += 1;
  if (checks.letter && checks.num) score += 1;
  if (pw.length >= 10) score += 1;
  if (checks.sym) score += 1;
  const clamped = Math.min(4, Math.max(pw.length > 0 ? 1 : 0, score));
  const map = {
    0: { label: '', tone: '' },
    1: { label: 'Weak', tone: 'weak' },
    2: { label: 'Fair', tone: 'fair' },
    3: { label: 'Good', tone: 'good' },
    4: { label: 'Strong', tone: 'strong' }
  };
  return { score: clamped, checks, ...map[clamped] };
}

const MODE_COPY = {
  login: {
    eyebrow: 'WELCOME BACK',
    heading: 'Sign in to your Aazhi space.',
    subtitle: 'Access your saved wishlist, delivery addresses, and live order status.'
  },
  signup: {
    eyebrow: 'JOIN AAZHI',
    heading: 'Create your member account.',
    subtitle: 'Save pieces you love, check out faster, and track every order across India.'
  },
  forgot: {
    eyebrow: 'ACCOUNT RECOVERY',
    heading: 'Reset your password safely.',
    subtitle: 'Enter the email linked to your account and we will send a secure reset link.'
  }
};

export default function AuthPage({ initialMode = 'login' }) {
  const {
    user,
    isAdmin,
    products,
    navigate,
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    logoutUser
  } = useStore();

  const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'forgot'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberEmail, setRememberEmail] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Dynamic editorial product spotlight carousel
  const showcaseItems = useMemo(() => {
    const list = (products || []).filter((p) => p?.primaryImage);
    return list.slice(0, 4);
  }, [products]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  useEffect(() => {
    if (carouselPaused || showcaseItems.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % showcaseItems.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [carouselPaused, showcaseItems.length]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const emailValid = EMAIL_RE.test(email.trim());
  const pwStrength = useMemo(() => getPasswordStrength(password), [password]);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const currentCopy = MODE_COPY[mode] || MODE_COPY.login;
  const currentItem = showcaseItems[activeSlide] || null;

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setNotice('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleKeyState = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const persistEmailPreference = (cleanEmail) => {
    try {
      if (rememberEmail && cleanEmail) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const cleanEmail = email.trim();

    if (!EMAIL_RE.test(cleanEmail)) {
      setEmailTouched(true);
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    if (mode === 'login' && !password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        persistEmailPreference(cleanEmail);
        const res = await signInWithEmail(cleanEmail, password);
        if (res.error) setError(res.error);
      } else if (mode === 'signup') {
        persistEmailPreference(cleanEmail);
        const res = await signUpWithEmail({
          name: name.trim(),
          email: cleanEmail,
          password,
          phone: phone.trim()
        });
        if (res.error) {
          setError(res.error);
        } else if (res.needsConfirmation) {
          setNotice('Account created! Please check your inbox and verify your email before signing in.');
          setResendCooldown(30);
        }
      } else if (mode === 'forgot') {
        const res = await resetPassword(cleanEmail);
        if (res.error) {
          setError(res.error);
        } else {
          setNotice('Password reset link sent. Please check your email inbox.');
          setResendCooldown(30);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendReset = async () => {
    if (resendCooldown > 0 || !emailValid) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await resetPassword(email.trim());
      if (res.error) setError(res.error);
      else {
        setNotice('A fresh password reset link has been sent.');
        setResendCooldown(30);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    return (
      <section className="auth-page-wrapper">
        <div className="container-lux">
          <div className="auth-signed-in-card">
            <div className="auth-signed-avatar">{(user.name || 'A').charAt(0).toUpperCase()}</div>
            <span className="auth-kicker">SIGNED IN</span>
            <h1>Welcome, {user.name}</h1>
            <p>{user.email}</p>
            <div className="auth-signed-actions">
              <button
                type="button"
                className="btn-lux-primary"
                onClick={() => navigate(isAdmin ? 'admin' : 'account')}
              >
                {isAdmin ? 'Open Admin Console' : 'Go to My Account'}
                <ArrowRight size={15} />
              </button>
              <button type="button" className="btn-lux-secondary" onClick={() => navigate('catalog')}>
                Browse Collection
              </button>
              <button type="button" className="auth-signed-logout" onClick={logoutUser}>
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-page-wrapper" aria-label="Aazhi Sign In and Sign Up">
      <div className="container-lux">
        <button
          type="button"
          className="auth-back-store-btn"
          onClick={() => navigate('home')}
        >
          <ArrowLeft size={15} /> Continue Browsing Aazhi
        </button>

        <div className="auth-split-shell">
          {/* Left Editorial Showcase Panel */}
          <aside className="auth-editorial-panel">
            <div className="auth-corner tl" aria-hidden="true" />
            <div className="auth-corner tr" aria-hidden="true" />
            <div className="auth-corner bl" aria-hidden="true" />
            <div className="auth-corner br" aria-hidden="true" />

            <div className="auth-brand-head" onClick={() => navigate('home')}>
              <img
                src="/assets/logo_emerald.jpg"
                alt="Aazhi Emblem"
                className="auth-brand-emblem"
              />
              <div>
                <span className="auth-brand-name">AAZHI</span>
                <span className="auth-brand-tag">Your ocean, your elegance</span>
              </div>
            </div>

            <div key={mode} className="auth-editorial-copy">
              <span className="auth-editorial-eyebrow">{currentCopy.eyebrow}</span>
              <h2>{currentCopy.heading}</h2>
              <p>{currentCopy.subtitle}</p>
            </div>

            {currentItem && (
              <div
                className="auth-spotlight-card"
                onMouseEnter={() => setCarouselPaused(true)}
                onMouseLeave={() => setCarouselPaused(false)}
              >
                <div
                  key={currentItem.id}
                  className="auth-spotlight-content"
                  onClick={() => navigate('product-detail', currentItem.id)}
                >
                  <div className="auth-spotlight-thumb">
                    <img src={currentItem.primaryImage} alt={currentItem.name} />
                  </div>
                  <div className="auth-spotlight-meta">
                    <span className="auth-spotlight-kicker">
                      <Sparkles size={11} /> Featured Piece
                    </span>
                    <h4>{currentItem.name}</h4>
                    <span className="auth-spotlight-price">
                      ₹{Number(currentItem.price || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {showcaseItems.length > 1 && (
                  <div className="auth-spotlight-dots" role="tablist" aria-label="Featured pieces">
                    {showcaseItems.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeSlide}
                        aria-label={`View ${item.name}`}
                        className={`auth-dot ${idx === activeSlide ? 'active' : ''}`}
                        onClick={() => setActiveSlide(idx)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="auth-editorial-footer">
              <ShieldCheck size={15} />
              <span>Anti-tarnish jewellery &bull; Dispatched from Coimbatore across India</span>
            </div>
          </aside>

          {/* Right Dynamic Form Panel */}
          <div className="auth-form-panel">
            {mode !== 'forgot' ? (
              <div className="auth-mode-switcher" role="tablist" aria-label="Authentication mode">
                <span
                  className={`auth-mode-slider ${mode === 'signup' ? 'right' : 'left'}`}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`auth-mode-tab ${mode === 'login' ? 'active' : ''}`}
                  onClick={() => switchMode('login')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  className={`auth-mode-tab ${mode === 'signup' ? 'active' : ''}`}
                  onClick={() => switchMode('signup')}
                >
                  Create Account
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="auth-inline-back"
                onClick={() => switchMode('login')}
              >
                <ArrowLeft size={14} /> Back to Sign In
              </button>
            )}

            <div key={`title-${mode}`} className="auth-form-heading">
              <span className="auth-kicker">
                {mode === 'login' && 'MEMBER ACCESS'}
                {mode === 'signup' && 'NEW TO AAZHI'}
                {mode === 'forgot' && 'PASSWORD RECOVERY'}
              </span>
              <h1>
                {mode === 'login' && 'Welcome Back'}
                {mode === 'signup' && 'Create Account'}
                {mode === 'forgot' && 'Reset Password'}
              </h1>
              <p>
                {mode === 'login' && 'Sign in with your email and password to continue.'}
                {mode === 'signup' && 'It only takes a moment to personalize your Aazhi experience.'}
                {mode === 'forgot' && 'We will email you a link to set a new password.'}
              </p>
            </div>

            {error && (
              <div className="auth-feedback-banner error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="auth-feedback-banner success" role="status">
                <CheckCircle2 size={16} />
                <span>{notice}</span>
              </div>
            )}

            <form key={`form-${mode}`} className="auth-page-form" onSubmit={handleSubmit} noValidate>
              {mode === 'signup' && (
                <div className="auth-field-row">
                  <div className="form-group">
                    <label htmlFor="auth-page-name">Full Name</label>
                    <div className="auth-input-icon-wrap">
                      <User size={15} />
                      <input
                        id="auth-page-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="auth-page-phone">Phone (Optional)</label>
                    <div className="auth-input-icon-wrap">
                      <Phone size={15} />
                      <input
                        id="auth-page-phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ''))}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="auth-page-email">Email Address</label>
                <div
                  className={`auth-input-icon-wrap ${
                    emailTouched && email.length > 0 ? (emailValid ? 'is-valid' : 'is-invalid') : ''
                  }`}
                >
                  <Mail size={15} />
                  <input
                    id="auth-page-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onBlur={() => setEmailTouched(true)}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  {email.length > 0 && emailValid && (
                    <CheckCircle2 size={15} className="auth-field-status ok" aria-hidden="true" />
                  )}
                </div>
                {emailTouched && email.length > 0 && !emailValid && (
                  <span className="auth-field-hint error">Enter a valid email like name@domain.com</span>
                )}
              </div>

              {mode !== 'forgot' && (
                <div className="form-group">
                  <div className="auth-label-row">
                    <label htmlFor="auth-page-password">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        className="auth-forgot-inline"
                        onClick={() => switchMode('forgot')}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="auth-input-icon-wrap has-toggle">
                    <Lock size={15} />
                    <input
                      id="auth-page-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      placeholder={mode === 'login' ? 'Enter your password' : 'Create a strong password'}
                      value={password}
                      onKeyDown={handleKeyState}
                      onKeyUp={handleKeyState}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="auth-pw-toggle"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {capsLockOn && (
                    <span className="auth-field-hint warn">
                      <AlertTriangle size={12} /> Caps Lock is on
                    </span>
                  )}

                  {mode === 'signup' && password.length > 0 && (
                    <div className="auth-strength-box" aria-live="polite">
                      <div className="auth-strength-bars">
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            className={`auth-strength-seg ${
                              pwStrength.score >= step ? `active ${pwStrength.tone}` : ''
                            }`}
                          />
                        ))}
                      </div>
                      <div className="auth-strength-meta">
                        <span className={`auth-strength-label ${pwStrength.tone}`}>
                          {pwStrength.label}
                        </span>
                        <div className="auth-strength-checks">
                          <span className={pwStrength.checks.len ? 'met' : ''}>
                            <Check size={11} /> 6+ chars
                          </span>
                          <span className={pwStrength.checks.num ? 'met' : ''}>
                            <Check size={11} /> Number
                          </span>
                          <span className={pwStrength.checks.sym ? 'met' : ''}>
                            <Check size={11} /> Symbol
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {mode === 'signup' && (
                <div className="form-group">
                  <label htmlFor="auth-page-confirm">Confirm Password</label>
                  <div
                    className={`auth-input-icon-wrap has-toggle ${
                      confirmPassword.length > 0 ? (passwordsMatch ? 'is-valid' : 'is-invalid') : ''
                    }`}
                  >
                    <Lock size={15} />
                    <input
                      id="auth-page-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="auth-pw-toggle"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {confirmPassword.length > 0 && (
                    <span className={`auth-field-hint ${passwordsMatch ? 'ok' : 'error'}`}>
                      {passwordsMatch ? 'Passwords match' : 'Passwords do not match yet'}
                    </span>
                  )}
                </div>
              )}

              {mode !== 'forgot' && (
                <label className="auth-remember-row">
                  <input
                    type="checkbox"
                    checked={rememberEmail}
                    onChange={(e) => setRememberEmail(e.target.checked)}
                  />
                  <span>Remember my email on this device</span>
                </label>
              )}

              <button type="submit" className="btn-auth-submit auth-page-submit" disabled={submitting}>
                {submitting ? (
                  'Please wait...'
                ) : (
                  <>
                    {mode === 'login' && 'Sign In Securely'}
                    {mode === 'signup' && 'Create My Account'}
                    {mode === 'forgot' && 'Send Reset Link'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              {mode === 'forgot' && notice && (
                <button
                  type="button"
                  className="auth-resend-btn"
                  disabled={resendCooldown > 0 || submitting}
                  onClick={handleResendReset}
                >
                  {resendCooldown > 0 ? `Resend link in ${resendCooldown}s` : 'Resend Reset Link'}
                </button>
              )}
            </form>

            <div className="auth-toggle-footer">
              {mode === 'login' && (
                <p>
                  New to Aazhi?{' '}
                  <button type="button" onClick={() => switchMode('signup')}>
                    Create an Account
                  </button>
                </p>
              )}
              {mode === 'signup' && (
                <p>
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchMode('login')}>
                    Sign In
                  </button>
                </p>
              )}
              {mode === 'forgot' && (
                <p>
                  Remembered your password?{' '}
                  <button type="button" onClick={() => switchMode('login')}>
                    Back to Sign In
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
