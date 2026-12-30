// Drawings that stand in for a garment until it has a photo. Each takes the
// garment's own color, texture and pattern, so outfits can be judged by eye.
import { find } from "./data/catalog.js";
import { photoUrl } from "./photos.js";
import { esc } from "./ui.js";

const LONG_SLEEVES = "M44 16 24 25Q19 28 18 34L9 88 24 92 33 56V107H87V56L96 92 111 88 102 34Q101 28 96 25L76 16Q60 26 44 16Z";
const TEE = "M43 17 23 27 8 50 24 60 32 52V106H88V52L96 60 112 50 97 27 77 17Q60 31 43 17Z";
const TROUSERS = "M38 8H82L91 113H68L60 42 52 113H29Z";
const SHOE = "M12 86V60Q24 64 34 50L52 51Q66 67 92 70 109 73 109 86Z";

// box: viewBox.  body: filled with the garment's color.  lines: stitching.  extra: fixed-color parts.
const SHAPES = {
  tee: { body: TEE, lines: "M43 17Q60 38 77 17M32 100H88" },
  polo: { body: TEE, lines: "M43 17 52 34 60 25 68 34 77 17M60 25V48M32 100H88" },
  shirt: { body: LONG_SLEEVES, lines: "M44 16 51 34 60 23 69 34 76 16M60 23V107M39 52H52V66H39ZM11 80 26 84M109 80 94 84" },
  knit: { body: LONG_SLEEVES, lines: "M44 16Q60 38 76 16M33 98H87M11 79 26 83M109 79 94 83M41 18Q60 45 79 18" },
  hoodie: { box: "4 0 112 112", body: `${LONG_SLEEVES}M40 18Q36 4 60 4 84 4 80 18 74 34 60 38 46 34 40 18Z`, lines: "M42 92 48 72H72L78 92ZM33 99H87M55 37V54M65 37V54" },
  jacket: { body: LONG_SLEEVES, lines: "M44 16 48 32 60 26 72 32 76 16M60 26V107M38 50H53V64H38ZM67 50H82V64H67ZM33 97H87M11 80 26 84M109 80 94 84" },
  blazer: { body: LONG_SLEEVES, lines: "M44 16 60 62 76 16M44 16 36 36 45 40 60 62 75 40 84 36 76 16M60 62V107M38 80H52M68 80H82M70 48H80", extra: '<circle cx="63" cy="72" r="2" fill="#0006"/><circle cx="63" cy="84" r="2" fill="#0006"/>' },
  coat: { box: "4 8 112 122", body: "M44 12 23 22Q18 25 17 31L9 88 24 92 32 58 28 126H92L88 58 96 92 111 88 103 31Q102 25 97 22L76 12Q60 22 44 12Z", lines: "M44 12 60 56 76 12M44 12 35 34 45 38 60 56 75 38 85 34 76 12M60 56V126M35 84H49M71 84H85", extra: '<circle cx="54" cy="66" r="2.2" fill="#0006"/><circle cx="66" cy="66" r="2.2" fill="#0006"/><circle cx="54" cy="80" r="2.2" fill="#0006"/><circle cx="66" cy="80" r="2.2" fill="#0006"/>' },
  trousers: { box: "24 4 72 113", body: TROUSERS, lines: "M37 18H83M60 8V42M39 18Q42 30 36 34M81 18Q78 30 84 34" },
  joggers: { box: "24 4 72 113", body: "M37 8H83L91 100 86 113H70L60 44 50 113H34L29 100Z", lines: "M36 18H84M56 18V30M64 18V30M31 102 51 104M89 102 69 104" },
  shorts: { box: "20 8 80 78", body: "M35 12H85L96 82H65L60 48 55 82H24Z", lines: "M34 22H86M60 12V48M26 75 56 76M94 75 64 76" },
  sneaker: { box: "4 40 112 60", body: SHOE, lines: "M52 51 44 66M60 58 51 71M69 63 60 76M12 72Q30 76 34 50", extra: '<path d="M10 84H111Q113 95 104 95H16Q9 95 10 84Z" fill="#fdfdfb" stroke="#0004"/>' },
  loafer: { box: "4 40 112 60", body: "M12 88V58Q30 66 44 56 60 68 88 70 110 73 110 88Z", lines: "M44 56 38 76M58 62 52 82M12 74Q30 78 40 70", extra: '<path d="M11 87H111V92H40V97H11Z" fill="#2a1d16"/>' },
  boot: { box: "4 16 112 84", body: "M26 20H64V54Q88 62 101 68 110 73 109 88H24Z", lines: "M64 54 52 66M26 28H64M50 32H64M50 42H64M52 52H64M24 74Q40 78 46 66", extra: '<path d="M22 87H111V93H50V97H22Z" fill="#2a1d16"/>' },
  watch: { box: "10 10 100 100", body: "M48 12H72L75 42V78L72 108H48L45 78V42Z", lines: "", extra: '<circle cx="60" cy="60" r="24" fill="#c9ced4" stroke="#5b626b" stroke-width="2"/><circle cx="60" cy="60" r="18" fill="#fbfbf8"/><path d="M60 48V60L68 65" fill="none" stroke="#1d2a52" stroke-width="2.5" stroke-linecap="round"/>' },
  belt: { box: "4 34 112 52", body: "M8 50H112V70H8Z", lines: "M12 54H108M12 66H108", extra: '<path d="M44 45H70V75H44Z" fill="none" stroke="#c0a157" stroke-width="5"/><path d="M57 60H72" stroke="#c0a157" stroke-width="4"/>' },
  cap: { box: "6 24 108 66", body: "M22 70Q20 32 58 32 92 32 94 66 112 70 112 80 92 74 70 76 40 78 22 70Z", lines: "M58 32V74M22 70Q58 60 94 66M58 32Q38 44 38 73M58 32Q78 44 78 68" },
  tie: { box: "38 4 44 112", body: "M50 8H70L66 24 76 92 60 112 44 92 54 24Z", lines: "M54 24H66M50 50 70 66M47 72 73 90" },
  scarf: { box: "10 8 100 104", body: "M30 14Q60 40 90 14L98 28Q86 44 72 46L80 104H58L56 50Q30 46 22 28Z", lines: "M22 28Q60 60 98 28M60 92H78M62 104V98M68 104V98M74 104V98" }
};

