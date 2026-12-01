// OÙ GRAVER — données et règles partagées par Gestion (ApercuBijou) et le test tools/tests/ou-graver.mjs (29/11/2026).
// Voir src/components/admin/ApercuBijou.jsx pour l'affichage.

// nom du fichier → une zone [cx, cy, longueur, épaisseur, angle°] ou plusieurs { z: [...], t: "étiquette" }.
export const ZONES = {
  "bracelet-plaque-breloque-dore-coeur.jpg": [0.68, 0.64, 0.34, 0.09, -32],
  "bracelet-plaque-breloque-dore-etoile.jpg": [0.63, 0.63, 0.42, 0.09, -23],
  "bracelet-plaque-breloque-argente-coeur.jpg": [0.51, 0.74, 0.42, 0.08, -8],
  "bracelet-plaque-breloque-argente-etoile.jpg": [0.49, 0.68, 0.43, 0.08, -3],
  "bracelet-plaque-breloque-argente-papillon.jpg": [0.51, 0.71, 0.43, 0.08, -3],
  "bracelet-homme-plaque-1.jpg": [0.51, 0.28, 0.32, 0.13, 90],
  "bracelet-homme-plaque-4.jpg": [0.56, 0.34, 0.32, 0.14, -8],
  "bracelet-homme-plaque-3.jpg": [0.56, 0.33, 0.32, 0.14, -8],
  "bracelet-gourmette-plaque-1.jpg": [0.66, 0.64, 0.36, 0.1, -34],
  "bracelet-gourmette-plaque-dore-ext.jpg": [0.625, 0.61, 0.21, 0.05, -33], // photo du doré donnée par le gérant le 01/12/2026
  "bracelet-gourmette-plaque-5.jpg": [0.62, 0.56, 0.32, 0.09, -24],
  "bracelet_cuir_tresse_a_graver_argente.jpg": [0.42, 0.4, 0.67, 0.12, 113],
  "bracelet_cuir_tresse_a_graver_dore.jpg": [0.45, 0.33, 0.58, 0.12, 122],
  "bracelet_cuir_tresse_a_graver_noir.jpg": [0.43, 0.36, 0.66, 0.12, 124],
  "bracelet-homme-deux-rangs-blanc.jpg": [0.3, 0.41, 0.36, 0.07, 2],
  "collier-double-coeur-1.jpg": [0.71, 0.8, 0.26, 0.22, 0],
  "collier-double-coeur-5.jpg": [0.72, 0.78, 0.26, 0.22, 0],
  "collier-double-coeur-8.jpg": [0.65, 0.78, 0.26, 0.22, 0],
  "bracelet_femme_coeur_a_graver_dore.jpg": [0.73, 0.72, 0.2, 0.15, -10],
  "coeur-or-rose.jpg": [0.45, 0.52, 0.28, 0.2, 0],
  "coeur-argente.jpg": [0.47, 0.53, 0.28, 0.2, 0],
  "coeur-multicolore.jpg": [0.5, 0.55, 0.28, 0.2, 0],
  "bracelet-cordon-plaque-1.jpg": [0.4, 0.62, 0.22, 0.09, -12],
  "bracelet-cordon-plaque-2.jpg": [0.39, 0.59, 0.22, 0.09, -12],
  "bracelet-cordon-plaque-3.jpg": [0.4, 0.61, 0.22, 0.09, -12],
  "bracelet_a_graver_dore.jpg": [0.59, 0.7, 0.63, 0.12, -6],
  "bracelet-coeur-ot-dore.jpg": [0.48, 0.78, 0.18, 0.18, 0],
  "bracelet-coeur-ot-rose.jpg": [0.52, 0.61, 0.09, 0.09, 0],
  "bracelet-coeur-ot-argent.jpg": [0.55, 0.58, 0.09, 0.09, 0],
  "collier_c_ur_couple_a_graver_lot_2_pieces_or_rose.jpg": [0.35, 0.49, 0.47, 0.44, 0],
  "bracelet-homme-trois-rangs-dore.jpg": [0.49, 0.44, 0.47, 0.1, 65],
  "bracelet-homme-trois-rangs-argente.jpg": [0.54, 0.45, 0.41, 0.1, 58],
  "bracelet-homme-trois-rangs-noir.jpg": [0.62, 0.46, 0.42, 0.1, 75],
  "bracelet-homme-plaque-longue-argente.jpg": [0.65, 0.45, 0.62, 0.12, 80],
  "bracelet-homme-plaque-longue-noir.jpg": [0.66, 0.46, 0.62, 0.12, 82],
  "ensemble-homme-plaque-noire-photo-1.jpg": [{ z: [0.42, 0.66, 0.34, 0.4, -8], t: "pendentif" }, { z: [0.69, 0.21, 0.18, 0.2, 0], t: "bague" }],
  "ensemble-homme-plaque-acier-photo-1.jpg": [{ z: [0.53, 0.75, 0.4, 0.12, 75], t: "pendentif" }, { z: [0.65, 0.72, 0.14, 0.14, 0], t: "bague" }],
  "collier-coeur-zircon-1.jpg": [0.52, 0.67, 0.18, 0.18, 0],
  "collier-coeur-plaques-1.jpg": [{ z: [0.4, 0.55, 0.15, 0.17, -15], t: "cœur" }, { z: [0.52, 0.67, 0.35, 0.1, 80], t: "plaque 1" }, { z: [0.6, 0.64, 0.35, 0.1, 78], t: "plaque 2" }],
  "collier-coeur-plaques-3.jpg": [{ z: [0.4, 0.5, 0.15, 0.15, 0], t: "cœur" }, { z: [0.56, 0.65, 0.38, 0.1, 72], t: "plaque 1" }, { z: [0.72, 0.59, 0.38, 0.1, 45], t: "plaque 2" }],
  "collier-coeur-plaques-4.jpg": [{ z: [0.4, 0.53, 0.15, 0.15, 0], t: "cœur" }, { z: [0.56, 0.69, 0.4, 0.1, 68], t: "plaque 1" }, { z: [0.67, 0.59, 0.38, 0.1, 41], t: "plaque 2" }],
  "collier-3coeurs-1.jpg": [0.5, 0.67, 0.23, 0.13, 0],
  "bracelet-coeur-chaine-1.jpg": [0.33, 0.78, 0.17, 0.2, 0],
  "collier-medaillon-pivotant-1.jpg": [0.46, 0.66, 0.4, 0.45, 0],
  "collier-medaillon-pivotant-5.jpg": [0.49, 0.66, 0.42, 0.45, 0],
  "collier-medaillon-pivotant-6.jpg": [0.48, 0.66, 0.42, 0.45, 0],
  "collier-pastille-2.jpg": [0.89, 0.54, 0.13, 0.13, 0],
  "collier-pastille-3.jpg": [0.63, 0.48, 0.18, 0.18, 0],
  "collier-pastille-4.jpg": [0.9, 0.51, 0.14, 0.14, 0],
  "collier-coeur-grave-3.jpg": [0.49, 0.63, 0.3, 0.28, 0],
  "collier-coeur-grave-4.jpg": [0.49, 0.63, 0.3, 0.28, 0],
  "collier-coeur-grave-5.jpg": [0.49, 0.63, 0.3, 0.28, 0],
  "bracelet-perles-pastille-1.jpg": [0.87, 0.58, 0.15, 0.15, 0],
  "bracelet-perles-pastille-3.jpg": [0.87, 0.59, 0.15, 0.15, 0],
  "collier_pendentif_couple_geometric_puzzle_a_graver_argente.jpg": [{ z: [0.29, 0.59, 0.4, 0.4, 0], t: "pendentif 1" }, { z: [0.67, 0.59, 0.36, 0.4, 0], t: "pendentif 2" }],
  "collier_pendentif_couple_geometric_puzzle_a_graver_or_rose.jpg": [{ z: [0.3, 0.59, 0.4, 0.4, 0], t: "pendentif 1" }, { z: [0.68, 0.59, 0.36, 0.4, 0], t: "pendentif 2" }],
  "piece_laiton.jpg": [0.46, 0.5, 0.82, 0.85, 0],
  "porte_cles_vierges_en_cuir_marron.jpg": [0.83, 0.46, 0.3, 0.5, 0],
  "porte_cles_vierges_en_cuir_noir.jpg": [0.83, 0.46, 0.3, 0.5, 0],
  "cle_usb_cristal_argent_4gb.jpg": [0.61, 0.65, 0.22, 0.17, 0],
};

