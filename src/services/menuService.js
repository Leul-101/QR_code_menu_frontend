import api from "./api.js";
import {
  getCategoriesSnapshot,
  getFeaturedItems,
  getItemsByCategoryId,
  findItemById,
} from "../mock/mockStore.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

// Reshapes a raw MenuItem row (as returned by GET /menu/items[/:id]) into
// the flat shape the rest of this app already expects from mock data.
// `image` (not `image_url`) and `short_description` are what the card
// components actually destructure — this used to produce the wrong key
// names, which is why uploaded photos and short descriptions never
// showed up on the customer-facing pages even though the data existed.
function normalizeItem(item) {
  return {
    id: item.id,
    category_id: item.categoryId,
    name: item.name,
    description: item.description,
    short_description: item.shortDescription,
    price: Number(item.price),
    image: item.imageUrl,
    is_available: item.isAvailable,
    show_home: item.showHome,
    ingredients: item.ingredients || [],
  };
}

// There is no real GET /menu/home on the backend — the closest equivalent
// is GET /menu (categories with nested items). "Featured" now uses the
// real `show_home` flag staff set per-item in the Add/Edit Item form
// (ItemForm already had this control; it just wasn't wired to the
// database or read here — see backend menu_service.js/schema.prisma for
// the actual column). Previously this silently capped the section at the
// first 6 available items regardless of how many existed — that's why
// adding a 7th+ item never showed up on Home even though it was saved
// correctly. If nobody has toggled "Show on Home" for anything yet, this
// falls back to showing every available item so Home isn't blank.
export const getHomeData = async (table) => {
  if (USE_MOCK) {
    return {
      categories: getCategoriesSnapshot(),
      featuredItems: getFeaturedItems(),
    };
  }
  const res = await api.get("/menu", { params: { table } });
  const categories = res.data.data.categories;
  const availableItems = categories.flatMap((c) => c.items).filter((i) => i.is_available);
  const homeFlagged = availableItems.filter((i) => i.show_home);
  const featuredItems = homeFlagged.length > 0 ? homeFlagged : availableItems;
  return { categories, featuredItems };
};

// Get the full category list (CategoryPage's chip rail)
export const getCategories = async () => {
  if (USE_MOCK) {
    return getCategoriesSnapshot();
  }
  const res = await api.get("/menu/categories");
  return res.data;
};

// Get all items for a specific category (CategoryPage)
export const getItemsByCategory = async (categoryId) => {
  if (USE_MOCK) {
    return getItemsByCategoryId(categoryId);
  }
  const res = await api.get("/menu/items", { params: { categoryId } });
  return res.data.map(normalizeItem);
};

// Get a single item by ID (ItemDetailPage)
export const getItemById = async (id) => {
  if (USE_MOCK) {
    const item = findItemById(id);
    if (!item) throw new Error("Item not found");
    return item;
  }
  const res = await api.get(`/menu/items/${id}`);
  return normalizeItem(res.data);
};

// Post a rating + comment for an item (ItemDetailPage form). Write-only
// by design: comments are staff-only reading (see getItemReviews in
// staffService.js) — there is no public GET for this, and the
// ItemFeedback table has no reviewer-name column, so this only ever
// takes { comment, rating }.
export const postComment = async (itemId, { comment, rating }) => {
  if (USE_MOCK) {
    return { id: Date.now(), item_id: itemId, comment, rating };
  }
  const [, feedbackRes] = await Promise.all([
    rating != null ? api.post(`/items/${itemId}/rate`, { rating }) : null,
    comment ? api.post(`/items/${itemId}/feedback`, { message: comment }) : null,
  ]);
  return feedbackRes?.data ?? { id: Date.now(), item_id: itemId, comment, rating };
};

// Post general feedback (the floating chat bubble on HomePage)
export const postFeedback = async ({ comment }) => {
  if (USE_MOCK) {
    return { success: true };
  }
  const res = await api.post("/items/feedback", { message: comment });
  return res.data;
};
