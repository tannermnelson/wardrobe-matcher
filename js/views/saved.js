import { find } from "../data/catalog.js";
import { REQUIRED, scoreMix } from "../engine/score.js";
import { fromIds, state } from "../store.js";
import { badge, empty, esc, flatLay, pieceNames } from "../ui.js";

export const title = "Saved outfits";

const day = (key) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); };

export function render() {
  const cards = state.outfits.map((outfit) => {
    const mix = fromIds(outfit.mix);
    const broken = REQUIRED.some((slot) => !mix[slot]);
    const mixData = esc(JSON.stringify(outfit.mix));
    return `<article class="card"><button class="stage" data-act="edit-mix" data-mix="${mixData}" data-occasion="${esc(outfit.occasion)}" data-weather="${esc(outfit.weather)}" aria-label="Open in the builder: ${esc(outfit.name)}">${flatLay(mix)}</button>
      <div class="card-text">${broken ? '<span class="badge poor">Missing a piece</span>' : badge(scoreMix(mix, outfit))}
        <input class="name" id="name-${esc(outfit.id)}" data-change="outfit-name" data-id="${esc(outfit.id)}" value="${esc(outfit.name)}" aria-label="Outfit name" maxlength="60">
        <p class="muted">${esc(find("occasion", outfit.occasion).name)}, ${esc(find("weather", outfit.weather).name.toLowerCase())}</p>
        <div class="btns">${broken ? "" : `<button class="btn" data-act="wear" data-mix="${mixData}">Wear today</button>`}<button class="btn quiet" data-act="remove-outfit" data-id="${esc(outfit.id)}">Remove</button></div></div></article>`;
  }).join("");
  const wears = [...state.wears].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);
  return `${cards ? `<div class="cards">${cards}</div>` : empty("No saved outfits yet", "Save one from Today or the builder and it will be here.", '<a class="btn primary" href="#build">Build an outfit</a>')}
    ${wears.length ? `<h2 class="section">Worn lately</h2><ul class="lines">${wears.map((wear) => `<li><b>${esc(day(wear.date))}</b><span>${esc(pieceNames(fromIds(wear.mix)) || "Pieces since removed")}</span><button class="btn quiet" data-act="remove-wear" data-date="${esc(wear.date)}">Remove</button></li>`).join("")}</ul>` : ""}`;
}
