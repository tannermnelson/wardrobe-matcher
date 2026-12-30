// The vocabulary of the app: every kind of garment, color, texture and occasion.
// Add a row here and it shows up in the forms, the drawings and the matching.

// Order here is the order of the rows in the builder, head to toe.
export const SLOTS = [
  { id: "layer", name: "Layer", plural: "Layers", optional: true },
  { id: "top", name: "Top", plural: "Tops" },
  { id: "bottom", name: "Bottom", plural: "Bottoms" },
  { id: "shoes", name: "Shoes", plural: "Shoes" },
  { id: "accessory", name: "Accessory", plural: "Accessories", optional: true }
];

// dress: 1 = very relaxed, 5 = formal.  warmth: 0 = none, 3 = winter.
// shape: which drawing in js/garments.js stands in until there is a photo.
export const TYPES = [
  { id: "tee", name: "T-shirt", slot: "top", shape: "tee", texture: "jersey", dress: 1, warmth: 1 },
  { id: "polo", name: "Polo", slot: "top", shape: "polo", texture: "jersey", dress: 2, warmth: 1 },
  { id: "casual-shirt", name: "Casual shirt", slot: "top", shape: "shirt", texture: "cotton", dress: 2, warmth: 1 },
  { id: "dress-shirt", name: "Dress shirt", slot: "top", shape: "shirt", texture: "poplin", dress: 4, warmth: 1 },
  { id: "sweater", name: "Sweater", slot: "top", shape: "knit", texture: "knit", dress: 3, warmth: 3 },
  { id: "sport-top", name: "Workout top", slot: "top", shape: "tee", texture: "technical", dress: 1, warmth: 1, active: true },

  { id: "jeans", name: "Jeans", slot: "bottom", shape: "trousers", texture: "denim", dress: 2, warmth: 1 },
  { id: "chinos", name: "Chinos", slot: "bottom", shape: "trousers", texture: "twill", dress: 3, warmth: 1 },
  { id: "dress-trousers", name: "Dress trousers", slot: "bottom", shape: "trousers", texture: "wool", dress: 4, warmth: 1 },
  { id: "shorts", name: "Shorts", slot: "bottom", shape: "shorts", texture: "twill", dress: 1, warmth: 0 },
  { id: "joggers", name: "Joggers", slot: "bottom", shape: "joggers", texture: "fleece", dress: 1, warmth: 1, active: true },
  { id: "sport-shorts", name: "Workout shorts", slot: "bottom", shape: "shorts", texture: "technical", dress: 1, warmth: 0, active: true },

  { id: "hoodie", name: "Hoodie", slot: "layer", shape: "hoodie", texture: "fleece", dress: 1, warmth: 2, active: true },
  { id: "overshirt", name: "Overshirt", slot: "layer", shape: "jacket", texture: "canvas", dress: 2, warmth: 2 },
  { id: "jacket", name: "Jacket", slot: "layer", shape: "jacket", texture: "canvas", dress: 2, warmth: 2 },
  { id: "blazer", name: "Blazer", slot: "layer", shape: "blazer", texture: "wool", dress: 4, warmth: 2 },
  { id: "coat", name: "Coat", slot: "layer", shape: "coat", texture: "wool", dress: 4, warmth: 4 },

  { id: "sneakers", name: "Sneakers", slot: "shoes", shape: "sneaker", texture: "leather", dress: 2, warmth: 0 },
  { id: "trainers", name: "Running shoes", slot: "shoes", shape: "sneaker", texture: "technical", dress: 1, warmth: 0, active: true },
  { id: "loafers", name: "Loafers", slot: "shoes", shape: "loafer", texture: "leather", dress: 3, warmth: 0 },
  { id: "boots", name: "Boots", slot: "shoes", shape: "boot", texture: "leather", dress: 3, warmth: 1 },
  { id: "dress-shoes", name: "Dress shoes", slot: "shoes", shape: "loafer", texture: "leather", dress: 5, warmth: 0 },

  { id: "watch", name: "Watch", slot: "accessory", shape: "watch", texture: "leather", dress: 3, warmth: 0 },
  { id: "belt", name: "Belt", slot: "accessory", shape: "belt", texture: "leather", dress: 3, warmth: 0 },
  { id: "cap", name: "Cap", slot: "accessory", shape: "cap", texture: "canvas", dress: 1, warmth: 0, active: true },
  { id: "tie", name: "Tie", slot: "accessory", shape: "tie", texture: "silk", dress: 5, warmth: 0 },
  { id: "scarf", name: "Scarf", slot: "accessory", shape: "scarf", texture: "wool", dress: 3, warmth: 1 }
];

