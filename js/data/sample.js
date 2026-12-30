// A stand-in closet so every screen has something to show before real photos exist.
import { makeItem } from "./catalog.js";

const ROWS = [
  ["tee", "white"], ["tee", "charcoal"], ["casual-shirt", "light-blue", { texture: "linen" }], ["dress-shirt", "white"],
  ["sweater", "burgundy"], ["casual-shirt", "olive", { texture: "flannel", pattern: "check" }],
  ["jeans", "denim"], ["jeans", "black"], ["chinos", "tan"], ["shorts", "navy"],
  ["overshirt", "olive"], ["blazer", "navy"], ["hoodie", "gray"],
  ["sneakers", "white"], ["boots", "brown", { texture: "suede" }],
  ["watch", "brown"], ["cap", "navy"]
];

export const sampleItems = () => ROWS.map(([type, color, extra], i) => makeItem({ id: `sample-${i}`, type, color, sample: true, ...extra }));
