import { journaliser } from "@/lib/journal";
import { isAdmin, getMateriel, saveMaterielItem, recevoirMateriel, validerMateriel, annulerMateriel, getRates, ajouterRate, annulerRate, corrigerRate, getStockMap, recalculerGains } from "@/lib/stock";
import { getSiteOrders } from "@/lib/firebase";
import { getCatalogAdmin } from "@/lib/catalog";
import { coutProduitsCommande } from "@/lib/coutLignes";
import { MATERIEL_CATS, MATERIEL_KITS } from "@/lib/materielSeed";
import { etiquetteEstimee as etiquetteBase, origineEtiquette } from "@/lib/etiquetteEnvoi";
import { jsonCompresse } from "@/lib/jsonCompresse";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// =============================================================================
// MATÉRIEL & CONDITIONNEMENT (11/10/2026) — Gestion → Matériel & emballages.
//   GET  ?orderId=…  → { items, cats, kits, usage (cette commande), estimation, utilise }
//   POST { action:"valider", orderId, lines, etiquette }   décompte le stock, calcule le gain
//        { action:"annuler", orderId }                     rend le matériel au stock
//        { action:"item", id | nouveau:true, …champs }     modifie / crée un article
//        { action:"recevoir", id, qty }                    réception d'un achat (+ stock)
//        { action:"rate", orderId, slug, stockId, qty, cout, note… }  pièce ratée : le stock du produit baisse
//        { action:"annulerRate", id }                      raté saisi par erreur : la quantité est rendue
// Rien n'est écrit sans un clic du gérant. Écritures ciblées + lecture fraîche (cf. stock.js).
// =============================================================================

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const stripe = (total) => r2(total * 0.015 + 0.25); // carte européenne : 1,5 % + 0,25 €

// Étiquette d'envoi : prix réels Boxtal (src/lib/etiquetteEnvoi.js), modifiable à l'écran.
function etiquetteEstimee(order, bySlug) {
  return etiquetteBase(order, (slug) => bySlug[slug]);
}

function utilise(usage) {
  const u = {};
  for (const rec of Object.values(usage || {})) for (const [id, q] of Object.entries(rec.lines || {})) u[id] = (u[id] || 0) + q;
  return u;
}

export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  const orderId = new URL(req.url).searchParams.get("orderId") || "";
  const { items, usage } = await getMateriel(true);
  const [rates, stock] = await Promise.all([getRates(true).catch(() => []), getStockMap(true).catch(() => ({}))]);
  const out = { ok: true, items, cats: MATERIEL_CATS, kits: MATERIEL_KITS, utilise: utilise(usage), usages: usage, nbCommandes: Object.keys(usage).length, rates, stock };
  if (orderId) {
    out.usage = usage[orderId] || null;
    const [orders, catalog] = await Promise.all([getSiteOrders(500), getCatalogAdmin()]);
    const order = (orders || []).find((o) => o.id === orderId);
    if (order) {
      const bySlug = {}; for (const p of Array.isArray(catalog) ? catalog : []) bySlug[p.slug] = p;
      const { produit, manquants } = coutProduitsCommande(order, bySlug);
      const encaisse = Number(order.total) || 0;
      out.estimation = { ref: order.ref || "", encaisse: r2(encaisse), produit: r2(produit), produitIncomplet: manquants.length > 0, coutsManquants: manquants, etiquette: etiquetteEstimee(order, bySlug), etiquetteOrigine: origineEtiquette(order, (slug) => bySlug[slug]), stripe: stripe(encaisse) };
    }
  }
  return jsonCompresse(req, out);
}

export async function POST(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let b;
  try { b = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const action = String(b?.action || "");

  if (action === "valider") {
    const orderId = String(b.orderId || "");
    const orders = await getSiteOrders(500);
    const order = (orders || []).find((o) => o.id === orderId);
    if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });
    const catalog = await getCatalogAdmin();
    const bySlug = {}; for (const p of Array.isArray(catalog) ? catalog : []) bySlug[p.slug] = p;
    const { produit, manquants } = coutProduitsCommande(order, bySlug);
    const encaisse = Number(order.total) || 0;
    const etiquette = b.etiquette === undefined || b.etiquette === "" ? etiquetteEstimee(order, bySlug) : Math.max(0, Number(b.etiquette) || 0);
    const r = await validerMateriel({ orderId, ref: order.ref || "", lines: b.lines || {}, etiquette, stripe: stripe(encaisse), produit, encaisse, manquants });
    return Response.json({ ok: true, usage: r.usage, items: r.items });
  }
  // Recalcule le coût des produits et le gain de TOUTES les commandes déjà conditionnées (16/11/2026 : les lignes de
  // devis comptaient 0 €). Rien d'autre ne change (matériel, étiquette, stock).
  if (action === "recalculer") {
    const [orders, catalog] = await Promise.all([getSiteOrders(500), getCatalogAdmin()]);
    const bySlug = {}; for (const p of Array.isArray(catalog) ? catalog : []) bySlug[p.slug] = p;
    const couts = {};
    for (const o of orders || []) couts[o.id] = coutProduitsCommande(o, bySlug);
    const r = await recalculerGains(couts);
    return Response.json({ ok: true, ...r });
  }
  if (action === "annuler") {
    const r = await annulerMateriel(String(b.orderId || ""));
    if (!r) return Response.json({ error: "Rien à annuler pour cette commande." }, { status: 404 });
    return Response.json({ ok: true, items: r.items });
  }
  if (action === "item") {
    // Stock du matériel corrigé avec un motif (04/12/2026, Stock › Tout le stock) : noté au journal → Stock › Mouvements.
    const avantMat = "stock" in b && b.motif ? ((await getMateriel(true)).items || []).find((x) => x.id === b.id) : null;
    const it = await saveMaterielItem(b);
    if (it && avantMat) {
      const txt = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
      journaliser({ type: "stock", cible: `materiel:${it.id}`, label: `${it.nom} — ${txt(b.motif, 40)}${b.note ? ` (${txt(b.note, 120)})` : ""}`, avant: avantMat.stock ?? null, apres: it.stock ?? null, source: "materiel" }).catch(() => {});
    }
    if (!it) return Response.json({ error: "Article introuvable." }, { status: 404 });
    return Response.json({ ok: true, item: it });
  }
  if (action === "recevoir") {
    const it = await recevoirMateriel(String(b.id || ""), b.qty);
    if (!it) return Response.json({ error: "Quantité ou article invalide." }, { status: 400 });
    return Response.json({ ok: true, item: it });
  }
  if (action === "rate") {
    if (!b.orderId || !b.slug) return Response.json({ error: "Commande ou produit manquant." }, { status: 400 });
    const rec = await ajouterRate(b);
    return Response.json({ ok: true, rate: rec });
  }
  if (action === "corrigerRate") {
    const rec = await corrigerRate(String(b.id || ""), b);
    if (!rec) return Response.json({ error: "Raté introuvable." }, { status: 404 });
    return Response.json({ ok: true, rate: rec });
  }
  if (action === "annulerRate") {
    const rec = await annulerRate(String(b.id || ""));
    if (!rec) return Response.json({ error: "Raté introuvable." }, { status: 404 });
    return Response.json({ ok: true, rate: rec });
  }
  return Response.json({ error: "Action inconnue." }, { status: 400 });
}
