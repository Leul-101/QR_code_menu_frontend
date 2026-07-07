import { useState } from "react";
import { postFeedback } from "../../services/menuService.js";
import Spinner from "../common/Spinner.jsx";
import ThankYouModal from "../common/ThankYouModal.jsx";

/**
 * Floating feedback button + modal panel on HomePage (and CategoryPage,
 * which renders this same component).
 *
 * CORRECTED: an earlier version of this file added a required 1-5 star
 * rating, inferred from JS in a mockup export whose HTML never actually
 * contained the star markup it referenced. A later, confirmed-real export
 * of the same modal (and a real screenshot of the finished design) shows
 * no star rating at all — icon, title, subtitle, Comments label, textarea,
 * Submit button, "Thank you for helping us grow." Feedback is comment-only.
 * Star state/validation/markup removed below; postFeedback now sends only
 * { comment }.
 *
 * - Overlay: bg-on-background/40 + backdrop-blur-sm (NOT bg-primary/20 —
 *   rgba(46,21,11,0.4) in the source is on-background, not primary)
 * - Card: bg-surface-container-low, p-lg, shadow-xl (this specific modal
 *   uses plain shadow-xl, not the ambient-shadow class used elsewhere)
 * - Success now shows the shared ThankYouModal (real mockup: heart icon,
 *   confetti burst, "Thank You!") instead of the earlier local bottom
 *   toast — same confirmation used after ItemDetailPage's rating/comment
 *   submit, so the "thanks" moment is consistent everywhere in the app.
 */
function FeedbackPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [showThanks, setShowThanks] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await postFeedback({ comment });
      handleClose();
      setShowThanks(true);
    } catch (err) {
      setError(err.message || "Couldn't send feedback. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setComment("");
    setError(null);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Send feedback"
        className="ambient-shadow fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary transition-transform hover:opacity-90 active:scale-95"
      >
        <span className="material-symbols-outlined">chat</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-container-margin">
          <div
            className="absolute inset-0 bg-on-background/40 backdrop-blur-sm"
            onClick={handleClose}
          />

          <div className="relative w-full max-w-md overflow-hidden rounded-xl bg-surface-container-low p-lg shadow-xl">
            {/* Subtle dot texture, matches the real mockup */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-5"
              style={{
                backgroundImage:
                  "radial-gradient(#a23f00 0.5px, transparent 0.5px)",
                backgroundSize: "10px 10px",
              }}
            />

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="absolute right-sm top-sm z-10 flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-all hover:bg-surface-container-high active:scale-90"
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            <div className="mb-md text-center">
              <div className="mb-sm inline-flex h-16 w-16 items-center justify-center rounded-full bg-secondary-fixed">
                <span
                  className="material-symbols-outlined text-3xl text-secondary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  rate_review
                </span>
              </div>
              <h2 className="font-display text-headline-md text-primary">
                Your Feedback
              </h2>
              <p className="mt-xs px-sm text-body-md text-on-surface-variant">
                How was your Addis Café experience today?
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-lg">
                <label className="mb-xs block font-body text-label-lg uppercase tracking-wider text-on-surface-variant">
                  Comments
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts about your visit..."
                  rows={4}
                  className="w-full resize-none rounded-lg border border-outline-variant bg-surface-bright p-sm text-body-md text-on-surface outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary"
                />
              </div>

              {error && (
                <p className="mb-sm text-center text-label-lg text-error">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-sm rounded-xl bg-primary-container py-4 font-display text-headline-sm text-on-primary shadow-lg transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Spinner size={20} />
                    Processing...
                  </>
                ) : (
                  <>
                    Submit Feedback
                    <span className="material-symbols-outlined">send</span>
                  </>
                )}
              </button>
              <p className="mt-md text-center text-label-lg text-on-tertiary-container">
                Thank you for helping us grow.
              </p>
            </form>
          </div>
        </div>
      )}

      <ThankYouModal
        open={showThanks}
        onClose={() => setShowThanks(false)}
        message="Your feedback helps us brew better experiences for you."
      />
    </>
  );
}

export default FeedbackPopup;