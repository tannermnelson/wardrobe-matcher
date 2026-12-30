import { OCCASIONS, find } from "../data/catalog.js";
import { shoppingIdeas } from "../data/shopping.js";
import { shopFor } from "../engine/shop.js";
import { state } from "../store.js";
import { empty, esc, flatLay, segment } from "../ui.js";
import { garment } from "../garments.js";

export const title = "What to buy";

export function render() {
  const ideas = shoppingIdeas();
  const { missing, starters, list } = shopFor(state.items, ideas, state.prefs.occasion);
  const place = find("occasion", state.prefs.occasion).name.toLowerCase();
  const plural = (n) => `${n} ${n === 1 ? "outfit" : "outfits"}`;
  const wish = ideas.filter((idea) => state.wishlist.includes(idea.id));
  const card = ({ idea, slot, count, example, creates }) => `<article class="card"><div class="stage">${flatLay(example.mix, slot)}</div><div class="card-text">
    <h3>${esc(idea.name)}</h3><p>${creates ? `Makes ${plural(count)} rated Strong match with clothes you own.` : `Lifts ${plural(count)} to a better Strong match.`}</p>${buttons(idea)}</div></article>`;
  const names = missing.map((slot) => find("slot", slot).plural.toLowerCase());
  const buttons = (idea) => `<div class="btns"><button class="btn" data-act="wish" data-id="${esc(idea.id)}">${state.wishlist.includes(idea.id) ? "On your list" : "Add to list"}</button><button class="btn quiet" data-act="own-idea" data-id="${esc(idea.id)}">I own this</button></div>`;
  const { phrase } = find("occasion", state.prefs.occasion);
  const basic = (idea) => `<article class="card"><div class="stage one">${garment(idea)}</div><div class="card-text"><h3>${esc(idea.name)}</h3>${buttons(idea)}</div></article>`;
  return `<div class="context">${segment("occasion", OCCASIONS, state.prefs.occasion)}</div>
    ${missing.length ? `<h2 class="section">Basics to start with</h2><p class="lead">You don't have ${esc(names.join(" or "))} that suit ${esc(phrase)} yet. Any of these would do.</p><div class="cards">${starters.map(basic).join("")}</div>` : ""}
    ${list.length ? `${missing.length ? '<h2 class="section">Pieces that go with what you own</h2>' : ""}<p class="lead">Ranked by how much each piece would do for your ${esc(place)} outfits. The new piece is outlined in red.</p><div class="cards">${list.map(card).join("")}</div>` : missing.length ? "" : empty("Nothing obvious to buy", `No single piece on the app's list would make a new strong ${place} outfit with what you own.`)}
    ${wish.length ? `<h2 class="section">Your shopping list</h2><ul class="lines">${wish.map((idea) => `<li><span class="thumb">${garment(idea)}</span><span>${esc(idea.name)}</span><button class="btn" data-act="own-idea" data-id="${esc(idea.id)}">Bought it</button><button class="btn quiet" data-act="wish" data-id="${esc(idea.id)}">Remove</button></li>`).join("")}</ul>` : ""}`;
}
