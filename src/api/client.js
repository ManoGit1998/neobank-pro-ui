import axios from 'axios';
import { BASE_URL, tokenStorage } from '../utils/tokenStorage';

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach the access token to every call ────────────
client.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor: transparent refresh-on-401 ───────────────────────
// If a request fails with 401 (access token expired — 15 min lifetime on the
// backend), silently call /auth/refresh once and retry the original request
// with the new token. This is exactly the flow described in Auth Service's
// README: the client never needs to ask the user to re-login just because
// 15 minutes passed. Refresh-token expiry (7 days) or revocation still
// forces a real logout, handled by the catch below.
let isRefreshing = false;
let pendingQueue = [];

function flushQueue(error, token) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  pendingQueue = [];
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const isAuthEndpoint = originalRequest.url?.includes('/auth/');

    if (status !== 401 || isAuthEndpoint || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // A refresh is already in flight — queue this request until it resolves
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      })
        .then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return client(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) throw new Error('No refresh token available');

      const { data } = await axios.post(`${BASE_URL}/api/v1/auth/refresh`, { refreshToken });
      const newAccessToken = data.data.accessToken;

      tokenStorage.setAccessToken(newAccessToken);
      // Auth Service rotates the refresh token on every use — persist the new one
      const fullSession = { ...tokenStorage.getUser(), accessToken: newAccessToken, refreshToken: data.data.refreshToken };
      tokenStorage.setSession(fullSession);

      flushQueue(null, newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return client(originalRequest);
    } catch (refreshError) {
      flushQueue(refreshError, null);
      tokenStorage.clear();
      window.location.href = '/login';
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default client;
