import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi.js";
import {
  getItemById,
  postComment,
} from "../../services/menuService.js";
import Skeleton from "../../components/common/Skeleton.jsx";
import Spinner from "../../components/common/Spinner.jsx";
import ItemImage from "../../components/common/ItemImage.jsx";
import StarRatingInput from "../../components/customer/StarRatingInput.jsx";
import ThankYouModal from "../../components/common/ThankYouModal.jsx";
import { formatPrice } from "../../utils/formatPrice.js";

/**
 * ItemDetailPage — built directly against the three real mockups
 * (addis_caf_item_detail_success / _loading_aligned / _error_aligned).
 *
 * Real, evidenced features this page adds that didn't exist before:
 *   - A per-item 1-5 star rating + comment form ("Rate this item"),
 *     distinct from the whole-cafe FeedbackPopup FAB. This is NOT the
 *     star rating that was removed from FeedbackPopup earlier — that
 *     removal was correct (no markup evidence there, ever). This one has
 *     real star-button markup in the mockup.
 *
 *     Write-only by design: comments and ratings are staff-only reading
 *     (see StatisticsPage/staffService.getItemReviews) — customers submit
 *     but never see other people's comments here, and the backend has no
 *     public read endpoint for this on purpose. The name field originally
 *     in postComment's signature was removed too — the backend's
 *     ItemFeedback table ties a comment to an anonymous session, not a
 *     display name, so there was never a real place for a name to go.
 *
 * Judgment calls made without direct mockup evidence (flagging, not
 * hiding):
 *   - Error state is its own local markup, not the shared ErrorMessage
 *     component. Checked: the real error mockup's card (compact 96px
 *     icon circle, no error badge overlay, ambient-shadow card wrapper,
 *     non-pill rounded-lg retry button, no uppercase label) structurally
 *     differs from ErrorMessage's composition. Forcing it through the
 *     shared component would lose those real differences.
 *   - "Rating Summary" section: mockup has an empty <!-- Rating Summary
 *     --> comment with nothing under it. Not built — no evidence for
 *     what it should contain.
 *   - "Made with" ingredient icons: mockup shows exactly two real
 *     examples (Double Espresso -> coffee_maker, Steamed Milk ->
 *     water_drop). There's no icon-per-ingredient mapping anywhere in
 *     this app for the other ~15 ingredient strings across menu.json.
 *     Rather than invent 15 icon choices, ingredientIcon() below only
 *     matches the two evidenced keywords and falls back to one neutral
 *     icon ("eco") for everything else.
 *   - The mockup's bottom "Floating Action Button (Add to Cart)" is a
 *     literally empty glass-panel div in all three states — no button,
 *     no icon, nothing. There's no cart feature anywhere else in this
 *     app (confirmed earlier in this build). Rendering a permanently
 *     empty frosted bar at the bottom of every item page would look like
 *     a bug, not empty space, so I skipped it rather than reproduce dead
 *     markup. Say the word if a cart is actually coming and I'll add the
 *     shell back.
 */

function ingredientIcon(name) {
  const lower = name.toLowerCase();
  if (lower.includes("espresso") || lower.includes("coffee")) return "coffee_maker";
  if (lower.includes("milk") || lower.includes("water") || lower.includes("ice")) return "water_drop";
  return "eco";
}

function ItemDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background pb-xl">
      <div className="relative h-[400px] w-full">
        <button
          disabled
          aria-hidden="true"
          className="ambient-shadow absolute left-container-margin top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest/80"
        >
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
        <Skeleton className="h-full w-full rounded-b-xl" />
      </div>
      <main className="mx-auto -mt-md flex max-w-md flex-col gap-lg px-container-margin pt-sm">
        <header className="flex items-start justify-between gap-sm">
          <div className="flex flex-col gap-1">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-6 w-16" />
        </header>
        <section className="flex flex-col gap-xs">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="mt-xs h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </section>
        <section className="flex flex-col gap-md border-t border-surface-container-highest pt-md">
          <Skeleton className="h-6 w-1/4" />
          <div className="flex flex-col gap-xs">
            <Skeleton className="h-5 w-20" />
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-6 w-6 rounded-full" />
              ))}
            </div>
          </div>
          <div className="ambient-shadow flex flex-col gap-sm rounded-xl bg-surface-container-low p-sm">
            <Skeleton className="h-16 w-full rounded-lg" />
            <div className="flex justify-end">
              <Skeleton className="h-10 w-24 rounded-lg" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function ItemDetailError({ onRetry }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative h-24 w-full">
        <button
          type="button"
          aria-label="Go back"
          onClick={() => navigate("/")}
          className="ambient-shadow absolute left-container-margin top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest/80 backdrop-blur transition-transform hover:scale-105 active:scale-95"
        >
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
      </div>
      <main className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-md px-container-margin pb-xl pt-xl text-center">
        <div className="ambient-shadow flex w-full flex-col items-center gap-md rounded-xl bg-surface-container-lowest p-lg">
          <div className="mb-sm flex h-24 w-24 items-center justify-center rounded-full bg-surface-container-highest">
            <span className="material-symbols-outlined text-secondary text-[48px]">
              sentiment_dissatisfied
            </span>
          </div>
          <div className="flex flex-col gap-xs">
            <h1 className="font-display text-headline-md text-on-surface">
              Oops! Something went wrong.
            </h1>
            <p className="text-body-lg leading-relaxed text-on-surface-variant">
              We couldn't load the details for this item. Please check your
              connection or try again.
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="mt-md w-full rounded-lg bg-secondary py-sm text-label-lg text-on-primary shadow-lg transition-all hover:opacity-90 active:scale-95"
          >
            Retry
          </button>
        </div>
      </main>
    </div>
  );
}

