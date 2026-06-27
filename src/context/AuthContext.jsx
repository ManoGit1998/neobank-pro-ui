import { createContext, useState, useCallback, useMemo } from 'react';
import { authApi } from '../api/auth';
import { tokenStorage } from '../utils/tokenStorage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const login = useCallback(async (email, password) => {
    setIsAuthenticating(true);
    try {
      const { data } = await authApi.login({ email, password });
      const session = data.data;
      tokenStorage.setSession(session);
      const sessionUser = {
        userUuid: session.userUuid,
        email: session.email,
        firstName: session.firstName,
        lastName: session.lastName,
        role: session.role,
      };
      setUser(sessionUser);
      return sessionUser;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setIsAuthenticating(true);
    try {
      const { data } = await authApi.register(payload);
      const session = data.data;
      tokenStorage.setSession(session);
      const sessionUser = {
        userUuid: session.userUuid,
        email: session.email,
        firstName: session.firstName,
        lastName: session.lastName,
        role: session.role,
      };
      setUser(sessionUser);
      return sessionUser;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the server-side logout call fails (e.g. token already
      // expired), we still want to clear local state and send the user
      // back to login — a failed logout call should never trap someone
      // in a logged-in-looking UI with a dead token.
    } finally {
      tokenStorage.clear();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, isAuthenticating, login, register, logout }),
    [user, isAuthenticating, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
