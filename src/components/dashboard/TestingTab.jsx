import { useState } from 'react';
import { sparrowApi } from '../../api/sparrowApi';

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

export function TestingTab({
  token,
  user,
  mobileFcmDevices,
  dispatches,
  onDispatched,
}) {
  const [mode, setMode] = useState('OTP'); // 'OTP' | 'MESSAGE'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [digits, setDigits] = useState(6);
  const [note, setNote] = useState('Valid for 10 minutes only. Do not share it with anyone. - Sparrow');
  const [customMessage, setCustomMessage] = useState('');
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [lastDispatch, setLastDispatch] = useState(null);

  async function handleDispatch(e) {
    e.preventDefault();
    const cleanedPhone = phoneNumber.trim();
    if (!cleanedPhone) {
      setError('Enter a recipient phone number.');
      return;
    }
    if (mode === 'MESSAGE' && !customMessage.trim()) {
      setError('Enter a message to send.');
      return;
    }

    setIsSending(true);
    setError('');
    setLastDispatch(null);

    try {
      const res = await sparrowApi.dispatchOtp(token, {
        mode,
        phoneNumber: cleanedPhone,
        digits,
        note: note.trim(),
        message: customMessage.trim(),
        deviceId: selectedDeviceId || undefined,
      });
      setLastDispatch(res.dispatch);
      if (mode === 'MESSAGE') {
        setCustomMessage('');
      }
      await onDispatched();
    } catch (err) {
      setError(err.message || 'Failed to dispatch via Firebase.');
    } finally {
      setIsSending(false);
    }
  }

  const previewPlaceholder = digits === 4 ? '4829' : '877624';
  const previewText =
    mode === 'OTP'
      ? note.trim()
        ? `<#> Dear User, ${previewPlaceholder} is your OTP for login at Sparrow. ${note.trim()}`
        : `<#> Dear User, ${previewPlaceholder} is your OTP for login at Sparrow.`
      : customMessage.trim() || 'Your custom SMS text will appear here...';

  const canSubmit =
    !isSending &&
    phoneNumber.trim().length > 0 &&
    mobileFcmDevices.length > 0 &&
    (mode === 'OTP' || customMessage.trim().length > 0);

  return (
    <div className="dashboard-grid">
      <section className="card stack-lg">
        <div className="card-header">
          <div>
            <h2>Live Testing Sandbox</h2>
            <p className="muted">
              Test sending a 4/6-digit OTP or custom SMS directly through your connected Android phone before integrating the API.
            </p>
          </div>
          <span
            className={`badge ${
              mobileFcmDevices.length > 0 ? 'badge-success' : 'badge-warning'
            }`}
          >
            {mobileFcmDevices.length > 0
              ? `${mobileFcmDevices.length} Device Ready`
              : 'No FCM Device'}
          </span>
        </div>

        {mobileFcmDevices.length === 0 && (
          <div className="alert-warning">
            No active Android device with an FCM token is registered for{' '}
            <strong>{user?.email}</strong>. Open the Sparrow Android app, sign in with this same email, and tap <strong>Allow Notifications</strong>.
          </div>
        )}

        <div className="field">
          <label>Dispatch Type</label>
          <div className="segmented-control" role="tablist" aria-label="Dispatch type">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'OTP'}
              className={`segment-btn ${mode === 'OTP' ? 'active' : ''}`}
              onClick={() => {
                setMode('OTP');
                setError('');
              }}
              disabled={isSending}
            >
              Send OTP
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'MESSAGE'}
              className={`segment-btn ${mode === 'MESSAGE' ? 'active' : ''}`}
              onClick={() => {
                setMode('MESSAGE');
                setError('');
              }}
              disabled={isSending}
            >
              Custom Message
            </button>
          </div>
        </div>

        <form onSubmit={handleDispatch} className="stack-md">
          <div className="field">
            <label htmlFor="test-phone">Recipient Phone Number</label>
            <input
              id="test-phone"
              type="tel"
              placeholder="+91 98765 43210"
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                if (error) setError('');
              }}
              disabled={isSending}
              required
            />
          </div>

          {mode === 'OTP' ? (
            <>
              <div className="field">
                <label>OTP Length</label>
                <div className="segmented-control" role="radiogroup" aria-label="OTP digits">
                  <button
                    type="button"
                    className={`segment-btn ${digits === 4 ? 'active' : ''}`}
                    onClick={() => setDigits(4)}
                    disabled={isSending}
                  >
                    4-Digit OTP
                  </button>
                  <button
                    type="button"
                    className={`segment-btn ${digits === 6 ? 'active' : ''}`}
                    onClick={() => setDigits(6)}
                    disabled={isSending}
                  >
                    6-Digit OTP
                  </button>
                </div>
              </div>

              <div className="field">
                <label htmlFor="test-note">Message Note (Optional)</label>
                <textarea
                  id="test-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={isSending}
                />
              </div>
            </>
          ) : (
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="test-custom-sms">Message Text</label>
                <span className="muted small">{customMessage.length}/1000</span>
              </div>
              <textarea
                id="test-custom-sms"
                rows={4}
                maxLength={1000}
                placeholder="Write any SMS message you want your phone to shoot..."
                value={customMessage}
                onChange={(e) => {
                  setCustomMessage(e.target.value);
                  if (error) setError('');
                }}
                disabled={isSending}
                required
              />
            </div>
          )}

          {mobileFcmDevices.length > 1 && (
            <div className="field">
              <label htmlFor="test-target-device">Target Android Device</label>
              <select
                id="test-target-device"
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                disabled={isSending}
              >
                <option value="">All active devices ({mobileFcmDevices.length})</option>
                {mobileFcmDevices.map((dev) => (
                  <option key={dev.id} value={dev.device_id}>
                    {dev.device_name || dev.model || dev.device_id} ({dev.os_version || 'Android'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="preview-box">
            <span className="preview-label">
              {mode === 'OTP' ? 'SMS Preview (auto-generated code on dispatch)' : 'SMS Preview'}
            </span>
            <p className="preview-text">{previewText}</p>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <button type="submit" className="btn-primary" disabled={!canSubmit}>
            {isSending
              ? 'Sending via Firebase...'
              : mode === 'OTP'
                ? `Send Test ${digits}-Digit OTP`
                : 'Send Test Message'}
          </button>
        </form>

        {lastDispatch && (
          <div className="dispatch-hero">
            <div>
              <div className="dispatch-hero-label">
                {lastDispatch.dispatch_type === 'MESSAGE' ? 'Dispatched SMS' : 'Dispatched OTP'}
              </div>
              {lastDispatch.dispatch_type === 'MESSAGE' ? (
                <div className="dispatch-hero-msg">{lastDispatch.message}</div>
              ) : (
                <div className="dispatch-hero-code">{lastDispatch.otp_code}</div>
              )}
            </div>
            <div className="dispatch-hero-meta">
              <div>To: <strong>{lastDispatch.phone_number}</strong></div>
              <div>
                {lastDispatch.dispatch_type === 'MESSAGE'
                  ? 'Custom SMS • Trigger sent via FCM'
                  : `${lastDispatch.digits}-digit • Trigger sent via FCM`}
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="card stack-md">
        <div className="card-header">
          <h2>Recent Test Dispatches</h2>
          <span className="muted small">{Math.min(dispatches.length, 8)} latest</span>
        </div>

        {dispatches.length === 0 ? (
          <p className="muted">
            No test dispatches yet. Send an OTP or custom message on the left to verify your mobile gateway.
          </p>
        ) : (
          <div className="dispatch-list">
            {dispatches.slice(0, 8).map((item) => {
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
                    </div>
                    <span className={`badge badge-${meta.tone}`}>{meta.label}</span>
                  </div>
                  {isCustomMsg && <div className="dispatch-msg-text">{item.message}</div>}
                  <div className="dispatch-item-mid">
                    {isCustomMsg ? (
                      <span className="muted small">
                        {item.api_key_name ? `API: ${item.api_key_name}` : 'Web Testing'}
                      </span>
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
    </div>
  );
}
