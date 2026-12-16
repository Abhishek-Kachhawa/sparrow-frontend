import { useEffect, useState } from 'react';
import { sparrowApi } from '../api/sparrowApi';

const HERO_SNIPPETS = {
  nodejs: `// Send SMS from your Node.js app via Sparrow
const res = await fetch("${sparrowApi.getApiBaseUrl()}/gateway/send-sms", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "spr_live_your_api_key_here"
  },
  body: JSON.stringify({
    to: "+919876543210",
    message: "Your order #4821 has been confirmed!"
  })
});
const data = await res.json();`,
  laravel: `// Send SMS from your Laravel controller via Sparrow
use Illuminate\\Support\\Facades\\Http;

$response = Http::withHeaders([
    'x-api-key' => env('SPARROW_API_KEY'),
])->post('${sparrowApi.getApiBaseUrl()}/gateway/send-sms', [
    'to' => '+919876543210',
    'message' => 'Your order #4821 has been confirmed!',
]);`,
};

function formatBytes(bytes) {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function LandingPage({ onGetStarted, isAuthenticated, onOpenDashboard }) {
  const [heroLang, setHeroLang] = useState('nodejs');
  const [appInfo, setAppInfo] = useState({ available: false, sizeBytes: 0 });

  useEffect(() => {
    let cancelled = false;
    sparrowApi
      .getAppInfo()
      .then((info) => {
        if (!cancelled && info) setAppInfo(info);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="22" height="22" fill="currentColor">
              <path d="M40 12L21 27L13 23Z" />
              <path d="M40 12L25 38L21 27Z" opacity="0.72" />
              <path d="M13 23L8 29L18 31L21 27Z" opacity="0.5" />
            </svg>
          </div>
          <div>
            <div className="brand-title">Sparrow</div>
            <div className="brand-subtitle">Android SMS &amp; OTP Gateway</div>
          </div>
        </div>

        <nav className="landing-links">
          <a href="#how-it-works">How it Works</a>
          <a href="#features">Features</a>
          <a href="#developers">API Docs</a>
        </nav>

        <div className="topbar-actions">
          {appInfo.available && (
            <a className="btn-secondary nav-download" href={sparrowApi.getAppDownloadUrl()}>
              Download APK
            </a>
          )}
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={isAuthenticated ? onOpenDashboard : onGetStarted}
          >
            {isAuthenticated ? 'Open Dashboard' : 'Login / Get Started'}
          </button>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow-pill">Zero SMS Gateway Fees • Powered by Your Phone</span>
          <h1>Turn Your Android Phone Into a Developer SMS &amp; OTP API</h1>
          <p className="hero-subtitle">
            Install the Sparrow Android app, sign in with your Gmail, generate an API key, and send instant 4/6-digit OTPs or custom SMS from your Node.js, Laravel, or personal projects—automatically, even when the app is closed.
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-primary"
              onClick={isAuthenticated ? onOpenDashboard : onGetStarted}
            >
              {isAuthenticated ? 'Go to Developer Dashboard →' : 'Start Free with Gmail →'}
            </button>
            {appInfo.available ? (
              <a className="btn-secondary hero-download-btn" href={sparrowApi.getAppDownloadUrl()}>
                Download Android App ({formatBytes(appInfo.sizeBytes)})
              </a>
            ) : (
              <a className="btn-secondary hero-download-btn" href="#how-it-works">
                See Architecture Flow
              </a>
            )}
          </div>

          <div className="hero-metrics">
            <div>
              <strong>4 &amp; 6 Digit</strong>
              <span>Auto OTP Templates</span>
            </div>
            <div>
              <strong>3 States</strong>
              <span>Foreground, Background &amp; Killed</span>
            </div>
            <div>
              <strong>REST API</strong>
              <span>Node.js &amp; Laravel Ready</span>
            </div>
          </div>
        </div>

        <div className="hero-code-card">
          <div className="code-card-top">
            <div className="code-tabs">
              <button
                type="button"
                className={`code-tab ${heroLang === 'nodejs' ? 'active' : ''}`}
                onClick={() => setHeroLang('nodejs')}
              >
                Node.js
              </button>
              <button
                type="button"
                className={`code-tab ${heroLang === 'laravel' ? 'active' : ''}`}
                onClick={() => setHeroLang('laravel')}
              >
                Laravel
              </button>
            </div>
            <span className="badge badge-success">POST /gateway/send-sms</span>
          </div>
          <pre className="code-block">
            <code>{HERO_SNIPPETS[heroLang]}</code>
          </pre>
          <div className="code-card-footer">
            <span>Firebase High-Priority Push → Phone shoots SMS instantly</span>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="landing-section">
        <div className="section-heading">
          <span className="eyebrow-pill">Architecture &amp; Flow</span>
          <h2>Up and running in 4 simple steps</h2>
          <p className="muted">
            Connect your Android SIM once and trigger SMS from anywhere in your codebase.
          </p>
        </div>

        <div className="steps-grid">
          <article className="step-card">
            <div className="step-num">01</div>
            <h3>Sign In on Web</h3>
            <p className="muted">
              Login with your Gmail address using instant email OTP verification to unlock your Sparrow developer console.
            </p>
          </article>

          <article className="step-card">
            <div className="step-num">02</div>
            <h3>Download Android App</h3>
            <p className="muted">
              Download and install the Sparrow APK on your Android phone, then sign in using the <strong>exact same Gmail</strong>.
            </p>
          </article>

          <article className="step-card">
            <div className="step-num">03</div>
            <h3>Allow Notifications &amp; SMS</h3>
            <p className="muted">
              Approve Notifications and Send SMS permissions. Sparrow syncs your Firebase FCM token securely to your account.
            </p>
          </article>

          <article className="step-card">
            <div className="step-num">04</div>
            <h3>Generate API Key &amp; Send</h3>
            <p className="muted">
              Create your <code>spr_live_...</code> API key, paste the Node.js or Laravel snippet, and shoot live SMS from your backend.
            </p>
          </article>
        </div>
      </section>

      <section id="features" className="landing-section">
        <div className="section-heading">
          <span className="eyebrow-pill">Built for Developers</span>
          <h2>Everything you need in one lightweight gateway</h2>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <h3>Works Even When App Is Terminated</h3>
            <p className="muted">
              Sparrow uses high-priority data-only Firebase Cloud Messaging so Android wakes up and dispatches SMS in foreground, background, or killed states.
            </p>
          </div>
          <div className="feature-card">
            <h3>Dedicated OTP &amp; Custom SMS Endpoints</h3>
            <p className="muted">
              Hit <code>/gateway/send-otp</code> for 4 or 6-digit verification codes or <code>/gateway/send-sms</code> for any custom transactional message.
            </p>
          </div>
          <div className="feature-card">
            <h3>Scoped API Keys &amp; Usage Tracking</h3>
            <p className="muted">
              Generate separate keys per project, track request counts and last-used timestamps, and revoke compromised keys with one click.
            </p>
          </div>
          <div className="feature-card">
            <h3>Built-In Web Testing Sandbox</h3>
            <p className="muted">
              Verify your phone link anytime from the Testing tab inside the dashboard before deploying your API integration.
            </p>
          </div>
        </div>
      </section>

      <section id="developers" className="landing-cta-band">
        <div>
          <h2>Ready to send SMS through your own Sparrow API?</h2>
          <p className="muted">
            Sign in now to download the Android app, test live OTPs, and generate your API key.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={isAuthenticated ? onOpenDashboard : onGetStarted}
        >
          {isAuthenticated ? 'Open Dashboard' : 'Login with Gmail'}
        </button>
      </section>
    </div>
  );
}
