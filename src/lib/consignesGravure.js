// =============================================================================
// Consignes de gravure d'un article commandé, rangées pour l'atelier.
// -----------------------------------------------------------------------------
// Gérant, 16/10/2026 (commande 0XIF6DDO, pendentif géométrique) : « il faut que
// ce soit bien détaillé, je dois graver du haut vers le bas ou en bas, tout doit
// être détaillé par rapport aux réglages qu'on a faits dans l'admin ».
// Avant : une seule liste à plat (« Face avant — texte », « Face droite —
// texte », … puis « Sens du nom » perdu à la fin, faces vides absentes, taille
// et place de la gravure pour un seul élément).
// Maintenant, pour TOUT produit, à partir des réglages de la fiche
// (`personalizationFields`) et de ce que la cliente a choisi :
//   · `general`   : ce qui vaut pour toute la pièce (emplacement face / fond,
//                    sens d'écriture avec une flèche, police) ;
//   · `faces`     : un bloc par face / zone (préfixe du libellé avant « — »,
//                    ou recto / verso), y compris les faces À LAISSER VIERGES ;
//   · `autres`    : les champs qui ne dépendent d'aucune face ;
//   · `placement` : où et à quelle taille graver (enregistré à la commande).
// Module pur (pas de JSX) : testé par `npm run test-consignes`.
// =============================================================================
import { texteAvecDecor, decorSansTexte, estChampDecor } from "@/lib/decorTexte";
import { langueActive, langueDe, resumeLangue, ecritureLangue, textesEnLangue } from "@/lib/traductionGravure";
import { getProductBySlug } from "@/lib/products";
import { getFontLabel } from "@/lib/fonts";
import { aEmplacement, emplacementDe, photosEnvoyees } from "@/lib/apercuCote";
import { MODELES, layoutLabel, imageDesign } from "@/lib/modeles";
import { mpFormat, mpBoitesTexte, mpLignes, mpLibelleCle } from "@/lib/marquePages";
import { CN_FACES, cnLignes, cnLibelleCle, cnPrixZone } from "@/lib/carnet";
import { supConsignes } from "@/lib/supportCreateur";
import { musConsignes } from "@/lib/musiqueCreateur";
import { NOEL_IMAGES } from "@/lib/fetes";
import { gobeletElements, gobeletSupplement, gobeletPrix, prixTexte, quoiElement, plancheDuNumero, gobeletLibelleCle, GOB_COTES, GOB_PLACES, GOB_ATELIER_APERCU } from "@/lib/gobeletParcours";

function champVisible(f, champs, variantTitle) {
  if (f.showIfField && String(champs[f.showIfField] || "") !== String(f.showIfValue)) return false;
  if (f.variantContains && !String(variantTitle || "").includes(f.variantContains)) return false;
  return true;
}
const estTexte = (f) => !f.type || f.type === "text" || f.type === "textarea";
const nettoie = (s) => String(s || "")
  .replace(/^Gravure\s*[—-]\s*/i, "")
  .replace(/,?\s*\+\s*[\d.,]+\s*€/gi, "")
  .replace(/\s*\(\s*\)/g, "")
  .replace(/\s*\(texte inclus\)/gi, "")
  .replace(/\s*\((facultatif|optionnel)\)/gi, "")
  .replace(/\s*\(si texte\)/gi, "")
  .replace(/\s*\?\s*$/, "")
  .trim();
const maj = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** Libellé lisible d'une valeur (choix d'une liste, n° de modèle, police). */
function valeurLisible(f, brut) {
  const v = String(brut).trim();
  if (f.type === "font") return getFontLabel(v) || v;
  if (f.type === "stylepicker") return `n° ${v}`;
  const opt = (f.options || []).find((o) => String(o.value) === v);
  return opt ? nettoie(opt.label) : v;
}

