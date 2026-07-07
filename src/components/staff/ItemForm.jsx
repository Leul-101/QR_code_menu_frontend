import { useRef, useState } from "react";
import IngredientListInput from "./IngredientListInput.jsx";
import ItemImage from "../common/ItemImage.jsx";
import Spinner from "../common/Spinner.jsx";
import { uploadItemImage } from "../../services/staffService.js";

/**
 * Shared form for AddItemPage and EditItemPage. Built from two real
 * mockups that are genuinely different screens, not just re-skins of one
 * another — both differences are reproduced deliberately rather than
 * flattened into one look:
 *
 *   Add New Item (addis_caf_add_new_item_with_ingredients):
 *     - Three separate cards: Basic Information, Item Details, Item Image
 *     - Image field is a URL input + camera button + preview placeholder
 *     - Ingredient chips are plain pills (no icon) — pill variant
 *     - Only ONE toggle: "Visible on Home" (show_home). New items have no
 *       is_available control — they're available by default.
 *     - Native <select> for Category.
 *
 *   Edit Menu Item (addis_caf_edit_menu_item_enhanced_dropdown):
 *     - Single flat form, no card grouping
 *     - A big hero photo at the top with a "Change Image" hover overlay
 *       instead of a URL text field
 *     - Ingredient chips have a leading icon — chip variant
 *     - TWO toggles: "Currently Available" (is_available) AND "Show on
 *       Home Screen" (show_home)
 *     - Category is a custom dropdown button, not a native <select>
 *
 * Two deliberate consolidations away from pixel-exact fidelity, both
 * flagged rather than silently done:
 *   1. Category picker: implemented as a native <select> in BOTH modes.
 *      Edit's real markup is a custom button+popover; a native select is
 *      accessible, keyboard-friendly, and functionally identical for
 *      choosing one category id, so it wasn't worth building the custom
 *      popover twice for a purely visual difference. Tell me if the
 *      popover chrome itself matters and it can be built for real.
 *   2. Price currency: NOW ETB EVERYWHERE (previously flagged, now fixed).
 *      This form used to show "$" while Edit mode's own label already said
 *      "PRICE (ETB)" — a real mismatch, not a stylistic choice. Both modes
 *      now say ETB: Add mode keeps an "ETB" suffix inside the input (its
 *      real markup has a suffix span, just with "ብር" in it — kept the
 *      Latin "ETB" instead of the Amharic word so the currency marker
 *      reads consistently with the rest of this English-language admin
 *      UI); Edit mode stays a plain "PRICE (ETB)" label with no suffix,
 *      matching its real markup exactly. Every read-only price elsewhere
 *      (StaffItemCard, customer MenuItemCard/CategoryItemCard/
 *      ItemDetailPage) now goes through the shared formatPrice() util —
 *      see utils/formatPrice.js.
 *
 * Edit's "Change Image" button originally had no evidenced upload/
 * file-picker behavior (no markup or script for one anywhere in the
 * export) — it just revealed the same Image URL input the Add form uses.
 * Real file upload (drag-and-drop on desktop, tap-to-pick on
 * phone/camera) has since been added to both modes. The URL-paste input
 * stays too; this is additive, not a replacement.
 *
 * Edit's empty "Amharic Name" label div (real markup, no input inside)
 * is skipped — same "script/markup references content stripped from the
 * export" situation flagged before for FeedbackPopup and ThankYouModal.
 *
 * TWO FIXES applied after PROJECT_REVIEW.md flagged them as real bugs,
 * not style nitpicks:
 *
 *   1. Image upload no longer reads the file directly via FileReader
 *      inline in this component. handleFile() now calls
 *      staffService.uploadItemImage(file) and awaits a URL back, with a
 *      real isUploadingImage loading state. Read that function's own
 *      header comment for the honest limit of this fix in mock mode
 *      (there's still no real backend to upload to) — but this
 *      component's code is now shaped correctly for when a real upload
 *      endpoint exists, with zero changes needed here at that point.
 *
 *   2. Price validation was `!price` — a truthiness check that let
 *      "abc" through (a non-empty string is truthy) and submitted
 *      Number("abc") === NaN as the price. Now validates
 *      Number.isFinite(priceNum) && priceNum > 0 explicitly, with its
 *      own error message distinct from the name/category check.
 */
