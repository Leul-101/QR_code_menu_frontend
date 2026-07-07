import mockMenu from "../mock/menu.json";
import api from "./api.js";
import {
  getItemsSnapshot,
  addItem,
  replaceItem,
  patchItem,
  removeItem,
  findItemById,
  getCategoriesSnapshot,
  addCategory,
  removeCategory,
} from "../mock/mockStore.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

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

function toCategoryPayload({ name, display_order, icon }) {
  return { name, displayOrder: display_order, icon };
}

export const getAllMenuItems = async () => {
  if (USE_MOCK) {
    return getItemsSnapshot();
  }
  const res = await api.get("/staff/menu/items");
  return res.data.map(normalizeItem);
};

export const updateItemAvailability = async (itemId, isAvailable) => {
  if (USE_MOCK) {
    const updated = patchItem(itemId, { is_available: isAvailable });
    if (!updated) throw new Error("Item not found");
    return updated;
  }
  const res = await api.patch(`/staff/menu/items/${itemId}`, {
    is_available: isAvailable,
  });
  return normalizeItem(res.data);
};

export const deleteMenuItem = async (itemId) => {
  if (USE_MOCK) {
    removeItem(itemId);
    return { success: true, id: Number(itemId) };
  }
  const res = await api.delete(`/staff/menu/items/${itemId}`);
  return res.data;
};

// Create a new menu item (AddItemPage). Payload maps camelCase to match
// the Prisma MenuItem model (categoryId, imageUrl, isAvailable).
export const createMenuItem = async (payload) => {
  if (USE_MOCK) {
    return addItem(payload);
  }
  const res = await api.post("/staff/menu/items", {
    categoryId: payload.category_id,
    name: payload.name,
    description: payload.description,
    shortDescription: payload.short_description,
    price: payload.price,
    imageUrl: payload.image,
    isAvailable: payload.is_available,
    showHome: payload.show_home,
    ingredients: payload.ingredients,
  });
  return normalizeItem(res.data);
};

// Update an existing menu item (EditItemPage). Full replace.
export const updateMenuItem = async (itemId, payload) => {
  if (USE_MOCK) {
    const updated = replaceItem(itemId, payload);
    if (!updated) throw new Error("Item not found");
    return updated;
  }
  const res = await api.put(`/staff/menu/items/${itemId}`, {
    categoryId: payload.category_id,
    name: payload.name,
    description: payload.description,
    shortDescription: payload.short_description,
    price: payload.price,
    imageUrl: payload.image,
    isAvailable: payload.is_available,
    showHome: payload.show_home,
    ingredients: payload.ingredients,
  });
  return normalizeItem(res.data);
};

export const createCategory = async (payload) => {
  if (USE_MOCK) {
    return addCategory(payload);
  }
  const res = await api.post("/staff/categories", toCategoryPayload(payload));
  return res.data;
};

export const deleteCategory = async (categoryId) => {
  if (USE_MOCK) {
    removeCategory(categoryId);
    return { success: true, id: Number(categoryId) };
  }
  const res = await api.delete(`/staff/categories/${categoryId}`);
  return res.data;
};

// Item-grouped reviews for the "Menu Item Reviews" tab.
export const getItemReviews = async () => {
  if (USE_MOCK) {
    const byItem = new Map();
    for (const c of mockMenu.comments) {
      if (!byItem.has(c.item_id)) byItem.set(c.item_id, []);
      byItem.get(c.item_id).push({ ...c });
    }
    return Array.from(byItem.entries())
      .map(([itemId, comments]) => {
        const item = findItemById(itemId);
        if (!item) return null;
        const avgRating =
          comments.reduce((sum, c) => sum + c.rating, 0) / comments.length;
        return {
          item: { ...item },
          avgRating,
          reviewCount: comments.length,
          comments: comments.sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          ),
        };
      })
      .filter(Boolean);
  }
  const res = await api.get("/staff/reviews");
  return res.data;
};

// Flat "General Feedback" tab list
export const getGeneralFeedback = async () => {
  if (USE_MOCK) {
    return (mockMenu.feedback || [])
      .map((f) => ({ ...f }))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  const res = await api.get("/staff/feedback");
  return res.data;
};

export const deleteComment = async (commentId) => {
  if (USE_MOCK) {
    return { success: true, id: Number(commentId) };
  }
  const res = await api.delete(`/staff/comments/${commentId}`);
  return res.data;
};

export const deleteFeedback = async (feedbackId) => {
  if (USE_MOCK) {
    return { success: true, id: Number(feedbackId) };
  }
  const res = await api.delete(`/staff/feedback/${feedbackId}`);
  return res.data;
};

export const getItemStatistics = async () => {
  if (USE_MOCK) {
    const items = getItemsSnapshot();
    const byCategory = getCategoriesSnapshot()
      .sort((a, b) => a.display_order - b.display_order)
      .map((cat) => ({
        category: cat,
        itemCount: items.filter((i) => i.category_id === cat.id).length,
      }));
    return {
      totalItems: items.length,
      byCategory,
    };
  }
  const res = await api.get("/staff/statistics/items");
  return res.data;
};

/**
 * Uploads an item image and returns a URL. The real endpoint
 * (POST /staff/uploads/images) does NOT require an item id — it just
 * stores the file and hands back { url }, which the caller then puts in
 * the item's create/update payload. This matches ItemForm's existing
 * upload-then-submit flow with no changes needed there.
 */
export const uploadItemImage = async (file) => {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Couldn't read that file. Please try again."));
      reader.readAsDataURL(file);
    });
    return dataUrl;
  }
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post("/staff/uploads/images", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.url;
};
