// =============================================================================
// PRODUIT COMMANDÉ EN DÉTAIL (13/10/2026, gérant : « dans la fiche de gravure je veux les produits en
// détail… comment tu veux que je sache si le verre de vin fait quelle centilitres… tout le site, il faut
// que ça soit bien détaillé dans l'admin »).
// Le verre à vin a deux tailles (36 / 47 cl) aux MÊMES titres (« À l'unité », « Lot de 2 »…) : le titre
// seul ne dit pas la taille. On retrouve la variante exacte, dans l'ordre :
//   1. l'identifiant de variante enregistré avec la commande (commandes depuis le 13/10/2026) ;
//   2. les lignes de stock décomptées au paiement (métadonnée Stripe `stock` de la commande) ;
//   3. le titre, s'il ne désigne qu'une seule variante.
// Si rien ne tranche, on le DIT (« taille non enregistrée ») au lieu d'afficher un titre trompeur.
// =============================================================================
import { photoCouleurGestion } from "./photosCouleurGestion.js";
import { getProductBySlug } from "@/lib/products";
import { engravingExtra, libelleSupplements } from "./engravingPrice.js";
import { apparierSpec } from "./orderSpec.js";

export function tailleDe(product, variant) {
  if (!variant?.taille) return "";
  return product?.tailles?.options?.find((o) => o.id === variant.taille)?.title || `${variant.taille} cl`;
}

function stockIdsCommande(order) {
  try { return (JSON.parse(order?.stock || "[]") || []).map((x) => String(x[0])); } catch { return []; }
}

export function varianteCommandee(order, slug, { variantId, variantTitle } = {}) {
  const product = getProductBySlug(slug);
  if (!product) return { product: null, variant: null, cands: [] };
  const vs = product.variants || [];
  if (variantId) {
    const v = vs.find((x) => x.id === variantId);
    if (v) return { product, variant: v, cands: [v] };
  }
  const titre = String(variantTitle || "").trim();
  let cands = titre ? vs.filter((v) => v.title === titre) : [];
  if (!cands.length && titre) cands = vs.filter((v) => v.title && titre.startsWith(v.title));
  if (!cands.length && vs.length === 1) cands = vs;
  const payes = stockIdsCommande(order);
  const parPaiement = cands.filter((v) => payes.includes(v.stockId || v.id) || payes.includes(v.id));
  if (parPaiement.length === 1) return { product, variant: parPaiement[0], cands };
  if (cands.length === 1) return { product, variant: cands[0], cands };
  return { product, variant: null, cands };
}

// Libellé complet de la variante : « 47 cl · Lot de 2 », ou une alerte si la taille ne peut pas être retrouvée.
export function detailVariante(order, slug, opts = {}) {
  const { product, variant, cands } = varianteCommandee(order, slug, opts);
  const titre = String(opts.variantTitle || "").trim();
  if (variant) {
    const t = tailleDe(product, variant);
    // Dimension de la pièce (puzzles…) écrite à côté de l'option (gérant, 26/11/2026 : « tout doit être en détail »).
    const dim = variant.dimension || product?.dimension || "";
    const base = [t, variant.title].filter(Boolean).join(" · ");
    return { texte: [base, dim && !base.includes(dim) ? dim : ""].filter(Boolean).join(" · "), variantId: variant.id, incertain: false };
  }
  const tailles = [...new Set((cands || []).map((v) => tailleDe(product, v)).filter(Boolean))];
  if (tailles.length > 1) {
    return { texte: `${titre} — ⚠️ taille non enregistrée (${tailles.join(" ou ")}) : à vérifier avec la cliente`, variantId: null, incertain: true };
  }
  return { texte: titre, variantId: null, incertain: false };
}

// Photo à montrer pour une ligne de commande : celle de l'option (couleur) commandée.
// `autreCouleur` = le bijou a plusieurs couleurs mais AUCUNE photo pour celle commandée : la photo du
// produit peut montrer une autre couleur, il faut le dire en rouge à côté (gérant, 27/11/2026 : « je veux
// plus cette erreur dans aucune des commandes, j'ai perdu un bracelet »).
export function photoCommandee(order, slug, titreOption) {
  const trouve = varianteCommandee(order, slug, { variantTitle: titreOption });
  const product = trouve.product;
  if (!product) return { image: "", autreCouleur: false, couleur: "" };
  const cle = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const vs = product.variants || [];
  let variant = trouve.variant;
  // Fiches à part (carnet…) : le détail écrit « Couleur Marron · Couverture », pas le titre seul de l'option.
  if (!variant) {
    const texte = ` ${cle(titreOption)} `;
    const dans = vs.filter((v) => v.title && texte.includes(` ${cle(v.title)} `));
    if (dans.length === 1) variant = dans[0];
  }
  if (variant?.image) return { image: variant.image, autreCouleur: false, couleur: variant.title || "" };
  const couleur = variant?.title || String(titreOption || "").trim();
  // Photo de la couleur gardée pour Gestion seulement (29/11/2026), jamais montrée aux clients.
  const pg = photoCouleurGestion(slug, couleur) || photoCouleurGestion(slug, titreOption);
  if (pg) return { image: pg, autreCouleur: false, couleur };
  // La première photo du produit porte parfois le nom de la couleur (« …_dore.jpg ») : alors elle est juste.
  const mot = cle(couleur).split(" ")[0] || "";
  const fichier = cle(String(product.images?.[0] || "").split("/").pop());
  const memeCouleur = mot.length >= 4 && fichier.split(" ").includes(mot);
  const aCouleurs = vs.length > 1 && (product.category === "bijoux" || vs.some((v) => v.image));
  return { image: "", autreCouleur: aCouleurs && !memeCouleur, couleur };
}

