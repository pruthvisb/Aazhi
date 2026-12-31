import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    signInWithEmail,
    signUpWithEmail,
    resetPassword
  } = useStore();

  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!isAuthModalOpen) return null;

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setNotice('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await signInWithEmail(email, password);
        if (res.error) setError(res.error);
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
        } else {
          const res = await signUpWithEmail({ name, email, password, phone });
          if (res.error) {
            setError(res.error);
          } else if (res.needsConfirmation) {
            setNotice('Account created! Please check your email to confirm your account before signing in.');
          }
        }
      } else if (mode === 'forgot') {
        const res = await resetPassword(email);
        if (res.error) {
          setError(res.error);
        } else {
          setNotice('Password reset link sent. Please check your inbox.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="auth-modal-overlay"
      onClick={() => setIsAuthModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Account Authentication"
    >
      <div className="auth-modal-panel" onClick={(e) => e.stopPropagation()}>
        <button
          className="auth-modal-close"
          onClick={() => setIsAuthModalOpen(false)}
          aria-label="Close sign in dialog"
        >
          <X size={20} />
        </button>

        <div className="auth-header-block">
          <span className="auth-kicker">AAZHI ACCOUNT</span>
          <h2>
            {mode === 'login' && 'Welcome Back'}
            {mode === 'signup' && 'Create Your Account'}
            {mode === 'forgot' && 'Reset Password'}
          </h2>
          <p>
            {mode === 'login' && 'Sign in to access your wishlist, orders, and saved details.'}
            {mode === 'signup' && 'Join Aazhi for faster checkout and order tracking.'}
            {mode === 'forgot' && 'Enter your email to receive a password reset link.'}
          </p>
        </div>

        {error && (
          <div className="auth-feedback-banner error" role="alert">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="auth-feedback-banner success" role="status">
            <CheckCircle2 size={15} />
            <span>{notice}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <div className="form-group">
                <label htmlFor="auth-modal-name">Full Name</label>
                <div className="auth-input-icon-wrap">
                  <User size={15} />
                  <input
                    id="auth-modal-name"
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="auth-modal-phone">Phone / WhatsApp (Optional)</label>
                <div className="auth-input-icon-wrap">
                  <Phone size={15} />
                  <input
                    id="auth-modal-phone"
                    type="tel"
                    placeholder="+91 XXXXX XXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="auth-modal-email">Email Address</label>
            <div className="auth-input-icon-wrap">
              <Mail size={15} />
              <input
                id="auth-modal-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div className="form-group">
              <label htmlFor="auth-modal-password">Password</label>
              <div className="auth-input-icon-wrap">
                <Lock size={15} />
                <input
                  id="auth-modal-password"
                  type="password"
                  placeholder="Enter password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {mode === 'login' && (
            <button
              type="button"
              className="auth-forgot-link"
              onClick={() => switchMode('forgot')}
            >
              Forgot password?
            </button>
          )}

          <button type="submit" className="btn-auth-submit" disabled={submitting}>
            {submitting ? 'Please wait...' : (
              <>
                {mode === 'login' && 'Sign In'}
                {mode === 'signup' && 'Create Account'}
                {mode === 'forgot' && 'Send Reset Link'}
                <ArrowRight size={15} />
              </>
            )}
          </button>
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
  );
}
