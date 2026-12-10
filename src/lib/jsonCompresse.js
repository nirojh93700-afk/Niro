// Réponse JSON compressée (10/12/2026, gérant : « admin est au ralenti »).
// Mesuré : /api/admin/orders part en 750 Ko NON compressés (l'hébergement ne compresse que les pages, pas les
// réponses des API) ; compressée, la même liste pèse environ dix fois moins. Sert aux grosses lectures de Gestion.
// Si le navigateur ne dit pas accepter gzip, ou si la réponse est petite, elle part telle quelle.
import { gzip } from "node:zlib";
import { promisify } from "node:util";

const gz = promisify(gzip);
const SEUIL = 4096;

export async function jsonCompresse(req, data, init = {}) {
  const texte = JSON.stringify(data);
  const base = { "Content-Type": "application/json", ...(init.headers || {}) };
  let accepte = false;
  try { accepte = /\bgzip\b/i.test(req?.headers?.get("accept-encoding") || ""); } catch { accepte = false; }
  if (!accepte || texte.length < SEUIL) return new Response(texte, { status: init.status || 200, headers: base });
  try {
    const corps = await gz(Buffer.from(texte, "utf8"), { level: 5 });
    return new Response(corps, { status: init.status || 200, headers: { ...base, "Content-Encoding": "gzip", Vary: "Accept-Encoding" } });
  } catch {
    return new Response(texte, { status: init.status || 200, headers: base });
  }
}
