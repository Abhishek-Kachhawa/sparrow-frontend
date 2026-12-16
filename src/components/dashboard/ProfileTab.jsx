import { useState } from 'react';
import { sparrowApi } from '../../api/sparrowApi';

const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Non-binary',
  'Prefer not to say',
  'Other',
];

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString([], {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatDateTime(iso) {
  if (!iso) return '—';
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

function getInitials(user) {
  const source = (user?.name || user?.email || 'SP').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileTab({ token, user, devices, onProfileUpdated, onLogout }) {
  const initialDob = user?.dob ? String(user.dob).slice(0, 10) : '';
  const [name, setName] = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || '');
  const [dob, setDob] = useState(initialDob);
  const [gender, setGender] = useState(user?.gender || '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function handleSaveProfile(e) {
    e.preventDefault();
    const cleanedName = name.trim();
    if (cleanedName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setIsSaving(true);
    setError('');
    setSuccessMsg('');

    try {
      const payload = {
        name: cleanedName,
        phoneNumber: phoneNumber.trim(),
        dob: dob.trim(),
        gender: gender.trim(),
        profilePhoto: user?.profile_photo || null,
      };

      const res = user?.is_registered
        ? await sparrowApi.updateProfile(token, payload)
        : await sparrowApi.completeProfile(token, payload);

      if (res?.user) {
        onProfileUpdated(res.user);
      }
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="profile-grid">
      <div className="stack-lg">
        <section className="card stack-lg">
          <div className="profile-hero-header">
            <div className="profile-avatar-lg">
              {user?.profile_photo ? (
                <img src={user.profile_photo} alt={user.name || 'Profile'} />
              ) : (
                <span>{getInitials(user)}</span>
              )}
            </div>
            <div className="stack-xs">
              <div className="profile-name-row">
                <h2>{user?.name || 'Sparrow Developer'}</h2>
                <span className={`badge ${user?.is_registered ? 'badge-success' : 'badge-info'}`}>
                  {user?.is_registered ? 'Verified Profile' : 'Setup Incomplete'}
                </span>
              </div>
              <p className="muted">{user?.email}</p>
              <p className="muted small">
                Member since {formatDate(user?.created_at)}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="stack-md">
            <div className="form-two-col">
              <div className="field">
                <label htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  type="text"
                  placeholder="Abhishek Kachhawa"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                    if (successMsg) setSuccessMsg('');
                  }}
                  disabled={isSaving}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="profile-email">Email Address (Primary)</label>
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                />
              </div>
            </div>

            <div className="form-two-col">
              <div className="field">
                <label htmlFor="profile-phone">Phone Number</label>
                <input
                  id="profile-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (error) setError('');
                    if (successMsg) setSuccessMsg('');
                  }}
                  disabled={isSaving}
                />
              </div>

              <div className="field">
                <label htmlFor="profile-dob">Date of Birth</label>
                <input
                  id="profile-dob"
                  type="date"
                  value={dob}
                  onChange={(e) => {
                    setDob(e.target.value);
                    if (error) setError('');
                    if (successMsg) setSuccessMsg('');
                  }}
                  disabled={isSaving}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="profile-gender">Gender</label>
              <select
                id="profile-gender"
                value={gender}
                onChange={(e) => {
                  setGender(e.target.value);
                  if (error) setError('');
                  if (successMsg) setSuccessMsg('');
                }}
                disabled={isSaving}
              >
                <option value="">Select gender (optional)</option>
                {GENDER_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {error && <div className="alert-error">{error}</div>}
            {successMsg && <div className="alert-success">{successMsg}</div>}

            <div className="profile-actions-row">
              <button type="submit" className="btn-primary" disabled={isSaving || name.trim().length < 2}>
                {isSaving ? 'Saving Changes...' : 'Save Profile'}
              </button>
              <button type="button" className="btn-danger-outline" onClick={onLogout}>
                Sign Out of Console
              </button>
            </div>
          </form>
        </section>
      </div>

      <section className="card stack-md">
        <div className="card-header">
          <div>
            <h2>Linked Devices &amp; Sessions</h2>
            <p className="muted small">
              Every mobile and web session authenticated with {user?.email}.
            </p>
          </div>
          <span className="muted small">{devices.length} total</span>
        </div>

        {devices.length === 0 ? (
          <p className="muted">No active device sessions recorded yet.</p>
        ) : (
          <div className="device-list">
            {devices.map((dev) => {
              const isMobile = dev.os_name !== 'Web';
              const hasFcm = Boolean(dev.fcm_token);
              return (
                <div key={dev.id} className="device-item">
                  <div className="stack-xs">
                    <div className="device-name">
                      {dev.device_name || `${dev.manufacturer || ''} ${dev.model || ''}`.trim() || 'Device'}
                    </div>
                    <div className="muted small">
                      {dev.os_name || 'Unknown'} {dev.os_version || ''} • Last active {formatDateTime(dev.last_login_at)}
                    </div>
                    <div className="muted small">
                      ID: <code>{dev.device_id}</code>
                    </div>
                  </div>
                  <div className="device-badges">
                    {isMobile ? (
                      <span className={`badge ${dev.is_active && hasFcm ? 'badge-success' : 'badge-warning'}`}>
                        {dev.is_active && hasFcm ? 'FCM Ready' : 'No FCM Token'}
                      </span>
                    ) : (
                      <span className={`badge ${dev.is_active ? 'badge-info' : 'badge-neutral'}`}>
                        {dev.is_active ? 'Web Session' : 'Signed Out'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
