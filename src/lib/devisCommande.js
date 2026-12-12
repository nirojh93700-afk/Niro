// =============================================================================
// COMMANDE SUR DEVIS → RANGÉE COMME UNE COMMANDE NORMALE (12/12/2026).
// -----------------------------------------------------------------------------
// Gérant, commande 0OZHI7PP (devis DEV-1607) : « même si c'est un devis, il faut que ce soit comme
// pour une commande ; pour tous les devis, il faut que ça ressemble à des commandes normales ».
// Avant : une ligne par ligne de devis (« Bracelet cordon… », « Gravure « Team Teuteu ♡ »… »,
// « Initiale gravée… »), sans réglages (`spec` vide) → l'atelier lisait un texte, pas une fiche.
// Ici : chaque pièce du devis est rattachée à son PRODUIT du catalogue (nom, couleur / option),
// ses lignes de gravure deviennent ses gravures, face par face, avec l'écriture choisie.
// Le résultat a la même forme qu'une commande du site : `items` (une ligne par produit) + `spec`
// (réglages) ; les lignes d'origine du devis sont gardées dans `itemsDevis`.
// Fonction pure : le catalogue est passé en paramètre.
// =============================================================================

import { lignesProduction, estLigneEnvoi } from "@/lib/piecesCommande";
import { FONTS } from "@/lib/fonts";

