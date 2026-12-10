// Gestion → Commandes → « Aperçus à envoyer » (10/12/2026). Lecture seule : commandes en cours avec une photo ou
// un logo de la cliente à graver, rangées selon leur fil Aperçu (section `bat`, lue directement — sans la
// synchronisation Gmail de /api/admin/bat). Calcul : src/lib/apercus.js. Aucun envoi d'ici.
import { isAdmin, getBatTousLesFils, getCommsAll } from "@/lib/stock";
import { getSiteOrders } from "@/lib/firebase";
import { classerApercus } from "@/lib/apercus";

export const dynamic = "force-dynamic";

export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  const [orders, fils, comms] = await Promise.all([getSiteOrders(300).catch(() => []), getBatTousLesFils().catch(() => ({})), getCommsAll().catch(() => ({}))]);
  const groupes = classerApercus(orders || [], fils || {}, Date.now(), comms || {});
  return Response.json({ ok: true, groupes, compte: Object.fromEntries(Object.entries(groupes).map(([k, v]) => [k, v.length])) });
}
