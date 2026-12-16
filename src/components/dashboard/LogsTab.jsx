import { useMemo, useState } from 'react';

const STATUS_META = {
  QUEUED: { label: 'Queued', tone: 'neutral' },
  DISPATCHED: { label: 'FCM Sent', tone: 'info' },
  SMS_SENT: { label: 'SMS Shot', tone: 'success' },
  SMS_FAILED: { label: 'SMS Failed', tone: 'danger' },
  SKIPPED_LIMIT: { label: 'Limit Reached', tone: 'warning' },
  FCM_FAILED: { label: 'FCM Failed', tone: 'danger' },
};

function formatTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function LogsTab({ dispatches }) {
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'OTP' | 'MESSAGE'
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dispatches.filter((item) => {
      const isCustom = item.dispatch_type === 'MESSAGE' || !item.otp_code;
      const matchesType =
        filter === 'ALL' ||
        (filter === 'OTP' && !isCustom) ||
        (filter === 'MESSAGE' && isCustom);
      const matchesQuery =
        !q ||
        item.phone_number.toLowerCase().includes(q) ||
        (item.message || '').toLowerCase().includes(q) ||
        (item.api_key_name || '').toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [dispatches, filter, search]);

  return (
    <section className="card stack-md">
      <div className="card-header">
        <div>
          <h2>Delivery Logs</h2>
          <p className="muted small">
            All OTPs and Custom SMS sent from both Web Testing and your API keys.
          </p>
        </div>
        <span className="muted small">{filtered.length} records</span>
      </div>

      <div className="logs-filters">
        <div className="pill-group">
          {['ALL', 'OTP', 'MESSAGE'].map((f) => (
            <button
              key={f}
              type="button"
              className={`pill-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'ALL' ? 'All' : f === 'OTP' ? 'OTPs' : 'Custom SMS'}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="search-input"
          placeholder="Search phone, message, or API key..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <p className="muted">No matching dispatch logs found.</p>
      ) : (
        <div className="dispatch-list">
          {filtered.map((item) => {
            const meta = STATUS_META[item.status] || {
              label: item.status,
              tone: 'neutral',
            };
            const isCustomMsg = item.dispatch_type === 'MESSAGE' || !item.otp_code;
            return (
              <div key={item.id} className="dispatch-item">
                <div className="dispatch-item-top">
                  <div>
                    <span className="dispatch-phone">{item.phone_number}</span>
                    <span className="digit-tag">
                      {isCustomMsg ? 'Custom SMS' : `${item.digits} digits`}
                    </span>
                    <span className="source-tag">
                      {item.api_key_name ? `API: ${item.api_key_name}` : 'Web Testing'}
                    </span>
                  </div>
                  <span className={`badge badge-${meta.tone}`}>{meta.label}</span>
                </div>
                <div className="dispatch-msg-text">{item.message}</div>
                <div className="dispatch-item-mid">
                  {isCustomMsg ? (
                    <span className="muted small">ID: <code>{item.id.slice(0, 8)}</code></span>
                  ) : (
                    <span className="otp-chip">{item.otp_code}</span>
                  )}
                  <span className="muted small">{formatTime(item.created_at)}</span>
                </div>
                {item.error_message && <div className="error-note">{item.error_message}</div>}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
