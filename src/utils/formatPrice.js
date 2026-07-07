/**
 * Formats a price for display in Ethiopian Birr (ETB) — this café's real
 * currency.
 *
 * CHANGED per direct feedback: this used to always force two decimal
 * places (e.g. typing "120" displayed as "ETB 120.00") and put "ETB" as a
 * loud prefix in front of the number. That's not what was typed, and it
 * read like the number itself had been changed. Now it shows the exact
 * number as entered (only shows decimals if you actually typed a
 * fractional amount) with "ETB" as a small trailing unit, not a prefix.
 *
 * FIXED per direct feedback: this no longer forces a two-decimal
 * display. Whole values display exactly as entered, and fractional
 * values keep their natural precision without adding or removing digits
 * unnecessarily.
 *
 * Usage: formatPrice(120) -> "120 ETB", formatPrice(99.5) -> "99.5 ETB"
 */
export function formatPrice(price) {
  const raw = String(price).trim();
  if (raw === "") return raw;
  const num = Number(raw);
  if (!Number.isFinite(num)) return raw;
  return `${num.toString()} ETB`;
}