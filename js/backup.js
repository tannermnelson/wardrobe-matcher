// One file with everything in it, photos included.
import { find } from "./data/catalog.js";
import { readPhoto, savePhoto } from "./photos.js";
import { cleanItems, dayKey, save, state } from "./store.js";

const toDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

export async function download() {
  const photos = {};
  for (const item of state.items) {
    const blob = await readPhoto(item.id).catch(() => null);
    if (blob) photos[item.id] = await toDataUrl(blob);
  }
  const { items, outfits, wears, wishlist } = state;
  const file = new Blob([JSON.stringify({ app: "wardrobe-matcher", version: 1, items, outfits, wears, wishlist, photos })], { type: "application/json" });
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: `wardrobe-backup-${dayKey()}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

const isMix = (mix) => mix && typeof mix === "object" && !Array.isArray(mix);

// Adds the backup to what is here. Where both have the same thing, the backup wins.
export async function restore(file) {
  const data = JSON.parse(await file.text());
  if (data?.app !== "wardrobe-matcher") throw new Error("Not a backup");
  const merge = (mine, theirs, key) => [...new Map([...mine, ...theirs].map((row) => [row[key], row])).values()];
  const list = (rows, ok) => (Array.isArray(rows) ? rows.filter((row) => row && ok(row)) : []);
  const items = cleanItems(data.items);
  for (const item of items) {
    const url = data.photos?.[item.id];
    if (typeof url === "string" && url.startsWith("data:image/jpeg;base64,")) {
      const bytes = Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0));
      await savePhoto(item.id, new Blob([bytes], { type: "image/jpeg" }));
    }
  }
  state.items = merge(state.items, items, "id");
  state.outfits = merge(state.outfits, list(data.outfits, (o) => typeof o.id === "string" && isMix(o.mix) && find("occasion", o.occasion) && find("weather", o.weather)), "id");
  state.wears = merge(state.wears, list(data.wears, (w) => /^\d{4}-\d\d-\d\d$/.test(w.date) && isMix(w.mix) && Array.isArray(w.items)), "date");
  state.wishlist = [...new Set([...state.wishlist, ...list(data.wishlist, (id) => typeof id === "string")])];
  if (!save("items", "outfits", "wears", "wishlist")) throw new Error("Storage is full");
  return items.length;
}