export function garment(item) {
  const type = find("type", item.type);
  const url = photoUrl(item.id);
  if (url) return `<img class="garment photo" src="${esc(url)}" alt="">`;
  const { box = "4 10 112 102", body, lines, extra = "" } = SHAPES[type.shape];
  const color = find("color", item.color);
  const dark = ["black", "charcoal", "navy", "burgundy", "brown"].includes(color.id);
  const layer = (id) => `<path d="${body}" fill="url(#${id})"/>`;
  return `<svg class="garment" viewBox="${box}" aria-hidden="true">
    <path d="${body}" fill="${color.hex}"/>${layer(`tx-${item.texture}`)}${item.pattern === "solid" ? "" : layer(`pt-${item.pattern}`)}
    <path d="${body}" fill="none" stroke="#0f1630" stroke-opacity=".5" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="${lines}" fill="none" stroke="${dark ? "#fff" : "#0f1630"}" stroke-opacity="${dark ? ".34" : ".38"}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>${extra}</svg>`;
}

// Fabric swatches the drawings fill with. Added to the page once.
const TILE = {
  denim: [5, '<path d="M0 5 5 0" stroke="#fff" stroke-opacity=".28"/>'],
  twill: [4, '<path d="M0 4 4 0" stroke="#000" stroke-opacity=".12"/>'],
  canvas: [4, '<path d="M0 2H4M2 0V4" stroke="#000" stroke-opacity=".1"/>'],
  linen: [6, '<path d="M0 1H6M0 4H4M2 0V6" stroke="#000" stroke-opacity=".1" stroke-width=".8"/>'],
  corduroy: [5, '<path d="M1 0V5" stroke="#000" stroke-opacity=".24" stroke-width="1.6"/>'],
  knit: [7, '<path d="M0 1 3.5 5 7 1" fill="none" stroke="#000" stroke-opacity=".2"/><path d="M0 3 3.5 7 7 3" fill="none" stroke="#fff" stroke-opacity=".2"/>'],
  wool: [5, '<circle cx="1" cy="1" r=".7" fill="#fff" fill-opacity=".3"/><circle cx="3.5" cy="3.5" r=".7" fill="#000" fill-opacity=".2"/>'],
  flannel: [4, '<circle cx="2" cy="2" r=".8" fill="#fff" fill-opacity=".25"/>'],
  fleece: [6, '<circle cx="2" cy="2" r="1.2" fill="#fff" fill-opacity=".2"/><circle cx="5" cy="5" r="1" fill="#000" fill-opacity=".1"/>'],
  suede: [5, '<circle cx="1" cy="3" r=".7" fill="#000" fill-opacity=".22"/><circle cx="4" cy="1" r=".6" fill="#fff" fill-opacity=".25"/>'],
  technical: [5, '<circle cx="2.5" cy="2.5" r=".8" fill="#000" fill-opacity=".22"/>']
};
const PATTERN = {
  stripe: [12, '<path d="M0 3H12" stroke="#fff" stroke-opacity=".75" stroke-width="3"/><path d="M0 9H12" stroke="#0f1630" stroke-opacity=".3" stroke-width="2"/>'],
  check: [18, '<path d="M0 5H18M5 0V18" stroke="#0f1630" stroke-opacity=".42" stroke-width="5"/><path d="M0 13H18M13 0V18" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>'],
  print: [16, '<circle cx="4" cy="4" r="2.4" fill="#fff" fill-opacity=".75"/><circle cx="12" cy="12" r="2.4" fill="#0f1630" fill-opacity=".45"/>']
};
export function addFabrics() {
  const defs = [["tx", TILE], ["pt", PATTERN]].flatMap(([prefix, set]) => Object.entries(set).map(([id, [size, art]]) => `<pattern id="${prefix}-${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${art}</pattern>`));
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs.join("")}</defs></svg>`);
}
