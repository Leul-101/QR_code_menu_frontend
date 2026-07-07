import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi.js";
import { getCategories } from "../../services/menuService.js";
import { createCategory, deleteCategory } from "../../services/staffService.js";
import CategoryIconPicker from "../../components/staff/CategoryIconPicker.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import Spinner from "../../components/common/Spinner.jsx";
import { CATEGORY_ICONS } from "../../constants/categoryIcons.js";

/**
 * AddCategoryPage — built from addis_caf_categories_management_with_
 * delete, which (despite its folder name) is titled "Add Category" and
 * is the real, complete version of this screen: a create form (Category
 * Name, Display Order, Category Icon picker, Create Category, Cancel)
 * PLUS an "Existing Categories" list with per-row delete — both in one
 * page, not two. Loading/error states come from addis_caf_add_category_
 * loading and _error. Delete confirmation comes from addis_caf_category_
 * delete_confirmation (reuses the already-generic ConfirmDialog, same as
 * Menu Management's item delete). Delete-success toast comes from
 * addis_caf_category_deleted_success — same shell as Menu Management's
 * "Item Deleted Successfully", just "Category Deleted Successfully".
 *
 * Existing-categories list is read via menuService.getCategories()
 * (Phase 2, already shared with the customer app) rather than a new
 * staff-only read endpoint — categories aren't staff-scoped data.
 * Create/delete go through the new staffService functions since those
 * ARE staff-only mutations.
 *
 * Real markup has no Description field and no "Visible on Menu" toggle
 * for categories (unlike items) — the loading skeleton's icon-grid and
 * name/order fields match the success markup exactly; nothing was added
 * beyond what's evidenced.
 */
