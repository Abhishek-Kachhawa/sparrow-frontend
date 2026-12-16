import { useEffect, useState } from 'react';
import { sparrowApi } from './api/sparrowApi';
import { DashboardShell } from './components/DashboardShell';
import { LandingPage } from './components/LandingPage';
import { WebLogin } from './components/WebLogin';

const TOKEN_STORAGE_KEY = 'sparrow_web_auth_token';
const USER_STORAGE_KEY = 'sparrow_web_auth_user';

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [view, setView] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY) ? 'dashboard' : 'landing'
  ); // 'landing' | 'login' | 'dashboard'
  const [checkingSession, setCheckingSession] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    let cancelled = false;
    sparrowApi
      .getMe(token)
      .then((res) => {
        if (cancelled) return;
        if (res?.user) {
          setUser(res.user);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
          setToken('');
          setUser(null);
          setView('landing');
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  function handleLoginSuccess({ token: newToken, user: newUser }) {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
    setCheckingSession(false);
    setToken(newToken);
    setUser(newUser);
    setView('dashboard');
  }

  function handleLogout() {
    if (token) {
      sparrowApi.logout(token);
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setCheckingSession(false);
    setToken('');
    setUser(null);
    setView('landing');
  }

  if (token && checkingSession) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <p className="muted">Restoring Sparrow session...</p>
        </div>
      </div>
    );
  }

  if (view === 'login' && !token) {
    return (
      <WebLogin
        onLoginSuccess={handleLoginSuccess}
        onBackToHome={() => setView('landing')}
      />
    );
  }

  if (view === 'dashboard' && token) {
    return (
      <DashboardShell
        token={token}
        initialUser={user}
        onLogout={handleLogout}
        onBackToHome={() => setView('landing')}
      />
    );
  }

  return (
    <LandingPage
      isAuthenticated={Boolean(token)}
      onGetStarted={() => setView('login')}
      onOpenDashboard={() => setView('dashboard')}
    />
  );
}

export default App;
