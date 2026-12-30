// Scores one outfit from 0 to 100 and says why, in words.
// An outfit ("mix") is { layer, top, bottom, shoes, accessory } holding items or nothing.
import { find } from "../data/catalog.js";

export const REQUIRED = ["top", "bottom", "shoes"];
export const STRONG = 82;
const WEIGHTS = { color: 0.38, texture: 0.2, occasion: 0.3, weather: 0.12 };

const clamp = (n) => Math.max(0, Math.min(100, n));
const good = (text) => ({ good: true, text });
const bad = (text) => ({ good: false, text });
export const suits = (item, occasion) => outside(item.dress, occasion.dress) === 0 && (!occasion.active || Boolean(find("type", item.type).active));
const outside = (value, [low, high]) => Math.max(low - value, value - high, 0);

function hsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, l: (max + min) / 2 };
}
const toneCache = new Map();
export function tone(id) {
  if (!toneCache.has(id)) toneCache.set(id, { ...find("color", id), ...hsl(find("color", id).hex) });
  return toneCache.get(id);
}
const hueGap = (a, b) => { const d = Math.abs(a.h - b.h); return Math.min(d, 360 - d); };

function scoreColor(items, { top, bottom }) {
  const tones = [...new Set(items.map((item) => item.color))].map(tone);
  const accents = tones.filter((t) => !t.neutral);
  const names = accents.map((t) => t.name.toLowerCase());
  const notes = [];
  let score;
  if (accents.length === 0) {
    const lights = tones.map((t) => t.l);
    const spread = Math.max(...lights) - Math.min(...lights);
    score = spread > 0.35 ? 86 : 66;
    notes.push(spread > 0.35 ? good("All neutrals, with clear contrast between light and dark.") : bad("The neutrals are all a similar shade, so it reads a bit flat."));
  } else if (accents.length === 1) {
    score = 94;
    notes.push(good(`One color, ${names[0]}, stands out against neutrals.`));
  } else if (accents.length === 2) {
    const gap = hueGap(...accents);
    if (gap <= 40) { score = 86; notes.push(good(`${accents[0].name} and ${names[1]} are close cousins, so they blend.`)); }
    else if (gap >= 145) { score = 84; notes.push(good(`${accents[0].name} and ${names[1]} are opposites, which makes both pop.`)); }
    else { score = 60; notes.push(bad(`${accents[0].name} and ${names[1]} compete with each other.`)); }
  } else {
    score = 42;
    notes.push(bad(`${accents.length} different colors is a lot. Swap one for a neutral.`));
  }
  if (top && bottom) {
    if (top.color === bottom.color) { score -= 14; notes.push(bad("The top and bottom are the same color.")); }
    else if (Math.abs(tone(top.color).l - tone(bottom.color).l) < 0.1) { score -= 10; notes.push(bad("The top and bottom are nearly the same shade.")); }
  }
  return { score: clamp(score), notes };
}

function scoreTexture(items) {
  const textures = items.map((item) => find("texture", item.texture));
  const families = new Set(textures.map((t) => t.family));
  const names = [...new Set(textures.map((t) => t.name.toLowerCase()))];
  const notes = [];
  let score = [0, 58, 82, 93, 84][Math.min(families.size, 4)];
  if (families.size === 1 && !families.has("technical")) notes.push(bad(`Everything has a similar ${[...families][0]} texture. Something different would add depth.`));
  if (families.size >= 3) notes.push(good(`${names.slice(0, -1).join(", ")} and ${names.at(-1)} give it depth.`.replace(/^./, (c) => c.toUpperCase())));
  if (families.has("technical")) {
    if (families.size === 1) score = 90;
    else if (names.some((n) => ["wool", "silk", "poplin"].includes(n))) { score -= 30; notes.push(bad("Sporty fabric clashes with the dressier pieces.")); }
    else score -= 14;
  }
  if (textures.filter((t) => t.id === "denim").length > 1) { score -= 18; notes.push(bad("Denim on denim is hard to pull off.")); }
  const patterned = items.filter((item) => item.pattern !== "solid").length;
  if (patterned === 1) { score += 4; notes.push(good("One pattern with solids keeps the focus clear.")); }
  if (patterned > 1) { score -= 14 * (patterned - 1); notes.push(bad("More than one pattern makes it busy.")); }
  return { score: clamp(score), notes };
}

function scoreOccasion(items, occasion) {
  const misses = items.map((item) => ({ item, by: outside(item.dress, occasion.dress) + (occasion.active && !find("type", item.type).active ? 1.5 : 0) }));
  const worst = misses.reduce((a, b) => (b.by > a.by ? b : a));
  const mean = misses.reduce((sum, miss) => sum + miss.by, 0) / misses.length;
  const levels = items.map((item) => item.dress);
  const uneven = Math.max(...levels) - Math.min(...levels) > 2;
  const notes = [];
  if (worst.by >= 1) {
    const why = occasion.active ? "isn't made for" : worst.item.dress < occasion.dress[0] ? "is too relaxed for" : "is too dressy for";
    notes.push(bad(`${worst.item.name} ${why} ${occasion.phrase}.`));
  } else if (!uneven) notes.push(good(`Every piece suits ${occasion.phrase}.`));
  if (uneven) notes.push(bad("It mixes very dressy and very relaxed pieces."));
  return { score: clamp(100 - worst.by * 34 - mean * 14 - (uneven ? 14 : 0)), notes };
}

function scoreWeather(items, weather) {
  const total = items.reduce((sum, item) => sum + find("type", item.type).warmth + (find("texture", item.texture).warmth || 0), 0);
  const by = outside(total, weather.warmth);
  const notes = by < 1 ? [] : [bad(total < weather.warmth[0] ? `You may be chilly in ${weather.name.toLowerCase()} weather.` : `This may be too warm for ${weather.name.toLowerCase()} weather.`)];
  return { score: clamp(100 - by * 24), notes };
}

export function verdict(score) {
  if (score >= STRONG) return "Strong match";
  if (score >= 72) return "Good match";
  if (score >= 58) return "Could be better";
  return "Doesn't work";
}

export function scoreMix(mix, { occasion, weather }) {
  const items = Object.values(mix).filter(Boolean);
  const missing = REQUIRED.filter((slot) => !mix[slot]);
  if (missing.length) return { total: 0, missing, parts: {}, notes: [], verdict: "Not finished" };
  const parts = {
    color: scoreColor(items, mix),
    texture: scoreTexture(items),
    occasion: scoreOccasion(items, find("occasion", occasion)),
    weather: scoreWeather(items, find("weather", weather))
  };
  let total = Object.entries(WEIGHTS).reduce((sum, [key, weight]) => sum + parts[key].score * weight, 0);
  // Great colors can't rescue the wrong clothes, and nothing rescues clashing colors.
  if (parts.occasion.score < 50) total = Math.min(total, 55);
  else if (parts.occasion.score < 70) total = Math.min(total, STRONG - 1);
  if (parts.color.score < 50) total = Math.min(total, 62);
  if (parts.weather.score < 50) total = Math.min(total, 71);
  total = Math.round(total);
  const notes = Object.values(parts).flatMap((part) => part.notes).sort((a, b) => a.good - b.good);
  return { total, missing, parts, notes, verdict: verdict(total) };
}