// Options (couleurs) d'un produit pour lesquelles Gestion n'a AUCUNE photo juste à montrer.
// Sert à la surveillance du catalogue et au test `npm run test-photo-couleur`.
export function couleursSansPhoto(product) {
  if (!product?.slug) return [];
  return (product.variants || []).filter((v) => v?.title && photoCommandee(null, product.slug, v.title).autreCouleur).map((v) => v.title);
}

// Ajoute `variantDetail` (+ `variantId` quand il manque) aux réglages ET aux lignes d'une commande,
// pour que tous les écrans de Gestion affichent le produit exact sans recalculer.
export function detaillerCommande(order) {
  if (!order || typeof order !== "object") return order;
  const spec = Array.isArray(order.spec) ? order.spec.map((s) => {
    if (!s || !s.slug) return s;
    const d = detailVariante(order, s.slug, { variantId: s.variantId, variantTitle: s.variantTitle });
    return { ...s, variantDetail: d.texte || s.variantTitle || "", variantId: s.variantId || d.variantId || undefined, tailleIncertaine: d.incertain || undefined };
  }) : order.spec;
  const specParLigne = (() => { try { return apparierSpec(order.items, order.spec); } catch { return []; } })();
  const items = Array.isArray(order.items) ? order.items.map((it0, idx) => {
    const it = corrigerSupplements(it0, specParLigne[idx]);
    if (!it?.slug) return it;
    const premier = String(it.details || "").split(" — ")[0].trim();
    const d = detailVariante(order, it.slug, { variantTitle: premier });
    // Photo de la COULEUR commandée (27/11/2026, 0KCDY9UA : bracelet « Argenté · cœur » montré avec la photo
    // dorée ; la ligne enregistrée au paiement porte la première photo du produit, pas celle de l'option).
    const ph = photoCommandee(order, it.slug, premier);
    let suite = ph.image && ph.image !== it.image ? { ...it, image: ph.image, imageProduit: it.image } : it;
    if (ph.autreCouleur) suite = { ...suite, photoAutreCouleur: ph.couleur || premier || true };
    // Identifiant exact de la variante (01/12/2026) : celui des réglages de la ligne, sinon celui retrouvé par le texte.
    const vid = it.variantId || specParLigne[idx]?.variantId || d.variantId;
    if (vid && !suite.variantId) suite = { ...suite, variantId: vid };
    return d.texte && d.texte !== premier ? { ...suite, variantDetail: d.texte } : suite;
  }) : order.items;
  return { ...order, spec, items };
}

// Commandes passées AVANT le 01/12/2026 : la ligne enregistrée au paiement disait « 0 gravure(s) en plus (+24.90 €) »
// pour des options (socle LED, texte…). On réécrit ce morceau, option par option, à partir des réglages de la
// commande ; si on ne retrouve pas le même montant, on écrit simplement « Options (+X €) ». Rien n'est modifié en base.
const RE_SUPPL = /(\d+) gravure\(s\) en plus \(\+([\d.,]+) €\)/;
function corrigerSupplements(it, spec) {
  const det = String(it?.details || "");
  const m = det.match(RE_SUPPL);
  if (!m) return it;
  const montant = Number(String(m[2]).replace(",", "."));
  let texte = "";
  try {
    const p = it.slug ? getProductBySlug(it.slug) : null;
    const fv = spec?.fields;
    if (p && fv && typeof fv === "object") {
      const e = engravingExtra(p, fv, spec.variantId || null);
      if (Math.abs((Number(e.amount) || 0) - montant) < 0.01) texte = libelleSupplements(e);
    }
  } catch { texte = ""; }
  if (!texte) texte = Number(m[1]) > 0 ? `${m[1]} gravure(s) en plus (+${montant.toFixed(2).replace(".", ",")} €)` : `Options (+${montant.toFixed(2).replace(".", ",")} €)`;
  return { ...it, details: det.replace(RE_SUPPL, texte) };
}
