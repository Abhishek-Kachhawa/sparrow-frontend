import { sparrowApi } from '../../api/sparrowApi';

function formatBytes(bytes) {
  if (!bytes) return '';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function OverviewTab({
  user,
  mobileFcmDevices,
  apiKeys,
  dispatches,
  appInfo,
  onNavigateTab,
}) {
  const activeKeys = apiKeys.filter((k) => k.is_active);
  const smsSentCount = dispatches.filter((d) => d.status === 'SMS_SENT').length;
  const hasConnectedDevice = mobileFcmDevices.length > 0;
  const hasApiKey = activeKeys.length > 0;

  return (
    <div className="stack-lg">
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Connected Phones</span>
          <strong className="stat-value">{mobileFcmDevices.length}</strong>
          <span className="muted small">
            {hasConnectedDevice ? 'FCM token active & ready' : 'Waiting for mobile login'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active API Keys</span>
          <strong className="stat-value">{activeKeys.length}</strong>
          <span className="muted small">{apiKeys.length} total generated</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Dispatches</span>
          <strong className="stat-value">{dispatches.length}</strong>
          <span className="muted small">Web Testing + API calls</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">SMS Shot</span>
          <strong className="stat-value">{smsSentCount}</strong>
          <span className="muted small">Confirmed sent by device</span>
        </div>
      </div>

      <section className="card stack-lg">
        <div className="card-header">
          <div>
            <h2>Setup Checklist</h2>
            <p className="muted">
              Complete these 3 steps to use Sparrow in your own Node.js, Laravel, or personal projects.
            </p>
          </div>
          <span className={`badge ${hasConnectedDevice && hasApiKey ? 'badge-success' : 'badge-info'}`}>
            {[hasConnectedDevice, hasConnectedDevice, hasApiKey].filter(Boolean).length} / 3 Ready
          </span>
        </div>

        <div className="checklist">
          <div className="checklist-item">
            <div className="checklist-left">
              <span className={`check-dot ${hasConnectedDevice ? 'done' : ''}`}>1</span>
              <div>
                <div className="checklist-title">Download &amp; Install Sparrow Android App</div>
                <p className="muted small">
                  Install the APK on the Android phone whose SIM will send your OTPs and SMS.
                </p>
              </div>
            </div>
            {appInfo?.available ? (
              <a className="btn-secondary" href={sparrowApi.getAppDownloadUrl()}>
                Download APK ({formatBytes(appInfo.sizeBytes)})
              </a>
            ) : (
              <span className="badge badge-warning">APK Not Found</span>
            )}
          </div>

          <div className="checklist-item">
            <div className="checklist-left">
              <span className={`check-dot ${hasConnectedDevice ? 'done' : ''}`}>
                {hasConnectedDevice ? '✓' : '2'}
              </span>
              <div>
                <div className="checklist-title">
                  Sign In on Android with <strong>{user?.email}</strong>
                </div>
                <p className="muted small">
                  Open Sparrow on your phone, verify the same email, and grant Notification &amp; Send SMS permissions.
                </p>
              </div>
            </div>
            <span className={`badge ${hasConnectedDevice ? 'badge-success' : 'badge-warning'}`}>
              {hasConnectedDevice ? `${mobileFcmDevices.length} Connected` : 'Pending Mobile Login'}
            </span>
          </div>

          <div className="checklist-item">
            <div className="checklist-left">
              <span className={`check-dot ${hasApiKey ? 'done' : ''}`}>
                {hasApiKey ? '✓' : '3'}
              </span>
              <div>
                <div className="checklist-title">Generate an API Key &amp; Integrate</div>
                <p className="muted small">
                  Create a secret <code>spr_live_...</code> key and call Sparrow from Node.js or Laravel.
                </p>
              </div>
            </div>
            <div className="topbar-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onNavigateTab('keys')}
              >
                {hasApiKey ? 'Manage Keys' : 'Create API Key'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onNavigateTab('docs')}
              >
                View Docs
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="card stack-md">
        <div className="card-header">
          <div>
            <h2>Connected Android Devices</h2>
            <p className="muted small">Devices signed into {user?.email} with an active Firebase FCM token.</p>
          </div>
          <button type="button" className="btn-secondary" onClick={() => onNavigateTab('testing')}>
            Open Testing Sandbox →
          </button>
        </div>

        {mobileFcmDevices.length === 0 ? (
          <div className="alert-warning">
            No mobile device connected yet. Download the APK above, sign in with <strong>{user?.email}</strong>, and tap <strong>Allow Notifications</strong>.
          </div>
        ) : (
          <div className="device-list">
            {mobileFcmDevices.map((dev) => (
              <div key={dev.id} className="device-item">
                <div>
                  <div className="device-name">
                    {dev.device_name || `${dev.manufacturer || ''} ${dev.model || ''}`.trim() || 'Android Device'}
                  </div>
                  <div className="muted small">
                    {dev.os_name || 'Android'} {dev.os_version || ''} • Device ID: <code>{dev.device_id}</code> • Last active {formatTime(dev.last_login_at)}
                  </div>
                </div>
                <span className="badge badge-success">FCM Ready</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
