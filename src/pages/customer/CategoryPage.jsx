import { useParams, useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi.js";
import { getCategories, getItemsByCategory } from "../../services/menuService.js";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorMessage from "../../components/common/ErrorMessage.jsx";
import CategoryItemCard from "../../components/customer/CategoryItemCard.jsx";
import FeedbackPopup from "../../components/customer/FeedbackPopup.jsx";

/**
 * CategoryPage — built directly against the three real mockups
 * (addis_caf_coffee_category_animated / _loading_aligned_v2 / _error_aligned).
 *
 * Two independent fetches, not one: categories (for the chip rail, so users
 * can switch categories without going back to Home) and items for the
 * current category. This matches the real service layer's existing shape —
 * getItemsByCategory only ever returned items, never sibling categories —
 * rather than forcing one combined endpoint that doesn't exist.
 *
 * Header (back button / centered title / trailing slot): the three mockups
 * disagree with each other on the trailing element (one says "Shopping
 * bag" icon, one says "Search" icon, one has no button at all — just a
 * spacer). None are wired to anything in any of the three exports. Rather
 * than guess which one is real, I matched the one variant that's honestly
 * inert (a plain spacer, from the error-state export) instead of inventing
 * an icon + action for a "Shopping bag" or "Search" feature that doesn't
 * exist anywhere else in this app. Tell me if one of those is real and
 * I'll wire it in.
 *
 * Category chip rail: text-only, active/inactive states (bg-primary vs
 * outline) — confirmed different from Home's icon+pill CategoryChip, not
 * reused from it. See CategoryItemCard.jsx for why the item cards are also
 * a separate component rather than reusing MenuItemCard.
 */

function CategoryHeader({ title, showChipRailSkeleton, categories, activeCategoryId }) {
  const navigate = useNavigate();
  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-background shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-screen-sm items-center justify-between px-container-margin md:max-w-4xl">
        <button
          type="button"
          aria-label="Go back"
          onClick={() => navigate("/")}
          className="-ml-2 flex h-11 w-11 items-center justify-center text-on-surface-variant transition-opacity hover:opacity-80 active:scale-95"
        >
          <span className="material-symbols-outlined text-2xl">arrow_back</span>
        </button>
        <h1 className="font-display text-headline-sm text-on-surface">
          {title}
        </h1>
        {/* Trailing spacer — see file header comment: no evidenced icon/action */}
        <div className="h-11 w-11" />
      </div>
      {!showChipRailSkeleton && categories && (
        <nav
          aria-label="Categories"
          className="hide-scrollbar mx-auto flex max-w-screen-sm gap-xs overflow-x-auto px-container-margin pb-sm md:max-w-4xl"
        >
          {categories.map((cat) => {
            const active = cat.id === activeCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/category/${cat.id}`)}
                className={`flex min-h-[44px] flex-shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-label-lg font-semibold transition-colors ${
                  active
                    ? "bg-primary text-on-primary"
                    : "border border-outline-variant bg-transparent text-on-surface-variant"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}

function CategorySkeleton({ activeCategoryId }) {
  return (
    <div className="min-h-screen bg-background">
      <CategoryHeader title="" showChipRailSkeleton categories={null} activeCategoryId={activeCategoryId} />
      <div className="mx-auto flex max-w-screen-sm gap-xs overflow-hidden px-container-margin pb-sm pt-16 md:max-w-4xl">
        <Skeleton className="h-11 w-20 flex-shrink-0 rounded-full" />
        <Skeleton className="h-11 w-16 flex-shrink-0 rounded-full opacity-70" />
        <Skeleton className="h-11 w-24 flex-shrink-0 rounded-full opacity-70" />
        <Skeleton className="h-11 w-20 flex-shrink-0 rounded-full opacity-70" />
      </div>
      <main className="mx-auto w-full max-w-screen-sm px-container-margin pt-sm md:max-w-4xl">
        <div className="grid grid-cols-1 gap-md">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex flex-col overflow-hidden rounded-lg bg-surface-container-lowest">
              <Skeleton className="aspect-[4/3] w-full" />
              <div className="flex flex-col gap-xs p-sm">
                <div className="flex items-start justify-between gap-2">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-5 w-1/4" />
                </div>
                <Skeleton className="mt-xs h-3 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function CategoryPage() {
  const { categoryId } = useParams();
  const numericId = Number(categoryId);

  const {
    data: categories,
    isLoading: categoriesLoading,
  } = useApi(getCategories);

  const {
    data: items,
    isLoading: itemsLoading,
    error,
    refetch,
  } = useApi(() => getItemsByCategory(categoryId), [categoryId]);

  const isLoading = itemsLoading || categoriesLoading;
  const currentCategory = categories?.find((c) => c.id === numericId);
  const categoryName = currentCategory?.name || "Menu";

  if (isLoading) return <CategorySkeleton activeCategoryId={numericId} />;

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <CategoryHeader
          title={categoryName}
          categories={categories}
          activeCategoryId={numericId}
        />
        <ErrorMessage
          icon="restaurant_menu"
          title="Couldn't load items in this category"
          message={`We couldn't load the ${categoryName.toLowerCase()} menu. Please check your connection and try again.`}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <CategoryHeader
        title={categoryName}
        categories={categories}
        activeCategoryId={numericId}
      />
      <main className="mx-auto w-full max-w-screen-sm px-container-margin pt-32 md:max-w-4xl md:pt-28">
        {items.length === 0 ? (
          <p className="py-xl text-center text-body-md text-on-surface-variant">
            No items in this category yet — check back soon.
          </p>
        ) : (
          <div className="flex flex-col gap-md">
            {items.map((item) => (
              <CategoryItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>
      <FeedbackPopup />
    </div>
  );
}

export default CategoryPage;
