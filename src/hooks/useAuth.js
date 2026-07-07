import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";

// Usage:
//   const { user, isAuthenticated, isLoading, login, logout, error } = useAuth();
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

export default useAuth;