function FormSkeleton() {
  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-col gap-xs">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
      <div className="flex flex-col gap-xs">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
      <div className="flex flex-col gap-sm">
        <Skeleton className="h-4 w-28" />
        <div className="grid grid-cols-5 gap-4">
          {CATEGORY_ICONS.map((icon) => (
            <Skeleton key={icon.value} className="aspect-square rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

function SubmitErrorCard({ onRetry, onSecondary }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-container-margin pb-xl pt-lg text-center">
      <div className="flex w-full max-w-sm flex-col items-center rounded-xl bg-surface-container-low p-lg shadow-[0_8px_20px_rgba(62,39,35,0.08)]">
        <div className="mb-lg flex h-24 w-24 items-center justify-center rounded-full bg-surface-container-highest">
          <span className="material-symbols-outlined text-[48px] text-secondary">cloud_off</span>
        </div>
        <h2 className="mb-xs font-display text-headline-md text-on-background">Connection Lost</h2>
        <p className="mb-lg text-body-md text-on-surface-variant">
          We encountered a problem while saving your category. Please check your internet connection.
        </p>
        <div className="flex w-full flex-col gap-gutter">
          <button
            type="button"
            onClick={onRetry}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-secondary font-label-lg text-on-secondary shadow-sm transition-all hover:opacity-90 active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            Retry Saving
          </button>
          <button
            type="button"
            onClick={onSecondary}
            className="flex h-11 w-full items-center justify-center rounded-full border border-secondary font-label-lg text-secondary transition-all hover:bg-surface-container-high active:scale-95"
          >
            Go Back
          </button>
        </div>
      </div>
    </main>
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
            <span className="material-symbols-outlined text-[32px]">check_circle</span>
          </div>
        </div>
        <div className="px-lg pb-lg text-center">
          <h2 className="font-display text-headline-sm text-primary">{message}</h2>
        </div>
      </div>
    </div>
  );
}

function AddCategoryPage() {
  const navigate = useNavigate();
  const { data: categories, isLoading, error, refetch } = useApi(getCategories);

  const [localCategories, setLocalCategories] = useState(null);
  useEffect(() => {
    if (categories) setLocalCategories(categories);
  }, [categories]);

  const [name, setName] = useState("");
  const [displayOrder, setDisplayOrder] = useState("");
  const [icon, setIcon] = useState(CATEGORY_ICONS[0].value);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const goToDashboard = () => navigate("/staff/dashboard");

  const resetForm = () => {
    setName("");
    setDisplayOrder("");
    setIcon(CATEGORY_ICONS[0].value);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Please enter a category name.");
      return;
    }
    setFormError("");
    setIsSubmitting(true);
    setSubmitError(false);
    try {
      const created = await createCategory({
        name: name.trim(),
        icon,
        display_order: displayOrder ? Number(displayOrder) : localCategories.length + 1,
      });
      setLocalCategories((prev) => [...prev, created]);
      resetForm();
    } catch {
      setSubmitError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteCategory(deleteTarget.id);
      setLocalCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
      setSuccessMessage("Category Deleted Successfully");
    } catch {
      // Dialog stays open on failure, same as MenuManagementPage's
      // delete flow — no evidenced error state for this specific path.
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface font-body-md text-on-surface">
      <header className="sticky top-0 z-40 flex h-11 w-full items-center bg-surface px-container-margin shadow-sm">
        <button
          type="button"
          aria-label="Go back"
          onClick={goToDashboard}
          className="mr-xs text-primary transition-opacity hover:opacity-80 active:scale-95"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="flex-1 pr-8 text-center font-display text-headline-sm text-primary">
          Add Category
        </h1>
      </header>

      {submitError ? (
        <SubmitErrorCard onRetry={handleCreate} onSecondary={() => setSubmitError(false)} />
      ) : (
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-md px-container-margin pt-md">
          {isLoading ? (
            <FormSkeleton />
          ) : error ? (
            <SubmitErrorCard onRetry={refetch} onSecondary={goToDashboard} />
          ) : (
            <>
              <form onSubmit={handleCreate} className="flex flex-col gap-md">
                <div className="flex flex-col gap-xs">
                  <label className="font-label-lg uppercase text-on-surface-variant" htmlFor="categoryName">
                    Category Name
                  </label>
                  <input
                    id="categoryName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Lunch"
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low p-sm font-body-lg text-on-surface shadow-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="flex flex-col gap-xs">
                  <label className="font-label-lg uppercase text-on-surface-variant" htmlFor="displayOrder">
                    Display Order
                  </label>
                  <input
                    id="displayOrder"
                    type="number"
                    min="1"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    placeholder="e.g. 1"
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low p-sm font-body-lg text-on-surface shadow-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="flex flex-col gap-xs">
                  <label className="font-label-lg uppercase text-on-surface-variant">Category Icon</label>
                  <CategoryIconPicker value={icon} onChange={setIcon} />
                </div>

                {formError && (
                  <p role="alert" className="text-body-md text-error">
                    {formError}
                  </p>
                )}

                <div className="mt-lg flex flex-col gap-sm">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-secondary py-sm text-center font-label-lg uppercase tracking-wider text-on-secondary shadow-[0_8px_20px_rgba(62,39,35,0.08)] transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Spinner size={18} /> Creating...
                      </>
                    ) : (
                      "Create Category"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={goToDashboard}
                    disabled={isSubmitting}
                    className="min-h-[44px] w-full rounded-lg border border-primary bg-transparent py-sm text-center font-label-lg uppercase tracking-wider text-primary transition-all active:scale-95 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <div className="mt-md flex flex-col gap-xs">
                <label className="font-label-lg uppercase text-on-surface-variant">
                  Existing Categories
                </label>
                <div className="flex flex-col gap-xs">
                  {localCategories?.length === 0 ? (
                    <p className="py-md text-center text-body-md text-on-surface-variant">
                      No categories yet.
                    </p>
                  ) : (
                    localCategories?.map((cat) => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface-container-low p-sm"
                      >
                        <span className="font-body-lg text-on-surface">{cat.name}</span>
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => setDeleteTarget(cat)}
                          className="text-secondary transition-opacity hover:opacity-80 active:scale-95"
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemLabel="category"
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

export default AddCategoryPage;
