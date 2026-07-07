/**
 * Inline spinner for buttons mid-submit (Save Item, Login, Post Comment...).
 * This is the ONLY place a spinning icon appears in the designs — full-page
 * fetches use <Skeleton />, not this. Matches the exact pattern found in the
 * mockups' JS: a `progress_activity` icon with `animate-spin`.
 *
 * Usage inside a button:
 *   <button disabled={isSaving} className="... flex items-center justify-center gap-2">
 *     {isSaving ? <><Spinner /> Saving...</> : "Save Item"}
 *   </button>
 */
function Spinner({ size = 20, className = "" }) {
  return (
    <span
      className={`material-symbols-outlined animate-spin ${className}`}
      style={{ fontSize: size }}
      aria-hidden="true"
    >
      progress_activity
    </span>
  );
}

export default Spinner;
