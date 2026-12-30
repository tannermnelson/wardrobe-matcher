import { SLOTS, find } from "../data/catalog.js";
import { bySlot } from "../engine/suggest.js";
import { state } from "../store.js";
import { empty, esc, icon } from "../ui.js";
import { garment } from "../garments.js";

export const title = "Closet";
export const action = `<button class="btn primary" data-act="add-item">${icon("plus")}Add clothes</button>`;

const card = (item) => `<button class="piece${item.wash ? " wash" : ""}" data-act="edit-item" data-id="${esc(item.id)}"><span class="stage">${garment(item)}</span><strong>${esc(item.name)}</strong><small>${esc(item.wash ? "In the wash" : find("texture", item.texture).name)}</small></button>`;

export function render() {
  if (!state.items.length) return empty("Your closet is empty", "Add a photo of each piece, or just pick its type and color for now.", `<button class="btn primary" data-act="add-item">${icon("plus")}Add your first piece</button>`);
  const groups = bySlot(state.items);
  const samples = state.items.filter((item) => item.sample).length;
  return `${samples ? `<div class="banner"><p><b>These are sample clothes.</b> They let you try the app before you add your own.</p><button class="btn" data-act="clear-samples">Remove samples</button></div>` : ""}
    ${SLOTS.map((slot) => `<section><div class="section-head"><h2 class="section">${esc(slot.plural)}</h2><button class="btn quiet" data-act="add-item" data-slot="${slot.id}">${icon("plus")}Add</button></div>
      ${groups[slot.id].length ? `<div class="pieces">${groups[slot.id].map(card).join("")}</div>` : `<p class="muted">No ${esc(slot.plural.toLowerCase())} yet.</p>`}</section>`).join("")}`;
}
