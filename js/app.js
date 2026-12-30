// Starts the app, switches screens, and handles every tap.
import * as build from "./views/build.js";
import * as closet from "./views/closet.js";
import * as saved from "./views/saved.js";
import * as setup from "./views/setup.js";
import * as shop from "./views/shop.js";
import * as today from "./views/today.js";
import { download, restore } from "./backup.js";
import { TYPES, find } from "./data/catalog.js";
import { sampleItems } from "./data/sample.js";
import { shoppingIdeas } from "./data/shopping.js";
import { addFabrics } from "./garments.js";
import { openItemForm } from "./item-form.js";
import { loadPhotos, removePhoto } from "./photos.js";
import { dayKey, fromIds, getItem, load, newId, save, state } from "./store.js";
import { icon, pieceNames, toast } from "./ui.js";

const VIEWS = { today, closet, build, saved, shop, setup };
const TABS = [["today", "Today"], ["closet", "Closet"], ["build", "Build"], ["saved", "Saved"], ["shop", "Shop"]];
const main = document.getElementById("main");
const viewName = () => (Object.hasOwn(VIEWS, location.hash.slice(1)) ? location.hash.slice(1) : "today");

function render() {
  const name = viewName();
  const view = VIEWS[name];
  document.getElementById("top").innerHTML = `<h1>${view.title}</h1>${view.action || ""}<a class="icon-btn" href="#setup" aria-label="Your data and backup"${name === "setup" ? ' aria-current="page"' : ""}>${icon("gear")}</a>`;
  document.getElementById("nav").innerHTML = TABS.map(([id, label]) => `<a href="#${id}"${id === name ? ' aria-current="page"' : ""}>${icon(id)}<span>${label}</span></a>`).join("");
  main.className = `view-${name}`;
  main.innerHTML = view.render();
  view.mounted?.();
}

function go(name) {
  if (viewName() === name) render(); else location.hash = name;
}

function stored(message, undo) {
  if (state.saveFailed) toast("This couldn't be saved. The browser's storage is full or turned off.");
  else toast(message, undo);
}

const mixFrom = (el) => (el.dataset.mix ? JSON.parse(el.dataset.mix) : build.currentIds());
const slotAt = (el) => el.closest("[data-slot]").dataset.slot;

function removeItem(item) {
  const at = state.items.indexOf(item);
  state.items = state.items.filter((row) => row !== item);
  save("items");
  render();
  // The photo goes only once Undo is no longer on offer.
  const timer = setTimeout(() => { if (!getItem(item.id)) removePhoto(item.id).catch(() => {}); }, 8000);
  stored(`${item.name} removed`, () => { clearTimeout(timer); state.items.splice(at, 0, item); save("items"); render(); });
}

const formDone = (item, isNew) => { render(); stored(isNew ? `${item.name} added` : "Saved"); };

