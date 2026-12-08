// =============================================================================
// CONTRÔLE AVANT GRAVURE (04/12/2026, gérant : « il manque des détails, il manque des fichiers, il manque des
// images, il manque des polices… regarde les autres, meilleurs que toi »).
// Ce que font les imprimeurs et les outils de personnalisation (« preflight » d'Adobe, Zakeke, Customily) : avant de
// lancer une pièce, on vérifie qu'il ne manque RIEN — chaque texte livré en fichier dans sa police, chaque image
// livrée en fichier à graver, chaque choix de la cliente visible, la taille du verre connue. Sinon : en rouge.
// Fonction pure (navigateur + outils) : commande + fichiers rangés (/api/admin/fichiers-gravure) → liste de manques.
// =============================================================================
import { apparierSpec } from "./orderSpec";
import { lignesProduction, estLigneEnvoi } from "@/lib/piecesCommande";
import { oubliesAtelier } from "@/lib/controleAtelier";
import { getProductBySlug } from "@/lib/products";

const norme = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const ACCESSOIRE = /^(\d+\s*[×x]\s*)?(socle|boîte|boite|coffret|emballage|sac|pochette|écrin|ecrin|support)\b/i;
const IMAGE = /\b(image|photo|dessin|logo|motif|portrait|illustration|visuel)s?\b/i;

/** Textes entre « » d'une ligne de devis (et de ses gravures rangées dessous). */
export function textesDevis(it) {
  const tout = [it?.name, ...((it?.gravuresDevis || []).map((g) => g.nom))].join(" \n ");
  return [...new Set([...tout.matchAll(/«\s*([^»]+?)\s*»/g)].map((m) => m[1].trim()).filter(Boolean))];
}

const PIECES = ["boite", "carafe", "verre", "flute", "cristal", "gobelet", "coeur", "socle"];
/** Fichiers rangés qui contiennent ce texte, ceux de la même pièce d'abord (« corinne-1969-boite-90mm » pour la boîte). */
export function fichiersDuTexte(texte, fichiers, piece = "") {
  const trouves = (fichiers || []).filter((f) => fichierDuTexte(texte, [f]));
  const motsPiece = PIECES.filter((m) => norme(piece).includes(m));
  return trouves.sort((a, b) => Number(motsPiece.some((m) => norme(b.id).includes(m))) - Number(motsPiece.some((m) => norme(a.id).includes(m))));
}

/** Un fichier rangé couvre-t-il ce texte ? (fichier fabriqué par « texte → fichier », ou dessin dont le nom le cite) */
export function fichierDuTexte(texte, fichiers) {
  const n = norme(texte), mots = n.split(" ").filter((m) => m.length >= 3);
  return (fichiers || []).find((f) => {
    if (f.texte && norme(f.texte) === n) return true;
    if ((f.contient || []).some((c) => norme(c) === n)) return true;
    const cle = norme(f.id);
    return mots.length > 0 && mots.every((m) => cle.includes(m));
  }) || null;
}

/**
 * order + fichiers (objet { id: { statut, svgId, largeurMm, texte, police… } } de la commande)
 * → { pret, manques, pieces: [{ nom, controles: [{ ok, quoi, detail, texte? }] }] }
 */