/** Face / zone à laquelle appartient un champ, et le nom du réglage dans cette face. */
// « Gravure — page 1 », « Motif — page 1 », « Prénom — 1er cœur », « Texte à graver — verso » : le mot
// générique est AVANT le tiret, la face après (17/10/2026 : sinon « Motif » devenait une face à part).
const GENERIQUE = /^(gravure|motif|texte(\s+à\s+graver)?|prénom|prenom)$/i;
function faceDuChamp(f) {
  const brut = String(f.label || f.key).replace(/,?\s*\+\s*[\d.,]+\s*€/gi, "").replace(/\s*\([^)]*\)/g, "").trim();
  const g = brut.match(/^(.+?)\s+[—–]\s+(.+)$/);
  if (g && GENERIQUE.test(g[1].trim()) && !/,/.test(g[2]) && g[2].trim().split(/\s+/).length <= 3) {
    const a = g[1].trim();
    return { face: maj(g[2].trim()), quoi: /^(gravure|texte)/i.test(a) ? "Texte" : maj(a.toLowerCase()) };
  }
  const lab = nettoie(f.label || f.key);
  const m = lab.match(/^(.+?)\s+[—–]\s+(.+)$/);
  if (m) return { face: maj(m[1].trim()), quoi: maj(m[2].trim()) };
  const rv = lab.match(/\bau\s+(recto|verso)\b/i);
  if (rv) return { face: maj(rv[1].toLowerCase()), quoi: maj(lab.replace(/\s*au\s+(recto|verso)\b/i, "").trim() || "Texte") };
  return null;
}

/** Flèche + phrase pour un sens d'écriture. */
function sensLisible(label) {
  const l = String(label || "").toLowerCase();
  if (/haut vers le bas/.test(l)) return "↓ Du haut vers le bas";
  if (/bas vers le haut/.test(l)) return "↑ Du bas vers le haut";
  if (/gauche vers la droite/.test(l)) return "→ De gauche à droite";
  if (/droite vers la gauche/.test(l)) return "← De droite à gauche";
  return label;
}

/** « centré, en haut » à partir d'un repère en % sur la photo du produit. */
export function positionEnMots(cxPct, cyPct) {
  if (!Number.isFinite(cxPct) || !Number.isFinite(cyPct)) return "";
  const h = cxPct < 40 ? "à gauche" : cxPct > 60 ? "à droite" : "centré";
  const v = cyPct < 36 ? "en haut" : cyPct > 64 ? "en bas" : "au milieu";
  return `${h}, ${v}`;
}

const NOMS_ZONES = [
  ["photo", "Photo / logo"],
  ["text", "Texte"],
  ["modele", "Modèle"],
  ["photoFond", "Photo / logo — fond du verre"],
  ["textFond", "Texte — fond du verre"],
  ["motifFond", "Motif — fond du verre"],
];

/** Où et à quelle taille graver, d'après ce qui a été enregistré à la commande. */
export function placementGravure(item) {
  const L = item?.layout || {};
  const out = [];
  for (const [cle, nom] of NOMS_ZONES) {
    const z = L[cle];
    if (!z || !z.label) continue;
    const taille = String(z.label).split(/\s*·\s*position/i)[0].trim()
      .replace(/^texte\s*≈\s*([\d,.]+)\s*cm de haut/i, "lettres de ≈ $1 cm de haut")
      .replace(/^gravure\s*≈/i, "≈");
    const px = Number.isFinite(z.cxPct) ? z.cxPct : Number.isFinite(z.cx) ? Math.round(z.cx * 100) : NaN;
    const py = Number.isFinite(z.cyPct) ? z.cyPct : Number.isFinite(z.cy) ? Math.round(z.cy * 100) : NaN;
    const mots = positionEnMots(px, py);
    const repere = Number.isFinite(px) ? ` (repère ${px} % / ${py} % sur la photo)` : "";
    out.push({ k: nom, v: [taille, mots].filter(Boolean).join(" · ") + repere });
  }
  if (L.crystalText?.label) out.push({ k: "Texte dans le cristal", v: L.crystalText.label });
  return out;
}

// Fiches à part (carnet, marque-pages, gobelet — 09/11/2026) : gravure dans une autre langue. La langue en tête,
// l'écriture de la langue, puis pour chaque texte traduit le français tapé et le texte gravé (libelle = où il se grave).
function ajouterLangue(general, autres, champs, libelle) {
  const textes = textesEnLangue(champs).filter((t) => t.grave);
  if (!textes.length) return;
  const nom = langueDe(champs.langue).nom;
  general.push({ k: "Langue de la gravure", v: resumeLangue(champs), fort: true, alerte: champs.direct !== "oui" });
  const noto = ecritureLangue(champs);
  if (noto) general.push({ k: "Écriture", v: `${nom} (${noto}) pour les textes en ${nom.toLowerCase()} — déjà tracée dans les fichiers à graver` });
  for (const t of textes) {
    const ou = libelle(t.cle) || t.cle;
    if (champs.direct !== "oui" && t.source) autres.push({ k: `Texte tapé par la cliente (français) — ${ou}`, v: `${t.source} → gravé : ${t.grave}`, texte: false });
    else autres.push({ k: `Texte en ${nom.toLowerCase()} — ${ou}`, v: t.grave, texte: false });
  }
}

