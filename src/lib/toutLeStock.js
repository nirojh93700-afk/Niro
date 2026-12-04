// =============================================================================
// STOCK › TOUT LE STOCK (04/12/2026, maquette « Gestion rangée », https://claude.ai/artifact/8sgxHsP5fFawNHX6VxG3xN,
// « mets en ligne toute la maquette »). UNE ligne par pièce de stock (clé `stockId`, cf. cleStock.js) + le matériel
// (cartons, boîtes…), avec les 3 chiffres de Shopify :
//   dans l'atelier = ce qu'on compte sur l'étagère = disponible + réservé
//   réservé        = déjà payé par un client, pas encore expédié (calcul d'« À recommander », aRecommander.js)
//   disponible     = ce que le site peut encore vendre (= le stock enregistré)
// Fonction PURE : lit /api/admin/products, /api/admin/ventes-produits et /api/admin/materiel, n'écrit rien.
// =============================================================================
import { aRecommander } from "@/lib/aRecommander";

export const FAMILLES = ["Tout", "Bijoux", "Verres", "Cristal", "Papeterie", "Bois & cadeaux", "Matériel"];
const FAM = { bijoux: "Bijoux", verres: "Verres", cristal: "Cristal" };

export const etatPiece = (p) => (p.dispo <= 0 ? "ko" : p.dispo <= p.seuil ? "low" : "ok");
export const atelierDe = (p) => p.dispo + (p.res || 0);

/**
 * @param produits  { rows, catalog } de /api/admin/products
 * @param ventes    tableau `ventes` de /api/admin/ventes-produits
 * @param devis     `devisStock` de /api/admin/ventes-produits
 * @param materiel  réponse de /api/admin/materiel ({ items, cats, utilise })
 * @returns liste de pièces { id, sid?, matId?, nom, v, fam, img, dispo, res, v30, seuil, lies, nv, masque }
 */
export function toutLeStock(produits, ventes = [], devis = [], materiel = null, maintenant = Date.now()) {
  const rows = produits?.rows || [];
  const cat = new Map((produits?.catalog || []).map((p) => [p.slug, p]));
  const par = new Map();
  for (const row of rows) {
    if (row.stock == null || row.stock === "") continue;
    const sid = row.stockId || row.variantId;
    const p = cat.get(row.productSlug) || {};
    if (p.hidden && !Number(row.stock)) continue; // produit masqué et vide : rien à suivre
    const e = par.get(sid) || {
      id: sid, sid, nom: row.isOption ? row.variantTitle : row.productName, vars: [], slug: row.productSlug,
      fam: FAM[row.category] || (/(carnet|marque)/.test(row.productSlug || "") ? "Papeterie" : "Bois & cadeaux"),
      img: row.image || (p.overrideImages && p.overrideImages[0]) || (p.baseImages && p.baseImages[0]) || (p.images && p.images[0]) || "",
      dispo: Number(row.stock) || 0, res: 0, v30: 0, produitsLies: new Set(), masque: Boolean(p.hidden),
    };
    if (row.variantTitle && !row.isOption) e.vars.push(row.variantTitle);
    e.produitsLies.add(row.isOption ? row.variantTitle : row.productName);
    par.set(sid, e);
  }
  // Réservé : le même calcul qu'« À recommander » (commandes payées pas encore expédiées, devis payés compris).
  try {
    const r = aRecommander(Array.isArray(ventes) ? ventes : [], produits || {}, maintenant, devis || []);
    for (const x of r.produits || []) for (const c of x.couleurs || []) {
      const e = c.sid && par.get(c.sid);
      if (e) e.res = Math.max(e.res, c.encCommun || c.enc || 0);
    }
  } catch { /* sans ventes lisibles : réservé = 0 */ }
  // Vendu sur 30 jours.
  const j30 = maintenant - 30 * 864e5;
  const sidDe = new Map(rows.map((q) => [`${q.productSlug}|${q.variantId}`, q.stockId || q.variantId]));
  for (const v of Array.isArray(ventes) ? ventes : []) {
    if (!v?.variantId) continue;
    const sid = sidDe.get(`${v.slug}|${v.variantId}`);
    if (sid && par.has(sid) && new Date(v.date).getTime() >= j30) par.get(sid).v30 += Number(v.qte) || 1;
  }
  const pieces = [...par.values()].map((e) => {
    const vars = [...new Set(e.vars)].filter((x) => x && x !== e.nom);
    return { id: e.id, sid: e.sid, nom: e.nom, v: vars.slice(0, 4).join(" / ").slice(0, 70), fam: e.fam, img: e.img, dispo: e.dispo, res: e.res, v30: e.v30, seuil: 2,
      lies: e.produitsLies.size, nv: vars.length, masque: e.masque, slug: e.slug };
  });
  for (const m of materiel?.items || []) {
    if (m.archive || m.stock == null) continue;
    pieces.push({ id: `mat-${m.id}`, matId: m.id, nom: m.nom, v: m.lot || "", fam: "Matériel", img: m.image || m.photo || "",
      dispo: Number(m.stock) || 0, res: null, v30: Number((materiel.utilise || {})[m.id]) || 0, seuil: Number(m.seuil) || 0, lies: 1, nv: 1,
      cat: ((materiel.cats || []).find((c) => c.id === m.cat) || {}).nom || m.cat || "" });
  }
  return pieces;
}

const RANG = { ko: 0, low: 1, ok: 2 };
export function trierStock(l) {
  return [...l].sort((a, b) => (RANG[etatPiece(a)] - RANG[etatPiece(b)]) || (b.res || 0) - (a.res || 0) || b.v30 - a.v30 || String(a.nom).localeCompare(String(b.nom), "fr"));
}

export const MOTIFS = ["Recomptage", "Reçu du fournisseur", "Cassé ou raté", "Retour d'un client", "Autre"];