export function controleAvantGravure(order, fichiersCommande) {
  const fichiers = Object.entries(fichiersCommande || {}).map(([id, v]) => ({ id, ...v }));
  const valides = fichiers.filter((f) => f.statut === "valide");
  const refuses = fichiers.filter((f) => f.statut === "refuse");
  const pieces = [];
  let apercuDit = false; // le rappel « aperçu » une seule fois par commande
  for (const it of lignesProduction(order || {})) {
    if (estLigneEnvoi(it)) continue;
    const nom = String(it.name || "").trim();
    const controles = [];
    if (!it.slug) {
      // Commande sur devis : tout ce qui est écrit dans la ligne doit exister en fichier.
      const desc = [nom, ...((it.gravuresDevis || []).map((g) => g.nom))].join(" · ");
      if (ACCESSOIRE.test(nom) && !(it.gravuresDevis || []).length) continue; // socle, boîte sans gravure : rien à graver
      for (const t of textesDevis(it)) {
        const f = fichiersDuTexte(t, valides, nom)[0] || null;
        controles.push(f
          ? { ok: true, quoi: `Texte « ${t} »`, detail: (f.police || /^texte /.test(f.src || "")) ? `fichier prêt — ${f.police || String(f.src).split("—").pop().trim()}, ${f.largeurMm} mm` : `déjà dessiné dans le fichier « ${f.id} » (${f.largeurMm} mm)` }
          : { ok: false, quoi: `Texte « ${t} »`, texte: t, piece: nom,
              detail: valides.some((x) => !String(x.id).startsWith("texte-"))
                ? "pas relié à un fichier. S'il est déjà dessiné dans un fichier rangé, cliquer « ✓ déjà dedans » ; sinon choisir la police et fabriquer le fichier."
                : "aucun fichier : la police n'est écrite nulle part. Choisir la police et fabriquer le fichier." });
      }
      if (IMAGE.test(desc) && !/cristal/i.test(desc)) {
        const imgs = valides.filter((f) => !String(f.id).startsWith("texte-"));
        controles.push(imgs.length || refuses.length
          ? { ok: true, quoi: "Image à graver", detail: imgs.length ? `${imgs.length} fichier${imgs.length > 1 ? "s" : ""} rangé${imgs.length > 1 ? "s" : ""} dans la commande` : "« pas besoin » choisi" }
          : { ok: false, quoi: "Image à graver", detail: "aucun fichier image rangé dans la commande (à préparer puis ranger, ou « pas besoin »)." });
      }
      // Aperçu : les meilleures boutiques ne gravent qu'après un aperçu vu par le client (« proof »). Pas un manque
      // (le gérant décide s'il en envoie un), juste un rappel en orange.
      if (!apercuDit && (textesDevis(it).length || IMAGE.test(desc)) && !(order?.imagesEchangees || []).some((x) => x.de === "atelier") && (apercuDit = true))
        controles.push({ ok: true, info: true, quoi: "Aperçu", detail: "aucun aperçu envoyé au client dans les messages — normal si tu n'en as pas promis ; s'il a été promis, à envoyer avant de graver." });
      if (/\bverres?\b/i.test(desc) && !/flûte|flute|shot|cocktail/i.test(desc) && !/\d+\s?cl/i.test(`${desc} ${order?.adminNote || ""}`))
        controles.push({ ok: false, quoi: "Taille du verre", detail: "taille (cl) écrite nulle part : à demander ou à noter dans la commande." });
    } else {
      // Commande du site : la cliente a tout réglé elle-même ; on vérifie que l'atelier voit tout ce qu'elle a choisi.
      // Audit 08/12/2026 : deux lignes du même produit étaient contrôlées avec les réglages de la 1re.
      const parLigne = it.indexOrigine >= 0 ? apparierSpec(order?.items || [], order?.spec)[it.indexOrigine] : null;
      const s = parLigne || (Array.isArray(order?.spec) ? order.spec : []).find((x) => x && x.slug === it.slug) || null;
      let ou = []; try { ou = s ? oubliesAtelier(s) : []; } catch { ou = []; }
      for (const x of ou) controles.push({ ok: false, quoi: x.libelle, detail: "choisi par la cliente mais pas montré à l'atelier." });
      const p = getProductBySlug(it.slug);
      if (p?.tailles && s) {
        const v = (p.variants || []).find((x) => x.id === s.variantId);
        if (!v?.taille && !/\d+\s?cl/i.test(`${s.variantTitle || ""} ${s.variantDetail || ""} ${it.name || ""}`))
          controles.push({ ok: false, quoi: "Taille du verre", detail: "taille (cl) inconnue." });
      }
    }
    if (controles.length) pieces.push({ nom, devis: !it.slug, quantite: Number(it.quantity) || 1, complement: it.complement || null, controles });
  }
  const manques = pieces.reduce((n, p) => n + p.controles.filter((c) => !c.ok).length, 0);
  return { pret: manques === 0, manques, pieces };
}
