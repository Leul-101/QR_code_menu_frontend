/**
 * Generic "nothing here yet" state. Unlike almost everything else built
 * in this project, there is NO mockup for this — I searched every staff
 * export (grep across all 30 code.html files for "empty", "no items", "no
 * comments", "no reviews") and found zero hits. Every list-bearing mockup
 * (Menu Management, Ratings & Comments, Statistics) was exported already
 * populated with example data, so an empty state was simply never
 * designed.
 *
 * Built to match this app's own established visual vocabulary instead of
 * inventing an unrelated look: icon in a soft circle, headline, short
 * message — same family as ErrorMessage.jsx and ConfirmDialog.jsx, just
 * without an error/danger color (uses surface-container-high /
 * on-surface-variant, not error-container) since "empty" isn't a failure.
 *
 * Usage:
 *   {items.length === 0 && (
 *     <EmptyState icon="rate_review" title="No reviews yet"
 *       message="Once customers leave a rating, it'll show up here." />
 *   )}
 */
function EmptyState({
  icon = "inbox",
  title = "Nothing here yet",
  message = "",
  action,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-xs px-container-margin py-xl text-center">
      <div className="mb-xs flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant">
        <span className="material-symbols-outlined text-[32px]">{icon}</span>
      </div>
      <h3 className="font-display text-headline-sm text-primary">{title}</h3>
      {message && (
        <p className="max-w-[280px] text-body-md text-on-surface-variant">
          {message}
        </p>
      )}
      {action && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-sm rounded-full border border-outline px-md py-xs font-label-lg text-primary transition-colors hover:bg-surface-container-high active:scale-95"
        >
          {action}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
