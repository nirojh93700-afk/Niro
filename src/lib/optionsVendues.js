// =============================================================================
// « VENDU EN PLUS » — tout ce qui a été acheté AVEC la pièce, article par article.
// -----------------------------------------------------------------------------
// Demande du gérant (02/10/2026) : « dans les fiches de travail de gravure, il faut
// que ça soit bien détaillé tout ce qui est vendu en plus, par exemple les
// emballages, il faut que ça soit bien précisé, faut pas que je me trompe ».
//
// Avant, ces informations étaient noyées dans la ligne Stripe (« Carafe gravée —
// Emballage : Sac cadeau — Personnalisation : … ») ou dans les réglages bruts.
// Ici on les RECALCULE depuis les réglages enregistrés (`order.spec[].fields`) et
// la configuration du produit (`engravingPricing`, `personalizationFields`), pour
// obtenir une liste lisible : emballage, coffret, socle, date, 2e face, lot…
// Repli : si une ligne n'a pas de réglages (vieille commande), on relit la
// description Stripe (`items[].details`).
//
// Pure (aucun accès réseau) : testée par `npm run test-options` (tools/tests).
// =============================================================================
import { texteAvecDecor } from "@/lib/decorTexte";
import { mpFormat, MP_BOITES } from "@/lib/marquePages";
import { CN_FACES, CN_ZONES, cnElements, cnLignes } from "@/lib/carnet";
import { SUP_PRIX, supNomElement, supMotifTexte, supOffert } from "@/lib/supportCreateur";
import { MUS_PRIX, musMousqueton } from "@/lib/musiqueCreateur";
import { getProductBySlug } from "@/lib/products";
import { apparierSpec } from "@/lib/orderSpec";

const euro = (n) => `${Number(n).toFixed(2).replace(".", ",")} €`;
const plus = (n) => (Number(n) > 0 ? ` (+${euro(n)})` : "");

// Libellé d'un champ, sans son prix (« Date / année (+3 €) » → « Date / année »).
function libelleChamp(f) {
  return String(f?.label || f?.key || "")
    .replace(/,?\s*\+\s*[\d.,]+\s*€/gi, "")
    .replace(/\s*\(\s*\)/g, "")
    .replace(/\s*\(facultatif\)/gi, "")
    .trim();
}

// Valeur lisible d'un champ (option d'une liste → son libellé).
function valeurChamp(f, v) {
  const s = String(v ?? "").trim();
  if (!s) return "";
  if (f?.type === "select" || Array.isArray(f?.options)) {
    const o = (f.options || []).find((x) => x.value === s);
    if (o) return String(o.label || s).replace(/\s*\(\+[^)]*\)\s*$/, "").trim();
  }
  return s;
}

const montantPour = (e, variantId) =>
  e.amountByVariant && variantId && e.amountByVariant[variantId] != null ? e.amountByVariant[variantId] : (e.amount || 0);

/**
 * Les options vendues en plus pour UN réglage d'article (order.spec[i]).
 * @returns {Array<{libelle:string, detail:string, montant:number, physique:boolean}>}
 *   `physique` = un objet à mettre dans le colis (emballage, socle, verres du coffret),
 *   par opposition à une gravure en plus.
 */