// Ce qui ne se devine pas de l'intitulé des champs : forme de la pièce et endroit en toutes lettres.
export const PIECES = {
  "bracelet-plaque-breloque": { forme: "barre", ratio: 6, nom: "la plaque fine (pas la breloque)" },
  "bracelet-homme-plaque-cuir": { forme: "barre", ratio: 3.6, nom: "la plaque en acier" },
  "bracelet-gourmette-plaque": { forme: "barre", ratio: 4.5, nom: "la plaque de la gourmette" },
  "bracelet-homme-cuir-tresse-acier": { forme: "barre", ratio: 6, nom: "la plaque en acier" },
  "bracelet-homme-deux-rangs": { forme: "barre", ratio: 8, nom: "le rang plat en simili cuir (pas la plaque à bandeau noir)" },
  "collier-double-coeur": { forme: "coeur", nom: "le cœur lisse, derrière le cœur à zircons" },
  "bracelet-femme-coeur": { forme: "coeur", nom: "le cœur" },
  "bracelet-cordon-plaque": { forme: "barre", ratio: 3, nom: "la plaque en acier du cordon" },
  "bracelet-empreinte-pied-bebe": { forme: "barre", ratio: 4, nom: "endroit non précisé sur la fiche produit", inconnu: true },
  "bracelet-femme-acier": { forme: "barre", ratio: 7, nom: "le tube doré" },
  "bracelet-homme-trois-rangs": { forme: "barre", ratio: 6, nom: "la plaque lisse (pas la pièce ciselée)" },
  "bracelet-homme-plaque-longue": { forme: "barre", ratio: 7, nom: "la plaque longue" },
  "piece-ronde-laiton": { forme: "rond", nom: "la pièce" },
  "collier-pastille": { forme: "rond" },
  "bracelet-perles-pastille": { forme: "rond", nom: "la pastille" },
  "collier-medaillon-pivotant": { forme: "rond", nom: "le disque qui pivote dans l'anneau" },
  "collier-couple-puzzle": { forme: "carre" },
  "porte-cles-cuir-a-graver": { forme: "goutte" },
};

