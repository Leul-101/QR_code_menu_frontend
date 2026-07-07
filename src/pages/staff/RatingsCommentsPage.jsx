import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi.js";
import {
  getItemReviews,
  getGeneralFeedback,
  deleteComment,
  deleteFeedback,
} from "../../services/staffService.js";
import FeedbackCard from "../../components/staff/FeedbackCard.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorMessage from "../../components/common/ErrorMessage.jsx";
import ItemImage from "../../components/common/ItemImage.jsx";

/**
 * RatingsCommentsPage — built from addis_caf_ratings_comments_restructured
 * (success), _loading, and _error. Read staffService.js's file header
 * before assuming this will look as populated as the mockup: real mock
 * data has 2 comments on 1 item, not the mockup's 4 items / ~800 combined
 * reviews. That's not a bug in this page, it's honest real-data output —
 * see staffService.js for why nothing was padded out to look fuller.
 *
 * Tabs are real React state, not the mockup's raw DOM class-toggling
 * script. Default expanded item: the mockup ships with the FIRST item's
 * comments visibly expanded and the rest collapsed — reproduced literally
 * (first item in the list starts expanded), since that's the one piece of
 * default-state evidence the export actually shows.
 *
 * Delete confirmation reuses the already-generic ConfirmDialog (same
 * component as Menu Management's item delete and AddCategoryPage's
 * category delete) — addis_caf_delete_confirmation_pop_up_2's message
 * ("delete this comment") is this exact page's real evidence for that
 * reuse, not a guess. Success feedback mirrors MenuManagementPage's
 * DeleteSuccessToast verbatim rather than introducing a third variant —
 * still flagging, as before, that three copies of the same 25 lines is
 * real debt worth consolidating, not a new decision to re-litigate here.
 */

function HeaderBar({ onBack }) {
  return (
    <header className="ambient-shadow fixed top-0 z-50 flex h-16 w-full items-center bg-surface px-container-margin">
      <button
        type="button"
        aria-label="Back to Dashboard"
        onClick={onBack}
        className="-ml-2 p-2 text-primary transition-transform active:scale-95"
      >
        <span className="material-symbols-outlined">arrow_back</span>
      </button>
      <h1 className="font-display text-headline-md font-bold text-secondary">
        Ratings &amp; Comments
      </h1>
    </header>
  );
}

function DeleteSuccessToast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 1800);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-primary-container/20 p-gutter backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-lg bg-surface-bright shadow-[0_20px_50px_rgba(62,39,35,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pb-sm pt-lg">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container/20 text-secondary">
            <span className="material-symbols-outlined text-[32px]">
              check_circle
            </span>
          </div>
        </div>
        <div className="px-lg pb-lg text-center">
          <h2 className="font-display text-headline-sm text-primary">
            {message}
          </h2>
        </div>
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <>
      <div className="mb-md grid grid-cols-2 gap-4">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
      <div className="mb-md flex gap-2">
        <Skeleton className="h-11 flex-1 rounded-lg" />
        <Skeleton className="h-11 flex-1 rounded-lg" />
      </div>
      <div className="space-y-md">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    </>
  );
}

