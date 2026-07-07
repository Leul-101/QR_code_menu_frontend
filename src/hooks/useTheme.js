import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext.jsx";

// Usage:
//   const { theme, isDark, toggleTheme } = useTheme();
function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}

export default useTheme;