const EMPLACEMENTS = { face: "Face avant du verre", fond: "Fond du verre (lu à travers le verre)", deux: "Face avant ET fond du verre" };

// Marque-pages (27/10/2026) : un bloc PAR marque-page et par côté (face / dos), avec sa couleur ; le texte « au milieu »
// est écrit à la verticale (zones données par le gérant le 23/10). Le dessin et la photo s'affichent en vignette.
function consignesMarquePages(produit, mp, champs = {}) {
  const cfg = produit.marquePages;
  const general = [], faces = [], autres = [];
  const fmt = mpFormat(mp.format);
  if (fmt) general.push({ k: "Format", v: fmt.titre + (fmt.boites.length ? ` — ${mpBoitesTexte(fmt.boites)}` : ""), fort: true });
  let aDuTexte = false;
  (mp.slots || []).forEach((s, i) => {
    const titre = (produit.variants || []).find((v) => v.id === s.c)?.title || s.c;
    if (!cfg.gravure) { autres.push({ k: `Marque-page ${i + 1}`, v: titre, texte: false }); return; }
    const lignes = mpLignes(cfg.modele, s.v);
    for (const side of ["face", "dos"]) {
      const l = lignes.filter((x) => x.side === side).map((x) => {
        if (x.texte) aDuTexte = true;
        const ou = x.libelle.replace(/^(Face|Dos), /, "");
        return { k: ou.charAt(0).toUpperCase() + ou.slice(1) + (x.texte && x.key.endsWith("|bas") ? " · texte à la verticale" : ""), v: x.valeur, texte: x.texte, img: x.img };
      });
      faces.push({ nom: `Marque-page ${i + 1} · ${titre} · ${side === "face" ? "Face" : "Dos"}`, lignes: l, vide: !l.length });
    }
  });
  if (aDuTexte) general.push({ k: "Police", v: getFontLabel(mp.police) || mp.police });
  ajouterLangue(general, autres, champs, (cle) => mpLibelleCle(cle, cfg.modele));
  return { general, faces, autres, placement: [] };
}

// Carnet A5 (07/11/2026) : un bloc par face (couverture, dos), faces vides comprises ; chaque emplacement avec ce
// qu'il faut graver et sa vignette (dessin, logo envoyé). Sur le noir, la gravure ressort claire.
function consignesCarnet(produit, cn, item) {
  const general = [];
  const v = produit.variants.find((x) => x.id === item?.variantId) || produit.variants.find((x) => x.title === item?.variantTitle);
  if (v) general.push({ k: "Couleur du carnet", v: v.title, fort: true });
  let aDuTexte = false;
  const faces = CN_FACES.map(([s, nom]) => {
    const lignes = cnLignes(cn.v, s).map((l) => { if (l.texte) aDuTexte = true; return { k: `${l.libelle} · ${cnPrixZone(cn.v, s, l.zone)}`, v: l.valeur, texte: l.texte, img: l.img }; });
    return { nom, lignes, vide: !lignes.length };
  });
  if (aDuTexte) general.push({ k: "Police", v: getFontLabel(cn.police) || cn.police });
  const autres = [];
  ajouterLangue(general, autres, item?.fields || {}, cnLibelleCle);
  return { general, faces, autres, placement: [] };
}

