import { Link } from "react-router-dom";
import ItemImage from "../common/ItemImage.jsx";
import { formatPrice } from "../../utils/formatPrice.js";

/**
 * Menu item card. CORRECTED against the real mockup (screen.png / code.html):
 * - price is text-primary (dark brown), not text-secondary (orange) — was
 *   guessed wrong before the mockup existed
 * - image uses a proportional aspect-[4/3] (not a fixed h-64) so it holds
 *   the same shape at 1/2/3 grid columns instead of drifting toward square
 *   as card width shrinks — deliberate deviation from the mockup's fixed
 *   256px height, made once we added the tablet/desktop grid
 * - rounded only on top corners
 *
 * STANDING CONVENTION (apply the same on any page that renders a grid of
 * these): grid-cols-1 md:grid-cols-2 lg:grid-cols-3, gap-gutter. This is
 * now the project-wide pattern for customer item lists (Home, Category,
 * ...), not just a Home-specific choice — kept identical across pages, own
 * decision, no separate mockup evidence for tablet/desktop.
 * - card uses rounded-xl + ambient-shadow, not a plain border
 * - card is a vertical block (image on top, content below); this itself
 *   doesn't set columns — the parent grid does, per the standing
 *   convention above
 *
 * Field names match the agreed contract (mock/menu.json "items" /
 * "featuredItems" shape): id, name, short_description, price, image,
 * category_id, is_available.
 */
function MenuItemCard({ item }) {
  const { id, name, short_description, price, image, is_available } = item;
  const unavailable = is_available === false;

  return (
    <Link
      to={`/item/${id}`}
      aria-disabled={unavailable}
      className={`ambient-shadow flex w-full flex-col rounded-xl bg-surface-container-lowest ${
        unavailable ? "pointer-events-none opacity-50" : ""
      }`}
    >
      <div className="aspect-[4/3] w-full overflow-hidden rounded-t-xl bg-surface-container">
        <ItemImage src={image} alt={name} className="h-full w-full" />
      </div>
      <div className="flex items-center justify-between p-sm">
        <div>
          <h3 className="font-display text-headline-sm text-on-surface">
            {name}
          </h3>
          {short_description && (
            <p className="text-body-md text-on-surface-variant">
              {short_description}
            </p>
          )}
        </div>
        <span className="font-display text-price-display text-primary">
          {formatPrice(price)}
        </span>
        {unavailable && (
          <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-lg text-on-surface-variant">
            Unavailable
          </span>
        )}
      </div>
    </Link>
  );
}

export default MenuItemCard;
