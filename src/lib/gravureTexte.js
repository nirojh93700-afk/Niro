// Les textes à graver d'une pièce, SANS affichage (sorti de engravingSheet.js le 08/12/2026 pour que la fiche papier
// soit testable hors du navigateur : `npm run test-fiche-papier`). engravingSheet.js les ré-exporte.
import { getProductBySlug } from "@/lib/products";
import { texteAvecDecor } from "@/lib/decorTexte";
import { getFontLabel } from "@/lib/fonts";

// Champ affiché à la cliente pour cette commande (même règles que la fiche :
// « afficher si tel choix » et « seulement pour telle option »).
export function champVisible(f, champs, variantTitle) {
  if (f.showIfField && String(champs[f.showIfField] || "") !== String(f.showIfValue)) return false;
  if (f.variantContains && !String(variantTitle || "").includes(f.variantContains)) return false;
  return true;
}
export const estTexte = (f) => !f.type || f.type === "text" || f.type === "textarea";

/** Police à graver pour cet article : { label, defaut } ou null.
 *  Un texte saisi sans police choisie = Playfair, la police que la fiche
 *  montre déjà sélectionnée et que l'aperçu utilise (commande 0ZH3LP9M du
 *  11/10/2026 : « Eloïm » arrivé sans police). Un MODÈLE décoré n'en a pas :
 *  le nom se grave dans l'écriture du modèle. */
export function policeDeGravure(item) {
  const produit = getProductBySlug(item?.slug);
  const champs = item?.fields || {};
  const vus = (produit?.personalizationFields || []).filter((f) => champVisible(f, champs, item?.variantTitle));
  const fonte = vus.find((f) => f.type === "font");
  if (!fonte) return null;
  const choisie = String(champs[fonte.key] || "").trim();
  const aDuTexte = vus.some((f) => estTexte(f) && String(champs[f.key] || "").trim());
  if (!aDuTexte || champs.mode === "modele") return null;
  if (produit?.gobeletParcours && !String(champs.police || "").trim()) return null; // gobelet : écriture seulement pour un texte
  if (choisie) return { label: getFontLabel(choisie) || choisie, defaut: false };
  return { label: getFontLabel("playfair"), defaut: true };
}

/** Fiche papier lisible (03/12/2026) : les TEXTES à graver (en grand) séparés des CHOIX (en petit).
 *  Les choix « mode » (photo / modèle) et « emplacement » sont déjà dits ailleurs sur la fiche. */
export function gravurePapier(item) {
  const produit = getProductBySlug(item?.slug);
  const champs = item?.fields || {};
  const grand = [];
  const petit = [];
  for (const f of produit?.personalizationFields || []) {
    if (!champVisible(f, champs, item?.variantTitle)) continue;
    if (f.type === "font" || f.type === "note" || f.type === "photo") continue;
    if (["mode", "emplacement", "photo", "photoFond", "tradOk"].includes(f.key)) continue;
    const brut = champs[f.key];
    if (typeof brut !== "string" || !brut.trim()) continue;
    const face = String(f.label || f.key).replace(/^Gravure\s*[—-]\s*/i, "").replace(/,?\s*\+\s*[\d.,]+\s*€/gi, "").replace(/\s*\(\s*\)/g, "").replace(/\s*\(texte inclus\)/gi, "").replace(/\s*\?\s*$/, "").trim();
    if (estTexte(f)) { grand.push({ face, texte: texteAvecDecor(f.key, brut.trim(), champs) }); continue; }
    if (f.key === "decor" || /^decor/i.test(f.key)) continue; // le décor est déjà autour du texte (★ texte ★)
    let texte = brut.trim();
    if (f.type === "select") texte = (f.options || []).find((o) => o.value === texte)?.label || texte;
    else if (f.type === "stylepicker") texte = `dessin n° ${texte}`;
    petit.push(`${face} : ${texte}`);
  }
  return { grand, petit };
}

