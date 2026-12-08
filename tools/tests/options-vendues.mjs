// Vérifications « vendu en plus » (npm run test-options) — pures, sans navigateur.
import { nomLivraison, ressembleAUneAdresse, nomLivraisonDifferent, nomManquant, estUnLieu } from "../../src/lib/nomLivraison.js";
import { adresseEtiquette } from "../../src/lib/etiquettes.js";
import { optionsArticle, optionsCommande, livraisonCommande, emballagesDuDetail } from "../../src/lib/optionsVendues.js";
let n = 0, ko = 0;
const check = (nom, cond) => { n++; if (!cond) { ko++; console.log("❌", nom); } else console.log("✅", nom); };
const has = (opts, re) => opts.some((o) => re.test(`${o.libelle} : ${o.detail}`));

// Carafe + coffret 2 verres + date + sac cadeau
const carafe = optionsArticle({ slug: "carafe-a-whisky-gravee", variantId: "carafe-whisky-gravee", packaging: "Sac cadeau", fields: { mode: "modele", numstyle: "5", prenom: "Stephan", date: "1989", coffret: "2verres" } });
check("carafe : emballage listé comme objet", has(carafe, /Emballage : Sac cadeau/) && carafe.find((o) => /Emballage/.test(o.libelle)).physique);
check("carafe : coffret 2 verres = objet, +35,80 €", (() => { const o = carafe.find((x) => /Coffret/i.test(x.libelle)); return o && o.physique && Math.abs(o.montant - 35.8) < 0.01 && /2 verres/.test(o.detail); })());
check("carafe : date +3 €, pas un objet", (() => { const o = carafe.find((x) => /Date/.test(x.libelle)); return o && !o.physique && o.montant === 3 && /1989/.test(o.detail); })());
check("carafe sans rien : aucune option", optionsArticle({ slug: "carafe-a-whisky-gravee", fields: { mode: "modele", numstyle: "29" } }).length === 0);

// Cristal vertical avec socle LED (prix selon la taille)
const cv = optionsArticle({ slug: "cristal-photo-3d-vertical", variantId: "cristal-v-petit", fields: { socle: "oui", photo: "/api/img/x" } });
check("cristal petit + socle : objet à 14,90 €", (() => { const o = cv.find((x) => /socle/i.test(x.libelle)); return o && o.physique && Math.abs(o.montant - 14.9) < 0.01; })());

// Bijou recto/verso (+3 € la face)
const bijou = optionsArticle({ slug: "collier-double-coeur", fields: { recto: "Léa", verso: "12.06.24" } });
check("bijou recto + verso : 2 lignes à +3 €", bijou.filter((o) => o.montant === 3).length === 2 && has(bijou, /« Léa »/) && has(bijou, /12\.06\.24/));

// Verre à whisky : gravure face + fond (+7 €)
const whisky = optionsArticle({ slug: "verre-a-whisky-grave", fields: { emplacement: "deux", texte: "Papa" } });
check("whisky face+fond : +7 € listé, texte +3 €", (() => { const d = whisky.find((x) => x.montant === 7); const t = whisky.find((x) => x.montant === 3); return d && t; })());

// Commande complète : appariement des lignes + livraison express
const order = {
  shippingMethod: "Express Chronopost — 24/48 h après confection", relaisPoint: "",
  items: [{ name: "Carafe à whisky gravée", slug: "carafe-a-whisky-gravee", quantity: 2, total: 109.8 }, { name: "Vieux produit", slug: "vieux-produit", details: "Lot de 2 — Emballage : Boîte cadeau — Personnalisation : x", quantity: 1, total: 20 }],
  spec: [{ slug: "carafe-a-whisky-gravee", name: "Carafe", variantTitle: "Carafe gravée", packaging: "Sac cadeau", fields: { mode: "lettre", lettreFleurie: "S", coffret: "4verres" } }],
};
const oc = optionsCommande(order);
check("commande : 2 articles, le 1er apparié à ses réglages", oc.articles.length === 2 && !oc.articles[0].sansReglages && oc.articles[0].quantite === 2);
check("commande : coffret 4 verres +71,60 € sur l'article 1", oc.articles[0].options.some((o) => Math.abs(o.montant - 71.6) < 0.01));
check("commande : ligne sans réglages → emballage relu dans la description Stripe", oc.articles[1].sansReglages && oc.articles[1].options.some((o) => /Boîte cadeau/.test(o.detail) && o.physique));
check("livraison express détectée", oc.livraison.express === true && livraisonCommande({ shippingMethod: "Livraison à domicile" }).express === false);
check("point relais prioritaire dans le texte", livraisonCommande({ shippingMethod: "Point relais", relaisPoint: "Mondial Relay — Tabac du centre" }).texte.includes("Tabac"));
check("commande vide : rien ne casse", optionsCommande({}).articles.length === 0 && optionsCommande(null).nbOptions === 0);

