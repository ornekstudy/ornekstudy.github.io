const key = "ornek-visit-art-v1";
const designs = [1, 2, 3, 4, 5, 6];
let current: number | undefined;

// Draw from a shuffled bag, excluding the previous visit even at the cycle boundary.
export function pickDesign(stored: string | null, random = Math.random) {
  let previous: { last?: number; remaining?: unknown } | null = null;
  try { previous = JSON.parse(stored ?? "null"); } catch { /* Start a fresh bag. */ }
  const remaining = previous?.remaining;
  const unused = Array.isArray(remaining)
    ? designs.filter(id => id !== previous?.last && remaining.includes(id)) : [];
  const bag = unused.length ? unused : designs;
  const options = bag.filter(id => id !== previous?.last);
  const last = options[Math.floor(random() * options.length)];
  return { last, remaining: bag.filter(id => id !== last) };
}

// Called in the browser only. Client navigation, remounts and theme changes reuse this draw.
export function visitDesign() {
  if (current !== undefined) return current;
  let saved: string | null = null;
  try { saved = localStorage.getItem(key); } catch { /* Private browsing. */ }
  const next = pickDesign(saved);
  current = next.last;
  try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep it in memory. */ }
  return current;
}
