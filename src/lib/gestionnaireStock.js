// =============================================================================
// 📦 GESTIONNAIRE DE STOCK (01/12/2026, gérant : « crée un agent, préparateur de commande ou gestionnaire de stock,
// son boulot c'est surveiller comme les autres agents, vérifier les stocks et mettre à jour, toutes les cinq heures »).
// Passe toutes les 5 h (battement, claimJob) ou sur « Vérifier maintenant ». Il :
//  1. CORRIGE : une vente payée (depuis le 10/11/2026) dont la pièce suivie n'a pas baissé le stock → il la retire
//     (une seule fois par commande : order.stockCorrige), noté au journal (« Rétablir » possible).
//  2. SIGNALE (sans rien toucher) : stocks bas d'articles qui se vendent (≤ 2), ruptures, pièces en cours (vendues pas
//     expédiées), commandes annulées / remboursées dont les pièces n'ont pas été remises en stock, clé de stock que
//     personne ne lit, stock invalide.
// Rapport dans jobNotes.gestionnaireStock (fenêtre « Gestionnaire de stock » de l'accueil de Gestion).
// =============================================================================
import { getStockMap, decrementMany, setJobNote, getJobNote } from "@/lib/stock";
import { getSiteOrders, updateSiteOrder } from "@/lib/firebase";
import { getCatalogAdmin } from "@/lib/catalog";
import { lireStockMeta } from "@/lib/stockMeta";
import { clesConnues } from "@/lib/cleStock";
import { journaliser } from "@/lib/journal";
import { SOCLES } from "@/lib/socles";
import { MP_BOITES } from "@/lib/marquePages";
import { NOEL_STOCK_DEPART } from "@/lib/fetes";

export const CLE_GESTIONNAIRE = "gestionnaireStock";
export const SEUIL_BAS = 2;
export const DEPUIS = "2026-11-10"; // depuis cette date, chaque vente baisse le stock (avant : recomptage)
const EN_COURS = new Set(["", "a_preparer", "en_gravure"]);
const FINI = new Set(["annulee", "remboursee"]);
// Anciennes clés jamais lues, relevées le 01/12/2026 (gardées, rien effacé sans le gérant).
export const ANCIENNES = new Set(["gourm-gravure", "gourm-sans", "sil-argent-sans", "sil-argent-texte", "sil-noire-sans", "sil-noire-texte",
  "rond-hexagone", "rond-cercle", "rond-coeur", "cristal-h-petit", "cristal-h-moyen", "cristal-h-grand", "cristal-h-xl",
  "cristal-v-petit", "cristal-v-moyen", "cristal-v-grand", "cristal-v-xl", "bougeoir-lotus-grave"]);

const pairesDe = (o) => {
  const b = o?.stock;
  const l = Array.isArray(b) ? b : lireStockMeta({ stock: typeof b === "string" ? b : "" });
  return (l || []).map(([id, q]) => [String(id || ""), parseInt(q, 10) || 0]).filter(([id, q]) => id && q > 0);
};

