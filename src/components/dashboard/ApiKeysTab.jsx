import { useState } from 'react';
import { sparrowApi } from '../../api/sparrowApi';

function formatTime(iso) {
  if (!iso) return 'Never';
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

export function ApiKeysTab({ token, apiKeys, onKeysChanged, onUseKeyInDocs }) {
  const [keyName, setKeyName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [revokingId, setRevokingId] = useState('');
  const [error, setError] = useState('');
  const [newlyCreatedSecret, setNewlyCreatedSecret] = useState(null);
  const [copied, setCopied] = useState(false);

  async function handleCreateKey(e) {
    e.preventDefault();
    const cleaned = keyName.trim();
    if (cleaned.length < 2) {
      setError('Enter a descriptive key name (at least 2 characters).');
      return;
    }

    setIsCreating(true);
    setError('');
    try {
      const res = await sparrowApi.createApiKey(token, cleaned);
      setNewlyCreatedSecret({
        name: res.apiKey.name,
        secretKey: res.secretKey,
      });
      setCopied(false);
      setKeyName('');
      await onKeysChanged();
    } catch (err) {
      setError(err.message || 'Could not generate API key.');
    } finally {
      setIsCreating(false);
    }
  }

  async function handleRevoke(id) {
    setRevokingId(id);
    setError('');
    try {
      await sparrowApi.revokeApiKey(token, id);
      await onKeysChanged();
    } catch (err) {
      setError(err.message || 'Could not revoke API key.');
    } finally {
      setRevokingId('');
    }
  }

  async function handleCopySecret() {
    if (!newlyCreatedSecret?.secretKey) return;
    try {
      await navigator.clipboard.writeText(newlyCreatedSecret.secretKey);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="stack-lg">
      <section className="card stack-md">
        <div className="card-header">
          <div>
            <h2>Generate New API Key</h2>
            <p className="muted">
              Use API keys in your Node.js, Laravel, or personal apps via the <code>x-api-key</code> header.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateKey} className="inline-form">
          <input
            type="text"
            placeholder="e.g. Node.js Storefront, Laravel Auth Service"
            value={keyName}
            onChange={(e) => {
              setKeyName(e.target.value);
              if (error) setError('');
            }}
            disabled={isCreating}
            required
          />
          <button type="submit" className="btn-primary" disabled={isCreating || keyName.trim().length < 2}>
            {isCreating ? 'Generating...' : 'Generate API Key'}
          </button>
        </form>

        {error && <div className="alert-error">{error}</div>}

        {newlyCreatedSecret && (
          <div className="secret-reveal-box">
            <div className="stack-xs">
              <div className="secret-title">
                Save your API key for &ldquo;{newlyCreatedSecret.name}&rdquo;
              </div>
              <p className="muted small">
                For security, this full secret key is shown only once. Copy it now and store it in your <code>.env</code>.
              </p>
            </div>
            <div className="secret-value-row">
              <code className="secret-code">{newlyCreatedSecret.secretKey}</code>
              <div className="topbar-actions">
                <button type="button" className="btn-primary btn-sm" onClick={handleCopySecret}>
                  {copied ? 'Copied!' : 'Copy Key'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onUseKeyInDocs(newlyCreatedSecret.secretKey)}
                >
                  Open in Docs →
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="card stack-md">
        <div className="card-header">
          <div>
            <h2>Your API Keys</h2>
            <p className="muted small">Revoked keys immediately stop working for all gateway requests.</p>
          </div>
          <span className="muted small">{apiKeys.length} keys</span>
        </div>

        {apiKeys.length === 0 ? (
          <p className="muted">
            No API keys generated yet. Create your first key above to start calling the Sparrow Gateway API.
          </p>
        ) : (
          <div className="keys-list">
            {apiKeys.map((k) => (
              <div key={k.id} className="key-item">
                <div className="stack-xs">
                  <div className="key-top-row">
                    <span className="device-name">{k.name}</span>
                    <span className={`badge ${k.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {k.is_active ? 'Active' : 'Revoked'}
                    </span>
                  </div>
                  <div className="muted small">
                    <code>{k.key_prefix}••••••••••••••••</code> • {k.usage_count} requests • Last used: {formatTime(k.last_used_at)} • Created {formatTime(k.created_at)}
                  </div>
                </div>
                {k.is_active && (
                  <button
                    type="button"
                    className="btn-danger-outline"
                    disabled={revokingId === k.id}
                    onClick={() => handleRevoke(k.id)}
                  >
                    {revokingId === k.id ? 'Revoking...' : 'Revoke'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
