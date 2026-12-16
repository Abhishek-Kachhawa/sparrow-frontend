import { useEffect, useState } from 'react';
import { sparrowApi } from '../api/sparrowApi';

export function WebLogin({ onLoginSuccess, onBackToHome }) {
  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [expiryMinutes, setExpiryMinutes] = useState(5);
  const [cooldown, setCooldown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSendCode(e) {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned) {
      setError('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await sparrowApi.sendEmailOtp(cleaned);
      setEmail(res.email || cleaned);
      setExpiryMinutes(res.expiryMinutes || 5);
      setCooldown(30);
      setStep('otp');
    } catch (err) {
      setError(err.message || 'Failed to send verification code.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    const cleanedOtp = otp.replace(/\D/g, '');
    if (cleanedOtp.length < 4) {
      setError('Please enter the verification code sent to your email.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await sparrowApi.verifyEmailOtp(email, cleanedOtp);
      onLoginSuccess(res);
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (cooldown > 0 || isLoading) return;
    setIsLoading(true);
    setError('');
    try {
      await sparrowApi.sendEmailOtp(email);
      setCooldown(30);
    } catch (err) {
      setError(err.message || 'Could not resend OTP.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        {onBackToHome && (
          <button type="button" className="link-btn" onClick={onBackToHome}>
            ← Back to Sparrow Home
          </button>
        )}
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="24" height="24" fill="currentColor">
              <path d="M40 12L21 27L13 23Z" />
              <path d="M40 12L25 38L21 27Z" opacity="0.72" />
              <path d="M13 23L8 29L18 31L21 27Z" opacity="0.5" />
            </svg>
          </div>
          <div>
            <div className="brand-title">Sparrow</div>
            <div className="brand-subtitle">Web OTP Dispatch Console</div>
          </div>
        </div>

        {step === 'email' ? (
          <form onSubmit={handleSendCode} className="stack-lg">
            <div className="stack-xs">
              <h1>Sign in to your account</h1>
              <p className="muted">
                Sign in with the same email linked to your Sparrow Android app so you can trigger remote OTP SMS via Firebase.
              </p>
            </div>

            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                disabled={isLoading}
                required
              />
            </div>

            {error && <div className="alert-error">{error}</div>}

            <button type="submit" className="btn-primary" disabled={isLoading || !email.trim()}>
              {isLoading ? 'Sending code...' : 'Send Verification Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="stack-lg">
            <div className="stack-xs">
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setStep('email');
                  setOtp('');
                  setError('');
                }}
                disabled={isLoading}
              >
                ← Change email
              </button>
              <h1>Verify your email</h1>
              <p className="muted">
                Enter the code sent to <strong>{email}</strong>. Expires in {expiryMinutes} minutes.
              </p>
            </div>

            <div className="field">
              <label htmlFor="login-otp">Email OTP Code</label>
              <input
                id="login-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                className="mono-input"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (error) setError('');
                }}
                disabled={isLoading}
                autoFocus
                required
              />
            </div>

            {error && <div className="alert-error">{error}</div>}

            <button type="submit" className="btn-primary" disabled={isLoading || otp.length < 4}>
              {isLoading ? 'Verifying...' : 'Verify & Open Console'}
            </button>

            <div className="resend-row">
              <span className="muted">Didn&apos;t get the code?</span>
              <button
                type="button"
                className="link-btn"
                onClick={handleResend}
                disabled={cooldown > 0 || isLoading}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
