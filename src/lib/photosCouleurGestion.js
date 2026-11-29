// Photos de couleur VUES SEULEMENT DANS GESTION (29/11/2026, gérant : « tu mets que pour moi dans admin,
// tu mets rien sur le site »). Elles servent à montrer la bonne couleur sur la fiche commande ;
// la fiche produit des clients ne les utilise pas (elle ne lit que variant.image et product.images).
// Clé = slug, puis la couleur normalisée (sans accents, minuscules, mots séparés par une espace).
export const PHOTOS_COULEUR_GESTION = {
  "collier-enveloppe-message-secret": {
    "dore": "/gestion-couleurs/enveloppe-dore.jpg",
    "argent": "/gestion-couleurs/enveloppe-argent.jpg",
    "or rose": "/gestion-couleurs/enveloppe-or-rose.jpg",
  },
  "collier-medaillon-coeur-ouvrable": {
    "argent": "/gestion-couleurs/medaillon-argent.jpg",
    "dore": "/gestion-couleurs/medaillon-dore.jpg",
    "bicolore or argent": "/gestion-couleurs/medaillon-bicolore.jpg",
  },
  "bracelet-homme-acier-silicone": {
    "plaque argentee": "/gestion-couleurs/silicone-argent.jpg",
    "plaque noire": "/gestion-couleurs/silicone-noir.jpg",
  },
  "bracelet-homme-cuir-tresse-acier": {
    "argente": "/produits/bracelet_cuir_tresse_a_graver_argente.jpg",
    "dore": "/produits/bracelet_cuir_tresse_a_graver_dore.jpg",
    "noir": "/produits/bracelet_cuir_tresse_a_graver_noir.jpg",
  },
  "bracelet-femme-coeur": {
    "dore": "/produits/bracelet_femme_coeur_a_graver_dore.jpg",
    "or rose": "/gestion-couleurs/coeur-or-rose.jpg",
    "argente": "/gestion-couleurs/coeur-argente.jpg",
    "multicolore": "/gestion-couleurs/coeur-multicolore.jpg",
  },
};

const cle = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Photo Gestion de la couleur commandée (« Doré », « Argenté / Avec texte », « Couleur Doré · … »), ou "". */
export function photoCouleurGestion(slug, couleur) {
  const table = PHOTOS_COULEUR_GESTION[slug];
  if (!table) return "";
  const c = cle(couleur);
  if (table[c]) return table[c];
  const premier = cle(String(couleur || "").split(/[\/·—-]/)[0]);
  if (table[premier]) return table[premier];
  // La couleur la plus longue écrite dans le texte (« bicolore or argent » avant « argent »).
  const texte = ` ${c} `;
  const trouve = Object.keys(table).sort((a, b) => b.length - a.length).find((k) => texte.includes(` ${k} `));
  return trouve ? table[trouve] : "";
}
