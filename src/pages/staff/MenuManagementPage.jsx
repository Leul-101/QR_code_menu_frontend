import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi.js";
import {
  getAllMenuItems,
  updateItemAvailability,
  deleteMenuItem,
} from "../../services/staffService.js";
import StaffItemCard from "../../components/staff/StaffItemCard.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorMessage from "../../components/common/ErrorMessage.jsx";

/**
 * MenuManagementPage — built directly from three real exports:
 * addis_caf_menu_management_high_fi (success state), _loading (skeleton),
 * and _error.
 *
 * Two real conflicts between exports of "the same" page, both resolved by
 * trusting high_fi — same reasoning used throughout this project (a file
 * explicitly named "high fidelity" is the intended design; per-screen
 * exports have repeatedly carried inconsistent extra chrome before, e.g.
 * the FeedbackPopup star rating and ThankYouModal close button):
 *   1. Desktop nav — the loading export ships a full desktop sidebar + top
 *      nav (Dashboard/Categories/Menu/Feedback links, profile badge); the
 *      error export shows a THIRD, different desktop header (hamburger +
 *      profile, no sidebar, no links). high_fi and the established
 *      StaffLayout convention (real evidence from 4 other staff screens)
 *      show neither — mobile-first, BottomNavBar only. Three exports of
 *      one page disagreeing with each other on desktop chrome is exactly
 *      the kind of Stitch-export noise flagged before in this build, not a
 *      real design decision — so none of it was built here.
 *   2. Filter chips — the loading skeleton shows a filter-chip row under
 *      the search bar; high_fi has no chips anywhere, only the search
 *      input. Followed high_fi; no filter chips built.
 *
 * Search is client-side (filter by name) — there's no separate search
 * endpoint, and the whole catalog is already fetched in one call.
 *
 * Mutations (toggle availability, delete) update local `items` state
 * directly rather than calling `refetch()`. Refetching in mock mode would
 * just re-read the static, unmutated mock/menu.json and silently undo
 * whatever the person just did — see staffService.js for why.
 *
 * `more_vert` in the header: present in high_fi with no menu markup or
 * script behind it anywhere in the export — same "icon shown, no evidenced
 * action" situation as Home's header icons and CategoryPage's trailing
 * slot. Rendered inert rather than inventing a dropdown menu. Tell me what
 * it should open and it'll get wired in.
 */

function HeaderBar({ onBack }) {
  return (
    <header className="ambient-shadow fixed top-0 z-50 flex h-16 w-full items-center justify-between bg-surface px-container-margin">
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Back to Dashboard"
          onClick={onBack}
          className="text-primary transition-transform hover:opacity-80 active:scale-95"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="font-display text-headline-md font-bold text-secondary">
          Current Menu Items
        </h1>
      </div>
      {/* Inert — see file header comment: no evidenced menu behind this icon */}
      <span
        className="material-symbols-outlined text-primary opacity-40"
        aria-hidden="true"
      >
        more_vert
      </span>
    </header>
  );
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-surface-container bg-surface-container-lowest">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="flex flex-col gap-xs p-sm">
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-6 w-14" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <div className="mt-sm flex items-center justify-between border-t border-surface-container-high pt-sm">
          <Skeleton className="h-6 w-16 rounded-full" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-20 rounded-lg" />
            <Skeleton className="h-9 w-20 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * "Item Deleted Successfully" confirmation. Built directly from
 * addis_caf_item_deleted_success_pop_up_1: check_circle icon in a
 * secondary-container/20 circle, headline only, no body copy,
 * surface-bright card with rounded-lg (not rounded-xl, unlike
 * ConfirmDialog — the mockup genuinely uses a smaller radius here).
 *
 * Kept local to this file rather than a new shared component: same
 * "local one-off" status FeedbackPopup's toast already has, both still
 * pending consolidation into a real ToastContext (flagged as an open item
 * since Phase 2 — not addressed here, out of this phase's stated scope).
 * The mockup's own script auto-redirects after a 5s countdown, which
 * assumed navigating back to Menu Management from a deeper page (e.g.
 * after deleting from Edit Item). Deleting directly from this list has
 * nowhere to redirect to — you're already here — so this just auto-
 * dismisses after 1.8s instead of running a 5s countdown to nowhere.
 */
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

function MenuManagementPage() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useApi(getAllMenuItems);

  // Local, mutable copy of the fetched list. Toggle/delete act on this
  // directly (see file header comment on why refetch() is wrong here).
  const [items, setItems] = useState(null);
  useEffect(() => {
    if (data) setItems(data);
  }, [data]);

  const [query, setQuery] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const filteredItems = useMemo(() => {
    if (!items) return [];
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q));
  }, [items, query]);

  const goToDashboard = () => navigate("/staff/dashboard");

  const handleToggleAvailability = async (id, nextAvailable) => {
    setTogglingId(id);
    try {
      await updateItemAvailability(id, nextAvailable);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, is_available: nextAvailable } : item
        )
      );
    } catch {
      // Real API failure: local state is left untouched, so the toggle
      // simply doesn't visually change — no invented inline error for a
      // path with no mockup evidence of what that should look like.
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteMenuItem(deleteTarget.id);
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      setSuccessMessage("Item Deleted Successfully");
    } catch {
      // Dialog stays open on failure so the person can retry or cancel —
      // no evidenced error state for this specific path either.
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <HeaderBar onBack={goToDashboard} />
        <main className="space-y-lg px-container-margin pt-20">
          <Skeleton className="h-12 w-full rounded-xl" />
          <div className="grid grid-cols-1 gap-sm">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <HeaderBar onBack={goToDashboard} />
        <ErrorMessage
          icon="error"
          badgeIcon={null}
          title="Menu Items Unavailable"
          message="We're having trouble loading the menu items right now. Please check your connection or try again in a few moments."
          retryLabel="Retry"
          onRetry={refetch}
          secondaryLabel="Go to Dashboard"
          onSecondary={goToDashboard}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <HeaderBar onBack={goToDashboard} />

      <main className="space-y-lg px-container-margin pt-20">
        <section className="mt-4">
          <div className="group relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline transition-colors group-focus-within:text-secondary">
              search
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search menu items..."
              className="h-12 w-full rounded-xl border-none bg-surface-container-low pl-12 pr-4 font-body-md placeholder:text-outline-variant focus:ring-2 focus:ring-secondary/20"
            />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-sm">
          {filteredItems.length === 0 ? (
            <p className="py-xl text-center text-body-md text-on-surface-variant">
              {query.trim()
                ? `No menu items match "${query.trim()}".`
                : "No menu items yet — tap + to add one."}
            </p>
          ) : (
            filteredItems.map((item) => (
              <StaffItemCard
                key={item.id}
                item={item}
                isToggling={togglingId === item.id}
                onToggleAvailability={handleToggleAvailability}
                onEdit={(id) => navigate(`/staff/menu/edit/${id}`)}
                onDelete={setDeleteTarget}
              />
            ))
          )}
        </section>
      </main>

      <button
        type="button"
        aria-label="Add new item"
        onClick={() => navigate("/staff/menu/add")}
        className="fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container shadow-lg transition-all hover:scale-105 active:scale-90"
      >
        <span className="material-symbols-outlined text-3xl">add</span>
      </button>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemLabel="item"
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

export default MenuManagementPage;
