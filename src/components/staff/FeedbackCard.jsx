import { formatTimeAgo } from "../../utils/formatTimeAgo.js";

/**
 * A single comment/feedback row. Built from addis_caf_ratings_comments_
 * restructured's two visually distinct-but-structurally-identical row
 * types:
 *   - Item review comment (inside an expanded item card): name + 5-star
 *     row + timestamp + delete button, then the comment text.
 *   - General feedback entry (flat tab list): name + timestamp + delete
 *     button, then the comment text — no star row, since general
 *     feedback (FeedbackPopup, Phase 1) never collects a rating.
 * `rating` is optional for exactly that reason: pass it for item reviews,
 * omit it for general feedback, and the star row simply doesn't render.
 *
 * `name` may be null (FeedbackPopup never asks for one) — renders
 * "Anonymous", matching the real mockup's own "Anonymous" row.
 *
 * `bordered`: the mockup draws a border-t between the 2nd+ comment in an
 * expanded item's list, but not above the 1st (which instead sits below
 * the item's own header via a different border). Left as a prop so the
 * parent list controls it per-position rather than this component
 * guessing its own list index.
 *
 * One deliberate deviation from the literal markup: the real HTML has
 * name-block, timestamp, and delete-button as three flat siblings under
 * one `justify-between` row. With three items, CSS space-between puts the
 * timestamp floating at the row's horizontal midpoint, not next to the
 * delete button — that's almost certainly unintentional export noise
 * (the same class of thing already caught and not reproduced elsewhere
 * in this project — inconsistent desktop nav, phantom filter chips),
 * not a deliberate design choice nobody would actually want. Timestamp
 * and delete button are grouped in their own right-aligned cluster here
 * instead, which is what every comparable row elsewhere in this app
 * already does.
 */
function FeedbackCard({ name, rating, comment, createdAt, onDelete, bordered = false }) {
  return (
    <div className={`flex flex-col gap-2 ${bordered ? "border-t border-surface-variant pt-md" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-label-lg font-bold text-on-surface">
            {name || "Anonymous"}
          </p>
          {rating != null && (
            <div className="mt-0.5 flex gap-0.5 text-[12px] text-secondary">
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className="material-symbols-outlined scale-75"
                  style={{ fontVariationSettings: `'FILL' ${n <= rating ? 1 : 0}` }}
                >
                  star
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-xs">
          <p className="text-label-lg font-label-lg text-on-surface-variant">
            {formatTimeAgo(createdAt)}
          </p>
          <button
            type="button"
            title="Delete Comment"
            aria-label="Delete comment"
            onClick={onDelete}
            className="flex items-center justify-center rounded-full p-1 text-error transition-colors hover:bg-error-container active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </div>
      <p className="text-body-md leading-relaxed text-on-surface-variant">
        {comment}
      </p>
    </div>
  );
}

export default FeedbackCard;