// Nom de livraison (incident 0GTB1LZ5 : adresse tapée dans le champ « nom »)
check("adresse reconnue comme adresse", ressembleAUneAdresse("23quater avenue du president coty les manoirs de la cote app D15"));
check("vrais noms jamais pris pour une adresse", !ressembleAUneAdresse("Lorenzo Franchi") && !ressembleAUneAdresse("Marie-Claire Dupont") && !ressembleAUneAdresse("Jean de la Rue"));
check("0GTB1LZ5 : prénom Lorenzo / nom Franchi (correction connue)", (() => { const r = nomLivraison({ ref: "0GTB1LZ5", shippingName: "23quater avenue du president coty les manoirs de la cote app D15" }); return r.prenom === "Lorenzo" && r.nom === "Franchi" && !r.suspect; })());
check("devis : on prend le nom du devis si le champ nom est une adresse", (() => { const r = nomLivraison({ ref: "ZZZ", shippingName: "12 rue des Lilas", quoteClientName: "Anne Martin" }); return r.complet === "Anne Martin" && r.source === "nom du devis"; })());
check("adresse sans aucun nom de repli : gardée mais signalée", nomLivraison({ ref: "ZZZ", shippingName: "12 rue des Lilas" }).suspect === true);
check("07UNS8IG : adresse dans le nom, payeur PayPal proposé", (() => { const r = nomLivraison({ ref: "07UNS8IG", shippingName: "8 RUE AUBIN BONNEFON 91480 QUINCY SOUS SENART", customerName: "", payeurNom: "NADEZDA PICHEREAU", payeurSource: "PayPal" }); return r.complet === "NADEZDA PICHEREAU" && r.source === "nom du payeur (PayPal)" && !r.suspect; })());
check("nomManquant : adresse + payeur → manquant, nom proposé", (() => { const m = nomManquant({ ref: "X1", shippingName: "8 RUE AUBIN BONNEFON 91480 QUINCY", payeurNom: "Nadezda Pichereau", payeurSource: "PayPal" }); return m.manquant && m.propose === "Nadezda Pichereau" && /PayPal/.test(m.source); })());
check("nomManquant : adresse sans repli → manquant, rien proposé", (() => { const m = nomManquant({ ref: "X2", shippingName: "12 rue des Lilas" }); return m.manquant && m.propose === ""; })());
check("nomManquant : nom vide → manquant", nomManquant({ ref: "X3", shippingName: "", customerName: "" }).manquant === true);
check("0FUPET23 : « Résidence fond Vert » reconnu comme un lieu", estUnLieu("Résidence fond Vert") && estUnLieu("EHPAD Les Lilas") && estUnLieu("Hôtel Villa Marquis"));
check("vrais noms jamais pris pour un lieu", !estUnLieu("Halid Ibouroi") && !estUnLieu("Marie Hôtelier") && !estUnLieu("Paul Lécole") && !estUnLieu("Lorenzo Franchi"));
check("nomManquant : lieu sans repli → manquant, motif lieu", (() => { const m = nomManquant({ ref: "X4", shippingName: "Résidence fond Vert", customerName: "Résidence fond Vert" }); return m.manquant && m.motif === "lieu" && m.propose === ""; })());
check("nomManquant : lieu + payeur → nom proposé", (() => { const m = nomManquant({ ref: "X5", shippingName: "Résidence fond Vert", payeurNom: "Halid Ibouroi", payeurSource: "PayPal" }); return m.manquant && m.propose === "Halid Ibouroi"; })());
check("étiquette : lieu sous le nom de la personne", (() => { const e = adresseEtiquette({ ref: "X6", shippingName: "Résidence fond Vert", payeurNom: "Halid Ibouroi", shippingAddress: { line1: "Rue des Cédrats", postal_code: "13014", city: "Marseille", country: "FR" } }); return e.nom === "Halid Ibouroi" && e.lignes[0] === "Résidence fond Vert" && e.lignes[1] === "Rue des Cédrats"; })());
check("étiquette : lieu sans autre nom → pas répété", (() => { const e = adresseEtiquette({ ref: "X7", shippingName: "Résidence fond Vert", shippingAddress: { line1: "Rue des Cédrats", postal_code: "13014", city: "Marseille", country: "FR" } }); return e.nom === "Résidence fond Vert" && e.lignes.length === 1; })());
check("étiquette : nom corrigé + société → inchangé", (() => { const e = adresseEtiquette({ ref: "X8", shippingName: "Halid Ibouroi", shippingCompany: "Résidence fond Vert", shippingAddress: { line1: "Rue des Cédrats", postal_code: "13014", city: "Marseille", country: "FR" } }); return e.nom === "Halid Ibouroi" && e.lignes.join("|") === "Résidence fond Vert|Rue des Cédrats"; })());
check("nomManquant : nom normal → rien", nomManquant({ shippingName: "Sophie Berardo" }).manquant === false);
check("nomManquant : correction connue → rien", nomManquant({ ref: "0GTB1LZ5", shippingName: "23quater avenue du president coty" }).manquant === false);
check("payeur qui ressemble à une adresse : pas repris", nomManquant({ ref: "X4", shippingName: "12 rue des Lilas", payeurNom: "12 rue des Lilas" }).propose === "");
check("commande normale inchangée", (() => { const r = nomLivraison({ shippingName: "Sophie Berardo" }); return r.prenom === "Sophie" && r.nom === "Berardo" && !r.suspect; })());

