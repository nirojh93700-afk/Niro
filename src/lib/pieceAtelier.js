// =============================================================================
// LA PIÈCE À PRENDRE DANS LE STOCK POUR GRAVER UN ARTICLE (14/11/2026)
// -----------------------------------------------------------------------------
// Gérant, commande d'un verre à whisky Fête des pères : « c'est marqué où quel verre utiliser,
// quels centilitres ? Je cherche partout… je veux une case avec tout le détail, le verre, la commande ».
// Pur (pas de JSX) : le vrai verre (modèle du fournisseur, contenance, mesures), le nombre de pièces
// à graver (lot × quantité) et l'endroit. Les références fournisseur ne s'écrivent QUE dans Gestion.
// =============================================================================
import { getProductBySlug } from "@/lib/products";
import { emplacementDe, aEmplacement } from "@/lib/apercuCote";
import { getProductInfo } from "@/lib/productInfo";

const WHISKY = { nom: "Verre à whisky 30 cl", ref: "Tumbler Lario 30 cl (Metro)", mesures: "Ø 7,9 × H 9,3 cm, fond épais, paroi lisse" };

// slug → pièce ; une fonction quand la taille choisie change le verre.
const PIECES = {
  "verre-a-whisky-grave": (t) => (t === "20"
    ? { nom: "Verre à whisky 20 cl", ref: "Tumbler Lario 20 cl (Metro, réf. AAA0045442429)", mesures: "Ø 7 × H 8,35 cm, fond épais" }
    : WHISKY),
  "verre-a-whisky-fete-des-peres": () => WHISKY,
  "verre-a-cocktail-grave": (t) => (t === "33"
    ? { nom: "Verre à cocktail 33 cl", ref: "Verre à cocktail long drink Lario 33 cl (Metro, réf. AAA0000023243)", mesures: "Ø 6,3 × H 15,7 cm, grand verre haut" }
    : { nom: "Verre à cocktail 17 cl", ref: "Verre à cocktail Lario 17 cl (Metro)", mesures: "forme haute, Ø 5,2 × H 12,5 cm" }),
  "verre-a-vin-grave": (t) => (t === "47"
    ? { nom: "Verre à vin 47 cl", ref: "Chef & Sommelier Cabernet Vins Jeunes 47 cl (Metro)", mesures: "Ø 9,8 × H 22,1 cm, coupe ronde" }
    : { nom: "Verre à vin 36 cl", ref: "Verre à vin Montese 36 cl, cristal (Metro)", mesures: "Ø 8,2 × H 22 cm, coupe tulipe" }),
  "verre-a-shot-grave": () => ({ nom: "Verre à shot 3,4 cl", ref: "Verre à liqueur 3,4 cl (Metro Professional)", mesures: "Ø 4,5 × H 7 cm, fond lourd" }),
  "flute-a-champagne-gravee": () => ({ nom: "Flûte à champagne 21 cl", ref: "Flûte Pinomaro 21 cl (Metro)", mesures: "Ø 6,3 × H 21,4 cm" }),
  "verre-tumbler-cristal-grave": (t) => (t === "39"
    ? { nom: "Grand tumbler 39 cl", ref: "Montese High Tumbler 39 cl, cristal (Metro)", mesures: "Ø 7 × H 14,4 cm" }
    : { nom: "Tumbler 37 cl", ref: "Montese Tumbler 37 cl, cristal (Metro)", mesures: "Ø 8,5 × H 10 cm, évasé" }),
  "carafe-a-whisky-gravee": () => ({ nom: "Carafe à whisky", ref: "Carafe en verre taillé, bouchon à facettes, base étoilée", mesures: "" }),
};

/** « Taille & Matériaux » de la fiche produit, sur une ligne (sans le titre ni les tirets). */
export function tailleMateriaux(slug) {
  const m = String(getProductInfo(slug)?.material || "");
  const lignes = m.split("\n").map((l) => l.replace(/^\s*[-•]\s*/, "").trim())
    .filter((l) => l && !/^taille\s*&\s*mat/i.test(l));
  const t = lignes.join(" · ");
  return t.length > 420 ? `${t.slice(0, 417)}…` : t;
}

/** Nombre de pièces dans une option « Lot de N » (1 sinon). */
export function piecesParOption(titre) {
  const m = String(titre || "").match(/lot\s+de\s+(\d+)/i);
  return m ? Number(m[1]) : 1;
}

/**
 * item : réglages d'un article (spec) ; quantite : nombre d'options commandées (ligne de commande).
 * → { produit, option, nom, ref, mesures, couleur, nb, endroit } ou null.
 */
export function pieceAUtiliser(item, quantite = 1) {
  if (!item) return null;
  const p = getProductBySlug(item.slug);
  const v = (p?.variants || []).find((x) => x.id === item.variantId) || null;
  const titre = item.variantTitle || v?.title || "";
  const taille = v?.taille ? String(v.taille) : (String(item.variantDetail || "").match(/(\d+)\s*cl/) || [])[1] || "";
  const piece = PIECES[item.slug] ? PIECES[item.slug](taille) : null;
  // Un verre d'un lot « chacun différent » : une seule pièce à graver.
  const nb = item.verre ? 1 : piecesParOption(titre) * Math.max(1, Number(quantite) || 1);
  let endroit = "";
  if (aEmplacement(p)) {
    const e = emplacementDe(item);
    endroit = e === "deux" ? "Face avant ET fond du verre" : e === "fond" ? "Au fond du verre" : "Face avant";
  } else if (item.emplacement === "fond") endroit = "Au fond du verre";
  // Gobelet, bijou en couleurs… : la couleur commandée est l'option elle-même.
  const couleur = p?.gobeletParcours || p?.category === "bijoux" ? titre : "";
  return {
    produit: item.name || p?.name || item.slug,
    option: item.variantDetail || titre,
    nom: piece?.nom || "",
    ref: piece?.ref || "",
    // Pas de pièce décrite ici (bijou, puzzle, bois…) : les lignes « Taille & Matériaux » de la fiche (26/11/2026).
    mesures: piece?.mesures || tailleMateriaux(item.slug),
    couleur,
    nb,
    endroit,
  };
}
