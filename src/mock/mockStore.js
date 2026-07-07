import mockMenu from "./menu.json";

/**
 * mockStore.js — the missing piece behind "Add/Edit Item don't persist in
 * mock mode." Before this file existed, staffService.js's create/update/
 * delete functions just echoed back whatever was submitted, with a comment
 * admitting there was "no writable mock store to persist to." That meant
 * AddItemPage would navigate back to Menu Management like it succeeded,
 * but the new item was never actually in the list — MenuManagementPage's
 * getAllMenuItems() would re-read the untouched static menu.json on the
 * next full fetch (e.g. a page refresh, or opening EditItemPage for that
 * "created" item) and the item simply wasn't there.
 *
 * This module is the one place that owns a mutable, in-memory clone of
 * menu.json's items[] and categories[] for the lifetime of the tab.
 * menuService.js (customer-facing reads) and staffService.js (staff reads
 * + all writes) both import from here now, instead of each independently
 * importing the static menu.json and drifting out of sync with each
 * other. Comments[] and feedback[] are deliberately NOT moved in here —
 * out of scope for this fix, which is specifically about items/categories
 * not persisting; RatingsCommentsPage's delete-comment flow still works
 * the old way (local page state only) since nothing there was reported
 * broken.
 *
 * Resets on a hard page refresh — this is still mock data with no real
 * backend, not real persistence. That's an intentional, known limitation,
 * not an oversight: the point of this file is to fix "doesn't survive
 * navigating to the next page," not to add localStorage-backed fake
 * persistence for a data model that's about to be replaced by a real API
 * anyway.
 */

let items = mockMenu.items.map((item) => ({ ...item }));
let categories = mockMenu.categories.map((cat) => ({ ...cat }));

let nextItemId = Math.max(0, ...mockMenu.items.map((i) => i.id)) + 1;
let nextCategoryId = Math.max(0, ...mockMenu.categories.map((c) => c.id)) + 1;

// --- Items ---------------------------------------------------------------

export function getItemsSnapshot() {
  return items.map((item) => ({ ...item }));
}

export function findItemById(id) {
  const numericId = Number(id);
  const item = items.find((i) => i.id === numericId);
  return item ? { ...item } : null;
}

export function getItemsByCategoryId(categoryId) {
  const numericId = Number(categoryId);
  return items
    .filter((item) => item.category_id === numericId)
    .map((item) => ({ ...item }));
}

// Home page's "featured" list — every item with show_home true, derived
// live from the same store instead of menu.json's separate (and
// previously never-updated) featuredItems[] array. For the 4 items that
// shipped with show_home: true in the original mock data, this produces
// the exact same result as the old static array — verified by hand
// against menu.json before making this the only source of truth. The
// difference only shows up once a staff member adds/edits an item with
// "Visible on Home" toggled on: it now actually appears here, which it
// never could before.
export function getFeaturedItems() {
  return items.filter((item) => item.show_home).map((item) => ({ ...item }));
}

export function addItem(payload) {
  const newItem = { ...payload, id: nextItemId++ };
  items = [...items, newItem];
  return { ...newItem };
}

export function replaceItem(id, payload) {
  const numericId = Number(id);
  let updated = null;
  items = items.map((item) => {
    if (item.id !== numericId) return item;
    updated = { ...payload, id: numericId };
    return updated;
  });
  return updated;
}

export function patchItem(id, patch) {
  const numericId = Number(id);
  let updated = null;
  items = items.map((item) => {
    if (item.id !== numericId) return item;
    updated = { ...item, ...patch };
    return updated;
  });
  return updated;
}

export function removeItem(id) {
  const numericId = Number(id);
  items = items.filter((item) => item.id !== numericId);
}

// --- Categories ------------------------------------------------------------

export function getCategoriesSnapshot() {
  return categories.map((cat) => ({ ...cat }));
}

export function addCategory(payload) {
  const newCategory = { ...payload, id: nextCategoryId++ };
  categories = [...categories, newCategory];
  return { ...newCategory };
}

export function removeCategory(id) {
  const numericId = Number(id);
  categories = categories.filter((cat) => cat.id !== numericId);
}
