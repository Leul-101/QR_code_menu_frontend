// Canonical category icon set for the STAFF "Add Category" icon picker.
//
// PHASE 5 CORRECTION: the previous version of this list (coffee,
// bakery_dining, lunch_dining, dinner_dining) did not match any real
// mockup — lunch_dining/dinner_dining appear nowhere in the staff design
// export. The real evidence is the inline icon-picker grid embedded in
// addis_caf_categories_management_with_delete (which, despite its folder
// name, is titled "Add Category" and is this project's actual Add
// Category screen): a 5-icon grid-cols-5 selector showing exactly
// coffee, restaurant, local_cafe, bakery_dining, fastfood — with "coffee"
// pre-selected as the active example. The Add Category "loading" skeleton
// export independently confirms a 5-icon grid shape, matching this list's
// length. Replaced accordingly.
//
// This list is intentionally separate from menu.json's categories[].icon
// values (cake, local_cafe, restaurant, local_drink, more_horiz) — those
// are the customer-facing Home/Category chip icons for the 5 categories
// that already exist in mock data, not the picker options a staff member
// chooses from when creating a NEW category. Two different icon sets for
// two different screens, same reasoning as before.

export const CATEGORY_ICONS = [
  { value: "coffee", label: "Coffee" },
  { value: "restaurant", label: "Restaurant" },
  { value: "local_cafe", label: "Café / Drinks" },
  { value: "bakery_dining", label: "Bakery" },
  { value: "fastfood", label: "Fast Food" },
];

export const DEFAULT_CATEGORY_ICON = "restaurant_menu";

export function getCategoryIcon(value) {
  return (
    CATEGORY_ICONS.find((c) => c.value === value)?.value ||
    DEFAULT_CATEGORY_ICON
  );
}
