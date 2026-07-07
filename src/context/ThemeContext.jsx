import { createContext, useState, useCallback, useEffect } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const ThemeContext = createContext(null);

const STORAGE_KEY = "addis-theme";
const DEFAULT_THEME = "dark";

/**
 * Wraps the whole app (see App.jsx), same reasoning as AuthProvider being
 * outermost — both customer and staff trees should be able to toggle
 * theme, not just one.
 *
 * The theme is applied by setting data-theme="light" | "dark" on
 * <html>, which index.css's :root[data-theme="light"] block reads to
 * override the dark ("Obsidian Brew") values Tailwind's @theme block
 * declares by default. index.html also sets this attribute synchronously
 * before React hydrates (reading the same localStorage key) so there's
 * no flash of the wrong theme on load.
 */
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_THEME;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : DEFAULT_THEME;
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const value = {
    theme,
    isDark: theme === "dark",
    toggleTheme,
    setTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export default ThemeProvider;
