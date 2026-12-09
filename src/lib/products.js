// =============================================================================
// Catalogue Niv Création
// -----------------------------------------------------------------------------
// Source unique de vérité pour tous les produits du site.
// Pour ajouter / modifier un produit : édite simplement ce tableau.
// Les prix sont en euros (number). Les images pointent vers le CDN Shopify.
// =============================================================================

import { MOTIF_OPTIONS } from "@/lib/motifs";
export { MOTIF_OPTIONS };

export const CATEGORIES = [
  { slug: "bijoux", label: "Bijoux", short: "Bijoux" },
  { slug: "cristal", label: "Cristal Photo 3D", short: "Cristal" },
  { slug: "naissance", label: "Naissance", short: "Naissance" },
  { slug: "verres", label: "Verres & Carafes & Gobelets", short: "Verres & Carafes & Gobelets" },
  { slug: "mariage", label: "Mariage & Réception", short: "Mariage" },
  { slug: "deco", label: "Déco & Maison", short: "Déco & Maison" },
  { slug: "cadeaux", label: "Cadeaux & Accessoires", short: "Cadeaux" },
  { slug: "jeux", label: "Jeux en bois", short: "Jeux en bois" },
];

// (Les motifs gravables sont définis dans src/lib/motifs.js.)

// Sous-catégories par catégorie. La boutique affiche automatiquement ces filtres.
export const SUBCATEGORIES = {
  bijoux: [
    { slug: "femme", label: "Femme" },
    { slug: "homme", label: "Homme" },
    { slug: "couple", label: "Couple" },
    { slug: "bebe", label: "Bébé & Naissance" },
  ],
  // Verres gravés : par type de verre (on ajoute champagne/bière/vin quand les produits arrivent).
  verres: [
    { slug: "whisky", label: "Verre à whisky" },
    { slug: "cocktail", label: "Verre à cocktail" },
    { slug: "vin", label: "Verre à vin" },
    { slug: "champagne", label: "Flûte à champagne" },
    { slug: "carafes", label: "Carafe" },
  ],
  mariage: [
    { slug: "tables", label: "Numéros de table" },
    { slug: "table-deco", label: "Ronds & étiquettes" },
    { slug: "menus", label: "Menus" },
  ],
  deco: [
    { slug: "plaques", label: "Plaques" },
    { slug: "couverts", label: "Couverts" },
    { slug: "lampes", label: "Lampes" },
    { slug: "bougeoirs", label: "Bougeoir" },
    { slug: "bureau", label: "Accessoires de bureau" },
    { slug: "table", label: "Art de la table" },
  ],
  cadeaux: [
    { slug: "cles-usb", label: "Clés USB" },
    { slug: "porte-cles", label: "Porte-clés" },
    { slug: "medaillons", label: "Médaillons" },
  ],
};

// Deuxième axe de filtre pour les bijoux : le TYPE (collier / bracelet).
// Permet de combiner « Femme + Collier », « Homme + Bracelet », etc.
export const JEWEL_TYPES = [
  { slug: "collier", label: "Colliers" },
  { slug: "bracelet", label: "Bracelets" },
];

// Type de bijou déduit du libellé « type » du produit.
export function getJewelType(product) {
  const t = (product.type || "").toLowerCase();
  if (t.includes("collier")) return "collier";
  if (t.includes("bracelet")) return "bracelet";
  return null;
}

export function getJewelTypeLabel(slug) {
  return JEWEL_TYPES.find((t) => t.slug === slug)?.label || slug;
}

// Aperçu de gravure du GRAND VERRE À VIN 47 cl (photo verre_vin_47_vierge.jpg,
// 482 × 1071). La coupe occupe le haut de l'image : zone posée sur sa partie la
// plus plate, sous le point le plus large.
// ⚠️ widthMm n'est PAS la largeur physique : l'éditeur (Glass3D) convertit les
// hauteurs avec le même facteur que les largeurs, comme si la photo était
// carrée — alors qu'elle est 2 fois plus haute que large. Le 36 cl compense en
// déclarant ~1,7× la vraie largeur (70 mm pour 28 % d'une coupe de ~80 mm) ;
// on fait PAREIL ici pour que « Texte ≈ X cm » soit cohérent d'une taille à
// l'autre (mesuré le 25/09 : 45 mm donnait 0,6 cm là où le 36 cl dit 1,5 cm).
// Une vraie correction du calcul concernerait tous les verres — pas ici.
// Aperçu de gravure du PETIT VERRE À WHISKY 20 cl (Lario 20 cl, Ø 7 × H 8,35 cm ; photo
// verre_whisky_20cl_vierge.jpg, 800 × 973, le verre remplit la photo). Même lecture en cm que le
// 30 cl : texte et photo au plus ≈ 37 % de la largeur du verre (14/11/2026).
const WHISKY_20_APERCU = {
  engraveImage: "/produits/verre_whisky_20cl_vierge.jpg",
  engrave: {
    box: { top: 0.12, left: 0.12, width: 0.76, height: 0.58 },
    widthMm: 57, heightMm: 57,
    maxWidthFrac: 0.36, minWidthFrac: 0.1,
    maxHeightFrac: 0.36, minHeightFrac: 0.1,
    diameterMm: 70, glassHeightMm: 84,
  },
};

const VIN_47_APERCU = {
  engraveImage: "/produits/verre_vin_47_vierge.jpg",
  engrave: {
    box: { top: 0.19, left: 0.30, width: 0.40, height: 0.22 },
    // maxWidthFrac = largeur MAX du texte (le texte de départ y est plafonné) :
    // à 0,45 le texte couvrait toute la coupe (« c'est trop grand », gérant,
    // 25/09) → 0,30 ≈ 60 % de la coupe. widthMm suit pour garder la même
    // lecture en cm (widthMm / maxWidthFrac = 187 mm par cadre, inchangé).
    widthMm: 56, maxWidthFrac: 0.30, minWidthFrac: 0.08,
  },
};

// Texte des conseils photo du cristal (fenêtre « Avant de choisir votre photo ») : avant le
// 28/10/2026 la fenêtre n'avait que l'image, sans explication (gérant : « pour le cristal y a pas
// de texte »). Même ton que celui des verres, adapté à la gravure 3D.
export const GUIDE_CRISTAL_TEXTE = "Choisissez une image nette et bien éclairée (lumière du jour idéale), avec le ou les visages bien visibles et un peu d'espace autour. Évitez les photos sombres, floues, à contre-jour ou trop serrées, et les groupes où les visages sont trop petits. Votre photo est préparée par notre atelier, puis gravée en 3D au cœur du cristal. L'aperçu en ligne est indicatif.";

// Décor autour du texte (♥ ★ ✿ ◆ •), le même sur tous les verres (gérant, 05/11/2026 : « ajoute sur
// tous les verres », après la commande 1K8QTJYM où la cliente avait tapé les cœurs à la main sur le tumbler).
// Gratuit, « Aucun » par défaut. Le décor entoure le texte principal (clé « texte »).
const DECORS_TEXTE = [
  { value: "", label: "Aucun" },
  { value: "★", label: "★ Étoiles" },
  { value: "♥", label: "♥ Cœurs" },
  { value: "✿", label: "✿ Fleurs" },
  { value: "◆", label: "◆ Losanges" },
  { value: "•", label: "• Points" },
];
const CHAMP_DECOR = { key: "decor", type: "select", label: "Décor autour du texte ?", optional: true, options: [
  { value: "", label: "Aucun" },
  { value: "★", label: "Étoiles  ★ texte ★" },
  { value: "♥", label: "Cœurs  ♥ texte ♥" },
  { value: "✿", label: "Fleurs  ✿ texte ✿" },
  { value: "◆", label: "Losanges  ◆ texte ◆" },
  { value: "•", label: "Points  • texte •" },
] };

export const products = [
  // ----------------------------- BIJOUX --------------------------------------
  {
    slug: "collier-enveloppe-message-secret",
    badge: "Coup de cœur",
    name: "Collier Enveloppe Message Secret",
    weight: 72, // grammage emballé (g) — sert au calcul des frais de port
    pickup: false, // remise en main propre possible
    letter: true, // expédiable en Lettre Suivie (léger & fin, < 3 cm)
    subcategory: "femme", // sous-catégorie bijoux
    // Chaque face gravée : +3 € (règle du gérant, 18/10/2026 : « tout à trois euros, pas de
    // premier offert »). La face n'est plus une option « Recto / Recto-Verso ».
    engravingPricing: { textKeys: ["recto", "verso"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La plaque cachée dans l'enveloppe se grave des deux côtés. Chaque face gravée coûte 3 € ; laissez les champs vides pour un bijou sans gravure." },
      { key: "recto", label: "Texte au recto (+3 €)", placeholder: "Ex : Je t'aime — 12.06.2024", maxLength: 40, optional: true },
      { key: "verso", label: "Texte au verso (+3 €)", placeholder: "Visible au dos de la plaque", maxLength: 40, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    title: "Collier Enveloppe Message Secret personnalisable",
    category: "bijoux",
    type: "Collier personnalisé",
    engraveEnvelope3d: true, // aperçu 3D : la plaque sort de l'enveloppe et montre la gravure
    tagline: "Le pendentif enveloppe qui s'ouvre sur votre message secret.",
    personalizable: true,
    personalizationLabel: "Texte à graver (à l'intérieur de l'enveloppe)",
    images: [
      "/produits/catalogue/il_fullxfull.7864685300_7l25.jpg",
      "/produits/catalogue/il_fullxfull.7912637465_7d0t.jpg",
      "/produits/catalogue/il_fullxfull.7864685302_iebi.jpg",
      "/produits/catalogue/il_fullxfull.7864685290_a50j.jpg",
      "/produits/catalogue/il_fullxfull.7864685306_sefx.jpg",
      "/produits/catalogue/il_fullxfull.7864685296_55z9.jpg",
    ],
    // Une option par finition : la gravure est chiffrée par face (engravingPricing).
    // Identifiants « env-recto-* » GARDÉS pour ne casser ni les paniers ni l'historique.
    variants: [
      { id: "env-recto-dore", title: "Doré", price: 27.90, stockId: "env-dore" },
      { id: "env-recto-argent", title: "Argent", price: 27.90, stockId: "env-argent" },
      { id: "env-recto-rose", title: "Or Rose", price: 27.90, stockId: "env-rose" },
    ],
    descriptionHtml: `<p>Gardez vos mots les plus précieux près de votre cœur avec ce collier locket unique. Chaque modèle est livré avec sa plaque intérieure prête à être gravée pour vous. Le pendentif en forme d'enveloppe s'ouvre réellement pour révéler cette plaque amovible.</p>
<p>Ce bijou symbolique permet de dissimuler un secret, une date ou un prénom. Sa conception soignée avec charnière fluide et fermeture sécurisée assure élégance et durabilité. Disponible en trois finitions polies pour s'adapter à toutes vos tenues.</p>
<h3>Spécifications</h3>
<ul>
<li><strong>Pendentif :</strong> 23 mm × 14 mm, épaisseur 4 mm</li>
<li><strong>Chaîne :</strong> 40 cm + 5 cm de rallonge</li>
<li><strong>Matériau :</strong> Acier inoxydable, résistant au ternissement</li>
<li><strong>Couleurs :</strong> Or, Argent, Or Rose</li>
</ul>
<h3>Points forts</h3>
<ul>
<li>✨ Plaque intérieure incluse, gravable au recto et au verso (3 € par face gravée)</li>
<li>💌 Design interactif et original (enveloppe qui s'ouvre)</li>
<li>📏 Longueur ajustable pour un confort optimal</li>
<li>🎁 Parfait cadeau Saint-Valentin, anniversaire ou commémoration</li>
</ul>`,
  },
  {
    slug: "collier-medaillon-coeur-ouvrable",
    badge: "Coup de cœur",
    name: "Collier Médaillon Cœur ouvrable",
    weight: 72,
    pickup: false,
    letter: true,
    subcategory: "femme",
    engraveHeart3d: true, // ← aperçu 3D cœur éventail (8 faces)
    // Chaque face de texte gravée : +3 € (couverture comprise, 18/10/2026), photo +8 €.
    engravingPricing: { textKeys: ["cover", "page1", "page2", "page3", "backcover"], textExtra: 3, photoKey: "photo", photoSurcharge: 8 },
    personalizationFields: [
      { key: "note", type: "note", text: "Médaillon qui s'ouvre comme un livre : 5 faces à graver (la couverture, 3 pages intérieures et le dos). Chaque face de texte gravée coûte 3 €. Remplissez seulement les faces souhaitées, les autres restent vierges." },
      { key: "cover", label: "Gravure — Couverture (+3 €)", placeholder: "Prénom, mot court…", maxLength: 15, optional: true },
      { key: "page1", label: "Gravure — Page 1 (+3 €)", placeholder: "15 caractères max", maxLength: 15, optional: true },
      { key: "page2", label: "Gravure — Page 2 (+3 €)", placeholder: "15 caractères max", maxLength: 15, optional: true },
      { key: "page3", label: "Gravure — Page 3 (+3 €)", placeholder: "15 caractères max", maxLength: 15, optional: true },
      { key: "backcover", label: "Gravure — Dos (+3 €)", placeholder: "15 caractères max", maxLength: 15, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "photo", type: "photo", label: "Photo à graver (+8 €)", optional: true, text: "Optionnel : ajoutez une photo gravée (+8 €). Choisissez une photo nette, bien éclairée et contrastée. La page qui reçoit la photo ne porte pas de texte." },
      { key: "photoPage", type: "select", label: "Sur quelle page graver la photo ?", requiresField: "photo",
        options: [
          { value: "cover", label: "Couverture" },
          { value: "page1", label: "Page 1" },
          { value: "page2", label: "Page 2" },
          { value: "page3", label: "Page 3" },
          { value: "backcover", label: "Dos" },
        ] },
    ],
    title: "Collier médaillon cœur ouvrable — 5 faces gravables",
    category: "bijoux",
    type: "Collier personnalisé",
    tagline: "Un cœur qui s'ouvre comme un livre, 5 faces à graver.",
    personalizable: true,
    personalizationLabel: "Textes à graver (face avant + pages intérieures)",
    images: [
      "/produits/catalogue/il_fullxfull.8007460522_d3ji.jpg",
      "/produits/catalogue/il_fullxfull.8055379169_ip8s.jpg",
      "/produits/catalogue/il_fullxfull.8007460526_h2kk.jpg",
      "/produits/catalogue/il_fullxfull.8007440646_ooc0.jpg",
      "/produits/catalogue/il_fullxfull.8055354801_l7f2.jpg",
      "/produits/catalogue/il_fullxfull.8055354789_4miu.jpg",
    ],
    variants: [
      { id: "med-argent-texte", title: "Argent", price: 31.90 },
      { id: "med-dore-texte", title: "Doré", price: 31.90 },
      { id: "med-bicolore-texte", title: "Bicolore (Or & Argent)", price: 31.90 },
    ],
    descriptionHtml: `<p><strong>Un bijou élégant et intemporel à personnaliser.</strong></p>
<p>Gardez vos souvenirs les plus précieux près de votre cœur. Le médaillon s'ouvre comme un petit livre et révèle <strong>5 faces entièrement personnalisables</strong> à graver selon vos envies.</p>
<h3>Un médaillon, 5 faces</h3>
<ul>
<li><strong>Couverture</strong> — gravure de texte à +3 €</li>
<li><strong>Pages 1 à 3</strong> — gravure de texte à +3 € par page</li>
<li><strong>Dos</strong> — gravure de texte à +3 €</li>
</ul>
<p>Sur chaque face : un texte court, ou une <strong>photo gravée (+8 €)</strong> que vous placez sur la page de votre choix (cette page ne porte alors pas de texte).</p>
<h3>Spécifications</h3>
<ul>
<li><strong>Chaîne :</strong> 50 cm</li>
<li><strong>Matériau :</strong> Acier inoxydable</li>
<li><strong>Couleurs :</strong> Argent, Doré ou Bicolore (Or & Argent)</li>
<li>🎁 Livré dans une élégante boîte cadeau noire</li>
</ul>
<p><em>Option photo : choisissez une image nette, bien éclairée et contrastée pour un rendu optimal.</em></p>`,
  },
  {
    slug: "bracelet-homme-identite-gourmette",
    name: "Bracelet Homme Identité (Gourmette)",
    weight: 72,
    pickup: false,
    letter: true,
    subcategory: "homme",
    preview: { top: "45%", bottom: "40%", left: "6%", right: "48%" },
    // Gravure PAYANTE, chiffrée ICI et pas dans l'admin : `engravingPricing` ne
    // fait pas partie des champs surchargeables de catalog.js, donc le supplément
    // tient même si les prix ou les noms d'options sont réécrits dans Gestion.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // il suffisait de renommer une option pour que toute la gravure disparaisse.
    // ⛔ Ne pas remettre de case « Sans / Avec » avec showIfField : elle cachait le
    // champ sans vider sa valeur, un texte saisi puis caché restait facturé.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La plaque de la gourmette se grave : un prénom, une date, un message. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver (+3 €)", placeholder: "Prénom, date, message…", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    title: "Bracelet Homme Identité — Gourmette acier inoxydable gravée",
    category: "bijoux",
    type: "Bracelet personnalisé",
    engraveGourmette3d: true, // aperçu 3D : plaque gravée sur chaîne gourmette
    tagline: "Gourmette à maillons cubains, plaque gravée avec votre message.",
    personalizable: true,
    personalizationLabel: "Texte à graver + police souhaitée",
    images: [
      "/produits/catalogue/il_fullxfull.8086801196_rxih.jpg",
      "/produits/catalogue/il_fullxfull.8086800434_d5ag.jpg",
      "/produits/catalogue/il_fullxfull.8134708393_5e02.jpg",
    ],
    // Une seule ligne par finition : la gravure n'est plus une variante (voir
    // engravingPricing). Les identifiants sont CONSERVÉS tels quels (suffixe
    // « -sans » compris) pour ne casser ni les paniers en cours ni l'historique.
    variants: [
      { id: "gourm-sans", title: "Acier inoxydable", price: 30.90, stockId: "gourm" },
    ],
    descriptionHtml: `<p>Offrez un bijou d'élégance avec ce <strong>bracelet identité homme</strong> personnalisable par gravure laser. La plaque rectangulaire lisse offre un espace idéal pour graver un prénom, une date, un message ou des initiales.</p>
<p>Monté sur une belle chaîne gourmette à gros maillons cubains en acier inoxydable, il allie solidité, élégance et style contemporain.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> Acier inoxydable 316L</li>
<li><strong>Plaque :</strong> Rectangulaire, surface lisse gravable</li>
<li><strong>Fermoir :</strong> Mousqueton sécurisé</li>
<li><em>Résistant à l'oxydation • Ne noircit pas</em></li>
</ul>
<p>Idéal pour un anniversaire, la Fête des Pères, Noël ou la Saint-Valentin.</p>`,
  },
  {
    // Bracelet gourmette à plaque (gérant, 02/11/2026) : Nihaojewelry, acier 304 (doré = finition dorée ; jamais écrire « plaqué or » : appellation réservée à 3 microns d'or minimum), 5 de chaque couleur.
    // Barré 30,90 € → payé 27,81 €. Gravure sur la plaque seulement, +3 €. Pas de visuel 3D (gérant : « enlève »).
    slug: "bracelet-gourmette-plaque",
    badge: "Nouveau",
    name: "Bracelet Gourmette à plaque gravée",
    weight: 72, pickup: false, letter: true, subcategory: "homme",
    title: "Bracelet gourmette à plaque gravée — acier inoxydable, doré ou noir",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Une gourmette à mailles épaisses et sa plaque lisse, à graver d'un prénom, d'une date ou d'un message.",
    personalizable: true, personalizationLabel: "Texte gravé sur la plaque (+3 €)",
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La gravure se fait sur la plaque : un prénom, une date, des initiales ou un court message. Laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver sur la plaque (+3 €)", placeholder: "Ex. Thomas", maxLength: 25, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: ["/produits/bracelet-gourmette-plaque-dore-ext.jpg", "/produits/bracelet-gourmette-plaque-2.jpg", "/produits/bracelet-gourmette-plaque-3.jpg", "/produits/bracelet-gourmette-plaque-4.jpg", "/produits/bracelet-gourmette-plaque-5.jpg", "/produits/bracelet-gourmette-plaque-6.jpg", "/produits/bracelet-gourmette-plaque-7.jpg"],
    variants: [
      { id: "bracelet-gourmette-plaque-dore", title: "Doré", price: 33.90, stockId: "bracelet-gourmette-plaque-dore", image: "/produits/bracelet-gourmette-plaque-dore-ext.jpg" },
      { id: "bracelet-gourmette-plaque-noir", title: "Noir", price: 33.90, stockId: "bracelet-gourmette-plaque-noir", image: "/produits/bracelet-gourmette-plaque-5.jpg" },
    ],
    descriptionHtml: `<p>Une <strong>gourmette à mailles épaisses</strong> et sa <strong>plaque lisse</strong> : le bracelet d'identité classique, en acier inoxydable, doré ou noir.</p>
<p>Gravez sur la plaque un prénom, une date qui compte ou quelques mots. Un cadeau qui se porte tous les jours, pour lui comme pour elle.</p>
<p>Le doré comme le noir ont une <strong>chaînette d'extension</strong> au fermoir : la longueur se règle au poignet.</p>`,
  },
  {
    slug: "bracelet-homme-acier-silicone",
    name: "Bracelet Homme Acier & Silicone",
    weight: 72,
    pickup: false,
    letter: true,
    subcategory: "homme",
    // Gravure PAYANTE, chiffrée ICI et pas dans l'admin : `engravingPricing` ne
    // fait pas partie des champs surchargeables de catalog.js, donc le supplément
    // tient même si les prix ou les noms d'options sont réécrits dans Gestion.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // il suffisait de renommer une option pour que toute la gravure disparaisse.
    // ⛔ Ne pas remettre de case « Sans / Avec » avec showIfField : elle cachait le
    // champ sans vider sa valeur, un texte saisi puis caché restait facturé.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La plaque acier se grave : un prénom, une date, un message. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver (+3 €)", placeholder: "Prénom, date, message…", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    title: "Bracelet Homme — Acier inoxydable & silicone gravé au laser",
    category: "bijoux",
    type: "Bracelet personnalisé",
    engraveSilicone3d: true, // aperçu 3D : plaque (argentée/noire) gravée sur bracelet silicone
    tagline: "Silicone souple et plaque acier, confort au quotidien.",
    personalizable: true,
    personalizationLabel: "Texte à graver + police souhaitée",
    images: [
      "/produits/catalogue/il_fullxfull.8132632743_pkdt.jpg",
      "/produits/catalogue/il_fullxfull.8132632741_4nw4.jpg",
      "/produits/catalogue/il_fullxfull.8132632747_knt0.jpg",
      "/produits/catalogue/il_fullxfull.8084724218_jxik.jpg",
    ],
    // Une seule ligne par finition : la gravure n'est plus une variante (voir
    // engravingPricing). Les identifiants sont CONSERVÉS tels quels (suffixe
    // « -sans » compris) pour ne casser ni les paniers en cours ni l'historique.
    variants: [
      { id: "sil-argent-sans", title: "Plaque argentée", price: 26.90, stockId: "sil-argent" },
      { id: "sil-noire-sans", title: "Plaque noire", price: 26.90, stockId: "sil-noire" },
    ],
    descriptionHtml: `<p>Offrez un bijou unique grâce à notre <strong>bracelet homme personnalisé par gravure laser</strong>. Chaque pièce est gravée à la demande : prénom, date, message ou initiales.</p>
<p>Fabriqué en acier inoxydable de qualité associé à un gel de silicone souple, il allie solidité et confort pour un port quotidien agréable.</p>
<h3>Points forts</h3>
<ul>
<li>💪 Acier inoxydable</li>
<li>🪶 Bracelet silicone souple, confortable au quotidien</li>
<li>🎨 2 finitions : plaque argentée ou plaque noire</li>
<li>🎁 Idéal Fête des Pères, anniversaire, Noël, Saint-Valentin</li>
</ul>`,
  },
  // ----------------------------- MARIAGE -------------------------------------
  {
    slug: "numero-table-arches-bohemes",
    name: "Numéro de table Arches Bohèmes",
    weight: 250,
    pickup: true,
    letter: false,
    title: "Numéro de table mariage Arches Bohèmes – Bois & acrylique",
    subcategory: "tables",
    category: "mariage",
    type: "Décoration de mariage",
    tagline: "Bois ajouré et acrylique doré pour une table de mariage chic.",
    personalizable: true,
    personalizationLabel: "Numéro / nom de table + couleur de l'acrylique",
    personalizationFields: [
      { key: "numero", label: "Numéro ou nom de la table", placeholder: "Ex : 1, 2… ou « Mariés »", maxLength: 24 },
      { key: "couleur", type: "color", label: "Couleur de l'acrylique", optional: true, options: [
        { value: "#c9a24b", label: "Doré" },
        { value: "#b0b0b0", label: "Argenté" },
        { value: "#1c1813", label: "Noir" },
        { value: "#b76e79", label: "Rosé" },
      ] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/catalogue/6eab4878-cbeb-4f83-9620-ea38e73359b9_png.webp",
    ],
    variants: [
      { id: "arches-unite", title: "À l'unité (1-9)", price: 18.9 },
      { id: "arches-lot", title: "Lot de 10+ (prix unitaire)", price: 16.9 },
    ],
    descriptionHtml: `<p><strong>Sublimez votre table de mariage avec une signature élégante.</strong></p>
<p>Le numéro de table « Arches Bohèmes » conjugue la chaleur du bois naturel et l'éclat de l'acrylique pour une touche moderne et raffinée. Pensé pour les mariages bohèmes, champêtres ou minimalistes.</p>
<h3>Pourquoi vous allez l'adorer</h3>
<ul>
<li><strong>Design multi-couches</strong> — arches ajourées pour un effet de profondeur.</li>
<li><strong>Contraste raffiné</strong> — bois clair + acrylique pour une lisibilité parfaite.</li>
<li><strong>Couleur personnalisable</strong> — acrylique doré par défaut, ou couleur au choix.</li>
<li><strong>Stabilité parfaite</strong> — livré avec son socle ovale assorti.</li>
</ul>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matériaux :</strong> bois de haute qualité + acrylique premium</li>
<li><strong>Hauteur :</strong> environ 15 cm</li>
<li><strong>Personnalisation :</strong> gravure laser de précision</li>
</ul>
<p><strong>Tarif dégressif :</strong> 18,90 € à l'unité — 16,90 € l'unité dès 10 numéros commandés.</p>`,
  },
  {
    slug: "numero-table-eucalyptus",
    name: "Numéro de table Eucalyptus",
    weight: 200,
    pickup: true,
    letter: false,
    title: "Numéro de table mariage en bois – Motif branche d'eucalyptus",
    subcategory: "tables",
    category: "mariage",
    type: "Décoration de mariage",
    tagline: "Le charme végétal d'une branche d'eucalyptus gravée.",
    personalizable: true,
    personalizationLabel: "Numéro / nom de table + couleur du motif",
    personalizationFields: [
      { key: "numero", label: "Numéro ou nom de la table", placeholder: "Ex : 1, 2… ou « Mariés »", maxLength: 24 },
      { key: "couleur", type: "color", label: "Couleur du chiffre", optional: true, options: [
        { value: "#c9a24b", label: "Doré" },
        { value: "#b0b0b0", label: "Argenté" },
        { value: "#1c1813", label: "Noir" },
      ] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/catalogue/Gemini_Generated_Image_rdfslxrdfslxrdfs.png",
      "/produits/catalogue/d9bb3a81-dd45-421f-a4ec-fd5831d3d6b6.webp",
    ],
    variants: [
      { id: "euca-unite", title: "À l'unité (1-9)", price: 14.9 },
      { id: "euca-lot", title: "Lot de 10+ (prix unitaire)", price: 12.9 },
    ],
    descriptionHtml: `<p>Une décoration de table à la fois naturelle, élégante et personnelle. Ce <strong>numéro de table en bois gravé</strong> est orné d'un délicat motif de branche d'eucalyptus.</p>
<p>Réalisé à la main dans notre atelier au laser de précision, il s'harmonise parfaitement avec une décoration champêtre, bohème ou végétale.</p>
<ul>
<li>✨ <strong>100% personnalisable</strong> : numéro ou nom de table selon votre plan de salle.</li>
<li>🎨 <strong>Couleur du motif personnalisable</strong> : doré par défaut, ou autre couleur au choix.</li>
<li>🌿 Motif branche d'eucalyptus, idéal mariages champêtres et bohèmes.</li>
<li>🪵 Fabrication artisanale française.</li>
</ul>
<p><strong>Tarif dégressif :</strong> 14,90 € à l'unité — 12,90 € l'unité dès 10 numéros commandés.</p>`,
  },
  {
    slug: "numero-table-feuillage",
    name: "Numéro de table Feuillage",
    weight: 200,
    pickup: true,
    letter: false,
    title: "Numéro de table mariage en bois découpé au laser – Motif feuillage",
    subcategory: "tables",
    category: "mariage",
    type: "Décoration de mariage",
    tagline: "Un panneau de bois découpé au laser, orné d'un feuillage gravé.",
    personalizable: true,
    personalizationLabel: "Numéro / nom de table + couleur du motif",
    personalizationFields: [
      { key: "numero", label: "Numéro ou nom de la table", placeholder: "Ex : 1, 2… ou « Mariés »", maxLength: 24 },
      { key: "couleur", type: "color", label: "Couleur du chiffre", optional: true, options: [
        { value: "#c9a24b", label: "Doré" },
        { value: "#b0b0b0", label: "Argenté" },
        { value: "#1c1813", label: "Noir" },
      ] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/numero_table_rectangulaire_feuillage_bois.png",
    ],
    variants: [
      { id: "feuillage-unite", title: "À l'unité (1-9)", price: 14.9 },
      { id: "feuillage-lot", title: "Lot de 10+ (prix unitaire)", price: 12.9 },
    ],
    descriptionHtml: `<p>Un <strong>numéro de table en bois découpé au laser</strong>, au panneau élégant orné d'un <strong>motif de feuillage gravé</strong>. Posé sur son socle, il habille vos tables avec douceur et raffinement.</p>
<p>Réalisé à la main dans notre atelier au laser de précision, il s'accorde aussi bien aux mariages champêtres qu'aux réceptions élégantes.</p>
<ul>
<li>✨ <strong>100% personnalisable</strong> : numéro ou nom de table selon votre plan de salle.</li>
<li>🎨 <strong>Couleur du chiffre au choix</strong> : doré, argenté ou noir.</li>
<li>🌿 Motif feuillage gravé, fin et élégant.</li>
<li>🪵 Socle inclus — pose stable. Fabrication artisanale française.</li>
</ul>
<p><strong>Tarif dégressif :</strong> 14,90 € à l'unité — 12,90 € l'unité dès 10 numéros commandés.</p>`,
  },
  {
    slug: "etiquette-serviette-initiales",
    name: "Étiquette de serviette Initiales",
    weight: 30,
    pickup: true,
    letter: true,
    title: "Étiquette de serviette fleur en bois gravée – Initiales des mariés",
    subcategory: "table-deco",
    category: "mariage",
    type: "Décoration de mariage",
    tagline: "Une fleur de bois gravée à vos initiales, nouée à la cordelette.",
    personalizable: true,
    personalizationLabel: "Initiales à graver + police",
    personalizationFields: [
      { key: "initiales", label: "Initiales à graver", placeholder: "Ex : O & E", maxLength: 12 },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/etiquette_serviette_fleur_initiales_blanc.webp",
      "/produits/etiquette_serviette_fleur_initiales_bordeaux.jpeg",
      "/produits/etiquette_serviette_fleur_initiales_bleu.jpeg",
    ],
    variants: [
      { id: "etiquette-initiales", title: "À la pièce", price: 5.9 },
    ],
    descriptionHtml: `<p>Une <strong>étiquette de serviette en bois</strong> en forme de fleur, gravée aux <strong>initiales des mariés</strong> et nouée autour de la serviette avec sa cordelette naturelle.</p>
<p>Le détail délicat qui unifie toute votre table : chaque convive découvre vos initiales joliment gravées sur sa serviette.</p>
<ul>
<li>✨ <strong>Gravure personnalisée</strong> : vos initiales (ex. « O &amp; E »).</li>
<li>🌸 Forme fleur avec feuillage gravé, cordelette naturelle incluse.</li>
<li>🤍 S'accorde à toutes les couleurs de serviettes.</li>
<li>🪵 Bois clair découpé et gravé au laser — fabrication artisanale française.</li>
</ul>
<p>Commandez la quantité souhaitée selon votre nombre de convives.</p>`,
  },
  {
    slug: "numero-table-arche-geometrique",
    name: "Numéro de table Arche géométrique",
    weight: 200,
    pickup: true,
    letter: false,
    title: "Numéro de table mariage en bois – Arche ajourée & chiffre en relief 3D",
    subcategory: "tables",
    category: "mariage",
    type: "Décoration de mariage",
    tagline: "Une arche ajourée au chiffre en relief, avec l'année de votre mariage.",
    personalizable: true,
    personalizationLabel: "Numéro de table + année + police",
    personalizationFields: [
      { key: "numero", label: "Numéro ou nom de la table", placeholder: "Ex : 1, 2… ou « Mariés »", maxLength: 24 },
      { key: "annee", label: "Année à graver", placeholder: "Ex : 2026", maxLength: 8, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/numero_table_arche_geometrique_relief_bois.jpeg",
    ],
    variants: [
      { id: "arche-geo-unite", title: "À l'unité (1-9)", price: 14.9 },
      { id: "arche-geo-lot", title: "Lot de 10+ (prix unitaire)", price: 12.9 },
    ],
    descriptionHtml: `<p>Un <strong>numéro de table en bois découpé au laser</strong> en forme d'arche, bordé d'un élégant <strong>motif géométrique ajouré</strong>. Le chiffre, découpé dans un bois foncé, est <strong>fixé en relief</strong> pour un vrai effet 3D.</p>
<p>L'<strong>année de votre mariage</strong> est gravée sous le numéro — un souvenir à garder bien après le grand jour.</p>
<ul>
<li>✨ <strong>100% personnalisable</strong> : numéro ou nom de table + année.</li>
<li>🪵 Chiffre en <strong>relief 3D</strong> (bois foncé contrastant).</li>
<li>◇ Bordure géométrique ajourée, découpée au laser.</li>
<li>🪵 Socle inclus — pose stable. Fabrication artisanale française.</li>
</ul>
<p><strong>Tarif dégressif :</strong> 14,90 € à l'unité — 12,90 € l'unité dès 10 numéros commandés.</p>`,
  },
  {
    slug: "ronds-de-serviette-bois",
    name: "Ronds de serviette personnalisés",
    weight: 40,
    pickup: true,
    letter: true,
    title: "Ronds de serviette personnalisés en bois – Hexagone, cœur ou cercle",
    subcategory: "table-deco",
    category: "mariage",
    type: "Art de la table",
    tagline: "Un cadeau d'invité raffiné, gravé du prénom de chaque convive.",
    personalizable: true,
    personalizationLabel: "Prénoms / initiales / date à graver",
    personalizationFields: [
      { key: "forme", type: "select", label: "Forme", options: [
        { value: "Hexagone", label: "Hexagone" },
        { value: "Cercle", label: "Cercle" },
        { value: "Double cœur", label: "Double cœur" },
      ] },
      { key: "prenoms", type: "textarea", label: "Prénoms / initiales à graver (un par ligne)", placeholder: "Marie\nPaul\nSophie…", maxLength: 600 },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "note", type: "note", text: "Tarif dégressif : 5,90 € à l'unité, 3,50 €/pièce dès 20, 2,90 €/pièce dès 50. Indiquez un prénom par ligne (autant que de pièces commandées)." },
    ],
    images: [
      "/produits/catalogue/610876bb-4b83-4b09-a722-356af9af8088.webp",
      "/produits/catalogue/a0452f63-4f2b-4f6b-833d-e9f8772be649.webp",
      "/produits/catalogue/Gemini_Generated_Image_nzbs5vnzbs5vnzbs.png",
    ],
    variants: [
      // 4,50 € → 5,90 € le 16/09/2026 (accord du gérant) : Poupe Poupi vend le même
      // rond de serviette en hêtre français à 7,90 €. Les LOTS restent inchangés —
      // c'est le prix dégressif à la pièce qui fait signer un mariage.
      { id: "rond-unite", title: "À l'unité", price: 5.90 },
      { id: "rond-lot20", title: "Lot de 20 (3,50 €/pièce)", price: 70.00 },
      { id: "rond-lot50", title: "Lot de 50 (2,90 €/pièce)", price: 145.00 },
    ],
    descriptionHtml: `<p><strong>Sublimez vos tables de réception avec une attention raffinée pour chaque convive.</strong></p>
<p>Alliant le charme du bois naturel à une gravure laser haut de gamme, ces ronds de serviette deviennent de véritables pièces de décoration — et un cadeau d'invité que vos proches conserveront longtemps.</p>
<h3>Trois formes au choix</h3>
<ul>
<li>La modernité épurée de l'<strong>hexagone</strong></li>
<li>Le classicisme intemporel du <strong>cercle</strong></li>
<li>Le romantisme délicat du <strong>double cœur</strong></li>
</ul>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matériau :</strong> bois clair de qualité supérieure, finition lisse</li>
<li><strong>Personnalisation :</strong> gravure laser (prénom, initiales, date…)</li>
</ul>
<p>Idéal pour mariages, dîners de fête, repas de famille et événements professionnels.</p>`,
  },
  {
    slug: "menu-de-mariage-bois-grave",
    name: "Menu de mariage en bois gravé",
    weight: 300,
    pickup: true,
    letter: false,
    title: "Menu de mariage en bois gravé — Arche & lettrage relief",
    subcategory: "menus",
    category: "mariage",
    type: "Menu de mariage",
    tagline: "Un menu en bois, lettrage « Menu » en relief, à vos prénoms.",
    personalizable: true,
    personalizationLabel: "Prénoms des mariés + texte du menu + couleur",
    personalizationFields: [
      { key: "prenoms", label: "Prénoms des mariés", placeholder: "Ex : Marie & Paul", maxLength: 40 },
      { key: "menu", type: "textarea", label: "Texte du menu (un plat par ligne)", placeholder: "Entrée : …\nPlat : …\nDessert : …", maxLength: 400 },
      { key: "couleur", type: "color", label: "Couleur du lettrage « Menu »", optional: true, options: [
        { value: "#c9a24b", label: "Doré" },
        { value: "#b0b0b0", label: "Argenté" },
        { value: "#1c1813", label: "Noir mat" },
        { value: "#b76e79", label: "Rosé" },
      ] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/catalogue/IMG_6547.png",
      "/produits/catalogue/IMG_6734.jpg",
    ],
    variants: [
      { id: "menu-unite", title: "À l'unité (1-9)", price: 34.9 },
      { id: "menu-lot", title: "Lot de 10+ (prix unitaire)", price: 31.9 },
    ],
    descriptionHtml: `<p>Sublimez vos tables de réception avec ce <strong>menu de mariage en bois gravé entièrement personnalisé</strong>. Réalisé à la main au laser de précision, il associe la chaleur du bois clair à l'élégance d'un lettrage « Menu » en relief.</p>
<p>Forme arche double et socle en bois deux tons pour une présentation raffinée.</p>
<ul>
<li>✨ <strong>100% personnalisable</strong> : prénoms des mariés, entrées, plats et desserts.</li>
<li>🎨 <strong>Lettrage « Menu » personnalisable</strong> : doré par défaut, ou couleur au choix.</li>
<li>📏 Dimensions : environ 195 × 195 mm monté sur son socle.</li>
<li>🪵 Fabrication artisanale française.</li>
</ul>
<p><strong>Tarif dégressif :</strong> 34,90 € à l'unité — 31,90 € l'unité dès 10 menus commandés.</p>`,
  },

  // ----------------------------- MARQUE-PAGES ------------------------------
  // Mis en vente le 27/10/2026 (gérant : « j'ai reçu les articles… mets en vente, sur le site, les maquettes »).
  // Fiche dédiée (src/components/marquePages/MarquePagesFiche.jsx) = les maquettes enregistrées le 24/10 :
  // modèle 1 v17, modèle 2 v16, métal v4 — SANS l'encadré précommande. Prix, formats, boîtes, gravure et stock :
  // src/lib/marquePages.js (le même calcul sur la fiche et au paiement). Une variante = une couleur (ou un tableau).
  {
    slug: "marque-page-bois-pompon",
    name: "Marque-page en bois, pompon doré",
    badge: "Nouveau",
    marquePages: { modele: 1, gravure: true },
    noEngravePreview: true,
    weight: 30,
    pickup: false,
    letter: true,
    title: "Marque-page en bois à personnaliser, avec pompon doré",
    category: "cadeaux",
    type: "Marque-page personnalisé",
    tagline: "Un marque-page en bois avec son pompon doré, à garder tel quel ou à faire graver d'un dessin, d'une photo ou d'un texte.",
    personalizable: true,
    personalizationLabel: "Gravure face et dos : texte, dessin ou photo",
    images: ["/marque-pages/m1/nanmu.jpg", "/marque-pages/m1/buis.jpg", "/marque-pages/m1/santal.jpg", "/marque-pages/m1/palissandre.jpg", "/marque-pages/m1/ebene.jpg", "/marque-pages/m1/suanzhi.jpg", "/marque-pages/m1/exemple-ex1.jpg", "/marque-pages/m1/exemple-ex2.jpg", "/marque-pages/m1/exemple-ex3.jpg", "/marque-pages/m1/exemple-ex4.jpg", "/marque-pages/m1/exemple-ex5.jpg", "/marque-pages/m1/exemple-ex6.jpg", "/marque-pages/m1/exemple-ex7.jpg", "/marque-pages/m1/groupe.jpg", "/marque-pages/m1/ambiance.jpg", "/marque-pages/m1/eventail.jpg"],
    variants: [
      { id: "mp1-caramel", title: "Caramel", price: 9.9, image: "/marque-pages/m1/nanmu.jpg" },
      { id: "mp1-blond", title: "Blond clair", price: 9.9, image: "/marque-pages/m1/buis.jpg" },
      { id: "mp1-rouge", title: "Rouge", price: 9.9, image: "/marque-pages/m1/santal.jpg" },
      { id: "mp1-cuivre", title: "Cuivré", price: 9.9, image: "/marque-pages/m1/palissandre.jpg" },
      { id: "mp1-anthracite", title: "Gris anthracite", price: 9.9, image: "/marque-pages/m1/ebene.jpg" },
      { id: "mp1-sable", title: "Gris sable", price: 9.9, image: "/marque-pages/m1/suanzhi.jpg" },
    ],
    descriptionHtml: `<p><strong>Un marque-page en bois avec son pompon doré, à garder tel quel ou à faire graver dans notre atelier en France.</strong></p>
<p>Six couleurs au choix : caramel, blond clair, rouge, cuivré, gris anthracite et gris sable. Le bois a ses nuances : deux marque-pages ne sont jamais tout à fait identiques.</p>
<h3>Offrez-le en boîte cadeau</h3>
<p>Une boîte cadeau bleu nuit pour un, deux ou quatre marque-pages : chaque marque-page tient dans son élastique. La boîte coûte 4,90 € pour un, 5,90 € pour deux, 7,90 € pour quatre.</p>
<h3>La gravure</h3>
<p>Le marque-page seul est à 9,90 €. Pour le personnaliser, choisissez un dessin ou une photo (+4 €), un texte (+3 €), ou les deux, sur la face comme au dos : la première gravure est offerte. Vous choisissez l'écriture parmi les huit du site.</p>`,
  },
  {
    slug: "marque-page-bois-oiseau",
    name: "Marque-page ajouré, oiseau et magnolia",
    badge: "Nouveau",
    marquePages: { modele: 2, gravure: true },
    noEngravePreview: true,
    weight: 30,
    pickup: false,
    letter: true,
    title: "Marque-page en bois ajouré, oiseau bleu et magnolia, avec cordon à perles de verre",
    category: "cadeaux",
    type: "Marque-page personnalisé",
    tagline: "Un marque-page en bois à la demi-lune ajourée et à l'oiseau bleu imprimé, avec son cordon à perles de verre.",
    personalizable: true,
    personalizationLabel: "Gravure face et verso : texte, dessin ou photo",
    images: ["/marque-pages/m2/blond.jpg", "/marque-pages/m2/roux.jpg", "/marque-pages/m2/sable.jpg", "/marque-pages/m2/noir.jpg", "/marque-pages/m2/exemple-ex1.jpg", "/marque-pages/m2/exemple-ex2.jpg", "/marque-pages/m2/exemple-ex3.jpg", "/marque-pages/m2/exemple-ex4.jpg", "/marque-pages/m2/exemple-ex5.jpg", "/marque-pages/m2/exemple-ex6.jpg", "/marque-pages/m2/groupe.jpg"],
    variants: [
      { id: "mp2-blond", title: "Blond clair", price: 13.9, image: "/marque-pages/m2/blond.jpg" },
      { id: "mp2-roux", title: "Brun roux", price: 13.9, image: "/marque-pages/m2/roux.jpg" },
      { id: "mp2-sable", title: "Sable", price: 13.9, image: "/marque-pages/m2/sable.jpg" },
      { id: "mp2-brun", title: "Brun foncé", price: 13.9, image: "/marque-pages/m2/noir.jpg" },
    ],
    descriptionHtml: `<p><strong>Un marque-page en bois à la demi-lune ajourée, avec un oiseau bleu sur une branche de magnolia imprimé en couleurs.</strong></p>
<p>Quatre couleurs de bois : blond clair, brun roux, sable et brun foncé. Un cordon brun à deux perles de verre complète le marque-page.</p>
<h3>Offrez-le en boîte cadeau</h3>
<p>Une boîte cadeau bleu nuit pour un, deux ou quatre marque-pages : chaque marque-page tient dans son élastique. La boîte coûte 4,90 € pour un, 5,90 € pour deux, 7,90 € pour quatre.</p>
<h3>Gravé sur la face et au verso</h3>
<p>Sur la face, deux emplacements dans le bois : au-dessus de la fenêtre ajourée et à gauche de la branche. Faites-y graver un prénom ou un mot (+3 €), en haut sur une ligne ou en bas, écrit à la verticale ; au-dessus de la fenêtre, vous pouvez aussi faire graver votre photo, en noir et blanc (+4 €), comme un portrait. Le dessin de l'oiseau est déjà là : aucun autre dessin ne s'y ajoute. Au verso, le bois est nu, avec deux emplacements aussi (en haut, au milieu) : chacun reçoit un texte (+3 €) dans l'écriture de votre choix parmi les huit du site, un dessin numéroté, un cadre autour de votre texte ou votre photo gravée en noir et blanc (+4 €). Gravez un seul emplacement ou plusieurs, c'est vous qui choisissez : la première gravure est offerte.</p>`,
  },
  {
    slug: "marque-page-metal-peinture",
    name: "Marque-page en métal doré, peintures célèbres",
    badge: "Nouveau",
    marquePages: { modele: 3, gravure: false },
    noEngravePreview: true,
    weight: 40,
    pickup: false,
    letter: true,
    title: "Marque-page en métal doré, Van Gogh et Monet, avec pompon",
    category: "cadeaux",
    type: "Marque-page",
    tagline: "Un marque-page en métal doré, finement découpé et émaillé d'après un tableau de Van Gogh ou de Monet, avec son pompon. Huit tableaux au choix.",
    personalizable: false,
    images: ["/marque-pages/metal/01-amandier-en-fleurs-van-gogh.jpg", "/marque-pages/metal/02-iris-van-gogh.jpg", "/marque-pages/metal/09-nympheas-monet-pompon.jpg", "/marque-pages/metal/10-roses-blanches-van-gogh-pompon-dore.jpg", "/marque-pages/metal/11-iris-van-gogh-pompon-dore.jpg", "/marque-pages/metal/14-nympheas-monet-pompon-dore.jpg", "/marque-pages/metal/22-nympheas-papillon-monet-coffret.jpg", "/marque-pages/metal/24-tournesols-van-gogh-timbres.jpg"],
    variants: [
      { id: "mp3-amandier", title: "Amandier en fleurs", price: 15.9, image: "/marque-pages/metal/01-amandier-en-fleurs-van-gogh.jpg" },
      { id: "mp3-iris", title: "Iris", price: 15.9, image: "/marque-pages/metal/02-iris-van-gogh.jpg" },
      { id: "mp3-nympheas", title: "Nymphéas", price: 15.9, image: "/marque-pages/metal/09-nympheas-monet-pompon.jpg" },
      { id: "mp3-roses", title: "Roses blanches", price: 15.9, image: "/marque-pages/metal/10-roses-blanches-van-gogh-pompon-dore.jpg" },
      { id: "mp3-iris-dore", title: "Iris · pompon doré", price: 15.9, image: "/marque-pages/metal/11-iris-van-gogh-pompon-dore.jpg" },
      { id: "mp3-nympheas-dore", title: "Nymphéas · pompon doré", price: 15.9, image: "/marque-pages/metal/14-nympheas-monet-pompon-dore.jpg" },
      { id: "mp3-papillon", title: "Papillon · coffret", price: 19.9, weight: 90, colis: true, image: "/marque-pages/metal/22-nympheas-papillon-monet-coffret.jpg" },
      { id: "mp3-tournesols", title: "Tournesols · timbres", price: 15.9, image: "/marque-pages/metal/24-tournesols-van-gogh-timbres.jpg" },
    ],
    descriptionHtml: `<p><strong>Un marque-page en métal doré, découpé et émaillé d'après une peinture célèbre : Van Gogh ou Monet.</strong> Chaque modèle reprend un tableau — l'Amandier en fleurs, les Iris, les Nymphéas, les Roses blanches, les Tournesols — avec son pompon assorti et sa carte illustrée.</p>
<h3>Offrez-le en boîte cadeau</h3>
<p>Une boîte cadeau bleu nuit pour un, deux ou quatre marque-pages : chaque marque-page tient dans son élastique. La boîte coûte 4,90 € pour un, 5,90 € pour deux, 7,90 € pour quatre. Le modèle Papillon arrive déjà dans son propre coffret à fenêtre.</p>`,
  },

  // ----------------------------- CARNET A5 ------------------------------
  // Mis en vente le 07/11/2026 (gérant : « Papeterie avec le carnet »). Fiche dédiée (src/components/carnet/CarnetFiche.jsx)
  // = la maquette enregistrée v9 (artifact QSD8HCrAzEqrSEYA7viFMh) : 3 couleurs, quatre emplacements sur la couverture et
  // quatre au dos, texte +3 €, dessin / logo +4 €, la 1re gravure offerte (19/11/2026, src/lib/carnet.js, le même calcul au paiement). Poids estimé 380 g
  // (à peser). Photos : couvertures DESSINÉES de la maquette + exemples (vraies photos gravées à faire).
  {
    slug: "carnet-a5-grave",
    name: "Carnet A5 gravé, couverture aspect cuir",
    badge: "Nouveau",
    carnet: true,
    noEngravePreview: true,
    weight: 380,
    pickup: false,
    letter: false,
    title: "Carnet A5 gravé personnalisé, couverture aspect cuir",
    category: "cadeaux",
    type: "Carnet personnalisé",
    tagline: "Un carnet A5 à couverture rigide aspect cuir, gravé au prénom, aux initiales ou au logo de votre choix.",
    personalizable: true,
    personalizationLabel: "Gravure de la couverture et du dos : texte, dessin ou logo",
    images: ["/carnet/couverture-marron.jpg", "/carnet/couverture-noir.jpg", "/carnet/couverture-gris.jpg", "/carnet/exemple-ex1.jpg", "/carnet/exemple-ex2.jpg", "/carnet/exemple-ex3.jpg", "/carnet/exemple-ex4.jpg", "/carnet/exemple-ex5.jpg", "/carnet/exemple-ex6.jpg", "/carnet/fournisseur-couleurs.jpg", "/carnet/fournisseur-pile.jpg"],
    variants: [
      { id: "carnet-marron", title: "Marron", price: 15.9, image: "/carnet/couverture-marron.jpg" },
      { id: "carnet-noir", title: "Noir", price: 15.9, image: "/carnet/couverture-noir.jpg" },
      { id: "carnet-gris", title: "Gris", price: 15.9, image: "/carnet/couverture-gris.jpg" },
    ],
    descriptionHtml: `<p><strong>Un carnet qu'on garde.</strong> Couverture rigide aspect cuir, élastique de fermeture, 200 pages : le carnet de tous les jours devient le sien, avec son prénom, ses initiales ou votre logo gravés au laser sur la couverture.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Format :</strong> A5, 21,2 × 14,5 cm</li>
<li><strong>Couverture :</strong> rigide, aspect cuir, coins arrondis, élastique de fermeture</li>
<li><strong>Intérieur :</strong> 100 feuilles (200 pages) lignées, papier crème 80 g, avec une ligne pour la date en haut de page, reliure cousue</li>
<li><strong>Coloris :</strong> marron, noir ou gris</li>
<li><strong>Gravure :</strong> laser, réalisée sur commande dans notre atelier</li>
</ul>
<h3>Une idée pour</h3>
<ul>
<li>un cadeau de rentrée, de départ, de fin d'année pour une maîtresse</li>
<li>un carnet de voyage, de recettes ou un journal</li>
<li>un cadeau d'entreprise, gravé à votre logo</li>
</ul>`,
  },

  // ----------------------------- CADEAUX & DÉCO ------------------------------
  {
    slug: "puzzle-photo-grave",
    name: "Puzzle photo gravé",
    dimension: "21 × 15 cm", // écrite dans la commande à côté du nombre de pièces (gérant, 26/11/2026 : « tout doit être en détail »)
    badge: "Nouveau",
    noEngravePreview: true,
    weight: 95,
    pickup: false,
    letter: true,
    title: "Puzzle photo gravé sur bois — votre photo, de 24 à 100 pièces",
    category: "jeux",
    type: "Puzzle photo personnalisé",
    tagline: "Votre photo gravée sur un puzzle en bois, de 24 à 100 pièces. Un cadeau pour les grands.",
    personalizable: true,
    personalizationLabel: "Photo gravée + nombre de pièces",
    personalizationFields: [
      { key: "photo", type: "photo", label: "Votre photo à graver", text: "Choisissez une photo nette et bien éclairée, avec les visages bien visibles. Elle est gravée en noir et blanc sur le bois, puis le puzzle est découpé au laser." },
      { key: "note-age", type: "note", text: "Attention : ne convient pas aux enfants de moins de 36 mois. Petits éléments, risque d'étouffement." },
    ],
    images: ["/produits/puzzle-photo-enfants.jpg", "/produits/puzzle-photo-famille.jpg", "/produits/puzzle-photo-amis.jpg"],
    variants: [
      { id: "puzzle-photo-24", title: "24 pièces", price: 29.9 },
      { id: "puzzle-photo-48", title: "48 pièces", price: 32.9 },
      { id: "puzzle-photo-80", title: "80 pièces", price: 34.9 },
      { id: "puzzle-photo-120", title: "100 pièces", price: 37.9 },
    ],
    descriptionHtml: `<p><strong>Votre photo gravée sur un puzzle en bois, découpé au laser dans notre atelier en France.</strong></p>
<p>Une photo de famille, de vos enfants, de vos amis ou d'un animal : nous la gravons en noir et blanc sur un plateau en bois, puis nous découpons le puzzle. Un cadeau à assembler, puis à garder.</p>
<h3>Le nombre de pièces</h3>
<p>24, 48, 80 ou 100 pièces : plus il y a de pièces, plus le défi est grand. Un puzzle pensé pour les grands et les adultes.</p>
<h3>Dimensions</h3>
<ul><li>Plateau : 21 × 15 cm, un peu plus grand que nos puzzles à encastrer.</li><li>Attention : ne convient pas aux enfants de moins de 36 mois. Petits éléments, risque d'étouffement.</li></ul>`,
  },
  {
    slug: "puzzle-foret",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Forêt",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « Les animaux de la forêt », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "Les animaux de la forêt : 8 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-foret.jpg"],
    variants: [{ id: "puzzle-foret-unite", title: "Puzzle Forêt", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>Les animaux de la forêt : 8 pièces à encastrer (renard, lapin, faon, hibou, hérisson, écureuil, ourson, raton laveur), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "puzzle-savane",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Savane",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « Les animaux de la savane », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "Les animaux de la savane : 8 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-savane.jpg"],
    variants: [{ id: "puzzle-savane-unite", title: "Puzzle Savane", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>Les animaux de la savane : 8 pièces à encastrer (lion, éléphant, girafe, zèbre, rhinocéros, hippopotame, singe, crocodile), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "puzzle-australie",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Australie",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « Les animaux d'Australie », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "Les animaux d'Australie : 8 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-australie.jpg"],
    variants: [{ id: "puzzle-australie-unite", title: "Puzzle Australie", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>Les animaux d'Australie : 8 pièces à encastrer (kangourou, koala, émeu, échidné, ornithorynque, cacatoès, phalanger, dingo), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "puzzle-animaux-amerique",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Grand Nord",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « Les animaux du Grand Nord », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "Les animaux du Grand Nord : 8 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-animaux-amerique.jpg"],
    variants: [{ id: "puzzle-animaux-amerique-unite", title: "Puzzle Grand Nord", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>Les animaux du Grand Nord : 8 pièces à encastrer (bison, aigle, ours, castor, renard, lynx, faon, tamia), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "puzzle-dinosaures",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Dinosaures",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « Les dinosaures », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "Les dinosaures : 8 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-dinosaures.jpg"],
    variants: [{ id: "puzzle-dinosaures-unite", title: "Puzzle Dinosaures", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>Les dinosaures : 8 pièces à encastrer (tyrannosaure, tricératops, stégosaure, spinosaure, ptérodactyle, ankylosaure, diplodocus, parasaurolophus), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "puzzle-vehicules-secours",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Véhicules de secours",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « Les véhicules de secours », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "Les véhicules de secours : 7 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-vehicules-secours.jpg"],
    variants: [{ id: "puzzle-vehicules-secours-unite", title: "Puzzle Véhicules de secours", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>Les véhicules de secours : 7 pièces à encastrer (camion de pompiers, hélicoptère, ambulance, voiture de police, dépanneuse, bateau de sauvetage, 4×4 de secours), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "puzzle-camping",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Camping",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « L'aventure en camping », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "L'aventure en camping : 8 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-camping.jpg"],
    variants: [{ id: "puzzle-camping-unite", title: "Puzzle Camping", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>L'aventure en camping : 8 pièces à encastrer (tente, feu de camp, lanterne, sac à dos, boussole, sapin, guimauve, chaussures de marche), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "puzzle-jardin-enchante",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Jardin enchanté",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « Le jardin enchanté », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "Le jardin enchanté : 8 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-jardin-enchante.jpg"],
    variants: [{ id: "puzzle-jardin-enchante-unite", title: "Puzzle Jardin enchanté", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>Le jardin enchanté : 8 pièces à encastrer (fée, papillon, lapin, maison champignon, arrosoir, escargot, fleur, coccinelle), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "puzzle-fruits-legumes",
    dimension: "18,5 × 13,5 cm",
    name: "Puzzle en bois, Fruits & légumes",
    badge: "Nouveau",
    weight: 75, // gérant 09/10/2026 : 75 g → lettre suivie
    pickup: false,
    letter: true,
    title: "Puzzle à encastrer en bois « Les fruits et légumes », gravé au prénom de l'enfant",
    category: "jeux",
    type: "Puzzle en bois personnalisé",
    tagline: "Les fruits et légumes : 8 pièces à encastrer, avec le prénom de votre enfant gravé sur le plateau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur le plateau (compris dans le prix)",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver (compris dans le prix)", placeholder: "Ex : Lina", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Écriture du prénom", optional: true },
      { key: "note-age", type: "note", text: "Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte." },
    ],
    images: ["/produits/puzzle-fruits-legumes.jpg"],
    variants: [{ id: "puzzle-fruits-legumes-unite", title: "Puzzle Fruits & légumes", price: 19.9 }],
    descriptionHtml: `<p><strong>Un puzzle à encastrer en bois, découpé et gravé dans notre atelier en France.</strong></p>
<p>Les fruits et légumes : 8 pièces à encastrer (pomme, banane, poire, fraise, brocoli, carotte, citrouille, maïs), chacune avec son encoche pour les petits doigts.</p>
<h3>Le prénom de votre enfant</h3>
<p>Le prénom est gravé sur le plateau, compris dans le prix. Vous choisissez l'écriture parmi les huit du site. Laissez le champ vide pour un puzzle sans prénom.</p>
<h3>Dimensions et âge</h3>
<ul><li>Plateau : 18,5 × 13,5 cm.</li><li>Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.</li></ul>`,
  },
  {
    slug: "plaque-de-porte-enfant",
    name: "Plaque de porte enfant",
    noEngravePreview: true, // pas d'aperçu de gravure (lettres découpées, pas de gravure de texte)
    weight: 450,
    pickup: false,
    letter: false,
    title: "Plaque de porte personnalisée prénom & animaux – Chambre enfant",
    subcategory: "plaques",
    category: "deco",
    type: "Décoration chambre enfant",
    tagline: "Le prénom de votre enfant, entouré de ses animaux préférés.",
    personalizable: true,
    personalizationLabel: "Prénom + style d'écriture + animaux (4 max) + finition",
    personalizationFields: [
      { key: "prenom", label: "Prénom de l'enfant", placeholder: "Ex : Lina", maxLength: 20 },
      { key: "style", type: "lettering", label: "Style d'écriture (lettres découpées)", options: [
        { value: "Fleuri", label: "Fleuri", image: "/lettering/fleuri.jpeg" },
        { value: "Celtique", label: "Celtique", image: "/lettering/celtique.jpeg" },
        { value: "Art déco", label: "Art déco", image: "/lettering/art-deco.jpeg" },
        { value: "Élégant", label: "Élégant", image: "/lettering/elegant.jpeg" },
        { value: "Arrondi", label: "Arrondi", image: "/lettering/arrondi.jpeg" },
      ] },
      { key: "animaux-liste", type: "note", text: "Animaux disponibles : Lion, Éléphant, Girafe, Zèbre, Singe, Hippopotame, Ours, Renard, Cerf, Hérisson." },
      { key: "animaux", type: "textarea", label: "Animaux au choix (4 max)", placeholder: "Ex : Lion, Éléphant, Girafe, Ours", maxLength: 120 },
      { key: "finition", type: "select", label: "Finition", optional: true, options: [
        { value: "Bois brut", label: "Bois brut (naturel)" },
        { value: "Marron foncé", label: "Marron foncé (teinté)" },
      ] },
    ],
    images: [
      "/produits/catalogue/IMG_6324.png",
      "/produits/catalogue/IMG_6331.png",
      "/produits/catalogue/IMG_6330.png",
      "/produits/catalogue/IMG_6327.png",
      "/produits/catalogue/IMG_6335.png",
    ],
    variants: [
      { id: "plaque-default", title: "Plaque personnalisée", price: 29.99 },
    ],
    descriptionHtml: `<p><strong>Une décoration unique et chargée d'émotion pour la chambre de votre enfant.</strong></p>
<p>Réalisée en bois découpé avec précision, cette plaque marque l'identité de votre enfant tout en apportant une touche tendre et chaleureuse à sa décoration.</p>
<h3>Une création à votre image</h3>
<ul>
<li><strong>Prénom personnalisé</strong> — choisissez le prénom et la police.</li>
<li><strong>Animaux au choix (4 max)</strong> — Lion, Éléphant, Girafe, Zèbre, Singe, Hippopotame, Ours, Renard, Cerf, Hérisson.</li>
<li><strong>Finition au choix</strong> — bois brut naturel ou marron foncé contrasté.</li>
</ul>
<p>Idéal pour un cadeau de naissance, un baptême, un anniversaire ou simplement la déco d'une chambre.</p>`,
  },
  {
    slug: "cle-usb-personnalisee",
    name: "Clé USB personnalisée",
    weight: 80,
    pickup: false,
    letter: true,
    hidden: false, // visible
    title: "Clé USB personnalisée – Cadeau souvenir gravé sur mesure",
    subcategory: "cles-usb",
    category: "cadeaux",
    type: "Cadeau personnalisé",
    tagline: "Un souvenir gravé à conserver : mariage, entreprise, cadeau.",
    personalizable: true,
    personalizationLabel: "Texte / logo à graver",
    personalizationFields: [
      { key: "texte", label: "Texte à graver", placeholder: "Prénom, date, message…", maxLength: 40, optional: true },
      { key: "police", type: "font", label: "Police", optional: true },
      { key: "logoNote", type: "note", text: "Logo d'entreprise : envoyez votre fichier (vectoriel HD) par e-mail après la commande, avec votre numéro de commande." },
    ],
    images: ["/produits/cle_usb_cristal_argent_4gb.jpg"],
    variants: [
      { id: "usb-default", title: "Clé USB gravée", price: 14.99 },
    ],
    descriptionHtml: `<p><strong>Un objet du quotidien qui devient un souvenir unique.</strong></p>
<p>Offrez bien plus qu'une simple clé USB : un objet personnalisé qui accompagne au bureau, en voyage, ou conserve les souvenirs les plus précieux.</p>
<h3>Pourquoi vous allez l'adorer</h3>
<ul>
<li><strong>Personnalisation gravée</strong> — prénom, date, message ou logo.</li>
<li><strong>Polyvalente</strong> — usage personnel, professionnel ou cadeau souvenir.</li>
<li><strong>Finition soignée</strong> — matériaux durables, rendu haut de gamme.</li>
</ul>
<h3>Idéale pour</h3>
<ul>
<li><strong>Mariage</strong> — livrer le film de cérémonie ou les photos aux invités.</li>
<li><strong>Cadeau d'entreprise</strong> — logo gravé pour vos clients ou partenaires.</li>
<li><strong>Cadeau personnel</strong> — un souvenir gravé qui marque les esprits.</li>
</ul>`,
  },

  // ============== IMPORT CATALOGUE (test) ==============
  {
    slug: "pyramide-cristal-gravure-3d",
    portDomicileMini: 14.9, // colis cristal à domicile : jamais moins de 14,90 € (gérant, 05/11/2026 ; avant 9,90 €)
    name: "Pyramide cristal — Gravure 3D",
    hidden: true, // masqué du site (demande gérante 10/07/2026) — republiable via Gestion → Catalogue
    weight: 320,
    pickup: false, // envoi seul (retrait auto si lourd)
    letter: false,
    title: "Pyramide en cristal — gravure photo 3D personnalisée",
    subcategory: "cristal",
    crystal3d: true,
    category: "cristal",
    type: "Pyramide cristal gravée",
    tagline: "Une pyramide en cristal, avec votre photo gravée en 3D à l'intérieur.",
    // ⏸️ TEXTE RETIRÉ TEMPORAIREMENT (07/07/2026, demande gérante — À REMETTRE) :
    // remettre ces 2 champs (et retirer la photo) pour restaurer la gravure texte :
    // { key: "texte", type: "textarea", label: "Texte à graver (prénom, date, petit mot…)", placeholder: "Ex :\nFamille Martin\n2026", maxLength: 90 },
    // { key: "police", type: "font", label: "Police" },
    personalizable: true,
    personalizationLabel: "Photo à graver en 3D",
    personalizationFields: [
      { key: "photo", type: "photo", label: "Votre photo à graver en 3D", text: "Choisissez une photo nette, bien éclairée, avec le(s) visage(s) bien visible(s)." },
      { key: "note-photo-cristal", type: "note", image: "/produits/guide-photo-cristal.png", imageAlt: "Comment bien choisir sa photo pour la gravure", text: GUIDE_CRISTAL_TEXTE },
    ],
    images: ["/produits/pyramide_en_verre_de_cristal_50mm.jpg"],
    variants: [{ id: "pyramide-cristal-50mm", title: "50 mm", price: 39.9 }],
    descriptionHtml: `<p><strong>Offrez un souvenir gravé pour l'éternité.</strong></p>
<p>La photo de votre choix est gravée en 3D en profondeur à l'intérieur d'un cristal optique K9 d'une grande pureté, au laser de précision — un effet saisissant, encore sublimé posé sur un socle lumineux LED.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matériau :</strong> cristal optique K9 haute pureté</li>
<li><strong>Format :</strong> pyramide 50 mm</li>
<li><strong>Gravure :</strong> photo gravée en 3D en profondeur au laser</li>
<li><strong>Idéal :</strong> cadeau souvenir, naissance, mariage, hommage</li>
</ul>
<p><em>Un socle lumineux LED est disponible séparément.</em></p>`,
  },
  {
    slug: "bracelet-homme-cuir-tresse-acier",
    hidden: false, // visible
    name: "Bracelet Homme Tressé & Acier",
    weight: 72,
    pickup: false,
    letter: true,
    subcategory: "homme",
    title: "Bracelet homme tressé aspect cuir & acier à graver",
    category: "bijoux",
    type: "Bracelet personnalisé",
    tagline: "Tressage aspect cuir et plaque acier, gravée avec votre message.",
    personalizable: true,
    personalizationLabel: "Texte à graver + police",
    // La gravure est PAYANTE (+3 €) et chiffrée ici, dans le code : le prix et les
    // options peuvent être réécrits depuis l'admin, mais PAS `engravingPricing`
    // (il n'est pas dans les champs surchargeables de catalog.js) — le supplément
    // tient donc quoi qu'il arrive. Le champ est facultatif et TOUJOURS visible :
    // vide = bracelet sans gravure, rempli = +3 €.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // les options ayant été renommées en simples couleurs depuis l'admin, la fiche
    // « à graver » s'était retrouvée sans AUCUN champ à remplir.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Ce bracelet se porte tel quel, ou gravé sur sa plaque acier. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver (+3 €)", placeholder: "Prénom, date, message…", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet_cuir_tresse_a_graver_argente.jpg",
      "/produits/bracelet_cuir_tresse_a_graver_dore.jpg",
      "/produits/bracelet_cuir_tresse_a_graver_noir.jpg",
    ],
    // Stock suivi PAR COULEUR (stockId) ; le prix change selon Sans/Avec gravure.
    variants: [
      { id: "cuir-tresse-argente-sans", title: "Argenté / Sans texte", price: 24.90, stockId: "cuir-argent", image: "/produits/bracelet_cuir_tresse_a_graver_argente.jpg" },
      { id: "cuir-tresse-argente-texte", title: "Argenté / Avec texte", price: 28.90, stockId: "cuir-argent", image: "/produits/bracelet_cuir_tresse_a_graver_argente.jpg" },
      { id: "cuir-tresse-dore-sans", title: "Doré / Sans texte", price: 24.90, stockId: "cuir-dore", image: "/produits/bracelet_cuir_tresse_a_graver_dore.jpg" },
      { id: "cuir-tresse-dore-texte", title: "Doré / Avec texte", price: 28.90, stockId: "cuir-dore", image: "/produits/bracelet_cuir_tresse_a_graver_dore.jpg" },
      { id: "cuir-tresse-noir-sans", title: "Noir / Sans texte", price: 24.90, stockId: "cuir-noire", image: "/produits/bracelet_cuir_tresse_a_graver_noir.jpg" },
      { id: "cuir-tresse-noir-texte", title: "Noir / Avec texte", price: 28.90, stockId: "cuir-noire", image: "/produits/bracelet_cuir_tresse_a_graver_noir.jpg" },
    ],
    descriptionHtml: `<p>Un bracelet masculin et intemporel : <strong>tressage souple aspect cuir</strong> associé à une <strong>plaque en acier inoxydable</strong> gravable.</p>
<p>Gravez un prénom, une date ou un message pour en faire un cadeau unique (Fête des Pères, anniversaire, Noël).</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matières :</strong> tressage aspect cuir + acier inoxydable</li>
<li><strong>Finitions :</strong> plaque argentée, dorée ou noire</li>
<li><strong>Gravure :</strong> laser, réalisée sur commande</li>
</ul>`,
  },
  {
    slug: "porte-cles-cuir-a-graver",
    name: "Porte-clés aspect cuir à graver",
    weight: 50,
    pickup: false,
    letter: true,
    title: "Porte-clés aspect cuir à graver personnalisé",
    subcategory: "porte-cles",
    category: "cadeaux",
    type: "Porte-clés personnalisé",
    tagline: "Un porte-clés aspect cuir, gravé avec votre message ou votre photo.",
    personalizable: true,
    personalizationLabel: "Texte ou photo à graver",
    // Comme la pièce en laiton : texte OU photo, au choix de la cliente.
    // 1re gravure incluse (texte ou photo) ; le texte au dos en plus est payant (+3 €).
    engravingPricing: { textKeys: ["textePhoto"], textExtra: 3 },
    personalizationFields: [
      { key: "gravure", type: "select", label: "Que voulez-vous faire graver ?", options: [
        { value: "texte", label: "Un texte" },
        { value: "photo", label: "Une photo" },
      ] },
      { key: "texte", label: "Texte à graver", placeholder: "Prénom, date, coordonnées GPS…", maxLength: 30, showIfField: "gravure", showIfValue: "texte" },
      { key: "police", type: "font", label: "Police de gravure", optional: true, showIfField: "gravure", showIfValue: "texte" },
      { key: "photo", type: "photo", label: "Photo à graver", showIfField: "gravure", showIfValue: "photo",
        text: "Une photo nette et bien éclairée donne le meilleur résultat. Les portraits rapprochés et les silhouettes se gravent très bien ; les scènes très détaillées rendent moins bien sur une surface aussi petite." },
      { key: "textePhoto", label: "Texte au dos (+3 €)", maxLength: 30, optional: true, showIfField: "gravure", showIfValue: "photo" },
      { key: "policePhoto", type: "font", label: "Police du texte au dos", optional: true, showIfField: "gravure", showIfValue: "photo" },
    ],
    images: [
      "/produits/porte_cles_vierges_en_cuir_marron.jpg",
      "/produits/porte_cles_vierges_en_cuir_noir.jpg",
    ],
    variants: [
      { id: "porte-cles-cuir-marron", title: "Marron", price: 7.9, image: "/produits/porte_cles_vierges_en_cuir_marron.jpg" },
      { id: "porte-cles-cuir-noir", title: "Noir", price: 7.9, image: "/produits/porte_cles_vierges_en_cuir_noir.jpg" },
    ],
    descriptionHtml: `<p>Un <strong>porte-clés aspect cuir</strong>, gravé au laser avec le texte de votre choix : prénom, date, petit mot ou coordonnées GPS d'un lieu qui compte.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> matière souple aspect cuir</li>
<li><strong>Coloris :</strong> marron ou noir</li>
<li><strong>Gravure :</strong> laser, réalisée sur commande — <strong>texte ou photo</strong>, au choix</li>
</ul>
<p>Un petit cadeau qui fait toujours plaisir, à offrir ou à s'offrir.</p>`,
  },

  // ===== Cristaux 3D =====
  {
    slug: "trophee-cristal-vierge-3d",
    portDomicileMini: 14.9, // colis cristal à domicile : jamais moins de 14,90 € (gérant, 05/11/2026 ; avant 9,90 €)
    name: "Trophée cristal — Gravure 3D",
    hidden: true, // masqué du site (demande gérante 10/07/2026) — republiable via Gestion → Catalogue
    weight: 600, pickup: false, letter: false,
    title: "Trophée en cristal — gravure texte personnalisée",
    subcategory: "cristal",
    crystal3d: true,
    category: "cristal", type: "Trophée cristal gravé",
    tagline: "Un trophée en cristal, gravé avec le texte de votre choix (nom, date, dédicace).",
    personalizable: true, personalizationLabel: "Texte à graver",
    personalizationFields: [
      { key: "texte", type: "textarea", label: "Texte à graver (nom, événement, date, dédicace…)", placeholder: "Ex :\nMeilleur joueur 2026\nTournoi de printemps — Juin 2026", maxLength: 120 },
      { key: "police", type: "font", label: "Police" },
    ],
    images: ["/produits/trophee_en_cristal_vierge_14_cm.jpg"],
    variants: [{ id: "trophee-cristal-14cm", title: "14 cm", price: 69.9 }],
    descriptionHtml: `<p>Un <strong>trophée en cristal optique K9</strong> gravé avec le texte de votre choix (nom, date, dédicace). Une pièce d'exception pour un hommage, une remise de prix ou un souvenir précieux.</p>
<ul><li>Cristal optique K9 haute pureté</li><li>Hauteur 14 cm</li><li>Gravure texte interne au laser</li></ul>
<p><em>Sublimé par un socle lumineux LED (disponible séparément).</em></p>`,
  },
  {
    slug: "cristal-photo-3d-vertical",
    portDomicileMini: 14.9, // colis cristal à domicile : jamais moins de 14,90 € (gérant, 05/11/2026 ; avant 9,90 €)
    name: "Cristal Photo 3D — Vertical",
    weight: 900, pickup: false, letter: false,
    title: "Cristal photo 3D vertical (portrait) — gravure personnalisée en France",
    subcategory: "cristal",
    crystal3d: true,
    category: "cristal", type: "Cristal photo 3D",
    tagline: "Votre photo gravée en 3D au cœur du cristal — format portrait.",
    featured: true,
    personalizable: true, personalizationLabel: "Photo à graver (+ texte optionnel)",
    personalizationFields: [
      { key: "photo", type: "photo", label: "Votre photo à graver en 3D", text: "Choisissez une photo nette, bien éclairée, avec les visages bien visibles. Plus il y a de personnes, plus il faut un grand cristal pour que chaque visage reste net. La gravure 3D met en valeur les personnes (ou l'animal / l'objet) de la photo : le décor d'arrière-plan n'est pas reproduit — c'est cette mise en valeur du sujet qui crée le bel effet 3D dans le cristal." },
      // ⏸️ TEXTE RETIRÉ TEMPORAIREMENT (07/07/2026, demande gérante — À REMETTRE) :
      { key: "texte", label: "Texte à graver (optionnel, +5 €) — prénom, date, message", placeholder: "Prénom, date, petit mot…", maxLength: 40, optional: true },
      { key: "police", type: "font", label: "Police (si texte)", optional: true },
      { key: "textePos", type: "select", label: "Où placer le texte ? (si texte)", optional: true, options: [{ value: "bas", label: "En bas (sous la photo)" }, { value: "haut", label: "En haut" }, { value: "gauche", label: "À gauche" }, { value: "droite", label: "À droite" }] },
      { key: "note-photo-cristal", type: "note", image: "/produits/guide-photo-cristal.png", imageAlt: "Comment bien choisir sa photo pour la gravure", text: GUIDE_CRISTAL_TEXTE },
      { key: "note-socle", type: "note", image: "/produits/socle-led-rectangle.jpg", imageByVariant: { "cristal-v-petit": "/produits/socle-led-carre.jpg" }, imageAlt: "Socle lumineux LED multicolore", text: "Socle lumineux LED multicolore (en option) : pose et illumine votre cristal avec des LED multicolores, les couleurs changent au toucher. Il fonctionne sur une prise secteur et tout est fourni — câble USB + adaptateur de prise. L'effet 3D est sublimé, surtout le soir. Petit socle carré pour la taille Petit ; grand socle pour les tailles Moyen, Grand et XL." },
      { key: "socle", type: "select", label: "Ajouter un socle lumineux LED multicolore", optional: true, priced: true, options: [{ value: "", label: "Sans socle" }, { value: "oui", label: "Avec socle LED" }] },
    ],
    // stockId : le socle LED est un vrai article acheté en quantité limitée →
    // suivi en stock comme un produit (petit socle carré / grand socle rectangle).
    engravingPricing: { flatExtras: [{ key: "socle", value: "oui", amount: 19.9, amountByVariant: { "cristal-v-petit": 14.9 }, weight: 550, weightByVariant: { "cristal-v-petit": 300 }, stockId: "socle-led-rectangle", stockIdByVariant: { "cristal-v-petit": "socle-led-carre" } }, { key: "texte", amount: 5 }] },
    video: "/produits/cristal-video-vertical.mp4",
    videoPoster: "/produits/cristal-video-vertical-poster.jpg",
    images: [
      "/produits/cristal-v-femme.jpg",
      "/produits/cristal-v-enfant-chat.jpg",
      "/produits/cristal-v-couple.jpg",
      "/produits/cristal-v-enfant-chien.jpg",
      "/produits/cristal-v-jeunes.jpg",
      "/produits/cristal-bloc-v-creme.jpg",
      "/produits/cristal-v-guide.png",
    ],
    variants: [
      { id: "cristal-v-petit", stockId: "bloc-cristal-petit", title: "Petit — 5×5×8 cm · Couple (1-2)", price: 39.9, weight: 750 },
      { id: "cristal-v-moyen", stockId: "bloc-cristal-moyen", title: "Moyen — 5×6×10 cm · 2-3 personnes", price: 59.9, weight: 1100 },
      { id: "cristal-v-grand", stockId: "bloc-cristal-grand", title: "Grand — 6×8×12 cm · Famille (2-4)", price: 99.9, weight: 1800 },
      { id: "cristal-v-xl", stockId: "bloc-cristal-xl", title: "XL — 6×10×15 cm · Grand groupe (5-6)", price: 149.9, weight: 2800 },
    ],
    descriptionHtml: `<p><strong>Votre photo sculptée en 3D au cœur du cristal.</strong> Un cadeau qui capte la lumière — et l'émotion.</p>
<p>Votre image est gravée en trois dimensions à l'intérieur d'un <strong>cristal optique K9</strong> de haute pureté, au laser de précision, dans notre atelier <strong>en France</strong>. Les visages semblent flotter dans le cristal.</p>
<h3>Socle lumineux LED (en option)</h3>
<p>Ajoutez le socle lumineux <strong>multicolore</strong> pour illuminer votre cristal de LED multicolores. La forme du socle et son alimentation sont indiquées au moment du choix, selon la taille.</p>
<h3>Idéal pour</h3>
<p>Un couple, une naissance, une famille, un mariage, un hommage. Cristal optique K9, gravure photo 3D interne au laser, gravé en France.</p>`,
  },
  {
    slug: "cristal-photo-3d-horizontal",
    portDomicileMini: 14.9, // colis cristal à domicile : jamais moins de 14,90 € (gérant, 05/11/2026 ; avant 9,90 €)
    name: "Cristal Photo 3D — Horizontal",
    weight: 900, pickup: false, letter: false,
    title: "Cristal photo 3D horizontal (paysage) — gravure personnalisée en France",
    subcategory: "cristal",
    crystal3d: true,
    category: "cristal", type: "Cristal photo 3D",
    tagline: "Votre photo gravée en 3D au cœur du cristal — format paysage.",
    featured: true,
    personalizable: true, personalizationLabel: "Photo à graver (+ texte optionnel)",
    personalizationFields: [
      { key: "photo", type: "photo", label: "Votre photo à graver en 3D", text: "Choisissez une photo nette, bien éclairée, avec les visages bien visibles. Plus il y a de personnes, plus il faut un grand cristal pour que chaque visage reste net. La gravure 3D met en valeur les personnes (ou l'animal / l'objet) de la photo : le décor d'arrière-plan n'est pas reproduit — c'est cette mise en valeur du sujet qui crée le bel effet 3D dans le cristal." },
      // ⏸️ TEXTE RETIRÉ TEMPORAIREMENT (07/07/2026, demande gérante — À REMETTRE) :
      { key: "texte", label: "Texte à graver (optionnel, +5 €) — prénom, date, message", placeholder: "Prénom, date, petit mot…", maxLength: 40, optional: true },
      { key: "police", type: "font", label: "Police (si texte)", optional: true },
      { key: "textePos", type: "select", label: "Où placer le texte ? (si texte)", optional: true, options: [{ value: "bas", label: "En bas (sous la photo)" }, { value: "haut", label: "En haut" }, { value: "gauche", label: "À gauche" }, { value: "droite", label: "À droite" }] },
      { key: "note-photo-cristal", type: "note", image: "/produits/guide-photo-cristal.png", imageAlt: "Comment bien choisir sa photo pour la gravure", text: GUIDE_CRISTAL_TEXTE },
      { key: "note-socle", type: "note", image: "/produits/socle-led-rectangle.jpg", imageAlt: "Socle lumineux LED multicolore", text: "Socle lumineux LED multicolore (en option) : pose et illumine votre cristal avec des LED multicolores, les couleurs changent au toucher. Il fonctionne sur une prise secteur et tout est fourni — câble USB + adaptateur de prise. L'effet 3D est sublimé, surtout le soir. Couché, le cristal se pose sur le grand socle rectangle, pour toutes les tailles." },
      { key: "socle", type: "select", label: "Ajouter un socle lumineux LED multicolore", optional: true, priced: true, options: [{ value: "", label: "Sans socle" }, { value: "oui", label: "Avec socle LED" }] },
    ],
    // Même stock que le bloc vertical : les socles sont communs aux deux formats.
    // Couché, même le Petit (8 cm de long) prend le grand socle rectangle 13 × 7 cm (gérant, 29/10/2026) ;
    // le petit socle carré ne sert qu'au vertical Petit (gérant, 20/11/2026 : trop petit pour le Moyen).
    engravingPricing: { flatExtras: [{ key: "socle", value: "oui", amount: 19.9, weight: 550, stockId: "socle-led-rectangle" }, { key: "texte", amount: 5 }] },
    video: "/produits/cristal-video-horizontal.mp4",
    videoPoster: "/produits/cristal-video-horizontal-poster.jpg",
    images: [
      "/produits/cristal-h-amis.jpg",
      "/produits/cristal-h-famille.jpg",
      "/produits/cristal-h-demo-couple.jpg",
      "/produits/cristal-bloc-h-creme.jpg",
      "/produits/cristal-h-guide.png",
    ],
    variants: [
      { id: "cristal-h-petit", stockId: "bloc-cristal-petit", title: "Petit — 8×5×5 cm · Couple (1-2)", price: 39.9, weight: 750 },
      { id: "cristal-h-moyen", stockId: "bloc-cristal-moyen", title: "Moyen — 10×6×5 cm · 2-3 personnes", price: 59.9, weight: 1100 },
      { id: "cristal-h-grand", stockId: "bloc-cristal-grand", title: "Grand — 12×8×6 cm · Famille (2-4)", price: 99.9, weight: 1800 },
      { id: "cristal-h-xl", stockId: "bloc-cristal-xl", title: "XL — 15×10×6 cm · Grand groupe (5-6)", price: 149.9, weight: 2800 },
    ],
    descriptionHtml: `<p><strong>Votre photo sculptée en 3D au cœur du cristal.</strong> Format paysage, idéal pour un couple, un groupe ou une photo large.</p>
<p>Votre image est gravée en trois dimensions à l'intérieur d'un <strong>cristal optique K9</strong> de haute pureté, au laser de précision, dans notre atelier <strong>en France</strong>. Les visages semblent flotter dans le cristal.</p>
<h3>Socle lumineux LED (en option)</h3>
<p>Ajoutez le socle lumineux <strong>multicolore</strong> pour illuminer votre cristal de LED multicolores. La forme du socle et son alimentation sont indiquées au moment du choix, selon la taille.</p>
<h3>Idéal pour</h3>
<p>Une famille, un groupe d'amis, un couple, un mariage, un hommage. Cristal optique K9, gravure photo 3D interne au laser, gravé en France.</p>`,
  },

  {
    // « Cristaux déjà gravés » (maquette validée v14, en ligne le 10/10/2026). Le client choisit sur la page
    // dédiée /cristaux-graves (modèle, dessin ou signe du zodiaque, format, taille, texte, socle) : la fiche
    // /produit/cristal-deja-grave y redirige (pageDediee). Ce produit porte les PRIX DE CONFIANCE du paiement.
    slug: "cristal-deja-grave",
    portDomicileMini: 14.9, // colis cristal à domicile : jamais moins de 14,90 € (gérant, 05/11/2026 ; avant 9,90 €)
    name: "Cristal déjà gravé",
    badge: "Nouveau",
    pageDediee: "/cristaux-graves",
    weight: 900, pickup: false, letter: false,
    title: "Cristaux déjà gravés — modèles, dessins et signes du zodiaque gravés en 3D",
    category: "cristal", subcategory: "cristal", type: "Cristal gravé 3D",
    tagline: "Un modèle déjà gravé, un dessin ou votre signe du zodiaque, au cœur d'un cristal optique K9.",
    personalizable: true, personalizationLabel: "Modèle gravé + options",
    personalizationFields: [
      { key: "modele", label: "Modèle gravé", optional: true, maxLength: 80 },
      { key: "format", type: "select", label: "Format", optional: true, options: [{ value: "Vertical", label: "Vertical" }, { value: "Horizontal", label: "Horizontal" }] },
      { key: "texte", label: "Texte gravé en plus (+5 €)", optional: true, maxLength: 40 },
      { key: "police", type: "font", label: "Écriture (si texte)", optional: true },
      { key: "textePos", type: "select", label: "Place du texte", optional: true, options: [{ value: "bas", label: "En bas" }, { value: "haut", label: "En haut" }, { value: "gauche", label: "À gauche" }, { value: "droite", label: "À droite" }] },
      { key: "zOption", type: "select", label: "Zodiaque : gravure", optional: true, options: [{ value: "", label: "Sans" }, { value: "nom", label: "Le nom gravé (+5 €)" }, { value: "tout", label: "Tout gravé : nom, date, heure, ville (+8 €)" }] },
      { key: "zPrenom", label: "Prénom ou nom (zodiaque)", optional: true, maxLength: 24 },
      { key: "zDate", label: "Date et heure de naissance (zodiaque)", optional: true, maxLength: 30 },
      { key: "zVille", label: "Ville où la personne habite (zodiaque)", optional: true, maxLength: 24 },
      { key: "socle", type: "select", label: "Socle lumineux LED", optional: true, priced: true, options: [{ value: "", label: "Sans socle" }, { value: "oui", label: "Avec socle LED" }] },
    ],
    // Même socle que les blocs photo (petit carré = vertical Petit, Moyen, Grand ; grand = vertical XL et tout l'horizontal) ; zodiaque : « Le nom » +5 € ou « Tout gravé » +8 €.
    engravingPricing: { flatExtras: [
      { key: "socle", value: "oui", amount: 19.9, amountByVariant: { "cristal-grave-v-petit": 14.9 }, weight: 550, weightByVariant: { "cristal-grave-v-petit": 300 }, stockId: "socle-led-rectangle", stockIdByVariant: { "cristal-grave-v-petit": "socle-led-carre" } },
      // Texte des modèles et dessins : +5 €, comme les cristaux photo (gérant, 07/10/2026 : « le texte c'est payant »).
      { key: "texte", amount: 5 },
      { key: "zOption", value: "nom", amount: 5 },
      { key: "zOption", value: "tout", amount: 8 },
    ] },
    images: ["/produits/cristaux-graves/bouddha.jpg", "/produits/cristaux-graves/rose.jpg", "/produits/cristaux-graves/colibri.jpg"],
    variants: [
      { id: "cristal-grave-v-petit", stockId: "bloc-cristal-petit", title: "Vertical · Petit — 5×5×8 cm", price: 39.9, weight: 750 },
      { id: "cristal-grave-v-moyen", stockId: "bloc-cristal-moyen", title: "Vertical · Moyen — 5×6×10 cm", price: 59.9, weight: 1100 },
      { id: "cristal-grave-v-grand", stockId: "bloc-cristal-grand", title: "Vertical · Grand — 6×8×12 cm", price: 99.9, weight: 1800 },
      { id: "cristal-grave-v-xl", stockId: "bloc-cristal-xl", title: "Vertical · XL — 6×10×15 cm", price: 149.9, weight: 2800 },
      { id: "cristal-grave-h-petit", stockId: "bloc-cristal-petit", title: "Horizontal · Petit — 8×5×5 cm", price: 39.9, weight: 750 },
      { id: "cristal-grave-h-moyen", stockId: "bloc-cristal-moyen", title: "Horizontal · Moyen — 10×6×5 cm", price: 59.9, weight: 1100 },
      { id: "cristal-grave-h-grand", stockId: "bloc-cristal-grand", title: "Horizontal · Grand — 12×8×6 cm", price: 99.9, weight: 1800 },
      { id: "cristal-grave-h-xl", stockId: "bloc-cristal-xl", title: "Horizontal · XL — 15×10×6 cm", price: 149.9, weight: 2800 },
    ],
    descriptionHtml: `<p><strong>Des cristaux déjà gravés, prêts à offrir.</strong> Un modèle de nos créations, un dessin ou votre signe du zodiaque, gravé en 3D au cœur d'un cristal optique K9, dans notre atelier en France.</p>
<p>Vous choisissez le format (vertical ou horizontal), la taille, un texte en plus si vous le souhaitez, et le socle lumineux en option.</p>`,
  },
  // ===== Bracelets =====
  {
    slug: "bracelet-homme-chaine-acier",
    name: "Bracelet Homme Chaîne Acier",
    weight: 72, pickup: false, letter: true, subcategory: "homme",
    title: "Bracelet homme chaîne acier à graver",
    category: "bijoux", type: "Bracelet personnalisé",
    engraveGourmette3d: true, // aperçu 3D : plaque gravée sur chaîne acier
    tagline: "Chaîne en acier inoxydable, plaque gravée avec votre message.",
    personalizable: true, personalizationLabel: "Texte à graver + police",
    // Gravure PAYANTE (+3 €) — « option B » choisie par le gérant le 15/09/2026 :
    // le prix du bijou NU reste celui d'avant, la gravure s'ajoute par-dessus.
    // Chiffré ici car `engravingPricing` n'est pas surchargeable depuis l'admin :
    // le supplément tient même si les prix ou les options changent dans Gestion.
    // Le champ est facultatif et toujours visible → vide = bijou sans gravure.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La plaque de la chaîne se grave : un prénom, une date, un message. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver (+3 €)", placeholder: "Prénom, date, message…", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet_homme_chaine_a_graver_argente.jpg",
    ],
    // PRIX BAISSÉ le 15/09/2026 à la demande du gérant (38,90 → 27,90 dans le code,
    // soit 24,90 € barré et 22,41 € payés au lieu de 31,41 €).
    variants: [
      { id: "chaine-acier-argente", title: "Argenté", price: 27.90 },
    ],
    descriptionHtml: `<p>Bracelet homme en <strong>acier inoxydable</strong>, plaque gravable au laser. Solide, élégant, intemporel.</p>
<ul><li>Acier inoxydable</li><li>Fermoir sécurisé</li><li>Gravure prénom, date ou message</li></ul>`,
  },
  {
    slug: "bracelet-femme-acier",
    name: "Bracelet Femme Acier",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet femme acier à graver",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Un bracelet fin en acier doré, gravé avec votre message.",
    personalizable: true, personalizationLabel: "Texte à graver + police",
    // Gravure PAYANTE (+3 €) — « option B » choisie par le gérant le 15/09/2026 :
    // le prix du bijou NU reste celui d'avant, la gravure s'ajoute par-dessus.
    // Chiffré ici car `engravingPricing` n'est pas surchargeable depuis l'admin :
    // le supplément tient même si les prix ou les options changent dans Gestion.
    // Le champ est facultatif et toujours visible → vide = bijou sans gravure.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La plaque du bracelet se grave : un prénom, une date, un message. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver (+3 €)", placeholder: "Prénom, date, message…", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet_a_graver_dore.jpg",
      "/produits/bracelet-femme-acier-grave.jpg", // exemple gravé (photos gérante, 31/08/2026)
      "/produits/bracelet-femme-acier-porte.jpg", // porté au poignet
    ],
    variants: [{ id: "bracelet-femme-acier-dore", title: "Doré", price: 27.90 }],
    descriptionHtml: `<p>Bracelet femme délicat en <strong>acier inoxydable doré</strong>, à personnaliser par gravure.</p>
<ul><li>Acier inoxydable</li><li>Gravure fine au laser</li></ul>`,
  },
  {
    slug: "bracelet-empreinte-pied-bebe",
    badge: "Naissance",
    name: "Bracelet Empreinte Pied de Bébé",
    weight: 72, pickup: false, letter: true, subcategory: "bebe",
    title: "Bracelet empreinte pied de bébé à graver",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Le souvenir d'une naissance, gravé à porter sur soi.",
    personalizable: true, personalizationLabel: "Prénom & date + police",
    // Gravure : +3 € (18/10/2026, « tout à trois euros, pas de premier offert »).
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "texte", label: "Prénom et/ou date de naissance (+3 €)", placeholder: "Ex : Lina — 12.06.2024", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet_empreinte_de_pied_de_bebe_a_graver_argente.jpg",
      "/produits/bracelet_empreinte_de_pied_de_bebe_a_graver_dore.jpg",
    ],
    variants: [
      { id: "empreinte-bebe-argente", title: "Argenté", price: 19.90, image: "/produits/bracelet_empreinte_de_pied_de_bebe_a_graver_argente.jpg" },
      { id: "empreinte-bebe-dore", title: "Doré", price: 19.90, image: "/produits/bracelet_empreinte_de_pied_de_bebe_a_graver_dore.jpg" },
    ],
    descriptionHtml: `<p>Un bracelet tendre orné d'une <strong>empreinte de pied de bébé</strong>, personnalisé avec le prénom et la date de naissance. Cadeau de naissance idéal.</p>
<ul><li>Acier inoxydable</li><li>Argenté ou doré</li></ul>`,
  },
  {
    slug: "bracelet-femme-coeur",
    name: "Bracelet Femme Cœur",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet femme cœur à graver",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Un cœur en acier doré, gravé avec votre message.",
    personalizable: true, personalizationLabel: "Texte à graver + police",
    // Gravure PAYANTE (+3 €) — « option B » choisie par le gérant le 15/09/2026 :
    // le prix du bijou NU reste celui d'avant, la gravure s'ajoute par-dessus.
    // Chiffré ici car `engravingPricing` n'est pas surchargeable depuis l'admin :
    // le supplément tient même si les prix ou les options changent dans Gestion.
    // Le champ est facultatif et toujours visible → vide = bijou sans gravure.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Le cœur se grave : un prénom, une date, un petit message. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver (+3 €)", placeholder: "Prénom, date, message…", maxLength: 25, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet_femme_coeur_a_graver_dore.jpg",
      "/produits/bracelet-femme-coeur-couleurs.jpg", // les 4 couleurs empilées
      "/produits/bracelet-femme-coeur-main.jpg",     // cœurs dans la main
      "/produits/bracelet-femme-coeur-fermoirs.jpg", // fermoirs coulissants
      "/produits/bracelet-femme-coeur-aplat.jpg",    // à plat, chaînes déployées
    ],
    // 4 couleurs depuis le 01/09/2026 (photos fournisseur reçues). Le
    // Multicolore n'est PAS en stock (non acheté) → rupture volontaire via le
    // stock (clé = id de variante, mise à 0 dans Gestion → Stock).
    variants: [
      { id: "bracelet-coeur-dore", title: "Doré", price: 27.90 },
      { id: "bracelet-coeur-or-rose", title: "Or rose", price: 27.90 },
      { id: "bracelet-coeur-argente", title: "Argenté", price: 26.90 },
      { id: "bracelet-coeur-multicolore", title: "Multicolore", price: 27.90 },
    ],
    descriptionHtml: `<p>Bracelet femme avec breloque <strong>cœur</strong> gravable, en acier inoxydable doré. Romantique et délicat.</p>`,
  },
  {
    slug: "bracelet-femme-papillon",
    name: "Bracelet Femme Papillon ajouré",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet femme papillon ajouré à graver",
    category: "bijoux", type: "Bracelet personnalisé",
    engraveBar3d: true, // aperçu 3D : barre fine gravée sur chaîne délicate (argent/or/noir/or rose)
    decor3d: "butterfly", // petit papillon sur la barre
    tagline: "Un papillon ajouré tout en finesse, à graver.",
    personalizable: true, personalizationLabel: "Texte à graver + police",
    // Gravure PAYANTE (+3 €) — « option B » choisie par le gérant le 15/09/2026 :
    // le prix du bijou NU reste celui d'avant, la gravure s'ajoute par-dessus.
    // Chiffré ici car `engravingPricing` n'est pas surchargeable depuis l'admin :
    // le supplément tient même si les prix ou les options changent dans Gestion.
    // Le champ est facultatif et toujours visible → vide = bijou sans gravure.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Le papillon ajouré se grave sur sa surface pleine : un prénom, une date, un message court. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver (+3 €)", placeholder: "Prénom, date, message…", maxLength: 25, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet_papillon_ajoure_a_graver_argente.jpg",
      "/produits/bracelet_papillon_ajoure_a_graver_dore.jpg",
      "/produits/bracelet_papillon_ajoure_a_graver_noir.jpg",
      "/produits/bracelet_papillon_ajoure_a_graver_or_rose.jpg",
    ],
    variants: [
      { id: "papillon-argente", title: "Argenté", price: 27.90, image: "/produits/bracelet_papillon_ajoure_a_graver_argente.jpg" },
      { id: "papillon-dore", title: "Doré", price: 27.90, image: "/produits/bracelet_papillon_ajoure_a_graver_dore.jpg" },
      { id: "papillon-noir", title: "Noir", price: 24.90, image: "/produits/bracelet_papillon_ajoure_a_graver_noir.jpg" },
      { id: "papillon-or-rose", title: "Or Rose", price: 29.90, image: "/produits/bracelet_papillon_ajoure_a_graver_or_rose.jpg" },
    ],
    descriptionHtml: `<p>Bracelet femme orné d'un <strong>papillon ajouré</strong> en acier inoxydable, à personnaliser par gravure. Plusieurs finitions.</p>`,
  },
  {
    slug: "bracelet-coeur-acier",
    badge: "Nouveau",
    name: "Bracelet Cœur argenté",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet cœur ouvert argenté — acier inoxydable, cadeau femme délicat",
    category: "bijoux", type: "Bracelet",
    tagline: "Un cœur ouvert tout en finesse sur une chaîne fine argentée — délicat, à offrir.",
    personalizable: false,
    images: [
      "/produits/bracelet-coeur-acier-1.jpg",
      "/produits/bracelet-coeur-acier-2.jpg",
      "/produits/bracelet-coeur-acier-3.jpg",
    ],
    variants: [
      { id: "bracelet-coeur-acier-argente", title: "Argenté", price: 18.90, stockId: "bracelet-coeur-acier" },
    ],
    descriptionHtml: `<p>Un <strong>cœur ouvert délicat</strong> posé sur une chaîne fine en acier inoxydable argenté : un bracelet léger et intemporel, idéal à offrir (Saint-Valentin, anniversaire, entre amies).</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, couleur argent</li>
<li><strong>Finition :</strong> brillante</li>
<li><strong>Fermoir :</strong> mousqueton avec chaîne d'extension réglable</li>
</ul>`,
  },
  {
    slug: "bracelet-maille-trombone",
    badge: "Nouveau",
    name: "Bracelet Chaîne Dorée à Gros Maillons",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet chaîne dorée femme à gros maillons — acier inoxydable, idée cadeau",
    category: "bijoux", type: "Bracelet",
    tagline: "Une chaîne dorée à gros maillons, tendance et lumineuse — se porte au quotidien.",
    personalizable: false,
    images: [
      "/produits/bracelet-maille-0.jpg",
      "/produits/bracelet-maille-1.jpg",
      "/produits/bracelet-maille-2.jpg",
      "/produits/bracelet-maille-3.jpg",
    ],
    variants: [
      { id: "bracelet-maille-trombone-dore", title: "Doré", price: 18.90, stockId: "bracelet-maille-trombone" },
    ],
    descriptionHtml: `<p>Un bracelet <strong>à gros maillons</strong> en acier inoxydable doré : une pièce tendance et lumineuse, qui habille le poignet aussi bien seule qu'accumulée.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, doré</li>
<li><strong>Maille :</strong> gros maillons ovales texturés</li>
<li><strong>Fermoir :</strong> mousqueton avec chaîne d'extension réglable</li>
</ul>`,
  },
  {
    slug: "bracelet-ange",
    badge: "Nouveau",
    name: "Bracelet Ange",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet ange minimaliste — chaîne fine acier, doré ou argenté, cadeau femme",
    category: "bijoux", type: "Bracelet",
    tagline: "Un petit ange gardien sur une chaîne fine — doré ou argenté, délicat à offrir.",
    personalizable: false,
    images: [
      "/produits/bracelet-ange-1.jpg",
      "/produits/bracelet-ange-2.jpg",
      "/produits/bracelet-ange-3.jpg",
      "/produits/bracelet-ange-4.jpg",
      "/produits/bracelet-ange-5.jpg",
    ],
    variants: [
      { id: "bracelet-ange-dore", title: "Doré", price: 18.90, stockId: "bracelet-ange-dore", image: "/produits/bracelet-ange-3.jpg" },
      { id: "bracelet-ange-argente", title: "Argenté", price: 18.90, stockId: "bracelet-ange-argente", image: "/produits/bracelet-ange-2.jpg" },
    ],
    descriptionHtml: `<p>Un bijou tendre et délicat : un petit <strong>ange gardien</strong> posé sur une <strong>chaîne fine</strong> en acier inoxydable. Un joli cadeau porte-bonheur (naissance, communion, anniversaire, entre amies).</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable</li>
<li><strong>Finitions :</strong> doré ou argenté</li>
<li><strong>Fermoir :</strong> mousqueton avec chaîne d'extension réglable</li>
</ul>`,
  },
  {
    slug: "bracelet-coeur-a-graver-ot",
    badge: "Nouveau",
    name: "Bracelet Cœur à graver",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet cœur à graver, fermoir T-bar — médaille cœur personnalisée, doré / or rose / argenté",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Une médaille cœur à graver sur une chaîne à fermoir T-bar — doré, or rose ou argenté.",
    personalizable: true, personalizationLabel: "Gravure sur le cœur : recto et/ou verso (+3 € par face)",
    // La médaille cœur se grave sur ses DEUX faces : recto et verso. Chaque face
    // gravée est payante (+3 €), chiffrée APRÈS la remise bijoux (+3 € pile, quel
    // que soit le coloris) : le mettre en variante ferait dériver le supplément à
    // +2,70 € à cause de la remise −10 %.
    // Les deux champs sont FACULTATIFS et toujours visibles : laisser vide = bijou
    // sans gravure. Plus de variantes « Sans / Avec gravure » qui cachaient les
    // champs — renommer une option dans l'admin suffisait à faire disparaître
    // toute la gravure de la fiche.
    engravingPricing: { textKeys: ["recto", "verso"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Ce bracelet se porte tel quel, ou gravé. La médaille cœur se grave sur ses deux faces : le recto (côté visible) et le verso. Chaque face gravée coûte 3 € ; laissez les champs vides pour un bijou sans gravure. Texte court conseillé pour rester bien lisible." },
      { key: "recto", label: "Texte au recto (+3 €)", placeholder: "Prénom, date, petit message…", maxLength: 20, optional: true },
      { key: "verso", label: "Texte au verso (+3 €)", placeholder: "Ex. 21.05.2026", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet-coeur-ot-trio.jpg",
      "/produits/bracelet-coeur-ot-dore.jpg",
      "/produits/bracelet-coeur-ot-rose.jpg",
      "/produits/bracelet-coeur-ot-argent.jpg",
      "/produits/bracelet-coeur-ot-dore-porte.jpg",
      "/produits/bracelet-coeur-ot-dore-2.jpg",
    ],
    // Une option par finition : la gravure n'est plus une variante, elle est
    // chiffrée par face (voir engravingPricing). Les identifiants gardent leur
    // suffixe « -sans » d'origine EXPRÈS : les changer casserait les paniers en
    // cours et l'historique des commandes.
    variants: [
      { id: "bracelet-coeur-ot-dore-sans", title: "Doré", price: 27.90, stockId: "bracelet-coeur-ot-dore", image: "/produits/bracelet-coeur-ot-dore.jpg" },
      { id: "bracelet-coeur-ot-rose-sans", title: "Or Rose", price: 27.90, stockId: "bracelet-coeur-ot-rose", image: "/produits/bracelet-coeur-ot-rose.jpg" },
      { id: "bracelet-coeur-ot-argent-sans", title: "Argenté", price: 27.90, stockId: "bracelet-coeur-ot-argent", image: "/produits/bracelet-coeur-ot-argent.jpg" },
    ],
    descriptionHtml: `<p>Un bracelet chic et intemporel : une <strong>médaille en forme de cœur</strong>, suspendue à une chaîne à maillons avec <strong>fermoir T-bar (OT)</strong>. Disponible en <strong>doré, or rose et argenté</strong>.</p>
<p>En option, faites <strong>graver un prénom, une date ou un petit message</strong> sur le cœur — au recto, au verso, ou sur les deux faces — pour un cadeau unique (Saint-Valentin, anniversaire, fête des Mères).</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable</li>
<li><strong>Finitions :</strong> doré, or rose, argenté</li>
<li><strong>Fermoir :</strong> T-bar (OT), facile à mettre</li>
<li><strong>Gravure :</strong> laser, sur la médaille cœur — recto et/ou verso, 3 € par face gravée</li>
</ul>`,
  },
  // ===== Colliers =====
  {
    slug: "collier-couple-coeur-lot2",
    name: "Collier Couple Cœur (lot de 2)",
    weight: 72, pickup: false, letter: true, subcategory: "couple",
    title: "Collier couple cœur à graver (lot de 2)",
    category: "bijoux", type: "Collier personnalisé",
    tagline: "Deux moitiés de cœur à graver, à partager à deux.",
    personalizable: true, personalizationLabel: "Texte des 2 pendentifs + police",
    // Chaque pendentif gravé : +3 € (18/10/2026, « tout à trois euros, pas de premier offert »).
    engravingPricing: { textKeys: ["texte1", "texte2"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Chaque moitié de cœur se grave : un prénom, une initiale, une date. Chaque pendentif gravé coûte 3 € ; laissez un champ vide pour un pendentif sans gravure." },
      { key: "texte1", label: "Texte — pendentif 1 (+3 €)", placeholder: "Ex : prénom", maxLength: 20, optional: true },
      { key: "texte2", label: "Texte — pendentif 2 (+3 €)", placeholder: "Ex : prénom", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: ["/produits/collier_c_ur_couple_a_graver_lot_2_pieces_or_rose.jpg"],
    // PRIX BAISSÉ le 15/09/2026 à la demande du gérant (38,90 → 27,90 dans le code,
    // soit 24,90 € barré et 22,41 € payés au lieu de 31,41 €).
    // Depuis le 18/10/2026, la gravure n'est plus comprise : +3 € par pendentif gravé.
    variants: [{ id: "couple-coeur-or-rose", title: "Or Rose", price: 27.90 }],
    descriptionHtml: `<p>Un <strong>lot de 2 colliers</strong> formant un cœur, à graver chacun. Le cadeau parfait pour les amoureux.</p>`,
  },
  {
    slug: "collier-plaque-acier",
    name: "Collier Plaque Acier",
    weight: 72, pickup: false, letter: true, subcategory: "homme",
    title: "Collier plaque acier à graver",
    category: "bijoux", type: "Collier personnalisé",
    engravePlate3d: true, // aperçu 3D : plaque recto/verso avec texte + photo
    tagline: "Une plaque d'acier épurée, gravée avec votre texte ou votre photo.",
    personalizable: true, personalizationLabel: "Texte (recto / verso) + photo + police",
    // Chaque face de texte gravée : +3 €, recto compris (18/10/2026) ; photo gravée +8 €.
    engravingPricing: { textKeys: ["recto", "verso"], textExtra: 3, photoKey: "photo", photoSurcharge: 8 },
    personalizationFields: [
      { key: "note", type: "note", text: "Plaque gravable des deux côtés. Chaque face de texte gravée (recto ou verso) coûte 3 €. Vous pouvez aussi faire graver une PHOTO (+8 €). Remplissez seulement ce que vous souhaitez." },
      { key: "recto", label: "Texte à graver — recto (+3 €)", placeholder: "Prénom, date, message…", maxLength: 30, optional: true },
      { key: "verso", label: "Texte à graver — verso (+3 €)", placeholder: "Visible au dos de la plaque", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "photo", type: "photo", label: "Photo à graver (+8 €)", optional: true, text: "Optionnel : ajoutez une photo gravée (+8 €). Choisissez une photo nette, bien éclairée et contrastée pour un beau rendu." },
      { key: "photoFace", type: "select", label: "Photo gravée sur quelle face ? (à choisir)", requiresField: "photo",
        options: [{ value: "recto", label: "Recto (devant)" }, { value: "verso", label: "Verso (derrière)" }] },
      { key: "textPos", type: "select", label: "Texte placé par rapport à la photo", requiresField: "photo", optional: true,
        options: [{ value: "above", label: "Au-dessus de la photo" }, { value: "below", label: "En dessous de la photo" }] },
    ],
    images: [
      "/produits/collier_plaque_a_graver_acier_noir.jpg",
      "/produits/collier_plaque_a_graver_argente.jpg",
      "/produits/collier_plaque_a_graver_argente_et_noir.jpg",
      "/produits/collier_plaque_a_graver_dore.jpg",
      "/produits/collier_plaque_a_graver_noir.jpg",
    ],
    variants: [
      { id: "plaque-acier-noir", title: "Acier Noir", price: 32.90, image: "/produits/collier_plaque_a_graver_acier_noir.jpg" },
      { id: "plaque-argente", title: "Argenté", price: 29.90, image: "/produits/collier_plaque_a_graver_argente.jpg" },
      { id: "plaque-argente-noir", title: "Argenté et Noir", price: 33.90, image: "/produits/collier_plaque_a_graver_argente_et_noir.jpg" },
      { id: "plaque-dore", title: "Doré", price: 33.90, image: "/produits/collier_plaque_a_graver_dore.jpg" },
      { id: "plaque-noir", title: "Noir", price: 30.90, image: "/produits/collier_plaque_a_graver_noir.jpg" },
    ],
    descriptionHtml: `<p>Collier à <strong>plaque rectangulaire</strong> en acier inoxydable, surface lisse gravable des deux côtés. Style épuré et contemporain.</p>
<p>Faites graver le <strong>recto</strong>, le <strong>verso</strong> ou les deux (+3 € par face), et même une <strong>photo gravée</strong> (+8 €).</p>`,
  },
  // 16/11/2026 — 14 bijoux du bon Nihao NHFR610292420591 (maquettes du 15/11, gérant : « tu mets en ligne »).
  {
    "slug": "collier-papillon",
    "badge": "Nouveau",
    "name": "Collier Papillon",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "femme",
    "title": "Collier papillon aux ailes translucides, corps serti de zircons",
    "category": "bijoux",
    "type": "Collier",
    "tagline": "Des ailes translucides et un corps serti de zircons qui scintille, à offrir.",
    "personalizable": false,
    "images": [
      "/produits/nihao/collier-papillon-bleu.jpg",
      "/produits/nihao/collier-papillon-rose-turquoise.jpg",
      "/produits/nihao/collier-papillon-rouge.jpg",
      "/produits/nihao/collier-papillon-noir.jpg",
      "/produits/nihao/collier-papillon-dore.jpg",
      "/produits/nihao/collier-papillon-porte-dore.jpg"
    ],
    "variants": [
      {
        "id": "collier-papillon-bleu",
        "title": "Bleu",
        "price": 21.9,
        "stockId": "collier-papillon-bleu",
        "image": "/produits/nihao/collier-papillon-bleu.jpg"
      },
      {
        "id": "collier-papillon-rose",
        "title": "Rose et turquoise",
        "price": 21.9,
        "stockId": "collier-papillon-rose",
        "image": "/produits/nihao/collier-papillon-rose-turquoise.jpg"
      },
      {
        "id": "collier-papillon-rouge",
        "title": "Rouge",
        "price": 21.9,
        "stockId": "collier-papillon-rouge",
        "image": "/produits/nihao/collier-papillon-rouge.jpg"
      },
      {
        "id": "collier-papillon-noir",
        "title": "Noir et transparent",
        "price": 21.9,
        "stockId": "collier-papillon-noir",
        "image": "/produits/nihao/collier-papillon-noir.jpg"
      },
      {
        "id": "collier-papillon-dore",
        "title": "Doré · transparent",
        "price": 21.9,
        "stockId": "collier-papillon-dore",
        "image": "/produits/nihao/collier-papillon-dore.jpg"
      }
    ],
    "descriptionHtml": "<p>Un <strong>papillon aux ailes translucides</strong>, avec un <strong>corps serti de petits zircons</strong> qui scintille à la lumière : quatre modèles argentés aux ailes de résine colorée parsemée de paillettes dorées, et un modèle doré aux ailes transparentes serties d'un contour doré. Un bijou léger et lumineux, à offrir ou à s'offrir.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Ailes des modèles argentés :</strong> résine colorée translucide, paillettes dorées</li>\n<li><strong>Corps :</strong> petits zircons</li>\n<li><strong>Finition argentée (bleu, rose et turquoise, rouge, noir et transparent) :</strong> pendentif et chaîne fine en acier inoxydable</li>\n<li><strong>Modèle doré :</strong> ailes transparentes aux reflets irisés, serties dans un contour doré ; pendentif en cuivre doré, chaîne en acier inoxydable doré à maillons plats</li>\n<li><strong>Fermoir :</strong> mousqueton</li>\n</ul>\n<p>Bijou prêt à offrir : il ne se grave pas.</p>"
  },
  {
    "slug": "collier-papillons-scintillants",
    "badge": "Nouveau",
    "name": "Collier Papillons scintillants",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "femme",
    "title": "Collier deux papillons sertis de zircons, chaîne fine dorée — acier inoxydable",
    "category": "bijoux",
    "type": "Collier",
    "tagline": "Un grand papillon pavé de zircons et un petit papillon ajouré qui s'envolent sur une chaîne fine.",
    "personalizable": false,
    "images": [
      "/produits/nihao/collier-papillons-scintillants-boite.jpg",
      "/produits/nihao/collier-papillons-scintillants-porte-1.jpg",
      "/produits/nihao/collier-papillons-scintillants-porte-2.jpg"
    ],
    "variants": [
      {
        "id": "collier-papillons-scintillants-dore",
        "title": "Doré",
        "price": 19.9,
        "stockId": "collier-papillons-scintillants-dore",
        "image": "/produits/nihao/collier-papillons-scintillants-boite.jpg"
      }
    ],
    "descriptionHtml": "<p>Deux papillons sur une <strong>chaîne fine dorée</strong> : un <strong>grand papillon pavé de petits zircons</strong> qui scintille à la lumière et un <strong>petit papillon ajouré</strong>, suspendus chacun à sa chaînette sous une bélière sertie de zircons. Un bijou délicat, à offrir ou à s'offrir.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Chaîne :</strong> acier inoxydable doré, maillons plats qui accrochent la lumière</li>\n<li><strong>Pendentif :</strong> cuivre doré serti de petits zircons</li>\n<li><strong>Fermoir :</strong> mousqueton</li>\n<li><strong>Poids :</strong> environ 7 g</li>\n</ul>\n<p>Ce collier se vend tel quel, prêt à offrir : il ne se grave pas.</p>"
  },
  {
    "slug": "collier-papillon-ajoure",
    "badge": "Nouveau",
    "name": "Collier Papillon Ajouré",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "femme",
    "title": "Collier papillon ajouré serti de zircons, chaîne fine dorée",
    "category": "bijoux",
    "type": "Collier",
    "tagline": "Un papillon doré aux ailes ajourées, pavé de zircons, qui semble prendre son envol.",
    "personalizable": false,
    "images": [
      "/produits/nihao/collier-papillon-ajoure-boite.jpg",
      "/produits/nihao/collier-papillon-ajoure-porte-2.jpg",
      "/produits/nihao/collier-papillon-ajoure-porte-1.jpg"
    ],
    "variants": [
      {
        "id": "collier-papillon-ajoure-dore",
        "title": "Doré",
        "price": 18.9,
        "stockId": "collier-papillon-ajoure-dore",
        "image": "/produits/nihao/collier-papillon-ajoure-boite.jpg"
      }
    ],
    "descriptionHtml": "<p>Un <strong>papillon doré</strong> tout en légèreté : ses ailes du haut sont <strong>ajourées</strong> de fines lignes, celles du bas sont <strong>pavées de zircons</strong> et se prolongent en deux fines queues. Suspendu à une chaîne fine dorée, il se porte seul au quotidien ou en superposition.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Chaîne :</strong> acier inoxydable doré, fermoir mousqueton</li>\n<li><strong>Pendentif :</strong> cuivre doré serti de zircons</li>\n<li><strong>Poids :</strong> environ 7 g</li>\n</ul>\n<p>Ce collier se vend tel quel, prêt à offrir : il ne se grave pas.</p>"
  },
  {
    "slug": "collier-envol-papillons",
    "badge": "Nouveau",
    "name": "Collier Envol de Papillons",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "femme",
    "title": "Collier papillons à pampille, sertis de strass, chaîne fine dorée",
    "category": "bijoux",
    "type": "Collier",
    "tagline": "Une volée de papillons dorés qui descend en pampille jusqu'à une petite pierre brillante.",
    "personalizable": false,
    "images": [
      "/produits/nihao/collier-envol-papillons-boite.jpg",
      "/produits/nihao/collier-envol-papillons-porte-1.jpg",
      "/produits/nihao/collier-envol-papillons-porte-2.jpg"
    ],
    "variants": [
      {
        "id": "collier-envol-papillons-dore",
        "title": "Doré",
        "price": 20.9,
        "stockId": "collier-envol-papillons-dore",
        "image": "/produits/nihao/collier-envol-papillons-boite.jpg"
      }
    ],
    "descriptionHtml": "<p>Une <strong>volée de papillons dorés</strong> sur une chaîne fine : deux petits papillons sertis de strass, un <strong>grand papillon ajouré</strong> orné d'une pierre en forme de navette, puis une <strong>pampille</strong> qui descend avec un dernier papillon et une <strong>pierre ronde brillante</strong>. Un bijou délicat, à offrir ou à s'offrir.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Chaîne :</strong> acier inoxydable doré, maille fine</li>\n<li><strong>Papillons :</strong> cuivre doré serti de strass</li>\n<li><strong>Poids :</strong> environ 5 g</li>\n</ul>\n<p>Ce collier se vend tel quel, prêt à offrir : il ne se grave pas.</p>"
  },
  {
    "slug": "collier-noeud-scintillant",
    "badge": "Nouveau",
    "name": "Collier Nœud scintillant",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "femme",
    "title": "Collier nœud serti de zircons et goutte scintillante, chaîne fine dorée",
    "category": "bijoux",
    "type": "Collier",
    "tagline": "Un nœud pavé de zircons, une goutte qui tombe et un petit nœud sur la chaîne : délicat et lumineux.",
    "personalizable": false,
    "images": [
      "/produits/nihao/collier-noeud-scintillant-plateau.jpg",
      "/produits/nihao/collier-noeud-scintillant-porte-1.jpg",
      "/produits/nihao/collier-noeud-scintillant-porte-2.jpg"
    ],
    "variants": [
      {
        "id": "collier-noeud-scintillant-dore",
        "title": "Doré",
        "price": 17.9,
        "stockId": "collier-noeud-scintillant-dore",
        "image": "/produits/nihao/collier-noeud-scintillant-plateau.jpg"
      }
    ],
    "descriptionHtml": "<p>Un <strong>nœud pavé de petits zircons</strong> au centre d'une <strong>chaîne fine dorée</strong>, d'où tombe une fine chaînette terminée par un <strong>zircon rond serti</strong>. Un <strong>petit nœud doré</strong> est posé sur le côté de la chaîne. Un bijou délicat, à offrir ou à s'offrir.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Chaîne :</strong> acier inoxydable doré, maille fine</li>\n<li><strong>Nœud :</strong> métal doré serti de petits zircons</li>\n<li><strong>Poids :</strong> environ 8 g</li>\n</ul>\n<p>Ce collier se vend tel quel, prêt à offrir : il ne se grave pas.</p>"
  },
  {
    "slug": "bracelet-plaque-breloque",
    "badge": "Nouveau",
    "name": "Bracelet Prénom Gravé à Breloque",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "femme",
    "title": "Bracelet prénom gravé femme — plaque personnalisée, breloque cœur, étoile ou papillon",
    "category": "bijoux",
    "type": "Bracelet personnalisé",
    "tagline": "Une petite plaque à graver et une breloque qui se balance : un bracelet tout en finesse, pour elle.",
    "personalizable": true,
    "personalizationLabel": "Gravure de la plaque (offerte)",
    "engravingPricing": {
      "textKeys": [
        "texte"
      ],
      "textExtra": 3
    },
    "personalizationFields": [
      {
        "key": "note",
        "type": "note",
        "text": "La petite plaque se grave : un prénom, des initiales ou une date. Comptez une quinzaine de caractères pour que la gravure reste bien lisible. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure."
      },
      {
        "key": "texte",
        "label": "Texte à graver sur la plaque (+3 €)",
        "placeholder": "Prénom, initiales, date…",
        "maxLength": 15,
        "optional": true
      },
      {
        "key": "police",
        "type": "font",
        "label": "Police de gravure",
        "optional": true
      }
    ],
    "images": [
      "/produits/nihao/bracelet-plaque-breloque-dore-coeur.jpg",
      "/produits/nihao/bracelet-plaque-breloque-dore-etoile.jpg",
      "/produits/nihao/bracelet-plaque-breloque-argente-coeur.jpg",
      "/produits/nihao/bracelet-plaque-breloque-argente-etoile.jpg",
      "/produits/nihao/bracelet-plaque-breloque-argente-papillon.jpg",
      "/produits/nihao/bracelet-plaque-breloque-porte-dore-1.jpg",
      "/produits/nihao/bracelet-plaque-breloque-porte-dore-2.jpg",
      "/produits/nihao/bracelet-plaque-breloque-porte-argente.jpg"
    ],
    "variants": [
      {
        "id": "bracelet-plaque-breloque-dore-coeur",
        "title": "Doré · cœur",
        "price": 27.9,
        "stockId": "bracelet-plaque-breloque-dore-coeur",
        "image": "/produits/nihao/bracelet-plaque-breloque-dore-coeur.jpg"
      },
      {
        "id": "bracelet-plaque-breloque-dore-etoile",
        "title": "Doré · étoile",
        "price": 27.9,
        "stockId": "bracelet-plaque-breloque-dore-etoile",
        "image": "/produits/nihao/bracelet-plaque-breloque-dore-etoile.jpg"
      },
      {
        "id": "bracelet-plaque-breloque-argente-coeur",
        "title": "Argenté · cœur",
        "price": 27.9,
        "stockId": "bracelet-plaque-breloque-argente-coeur",
        "image": "/produits/nihao/bracelet-plaque-breloque-argente-coeur.jpg"
      },
      {
        "id": "bracelet-plaque-breloque-argente-etoile",
        "title": "Argenté · étoile",
        "price": 27.9,
        "stockId": "bracelet-plaque-breloque-argente-etoile",
        "image": "/produits/nihao/bracelet-plaque-breloque-argente-etoile.jpg"
      },
      {
        "id": "bracelet-plaque-breloque-argente-papillon",
        "title": "Argenté · papillon",
        "price": 27.9,
        "stockId": "bracelet-plaque-breloque-argente-papillon",
        "image": "/produits/nihao/bracelet-plaque-breloque-argente-papillon.jpg"
      }
    ],
    "descriptionHtml": "<p>Un bracelet <strong>tout en finesse</strong> : une chaîne fine, une <strong>petite plaque à graver</strong> au prénom de votre choix et une <strong>breloque</strong> qui se balance à côté, en forme de cœur, d'étoile ajourée ou de papillon.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> acier inoxydable (chaîne et plaque), breloque en acier inoxydable</li>\n<li><strong>Cinq modèles :</strong> doré avec un cœur ou une étoile, argenté avec un cœur, une étoile ou un papillon</li>\n<li><strong>Plaque :</strong> environ 3 cm de long</li>\n<li><strong>Tour de poignet :</strong> 12,5 cm, avec une chaînette de rallonge de 4 cm — pour un poignet fin</li>\n<li><strong>Fermoir :</strong> mousqueton</li>\n<li><strong>Gravure offerte :</strong> un prénom, des initiales ou une date sur la plaque</li>\n</ul>\n<p>Léger et discret, il se porte tous les jours. Un joli cadeau pour une jeune fille, une adolescente ou une femme au poignet menu.</p>"
  },
  {
    "slug": "bracelet-homme-trois-rangs",
    "badge": "Nouveau",
    "name": "Bracelet Homme Trois Rangs",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "homme",
    "title": "Bracelet homme trois rangs à plaque gravée, simili cuir noir et acier",
    "category": "bijoux",
    "type": "Bracelet personnalisé",
    "tagline": "Trois rangs de simili cuir noir, une plaque à graver et deux perles d'acier ciselées : doré, argenté ou tout noir.",
    "personalizable": true,
    "personalizationLabel": "Gravure de la plaque",
    "images": [
      "/produits/nihao/bracelet-homme-trois-rangs-trois-couleurs.jpg",
      "/produits/nihao/bracelet-homme-trois-rangs-dore.jpg",
      "/produits/nihao/bracelet-homme-trois-rangs-argente.jpg",
      "/produits/nihao/bracelet-homme-trois-rangs-noir.jpg",
      "/produits/nihao/bracelet-homme-trois-rangs-porte-argente.jpg",
      "/produits/nihao/bracelet-homme-trois-rangs-argente-face.jpg",
      "/produits/nihao/bracelet-homme-trois-rangs-argente-perles.jpg",
      "/produits/nihao/bracelet-homme-trois-rangs-argente-fermoir.jpg",
      "/produits/nihao/bracelet-homme-trois-rangs-mesures-fr.jpg"
    ],
    "variants": [
      {
        "id": "bracelet-homme-trois-rangs-noir-dore",
        "title": "Noir et doré",
        "price": 26.9,
        "stockId": "bracelet-homme-trois-rangs-noir-dore",
        "image": "/produits/nihao/bracelet-homme-trois-rangs-dore.jpg"
      },
      {
        "id": "bracelet-homme-trois-rangs-noir-argente",
        "title": "Noir et argenté",
        "price": 26.9,
        "stockId": "bracelet-homme-trois-rangs-noir-argente",
        "image": "/produits/nihao/bracelet-homme-trois-rangs-argente.jpg"
      },
      {
        "id": "bracelet-homme-trois-rangs-tout-noir",
        "title": "Tout noir",
        "price": 26.9,
        "stockId": "bracelet-homme-trois-rangs-tout-noir",
        "image": "/produits/nihao/bracelet-homme-trois-rangs-noir.jpg"
      }
    ],
    "engravingPricing": {
      "textKeys": [
        "texte"
      ],
      "textExtra": 3
    },
    "personalizationFields": [
      {
        "key": "texte",
        "label": "Texte gravé sur la plaque (+3 €)",
        "placeholder": "Prénom, date, message…",
        "maxLength": 20,
        "optional": true
      },
      {
        "key": "police",
        "type": "font",
        "label": "Police de gravure",
        "optional": true
      },
      {
        "key": "note",
        "type": "note",
        "text": "Gravure de la plaque : +3 €. Laissez vide pour un bracelet sans gravure."
      }
    ],
    "descriptionHtml": "<p>Un <strong>bracelet homme à trois rangs</strong> : un rang plat et deux rangs tressés en <strong>simili cuir noir</strong>, une <strong>plaque</strong> à graver et deux <strong>perles d'acier ciselées</strong>, en doré, en argenté ou tout en noir. Un prénom, une date ou un message sur la plaque, et le cadeau est prêt.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> simili cuir noir, plaque et perles en acier inoxydable (doré, argenté ou noir), fermoir en métal</li>\n<li><strong>Couleurs :</strong> noir et doré, noir et argenté, tout noir</li>\n<li><strong>Longueur :</strong> 21 cm</li>\n<li><strong>Poids :</strong> environ 35 g</li>\n</ul>"
  },
  {
    "slug": "bracelet-homme-plaque-longue",
    "badge": "Nouveau",
    "name": "Bracelet Homme Plaque Longue",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "homme",
    "title": "Bracelet homme à plaque longue gravée, simili cuir noir tressé et acier",
    "category": "bijoux",
    "type": "Bracelet personnalisé",
    "tagline": "Trois rangs de simili cuir noir, une longue plaque d'acier à graver et un fermoir en acier : argenté ou tout noir.",
    "personalizable": true,
    "personalizationLabel": "Gravure de la plaque",
    "images": [
      "/produits/nihao/bracelet-homme-plaque-longue-deux-couleurs.jpg",
      "/produits/nihao/bracelet-homme-plaque-longue-argente.jpg",
      "/produits/nihao/bracelet-homme-plaque-longue-noir.jpg",
      "/produits/nihao/bracelet-homme-plaque-longue-argente-face.jpg",
      "/produits/nihao/bracelet-homme-plaque-longue-mesures-fr.jpg"
    ],
    "variants": [
      {
        "id": "bracelet-homme-plaque-longue-acier",
        "title": "Noir et acier",
        "price": 26.9,
        "stockId": "bracelet-homme-plaque-longue-acier",
        "image": "/produits/nihao/bracelet-homme-plaque-longue-argente.jpg"
      },
      {
        "id": "bracelet-homme-plaque-longue-noir",
        "title": "Tout noir",
        "price": 26.9,
        "stockId": "bracelet-homme-plaque-longue-noir",
        "image": "/produits/nihao/bracelet-homme-plaque-longue-noir.jpg"
      }
    ],
    "engravingPricing": {
      "textKeys": [
        "texte"
      ],
      "textExtra": 3
    },
    "personalizationFields": [
      {
        "key": "texte",
        "label": "Texte gravé sur la plaque (+3 €)",
        "placeholder": "Prénom, date, message…",
        "maxLength": 20,
        "optional": true
      },
      {
        "key": "police",
        "type": "font",
        "label": "Police de gravure",
        "optional": true
      },
      {
        "key": "note",
        "type": "note",
        "text": "Gravure de la plaque : +3 €. Laissez vide pour un bracelet sans gravure."
      }
    ],
    "descriptionHtml": "<p>Un <strong>bracelet homme à trois rangs</strong> : deux rangs plats et un rang tressé en <strong>simili cuir noir</strong>, une <strong>longue plaque d'acier</strong> à graver, des perles d'acier sur le rang tressé et un fermoir en acier. En argenté sur noir ou tout en noir. Un prénom, une date ou un message sur la plaque, et le cadeau est prêt.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> simili cuir noir, plaque, perles et fermoir en acier inoxydable (argenté ou noir)</li>\n<li><strong>Couleurs :</strong> noir et acier, tout noir</li>\n<li><strong>Longueur :</strong> 21 cm</li>\n<li><strong>Poids :</strong> environ 28 g</li>\n</ul>"
  },
  {
    "slug": "bracelet-homme-deux-rangs",
    "badge": "Nouveau",
    "name": "Bracelet Homme Deux Rangs",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "homme",
    "title": "Bracelet homme deux rangs gravé, simili cuir noir et plaque en acier",
    "category": "bijoux",
    "type": "Bracelet personnalisé",
    "tagline": "Un rang plat et un rang tressé en simili cuir noir, une plaque en acier brossé au bandeau noir.",
    "personalizable": true,
    "personalizationLabel": "Gravure du rang plat",
    "images": [
      "/produits/nihao/bracelet-homme-deux-rangs-blanc.jpg",
      "/produits/nihao/bracelet-homme-deux-rangs-pierre-devant.jpg",
      "/produits/nihao/bracelet-homme-deux-rangs-pierre.jpg",
      "/produits/nihao/bracelet-homme-deux-rangs-pierre-face.jpg",
      "/produits/nihao/bracelet-homme-deux-rangs-fermoir.jpg",
      "/produits/nihao/bracelet-homme-deux-rangs-porte.jpg",
      "/produits/nihao/bracelet-homme-deux-rangs-porte-motif.jpg",
      "/produits/nihao/bracelet-homme-deux-rangs-mesures-fr.jpg"
    ],
    "variants": [
      {
        "id": "bracelet-homme-deux-rangs",
        "title": "Noir et acier",
        "price": 25.9,
        "stockId": "bracelet-homme-deux-rangs",
        "image": "/produits/nihao/bracelet-homme-deux-rangs-blanc.jpg"
      }
    ],
    "engravingPricing": {
      "textKeys": [
        "texte"
      ],
      "textExtra": 3
    },
    "personalizationFields": [
      {
        "key": "texte",
        "label": "Texte gravé sur le rang plat en simili cuir (+3 €)",
        "placeholder": "Prénom, date, message…",
        "maxLength": 20,
        "optional": true
      },
      {
        "key": "police",
        "type": "font",
        "label": "Police de gravure",
        "optional": true
      },
      {
        "key": "note",
        "type": "note",
        "text": "Gravure +3 € : elle se fait sur le rang plat en simili cuir, à côté de la plaque. Laissez vide pour un bracelet sans gravure."
      }
    ],
    "descriptionHtml": "<p>Un <strong>bracelet homme à deux rangs</strong> : un rang plat et un rang tressé en <strong>simili cuir noir</strong>, réunis par une <strong>plaque en acier brossé</strong> ornée d'un bandeau noir. Il se ferme par un fermoir à clip en acier. Un prénom, une date ou un message gravé sur le rang plat, et le cadeau est prêt.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> simili cuir noir, plaque et fermoir en acier inoxydable</li>\n<li><strong>Plaque :</strong> 4,1 × 0,68 cm</li>\n<li><strong>Longueur :</strong> 21 cm</li>\n<li><strong>Poids :</strong> environ 12 g</li>\n</ul>\n"
  },
  {
    "slug": "bracelet-homme-tresse-bicolore",
    "badge": "Nouveau",
    "name": "Bracelet Homme Tressé Bicolore",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "homme",
    "title": "Bracelet homme tressé trois liens, simili cuir noir et couleur, fermoir acier",
    "category": "bijoux",
    "type": "Bracelet",
    "tagline": "Trois liens de simili cuir, dont une tresse de couleur, et une perle d'acier ciselée.",
    "personalizable": false,
    "images": [
      "/produits/nihao/bracelet-homme-tresse-bicolore-quatre-couleurs.jpg",
      "/produits/nihao/bracelet-homme-tresse-bicolore-dore.jpg",
      "/produits/nihao/bracelet-homme-tresse-bicolore-camel.jpg",
      "/produits/nihao/bracelet-homme-tresse-bicolore-porte-blanc.jpg"
    ],
    "variants": [
      {
        "id": "bracelet-homme-tresse-noir",
        "title": "Noir",
        "price": 23.9,
        "stockId": "bracelet-homme-tresse-noir",
        "image": "/produits/nihao/bracelet-homme-tresse-bicolore-quatre-couleurs.jpg"
      },
      {
        "id": "bracelet-homme-tresse-blanc",
        "title": "Noir et blanc",
        "price": 23.9,
        "stockId": "bracelet-homme-tresse-blanc",
        "image": "/produits/nihao/bracelet-homme-tresse-bicolore-porte-blanc.jpg"
      },
      {
        "id": "bracelet-homme-tresse-dore",
        "title": "Noir et doré",
        "price": 23.9,
        "stockId": "bracelet-homme-tresse-dore",
        "image": "/produits/nihao/bracelet-homme-tresse-bicolore-dore.jpg"
      },
      {
        "id": "bracelet-homme-tresse-camel",
        "title": "Noir et camel",
        "price": 23.9,
        "stockId": "bracelet-homme-tresse-camel",
        "image": "/produits/nihao/bracelet-homme-tresse-bicolore-camel.jpg"
      }
    ],
    "descriptionHtml": "<p>Un <strong>bracelet homme à trois liens</strong> : un lien plat et un lien tressé en <strong>simili cuir noir</strong>, une <strong>tresse de couleur</strong> (noire, blanche, dorée ou camel) et une <strong>perle d'acier ciselée</strong> entre deux anneaux. Il se ferme par un fermoir en métal.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> simili cuir, perle et anneaux en acier inoxydable, fermoir en métal</li>\n<li><strong>Couleurs :</strong> noir, noir et blanc, noir et doré, noir et camel</li>\n<li><strong>Poids :</strong> environ 25 g</li>\n</ul>\n<p>Ce bracelet se vend tel quel, prêt à offrir : il ne se grave pas.</p>"
  },
  {
    "slug": "bracelet-homme-maille-venitienne",
    "badge": "Nouveau",
    "name": "Bracelet Homme Maille Vénitienne",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "homme",
    "title": "Bracelet homme maille vénitienne à plaque, acier inoxydable",
    "category": "bijoux",
    "type": "Bracelet personnalisé",
    "tagline": "Une fine maille vénitienne en acier et sa petite plaque, en doré ou en argenté. Prêt à offrir.",
    "personalizable": false,
    "images": [
      "/produits/nihao/bracelet-homme-maille-venitienne-deux-couleurs.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-dore.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-argente-blanc.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-argente.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-argente-porte.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-dore-porte.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-dore-poing.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-deux-fermoirs.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-deux-maillons.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-argente-ambiance.jpg",
      "/produits/nihao/bracelet-homme-maille-venitienne-mesures-fr.jpg"
    ],
    "variants": [
      {
        "id": "bracelet-homme-maille-venitienne-dore",
        "title": "Doré",
        "price": 15.9,
        "stockId": "bracelet-homme-maille-venitienne-dore",
        "image": "/produits/nihao/bracelet-homme-maille-venitienne-dore.jpg"
      },
      {
        "id": "bracelet-homme-maille-venitienne-argente",
        "title": "Argenté",
        "price": 15.9,
        "stockId": "bracelet-homme-maille-venitienne-argente",
        "image": "/produits/nihao/bracelet-homme-maille-venitienne-argente-blanc.jpg"
      }
    ],
    "descriptionHtml": "<p>Un <strong>bracelet homme</strong> sobre : une fine <strong>maille vénitienne</strong> de 2 mm en acier inoxydable, une chaînette de réglage et une petite <strong>plaque</strong> au bout, en doré ou en argenté. Un bijou discret, prêt à offrir.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> acier inoxydable, finition dorée ou argentée, fermoir mousqueton</li>\n<li><strong>Couleurs :</strong> doré, argenté</li>\n<li><strong>Longueur :</strong> 19 à 22 cm, réglable avec la chaînette</li>\n<li><strong>Maille :</strong> 2 mm</li>\n<li><strong>Poids :</strong> environ 5 g</li>\n</ul>"
  },
  {
    "slug": "bracelet-homme-perles-tresse",
    "badge": "Nouveau",
    "name": "Bracelet Homme Perles et Tresse",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "homme",
    "title": "Bracelet homme trois rangs : perles noires, simili cuir et tresse",
    "category": "bijoux",
    "type": "Bracelet",
    "tagline": "Un rang de perles noires mates, un rang plat en simili cuir et une tresse noire et brune, fermoir aimanté noir.",
    "personalizable": false,
    "images": [
      "/produits/nihao/bracelet-homme-perles-tresse-blanc.jpg",
      "/produits/nihao/bracelet-homme-perles-tresse-bois-face.jpg",
      "/produits/nihao/bracelet-homme-perles-tresse-sombre.jpg",
      "/produits/nihao/bracelet-homme-perles-tresse-debout.jpg",
      "/produits/nihao/bracelet-homme-perles-tresse-bois-angle.jpg"
    ],
    "variants": [
      {
        "id": "bracelet-homme-perles-tresse",
        "title": "Noir",
        "price": 25.9,
        "stockId": "bracelet-homme-perles-tresse",
        "image": "/produits/nihao/bracelet-homme-perles-tresse-blanc.jpg"
      }
    ],
    "descriptionHtml": "<p>Un <strong>bracelet homme à trois rangs</strong> : un rang de <strong>perles noires mates</strong>, un <strong>rang plat en simili cuir noir</strong> et une <strong>tresse noire et brune</strong>, réunis par un fermoir aimanté noir.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> simili cuir noir et brun, perles noires mates, fermoir aimanté noir</li>\n<li><strong>Couleur :</strong> noir, tresse noire et brune</li>\n<li><strong>Poids :</strong> environ 40 g</li>\n</ul>\n<p>Ce bracelet se vend tel quel, prêt à offrir : il ne se grave pas.</p>"
  },
  {
    "slug": "ensemble-homme-plaque-noire",
    "badge": "Nouveau",
    "name": "Ensemble Homme Plaque Noire",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "homme",
    "title": "Ensemble homme noir à graver : collier plaque, bracelet torsadé et bague",
    "category": "bijoux",
    "type": "Ensemble",
    "tagline": "Un collier à plaque, un bracelet torsadé et une bague, tout en noir, à graver à son nom.",
    "personalizable": true,
    "personalizationLabel": "Gravure du pendentif et de la bague",
    "images": [
      "/produits/nihao/ensemble-homme-plaque-noire-photo-1.jpg",
      "/produits/nihao/ensemble-homme-plaque-noire-photo-2.jpg",
      "/produits/nihao/ensemble-homme-plaque-noire-photo-3.jpg",
      "/produits/nihao/ensemble-homme-plaque-noire-mesures-fr.jpg"
    ],
    "variants": [
      {
        "id": "ensemble-homme-plaque-noire-noir",
        "title": "Noir",
        "price": 42.9,
        "stockId": "ensemble-homme-plaque-noire-noir",
        "image": "/produits/nihao/ensemble-homme-plaque-noire-photo-1.jpg"
      }
    ],
    "engravingPricing": {
      "textKeys": [
        "pendentif",
        "bague"
      ],
      "textExtra": 3
    },
    "personalizationFields": [
      {
        "key": "note",
        "type": "note",
        "text": "Le pendentif et la bague se gravent : chaque gravure +3 €. Laissez vide pour un ensemble sans gravure."
      },
      {
        "key": "pendentif",
        "label": "Texte gravé sur le pendentif (+3 €)",
        "placeholder": "Prénom, date, message…",
        "maxLength": 30,
        "optional": true
      },
      {
        "key": "bague",
        "label": "Texte gravé sur la bague (+3 €)",
        "placeholder": "Initiales, date…",
        "maxLength": 15,
        "optional": true
      },
      {
        "key": "police",
        "type": "font",
        "label": "Police de gravure",
        "optional": true
      }
    ],
    "descriptionHtml": "<p>Un <strong>ensemble homme tout en noir</strong> : un <strong>collier à plaque</strong> sur une chaîne maille vénitienne, un <strong>bracelet torsadé</strong> et une <strong>bague</strong> lisse. La plaque et la bague se <strong>gravent</strong> : un prénom, une date, un message.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> acier inoxydable noir</li>\n<li><strong>Collier :</strong> chaîne de 60 cm, pendentif plaque</li>\n<li><strong>Bracelet :</strong> torsadé, 21 cm, fermoir mousqueton</li>\n<li><strong>Bague :</strong> 1,9 cm de diamètre, taille unique</li>\n<li><strong>Poids :</strong> environ 50 g pour l'ensemble</li>\n</ul>",
    "noelExclus": [
      "ruban",
      "rouge",
      "pack"
    ]
  },
  {
    "slug": "ensemble-homme-plaque-acier",
    "badge": "Nouveau",
    "name": "Ensemble Homme Plaque Acier",
    "weight": 72,
    "pickup": false,
    "letter": true,
    "subcategory": "homme",
    "title": "Ensemble homme acier à graver : collier plaque, jonc et bague",
    "category": "bijoux",
    "type": "Ensemble",
    "tagline": "Un collier à plaque, un jonc et une bague en acier, à graver à son nom.",
    "personalizable": true,
    "personalizationLabel": "Gravure du pendentif et de la bague",
    "images": [
      "/produits/nihao/ensemble-homme-plaque-acier-photo-1.jpg",
      "/produits/nihao/ensemble-homme-plaque-acier-photo-2.jpg",
      "/produits/nihao/ensemble-homme-plaque-acier-photo-3.jpg",
      "/produits/nihao/ensemble-homme-plaque-acier-photo-4.jpg"
    ],
    "variants": [
      {
        "id": "ensemble-homme-plaque-acier-argente",
        "title": "Acier",
        "price": 42.9,
        "stockId": "ensemble-homme-plaque-acier-argente",
        "image": "/produits/nihao/ensemble-homme-plaque-acier-photo-1.jpg"
      }
    ],
    "engravingPricing": {
      "textKeys": [
        "pendentif",
        "bague"
      ],
      "textExtra": 3
    },
    "personalizationFields": [
      {
        "key": "note",
        "type": "note",
        "text": "Le pendentif et la bague se gravent : chaque gravure +3 €. Laissez vide pour un ensemble sans gravure."
      },
      {
        "key": "pendentif",
        "label": "Texte gravé sur le pendentif (+3 €)",
        "placeholder": "Prénom, date, message…",
        "maxLength": 20,
        "optional": true
      },
      {
        "key": "bague",
        "label": "Texte gravé sur la bague (+3 €)",
        "placeholder": "Initiales, date…",
        "maxLength": 15,
        "optional": true
      },
      {
        "key": "police",
        "type": "font",
        "label": "Police de gravure",
        "optional": true
      }
    ],
    "descriptionHtml": "<p>Un <strong>ensemble homme en acier</strong>, sobre et élégant : un <strong>collier à plaque rectangulaire</strong> sur une chaîne maille vénitienne, un <strong>jonc</strong> poli et une <strong>bague</strong> brossée. La plaque et la bague se <strong>gravent</strong> : un prénom, une date, un message.</p>\n<h3>Caractéristiques</h3>\n<ul>\n<li><strong>Matière :</strong> acier inoxydable, finitions polie et brossée</li>\n<li><strong>Collier :</strong> chaîne maille vénitienne de 60 cm, plaque de 4 × 1 cm</li>\n<li><strong>Jonc :</strong> 6 cm de diamètre, s'ouvre pour l'enfiler</li>\n<li><strong>Bague :</strong> 8 mm de large</li>\n</ul>",
    "noelExclus": [
      "ruban",
      "rouge",
      "pack"
    ]
  },
  {
    slug: "collier-coeur-scintillant",
    badge: "Nouveau",
    name: "Collier Cœur scintillant doré",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier cœur doré à zircons — pendentif cœur brillant, cadeau femme romantique",
    category: "bijoux", type: "Collier",
    tagline: "Un pendentif double cœur pavé de zircons, avec une pierre centrale scintillante — à offrir.",
    personalizable: false,
    images: [
      "/produits/collier-coeur-scintillant-1.jpg",
      "/produits/collier-coeur-scintillant-2.jpg",
      "/produits/collier-coeur-scintillant-3.jpg",
    ],
    variants: [
      { id: "collier-coeur-scintillant-dore", title: "Doré", price: 27.90, stockId: "collier-coeur-scintillant" },
    ],
    descriptionHtml: `<p>Un pendentif <strong>double cœur</strong> serti de zircons, avec une <strong>pierre centrale scintillante</strong> qui capte la lumière, sur une fine chaîne dorée. Romantique et lumineux, un cadeau qui touche (Saint-Valentin, anniversaire, fête des Mères).</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, doré (finition PVD)</li>
<li><strong>Pierres :</strong> zircons (pavé + pierre centrale)</li>
<li><strong>Finition :</strong> acier inoxydable</li>
<li><strong>Fermoir :</strong> mousqueton</li>
</ul>`,
  },
  {
    slug: "collier-perle-solitaire",
    badge: "Nouveau",
    name: "Collier Perle solitaire",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier perle solitaire doré — chaîne fine dorée, cadeau femme minimaliste",
    category: "bijoux", type: "Collier",
    tagline: "Une perle délicate sur une chaîne fine dorée — élégant, minimaliste, à offrir.",
    personalizable: false,
    images: [
      "/produits/collier-perle-1.jpg",
      "/produits/collier-perle-2.jpg",
      "/produits/collier-perle-3.jpg",
      "/produits/collier-perle-4.jpg",
    ],
    variants: [
      { id: "collier-perle-solitaire-dore", title: "Doré", price: 21.90, stockId: "collier-perle-solitaire" },
    ],
    descriptionHtml: `<p>Un bijou tout en délicatesse : une <strong>perle solitaire</strong> posée sur une <strong>chaîne fine dorée</strong>. Minimaliste et intemporel, il se porte au quotidien comme pour une occasion.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, doré (finition PVD)</li>
<li><strong>Perle :</strong> perle nacrée</li>
<li><strong>Finition :</strong> acier inoxydable</li>
<li><strong>Fermoir :</strong> mousqueton</li>
</ul>`,
  },
  {
    slug: "collier-coeur-zircon",
    badge: "Nouveau",
    name: "Collier Cœur & Zircon doré",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier cœur doré & anneau serti de zircon — cadeau femme, gravure prénom en option",
    category: "bijoux", type: "Collier cadeau",
    tagline: "Un cœur ouvert entrelacé d'un anneau serti de zircons — doré, brillant, à offrir.",
    personalizable: true, personalizationLabel: "Gravure prénom / initiales en option (côté du cœur)",
    // Gravure PAYANTE, chiffrée ICI et pas dans l'admin : `engravingPricing` ne
    // fait pas partie des champs surchargeables de catalog.js, donc le supplément
    // tient même si les prix ou les noms d'options sont réécrits dans Gestion.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // il suffisait de renommer une option pour que toute la gravure disparaisse.
    // ⛔ Ne pas remettre de case « Sans / Avec » avec showIfField : elle cachait le
    // champ sans vider sa valeur, un texte saisi puis caché restait facturé.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Ce collier se porte tel quel ou gravé : un prénom, des initiales ou une date sur le côté du cœur (surface fine, texte court conseillé). La gravure coûte 3 € ; laissez le champ vide pour un bijou sans gravure." },
      { key: "texte", label: "Texte à graver (+3 €)", placeholder: "Ex. Léa · L&M · 12.09", maxLength: 15, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier-coeur-zircon-1.jpg",
      "/produits/collier-coeur-zircon-5.jpg",
      "/produits/collier-coeur-zircon-6.jpg",
      "/produits/collier-coeur-zircon-2.jpg",
      "/produits/collier-coeur-zircon-3.jpg",
      "/produits/collier-coeur-zircon-4.jpg",
    ],
    // Une seule ligne par finition : la gravure n'est plus une variante (voir
    // engravingPricing). Les identifiants sont CONSERVÉS tels quels (suffixe
    // « -sans » compris) pour ne casser ni les paniers en cours ni l'historique.
    variants: [
      { id: "collier-coeur-zircon-sans", title: "Doré", price: 27.90, stockId: "collier-coeur-zircon" },
    ],
    descriptionHtml: `<p>Un <strong>cœur ouvert doré</strong> entrelacé d'un <strong>anneau serti de zircons</strong> taille princesse : un bijou lumineux et romantique, idéal à offrir (Saint-Valentin, anniversaire, « je t'aime »).</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, doré (finition PVD), zircons</li>
<li><strong>Finition :</strong> doré brillant</li>
<li><strong>Chaîne :</strong> maille fine, longueur ajustable</li>
<li><strong>Gravure en option :</strong> prénom, initiales ou date gravés au laser sur le côté du cœur (+3 €)</li>
</ul>`,
  },
  {
    slug: "collier-double-coeur",
    badge: "Nouveau",
    name: "Collier Double Cœur à graver",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier double cœur à graver — pendentif cœur serti de zircons, message gravé au dos",
    category: "bijoux", type: "Collier personnalisé",
    tagline: "Deux cœurs superposés : l'un serti de zircons, l'autre à faire graver de votre message.",
    personalizable: true, personalizationLabel: "Gravure en option : recto et/ou verso (+3 € par face)",
    // Le cœur lisse n'a que DEUX faces gravables : le RECTO et le VERSO. Pas de
    // découpage en « lignes » — ces champs (Ligne 1/2/3) étaient faux, ne pas les
    // remettre. Chaque face gravée est payante (+3 €), comme sur le collier plaque
    // acier. Le montant est chiffré APRÈS la remise bijoux (+3 € pile, quel que
    // soit le coloris) : le mettre en variante ferait dériver le supplément à
    // +2,70 / +3,60 € à cause de la remise −10 %.
    // Les deux champs sont FACULTATIFS et toujours visibles : laisser vide = bijou
    // sans gravure. Plus de case « Sans / Avec gravure » qui cachait les champs —
    // un texte saisi puis caché restait facturé sans rien afficher à la cliente.
    engravingPricing: { textKeys: ["recto", "verso"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Ce collier se porte tel quel, ou gravé. Le cœur lisse se grave sur ses deux faces : le recto (côté visible) et le verso, qui reste caché quand le bijou est porté. Chaque face gravée coûte 3 € ; laissez les champs vides pour un bijou sans gravure. Comptez une quinzaine de caractères par face pour que la gravure reste bien lisible." },
      { key: "recto", label: "Texte au recto (+3 €)", placeholder: "Ex. Je t'aime", maxLength: 16, optional: true },
      { key: "verso", label: "Texte au verso (+3 €)", placeholder: "Ex. 21.05.2026", maxLength: 16, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier-double-coeur-1.jpg",
      "/produits/collier-double-coeur-2.jpg",
      "/produits/collier-double-coeur-3.jpg",
      "/produits/collier-double-coeur-4.jpg",
      "/produits/collier-double-coeur-5.jpg",
      "/produits/collier-double-coeur-6.jpg",
      "/produits/collier-double-coeur-7.jpg",
      "/produits/collier-double-coeur-8.jpg",
    ],
    variants: [
      { id: "collier-double-coeur-dore", title: "Doré", price: 29.90, stockId: "collier-double-coeur-dore", image: "/produits/collier-double-coeur-1.jpg" },
      { id: "collier-double-coeur-orrose", title: "Or rose", price: 29.90, stockId: "collier-double-coeur-orrose", image: "/produits/collier-double-coeur-5.jpg" },
      { id: "collier-double-coeur-argente", title: "Argenté", price: 29.90, stockId: "collier-double-coeur-argente", image: "/produits/collier-double-coeur-8.jpg" },
    ],
    descriptionHtml: `<p>Un pendentif <strong>double cœur</strong> : le premier est orné d'un petit <strong>cœur pavé de zircons</strong>, le second pivote derrière lui et révèle une surface lisse, prête à recevoir <strong>votre message gravé</strong>. Le bijou reste discret au porter, et le mot n'appartient qu'à celle qui le reçoit.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, zircons</li>
<li><strong>Finitions :</strong> doré, or rose et argenté (finition PVD)</li>
<li><strong>Chaîne :</strong> maille câble en acier inoxydable 304, fermoir mousqueton</li>
<li><strong>Se porte aussi bien par une femme que par un homme</strong></li>
<li><strong>Gravure en option :</strong> au laser sur le cœur lisse, au recto et/ou au verso — 3 € par face gravée</li>
</ul>
<p>Le texte est <strong>entièrement libre</strong> : un mot tendre, un prénom, une date d'anniversaire ou de rencontre — dans la langue et l'écriture de votre choix parmi nos polices. Les photos de la fiche montrent des exemples de rendu.</p>`,
  },
  {
    slug: "collier-coeur-plaques",
    badge: "Nouveau",
    name: "Collier Cœur & 2 plaques à graver",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier cœur et deux plaques à graver — prénoms et date gravés, cadeau couple ou famille",
    category: "bijoux", type: "Collier personnalisé",
    tagline: "Un cœur et deux plaques verticales : trois surfaces à graver, trois choses à dire.",
    personalizable: true, personalizationLabel: "Trois zones gravables : le cœur et les deux plaques (+3 € par zone)",
    // Trois emplacements de gravure, chacun +3 €. Le supplément est chiffré APRÈS
    // la remise bijoux (+3 € pile) — une variante ferait dériver le montant.
    engravingPricing: {
      textKeys: ["coeur", "plaque1", "plaque2"],
      textExtra: 3,
    },
    personalizationFields: [
      { key: "note", type: "note", text: "Ce collier a trois surfaces gravables : le petit cœur et les deux plaques verticales. Remplissez seulement celles que vous voulez faire graver — chaque zone gravée ajoute 3 €. Laissez vide ce que vous préférez garder lisse." },
      { key: "coeur", label: "Gravure — le cœur (+3 €)", placeholder: "Ex. M & C", maxLength: 12, optional: true },
      { key: "plaque1", label: "Gravure — plaque 1 (+3 €)", placeholder: "Ex. Carolyne", maxLength: 14, optional: true },
      { key: "plaque2", label: "Gravure — plaque 2 (+3 €)", placeholder: "Ex. 20.05.2026", maxLength: 14, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier-coeur-plaques-1.jpg",
      "/produits/collier-coeur-plaques-2.jpg",
      "/produits/collier-coeur-plaques-3.jpg",
      "/produits/collier-coeur-plaques-4.jpg",
    ],
    variants: [
      { id: "collier-coeur-plaques-dore", title: "Doré", price: 30.90, stockId: "collier-coeur-plaques-dore", image: "/produits/collier-coeur-plaques-1.jpg" },
      { id: "collier-coeur-plaques-orrose", title: "Or rose", price: 30.90, stockId: "collier-coeur-plaques-orrose", image: "/produits/collier-coeur-plaques-3.jpg" },
      { id: "collier-coeur-plaques-argente", title: "Argenté", price: 30.90, stockId: "collier-coeur-plaques-argente", image: "/produits/collier-coeur-plaques-4.jpg" },
    ],
    descriptionHtml: `<p>Un petit <strong>cœur</strong> et <strong>deux plaques verticales</strong> suspendus à la même chaîne : trois surfaces lisses, prêtes à recevoir ce que vous voulez y faire graver. Deux prénoms et une date, des initiales et une heure, un mot et deux noms — la composition vous appartient.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, placage électrolytique</li>
<li><strong>Finitions :</strong> doré, or rose et argenté</li>
<li><strong>Chaîne :</strong> maille câble en acier inoxydable 304, fermoir mousqueton</li>
<li><strong>Poids du pendentif :</strong> environ 10 g</li>
<li><strong>Trois zones gravables :</strong> le cœur et les deux plaques — <strong>3 € par zone gravée</strong>, vous ne payez que ce que vous faites graver</li>
</ul>
<p>Un cadeau juste pour les <strong>couples</strong> (deux prénoms et la date de rencontre) comme pour les <strong>mamans</strong> (le prénom de chaque enfant). Chaque gravure est faite au laser dans notre atelier, dans l'écriture que vous choisissez.</p>`,
  },
  {
    slug: "collier-3coeurs",
    badge: "Nouveau",
    name: "Collier 3 Cœurs entrelacés à graver",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier trois cœurs entrelacés à graver — un prénom par cœur, cadeau maman et famille",
    category: "bijoux", type: "Collier personnalisé",
    tagline: "Trois cœurs enlacés sur une même chaîne — un prénom gravé dans chacun.",
    personalizable: true, personalizationLabel: "Trois cœurs gravables : un prénom par cœur (+3 € par cœur)",
    // Trois cœurs gravables, chacun +3 €. Supplément chiffré APRÈS la remise bijoux
    // (+3 € pile) — une variante ferait dériver le montant.
    engravingPricing: {
      textKeys: ["coeur1", "coeur2", "coeur3"],
      textExtra: 3,
    },
    personalizationFields: [
      { key: "note", type: "note", text: "Chacun des trois cœurs peut recevoir un prénom gravé. Remplissez seulement ceux que vous voulez faire graver — chaque cœur gravé ajoute 3 €. Les cœurs laissés vides restent lisses." },
      { key: "coeur1", label: "Prénom — 1er cœur (+3 €)", placeholder: "Ex. Naomi", maxLength: 12, optional: true },
      { key: "coeur2", label: "Prénom — 2e cœur (+3 €)", placeholder: "Ex. Chloé", maxLength: 12, optional: true },
      { key: "coeur3", label: "Prénom — 3e cœur (+3 €)", placeholder: "Ex. Lina", maxLength: 12, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier-3coeurs-1.jpg",
      "/produits/collier-3coeurs-2.jpg",
      "/produits/collier-3coeurs-3.jpg",
      "/produits/collier-3coeurs-4.jpg",
      "/produits/collier-3coeurs-5.jpg",
    ],
    variants: [
      { id: "collier-3coeurs-dore", title: "Doré", price: 30.90, stockId: "collier-3coeurs-dore" },
    ],
    descriptionHtml: `<p><strong>Trois cœurs ouverts</strong> qui se glissent l'un dans l'autre sur une fine chaîne dorée. Chacun peut porter un <strong>prénom gravé</strong> : les trois enfants, le couple et l'enfant, trois sœurs — trois personnes réunies sur un même bijou.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, doré</li>
<li><strong>Chaîne :</strong> maille câble en acier inoxydable 304, fermoir mousqueton</li>
<li><strong>Poids du pendentif :</strong> environ 10 g</li>
<li><strong>Trois cœurs gravables :</strong> <strong>3 € par cœur gravé</strong>, vous ne payez que ce que vous faites graver</li>
</ul>
<p>Le cadeau juste pour une <strong>maman</strong> ou une <strong>grand-mère</strong> : un prénom par cœur, gravé au laser dans notre atelier, dans l'écriture que vous choisissez.</p>`,
  },
  {
    slug: "bracelet-coeur-chaine",
    badge: "Nouveau",
    name: "Bracelet Cœur grosse chaîne à graver",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet cœur à graver, grosse chaîne dorée et fermoir T",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Une grosse chaîne dorée, un cœur à graver et un petit cœur pavé de strass.",
    personalizable: true, personalizationLabel: "Gravure sur le cœur : recto et/ou verso (+3 € par face)",
    // Le grand cœur lisse se grave sur ses DEUX faces : recto et verso. Chaque
    // face gravée est payante (+3 €), chiffrée APRÈS la remise bijoux (+3 € pile)
    // — le mettre en variante ferait dériver le supplément à cause du −10 %.
    // Les deux champs sont FACULTATIFS et toujours visibles : laisser vide = bijou
    // sans gravure. Plus de case « Sans / Avec gravure » qui cachait les champs —
    // un texte saisi puis caché restait facturé sans rien afficher à la cliente.
    engravingPricing: { textKeys: ["recto", "verso"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Ce bracelet se porte tel quel, ou gravé. La grande médaille cœur est lisse : elle se grave sur ses deux faces, le recto (côté visible) et le verso. Chaque face gravée coûte 3 € ; laissez les champs vides pour un bijou sans gravure. Texte court conseillé pour rester bien lisible." },
      { key: "recto", label: "Texte au recto (+3 €)", placeholder: "Prénom, date, petit message…", maxLength: 20, optional: true },
      { key: "verso", label: "Texte au verso (+3 €)", placeholder: "Ex. 21.05.2026", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet-coeur-chaine-1.jpg",
      "/produits/bracelet-coeur-chaine-2.jpg",
      "/produits/bracelet-coeur-chaine-3.jpg",
    ],
    variants: [
      { id: "bracelet-coeur-chaine-dore", title: "Doré", price: 29.90, stockId: "bracelet-coeur-chaine-dore" },
    ],
    descriptionHtml: `<p>Un bracelet qui a de la présence : une <strong>grosse chaîne à maillons dorée</strong>, un <strong>fermoir T</strong> facile à mettre, et deux cœurs suspendus — un grand cœur lisse, <strong>à faire graver au recto comme au verso</strong>, et un petit cœur <strong>pavé de strass</strong> qui accroche la lumière.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, <strong>finition dorée</strong> (dépôt ionique)</li>
<li><strong>Finition :</strong> acier inoxydable</li>
<li><strong>Poids :</strong> environ 18 g, une vraie chaîne qui se sent au poignet</li>
<li><strong>Fermoir :</strong> T (toggle), simple à ouvrir et fermer d'une main</li>
<li><strong>Gravure en option :</strong> prénom, date ou petit message au laser sur le grand cœur — recto et/ou verso, 3 € par face gravée</li>
</ul>
<p>Il se porte seul pour son côté affirmé, ou superposé avec une chaîne plus fine.</p>`,
  },
  {
    slug: "bracelet-cordon-plaque",
    badge: "Nouveau",
    name: "Bracelet cordon à plaque gravée",
    weight: 72, pickup: false, letter: true, subcategory: "homme",
    title: "Bracelet cordon tressé à plaque acier gravée — unisexe, taille réglable, noir ou gris",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Un cordon tressé solide, une plaque en acier à faire graver — se porte tous les jours.",
    personalizable: true, personalizationLabel: "Gravure sur la plaque acier en option (+3 €)",
    // Gravure PAYANTE, chiffrée ICI et pas dans l'admin : `engravingPricing` ne
    // fait pas partie des champs surchargeables de catalog.js, donc le supplément
    // tient même si les prix ou les noms d'options sont réécrits dans Gestion.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // il suffisait de renommer une option pour que toute la gravure disparaisse.
    // ⛔ Ne pas remettre de case « Sans / Avec » avec showIfField : elle cachait le
    // champ sans vider sa valeur, un texte saisi puis caché restait facturé.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La plaque en acier est la surface gravée : un prénom, des initiales, une date ou de courtes coordonnées. Comptez une quinzaine de caractères pour que la gravure reste bien lisible. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver sur la plaque (+3 €)", placeholder: "Prénom, initiales, date…", maxLength: 15, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet-cordon-plaque-1.jpg",
      "/produits/bracelet-cordon-plaque-2.jpg",
      "/produits/bracelet-cordon-plaque-3.jpg",
      "/produits/bracelet-cordon-plaque-4.jpg",
    ],
    variants: [
      { id: "bracelet-cordon-plaque-noir-noir", title: "Noir / boucle noire", price: 21.90, stockId: "bracelet-cordon-plaque-noir-noir", image: "/produits/bracelet-cordon-plaque-1.jpg" },
      { id: "bracelet-cordon-plaque-noir-acier", title: "Noir / boucle acier", price: 21.90, stockId: "bracelet-cordon-plaque-noir-acier", image: "/produits/bracelet-cordon-plaque-2.jpg" },
      { id: "bracelet-cordon-plaque-gris", title: "Gris foncé / boucle noire", price: 21.90, stockId: "bracelet-cordon-plaque-gris", image: "/produits/bracelet-cordon-plaque-3.jpg" },
    ],
    descriptionHtml: `<p>Un bracelet <strong>sobre et solide</strong> : un double cordon tressé et une <strong>plaque en acier</strong> qui se grave. Les <strong>nœuds coulissants</strong> le rendent réglable — il s'ajuste à tous les poignets et se met tout seul, sans fermoir à chercher.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> cordon tressé résistant, plaque en acier au titane</li>
<li><strong>Trois finitions :</strong> noir à boucle noire, noir à boucle acier, gris foncé à boucle noire</li>
<li><strong>Taille réglable</strong> par nœuds coulissants — unisexe</li>
<li><strong>Poids :</strong> environ 10 g, on l'oublie au poignet</li>
<li><strong>Gravure en option (+3 €) :</strong> prénom, initiales ou date au laser sur la plaque</li>
</ul>
<p>Discret et solide, il se porte au quotidien comme au sport. Un cadeau simple qui touche : les initiales d'un couple, le prénom d'un enfant, une date qui compte.</p>
<p><em>La dernière photo montre des exemples de gravure ; les coloris proposés sont ceux de la liste ci-dessus.</em></p>`,
  },
  {
    slug: "collier-medaillon-pivotant",
    badge: "Nouveau",
    name: "Collier Médaillon pivotant à graver",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier médaillon pivotant à graver recto-verso — doré, or rose ou argenté",
    category: "bijoux", type: "Collier personnalisé",
    tagline: "Un médaillon qui tourne dans son anneau : deux faces à graver, deux choses à dire.",
    personalizable: true, personalizationLabel: "Deux faces gravables : avant et arrière (+3 € par face)",
    // Deux faces gravables, chacune +3 €. Supplément chiffré APRÈS la remise bijoux.
    engravingPricing: {
      textKeys: ["recto", "verso"],
      textExtra: 3,
    },
    personalizationFields: [
      { key: "note", type: "note", text: "Le médaillon pivote dans son anneau : vous pouvez faire graver la face avant, la face arrière, ou les deux. Chaque face gravée ajoute 3 € — celle que vous laissez vide reste lisse et polie." },
      { key: "recto", label: "Gravure — face avant (+3 €)", placeholder: "Ex. Camille", maxLength: 20, optional: true },
      { key: "verso", label: "Gravure — face arrière (+3 €)", placeholder: "Ex. 14.02.2026", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier-medaillon-pivotant-1.jpg",
      "/produits/collier-medaillon-pivotant-2.jpg",
      "/produits/collier-medaillon-pivotant-3.jpg",
      "/produits/collier-medaillon-pivotant-4.jpg",
      "/produits/collier-medaillon-pivotant-5.jpg",
      "/produits/collier-medaillon-pivotant-6.jpg",
      "/produits/collier-medaillon-pivotant-7.jpg",
      "/produits/collier-medaillon-pivotant-8.jpg",
    ],
    variants: [
      { id: "collier-medaillon-pivotant-dore", title: "Doré", price: 29.90, stockId: "collier-medaillon-pivotant-dore", image: "/produits/collier-medaillon-pivotant-1.jpg" },
      { id: "collier-medaillon-pivotant-orrose", title: "Or rose", price: 29.90, stockId: "collier-medaillon-pivotant-orrose", image: "/produits/collier-medaillon-pivotant-5.jpg" },
      { id: "collier-medaillon-pivotant-argente", title: "Argenté", price: 29.90, stockId: "collier-medaillon-pivotant-argente", image: "/produits/collier-medaillon-pivotant-6.jpg" },
    ],
    descriptionHtml: `<p>Un <strong>médaillon rond suspendu dans son anneau</strong>, qui <strong>pivote entre les doigts</strong>. Ce n'est pas qu'un détail de style : c'est ce qui permet de graver <strong>les deux faces</strong> et de les montrer l'une après l'autre.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, <strong>finition dorée</strong> (dépôt ionique)</li>
<li><strong>Finitions :</strong> doré, or rose et argenté</li>
<li><strong>Chaîne :</strong> maille câble en acier inoxydable 304, fermoir mousqueton</li>
<li><strong>Poids du pendentif :</strong> environ 12 g</li>
<li><strong>Deux faces gravables :</strong> <strong>3 € par face</strong>, vous ne payez que ce que vous faites graver</li>
</ul>
<p>Un prénom devant, une date derrière. Une initiale visible, un message qui ne se découvre qu'en retournant le médaillon. C'est un bijou qui garde quelque chose pour soi.</p>`,
  },
  {
    slug: "bracelet-homme-plaque-cuir",
    badge: "Nouveau",
    name: "Bracelet homme cuir & plaque à graver",
    weight: 72, pickup: false, letter: true, subcategory: "homme",
    title: "Bracelet homme en cuir à plaque acier gravée — fermoir clip, noir, marine ou marron",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Un bracelet de caractère : bracelet cuir et large plaque acier polie, à faire graver.",
    personalizable: true, personalizationLabel: "Gravure sur la plaque acier en option (+3 €)",
    // Gravure PAYANTE, chiffrée ICI et pas dans l'admin : `engravingPricing` ne
    // fait pas partie des champs surchargeables de catalog.js, donc le supplément
    // tient même si les prix ou les noms d'options sont réécrits dans Gestion.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // il suffisait de renommer une option pour que toute la gravure disparaisse.
    // ⛔ Ne pas remettre de case « Sans / Avec » avec showIfField : elle cachait le
    // champ sans vider sa valeur, un texte saisi puis caché restait facturé.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La large plaque acier polie est la surface gravée. Elle est assez grande pour un prénom complet, une date ou une courte phrase — comptez une vingtaine de caractères pour un rendu net. La gravure coûte 3 € ; laissez le champ vide pour un bracelet sans gravure." },
      { key: "texte", label: "Texte à graver sur la plaque (+3 €)", placeholder: "Prénom, date, petite phrase…", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet-homme-plaque-1.jpg",
      "/produits/bracelet-homme-plaque-2.jpg",
      "/produits/bracelet-homme-plaque-3.jpg",
      "/produits/bracelet-homme-plaque-4.jpg",
      "/produits/bracelet-homme-plaque-5.jpg",
    ],
    variants: [
      { id: "bracelet-homme-plaque-noir", title: "Noir chiné", price: 23.90, stockId: "bracelet-homme-plaque-noir", image: "/produits/bracelet-homme-plaque-1.jpg" },
      { id: "bracelet-homme-plaque-marine", title: "Bleu marine chiné", price: 23.90, stockId: "bracelet-homme-plaque-marine", image: "/produits/bracelet-homme-plaque-4.jpg" },
      { id: "bracelet-homme-plaque-marron", title: "Marron", price: 23.90, stockId: "bracelet-homme-plaque-marron", image: "/produits/bracelet-homme-plaque-3.jpg" },
    ],
    descriptionHtml: `<p>Un bracelet <strong>masculin et bien fini</strong> : un bracelet souple à l'aspect cuir grainé, une <strong>large plaque en acier poli</strong> maintenue par des anneaux noirs, et un <strong>fermoir à clip en acier</strong> qui se ferme d'un geste.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> plaque et fermoir en acier inoxydable 304, bracelet aspect cuir grainé</li>
<li><strong>Trois coloris :</strong> noir chiné, bleu marine chiné, marron</li>
<li><strong>Poids :</strong> environ 20 g — il a du corps sans être lourd</li>
<li><strong>Fermoir :</strong> clip acier, se met et s'enlève d'une main</li>
<li><strong>Gravure en option (+3 €) :</strong> prénom, date ou petite phrase au laser sur la plaque</li>
</ul>
<p>La plaque est large : elle accepte un prénom entier, une date de naissance ou quelques mots. Un cadeau qui marche pour un père, un frère, un fils.</p>`,
  },
  {
    slug: "collier-pastille",
    badge: "Nouveau",
    name: "Collier Pastille à graver recto-verso",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier pastille ronde à graver recto-verso — chaîne fine dorée",
    category: "bijoux", type: "Collier personnalisé",
    tagline: "Une pastille ronde sur une chaîne fine — à graver au recto, au verso, ou les deux.",
    personalizable: true, personalizationLabel: "Gravure recto-verso : les deux faces de la pastille (+3 € par face)",
    // Deux faces gravables, chacune +3 €. Supplément chiffré APRÈS la remise bijoux.
    engravingPricing: {
      textKeys: ["recto", "verso"],
      textExtra: 3,
    },
    personalizationFields: [
      { key: "note", type: "note", text: "La pastille se grave des deux côtés. Remplissez le recto, le verso, ou les deux — chaque face gravée ajoute 3 €. La face laissée vide reste lisse et polie." },
      { key: "recto", label: "Gravure — recto (+3 €)", placeholder: "Ex. Camille", maxLength: 18, optional: true },
      { key: "verso", label: "Gravure — verso (+3 €)", placeholder: "Ex. 14.02.2026", maxLength: 18, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier-pastille-1.jpg",
      "/produits/collier-pastille-2.jpg",
      "/produits/collier-pastille-3.jpg",
      "/produits/collier-pastille-4.jpg",
      "/produits/collier-pastille-5.jpg",
    ],
    variants: [
      { id: "collier-pastille-dore", title: "Doré", price: 23.90, stockId: "collier-pastille-dore", image: "/produits/collier-pastille-2.jpg" },
      { id: "collier-pastille-orrose", title: "Or rose", price: 23.90, stockId: "collier-pastille-orrose", image: "/produits/collier-pastille-3.jpg" },
      { id: "collier-pastille-argente", title: "Argenté", price: 23.90, stockId: "collier-pastille-argente", image: "/produits/collier-pastille-4.jpg" },
    ],
    descriptionHtml: `<p>Une <strong>pastille ronde toute simple</strong> sur une chaîne fine : le bijou qu'on porte tous les jours sans y penser, et qu'on ne quitte plus. Sa surface lisse se grave <strong>des deux côtés</strong>.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, <strong>finition dorée</strong> (revêtement PVD)</li>
<li><strong>Finitions :</strong> doré, or rose et argenté</li>
<li><strong>Chaîne :</strong> maille câble fine en acier inoxydable 304</li>
<li><strong>Poids :</strong> environ 5 g — léger, discret, se superpose bien avec d'autres chaînes</li>
<li><strong>Gravure recto-verso :</strong> <strong>3 € par face</strong>, vous ne payez que ce que vous faites graver</li>
</ul>
<p>Une initiale devant, une date derrière. Un prénom d'un côté, un mot de l'autre. C'est un bijou simple qui porte quelque chose de personnel, visible ou caché.</p>`,
  },
  {
    // Collier Quatre Mots (gérant, 02/11/2026) : Nihaojewelry NH11122064, argenté seulement, 5 en stock.
    // Barré 21,90 € → payé 19,71 €. 4 faces : la 1re face remplie OFFERTE, chaque face en plus +3 €.
    slug: "collier-barre-verticale",
    badge: "Nouveau",
    name: "Collier Quatre Mots",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier Quatre Mots — barre à graver sur 4 faces, acier inoxydable",
    category: "bijoux", type: "Collier personnalisé",
    engrave3d: true, // aperçu 3D : la barre à 4 faces, la cliente la fait pivoter (même visuel que le pendentif géométrique)
    tagline: "Une fine barre à quatre faces, à graver d'un prénom, d'une date ou d'un mot sur chacune.",
    personalizable: true, personalizationLabel: "Gravure sur 1 à 4 faces : la 1re face offerte, chaque face en plus +3 €",
    engravingPricing: {
      textKeys: ["face1", "face2", "face3", "face4"],
      textExtra: 3,
      textesOfferts: 1,
    },
    personalizationFields: [
      { key: "note", type: "note", text: "La barre a quatre faces. La première face gravée est offerte, chaque face en plus ajoute 3 €. Le texte est gravé dans la longueur de la barre. Une face laissée vide reste lisse." },
      { key: "face1", label: "Face 1 — face avec la pierre", placeholder: "Ex. Camille", maxLength: 15, optional: true },
      { key: "face2", label: "Face 2", placeholder: "Ex. 14.02.2026", maxLength: 15, optional: true },
      { key: "face3", label: "Face 3", placeholder: "Ex. Toujours", maxLength: 15, optional: true },
      { key: "face4", label: "Face 4", placeholder: "Ex. Paul", maxLength: 15, optional: true },
      // Sens des lettres (23/11/2026, Christiane Cornu : sans ce choix, l'aperçu 3D écrivait toujours du bas vers le haut ;
      // gérant : « ils peuvent choisir de haut en bas ou du bas en haut »). Choisi d'office : de haut en bas.
      { key: "sens", type: "select", label: "Sens des lettres", optional: true, default: "down", options: [
        { value: "down", label: "Du haut vers le bas" },
        { value: "up", label: "Du bas vers le haut" },
      ] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier-quatre-mots-1.jpg",
      "/produits/collier-quatre-mots-2.jpg",
      "/produits/collier-quatre-mots-3.jpg",
    ],
    variants: [
      { id: "collier-barre-verticale-argente", title: "Argenté", price: 23.90, stockId: "collier-barre-verticale-argente", image: "/produits/collier-quatre-mots-1.jpg" },
    ],
    descriptionHtml: `<p>Une <strong>barre verticale toute fine</strong>, portée sur une chaîne en acier : un bijou sobre qui se porte tous les jours. Ses <strong>quatre faces</strong> se gravent chacune d'un prénom, d'une date ou d'un mot.</p>
<p>Un prénom sur une face, une date sur une autre, un mot que vous seuls comprenez sur la dernière : chaque face raconte un morceau de votre histoire.</p>`,
  },
  {
    slug: "collier-coeur-grave",
    badge: "Nouveau",
    name: "Collier Cœur à graver recto-verso",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier cœur plat à graver recto-verso — prénom, date ou message, doré, or rose ou argenté",
    category: "bijoux", type: "Collier personnalisé",
    tagline: "Un cœur plat et lisse, à graver au recto, au verso, ou les deux.",
    personalizable: true, personalizationLabel: "Gravure recto-verso : les deux faces du cœur (+3 € par face)",
    // Deux faces gravables, chacune +3 €. Supplément chiffré APRÈS la remise bijoux.
    engravingPricing: {
      textKeys: ["recto", "verso"],
      textExtra: 3,
    },
    personalizationFields: [
      { key: "note", type: "note", text: "Le cœur se grave des deux côtés. Remplissez le recto, le verso, ou les deux — chaque face gravée ajoute 3 €. La face laissée vide reste lisse et polie." },
      { key: "recto", label: "Gravure — recto (+3 €)", placeholder: "Ex. Sophia", maxLength: 20, optional: true },
      { key: "verso", label: "Gravure — verso (+3 €)", placeholder: "Ex. 27.03.2019", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier-coeur-grave-1.jpg",
      "/produits/collier-coeur-grave-2.jpg",
      "/produits/collier-coeur-grave-3.jpg",
      "/produits/collier-coeur-grave-4.jpg",
      "/produits/collier-coeur-grave-5.jpg",
    ],
    variants: [
      { id: "collier-coeur-grave-dore", title: "Doré", price: 27.90, stockId: "collier-coeur-grave-dore", image: "/produits/collier-coeur-grave-3.jpg" },
      { id: "collier-coeur-grave-orrose", title: "Or rose", price: 27.90, stockId: "collier-coeur-grave-orrose", image: "/produits/collier-coeur-grave-4.jpg" },
      { id: "collier-coeur-grave-argente", title: "Argenté", price: 27.90, stockId: "collier-coeur-grave-argente", image: "/produits/collier-coeur-grave-5.jpg" },
    ],
    descriptionHtml: `<p>Un <strong>cœur plat et lisse</strong> sur une chaîne fine — la forme la plus simple pour dire quelque chose. Sa surface polie se grave <strong>des deux côtés</strong> : un prénom devant, une date derrière, ou un petit mot qu'on garde pour soi.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier au titane</li>
<li><strong>Finitions :</strong> doré, or rose et argenté</li>
<li><strong>Chaîne :</strong> maille câble, fermoir mousqueton</li>
<li><strong>Poids :</strong> environ 18 g</li>
<li><strong>Gravure recto-verso :</strong> <strong>3 € par face</strong>, vous ne payez que ce que vous faites graver</li>
</ul>
<p>Le cœur est assez large pour un prénom entier, une date complète ou une courte phrase. Un cadeau qui marche pour un anniversaire, une naissance, une date de rencontre.</p>`,
  },
  {
    slug: "bracelet-perles-pastille",
    badge: "Nouveau",
    name: "Bracelet perles à pastille gravée",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Bracelet perles acier à pastille gravée — taille réglable 16 à 23 cm, doré ou argenté",
    category: "bijoux", type: "Bracelet personnalisé",
    tagline: "Un rang de perles d'acier, une pastille à graver, et une taille qui s'ajuste au poignet.",
    personalizable: true, personalizationLabel: "Gravure sur la pastille en option (+3 €)",
    // Gravure PAYANTE, chiffrée ICI et pas dans l'admin : `engravingPricing` ne
    // fait pas partie des champs surchargeables de catalog.js, donc le supplément
    // tient même si les prix ou les noms d'options sont réécrits dans Gestion.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // il suffisait de renommer une option pour que toute la gravure disparaisse.
    // ⛔ Ne pas remettre de case « Sans / Avec » avec showIfField : elle cachait le
    // champ sans vider sa valeur, un texte saisi puis caché restait facturé.
    engravingPricing: { textKeys: ["texte"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "La pastille est petite (environ 1 cm) : préférez un prénom court, des initiales ou une date pour que la gravure reste bien lisible. La gravure coûte 3 € ; laissez le champ vide pour un bijou sans gravure." },
      { key: "texte", label: "Texte à graver sur la pastille (+3 €)", placeholder: "Ex. Léa · L&M · 12.09", maxLength: 12, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/bracelet-perles-pastille-1.jpg",
      "/produits/bracelet-perles-pastille-2.jpg",
      "/produits/bracelet-perles-pastille-3.jpg",
      "/produits/bracelet-perles-pastille-4.jpg",
      "/produits/bracelet-perles-pastille-5.jpg",
    ],
    variants: [
      { id: "bracelet-perles-pastille-dore", title: "Doré", price: 27.90, stockId: "bracelet-perles-pastille-dore", image: "/produits/bracelet-perles-pastille-1.jpg" },
      { id: "bracelet-perles-pastille-argente", title: "Argenté", price: 27.90, stockId: "bracelet-perles-pastille-argente", image: "/produits/bracelet-perles-pastille-3.jpg" },
    ],
    descriptionHtml: `<p>Un rang de <strong>perles d'acier polies</strong>, une petite <strong>pastille ronde à graver</strong>, et une <strong>chaîne coulissante</strong> terminée par deux billes : le bracelet s'ajuste d'un geste, de <strong>16 à 23 cm</strong>.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> acier inoxydable 304, <strong>finition dorée</strong> (revêtement PVD)</li>
<li><strong>Deux finitions :</strong> doré et argenté</li>
<li><strong>Taille réglable</strong> de 16 à 23 cm par chaîne coulissante</li>
<li><strong>Poids :</strong> environ 12 g</li>
<li><strong>Gravure en option (+3 €) :</strong> prénom court, initiales ou date au laser sur la pastille</li>
</ul>
<p>C'est le cadeau facile : la taille s'ajuste toute seule, plus besoin de connaître le tour de poignet de la personne à qui vous l'offrez.</p>`,
  },
  {
    slug: "collier-medaillon-livre",
    badge: "Nouveau",
    name: "Collier Médaillon Livre",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier médaillon livre à graver",
    category: "bijoux", type: "Collier personnalisé",
    engraveBook3d: true, // aperçu 3D : médaillon livre qui s'ouvre (couverture + 3 pages)
    // Chaque face de texte gravée : +3 €, couverture comprise (18/10/2026). Motifs :
    // le 1er est offert, chaque motif suivant : +3 €.
    engravingPricing: {
      textKeys: ["couverture", "page1", "page2", "page3"],
      textExtra: 3,
      motifKeys: ["motif1", "motif2", "motif3", "motif4"],
      motifExtra: 3,
    },
    tagline: "Un médaillon qui s'ouvre comme un petit livre, à graver.",
    personalizable: true, personalizationLabel: "Couverture + 3 pages : texte, motif et police",
    personalizationFields: [
      { key: "note", type: "note", text: "Chaque face avec texte (couverture ou page intérieure) : +3 €. Côté motifs : le 1er motif est OFFERT, chaque motif supplémentaire +3 €. Pour chaque face, vous pouvez ajouter un motif et choisir où le placer (haut/bas, gauche/droite)." },
      { key: "couverture", label: "Gravure — couverture (+3 €)", maxLength: 30, optional: true },
      { key: "motif1", type: "motif", label: "Motif — couverture", optional: true, options: MOTIF_OPTIONS },
      { key: "motifPos1", type: "select", label: "Couverture — position du motif", optional: true, requiresField: "motif1",
        options: [{ value: "hg", label: "Haut gauche" }, { value: "hd", label: "Haut droite" }, { value: "bg", label: "Bas gauche" }, { value: "bd", label: "Bas droite" }, { value: "centre", label: "Centré (en haut)" }] },
      { key: "page1", label: "Gravure — page 1 (+3 €)", maxLength: 30, optional: true },
      { key: "motif2", type: "motif", label: "Motif — page 1", optional: true, options: MOTIF_OPTIONS },
      { key: "motifPos2", type: "select", label: "Page 1 — position du motif", optional: true, requiresField: "motif2",
        options: [{ value: "hg", label: "Haut gauche" }, { value: "hd", label: "Haut droite" }, { value: "bg", label: "Bas gauche" }, { value: "bd", label: "Bas droite" }, { value: "centre", label: "Centré (en haut)" }] },
      { key: "page2", label: "Gravure — page 2 (+3 €)", maxLength: 30, optional: true },
      { key: "motif3", type: "motif", label: "Motif — page 2", optional: true, options: MOTIF_OPTIONS },
      { key: "motifPos3", type: "select", label: "Page 2 — position du motif", optional: true, requiresField: "motif3",
        options: [{ value: "hg", label: "Haut gauche" }, { value: "hd", label: "Haut droite" }, { value: "bg", label: "Bas gauche" }, { value: "bd", label: "Bas droite" }, { value: "centre", label: "Centré (en haut)" }] },
      { key: "page3", label: "Gravure — page 3 (+3 €)", maxLength: 30, optional: true },
      { key: "motif4", type: "motif", label: "Motif — page 3", optional: true, options: MOTIF_OPTIONS },
      { key: "motifPos4", type: "select", label: "Page 3 — position du motif", optional: true, requiresField: "motif4",
        options: [{ value: "hg", label: "Haut gauche" }, { value: "hd", label: "Haut droite" }, { value: "bg", label: "Bas gauche" }, { value: "bd", label: "Bas droite" }, { value: "centre", label: "Centré (en haut)" }] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier_medaillon_modele_livre_a_graver_argente.jpg",
      "/produits/collier_medaillon_modele_livre_a_graver_dore.jpg",
      "/produits/collier_medaillon_modele_livre_a_graver_dore_et_argente.jpg",
    ],
    variants: [
      { id: "medaillon-livre-argente", title: "Argenté", price: 31.90, image: "/produits/collier_medaillon_modele_livre_a_graver_argente.jpg" },
      { id: "medaillon-livre-dore", title: "Doré", price: 31.90, image: "/produits/collier_medaillon_modele_livre_a_graver_dore.jpg" },
      { id: "medaillon-livre-bicolore", title: "Doré et Argenté", price: 31.90, image: "/produits/collier_medaillon_modele_livre_a_graver_dore_et_argente.jpg" },
    ],
    descriptionHtml: `<p>Médaillon en forme de <strong>livre</strong> qui s'ouvre. Gravable sur la <strong>couverture</strong> et sur <strong>3 pages à l'intérieur</strong>. En acier inoxydable.</p>`,
  },
  {
    slug: "collier-couple-puzzle",
    name: "Collier Couple Puzzle géométrique",
    weight: 72, pickup: false, letter: true, subcategory: "couple",
    title: "Collier couple pendentif puzzle géométrique à graver",
    category: "bijoux", type: "Collier personnalisé",
    tagline: "Deux pièces qui s'emboîtent, à graver à deux.",
    personalizable: true, personalizationLabel: "Texte des 2 pendentifs + police",
    // Chaque pendentif gravé : +3 € (18/10/2026, « tout à trois euros, pas de premier offert »).
    engravingPricing: { textKeys: ["texte1", "texte2"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Chaque pièce du puzzle se grave. Chaque pendentif gravé coûte 3 € ; laissez un champ vide pour un pendentif sans gravure." },
      { key: "texte1", label: "Texte — pendentif 1 (+3 €)", maxLength: 20, optional: true },
      { key: "texte2", label: "Texte — pendentif 2 (+3 €)", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    images: [
      "/produits/collier_pendentif_couple_geometric_puzzle_a_graver_argente.jpg",
      "/produits/collier_pendentif_couple_geometric_puzzle_a_graver_or_rose.jpg",
    ],
    variants: [
      { id: "puzzle-argente", title: "Argenté", price: 19.90, image: "/produits/collier_pendentif_couple_geometric_puzzle_a_graver_argente.jpg" },
      { id: "puzzle-or-rose", title: "Or Rose", price: 22.90, image: "/produits/collier_pendentif_couple_geometric_puzzle_a_graver_or_rose.jpg" },
    ],
    descriptionHtml: `<p>Un duo de pendentifs <strong>puzzle géométrique</strong> qui s'emboîtent, à graver. Symbole d'un lien unique.</p>`,
  },
  {
    slug: "collier-femme-pendentif-geometrique",
    name: "Collier Femme Pendentif géométrique",
    weight: 72, pickup: false, letter: true, subcategory: "femme",
    title: "Collier femme pendentif géométrique à graver",
    category: "bijoux", type: "Collier personnalisé",
    engrave3d: true, // aperçu 3D : barre gravable sur 4 faces (le client fait pivoter)
    tagline: "Une barre verticale gravable sur ses 4 faces : prénoms, dates, coordonnées…",
    personalizable: true, personalizationLabel: "Gravure jusqu'à 4 faces + police",
    // Chaque face gravée : +3 €, face avant comprise (18/10/2026, plus de face offerte).
    // Motifs : le 1er est offert, chaque motif suivant +3 €. ⚠️ UN SEUL engravingPricing :
    // le 17/10/2026, une 2e clé en double effaçait la 1re et les motifs n'étaient jamais payés.
    engravingPricing: { textKeys: ["face1", "face2", "face3", "face4"], textExtra: 3, motifKeys: ["motif1", "motif2", "motif3", "motif4"], motifExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Chaque face gravée : +3 €. Côté motifs : le 1er motif est OFFERT, chaque motif supplémentaire +3 €." },
      { key: "face1", label: "Face avant — texte (+3 €)", placeholder: "Ex. un prénom", maxLength: 23, optional: true },
      { key: "motif1", type: "motif", label: "Face avant — motif", optional: true, options: MOTIF_OPTIONS },
      { key: "motifPos1", type: "select", label: "Face avant — motif placé", optional: true, options: [{ value: "above", label: "Au-dessus du nom" }, { value: "below", label: "En dessous du nom" }] },
      { key: "face2", label: "Face arrière — texte (+3 €)", placeholder: "Ex. une date : 14.07.2024", maxLength: 23, optional: true },
      { key: "motif2", type: "motif", label: "Face arrière — motif", optional: true, options: MOTIF_OPTIONS },
      { key: "motifPos2", type: "select", label: "Face arrière — motif placé", optional: true, options: [{ value: "above", label: "Au-dessus du nom" }, { value: "below", label: "En dessous du nom" }] },
      { key: "face3", label: "Face droite — texte (+3 €)", placeholder: "Ex. un mot, un message", maxLength: 23, optional: true },
      { key: "motif3", type: "motif", label: "Face droite — motif", optional: true, options: MOTIF_OPTIONS },
      { key: "motifPos3", type: "select", label: "Face droite — motif placé", optional: true, options: [{ value: "above", label: "Au-dessus du nom" }, { value: "below", label: "En dessous du nom" }] },
      { key: "face4", label: "Face gauche — texte (+3 €)", placeholder: "Ex. coordonnées GPS", maxLength: 23, optional: true },
      { key: "motif4", type: "motif", label: "Face gauche — motif", optional: true, options: MOTIF_OPTIONS },
      { key: "motifPos4", type: "select", label: "Face gauche — motif placé", optional: true, options: [{ value: "above", label: "Au-dessus du nom" }, { value: "below", label: "En dessous du nom" }] },
      { key: "sens", type: "select", label: "Sens du nom", optional: true, options: [
        { value: "up", label: "Du bas vers le haut" },
        { value: "down", label: "Du haut vers le bas" },
      ] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "note", type: "note", text: "Laissez vide les faces non gravées. Motif et placement (haut/bas) réglables par face." },
    ],
    images: [
      "/produits/collier_pendentif_geometrique_a_graver_agente.jpg",
      "/produits/collier_pendentif_geometrique_a_graver_arc_en_ciel.jpg",
      "/produits/collier_pendentif_geometrique_a_graver_dore.jpg",
      "/produits/collier_pendentif_geometrique_a_graver_noir.jpg",
      "/produits/collier_pendentif_geometrique_a_graver_or_rose.jpg",
    ],
    variants: [
      { id: "geo-argente", title: "Argenté", price: 26.90, image: "/produits/collier_pendentif_geometrique_a_graver_agente.jpg" },
      { id: "geo-arc-en-ciel", title: "Arc en Ciel", price: 30.90, image: "/produits/collier_pendentif_geometrique_a_graver_arc_en_ciel.jpg" },
      { id: "geo-dore", title: "Doré", price: 29.90, image: "/produits/collier_pendentif_geometrique_a_graver_dore.jpg" },
      { id: "geo-noir", title: "Noir", price: 29.90, image: "/produits/collier_pendentif_geometrique_a_graver_noir.jpg" },
      { id: "geo-or-rose", title: "Or Rose", price: 29.90, image: "/produits/collier_pendentif_geometrique_a_graver_or_rose.jpg" },
    ],
    descriptionHtml: `<p>Collier femme au <strong>pendentif géométrique</strong> moderne, gravable au laser. Plusieurs finitions, dont arc-en-ciel.</p>`,
  },

  // ===== Clés USB =====
  {
    slug: "cle-usb-cristal-3d",
    name: "Clé USB Cristal — Gravure 3D",
    weight: 70, pickup: false, letter: true,
    title: "Clé USB cristal avec gravure photo 3D",
    subcategory: "cles-usb",
    crystal3d: true, // fait partie de la famille cristal (page /cristaux), plus dans Cadeaux
    category: "cristal", type: "Clé USB cristal 3D",
    tagline: "Une clé USB en cristal, votre photo gravée en 3D.",
    personalizable: true, personalizationLabel: "Photo à graver (+ texte)",
    // La gravure 3D de la photo est incluse ; le texte en plus est payant (+5 €).
    engravingPricing: { textKeys: ["texte"], textExtra: 5 },
    personalizationFields: [
      { key: "photo", type: "photo", label: "Photo à graver en 3D", optional: true, text: "Photo nette et contrastée pour un beau rendu." },
      { key: "texte", label: "Texte à graver (+5 €)", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police (si texte)", optional: true },
    ],
    images: [
      "/produits/cle_usb_cristal_argent_4gb.jpg",
      "/produits/cle_usb_cristal_rose_4gb.jpg",
    ],
    variants: [{ id: "usb-cristal-4go", title: "4 Go", price: 17.9 }],
    descriptionHtml: `<p>Clé USB en <strong>cristal</strong> avec votre photo gravée en 3D à l'intérieur. Un souvenir et un objet utile à la fois.</p>`,
  },
  {
    slug: "cle-usb-bois-coffret",
    name: "Clé USB Bois — Coffret",
    weight: 150, pickup: false, letter: false,
    title: "Clé USB bois avec coffret, à graver",
    subcategory: "cles-usb",
    category: "cadeaux", type: "Clé USB personnalisée",
    tagline: "Une clé USB en bois gravée, livrée dans son coffret.",
    personalizable: true, personalizationLabel: "Texte / logo + police",
    personalizationFields: [
      { key: "texte", label: "Texte à graver", placeholder: "Prénom, date, message…", maxLength: 40, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "logoNote", type: "note", text: "Logo d'entreprise : envoyez votre fichier (vectoriel HD) par e-mail après la commande." },
    ],
    images: ["/produits/cle_usb_en_bois_4gb_avec_boite_en_bois.jpg"],
    variants: [{ id: "usb-bois-4go", title: "4 Go", price: 24.9 }],
    descriptionHtml: `<p>Clé USB en <strong>bois</strong> gravée au laser, présentée dans un élégant <strong>coffret bois</strong>. Idéale mariage ou cadeau d'entreprise.</p>`,
  },

  // ===== Porte-clés =====
  {
    slug: "porte-cles-cristal-led-coeur",
    name: "Porte-clés Cristal LED Cœur — Gravure 3D",
    weight: 120, pickup: false, letter: false,
    title: "Porte-clés cristal LED cœur avec gravure photo 3D",
    subcategory: "porte-cles",
    crystal3d: true,
    crystalShape: "coeur",
    category: "cristal", type: "Porte-clés cristal 3D",
    tagline: "Un porte-clés cœur en cristal lumineux, votre photo gravée en 3D.",
    personalizable: true, personalizationLabel: "Photo à graver (+ texte)",
    personalizationFields: [
      { key: "photo", type: "photo", label: "Photo à graver en 3D", text: "Photo nette et contrastée pour un beau rendu." },
      { key: "note-photo-cristal", type: "note", image: "/produits/guide-photo-cristal.png", imageAlt: "Comment bien choisir sa photo pour la gravure", text: GUIDE_CRISTAL_TEXTE },
    ],
    images: [
      "/produits/cristal-pcles-coeur-creme.jpg",
      "/produits/porte-cles-coeur-demo.jpg",
      "/produits/porte_cles_en_cristal_avec_lumiere_led_coeur.jpg",
    ],
    variants: [
      { id: "pc-cristal-coeur", title: "Cœur", price: 24.9 },
    ],
    descriptionHtml: `<p>Porte-clés <strong>en forme de cœur</strong> en cristal avec LED, votre photo gravée en 3D à l'intérieur. S'illumine d'une simple pression.</p>
<ul><li>Forme cœur</li><li>Cristal optique avec LED intégrée</li><li>Gravure photo 3D au laser</li></ul>`,
  },
  {
    slug: "porte-cles-cristal-led-rectangle",
    name: "Porte-clés Cristal LED Rectangle — Gravure 3D",
    weight: 120, pickup: false, letter: false,
    title: "Porte-clés cristal LED rectangle avec gravure photo 3D",
    subcategory: "porte-cles",
    crystal3d: true,
    category: "cristal", type: "Porte-clés cristal 3D",
    tagline: "Un porte-clés rectangle en cristal lumineux, votre photo gravée en 3D.",
    personalizable: true, personalizationLabel: "Photo à graver (+ texte)",
    personalizationFields: [
      { key: "photo", type: "photo", label: "Photo à graver en 3D", text: "Photo nette et contrastée pour un beau rendu." },
      { key: "note-photo-cristal", type: "note", image: "/produits/guide-photo-cristal.png", imageAlt: "Comment bien choisir sa photo pour la gravure", text: GUIDE_CRISTAL_TEXTE },
    ],
    images: [
      "/produits/cristal-pcles-rect-creme.jpg",
      "/produits/porte-cles-rect-creme-2.jpg",
      "/produits/porte-cles-rect-demo-chien.jpg",
      "/produits/porte_cles_en_cristal_avec_lumiere_led_rectangle.jpg",
    ],
    variants: [
      { id: "pc-cristal-rectangle", title: "Rectangle", price: 22.9 },
    ],
    descriptionHtml: `<p>Porte-clés <strong>de forme rectangulaire</strong> en cristal avec LED, votre photo gravée en 3D à l'intérieur. S'illumine d'une simple pression.</p>
<ul><li>Forme rectangle</li><li>Cristal optique avec LED intégrée</li><li>Gravure photo 3D au laser</li></ul>`,
  },

  // ===== Pièces métal =====
  // Plaque et porte-clés « musique à scanner » (26/11/2026, gérant : « mets en ligne », maquette enregistrée v11).
  // La fiche est un créateur (src/components/createurs/MusiqueFiche.jsx) ; géométrie, QR code et vérifications :
  // src/lib/musiqueCreateur.js. Les options = la taille (les prix se changent ici ou dans Gestion) ; photo gravée + 5 €.
  // ⛔ Jamais le mot « Spotify » dans le nom du produit, jamais le code Spotify officiel (barres) : QR code ordinaire seulement.
  {
    slug: "plaque-musique-a-scanner",
    name: "Plaque et porte-clés musique à scanner",
    badge: "Nouveau",
    createur: "musique",
    // La fiche s'ouvre sur la Plaque Moyenne (MusiqueFiche : modele "plaque", tl "m") : Google reçoit ce prix-là (01/12/2026).
    varianteOuverture: "musique-plaque-m",
    noEngravePreview: true,
    weight: 55,
    pickup: false,
    letter: true,
    title: "Plaque et porte-clés musique à scanner, gravés sur bois",
    subcategory: "porte-cles",
    category: "cadeaux",
    type: "Cadeau musique personnalisé",
    tagline: "Votre chanson préférée, à scanner avec le téléphone : un QR code gravé sur bois, avec votre dédicace.",
    personalizable: true,
    personalizationLabel: "Le lien de votre chanson, un titre, une dédicace, votre photo",
    personalizationFields: [],
    images: ["/produits/musique/exemple-plaque.jpg", "/produits/musique/exemple-carte.jpg", "/produits/musique/exemple-porte-cles.jpg", "/produits/musique/exemple-photo.jpg", "/produits/musique/exemple-porte-cles-dos.jpg"],
    variants: [
      { id: "musique-porte-p", title: "Porte-clés · Petit 5 cm", price: 14.9, weight: 40 },
      { id: "musique-porte-m", title: "Porte-clés · Moyen 6 cm", price: 15.9, weight: 40 },
      { id: "musique-porte-g", title: "Porte-clés · Grand 7 cm", price: 16.9, weight: 45 },
      { id: "musique-plaque-p", title: "Plaque · Petite 8 cm", price: 15.9, weight: 40 },
      { id: "musique-plaque-m", title: "Plaque · Moyenne 11 cm", price: 19.9, weight: 55 },
      { id: "musique-plaque-g", title: "Plaque · Grande 15 cm", price: 24.9, weight: 85 },
    ],
    descriptionHtml: `<p><strong>Votre chanson gravée sur du bois : on la scanne avec le téléphone, et elle se lance.</strong></p>
<p>La chanson de votre mariage, la musique de votre rencontre, la playlist d'un voyage : collez son lien, nous gravons un QR code sur une plaque ou un porte-clés en bois, avec un titre et une dédicace si vous le souhaitez. Un cadeau qui se garde et qui s'écoute.</p>
<h3>Comment ça marche</h3>
<ul><li>Dans votre appli de musique, touchez « Partager » puis « Copier le lien », et collez-le ici.</li>
<li>Le QR code apparaît sur l'aperçu : scannez-le avec votre téléphone pour vérifier que c'est la bonne chanson.</li>
<li>Fonctionne avec Spotify, Deezer, Apple Music, YouTube et SoundCloud : il suffit d'avoir le lien.</li></ul>
<h3>Dimensions</h3>
<ul><li>Plaque : 8 × 9 cm, 11 × 12,3 cm ou 15 × 16,8 cm.</li><li>Porte-clés : 5, 6 ou 7 cm de large, avec son mousqueton.</li>
<li>Contreplaqué de 3 mm d'épaisseur.</li></ul>`,
  },
  {
    slug: "piece-ronde-laiton",
    name: "Pièce ronde laiton à graver",
    weight: 40, pickup: false, letter: true,
    title: "Pièce ronde en laiton à graver personnalisée",
    subcategory: "medaillons",
    category: "cadeaux", type: "Pièce à graver",
    tagline: "Une médaille ronde en laiton, à graver des deux côtés — texte ou photo.",
    personalizable: true, personalizationLabel: "Texte ou photo à graver",
    // La cliente choisit d'abord CE qu'elle veut graver : un texte ou une photo.
    // Les champs suivants s'affichent selon son choix (showIfField/showIfValue).
    // 1re gravure incluse (recto ou photo) ; le dos gravé en plus est payant (+3 €).
    engravingPricing: { textKeys: ["verso", "versoPhoto"], textExtra: 3 },
    personalizationFields: [
      { key: "gravure", type: "select", label: "Que voulez-vous faire graver ?", options: [
        { value: "texte", label: "Un texte" },
        { value: "photo", label: "Une photo" },
      ] },
      { key: "recto", label: "Texte à graver — recto", maxLength: 30, showIfField: "gravure", showIfValue: "texte" },
      { key: "verso", label: "Texte à graver — verso (+3 €)", maxLength: 30, optional: true, showIfField: "gravure", showIfValue: "texte" },
      { key: "police", type: "font", label: "Police de gravure", optional: true, showIfField: "gravure", showIfValue: "texte" },
      { key: "photo", type: "photo", label: "Photo à graver", showIfField: "gravure", showIfValue: "photo",
        text: "Une photo nette et bien éclairée donne le meilleur résultat. Les portraits rapprochés et les silhouettes se gravent très bien ; les scènes avec beaucoup de détails ou un arrière-plan chargé rendent moins bien sur une surface aussi petite." },
      { key: "versoPhoto", label: "Texte au dos (+3 €)", maxLength: 30, optional: true, showIfField: "gravure", showIfValue: "photo" },
      { key: "policePhoto", type: "font", label: "Police du texte au dos", optional: true, showIfField: "gravure", showIfValue: "photo" },
    ],
    images: ["/produits/piece_laiton.jpg"],
    variants: [{ id: "piece-laiton", title: "Laiton", price: 14.9 }],
    descriptionHtml: `<p>Médaille ronde en <strong>laiton</strong>, à graver (recto et verso possibles). Parfaite en porte-bonheur ou souvenir.</p>
<p>Vous choisissez ce que nous gravons : <strong>un texte</strong> (prénom, date, message, coordonnées GPS) ou <strong>une photo</strong> — un visage, une silhouette, un animal. Avec la photo, vous pouvez ajouter un texte au dos.</p>`,
  },
  // ----------------------------- CADEAUX -------------------------------------
  {
    slug: "verre-a-whisky-grave",
    regleVerres: true, // prix de gravure des verres (16/10/2026, src/lib/prixVerres.js)
    badge: "Nouveau",
    lockImages: true, // galerie pilotée par le code (ignore l'ancienne liste admin)
    lockHidden: true, // publication pilotée par le code (ignore un ancien masquage admin)
    cardImage: "/produits/verre_a_whisky_exemple_face.jpg", // vignette : verre gravé PHOTO (montre l'usage)
    name: "Verre à whisky portrait personnalisé",
    weight: 600, // verre + emballage protégé (fragile)
    pickup: false, // verres : livraison seule (pas de retrait en main propre)
    letter: false, // colis : lourd et fragile
    // Aligné sur le marché (60-89 € chez la concurrence). Seuil commun à TOUS
    // les verres/carafe (01/09/2026, décision gérante) — seuls les bijoux
    // restent à 45 €.
    relaisOffertDes: 70, // 07/12/2026 gérant : point relais offert dès 70 €, domicile toujours payant
    perGlassLot: true, // lot 2/4 : chaque verre peut être gravé différemment (photo/texte)
    hidden: false, // PUBLIÉ (verre à whisky gravé — photo / texte / logo)
    preview: { top: "44%", bottom: "30%", left: "26%", right: "26%" },
    previewPhoto: { top: "30%", bottom: "20%", left: "15%", right: "15%" },
    // Éditeur interactif logo (glisser + redimensionner + mesure cm).
    // box = zone de placement en fraction du cadre carré ; widthMm = largeur réelle
    // gravable correspondant à maxWidthFrac. À RECALIBRER avec le vrai verre + photo.
    // Cadres (face + fond) réglables par le gérant dans Gestion → Réglages →
    // « Réglage cristaux, verres & carafe » (26/09/2026, comme le verre à cocktail).
    zoneAdmin: true,
    engrave: {
      box: { top: 0.15, left: 0.20, width: 0.60, height: 0.62 },
      widthMm: 65,
      heightMm: 65,
      // Resserré le 26/09/2026 (photo verticale qui débordait largement du
      // verre par défaut, sur toute photo au format portrait — comportement
      // qui n'existe pas sur les modèles "Fête des pères" (pas d'upload libre)).
      maxWidthFrac: 0.30,
      minWidthFrac: 0.10,
      maxHeightFrac: 0.30,
      minHeightFrac: 0.10,
      diameterMm: 79,
      glassHeightMm: 95,
    },
    // Gravure au fond du verre : vue de dessus, zone ronde (la base).
    fondImage: "/produits/verre_a_whisky_fond_clair.jpg",
    engraveFond: {
      box: { top: 0.30, left: 0.30, width: 0.40, height: 0.40 },
      widthMm: 50,
      heightMm: 50,
      maxWidthFrac: 0.40,
      minWidthFrac: 0.08,
      maxHeightFrac: 0.40,
      minHeightFrac: 0.08,
      round: true,
    },
    // Parcours guidé (02/10/2026) : photo OU texte → où sur le verre → détail → résumé.
    // Même mise en page que la carafe / le vin / la flûte ; les clés de champs ci-dessous
    // (emplacement, photo, texte, texte2, decor, police, photoFond, texteFond) NE CHANGENT PAS.
    parcoursGuide: {
      titre: "Personnalisez votre verre à whisky",
      objet: "verre", objetArticle: "le verre",
      modes: ["photo", "texte"],
      modesTextes: {
        photo: { sous: "Un portrait, une photo de famille, le logo de votre bar ou de votre entreprise : transformé en gravure façon dessin. Avec un texte dessous si vous voulez." },
        texte: { sous: "Un prénom, une date, un petit message — dans l'écriture de votre choix, avec un décor autour si vous voulez. Sans photo." },
      },
      imagePhoto: "/produits/verre_a_whisky_exemple_face.jpg",
      emplacement: {
        titre: "Où sur le verre ?",
        options: [
          { value: "face", titre: "Sur la face avant", sous: "La gravure classique, visible de face.", image: "/produits/verre_a_whisky_grave_vide.jpg", resume: "Face avant" },
          { value: "fond", titre: "Au fond du verre", sous: "Vue de dessus, à travers le verre : se découvre en buvant.", image: "/produits/verre_a_whisky_fond_clair.jpg", resume: "Au fond du verre" },
          { value: "deux", titre: "Les deux : face + fond", sous: "Une gravure sur la face, une autre au fond.", image: "/produits/verre_a_whisky_exemple_fond.jpg", prix: 7, resume: "Face avant + fond du verre (+7 €)" },
        ],
      },
      dateKey: "texte2", dateMax: 30, texteMax: 30,
      decors: [
        { value: "", label: "Aucun" },
        { value: "★", label: "★ Étoiles" },
        { value: "♥", label: "♥ Cœurs" },
        { value: "✿", label: "✿ Fleurs" },
        { value: "◆", label: "◆ Losanges" },
        { value: "•", label: "• Points" },
      ],
      guidePhoto: {
        image: "/produits/guide-photo-gravure.png",
        texte: "Choisissez une image nette et bien éclairée (lumière du jour idéale), avec le ou les visages bien visibles et un peu d'espace autour. Évitez les photos sombres, floues, à contre-jour ou trop serrées. Votre photo est transformée en gravure monochrome façon dessin, puis retravaillée à la main par notre atelier. L'aperçu en ligne est indicatif.",
      },
    },
    personalizationFields: [
      { key: "mode", type: "select", label: "Gravure", optional: true, options: [
        { value: "photo", label: "Ma photo ou mon logo" },
        { value: "texte", label: "Mon propre texte" },
      ] },
      { key: "emplacement", type: "select", asChecks: true, label: "Emplacement de la gravure", default: "face", options: [
        { value: "face", label: "Sur la face avant" },
        { value: "fond", label: "Au fond du verre (vu à travers le verre)" },
        { value: "deux", label: "Les deux : face + fond (+7 €)" },
      ] },
      { key: "photo", type: "photo", label: "Envoyez votre logo / photo", optional: true, text: "Une fois la photo ajoutée, glissez-la sur le verre et réglez sa taille avec le curseur (la dimension en cm s'affiche)." },
      { key: "dateImage", type: "imageDate", photoKey: "photo", optional: true, label: "Date écrite dans l'image", options: [{ value: "oui", label: "Oui — la date écrite dans l'image est gravée (comptée comme un texte)" }] }, // gérant 26/10/2026 : image comprise, date de l'image = un texte
      { key: "texte", label: "Ajouter un texte sous la photo (+3 €)", placeholder: "Prénom, message…", maxLength: 30, optional: true },
      { key: "texte2", label: "Date (sous la photo) (+3 €)", placeholder: "Ex : 12.06.2024", maxLength: 30, optional: true },
      { key: "decor", type: "select", label: "Décor autour du texte ?", optional: true, options: [
        { value: "", label: "Aucun" },
        { value: "★", label: "Étoiles  ★ texte ★" },
        { value: "♥", label: "Cœurs  ♥ texte ♥" },
        { value: "✿", label: "Fleurs  ✿ texte ✿" },
        { value: "◆", label: "Losanges  ◆ texte ◆" },
        { value: "•", label: "Points  • texte •" },
      ] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "note-deux", type: "note", showIfEmplacement: "deux", text: "Vous avez choisi de graver les DEUX côtés. Ci-dessus, réglez la gravure de la FACE. Ci-dessous, ajoutez la photo/le texte pour le FOND du verre (gravé centré au fond)." },
      { key: "photoFond", type: "photo", label: "Photo pour le FOND du verre", optional: true, showIfEmplacement: "deux", text: "2e gravure : cette photo sera gravée au fond du verre (centrée)." },
      { key: "dateImageFond", type: "imageDate", photoKey: "photoFond", optional: true, showIfEmplacement: "deux", label: "Date écrite dans l'image — fond du verre", options: [{ value: "oui", label: "Oui — la date écrite dans l'image du fond est gravée (comptée comme un texte)" }] },
      { key: "texteFond", label: "Texte pour le fond (facultatif)", placeholder: "Prénom, message…", maxLength: 30, optional: true, showIfEmplacement: "deux" },
      { key: "note-photo", type: "note", image: "/produits/guide-photo-gravure.png", imageAlt: "Exemples de bonnes et mauvaises photos pour la gravure", text: "Réussir sa gravure photo : choisissez une image nette et bien éclairée (lumière du jour idéale), avec le ou les visages bien visibles, et un peu d'espace autour du sujet. Une à plusieurs personnes possibles ; pour un groupe, préférez une photo où chaque visage reste net et bien distinct. Évitez les photos sombres, floues, à contre-jour ou trop serrées. Votre photo est transformée en gravure monochrome façon dessin, puis retravaillée à la main par notre atelier avant la gravure laser. L'aperçu en ligne est indicatif : le rendu final est optimisé par l'atelier." },
    ],
    engravingPricing: { flatExtras: [{ key: "texte", amount: 3 }, { key: "texte2", amount: 3 }, { key: "dateImage", value: "oui", amount: 3 }, { key: "dateImageFond", value: "oui", amount: 3 }, { key: "emplacement", value: "deux", amount: 7 }] }, // texte +3 € · date +3 € · date écrite dans l'image +3 € (26/10/2026) · gravure face+fond +7 €
    title: "Verre à whisky portrait personnalisé — photo gravée, cadeau papa, couple ou souvenir",
    category: "verres",
    subcategory: "whisky",
    type: "Verre photo personnalisé",
    tagline: "Votre photo, un texte ou le logo de votre entreprise gravés sur un verre à whisky : un portrait, un souvenir — cadeau unique, personnel ou professionnel.",
    personalizable: true,
    personalizationLabel: "Votre photo à graver (+ texte, date ou logo en option)",
    images: [
      "/produits/verre_a_whisky_grave_ambiance.jpg",
      "/produits/verre_a_whisky_exemple_face.jpg",
      "/produits/verre_a_whisky_exemple_fond.jpg",
      "/produits/verre_a_whisky_grave_vide.jpg",
      "/produits/verre_a_whisky_fond_clair.jpg",
    ],
    engraveImage: "/produits/verre_a_whisky_grave_vide.jpg",
    // Deux tailles (14/11/2026) : 30 cl ou 20 cl, choisies à droite comme le verre à vin 36 / 47 cl.
    tailles: {
      label: "Taille du verre",
      options: [
        { id: "30", title: "30 cl", sub: "Ø 7,9 × H 9,3 cm",
          image: "/produits/verre_a_whisky_grave_vide.jpg",
          gallery: [
            "/produits/verre_a_whisky_grave_ambiance.jpg",
            "/produits/verre_a_whisky_exemple_face.jpg",
            "/produits/verre_a_whisky_exemple_fond.jpg",
            "/produits/verre_a_whisky_grave_vide.jpg",
            "/produits/verre_a_whisky_fond_clair.jpg",
          ] },
        { id: "20", title: "20 cl", sub: "Ø 7 × H 8,35 cm, plus petit",
          image: "/produits/verre_whisky_20cl_vierge.jpg",
          gallery: [
            "/produits/verre_whisky_20cl_vierge.jpg",
            "/produits/verre_a_whisky_exemple_face.jpg",
            "/produits/verre_a_whisky_fond_clair.jpg",
          ],
          ...WHISKY_20_APERCU },
      ],
    },
    variants: [
      { id: "verre-whisky-grave", taille: "30", title: "À l'unité", price: 19.90, weight: 600 },
      { id: "verre-whisky-grave-2", stockId: "verre-whisky-grave-2", taille: "30", title: "Lot de 2", price: 37.90, weight: 1100 },
      { id: "verre-whisky-grave-4", stockId: "verre-whisky-grave-4", taille: "30", title: "Lot de 4", price: 71.90, weight: 2000 },
      { id: "verre-whisky-20-1", stockId: "verre-whisky-20-1", taille: "20", title: "À l'unité", price: 17.90, weight: 550, ...WHISKY_20_APERCU },
      { id: "verre-whisky-20-2", stockId: "verre-whisky-20-2", taille: "20", title: "Lot de 2", price: 33.90, weight: 1000, ...WHISKY_20_APERCU },
      { id: "verre-whisky-20-4", stockId: "verre-whisky-20-4", taille: "20", title: "Lot de 4", price: 64.90, weight: 1800, ...WHISKY_20_APERCU },
    ],
    descriptionHtml: `<div class="pd2"><p class="pd2-lead"><strong>Votre photo gravée sur un verre à whisky.</strong></p><p class="pd2-occ">Un portrait, une photo de famille, un souvenir. Idéal pour la Fête des pères, un anniversaire, un cadeau de couple ou d’entreprise.</p><h3>Le verre</h3><div class="pd2-sizes"><div class="pd2-size"><b>30 cl</b><span>verre à whisky à base épaisse, Ø 7,9 × H 9,3 cm.</span></div><div class="pd2-size"><b>20 cl</b><span>le même verre en plus petit, base épaisse, Ø 7 × H 8,35 cm.</span></div></div><h3>Deux façons de le graver</h3><div class="pd2-ways"><div class="pd2-way"><p class="pd2-wt"><i>1</i><b>Votre photo ou votre logo</b></p><span>transformé en gravure façon dessin, retravaillé à la main par notre atelier, avec un texte dessous si vous le souhaitez.</span></div><div class="pd2-way"><p class="pd2-wt"><i>2</i><b>Votre texte</b></p><span>un prénom, une date, un message, dans l’une de nos 8 écritures, avec un décor autour si vous le souhaitez.</span></div></div><h3>Bon à savoir</h3><table class="pd2-spec"><tbody><tr><th>Verre</th><td>Verre professionnel, le même que dans les restaurants et les bars.</td></tr><tr><th>Formats</th><td>À l’unité, par 2 ou par 4.</td></tr><tr><th>Emplacement</th><td>Sur la face avant ou au fond du verre (vu à travers le verre). Les deux : +7 € par verre.</td></tr><tr><th>Gravure</th><td>Gravure laser permanente : elle résiste au lave-vaisselle.</td></tr><tr><th>Aperçu</th><td>L’aperçu de votre gravure s’affiche sur le verre avant de commander.</td></tr><tr><th>Emballage</th><td>Emballage protégé, gravé en France dans notre atelier.</td></tr><tr><th>Livraison</th><td>Point relais offert dès 70 € d’achat.</td></tr></tbody></table></div>`,
    voletVerres: [["Gravure", "Votre photo, votre logo ou votre texte, dans la police de votre choix. L’atelier vérifie la qualité de la photo avant de graver."], ["Emplacement", "Sur la face avant ou au fond du verre (vu à travers le verre). Les deux : +7 € par verre."], ["Entretien", "Lavage à la main recommandé pour garder la brillance, lave-vaisselle possible. Évitez les chocs thermiques (pas du congélateur à l’eau chaude)."]],
  },
  {
    // PAGE MODÈLE — propulsée par le moteur partagé (lib/modeles.js, template "peres").
    slug: "verre-a-whisky-fete-des-peres",
    regleVerres: true, // prix de gravure des verres (16/10/2026, src/lib/prixVerres.js)
    perGlassLot: true, // « Chacun différent » dès 2 verres commandés
    badge: "Nouveau",
    name: "Verre à whisky à personnaliser",
    cardImage: "/produits/verre_a_whisky_card.jpg", // vignette : verre GRAVÉ (montre la personnalisation)
    weight: 600,
    relaisOffertDes: 70, // 07/12/2026 : point relais offert dès 70 €, domicile payant (avant : aucun seuil)
    pickup: false,
    letter: false,
    hidden: false, // PUBLIÉ (Fête des pères)
    preview: { top: "44%", bottom: "30%", left: "26%", right: "26%" },
    engrave: {
      box: { top: 0.15, left: 0.20, width: 0.60, height: 0.62 },
      widthMm: 65, heightMm: 65,
      maxWidthFrac: 0.50, minWidthFrac: 0.10,
      maxHeightFrac: 0.50, minHeightFrac: 0.10,
      diameterMm: 79, glassHeightMm: 95,
    },
    fondImage: "/produits/verre_a_whisky_fond_clair.jpg",
    engraveFond: {
      box: { top: 0.30, left: 0.30, width: 0.40, height: 0.40 },
      widthMm: 50, heightMm: 50,
      maxWidthFrac: 0.40, minWidthFrac: 0.08,
      maxHeightFrac: 0.40, minHeightFrac: 0.08,
      round: true,
    },
    // Menu de personnalisation en 2 onglets visibles : les modèles d'un côté,
    // la lettre fleurie de l'autre (comme le gobelet). Rien n'est supprimé.
    personaTabs: [
      { key: "modeles", label: "Modèles", sub: "visuels prêts", catchAll: true },
      { key: "lettre", label: "Lettre fleurie", sub: "une initiale A→Z", fields: ["lettreFleurie"] },
    ],
    personalizationFields: [
      { key: "modele", type: "modele", template: "peres", optional: true, label: "Personnalisez votre gravure", text: "Modifiez chaque ligne et choisissez un motif, OU choisissez simplement un visuel prêt à graver (sans rien remplir). L'aperçu se met à jour sur le verre ; vous pouvez le déplacer et le redimensionner. Aperçu indicatif — la gravure finale est optimisée par notre atelier." },
      { key: "emplacement", type: "select", asChecks: true, label: "Emplacement de la gravure", optional: true, default: "face", options: [
        { value: "face", label: "Sur la face avant" },
        { value: "fond", label: "Au fond du verre (vu à travers le verre)" },
        { value: "deux", label: "Les deux : face + fond (+7 €)" },
      ] },
      { key: "lettreFleurie", type: "lettreFleurie", optional: true, label: "Lettre fleurie (option)", text: "Envie d'une initiale fleurie ? Regardez l'alphabet et cliquez votre lettre — elle sera gravée dans ce style fleuri." },
      { key: "note-fond-fp", type: "note", showIfEmplacement: "deux", text: "Vous gravez les DEUX côtés. Au-dessus : la face (le modèle). Ci-dessous : choisissez ce qui sera gravé AU FOND du verre — un texte OU un dessin." },
      { key: "fondType", type: "select", label: "Au fond du verre : que graver ?", optional: true, showIfEmplacement: "deux", options: [
        { value: "texte", label: "Un texte" },
        { value: "dessin", label: "Un dessin (motif)" },
      ] },
      { key: "texteFond", label: "Texte du fond", placeholder: "Prénom, message…", maxLength: 30, optional: true, showIfEmplacement: "deux", showIfField: "fondType", showIfValue: "texte" },
      { key: "police", type: "font", label: "Écriture du texte du fond", optional: true, showIfEmplacement: "deux", showIfField: "fondType", showIfValue: "texte" },
      { key: "motifFond", type: "motifniv", label: "Dessin du fond", optional: true, showIfEmplacement: "deux", showIfField: "fondType", showIfValue: "dessin" },
    ],
    engravingPricing: { flatExtras: [{ key: "emplacement", value: "deux", amount: 7 }], modeleSubExtra: { key: "modele", amount: 3 } },
    title: "Verre à whisky à personnaliser — modèles gravés (Route 66, Bourbon…) et prénom",
    category: "verres",
    subcategory: "whisky",
    type: "Verre gravé personnalisé",
    tagline: "Un verre à whisky gravé à votre façon : choisissez un modèle (Route 66, Bourbon, colombes…) et ajoutez votre prénom.",
    personalizable: true,
    personalizationLabel: "Gravure Fête des pères personnalisable (textes + motif)",
    images: [
      "/produits/verre_a_whisky_grave_vide.jpg",
      "/produits/verre_whisky_papa_monde_banniere.jpg",
      "/produits/verre_whisky_papa_monde_moustache.jpg",
      "/produits/verre_a_whisky_grave_ambiance.jpg",
      "/produits/verre_a_whisky_fond_clair.jpg",
    ],
    engraveImage: "/produits/verre_a_whisky_grave_vide.jpg",
    variants: [
      { id: "verre-whisky-fete-des-peres", title: "Verre à whisky à personnaliser", price: 19.90 },
    ],
    descriptionHtml: `<div class="pd2"><p class="pd2-lead"><strong>Le verre à whisky que vous composez vous-même.</strong></p><p class="pd2-occ">Idéal pour la Fête des pères, un anniversaire, un cadeau de couple ou un souvenir.</p><h3>Le verre</h3><div class="pd2-sizes un"><div class="pd2-size"><b>30 cl</b><span>verre à whisky à base épaisse, hauteur ≈ 9 cm.</span></div></div><h3>Comment le graver</h3><div class="pd2-ways"><div class="pd2-way"><p class="pd2-wt"><i>1</i><b>Un modèle</b></p><span>Route 66, The Bourbon Room, colombes et cœur, « élu Papa de l’année »… avec vos textes et la police de chaque ligne.</span></div><div class="pd2-way"><p class="pd2-wt"><i>2</i><b>Une lettre fleurie</b></p><span>votre initiale, en option.</span></div><div class="pd2-way"><p class="pd2-wt"><i>3</i><b>Au fond du verre</b></p><span>un texte ou un dessin, vu à travers le verre.</span></div></div><h3>Bon à savoir</h3><table class="pd2-spec"><tbody><tr><th>Verre</th><td>Verre professionnel, le même que dans les restaurants et les bars.</td></tr><tr><th>Format</th><td>À l’unité.</td></tr><tr><th>Emplacement</th><td>Sur la face avant ou au fond du verre (vu à travers le verre). Les deux : +7 € par verre.</td></tr><tr><th>Gravure</th><td>Gravure laser permanente : elle résiste au lave-vaisselle.</td></tr><tr><th>Aperçu</th><td>L’aperçu de votre gravure s’affiche sur le verre avant de commander.</td></tr><tr><th>Emballage</th><td>Emballage protégé, gravé en France dans notre atelier.</td></tr></tbody></table></div>`,
    voletVerres: [["Gravure", "Composez vos lignes, choisissez la police et le motif : l’aperçu s’affiche sur le verre."], ["Emplacement", "Sur la face avant ou au fond du verre (vu à travers le verre). Les deux : +7 € par verre."], ["Entretien", "Gravure permanente qui résiste au lave-vaisselle. Manipulez-le comme un verre classique : il reste fragile aux chocs."]],
  },
  {
    slug: "verre-a-cocktail-grave",
    regleVerres: true, // prix de gravure des verres (16/10/2026, src/lib/prixVerres.js)
    badge: "Nouveau",
    hidden: false, // PUBLIÉ (26/09/2026, demande explicite du gérant)
    cardImage: "/produits/verre_a_cocktail_garni.jpg",
    name: "Verre à cocktail personnalisé",
    weight: 550, // verre + emballage protégé (fragile)
    pickup: false,
    letter: false, // colis : lourd et fragile
    relaisOffertDes: 70, // 07/12/2026 : point relais offert dès 70 € (verres & carafe), domicile payant
    perGlassLot: true, // lot 2/4 : chaque verre peut être gravé différemment (photo/texte)
    preview: { top: "44%", bottom: "30%", left: "26%", right: "26%" },
    previewPhoto: { top: "30%", bottom: "20%", left: "15%", right: "15%" },
    engraveImage: "/produits/verre_a_cocktail_vierge.jpg",
    // Zones (face + fond) réglables par le gérant dans Gestion → Réglages →
    // « Réglage cristaux, verres & carafe » : un cadre activé là-bas remplace
    // `engrave` / `engraveFond` ci-dessous (largeur ET hauteur respectées).
    zoneAdmin: true,
    engrave: {
      // Remontée le 28/10/2026 (gérant : « un peu plus haut ») = le cadre réglé dans Gestion.
      box: { top: 0.22, left: 0.36, width: 0.28, height: 0.38 },
      // Étalonnage : le verre (Ø 52 mm) occupe 44 % de la photo carrée → 26 % ≈ 31 mm.
      widthMm: 31,
      heightMm: 31,
      maxWidthFrac: 0.26,
      minWidthFrac: 0.10,
      maxHeightFrac: 0.26,
      minHeightFrac: 0.10,
      diameterMm: 52,
      glassHeightMm: 125,
    },
    // Gravure au fond du verre : vue de dessus/dessous, zone ronde (la base).
    fondImage: "/produits/verre_a_cocktail_fond_vierge.jpg",
    engraveFond: {
      box: { top: 0.30, left: 0.30, width: 0.40, height: 0.40 },
      widthMm: 38,
      heightMm: 38,
      maxWidthFrac: 0.40,
      minWidthFrac: 0.08,
      maxHeightFrac: 0.40,
      minHeightFrac: 0.08,
      round: true,
    },
    // Parcours guidé (28/10/2026, gérant : « les options comme t'as fait pour les lettres fleuries,
    // logo et tout, pour le verre de cocktail aussi ») : modèles et lettre fleurie de la flûte en
    // plus de la photo et du texte ; face / fond / les deux inchangés. Config posée après la liste
    // des produits (elle reprend les modèles de la flûte).
    personalizationFields: [
      { key: "mode", type: "select", label: "Gravure", optional: true, options: [
        { value: "modele", label: "Un modèle décoré (n°)" },
        { value: "lettre", label: "Une lettre fleurie" },
        { value: "texte", label: "Mon propre texte" },
        { value: "photo", label: "Ma photo ou mon logo" },
      ] },
      { key: "emplacement", type: "select", asChecks: true, label: "Emplacement de la gravure", default: "face", options: [
        { value: "face", label: "Sur la face avant" },
        { value: "fond", label: "Au fond du verre (vu à travers le verre)" },
        { value: "deux", label: "Les deux : face + fond (+7 €)" },
      ] },
      { key: "numstyle", type: "stylepicker", noPreview: true, optional: true, label: "Modèle n°", groups: [
        { label: "Couples (1–13)", nums: ["1","2","3","4","5","6","7","8","9","10","11","12","13"] },
        { label: "Noms & banderoles (14–19)", nums: ["14","15","16","17","18","19"] },
        { label: "Dessins & occasions (20–35)", nums: ["20","21","22","23","24","25","26","27","28","29","30","31","32","33","34","35"] },
      ] },
      { key: "lettreFleurie", type: "lettreFleurie", optional: true, label: "Lettre fleurie", image: "/produits/alphabet-fleuri.jpg", text: "Regardez l'alphabet et cliquez votre initiale — elle sera gravée dans ce style fleuri." },
      { key: "prenom", label: "Prénoms / nom / texte (+3 €)", placeholder: "Ex. Camille · Elli & Ben · « Santé »", maxLength: 40, optional: true },
      { key: "date", label: "Date (+3 €)", placeholder: "Ex. 23.07.2024", maxLength: 20, optional: true },
      { key: "initiale", label: "Initiale (monogramme) (+3 €)", placeholder: "Ex. C · CL", maxLength: 3, optional: true },
      { key: "photo", type: "photo", label: "Envoyez votre logo / photo", optional: true, text: "Une fois la photo ajoutée, glissez-la sur le verre et réglez sa taille avec le curseur (la dimension en cm s'affiche)." },
      { key: "dateImage", type: "imageDate", photoKey: "photo", optional: true, label: "Date écrite dans l'image", options: [{ value: "oui", label: "Oui — la date écrite dans l'image est gravée (comptée comme un texte)" }] }, // gérant 26/10/2026 : image comprise, date de l'image = un texte
      { key: "texte", label: "Ajouter un texte sous la photo (+3 €)", placeholder: "Prénom, message…", maxLength: 30, optional: true },
      { key: "texte2", label: "Date (sous la photo) (+3 €)", placeholder: "Ex : 12.06.2024", maxLength: 30, optional: true },
      { key: "decor", type: "select", label: "Décor autour du texte ?", optional: true, options: [
        { value: "", label: "Aucun" },
        { value: "★", label: "Étoiles  ★ texte ★" },
        { value: "♥", label: "Cœurs  ♥ texte ♥" },
        { value: "✿", label: "Fleurs  ✿ texte ✿" },
        { value: "◆", label: "Losanges  ◆ texte ◆" },
        { value: "•", label: "Points  • texte •" },
      ] },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "note-deux", type: "note", showIfEmplacement: "deux", text: "Vous avez choisi de graver les DEUX côtés. Ci-dessus, réglez la gravure de la FACE. Ci-dessous, ajoutez la photo/le texte pour le FOND du verre (gravé centré au fond)." },
      { key: "photoFond", type: "photo", label: "Photo pour le FOND du verre", optional: true, showIfEmplacement: "deux", text: "2e gravure : cette photo sera gravée au fond du verre (centrée)." },
      { key: "dateImageFond", type: "imageDate", photoKey: "photoFond", optional: true, showIfEmplacement: "deux", label: "Date écrite dans l'image — fond du verre", options: [{ value: "oui", label: "Oui — la date écrite dans l'image du fond est gravée (comptée comme un texte)" }] },
      { key: "texteFond", label: "Texte pour le fond (facultatif)", placeholder: "Prénom, message…", maxLength: 30, optional: true, showIfEmplacement: "deux" },
      { key: "note-photo", type: "note", image: "/produits/guide-photo-gravure.png", imageAlt: "Exemples de bonnes et mauvaises photos pour la gravure", text: "Réussir sa gravure photo : choisissez une image nette et bien éclairée (lumière du jour idéale), avec le ou les visages bien visibles, et un peu d'espace autour du sujet. Une à plusieurs personnes possibles ; pour un groupe, préférez une photo où chaque visage reste net et bien distinct. Évitez les photos sombres, floues, à contre-jour ou trop serrées. Votre photo est transformée en gravure monochrome façon dessin, puis retravaillée à la main par notre atelier avant la gravure laser. L'aperçu en ligne est indicatif : le rendu final est optimisé par l'atelier." },
    ],
    engravingPricing: { flatExtras: [{ key: "texte", amount: 3 }, { key: "texte2", amount: 3 }, { key: "prenom", amount: 3 }, { key: "date", amount: 3 }, { key: "initiale", amount: 3 }, { key: "dateImage", value: "oui", amount: 3 }, { key: "dateImageFond", value: "oui", amount: 3 }, { key: "emplacement", value: "deux", amount: 7 }] }, // texte +3 € · date +3 € · date écrite dans l'image +3 € (26/10/2026) · gravure face+fond +7 €
    title: "Verre à cocktail personnalisé — modèle, lettre fleurie, photo ou texte gravé",
    category: "verres",
    subcategory: "cocktail",
    type: "Verre photo personnalisé",
    tagline: "Un modèle, une lettre fleurie, un prénom, votre photo — ou le logo de votre bar, restaurant ou entreprise — gravés sur un verre à cocktail de 17 cl ou de 33 cl.",
    personalizable: true,
    personalizationLabel: "Modèle, lettre fleurie, texte, photo ou logo",
    images: [
      "/produits/verre_a_cocktail_exemple_logo.jpg",
      // Exemples de modèles et de texte (28/10/2026), faits avec l'aperçu du site, étiquette « Exemple ».
      "/produits/verre_a_cocktail_ex_maries.jpg",
      "/produits/verre_a_cocktail_ex_colombes.jpg",
      "/produits/verre_a_cocktail_ex_fee.jpg",
      "/produits/verre_a_cocktail_ex_texte.jpg",
      "/produits/verre_a_cocktail_ambiance.jpg",
      "/produits/verre_a_cocktail_vierge.jpg",
      "/produits/verre_a_cocktail_garni.jpg",
      "/produits/verre_a_cocktail_exemple_couleur.jpg",
      "/produits/verre_a_cocktail_exemple_nom.jpg",
      "/produits/verre_a_cocktail_fond_vierge.jpg",
      "/produits/verre_a_cocktail_fond_exemple.jpg",
    ],
    variants: [
      { id: "verre-cocktail-grave", taille: "17", title: "À l'unité", price: 17.90, weight: 550 },
      { id: "verre-cocktail-grave-2", taille: "17", stockId: "verre-cocktail-grave-2", title: "Lot de 2", price: 33.90, weight: 1000 },
      { id: "verre-cocktail-grave-4", taille: "17", stockId: "verre-cocktail-grave-4", title: "Lot de 4", price: 64.90, weight: 1800 },
      // 33 cl (21/10/2026, gérant) : même gravure, mêmes photos ; prix du verre à whisky.
      { id: "verre-cocktail-33", taille: "33", title: "À l'unité", price: 19.90, weight: 600 },
      { id: "verre-cocktail-33-2", taille: "33", title: "Lot de 2", price: 37.90, weight: 1100 },
      { id: "verre-cocktail-33-4", taille: "33", title: "Lot de 4", price: 71.90, weight: 2000 },
    ],
    // DEUX TAILLES (21/10/2026, gérant : « juste mettre les centilitres comme pour le verre de vin ») :
    // le choix est à droite, au-dessus des options ; pas de photo à part, la galerie et l'aperçu restent les mêmes.
    tailles: {
      label: "Taille du verre",
      options: [
        { id: "17", title: "17 cl", sub: "Ø 5,2 × H 12,5 cm, forme haute" },
        { id: "33", title: "33 cl", sub: "Ø 6,3 × H 15,7 cm, grand verre long drink" },
      ],
    },
    descriptionHtml: `<div class="pd2"><p class="pd2-lead"><strong>Un verre à cocktail professionnel, gravé à votre façon.</strong></p><p class="pd2-occ">Un cadeau qui change du whisky : apéritif entre amis, EVJF, anniversaire, crémaillère ou cadeau d’entreprise.</p><h3>Deux tailles</h3><div class="pd2-sizes"><div class="pd2-size"><b>17 cl</b><span>verrerie professionnelle, forme haute, Ø 5,2 × H 12,5 cm.</span></div><div class="pd2-size"><b>33 cl</b><span>grand verre long drink, verrerie professionnelle, Ø 6,3 × H 15,7 cm, pour les cocktails allongés et les softs.</span></div></div><h3>Quatre façons de le graver</h3><div class="pd2-ways"><div class="pd2-way"><p class="pd2-wt"><i>1</i><b>Un modèle</b></p><span>35 modèles numérotés, avec vos prénoms si vous le souhaitez.</span></div><div class="pd2-way"><p class="pd2-wt"><i>2</i><b>Une lettre fleurie</b></p><span>votre initiale, avec un prénom au milieu.</span></div><div class="pd2-way"><p class="pd2-wt"><i>3</i><b>Votre texte</b></p><span>un prénom, une date, une phrase, dans l’une de nos 8 écritures, avec un décor autour si vous le souhaitez.</span></div><div class="pd2-way"><p class="pd2-wt"><i>4</i><b>Votre photo ou votre logo</b></p><span>celui de votre bar, de votre restaurant ou de votre entreprise, avec un texte dessous si vous le souhaitez.</span></div></div><h3>Bon à savoir</h3><table class="pd2-spec"><tbody><tr><th>Verre</th><td>Verre professionnel, le même que dans les restaurants et les bars.</td></tr><tr><th>Formats</th><td>À l’unité, par 2 ou par 4.</td></tr><tr><th>Emplacement</th><td>Sur la face avant ou au fond du verre (vu à travers le verre). Les deux : +7 € par verre.</td></tr><tr><th>Gravure</th><td>Gravure laser permanente : elle résiste au lave-vaisselle.</td></tr><tr><th>Aperçu</th><td>L’aperçu de votre gravure s’affiche sur le verre avant de commander.</td></tr><tr><th>Emballage</th><td>Emballage protégé, gravé en France dans notre atelier.</td></tr><tr><th>Livraison</th><td>Point relais offert dès 70 € d’achat.</td></tr></tbody></table></div>`,
    voletVerres: [["Gravure", "Quatre façons de graver : un modèle (35 modèles numérotés), une lettre fleurie, votre texte dans l’une de nos 8 écritures, ou votre photo ou votre logo."], ["Emplacement", "Sur la face avant ou au fond du verre (vu à travers le verre). Les deux : +7 € par verre."], ["Entretien", "Lavage à la main recommandé pour garder la brillance, lave-vaisselle possible. Évitez les chocs thermiques (pas du congélateur à l’eau chaude)."]],
  },
  {
    slug: "verre-a-vin-grave",
    regleVerres: true, // prix de gravure des verres (16/10/2026, src/lib/prixVerres.js)
    badge: "Nouveau",
    name: "Verre à vin gravé",
    weight: 500, // fragile : verre + emballage protégé (repli ; poids réel par variante)
    pickup: false, // verres : livraison seule
    letter: false, // colis (fragile)
    hidden: false, // PUBLIÉ
    // Seuil commun à TOUS les verres/carafe (01/09/2026, décision gérante) —
    // le lot de 4 ne suffit plus seul, corrigé dans le texte + le
    // titre du variant plus bas (retrait de « livraison offerte »).
    relaisOffertDes: 70,
    photoContain: true, // photos hautes (verres) : voir le verre en entier (pas de rognage)
    cardImage: "/produits/verre_vin_geniet.jpg",
    title: "Verre à vin gravé personnalisé — prénom, date, monogramme ou modèle au choix",
    category: "verres",
    subcategory: "vin",
    type: "Verre gravé personnalisé",
    tagline: "Un verre à vin de restaurant, en 36 cl ou en 47 cl, gravé à votre façon : un modèle, une lettre fleurie, votre texte, votre photo ou votre logo.",
    personalizable: true,
    personalizationLabel: "Modèle au choix, lettre fleurie ou texte (+ prénom, date, police)",
    images: [
      "/produits/verre_vin_geniet.jpg",
      "/produits/verre_vin_ambiance.jpg",
      "/produits/verre_vin_exemple_dale.jpg",
      "/produits/verre_vin_grave.jpg",
      "/produits/verre_vin_vierge.jpg",
      "/produits/verre_vin_set.jpg",
    ],
    // DEUX TAILLES (25/09/2026, demande du gérant : « le client choisit quels
    // centilitres, et là les photos du verre choisi apparaissent »). La taille se
    // choisit SOUS la photo (pastilles, comme les couleurs du gobelet) et remplace
    // TOUTE la galerie par les photos de cette taille — 36 cl par défaut. Le
    // sélecteur de droite reste « À l'unité / Lot de 2 / Lot de 4 », identique
    // aux autres verres. Chaque taille porte SA photo vierge + SA zone de gravure
    // (les deux coupes n'ont pas la même forme).
    tailles: {
      label: "Taille du verre",
      options: [
        { id: "36", title: "36 cl", sub: "Ø 8,2 × H 22 cm, coupe tulipe, cristal",
          image: "/produits/verre_vin_vierge.jpg",
          gallery: [
            "/produits/verre_vin_geniet.jpg",
            "/produits/verre_vin_ambiance.jpg",
            "/produits/verre_vin_exemple_dale.jpg",
            "/produits/verre_vin_grave.jpg",
            "/produits/verre_vin_vierge.jpg",
            "/produits/verre_vin_set.jpg",
          ] },
        { id: "47", title: "47 cl", sub: "Ø 9,8 × H 22,1 cm, coupe ronde, vins rouges",
          modes: ["texte"], // gérant 09/12/2026 : sur le 47 cl, on ne grave plus que des textes
          image: "/produits/verre_vin_47_vierge.jpg",
          gallery: [
            "/produits/verre_vin_47_ambiance.jpg",
            "/produits/verre_vin_47_rose.jpg",
            "/produits/verre_vin_47_vierge.jpg",
          ],
          ...VIN_47_APERCU },
      ],
    },
    // Aperçu en direct sur le verre : quand le client écrit, on bascule sur la
    // photo du verre VIDE (verre_vin_vierge) et le texte se pose sur la coupe,
    // déplaçable + taille en cm (même système que les verres à whisky).
    // ⚠️ Ceci est l'aperçu du 36 cl. Le 47 cl a une coupe ronde, pas une tulipe :
    // ses variantes portent LEUR photo vierge + LEUR zone (voir `variants`).
    engraveImage: "/produits/verre_vin_vierge.jpg",
    engrave: {
      box: { top: 0.17, left: 0.36, width: 0.28, height: 0.24 },
      widthMm: 70, maxWidthFrac: 0.28, minWidthFrac: 0.08,
    },
    // Bibliothèque des motifs par numéro de style : quand le client tape le n°,
    // le motif se pose sur le verre (déplaçable). À compléter au fur et à mesure
    // que la gérante fournit les visuels propres (1 par numéro).
    styleImages: {
      "1": "/produits/vin-motif-01.png",
      "2": "/produits/vin-motif-02.png",
      "3": "/produits/vin-motif-03.png",
      "4": "/produits/vin-motif-04.png",
      "5": "/produits/vin-motif-05.png",
      "6": "/produits/vin-motif-06.png",
      "7": "/produits/vin-motif-07.png",
      "8": "/produits/vin-motif-08.png",
      "9": "/produits/vin-motif-09.png",
      "10": "/produits/vin-motif-10.png",
      "11": "/produits/vin-motif-11.png",
      "12": "/produits/vin-motif-12.png",
      "13": "/produits/vin-motif-13.png",
      "14": "/produits/motif-rose-birthday.png",
      "15": "/produits/motif-couple-fleurs.png",
      "16": "/produits/motif-couple-coeur.png",
      "17": "/produits/motif-mains-coeur.png",
      "18": "/produits/motif-fee-lune.png",
      "19": "/produits/motif-musique.png",
      "20": "/produits/motif-cheval.png",
      "21": "/produits/motif-colombes.png",
      "22": "/produits/motif-lions-coeur.png",
      "23": "/produits/motif-maries-1.png",
      "24": "/produits/motif-maries-2.png",
      "25": "/produits/motif-geniet.png",
      "26": "/produits/motif-bella-jason.png",
      "27": "/produits/motif-jesus-beatriz.png",
      "28": "/produits/motif-sandy-pascal.png",
      "29": "/produits/motif-plume.png",
      "30": "/produits/motif-zachary-amanda.png",
    },
    // Modèles avec un EXEMPLE de prénom déjà dessiné (noms & dates baked-in) :
    // le prénom du client est gravé dans ce style par l'atelier — on ne le superpose
    // pas (ça chevaucherait l'exemple). Les cadres/banderoles VIDES (18-19, 21-24)
    // ne sont PAS ici : le prénom tapé s'affiche dedans, dans l'espace pour écrire.
    styleTextInMotif: ["14", "15", "16", "17", "20", "25"],
    // Emplacements EXACTS (nom = t, date = d) placés par la gérante (outil de points).
    styleTextZone: {
      "10": { t: { x: 0.4811, y: 0.8653 }, d: { x: 0.5575, y: 0.8587 } },
      "11": { t: { x: 0.4704, y: 0.798 }, d: { x: 0.5722, y: 0.7804 } },
      "12": { t: { x: 0.5025, y: 0.7417 }, d: { x: 0.5706, y: 0.7252 } },
      "13": { t: { x: 0.5755, y: 0.7737 }, d: { x: 0.6322, y: 0.787 } },
      "14": { t: { x: 0.486, y: 0.1788 }, d: { x: 0.5304, y: 0.9029 } },
      "15": { t: { x: 0.4195, y: 0.1895 }, d: { x: 0.5213, y: 0.4263 } },
      "16": { t: { x: 0.4425, y: 0.7476 }, d: { x: 0.5608, y: 0.8977 } },
      "17": { t: { x: 0.3136, y: 0.5195 }, d: { x: 0.4647, y: 0.923 } },
      "18": { t: { x: 0.4401, y: 0.5058 }, d: { x: 0.6297, y: 0.4904 } },
      "19": { t: { x: 0.5764, y: 0.5339 }, d: { x: 0.2512, y: 0.3685 } },
      "20": { t: { x: 0.5312, y: 0.6663 }, d: { x: 0.5501, y: 0.8519 } },
      "21": { t: { x: 0.3465, y: 0.6105 }, d: { x: 0.5731, y: 0.6179 } },
      "22": { t: { x: 0.3629, y: 0.566 }, d: { x: 0.5591, y: 0.5616 } },
      "23": { t: { x: 0.3793, y: 0.5993 }, d: { x: 0.5747, y: 0.5739 } },
      "24": { t: { x: 0.4606, y: 0.5638 }, d: { x: 0.6396, y: 0.5815 } },
      "25": { t: { x: 0.3883, y: 0.4838 }, d: { x: 0.5731, y: 0.5832 } },
    },
    // ⚠️ PARCOURS GUIDÉ (appliqué le 29/09/2026, même mise en page que la carafe — référence du site) :
    // `ParcoursGuide.jsx` rend les étapes et écrit dans les clés ci-dessous. Modèles, photos et
    // textes de la fiche inchangés. Aucun champ obligatoire (règle du gérant).
    parcoursGuide: {
      decors: DECORS_TEXTE,
      titre: "Personnalisez votre verre", objet: "verre", objetArticle: "le verre",
      vignetteModele: "/produits/vin-motif-05.png",
      alphabet: "/produits/alphabet-fleuri.jpg",
      groupes: [
        { key: "couples", label: "Couples (1–13)", nums: [1,2,3,4,5,6,7,8,9,10,11,12,13] },
        { key: "noms", label: "Noms & cadres (14–19)", nums: [14,15,16,17,18,19] },
        { key: "dessins", label: "Dessins & occasions (20–30)", nums: [20,21,22,23,24,25,26,27,28,29,30] },
      ],
      modeles: {
        "1": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "2": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "3": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "4": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "5": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "6": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "7": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "8": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "9": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "10": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "11": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "12": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "13": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "14": { legende: "Dessin seul (ou + prénom)", champs: ["prenoms"] },
        "15": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "16": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "17": { legende: "Prénoms dans le cœur (+ date)", champs: ["prenoms","date"] },
        "18": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "19": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "20": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "21": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "22": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "23": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "24": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "25": { legende: "Votre texte dans cette écriture", champs: ["prenoms"] },
        "26": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "27": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "28": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "29": { legende: "Dessin seul (ou + prénom)", champs: ["prenoms"] },
        "30": { legende: "Prénoms + nom + date", champs: ["prenoms","date"] },
      },
    },
    // 1re gravure (prénom) incluse ; chaque gravure en plus est payante (+3 €).
    engravingPricing: { textKeys: ["texte", "prenom", "date", "initiale", "dateImage"], textExtra: 3 }, // chaque texte +3 € (16/10/2026) ; date écrite dans l'image = un texte (26/10/2026)
    personalizationFields: [
      { key: "mode", type: "select", label: "Gravure", optional: true, options: [
        { value: "modele", label: "Un modèle décoré (n°)" },
        { value: "lettre", label: "Une lettre fleurie" },
        { value: "texte", label: "Mon propre texte" },
        { value: "photo", label: "Ma photo ou mon logo" },
      ] },
      { key: "photo", type: "photo", optional: true, label: "Votre photo ou logo" },
      { key: "dateImage", type: "imageDate", photoKey: "photo", optional: true, label: "Date écrite dans l'image", options: [{ value: "oui", label: "Oui — la date écrite dans l'image est gravée (comptée comme un texte)" }] }, // gérant 26/10/2026 : image comprise, date de l'image = un texte
      { key: "numstyle", type: "stylepicker", noPreview: true, optional: true, label: "Modèle n°", groups: [
        { label: "Couples (1–13)", nums: ["1","2","3","4","5","6","7","8","9","10","11","12","13"] },
        { label: "Noms & cadres (14–19)", nums: ["14","15","16","17","18","19"] },
        { label: "Dessins & occasions (20–30)", nums: ["20","21","22","23","24","25","26","27","28","29","30"] },
      ] },
      { key: "lettreFleurie", type: "lettreFleurie", optional: true, label: "Lettre fleurie", image: "/produits/alphabet-fleuri.jpg", text: "Regardez l'alphabet et cliquez votre initiale — elle sera gravée dans ce style fleuri." },
      { key: "prenom", label: "Prénoms / nom / texte", placeholder: "Ex. Camille · Elli & Ben · « Santé »", maxLength: 40, optional: true },
      { key: "texte", label: "Texte à graver", placeholder: "Ex. Santé · Merci", maxLength: 40, optional: true },
      { key: "date", label: "Date (+3 €)", placeholder: "Ex. 23.07.2024", maxLength: 20, optional: true },
      { key: "initiale", label: "Initiale (monogramme) (+3 €)", placeholder: "Ex. C · CL", maxLength: 3, optional: true },
      CHAMP_DECOR,
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    variants: [
      // 13/10/2026 : +2 € par verre (gérant « Deux euros ») → 17,90 / 33,90 / 63,90 et 21,90 / 39,90 / 77,90.
      // PRIX RELEVÉS LE 16/09/2026 (accord du gérant) — 12,90 / 24,90 / 49,90 €
      // nous mettaient 6 € SOUS l'artisan le plus proche sur un verre identique :
      // Verre Créations vend le « Soirée 36 cl » (cristallin Spiegelau, gravé) à
      // 18,90 €, et sa gamme entière est entre 17,90 et 25,90 €. Relevé complet et
      // sources dans docs/prix-marche.md. On reste 3 € sous lui.
      // ⚠️ Les identifiants verre-vin-1/2/4 sont GARDÉS tels quels (paniers en
      // cours + historique des commandes). Le titre porte « Lot de N » : c'est
      // là que la fiche lit le nombre de verres (glassQty).
      { id: "verre-vin-1", stockId: "verre-vin-1", taille: "36", title: "À l'unité", price: 17.90, weight: 500 },
      { id: "verre-vin-2", stockId: "verre-vin-2", taille: "36", title: "Lot de 2", price: 33.90, weight: 900 },
      { id: "verre-vin-4", stockId: "verre-vin-4", taille: "36", title: "Lot de 4", price: 64.90, /* 01/12 règle des lots (avant 63,90) */ weight: 1600 },
      // GRAND VERRE 47 cl — ajouté le 25/09/2026 à la demande du gérant (« le client
      // choisit entre les 2 cl »). Coupe ronde (bourgogne), verrerie de restauration.
      // Prix = même marge en € que le 36 cl, coût 6,54 €/verre port compris
      // (carton de 6 à 29,23 € + 10 € de port). Voir docs/prix-historique.md.
      // `taille` relie la variante à sa pastille. La photo vierge + la zone de
      // gravure sont AUSSI portées ici (`...VIN_47_APERCU`) : la fiche atelier
      // retrouve la variante commandée par son id, pas la taille.
      { id: "verre-vin-47-1", stockId: "verre-vin-47-1", taille: "47", title: "À l'unité", price: 21.90, weight: 550, ...VIN_47_APERCU },
      { id: "verre-vin-47-2", stockId: "verre-vin-47-2", taille: "47", title: "Lot de 2", price: 41.90, /* 01/12 règle des lots (avant 39,90) */ weight: 1000, ...VIN_47_APERCU },
      { id: "verre-vin-47-4", stockId: "verre-vin-47-4", taille: "47", title: "Lot de 4", price: 78.90, /* 01/12 règle des lots (avant 77,90) */ weight: 1800, ...VIN_47_APERCU },
    ],
    descriptionHtml: `<div class="pd2"><p class="pd2-lead"><strong>Un verre à vin de restaurant, gravé à votre façon dans notre atelier.</strong></p><p class="pd2-occ">À offrir pour un mariage, un anniversaire, une crémaillère, ou à garder pour soi.</p><h3>Deux tailles</h3><div class="pd2-sizes"><div class="pd2-size"><b>36 cl</b><span>coupe tulipe, en cristal, Ø 8,2 × H 22 cm.</span></div><div class="pd2-size"><b>47 cl</b><span>grande coupe ronde, pour les vins rouges, Ø 9,8 × H 22,1 cm.</span></div></div><h3>Quatre façons de le graver</h3><div class="pd2-ways"><div class="pd2-way"><p class="pd2-wt"><i>1</i><b>Un modèle</b></p><span>30 dessins numérotés, avec vos prénoms si vous le souhaitez.</span></div><div class="pd2-way"><p class="pd2-wt"><i>2</i><b>Une lettre fleurie</b></p><span>votre initiale, avec un prénom au milieu.</span></div><div class="pd2-way"><p class="pd2-wt"><i>3</i><b>Votre texte</b></p><span>un prénom, une date, un message, dans l’une de nos 8 écritures.</span></div><div class="pd2-way"><p class="pd2-wt"><i>4</i><b>Votre photo ou votre logo</b></p><span>un dessin, une photo, le logo de votre bar ou de votre entreprise.</span></div></div><h3>Bon à savoir</h3><table class="pd2-spec"><tbody><tr><th>Verre</th><td>Verre professionnel, le même que dans les restaurants et les bars.</td></tr><tr><th>Formats</th><td>À l’unité, par 2 ou par 4, dans les deux tailles.</td></tr><tr><th>Gravure</th><td>Gravure laser permanente : elle résiste au lave-vaisselle.</td></tr><tr><th>Aperçu</th><td>L’aperçu de votre gravure s’affiche sur le verre avant de commander.</td></tr><tr><th>Emballage</th><td>Emballage protégé, gravé en France dans notre atelier.</td></tr><tr><th>Livraison</th><td>Point relais offert dès 70 € d’achat.</td></tr></tbody></table></div>`,
    voletVerres: [["Gravure", "Quatre façons de graver : un modèle (30 dessins numérotés), une lettre fleurie, votre texte dans l’une de nos 8 écritures, ou votre photo ou votre logo. L’aperçu se met à jour pendant que vous choisissez."], ["Modèles", "Sur un modèle, les prénoms et la date sont gravés dans l’écriture du modèle."], ["Entretien", "Va au lave-vaisselle : la gravure ne bouge pas. Évitez les chocs contre l’évier."]],
  },
  {
    slug: "flute-a-champagne-gravee",
    regleVerres: true, // prix de gravure des verres (16/10/2026, src/lib/prixVerres.js)
    badge: "Nouveau",
    name: "Flûte à champagne gravée",
    weight: 450,
    pickup: false,
    letter: false,
    hidden: false,
    // Seuil commun à TOUS les verres/carafe (01/09/2026, décision gérante).
    relaisOffertDes: 70, // aussi le verre tumbler (copie de la flûte)
    photoContain: true, // photos hautes (flûte) : voir le verre en entier
    cardImage: "/produits/flute-grav-01.jpg",
    title: "Flûte à champagne gravée personnalisée — prénom, date, monogramme ou modèle",
    category: "verres",
    subcategory: "champagne",
    type: "Verre gravé personnalisé",
    tagline: "Une flûte à champagne gravée à votre façon : un modèle, une lettre fleurie, votre texte, votre photo ou votre logo.",
    personalizable: true,
    personalizationLabel: "Modèle au choix, lettre fleurie ou texte (+ prénom, date, police)",
    images: [
      "/produits/flute-grav-01.jpg",
      "/produits/flute_ambiance.jpg",
      "/produits/flute-grav-06.webp",
      "/produits/flute-grav-05.webp",
      "/produits/flute-grav-04.webp",
      "/produits/flute-grav-02.webp",
      "/produits/flute_set.jpg",
      "/produits/flute_vierge.jpg",
    ],
    // Aperçu en direct sur la flûte VIDE (flute_vierge) — texte sur la coupe, déplaçable.
    engraveImage: "/produits/flute_vierge.jpg",
    engrave: {
      box: { top: 0.14, left: 0.41, width: 0.18, height: 0.26 },
      widthMm: 45, maxWidthFrac: 0.18, minWidthFrac: 0.06,
    },
    // Motifs à graver (mêmes 19 modèles que le verre à vin) + zones d'écriture.
    styleImages: {
      "1": "/produits/vin-motif-01.png", "2": "/produits/vin-motif-02.png", "3": "/produits/vin-motif-03.png",
      "4": "/produits/vin-motif-04.png", "5": "/produits/vin-motif-05.png", "6": "/produits/vin-motif-06.png",
      "7": "/produits/vin-motif-07.png", "8": "/produits/vin-motif-08.png", "9": "/produits/vin-motif-09.png",
      "10": "/produits/vin-motif-10.png", "11": "/produits/vin-motif-11.png", "12": "/produits/vin-motif-12.png",
      "13": "/produits/vin-motif-13.png", "14": "/produits/vin-motif-14.png", "15": "/produits/vin-motif-15.png",
      "16": "/produits/vin-motif-16.png", "17": "/produits/vin-motif-17.png", "18": "/produits/vin-motif-18.png",
      "19": "/produits/vin-motif-19.png",
      "20": "/produits/motif-rose-birthday.png", "21": "/produits/motif-couple-fleurs.png",
      "22": "/produits/motif-couple-coeur.png", "23": "/produits/motif-mains-coeur.png",
      "24": "/produits/motif-fee-lune.png", "25": "/produits/motif-musique.png",
      "26": "/produits/motif-cheval.png", "27": "/produits/motif-colombes.png",
      "28": "/produits/motif-lions-coeur.png",
      "29": "/produits/motif-maries-1.png", "30": "/produits/motif-maries-2.png",
      "31": "/produits/motif-bella-jason.png", "32": "/produits/motif-jesus-beatriz.png",
      "33": "/produits/motif-sandy-pascal.png", "34": "/produits/motif-plume.png",
      "35": "/produits/motif-zachary-amanda.png",
    },
    styleTextInMotif: ["14", "15", "16", "17"],
    styleTextZone: {
      "10": { t: { x: 0.4811, y: 0.8653 }, d: { x: 0.5575, y: 0.8587 } },
      "11": { t: { x: 0.4704, y: 0.798 }, d: { x: 0.5722, y: 0.7804 } },
      "12": { t: { x: 0.5025, y: 0.7417 }, d: { x: 0.5706, y: 0.7252 } },
      "13": { t: { x: 0.5755, y: 0.7737 }, d: { x: 0.6322, y: 0.787 } },
      "14": { t: { x: 0.486, y: 0.1788 }, d: { x: 0.5304, y: 0.9029 } },
      "15": { t: { x: 0.4195, y: 0.1895 }, d: { x: 0.5213, y: 0.4263 } },
      "16": { t: { x: 0.4425, y: 0.7476 }, d: { x: 0.5608, y: 0.8977 } },
      "17": { t: { x: 0.3136, y: 0.5195 }, d: { x: 0.4647, y: 0.923 } },
      "18": { t: { x: 0.4401, y: 0.5058 }, d: { x: 0.6297, y: 0.4904 } },
      "19": { t: { x: 0.5764, y: 0.5339 }, d: { x: 0.2512, y: 0.3685 } },
    },
    // ⚠️ PARCOURS GUIDÉ (appliqué le 29/09/2026, même mise en page que la carafe — référence du site) :
    // `ParcoursGuide.jsx` rend les étapes et écrit dans les clés ci-dessous. Modèles, photos et
    // textes de la fiche inchangés. Aucun champ obligatoire (règle du gérant).
    parcoursGuide: {
      decors: DECORS_TEXTE,
      titre: "Personnalisez votre flûte", objet: "flûte", objetArticle: "la flûte",
      vignetteModele: "/produits/vin-motif-05.png",
      alphabet: "/produits/alphabet-fleuri.jpg",
      groupes: [
        { key: "couples", label: "Couples (1–13)", nums: [1,2,3,4,5,6,7,8,9,10,11,12,13] },
        { key: "noms", label: "Noms & banderoles (14–19)", nums: [14,15,16,17,18,19] },
        { key: "dessins", label: "Dessins & occasions (20–35)", nums: [20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35] },
        { key: "photos", label: "Gravures en photo (36–40)", nums: [36,37,38,39,40] },
      ],
      modeles: {
        "1": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "2": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "3": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "4": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "5": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "6": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "7": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "8": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "9": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "10": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "11": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "12": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "13": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "14": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "15": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "16": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "17": { legende: "Prénoms dans les cœurs", champs: ["prenoms"] },
        "18": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "19": { legende: "Prénoms dans la banderole (+ date)", champs: ["prenoms","date"] },
        "20": { legende: "Dessin seul (ou + prénom)", champs: ["prenoms"] },
        "21": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "22": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "23": { legende: "Prénoms dans le cœur (+ date)", champs: ["prenoms","date"] },
        "24": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "25": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "26": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "27": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "28": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "29": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "30": { legende: "Dessin (+ prénoms si vous voulez)", champs: ["prenoms"] },
        "31": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "32": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "33": { legende: "Prénoms + date, dans cette écriture", champs: ["prenoms","date"] },
        "34": { legende: "Dessin seul (ou + prénom)", champs: ["prenoms"] },
        "35": { legende: "Prénoms + nom + date", champs: ["prenoms","date"] },
      },
      // Les 5 « gravures en photo » = des MODÈLES comme les autres (gérant, 29/09) : les prénoms
      // des photos sont des exemples. Choisir l'un d'eux écrit `gravureExemple` (clé inchangée).
      modelesPhoto: [
        { n: 36, value: "prenoms-coeur", image: "/produits/flute-grav-06.webp", legende: "Prénoms + date ou initiale, dans ce style", champs: ["prenoms","date","initiale"] },
        { n: 37, value: "couronne", image: "/produits/flute-grav-05.webp", legende: "Prénoms + date ou initiale, dans ce style", champs: ["prenoms","date","initiale"] },
        { n: 38, value: "monogramme", image: "/produits/flute-grav-01.jpg", legende: "Initiales ou prénoms + date, dans ce style", champs: ["prenoms","date","initiale"] },
        { n: 39, value: "prenoms-script", image: "/produits/flute-grav-04.webp", legende: "Prénoms + date, dans ce style", champs: ["prenoms","date"] },
        { n: 40, value: "plume", image: "/produits/flute-grav-02.webp", legende: "Dessin seul (ou + prénom)", champs: ["prenoms"] },
      ],
    },
    // 1re gravure (prénom) incluse ; chaque gravure en plus est payante (+3 €).
    engravingPricing: { textKeys: ["texte", "prenom", "date", "initiale", "dateImage"], textExtra: 3 }, // chaque texte +3 € (16/10/2026) ; date écrite dans l'image = un texte (26/10/2026)
    personalizationFields: [
      { key: "mode", type: "select", label: "Gravure", optional: true, options: [
        { value: "modele", label: "Un modèle décoré (n°)" },
        { value: "lettre", label: "Une lettre fleurie" },
        { value: "texte", label: "Mon propre texte" },
        { value: "photo", label: "Ma photo ou mon logo" },
      ] },
      { key: "photo", type: "photo", optional: true, label: "Votre photo ou logo" },
      { key: "dateImage", type: "imageDate", photoKey: "photo", optional: true, label: "Date écrite dans l'image", options: [{ value: "oui", label: "Oui — la date écrite dans l'image est gravée (comptée comme un texte)" }] }, // gérant 26/10/2026 : image comprise, date de l'image = un texte
      { key: "numstyle", type: "stylepicker", noPreview: true, optional: true, label: "Modèle n°", groups: [
        { label: "Couples (1–13)", nums: ["1","2","3","4","5","6","7","8","9","10","11","12","13"] },
        { label: "Noms & banderoles (14–19)", nums: ["14","15","16","17","18","19"] },
        { label: "Dessins & occasions (20–35)", nums: ["20","21","22","23","24","25","26","27","28","29","30","31","32","33","34","35"] },
      ] },
      { key: "gravureExemple", type: "lettering", noPreview: true, optional: true, label: "Style de gravure (photo)", options: [
        { value: "prenoms-coeur", label: "Prénoms & cœur (n° 36)", image: "/produits/flute-grav-06.webp" },
        { value: "couronne", label: "Couronne feuillage (n° 37)", image: "/produits/flute-grav-05.webp" },
        { value: "monogramme", label: "Monogramme & banderole (n° 38)", image: "/produits/flute-grav-01.jpg" },
        { value: "prenoms-script", label: "Prénoms script (n° 39)", image: "/produits/flute-grav-04.webp" },
        { value: "plume", label: "Plume (n° 40)", image: "/produits/flute-grav-02.webp" },
      ] },
      { key: "lettreFleurie", type: "lettreFleurie", optional: true, label: "Lettre fleurie", image: "/produits/alphabet-fleuri.jpg", text: "Regardez l'alphabet et cliquez votre initiale — elle sera gravée dans ce style fleuri." },
      { key: "prenom", label: "Prénoms / nom / texte", placeholder: "Ex. Camille · Elli & Ben · « Santé »", maxLength: 40, optional: true },
      { key: "texte", label: "Texte à graver", placeholder: "Ex. Santé · Merci", maxLength: 40, optional: true },
      { key: "date", label: "Date (+3 €)", placeholder: "Ex. 23.07.2024", maxLength: 20, optional: true },
      { key: "initiale", label: "Initiale (monogramme) (+3 €)", placeholder: "Ex. C · CL", maxLength: 3, optional: true },
      CHAMP_DECOR,
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    variants: [
      // 13/10/2026 : +2 € par verre (gérant « Deux euros ») → 17,90 / 33,90 / 63,90 et 21,90 / 39,90 / 77,90.
      // PRIX RELEVÉS LE 16/09/2026 (accord du gérant) — 12,90 / 24,90 / 49,90 €
      // nous mettaient 8 € SOUS le marché : chez Verre Créations, nos deux
      // équivalents exacts en 21 cl (Salute, Sublym) sont à 20,90 et 21,90 €, et
      // AUCUN comparable artisan n'est sous 18,90 €. Coût d'achat : 2,34 €
      // (Pinomaro, Metro). Relevé complet et sources : docs/prix-marche.md.
      // Le lot de 4 est volontairement posé À 64,90 € pour franchir le seuil des
      // 60 € et pouvoir annoncer « livraison offerte » (même levier que le lot de 4
      // du verre à whisky). 59,90 € rapporterait 3,90 € de plus mais perdrait
      // l'argument.
      { id: "flute-1", stockId: "flute-1", title: "À l'unité", price: 17.90, weight: 450 },
      { id: "flute-2", stockId: "flute-2", title: "Lot de 2", price: 33.90, weight: 800 },
      { id: "flute-4", stockId: "flute-4", title: "Lot de 4", price: 64.90, weight: 1400 },
    ],
    descriptionHtml: `<div class="pd2"><p class="pd2-lead"><strong>Une flûte à champagne gravée à votre façon, dans notre atelier.</strong></p><p class="pd2-occ">Idéale pour un mariage, des fiançailles, le Nouvel An ou un anniversaire.</p><h3>Le verre</h3><div class="pd2-sizes un"><div class="pd2-size"><b>21 cl</b><span>flûte à champagne, Ø 6,3 × H 21,4 cm.</span></div></div><h3>Quatre façons de la graver</h3><div class="pd2-ways"><div class="pd2-way"><p class="pd2-wt"><i>1</i><b>Un modèle</b></p><span>40 modèles numérotés, avec vos prénoms si vous le souhaitez.</span></div><div class="pd2-way"><p class="pd2-wt"><i>2</i><b>Une lettre fleurie</b></p><span>votre initiale, avec un prénom au milieu.</span></div><div class="pd2-way"><p class="pd2-wt"><i>3</i><b>Votre texte</b></p><span>un prénom, une date, un message, dans l’une de nos 8 écritures.</span></div><div class="pd2-way"><p class="pd2-wt"><i>4</i><b>Votre photo ou votre logo</b></p><span>un dessin, une photo, le logo de votre bar ou de votre entreprise.</span></div></div><h3>Bon à savoir</h3><table class="pd2-spec"><tbody><tr><th>Verre</th><td>Verre professionnel, le même que dans les restaurants et les bars.</td></tr><tr><th>Formats</th><td>À l’unité, par 2 ou par 4.</td></tr><tr><th>Gravure</th><td>Gravure laser permanente : elle résiste au lave-vaisselle.</td></tr><tr><th>Aperçu</th><td>L’aperçu de votre gravure s’affiche sur le verre avant de commander.</td></tr><tr><th>Emballage</th><td>Emballage protégé, gravé en France dans notre atelier.</td></tr><tr><th>Livraison</th><td>Point relais offert dès 70 € d’achat.</td></tr></tbody></table></div>`,
    voletVerres: [["Gravure", "Quatre façons de graver : un modèle (40 modèles numérotés), une lettre fleurie, votre texte dans l’une de nos 8 écritures, ou votre photo ou votre logo. L’aperçu se met à jour pendant que vous choisissez."], ["Modèles", "Sur un modèle, les prénoms et la date sont gravés dans l’écriture du modèle."], ["Entretien", "Va au lave-vaisselle : la gravure ne bouge pas. Manipulez le pied avec précaution, il est fin."]],
  },
  {
    slug: "carafe-a-whisky-gravee",
    badge: "Édition limitée",
    featured: true, // mise en avant sur la page d'accueil
    name: "Carafe à whisky gravée",
    weight: 1700, // carafe en verre taillé + emballage protégé
    pickup: false,
    letter: false, // colis lourd et fragile
    hidden: false, // PUBLIÉ
    // Seuil commun à TOUS les verres/carafe (01/09/2026, décision gérante) —
    // la carafe seule (54,90 €) n'atteint plus le seuil à elle seule.
    relaisOffertDes: 70,
    cardImage: "/produits/carafe_gravee.jpg",
    title: "Carafe à whisky gravée personnalisée — édition limitée, cadeau d'exception",
    category: "verres",
    subcategory: "carafes",
    tagline: "Carafe en verre taillé avec bouchon, gravée selon vos envies : prénom, date, message, initiales, modèle — ou le logo de votre entreprise. Un cadeau d'exception — édition limitée.",
    personalizable: true,
    personalizationLabel: "Modèle au choix, lettre fleurie ou texte (+ prénom, date, police)",
    images: [
      "/produits/carafe_ambiance.jpg",
      "/produits/carafe_whiskey_1892.jpg",
      "/produits/carafe_gravee.jpg",
      "/produits/carafe_vierge.jpg",
      "/produits/carafe_produit.jpg",
      "/produits/carafe_bar.jpg",
    ],
    // Aperçu en direct sur la carafe VIDE (carafe_vierge) — texte sur le corps, déplaçable.
    engraveImage: "/produits/carafe_vierge.jpg",
    engrave: {
      box: { top: 0.48, left: 0.37, width: 0.26, height: 0.22 },
      widthMm: 60, maxWidthFrac: 0.26, minWidthFrac: 0.08,
    },
    // Cadre de gravure incliné (suit l'angle de la carafe) — placé par la gérante.
    // Un réglage admin activé (/gestion/cristal-reglage) reprend le dessus.
    motifZone: { left: 35.91, top: 44.73, width: 19.5, height: 24.5, rotation: 2, ry: -17, rx: -9 },
    // Bibliothèque des motifs par numéro : quand le client choisit un n° (défilement),
    // le motif se pose sur la carafe VIDE (déplaçable + taille), comme les verres.
    styleImages: {
      "1": "/produits/carafe-motif-01.png", "2": "/produits/carafe-motif-02.png",
      "3": "/produits/carafe-motif-03.png", "4": "/produits/carafe-motif-04.png",
      "5": "/produits/carafe-motif-05.png", "6": "/produits/carafe-motif-06.png",
      "7": "/produits/carafe-motif-07.png", "8": "/produits/carafe-motif-08.png",
      "9": "/produits/carafe-motif-09.png", "10": "/produits/carafe-motif-10.png",
      "11": "/produits/carafe-motif-11.png", "12": "/produits/carafe-motif-12.png",
      "13": "/produits/carafe-motif-13.png", "14": "/produits/carafe-motif-14.png",
      "15": "/produits/carafe-motif-15.png", "16": "/produits/carafe-motif-16.png",
      "17": "/produits/carafe-motif-17.png", "18": "/produits/carafe-motif-18.png",
      "19": "/produits/carafe-motif-19.png", "20": "/produits/carafe-motif-20.png",
      "21": "/produits/carafe-motif-21.png", "22": "/produits/carafe-motif-22.png",
      "23": "/produits/carafe-motif-23.png", "24": "/produits/carafe-motif-24.png",
      "25": "/produits/carafe-motif-25.png", "26": "/produits/carafe-motif-26.png",
      "27": "/produits/carafe-motif-27.png", "28": "/produits/carafe-motif-28.png",
      "29": "/produits/carafe-motif-29.png", "30": "/produits/carafe-motif-30.png",
      "31": "/produits/carafe-motif-31.png", "32": "/produits/carafe-motif-32.png",
      "33": "/produits/carafe-motif-33.png",
    },
    // Tous les modèles carafe contiennent déjà leur texte/nom d'exemple : on ne
    // superpose PAS le texte du client (il serait gravé dans l'écriture du modèle).
    styleTextInMotif: ["1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","30","31","32","33"],
    // Emplacements exacts Nom (t) / Date (d) sur chaque modèle (placés par la gérante).
    styleTextZone: {
      "1": { t: { x: 0.546, y: 0.7809 }, d: { x: 0.5025, y: 0.9767 } },
      "2": { t: { x: 0.5189, y: 0.5013 }, d: { x: 0.5008, y: 0.9671 } },
      "4": { t: { x: 0.5099, y: 0.8877 }, d: { x: 0.4959, y: 0.987 } },
      "5": { t: { x: 0.4926, y: 0.7034 }, d: { x: 0.5304, y: 0.93 } },
      "6": { t: { x: 0.5386, y: 0.8694 }, d: { x: 0.4959, y: 0.9754 } },
      "7": { t: { x: 0.4844, y: 0.9047 }, d: { x: 0.5041, y: 0.9842 } },
      "8": { t: { x: 0.5, y: 0.2425 }, d: { x: 0.5033, y: 0.982 } },
      "9": { d: { x: 0.4934, y: 0.9858 } },
      "10": { d: { x: 0.5057, y: 0.952 } },
      "11": { d: { x: 0.454, y: 0.9674 } },
      "12": { d: { x: 0.5525, y: 0.9709 } },
      "13": { t: { x: 0.486, y: 0.8959 }, d: { x: 0.4844, y: 0.9875 } },
      "14": { t: { x: 0.491, y: 0.4912 }, d: { x: 0.5172, y: 0.9746 } },
      "15": { t: { x: 0.6076, y: 0.5898 }, d: { x: 0.5764, y: 0.975 } },
      "16": { t: { x: 0.5099, y: 0.4326 }, d: { x: 0.4934, y: 0.9502 } },
      "17": { t: { x: 0.5534, y: 0.5464 }, d: { x: 0.4828, y: 0.9938 } },
      "18": { t: { x: 0.5575, y: 0.1661 }, d: { x: 0.5599, y: 0.824 } },
      "21": { t: { x: 0.5074, y: 0.7301 }, d: { x: 0.5057, y: 0.9696 } },
      "22": { t: { x: 0.4984, y: 0.0767 }, d: { x: 0.509, y: 0.9277 } },
      "23": { t: { x: 0.5222, y: 0.6231 } },
      "24": { t: { x: 0.5887, y: 0.2268 }, d: { x: 0.5772, y: 0.91 } },
      "25": { t: { x: 0.5172, y: 0.7599 }, d: { x: 0.4836, y: 0.9089 } },
      "26": { t: { x: 0.5, y: 0.6308 }, d: { x: 0.5107, y: 0.9432 } },
      "27": { t: { x: 0.5025, y: 0.1745 }, d: { x: 0.5, y: 0.7359 } },
      "28": { t: { x: 0.4893, y: 0.3841 }, d: { x: 0.5025, y: 0.6557 } },
    },
    // ⚠️ PARCOURS GUIDÉ (appliqué le 29/09/2026, maquette validée
    // docs/maquettes/carafe-parcours-guide.html) : la fiche n'affiche PLUS d'onglets ni
    // la liste de champs ci-dessous telle quelle — c'est `ParcoursGuide.jsx` qui rend les
    // 4 étapes (quoi graver → modèle/lettre/texte avec SEULS les champs utiles → coffret
    // → résumé) et qui écrit dans ces mêmes clés. La liste `personalizationFields` reste
    // la source des libellés pour le panier, la commande et la fiche atelier.
    parcoursGuide: {
      decors: DECORS_TEXTE,
      titre: "Personnalisez votre carafe", objet: "carafe", objetArticle: "la carafe",
      sousModele: "33 modèles numérotés : monogramme, blason, mariage, whisky… Vous indiquez juste le prénom ou l'initiale.",
      vignetteModele: "/produits/carafe-motif-05.png",
      alphabet: "/produits/alphabet-fleuri.jpg",
      groupes: [
        { key: "mono", label: "Monogrammes & noms (1–17)", nums: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17] },
        { key: "mariage", label: "Mariage & rôles (18–28)", nums: [18,19,20,21,22,23,24,25,26,27,28] },
        { key: "whisky", label: "Whisky & déco (29–33)", nums: [29,30,31,32,33] },
      ],
      // Légende de chaque modèle = ce que la cliente indique (lu sur la planche des 33
      // motifs) ; `champs` = les SEULS champs affichés (clés de PARCOURS_CHAMPS).
      modeles: {
        "1": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "R · ROBIN" },
        "2": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "T · TONY" },
        "3": { legende: "3 initiales (monogramme)", champs: ["ini3"], exemple: "ABC" },
        "4": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "A · ANDREW" },
        "5": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "B · BRADEN" },
        "6": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "K · Kevin" },
        "7": { legende: "Initiale + prénom et nom", champs: ["ini1","prenom"], exemple: "A · Adam Palumbo" },
        "8": { legende: "2 initiales", champs: ["ini2"], exemple: "JT" },
        "9": { legende: "2 initiales", champs: ["ini2"], exemple: "S | R" },
        "10": { legende: "2 initiales", champs: ["ini2"], exemple: "RJ" },
        "11": { legende: "2 initiales", champs: ["ini2"], exemple: "JR" },
        "12": { legende: "Une initiale", champs: ["ini1"], exemple: "B" },
        "13": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "D · Duarte" },
        "14": { legende: "Prénom ou nom", champs: ["prenom"], exemple: "ROBINSON" },
        "15": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "E · EDWARDS" },
        "16": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "W · WATSON" },
        "17": { legende: "Prénom ou nom", champs: ["prenom"], exemple: "SMITH" },
        "18": { legende: "Prénom + rôle + date", champs: ["prenom","role","date"], exemple: "Connor · Best Man · 09/09/17" },
        "19": { legende: "Initiale + rôle", champs: ["ini1","role"], exemple: "E · Best Man" },
        "20": { legende: "Sans texte (motif seul)", champs: [], exemple: "silhouette" },
        "21": { legende: "Initiale + prénom", champs: ["ini1","prenom"], exemple: "M · MILLER" },
        "22": { legende: "Prénom + rôle + date", champs: ["prenom","role","date"], exemple: "RUSSELL · Groom · 29.10.2015" },
        "23": { legende: "Prénom seul", champs: ["prenom"], exemple: "ANTHONY" },
        "24": { legende: "Prénom + rôle + date", champs: ["prenom","role","date"], exemple: "DANIEL · BEST MAN · 5.11.18" },
        "25": { legende: "Initiale + prénom + année", champs: ["ini1","prenom","date"], exemple: "B · Bob · Est. 2016" },
        "26": { legende: "Initiale + prénom + rôle + date", champs: ["ini1","prenom","role","date"], exemple: "R · ROBERT · GROOM · 8.18.17" },
        "27": { legende: "Prénom + rôle + date", champs: ["prenom","role","date"], exemple: "GRAYSON · GROOM · 10.30.2018" },
        "28": { legende: "Prénom + rôle + date", champs: ["prenom","role","date"], exemple: "Justin · Groomsman · 05/05/15" },
        "29": { legende: "Sans texte (motif seul)", champs: [], exemple: "The Bourbon Room" },
        "30": { legende: "Sans texte (motif seul)", champs: [], exemple: "Route 66" },
        "31": { legende: "Prénom + année", champs: ["prenom","date"], exemple: "WHISKY DE STEPHAN · depuis 1989" },
        "32": { legende: "Sans texte (motif seul)", champs: [], exemple: "étiquette whisky" },
        "33": { legende: "Sans texte (motif seul)", champs: [], exemple: "Original Whiskey" },
      },
      coffrets: [
        { value: "", titre: "Carafe seule", prix: 0, sous: "La carafe gravée, dans son emballage protégé.", resume: "Carafe seule" },
        { value: "2verres", titre: "+ 2 verres assortis", prix: 35.80, sous: "Gravés au même style que la carafe · 17,90 € le verre au lieu de 19,90 €.", resume: "+ 2 verres assortis (+35,80 €)" },
        { value: "4verres", titre: "+ 4 verres assortis", prix: 71.60, sous: "Le coffret complet · 17,90 € le verre au lieu de 19,90 €.", resume: "+ 4 verres assortis (+71,60 €)" },
      ],
      coffretNote: "Point relais offert dès 70 € — c'est le cas avec un coffret.",
    },
    personalizationFields: [
      { key: "mode", type: "select", label: "Gravure", optional: true, options: [
        { value: "modele", label: "Un modèle décoré (n°)" },
        { value: "lettre", label: "Une lettre fleurie" },
        { value: "texte", label: "Mon propre texte" },
        { value: "photo", label: "Ma photo ou mon logo" },
      ] },
      { key: "photo", type: "photo", optional: true, label: "Votre photo ou logo" },
      { key: "dateImage", type: "imageDate", photoKey: "photo", optional: true, label: "Date écrite dans l'image", options: [{ value: "oui", label: "Oui — la date écrite dans l'image est gravée (comptée comme un texte)" }] }, // gérant 26/10/2026 : image comprise, date de l'image = un texte
      { key: "numstyle", type: "stylepicker", noPreview: true, optional: true, label: "Modèle n°", groups: [
        { label: "Monogrammes & noms (1–17)", nums: ["1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17"] },
        { label: "Mariage & rôles (18–28)", nums: ["18","19","20","21","22","23","24","25","26","27","28"] },
        { label: "Whisky & déco (29–33)", nums: ["29","30","31","32","33"] },
      ] },
      { key: "lettreFleurie", type: "lettreFleurie", optional: true, label: "Lettre fleurie", image: "/produits/alphabet-fleuri.jpg", text: "Regardez l'alphabet et cliquez votre initiale — elle sera gravée dans ce style fleuri." },
      { key: "initiale", label: "Initiale(s)", placeholder: "Ex. K · JR", maxLength: 4, optional: true },
      { key: "prenom", label: "Prénom / nom", placeholder: "Ex. Stephan", maxLength: 40, optional: true },
      { key: "role", label: "Rôle", placeholder: "Ex. Papa · Témoin · Best Man", maxLength: 20, optional: true },
      { key: "texte", label: "Texte à graver", placeholder: "Ex. Pour Papa", maxLength: 40, optional: true },
      { key: "date", label: "Date / année (+3 €)", placeholder: "Ex. 1989 · 09.09.25", maxLength: 20, optional: true },
      CHAMP_DECOR,
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "coffret", type: "select", label: "Coffret", optional: true, options: [
        { value: "", label: "Carafe seule" },
        { value: "2verres", label: "+ 2 verres gravés assortis (+35,80 €)" },
        { value: "4verres", label: "+ 4 verres gravés assortis (+71,60 €)" },
      ] },
    ],
    engravingPricing: { flatExtras: [
      { key: "coffret", value: "2verres", amount: 35.80, weight: 900 },
      { key: "coffret", value: "4verres", amount: 71.60, weight: 1800 },
      { key: "date", amount: 3 },
      // Tout texte gravé est payant (gérant, 16/10/2026 « ok ») : prénom, initiale(s), rôle, texte +3 € chacun.
      { key: "prenom", amount: 3 },
      { key: "initiale", amount: 3 },
      { key: "role", amount: 3 },
      { key: "texte", amount: 3 },
      { key: "dateImage", value: "oui", amount: 3 }, // date écrite dans l'image de la cliente = un texte (26/10/2026)
    ] },
    variants: [
      { id: "carafe-whisky-gravee", stockId: "carafe-whisky-gravee", title: "Carafe gravée", price: 54.90, weight: 1700 },
    ],
    descriptionHtml: `<p><strong>Une carafe à whisky en verre taillé, gravée à votre façon — édition limitée.</strong> Bouchon hermétique à facettes, base étoilée. Choisissez un <strong>modèle</strong> (n°1 à 33), une <strong>lettre fleurie</strong>, votre <strong>propre texte</strong> (prénom, date, message, initiales) — ou faites graver <strong>le logo de votre entreprise</strong>.</p>
<p>Gravure laser personnalisée, réalisée à la commande dans notre atelier en France. Un cadeau d'exception (fête des pères, anniversaire, retraite, mariage…). <strong>Point relais offert dès 70 € d'achat</strong> (par exemple avec le coffret verres assortis). Possibilité d'ajouter des <strong>verres assortis</strong> gravés au même style, pour un vrai coffret.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Carafe :</strong> verre taillé, bouchon à facettes, contenance ~750 ml</li>
<li><strong>Gravure :</strong> laser — un modèle au choix, une lettre fleurie ou votre texte</li>
<li><strong>Coffret (option) :</strong> + 2 ou + 4 verres à whisky gravés assortis</li>
<li><strong>Édition limitée</strong> — série gravée à la main</li>
</ul>`,
  },
  {
    // PAGE TEST (non publiée) — couverts enfants personnalisés (prénom + un animal par couvert).
    // Visible uniquement via ?apercu=niv2026.
    slug: "couverts-enfants-personnalises",
    badge: "Nouveau",
    name: "Couverts enfants personnalisés",
    weight: 200, // jeu de 4 pièces + emballage
    pickup: false,
    letter: false, // colis (rigide)
    // Livraison COMME LES BIJOUX / VERRES : port payant en dessous de 45 €,
    // OFFERTE dès 45 € d'achat (au lieu de toujours offerte). Demande de la
    // gérante le 18/08/2026.
    freeShipThreshold: 45,
    noCustomCta: true, // pas le bloc "projet sur mesure / téléphone" (perso via le configurateur)
    hidden: false, // PUBLIÉ
    subcategory: "couverts",
    category: "deco",
    type: "Couverts enfants gravés",
    tagline: "Le jeu de 4 couverts enfants en inox, personnalisés avec le prénom et un animal au choix sur chaque pièce.",
    personalizable: true,
    personalizationLabel: "Prénom + un animal par couvert à graver",
    personalizationFields: [
      { key: "prenom", label: "Prénom à graver", placeholder: "Ex : Ishaan", maxLength: 12 },
      { key: "police", type: "font", label: "Police du prénom", optional: true },
      { key: "couverts", type: "couverts", label: "Choisissez un animal pour chaque couvert",
        base: "/produits/couverts_enfants_4_face.jpg",
        zoomImage: "/produits/couverts_enfants_zoom.jpg",
        zoomAspect: "1076 / 565",
        pieces: [
          { key: "couteau", label: "Couteau",
            zone: { cx: 0.207, nameCy: 0.70, animalCy: 0.82, animalH: 0.05, nameSize: 0.03 },
            zoomZone: { cx: 0.144, nameCy: 0.45, animalCy: 0.80, animalH: 0.16, nameSize: 0.03 } },
          { key: "fourchette", label: "Fourchette",
            zone: { cx: 0.40, nameCy: 0.70, animalCy: 0.82, animalH: 0.05, nameSize: 0.03 },
            zoomZone: { cx: 0.366, nameCy: 0.45, animalCy: 0.80, animalH: 0.16, nameSize: 0.03 } },
          { key: "grande", label: "Grande cuillère",
            zone: { cx: 0.62, nameCy: 0.70, animalCy: 0.82, animalH: 0.05, nameSize: 0.03 },
            zoomZone: { cx: 0.63, nameCy: 0.45, animalCy: 0.80, animalH: 0.16, nameSize: 0.03 } },
          { key: "petite", label: "Petite cuillère",
            zone: { cx: 0.82, nameCy: 0.70, animalCy: 0.82, animalH: 0.05, nameSize: 0.03 },
            zoomZone: { cx: 0.872, nameCy: 0.45, animalCy: 0.80, animalH: 0.16, nameSize: 0.03 } },
        ],
        themes: [
          { key: "savane", label: "Savane", animals: [
            { key: "lion", label: "Lion", img: "/animaux/savane/lion.png" },
            { key: "elephant", label: "Éléphant", img: "/animaux/savane/elephant.png" },
            { key: "girafe", label: "Girafe", img: "/animaux/savane/girafe.png" },
            { key: "zebre", label: "Zèbre", img: "/animaux/savane/zebre.png" },
            { key: "rhinoceros", label: "Rhinocéros", img: "/animaux/savane/rhinoceros.png" },
            { key: "singe", label: "Singe", img: "/animaux/savane/singe.png" },
          ] },
          { key: "mer", label: "Mer", animals: [
            { key: "baleine", label: "Baleine", img: "/animaux/mer/baleine.png" },
            { key: "dauphin", label: "Dauphin", img: "/animaux/mer/dauphin.png" },
            { key: "requin", label: "Requin", img: "/animaux/mer/requin.png" },
            { key: "tortue", label: "Tortue", img: "/animaux/mer/tortue.png" },
            { key: "hippocampe", label: "Hippocampe", img: "/animaux/mer/hippocampe.png" },
            { key: "poulpe", label: "Poulpe", img: "/animaux/mer/poulpe.png" },
          ] },
        ],
      },
      { key: "note-grav", type: "note", text: "Chaque couvert est gravé sur le manche avec le prénom et l'animal choisi. Aperçu indicatif ; la gravure finale est optimisée par notre atelier." },
    ],
    title: "Couverts enfants personnalisés — jeu de 4, prénom et animal au choix gravés",
    images: [
      "/produits/couverts_enfants_4_face.jpg",
      "/produits/couverts_enfants_ex_prenom.jpg",
      "/produits/couverts_enfants_ex_enfant.jpg",
      "/produits/couverts_enfants_ex_ocean.jpg",
      "/produits/couverts_enfants_ex_animaux.jpg",
      "/produits/couverts_enfants_ex_flatlay.jpg",
      "/produits/couverts_enfants_couteau.jpg",
      "/produits/couverts_enfants_fourchette.jpg",
      "/produits/couverts_enfants_grande_cuillere.jpg",
      "/produits/couverts_enfants_petite_cuillere.jpg",
    ],
    variants: [
      // PRIX PROVISOIRE — à confirmer par l'utilisatrice.
      { id: "couverts-enfants-jeu4", title: "Jeu de 4 — couteau, fourchette, grande et petite cuillère", price: 34.90 },
    ],
    descriptionHtml: `<p><strong>Le jeu de couverts enfant personnalisé, gravé au laser.</strong> Quatre pièces adaptées aux petites mains — couteau, fourchette, grande et petite cuillère — en acier inoxydable poli miroir, personnalisées avec le prénom de l'enfant et un animal au choix par pièce.</p>
<p>Un cadeau de naissance, d'anniversaire ou de baptême qui accompagne l'enfant au quotidien et donne envie de passer à table.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Composition :</strong> jeu de 4 pièces (couteau, fourchette, grande cuillère, petite cuillère)</li>
<li><strong>Matière :</strong> acier inoxydable 304 (18/10), poli miroir</li>
<li><strong>Gravure :</strong> laser, sur le manche — prénom + un animal par couvert</li>
<li><strong>Entretien :</strong> passe au lave-vaisselle</li>
<li><strong>Dimensions :</strong> couteau 16,8 cm · fourchette 15 cm · grande cuillère 14,7 cm · petite cuillère 12,5 cm</li>
</ul>`,
  },
  {
    slug: "lampe-led-paris-saint-germain",
    badge: "Nouveau",
    name: "Lampe LED PSG",
    weight: 700, // lampe bois + plaque acrylique + socle, emballage protégé (fragile)
    pickup: false, // envoi seul (pas de retrait)
    letter: false, // colis (volumineux et fragile)
    hidden: false, // PUBLIÉ
    cardImage: "/produits/psg-lampe-salon-sombre.jpg",
    subcategory: "lampes",
    category: "deco",
    type: "Lampe LED déco",
    tagline: "Lampe décorative ronde à l'effigie du Paris Saint-Germain : bois découpé au laser, socle bois et éclairage LED bleu et rouge aux couleurs du club.",
    personalizable: false,
    title: "Lampe LED Paris Saint-Germain — décoration lumineuse gravée, socle bois",
    images: [
      "/produits/psg-lampe-salon-sombre.jpg",
      "/produits/psg-lampe-salon-blanc.jpg",
      "/produits/psg-lampe-salon-chaleureux.jpg",
    ],
    variants: [
      { id: "lampe-psg-standard", title: "Lampe LED PSG", price: 29.90 },
    ],
    descriptionHtml: `<p><strong>La lampe lumineuse à l'effigie du Paris Saint-Germain.</strong> Une décoration ronde découpée au laser, montée sur un socle en bois, dont le motif s'illumine aux couleurs du club.</p>
<p>Posée sur un bureau, une étagère ou une table de chevet, elle crée une ambiance chaleureuse et fait un cadeau idéal pour tous les supporters parisiens.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> contreplaqué de tilleul 3 mm, découpé au laser</li>
<li><strong>Motif :</strong> logo du club découpé, rétroéclairé par les LED</li>
<li><strong>Éclairage :</strong> LED bleu et rouge, les couleurs du club</li>
<li><strong>Allumage :</strong> interrupteur situé à l'arrière (sans télécommande)</li>
<li><strong>Alimentation :</strong> à pile</li>
<li><strong>Socle :</strong> en bois, la lampe se tient debout toute seule</li>
<li><strong>Dimensions :</strong> environ 18 cm de large pour 13,5 cm de haut</li>
<li><strong>Fabrication :</strong> artisanale, dans notre atelier en France</li>
</ul>`,
  },
  {
    slug: "arbre-de-vie-lumineux",
    badge: "Nouveau",
    name: "Lampe Arbre de Vie",
    weight: 400, // panneau bois + socle + pile, emballage protégé
    pickup: false, // envoi seul (pas de retrait)
    letter: false, // colis (volumineux)
    hidden: false, // PUBLIÉ
    cardImage: "/produits/arbre-vie-lumineux-2.jpg",
    subcategory: "lampes",
    category: "deco",
    type: "Lampe LED déco",
    tagline: "Une lampe d'ambiance au motif Arbre de Vie, découpé au laser dans le bois — à personnaliser d'un prénom ou d'une date.",
    personalizable: true,
    personalizationLabel: "Texte à graver (facultatif)",
    personalizationFields: [
      { key: "texte", label: "Texte à graver (prénom, date ou court message)", placeholder: "Ex : Famille Martin — 2026", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "note", type: "note", text: "Personnalisation facultative : laissez vide pour le modèle sans texte. Le texte est gravé discrètement sous l'arbre." },
    ],
    title: "Lampe Arbre de Vie en bois personnalisée — veilleuse déco rétroéclairée LED",
    images: [
      "/produits/arbre-vie-lumineux-2.jpg",
      "/produits/arbre-vie-lumineux-1.jpg",
      "/produits/arbre-vie-lumineux-3.jpg",
    ],
    variants: [
      { id: "arbre-vie-lumineux-standard", title: "Lampe Arbre de Vie", price: 29.90 },
    ],
    descriptionHtml: `<p><strong>La lampe d'ambiance Arbre de Vie.</strong> Un panneau en bois découpé au laser, au motif Arbre de Vie finement ajouré, qui diffuse une lumière douce et chaleureuse.</p>
<p>Symbole de force, de sérénité et de lien familial, l'Arbre de Vie habille votre intérieur d'une décoration lumineuse et apaisante — sur une table de chevet, un buffet ou une étagère. Un cadeau plein de sens.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> contreplaqué de tilleul 3 mm, découpé au laser</li>
<li><strong>Motif :</strong> Arbre de Vie ajouré, rétroéclairé</li>
<li><strong>Éclairage :</strong> LED, lumière chaude (couleur unique)</li>
<li><strong>Alimentation :</strong> à pile (interrupteur à l'arrière)</li>
<li><strong>Forme :</strong> carrée à coins arrondis, se tient debout toute seule</li>
<li><strong>Fabrication :</strong> artisanale, dans notre atelier en France</li>
</ul>`,
  },
  {
    slug: "veilleuse-arbre-de-vie-ronde",
    badge: "Nouveau",
    name: "Veilleuse Arbre de Vie Ronde",
    weight: 400, // panneau bois rond + socle + pile, emballage protégé
    pickup: false, // envoi seul (pas de retrait)
    letter: false,
    hidden: true, // retirée du site le 22/10/2026 (gérant : « enlève cet article »)
    retire: true, // reste masquée même si Gestion la marque « visible »
    cardImage: "/produits/arbre-vie-rond-1.jpg",
    subcategory: "lampes",
    category: "deco",
    type: "Lampe LED déco",
    tagline: "Une veilleuse ronde au motif Arbre de Vie celtique, découpé au laser dans le bois — à personnaliser.",
    personalizable: true,
    personalizationLabel: "Texte à graver (facultatif)",
    personalizationFields: [
      { key: "texte", label: "Texte à graver (prénom, date ou court message)", placeholder: "Ex : Famille Martin — 2026", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
      { key: "note", type: "note", text: "Personnalisation facultative : laissez vide pour le modèle sans texte." },
    ],
    title: "Veilleuse Arbre de Vie Ronde en bois personnalisée — lampe d'ambiance LED",
    images: [
      "/produits/arbre-vie-rond-1.jpg",
      "/produits/arbre-vie-rond-2.jpg",
      "/produits/arbre-vie-rond-3.jpg",
    ],
    variants: [
      { id: "veilleuse-arbre-vie-ronde-standard", title: "Veilleuse Arbre de Vie Ronde", price: 29.90 },
    ],
    descriptionHtml: `<p><strong>La veilleuse d'ambiance Arbre de Vie.</strong> Un disque en bois découpé au laser, au motif Arbre de Vie celtique finement ajouré, qui diffuse une lumière douce et chaleureuse.</p>
<p>Symbole de force, de sérénité et de lien familial, elle crée une atmosphère apaisante sur une table de chevet, un buffet ou une étagère. Un cadeau plein de sens.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> contreplaqué de tilleul 3 mm, découpé au laser</li>
<li><strong>Motif :</strong> Arbre de Vie celtique ajouré, rétroéclairé</li>
<li><strong>Éclairage :</strong> LED, lumière chaude (couleur unique)</li>
<li><strong>Alimentation :</strong> à pile (interrupteur à l'arrière)</li>
<li><strong>Forme :</strong> ronde, se tient debout toute seule</li>
<li><strong>Fabrication :</strong> artisanale, dans notre atelier en France</li>
</ul>`,
  },
  {
    // ===== Veilleuse Arbre de Vie au prénom (mise en ligne le 21/08/2026).
    // Validé par la gérante : 34,90 € · personnage Stitch conservé sur les
    // photos · LED à piles · couleur de la lumière au choix (6 teintes).
    slug: "veilleuse-arbre-de-vie-prenom",
    badge: "Nouveau",
    name: "Veilleuse Arbre de Vie au prénom",
    weight: 400,
    pickup: false,
    letter: false, // colis (comme la veilleuse ronde existante)
    cardImage: "/produits/veilleuse-prenom-1.jpg",
    title: "Veilleuse Arbre de Vie personnalisée au prénom — lumière LED",
    category: "deco",
    subcategory: "lampes",
    type: "Lampe LED déco",
    tagline: "L'arbre de vie s'illumine, le prénom veille juste en dessous.",
    personalizable: true,
    personalizationLabel: "Prénom gravé + couleur de la lumière au choix",
    images: [
      "/produits/veilleuse-prenom-1.jpg",
      "/produits/veilleuse-prenom-2.jpg",
      "/produits/veilleuse-prenom-3.jpg",
      "/produits/veilleuse-prenom-4.jpg",
      "/produits/veilleuse-prenom-5.jpg",
    ],
    personalizationFields: [
      { key: "couleurLed", type: "select", label: "Couleur de la lumière", options: [
        { value: "bleu", label: "Bleu" },
        { value: "blanc-chaud", label: "Blanc chaud" },
        { value: "blanc", label: "Blanc" },
        { value: "vert", label: "Vert" },
        { value: "rouge", label: "Rouge" },
        { value: "jaune", label: "Jaune" },
      ] },
      { key: "prenom", label: "Le prénom à graver", placeholder: "Ex. Chloé", maxLength: 20 },
      { key: "police", type: "font", label: "Police du prénom", optional: true },
      { key: "note", type: "note", text: "Les prénoms sur les photos sont des exemples — le vôtre est gravé à la commande. LED à piles." },
    ],
    variants: [
      { id: "veilleuse-arbre-vie-prenom", title: "Veilleuse Arbre de Vie au prénom", price: 34.90 },
    ],
    descriptionHtml: `<p><strong>Une veilleuse en bois découpé, gravée au prénom de votre choix.</strong> L'arbre de vie est ajouré dans le panneau de bois clair ; derrière, un fond coloré s'illumine et dessine chaque feuille, chaque racine — et le halo passe aussi par les fentes du pourtour. Le prénom est gravé juste sous l'arbre, dans l'écriture que vous choisissez.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> bois clair découpé et gravé au laser, fond acrylique coloré</li>
<li><strong>Éclairage :</strong> LED douce à piles — couleur au choix (bleu, blanc chaud, blanc, vert, rouge, jaune)</li>
<li><strong>Personnalisation :</strong> le prénom gravé sous l'arbre, dans l'une de nos 8 écritures</li>
<li><strong>Socle :</strong> rond, ajouré, emboîté — la veilleuse tient debout toute seule</li>
</ul>
<p>Dans une chambre d'enfant ou sur une table de chevet, c'est la petite lumière qui rassure — et un cadeau de naissance ou d'anniversaire qui reste.</p>`,
  },
  {
    slug: "bougeoir-mandala-bois",
    badge: "Nouveau",
    name: "Bougeoir Flottant",
    weight: 300, // structure bois multi-étages
    pickup: false, // envoi seul (pas de retrait)
    letter: false,
    hidden: false,
    cardImage: "/produits/bougeoir-mandala-1.jpg",
    subcategory: "bougeoirs",
    category: "deco",
    type: "Bougeoir déco",
    tagline: "Un bougeoir flottant en bois, au motif mandala finement découpé au laser.",
    personalizable: false,
    title: "Bougeoir Flottant en bois — porte-bougie chauffe-plat déco zen",
    images: [
      "/produits/bougeoir-mandala-1.jpg",
      "/produits/bougeoir-mandala-2.jpg",
      "/produits/bougeoir-mandala-3.jpg",
    ],
    variants: [
      { id: "bougeoir-mandala-standard", title: "Bougeoir Flottant", price: 22.90 },
    ],
    descriptionHtml: `<p><strong>Le bougeoir flottant Arbre de Vie au motif mandala.</strong> Une structure en bois à étages, découpée au laser et ornée de mandalas ajourés, qui accueille une bougie chauffe-plat pour une ambiance douce et apaisante.</p>
<p>Posé sur une table basse, un buffet ou un coin détente, il diffuse une lumière chaleureuse à travers ses motifs. Idéal pour une décoration zen, un cadeau bien-être ou un moment de relaxation.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> bois découpé au laser, motifs mandala ajourés</li>
<li><strong>Structure :</strong> design « flottant » à étages, montée à la main</li>
<li><strong>Usage :</strong> reçoit une bougie chauffe-plat (non incluse)</li>
<li><strong>Fabrication :</strong> artisanale, dans notre atelier en France</li>
</ul>
<p><em>Conseil sécurité : ne jamais laisser une bougie allumée sans surveillance.</em></p>`,
  },
  {
    // ===== Photophore fée (mis en ligne le 21/08/2026).
    // Décor en plusieurs couches découpées, éclairé par une bougie LED FOURNIE.
    // Aucune personnalisation (pas la place — décision de la gérante).
    // Prix 27,90 € : au-dessus des photophores à découpe simple (~19,50 €), sous
    // les photophores en tilleul massif (28-35 €).
    slug: "photophore-fee-bois",
    badge: "Nouveau",
    name: "Photophore fée en bois",
    weight: 350,
    pickup: false,
    letter: false, // colis (pièce en volume, fragile)
    cardImage: "/produits/photophore-fee-1.jpg",
    title: "Photophore fée en bois découpé — bougie LED incluse",
    category: "deco",
    subcategory: "bougeoirs",
    type: "Photophore déco",
    tagline: "Une fée sous un saule, et la lumière qui traverse le bois.",
    personalizable: false,
    images: [
      "/produits/photophore-fee-1.jpg",
      "/produits/photophore-fee-2.jpg",
      "/produits/photophore-fee-3.jpg",
    ],
    variants: [
      { id: "photophore-fee", title: "Photophore fée — bougie LED incluse", price: 27.90 },
    ],
    descriptionHtml: `<p><strong>Un petit théâtre de bois, éclairé de l'intérieur.</strong> Plusieurs couches découpées au laser se superposent pour créer la profondeur : au premier plan la fée assise, ses ailes finement ajourées ; derrière elle les longues feuilles d'un saule, et tout en haut des fleurs. La bougie LED se glisse à la base et la lumière traverse chaque découpe — le décor s'anime d'un halo chaud.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> bois découpé au laser, plusieurs épaisseurs superposées</li>
<li><strong>Bougie LED incluse</strong> — à piles, flamme électrique : aucune flamme, aucune odeur, aucune fumée</li>
<li><strong>Dimensions :</strong> environ 14 cm de large</li>
<li><strong>Usage :</strong> posé sur une table de chevet, une étagère, un rebord de fenêtre</li>
</ul>
<p><strong>Sécurité :</strong> conçu pour la bougie LED fournie. N'utilisez pas de bougie à flamme dans ce photophore — le bois et les découpes fines ne sont pas prévus pour.</p>
<p>Le veinage du bois varie légèrement d'une pièce à l'autre : chaque photophore est unique.</p>`,
  },
  {
    slug: "bougeoir-fleur-de-lotus",
    badge: "Nouveau",
    name: "Bougeoir Fleur de Lotus",
    weight: 250,
    pickup: false, // envoi seul (pas de retrait)
    letter: false,
    hidden: false,
    cardImage: "/produits/bougeoir-lotus-1.jpg",
    subcategory: "bougeoirs",
    category: "deco",
    type: "Bougeoir déco",
    tagline: "Un porte-bougie fleur de lotus en bois, découpé à la main dans notre atelier — à personnaliser d'un prénom ou d'une date.",
    personalizable: true,
    personalizationLabel: "Gravure (option)",
    // Gravure PAYANTE, chiffrée ICI et pas dans l'admin : `engravingPricing` ne
    // fait pas partie des champs surchargeables de catalog.js, donc le supplément
    // tient même si les prix ou les noms d'options sont réécrits dans Gestion.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // il suffisait de renommer une option pour que toute la gravure disparaisse.
    // ⛔ Ne pas remettre de case « Sans / Avec » avec showIfField : elle cachait le
    // champ sans vider sa valeur, un texte saisi puis caché restait facturé.
    engravingPricing: { textKeys: ["texte"], textExtra: 5 },
    personalizationFields: [
      { key: "note", type: "note", text: "Ce bougeoir se pose tel quel, ou gravé d'un prénom, d'un nom ou d'une date — gravure discrète, sur le pourtour ou un pétale. La gravure coûte 5 € ; laissez le champ vide pour un bougeoir sans gravure." },
      { key: "texte", label: "Texte à graver (+5 €)", placeholder: "Ex : Marie & Paul — 2026", maxLength: 30, optional: true },
      { key: "police", type: "font", label: "Police de gravure", optional: true },
    ],
    title: "Bougeoir Fleur de Lotus en bois personnalisé — porte-bougie chauffe-plat déco",
    images: [
      "/produits/bougeoir-lotus-1.jpg",
      "/produits/bougeoir-lotus-2.jpg",
      "/produits/bougeoir-lotus-3.jpg",
    ],
    // Une seule ligne par finition : la gravure n'est plus une variante (voir
    // engravingPricing). Les identifiants sont CONSERVÉS tels quels (suffixe
    // « -sans » compris) pour ne casser ni les paniers en cours ni l'historique.
    variants: [
      { id: "bougeoir-lotus-simple", title: "Bois naturel", price: 16.90 },
    ],
    descriptionHtml: `<p><strong>Une fleur de lotus découpée au laser dans notre atelier — pas en usine.</strong> Chaque bougeoir est découpé et fini à la main chez nous, en France. Une pièce singulière, pas un objet de production de masse.</p>
<p>Le bois naturel et la finesse de la découpe laser offrent des détails impossibles à obtenir en grande série. Symbole de pureté et de sérénité, le lotus diffuse une lumière douce et apaisante sur une table, un buffet ou un coin détente.</p>
<p><strong>Personnalisez-le d'un prénom, d'un nom ou d'une date</strong> : il devient un cadeau unique et plein de sens — anniversaire, mariage, naissance, remerciement.</p>
<h3>Caractéristiques</h3>
<ul>
<li>Découpé et fini <strong>à la main dans notre atelier français</strong> (pas de fabrication en chaîne)</li>
<li><strong>Bois naturel</strong> découpé au laser, finition soignée</li>
<li>Reçoit une <strong>bougie chauffe-plat</strong> (non incluse)</li>
<li><strong>Gravure au choix</strong> : prénom, nom ou date (option +5 €)</li>
</ul>
<p><em>Conseil sécurité : ne jamais laisser une bougie allumée sans surveillance.</em></p>`,
  },
  // --- Collection Coupe du Monde 2026 : UN produit PAR pays -----------------
  {
    // ===== Décoration de Noël ronde en cristal à graver (mise en ligne le 09/11/2026, « Mets en cristal et applique »).
    slug: "decoration-noel-verre-gravee",
    // 🎄 Liée à l'interrupteur Noël (Gestion → Fêtes) : Noël éteint = la décoration disparaît de tout le site (fiche, cristal, cadeaux de Noël).
    fete: "noel",
    badge: "Nouveau",
    name: "Décoration de Noël en cristal gravée",
    weight: 120,
    pickup: false,
    letter: false, // cristal : part en colis, bien calé
    cardImage: "/produits/deco-noel-verre-vierge.jpg",
    title: "Décoration de Noël ronde en cristal gravée, ruban bleu",
    category: "deco",
    subcategory: "table",
    type: "Décoration de Noël personnalisée",
    tagline: "Un disque de cristal biseauté de 10 cm, gravé d'un dessin de Noël, d'un prénom ou d'une date, à suspendre au sapin.",
    personalizable: true,
    personalizationLabel: "Un dessin de Noël, votre texte ou votre photo",
    images: [
      "/produits/deco-noel-verre-vierge.jpg",
      "/produits/deco-noel-cristal-ex-1.jpg",
      "/produits/deco-noel-cristal-ex-2.jpg",
      "/produits/deco-noel-cristal-ex-3.jpg",
      "/produits/deco-noel-cristal-ex-4.jpg",
      "/produits/deco-noel-cristal-exemple.jpg",
      "/produits/deco-noel-verre-boite.jpg",
    ],
    engraveImage: "/produits/deco-noel-verre-vierge.jpg",
    engrave: {
      box: { top: 0.40, left: 0.30, width: 0.40, height: 0.36 },
      widthMm: 70, maxWidthFrac: 0.40, minWidthFrac: 0.10,
    },
    styleImages: {
      "1": "/produits/noel/noel-01.jpg",
      "2": "/produits/noel/noel-02.jpg",
      "3": "/produits/noel/noel-03.jpg",
      "4": "/produits/noel/noel-04.jpg",
      "5": "/produits/noel/noel-05.jpg",
      "6": "/produits/noel/noel-06.jpg",
      "7": "/produits/noel/noel-07.jpg",
      "8": "/produits/noel/noel-08.jpg",
      "9": "/produits/noel/noel-09.jpg",
      "10": "/produits/noel/noel-10.jpg",
      "11": "/produits/noel/noel-11.jpg",
      "12": "/produits/noel/noel-12.jpg",
      "13": "/produits/noel/noel-13.jpg",
      "14": "/produits/noel/noel-14.jpg",
      "15": "/produits/noel/noel-15.jpg",
      "16": "/produits/noel/noel-16.jpg",
      "17": "/produits/noel/noel-17.jpg",
      "18": "/produits/noel/noel-18.jpg",
      "19": "/produits/noel/noel-19.jpg",
      "20": "/produits/noel/noel-20.jpg",
      "21": "/produits/noel/noel-21.jpg",
      "22": "/produits/noel/noel-22.jpg",
      "23": "/produits/noel/noel-23.jpg",
      "24": "/produits/noel/noel-24.jpg",
      "25": "/produits/noel/noel-25.jpg",
      "26": "/produits/noel/noel-26.jpg",
      "27": "/produits/noel/noel-27.jpg"
    },
    personalizationFields: [
      { key: "numstyle", type: "stylepicker", optional: true, label: "Choisissez votre dessin de Noël",
        variantContains: "dessin", groups: [
        { label: "Dessins de Noël (1–16)", nums: ["1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16"] },
        { label: "Mots de Noël (17–25)", nums: ["17","18","19","20","21","22","23","24","25"] },
        { label: "Dessins de Noël (26–27)", nums: ["26","27"] },
      ] },
      { key: "photo", type: "photo", label: "Votre photo ou votre logo", variantContains: "photo",
        text: "La photo est gravée en blanc givré dans le cristal. Une image nette et bien éclairée donne le meilleur résultat." },
      { key: "texte", label: "Le texte à graver", placeholder: "Ex. Joyeux Noël Camille", maxLength: 40, variantContains: "Mon texte" },
      { key: "texte", label: "Ajouter un texte (compris)", placeholder: "Ex. Joyeux Noël Camille", maxLength: 40, optional: true, variantContains: "dessin" },
      { key: "texte", label: "Ajouter un texte (compris)", placeholder: "Ex. Notre premier Noël", maxLength: 40, optional: true, variantContains: "photo" },
      { key: "date", label: "Ajouter une date (+3 €)", placeholder: "Ex. Noël 2026", maxLength: 20, optional: true },
      { key: "police", type: "font", label: "Police du texte", optional: true },
      { key: "boite", type: "select", label: "Boîte bleue", optional: true, options: [
        { value: "non", label: "Sans boîte" },
        { value: "oui", label: "Dans sa boîte bleue avec mousse (+3,90 €)" },
      ] },
    ],
    variants: [
      { id: "deco-noel-verre-dessin", title: "Un dessin de Noël", price: 21.90 },
      { id: "deco-noel-verre-texte", title: "Mon texte", price: 16.90 },
      { id: "deco-noel-verre-photo", title: "Ma photo ou mon logo", price: 21.90 },
    ],
    engravingPricing: { flatExtras: [
      { key: "date", amount: 3 },
      { key: "boite", value: "oui", amount: 3.9, weight: 60 },
    ] },
    descriptionHtml: `<p><strong>Une décoration de Noël en cristal, gravée dans notre atelier.</strong> Un disque rond de 10 cm au bord biseauté, suspendu à un ruban de satin bleu : on y grave un de nos dessins de Noël, un prénom, une date ou votre photo. Accroché au sapin, il attrape la lumière des guirlandes.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> cristal transparent au bord biseauté</li>
<li><strong>Taille :</strong> 10 cm de diamètre</li>
<li><strong>Ruban :</strong> satin bleu, prêt à suspendre</li>
<li><strong>Gravure :</strong> au laser, en blanc givré dans le cristal. 16,90 € avec un texte ; 21,90 € avec un dessin de Noël ou votre photo, texte compris ; une date en plus : +3 €</li>
<li><strong>En option :</strong> la boîte bleue avec mousse, prête à offrir</li>
</ul>
<p>Chaque décoration est gravée à la commande.</p>`,
  },
  {
    // ===== Support téléphone en bois gravé — LE CRÉATEUR (14/11/2026, gérant : « OK pour remplacer et mettre en ligne »).
    // La fiche est la maquette enregistrée « Créez votre support de téléphone » (artifact ARNf7BxbQxsTvkpJxgQKD7, v11) :
    // src/components/createurs/SupportFiche.jsx + public/createurs/support/outil.js (fabriqués par
    // tools/createurs/support-site.py). Même adresse, mêmes photos, mêmes avis qu'avant (mise en ligne du 20/08/2026).
    // Prix (gérant, 15/11/2026) : petit 15,90 € · standard 18,90 € · grand 21,90 € ; chaque élément gravé + 3 €, motif ajouré
    // + 5 €, le moins cher de la création compris = src/lib/supportCreateur.js (le même calcul au paiement, /api/checkout).
    // La création complète est gardée avec la commande (collection « creations ») : boutons « Corriger dans l'outil » et
    // « Fichiers pour la machine » de Gestion.
    slug: "support-telephone-bois-grave",
    createur: "support",
    badge: "Nouveau",
    name: "Support téléphone en bois gravé",
    weight: 180,          // deux pièces plates, très léger
    pickup: false,
    letter: true,         // expédié à plat en lettre suivie (comme les porte-stylos)
    cardImage: "/produits/support-telephone-photo.jpg",
    title: "Support téléphone en bois gravé — photo, dessin ou monogramme fleuri",
    category: "deco",
    subcategory: "bureau",
    type: "Support téléphone personnalisé",
    tagline: "Le support de bureau qui garde votre photo gravée dans le bois.",
    personalizable: true,
    personalizationLabel: "Forme, taille, texte, dessin, photo, lettre fleurie ou motif ajouré : vous le créez vous-même",
    images: [
      "/produits/support-telephone-photo.jpg",
      "/produits/support-telephone-lettre.jpg",
      "/produits/support-telephone-vierge.jpg",
    ],
    // ⚠️ Ce qui suit (photo vierge, cadre, dessins numérotés, anciens champs) ne sert PLUS à la fiche du site : c'est gardé
    // pour que Gestion relise et redessine les commandes passées AVANT le 14/11/2026 (options « Texte seul », « Dessin au
    // choix », « Lettre fleurie », « Photo gravée »). Aucun de ces champs ne s'affiche avec les options d'aujourd'hui.
    // Aperçu en direct : ce que la cliente choisit se pose sur le support VIERGE
    // (photo prise de face). Zone calée sur le panneau, réglée avec la gérante.
    engraveImage: "/produits/support-telephone-vierge.jpg",
    engraveNote: "Aperçu indicatif : sur le bois, la gravure ressort en brun, comme sur la photo d'exemple.",
    engrave: {
      box: { top: 0.215, left: 0.393, width: 0.215, height: 0.32 },
      widthMm: 60, maxWidthFrac: 0.24, minWidthFrac: 0.08,
    },
    styleImages: {
      "1": "/produits/vin-motif-01.png",
      "2": "/produits/vin-motif-02.png",
      "3": "/produits/vin-motif-03.png",
      "4": "/produits/vin-motif-04.png",
      "5": "/produits/vin-motif-05.png",
      "6": "/produits/vin-motif-06.png",
      "7": "/produits/vin-motif-07.png",
      "8": "/produits/vin-motif-08.png",
      "9": "/produits/vin-motif-09.png",
      "10": "/produits/vin-motif-10.png",
      "11": "/produits/vin-motif-11.png",
      "12": "/produits/vin-motif-12.png",
      "13": "/produits/vin-motif-13.png",
      "14": "/produits/vin-motif-14.png",
      "15": "/produits/vin-motif-15.png",
      "16": "/produits/vin-motif-16.png",
      "17": "/produits/vin-motif-17.png",
      "18": "/produits/vin-motif-18.png",
      "19": "/produits/vin-motif-19.png",
      "20": "/produits/vin-motif-20.png",
      "21": "/produits/vin-motif-21.png",
      "22": "/produits/vin-motif-22.png",
      "23": "/produits/vin-motif-23.png",
      "24": "/produits/vin-motif-24.png",
      "25": "/produits/vin-motif-25.png",
      "26": "/produits/motif-rose-birthday.png",
      "27": "/produits/motif-couple-fleurs.png",
      "28": "/produits/motif-couple-coeur.png",
      "29": "/produits/motif-mains-coeur.png",
      "30": "/produits/motif-fee-lune.png",
      "31": "/produits/motif-musique.png",
      "32": "/produits/motif-cheval.png",
      "33": "/produits/motif-colombes.png",
      "34": "/produits/motif-lions-coeur.png",
      "35": "/produits/motif-maries-1.png",
      "36": "/produits/motif-maries-2.png",
      "37": "/produits/motif-geniet.png",
      "38": "/produits/motif-bella-jason.png",
      "39": "/produits/motif-jesus-beatriz.png",
      "40": "/produits/motif-sandy-pascal.png",
      "41": "/produits/motif-plume.png",
      "42": "/produits/motif-zachary-amanda.png",
    },
    personalizationFields: [
      { key: "numstyle", type: "stylepicker", noPreview: true, optional: true, label: "Choisissez un modèle",
        variantContains: "Dessin", groups: [
        { label: "Couples (1–13)", nums: ["1","2","3","4","5","6","7","8","9","10","11","12","13"] },
        { label: "Dessins & occasions (14–30)", nums: ["14","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","30"] },
      ] },
      { key: "lettreFleurie", type: "lettreFleurie", optional: true, label: "Choisissez votre initiale",
        variantContains: "Lettre", image: "/produits/alphabet-fleuri.jpg",
        text: "Cliquez votre initiale — elle sera gravée dans ce style fleuri. Le texte ci-dessous viendra se placer dans la bande, au milieu de la lettre." },
      { key: "photo", type: "photo", label: "Votre photo à graver", variantContains: "Photo",
        text: "Un couple, un portrait, un enfant, un animal : la photo est gravée en brun dans le bois. Une image nette et bien éclairée donne le meilleur résultat ; une photo sombre ou avec un arrière-plan chargé rend moins bien." },
      { key: "prenom", label: "Le texte à graver", placeholder: "Ex. Camille · 14.07.2019 · « Bonne journée »", maxLength: 40,
        variantContains: "Texte" },
      { key: "prenom", label: "Ajouter un texte (+3 €)", placeholder: "Ex. Camille · 14.07.2019 · « Bonne journée »", maxLength: 40, optional: true,
        variantContains: "Dessin" },
      { key: "prenom", label: "Le texte dans la bande", placeholder: "Ex. Camille · 14.07.2019", maxLength: 40, optional: true,
        variantContains: "Lettre" },
      { key: "prenom", label: "Ajouter un texte (+3 €)", placeholder: "Ex. Camille · 14.07.2019 · « Bonne journée »", maxLength: 40, optional: true,
        variantContains: "Photo" },
      { key: "police", type: "font", label: "Police du texte", optional: true },
      { key: "boisnote", type: "note", text: "Bois clair naturel : le veinage varie légèrement d'une pièce à l'autre — chaque support est unique." },
    ],
    variants: [
      { id: "support-tel-petit", title: "Petit · 76 × 142 mm", price: 15.90 },
      { id: "support-tel-standard", title: "Standard · 80 × 151 mm", price: 18.90 },
      { id: "support-tel-grand", title: "Grand · 86 × 165 mm", price: 21.90 },
    ],
    descriptionHtml: `<p><strong>Un support de téléphone en bois que vous créez vous-même, découpé et gravé dans notre atelier.</strong> Posé sur un bureau ou une table de nuit, il tient le téléphone incliné, écran visible — et quand le téléphone n'y est pas, c'est votre photo, votre dessin ou votre prénom que l'on voit.</p>
<h3>Vous choisissez tout</h3>
<ul>
<li><strong>La forme :</strong> rectangle arrondi, arche, tête de chat ou oreilles d'ours</li>
<li><strong>La taille :</strong> petit 76 × 142 mm (15,90 €), standard 80 × 151 mm (18,90 €) ou grand 86 × 165 mm (21,90 €)</li>
<li><strong>La gravure :</strong> un texte dans l'écriture de votre choix, un de nos dessins, votre photo ou une lettre fleurie avec un nom — chaque élément gravé + 3 €, et vous le placez où vous voulez sur le support. La première gravure est offerte</li>
<li><strong>Un motif ajouré :</strong> cœurs, pattes, soleil, nid d'abeille, losanges, persienne, fenêtre ou étoiles, découpés dans le bois (+ 5 €) — avec ou sans gravure</li>
<li><strong>Les réglages :</strong> l'inclinaison du téléphone et le passage du câble de recharge</li>
</ul>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> bois clair de 3 mm, découpé et gravé au laser</li>
<li><strong>Montage :</strong> deux pièces qui s'emboîtent, sans colle ni vis</li>
<li><strong>Passage du câble :</strong> une ouverture en bas laisse passer le chargeur — le téléphone peut rester branché</li>
</ul>
<p>Votre support se dessine sous vos yeux pendant que vous le composez, de face et en 3D. Chaque support est découpé et gravé à la commande. Comptez 3 à 5 jours ouvrés de fabrication.</p>`,
  },
  {
    // ===== Support téléphone en bois AJOURÉ (mis en ligne le 21/08/2026).
    // Ici le motif est DÉCOUPÉ, pas gravé : pas de photo, pas de dessin, pas de
    // lettre fleurie possibles sur le panneau. Seule personnalisation : un
    // prénom gravé sur la base (option payante, comme sur les bijoux).
    slug: "support-telephone-bois-ajoure",
    badge: "Nouveau",
    name: "Support téléphone en bois ajouré",
    weight: 160,
    pickup: false,
    letter: true, // expédié à plat en lettre suivie
    cardImage: "/produits/support-ajoure-1.jpg",
    title: "Support téléphone en bois ajouré — feuilles et lierre découpés",
    category: "deco",
    subcategory: "bureau",
    type: "Support téléphone personnalisé",
    tagline: "La dentelle de bois qui tient votre téléphone — et qui dessine son ombre sur le bureau.",
    personalizable: true,
    personalizationLabel: "Prénom gravé sur la base (en option)",
    images: [
      "/produits/support-ajoure-1.jpg",
      "/produits/support-ajoure-2.jpg",
      "/produits/support-ajoure-3.jpg",
    ],
    // Gravure PAYANTE, chiffrée ICI et pas dans l'admin : `engravingPricing` ne
    // fait pas partie des champs surchargeables de catalog.js, donc le supplément
    // tient même si les prix ou les noms d'options sont réécrits dans Gestion.
    // ⛔ Ne pas revenir aux variantes « Sans / Avec gravure » ni à variantContains :
    // il suffisait de renommer une option pour que toute la gravure disparaisse.
    // ⛔ Ne pas remettre de case « Sans / Avec » avec showIfField : elle cachait le
    // champ sans vider sa valeur, un texte saisi puis caché restait facturé.
    engravingPricing: { textKeys: ["prenom"], textExtra: 3 },
    personalizationFields: [
      { key: "note", type: "note", text: "Le motif est découpé dans le bois : il n'est pas modifiable. Seul le prénom, en option, est gravé sur la base — la bande pleine sous le motif. Un prénom court reste net. La gravure coûte 3 € ; laissez le champ vide pour un support sans gravure." },
      { key: "prenom", label: "Le prénom à graver (+3 €)", placeholder: "Ex. Camille", maxLength: 12, optional: true },
      { key: "police", type: "font", label: "Police du prénom", optional: true },
    ],
    // Une seule ligne par finition : la gravure n'est plus une variante (voir
    // engravingPricing). Les identifiants sont CONSERVÉS tels quels (suffixe
    // « -sans » compris) pour ne casser ni les paniers en cours ni l'historique.
    variants: [
      { id: "support-ajoure-simple", title: "Bois naturel", price: 12.90 },
    ],
    descriptionHtml: `<p><strong>Un support de téléphone découpé à jour dans le bois.</strong> Feuilles d'érable, lierre et glands s'entrelacent sous une arche : le motif traverse le panneau de part en part. Posé près d'une fenêtre ou d'une lampe, il projette son dessin en ombre sur le bureau.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Matière :</strong> bois clair, <strong>découpé au laser</strong> — le motif est ajouré, pas gravé</li>
<li><strong>Montage :</strong> deux pièces qui s'emboîtent, sans colle ni vis</li>
<li><strong>Forme :</strong> panneau en arche, base à découpe arrondie</li>
<li><strong>Personnalisation :</strong> un prénom peut être gravé sur la base, en option</li>
</ul>
<p>Bois clair naturel : le veinage varie légèrement d'une pièce à l'autre — chaque support est unique.</p>`,
  },
  {
    // ===== Porte-serviettes de table (mis en ligne le 21/08/2026).
    // Objet DÉCORATIF : le motif est découpé, il n'y a aucune gravure et
    // aucune personnalisation (demande explicite de la gérante).
    // Rangé dans Mariage & Réception (demande de la gérante : les deux
    // porte-serviettes vont dans le mariage, et nulle part ailleurs).
    slug: "porte-serviettes-bois-fleur",
    badge: "Nouveau",
    name: "Porte-serviettes en bois — fleur",
    weight: 220,
    pickup: true, // décor de table : retrait en main propre possible
    letter: true, // trois pièces plates, expédié à plat
    cardImage: "/produits/porte-serviettes-1.jpg",
    title: "Porte-serviettes de table en bois — fleur et arabesques découpées",
    category: "mariage",
    subcategory: "table-deco",
    type: "Porte-serviettes bois",
    tagline: "Le petit détail qui habille une table, même quand il n'y a rien d'autre dessus.",
    personalizable: false,
    images: [
      "/produits/porte-serviettes-1.jpg",
      "/produits/porte-serviettes-2.jpg",
      "/produits/porte-serviettes-3.jpg",
    ],
    variants: [
      { id: "porte-serviettes-fleur", title: "Modèle fleur", price: 11.90 },
    ],
    descriptionHtml: `<p><strong>Un porte-serviettes de table découpé au laser.</strong> Une grande fleur entourée d'arabesques et de feuilles, découpée à jour et posée devant : les serviettes en papier se glissent derrière, bien droites, et le motif reste visible par-dessus.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Usage :</strong> serviettes en papier pliées (les serviettes ne sont pas fournies)</li>
<li><strong>Matière :</strong> bois clair découpé au laser</li>
<li><strong>Montage :</strong> panneau décoré devant, panneau plein derrière, base à encoches — sans colle ni vis</li>
<li><strong>Motif découpé :</strong> pas de gravure, pas de texte</li>
</ul>
<p>Il tient tout seul debout, même vide, et se range à plat.</p>`,
  },
  {
    // ===== Porte-serviettes colombes (mis en ligne le 21/08/2026).
    // Décor de table de mariage. Rangé UNIQUEMENT dans Mariage & Réception
    // (demande de la gérante).
    slug: "porte-serviettes-colombes",
    badge: "Nouveau",
    name: "Porte-serviettes colombes",
    weight: 220,
    pickup: true, // décor de mariage : retrait en main propre possible
    letter: true,
    cardImage: "/produits/porte-serviettes-colombes-1.jpg",
    title: "Porte-serviettes colombes en bois — deux oiseaux et un cœur",
    category: "mariage",
    subcategory: "table-deco",
    type: "Porte-serviettes bois",
    tagline: "Deux colombes qui se font face autour d'un cœur : le décor de table des mariages.",
    personalizable: false,
    images: [
      "/produits/porte-serviettes-colombes-1.jpg",
      "/produits/porte-serviettes-colombes-2.jpg",
      "/produits/porte-serviettes-colombes-3.jpg",
    ],
    variants: [
      { id: "porte-serviettes-colombes", title: "Modèle colombes", price: 14.90 },
    ],
    descriptionHtml: `<p><strong>Deux colombes qui se font face, un cœur entre elles, des fleurs à leurs pieds.</strong> Le motif est découpé au laser dans le bois clair et posé devant les serviettes, sur une base contrastée qui le fait ressortir.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Usage :</strong> serviettes en papier pliées (les serviettes ne sont pas fournies)</li>
<li><strong>Matière :</strong> bois clair découpé au laser, base contrastée</li>
<li><strong>Montage :</strong> motif devant, panneau derrière, base à encoches — sans colle ni vis</li>
<li><strong>Motif découpé :</strong> pas de gravure, pas de texte</li>
</ul>
<p>Sur une table de mariage, il en faut un par table : c'est un décor qui se pose, et qui se garde après la fête.</p>`,
  },
  {
    slug: "porte-stylo-coq-coupe-du-monde",
    worldcup: true,
    badge: "Nouveau",
    name: "Porte-stylo France",
    weight: 200,
    pickup: false,
    letter: true, // expédié à plat en lettre suivie
    hidden: false,
    cardImage: "/produits/porte-stylo-coq-1.jpg",
    subcategory: "bureau",
    category: "deco",
    type: "Porte-stylo bois",
    tagline: "Le porte-stylo en bois aux couleurs des Bleus — coq gaulois, pour les supporters.",
    personalizable: false,
    title: "Porte-stylo France en bois — coq gaulois, aux couleurs des Bleus",
    images: [
      "/produits/porte-stylo-coq-1.jpg",
      "/produits/porte-stylo-coq-2.jpg",
      "/produits/porte-stylo-coq-3.jpg",
    ],
    variants: [
      { id: "porte-stylo-coq-standard", title: "Porte-stylo France", price: 14.90 },
    ],
    descriptionHtml: `<p><strong>Supportez les Bleus avec style.</strong> Ce porte-stylo en bois, découpé au laser, aux couleurs de la France, avec son fier coq gaulois.</p>
<p>Posé sur un bureau, il tient fièrement votre stylo (non inclus). Le cadeau parfait pour tous les supporters.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Motif :</strong> coq gaulois + « FRANCE »</li>
<li><strong>Matière :</strong> bois découpé au laser, finition soignée</li>
<li>Découpé et fini <strong>à la main dans notre atelier français</strong></li>
<li>Livré à plat (montage simple, quelques secondes)</li>
</ul>`,
  },
  {
    slug: "porte-stylo-portugal-coupe-du-monde",
    worldcup: true,
    badge: "Nouveau",
    name: "Porte-stylo Portugal",
    weight: 200,
    pickup: false,
    letter: true,
    hidden: false,
    cardImage: "/produits/porte-stylo-portugal-1.jpg",
    subcategory: "bureau",
    category: "deco",
    type: "Porte-stylo bois",
    tagline: "Le porte-stylo en bois aux couleurs du Portugal — « A paixão que nos une ».",
    personalizable: false,
    title: "Porte-stylo Portugal en bois — aux couleurs du Portugal",
    images: [
      "/produits/porte-stylo-portugal-1.jpg",
      "/produits/porte-stylo-portugal-2.jpg",
    ],
    variants: [
      { id: "porte-stylo-portugal-standard", title: "Porte-stylo Portugal", price: 14.90 },
    ],
    descriptionHtml: `<p><strong>Força Portugal !</strong> Ce porte-stylo en bois, découpé au laser, aux couleurs du Portugal — « A paixão que nos une ».</p>
<p>Posé sur un bureau, il tient fièrement votre stylo (non inclus). Le cadeau parfait pour tous les supporters lusitaniens.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Motif :</strong> blason + « PORTUGAL »</li>
<li><strong>Matière :</strong> bois découpé au laser, finition soignée</li>
<li>Découpé et fini <strong>à la main dans notre atelier français</strong></li>
<li>Livré à plat (montage simple, quelques secondes)</li>
</ul>`,
  },
  {
    slug: "porte-stylo-argentine-coupe-du-monde",
    worldcup: true,
    badge: "Nouveau",
    name: "Porte-stylo Argentine",
    weight: 200,
    pickup: false,
    letter: true,
    hidden: false,
    cardImage: "/produits/porte-stylo-argentine-1.jpg",
    subcategory: "bureau",
    category: "deco",
    type: "Porte-stylo bois",
    tagline: "Le porte-stylo en bois aux couleurs de l'Argentine — « Pasión por el fútbol ».",
    personalizable: false,
    title: "Porte-stylo Argentine en bois — aux couleurs de l'Albiceleste",
    images: [
      "/produits/porte-stylo-argentine-1.jpg",
      "/produits/porte-stylo-argentine-2.jpg",
    ],
    variants: [
      { id: "porte-stylo-argentine-standard", title: "Porte-stylo Argentine", price: 14.90 },
    ],
    descriptionHtml: `<p><strong>Vamos Argentina !</strong> Ce porte-stylo en bois, découpé au laser, aux couleurs de l'Albiceleste — « Pasión por el fútbol ».</p>
<p>Posé sur un bureau, il tient fièrement votre stylo (non inclus). Le cadeau parfait pour tous les supporters argentins.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Motif :</strong> blason + « ARGENTINE »</li>
<li><strong>Matière :</strong> bois découpé au laser, finition soignée</li>
<li>Découpé et fini <strong>à la main dans notre atelier français</strong></li>
<li>Livré à plat (montage simple, quelques secondes)</li>
</ul>`,
  },
  {
    slug: "porte-stylo-espagne-coupe-du-monde",
    worldcup: true,
    badge: "Nouveau",
    name: "Porte-stylo Espagne",
    weight: 200,
    pickup: false,
    letter: true,
    hidden: false,
    cardImage: "/produits/porte-stylo-espagne-1.jpg",
    subcategory: "bureau",
    category: "deco",
    type: "Porte-stylo bois",
    tagline: "Le porte-stylo en bois aux couleurs de l'Espagne — « El sueño de una nación ».",
    personalizable: false,
    title: "Porte-stylo Espagne en bois — aux couleurs de la Roja",
    images: [
      "/produits/porte-stylo-espagne-1.jpg",
      "/produits/porte-stylo-espagne-2.jpg",
    ],
    variants: [
      { id: "porte-stylo-espagne-standard", title: "Porte-stylo Espagne", price: 14.90 },
    ],
    descriptionHtml: `<p><strong>¡Vamos España !</strong> Ce porte-stylo en bois, découpé au laser, aux couleurs de la Roja — « El sueño de una nación ».</p>
<p>Posé sur un bureau, il tient fièrement votre stylo (non inclus). Le cadeau parfait pour tous les supporters espagnols.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Motif :</strong> blason + « ESPAGNE »</li>
<li><strong>Matière :</strong> bois découpé au laser, finition soignée</li>
<li>Découpé et fini <strong>à la main dans notre atelier français</strong></li>
<li>Livré à plat (montage simple, quelques secondes)</li>
</ul>`,
  },
  // ------------------- GOBELET ISOTHERME 40 oz — ÉDITION LIMITÉE (en ligne le 05/11/2026) -----------
  // Maquette validée « parcours guidé » (03/10/2026) + exemples gravés (05/11/2026) + « Mets en ligne »
  // du 05/11/2026. 47,90 € NET (pas de prix barré), livraison en plus (colis, catégorie « cadeaux » :
  // PAS le tarif des verres fragiles). 1 élément compris (le centre), chaque élément en plus +3 €
  // (src/lib/gobeletParcours.js, même calcul fiche + paiement). Rangé dans l'univers « Verres, Carafes &
  // Gobelet » (src/lib/univers.js). Stock par couleur dans Gestion SEULEMENT (jamais montré aux clientes) :
  // crème 1 · rose 2 · bleu marine 2 · blanc 3 au 05/11 ; une couleur à 0 = « Épuisé ».
  {
    slug: "gobelet-isotherme-40oz",
    badge: "Édition limitée",
    name: "Gobelet isotherme 40 oz",
    weight: 700, // gobelet acier double paroi + accessoires (emballé) → colis (gérant, 08/12/2026 : « c'est plus d'un kilo », poids exact à confirmer)
    portDomicileMini: 12.9, // gros colis Colissimo 1 à 2 kg (11,19 € La Poste 2026) + frais Stripe : jamais moins de 12,90 € à domicile (gérant, 08/12/2026)
    pickup: false,
    letter: false,
    category: "cadeaux", // le port reste celui d'un colis au poids (pas la grille des verres)
    categorieAffichee: "verres", // rangé et affiché dans « Verres & Carafes & Gobelets »
    type: "Gobelet à graver",
    tagline: "Grand gobelet isotherme 40 oz (1,1 L) avec anse et paille, qui garde vos boissons chaudes ou froides pendant des heures — gravé à votre prénom, à votre dessin ou à votre photo. Édition limitée.",
    personalizable: true,
    personalizationLabel: "Gravure personnalisée (dessin, texte, photo ou logo)",
    noEngravePreview: true,
    // Parcours guidé (GobeletParcours.jsx) : remplace l'ancien configurateur (4 motifs inclus, +2,90 €).
    gobeletParcours: {
      inclus: 1,
      extra: 3,
      extraPhoto: 6, // une photo en plus : +6 € (gérant, 05/11/2026)
      imagePhoto: "/produits/gobelet/ex5-creme-photo-meilleur-ami.jpg",
      alphabet: "/produits/alphabet-fleuri.jpg",
      // Un fichier par dessin (01.webp … 74.webp) : la cliente touche le dessin pour le choisir. 1–36 découpés dans les images
      // d'origine SANS numéro données par le gérant le 05/11 (tools/maquettes/gobelet-decoupe-origines.py) ; 37–74 = découpe
      // des planches à petits numéros dans les coins, à refaire dès qu'il redonne leurs images d'origine.
      dessinUnite: "/produits/gobelet/dessins/",
      dessins: [
        { src: "/produits/gobelet/planche-dessins-01.jpg", nums: "1–10", legende: "Fleurs & papillons" },
        { src: "/produits/gobelet/planche-dessins-02.jpg", nums: "11–27", legende: "Roses" },
        { src: "/produits/gobelet/planche-dessins-03.jpg", nums: "28–36", legende: "Volutes & arabesques" },
        { src: "/produits/gobelet/planche-dessins-04.jpg", nums: "37–45", legende: "Cœurs & tiges fleuries" },
        { src: "/produits/gobelet/planche-dessins-05.jpg", nums: "46–51", legende: "Fées & clé de sol" },
        { src: "/produits/gobelet/planche-dessins-06.jpg", nums: "52–55", legende: "Fée & coins fleuris" },
        { src: "/produits/gobelet/planche-dessins-07.jpg", nums: "56–58", legende: "Cœurs de couple (prénoms)" },
        { src: "/produits/gobelet/planche-dessins-08.jpg", nums: "59–64", legende: "Cœur prénom, plumes, colibri" },
        { src: "/produits/gobelet/planche-dessins-09.jpg", nums: "65–70", legende: "Animaux & oiseaux" },
        { src: "/produits/gobelet/planche-dessins-10.jpg", nums: "71–74", legende: "Colibri, fée, musique" },
      ],
      cadres: [
        { src: "/produits/gobelet/planche-cadres-01.jpg", nums: "75–79", legende: "Cadres fleuris" },
        { src: "/produits/gobelet/planche-cadres-02.jpg", nums: "80–81", legende: "Banderoles fleuries" },
        { src: "/produits/gobelet/planche-cadres-03.jpg", nums: "82–91", legende: "Banderoles" },
        { src: "/produits/gobelet/planche-cadres-04.jpg", nums: "92–95", legende: "Cadres classiques" },
        { src: "/produits/gobelet/planche-cadres-05.jpg", nums: "96, 98, 100, 101", legende: "Filets" },
        { src: "/produits/gobelet/planche-cadres-06.jpg", nums: "102", legende: "Volute" },
      ],
    },
    // Clés lues par l'atelier (consignesGravure) et le panier ; tout est rempli par le parcours guidé.
    personalizationFields: [
      { key: "mode", type: "select", label: "1er élément (compris)", optional: true, options: [
        { value: "dessin", label: "Un dessin" }, { value: "cadre", label: "Un cadre ou une banderole + nom" }, { value: "lettre", label: "Une lettre fleurie + nom" },
        { value: "texte", label: "Mon texte" }, { value: "photo", label: "Ma photo ou mon logo" } ] },
      { key: "cote", type: "select", label: "1er élément : côté", optional: true, options: [
        { value: "face", label: "Face (devant)" }, { value: "gauche", label: "Côté gauche" }, { value: "droite", label: "Côté droit" }, { value: "tour", label: "Tout autour" } ] },
      { key: "place", type: "select", label: "1er élément : place", optional: true, options: [
        { value: "milieu", label: "Au milieu" }, { value: "haut", label: "En haut" }, { value: "bas", label: "En bas" }, { value: "gauche", label: "À gauche" }, { value: "droite", label: "À droite" } ] },
      { key: "dessin", label: "Dessin (n°)", optional: true },
      { key: "cadre", label: "Cadre ou banderole (n°)", optional: true },
      { key: "lettre", label: "Lettre fleurie", optional: true, maxLength: 1 },
      { key: "nom", label: "Nom dans le cadre / la lettre", optional: true, maxLength: 30 },
      { key: "texte", label: "Texte", optional: true, maxLength: 30 },
      { key: "photo", type: "photo", label: "Photo ou logo", optional: true },
      { key: "texteSousPhoto", label: "Texte sous la photo", optional: true, maxLength: 30 },
      { key: "police", type: "font", label: "Écriture", optional: true },
      { key: "autour", type: "textarea", label: "Éléments en plus", optional: true },
    ],
    title: "Gobelet isotherme gravé 40 oz, chaud et froid : prénom, dessin ou photo",
    // Galerie initiale = coloris Crème (variante par défaut). Chaque coloris a sa propre galerie :
    // son exemple gravé, vierge, gravé fournisseur, accessoires, puis les autres exemples.
    images: ["/produits/gobelet/ex1-creme-papillon-camille.jpg", "/produits/gobelet-creme-vierge.jpg", "/produits/gobelet-creme-grave.jpg", "/produits/gobelet-creme-accessoires.jpg", "/produits/gobelet/ex2-marine-cheval-paul.jpg", "/produits/gobelet/ex3-rose-rose-lea.jpg", "/produits/gobelet/ex4-blanc-colibri-ines.jpg", "/produits/gobelet/ex5-creme-photo-meilleur-ami.jpg", "/produits/gobelet/ex6-marine-texte-super-papy.jpg", "/produits/gobelet/ex7-rose-photo-couple.jpg", "/produits/gobelet/ex8-blanc-photo-maman.jpg", "/produits/gobelet/ex9-marine-plusieurs-images.jpg"],
    variants: [
      { id: "gobelet-40oz-creme", title: "Crème", price: 47.90, image: "/produits/gobelet-creme-vierge.jpg",
        gallery: ["/produits/gobelet/ex1-creme-papillon-camille.jpg", "/produits/gobelet-creme-vierge.jpg", "/produits/gobelet-creme-grave.jpg", "/produits/gobelet-creme-accessoires.jpg", "/produits/gobelet/ex2-marine-cheval-paul.jpg", "/produits/gobelet/ex3-rose-rose-lea.jpg", "/produits/gobelet/ex4-blanc-colibri-ines.jpg", "/produits/gobelet/ex5-creme-photo-meilleur-ami.jpg", "/produits/gobelet/ex6-marine-texte-super-papy.jpg", "/produits/gobelet/ex7-rose-photo-couple.jpg", "/produits/gobelet/ex8-blanc-photo-maman.jpg", "/produits/gobelet/ex9-marine-plusieurs-images.jpg"] },
      { id: "gobelet-40oz-blanc", title: "Blanc", price: 47.90, image: "/produits/gobelet-blanc-vierge.jpg",
        gallery: ["/produits/gobelet/ex4-blanc-colibri-ines.jpg", "/produits/gobelet-blanc-vierge.jpg", "/produits/gobelet-blanc-grave.jpg", "/produits/gobelet-blanc-accessoires.jpg", "/produits/gobelet/ex1-creme-papillon-camille.jpg", "/produits/gobelet/ex2-marine-cheval-paul.jpg", "/produits/gobelet/ex3-rose-rose-lea.jpg", "/produits/gobelet/ex5-creme-photo-meilleur-ami.jpg", "/produits/gobelet/ex6-marine-texte-super-papy.jpg", "/produits/gobelet/ex7-rose-photo-couple.jpg", "/produits/gobelet/ex8-blanc-photo-maman.jpg", "/produits/gobelet/ex9-marine-plusieurs-images.jpg"] },
      { id: "gobelet-40oz-marine", title: "Bleu marine", price: 47.90, image: "/produits/gobelet-marine-vierge.jpg",
        gallery: ["/produits/gobelet/ex2-marine-cheval-paul.jpg", "/produits/gobelet-marine-vierge.jpg", "/produits/gobelet-marine-grave.jpg", "/produits/gobelet-marine-accessoires.jpg", "/produits/gobelet/ex1-creme-papillon-camille.jpg", "/produits/gobelet/ex3-rose-rose-lea.jpg", "/produits/gobelet/ex4-blanc-colibri-ines.jpg", "/produits/gobelet/ex5-creme-photo-meilleur-ami.jpg", "/produits/gobelet/ex6-marine-texte-super-papy.jpg", "/produits/gobelet/ex7-rose-photo-couple.jpg", "/produits/gobelet/ex8-blanc-photo-maman.jpg", "/produits/gobelet/ex9-marine-plusieurs-images.jpg"] },
      { id: "gobelet-40oz-rose", title: "Rose", price: 47.90, image: "/produits/gobelet-rose-vierge.jpg",
        gallery: ["/produits/gobelet/ex3-rose-rose-lea.jpg", "/produits/gobelet-rose-vierge.jpg", "/produits/gobelet-rose-grave.jpg", "/produits/gobelet-rose-accessoires.jpg", "/produits/gobelet/ex1-creme-papillon-camille.jpg", "/produits/gobelet/ex2-marine-cheval-paul.jpg", "/produits/gobelet/ex4-blanc-colibri-ines.jpg", "/produits/gobelet/ex5-creme-photo-meilleur-ami.jpg", "/produits/gobelet/ex6-marine-texte-super-papy.jpg", "/produits/gobelet/ex7-rose-photo-couple.jpg", "/produits/gobelet/ex8-blanc-photo-maman.jpg", "/produits/gobelet/ex9-marine-plusieurs-images.jpg"] },
    ],
    descriptionHtml: `<p><strong>Un grand gobelet isotherme 40 oz (1,1 L), gravé à votre façon — édition limitée.</strong> En acier inoxydable double paroi, avec anse et paille, il garde vos boissons <strong>chaudes ou froides pendant des heures</strong> et se glisse dans le porte-gobelet de la voiture.</p>
<h3>Votre gravure</h3>
<ul>
<li><strong>Composez-le vous-même</strong>, en le voyant gravé en direct : un de nos 74 dessins numérotés, un cadre ou une banderole et son prénom, une lettre fleurie et son prénom, votre texte, votre photo / votre logo, ou un texte tout autour — sur la face et les deux côtés</li>
<li><strong>La 1re gravure est comprise dans le prix</strong> ; chaque élément en plus <strong>+3 €</strong> (un cadre et son prénom, ou une lettre et son prénom, comptent pour deux), une photo en plus +6 €</li>
<li>La gravure prend la couleur de la bande du haut : <strong>dorée</strong> sur le crème et le rose, <strong>irisée</strong> sur le bleu marine et le blanc</li>
<li>Plusieurs images, photos ou logos ? Nous préparons la mise en page et vous envoyons un aperçu à valider avant la gravure</li>
</ul>
<h3>Détails</h3>
<ul>
<li><strong>Édition limitée</strong> — série gravée à la main, en quantité limitée</li>
<li><strong>Coloris :</strong> Crème, Blanc, Bleu marine, Rose</li>
<li>Couvercle avec paille réutilisable + goupillon inclus</li>
<li>Gravé à la commande, dans notre atelier en France</li>
</ul>`,
  },
  // --------------------------- NAISSANCE -------------------------------------
  // Plaque de naissance en bois gravé : UN produit, 2 modèles (Fille / Garçon)
  // via des variantes-à-image (la photo change selon le modèle choisi). Carte
  // « moitié-moitié » via cardImage. Personnalisation : prénom + infos bébé + photo.
  {
    // ===== Cartes étapes bébé « têtes d'animaux » (mis en ligne le 21/08/2026).
    // PRODUIT DISTINCT du lot girafe (demande explicite de la gérante : ne pas
    // mélanger les deux). Lot complet, aucune personnalisation. Prix 15,90 €.
    slug: "cartes-etapes-bebe-animaux",
    badge: "Nouveau",
    name: "Cartes étapes bébé — têtes d'animaux",
    weight: 350,          // 12 pièces de bois + emballage plat
    pickup: false,
    letter: false,        // colis
    cardImage: "/produits/cartes-etapes-animaux-1.jpg",
    title: "Cartes étapes bébé têtes d'animaux en bois — lot de 12 (1 à 12 mois)",
    category: "naissance",
    type: "Souvenir de naissance",
    tagline: "Un ours, un renard, un faon — et les douze premiers mois de bébé en photo.",
    personalizable: false,
    images: [
      "/produits/cartes-etapes-animaux-1.jpg",
      "/produits/cartes-etapes-animaux-2.jpg",
    ],
    variants: [
      { id: "cartes-etapes-animaux-lot12", title: "Lot de 12 cartes (1 à 12 mois)", price: 15.90 },
    ],
    descriptionHtml: `<p><strong>Douze têtes d'animaux découpées dans le bois, une par mois.</strong> Un ours, un renard et un faon se relaient au fil de l'année : ours pour les mois 1, 4, 7 et 10, renard pour 2, 5, 8 et 11, faon pour 3, 6, 9 et 12. Les chiffres et le mot « mois » sont des pièces noires découpées et posées en relief sur le bois clair, avec un petit cœur.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Le lot :</strong> 12 pièces, une par mois (1 à 12 mois)</li>
<li><strong>Trois animaux :</strong> ours, renard et faon, qui alternent tout au long de l'année</li>
<li><strong>Matière :</strong> bois clair découpé au laser, chiffres et oreilles en relief noir</li>
<li><strong>Usage :</strong> accessoire photo des premiers mois, puis décoration de la chambre</li>
</ul>
<p>On pose la tête du mois à côté de bébé pour la photo, et l'on obtient une série de souvenirs que l'on regarde encore des années après. Le veinage du bois varie légèrement d'une pièce à l'autre.</p>`,
  },
  {
    // ===== Cartes étapes bébé — lot de 12 (mis en ligne le 21/08/2026).
    // Lot COMPLET, aucune personnalisation (demande de la gérante). Prix 29,90 €
    // fixé après étude du marché français (lots simples 23-28 €, Atelier Wagram
    // 31,90 €, Artesama 34,90 € pour 16 disques dont 1 au prénom) : la girafe en
    // relief rapportée justifie le haut de la fourchette des lots non personnalisés.
    slug: "cartes-etapes-bebe-girafe",
    badge: "Nouveau",
    name: "Cartes étapes bébé — lot de 12",
    weight: 400,          // 12 disques de bois + emballage plat
    pickup: false,
    letter: false,        // colis (le lot est épais)
    cardImage: "/produits/cartes-etapes-bebe-1.jpg",
    title: "Cartes étapes bébé en bois gravé — lot de 12, girafe (1 à 12 mois)",
    category: "naissance",
    type: "Souvenir de naissance",
    tagline: "Chaque mois, une photo, un disque — les douze premiers mois de bébé gardés dans le bois.",
    personalizable: false,
    images: [
      "/produits/cartes-etapes-bebe-1.jpg",
      "/produits/cartes-etapes-bebe-2.jpg",
      "/produits/cartes-etapes-bebe-3.jpg",
      "/produits/cartes-etapes-bebe-4.jpg",
    ],
    variants: [
      { id: "cartes-etapes-bebe-lot12", title: "Lot de 12 cartes (1 à 12 mois)", price: 29.90 },
    ],
    descriptionHtml: `<p><strong>Le lot complet des 12 premiers mois, découpé et gravé dans le bois.</strong> Chaque disque porte le mois — de « 1 mois » à « 12 mois » — entouré d'une couronne de feuillage, avec une petite girafe posée sur le côté. Posé à côté de bébé sur la photo du mois, il donne cette série de souvenirs que l'on regarde encore des années après.</p>
<h3>Caractéristiques</h3>
<ul>
<li><strong>Le lot :</strong> 12 disques, un par mois (1 à 12 mois)</li>
<li><strong>Matière :</strong> bois clair, découpé et gravé au laser</li>
<li><strong>Motif :</strong> girafe en relief et couronne de feuillage — texte en français</li>
<li><strong>Usage :</strong> accessoire photo des premiers mois, puis décoration de la chambre</li>
</ul>
<p>Un cadeau de naissance qui accompagne toute la première année. Le veinage du bois varie légèrement d'une pièce à l'autre — chaque lot est unique.</p>`,
  },
  {
    slug: "plaque-de-naissance",
    name: "Plaque de naissance",
    heading: "Plaque de naissance personnalisée", // titre court sur la fiche (comme la maquette)
    genderPick: true, // sélecteur de modèle en pilules Fille/Garçon (rose/bleu)
    badge: "Nouveau",
    weight: 250, // plaque bois + chevalet + emballage
    pickup: false,
    letter: false, // colis (rigide)
    category: "naissance",
    type: "Souvenir de naissance",
    tagline: "Une plaque de naissance en bois gravé, personnalisée aux informations de bébé — modèle fille ou garçon.",
    cardImage: "/produits/plaque-naissance-duo.jpg", // carte « moitié-moitié » Fille/Garçon
    personalizable: true,
    personalizationLabel: "Prénom + date, poids, heure, taille (+ photo en option)",
    // Prénom et date inclus (obligatoires) ; chaque mesure en plus +3 €, la photo +8 €.
    engravingPricing: { textKeys: ["poids", "heure", "taille"], textExtra: 3, photoKey: "photo", photoSurcharge: 8 },
    personalizationFields: [
      { key: "prenom", label: "Prénom du bébé", placeholder: "Ex : Marius", maxLength: 14 },
      { key: "date", label: "Date de naissance", placeholder: "Ex : 12 mars 2026", maxLength: 22 },
      { key: "poids", label: "Poids (+3 €)", placeholder: "Ex : 3 kg 400", maxLength: 12, optional: true },
      { key: "heure", label: "Heure de naissance (+3 €)", placeholder: "Ex : 8 h 43", maxLength: 10, optional: true },
      { key: "taille", label: "Taille (+3 €)", placeholder: "Ex : 52 cm", maxLength: 10, optional: true },
      { key: "police", type: "font", label: "Style d'écriture du prénom", optional: true },
      { key: "photo", type: "photo", label: "Photo du bébé à graver (+8 €)", optional: true, text: "Facultatif : la photo est gravée discrètement sur le bois, à côté du prénom. Photo nette et bien éclairée." },
      { key: "note-grav", type: "note", text: "La plaque est fabriquée à la commande et gravée au laser en France. Livrée avec son chevalet." },
    ],
    title: "Plaque de naissance personnalisée en bois — prénom, date, poids, taille",
    // Photos : d'abord le garçon (modèle par défaut, montre des exemples remplis),
    // puis la fille (les photos fille sont sur plaque vierge).
    images: [
      "/produits/plaque-naissance-garcon-1.jpg",
      "/produits/plaque-naissance-garcon-2.jpg",
      "/produits/plaque-naissance-garcon-3.jpg",
      "/produits/plaque-naissance-garcon-4.jpg",
      "/produits/plaque-naissance-fille-1.jpg",
      "/produits/plaque-naissance-fille-2.jpg",
      "/produits/plaque-naissance-fille-3.jpg",
      "/produits/plaque-naissance-fille-4.jpg",
    ],
    // Les 2 modèles = variantes avec LEUR PROPRE galerie : quand on choisit Garçon
    // on ne voit que les photos garçon, et pareil pour Fille (comme la maquette).
    // Garçon en premier (par défaut) car ses photos montrent la plaque remplie.
    variants: [
      {
        id: "plaque-naissance-garcon", title: "Modèle Garçon (rond)", price: 14.90,
        image: "/produits/plaque-naissance-garcon-1.jpg",
        gallery: [
          "/produits/plaque-naissance-garcon-1.jpg",
          "/produits/plaque-naissance-garcon-2.jpg",
          "/produits/plaque-naissance-garcon-3.jpg",
          "/produits/plaque-naissance-garcon-4.jpg",
        ],
      },
      {
        id: "plaque-naissance-fille", title: "Modèle Fille (ovale)", price: 14.90,
        image: "/produits/plaque-naissance-fille-1.jpg",
        gallery: [
          "/produits/plaque-naissance-fille-1.jpg",
          "/produits/plaque-naissance-fille-2.jpg",
          "/produits/plaque-naissance-fille-3.jpg",
          "/produits/plaque-naissance-fille-4.jpg",
        ],
      },
    ],
    descriptionHtml: `<p><strong>La plaque de naissance en bois gravé, à personnaliser.</strong> Un souvenir tendre et intemporel pour célébrer l'arrivée de bébé, gravé au laser dans notre atelier en France.</p>
<p>Choisissez le <strong>modèle fille</strong> (cadre ovale festonné) ou le <strong>modèle garçon</strong> (couronne en corde), puis personnalisez-le avec le <strong>prénom</strong>, la <strong>date de naissance</strong>, le <strong>poids</strong>, l'<strong>heure</strong> et la <strong>taille</strong>. Vous pouvez aussi, si vous le souhaitez, ajouter la <strong>photo du bébé</strong> gravée sur le bois.</p>
<h3>Caractéristiques</h3>
<ul>
<li>Bois de tilleul, découpé et gravé au laser</li>
<li>Livrée avec son chevalet (à poser sur un meuble)</li>
<li>Fabriquée à la commande, personnalisée</li>
<li>Idéale comme cadeau de naissance ou de baptême</li>
</ul>`,
  },
  // Modèle NEUTRE « mains en cœur » (fille ou garçon) : prénom + date.
  {
    slug: "plaque-de-naissance-coeur",
    name: "Plaque de naissance cœur — porte-bracelet",
    heading: "Plaque de naissance cœur — porte-bracelet",
    badge: "Nouveau",
    weight: 250,
    pickup: false,
    letter: false,
    category: "naissance",
    type: "Support bracelet de naissance",
    tagline: "Une plaque ronde « mains en cœur », gravée au prénom et à la date de bébé — avec un emplacement pour glisser son bracelet de naissance de la maternité.",
    personalizable: true,
    personalizationLabel: "Prénom + date de naissance",
    personalizationFields: [
      { key: "prenom", label: "Prénom du bébé", placeholder: "Ex : Juline", maxLength: 14 },
      { key: "genre", type: "select", label: "Bébé est…", optional: true, options: [
        { value: "nee", label: "Une fille (Née le…)" },
        { value: "ne", label: "Un garçon (Né le…)" },
      ] },
      { key: "date", label: "Date de naissance", placeholder: "Ex : 15 mai 2026", maxLength: 22 },
      { key: "police", type: "font", label: "Style d'écriture du prénom", optional: true },
      { key: "note-grav", type: "note", text: "Le dessin « mains en cœur » est déjà gravé. Nous ajoutons le prénom en haut et « Né(e) le … » en bas. Fabriquée à la commande, gravée au laser en France, livrée avec son chevalet." },
    ],
    title: "Plaque de naissance mains en cœur — support bracelet de naissance personnalisé",
    images: [
      "/produits/plaque-naissance-coeur-1.jpg",
      "/produits/plaque-naissance-coeur-2.jpg",
      "/produits/plaque-naissance-coeur-3.jpg",
      "/produits/plaque-naissance-coeur-4.jpg",
    ],
    variants: [
      { id: "plaque-naissance-coeur", title: "Plaque ronde — mains en cœur", price: 11.90 },
    ],
    descriptionHtml: `<p><strong>La plaque de naissance « mains en cœur », à personnaliser.</strong> Deux mains — celle d'un parent et celle de bébé — forment un cœur, gravées au laser dans notre atelier en France.</p>
<p>Nous ajoutons le <strong>prénom</strong> de bébé en haut et sa <strong>date de naissance</strong> en bas (« Né le… » ou « Née le… »). Un souvenir tendre et neutre, qui convient aux petites filles comme aux petits garçons.</p>
<p><strong>Un emplacement pour le bracelet de naissance.</strong> Deux petites fentes, au poignet du bébé, permettent de <strong>glisser le bracelet de la maternité</strong> — ce tout premier bracelet remis à la naissance. Il est ainsi mis en valeur et conservé sans être abîmé.</p>
<h3>Caractéristiques</h3>
<ul>
<li>Plaque ronde en bois de tilleul, découpée et gravée au laser</li>
<li>Emplacement (2 fentes) pour glisser le bracelet de naissance de la maternité</li>
<li>Livrée avec son chevalet</li>
<li>Fabriquée à la commande, personnalisée</li>
<li>Idéale comme cadeau de naissance ou de baptême</li>
</ul>`,
  },
];

// ---------------------------------------------------------------------------
// VERRE TUMBLER EN CRISTAL (28/10/2026, gérant : « dans le même verre les deux options, comme le
// verre de vin… tu peux mettre en ligne ») : 37 cl (Metro Montese AAA0046319226) et grand 39 cl
// (Montese High Tumbler AAA0046319222). Même gravure que la flûte (40 modèles, lettre fleurie,
// texte, photo ou logo) : la fiche reprend son parcours, ses modèles et ses zones de texte, pour
// rester identique si on les modifie. Galeries = images d'exemple faites avec l'aperçu du site
// (étiquette « Exemple ») + la photo du verre vierge.
{
  const flute = products.find((p) => p.slug === "flute-a-champagne-gravee");
  // Les 35 modèles numérotés de la flûte, sans les 5 « gravures en photo » (n° 36–40 : des photos
  // de flûtes gravées, qui n'ont pas de sens sur un autre verre).
  const PARCOURS_VERRE = {
    ...flute.parcoursGuide,
    titre: "Personnalisez votre verre", objet: "verre", objetArticle: "le verre",
    groupes: flute.parcoursGuide.groupes.filter((g) => g.key !== "photos"),
    modelesPhoto: [],
  };
  const E37 = { box: { top: 0.13, left: 0.24, width: 0.52, height: 0.44 }, widthMm: 70, maxWidthFrac: 0.34, minWidthFrac: 0.08 };
  const E39 = { box: { top: 0.11, left: 0.31, width: 0.38, height: 0.44 }, widthMm: 55, maxWidthFrac: 0.30, minWidthFrac: 0.07 };
  const G37 = ["/produits/verre_tumbler_37_ex_maries.jpg", "/produits/verre_tumbler_37_ex_photo.jpg", "/produits/verre_tumbler_37_ex_fee.jpg", "/produits/verre_tumbler_37_ambiance.jpg", "/produits/verre_tumbler_37_whisky.jpg", "/produits/verre_tumbler_37_lot6.jpg", "/produits/verre_tumbler_37_vierge.jpg"];
  const G39 = ["/produits/verre_tumbler_39_ex_photo.jpg", "/produits/verre_tumbler_39_ex_maries.jpg", "/produits/verre_tumbler_39_ex_texte.jpg", "/produits/verre_tumbler_39_ex_colombes.jpg", "/produits/verre_tumbler_39_vierge.jpg"];
  // Verre à cocktail : même parcours que le verre à whisky (face / fond / les deux, date, décor)
  // avec, en plus, les modèles et la lettre fleurie de la flûte (28/10/2026).
  const cocktail = products.find((p) => p.slug === "verre-a-cocktail-grave");
  const whisky = products.find((p) => p.slug === "verre-a-whisky-grave");
  Object.assign(cocktail, {
    styleImages: flute.styleImages,
    styleTextZone: flute.styleTextZone,
    parcoursGuide: {
      ...PARCOURS_VERRE,
      titre: "Personnalisez votre verre à cocktail",
      modes: ["modele", "lettre", "texte", "photo"],
      modesTextes: { texte: { sous: "Un prénom, une date, un petit message — dans l'écriture de votre choix, avec un décor autour si vous voulez. Sans photo." } },
      imagePhoto: "/produits/verre_a_cocktail_exemple_logo.jpg",
      emplacement: {
        ...whisky.parcoursGuide.emplacement,
        options: [
          { value: "face", titre: "Sur la face avant", sous: "La gravure classique, visible de face.", image: "/produits/verre_a_cocktail_vierge.jpg", resume: "Face avant" },
          { value: "fond", titre: "Au fond du verre", sous: "Vue de dessus, à travers le verre : se découvre en buvant.", image: "/produits/verre_a_cocktail_fond_vierge.jpg", resume: "Au fond du verre" },
          { value: "deux", titre: "Les deux : face + fond", sous: "Une gravure sur la face, une autre au fond.", image: "/produits/verre_a_cocktail_fond_exemple.jpg", prix: 7, resume: "Face avant + fond du verre (+7 €)" },
        ],
      },
      dateKey: "texte2", dateMax: 30, texteMax: 30,
      decors: whisky.parcoursGuide.decors,
      guidePhoto: whisky.parcoursGuide.guidePhoto,
    },
  });

  products.splice(products.indexOf(flute) + 1, 0, {
    ...flute,
    slug: "verre-tumbler-cristal-grave",
    badge: "Nouveau",
    lockImages: true, // galerie pilotée par le code
    name: "Verre tumbler en cristal gravé",
    title: "Verre tumbler en cristal gravé — modèle, lettre fleurie, prénom ou photo",
    type: "Verre en cristal gravé",
    subcategory: "whisky",
    tagline: "Un verre sans pied en cristal, en 37 cl ou en grand 39 cl, gravé à votre façon : un modèle, une lettre fleurie, votre texte, votre photo ou votre logo.",
    weight: 600,
    photoContain: false,
    cardImage: "/produits/verre_tumbler_37_ex_maries.jpg",
    images: G37,
    engraveImage: "/produits/verre_tumbler_37_vierge.jpg",
    engrave: E37,
    parcoursGuide: PARCOURS_VERRE,
    personalizationFields: flute.personalizationFields.filter((f) => f.key !== "gravureExemple"),
    tailles: {
      label: "Taille du verre",
      options: [
        { id: "37", title: "37 cl", sub: "tumbler évasé, Ø 8,5 × H 10 cm", image: "/produits/verre_tumbler_37_vierge.jpg", gallery: G37, engraveImage: "/produits/verre_tumbler_37_vierge.jpg", engrave: E37 },
        { id: "39", title: "39 cl", sub: "grand tumbler, Ø 7 × H 14,4 cm", image: "/produits/verre_tumbler_39_vierge.jpg", gallery: G39, engraveImage: "/produits/verre_tumbler_39_vierge.jpg", engrave: E39 },
      ],
    },
    variants: [
      { id: "verre-tumbler-1", title: "À l'unité", price: 19.90, weight: 600, taille: "37" },
      { id: "verre-tumbler-2", title: "Lot de 2", price: 37.90, weight: 1100, taille: "37" },
      { id: "verre-tumbler-4", title: "Lot de 4", price: 71.90, weight: 2000, taille: "37" },
      { id: "verre-tumbler-39-1", title: "À l'unité", price: 21.90, // 01/12/2026 gérant : « 21,90 » (avant 19,90)
        weight: 650, taille: "39" },
      { id: "verre-tumbler-39-2", title: "Lot de 2", price: 41.90, /* 01/12 règle des lots du gérant = taux du verre à whisky 30 cl */ weight: 1200, taille: "39" },
      { id: "verre-tumbler-39-4", title: "Lot de 4", price: 78.90, weight: 2200, taille: "39" },
    ],
    descriptionHtml: `<div class="pd2"><p class="pd2-lead"><strong>Un verre en cristal sans pied, gravé à votre façon dans notre atelier.</strong></p><p class="pd2-occ">Pour le whisky, un cocktail, l’eau ou le vin. Idéal pour un mariage, un anniversaire, la Fête des pères ou un cadeau d’entreprise.</p><h3>Deux tailles</h3><div class="pd2-sizes"><div class="pd2-size"><b>37 cl</b><span>tumbler évasé en cristal sans plomb, Ø 8,5 cm, hauteur 10 cm.</span></div><div class="pd2-size"><b>39 cl</b><span>grand tumbler en cristal sans plomb, Ø 7 cm, hauteur 14,4 cm.</span></div></div><h3>Quatre façons de le graver</h3><div class="pd2-ways"><div class="pd2-way"><p class="pd2-wt"><i>1</i><b>Un modèle</b></p><span>35 modèles numérotés, avec vos prénoms si vous le souhaitez.</span></div><div class="pd2-way"><p class="pd2-wt"><i>2</i><b>Une lettre fleurie</b></p><span>votre initiale, avec un prénom au milieu.</span></div><div class="pd2-way"><p class="pd2-wt"><i>3</i><b>Votre texte</b></p><span>un prénom, une date, un message, dans l’une de nos 8 écritures.</span></div><div class="pd2-way"><p class="pd2-wt"><i>4</i><b>Votre photo ou votre logo</b></p><span>un dessin, une photo, le logo de votre bar ou de votre entreprise.</span></div></div><h3>Bon à savoir</h3><table class="pd2-spec"><tbody><tr><th>Verre</th><td>Cristal professionnel, le même que dans les restaurants et les bars.</td></tr><tr><th>Formats</th><td>À l’unité, par 2 ou par 4, dans les deux tailles.</td></tr><tr><th>Gravure</th><td>Gravure laser permanente : elle résiste au lave-vaisselle.</td></tr><tr><th>Aperçu</th><td>L’aperçu de votre gravure s’affiche sur le verre avant de commander. Les photos marquées « Exemple » montrent des gravures possibles.</td></tr><tr><th>Emballage</th><td>Emballage protégé, gravé en France dans notre atelier.</td></tr><tr><th>Livraison</th><td>Point relais offert dès 70 € d’achat.</td></tr></tbody></table></div>`,
    voletVerres: [["Gravure", "Quatre façons de graver : un modèle (35 modèles numérotés), une lettre fleurie, votre texte dans l’une de nos 8 écritures, ou votre photo ou votre logo. L’aperçu se met à jour pendant que vous choisissez."], ["Modèles", "Sur un modèle, les prénoms et la date sont gravés dans l’écriture du modèle."], ["Entretien", "Va au lave-vaisselle : la gravure ne bouge pas. Évitez les chocs thermiques (pas du congélateur à l’eau chaude)."]],
  });
}

// VERRE À SHOT GRAVÉ (03/12/2026, gérant : « mets en ligne », maquette v1 https://claude.ai/artifact/G69Hk3uGDSx7GRkWGYgwFs) :
// verre à liqueur Metro Professional 3,4 cl, Ø 4,5 × H 7 cm. Même gravure que le verre à cocktail (règle des verres :
// 1re gravure offerte, image OU texte), face seulement. Prix validés par le gérant : 12,90 / 24,90 / 46,90 €.
{
  const c = products.find((p) => p.slug === "verre-a-cocktail-grave");
  const ENLEVER = new Set(["emplacement", "note-deux", "photoFond", "dateImageFond", "texteFond"]);
  const E = { box: { top: 0.26, left: 0.32, width: 0.36, height: 0.36 }, widthMm: 30, heightMm: 30, maxWidthFrac: 0.34, minWidthFrac: 0.10, maxHeightFrac: 0.34, minHeightFrac: 0.10, diameterMm: 45, glassHeightMm: 70 };
  products.push({
    ...c,
    slug: "verre-a-shot-grave",
    badge: "Nouveau", hidden: false,
    cardImage: "/produits/verre_a_shot_exemple_photo.jpg",
    name: "Verre à shot personnalisé",
    title: "Verre à shot gravé — prénom, photo ou logo, 3,4 cl",
    type: "Verre à shot gravé", subcategory: "cocktail",
    tagline: "Un petit verre à shot de 3,4 cl, gravé à votre façon : un prénom, un modèle, votre photo ou le logo de votre bar. Parfait pour un anniversaire, un enterrement de vie de garçon ou de jeune fille, un mariage.",
    weight: 250, relaisOffertDes: 70, perGlassLot: true,
    engraveImage: "/produits/verre_a_shot_vierge.jpg",
    engrave: E, fondImage: undefined, engraveFond: undefined, zoneAdmin: true,
    tailles: undefined,
    parcoursGuide: { ...c.parcoursGuide, titre: "Personnalisez votre verre à shot", imagePhoto: "/produits/verre_a_shot_exemple_photo.jpg", emplacement: undefined },
    images: ["/produits/verre_a_shot_exemple_photo.jpg", "/produits/verre_a_shot_exemple_logo.jpg", "/produits/verre_a_shot_vierge.jpg"],
    personalizationFields: c.personalizationFields.filter((f) => !ENLEVER.has(f.key)),
    variants: [
      { id: "verre-shot-1", title: "À l'unité", price: 12.90, weight: 250 },
      { id: "verre-shot-2", title: "Lot de 2", price: 24.90, weight: 400 },
      { id: "verre-shot-4", title: "Lot de 4", price: 46.90, weight: 700 },
    ],
    descriptionHtml: `<div class="pd2"><p class="pd2-lead"><strong>Un petit verre à shot gravé à votre façon dans notre atelier.</strong></p><p class="pd2-occ">Pour trinquer à un anniversaire, un enterrement de vie de garçon ou de jeune fille, un mariage, ou aux couleurs de votre bar.</p><h3>Le verre</h3><div class="pd2-sizes"><div class="pd2-size"><b>3,4 cl</b><span>verre à shot à fond lourd, Ø 4,5 cm, hauteur 7 cm.</span></div></div><h3>Quatre façons de le graver</h3><div class="pd2-ways"><div class="pd2-way"><p class="pd2-wt"><i>1</i><b>Un modèle</b></p><span>des modèles numérotés, avec vos prénoms si vous le souhaitez.</span></div><div class="pd2-way"><p class="pd2-wt"><i>2</i><b>Une lettre fleurie</b></p><span>votre initiale, avec un prénom au milieu.</span></div><div class="pd2-way"><p class="pd2-wt"><i>3</i><b>Votre texte</b></p><span>un prénom, une date, un petit message.</span></div><div class="pd2-way"><p class="pd2-wt"><i>4</i><b>Votre photo ou votre logo</b></p><span>une photo, un dessin, le logo de votre bar ou de votre entreprise.</span></div></div><h3>Bon à savoir</h3><table class="pd2-spec"><tbody><tr><th>Formats</th><td>À l’unité, par 2 ou par 4.</td></tr><tr><th>Gravure</th><td>Gravure laser permanente, en blanc mat, d’aspect givré.</td></tr><tr><th>Aperçu</th><td>L’aperçu de votre gravure s’affiche sur le verre avant de commander.</td></tr><tr><th>Emballage</th><td>Emballage protégé, gravé en France dans notre atelier.</td></tr></tbody></table></div>`,
    voletVerres: [["Gravure", "Un modèle, une lettre fleurie, votre texte, ou votre photo ou votre logo. L’aperçu s’affiche sur le verre."], ["Emplacement", "Sur la face du verre."], ["Entretien", "Va au lave-vaisselle. Évitez les chocs thermiques."]],
  });
}

// --- Helpers ----------------------------------------------------------------

export function getProductBySlug(slug) {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(categorySlug) {
  return products.filter((p) => p.category === categorySlug);
}

export function getPriceFrom(product) {
  return Math.min(...product.variants.map((v) => v.price));
}

export function getCategoryLabel(slug) {
  return CATEGORIES.find((c) => c.slug === slug)?.label || slug;
}

export function getSubcategories(catSlug) {
  return SUBCATEGORIES[catSlug] || null;
}

export function getSubcategoryLabel(catSlug, subSlug) {
  return SUBCATEGORIES[catSlug]?.find((s) => s.slug === subSlug)?.label || subSlug;
}
