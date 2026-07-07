import { useEffect, useState } from "react";

/**
 * ThankYouModal — built directly from the real "Addis Café - Thank You"
 * mockup: heart icon in a soft circle, two faint rotated coffee-bean icons
 * flanking it, "Thank You!" headline, one line of body copy, confetti burst
 * on open, dismiss on backdrop click.
 *
 * Judgment calls made without direct mockup evidence (flagging, not
 * hiding):
 *   - The mockup's own script wires a #close-modal button, but no such
 *     button exists anywhere in its markup — same "JS references markup
 *     that was stripped from the export" pattern seen once before in this
 *     build (the FeedbackPopup star rating). Rather than reproduce a
 *     close button that was never actually shown, this auto-dismisses
 *     after a few seconds AND closes on backdrop click / Escape, so the
 *     person is never stuck looking at it with no way out.
 *   - Confetti is reimplemented in React state instead of the mockup's
 *     direct DOM manipulation (createElement/appendChild), since that
 *     approach fights React's render cycle. Same visual result: ~15
 *     particles bursting outward from center, colors alternate secondary /
 *     secondary-fixed, 1-2s randomized duration each.
 *
 * Shared across all three submission surfaces in the app (FeedbackPopup on
 * Home + Category, ItemDetailPage's rating/comment form) rather than
 * duplicated three times, since it's the same confirmation regardless of
 * what was submitted — only the `message` prop changes.
 */
function ThankYouModal({
  open,
  onClose,
  message = "Your feedback helps us brew better experiences for you.",
  autoCloseMs = 3200,
}) {
  const [confetti, setConfetti] = useState([]);

  useEffect(() => {
    if (!open) {
      setConfetti([]);
      return;
    }
    const burst = setTimeout(() => {
      setConfetti(
        Array.from({ length: 15 }, (_, i) => {
          const angle = Math.random() * Math.PI * 2;
          const distance = 50 + Math.random() * 150;
          return {
            id: i,
            x: Math.cos(angle) * distance,
            y: Math.sin(angle) * distance,
            color: i % 2 === 0 ? "#a23f00" : "#ffdbcd",
            duration: 1000 + Math.random() * 1000,
          };
        })
      );
    }, 400);
    const dismiss = setTimeout(onClose, autoCloseMs);
    return () => {
      clearTimeout(burst);
      clearTimeout(dismiss);
    };
  }, [open, onClose, autoCloseMs]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-container-margin bg-primary/20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="modal-enter relative flex w-full max-w-sm flex-col items-center overflow-hidden rounded-[2rem] border border-surface-container-highest bg-background p-lg text-center shadow-[0_20px_50px_rgba(62,39,35,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="bg-pattern pointer-events-none absolute inset-0 opacity-10"
        />

        <div className="relative mb-md">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary-fixed shadow-inner">
            <span
              className="material-symbols-outlined text-secondary text-[48px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              favorite
            </span>
          </div>
          <div className="absolute -right-2 -top-1 rotate-12">
            <span className="material-symbols-outlined text-secondary opacity-40">
              coffee
            </span>
          </div>
          <div className="absolute -bottom-2 -left-1 -rotate-12">
            <span className="material-symbols-outlined text-secondary opacity-20">
              coffee
            </span>
          </div>

          {confetti.map((c) => (
            <span
              key={c.id}
              className="confetti-piece"
              style={{
                "--x": `${c.x}px`,
                "--y": `${c.y}px`,
                background: c.color,
                animationDuration: `${c.duration}ms`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 space-y-sm">
          <h2 className="font-display text-display-lg text-primary">
            Thank You!
          </h2>
          <p className="mx-auto max-w-[280px] text-body-lg leading-relaxed text-on-surface-variant">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ThankYouModal;
