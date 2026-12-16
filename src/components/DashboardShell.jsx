import { useCallback, useEffect, useMemo, useState } from 'react';
import { sparrowApi } from '../api/sparrowApi';
import { ApiKeysTab } from './dashboard/ApiKeysTab';
import { DocsTab } from './dashboard/DocsTab';
import { LogsTab } from './dashboard/LogsTab';
import { OverviewTab } from './dashboard/OverviewTab';
import { ProfileTab } from './dashboard/ProfileTab';
import { TestingTab } from './dashboard/TestingTab';

const NAV_GROUPS = [
  {
    heading: 'Platform',
    items: [
      { id: 'overview', label: 'Overview', subtitle: 'Setup guide, stats & connected phones' },
      { id: 'testing', label: 'Testing', subtitle: 'Send test 4/6-digit OTPs & custom SMS' },
      { id: 'logs', label: 'Delivery Logs', subtitle: 'Audit every OTP & message dispatched' },
    ],
  },
  {
    heading: 'Developers',
    items: [
      { id: 'keys', label: 'API Keys', subtitle: 'Create & manage secret gateway keys' },
      { id: 'docs', label: 'API Docs', subtitle: 'Node.js, Laravel & cURL integration' },
    ],
  },
  {
    heading: 'Account',
    items: [
      { id: 'profile', label: 'Profile', subtitle: 'Personal info, linked devices & session' },
    ],
  },
];

function NavIcon({ id }) {
  switch (id) {
    case 'overview':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case 'testing':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 2L11 13" />
          <path d="M22 2L15 22L11 13L2 9L22 2Z" />
        </svg>
      );
    case 'logs':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case 'keys':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
        </svg>
      );
    case 'docs':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case 'profile':
    default:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
  }
}

