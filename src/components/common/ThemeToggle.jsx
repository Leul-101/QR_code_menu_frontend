import useTheme from "../../hooks/useTheme.js";

/**
 * Small pill-shaped theme switch, fixed to the top-right corner of the
 * viewport so it's reachable from every route (customer + staff) without
 * touching any existing page's markup or layout.
 *
 * Track = surface-container-high, thumb = primary, icon swaps between
 * "dark_mode" / "light_mode" (Material Symbols, already loaded in
 * index.html and already used everywhere else in the app).
 */
function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="ambient-shadow fixed top-4 right-4 z-[60] flex h-8 w-16 items-center rounded-full bg-surface-container-high p-1 transition-colors duration-200 active:scale-95"
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full bg-primary text-on-primary transition-transform duration-200 ease-out ${
          isDark ? "translate-x-8" : "translate-x-0"
        }`}
      >
        <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
          {isDark ? "dark_mode" : "light_mode"}
        </span>
      </span>
    </button>
  );
}

export default ThemeToggle;
