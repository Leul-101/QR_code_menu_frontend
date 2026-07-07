import { Link } from "react-router-dom";

/**
 * Category pill for the Home page category rail.
 *
 * CORRECTED against the real mockup (screen.png / code.html): chips DO have
 * an icon + label, not text-only as previously (incorrectly) assumed.
 * Matches the real markup: bg-surface-container-low, rounded-full,
 * ambient-shadow, filled Material Symbol in secondary color + label-lg text.
 */
function CategoryChip({ id, name, icon }) {
  return (
    <Link
      to={`/category/${id}`}
      className="ambient-shadow flex flex-shrink-0 items-center gap-xs whitespace-nowrap rounded-full bg-surface-container-low px-4 py-2 transition-colors hover:bg-surface-container-high"
    >
      {icon && (
        <span
          className="material-symbols-outlined text-secondary text-[20px]"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {icon}
        </span>
      )}
      <span className="text-label-lg font-semibold text-on-surface">
        {name}
      </span>
    </Link>
  );
}

export default CategoryChip;
