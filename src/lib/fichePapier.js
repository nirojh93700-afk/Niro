// FICHE PAPIER — les pièces et les options à imprimer (sorti de FichePapier.jsx le 08/12/2026 pour pouvoir le TESTER :
// `npm run test-fiche-papier` passe sur toutes les commandes et signale une pièce sans image ou sans consigne).
// Gérant, 0YKUM4A8 (porte-clés musique) : « elle est où l'image ? comment tu veux que je sache ».
import { texteGravureDevis } from "@/lib/piecesCommande";
import { apparierSpec, eclaterParVerre } from "@/lib/orderSpec";
import { getProductBySlug } from "@/lib/products";
import { gravurePapier, policeDeGravure } from "@/lib/gravureTexte";
import { getFontClass } from "@/lib/fonts";
import { photoCommandee } from "@/lib/detailProduit";
import { optionsCommande } from "@/lib/optionsVendues";
import { familleDe } from "@/lib/parProduit";
import { consignesGravure } from "@/lib/consignesGravure";

const CADEAU = { surprise: "Surprise", femme: "Plutôt femme", homme: "Plutôt homme" };
const EMPLACEMENT = { face: "face avant", fond: "fond du verre", deux: "face + fond" };
const OPTION_DEVIS = /^(socle|texte gravé|texte |gravure|inscription|boîte|boite|emballage|option|coffret|sac|pochette)/i;
const PHYSIQUE = /socle|boîte|boite|coffret|emballage|sac|pochette|étui|etui|câble|cable|écrin|ecrin/i;
export const sansPrix = (t) => String(t || "").replace(/\s*\(\s*\+?\s*[\d.,]+\s*€\s*\)/g, "").replace(/\s*[—-]\s*[\d.,]+\s*€.*$/, "").replace(/\s*[—-]\s*offerte?$/i, " (offert)").trim();
const lotDe = (t) => Number((String(t || "").match(/lot de (\d+)/i) || [])[1] || (String(t || "").match(/^(\d+)\s+verres?\b/i) || [])[1] || 1);
const estImage = (v) => typeof v === "string" && /^(\/api\/img\/|\/apercus\/|data:image|(\/|https?:\/\/)[^\s]+\.(png|jpe?g|webp|svg)(\?.*)?$)/i.test(v);

/** Toutes les images rangées dans les réglages d'une pièce (photo, logo, dessin… à n'importe quelle profondeur). */
export function imagesDesChamps(x) {
  const out = [];
  const voir = (v, n) => {
    if (n > 6 || v == null) return;
    if (estImage(v)) { if (!out.includes(v)) out.push(v); return; }
    if (Array.isArray(v)) v.forEach((y) => voir(y, n + 1));
    else if (typeof v === "object") Object.values(v).forEach((y) => voir(y, n + 1));
  };
  voir(x?.fields, 0); voir(x?.photo, 0); voir(x?.photoSrc, 0);
  return out;
}

/** Le texte d'une option à mettre dans le colis : jamais « oui » tout seul, jamais sans son nom (« Mousqueton : couleur bronze »). */
export function texteOption(o) {
  if (o.noel) return sansPrix(o.noel);
  const lib = sansPrix(o.libelle), det = sansPrix(o.detail);
  if (/^emballage$/i.test(lib)) return det || lib;
  if (!det || /^oui$/i.test(det)) return lib;
  // Un long libellé de fiche (« Ajouter un socle lumineux LED multicolore ») : la réponse suffit (« Avec socle LED »).
  if (lib.split(/\s+/).length > 4 || det.toLowerCase().includes(lib.toLowerCase())) return det;
  return `${lib} : ${det}`;
}

