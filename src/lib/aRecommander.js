// =============================================================================
// À RECOMMANDER (01/12/2026, gérant : « fais une page pour les produits les mieux vendus, comme ça je recommande
// facilement » ; maquette https://claude.ai/artifact/EUosaUWvphH3ccwj53KSPt, « applique »).
// Calcul PUR : les ventes (/api/admin/ventes-produits) + le stock par couleur et les photos (/api/admin/products)
// → les produits du plus vendu au moins vendu, chaque couleur vendue avec son stock, alerte si ≤ SEUIL.
// Utilisé par Gestion › Stock & achats › À recommander (/gestion/a-recommander).
// v2 (01/12/2026 soir, maquette https://claude.ai/artifact/18GXCuCmjkaqBoF9dd86BV, « OK applique ») : « en cours » par couleur
// = payé, pas encore expédié (statut vide, à préparer, en gravure). Le stock baisse au paiement (webhook Stripe), donc
// « dans l'atelier » = en stock + en cours.
// v3 (01/12/2026 soir, maquette https://claude.ai/artifact/K7qaSJqi8ypVdCFnGFj8fF, « Applique ») : « dans l'atelier » se corrige
// avec − / + → POST /api/admin/stock { variantId, stock = atelier − en cours } (journalisé, « Rétablir » possible).
// =============================================================================
export const SEUIL = 2;
export const STATUTS_EN_COURS = new Set(["", "a_preparer", "en_gravure"]);
// 01/12/2026 soir (gérant, capture du marque-page « stock non suivi » : « il faut que tu fasses vraiment attention ») : le stock
// est montré pour TOUT produit qui a un stock chiffré dans Gestion, sauf les verres (stock non suivi, comme dit sur la page).
const FAM = { bijoux: "Bijoux", verres: "Verres", cristal: "Cristal" };
export const famille = (c) => FAM[c] || "Autres";

const memeVariante = (stockTitre, vendue) => stockTitre === vendue || String(stockTitre).split(" — ")[0] === String(vendue).split(" ·")[0];

/** Libellé vendu → couleurs / modèles du stock qu'il contient. Ex. marque-page : « 1 marque-page en boîte cadeau (…) · Amandier en
 *  fleurs » → ["Amandier en fleurs"] ; carnet « Couleur Marron · Couverture » → ["Marron"]. Les titres les plus longs d'abord (« Iris · pompon doré » avant « Iris »). */
function modelesDans(vendue, titres) {
  if (titres.some((t) => memeVariante(t, vendue))) return null;
  // « Couleur Marron · Couverture (+7 €) » (carnet) → « Marron · Couverture »
  const propre = String(vendue).replace(/\s*\(\+[^)]*\)/g, "").replace(/(^| · )Couleur /g, "$1");
  let reste = ` · ${propre} · `;
  const trouves = [];
  for (const t of [...titres].sort((a, b) => b.length - a.length)) {
    const k = ` · ${t} · `;
    while (reste.includes(k)) { trouves.push(t); reste = reste.replace(k, " · "); }
  }
  return trouves.length ? trouves : null;
}

/**
 * @param {Array} ventes  lignes de /api/admin/ventes-produits ({ slug, produit, categorie, variante, qte, date })
 * @param {{rows:Array, catalog:Array}} produits  réponse de /api/admin/products
 * @param {number} maintenant
 * @param {Array} devisStock  commandes sur devis : [{ statut, date, pairs: [[stockId, qté]] }] (lignes de devis sans produit,
 *   décomptées du stock au paiement par leur stockId — 01/12/2026 : les 4 cristaux de Lucas n'étaient pas « en cours »).
 */