// Gobelet (05/11/2026, gérant : « il faut que ça soit bien détaillé dans la commande pour que je sache où graver quoi ») :
// UN BLOC PAR CÔTÉ du gobelet (face, côté gauche, côté droit, tout autour), côtés sans gravure compris ; chaque élément
// avec sa place, ce qu'il faut graver (n°, nom, écriture), compris ou +3 €, et la planche où trouver le numéro.
function consignesGobelet(produit, champs) {
  const cfg = produit.gobeletParcours;
  const extra = String(Number(cfg?.extra) || 3).replace(".", ",");
  const els = gobeletElements(champs);
  const NOMS = { face: "Face (devant)", atelier: `Endroit au choix de l'atelier (${GOB_ATELIER_APERCU})` };
  const faces = Object.keys(GOB_COTES).map((c) => ({ cle: c, nom: NOMS[c] || GOB_COTES[c], vide: true, lignes: [] }));
  const prix = gobeletPrix(champs, cfg);
  els.forEach((e, i) => {
    const f = faces[Object.keys(GOB_COTES).indexOf(e.side)] || faces[0];
    f.vide = false;
    const ecr = ["cadre", "lettre", "texte", "sous"].includes(e.kind) && e.police ? ` — écriture ${getFontLabel(e.police).split(" — ")[0]}` : "";
    // L'image EXACTE à graver (gérant, 05/11 : « tu dois me donner l'image qu'elle sélectionne dans admin pour graver ») :
    // le dessin découpé en pleine résolution ; pour un cadre, la planche où se trouve son numéro.
    const img = e.kind === "dessin" ? (cfg?.dessinUnite ? `${cfg.dessinUnite}${String(e.num).padStart(2, "0")}.webp` : plancheDuNumero(cfg, e.num))
      : e.kind === "cadre" ? plancheDuNumero(cfg, e.num) : e.kind === "lettre" ? cfg?.alphabet : e.kind === "photo" ? e.photo : null;
    f.lignes.push({
      k: `${i + 1}. ${e.side === "atelier" ? "À placer au mieux" : (GOB_PLACES[e.zone] || "au milieu").replace(/^./, (x) => x.toUpperCase())} · ${prixTexte(prix[i])}`,
      v: `${quoiElement(e)}${ecr}`,
      texte: ["cadre", "lettre", "texte", "sous"].includes(e.kind),
      img,
    });
  });
  // Côtés vides en dernier, pour que l'atelier voie d'abord ce qui se grave.
  // Le bloc « au choix de l'atelier » n'est pas un côté : absent s'il est vide.
  const blocs = faces.filter((f) => f.cle !== "atelier" || !f.vide).sort((a, b) => Number(a.vide) - Number(b.vide));
  const sup = gobeletSupplement(champs, cfg);
  const general = [{ k: "Éléments", v: `${els.length}${sup.n !== els.length ? ` (${sup.n} choses gravées : un cadre ou une lettre + son nom comptent pour 2)` : ""} — 1 compris${sup.enPlus ? ` + ${sup.enPlus} en plus = ${String(sup.montant.toFixed(2)).replace(".", ",")} €` : ""}`, fort: true }];
  const aPlacer = els.filter((e) => e.side === "atelier").length;
  if (aPlacer) general.push({ k: "⚠️ Aperçu", v: `${aPlacer} élément${aPlacer > 1 ? "s" : ""} à placer par l'atelier : envoyer un aperçu à la cliente et attendre sa réponse avant de graver`, fort: true });
  const autres = [];
  ajouterLangue(general, autres, champs, (cle) => gobeletLibelleCle(champs, cle));
  return { general, faces: blocs.map(({ cle, ...f }) => f), autres, placement: [] };
}

// Commande sur DEVIS rangée comme une commande normale (12/12/2026, src/lib/devisCommande.js) : chaque gravure
// du devis, face par face, avec l'écriture choisie.
function consignesDevis(item) {
  const general = [];
  const autres = [];
  const faces = new Map();
  let aDuTexte = false;
  for (const g of item.gravuresDevis || []) {
    const v = `${g.valeur || ""}${g.precision ? ` (${g.precision})` : ""}`.trim();
    if (!v) continue;
    const texte = /^(texte|prénom|date|initiale)/i.test(g.quoi || "");
    if (texte) aDuTexte = true;
    const ligne = { k: g.quoi || "Gravure", v, texte };
    if (g.face) { if (!faces.has(g.face)) faces.set(g.face, []); faces.get(g.face).push(ligne); }
    else autres.push(ligne);
  }
  const police = String(item?.fields?.police || "").trim();
  if (aDuTexte) general.push({ k: "Police", v: police ? (getFontLabel(police) || police) : `${getFontLabel("playfair")} (non précisée dans le devis : police proposée)` });
  const liste = [...faces.entries()].map(([nom, lignes]) => ({ nom, lignes, vide: lignes.length === 0 }));
  if (liste.length === 1) autres.unshift(...liste[0].lignes.map((l) => ({ ...l, k: `${liste[0].nom} · ${l.k}` })));
  return { general, faces: liste.length > 1 ? liste : [], autres, placement: [] };
}

