// =============================================================================
// FICHIER D'IMPORT BOXTAL (09/12/2026, gérant : « je fais copier-coller à chaque fois, c'est super long »).
// Boxtal → « Envoi en masse par import de fichier » : modèle CSV dans docs/boxtal/modele-import-envois.csv.
// Une ligne par commande COCHÉE dans Gestion → Expédition (jamais toutes d'office).
// L'adresse de départ est celle enregistrée dans Boxtal (pas de colonne expéditeur dans le modèle).
// Pur (sans réseau) : la route /api/admin/boxtal-fichier fournit les codes de catégorie.
// =============================================================================
import { getProductBySlug } from "./products";
import { nomLivraison } from "./nomLivraison";

export const COLONNES = [
  "recipient_first_name", "recipient_last_name", "recipient_company", "recipient_address_line_1",
  "recipient_address_line_2", "recipient_postal_code", "recipient_city", "recipient_country_iso_code",
  "recipient_additional_information", "recipient_phone", "recipient_email", "recipient_proximity_point",
  "content_detailed_description", "content_category_code", "package_1_weight", "package_1_length",
  "package_1_width", "package_1_height", "package_1_value", "external_reference",
];

// Catégorie Boxtal selon le contenu du colis (libellés de la liste Boxtal, codes lus chez Boxtal).
export const CATEGORIES = {
  verre: "Sanitaires, verres, cristallerie, vaisselle, bibelots",
  bijou: "Bijoux fantaisie",
  cadeau: "Cadeaux, cadeaux entreprise",
};

// Commande sur devis (10/12/2026, 1OW5K3HB) : ses lignes n'ont pas de produit du site → la famille se lit dans le nom
// de la ligne, et le poids vient du devis (order.poidsDevisG, ajouté par la route).
const NOM_CAT = [[/cristal/i, "cristal"], [/verre|fl[uû]te|carafe|gobelet/i, "verres"], [/collier|bracelet|bague|pendentif|bijou|boucle/i, "bijoux"]];
function categoriesDe(items) {
  const cats = new Set();
  for (const it of items || []) {
    const c = getProductBySlug(it?.slug)?.category || (NOM_CAT.find(([re]) => re.test(String(it?.name || ""))) || [])[1];
    if (c) cats.add(c);
  }
  return cats;
}

export function familleColis(items) {
  const cats = categoriesDe(items);
  if (cats.has("cristal") || cats.has("verres")) return "verre";
  if (cats.size && [...cats].every((c) => c === "bijoux")) return "bijou";
  return "cadeau";
}

// Mêmes dimensions que le panneau copier-coller (BoxtalCopie).
export function dimensions(items) {
  const cats = categoriesDe(items);
  if (cats.has("cristal")) return { L: 25, l: 20, H: 15 };
  if (cats.has("verres")) return { L: 30, l: 20, H: 15 };
  if (cats.has("deco") || cats.has("mariage")) return { L: 30, l: 25, H: 10 };
  return { L: 31, l: 23, H: 8 };
}

export function poidsKg(items) {
  let g = 0;
  for (const it of items || []) {
    const p = getProductBySlug(it.slug);
    const v = (p?.variants || []).find((x) => x.id === it.variantId);
    g += (Number(v?.weight) || Number(p?.weight) || 200) * (Number(it.quantity) || 1);
  }
  return Math.max(0.1, Math.round((g / 1000) * 100) / 100);
}

// Boxtal attend le code chiffré de la catégorie (« 50180 ») ; son API renvoie « content:v1:50180 » (refusé à l'import le 10/12).
export const codeCategorie = (c) => { const m = String(c ?? "").match(/(\d+)\s*$/); return m ? m[1] : String(c ?? ""); };

