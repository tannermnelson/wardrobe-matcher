import assert from "node:assert/strict";
import { test } from "node:test";
import { makeItem, slotOf } from "../js/data/catalog.js";
import { sampleItems } from "../js/data/sample.js";
import { shoppingIdeas } from "../js/data/shopping.js";
import { STRONG, scoreMix } from "../js/engine/score.js";
import { shopFor } from "../js/engine/shop.js";
import { improvements, suggest } from "../js/engine/suggest.js";

const casual = { occasion: "casual", weather: "mild" };
const wear = (...rows) => Object.fromEntries(rows.map(([type, color, extra]) => { const item = makeItem({ id: `${type}-${color}`, type, color, ...extra }); return [slotOf(item), item]; }));

test("a white tee with jeans beats clashing colors", () => {
  const classic = scoreMix(wear(["tee", "white"], ["jeans", "denim"], ["sneakers", "white"]), casual);
  const clash = scoreMix(wear(["tee", "red"], ["chinos", "green"], ["sneakers", "yellow"]), casual);
  assert.ok(classic.total >= STRONG, `${classic.total}`);
  assert.ok(clash.total < 72, `${clash.total}`);
});

test("great colors can't rescue the wrong occasion", () => {
  const result = scoreMix(wear(["tee", "white"], ["shorts", "navy"], ["sneakers", "white"]), { occasion: "formal", weather: "warm" });
  assert.ok(result.total <= 55);
  assert.ok(result.notes.some((note) => !note.good && note.text.includes("too relaxed")));
});

test("an outfit without shoes is unfinished", () => {
  assert.deepEqual(scoreMix(wear(["tee", "white"], ["jeans", "denim"]), casual).missing, ["shoes"]);
});

test("suggestions are varied, ordered and keep locked pieces", () => {
  const items = sampleItems();
  const list = suggest(items, casual, { limit: 6 });
  assert.equal(list.length, 6);
  assert.ok(list[0].result.total >= STRONG);
  assert.equal(new Set(list.map((o) => `${o.mix.top.id}${o.mix.bottom.id}`)).size, 6);
  assert.ok(list.every((o, i) => !i || o.rank <= list[i - 1].rank));
  const top = items.find((item) => item.type === "sweater");
  assert.ok(suggest(items, casual, { locked: { top, layer: undefined } }).every((o) => o.mix.top === top && !o.mix.layer));
  assert.deepEqual(suggest([], casual), []);
});

test("every improvement really improves the outfit", () => {
  const mix = wear(["tee", "red"], ["chinos", "green"], ["sneakers", "white"]);
  const found = improvements(mix, sampleItems(), casual);
  assert.ok(found.length);
  for (const { slot, item } of found) assert.ok(scoreMix({ ...mix, [slot]: item }, casual).total > scoreMix(mix, casual).total);
});

test("shopping skips what is owned and reports gaps", () => {
  const items = sampleItems();
  const { list, missing } = shopFor(items, shoppingIdeas(), "work");
  assert.deepEqual(missing, []);
  assert.ok(list.length > 0);
  for (const { idea, example } of list) {
    assert.ok(!items.some((item) => item.type === idea.type && item.color === idea.color));
    assert.ok(example.result.total >= STRONG);
  }
  const bare = shopFor([], shoppingIdeas(), "gym");
  assert.deepEqual(bare.missing, ["top", "bottom", "shoes"]);
  assert.deepEqual(new Set(bare.starters.map(slotOf)), new Set(bare.missing));
});

test("a big closet stays fast", () => {
  const items = Array.from({ length: 12 }, (_, i) => sampleItems().map((item) => ({ ...item, id: `${item.id}-${i}` }))).flat();
  const begin = performance.now();
  suggest(items, casual);
  shopFor(items, shoppingIdeas(), "casual");
  assert.ok(performance.now() - begin < 4000);
});