// Neutrals go with nearly everything, so the matcher never counts them as a "color".
export const COLORS = [
  { id: "white", name: "White", hex: "#f7f7f4", neutral: true },
  { id: "cream", name: "Cream", hex: "#eee3c8", neutral: true },
  { id: "gray", name: "Gray", hex: "#a3a6a9", neutral: true },
  { id: "charcoal", name: "Charcoal", hex: "#45494f", neutral: true },
  { id: "black", name: "Black", hex: "#1d1d20", neutral: true },
  { id: "navy", name: "Navy", hex: "#22305a", neutral: true },
  { id: "denim", name: "Medium blue", hex: "#4c6c98", neutral: true },
  { id: "tan", name: "Tan", hex: "#c9a878", neutral: true },
  { id: "brown", name: "Brown", hex: "#6f4a30", neutral: true },
  { id: "light-blue", name: "Light blue", hex: "#bfd8f0" },
  { id: "blue", name: "Blue", hex: "#2d63c8" },
  { id: "teal", name: "Teal", hex: "#1f7f80" },
  { id: "green", name: "Green", hex: "#2f7446" },
  { id: "olive", name: "Olive", hex: "#6c6f3d" },
  { id: "yellow", name: "Yellow", hex: "#f0cd4a" },
  { id: "orange", name: "Orange", hex: "#e2762f" },
  { id: "rust", name: "Rust", hex: "#a64b2a" },
  { id: "red", name: "Red", hex: "#c62f35" },
  { id: "burgundy", name: "Burgundy", hex: "#6d2233" },
  { id: "pink", name: "Pink", hex: "#ecb3c0" },
  { id: "purple", name: "Purple", hex: "#65479a" }
];

// Garments from the same family look flat together; mixing two or three adds depth.
export const TEXTURES = [
  { id: "cotton", name: "Cotton", family: "smooth" },
  { id: "jersey", name: "Jersey", family: "smooth" },
  { id: "poplin", name: "Poplin", family: "smooth" },
  { id: "linen", name: "Linen", family: "rugged" },
  { id: "denim", name: "Denim", family: "rugged" },
  { id: "twill", name: "Twill", family: "rugged" },
  { id: "canvas", name: "Canvas", family: "rugged" },
  { id: "corduroy", name: "Corduroy", family: "rugged" },
  { id: "knit", name: "Knit", family: "soft" },
  { id: "wool", name: "Wool", family: "soft" },
  { id: "flannel", name: "Flannel", family: "soft", warmth: 1 },
  { id: "fleece", name: "Fleece", family: "soft" },
  { id: "leather", name: "Leather", family: "sleek" },
  { id: "suede", name: "Suede", family: "sleek" },
  { id: "silk", name: "Silk", family: "sleek" },
  { id: "technical", name: "Technical", family: "technical" }
];

export const PATTERNS = [
  { id: "solid", name: "Solid" },
  { id: "stripe", name: "Striped" },
  { id: "check", name: "Checked" },
  { id: "print", name: "Printed" }
];

// dress: the range of dressiness that suits the occasion.  phrase: how it reads after "suits".
export const OCCASIONS = [
  { id: "casual", name: "Casual", phrase: "a casual day", dress: [1, 3] },
  { id: "work", name: "Work", phrase: "work", dress: [2.5, 4] },
  { id: "date", name: "Date night", phrase: "date night", dress: [2, 4] },
  { id: "formal", name: "Formal", phrase: "a formal event", dress: [4, 5] },
  { id: "gym", name: "Gym", phrase: "the gym", dress: [1, 1], active: true }
];

// warmth: the total warmth of the outfit that feels right.
export const WEATHER = [
  { id: "warm", name: "Warm", warmth: [0, 2] },
  { id: "mild", name: "Mild", warmth: [2, 4] },
  { id: "cold", name: "Cold", warmth: [5, 9] }
];

const index = (rows) => new Map(rows.map((row) => [row.id, row]));
const maps = { slot: index(SLOTS), type: index(TYPES), color: index(COLORS), texture: index(TEXTURES), pattern: index(PATTERNS), occasion: index(OCCASIONS), weather: index(WEATHER) };
export const find = (kind, id) => maps[kind].get(id);
export const slotOf = (item) => find("type", item.type).slot;

// Fills in whatever a garment doesn't say about itself from its type.
export function makeItem(fields) {
  const type = find("type", fields.type) || TYPES[0];
  const item = { color: "navy", pattern: "solid", texture: type.texture, dress: type.dress, ...fields, type: type.id };
  if (!find("color", item.color)) item.color = "navy";
  if (!find("texture", item.texture)) item.texture = type.texture;
  if (!find("pattern", item.pattern)) item.pattern = "solid";
  if (!(item.dress >= 1 && item.dress <= 5)) item.dress = type.dress;
  if (!item.name) item.name = defaultName(item);
  return item;
}

export function defaultName(item) {
  const pattern = item.pattern && item.pattern !== "solid" ? `${find("pattern", item.pattern).name.toLowerCase()} ` : "";
  return `${find("color", item.color).name} ${pattern}${find("type", item.type).name.toLowerCase()}`;
}
