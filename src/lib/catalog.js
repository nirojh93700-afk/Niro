// =============================================================================
// Catalogue "vivant" — fusionne les produits de base (products.js) avec les
// modifications et ajouts faits depuis l'admin (Netlify Blobs).
// Repli sûr : sans modification, on renvoie exactement les produits de base.
// (Server-only : utilise les Blobs.)
// =============================================================================
import { products as baseProducts } from "./products";
import { appliquerSocles } from "@/lib/socles";
import { roundTo90 } from "./format";
import { resolvePackaging, defaultPackagingFor } from "./packaging";
import {
  getImageOverrides,
  getPromos,
  getProductOverrides,
  getCustomProducts,
  getSettings,
  getStockMap,
  getTaxonomy,
  getVisibilite,
  productSoldOut,
} from "./stock";
import { resolveCategories } from "./taxonomy";
import { estRecent } from "./productDates";
import { sansAncienHebergeur } from "./photosLocales";
import { retiresParGroupe } from "./visibilite";
import { configNoel, noelPourProduit, emballagesNoelPourProduit, champsFicheAvecNoel } from "./fetes";

const EDITABLE = ["name", "tagline", "title", "descriptionHtml", "category", "subcategory", "type", "personalizationLabel", "model3d", "badge"];

export function sansAllegations(html) {
  return String(html || "")
    .replace(/\s*\(qualité chirurgicale\)/gi, "")
    .replace(/acier chirurgical/gi, "acier inoxydable")
    // « Hypoallergénique • Résistant… » (mot en tête d'une liste, 12/11/2026) : le mot part avec son séparateur.
    .replace(/(^|>|[•·]\s*)hypoallergéniques?\s*[•·,;–-]\s*([a-zà-ÿ])?/gi, (m, avant, suite) => avant + (suite ? suite.toUpperCase() : ""))
    .replace(/\s*[•·,;]?\s+hypoallergéniques?(?=\s*([.!<]|$))/gi, "")
    .replace(/\s+hypoallergéniques?/gi, "")
    .replace(/hypoallergéniques?/gi, "");
}

function applyOverride(product, ov, images, promos) {
  const p = { ...product };
  if (ov) {
    for (const f of EDITABLE) {
      if (ov[f] !== undefined && ov[f] !== "") p[f] = ov[f];
    }
    // Mots à risque encore écrits dans une description enregistrée dans Gestion (audit du 05/11) :
    // « hypoallergénique » est une allégation de santé, « chirurgical » n'est pas une norme.
    if (typeof p.descriptionHtml === "string") p.descriptionHtml = sansAllegations(p.descriptionHtml);
    if (ov.badge === "none") p.badge = ""; // "Aucun" choisi dans l'admin → retire le badge du catalogue
    if (ov.hidden !== undefined) p.hidden = Boolean(ov.hidden); // l'admin décide (publier/masquer) — prime TOUJOURS sur le code
    if (product.retire) p.hidden = true; // produit retiré du site sur ordre du gérant : rien dans Gestion ne le republie
    if (ov.featured !== undefined) p.featured = Boolean(ov.featured); // mis en avant sur l'accueil (réglé dans l'admin)
    if (ov.pickup !== undefined) p.pickup = Boolean(ov.pickup); // retrait en main propre possible (réglé dans l'admin)
    if (ov.cost !== undefined && ov.cost !== "") p.cost = Number(ov.cost) || 0; // coût de revient (admin : marge)
    if (ov.lowStockThreshold !== undefined && ov.lowStockThreshold !== "") p.lowStockThreshold = Number(ov.lowStockThreshold); // seuil d'alerte stock
    if (Array.isArray(ov.personalizationFields)) { // champs de gravure réglés dans l'admin
      p.personalizationFields = ov.personalizationFields;
      p.personalizable = ov.personalizationFields.length > 0;
    }
    if (ov.seasonal && typeof ov.seasonal === "object") p.seasonal = ov.seasonal; // édition saisonnière
    if (ov.preview) p.preview = ov.preview; // zone de gravure réglée dans l'admin
    // Liste de variantes modifiée dans l'admin (ajout/suppression d'options).
    // L'admin décide de la LISTE, des titres et des prix. Mais il ne connaît pas
    // les réglages techniques d'une option écrits dans le code — photo (`image`),
    // poids (`weight`, sinon le port d'un lot de 4 retombe sur le poids d'un seul
    // verre), galerie, et l'aperçu de gravure par taille (`engraveImage` /
    // `engrave`, verre à vin 36/47 cl). On les REPREND du code, option par option,
    // par identifiant : sans ça, une simple retouche de prix dans Gestion
    // effaçait tout (constaté le 25/09/2026).
    if (Array.isArray(ov.variants) && ov.variants.length) {
      const duCode = new Map((p.variants || []).map((v) => [v.id, v]));
      p.variants = ov.variants
        .filter((v) => v && v.id && v.title && typeof v.price === "number")
        .map((v) => ({
          ...(duCode.get(v.id) || {}),
          id: v.id, title: v.title, price: v.price,
          ...(v.stockId ? { stockId: v.stockId } : {}),
        }));
    }
    if (ov.prices) {
      p.variants = p.variants.map((v) =>
        typeof ov.prices[v.id] === "number" ? { ...v, price: ov.prices[v.id] } : v
      );
    }
  }
  // Photos ajoutées depuis l'admin (sauf si le produit verrouille ses images)
  if (!p.lockImages && images[p.slug]?.length) p.images = images[p.slug];
  // Prix promo (sur la 1re variante, pour l'affichage en vignette)
  const sale = promos[p.variants?.[0]?.id];
  if (typeof sale === "number") p.salePrice = sale;
  return p;
}