export function optionsArticle(item) {
  if (!item) return [];
  const out = [];
  const produit = getProductBySlug(item.slug);
  const champs = item.fields || {};
  const cfg = produit?.engravingPricing || {};
  const defs = produit?.personalizationFields || [];
  const def = (k) => defs.find((f) => f.key === k) || null;
  const rempli = (k) => k && String(champs[k] ?? "").trim();

  // 1) Emballage choisi (sac, boîte, pack…) — toujours un objet à glisser dans le colis.
  if (item.packaging) out.push({ libelle: "Emballage", detail: String(item.packaging), montant: 0, physique: true });
  // 🎄 Emballage de Noël : un objet à mettre dans le colis, + l'étiquette « Merry Christmas » mise d'office.
  if (item.packagingNoel) out.push({ libelle: "🎄 Emballage de Noël", detail: `${String(item.packagingNoel)} — mettre l'étiquette « Merry Christmas » avec sa ficelle`, montant: 0, physique: true, noel: String(item.packagingNoel) });
  // Carnet A5 (16/11/2026) : une ligne par élément gravé, texte 3 €, dessin / logo 4 €, la 1re gravure offerte (19/11/2026).
  if (produit?.carnet && champs.cn && typeof champs.cn === "object") {
    const noms = Object.fromEntries(CN_FACES), zones = Object.fromEntries(CN_ZONES.map(([z, l]) => [z, l.toLowerCase()]));
    for (const x of cnElements(champs.cn.v)) {
      const quoi = x.kind === "texte" ? (x.cle.endsWith(".cadre") ? "texte dans le cadre" : "texte") : "dessin / logo";
      out.push({ libelle: `Gravure ${quoi}${x.offert ? " (offerte)" : ""}`, detail: `${noms[x.side]} · ${zones[x.zone]}`, montant: x.offert ? 0 : x.prix, physique: false });
    }
    return out;
  }
  // Musique à scanner (26/11/2026) : la photo gravée (+ 5 €) et le mousqueton du porte-clés, à ne pas oublier dans le colis.
  if (produit?.createur === "musique" && champs.mus && typeof champs.mus === "object") {
    const mus = champs.mus;
    if (mus.photo) out.push({ libelle: "Photo gravée", detail: mus.modele === "porte" ? "au dos du porte-clés" : "à côté du QR code", montant: MUS_PRIX.photo, physique: false });
    if (mus.modele === "porte") out.push({ libelle: "Mousqueton", detail: `couleur ${musMousqueton(mus.mq).nom.toLowerCase()} — à monter sur le porte-clés`, montant: 0, physique: true, img: musMousqueton(mus.mq).img });
    return out;
  }
  // Support de téléphone créé par la cliente (14/11/2026) : chaque élément gravé + 3 €, le motif ajouré + 5 €.
  if (produit?.createur === "support" && champs.sup && typeof champs.sup === "object" && Array.isArray(champs.sup.els)) {
    const sup = champs.sup;
    // Support (19/11/2026) : le 1er élément gravé est offert (écrit à 0 €), le motif ajouré se paie toujours.
    const o = supOffert({ ...sup, els: sup.grave ? sup.els : [] });
    if (sup.grave) sup.els.forEach((e, i) => out.push({ libelle: `Gravure ${i + 1}${o === i ? " (offerte)" : ""}`, detail: supNomElement(e), montant: o === i ? 0 : SUP_PRIX.element, physique: false }));
    if (sup.ajoure) out.push({ libelle: `Motif ajouré (découpé)${o === "aj" ? " (compris)" : ""}`, detail: supMotifTexte(sup), montant: o === "aj" ? 0 : SUP_PRIX.ajoure, physique: false });
    return out;
  }
  // Marque-pages (27/10/2026) : la boîte cadeau du format + le nombre de pièces (une couleur chacune).
  if (produit?.marquePages && champs.mp && typeof champs.mp === "object") {
    const fmt = mpFormat(champs.mp.format);
    const n = (champs.mp.slots || []).length;
    for (const b of fmt?.boites || []) out.push({ libelle: "Boîte cadeau bleu nuit", detail: `pour ${b} marque-page${b > 1 ? "s" : ""}`, montant: MP_BOITES[b].prix, physique: true });
    if (n > 1) out.push({ libelle: "Marque-pages dans la commande", detail: `${n} pièces, chacune avec sa couleur et sa gravure (voir le tableau « À graver »)`, montant: 0, physique: true });
    return out;
  }

  // 2) Suppléments « à plat » : coffret, socle LED, date, 2e emplacement, texte sur un support…
  for (const e of cfg.flatExtras || []) {
    const v = rempli(e.key);
    const hit = e.value ? v === e.value : Boolean(v);
    if (!hit) continue;
    const f = def(e.key);
    const physique = Boolean(e.stockId || e.stockIdByVariant || e.weight || e.weightByVariant);
    const montant = montantPour(e, item.variantId);
    const libelle = f ? libelleChamp(f) : e.key;
    const detail = texteAvecDecor(e.key, f ? valeurChamp(f, v) : v, champs);
    out.push({ libelle, detail: detail === "oui" ? "oui" : detail, montant, physique });
  }

  // 3) Texte ajouté sous un modèle numéroté (verre fête des pères).
  if (cfg.modeleSubExtra) {
    const mv = champs[cfg.modeleSubExtra.key];
    if (mv && typeof mv === "object" && mv.addText !== false) {
      out.push({ libelle: "Texte ajouté sous le modèle", detail: "oui", montant: cfg.modeleSubExtra.amount || 0, physique: false });
    }
  }

  // 4) Zones de texte payantes (recto / verso, cœur / plaques…) : une ligne par zone remplie.
  let offertes = Number(cfg.textesOfferts) || 0;
  for (const k of cfg.textKeys || []) {
    const v = rempli(k);
    if (!v) continue;
    const f = def(k);
    const offerte = offertes > 0;
    if (offerte) offertes -= 1;
    out.push({ libelle: f ? libelleChamp(f) : k, detail: `« ${texteAvecDecor(k, v, champs)} »${offerte ? " (offerte)" : ""}`, montant: offerte ? 0 : cfg.textExtra || 0, physique: false });
  }
  const motifs = (cfg.motifKeys || []).filter((k) => rempli(k)).length;
  if (motifs > 1 && (cfg.motifExtra || 0) > 0) {
    out.push({ libelle: "Motifs en plus", detail: `${motifs - 1} motif(s) au-delà du premier (offert)`, montant: (motifs - 1) * cfg.motifExtra, physique: false });
  }

  // 5) Pages (médaillon livre…) : une ligne par page gravée.
  if (Array.isArray(cfg.pages)) {
    cfg.pages.forEach((pg, i) => {
      const hasMotif = pg.motifKey && rempli(pg.motifKey);
      const hasText = pg.textKey && rempli(pg.textKey);
      if (hasMotif) out.push({ libelle: `Page ${i + 1} — motif`, detail: String(rempli(pg.motifKey)), montant: cfg.pageMotif || 0, physique: false });
      else if (hasText) out.push({ libelle: `Page ${i + 1} — texte`, detail: `« ${rempli(pg.textKey)} »`, montant: cfg.pageText || 0, physique: false });
    });
  }

  // 6) Pages au-delà de la couverture incluse (plaque acier…).
  if ((cfg.perExtraPage || 0) > 0 && !cfg.textKeys && !Array.isArray(cfg.pages)) {
    const vues = new Set();
    let n = 0;
    for (const f of defs) {
      const t = f.type;
      if (!(t === undefined || t === "text" || t === "textarea") || f.key === cfg.includedKey || vues.has(f.key)) continue;
      vues.add(f.key);
      if (rempli(f.key)) { n += 1; out.push({ libelle: libelleChamp(f), detail: `« ${rempli(f.key)} »`, montant: cfg.perExtraPage, physique: false }); }
    }
    void n;
  }

  // 7) Photo gravée en supplément (plaque acier, médaillon…).
  if (cfg.photoKey && rempli(cfg.photoKey) && (cfg.photoSurcharge || 0) > 0) {
    out.push({ libelle: "Photo gravée", detail: "photo fournie par la cliente", montant: cfg.photoSurcharge, physique: false });
  }

  // 8) Configurateur gobelet : motifs au-delà de ceux compris.
  if (item.composition && typeof item.composition === "object") {
    const c = item.composition;
    if (c.count) out.push({ libelle: "Motifs composés", detail: `${c.count} élément(s)${c.extraAmount ? ` dont supplément` : ""}`, montant: c.extraAmount || 0, physique: false });
  }

  // 9) Lot « chacun différent » : autant de gravures différentes que de verres.
  if (Array.isArray(item.perGlass) && item.perGlass.length > 1) {
    out.push({ libelle: "Lot « chacun différent »", detail: `${item.perGlass.length} verres, ${item.perGlass.length} gravures DIFFÉRENTES`, montant: 0, physique: false });
  }

  return out;
}

