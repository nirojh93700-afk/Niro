// Côtés à graver (face / fond) et réglages de gravure d'un article — sortis de la page
// Atelier le 03/12/2026 pour servir aussi à Gestion › Commandes › « Par produit » (zip).
import { getProductBySlug } from "@/lib/products";
import { imageDesign } from "@/lib/modeles";
import { aEmplacement, cotesDeLArticle } from "@/lib/apercuCote";

export const isUrl = (s) => typeof s === "string" && (s.startsWith("/") || s.startsWith("http") || s.startsWith("data:"));

// Reconstitue l'image du design choisi depuis les réglages enregistrés
// (ex. « Je t'aime papa » → /produits/fp-jetaime-dark.png), même si la capture
// n'a pas eu lieu à la commande.
export function designFromSpec(item) {
  if (item.modeleTemplate && item.modele && item.modele.layout) {
    const d = imageDesign(item.modeleTemplate, item.modele.layout);
    if (d) return d.dark;
  }
  return null;
}

// Réglages de gravure (zone réelle en mm) pour un côté donné.
export function sideConfig(item, side) {
  const p = getProductBySlug(item.slug);
  if (!p) return null;
  const cfg = side === "fond" ? p.engraveFond : p.engrave;
  if (!cfg || !cfg.box) return null;
  // Design image (Jack Daniel's…) d'une commande d'avant le 05/11/2026 : les images enregistrées montraient
  // le mauvais modèle (0SJAY2KK) → on repart du design choisi, le prénom / la date sont dans le tableau.
  const ancienDesign = side !== "fond" && !item.designCapture && Boolean(designFromSpec(item));
  const rawSrc = ancienDesign ? null : side === "fond" ? item.artworkImageFond : item.artworkImage;
  const rawPrev = ancienDesign ? null : side === "fond" ? item.previewImageFond : item.previewImage;
  // Source pour le fichier à graver : l'artwork enregistré, sinon le design
  // reconstitué, sinon la photo du client (face uniquement).
  const derived = side === "fond" ? null : (designFromSpec(item) || (isUrl(item.photoSrc) ? item.photoSrc : null));
  const src = (isUrl(rawSrc) ? rawSrc : null) || derived;
  const preview = (isUrl(rawPrev) ? rawPrev : null) || src;
  return {
    box: cfg.box,
    widthMm: cfg.widthMm || 60,
    heightMm: cfg.heightMm || cfg.widthMm || 60,
    src: src || null,
    preview: preview || null,
  };
}

// Quels côtés montrer pour un article (face / fond).
export function sidesOf(item) {
  // Verre face / fond / les deux (whisky, cocktail) : les côtés CHOISIS par la cliente.
  if (aEmplacement(getProductBySlug(item.slug)) && !item.modele) return cotesDeLArticle(item);
  const s = [];
  if (item.previewImage || item.artworkImage || item.emplacement !== "fond") s.push("face");
  if (item.previewImageFond || item.artworkImageFond || item.emplacement === "fond" || item.deuxEmplacement) {
    if (!s.includes("fond")) s.push("fond");
  }
  return s.length ? s : ["face"];
}
