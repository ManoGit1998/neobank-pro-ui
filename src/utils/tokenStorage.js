// All NeoBank API traffic goes through the API Gateway on :8080 — the
// frontend never talks to an individual microservice directly. This mirrors
// how a real client (web or mobile) would be configured in production: one
// base URL, one place that knows the backend topology.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:2000';

const ACCESS_TOKEN_KEY = 'neobank_access_token';
const REFRESH_TOKEN_KEY = 'neobank_refresh_token';
const USER_KEY = 'neobank_user';

// Deliberately using localStorage here for a buildable demo project — in a
// production banking app, the refresh token in particular should live in an
// HttpOnly cookie set by the server, never readable by JS, to limit XSS
// blast radius. The dev document's Auth Service README calls this out too.
export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  getUser: () => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  setSession: ({ accessToken, refreshToken, ...user }) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  setAccessToken: (accessToken) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  },

  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export { BASE_URL };
