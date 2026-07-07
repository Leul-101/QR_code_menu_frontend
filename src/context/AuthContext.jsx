import { createContext, useState, useCallback, useEffect } from "react";
import * as authService from "../services/authService.js";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

/**
 * Wraps the whole app (see App.jsx) so both customer and staff trees can
 * reach it, even though only staff currently uses it — same reasoning as
 * ErrorBoundary being outermost rather than staff-scoped.
 *
 * isLoading here means "still hydrating from localStorage on first mount,"
 * not "a login request is in flight" — StaffLayout's route guard needs to
 * tell those apart so it can show a brief spinner instead of incorrectly
 * bouncing an already-logged-in person to /staff/login for one frame.
 */
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const stored = authService.getStoredAuth();
    setUser(stored?.user ?? null);
    setIsLoading(false);
  }, []);

  // api.js's response interceptor clears storage and fires this event on a
  // real 401 (expired/invalid token) — it can't call setUser directly since
  // it has no access to this component's state, so this is the other half
  // of that seam.
  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener("staff-auth-expired", handleExpired);
    return () => window.removeEventListener("staff-auth-expired", handleExpired);
  }, []);

  const login = useCallback(async (identifier, password, remember = true) => {
    setError(null);
    try {
      const { user: loggedInUser } = await authService.login(
        identifier,
        password,
        remember
      );
      setUser(loggedInUser);
      return loggedInUser;
    } catch (err) {
      const message = err.message || "Login failed. Please try again.";
      setError(message);
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
