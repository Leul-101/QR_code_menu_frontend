/**
 * Generic delete-confirmation modal. Built directly from the real mockups
 * — addis_caf_delete_confirmation_pop_up_1 (deleting a menu item) and
 * _pop_up_2 (deleting a comment). Both use the exact same shell
 * (delete_forever icon in an error-container circle, headline, message,
 * "Yes, Delete" / "Cancel" buttons) and differ only in the message text.
 * Built generic and parametrized rather than hardcoded to "item", so this
 * one component covers menu items now and categories/comments in later
 * phases (Ratings & Comments, Categories management) without a rebuild —
 * this is a shared component in scope for reuse, per what was asked.
 *
 * Placed in components/common, not components/staff — nothing about it is
 * staff-specific, and the comment-deletion mockup confirms it's reused
 * outside Menu Management too.
 *
 * Uses the pop-up-animation keyframe (index.css) for the scale-in entrance
 * both mockups show — this was dropped in an earlier pass and has been
 * restored.
 */
function ConfirmDialog({
  open,
  title = "Confirm Deletion",
  message,
  itemLabel = "item",
  confirmLabel = "Yes, Delete",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  isDeleting = false,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-primary-container/20 p-gutter backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="pop-up-animation w-full max-w-sm overflow-hidden rounded-xl bg-surface-container-lowest shadow-[0_20px_50px_rgba(62,39,35,0.15)]"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="flex justify-center pb-sm pt-lg">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-error-container text-error">
            <span className="material-symbols-outlined text-[32px]">
              delete_forever
            </span>
          </div>
        </div>

        <div className="px-lg pb-lg text-center">
          <h2
            id="confirm-dialog-title"
            className="mb-xs font-display text-headline-sm text-primary"
          >
            {title}
          </h2>
          <p className="text-body-md text-on-surface-variant">
            {message ||
              `Are you sure you want to delete this ${itemLabel}? This action is permanent and cannot be undone.`}
          </p>
        </div>

        <div className="flex flex-col gap-xs bg-surface-container-low p-sm">
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-secondary font-display text-headline-sm text-on-secondary shadow-[0_4px_12px_rgba(162,63,0,0.2)] transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {isDeleting ? "Deleting…" : confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="flex h-12 w-full items-center justify-center rounded-xl border border-outline font-display text-headline-sm text-primary transition-all active:bg-surface-variant/20 disabled:opacity-60"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