function ItemReviewRow({ review, isExpanded, onToggle, onDeleteComment }) {
  const { item, avgRating, reviewCount, comments } = review;
  return (
    <div className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-[0_8px_20px_rgba(62,39,35,0.08)]">
      <button
        type="button"
        onClick={onToggle}
        className={`flex w-full items-center gap-md p-sm text-left ${
          isExpanded ? "border-b border-surface-container" : ""
        }`}
      >
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
          <ItemImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex-grow">
          <h3 className="font-display text-headline-sm text-primary">{item.name}</h3>
          <div className="mt-xs flex items-center gap-1">
            <span
              className="material-symbols-outlined text-lg text-secondary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              star
            </span>
            <span className="font-display text-price-display text-primary">
              {avgRating.toFixed(1)}
            </span>
            <span className="ml-1 text-label-lg font-label-lg text-on-surface-variant">
              ({reviewCount} review{reviewCount === 1 ? "" : "s"})
            </span>
          </div>
        </div>
        <span
          className={`material-symbols-outlined text-on-surface-variant transition-transform duration-300 ${
            isExpanded ? "rotate-180" : ""
          }`}
        >
          expand_more
        </span>
      </button>
      {isExpanded && (
        <div className="space-y-md bg-surface-container-low px-sm py-md">
          {comments.map((c, i) => (
            <FeedbackCard
              key={c.id}
              name={c.name}
              rating={c.rating}
              comment={c.comment}
              createdAt={c.created_at}
              bordered={i > 0}
              onDelete={() => onDeleteComment(item.id, c.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RatingsCommentsPage() {
  const navigate = useNavigate();
  const goToDashboard = () => navigate("/staff/dashboard");

  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    error: reviewsError,
    refetch: refetchReviews,
  } = useApi(getItemReviews);
  const {
    data: feedbackData,
    isLoading: feedbackLoading,
    error: feedbackError,
    refetch: refetchFeedback,
  } = useApi(getGeneralFeedback);

  const [itemReviews, setItemReviews] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const hasDefaultedExpanded = useRef(false);

  useEffect(() => {
    if (!reviewsData) return;
    setItemReviews(reviewsData);
    if (!hasDefaultedExpanded.current) {
      setExpandedId(reviewsData[0]?.item.id ?? null);
      hasDefaultedExpanded.current = true;
    }
  }, [reviewsData]);

  useEffect(() => {
    if (feedbackData) setFeedback(feedbackData);
  }, [feedbackData]);

  const [activeTab, setActiveTab] = useState("items"); // "items" | "general"
  const [deleteTarget, setDeleteTarget] = useState(null); // { type, id, itemId? }
  const [isDeleting, setIsDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const { overallAvg, totalReviews } = useMemo(() => {
    if (!itemReviews || itemReviews.length === 0) {
      return { overallAvg: 0, totalReviews: 0 };
    }
    // Use the per-item avgRating (weighted by reviewCount) instead of
    // individual comment ratings, since the backend doesn't return
    // a rating per comment (ratings and comments are separate tables).
    const total = itemReviews.reduce((sum, r) => sum + r.reviewCount, 0);
    const weightedSum = itemReviews.reduce(
      (sum, r) => sum + r.avgRating * r.reviewCount,
      0
    );
    const avg = total ? weightedSum / total : 0;
    return { overallAvg: avg, totalReviews: total };
  }, [itemReviews]);

  const isLoading = reviewsLoading || feedbackLoading;
  const loadError = reviewsError || feedbackError;

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === "comment") {
        await deleteComment(deleteTarget.id);
        setItemReviews((prev) =>
          prev
            .map((r) => {
              if (r.item.id !== deleteTarget.itemId) return r;
              const comments = r.comments.filter((c) => c.id !== deleteTarget.id);
              if (comments.length === 0) return null;
              const avgRating =
                comments.reduce((s, c) => s + c.rating, 0) / comments.length;
              return { ...r, comments, reviewCount: comments.length, avgRating };
            })
            .filter(Boolean)
        );
      } else {
        await deleteFeedback(deleteTarget.id);
        setFeedback((prev) => prev.filter((f) => f.id !== deleteTarget.id));
      }
      setDeleteTarget(null);
      setSuccessMessage("Comment Deleted Successfully");
    } catch {
      // Dialog stays open on failure — no evidenced error state for this
      // specific path, same handling as Menu Management/AddCategory.
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <HeaderBar onBack={goToDashboard} />
        <main className="space-y-lg px-container-margin pt-20">
          <PageSkeleton />
        </main>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-background">
        <HeaderBar onBack={goToDashboard} />
        <ErrorMessage
          icon="error"
          title="We're having trouble loading reviews."
          message="We couldn't load the feedback at this time. Please check your connection and refresh."
          retryLabel="Retry Connection"
          onRetry={() => {
            refetchReviews();
            refetchFeedback();
          }}
          secondaryLabel="Go to Dashboard"
          onSecondary={goToDashboard}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <HeaderBar onBack={goToDashboard} />

      <main className="px-container-margin pt-20">
        <div className="mb-md grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-surface-container-low p-md shadow-[0_8px_20px_rgba(62,39,35,0.08)]">
            <p className="text-label-lg font-label-lg text-on-surface-variant">
              Average Rating
            </p>
            <div className="mt-1 flex items-end gap-1">
              <span className="font-display text-display-lg text-primary">
                {totalReviews ? overallAvg.toFixed(1) : "—"}
              </span>
              {totalReviews > 0 && (
                <span
                  className="material-symbols-outlined pb-2 text-secondary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              )}
            </div>
          </div>
          <div className="rounded-xl bg-surface-container-low p-md shadow-[0_8px_20px_rgba(62,39,35,0.08)]">
            <p className="text-label-lg font-label-lg text-on-surface-variant">
              Total Reviews
            </p>
            <div className="mt-1 flex items-end gap-1">
              <span className="font-display text-display-lg text-primary">
                {totalReviews.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-md flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("items")}
            className={`flex-1 rounded-lg py-3 text-center font-label-lg shadow-sm transition-all duration-200 ${
              activeTab === "items"
                ? "border-b-2 border-secondary text-secondary"
                : "text-on-surface-variant hover:bg-surface-container-high hover:text-secondary"
            }`}
          >
            Menu Item Reviews
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`flex-1 rounded-lg py-3 text-center font-label-lg shadow-sm transition-all duration-200 ${
              activeTab === "general"
                ? "border-b-2 border-secondary text-secondary"
                : "text-on-surface-variant hover:bg-surface-container-high hover:text-secondary"
            }`}
          >
            General Feedback
          </button>
        </div>

        {activeTab === "items" ? (
          itemReviews && itemReviews.length > 0 ? (
            <div className="space-y-md">
              {itemReviews.map((review) => (
                <ItemReviewRow
                  key={review.item.id}
                  review={review}
                  isExpanded={expandedId === review.item.id}
                  onToggle={() =>
                    setExpandedId((cur) => (cur === review.item.id ? null : review.item.id))
                  }
                  onDeleteComment={(itemId, commentId) =>
                    setDeleteTarget({ type: "comment", id: commentId, itemId })
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="rate_review"
              title="No reviews yet"
              message="Once customers leave a rating on a menu item, it'll show up here."
            />
          )
        ) : feedback && feedback.length > 0 ? (
          <div className="space-y-md rounded-xl bg-surface-container-lowest p-md shadow-[0_8px_20px_rgba(62,39,35,0.08)]">
            {feedback.map((f, i) => (
              <FeedbackCard
                key={f.id}
                name={f.name}
                comment={f.comment}
                createdAt={f.created_at}
                bordered={i > 0}
                onDelete={() => setDeleteTarget({ type: "feedback", id: f.id })}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="chat"
            title="No feedback yet"
            message="General feedback submitted from the Home page will show up here."
          />
        )}
      </main>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemLabel="comment"
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      {successMessage && (
        <DeleteSuccessToast
          message={successMessage}
          onClose={() => setSuccessMessage(null)}
        />
      )}
    </div>
  );
}

export default RatingsCommentsPage;