/**
 * Instant product matching for the pet store, done in the browser over the whole store list (a few hundred items),
 * so typing never waits for the server.
 *  - Every word typed must match: "royal kitten" finds "Royal Canin Kitten 2kg".
 *  - Words match the name, product family, brand, category, size, SKU or barcode, from the start of a word or inside it.
 *  - Sizes are read the same with or without a space: "1 kg" = "1kg", "500 ml" = "500ml".
 *  - One small typo is forgiven in longer words ("whiskas" ≈ "wiskas"), only when nothing matches exactly.
 */

const UNITS = "kg|g|gm|gms|gram|grams|mg|ml|l|ltr|litre|liter|lb|lbs|oz|pc|pcs|tab|tabs|cap|caps";

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}.]+/gu, " ")
    .replace(new RegExp(`(\\d)\\s+(${UNITS})\\b`, "g"), "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

export type Searchable = {
  name: string; brand: string | null; category: string | null; family_name: string | null;
  size_label: string | null; sku: string | null; barcode: string | null;
};

/** Text an item is matched against, prepared once per list. */
export function indexItems<T extends Searchable>(items: T[]) {
  return items.map((item) => {
    const base = normalize([item.name, item.family_name, item.brand, item.category, item.size_label, item.sku, item.barcode].filter(Boolean).join(" "));
    const split = base.split(" ");
    // Two words written as one also match: "catnip" finds "Cat Nip", "petflori" finds "Pet Flori".
    const joined = split.slice(1).map((w, i) => split[i] + w);
    const text = [base, ...joined].join(" ");
    return { item, text, words: [...split, ...joined], name: normalize(item.name) };
  });
}

function closeEnough(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** Items matching the query, best first. An empty query returns the list as it is. */
export function matchItems<T extends Searchable>(index: ReturnType<typeof indexItems<T>>, query: string): T[] {
  const q = normalize(query);
  if (!q) return index.map((e) => e.item);
  const terms = q.split(" ");
  const score = (e: (typeof index)[number], fuzzy: boolean) => {
    let total = 0;
    for (const t of terms) {
      if (e.words.includes(t)) total += 3;
      else if (e.words.some((w) => w.startsWith(t))) total += 2;
      else if (e.text.includes(t)) total += 1;
      else if (fuzzy && t.length >= 4 && e.words.some((w) => closeEnough(t, w.slice(0, t.length + 1), 1) || closeEnough(t, w, 1))) total += 0.5;
      else return -1;
    }
    if (e.name.startsWith(terms[0])) total += 2;
    if (e.item.barcode && normalize(e.item.barcode) === q) total += 10;
    if (e.item.sku && normalize(e.item.sku) === q) total += 10;
    return total;
  };
  const run = (fuzzy: boolean) => index
    .map((e) => ({ e, s: score(e, fuzzy) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s || a.e.item.name.localeCompare(b.e.item.name))
    .map((x) => x.e.item);
  const exact = run(false);
  return exact.length ? exact : run(true);
}
