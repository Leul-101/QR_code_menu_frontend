import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi.js";
import { getCategories } from "../../services/menuService.js";
import { createMenuItem } from "../../services/staffService.js";
import ItemForm from "../../components/staff/ItemForm.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";

/**
 * AddItemPage — built from addis_caf_add_new_item_with_ingredients
 * (success), _loading (skeleton), and _error.
 *
 * Categories are fetched (menuService.getCategories, already built in
 * Phase 2) rather than hardcoded — the mockup's <select> options
 * ("Ethiopian Coffee", "Cold Beverages", "Desserts"...) are Stitch
 * placeholder text that doesn't match this project's real 5 categories
 * (Cake/Coffee/Food/Drinks/Others), same class of mismatch as invented
 * example text caught elsewhere in this build. Real category data wins.
 *
 * The loading skeleton is shown only while categories are loading (a
 * fast, one-time fetch) — not a full mirror of every mockup skeleton
 * block, since the actual form fields render instantly once categories
 * arrive; there's no separate "item" fetch to wait on for an ADD page.
 */
function FormSkeleton() {
  return (
    <div className="space-y-md">
      <div className="space-y-sm rounded-xl border border-surface-container-high bg-surface-container-lowest p-sm shadow-sm">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-4 w-24" />
        <div className="grid grid-cols-2 gap-sm">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
      <div className="space-y-sm rounded-xl border border-surface-container-high bg-surface-container-lowest p-sm shadow-sm">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-4 w-28" />
        <div className="flex gap-xs">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>
      </div>
      <div className="space-y-sm rounded-xl border border-surface-container-high bg-surface-container-lowest p-sm shadow-sm">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    </div>
  );
}

/**
 * Small error card — shared shell used identically by AddItemPage,
 * EditItemPage, and AddCategoryPage error states (warning/cloud_off/
 * wifi_off icon in a circle, headline, message, Retry + secondary
 * button). Kept local per page rather than a new shared component file,
 * matching this project's existing convention of page-local one-off UI
 * (e.g. MenuManagementPage's DeleteSuccessToast) when a component isn't
 * on the phase's explicit file list.
 */
function SubmitErrorCard({ icon, title, message, onRetry, onSecondary, secondaryLabel }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-container-margin pb-xl pt-lg text-center">
      <div className="flex w-full max-w-md flex-col items-center rounded-xl bg-surface-container-lowest p-lg shadow-[0_8px_20px_rgba(62,39,35,0.08)]">
        <div className="mb-md flex h-24 w-24 items-center justify-center rounded-full bg-surface-container-highest shadow-[0_4px_10px_rgba(62,39,35,0.1)]">
          <span className="material-symbols-outlined text-[48px] text-secondary">{icon}</span>
        </div>
        <h2 className="mb-xs font-display text-headline-md text-on-surface">{title}</h2>
        <p className="mb-md text-label-lg text-on-surface-variant">{message}</p>
        <div className="flex w-full flex-col gap-sm">
          <button
            type="button"
            onClick={onRetry}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-secondary font-label-lg text-on-secondary shadow-[0_8px_20px_rgba(62,39,35,0.08)] transition-colors hover:bg-secondary-container hover:text-on-secondary-container active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            Retry
          </button>
          <button
            type="button"
            onClick={onSecondary}
            className="flex h-11 w-full items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:bg-surface-container-low active:scale-95"
          >
            {secondaryLabel}
          </button>
        </div>
      </div>
    </main>
  );
}

function AddItemPage() {
  const navigate = useNavigate();
  const { data: categories, isLoading, error, refetch } = useApi(getCategories);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);

  const goToMenu = () => navigate("/staff/menu");

  const handleSubmit = async (payload) => {
    setPendingPayload(payload);
    setIsSubmitting(true);
    setSubmitError(false);
    try {
      await createMenuItem(payload);
      navigate("/staff/menu");
    } catch {
      setSubmitError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    if (pendingPayload) handleSubmit(pendingPayload);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="ambient-shadow fixed top-0 z-50 flex h-16 w-full items-center justify-between bg-surface px-container-margin">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Go back"
            onClick={goToMenu}
            className="text-primary transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="font-display text-headline-md font-bold text-secondary">
            Add New Item
          </h1>
        </div>
      </header>

      {submitError ? (
        <SubmitErrorCard
          icon="warning"
          title="Unable to Add Item"
          message="Something went wrong while adding the item. Please check your details and try again."
          onRetry={handleRetry}
          onSecondary={goToMenu}
          secondaryLabel="Go Back to Menu"
        />
      ) : (
        <main className="mx-auto w-full max-w-2xl flex-1 px-container-margin pb-xl pt-24">
          <div className="mb-lg">
            <h2 className="mb-xs font-display text-headline-sm text-on-surface">
              Welcome, Staff
            </h2>
            <p className="text-on-surface-variant">
              Complete the form below to add a new delicious item to the menu.
            </p>
          </div>

          {isLoading ? (
            <FormSkeleton />
          ) : error ? (
            <SubmitErrorCard
              icon="warning"
              title="Couldn't Load Categories"
              message="We're having trouble loading categories right now. Please try again."
              onRetry={refetch}
              onSecondary={goToMenu}
              secondaryLabel="Go Back to Menu"
            />
          ) : (
            <ItemForm
              mode="add"
              categories={categories}
              onSubmit={handleSubmit}
              onCancel={goToMenu}
              isSubmitting={isSubmitting}
            />
          )}
        </main>
      )}
    </div>
  );
}

export default AddItemPage;
