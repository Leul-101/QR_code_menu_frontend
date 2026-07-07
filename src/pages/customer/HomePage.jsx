import useApi from "../../hooks/useApi.js";
import { useSearchParams } from "react-router-dom";
import { getHomeData } from "../../services/menuService.js";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorMessage from "../../components/common/ErrorMessage.jsx";
import CategoryChip from "../../components/customer/CategoryChip.jsx";
import MenuItemCard from "../../components/customer/MenuItemCard.jsx";
import FeedbackPopup from "../../components/customer/FeedbackPopup.jsx";

/**
 * HomePage — now built directly against the real mockup (screen.png /
 * code.html), not a guess. Corrected from the earlier guessed version:
 * - "Addis Digital Café" -> "Addis", centered
 * - "Freshly brewed, freshly baked" -> "HANDCRAFTED WITH LOVE" (uppercase,
 *   tracked, secondary color, centered) — matches the real tagline styling
 * - Category chips now carry icons (see CategoryChip correction)
 * - "Featured" -> "Featured Favorites"
 * - The real mockup itself is single-column at every breakpoint (mobile-
 *   only design). The grid-cols-1 md:grid-cols-2 lg:grid-cols-3 below is a
 *   deliberate, later, knowing departure from that — added because tablet/
 *   desktop support was requested and no tablet/desktop mockup exists. Not
 *   a mistake to "fix" back to single-column; it's the agreed convention,
 *   see MenuItemCard.jsx.
 *
 * One thing NOT yet implemented: the real header is a fixed top app bar
 * with two flanking icon buttons (both empty/undefined in the source
 * code.html — likely menu + cart or similar, content not determinable from
 * what was provided). Current header is a simple centered block, not fixed,
 * and has no side buttons. Flagging rather than inventing icon content for
 * buttons I have no evidence for.
 */
function HomeSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-screen-sm flex-col gap-md px-container-margin pt-sm md:max-w-4xl"
      aria-busy="true"
    >
      <Skeleton className="mx-auto h-9 w-32" />
      <Skeleton className="mx-auto h-4 w-40" />
      <div className="-mx-container-margin flex gap-sm overflow-hidden px-container-margin">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 flex-shrink-0 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1">
            <Skeleton className="aspect-[4/3] w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

function HomePage() {
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table");

  const { data, isLoading, error, refetch } = useApi(() => getHomeData(table), [table]);

  if (isLoading) return <HomeSkeleton />;

  if (error) {
    return (
      <ErrorMessage
        icon="wifi_off"
        title="Menu Unavailable"
        message="We're having trouble connecting to our kitchen. Please check your internet and try again."
        onRetry={refetch}
      />
    );
  }

  const { categories, featuredItems } = data;

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="mx-auto w-full max-w-screen-sm px-container-margin md:max-w-4xl">
        <header className="pt-sm text-center">
          <h1 className="font-display text-display-lg text-primary">Addis</h1>
        </header>

        <p className="pt-xs text-center text-label-lg uppercase tracking-widest text-secondary">
          Handcrafted with Love
        </p>

        <section
          aria-label="Categories"
          className="-mx-container-margin mt-sm flex gap-sm overflow-x-auto px-container-margin py-base hide-scrollbar"
        >
          {categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              id={cat.id}
              name={cat.name}
              icon={cat.icon}
            />
          ))}
        </section>

        <section aria-label="Featured items" className="mt-md">
          <h2 className="mb-sm font-display text-headline-md text-on-surface">
            Featured Favorites
          </h2>
          {featuredItems.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">
              No featured items right now — check back soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
              {featuredItems.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      </div>

      <FeedbackPopup />
    </div>
  );
}

export default HomePage;
