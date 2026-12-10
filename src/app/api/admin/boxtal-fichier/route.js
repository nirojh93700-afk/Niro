import { isAdmin, getBoxtalCreds } from "@/lib/stock";
import { getSiteOrders, listQuotes } from "@/lib/firebase";
import { fichierBoxtal, codesDepuisBoxtal, avertissements, CATEGORIES } from "@/lib/boxtalFichier";

export const dynamic = "force-dynamic";

// Gestion → Expédition → « Fichier pour Boxtal » (09/12/2026).
// POST { ids:[orderId…] } → fichier CSV au format du modèle Boxtal, SEULEMENT pour les commandes cochées.
// GET ?diag=1 → ce que Boxtal renvoie pour les catégories de contenu (pour vérifier les codes).
const URL_CATS = "https://api.boxtal.com/shipping/v3.1/content-category";
let cache = null; // { at, json }

async function categories() {
  if (cache && Date.now() - cache.at < 6 * 3600e3) return cache.json;
  const { appId, appSecret } = await getBoxtalCreds();
  if (!appId || !appSecret) throw new Error("Clés Boxtal manquantes (Gestion → Réglages).");
  const r = await fetch(URL_CATS, { headers: { Authorization: "Basic " + Buffer.from(`${appId}:${appSecret}`).toString("base64"), Accept: "application/json", "Accept-Language": "fr-FR" }, cache: "no-store" });
  const txt = await r.text();
  if (!r.ok) throw new Error(`Boxtal a répondu ${r.status} pour les catégories : ${txt.slice(0, 200)}`);
  const json = JSON.parse(txt);
  cache = { at: Date.now(), json };
  return json;
}

export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  try {
    const json = await categories();
    return Response.json({ ok: true, ...codesDepuisBoxtal(json), voulues: CATEGORIES });
  } catch (e) {
    return Response.json({ error: String(e?.message || e).slice(0, 400) }, { status: 502 });
  }
}

export async function POST(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let b;
  try { b = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const ids = new Set(Array.isArray(b?.ids) ? b.ids.map(String) : []);
  if (!ids.size) return Response.json({ error: "Aucune commande cochée." }, { status: 400 });
  let codes;
  try {
    const r = codesDepuisBoxtal(await categories());
    codes = r.codes;
    const manque = Object.keys(CATEGORIES).filter((k) => !codes[k]);
    if (manque.length) return Response.json({ error: `Catégorie Boxtal introuvable : ${manque.map((k) => CATEGORIES[k]).join(", ")}.`, exemples: r.exemples }, { status: 502 });
  } catch (e) {
    return Response.json({ error: String(e?.message || e).slice(0, 400) }, { status: 502 });
  }
  const orders = (await getSiteOrders(500)).filter((o) => ids.has(String(o.id)));
  if (!orders.length) return Response.json({ error: "Commandes introuvables." }, { status: 404 });
  // Commande sur devis : poids total des lignes du devis (en grammes), pour la colonne poids du fichier.
  if (orders.some((o) => o.quoteNumber && !(o.items || []).some((it) => it?.slug))) {
    const devis = (await listQuotes(500).catch(() => null)) || [];
    for (const o of orders) {
      const q = o.quoteNumber ? devis.find((x) => x.number === o.quoteNumber) : null;
      const g = q ? (q.items || []).reduce((s, it) => s + (Number(it.weight) || 0) * (Number(it.qty) || 1), 0) : 0;
      if (g > 0) o.poidsDevisG = g;
    }
  }
  const csv = fichierBoxtal(orders, codes);
  return Response.json({ ok: true, n: orders.length, avertissements: avertissements(orders), nom: `boxtal-${new Date().toISOString().slice(0, 10)}.csv`, csv });
}