const actions = {
  "pref": (el) => { state.prefs[el.dataset.name] = el.dataset.value; save("prefs"); today.reset(); const { name, value } = el.dataset; render(); main.querySelector(`[data-name="${name}"][data-value="${value}"]`)?.focus(); },
  "more": () => { today.more(); const y = scrollY; render(); scrollTo(0, y); },
  "add-item": (el) => openItemForm({ start: el.dataset.slot ? { type: TYPES.find((t) => t.slot === el.dataset.slot).id } : {}, onSave: formDone }),
  "edit-item": (el) => openItemForm({ item: getItem(el.dataset.id), onSave: formDone, onRemove: removeItem }),
  "clear-samples": () => {
    const before = state.items;
    state.items = state.items.filter((item) => !item.sample);
    save("items"); render();
    stored("Sample clothes removed", () => { state.items = [...before.filter((item) => item.sample), ...state.items.filter((item) => !item.sample)]; save("items"); render(); });
  },
  "add-samples": () => { const have = new Set(state.items.map((item) => item.id)); state.items.push(...sampleItems().filter((item) => !have.has(item.id))); save("items"); render(); stored("Sample clothes added"); },
  "edit-mix": (el) => {
    state.prefs.mix = mixFrom(el);
    if (el.dataset.occasion) Object.assign(state.prefs, { occasion: el.dataset.occasion, weather: el.dataset.weather });
    save("prefs"); go("build");
  },
  "choose": (el) => build.choose(slotAt(el), el.dataset.id),
  "nudge": (el) => build.nudge(slotAt(el), Number(el.dataset.step)),
  "lock": (el) => build.toggleLock(slotAt(el), el),
  "swap": (el) => build.choose(find("type", getItem(el.dataset.id).type).slot, el.dataset.id),
  "shuffle": () => build.shuffle(),
  "save-mix": (el) => {
    const mix = mixFrom(el);
    const { occasion, weather } = state.prefs;
    const same = (o) => o.occasion === occasion && JSON.stringify(o.mix) === JSON.stringify(mix);
    if (state.outfits.some(same)) return toast("You already saved this one.");
    const { top, bottom } = fromIds(mix);
    if (!top || !bottom) return toast("Finish the outfit first.");
    const outfit = { id: newId(), name: `${top.name} and ${bottom.name}`.slice(0, 60), mix, occasion, weather };
    state.outfits.unshift(outfit);
    save("outfits");
    stored("Outfit saved", () => { state.outfits = state.outfits.filter((o) => o !== outfit); save("outfits"); render(); });
  },
  "remove-outfit": (el) => {
    const before = state.outfits;
    state.outfits = before.filter((o) => o.id !== el.dataset.id);
    save("outfits"); render();
    stored("Outfit removed", () => { state.outfits = before; save("outfits"); render(); });
  },
  "wear": (el) => {
    const mix = mixFrom(el), date = dayKey(), before = state.wears;
    state.wears = [...before.filter((wear) => wear.date !== date), { date, mix, items: Object.values(mix) }];
    save("wears");
    stored(`Logged for today: ${pieceNames(fromIds(mix))}`, () => { state.wears = before; save("wears"); render(); });
  },
  "remove-wear": (el) => { state.wears = state.wears.filter((wear) => wear.date !== el.dataset.date); save("wears"); render(); },
  "wish": (el) => {
    const { id } = el.dataset, on = !state.wishlist.includes(id);
    state.wishlist = on ? [...state.wishlist, id] : state.wishlist.filter((x) => x !== id);
    save("wishlist");
    if (viewName() === "build") build.refresh(); else { const y = scrollY; render(); scrollTo(0, y); }
    stored(on ? "Added to your shopping list" : "Taken off your shopping list");
  },
  "own-idea": (el) => {
    const { id, name, idea, ...start } = shoppingIdeas().find((row) => row.id === el.dataset.id);
    openItemForm({ start, onSave: (item) => { state.wishlist = state.wishlist.filter((x) => x !== id); save("wishlist"); formDone(item, true); } });
  },
  "export": () => download().catch(() => toast("The backup couldn't be made."))
};

const changes = {
  "outfit-name": (el) => { const outfit = state.outfits.find((o) => o.id === el.dataset.id); outfit.name = el.value.trim() || outfit.name; el.value = outfit.name; save("outfits"); stored("Renamed"); },
  "import": async (el) => {
    const file = el.files[0];
    el.value = "";
    if (!file) return;
    try { const count = await restore(file); render(); toast(`Backup restored, with ${count} ${count === 1 ? "piece" : "pieces"} of clothing.`); }
    catch (error) { render(); toast(error.message === "Storage is full" ? "There isn't enough space in this browser for that backup." : "That file isn't a Wardrobe Matcher backup."); }
  }
};

document.addEventListener("click", (event) => { const el = event.target.closest("[data-act]"); if (el) actions[el.dataset.act](el); });
document.addEventListener("change", (event) => { const el = event.target.closest("[data-change]"); if (el) changes[el.dataset.change](el); });
addEventListener("hashchange", () => { today.reset(); render(); scrollTo(0, 0); });

load();
addFabrics();
render();
loadPhotos().then(() => { if (state.items.length) render(); }).catch(() => toast("This browser is blocking photo storage, so photos won't be kept."));
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { /* the app still works, just not offline */ });
