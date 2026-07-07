import ItemImage from "../common/ItemImage.jsx";
import { formatPrice } from "../../utils/formatPrice.js";

/**
 * Staff-facing menu item row for MenuManagementPage. Built from the real
 * mockup (addis_caf_menu_management_high_fi): image (full-width on mobile,
 * fixed w-48 at md+), name + description + price, a STATUS toggle switch,
 * and Edit/Delete buttons.
 *
 * One gap filled without direct markup evidence, flagged rather than
 * hidden: the mockup's AVAILABLE/INACTIVE label + icon is empty in the
 * static HTML — its own <script> only writes that text in response to a
 * *toggle event*, so the very first render (before anyone clicks) would be
 * blank. This is the same "script references content stripped from the
 * export" pattern already hit twice before in this project (FeedbackPopup's
 * star markup, ThankYouModal's close button). Rendering the label from
 * `is_available` on first paint — not only after a click — is the only
 * reading that makes sense for a staff dashboard; shipping blank status
 * text until someone happens to toggle it would be a real bug, not
 * fidelity to the design.
 *
 * `text-green-600` for the AVAILABLE state is copied as-is from the
 * mockup. It's a raw Tailwind color, not a DESIGN.md token — the palette
 * has no green anywhere else in this project. Kept literally rather than
 * inventing a "success" token nobody asked for; flagging it as the one
 * un-tokenized color in this component.
 */
function StaffItemCard({ item, onToggleAvailability, onEdit, onDelete, isToggling }) {
  const { id, name, description, price, image, is_available } = item;

  return (
    <div
      className={`ambient-shadow overflow-hidden rounded-xl border border-surface-container bg-surface-container-lowest transition-all hover:-translate-y-[2px] ${
        is_available ? "" : "opacity-80 grayscale-[0.3]"
      }`}
    >
      <div className="flex flex-col md:flex-row">
        <div className="h-48 w-full shrink-0 md:h-auto md:w-48">
          <ItemImage
            src={image}
            alt={name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between p-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-headline-sm text-primary">
                {name}
              </h3>
              <p className="mt-1 line-clamp-2 text-body-md text-on-surface-variant">
                {description}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <span className="font-display text-price-display text-secondary">
                {formatPrice(price)}
              </span>
              <div
                className={`mt-1 flex items-center justify-end gap-1 text-label-lg ${
                  is_available ? "text-green-600" : "text-on-surface-variant"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[14px]"
                  style={{
                    fontVariationSettings: `'FILL' ${is_available ? 1 : 0}`,
                  }}
                >
                  {is_available ? "check_circle" : "block"}
                </span>
                <span>{is_available ? "AVAILABLE" : "INACTIVE"}</span>
              </div>
            </div>
          </div>

          <div className="mt-md flex items-center justify-between border-t border-surface-container-high pt-sm">
            <div className="flex items-center gap-3">
              <span className="font-display text-label-lg text-outline">
                STATUS
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={is_available}
                aria-label={`Mark ${name} as ${is_available ? "unavailable" : "available"}`}
                disabled={isToggling}
                onClick={() => onToggleAvailability(id, !is_available)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
                  is_available ? "bg-secondary-container" : "bg-outline-variant"
                }`}
              >
                <span
                  className={`absolute top-[2px] h-5 w-5 rounded-full border border-gray-300 bg-white transition-all ${
                    is_available ? "left-[22px]" : "left-[2px]"
                  }`}
                />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onEdit(id)}
                className="flex items-center gap-2 rounded-lg border border-outline px-4 py-2 font-display text-label-lg text-on-surface-variant transition-colors hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-[18px]">
                  edit
                </span>
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(item)}
                className="flex items-center gap-2 rounded-lg border border-error/30 px-4 py-2 font-display text-label-lg text-error transition-colors hover:bg-error/5"
              >
                <span className="material-symbols-outlined text-[18px]">
                  delete
                </span>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StaffItemCard;
