// Pour les tests seulement : remplace « ./firebase » par une base Firestore en mémoire
// (tools/tests/faux-firebase.mjs), et résout les alias « @/… » comme tools/alias-loader.mjs.
import { resolve as alias } from "../alias-loader.mjs";
const FAUX = new URL("./faux-firebase.mjs", import.meta.url).href;
export function resolve(specifier, context, next) {
  const depuisFaux = String(context.parentURL || "").endsWith("/faux-firebase.mjs");
  if (!depuisFaux && /(^|\/)firebase$/.test(specifier.replace(/\.js$/, "")) && !specifier.startsWith("firebase")) return { url: FAUX, shortCircuit: true };
  return alias(specifier, context, next);
}
