import { CATEGORY_ICONS } from "../../constants/categoryIcons.js";

/**
 * "Category Icon" picker for AddCategoryPage. Built directly from the
 * real inline picker in addis_caf_categories_management_with_delete
 * (this project's actual Add Category screen — see AddCategoryPage.jsx
 * file header): a grid-cols-5 of square, rounded icon buttons, the
 * selected one filled with bg-primary-container/text-on-primary-container,
 * the rest bg-surface-container-low with an outline-variant border.
 *
 * The icon list itself lives in constants/categoryIcons.js (corrected
 * this phase — see that file's header for why), not hardcoded here, so
 * AddCategoryPage and this component share one source of truth.
 */
function CategoryIconPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-5 gap-xs">
      {CATEGORY_ICONS.map((icon) => {
        const isActive = icon.value === value;
        return (
          <button
            key={icon.value}
            type="button"
            aria-label={icon.label}
            aria-pressed={isActive}
            onClick={() => onChange(icon.value)}
            className={`flex aspect-square items-center justify-center rounded-lg shadow-sm transition-all active:scale-95 ${
              isActive
                ? "bg-primary-container text-on-primary-container"
                : "border border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            <span className="material-symbols-outlined text-display-lg">
              {icon.value}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default CategoryIconPicker;
