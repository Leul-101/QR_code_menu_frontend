import { useState } from "react";

/**
 * "Made With (Ingredients/Components)" chip list — used by ItemForm for
 * both Add and Edit. Two real mockups disagree on chip styling, and both
 * are followed exactly rather than picked one over the other:
 *
 *   - Add New Item (addis_caf_add_new_item_with_ingredients): pill chips,
 *     bg-secondary-container/text-on-secondary-container, no icon.
 *   - Edit Menu Item (addis_caf_edit_menu_item_enhanced_dropdown): chip
 *     style, bg-surface-container-low + border, WITH a leading icon per
 *     ingredient (coffee_maker for espresso/coffee, water_drop for
 *     milk/water/ice).
 *
 * Rather than force one look, `variant` switches between them so each
 * page still matches its own real markup — same reasoning already used
 * in this project for CategoryItemCard vs MenuItemCard.
 *
 * The icon mapping is copied from ItemDetailPage.jsx's local
 * ingredientIcon() (same two evidenced examples, same generic fallback)
 * rather than imported — that page is out of this phase's file list, and
 * this is a small enough function that duplicating it beats reaching
 * into an unrelated page's internals.
 *
 * Interaction: neither mockup's "Add Ingredient" button has any driving
 * JS (both are static exports), so the inline text-input-on-click
 * behavior below is invented, not evidenced. It's the minimum needed to
 * make the button do something real — type a name, Enter or the check
 * button adds it, Escape/the X cancels.
 */
function ingredientIcon(name) {
  const lower = (name || "").toLowerCase();
  if (lower.includes("espresso") || lower.includes("coffee")) return "coffee_maker";
  if (lower.includes("milk") || lower.includes("water") || lower.includes("ice")) return "water_drop";
  return "restaurant";
}

function IngredientListInput({ ingredients = [], onChange, variant = "chip" }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const commitAdd = () => {
    const value = draft.trim();
    if (value) onChange([...ingredients, value]);
    setDraft("");
    setAdding(false);
  };

  const removeAt = (index) => {
    onChange(ingredients.filter((_, i) => i !== index));
  };

  const isPill = variant === "pill";

  return (
    <div className="flex flex-wrap gap-xs rounded-lg border border-outline-variant bg-surface-container-low p-sm">
      {ingredients.map((name, index) =>
        isPill ? (
          <div
            key={`${name}-${index}`}
            className="flex items-center gap-xs rounded-full bg-secondary-container px-sm py-2 font-label-lg text-on-secondary-container"
          >
            <span>{name}</span>
            <button
              type="button"
              onClick={() => removeAt(index)}
              aria-label={`Remove ${name}`}
              className="material-symbols-outlined text-[18px] transition-opacity hover:opacity-70"
            >
              close
            </button>
          </div>
        ) : (
          <div
            key={`${name}-${index}`}
            className="flex items-center gap-xs rounded-lg border border-outline-variant bg-surface-container-lowest px-sm py-xs"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary">
              {ingredientIcon(name)}
            </span>
            <span className="text-body-md text-on-surface">{name}</span>
            <button
              type="button"
              onClick={() => removeAt(index)}
              aria-label={`Remove ${name}`}
              className="ml-1 text-on-surface-variant transition-colors hover:text-error"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )
      )}

      {adding ? (
        <div className="flex items-center gap-xs rounded-full border border-outline-variant bg-surface-container-lowest px-sm py-1">
          <input
            autoFocus
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitAdd();
              }
              if (e.key === "Escape") {
                setDraft("");
                setAdding(false);
              }
            }}
            placeholder="Ingredient name"
            className="w-32 bg-transparent text-body-md text-on-surface focus:outline-none"
          />
          <button
            type="button"
            onClick={commitAdd}
            aria-label="Confirm ingredient"
            className="material-symbols-outlined text-[18px] text-secondary hover:opacity-70"
          >
            check
          </button>
          <button
            type="button"
            onClick={() => {
              setDraft("");
              setAdding(false);
            }}
            aria-label="Cancel"
            className="material-symbols-outlined text-[18px] text-on-surface-variant hover:opacity-70"
          >
            close
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className={`flex items-center gap-xs rounded-full border-2 border-dashed px-sm py-2 font-label-lg transition-colors active:scale-95 ${
            isPill
              ? "border-outline-variant text-on-surface-variant hover:bg-surface-container"
              : "border-secondary text-secondary hover:bg-surface-container-high"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add Ingredient</span>
        </button>
      )}
    </div>
  );
}

export default IngredientListInput;
