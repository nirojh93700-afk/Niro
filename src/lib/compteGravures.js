// Combien de choses à graver, par article d'une commande (récap en haut de la fiche commande).
// Lit les consignes de l'atelier (consignesGravure) : un texte, une photo, un dessin, un modèle,
// une lettre, un motif choisi = 1 gravure. Les réglages (police, sens, emplacement) ne comptent pas.
import { consignesGravure } from "@/lib/consignesGravure";

const QUOI = /photo|logo|dessin|motif|mod[eè]le|lettre|image|cadre|initiale|pr[ée]nom|date|texte|message|nom|n°/i;
const REGLAGE = /^(police|écriture|sens|emplacement|langue|th[eè]me|coffret|emballage|couleur|taille|format|forme|o[uù] placer|place du|placer|d[ée]cor|texte tap[ée])/i;

function elementsDe(lignes, face) {
  const out = [];
  for (const l of lignes || []) {
    const v = String(l.v ?? "").trim();
    if (!v || /^aucun/i.test(v)) continue;
    if (REGLAGE.test(String(l.k || ""))) continue;
    if (l.texte || l.img || QUOI.test(String(l.k || ""))) out.push({ face, quoi: String(l.k || "").split(" · ")[0], valeur: v, texte: Boolean(l.texte) });
  }
  return out;
}

export function compteGravures(item) {
  let c;
  try { c = consignesGravure(item); } catch { return { n: 0, faces: [], elements: [] }; }
  const elements = [];
  for (const g of c.general || []) if (/^mod[eè]le/i.test(g.k)) elements.push({ face: "", quoi: g.k, valeur: g.v, texte: false });
  for (const f of c.faces || []) elements.push(...elementsDe(f.lignes, f.nom));
  elements.push(...elementsDe(c.autres, ""));
  // Photo envoyée par la cliente (cristal, verre, porte-clés…) : une gravure, si les consignes ne l'ont pas déjà.
  const ch = item?.fields || {};
  if (!elements.some((e) => /photo|logo/i.test(e.quoi))) {
    if (ch.photo || item?.photoSrc) elements.unshift({ face: ch.photoFond ? "Face avant" : "", quoi: "Photo", valeur: "envoyée par la cliente", texte: false });
    if (ch.photoFond) elements.push({ face: "Fond du verre", quoi: "Photo", valeur: "envoyée par la cliente", texte: false });
  }
  const faces = [...new Set(elements.map((e) => e.face).filter(Boolean))];
  return { n: elements.length, faces, elements };
}

/** Nombre de pièces physiques d'une ligne (Lot de 4 × 2 = 8). */
export function piecesDeLigne(ligne, spec) {
  const q = Number(ligne?.quantity) || 1;
  const m = String(spec?.variantTitle || ligne?.details || "").match(/lot de (\d+)/i)
    // Ligne de devis « 4 verres à whisky… » = 4 pièces (04/12/2026, 12S1VBFS).
    || (!spec ? String(ligne?.name || "").match(/^(\d+)\s+(?:verres?|flûtes?|gobelets?|pièces?)\b/i) : null);
  return q * (m ? Number(m[1]) : 1);
}

/** Ligne d'une commande sur devis (sans réglages) : « Prénom gravé « Elodie » » = 1 gravure. */
export function compteLigneDevis(ligne) {
  const nom = String(ligne?.name || "");
  const piece = /^(verre|cristal|carafe|flûte|flute|collier|bracelet|carnet|gobelet|tumbler|\d+\s+verres?)/i.test(nom);
  const elements = [];
  if (/grav/i.test(nom) && !piece) elements.push({ face: "", quoi: "Gravure du devis", valeur: nom, texte: true });
  // Pièce de devis qui porte son dessin dans son nom (« Verre… , dessin d'un castor amusant ») : 1 gravure (04/12/2026, 1XIZ5BKM).
  else if (piece && /dessin|photo|image|logo|motif/i.test(nom)) {
    const quoi = (nom.match(/(dessin|photo|image|logo|motif)[^,·—]*/i) || [nom])[0].trim();
    elements.push({ face: "", quoi: "Dessin / image", valeur: quoi, texte: false });
  }
  // Lignes « gravure seule » du devis rangées sous la pièce (src/lib/piecesCommande.js).
  for (const g of ligne?.gravuresDevis || []) elements.push({ face: "", quoi: "Gravure du devis", valeur: g.nom, texte: true });
  return { n: elements.length, faces: [], elements };
}
