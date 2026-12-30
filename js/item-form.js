// The add and edit window for one garment.
import { describePhoto, aiReady } from "./ai.js";
import { COLORS, PATTERNS, SLOTS, TEXTURES, TYPES, defaultName, find, makeItem } from "./data/catalog.js";
import { photoUrl, removePhoto, savePhoto, shrink } from "./photos.js";
import { esc, icon, toast } from "./ui.js";
import { garment } from "./garments.js";
import { newId, save, state } from "./store.js";

const dialog = () => document.getElementById("item-dialog");
const LEVELS = ["Very relaxed", "Casual", "Smart casual", "Dressy", "Formal"];
const options = (rows, value) => rows.map((row) => `<option value="${row.id}"${row.id === value ? " selected" : ""}>${esc(row.name)}</option>`).join("");

export function openItemForm({ item, start = {}, onSave, onRemove }) {
  const box = dialog();
  const draft = item ? { ...item } : makeItem({ type: "tee", ...start, id: newId(), name: "" });
  let photo = null, dropPhoto = false, preview = null;
  // An automatic name keeps following the type and color until it's typed over.
  let ownName = Boolean(item) && item.name !== defaultName(item);

  box.innerHTML = `<form id="item-form" method="dialog" novalidate>
    <header><h2>${item ? "Edit" : "Add clothes"}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon("close")}</button></header>
    <div class="form-body">
      <div class="photo-pick stage" id="photo-box"></div>
      <div class="btns"><label class="btn">${icon("camera")}<span>Choose a photo</span><input type="file" id="f-photo" accept="image/*" hidden></label>
        <button type="button" class="btn quiet" id="f-nophoto">Remove photo</button>
        ${aiReady() ? '<button type="button" class="btn" id="f-ai">Fill in from photo</button>' : ""}</div>
      <label>Type<select id="f-type">${SLOTS.map((slot) => `<optgroup label="${esc(slot.plural)}">${options(TYPES.filter((t) => t.slot === slot.id), draft.type)}</optgroup>`).join("")}</select></label>
      <fieldset><legend>Main color: <b id="color-name"></b></legend><div class="swatches">${COLORS.map((c) => `<label title="${esc(c.name)}"><input type="radio" name="color" value="${c.id}"${c.id === draft.color ? " checked" : ""}><i style="background:${c.hex}"></i><span class="sr">${esc(c.name)}</span></label>`).join("")}</div></fieldset>
      <div class="two"><label>Texture<select id="f-texture">${options(TEXTURES, draft.texture)}</select></label><label>Pattern<select id="f-pattern">${options(PATTERNS, draft.pattern)}</select></label></div>
      <label>How dressy is it?<select id="f-dress">${LEVELS.map((name, i) => `<option value="${i + 1}"${i + 1 === draft.dress ? " selected" : ""}>${name}</option>`).join("")}</select></label>
      <label>Name<input id="f-name" maxlength="60" value="${ownName ? esc(draft.name) : ""}"></label>
      <label class="check"><input type="checkbox" id="f-wash"${draft.wash ? " checked" : ""}>In the wash, so don't suggest it</label>
    </div>
    <footer>${item ? '<button type="button" class="btn quiet danger" id="f-remove">Remove</button>' : ""}<button type="submit" class="btn primary">${item ? "Save" : "Add to closet"}</button></footer></form>`;

  const $ = (id) => box.querySelector(`#${id}`);
  const read = () => {
    Object.assign(draft, { type: $("f-type").value, color: box.querySelector("[name=color]:checked").value, texture: $("f-texture").value, pattern: $("f-pattern").value, dress: Number($("f-dress").value), wash: $("f-wash").checked });
    draft.name = (ownName && $("f-name").value.trim()) || defaultName(draft);
  };
  const paint = () => {
    read();
    const hasPhoto = Boolean(preview) || (!dropPhoto && photoUrl(draft.id));
    $("photo-box").innerHTML = preview ? `<img class="garment photo" src="${preview}" alt="">` : garment(dropPhoto ? { ...draft, id: "" } : draft);
    $("f-nophoto").hidden = !hasPhoto;
    if ($("f-ai")) $("f-ai").disabled = !photo;
    $("color-name").textContent = find("color", draft.color).name;
    $("f-name").placeholder = defaultName(draft);
  };
  const setPreview = (blob) => { if (preview) URL.revokeObjectURL(preview); preview = blob ? URL.createObjectURL(blob) : null; };
  const set = (found) => {
    for (const key of ["type", "texture", "pattern", "dress"]) if (found[key]) $(`f-${key}`).value = found[key];
    if (found.color) box.querySelector(`[name=color][value="${found.color}"]`).checked = true;
    if (found.name) { ownName = true; $("f-name").value = found.name; }
  };

  $("f-type").onchange = () => { const type = find("type", $("f-type").value); set({ texture: type.texture, dress: type.dress }); };
  $("f-name").oninput = () => { ownName = Boolean($("f-name").value.trim()); };
  $("f-photo").onchange = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      const small = await shrink(file);
      photo = small.blob; dropPhoto = false;
      setPreview(photo);
      set({ color: small.color });
      paint();
    } catch { toast("That photo couldn't be opened. Try a JPEG or PNG."); }
  };
  $("f-nophoto").onclick = () => { photo = null; dropPhoto = true; setPreview(null); paint(); };
  if ($("f-ai")) $("f-ai").onclick = async () => {
    const button = $("f-ai");
    button.disabled = true; button.textContent = "Looking at the photo";
    try { set(await describePhoto(photo)); toast("Filled in. Check the details before you save."); }
    catch (error) { toast(error.message); }
    button.textContent = "Fill in from photo";
    paint();
  };
  box.querySelector("form").onchange = paint;
  box.querySelector("[data-close]").onclick = () => box.close();
  if (item) $("f-remove").onclick = () => { box.close(); onRemove(item); };
  box.onclose = () => { setPreview(null); box.innerHTML = ""; };
  box.querySelector("form").onsubmit = async (event) => {
    event.preventDefault();
    read();
    try {
      if (photo) await savePhoto(draft.id, photo);
      else if (dropPhoto) await removePhoto(draft.id);
    } catch { return toast("The photo couldn't be saved. This browser may be out of space."); }
    delete draft.sample; delete draft.idea;
    if (!draft.wash) delete draft.wash;
    const at = state.items.findIndex((row) => row.id === draft.id);
    if (at < 0) state.items.push(draft); else state.items[at] = draft;
    save("items");
    box.close();
    onSave(draft, !item);
  };
  paint();
  box.showModal();
}
