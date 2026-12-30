// The place where Claude plugs in. A public web page can't hold AI credentials,
// so this calls a small server, the same way Macro Hub does for meal photos.
// While AI_URL is empty the app hides its AI button and everything else works.
//
//   Request:  POST { "image": "<base64 jpeg>" }
//   Reply:    { "name", "type", "color", "texture", "pattern", "dress" }
//             using the ids in js/data/catalog.js
import { find } from "./data/catalog.js";

export const AI_URL = "";
export const aiReady = () => Boolean(AI_URL);

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(",")[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

export async function describePhoto(blob) {
  const response = await fetch(AI_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: await toBase64(blob) }), signal: AbortSignal.timeout(45_000) });
  const reply = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(reply.message || "The AI couldn't read that photo.");
  // Keep only answers the app understands.
  const found = {};
  for (const kind of ["type", "color", "texture", "pattern"]) if (find(kind, reply[kind])) found[kind] = reply[kind];
  if (typeof reply.name === "string") found.name = reply.name.slice(0, 60);
  if (reply.dress >= 1 && reply.dress <= 5) found.dress = Math.round(reply.dress);
  return found;
}
