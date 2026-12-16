const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://sparrow-backend-1-yc78.onrender.com/api/v1'
).replace(/\/+$/, '');

function getWebDeviceId() {
  const key = 'sparrow_web_device_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? `web-${crypto.randomUUID()}`
        : `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export function getWebDeviceInfo() {
  return {
    deviceId: getWebDeviceId(),
    deviceName: 'Sparrow Web Console',
    osName: 'Web',
    osVersion: navigator.platform || 'Browser',
    userAgent: navigator.userAgent,
    locale: navigator.language || 'en-US',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  };
}

async function apiRequest(path, { method = 'GET', body = null, token = null } = {}) {
  const headers = {
    Accept: 'application/json',
  };
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload?.data ?? payload;
}

export const sparrowApi = {
  getApiBaseUrl() {
    return API_BASE_URL;
  },

  getAppDownloadUrl() {
    return `${API_BASE_URL}/app/download`;
  },

  getAppInfo() {
    return apiRequest('/app/info');
  },

  sendEmailOtp(email) {
    return apiRequest('/auth/send-otp', {
      method: 'POST',
      body: { email },
    });
  },

  verifyEmailOtp(email, otp) {
    return apiRequest('/auth/verify-otp', {
      method: 'POST',
      body: {
        email,
        otp,
        deviceInfo: getWebDeviceInfo(),
      },
    });
  },

  getMe(token) {
    return apiRequest('/auth/me', { token });
  },

  updateProfile(token, { name, dob, phoneNumber, gender, profilePhoto }) {
    return apiRequest('/auth/profile', {
      method: 'PATCH',
      token,
      body: {
        name,
        dob: dob || null,
        phoneNumber: phoneNumber || null,
        gender: gender || null,
        profilePhoto: profilePhoto || null,
      },
    });
  },

  completeProfile(token, { name, dob, phoneNumber, gender, profilePhoto }) {
    return apiRequest('/auth/complete-profile', {
      method: 'POST',
      token,
      body: {
        name,
        dob: dob || null,
        phoneNumber: phoneNumber || null,
        gender: gender || null,
        profilePhoto: profilePhoto || null,
      },
    });
  },

  logout(token) {
    return apiRequest('/auth/logout', {
      method: 'POST',
      token,
      body: { deviceId: getWebDeviceId() },
    }).catch(() => null);
  },

  dispatchOtp(token, { mode = 'OTP', phoneNumber, digits, note, message, deviceId }) {
    return apiRequest('/otp/dispatch', {
      method: 'POST',
      token,
      body: {
        mode,
        phoneNumber,
        digits: mode === 'OTP' ? digits : undefined,
        note: mode === 'OTP' ? note || undefined : undefined,
        message: mode === 'MESSAGE' ? message : undefined,
        deviceId: deviceId || undefined,
      },
    });
  },

  getDispatches(token) {
    return apiRequest('/otp/dispatches', { token });
  },

  getApiKeys(token) {
    return apiRequest('/keys', { token });
  },

  createApiKey(token, name) {
    return apiRequest('/keys', {
      method: 'POST',
      token,
      body: { name },
    });
  },

  revokeApiKey(token, id) {
    return apiRequest(`/keys/${id}`, {
      method: 'DELETE',
      token,
    });
  },
};