// --- Photo de l'emballage (09/10/2026) : liaison « Boîte cadeau (+5.90 €) » ↔ bibliothèque
const LIB = [
  { id: "sac", name: "Sac cadeau", desc: "Sac carton beige", sell: 1.7, photo: "/a" },
  { id: "boite-carree", name: "Boîte cadeau", desc: "Boîte carton 9×9 cm (colliers)", sell: 3.9, photo: "/b" },
  { id: "boite-allongee", name: "Boîte cadeau", desc: "Boîte carton, format bracelet", sell: 5.9, photo: "/c" },
  { id: "pack-collier", name: "Pack Collier", desc: "Sac + boîte + microfibre", sell: 6.5, photo: "/d" },
];
const un = (d) => emballagesDuDetail(d, LIB);
check("emballage : boîte à 5,90 € = la boîte allongée (bracelet)", un("Boîte cadeau (+5.90 €)")[0].emballage?.id === "boite-allongee");
check("emballage : boîte à 3,90 € = la boîte carrée (collier)", un("Boîte cadeau (+3.90 €)")[0].emballage?.id === "boite-carree");
check("emballage : nom unique = trouvé même si le prix a changé depuis", un("Sac cadeau (+1.20 €)")[0].emballage?.id === "sac");
check("emballage : « offert » + nom ambigu = les deux boîtes proposées, pas de choix au hasard", (() => { const r = un("Boîte cadeau (offert)")[0]; return !r.emballage && r.candidats.length === 2; })());
check("emballage : deux emballages dans une même ligne", (() => { const r = un("Sac cadeau (+1.70 €), Pack Collier (+6.50 €)"); return r.length === 2 && r[0].emballage?.id === "sac" && r[1].emballage?.id === "pack-collier"; })());
check("emballage : sans parenthèse (ancien texte) = trouvé par le nom", un("Sac cadeau")[0].emballage?.id === "sac");
check("emballage : inconnu ou bibliothèque vide = rien, sans erreur", !un("Coffret bambou (+9.00 €)")[0].emballage && emballagesDuDetail("Sac cadeau", [])[0].emballage === null && emballagesDuDetail("", LIB).length === 0);
check("emballage : accents et majuscules sans importance", un("boite cadeau (+5.90 €)")[0].emballage?.id === "boite-allongee");

