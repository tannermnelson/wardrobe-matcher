import { suggest } from "../engine/suggest.js";
import { available, context, recentlyWorn, state, toIds } from "../store.js";
import { badge, contextPicker, empty, esc, flatLay, icon, pieceNames } from "../ui.js";
import { find } from "../data/catalog.js";

export const title = "What to wear";
let shown = 6;
export const more = () => { shown += 6; };
export const reset = () => { shown = 6; };

export function render() {
  const outfits = suggest(available(), context(), { recent: recentlyWorn(), limit: shown }).filter((o) => o.result.total >= 58);
  const [first, ...rest] = outfits;
  if (!first) return contextPicker(state.prefs) + empty("Nothing fits this yet", `Your closet needs a top, a bottom and shoes that suit ${find("occasion", state.prefs.occasion).phrase}. The Shop tab shows what would help.`, '<a class="btn primary" href="#shop">See what to buy</a>');
  const ids = (o) => esc(JSON.stringify(toIds(o.mix)));
  return `${contextPicker(state.prefs)}
    <article class="hero">
      <div class="stage">${flatLay(first.mix)}</div>
      <div class="hero-text">${badge(first.result)}<h2>${esc(pieceNames(first.mix))}</h2>
        <p>${esc(first.result.notes.filter((n) => n.good).slice(0, 2).map((n) => n.text).join(" "))}</p>
        <div class="btns"><button class="btn primary" data-act="wear" data-mix="${ids(first)}">Wear this today</button><button class="btn" data-act="edit-mix" data-mix="${ids(first)}">Change a piece</button><button class="btn" data-act="save-mix" data-mix="${ids(first)}">${icon("saved")}Save</button></div>
      </div>
    </article>
    ${rest.length ? `<h2 class="section">More that work</h2><div class="cards">${rest.map((o) => `<article class="card"><button class="stage" data-act="edit-mix" data-mix="${ids(o)}" aria-label="Open in the builder: ${esc(pieceNames(o.mix))}">${flatLay(o.mix)}</button><div class="card-text">${badge(o.result)}<p>${esc(pieceNames(o.mix))}</p></div></article>`).join("")}</div>` : ""}
    ${outfits.length === shown ? '<button class="btn wide" data-act="more">Show more outfits</button>' : ""}`;
}
