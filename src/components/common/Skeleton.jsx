/**
 * Base shimmer block. Every one of the 11 "loading" mockups is a
 * content-shaped skeleton (chip-shaped blocks, card-shaped blocks,
 * input-shaped blocks) built from this same shimmer effect — there is no
 * generic full-page spinner anywhere in the designs.
 *
 * Compose page-specific skeletons out of this primitive, matching the real
 * layout of that page's success state. e.g. for a menu item card:
 *
 *   <Skeleton className="h-64 w-full rounded-2xl" />
 *   <Skeleton className="h-6 w-2/3 mt-sm" />
 *   <Skeleton className="h-4 w-1/2 mt-xs" />
 *
 * className controls size/shape only — never override the background/animation.
 */
function Skeleton({ className = "" }) {
  return <div className={`shimmer rounded-md ${className}`} aria-hidden="true" />;
}

export default Skeleton;
