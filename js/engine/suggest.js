// Builds outfits out of a closet, and finds ways to improve one.
import { SLOTS, slotOf } from "../data/catalog.js";
import { scoreMix } from "./score.js";

export function bySlot(items) {
  const groups = Object.fromEntries(SLOTS.map((slot) => [slot.id, []]));
  for (const item of items) groups[slotOf(item)].push(item);
  return groups;
}

export const mixKey = (mix) => SLOTS.map((slot) => mix[slot.id]?.id || "-").join("|");

// Best outfits first. `locked` holds pieces that must stay, such as { top: item }.
// `recent` is a set of item ids worn in the last few days, which are nudged down the list.
export function suggest(items, context, { locked = {}, recent = new Set(), limit = 6 } = {}) {
  const groups = bySlot(items);
  const choices = (slot) => (slot in locked ? [locked[slot]] : groups[slot]);
  const rank = (mix) => {
    const result = scoreMix(mix, context);
    const repeats = Object.values(mix).filter((item) => item && recent.has(item.id)).length;
    return { mix, result, rank: result.total - repeats * 3 };
  };
  const best = (list, count) => list.sort((a, b) => b.rank - a.rank).slice(0, count);

  // Trying every layer and accessory with every base would be millions of outfits
  // in a big closet, so rank the bases first and dress up only the best of them.
  const bases = [];
  for (const top of choices("top")) for (const bottom of choices("bottom")) for (const shoes of choices("shoes")) bases.push(rank({ top, bottom, shoes }));
  // A base that is too cold alone may be right with a coat, so keep plenty.
  const layered = best(bases, 150).flatMap(({ mix }) => (("layer" in locked) ? [locked.layer] : [undefined, ...groups.layer]).map((layer) => rank({ layer, ...mix })));
  const finished = best(layered, 150).flatMap(({ mix }) => (("accessory" in locked) ? [locked.accessory] : [undefined, ...groups.accessory]).map((accessory) => rank({ ...mix, accessory })));

  // Vary the list: never the same top and bottom twice, and no one piece everywhere.
  const picked = [], pairs = new Set(), uses = new Map();
  const cap = Math.max(2, Math.ceil(limit / 2));
  for (const option of best(finished, finished.length)) {
    const { top, bottom, layer } = option.mix;
    const pair = `${top?.id}|${bottom?.id}`;
    const free = [top, bottom, layer].filter((item) => item && !Object.values(locked).includes(item));
    if (pairs.has(pair) || free.some((item) => (uses.get(item.id) || 0) >= cap)) continue;
    pairs.add(pair);
    free.forEach((item) => uses.set(item.id, (uses.get(item.id) || 0) + 1));
    picked.push(option);
    if (picked.length === limit) break;
  }
  return picked;
}

// The single change that helps most, one per slot, from any list of candidate pieces.
export function improvements(mix, candidates, context, minimum = 3) {
  const now = scoreMix(mix, context).total;
  const bestPerSlot = new Map();
  for (const item of candidates) {
    const slot = slotOf(item);
    if (mix[slot]?.id === item.id) continue;
    const result = scoreMix({ ...mix, [slot]: item }, context);
    const gain = result.total - now;
    if (gain >= minimum && gain > (bestPerSlot.get(slot)?.gain || 0)) bestPerSlot.set(slot, { slot, item, gain, result });
  }
  return [...bestPerSlot.values()].sort((a, b) => b.gain - a.gain);
}
