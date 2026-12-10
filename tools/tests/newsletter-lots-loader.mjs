// Pour le test des lots de newsletter : fausse base Firestore + faux envoi de mails (rien ne part).
import { resolve as base } from "./faux-firestore-loader.mjs";
const MAIL = new URL("./faux-mail.mjs", import.meta.url).href;
export function resolve(specifier, context, next) {
  if (specifier === "@/lib/clientMail") return { url: MAIL, shortCircuit: true };
  return base(specifier, context, next);
}
