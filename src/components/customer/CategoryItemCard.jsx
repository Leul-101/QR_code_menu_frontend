import { Link } from "react-router-dom";
import ItemImage from "../common/ItemImage.jsx";
import { formatPrice } from "../../utils/formatPrice.js";

/**
 * Item card for CategoryPage's list. Deliberately NOT MenuItemCard reused —
 * checked against the real mockup (addis_caf_coffee_category_animated) and
 * the layout genuinely differs, not just styling:
 *   - name + price sit together in a top row; description is below, not
 *     beside it (MenuItemCard puts price at the bottom)
 *   - flex-col md:flex-row: at tablet+ the image moves to the left and the
 *     card stays full-width (a single-column list), instead of MenuItemCard's
 *     grid-cols-1 md:grid-cols-2 lg:grid-cols-3 approach
 * This is real, page-specific evidence overriding the earlier "standing
 * convention" comment in MenuItemCard.jsx (which was always a placeholder
 * pending real evidence for this exact page — that evidence has now
 * arrived, and it says something different). If you want Home and Category
 * to share one visual pattern instead, say so and I'll reconcile them.
 *
 * is_available handling: no mockup evidence for this page's unavailable
 * state, so it's extended from the app's existing convention (see
 * MenuItemCard) but positioned as an overlay badge on the image instead of
 * a third sibling in a justify-between row — avoids the layout bug already
 * flagged and left unfixed on Home's card.
 */
function CategoryItemCard({ item }) {
  const { id, name, description, short_description, price, image, is_available } = item;
  const unavailable = is_available === false;

  return (
    <Link
      to={`/item/${id}`}
      aria-disabled={unavailable}
      className={`ambient-shadow group flex w-full flex-col overflow-hidden rounded-lg bg-surface-container-lowest transition-transform active:scale-[0.98] md:flex-row ${
        unavailable ? "pointer-events-none opacity-50" : ""
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden md:aspect-square md:w-1/3">
        <ItemImage
          src={image}
          alt={name}
          className="h-full w-full rounded-t-lg object-cover transition-transform duration-500 group-hover:scale-[1.1] group-active:scale-[1.15] md:rounded-l-lg md:rounded-tr-none"
        />
        {unavailable && (
          <span className="absolute left-2 top-2 rounded-full bg-surface-container-lowest/90 px-2 py-0.5 text-label-lg text-on-surface-variant shadow-sm">
            Unavailable
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between p-sm">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-display text-headline-sm text-on-surface">
              {name}
            </h2>
            <span className="ml-2 font-display text-price-display text-primary">
              {formatPrice(price)}
            </span>
          </div>
          <p className="mt-xs line-clamp-2 text-body-md text-on-surface-variant">
            {short_description || description}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default CategoryItemCard;
