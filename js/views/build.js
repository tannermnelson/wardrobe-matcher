// The mix-and-match screen. Each row slides sideways through one kind of clothing.
import { SLOTS } from "../data/catalog.js";
import { shoppingIdeas } from "../data/shopping.js";
import { scoreMix } from "../engine/score.js";
import { bySlot, improvements, mixKey, suggest } from "../engine/suggest.js";
import { available, context, fromIds, save, state, toIds } from "../store.js";
import { badge, contextPicker, empty, esc, icon, notesList, toast } from "../ui.js";
import { garment } from "../garments.js";

export const title = "Build an outfit";
let mix = {};
let quietUntil = 0; // ignore scroll events caused by us, not by a finger

export const currentIds = () => toIds(mix);

function start() {
  const usable = new Set(available().map((item) => item.id));
  mix = Object.fromEntries(Object.entries(fromIds(state.prefs.mix)).filter(([, item]) => usable.has(item.id)));
  const groups = bySlot(available());
  if (SLOTS.some((slot) => !slot.optional && !mix[slot.id])) {
    const kept = Object.fromEntries(Object.entries(mix).filter(([, item]) => item));
    mix = suggest(available(), context(), { locked: kept, limit: 1 })[0]?.mix || Object.fromEntries(SLOTS.filter((s) => !s.optional).map((s) => [s.id, mix[s.id] || groups[s.id][0]]));
  }
  remember();
}
function remember() { state.prefs.mix = toIds(mix); save("prefs"); }

const optionsFor = (slot) => [...(slot.optional ? [null] : []), ...bySlot(available())[slot.id]];

function row(slot) {
  const options = optionsFor(slot);
  const locked = state.prefs.locks.includes(slot.id);
  if (!options.some(Boolean)) return `<div class="row empty-row row-${slot.id}"><button class="btn quiet" data-act="add-item" data-slot="${slot.id}">${icon("plus")}Add ${esc(slot.plural.toLowerCase())}</button></div>`;
  return `<div class="row row-${slot.id}" data-slot="${slot.id}">
    <button class="nudge" data-act="nudge" data-step="-1" aria-label="Previous ${esc(slot.name.toLowerCase())}">${icon("back")}</button>
    <div class="track"><div class="slider" tabindex="0" role="group" aria-label="${esc(slot.plural)}">${options.map((item) => `<button class="option" tabindex="-1" data-act="choose" data-id="${esc(item?.id || "")}" aria-label="${esc(item?.name || `No ${slot.name.toLowerCase()}`)}">${item ? garment(item) : `<span class="none">No ${esc(slot.name.toLowerCase())}</span>`}</button>`).join("")}</div></div>
    <button class="nudge" data-act="nudge" data-step="1" aria-label="Next ${esc(slot.name.toLowerCase())}">${icon("next")}</button>
    <button class="lock" data-act="lock" aria-pressed="${locked}" aria-label="Keep this ${esc(slot.name.toLowerCase())} when shuffling">${icon(locked ? "lock" : "unlock")}</button>
  </div>`;
}

export function render() {
  if (!state.items.length) return empty("Nothing to build with yet", "Add some clothes first, then slide through them here.", '<a class="btn primary" href="#closet">Go to closet</a>');
  start();
  return `${contextPicker(state.prefs)}<div class="builder"><div class="stage rows">${SLOTS.map(row).join("")}</div><div class="result" id="result" aria-live="polite"></div></div>`;
}

