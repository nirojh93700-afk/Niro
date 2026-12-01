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
const SUIVI_HORS_FAMILLE = new Set(["carnet-a5-grave", "piece-ronde-laiton"]);
const FAM = { bijoux: "Bijoux", verres: "Verres", cristal: "Cristal" };
export const famille = (c) => FAM[c] || "Autres";

const memeVariante = (stockTitre, vendue) => stockTitre === vendue || String(stockTitre).split(" — ")[0] === String(vendue).split(" ·")[0];

/**
 * @param {Array} ventes  lignes de /api/admin/ventes-produits ({ slug, produit, categorie, variante, qte, date })
 * @param {{rows:Array, catalog:Array}} produits  réponse de /api/admin/products
 * @param {number} maintenant
 */
export function aRecommander(ventes, produits, maintenant = Date.now()) {
  const j30 = maintenant - 30 * 864e5;
  const cat = new Map((produits?.catalog || []).map((p) => [p.slug, p]));
  const par = new Map();
  for (const v of ventes || []) {
    if (!v?.slug || !cat.has(v.slug)) continue;
    const p = cat.get(v.slug);
    const e = par.get(v.slug) || {
      slug: v.slug, nom: p.name || v.produit, cat: v.categorie || p.category || "", famille: famille(v.categorie || p.category),
      image: (p.overrideImages && p.overrideImages[0]) || (p.baseImages && p.baseImages[0]) || "", total: 0, d30: 0, vendues: {}, enc: {},
    };
    const n = Number(v.qte) || 1;
    e.total += n;
    if (new Date(v.date).getTime() >= j30) e.d30 += n;
    const k = v.variante || "—";
    e.vendues[k] = (e.vendues[k] || 0) + n;
    if (STATUTS_EN_COURS.has(v.statut || "")) e.enc[k] = (e.enc[k] || 0) + n;
    par.set(v.slug, e);
  }
  const liste = [];
  for (const e of par.values()) {
    if (!e.image) continue;
    const stock = (produits?.rows || []).filter((r) => r.productSlug === e.slug).map((r) => ({ t: r.variantTitle, s: r.stock, id: r.variantId }));
    const suivi = e.cat === "bijoux" || e.cat === "cristal" || SUIVI_HORS_FAMILLE.has(e.slug);
    const couleurs = Object.entries(e.vendues).sort((a, b) => b[1] - a[1]).map(([t, n]) => {
      const st = stock.find((x) => memeVariante(x.t, t));
      const s = st ? st.s : null;
      const enc = e.enc[t] || 0;
      const stockSuivi = suivi && s != null ? s : null;
      return { t, n, enc, id: st ? st.id : null, stock: stockSuivi, atelier: stockSuivi != null ? stockSuivi + enc : null, bas: suivi && s != null && s <= SEUIL };
    });
    const autres = suivi ? stock.filter((x) => x.s != null && !Object.keys(e.vendues).some((t) => memeVariante(x.t, t))) : [];
    const enCours = couleurs.reduce((t, c) => t + c.enc, 0);
    liste.push({ ...e, couleurs, autres, enCours, alerte: couleurs.some((c) => c.bas) });
  }
  liste.sort((a, b) => b.total - a.total || b.d30 - a.d30);
  return { produits: liste, aRecommander: liste.filter((x) => x.alerte).length, ventes: liste.reduce((t, x) => t + x.total, 0), enCours: liste.reduce((t, x) => t + x.enCours, 0) };
}