// --- Nom de livraison ≠ nom de la cliente (09/10/2026, 1PUMYQBL)
check("nom de livraison : « cipresso fybie » ≠ « Nollez Jessica » = signalé", nomLivraisonDifferent({ customerName: "Nollez Jessica", shippingName: "cipresso fybie" }).different === true);
check("nom de livraison : même personne, ordre inversé = pas signalé", nomLivraisonDifferent({ customerName: "Nollez Jessica", shippingName: "Jessica Nollez" }).different === false);
check("nom de livraison : accents et majuscules sans importance", nomLivraisonDifferent({ customerName: "Hélène Marié", shippingName: "helene MARIE" }).different === false);
check("nom de livraison : un mot en commun suffit (nom de jeune fille, civilité)", nomLivraisonDifferent({ customerName: "Marie Dupont", shippingName: "Mme Dupont Martin" }).different === false);
check("nom de livraison : nom manquant = pas de fausse alerte", nomLivraisonDifferent({ customerName: "", shippingName: "Jean Martin" }).different === false && nomLivraisonDifferent({ customerName: "Jean Martin", shippingName: "" }).different === false);
check("nom de livraison : une adresse dans le nom reste gérée à part (pas de doublon d'alerte)", nomLivraisonDifferent({ customerName: "Paul Durand", shippingName: "23quater avenue du president coty" }).different === false);
check("nom de livraison : faute de frappe sur le nom = même personne, pas d'alerte", nomLivraisonDifferent({ customerName: "Vinthusan Vimalanathan", shippingName: "Vimalanthan" }).different === false);
check("nom de livraison : deux noms vraiment différents restent signalés", nomLivraisonDifferent({ customerName: "Olivier Chesta", shippingName: "Archis Alexandre" }).different === true);


// Plusieurs exemplaires (02/12/2026, commande 0VF9G0CY) : 4 sacs, 4 gravures, écrits en clair.
{
  const ov = await import("@/lib/optionsVendues");
  const emb = { libelle: "Emballage", detail: "Sac cadeau (+1.70 €)", montant: 0, physique: true };
  const txt = { libelle: "Texte à graver sur la plaque", detail: "« Azélie 18/11/26 »", montant: 3, physique: false };
  const e = ov.optionPourQuantite(emb, 4, "Bracelet Gourmette à plaque gravée");
  check("4 exemplaires : « 4 × Sac cadeau — 1 par bracelet · 4 × 1,70 € = 6,80 € »", e.fort === "4 × Sac cadeau" && e.apres === " — 1 par bracelet" && e.montant === "4 × 1,70 € = 6,80 €");
  const t = ov.optionPourQuantite(txt, 4, "Bracelet Gourmette à plaque gravée");
  check("4 exemplaires : gravure « sur les 4 bracelets · 4 × 3,00 € = 12,00 € »", t.fort === "sur les 4 bracelets" && t.montant === "4 × 3,00 € = 12,00 €");
  check("1 exemplaire : rien ne change (+3,00 €)", ov.optionPourQuantite(txt, 1, "Bracelet").montant === "+3,00 €");
  const r = ov.resumeExemplaires([emb, txt], 4, "Bracelet Gourmette à plaque gravée", true);
  check("encadré : 4 sacs cadeau + 4 gravures même texte", r[0] === "✒️ 4 gravures « Azélie 18/11/26 » — le même texte sur les 4 bracelets" && r[1] === "🎁 4 sacs cadeau — 1 par bracelet");
  check("lot de 4 pris 3 fois : on compte des lots, pas des verres", ov.nomPiece("Verre à vin gravé", "36 cl · lot de 4") === "lot");
  check("pluriels : cristaux, bracelets, marque-pages", ov.pluriel("cristal") === "cristaux" && ov.pluriel("bracelet") === "bracelets" && ov.pluriel("marque-pages") === "marque-pages");
  const colis = ov.contenuColis({ items: [{ name: "Bracelet Gourmette à plaque gravée", slug: "bracelet-gourmette-plaque", quantity: 4, total: 117.04 }, { name: "Collier Papillon", slug: "collier-papillon", quantity: 1, total: 16.11 }], spec: [{ slug: "bracelet-gourmette-plaque", name: "Bracelet Gourmette à plaque gravée", variantDetail: "Noir", packaging: "Sac cadeau (+1.70 €)", fields: {} }, { slug: "collier-papillon", name: "Collier Papillon", variantDetail: "Rose et turquoise", fields: {} }] });
  check("colis : « 4 Bracelets …, chacun dans son sac cadeau → 4 sacs cadeau · 1 Collier …, sans emballage »", colis === "4 Bracelets Gourmette à plaque gravée (noir), chacun dans son sac cadeau → 4 sacs cadeau · 1 Collier Papillon (rose et turquoise), sans emballage");
  check("colis : rien si toutes les pièces sont seules", ov.contenuColis({ items: [{ name: "Collier Papillon", slug: "collier-papillon", quantity: 1 }], spec: [] }) === "");
}

console.log(`\n${n - ko}/${n} vérifications au vert`);
process.exit(ko ? 1 : 0);
