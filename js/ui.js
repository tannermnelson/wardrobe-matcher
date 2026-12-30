// Small pieces of HTML shared by the screens.
import { OCCASIONS, SLOTS, WEATHER } from "./data/catalog.js";
import { garment } from "./garments.js";

export const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const ICONS = {
  today: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  closet: "M12 8V7a2 2 0 1 1 2-2M12 8 3 16v2h18v-2z",
  build: "M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6",
  saved: "M12 20 4 12a4.6 4.6 0 0 1 8-5 4.6 4.6 0 0 1 8 5z",
  shop: "M5 8h14l1 12H4zM9 8a3 3 0 0 1 6 0",
  plus: "M12 5v14M5 12h14", back: "m15 5-7 7 7 7", next: "m9 5 7 7-7 7", close: "M6 6l12 12M18 6 6 18",
  lock: "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3", unlock: "M6 11h12v9H6zM9 11V7a3 3 0 0 1 5.8-1",
  shuffle: "M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3",
  gear: "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1M12 18.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z", camera: "M4 8h4l2-3h4l2 3h4v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6"
};
export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

export const segment = (name, rows, value) => `<div class="segment" role="group" aria-label="${esc(name)}">${rows.map((row) => `<button type="button" data-act="pref" data-name="${esc(name)}" data-value="${esc(row.id)}" aria-pressed="${row.id === value}">${esc(row.name)}</button>`).join("")}</div>`;
export const contextPicker = (prefs, weather = true) => `<div class="context">${segment("occasion", OCCASIONS, prefs.occasion)}${weather ? segment("weather", WEATHER, prefs.weather) : ""}</div>`;

// The outfit laid out as if on a bed: layer and top beside the bottoms, shoes below.
export const flatLay = (mix, highlight) => `<div class="lay ${mix.layer ? "" : "no-layer"}">${SLOTS.filter((slot) => mix[slot.id]).map((slot) => `<div class="lay-${slot.id}${highlight === slot.id ? " new" : ""}">${garment(mix[slot.id])}</div>`).join("")}</div>`;

export const verdictClass = (total) => (total >= 82 ? "strong" : total >= 72 ? "good" : total >= 58 ? "fair" : "poor");
export const badge = (result) => `<span class="badge ${verdictClass(result.total)}">${esc(result.verdict)}</span>`;
export const notesList = (notes) => `<ul class="notes">${notes.map((note) => `<li class="${note.good ? "yes" : "no"}">${esc(note.text)}</li>`).join("")}</ul>`;
export const pieceNames = (mix) => SLOTS.map((slot) => mix[slot.id]?.name).filter(Boolean).join(", ");
export const empty = (title, text, action = "") => `<div class="empty"><h2>${esc(title)}</h2><p>${esc(text)}</p>${action}</div>`;

let toastTimer;
export function toast(text, undo) {
  const box = document.getElementById("toast");
  box.innerHTML = `<span>${esc(text)}</span>${undo ? '<button type="button">Undo</button>' : ""}`;
  box.classList.add("on");
  if (undo) box.querySelector("button").onclick = () => { box.classList.remove("on"); undo(); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("on"), undo ? 7000 : 3200);
}
