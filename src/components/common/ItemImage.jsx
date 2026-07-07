import { useState } from "react";

// The backend returns uploaded-image URLs as relative paths like
// "/uploads/abc123.jpg" — correct, since the backend shouldn't need to
// know its own public hostname. But the frontend runs on a different
// origin/port (Vite dev server), so a relative path like that resolves
// against the FRONTEND's origin in the browser, not the backend's —
// which is why uploaded images never appeared. This resolves any
// relative path against the same API origin axios is already configured
// to use, and leaves absolute URLs (http://..., data:...) untouched.
const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

function resolveImageSrc(src) {
  if (!src) return src;
  if (/^(https?:)?\/\//i.test(src) || src.startsWith("data:")) return src;
  return `${API_ORIGIN}${src.startsWith("/") ? "" : "/"}${src}`;
}

/**
 * Renders a menu item's photo. Falls back to a simple branded placeholder
 * (inline SVG, no extra asset file to manage) when `src` is null/undefined
 * or the image fails to load — matches the "Photography is the hero" look
 * from DESIGN.md without breaking on the null images in mock data.
 *
 * Usage: <ItemImage src={item.image} alt={item.name} className="h-40 w-full rounded-lg" />
 */
function ItemImage({ src, alt = "", className = "" }) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveImageSrc(src);
  const showFallback = !resolvedSrc || failed;

  if (showFallback) {
    return (
      <div
        className={`flex items-center justify-center bg-surface-container-high ${className}`}
        role="img"
        aria-label={alt || "No image available"}
      >
        <span className="material-symbols-outlined text-outline text-4xl">
          restaurant
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}

export default ItemImage;
