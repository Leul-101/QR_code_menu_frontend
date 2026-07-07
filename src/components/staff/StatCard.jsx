/**
 * Two variants, both taken directly from addis_caf_statistics_of_items_
 * detail — the only mockup that actually shows populated stat cards
 * (Dashboard's "Secondary Stats" bento grid is a genuinely EMPTY <div> in
 * both its success and loading exports; see DashboardPage.jsx file header
 * for why nothing was invented to fill it):
 *
 *   variant="hero" — the "Total Menu Items" summary card: icon in a
 *     secondary-tinted circle on the right, big display-lg number + unit
 *     label on the left, decorative blurred circle in the corner.
 *   variant="row"  — each "By Category" row: icon in a square
 *     surface-container tile on the left, category name, count +
 *     "Items" label on the right.
 */
function StatCard({ variant = "row", icon, label, value, unit = "Items" }) {
  if (variant === "hero") {
    return (
      <div className="relative flex items-center justify-between overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-sm shadow-[0_8px_20px_rgba(62,39,35,0.08)]">
        <div className="relative z-10">
          <p className="mb-base text-body-md font-body-md text-on-surface-variant">
            {label}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-display-lg text-secondary">
              {value}
            </span>
            <span className="text-body-md font-body-md text-secondary/80">
              {unit}
            </span>
          </div>
        </div>
        <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container/20">
          <span
            className="material-symbols-outlined text-[32px] text-secondary"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            {icon}
          </span>
        </div>
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-secondary-container/10 blur-xl" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-sm shadow-[0_4px_12px_rgba(62,39,35,0.05)] transition-transform active:scale-[0.98]">
      <div className="flex items-center gap-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-container text-primary-container">
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        <span className="font-medium text-body-lg font-body-lg text-primary">
          {label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-display text-price-display text-primary">
          {value}
        </span>
        <span className="text-label-lg font-label-lg text-on-surface-variant">
          {unit}
        </span>
      </div>
    </div>
  );
}

export default StatCard;
