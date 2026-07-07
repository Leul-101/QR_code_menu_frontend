import api from "./api.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

// The real backend is cookie-based (httpOnly admin_token) — there is no
// token for JS to read or store. USER_KEY below is just a local UI cache
// so the staff layout doesn't flash a login screen on every refresh; the
// actual auth check happens server-side on every request, and api.js's
// 401 interceptor is what forces a logout if that cookie is gone/expired.
const USER_KEY = "staff_user";

/**
 * Mock staff directory, used only when VITE_USE_MOCK=true. The real
 * backend's Admin table has no name/email/role columns — just
 * id/username — so MOCK_STAFF below is intentionally kept minimal to
 * match, rather than pretending a richer user model exists.
 */
const MOCK_STAFF = [
  { id: 1, username: "keber@addis.cafe", password: "addis123" },
  { id: 2, username: "leul@addis.cafe", password: "addis123" },
];

function persist(user, remember) {
  const store = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  store.setItem(USER_KEY, JSON.stringify(user));
  other.removeItem(USER_KEY);
}

export const login = async (identifier, password, remember = true) => {
  if (USE_MOCK) {
    const match = MOCK_STAFF.find(
      (s) =>
        s.username.toLowerCase() === identifier.trim().toLowerCase() &&
        s.password === password
    );
    if (!match) throw new Error("Invalid username or password.");
    const { password: _unused, ...user } = match;
    persist(user, remember);
    return { user };
  }

  // Real backend expects { username, password } and only ever returns the
  // username back as a bare string (not a user object) — see
  // auth_controller.js's adminLoginController. Wrapping it here keeps the
  // rest of the app working with a { id?, username } shaped object like
  // MOCK_STAFF above, instead of leaking that quirk further up.
  const res = await api.post("/auth/login", { username: identifier, password });
  const user = { username: res.data.user };
  persist(user, remember);
  return { user };
};

export const logout = async () => {
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(USER_KEY);
  if (!USE_MOCK) {
    // Best-effort: clear the httpOnly cookie server-side. Ignore failures
    // (e.g. already-expired session) — local state is cleared either way.
    try {
      await api.post("/auth/logout");
    } catch {
      // already logged out / cookie already gone — nothing more to do
    }
  }
};

// Called once on app load to hydrate auth state without a network round
// trip. This is optimistic: with cookie auth there's no token to
// validate client-side, so a stale cached user here just means the first
// real API call will 401 and api.js's interceptor will force a logout.
export const getStoredAuth = () => {
  const rawUser =
    localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
  if (!rawUser) return null;
  try {
    return { user: JSON.parse(rawUser) };
  } catch {
    return null;
  }
};