const rond = (n) => Math.round((Number(n) || 0) * 100) / 100;
const sansAccent = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
const norm = (s) => sansAccent(s).toLowerCase().replace(/[’']/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
// Mots qui ne distinguent pas un produit d'un autre.
const VIDES = new Set(["a", "au", "aux", "de", "du", "des", "en", "et", "la", "le", "les", "l", "d", "un", "une", "pour", "avec",
  "grave", "gravee", "graves", "gravees", "graver", "personnalise", "personnalisee", "personnaliser", "personnalises"]);
const mots = (s) => norm(s).split(" ").filter((m) => m && !VIDES.has(m));

/** Le produit du catalogue que désigne le nom d'une ligne de devis (tous ses mots présents ; le plus précis gagne). */
export function produitDuNom(nom, catalogue) {
  const tete = new Set(mots(String(nom || "").split(/\s+[—–]\s+|\s*:\s*/)[0]));
  let best = null;
  for (const p of catalogue || []) {
    if (!p?.slug) continue;
    const m = [...new Set(mots(p.name))];
    if (m.length < 2 || !m.every((x) => tete.has(x))) continue;
    if (!best || m.length > best.n) best = { p, n: m.length };
  }
  return best?.p || null;
}

/** L'option (variante) du produit écrite dans le texte de la ligne (« Noir · boucle noire », « 47 cl, lot de 2 »). */
export function varianteDuTexte(produit, texte) {
  const vs = produit?.variants || [];
  if (vs.length <= 1) return vs[0] || null;
  const t = ` ${norm(texte)} `;
  const taille = (t.match(/ (\d{2}) cl /) || [])[1] || "";
  const ok = vs.filter((v) => {
    const mt = norm(v.title).split(" ").filter(Boolean);
    return mt.length && mt.every((m) => t.includes(` ${m} `)) && (!taille || !v.taille || String(v.taille) === taille);
  });
  if (ok.length === 1) return ok[0];
  if (ok.length > 1) return ok.sort((a, b) => norm(b.title).length - norm(a.title).length)[0];
  return null;
}

/** Clé d'écriture (playfair, allura…) nommée dans un texte (« écriture n° 1 Playfair », « écriture Allura »). */
export function ecritureDuTexte(texte) {
  const t = norm(texte);
  const m = t.match(/(?:ecriture|police)(?: n \d+| numero \d+)? ([a-z ]+)/);
  if (!m) return "";
  const nom = m[1];
  const f = FONTS.find((x) => nom.startsWith(norm(x.label.split(" — ")[0])));
  return f ? f.key : "";
}

const FACES = [
  [/int[ée]rieur/i, "Face intérieure"],
  [/ext[ée]rieur/i, "Face extérieure"],
  [/\bverso\b|\bdos\b|arri[èe]re/i, "Verso"],
  [/\brecto\b|face avant/i, "Recto"],
  [/\bfond\b/i, "Fond"],
];
const POSITIONS = /\b(en haut|en bas|au centre|au milieu|à gauche|à droite|a gauche|a droite)\b/i;

/**
 * Une gravure du devis lue dans le texte de sa ligne : face, quoi, valeur, précision, écriture.
 * Prudence (une erreur ici = une erreur de gravure) : le texte n'est EXTRAIT que dans les cas sans ambiguïté
 * (un seul « … », aucun prix dans la ligne) ; sinon la valeur est la phrase EXACTE du devis.
 */
export function gravureDuTexte(nom, details = "") {
  const brut = String(nom || "").replace(/\s+/g, " ").trim();
  const ecriture = ecritureDuTexte(brut) || ecritureDuTexte(details);
  const phrase = brut.replace(/\s*[—–·,]?\s*(?:en\s+)?(?:écriture|police)\b.*$/i, "").trim();
  const face = (FACES.find(([re]) => re.test(phrase)) || [])[1] || "";
  const pos = (phrase.match(POSITIONS) || [])[1] || "";
  const sansGuillemets = !/«/.test(phrase);
  let quoi = /^initiale/i.test(phrase) ? "Initiale" : /^logo|logo/i.test(phrase) ? "Logo" : /^(dessin|symbole|motif)/i.test(phrase) || (sansGuillemets && /dessin|symbole|motif/i.test(phrase)) ? "Dessin" : /^photo|^image/i.test(phrase) ? "Photo" : /^pr[ée]nom/i.test(phrase) ? "Prénom" : /^date/i.test(phrase) ? "Date" : "Texte";
  if (pos) quoi += ` (${pos.toLowerCase()})`;
  const guillemets = [...phrase.matchAll(/«\s*([^»]+?)\s*»/g)];
  const prix = /€|\d\s*eur\b/i.test(phrase);
  // « Dessin gravé au recto : le coureur… » → « le coureur… » (ce qui précède « : » est la face et le genre, déjà rangés).
  const deuxPoints = /^([^«:]*):\s*(.+)$/.exec(phrase);
  let valeur = deuxPoints && /grav|dessin|texte|logo|photo|initiale|pr[ée]nom|date|recto|verso|face|haut|bas|centre/i.test(deuxPoints[1]) ? deuxPoints[2] : phrase;
  let extrait = false;
  let precision = "";
  if (!prix && guillemets.length === 1 && /^(Texte|Prénom|Date)/.test(quoi) || (!prix && guillemets.length === 1 && /^gravure\s*«/i.test(phrase))) {
    const g = guillemets[0];
    valeur = g[1];
    extrait = true;
    precision = phrase.slice(g.index + g[0].length)
      .replace(/^[\s,;.—–-]+/, "")
      .replace(/(sur\s+(la|le)\s+)?(face\s+)?(ext[ée]rieure|int[ée]rieure)(\s+de\s+la\s+plaque)?/i, "")
      .replace(/^[\s,;.—–-]+|[\s,;.—–-]+$/g, "")
      .trim();
    if (quoi === "Texte" && /^gravure/i.test(phrase)) quoi = "Texte";
  } else if (!prix && /^(Initiale|Prénom)/.test(quoi)) {
    const par = /\(([^)]+)\)/.exec(phrase);
    if (par) valeur = par[1].trim();
  }
  return { face, quoi, valeur: valeur.trim(), extrait, precision, ecriture };
}

function ligneDetail(g) {
  return `${g.face ? `${g.face} · ` : ""}${g.quoi} : ${g.extrait ? `« ${g.valeur} »` : g.valeur}${g.precision ? ` (${g.precision})` : ""}`;
}

/**
 * Commande sur devis → même forme qu'une commande du site. Renvoie null si rien n'est à changer
 * (déjà des réglages, pas un devis, ou aucune pièce reconnue dans le catalogue).
 */
export function devisVersCommande(order, catalogue) {
  if (!order || (Array.isArray(order.spec) && order.spec.length) || !(order.quoteNumber || order.surMesure)) return null;
  if (Array.isArray(order.itemsDevis)) return null; // déjà converti
  const lignes = lignesProduction({ ...order, complements: [] });
  const items = [];
  const spec = [];
  let reconnu = 0;
  const ecritureCommande = ecritureDuTexte(order.alerteInterne || "") || ecritureDuTexte(order.adminNote || "");
  for (const it of lignes) {
    const nom = String(it.name || "").trim();
    const produit = !estLigneEnvoi(it) && !it.slug ? produitDuNom(nom, catalogue) : null;
    if (!produit) {
      const { gravuresDevis, prixPiece, indexOrigine, ...reste } = it;
      items.push(reste);
      continue;
    }
    reconnu++;
    const texteLigne = [nom, it.variantDetail, it.details].filter(Boolean).join(" — ");
    const variante = varianteDuTexte(produit, texteLigne);
    // Ce qui suit le nom du produit dans la ligne (« — voiture de Formule 1 gravée au centre ») : une gravure, sauf l'option.
    const suites = nom.split(/\s+[—–]\s+/).slice(1).filter((s) => !(variante && norm(s) === norm(variante.title)) && /grav|dessin|logo|texte|photo|pr[ée]nom/i.test(s));
    const gravures = [
      ...suites.map((s) => ({ ...gravureDuTexte(s, it.details || ""), prix: null })),
      ...(it.gravuresDevis || []).map((g) => ({ ...gravureDuTexte(g.nom, g.details || ""), prix: g.prix ?? null })),
    ];
    // Police de la pièce : celle de TOUS ses textes (ou celle notée sur la commande) ; une écriture propre à une seule
    // gravure reste écrite sur cette gravure.
    const textes = gravures.filter((g) => /^(Texte|Prénom|Date|Initiale)/.test(g.quoi));
    const ecrTextes = [...new Set(textes.map((g) => g.ecriture))];
    const police = (ecrTextes.length === 1 && ecrTextes[0]) || ecritureDuTexte(texteLigne) || ecritureCommande || "";
    // Un dessin qui porte un texte (« le coureur avec la banderole « 42,195 km » ») : son écriture n'est pas la police des textes.
    for (const g of gravures) if (/^(Dessin|Logo)/.test(g.quoi) && /«/.test(g.valeur) && !g.ecriture) g.precision = [g.precision, "écriture du dessin : celle de l'aperçu"].filter(Boolean).join(" · ");
    // Une écriture différente sur une seule gravure (verso en Great Vibes) reste écrite sur cette gravure.
    for (const g of gravures) if (g.ecriture && g.ecriture !== police) g.precision = [g.precision, `écriture ${(FONTS.find((f) => f.key === g.ecriture)?.label || g.ecriture).split(" — ")[0]}`].filter(Boolean).join(" · ");
    const option = variante?.title || String(it.variantDetail || "").trim() || "";
    const details = [option, ...gravures.map(ligneDetail)].filter(Boolean).join(" — ");
    const qte = Number(it.quantity) || 1;
    const total = rond(it.total ?? it.subtotal ?? 0);
    items.push({
      name: produit.name,
      slug: produit.slug,
      variantId: variante?.id || "",
      image: variante?.image || produit.images?.[0] || it.image || "",
      quantity: qte,
      unitPrice: rond(total / qte),
      subtotal: total,
      total,
      details,
      variantDetail: option,
      deDevis: order.quoteNumber || true,
    });
    spec.push({
      slug: produit.slug,
      name: produit.name,
      variantTitle: variante?.title || option,
      variantId: variante?.id || "",
      fields: police ? { police } : {},
      gravuresDevis: gravures.map(({ face, quoi, valeur, extrait, precision }) => ({ face, quoi, valeur, extrait, precision })),
      personalization: details,
      deDevis: order.quoteNumber || true,
    });
  }
  if (!reconnu) return null;
  return { items, spec, itemsDevis: order.items || [] };
}