// Produit en édition saisonnière à masquer hors période ? (récurrence annuelle, sur MM-JJ)
function outOfSeason(p) {
  const s = p.seasonal;
  if (!s || !s.hideOutOfSeason || !s.start || !s.end) return false;
  const today = new Date().toISOString().slice(5, 10); // MM-JJ
  const start = String(s.start).slice(5, 10);
  const end = String(s.end).slice(5, 10);
  if (start <= end) return !(today >= start && today <= end);
  return !(today >= start || today <= end); // période à cheval sur le Nouvel An
}

// Remise permanente −10 % sur les bijoux. Le prix d'origine (barré) est arrondi
// pour finir en ,90 ; la cliente paie 10 % de moins (badge −10 % pile).
// Ex. prix catalogue 24,90 € → barré 22,90 € → payé 20,61 €.
// Pour arrêter la remise, supprimer ce bloc et l'appel à applyBijouxSale ci-dessous.
const BIJOUX_SALE = 0.1; // 10 %
function applyBijouxSale(p) {
  if (p.category !== "bijoux" || !Array.isArray(p.variants)) return p;
  const variants = p.variants.map((v) => {
    const barre = roundTo90(v.price * (1 - BIJOUX_SALE)); // prix d'origine barré, fini en ,90
    const paid = Math.round(barre * (1 - BIJOUX_SALE) * 100) / 100; // −10 % appliqué
    return { ...v, price: paid, compareAt: barre };
  });
  // La remise −10 % remplace toute ancienne remise rapide (ex. −20 %) sur les bijoux.
  const { salePrice, ...rest } = p;
  return { ...rest, variants };
}

// Ensemble des ids de variantes "bijoux" (pour neutraliser toute ancienne remise
// rapide : la remise des bijoux est désormais la remise permanente ci-dessus).
async function getBijouxVariantIds() {
  const custom = await getCustomProducts().catch(() => []);
  const ids = new Set();
  for (const p of [...baseProducts, ...(custom || [])]) {
    if (p.category === "bijoux") for (const v of p.variants || []) ids.add(v.id);
  }
  return ids;
}

// Retire les promos (remise rapide) qui visent des variantes bijoux : sur les
// bijoux, seule la remise permanente −10 % s'applique.
export async function stripBijouxPromos(promos) {
  const ids = await getBijouxVariantIds();
  const out = {};
  for (const k of Object.keys(promos || {})) if (!ids.has(k)) out[k] = promos[k];
  return sansAncienHebergeur(out);
}

