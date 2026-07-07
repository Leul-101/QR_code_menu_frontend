/**
 * Controlled 1-5 star rating input. Built directly from the real Item
 * Detail mockup's "Rate us" widget (addis_caf_item_detail_success): five
 * star buttons, unfilled = text-outline-variant, filled = text-secondary
 * via the FILL variable-font axis (same trick used for category icons and
 * the feedback popup's icon badge elsewhere in this app).
 *
 * Unlike FeedbackPopup's now-removed star rating (which never had real
 * markup evidence and was correctly deleted), this one is real: the
 * mockup's star buttons and FILL-toggling JS both exist and agree.
 *
 * value: current rating (0 = unrated, 1-5). onChange(nextValue): required.
 */
function StarRatingInput({ value = 0, onChange, label = "Rate us" }) {
  return (
    <div className="flex flex-col gap-xs">
      {label && (
        <h3 className="font-display text-headline-sm text-secondary">
          {label}
        </h3>
      )}
      <div
        className="flex gap-1 text-outline-variant"
        role="radiogroup"
        aria-label="Star rating"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={filled}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              onClick={() => onChange(star === value ? 0 : star)}
              className={`transition-colors hover:text-secondary ${
                filled ? "text-secondary" : ""
              }`}
            >
              <span
                className="material-symbols-outlined"
                style={{
                  fontVariationSettings: `'FILL' ${filled ? 1 : 0}`,
                }}
              >
                star
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default StarRatingInput;
