// Photos are too big for localStorage, so they live in IndexedDB, which is also
// part of this browser. They are shrunk first, and never leave the device.
import { COLORS } from "./data/catalog.js";

const MAX_SIDE = 900;
const urls = new Map(); // item id -> address the page can show
let opening;

function open() {
  opening ||= new Promise((resolve, reject) => {
    const request = indexedDB.open("wardrobe-matcher", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return opening;
}

async function run(mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", mode);
    const request = action(tx.objectStore("photos"));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

export const photoUrl = (id) => urls.get(id);

function show(id, blob) {
  if (urls.has(id)) URL.revokeObjectURL(urls.get(id));
  urls.set(id, URL.createObjectURL(blob));
}

export async function loadPhotos() {
  const [ids, blobs] = await Promise.all([run("readonly", (s) => s.getAllKeys()), run("readonly", (s) => s.getAll())]);
  ids.forEach((id, i) => show(id, blobs[i]));
}

export async function savePhoto(id, blob) {
  await run("readwrite", (s) => s.put(blob, id));
  show(id, blob);
  // Ask the browser not to clear this data when the device runs low on space.
  navigator.storage?.persist?.().catch(() => {});
}

export const readPhoto = (id) => run("readonly", (s) => s.get(id));

export async function removePhoto(id) {
  await run("readwrite", (s) => s.delete(id));
  if (urls.has(id)) URL.revokeObjectURL(urls.get(id));
  urls.delete(id);
}

export async function shrink(file) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  if (!blob) throw new Error("The photo could not be converted");
  return { blob, color: mainColor(pen, canvas) };
}

// Finds the named color that most of the middle of the photo is closest to.
function mainColor(pen, { width, height }) {
  const box = [width * 0.35, height * 0.35, width * 0.3, height * 0.3].map((n) => Math.max(1, Math.floor(n)));
  const { data } = pen.getImageData(...box);
  const palette = COLORS.map(({ id, hex }) => ({ id, rgb: [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), votes: 0 }));
  const step = 4 * Math.max(1, Math.floor(data.length / 4 / 3000));
  for (let i = 0; i < data.length; i += step) {
    let best, least = Infinity;
    for (const entry of palette) {
      const [r, g, b] = entry.rgb;
      const far = 2 * (data[i] - r) ** 2 + 4 * (data[i + 1] - g) ** 2 + 3 * (data[i + 2] - b) ** 2;
      if (far < least) { least = far; best = entry; }
    }
    best.votes += 1;
  }
  return palette.reduce((a, b) => (b.votes > a.votes ? b : a)).id;
}
