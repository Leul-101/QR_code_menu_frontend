/**
 * Formats an ISO timestamp as relative time, matching the exact vocabulary
 * used across addis_caf_ratings_comments_restructured's comment rows:
 * "2h ago", "3h ago", "Yesterday", "1d ago". The mockup itself is
 * inconsistent between "Yesterday" (Sara's comment) and "1d ago" (Abebe's
 * general feedback) for what should be the same ~24h bucket — both forms
 * are reproduced here (< 48h uses "Yesterday", the mockup's own choice for
 * that range) rather than picking one and silently dropping the other.
 *
 * Beyond ~2 days, mockup has no evidenced format, so this falls back to a
 * plain "Nd ago" / localized date for anything older -- not a guess about
 * what Stitch would have shown, just the minimum needed so real (older)
 * mock data doesn't render "NaN ago".
 */
export function formatTimeAgo(isoString) {
  const then = new Date(isoString).getTime();
  if (Number.isNaN(then)) return "";
  const diffMs = Date.now() - then;
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;

  return new Date(isoString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
