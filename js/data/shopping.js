// Pieces the Shop screen can recommend. It tries each one on with the closet
// and only shows those that create or improve outfits.
import { makeItem } from "./catalog.js";

const ROWS = [
  ["tee", "white"], ["tee", "navy"], ["polo", "navy"], ["polo", "olive", { texture: "knit" }],
  ["dress-shirt", "white"], ["dress-shirt", "light-blue"], ["casual-shirt", "white", { texture: "linen" }], ["casual-shirt", "denim", { texture: "denim" }],
  ["sweater", "cream"], ["sweater", "charcoal"], ["sweater", "olive"], ["sport-top", "charcoal"],
  ["jeans", "denim"], ["jeans", "black"], ["chinos", "tan"], ["chinos", "navy"], ["chinos", "olive"],
  ["dress-trousers", "charcoal"], ["dress-trousers", "navy"], ["shorts", "tan"], ["sport-shorts", "black"],
  ["jacket", "denim", { texture: "denim" }], ["jacket", "brown", { texture: "suede" }], ["overshirt", "tan"],
  ["blazer", "navy"], ["blazer", "gray"], ["coat", "tan"], ["coat", "charcoal"],
  ["sneakers", "white"], ["loafers", "brown"], ["boots", "brown"], ["dress-shoes", "black"], ["trainers", "gray"],
  ["watch", "brown"], ["belt", "brown"], ["tie", "burgundy"], ["scarf", "gray"]
];

export const shoppingIdeas = () => ROWS.map(([type, color, extra]) => makeItem({ id: `idea-${type}-${color}`, type, color, idea: true, ...extra }));
