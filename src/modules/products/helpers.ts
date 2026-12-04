/** "Red · XL" from an option's colour and version. */
export const variantLabel = (v: { color: string; version: string }): string => [v.color, v.version].filter(Boolean).join(" · ");

/** Stored price text → number when it is a number, otherwise the text itself ("On request", ""). */
export const parsePrice = (s: string | null | undefined): number | string =>
  s !== "" && s != null && !isNaN(Number(s)) ? Number(s) : (s ?? "");

/** Stored option price text → number, or null when the option uses the product's price. */
export const optionPrice = (s: string | null | undefined): number | null => {
  const p = parsePrice(s);
  return typeof p === "number" ? p : null;
};