// Renvoie TOUT le catalogue public fusionné (sans les produits masqués).
export async function getCatalog() {
  const [images, promos, overrides, custom, settings, stock, taxonomy, visibilite] = await Promise.all([
    getImageOverrides(),
    getPromos(),
    getProductOverrides(),
    getCustomProducts(),
    getSettings().catch(() => ({})),
    getStockMap().catch(() => ({})),
    getTaxonomy().catch(() => ({})),
    getVisibilite().catch(() => ({})),
  ]);
  const refMarkup = Number(settings?.refMarkup) || 0;
  // Emballages : affichés UNIQUEMENT si l'interrupteur maître est activé.
  const pkgLive = settings?.packagingLive === true;
  const pkgLib = settings?.packaging;
  const pkgAssign = settings?.productPackaging || {};
  // 🎄 Noël (Gestion → Fêtes) : éteint = rien n'est ajouté, les fiches restent celles d'aujourd'hui.
  const noelCfg = configNoel(settings);
  // SÉCURITÉ — une catégorie qui n'existe pas rendrait le produit INVISIBLE dans
  // la boutique (il tomberait dans un rayon inexistant). C'est ce qui est arrivé
  // aux clés USB : leur catégorie avait été remplacée par leur sous-catégorie
  // (« cles-usb »), et elles n'apparaissaient plus nulle part. On revient donc
  // à la catégorie d'origine du produit dès qu'une catégorie inconnue est lue.
  const categoriesConnues = new Set(resolveCategories(taxonomy).map((c) => c.slug));
  const categorieSure = (produitAffiche, produitDuCode) => {
    const cat = produitAffiche.category;
    if (!cat || categoriesConnues.has(cat)) return produitAffiche;
    const secours = produitDuCode?.category;
    if (secours && categoriesConnues.has(secours)) {
      return { ...produitAffiche, category: secours, subcategory: produitAffiche.subcategory || cat };
    }
    return produitAffiche;
  };

  const base = baseProducts.map((p) => categorieSure(applyBijouxSale(applyOverride(p, overrides[p.slug], images, promos)), p));
  const customApplied = (custom || []).map((p) => applyBijouxSale(applyOverride(p, overrides[p.slug], images, promos)));
  // Catégories / rayons masqués dans Gestion → Visibilité sur le site : tous leurs produits sortent du site.
  const parGroupe = retiresParGroupe([...base, ...customApplied], visibilite);
  // Produit de fête (`fete: "noel"`) : visible seulement quand la fête est allumée dans Gestion → Fêtes.
  const feteEteinte = (p) => p.fete === "noel" && !noelCfg.on;
  const all = [...base, ...customApplied].filter((p) => !p.hidden && !parGroupe.has(p.slug) && !outOfSeason(p) && !feteEteinte(p));
  // Rupture de stock automatique : true si toutes les variantes suivies sont à 0.
  return all.map((p0) => {
    // Socles lumineux : dès qu'un ancien socle est à 0 en stock, la fiche vend le nouveau modèle (stock, photo, texte).
    const p = appliquerSocles(p0, stock);
    // Correction auto : un bijou sans attribution explicite reçoit son emballage
    // par défaut selon son type (impossible d'oublier le packaging d'un bijou).
    const assign = pkgAssign[p.slug] || defaultPackagingFor(p);
    const packaging = pkgLive ? resolvePackaging(assign, pkgLib) : null;
    // Étiquette « Nouveau » automatique : elle s'éteint toute seule 30 jours
    // après l'ajout du produit (dates dans productDates.js). Les autres
    // étiquettes (Promo, etc.) ne sont pas touchées.
    const badge = p.badge === "Nouveau" && !estRecent(p.slug) ? "" : p.badge;
    const noel = noelPourProduit(p, noelCfg);
    const packagingNoel = packaging ? emballagesNoelPourProduit(p, noelCfg) : null;
    return {
      ...p,
      badge,
      ...(refMarkup > 0 ? { refMarkup } : {}),
      ...(packaging ? { packaging } : {}),
      ...(noel ? { noel, personalizationFields: champsFicheAvecNoel(p.personalizationFields, noel) } : {}),
      ...(packagingNoel ? { packagingNoel } : {}),
      soldOut: productSoldOut(p, stock),
    };
  });
}

// Renvoie aussi les produits masqués (pour l'admin).
export async function getCatalogAdmin() {
  const [images, promos, overrides, custom, visibilite] = await Promise.all([
    getImageOverrides(),
    getPromos(),
    getProductOverrides(),
    getCustomProducts(),
    getVisibilite().catch(() => ({})),
  ]);
  const base = baseProducts.map((p) => ({ ...applyOverride(p, overrides[p.slug], images, promos), custom: false }));
  const customApplied = (custom || []).map((p) => ({ ...applyOverride(p, overrides[p.slug], images, promos), custom: true }));
  const all = [...base, ...customApplied];
  // `hidden` = masqué seul ; `masqueGroupe` = retiré par sa catégorie ou son rayon (Visibilité sur le site).
  const parGroupe = retiresParGroupe(all, visibilite);
  return all.map((p) => (parGroupe.has(p.slug) ? { ...p, masqueGroupe: parGroupe.get(p.slug) } : p));
}

export async function getCatalogBySlug(slug) {
  const all = await getCatalog();
  return all.find((p) => p.slug === slug) || null;
}

export function priceFrom(product) {
  if (!product?.variants?.length) return 0;
  return Math.min(...product.variants.map((v) => v.price));
}

// Prix que la fiche affiche à l'ouverture : la PREMIÈRE option (celle que la fiche
// sélectionne d'office ; pour un produit à tailles, la 1re option de la 1re taille).
// C'est ce prix qui part à Google (données structurées + flux Shopping) : Merchant
// Center compare le prix envoyé au prix lu sur la page (audit du 05/11/2026 :
// 8 fiches s'ouvraient plus cher que le prix « à partir de » envoyé à Google).
export function prixOuverture(product) {
  const vs = product?.variants || [];
  if (!vs.length) return 0;
  // Fiche qui s'ouvre sur une autre option que la première (créateur musique) : même prix que la fiche.
  const vo = product?.varianteOuverture && vs.find((x) => x.id === product.varianteOuverture);
  const t0 = product?.tailles?.options?.[0]?.id;
  const v = vo || (t0 && vs.find((x) => x.taille === t0)) || vs[0];
  return Number(v.price) || priceFrom(product);
}
