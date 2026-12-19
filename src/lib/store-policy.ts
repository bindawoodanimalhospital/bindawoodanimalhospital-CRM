/** Returns & exchanges rules printed on receipts and bills that contain products. */
export const DEFAULT_STORE_POLICY = [
  "Items can be exchanged within 48 hours with this receipt.",
  "Opened bags and packs, and used accessories, can't be returned or exchanged.",
];

/** The clinic's own rules (Settings → Printed wording); the default until they save their own; [] hides the box. */
export function storePolicy(cfg: { store_policy?: string[] } | null | undefined): string[] {
  const lines = Array.isArray(cfg?.store_policy) ? cfg.store_policy : DEFAULT_STORE_POLICY;
  return lines.map((l) => String(l).trim()).filter(Boolean).slice(0, 6);
}
