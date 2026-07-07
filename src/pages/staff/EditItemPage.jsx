import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useApi from "../../hooks/useApi.js";
import { getCategories, getItemById } from "../../services/menuService.js";
import { updateMenuItem } from "../../services/staffService.js";
import ItemForm from "../../components/staff/ItemForm.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";

/**
 * EditItemPage — built from addis_caf_edit_menu_item_enhanced_dropdown
 * (success), _loading_aligned (skeleton), and _error.
 *
 * Fetches both the item (menuService.getItemById, Phase 2) and the
 * category list (menuService.getCategories, Phase 2) in parallel via two
 * useApi calls — ItemForm needs real categories for its dropdown same as
 * AddItemPage, and needs the real item to prefill every field.
 *
 * The error mockup's copy literally contains two different sentences
 * ("we encountered a problem while SAVING" + "we couldn't load the item
 * details") stacked in one card — read as covering two different real
 * failure paths (initial load vs submit), not as both paragraphs firing
 * at once. Split accordingly: the load-failure card uses the "couldn't
 * load" line, the save-failure card uses the "problem while saving"
 * line, same shell either way.
 */
function FormSkeleton() {
  return (
    <div className="space-y-md">
      <Skeleton className="h-64 w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-md">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
      </div>
      <Skeleton className="h-20 w-full rounded-xl" />
      <div className="space-y-xs rounded-xl border border-outline-variant bg-surface-container-low p-md">
        <div className="flex gap-xs">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        <Skeleton className="h-9 w-32 rounded-full" />
      </div>
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-full" />
    </div>
  );
}

function SubmitErrorCard({ icon, title, message, onRetry, onSecondary, secondaryLabel }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-container-margin pb-[92px] pt-[88px] text-center">
      <div className="flex w-full max-w-md flex-col items-center rounded-xl bg-surface-container-low p-8 shadow-[0_8px_20px_rgba(62,39,35,0.08)]">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-surface-container-highest">
          <span className="material-symbols-outlined text-4xl text-secondary">{icon}</span>
        </div>
        <h2 className="mb-xs font-display text-headline-md font-bold text-primary">{title}</h2>
        <p className="mb-lg text-body-md text-on-surface-variant">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-secondary font-bold text-on-secondary shadow-[0_8px_20px_rgba(162,63,0,0.2)] transition-transform active:scale-95"
        >
          <span className="material-symbols-outlined text-[18px]">refresh</span>
          Retry
        </button>
        <button
          type="button"
          onClick={onSecondary}
          className="mt-4 flex h-11 w-full items-center justify-center rounded-full border border-outline text-primary transition-transform active:scale-95"
        >
          {secondaryLabel}
        </button>
      </div>
    </main>
  );
}

function EditItemPage() {
  const { itemId } = useParams();
  const navigate = useNavigate();

  const {
    data: item,
    isLoading: itemLoading,
    error: itemError,
    refetch: refetchItem,
  } = useApi(() => getItemById(itemId), [itemId]);
  const {
    data: categories,
    isLoading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
  } = useApi(getCategories);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);

  const goToMenu = () => navigate("/staff/menu");

  const handleSubmit = async (payload) => {
    setPendingPayload(payload);
    setIsSubmitting(true);
    setSubmitError(false);
    try {
      await updateMenuItem(itemId, payload);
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

  const isLoading = itemLoading || categoriesLoading;
  const loadError = itemError || categoriesError;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="ambient-shadow fixed top-0 z-50 flex h-16 w-full items-center justify-between bg-surface px-container-margin">
        <button
          type="button"
          aria-label="Go back"
          onClick={goToMenu}
          className="text-primary transition-transform hover:opacity-80 active:scale-95"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="font-display text-headline-md font-bold text-secondary">
          Edit Menu Item
        </h1>
        <div className="w-10" />
      </header>

      {submitError ? (
        <SubmitErrorCard
          icon="wifi_off"
          title="Connection Error"
          message="We encountered a problem while saving your changes. Please try again or contact support."
          onRetry={handleRetry}
          onSecondary={goToMenu}
          secondaryLabel="Cancel"
        />
      ) : (
        <main className="mx-auto w-full max-w-2xl flex-1 px-container-margin pb-xl pt-24">
          {isLoading ? (
            <FormSkeleton />
          ) : loadError ? (
            <SubmitErrorCard
              icon="wifi_off"
              title="Connection Error"
              message="We couldn't load the item details. Please check your connection and try again."
              onRetry={() => {
                refetchItem();
                refetchCategories();
              }}
              onSecondary={goToMenu}
              secondaryLabel="Cancel"
            />
          ) : (
            <ItemForm
              mode="edit"
              initialItem={item}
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

export default EditItemPage;