export function aRecommander(ventes, produits, maintenant = Date.now(), devisStock = []) {
  const j30 = maintenant - 30 * 864e5;
  const cat = new Map((produits?.catalog || []).map((p) => [p.slug, p]));
  const rows = produits?.rows || [];
  // Devis : un stockId qui ne correspond qu'à UN modèle (hors verres) → compté comme une vente de ce modèle ;
  // un stockId commun à plusieurs modèles (blocs de cristal) → compté seulement dans le stock commun.
  const devisCommun = {};
  const ventesDevis = [];
  for (const d of devisStock || []) {
    for (const [sid, q] of d?.pairs || []) {
      const n = Number(q) || 0;
      if (!sid || n <= 0) continue;
      const rs = rows.filter((r) => r.stockId === sid && r.stock != null && cat.has(r.productSlug) && (cat.get(r.productSlug).category || "") !== "verres");
      if (rs.length === 1) ventesDevis.push({ slug: rs[0].productSlug, variante: rs[0].variantTitle, qte: n, date: d.date, statut: d.statut || "", categorie: cat.get(rs[0].productSlug).category });
      else if (rs.length > 1 && STATUTS_EN_COURS.has(d.statut || "")) devisCommun[sid] = (devisCommun[sid] || 0) + n;
    }
  }
  const par = new Map();
  for (const v of [...(ventes || []), ...ventesDevis]) {
    if (!v?.slug || !cat.has(v.slug)) continue;
    const p = cat.get(v.slug);
    const e = par.get(v.slug) || {
      slug: v.slug, nom: p.name || v.produit, cat: v.categorie || p.category || "", famille: famille(v.categorie || p.category),
      image: (p.overrideImages && p.overrideImages[0]) || (p.baseImages && p.baseImages[0]) || "", total: 0, d30: 0, vendues: {}, enc: {},
    };
    const n = Number(v.qte) || 1;
    e.total += n;
    if (new Date(v.date).getTime() >= j30) e.d30 += n;
    // D'abord l'identifiant exact de la variante (réglages de la ligne), sinon le texte (anciennes commandes).
    const row = v.variantId ? rows.find((r) => r.productSlug === v.slug && r.variantId === v.variantId) : null;
    const k = row ? row.variantTitle : (v.variante || "—");
    e.vendues[k] = (e.vendues[k] || 0) + n;
    if (STATUTS_EN_COURS.has(v.statut || "")) e.enc[k] = (e.enc[k] || 0) + n;
    par.set(v.slug, e);
  }
  const liste = [];
  for (const e of par.values()) {
    if (!e.image) continue;
    const stock = rows.filter((r) => r.productSlug === e.slug).map((r) => ({ t: r.variantTitle, s: r.stock, id: r.variantId, sid: r.stockId || r.variantId }));
    const suivi = e.cat !== "verres" && stock.some((x) => x.s != null);
    // ventes rangées sous le vrai modèle quand le libellé contient le nom du modèle (marque-pages en boîte)
    if (suivi) {
      const titres = stock.map((x) => x.t).filter(Boolean);
      for (const tab of ["vendues", "enc"]) {
        const neuf = {};
        for (const [k, n] of Object.entries(e[tab])) {
          const m = modelesDans(k, titres);
          if (m) for (const t of m) neuf[t] = (neuf[t] || 0) + n; else neuf[k] = (neuf[k] || 0) + n;
        }
        e[tab] = neuf;
      }
    }
    const couleurs = Object.entries(e.vendues).sort((a, b) => b[1] - a[1]).map(([t, n]) => {
      const st = stock.find((x) => memeVariante(x.t, t));
      const s = st ? st.s : null;
      const enc = e.enc[t] || 0;
      const stockSuivi = suivi && s != null ? s : null;
      return { t, n, enc, id: st ? st.id : null, sid: st ? st.sid : null, stock: stockSuivi, bas: suivi && s != null && s <= SEUIL };
    });
    const autres = suivi ? stock.filter((x) => x.s != null && !Object.keys(e.vendues).some((t) => memeVariante(x.t, t))) : [];
    const enCours = couleurs.reduce((t, c) => t + c.enc, 0);
    liste.push({ ...e, couleurs, autres, enCours, alerte: couleurs.some((c) => c.bas) });
  }
  // « Dans l'atelier » = stock + TOUT ce qui est en cours sur la même pièce (blocs de cristal communs au vertical, à
  // l'horizontal et au déjà gravé ; devis compris). encCommun sert aussi au calcul du stock quand on corrige.
  const encParStock = { ...devisCommun };
  for (const x of liste) for (const c of x.couleurs) if (c.sid && c.enc) encParStock[c.sid] = (encParStock[c.sid] || 0) + c.enc;
  for (const x of liste) for (const c of x.couleurs) {
    const commun = c.stock != null ? Math.max(c.enc, encParStock[c.sid] || 0) : c.enc;
    c.encCommun = commun; c.encAutres = commun - c.enc;
    c.atelier = c.stock != null ? c.stock + commun : null;
  }
  liste.sort((a, b) => b.total - a.total || b.d30 - a.d30);
  const enCoursDevisCommun = Object.values(devisCommun).reduce((t, n) => t + n, 0);
  return { produits: liste, aRecommander: liste.filter((x) => x.alerte).length, ventes: liste.reduce((t, x) => t + x.total, 0), enCours: liste.reduce((t, x) => t + x.enCours, 0) + enCoursDevisCommun };
}
