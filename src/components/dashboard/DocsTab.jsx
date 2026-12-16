import { useState } from 'react';
import { sparrowApi } from '../../api/sparrowApi';

function buildSnippets({ baseUrl, apiKey, endpoint }) {
  const key = apiKey || 'spr_live_your_api_key_here';

  if (endpoint === 'send-otp') {
    return {
      nodejs_fetch: `// Node.js (Built-in fetch) — Send 4 or 6-digit OTP via Sparrow
const response = await fetch("${baseUrl}/gateway/send-otp", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "${key}"
  },
  body: JSON.stringify({
    to: "+919876543210",
    digits: 6, // 4 or 6
    note: "Valid for 10 minutes only. Do not share it with anyone. - Sparrow"
  })
});

const result = await response.json();
console.log(result.data); // { dispatchId, otpCode, status: "DISPATCHED" }`,

      nodejs_axios: `// Node.js (Axios) — Send OTP via Sparrow
import axios from "axios";

const { data } = await axios.post(
  "${baseUrl}/gateway/send-otp",
  {
    to: "+919876543210",
    digits: 6
  },
  {
    headers: {
      "x-api-key": process.env.SPARROW_API_KEY || "${key}"
    }
  }
);

console.log("Generated OTP:", data.data.otpCode);`,

      laravel: `<?php
// Laravel (Illuminate\\Support\\Facades\\Http) — Send OTP via Sparrow
use Illuminate\\Support\\Facades\\Http;

$response = Http::withHeaders([
    'x-api-key' => env('SPARROW_API_KEY', '${key}'),
    'Accept' => 'application/json',
])->post('${baseUrl}/gateway/send-otp', [
    'to' => '+919876543210',
    'digits' => 6,
]);

if ($response->successful()) {
    $data = $response->json('data');
    // Save $data['otpCode'] in cache/DB for verification
    return $data;
}`,

      curl: `curl -X POST "${baseUrl}/gateway/send-otp" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${key}" \\
  -d '{
    "to": "+919876543210",
    "digits": 6
  }'`,
    };
  }

  if (endpoint === 'status') {
    return {
      nodejs_fetch: `// Node.js — Check SMS Delivery Status
const dispatchId = "YOUR_DISPATCH_ID";
const response = await fetch(\`${baseUrl}/gateway/status/\${dispatchId}\`, {
  headers: {
    "x-api-key": "${key}"
  }
});

const result = await response.json();
console.log(result.data.status); // "DISPATCHED" | "SMS_SENT" | "SMS_FAILED"`,

      nodejs_axios: `// Node.js (Axios) — Check SMS Delivery Status
import axios from "axios";

const { data } = await axios.get(
  \`${baseUrl}/gateway/status/\${dispatchId}\`,
  { headers: { "x-api-key": "${key}" } }
);
console.log(data.data);`,

      laravel: `<?php
// Laravel — Check SMS Delivery Status
use Illuminate\\Support\\Facades\\Http;

$response = Http::withHeaders([
    'x-api-key' => env('SPARROW_API_KEY', '${key}'),
])->get("${baseUrl}/gateway/status/{$dispatchId}");

return $response->json('data');`,

      curl: `curl "${baseUrl}/gateway/status/YOUR_DISPATCH_ID" \\
  -H "x-api-key: ${key}"`,
    };
  }

  // Default: send-sms (Custom Message)
  return {
    nodejs_fetch: `// Node.js (Built-in fetch) — Send Custom SMS via Sparrow
const response = await fetch("${baseUrl}/gateway/send-sms", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "${key}"
  },
  body: JSON.stringify({
    to: "+919876543210",
    message: "Hello! Your order #1042 has been shipped via Sparrow."
  })
});

const result = await response.json();
console.log(result.data); // { dispatchId, status: "DISPATCHED" }`,

    nodejs_axios: `// Node.js (Axios) — Send Custom SMS via Sparrow
import axios from "axios";

const { data } = await axios.post(
  "${baseUrl}/gateway/send-sms",
  {
    to: "+919876543210",
    message: "Hello! Your order #1042 has been shipped."
  },
  {
    headers: {
      "x-api-key": process.env.SPARROW_API_KEY || "${key}"
    }
  }
);

console.log(data.data);`,

    laravel: `<?php
// Laravel (Illuminate\\Support\\Facades\\Http) — Send Custom SMS
use Illuminate\\Support\\Facades\\Http;

$response = Http::withHeaders([
    'x-api-key' => env('SPARROW_API_KEY', '${key}'),
    'Accept' => 'application/json',
])->post('${baseUrl}/gateway/send-sms', [
    'to' => '+919876543210',
    'message' => 'Hello! Your order #1042 has been shipped.',
]);

return $response->json();`,

    curl: `curl -X POST "${baseUrl}/gateway/send-sms" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${key}" \\
  -d '{
    "to": "+919876543210",
    "message": "Hello! Your order #1042 has been shipped."
  }'`,
  };
}