// Repli pour une ligne SANS réglages : on relit la description Stripe.
function optionsDepuisDetails(details) {
  const out = [];
  for (const part of String(details || "").split(/\s+—\s+/)) {
    const p = part.trim();
    if (!p) continue;
    if (/^emballage\s*:/i.test(p)) out.push({ libelle: "Emballage", detail: p.replace(/^emballage\s*:\s*/i, ""), montant: 0, physique: true });
    else if (/en plus/i.test(p)) out.push({ libelle: "Supplément", detail: p, montant: 0, physique: false });
  }
  return out;
}

/** Mode de livraison : express = à graver EN PRIORITÉ. */
export function livraisonCommande(order) {
  const mode = String(order?.shippingMethod || "");
  const relais = String(order?.relaisPoint || "");
  return {
    texte: relais || mode,
    express: /express|chronopost/i.test(mode),
    relais: Boolean(relais) || /relais/i.test(mode),
    retrait: /retrait|main propre/i.test(mode) || order?.status === "remise_main_propre",
  };
}

/**
 * Tout ce qui est vendu en plus sur une commande, article par article.
 * @returns {{ articles: Array<{nom, variantTitle, quantite, prix, options, sansReglages}>, livraison, nbOptions }}
 */
export function optionsCommande(order) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const specs = apparierSpec(items, order?.spec);
  const articles = items.map((it, i) => {
    const s = specs[i];
    const options = s ? optionsArticle(s) : optionsDepuisDetails(it.details);
    // Gravures du devis rangées sous la pièce (04/12/2026, 1XIZ5BKM) : écrites ici aussi.
    for (const g of it.gravuresDevis || []) options.push({ libelle: "Gravure", detail: g.nom, montant: Number(g.prix) || 0, physique: false });
    return {
      nom: String(it.name || s?.name || "Article"),
      slug: String(it.slug || s?.slug || ""),
      variantTitle: s?.variantDetail || s?.variantTitle || "",
      quantite: Number(it.quantity) || 1,
      prix: Number(it.prixPiece ?? it.total ?? it.subtotal) || 0, // pièce seule : ses gravures de devis sont écrites en dessous avec leur prix
      options,
      sansReglages: !s && Boolean(it.slug), // une ligne de devis n'a jamais de réglages : ce n'est pas une « ancienne commande »
    };
  });
  const nbOptions = articles.reduce((n, a) => n + a.options.length, 0);
  return { articles, livraison: livraisonCommande(order), nbOptions };
}

