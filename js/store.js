// Everything except photos lives in localStorage, under keys that start with
// "wardrobe:" because other apps on the same web address share this storage.
import { SLOTS, find, makeItem, slotOf } from "./data/catalog.js";
import { sampleItems } from "./data/sample.js";

const PREFIX = "wardrobe:";
const FIELDS = { items: null, outfits: [], wears: [], wishlist: [], prefs: {} };
export const state = { items: [], outfits: [], wears: [], wishlist: [], prefs: {}, saveFailed: false };

function read(name) {
  let raw = null;
  try {
    raw = localStorage.getItem(PREFIX + name);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    // Keep unreadable data aside instead of letting the next save erase it.
    try { if (raw) localStorage.setItem(`${PREFIX}${name}:damaged`, raw); } catch { /* storage unavailable */ }
    return null;
  }
}

export function save(...names) {
  try {
    for (const name of names) localStorage.setItem(PREFIX + name, JSON.stringify(state[name]));
    state.saveFailed = false;
  } catch { state.saveFailed = true; }
  return !state.saveFailed;
}

export function load() {
  for (const name of Object.keys(FIELDS)) state[name] = read(name) ?? structuredClone(FIELDS[name]);
  state.items = state.items ? cleanItems(state.items) : sampleItems();
  state.prefs = { occasion: "casual", weather: "mild", mix: {}, locks: [], ...state.prefs };
  if (!find("occasion", state.prefs.occasion)) state.prefs.occasion = "casual";
  if (!find("weather", state.prefs.weather)) state.prefs.weather = "mild";
}

export const cleanItems = (rows) => (Array.isArray(rows) ? rows : []).filter((row) => row && typeof row.id === "string" && find("type", row.type)).map(makeItem);

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
export const getItem = (id) => state.items.find((item) => item.id === id);
export const available = () => state.items.filter((item) => !item.wash);
export const context = () => ({ occasion: state.prefs.occasion, weather: state.prefs.weather });

// Outfits are saved as ids, so an edited garment updates every outfit it is in.
export const toIds = (mix) => Object.fromEntries(SLOTS.filter((slot) => mix[slot.id]).map((slot) => [slot.id, mix[slot.id].id]));
export function fromIds(ids) {
  const mix = {};
  for (const slot of SLOTS) {
    const item = getItem(ids?.[slot.id]);
    if (item && slotOf(item) === slot.id) mix[slot.id] = item;
  }
  return mix;
}

export function dayKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

export function recentlyWorn(days = 3) {
  const from = new Date();
  from.setDate(from.getDate() - days);
  return new Set(state.wears.filter((wear) => wear.date > dayKey(from)).flatMap((wear) => wear.items));
}