const TYPES_TEXTE = ["text", "textarea", undefined, ""];
export const champsTexte = (p) => (p?.personalizationFields || []).filter((f) => TYPES_TEXTE.includes(f.type) && !f.noPreview);
export const sansChamp = (p) => !(p?.personalizationFields || []).some((f) => !["note", "font"].includes(f.type));
export const aZoneEngrave = (p) => Boolean(p?.engrave || (p?.variants || []).some((v) => v.engrave) || (p?.tailles || []).some((t) => t.engrave));

/** Produits dont la fiche de Gestion passe par ici, QUAND la commande n'a pas d'image enregistrée. */
export const aApercuBijou = (p) => Boolean(p && !p.crystal3d && !p.carnet && !p.marquePages && !p.gobeletParcours && !p.createur
  && (PIECES[p.slug] || p.slug === "puzzle-photo-grave" || sansChamp(p) || (champsTexte(p).length && !aZoneEngrave(p))));

/** Bijoux pris AVANT l'image enregistrée (ceux-là n'en ont jamais une bonne). */
export const bijouPrioritaire = (p) => Boolean(p && (PIECES[p.slug] || p.slug === "puzzle-photo-grave" || (sansChamp(p) && p.category === "bijoux")));

export const fichier = (u) => String(u || "").split("?")[0].split("/").pop();
export const sansPrix = (s) => String(s || "").replace(/\s*\((?:\+|compris|offert)[^)]*\)\s*/gi, " ").replace(/\s+/g, " ").trim();

export const zonesDe = (src) => {
  const z = ZONES[fichier(src)];
  if (!z) return [];
  return Array.isArray(z[0]) || typeof z[0] === "object" ? z : [{ z, t: "à graver ici" }];
};

// Forme d'un champ : celle du produit, sinon devinée de l'intitulé (« cœur », « bague »…), sinon une barre.
export function formeDuChamp(p, f) {
  const piece = PIECES[p.slug] || {};
  const k = `${f.key} ${f.label || ""}`.toLowerCase();
  if (f.type === "textarea") return { forme: "carte" };
  if (/plaque/.test(k)) return { forme: "barre", ratio: 4 };
  if (/c(œ|oe)ur/.test(k) || (/^(recto|verso)$/.test(f.key) && /coeur/.test(p.slug))) return { forme: "coeur" };
  if (/bague/.test(k)) return { forme: "barre", ratio: 7 };
  if (piece.forme) return { forme: piece.forme, ratio: piece.ratio };
  return { forme: "barre", ratio: 4 };
}