// -----------------------------------------------------------------------------
// PHOTO DE L'EMBALLAGE sur la fiche de travail (09/10/2026, gérant : « j'ai des commandes
// boîte cadeau à 5,90 €… il faut que tu mettes la photo des boîtes d'emballage pour tous
// les emballages, je sais pas c'est lequel »). Relie le texte de la commande
// (« Boîte cadeau (+5.90 €) ») à la bibliothèque d'emballages de Gestion → Packaging
// (qui porte déjà une photo par emballage). Deux emballages peuvent porter le même nom
// (boîte carrée 3,90 € / boîte allongée 5,90 €) : on les départage par le prix payé ; si ça
// reste ambigu (offert, prix modifié depuis), on renvoie LES DEUX candidats plutôt que de
// risquer la mauvaise photo.
const norm = (v) => String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

export function emballagesDuDetail(detail, bibliotheque) {
  const lib = Array.isArray(bibliotheque) ? bibliotheque : [];
  const texte = String(detail || "");
  const morceaux = [];
  const re = /([^,()]+?)\s*\((?:\+\s*([\d.,]+)\s*€|offert)\)/gi;
  let m;
  while ((m = re.exec(texte))) morceaux.push({ nom: m[1].trim(), prix: m[2] != null ? parseFloat(m[2].replace(",", ".")) : 0 });
  if (!morceaux.length && texte.trim()) morceaux.push({ nom: texte.trim().replace(/\s*\(.*$/, ""), prix: null });
  return morceaux.map(({ nom, prix }) => {
    const memes = lib.filter((e) => norm(e.name) === norm(nom));
    let emballage = null;
    let candidats = [];
    if (memes.length === 1) emballage = memes[0];
    else if (memes.length > 1) {
      const juste = prix != null ? memes.filter((e) => Math.abs((Number(e.sell) || 0) - prix) < 0.011) : [];
      if (juste.length === 1) emballage = juste[0];
      else candidats = memes;
    }
    return { nom, prix, emballage, candidats };
  });
}

// -----------------------------------------------------------------------------
// PLUSIEURS EXEMPLAIRES : TOUT EST À FAIRE N FOIS (02/12/2026, gérant, commande 0VF9G0CY : 4 bracelets gourmette
// avec un sac cadeau chacun ; la fiche écrivait « Emballage : Sac cadeau (+1.70 €) » sans le nombre — « nulle part
// dans la commande t'as mis 4 sacs… il faut que ça soit en détail »). Maquette appliquée :
// https://claude.ai/artifact/7fb7c9UhaYv2Xt91wRYAj5. Une ligne de commande × N = N gravures (le même texte) et
// N emballages (1 par pièce) : on écrit le nombre et « N × prix = total ».
// -----------------------------------------------------------------------------
const FEMININS = new Set(["bague", "plaque", "carafe", "décoration", "decoration", "lettre", "montre", "boîte", "boite", "coque", "gourde", "tasse", "planche", "pyramide", "étiquette", "médaille", "chaîne", "chaine", "gourmette", "bougie", "lampe", "flûte", "coupe", "pièce", "clé", "horloge", "boucle", "broche", "pince", "pochette", "enveloppe", "housse", "maisonnette", "fleur", "suspension", "trousse"]);

/** « bracelet » → « bracelets », « cristal » → « cristaux », « marque-pages » → « marque-pages ». */
export function pluriel(mot) {
  const m = String(mot || "");
  if (!m || /[sxz]$/i.test(m)) return m;
  if (/al$/i.test(m)) return m.replace(/al$/i, "aux");
  if (/eau$/i.test(m)) return `${m}x`;
  return `${m}s`;
}

/** Le nom court d'une pièce : le 1er mot du produit, en minuscules (« Bracelet Gourmette… » → « bracelet »). */
export function nomPiece(nom, variante = "") {
  if (/lot de/i.test(String(variante || ""))) return "lot"; // « 3 × lot de 4 » : 3 lots, pas 3 verres
  return String(nom || "pièce").trim().split(/\s+/)[0].toLowerCase() || "pièce";
}

/** Le 1er mot pluriel, le reste tel quel : « Sac cadeau » → « sacs cadeau ». */
function plurielNom(nom) {
  const [a, ...r] = String(nom || "").trim().toLowerCase().split(/\s+/);
  return [pluriel(a), ...r].join(" ");
}

const feminin = (mot) => FEMININS.has(String(mot || "").toLowerCase());

/** « Sac cadeau (+1.70 €) » → { nom: "Sac cadeau", prix: 1.7 } (prix null si absent). */
export function emballageNomPrix(detail) {
  const t = String(detail || "").trim();
  const m = t.match(/^(.*?)\s*\(\s*\+\s*([\d.,]+)\s*€\s*\)/);
  if (m) return { nom: m[1].trim(), prix: parseFloat(m[2].replace(",", ".")) };
  return { nom: t.replace(/\s*\(.*$/, "").trim(), prix: null };
}

/**
 * Une option « vendue en plus » écrite pour N exemplaires (encadré « Vendu en plus »).
 * @returns {{ fort: string, avant: string, apres: string, montant: string }} — `fort` en rouge gras.
 */
export function optionPourQuantite(op, q, nomProduit, variante = "") {
  const n = Number(q) || 1;
  const piece = nomPiece(nomProduit, variante);
  const fois = (m) => (m > 0 ? `${n} × ${euro(m)} = ${euro(n * m)}` : "");
  if (n <= 1) return { avant: op.detail || "", fort: "", apres: "", montant: op.montant > 0 ? `+${euro(op.montant)}` : "" };
  if (op.libelle === "Emballage") {
    const e = emballageNomPrix(op.detail);
    return { avant: "", fort: `${n} × ${e.nom}`, apres: ` — 1 par ${piece}`, montant: e.prix ? fois(e.prix) : "" };
  }
  if (op.physique) return { avant: op.detail || "", fort: ` — ${n} au total`, apres: ` (1 par ${piece})`, montant: fois(op.montant) };
  return { avant: `${op.detail || ""} — `, fort: `sur les ${n} ${pluriel(piece)}`, apres: "", montant: fois(op.montant) };
}

/** Encadré « ⚠️ N exemplaires — tout est à faire N fois » sous l'article de la fiche commande. */
export function resumeExemplaires(options, q, nomProduit, aUneGravure = false, variante = "") {
  const n = Number(q) || 1;
  if (n <= 1) return [];
  const piece = nomPiece(nomProduit, variante);
  const pieces = pluriel(piece);
  const lignes = [];
  const objets = []; // comme la maquette : les gravures d'abord, puis ce qui va dans le colis
  let gravure = false;
  for (const op of options || []) {
    if (op.libelle === "Emballage") objets.push(`🎁 ${n} ${plurielNom(emballageNomPrix(op.detail).nom)} — 1 par ${piece}`);
    else if (op.physique) objets.push(`📦 ${n} × ${op.libelle}${op.detail && op.detail !== "oui" ? ` : ${op.detail}` : ""} — 1 par ${piece}`);
    else if (/^«/.test(String(op.detail || ""))) { gravure = true; lignes.push(`✒️ ${n} gravures ${op.detail} — le même texte sur les ${n} ${pieces}`); }
    else { gravure = true; lignes.push(`✒️ ${op.libelle}${op.detail && op.detail !== "oui" ? ` : ${op.detail}` : ""} — sur les ${n} ${pieces}`); }
  }
  if (!gravure && aUneGravure) lignes.unshift(`✒️ La même gravure sur les ${n} ${pieces} (voir le détail ci-dessous)`);
  return [...lignes, ...objets];
}

/** « Dans le colis : 4 Bracelets …, chacun dans son sac cadeau → 4 sacs cadeau · 1 Collier …, sans emballage ». */
export function contenuColis(order) {
  // Seulement les vrais produits du site (une ligne de devis « 5 inscriptions… » n'est pas une pièce à emballer).
  const articles = optionsCommande(order).articles.filter((a) => a.slug && getProductBySlug(a.slug));
  if (!articles.some((a) => a.quantite > 1)) return "";
  return articles.map((a) => {
    const [premier, ...reste] = String(a.nom).trim().split(/\s+/);
    const lot = /lot de/i.test(String(a.variantTitle || ""));
    const nom = a.quantite > 1 && !lot ? [pluriel(premier), ...reste].join(" ") : a.nom;
    const variante = a.variantTitle ? ` (${String(a.variantTitle).toLowerCase()})` : "";
    const emb = a.options.find((o) => o.libelle === "Emballage");
    let suite = ", sans emballage";
    if (emb) {
      const e = emballageNomPrix(emb.detail).nom;
      const em = e.toLowerCase();
      const son = feminin(em.split(/\s+/)[0]) ? "sa" : "son";
      suite = a.quantite > 1
        ? `, ${feminin(nomPiece(a.nom)) ? "chacune" : "chacun"} dans ${son} ${em} → ${a.quantite} ${plurielNom(e)}`
        : `, dans ${son} ${em}`;
    }
    return lot && a.quantite > 1 ? `${a.quantite} × ${a.nom}${variante}${suite}` : `${a.quantite} ${nom}${variante}${suite}`;
  }).join(" · ");
}
