import Spinner from "./Spinner.jsx";

/**
 * Full-page error state. Matches the composition repeated across all 11
 * error mockups: a large secondary-colored icon (with an optional small
 * error badge overlapping it), a headline, a short body message, and a
 * pill-shaped "Retry" button with a refresh icon.
 *
 * The icon differs per page in the designs (restaurant_menu for menu-ish
 * pages, wifi_off for connectivity, sentiment_dissatisfied for item detail)
 * so it's a prop, not hardcoded.
 *
 * Usage:
 *   if (error) return (
 *     <ErrorMessage
 *       title="Menu Unavailable"
 *       message="We're having trouble connecting to our kitchen. Please check your internet and try again."
 *       onRetry={refetch}
 *     />
 *   );
 *
 * `secondaryLabel`/`onSecondary` (Phase 4 addition): the real Menu
 * Management error mockup (addis_caf_menu_management_error) is the first
 * error state in this app with a second button — "Go to Dashboard" next to
 * Retry. Added as optional props rather than a new component: this
 * component's two other real callers, HomePage and CategoryPage, each show
 * exactly one button, so this is a no-op change for both (both new props
 * default undefined, so the second button doesn't render). ItemDetailPage
 * isn't a third caller — it deliberately opted out of this shared
 * component for its own local error markup (see its file header), so it's
 * unaffected either way. Not generalized further than these two real
 * cases — other staff pages' error states haven't been built yet, and this
 * project's pattern is to build against real evidence per page, not
 * pre-guess what a not-yet-built screen needs.
 */
function ErrorMessage({
  icon = "restaurant_menu",
  badgeIcon = "error",
  title = "Something went wrong",
  message = "We couldn't load this right now. Please check your connection and try again.",
  retryLabel = "Retry Connection",
  onRetry,
  isRetrying = false,
  secondaryLabel,
  onSecondary,
}) {
  return (
    <main className="flex w-full max-w-md flex-grow flex-col items-center justify-center px-container-margin pb-[90px] pt-[80px] text-center mx-auto">
      <div className="flex w-full flex-col items-center rounded-xl border border-outline-variant/10 bg-surface-container-lowest p-lg shadow-sm">
        <div className="relative mb-xl flex h-64 w-64 items-center justify-center">
          <div className="absolute inset-0 animate-pulse rounded-full bg-surface-container-high opacity-30" />
          <div className="relative flex flex-col items-center">
            <span
              className="material-symbols-outlined text-secondary"
              style={{ fontSize: 80, fontVariationSettings: "'wght' 300" }}
            >
              {icon}
            </span>
            {badgeIcon && (
              <span
                className="material-symbols-outlined absolute -bottom-2 -right-2 rounded-full bg-surface-container-lowest p-1 text-error"
                style={{ fontSize: 32 }}
              >
                {badgeIcon}
              </span>
            )}
          </div>
        </div>

        <h2 className="mb-sm font-display text-headline-md text-primary">
          {title}
        </h2>
        <p className="mb-xl max-w-[280px] text-body-md text-on-surface-variant">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="flex h-[56px] w-full max-w-[300px] items-center justify-center gap-3 rounded-full bg-secondary text-on-secondary shadow-lg transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
        >
          {isRetrying ? (
            <Spinner size={24} />
          ) : (
            <span className="material-symbols-outlined text-[24px]">
              refresh
            </span>
          )}
          <span className="text-label-lg uppercase tracking-widest">
            {isRetrying ? "Retrying..." : retryLabel}
          </span>
        </button>

        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className="mt-sm flex h-[48px] w-full max-w-[300px] items-center justify-center rounded-full border border-outline text-primary transition-all hover:bg-surface-container-high active:scale-95"
          >
            <span className="text-label-lg font-semibold">
              {secondaryLabel}
            </span>
          </button>
        )}
      </div>
    </main>
  );
}

export default ErrorMessage;