export function consignesGravure(item) {
  const produit = getProductBySlug(item?.slug);
  const champs = item?.fields || {};
  if (Array.isArray(item?.gravuresDevis) && item.gravuresDevis.length) return consignesDevis(item);
  if (produit?.marquePages && champs.mp && typeof champs.mp === "object") return consignesMarquePages(produit, champs.mp, champs);
  if (produit?.gobeletParcours && champs.mode) return consignesGobelet(produit, champs);
  if (produit?.carnet && champs.cn && typeof champs.cn === "object") return consignesCarnet(produit, champs.cn, item);
  // Support de téléphone créé par la cliente (14/11/2026) : forme, taille, réglages, puis chaque élément gravé.
  if (produit?.createur === "musique" && champs.mus && typeof champs.mus === "object" && champs.mus.lien) return { ...musConsignes(champs.mus), autres: [], placement: [] };
  if (produit?.createur === "support" && champs.sup && typeof champs.sup === "object" && Array.isArray(champs.sup.els)) return { ...supConsignes(champs.sup), autres: [], placement: [] };
  const vus = (produit?.personalizationFields || []).filter((f) => champVisible(f, champs, item?.variantTitle));
  const general = [];
  const autres = [];
  const faces = new Map(); // ordre de la fiche

  // Emplacement (verres à whisky / cocktail : face, fond ou les deux).
  const empl = champs.emplacement || item?.emplacement || (item?.deuxEmplacement ? "deux" : null);
  if (empl && (produit?.fondImage || produit?.engraveFond) && EMPLACEMENTS[empl]) {
    general.push({ k: "Emplacement", v: EMPLACEMENTS[empl], fort: true });
  }

  // Verre face / fond / les deux (16/10/2026, commande 10OPUHMO) : un bloc PAR CÔTÉ, avec sa photo
  // et son texte (avant : texte de la face et texte du fond mélangés dans « autres »).
  const parCote = aEmplacement(produit);
  const deux = parCote && emplacementDe(item) === "deux";
  const nomCote = (f) => (deux ? (/Fond$/.test(f.key) ? "Fond du verre" : "Face avant") : (emplacementDe(item) === "fond" ? "Fond du verre" : "Face avant"));
  const quoiCote = (f) => maj(nettoie(f.label || f.key).replace(/^ajouter\s+(un|une)\s+/i, "").replace(/\s+(pour|du|au)\s+(le\s+)?fond(\s+du\s+verre)?$/i, "").trim()) || "Texte";
  if (deux) { faces.set("Face avant", []); faces.set("Fond du verre", []); }
  if (parCote) {
    const photos = photosEnvoyees(item, produit);
    for (const ph of photos) {
      const cote = /fond/.test(ph.titre) && !/face/.test(ph.titre) ? "Fond du verre" : (/ET fond/.test(ph.titre) ? null : (deux ? "Face avant" : nomCote({ key: "photo" })));
      const cibles = cote ? [cote] : ["Face avant", "Fond du verre"];
      for (const c of cibles) {
        if (!faces.has(c)) faces.set(c, []);
        faces.get(c).push({ k: "Photo / logo", v: "envoyée par la cliente (voir la photo)", texte: false });
      }
    }
  }

  let aDuTexte = false;
  // Motifs proposés / choisis, par face (« _ » = hors face) : pour écrire « aucun » quand la cliente
  // n'en a pas pris (gérant, 17/10/2026, pendentif 0XIF6DDO : « y a pas de motif, il a pas choisi »).
  const motifsFace = new Map();
  for (const f of vus) {
    if (f.type === "note" || f.type === "photo" || f.type === "font") continue;
    if (f.key === "emplacement" || f.key === "mode") continue;
    if (estChampDecor(f.key) && decorSansTexte(champs)) continue; // décor sans texte : rien à graver (019LYMBG)
    const groupe = parCote ? { face: nomCote(f), quoi: quoiCote(f) } : faceDuChamp(f);
    if (groupe && !faces.has(groupe.face)) faces.set(groupe.face, []);
    const brut = champs[f.key];
    if (f.type === "motif") {
      const cle = groupe ? groupe.face : "_";
      const m = motifsFace.get(cle) || { choisi: false };
      if (typeof brut === "string" && brut.trim()) m.choisi = true;
      motifsFace.set(cle, m);
    }
    if (typeof brut !== "string" || !brut.trim()) continue;
    if (estTexte(f)) aDuTexte = true;
    const valeur = texteAvecDecor(f.key, valeurLisible(f, brut), champs);
    if (/^sens\b/i.test(nettoie(f.label || f.key)) || f.key === "sens") {
      general.push({ k: "Sens d'écriture", v: sensLisible(valeur) + (faces.size > 1 ? " (toutes les faces)" : ""), fort: true });
      continue;
    }
    if (groupe) faces.get(groupe.face).push({ k: groupe.quoi, v: valeur, texte: estTexte(f) });
    else autres.push({ k: maj(nettoie(f.label || f.key)), v: valeur, texte: estTexte(f) });
  }

  // Face gravée (un texte) avec un motif possible mais non choisi : on l'écrit, pour ne pas croire à un oubli.
  const AUCUN = { k: "Motif", v: "aucun (la cliente n'en a pas choisi)", texte: false };
  for (const [cle, m] of motifsFace) {
    if (m.choisi) continue;
    if (cle === "_") { if (aDuTexte) autres.push({ ...AUCUN }); continue; }
    const lignes = faces.get(cle);
    if (lignes && lignes.some((l) => l.texte)) lignes.push({ ...AUCUN });
  }

  // Modèle décoré (Fête des pères…) : ses textes ne sont pas dans les champs (16/10/2026, contrôle
  // « tout ce que la cliente a choisi est dans l'atelier » : commande 1JXNFE0L sans ses textes).
  const mv = item?.modele;
  const tpl = item?.modeleTemplate ? MODELES[item.modeleTemplate] : null;
  if (mv && tpl) {
    const style = mv.layout || tpl.layout || "stack";
    general.push({ k: "Modèle", v: `${tpl.label} — ${layoutLabel(tpl, style)}`, fort: true });
    for (const l of tpl.lines || []) {
      if (l.below && mv.addText === false) continue;
      const t = String(mv.text?.[l.key] || "").trim();
      if (!t) continue;
      const fonte = String((mv.fonts || {})[l.key] || l.font || "").replace(/^fnt-/, "");
      autres.push({ k: l.below ? "Texte ajouté" : l.label, v: fonte ? `${t}  (écriture ${getFontLabel(fonte) || fonte})` : t, texte: true });
    }
    // Un design image (Jack Daniel's…) ne porte pas de motif : celui des réglages est le motif par défaut,
    // jamais vu par la cliente (0SJAY2KK, 05/11/2026) → on ne l'écrit pas.
    if (mv.motif && mv.motif !== "aucun" && !imageDesign(tpl, style)) autres.push({ k: "Motif", v: String(mv.motif), texte: false });
  }
  // 🎄 Modèle de Noël (Gestion → Fêtes) : son numéro « Noël n° X », son nom et sa vignette — le même
  // numéro dans Gestion, sur la fiche et ici (gérant, 28/10/2026).
  const nNoel = String(champs.noelModele || "").trim();
  if (nNoel) {
    const im = NOEL_IMAGES.find((m) => String(m.n) === nNoel);
    general.push({ k: "Modèle de Noël", v: `Noël n° ${nNoel}${im ? ` — ${im.nom}` : ""}`, fort: true, img: im?.src || null });
  }
  // Couverts enfants : le thème et l'animal choisi pour chaque couvert.
  for (const f of vus) {
    if (f.type !== "couverts") continue;
    const cv = champs[f.key];
    if (!cv || typeof cv !== "object") continue;
    const th = (f.themes || []).find((t) => t.key === cv.theme);
    if (th) autres.push({ k: "Thème des couverts", v: th.label || cv.theme, texte: false });
    for (const pc of f.pieces || []) {
      const ak = cv.animals?.[pc.key];
      if (!ak) continue;
      const al = ((th?.animals || []).find((a) => a.key === ak) || {}).label || ak;
      autres.push({ k: pc.label, v: al, texte: false });
    }
  }

  // Police : une seule ligne, écrite dès qu'il y a un texte (même règle que la fiche atelier).
  const fonte = vus.find((f) => f.type === "font");
  // Gobelet : l'écriture n'existe que pour un texte (au centre ou sous la photo) ; chaque élément en plus porte la sienne dans sa ligne.
  const sansPoliceGobelet = Boolean(produit?.gobeletParcours) && !String(champs.police || "").trim();
  // Texte dans une autre langue (07/11/2026) : la langue, le texte tapé en français et le contrôle.
  // Une écriture Noto (tamoul, arabe, hébreu, chinois) remplace la police pour ce texte.
  const textesLangue = textesEnLangue(champs);
  const enLangue = textesLangue.some((t) => t.grave);
  if (enLangue) {
    general.push({ k: "Langue de la gravure", v: resumeLangue(champs), fort: true, alerte: champs.direct !== "oui" });
    if (champs.direct !== "oui") {
      const avecSource = textesLangue.filter((t) => t.source);
      const plusieurs = avecSource.length > 1;
      avecSource.slice().reverse().forEach((t) => {
        const lib = plusieurs ? ` — ${(vus.find((f) => f.key === t.cle)?.label || t.cle).replace(/\s*\([^)]*\)/g, "").trim()}` : "";
        autres.unshift({ k: `Texte tapé par la cliente (français)${lib}`, v: t.source, texte: false });
      });
    }
  }
  const noto = enLangue ? ecritureLangue(champs) : "";
  if (fonte && aDuTexte && champs.mode !== "modele" && champs.mode !== "noel" && !sansPoliceGobelet) {
    const choisie = String(champs[fonte.key] || "").trim();
    if (noto) general.push({ k: "Écriture", v: `${langueDe(champs.langue).nom} (${noto}) pour le texte — déjà tracée dans le fichier à graver${champs.date || champs.texte2 ? ` · date : ${getFontLabel(choisie || "playfair") || choisie}` : ""}` });
    else general.push({ k: "Police", v: choisie ? (getFontLabel(choisie) || choisie) : `${getFontLabel("playfair")} (police proposée, non changée)` });
  }

  // Audit du 08/12/2026 : la face qui reçoit la PHOTO (médaillon page 2, plaque au verso) s'affichait « rien à graver ».
  for (const f of vus) {
    if (!/^photo(Page|Face)$/.test(f.key) || !champs[f.key] || !champs.photo) continue;
    const lab = String(((f.options || []).find((o) => o.value === champs[f.key]) || {}).label || "").replace(/\s*\(.*$/, "").trim().toLowerCase();
    if (!lab) continue;
    for (const [nom, lignes] of faces) if (String(nom).toLowerCase() === lab || String(nom).toLowerCase().startsWith(lab + " ") || lab.startsWith(String(nom).toLowerCase())) lignes.push({ k: "Photo", v: "la photo de la cliente se grave sur cette face", fort: true });
  }
  const listeFaces = [...faces.entries()].map(([nom, lignes]) => ({ nom, lignes, vide: lignes.length === 0 }));
  // Une seule « face » = pas de découpage utile : ses lignes rejoignent les autres.
  const vraiesFaces = listeFaces.length > 1 ? listeFaces : [];
  if (listeFaces.length === 1) {
    const g = listeFaces[0];
    autres.unshift(...g.lignes.map((l) => ({ ...l, k: g.lignes.length > 1 ? `${g.nom} · ${l.k}` : g.nom })));
  }

  // Cristal : la place choisie dans la liste prime sur le repère de l'aperçu.
  const placement = placementGravure(item);
  const choix = autres.find((a) => /placer le texte|place du texte/i.test(a.k));
  const repere = placement.find((p) => p.k === "Texte dans le cristal");
  if (choix && repere) {
    const mot = String(choix.v).toLowerCase().split(/\s+/).pop();
    if (mot && !String(repere.v).toLowerCase().includes(mot)) {
      repere.v = `⚠️ la cliente a choisi « ${choix.v} » : suivre son choix (l'aperçu indiquait « ${repere.v} »)`;
      repere.alerte = true;
    }
  }

  return { general, faces: vraiesFaces, autres, placement };
}