function result() {
  const ctx = context();
  const score = scoreMix(mix, ctx);
  const buttons = `<div class="btns"><button class="btn primary" data-act="shuffle">${icon("shuffle")}Shuffle</button><button class="btn" data-act="save-mix">${icon("saved")}Save</button><button class="btn" data-act="wear">Wear today</button></div>`;
  if (score.missing.length) return `${badge(score)}<h2>Add ${esc(score.missing.map((s) => (s === "shoes" ? "shoes" : `a ${s}`)).join(" and "))} to finish it</h2>`;
  const swap = improvements(mix, available(), ctx).slice(0, 2);
  const owned = new Set(state.items.map((item) => `${item.type}|${item.color}`));
  const buy = improvements(mix, shoppingIdeas().filter((idea) => !owned.has(`${idea.type}|${idea.color}`)), ctx)
    .find((option) => option.gain > (swap[0]?.gain || 0));
  const line = (option, act, label) => `<div class="tip"><span class="thumb">${garment(option.item)}</span><p><b>${esc(option.item.name)}</b><br>${mix[option.slot] ? `instead of ${esc(mix[option.slot].name)}` : "added to this"}</p><button class="btn" data-act="${act}" data-id="${esc(option.item.id)}">${label}</button></div>`;
  const meters = [["Color", "color"], ["Texture", "texture"], ["Occasion", "occasion"], ["Weather", "weather"]];
  return `<div class="result-head">${badge(score)}</div>${buttons}
    <div class="meters">${meters.map(([name, key]) => `<div><span>${name}</span><i role="img" aria-label="${score.parts[key].score} out of 100"><b style="width:${score.parts[key].score}%"></b></i></div>`).join("")}</div>
    ${notesList(score.notes)}
    ${swap.length ? `<h3>Better from your closet</h3>${swap.map((o) => line(o, "swap", "Try it")).join("")}` : ""}
    ${buy ? `<h3>Worth buying for this outfit</h3>${line(buy, "wish", state.wishlist.includes(buy.item.id) ? "On list" : "Add to list")}` : ""}
    ${!swap.length && !buy ? "<p class=\"muted\">No single swap would make this noticeably better.</p>" : ""}`;
}

export function refresh() {
  const box = document.getElementById("result");
  if (box) box.innerHTML = result();
}

const slider = (slot) => document.querySelector(`.row[data-slot="${slot}"] .slider`);
const centre = (box, option) => option.offsetLeft - (box.clientWidth - option.offsetWidth) / 2;

function mark(slot) {
  slider(slot)?.querySelectorAll(".option").forEach((el) => el.classList.toggle("on", el.dataset.id === (mix[slot]?.id || "")));
}

function slideTo(slot, smooth = true) {
  const box = slider(slot);
  if (!box) return;
  const target = [...box.children].find((el) => el.dataset.id === (mix[slot]?.id || ""));
  if (target) box.scrollTo({ left: centre(box, target), behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" });
  mark(slot);
}

export function choose(slot, id, slide = true) {
  mix[slot] = available().find((item) => item.id === id);
  remember();
  if (slide) { quietUntil = Date.now() + 700; slideTo(slot); } else mark(slot);
  refresh();
}

export function nudge(slot, step) {
  const ids = optionsFor(SLOTS.find((s) => s.id === slot)).map((item) => item?.id || "");
  const at = ids.indexOf(mix[slot]?.id || "");
  choose(slot, ids[(at + step + ids.length) % ids.length]);
}

export function toggleLock(slot, button) {
  const on = !state.prefs.locks.includes(slot);
  state.prefs.locks = on ? [...state.prefs.locks, slot] : state.prefs.locks.filter((s) => s !== slot);
  save("prefs");
  button.setAttribute("aria-pressed", on);
  button.innerHTML = icon(on ? "lock" : "unlock");
}

// Moves to a different good outfit each time, keeping whatever is locked.
export function shuffle() {
  const locked = Object.fromEntries(state.prefs.locks.map((slot) => [slot, mix[slot]]));
  const options = suggest(available(), context(), { locked, limit: 12 }).filter((o) => mixKey(o.mix) !== mixKey(mix));
  if (!options.length) return toast("Nothing else goes with what you locked.");
  mix = { ...options[Math.floor(Math.random() * Math.min(options.length, 10))].mix };
  remember();
  quietUntil = Date.now() + 900;
  SLOTS.forEach((slot) => slideTo(slot.id));
  refresh();
}

export function mounted() {
  for (const { id } of SLOTS) {
    const box = slider(id);
    if (!box) continue;
    slideTo(id, false);
    let timer;
    box.addEventListener("scroll", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!box.isConnected || Date.now() < quietUntil) return;
        const middle = box.scrollLeft + box.clientWidth / 2;
        const nearest = [...box.children].reduce((a, b) => (Math.abs(b.offsetLeft + b.offsetWidth / 2 - middle) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - middle) ? b : a));
        if (nearest.dataset.id !== (mix[id]?.id || "")) choose(id, nearest.dataset.id, false);
      }, 110);
    }, { passive: true });
    box.addEventListener("keydown", (event) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (step) { event.preventDefault(); nudge(id, step); }
    });
  }
  refresh();
}