// Code de point relais au format Boxtal xxxx-yy-zzzzz (Mondial Relay, Chrono Shop2Shop, Relais Colis, UPS).
// Colissimo n'est pas dans la liste du modèle Boxtal : laissé vide (à choisir dans Boxtal).
const TRANSPORTEURS = [[/mondial/i, "MONR"], [/chrono/i, "CHRP"], [/relais colis/i, "SOGP"], [/ups/i, "UPSE"], [/colis priv/i, "COPR"]];
export function pointRelais(order) {
  const t = String(order?.relaisPoint || "");
  const code = (t.match(/n°\s*([A-Za-z0-9-]{2,16})/) || [])[1];
  if (!code) return "";
  const tr = TRANSPORTEURS.find(([re]) => re.test(t) || re.test(String(order?.shippingMethod || "")));
  if (!tr) return "";
  const pays = String(order?.shippingAddress?.country || "FR").toUpperCase().slice(0, 2);
  return `${tr[1]}-${pays}-${code}`;
}

const csv = (v) => `"${String(v ?? "").replace(/"/g, '""').replace(/[\r\n]+/g, " ").trim()}"`;

/** @param codes { verre, bijou, cadeau } → code de catégorie Boxtal */
export function ligneBoxtal(order, codes) {
  const a = order?.shippingAddress || {};
  const n = nomLivraison(order);
  const avecProduit = (order?.items || []).filter((it) => it?.slug);
  const items = avecProduit.length ? avecProduit : (order?.items || []);
  const d = dimensions(items);
  const poids = avecProduit.length ? poidsKg(avecProduit) : Math.max(0.1, Math.round((Number(order?.poidsDevisG) || 200) / 10) / 100);
  const desc = avecProduit.map((it) => `${it.quantity > 1 ? it.quantity + " x " : ""}${it.name || ""}`).join(", ").slice(0, 120) || "Cadeau personnalise grave";
  const valeur = Math.max(1, Math.round(Number(order?.subtotal ?? order?.total) || 1));
  return [
    n.prenom, n.nom, n.lieu || "", a.line1 || "", a.line2 || "", a.postal_code || "", a.city || "",
    String(a.country || "FR").toUpperCase(), "", order?.customerPhone || "", order?.customerEmail || "",
    pointRelais(order), desc, codeCategorie(codes[familleColis(items)]), poids, d.L, d.l, d.H, valeur, order?.ref || "",
  ];
}

/** Commandes en point relais sans numéro de point : Boxtal choisirait le point le plus proche de l'adresse. */
export function avertissements(orders) {
  const out = [];
  for (const o of orders) {
    const relais = /relais|retrait|shop2shop|locker/i.test(String(o?.shippingMethod || "")) && !/domicile/i.test(String(o?.shippingMethod || ""));
    if (relais && !pointRelais(o)) out.push(`#${o.ref} : point relais sans numéro, à choisir dans Boxtal`);
  }
  return out;
}

export function fichierBoxtal(orders, codes) {
  const lignes = [COLONNES.map(csv).join(",")];
  for (const o of orders) lignes.push(ligneBoxtal(o, codes).map(csv).join(","));
  return lignes.join("\r\n") + "\r\n";
}

/** Trouve les codes dans la réponse Boxtal (liste ou arbre de catégories), en comparant les libellés. */
export function codesDepuisBoxtal(json) {
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
  const vus = [];
  const parcourir = (x) => {
    if (Array.isArray(x)) return x.forEach(parcourir);
    if (!x || typeof x !== "object") return;
    const label = x.label || x.name || x.libelle || x.title || x.description;
    const code = x.code ?? x.id ?? x.categoryCode ?? x.contentCategoryCode;
    if (label && code != null && typeof label === "string") vus.push({ label, code: String(code) });
    for (const v of Object.values(x)) if (v && typeof v === "object") parcourir(v);
  };
  parcourir(json);
  const out = {};
  for (const [k, lib] of Object.entries(CATEGORIES)) {
    const f = vus.find((v) => norm(v.label) === norm(lib)) || vus.find((v) => norm(v.label).includes(norm(lib).slice(0, 24)));
    if (f) out[k] = f.code;
  }
  return { codes: out, nbLibelles: vus.length, exemples: vus.slice(0, 8) };
}