function ItemForm({
  mode = "add",
  initialItem = null,
  categories,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const isEdit = mode === "edit";

  const [name, setName] = useState(initialItem?.name || "");
  const [categoryId, setCategoryId] = useState(
    initialItem?.category_id ? String(initialItem.category_id) : ""
  );
  const [price, setPrice] = useState(
    initialItem?.price !== undefined ? String(initialItem.price) : ""
  );
  const [shortDescription, setShortDescription] = useState(
    initialItem?.short_description || ""
  );
  const [description, setDescription] = useState(initialItem?.description || "");
  const [ingredients, setIngredients] = useState(initialItem?.ingredients || []);
  const [image, setImage] = useState(initialItem?.image || "");
  const [editingImage, setEditingImage] = useState(false);
  const [isAvailable, setIsAvailable] = useState(
    initialItem?.is_available ?? true
  );
  const [showHome, setShowHome] = useState(initialItem?.show_home ?? false);
  const [formError, setFormError] = useState("");

  // --- Image upload: drag-and-drop (PC) + tap-to-pick/camera (phone) ------
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB — plenty for a menu photo

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError("That image is too large (max 5MB).");
      return;
    }
    setImageError("");
    setIsUploadingImage(true);
    try {
      const url = await uploadItemImage(file);
      setImage(url);
    } catch (err) {
      setImageError(err.message || "Couldn't upload that image. Please try again.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleFileInputChange = (e) => {
    handleFile(e.target.files?.[0]);
    e.target.value = ""; // lets the same file be re-selected later
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  // Rendered once, reused by whichever mode's image block is active below.
  const hiddenFileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept="image/*"
      onChange={handleFileInputChange}
      className="hidden"
      aria-hidden="true"
      tabIndex={-1}
    />
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !categoryId) {
      setFormError("Please fill in the item name and category.");
      return;
    }
    // Was `!price` — a truthiness check on the raw input string. That let
    // "abc" through (a non-empty string is truthy), and Number("abc") is
    // NaN, which got submitted as the price with no error at all. See
    // PROJECT_REVIEW.md / VALIDATION_RULES.md — this was a real,
    // reproducible bug, not a hypothetical one.
    const priceNum = Number(price);
    if (!price || !Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError("Please enter a valid price greater than 0.");
      return;
    }
    setFormError("");
    onSubmit({
      name: name.trim(),
      category_id: Number(categoryId),
      price: priceNum,
      short_description: shortDescription.trim() || null,
      description: description.trim(),
      ingredients,
      image: image.trim() || null,
      is_available: isAvailable,
      show_home: showHome,
    });
  };

  const categorySelect = (
    <select
      id="category"
      value={categoryId}
      onChange={(e) => setCategoryId(e.target.value)}
      className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 h-12 w-full appearance-none rounded-lg border border-outline-variant bg-surface-container-low px-sm font-body-md text-on-surface transition-all"
    >
      <option value="" disabled>
        Select a category
      </option>
      {categories.map((cat) => (
        <option key={cat.id} value={cat.id}>
          {cat.name}
        </option>
      ))}
    </select>
  );

  const ingredientsField = (
    <IngredientListInput
      ingredients={ingredients}
      onChange={setIngredients}
      variant={isEdit ? "chip" : "pill"}
    />
  );

  const availabilityToggle = isEdit && (
    <div className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-container-low p-md shadow-sm">
      <div className="flex flex-col">
        <span className="font-display font-semibold text-primary">
          {isAvailable ? "Currently Available" : "Not Available"}
        </span>
        <span className="font-label-lg text-on-surface-variant">
          Switch off to hide from the menu
        </span>
      </div>
      <label className="relative inline-flex cursor-pointer items-center">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(e) => setIsAvailable(e.target.checked)}
          className="peer sr-only"
        />
        <div className="h-8 w-14 rounded-full bg-outline-variant transition-all after:absolute after:left-[4px] after:top-[4px] after:h-6 after:w-6 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-secondary peer-checked:after:translate-x-full" />
      </label>
    </div>
  );

  const showHomeToggle = (
    <div className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-container-low p-md shadow-sm">
      <div className="flex flex-col gap-xs">
        <span className="font-label-lg font-bold uppercase tracking-wider text-on-surface">
          {isEdit ? "Show on Home Screen" : "Visible on Home"}
        </span>
        <p className="font-body-md text-on-surface-variant">
          Toggle to {isEdit ? "feature this item on the café's home page" : "show or hide this item on the homepage"}.
        </p>
      </div>
      <label className="relative inline-flex cursor-pointer items-center">
        <input
          type="checkbox"
          checked={showHome}
          onChange={(e) => setShowHome(e.target.checked)}
          className="peer sr-only"
        />
        <div className="h-6 w-12 rounded-full bg-outline-variant transition-all after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-secondary-container peer-checked:after:translate-x-full" />
      </label>
    </div>
  );

  const imageField = (
    <div className="flex flex-col gap-base">
      <label className="ml-base font-label-lg text-on-surface-variant" htmlFor="image_url">
        Image URL or Upload
      </label>
      <div className="flex gap-sm">
        <input
          id="image_url"
          type="text"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="Paste image link here"
          className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 h-12 flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-sm font-body-md transition-all"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploadingImage}
          aria-label="Upload an image from your device"
          className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container transition-transform active:scale-95 disabled:opacity-60"
        >
          <span className="material-symbols-outlined">photo_camera</span>
        </button>
      </div>
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`relative mt-sm h-40 w-full cursor-pointer overflow-hidden rounded-xl border-2 border-dashed transition-colors ${
          isDragging ? "border-secondary bg-secondary-container/20" : "border-outline-variant"
        }`}
      >
        {image ? (
          <ItemImage src={image} alt="Preview" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-xs text-outline-variant">
            <span className="material-symbols-outlined text-4xl">add_photo_alternate</span>
            <p className="font-label-lg">
              {isDragging ? "Drop to upload" : "Drag & drop an image, or tap to choose one"}
            </p>
          </div>
        )}
        {isUploadingImage && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-xs bg-surface/80">
            <Spinner size={24} />
            <p className="font-label-lg text-on-surface-variant">Uploading...</p>
          </div>
        )}
      </div>
      {imageError && (
        <p role="alert" className="text-body-md text-error">
          {imageError}
        </p>
      )}
      {hiddenFileInput}
    </div>
  );

  if (!isEdit) {
    return (
      <form onSubmit={handleSubmit} className="space-y-md">
        <div className="space-y-md rounded-xl border border-surface-container-high bg-surface-container-lowest p-sm shadow-sm">
          <div className="mb-base flex items-center gap-xs text-secondary">
            <span className="material-symbols-outlined">restaurant_menu</span>
            <h3 className="font-label-lg uppercase tracking-wider">Basic Information</h3>
          </div>
          <div className="space-y-sm">
            <div className="flex flex-col gap-base">
              <label className="ml-base font-label-lg text-on-surface-variant" htmlFor="item_name">
                Food/Drink Name
              </label>
              <input
                id="item_name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Traditional Doro Wat"
                className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 h-12 w-full rounded-lg border border-outline-variant bg-surface-container-low px-sm font-body-md transition-all"
              />
            </div>
            <div className="flex flex-col gap-base">
              <label className="ml-base font-label-lg text-on-surface-variant" htmlFor="category">
                Category
              </label>
              {categorySelect}
            </div>
          </div>
        </div>

        <div className="space-y-md rounded-xl border border-surface-container-high bg-surface-container-lowest p-sm shadow-sm">
          <div className="mb-base flex items-center gap-xs text-secondary">
            <span className="material-symbols-outlined">description</span>
            <h3 className="font-label-lg uppercase tracking-wider">Item Details</h3>
          </div>
          <div className="space-y-sm">
            <div className="flex flex-col gap-base">
              <label className="ml-base font-label-lg text-on-surface-variant" htmlFor="short_description">
                Short Description
              </label>
              <textarea
                id="short_description"
                rows={2}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="e.g. Traditional doro wat with a spicy touch."
                className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 w-full resize-none rounded-lg border border-outline-variant bg-surface-container-low p-sm font-body-md transition-all"
              />
            </div>
            <div className="flex flex-col gap-base">
              <label className="ml-base font-label-lg text-on-surface-variant" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the ingredients and taste..."
                className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 w-full resize-none rounded-lg border border-outline-variant bg-surface-container-low p-sm font-body-md transition-all"
              />
            </div>
            <div className="flex flex-col gap-base">
              <label className="ml-base font-label-lg uppercase tracking-wider text-on-surface-variant">
                Made With (Ingredients/Components)
              </label>
              {ingredientsField}
            </div>
            <div className="grid grid-cols-2 gap-sm">
              <div className="flex flex-col gap-base">
                <label className="ml-base font-label-lg text-on-surface-variant" htmlFor="price">
                  Price (ETB)
                </label>
                <div className="relative">
                  <input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 h-12 w-full rounded-lg border border-outline-variant bg-surface-container-low pl-sm pr-12 font-display text-price-display transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 font-label-lg text-outline">
                    ETB
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-md rounded-xl border border-surface-container-high bg-surface-container-lowest p-sm shadow-sm">
          <div className="mb-base flex items-center gap-xs text-secondary">
            <span className="material-symbols-outlined">image</span>
            <h3 className="font-label-lg uppercase tracking-wider">Item Image</h3>
          </div>
          {imageField}
        </div>

        {formError && (
          <p role="alert" className="text-body-md text-error">
            {formError}
          </p>
        )}

        <div className="space-y-sm pt-sm">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-14 w-full items-center justify-center gap-xs rounded-full bg-secondary-container font-display text-headline-sm font-bold text-on-secondary-container shadow-lg transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Spinner size={22} /> Adding...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined">add</span> Add Item
              </>
            )}
          </button>
          {showHomeToggle}
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex h-14 w-full items-center justify-center rounded-full border-2 border-primary font-display text-headline-sm font-semibold text-primary transition-all active:scale-[0.98] disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  // Edit mode — flat form, hero image, both toggles.
  return (
    <form onSubmit={handleSubmit} className="space-y-md">
      <div
        className="group relative mb-lg h-64 w-full overflow-hidden rounded-xl shadow-lg"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <ItemImage src={image} alt={name || "Item"} className="h-full w-full object-cover" />
        <div
          className={`absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity ${
            isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={() => setEditingImage((v) => !v)}
            className="flex items-center gap-2 rounded-full bg-white/90 px-sm py-xs font-label-lg text-primary shadow-sm transition-all active:scale-95"
          >
            <span className="material-symbols-outlined">edit</span>
            {isDragging ? "Drop to upload" : "Change Image"}
          </button>
        </div>
        {isUploadingImage && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-xs bg-black/50">
            <Spinner size={24} className="text-white" />
            <p className="font-label-lg text-white">Uploading...</p>
          </div>
        )}
      </div>
      {editingImage && (
        <div className="flex flex-col gap-base">
          <label className="ml-1 font-label-lg text-on-surface-variant" htmlFor="image_url_edit">
            IMAGE URL
          </label>
          <input
            id="image_url_edit"
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="Paste image link here"
            className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 h-12 w-full rounded-xl border border-outline-variant bg-surface-container px-md font-body-lg transition-colors"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-outline-variant font-label-lg text-on-surface-variant transition-colors hover:bg-surface-container-high active:scale-[0.98]"
          >
            <span className="material-symbols-outlined">upload</span>
            Upload from device
          </button>
          {imageError && (
            <p role="alert" className="text-body-md text-error">
              {imageError}
            </p>
          )}
        </div>
      )}
      {hiddenFileInput}

      <div className="flex flex-col gap-xs">
        <label className="ml-1 font-label-lg text-on-surface-variant" htmlFor="food_name">
          FOOD/DRINK NAME
        </label>
        <input
          id="food_name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ethiopian Macchiato"
          className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 h-14 w-full rounded-xl border border-outline-variant bg-surface-container px-md font-body-lg transition-colors"
        />
      </div>

      <div className="grid grid-cols-2 gap-md">
        <div className="flex flex-col gap-xs">
          <label className="ml-1 font-label-lg text-on-surface-variant" htmlFor="category">
            CATEGORY
          </label>
          {categorySelect}
        </div>
        <div className="flex flex-col gap-xs">
          <label className="ml-1 font-label-lg text-on-surface-variant" htmlFor="price">
            PRICE (ETB)
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 h-14 w-full rounded-xl border border-outline-variant bg-surface-container px-md font-display text-price-display transition-colors"
          />
        </div>
      </div>

      <div className="flex flex-col gap-xs">
        <label className="ml-1 font-label-lg text-on-surface-variant" htmlFor="short_description">
          SHORT DESCRIPTION
        </label>
        <textarea
          id="short_description"
          rows={2}
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Brief summary for menu lists..."
          className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 w-full resize-none rounded-xl border border-outline-variant bg-surface-container p-md font-body-md transition-colors"
        />
      </div>

      <div className="flex flex-col gap-xs">
        <label className="ml-1 font-label-lg text-on-surface-variant" htmlFor="description">
          DESCRIPTION
        </label>
        <textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="outline-none transition-all focus:border-secondary focus:ring-2 focus:ring-secondary/10 w-full resize-none rounded-xl border border-outline-variant bg-surface-container p-md font-body-md transition-colors"
        />
      </div>

      <div className="flex flex-col gap-xs">
        <label className="ml-1 font-label-lg text-on-surface-variant">
          MADE WITH (INGREDIENTS/COMPONENTS)
        </label>
        {ingredientsField}
      </div>

      {availabilityToggle}

      {formError && (
        <p role="alert" className="text-body-md text-error">
          {formError}
        </p>
      )}

      <div className="mt-xl flex flex-col gap-md">
        {showHomeToggle}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-secondary font-display text-headline-sm text-on-secondary shadow-lg transition-all active:scale-95 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Spinner size={22} /> Saving...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined">save</span> Save Changes
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex h-14 w-full items-center justify-center rounded-full border-2 border-secondary font-display text-headline-sm text-secondary transition-all active:scale-95 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ItemForm;
