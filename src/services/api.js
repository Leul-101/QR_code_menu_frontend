import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  // Backend auth is httpOnly-cookie based (admin_token), not a bearer
  // token — withCredentials is what makes the browser actually send that
  // cookie on cross-origin requests (frontend on :5173, backend on :5000)
  // and accept the Set-Cookie response back from login.
  withCredentials: true,
});

// Global error handling — surface API errors consistently
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Cookie is missing/expired/invalid. There's no client-side token to
      // clear anymore — the cookie itself is httpOnly and only the server
      // can clear it (see authService.logout calling POST /auth/logout).
      // This event is still how AuthContext finds out its session died,
      // since api.js can't reach into AuthContext's React state directly.
      window.dispatchEvent(new Event("staff-auth-expired"));
    }
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export default api;
