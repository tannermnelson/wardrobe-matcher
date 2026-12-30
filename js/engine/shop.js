// Works out which new piece would do the most for a closet.
import { REQUIRED, STRONG, scoreMix, suits } from "./score.js";
import { bySlot } from "./suggest.js";
import { WEATHER, find, slotOf } from "../data/catalog.js";

const PER_SLOT = 14; // keeps this instant on a phone, even with a huge closet

const bestWeather = (mix, occasion) => WEATHER
  .map((weather) => ({ weather: weather.id, result: scoreMix(mix, { occasion, weather: weather.id }) }))
  .reduce((a, b) => (b.result.total > a.result.total ? b : a));

export function shopFor(items, ideas, occasion, limit = 6) {
  const groups = bySlot(items);
  const pick = (slot) => groups[slot].slice(0, PER_SLOT);
  // Basics come first: without something suitable in each main slot, no outfit works.
  const place = find("occasion", occasion);
  const missing = REQUIRED.filter((slot) => !groups[slot].some((item) => suits(item, place)));
  const starters = missing.flatMap((slot) => ideas.filter((idea) => slotOf(idea) === slot && suits(idea, place)).slice(0, 2));
  const owned = new Set(items.map((item) => `${item.type}|${item.color}`));
  const bases = [];
  for (const top of pick("top")) for (const bottom of pick("bottom")) for (const shoes of pick("shoes")) bases.push({ top, bottom, shoes });
  const baseScores = new Map(bases.map((base) => [base, bestWeather(base, occasion)]));

  const results = [];
  for (const idea of ideas) {
    if (owned.has(`${idea.type}|${idea.color}`)) continue;
    const slot = slotOf(idea);
    const isBase = REQUIRED.includes(slot);
    let count = 0, example = null;
    const tryOn = (mix, before) => {
      const found = bestWeather(mix, occasion);
      const counts = found.result.total >= STRONG && (!before || found.result.total >= before.result.total + 2 || before.result.total < STRONG);
      if (counts) count += 1;
      if (counts && (!example || found.result.total > example.result.total)) example = { mix, ...found };
    };
    if (isBase) {
      const others = REQUIRED.filter((name) => name !== slot);
      for (const a of pick(others[0])) for (const b of pick(others[1])) tryOn({ [others[0]]: a, [others[1]]: b, [slot]: idea });
    } else {
      for (const base of bases) tryOn({ ...base, [slot]: idea }, baseScores.get(base));
    }
    if (count) results.push({ idea, slot, count, example, creates: isBase });
  }
  results.sort((a, b) => b.count - a.count);

  // No more than two of a kind, so the list isn't six pairs of trousers.
  const perSlot = {}, list = [];
  for (const result of results) {
    perSlot[result.slot] = (perSlot[result.slot] || 0) + 1;
    if (perSlot[result.slot] <= 2 && list.length < limit) list.push(result);
  }
  return { missing, starters, list };
}