function ItemDetailPage() {
  const { itemId } = useParams();
  const navigate = useNavigate();

  const {
    data: item,
    isLoading: itemLoading,
    error: itemError,
    refetch: refetchItem,
  } = useApi(() => getItemById(itemId), [itemId]);

  const [rating, setRating] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showThanks, setShowThanks] = useState(false);

  if (itemLoading) return <ItemDetailSkeleton />;
  if (itemError) return <ItemDetailError onRetry={refetchItem} />;

  // Previously required commentText to be non-empty, which made a
  // rating-only submission impossible even though the star widget is its
  // own standalone input. A person should be able to submit just a rating,
  // just a comment, or both — only block when there's genuinely nothing to
  // send.
  const canSubmit = (rating > 0 || commentText.trim()) && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await postComment(itemId, {
        comment: commentText.trim(),
        rating,
      });
      setCommentText("");
      setRating(0);
      setShowThanks(true);
    } catch {
      // Mock mode never fails here; a real backend failure just leaves the
      // form filled in so the person can retry — no mockup evidence for a
      // dedicated inline error state on this specific form.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative h-[400px] w-full">
        <button
          type="button"
          aria-label="Go back"
          onClick={() => navigate("/")}
          className="ambient-shadow absolute left-container-margin top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest/80 backdrop-blur transition-transform hover:scale-105 active:scale-95"
        >
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
        <ItemImage
          src={item.image}
          alt={item.name}
          className="h-full w-full rounded-b-xl object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      <main className="relative z-20 mx-auto -mt-md flex max-w-md flex-col gap-lg px-container-margin pb-xl pt-sm">
        <header className="flex items-start justify-between gap-sm">
          <div>
            <h1 className="font-display text-headline-md text-on-surface">
              {item.name}
            </h1>
            {item.short_description && (
              <p className="mt-base text-body-md text-on-surface-variant">
                {item.short_description}
              </p>
            )}
          </div>
          <div className="text-right">
            <span className="font-display text-price-display text-primary">
              {formatPrice(item.price)}
            </span>
          </div>
        </header>

        <section className="space-y-xs">
          <h2 className="font-display text-headline-sm text-on-surface">
            About this item
          </h2>
          <p className="text-body-lg leading-relaxed text-on-surface-variant">
            {item.description}
          </p>
        </section>

        {item.ingredients?.length > 0 && (
          <section className="space-y-sm">
            <h2 className="font-display text-headline-sm text-on-surface">
              Made with
            </h2>
            <div className="flex flex-wrap gap-xs">
              {item.ingredients.map((ing) => (
                <div
                  key={ing}
                  className="flex items-center gap-xs rounded-lg border border-outline-variant bg-surface-container px-sm py-xs"
                >
                  <span className="material-symbols-outlined text-secondary text-[18px]">
                    {ingredientIcon(ing)}
                  </span>
                  <span className="text-body-md text-on-surface">{ing}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-md border-t border-surface-container-highest pt-md">
          <h2 className="font-display text-headline-sm text-on-surface">
            Rate this item
          </h2>

          <StarRatingInput value={rating} onChange={setRating} />

          <div className="ambient-shadow flex flex-col gap-sm rounded-xl bg-surface-container-lowest p-sm">
            <textarea
              rows={2}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="w-full resize-none rounded-lg border border-outline-variant bg-surface-bright p-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="ambient-shadow flex items-center gap-xs rounded-lg bg-secondary px-sm py-xs text-label-lg text-on-primary transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
              >
                {submitting ? <Spinner size={16} /> : "Submit"}
              </button>
            </div>
          </div>
        </section>
      </main>

      <ThankYouModal
        open={showThanks}
        onClose={() => setShowThanks(false)}
        message="Your rating and comment help us brew better experiences for you."
      />
    </div>
  );
}

export default ItemDetailPage;