/** Analyse PURE (aucune écriture) : sert à l'agent et au test `npm run test-stock`. */
export function analyserStock({ map, products, orders, now = Date.now() }) {
  const variantes = new Map(); // variantId → { sid, nom, titre, verre, visible }
  for (const p of products || []) for (const v of p?.variants || []) {
    variantes.set(v.id, { sid: v.stockId || v.id, nom: p.name, titre: v.title, verre: p.category === "verres", visible: !p.hidden });
  }
  const suivi = (sid) => typeof map?.[sid] === "number";
  const manquants = [];      // ventes payées dont la pièce n'a pas baissé le stock
  const vendusParPiece = {}; // stockId → pièces vendues (commandes payées)
  const enCoursParPiece = {};
  const nonRemises = [];     // annulées / remboursées (30 j), pièces jamais remises
  for (const o of orders || []) {
    if (!o || o.test) continue;
    const st = o.status || "";
    const paires = pairesDe(o);
    if (FINI.has(st)) {
      if (paires.some(([sid]) => suivi(sid)) && !o.stockRemis && now - Date.parse(o.createdAt || 0) < 30 * 864e5) nonRemises.push({ ref: o.ref, id: o.id, statut: st, pieces: paires.filter(([sid]) => suivi(sid)) });
      continue;
    }
    const pris = new Map(paires);
    for (const [sid, q] of paires) {
      vendusParPiece[sid] = (vendusParPiece[sid] || 0) + q;
      if (EN_COURS.has(st)) enCoursParPiece[sid] = (enCoursParPiece[sid] || 0) + q;
    }
    if (String(o.createdAt || "") < DEPUIS || o.stockCorrige) continue;
    const besoin = new Map();
    for (const s of o.spec || []) {
      const v = s?.variantId && variantes.get(s.variantId);
      if (!v || v.verre || !suivi(v.sid) || pris.has(v.sid)) continue;
      besoin.set(v.sid, (besoin.get(v.sid) || 0) + (parseInt(s.quantity ?? s.qty, 10) || 1));
    }
    if (besoin.size) manquants.push({ ref: o.ref, id: o.id, pieces: [...besoin] });
  }
  const titrePiece = (sid) => { for (const v of variantes.values()) if (v.sid === sid) return `${v.nom} · ${v.titre}`; return sid; };
  const verrePiece = (sid) => [...variantes.values()].some((v) => v.sid === sid && v.verre);
  const visiblePiece = (sid) => [...variantes.values()].some((v) => v.sid === sid && v.visible);
  const bas = [], ruptures = [];
  for (const [sid, n] of Object.entries(map || {})) {
    if (typeof n !== "number" || verrePiece(sid) || !visiblePiece(sid)) continue;
    if (n === 0 && vendusParPiece[sid]) ruptures.push({ sid, nom: titrePiece(sid), enCours: enCoursParPiece[sid] || 0 });
    else if (n > 0 && n <= SEUIL_BAS && vendusParPiece[sid]) bas.push({ sid, nom: titrePiece(sid), stock: n, enCours: enCoursParPiece[sid] || 0 });
  }
  const connues = clesConnues(products, { SOCLES, MP_BOITES, autres: Object.keys(NOEL_STOCK_DEPART) });
  const inconnues = Object.keys(map || {}).filter((k) => !connues.has(k) && !ANCIENNES.has(k));
  const invalides = Object.entries(map || {}).filter(([, n]) => typeof n !== "number" || n < 0 || !Number.isInteger(n)).map(([k, n]) => `${k} = ${n}`);
  const enCours = Object.entries(enCoursParPiece).filter(([sid]) => suivi(sid) && !verrePiece(sid)).reduce((t, [, n]) => t + n, 0);
  return { manquants, bas, ruptures, nonRemises, inconnues, invalides, enCours };
}

export async function runGestionnaireStock({ corriger = true } = {}) {
  const now = Date.now();
  const [map, products, orders] = await Promise.all([getStockMap(true), getCatalogAdmin(), getSiteOrders(2000)]);
  if (!orders) throw new Error("Commandes illisibles pour le moment.");
  const a = analyserStock({ map, products, orders, now });
  const corrections = [];
  if (corriger) {
    for (const m of a.manquants) {
      await decrementMany(m.pieces.map(([variantId, qty]) => ({ variantId, qty })));
      await updateSiteOrder(m.id, { stockCorrige: m.pieces, stockCorrigeAt: new Date(now).toISOString() });
      journaliser({ type: "stock", cible: m.ref || m.id, label: `Gestionnaire de stock : vente non décomptée (commande #${m.ref || m.id})`, avant: "", apres: m.pieces.map(([s, q]) => `${s} −${q}`).join(", "), source: "gestionnaire" }).catch(() => {});
      corrections.push({ ref: m.ref, pieces: m.pieces });
    }
  }
  const rapport = {
    at: now, corrections, bas: a.bas.slice(0, 30), ruptures: a.ruptures.slice(0, 30), nonRemises: a.nonRemises.slice(0, 20),
    inconnues: a.inconnues, invalides: a.invalides, enCours: a.enCours,
  };
  await setJobNote(CLE_GESTIONNAIRE, rapport);
  return rapport;
}

export const lireGestionnaireStock = () => getJobNote(CLE_GESTIONNAIRE, true);
