(function attachApiClient(global) {
  const BASE_URL = '/api/v1';
  let refreshPromise = null;

  async function refreshAccessToken() {
    if (!refreshPromise) {
      refreshPromise = fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      })
        .then((res) => res.ok)
        .catch(() => false)
        .finally(() => {
          refreshPromise = null;
        });
    }
    return refreshPromise;
  }

  async function request(path, options = {}) {
    const {
      method = 'GET',
      body,
      skipAuthRefresh = false
    } = options;

    const fetchOptions = {
      method,
      credentials: 'include',
      headers: {}
    };

    if (body !== undefined) {
      fetchOptions.headers['Content-Type'] = 'application/json';
      fetchOptions.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(`${BASE_URL}${path}`, fetchOptions);
    } catch (_networkErr) {
      const err = new Error('Network error. Please check your internet connection.');
      err.status = 0;
      throw err;
    }

    const isAuthEndpoint =
      path.startsWith('/auth/login') ||
      path.startsWith('/auth/register') ||
      path.startsWith('/auth/refresh');

    if (response.status === 401 && !skipAuthRefresh && !isAuthEndpoint) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        response = await fetch(`${BASE_URL}${path}`, fetchOptions);
      }
    }

    let data = {};
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await response.json().catch(() => ({}));
    }

    if (!response.ok) {
      const err = new Error(data.error || `Request failed (${response.status})`);
      err.status = response.status;
      err.details = data.details || [];
      throw err;
    }

    return data;
  }

  function buildQuery(params) {
    const qs = new URLSearchParams();
    Object.entries(params || {}).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        qs.set(key, String(val));
      }
    });
    const str = qs.toString();
    return str ? `?${str}` : '';
  }

  global.BloodApi = {
    getStats: () => request('/stats'),
    listDonors: (params) => request(`/donors${buildQuery(params)}`),
    revealContact: (id) => request(`/donors/${encodeURIComponent(id)}/contact`),
    createDonor: (payload) => request('/donors', { method: 'POST', body: payload }),
    getMyDonor: () => request('/donors/me'),
    updateMyDonor: (payload) => request('/donors/me', { method: 'PUT', body: payload }),
    deleteMyDonor: () => request('/donors/me', { method: 'DELETE' }),
    createEmergencyRequest: (payload) => request('/requests', { method: 'POST', body: payload }),
    submitContact: (payload) => request('/contact', { method: 'POST', body: payload }),
    sendOtp: (phone) => request('/auth/send-otp', { method: 'POST', body: { phone } }),
    verifyOtp: (phone, code) => request('/auth/verify-otp', { method: 'POST', body: { phone, code } }),
    register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
    login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    getMe: () => request('/auth/me', { skipAuthRefresh: false }),
    adminListDonors: (params) => request(`/admin/donors${buildQuery(params)}`),
    adminVerifyDonor: (id, isVerified) =>
      request(`/admin/donors/${encodeURIComponent(id)}/verify`, {
        method: 'PATCH',
        body: { isVerified }
      }),
    adminDeleteDonor: (id) =>
      request(`/admin/donors/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    adminListRequests: () => request('/admin/requests'),
    adminUpdateRequestStatus: (id, status) =>
      request(`/admin/requests/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { status }
      }),
    adminListMessages: () => request('/admin/messages')
  };
})(window);