export function DocsTab({ previewApiKey, onPreviewKeyChange }) {
  const [endpoint, setEndpoint] = useState('send-sms'); // 'send-sms' | 'send-otp' | 'status'
  const [lang, setLang] = useState('nodejs_fetch'); // 'nodejs_fetch' | 'nodejs_axios' | 'laravel' | 'curl'
  const [copied, setCopied] = useState(false);

  const baseUrl = sparrowApi.getApiBaseUrl();
  const snippets = buildSnippets({
    baseUrl,
    apiKey: previewApiKey.trim(),
    endpoint,
  });
  const activeCode = snippets[lang];

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="stack-lg">
      <section className="card stack-md">
        <div className="card-header">
          <div>
            <h2>Developer API Documentation</h2>
            <p className="muted">
              Send SMS &amp; OTPs directly from your Node.js, Laravel, or personal backends using your connected Android phone.
            </p>
          </div>
          <span className="badge badge-info">REST JSON API</span>
        </div>

        <div className="docs-meta-grid">
          <div className="preview-box">
            <span className="preview-label">Base URL</span>
            <code className="inline-code-plain">{baseUrl}</code>
          </div>
          <div className="preview-box">
            <span className="preview-label">Authentication Header</span>
            <code className="inline-code-plain">x-api-key: spr_live_...</code>
          </div>
        </div>

        <div className="field">
          <label htmlFor="docs-api-key-preview">
            Optional: Paste Your API Key to Preview Live Snippets
          </label>
          <input
            id="docs-api-key-preview"
            type="text"
            placeholder="spr_live_..."
            value={previewApiKey}
            onChange={(e) => onPreviewKeyChange(e.target.value)}
          />
        </div>
      </section>

      <section className="card stack-md">
        <div className="docs-toolbar">
          <div className="pill-group" role="tablist" aria-label="API Endpoint">
            <button
              type="button"
              className={`pill-btn ${endpoint === 'send-sms' ? 'active' : ''}`}
              onClick={() => setEndpoint('send-sms')}
            >
              POST /gateway/send-sms
            </button>
            <button
              type="button"
              className={`pill-btn ${endpoint === 'send-otp' ? 'active' : ''}`}
              onClick={() => setEndpoint('send-otp')}
            >
              POST /gateway/send-otp
            </button>
            <button
              type="button"
              className={`pill-btn ${endpoint === 'status' ? 'active' : ''}`}
              onClick={() => setEndpoint('status')}
            >
              GET /gateway/status/:id
            </button>
          </div>

          <div className="pill-group" role="tablist" aria-label="Language">
            <button
              type="button"
              className={`pill-btn ${lang === 'nodejs_fetch' ? 'active' : ''}`}
              onClick={() => setLang('nodejs_fetch')}
            >
              Node.js (fetch)
            </button>
            <button
              type="button"
              className={`pill-btn ${lang === 'nodejs_axios' ? 'active' : ''}`}
              onClick={() => setLang('nodejs_axios')}
            >
              Node.js (Axios)
            </button>
            <button
              type="button"
              className={`pill-btn ${lang === 'laravel' ? 'active' : ''}`}
              onClick={() => setLang('laravel')}
            >
              Laravel
            </button>
            <button
              type="button"
              className={`pill-btn ${lang === 'curl' ? 'active' : ''}`}
              onClick={() => setLang('curl')}
            >
              cURL
            </button>
          </div>
        </div>

        <div className="hero-code-card">
          <div className="code-card-top">
            <span className="code-lang-label">
              {endpoint === 'send-sms'
                ? 'Send Custom Message'
                : endpoint === 'send-otp'
                  ? 'Generate & Send 4/6-Digit OTP'
                  : 'Check Delivery Status'}
            </span>
            <button type="button" className="btn-secondary btn-xs" onClick={handleCopyCode}>
              {copied ? 'Copied!' : 'Copy Snippet'}
            </button>
          </div>
          <pre className="code-block">
            <code>{activeCode}</code>
          </pre>
        </div>

        <div className="docs-meta-grid">
          <div className="preview-box">
            <span className="preview-label">Sample Success Response (200 OK)</span>
            <pre className="mini-json">
              {endpoint === 'send-otp'
                ? `{
  "success": true,
  "data": {
    "dispatchId": "a12b34c5-...",
    "type": "OTP",
    "to": "+919876543210",
    "otpCode": "877624",
    "digits": 6,
    "status": "DISPATCHED"
  }
}`
                : endpoint === 'status'
                  ? `{
  "success": true,
  "data": {
    "dispatchId": "a12b34c5-...",
    "type": "MESSAGE",
    "to": "+919876543210",
    "status": "SMS_SENT"
  }
}`
                  : `{
  "success": true,
  "data": {
    "dispatchId": "a12b34c5-...",
    "type": "MESSAGE",
    "to": "+919876543210",
    "message": "Hello! Your order #1042...",
    "status": "DISPATCHED"
  }
}`}
            </pre>
          </div>

          <div className="preview-box">
            <span className="preview-label">Lifecycle Status Values</span>
            <ul className="status-doc-list">
              <li><code>DISPATCHED</code> — Firebase high-priority push delivered to phone.</li>
              <li><code>SMS_SENT</code> — Android app received push &amp; shot SMS via SIM.</li>
              <li><code>SMS_FAILED</code> — Phone failed (e.g. missing <code>SEND_SMS</code> permission).</li>
              <li><code>SKIPPED_LIMIT</code> — Daily/monthly SMS safety cap reached on app.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
