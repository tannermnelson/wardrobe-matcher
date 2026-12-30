import { aiReady } from "../ai.js";
import { state } from "../store.js";

export const title = "Your data";

export const render = () => `<section class="plain"><h2>Backup</h2><p>Your clothes, photos and outfits are saved only in this browser, on this device. Clearing your browsing data erases them, so download a backup now and then. You can also use it to move to another phone.</p>
  <div class="btns"><button class="btn primary" data-act="export">Download backup</button><label class="btn">Restore a backup<input type="file" id="restore" data-change="import" accept="application/json,.json" hidden></label></div></section>
  <section class="plain"><h2>Sample clothes</h2><p>${state.items.some((item) => item.sample) ? "Sample clothes are in your closet." : "Put the sample clothes back to try things out. Your own clothes stay."}</p>
  <div class="btns">${state.items.some((item) => item.sample) ? '<button class="btn" data-act="clear-samples">Remove samples</button>' : '<button class="btn" data-act="add-samples">Add samples</button>'}</div></section>
  <section class="plain"><h2>AI</h2><p>${aiReady() ? "AI is on. When you add a photo, it can fill in the details for you." : "AI photo reading isn't connected yet. For now, outfits are matched with built-in rules for color, texture, occasion and weather."}</p></section>`;