function getInitials(user) {
  const source = (user?.name || user?.email || 'SP').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function DashboardShell({ token, initialUser, onLogout, onBackToHome }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(initialUser);
  const [devices, setDevices] = useState([]);
  const [dispatches, setDispatches] = useState([]);
  const [apiKeys, setApiKeys] = useState([]);
  const [appInfo, setAppInfo] = useState({ available: false, sizeBytes: 0 });
  const [previewApiKey, setPreviewApiKey] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const mobileFcmDevices = useMemo(
    () => devices.filter((d) => d.is_active && d.fcm_token && d.os_name !== 'Web'),
    [devices]
  );

  const activeNavMeta = useMemo(() => {
    for (const group of NAV_GROUPS) {
      const found = group.items.find((i) => i.id === activeTab);
      if (found) return found;
    }
    return NAV_GROUPS[0].items[0];
  }, [activeTab]);

  const loadAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [meData, dispatchData, keysData, apkData] = await Promise.all([
        sparrowApi.getMe(token),
        sparrowApi.getDispatches(token),
        sparrowApi.getApiKeys(token),
        sparrowApi.getAppInfo().catch(() => ({ available: false, sizeBytes: 0 })),
      ]);
      if (meData?.user) setUser(meData.user);
      setDevices(meData?.devices || []);
      setDispatches(dispatchData?.dispatches || []);
      setApiKeys(keysData?.keys || []);
      if (apkData) setAppInfo(apkData);
    } catch (err) {
      if (err.status === 401) {
        onLogout();
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [token, onLogout]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      sparrowApi.getMe(token),
      sparrowApi.getDispatches(token),
      sparrowApi.getApiKeys(token),
      sparrowApi.getAppInfo().catch(() => ({ available: false, sizeBytes: 0 })),
    ])
      .then(([meData, dispatchData, keysData, apkData]) => {
        if (cancelled) return;
        if (meData?.user) setUser(meData.user);
        setDevices(meData?.devices || []);
        setDispatches(dispatchData?.dispatches || []);
        setApiKeys(keysData?.keys || []);
        if (apkData) setAppInfo(apkData);
      })
      .catch((err) => {
        if (!cancelled && err.status === 401) {
          onLogout();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, onLogout]);

  useEffect(() => {
    const hasPending = dispatches.some((d) => d.status === 'DISPATCHED' || d.status === 'QUEUED');
    if (!hasPending) return undefined;
    const interval = setInterval(() => {
      sparrowApi
        .getDispatches(token)
        .then((res) => setDispatches(res?.dispatches || []))
        .catch(() => {});
    }, 2500);
    return () => clearInterval(interval);
  }, [dispatches, token]);

  function selectTab(id) {
    setActiveTab(id);
    setMobileMenuOpen(false);
  }

  return (
    <div className="app-workspace">
      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
        <div className="sidebar-top">
          <button
            type="button"
            className="sidebar-brand"
            onClick={onBackToHome}
            title="Back to Sparrow Landing Page"
          >
            <div className="brand-mark sm" aria-hidden="true">
              <svg viewBox="0 0 48 48" width="20" height="20" fill="currentColor">
                <path d="M40 12L21 27L13 23Z" />
                <path d="M40 12L25 38L21 27Z" opacity="0.72" />
                <path d="M13 23L8 29L18 31L21 27Z" opacity="0.5" />
              </svg>
            </div>
            <div>
              <div className="sidebar-brand-title">Sparrow</div>
              <div className="sidebar-brand-sub">SMS Gateway</div>
            </div>
          </button>

          <nav className="sidebar-nav">
            {NAV_GROUPS.map((group) => (
              <div key={group.heading} className="sidebar-group">
                <div className="sidebar-group-label">{group.heading}</div>
                {group.items.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`sidebar-item ${isActive ? 'active' : ''}`}
                      onClick={() => selectTab(item.id)}
                    >
                      <NavIcon id={item.id} />
                      <span>{item.label}</span>
                      {item.id === 'keys' && apiKeys.filter((k) => k.is_active).length > 0 && (
                        <span className="sidebar-count">
                          {apiKeys.filter((k) => k.is_active).length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          {appInfo?.available && (
            <a className="sidebar-apk-link" href={sparrowApi.getAppDownloadUrl()}>
              <span>Download Android APK</span>
              <span aria-hidden="true">↓</span>
            </a>
          )}

          <button
            type="button"
            className={`sidebar-profile-card ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => selectTab('profile')}
          >
            <div className="avatar-circle">
              {user?.profile_photo ? (
                <img src={user.profile_photo} alt={user.name || 'Avatar'} />
              ) : (
                <span>{getInitials(user)}</span>
              )}
            </div>
            <div className="sidebar-profile-meta">
              <div className="sidebar-profile-name">
                {user?.name || user?.email?.split('@')[0] || 'Developer'}
              </div>
              <div className="sidebar-profile-email">{user?.email || 'Account'}</div>
            </div>
            <span
              className={`status-dot ${mobileFcmDevices.length > 0 ? 'online' : 'offline'}`}
              title={
                mobileFcmDevices.length > 0
                  ? `${mobileFcmDevices.length} mobile device online`
                  : 'No mobile device connected'
              }
            />
          </button>

          <button type="button" className="sidebar-logout-btn" onClick={onLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="workspace-topbar">
          <div className="workspace-title-area">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div>
              <h1 className="workspace-page-title">{activeNavMeta.label}</h1>
              <p className="muted small">{activeNavMeta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <span
              className={`badge ${
                mobileFcmDevices.length > 0 ? 'badge-success' : 'badge-warning'
              }`}
            >
              {mobileFcmDevices.length > 0
                ? `${mobileFcmDevices[0].device_name || 'Android'} • Ready`
                : 'No Phone Connected'}
            </span>
            <button
              type="button"
              className="btn-secondary"
              onClick={loadAll}
              disabled={isRefreshing}
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              className="topbar-avatar-btn"
              onClick={() => selectTab('profile')}
              title="Open Profile & Devices"
            >
              <span className="avatar-circle sm">
                {user?.profile_photo ? (
                  <img src={user.profile_photo} alt={user.name || 'Avatar'} />
                ) : (
                  <span>{getInitials(user)}</span>
                )}
              </span>
              <span className="topbar-avatar-name">
                {user?.name || user?.email?.split('@')[0] || 'Profile'}
              </span>
            </button>
          </div>
        </header>

        <main className="workspace-content">
          {activeTab === 'overview' && (
            <OverviewTab
              user={user}
              mobileFcmDevices={mobileFcmDevices}
              apiKeys={apiKeys}
              dispatches={dispatches}
              appInfo={appInfo}
              onNavigateTab={selectTab}
            />
          )}

          {activeTab === 'testing' && (
            <TestingTab
              token={token}
              user={user}
              mobileFcmDevices={mobileFcmDevices}
              dispatches={dispatches}
              onDispatched={loadAll}
            />
          )}

          {activeTab === 'keys' && (
            <ApiKeysTab
              token={token}
              apiKeys={apiKeys}
              onKeysChanged={loadAll}
              onUseKeyInDocs={(secret) => {
                setPreviewApiKey(secret);
                selectTab('docs');
              }}
            />
          )}

          {activeTab === 'docs' && (
            <DocsTab
              previewApiKey={previewApiKey}
              onPreviewKeyChange={setPreviewApiKey}
            />
          )}

          {activeTab === 'logs' && <LogsTab dispatches={dispatches} />}

          {activeTab === 'profile' && (
            <ProfileTab
              token={token}
              user={user}
              devices={devices}
              onProfileUpdated={(updatedUser) => setUser(updatedUser)}
              onLogout={onLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}