/** Les pièces de la commande, avec ce qu'il faut graver (une carte chacune). */
export function piecesDe(order) {
  const items = order.items || [];
  const specs = apparierSpec(items, order.spec || []);
  const pieces = [];
  const options = [];
  const dernier = Array.isArray(order.imagesEchangees) && order.imagesEchangees[0]?.de === "atelier" ? order.imagesEchangees[0] : null;
  items.forEach((it, i) => {
    const nom = String(it.name || "");
    const s = specs[i];
    if (!s) {
      // Ligne de devis : option (socle, boîte, texte en plus…) rattachée, ou vraie pièce décrite par son nom.
      if (OPTION_DEVIS.test(nom) || (!it.slug && /socle|emballage|coffret|boîte|boite/i.test(nom))) {
        if (PHYSIQUE.test(nom) && !/^(gravure|inscription|texte)/i.test(nom)) options.push({ t: `${(it.quantity || 1) > 1 ? `${it.quantity} × ` : ""}${sansPrix(nom)}`, emb: "", noel: "", img: "" }); // objet { t } : écrit en texte seul, la ligne sortait VIDE sur le papier (08/12/2026)
        else if (pieces.length) pieces[pieces.length - 1].infos.push(sansPrix(nom));
        return;
      }
      const [titre, ...suite] = nom.split(/\s+—\s+/);
      const n = lotDe(nom) * (Number(it.quantity) || 1);
      // Gravures du devis rangées sous la pièce (« Texte gravé « Castor » ») + pièce d'un complément (04/12/2026, 1XIZ5BKM).
      const textesDevis = (it.gravuresDevis || []).map((g) => ({ face: /«/.test(g.nom) ? sansPrix(g.nom).replace(/\s*«[^»]*»\s*/g, " ").trim() : "", texte: texteGravureDevis(g.nom) }));
      const infosDevis = [...(suite.length ? [sansPrix(suite.join(" — "))] : []), ...(it.complement ? [`➕ Ajouté après coup : #${it.complement.ref}${it.complement.devis ? ` (${it.complement.devis})` : ""} — même colis`] : [])];
      pieces.push({ q: n, nom: titre, chip: "", textes: textesDevis, infos: infosDevis, visuel: null, vlabel: "", photos: [] });
      return;
    }
    const p = getProductBySlug(s.slug);
    const titreVar = String(s.variantDetail || s.variantTitle || "").split(" — ")[0].trim();
    const n = lotDe(titreVar) * (Number(it.quantity) || 1);
    const emp = s.deuxEmplacement ? "face + fond" : EMPLACEMENT[s.emplacement] || "";
    const chip = [titreVar && !/^(à l'unité|unité)$/i.test(titreVar) && titreVar !== p?.name ? titreVar : "", p?.category === "verres" || /verre|flute|carafe|tumbler/.test(s.slug || "") ? emp : ""].filter(Boolean).join(" · ");
    const pol = policeDeGravure(s);
    const cls = getFontClass(String(s.fields?.police || "playfair"));
    const verres = eclaterParVerre(s);
    const estBijou = familleDe(p) === "bijoux";
    // Image : photo du BIJOU dans la couleur commandée ; sinon l'image à graver (dessin validé envoyé à la
    // cliente, puis le visuel enregistré à la commande, puis sa photo).
    const imageDe = (x, seul) => {
      if (estBijou) {
        const v = (p?.variants || []).find((y) => y.id === s.variantId);
        return { visuel: photoCommandee(order, s.slug, s.variantTitle).image || v?.image || (p?.images || [])[0] || null, vlabel: `Le bijou commandé${titreVar ? ` : ${titreVar}` : ""}` };
      }
      // 08/12/2026 (gérant, 0YKUM4A8 : « elle est où l'image ? ») : toujours une image. Dans l'ordre : le dessin validé envoyé
      // à la cliente, l'image à graver, sa photo, puis L'APERÇU QU'ELLE A VU en commandant, puis toute image de ses réglages.
      const aGraver = x.artworkImage || x.fields?.photo || x.photo || x.photoSrc || "";
      const apercu = x.previewImage || (verres.length > 1 ? "" : s.previewImage) || ""; // lot « chacun différent » : jamais l'aperçu d'un autre verre
      const src = (seul && dernier ? dernier.src : "") || (estImage(aGraver) ? aGraver : "") || (estImage(apercu) ? apercu : "") || imagesDesChamps(x)[0] || "";
      if (!estImage(src)) return { visuel: null, vlabel: "" };
      return { visuel: src, vlabel: seul && dernier && src === dernier.src ? "Dessin à graver (envoyé à la cliente)" : src === apercu ? "Aperçu vu par la cliente" : "Image à graver" };
    };
    // Consignes de secours quand la fiche n'a ni texte ni choix à écrire (créateurs : musique, carnet, support… ; modèles) :
    // les lignes de l'écran « À graver », sinon le résumé de la commande.
    const secours = (x) => {
      const out = [], imgs = [], grands = [];
      try {
        const c = consignesGravure(x) || {};
        const dire = (l) => {
          if (!l || !l.v || /^aucune?$/i.test(String(l.v))) return;
          const k = String(l.k).replace(/\s*·\s*(\+?[\d.,]+\s*€|offert|compris).*$/i, "");
          const cites = l.texte ? [...String(l.v).matchAll(/«\s*([^»]+?)\s*»/g)].map((m) => m[1]) : [];
          cites.forEach((c2, n) => grands.push({ face: n ? `${k} — ligne ${n + 1}` : k, texte: c2 })); // un texte à graver s'écrit en GRAND
          const v = String(l.v).replace(/, calculé à partir du lien.*$/i, "");
          if (!cites.length || String(l.v).replace(/«[^»]*»/g, "").replace(/texte|2ᵉ ligne|écriture.*$|[\s—,+-]/gi, "").length > 3) out.push(`${k} : ${v}`);
          // image d'une ligne : la photo / le logo de la cliente ou un de nos dessins numérotés (pas la photo d'un accessoire)
          if (estImage(l.img) && /^(\/api\/img\/|\/marque-pages\/dessins\/|data:image)/.test(l.img)) imgs.push(l.img);
        };
        (c.general || []).forEach(dire);
        (c.faces || []).forEach((f) => { if (f.vide) return; if ((f.lignes || []).length) out.push(`— ${f.nom} —`); (f.lignes || []).forEach(dire); });
      } catch { /* résumé ci-dessous */ }
      if (!out.length) String(x.personalization || s.personalization || "").split(/\s+·\s+|\s+\|\s+/).map((t) => t.trim()).filter((t) => t && !/\/api\/img\//.test(t)).slice(0, 10).forEach((t) => out.push(t));
      return { out: out.slice(0, 14), imgs, grands };
    };
    const seulSurLaCommande = items.filter((x, k) => specs[k]).length === 1;
    const carte = (x, q, titre, extraInfos = []) => {
      const g = gravurePapier(x);
      const infos = [...extraInfos];
      // Audit du 08/12/2026 : dans un lot « chacun différent », police, écriture et emplacement sont ceux de CE verre
      // (avant : ceux du verre actif sur toutes les cartes) ; en mode photo, l'écriture est « policePhoto ».
      const lot = verres.length > 1;
      let polX = pol; if (lot) { try { polX = policeDeGravure(x) || pol; } catch { polX = pol; } }
      const fx = x.fields || {};
      const clsX = getFontClass(String(((fx.gravure === "photo" || fx.mode === "photo") && fx.policePhoto) || fx.police || fx.policePhoto || "playfair"));
      const empX = lot ? (x.deuxEmplacement ? "face + fond" : EMPLACEMENT[x.emplacement] || "") : "";
      const chipX = lot ? [chip.replace(new RegExp(`( · )?${emp.replace(/[+]/g, "\\+")}$`), ""), empX].filter(Boolean).join(" · ") : chip;
      if (polX && g.grand.length) infos.unshift(`Police : ${polX.label}${polX.defaut ? " (proposée)" : ""}`);
      g.petit.forEach((t) => infos.push(t));
      if (!estBijou && x.artworkImageFond && x.artworkImageFond !== x.artworkImage) infos.push("Gravure du fond aussi : voir l'écran de la commande");
      const im = imageDe(x, seulSurLaCommande && verres.length < 2);
      let plus = [], grands = g.grand;
      if (!g.grand.length && !g.petit.length) { const sec = secours(x); sec.out.forEach((t) => infos.push(t)); plus = sec.imgs; grands = sec.grands; }
      // Les images de la cliente à graver (photo, logo), en plus de l'image principale.
      // Bijou : l'image principale est la photo du bijou ; la photo de la cliente à graver (+8 €) s'ajoute en vignette.
      const photos = [...(estBijou ? imagesDesChamps({ fields: x.fields }) : imagesDesChamps(x)), ...plus].filter((u, k, a) => u !== im.visuel && a.indexOf(u) === k).slice(0, 4);
      // Textes d'un modèle décoré (Fête des pères), thème et animaux des couverts : rangés dans « autres » à l'écran.
      try {
        const deja = (t) => [...infos, ...grands.map((g2) => g2.texte)].some((u) => String(u).includes(t));
        for (const l of (consignesGravure(x) || {}).autres || []) {
          if (!l || !l.v) continue;
          const brut = String(l.v), t = brut.replace(/\s{2,}\(écriture[^)]*\)\s*$/, "").trim();
          if (!t || deja(t)) continue;
          if (l.texte) { grands = [...grands, { face: l.k, texte: t }]; const e = brut.match(/\(écriture ([^)]*)\)\s*$/); if (e) infos.push(`${l.k} : écriture ${e[1]}`); }
          else infos.push(`${l.k} : ${brut}`);
        }
      } catch { /* la fiche sort quand même */ }
      const vis = im.visuel ? im : plus.length ? { visuel: plus[0], vlabel: "Dessin à graver" } : im;
      const reste = photos.filter((u) => u !== vis.visuel);
      if (!grands.length && !infos.length && (vis.visuel || reste.length)) infos.push("Image seule à graver, sans texte");
      return { q, nom: titre, chip: chipX, textes: grands.map((t) => ({ ...t, cls: clsX })), infos, ...vis, photos: reste };
    };
    if (verres.length > 1) {
      // Lot « chacun différent » : une carte PAR VERRE, avec sa photo et ses textes.
      verres.forEach((v) => pieces.push(carte(v, 1, `${p?.name || nom} — verre ${v.verre} / ${verres.length}`)));
      return;
    }
    pieces.push(carte(s, n, p?.name || nom.split(" — ")[0], n > 1 ? [`Même gravure sur les ${n}`] : []));
    return;
  });
  // Options vendues à mettre dans le colis (emballage, emballage de Noël…).
  for (const a of optionsCommande(order).articles || []) {
    for (const o of a.options || []) {
      if (!o.physique) continue;
      const det = texteOption(o);
      // 07/12/2026 (gérant, 00LARDKG : « pourquoi tu mets pas la photo de la boîte cadeau… mets-moi la photo des
      // accessoires que les gens commandent ») : la photo de l'emballage part aussi sur le papier.
      options.push({ t: `${a.quantite > 1 ? `${a.quantite} × ` : ""}${o.noel ? "🎄 " : ""}${det}`, emb: o.libelle === "Emballage" ? o.detail : "", noel: o.noel || "", img: o.img || "" });
    }
  }
  if (order.quoteEmballage) options.push({ t: sansPrix(order.quoteEmballage), emb: order.quoteEmballage, noel: "" });
  const cadeaux = String(order.cadeauChoix || "").split("+").filter(Boolean);
  if (cadeaux.length) options.push({ t: `🎁 Cadeau à glisser : ${cadeaux.map((c) => CADEAU[c] || c).join(" + ")}${order.cadeauPromis ? ` (${order.cadeauPromis})` : ""}` });
  const vus = new Set();
  // Fichiers à graver rangés par l'atelier dans la commande (« ✂️ FICHIER À GRAVER ») : ils partent sur le papier.
  // Commande sur devis sans fichier marqué : le dernier aperçu envoyé à la cliente.
  const atelier = (order.imagesEchangees || []).filter((x) => x.de === "atelier" && estImage(x.src));
  const marques = atelier.filter((x) => x.fichier).sort((a, b) => (a.at || 0) - (b.at || 0));
  const sansSpec = pieces.some((p) => !p.visuel && !(p.photos || []).length);
  const fichiers = (marques.length ? marques : sansSpec ? atelier.slice(0, 1) : []).slice(0, 8).map((x) => ({ src: x.src, note: x.note || "" }));
  return { pieces, options: options.filter((x) => !vus.has(x.t) && vus.add(x.t)), fichiers };
}

