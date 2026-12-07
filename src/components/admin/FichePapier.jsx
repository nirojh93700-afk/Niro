"use client";

// =============================================================================
// FICHE PAPIER — la feuille qui sort de l'imprimante pour une commande.
// -----------------------------------------------------------------------------
// Refaite le 03/12/2026 d'après la maquette validée https://claude.ai/artifact/6a5LMCcJh1S4HPxJcqBDaW
// (gérant : « le strict nécessaire en grand… trop d'informations qui servent à rien, c'est tout petit »,
// puis « il faut le nom, le prénom… l'adresse de livraison », « pour les bijoux, il me faut la photo du bijou »,
// « je valide, pousse »). Une page A4, en grand :
//   · n° de commande en très gros + date limite (ou 🚀 PRIORITAIRE en rouge) ;
//   · « LIVRER À » (nom, prénom, adresse ou point relais) + mode d'envoi + date de commande ;
//   · les alertes qui comptent (pays étranger, autre langue, geste promis, aperçu à valider, note) ;
//   · une carte par pièce : case, quantité, produit, couleur / taille / lot, TEXTE À GRAVER écrit en grand
//     DANS SA POLICE, police, et l'image : photo du BIJOU dans la couleur commandée, sinon l'image à graver ;
//   · « À ne pas oublier dans le colis » (emballage, socle, coffret, cadeau…) ;
//   · cases Gravé / Vérifié / Emballé / Étiquette.
// Retiré du papier (reste à l'écran) : prix, e-mail, téléphone, détail du prix, résumé technique, photo
// d'ambiance du produit. Styles : .fp2-* (globals.css, HORS @media print, voir la note .zone-impression).
// Mise à l'échelle sur UNE page : src/lib/impression.js (inchangé).
// Rendue dans un PORTAIL à la racine : à l'impression, seule cette feuille part à l'imprimante.
// =============================================================================

import { texteGravureDevis } from "@/lib/piecesCommande";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { paysDeLaCommande } from "@/lib/paysLivraison";
import { languesDeLaCommande, nomsLangues } from "@/lib/traductionGravure";
import { apparierSpec, eclaterParVerre } from "@/lib/orderSpec";
import { getProductBySlug } from "@/lib/products";
import { nomLivraison } from "@/lib/nomLivraison";
import { gravurePapier, policeDeGravure } from "@/lib/engravingSheet";
import { getFontClass } from "@/lib/fonts";
import { photoCommandee } from "@/lib/detailProduit";
import { optionsCommande } from "@/lib/optionsVendues";
import { delaiCommande, jourFr } from "@/lib/delaiCommande";
import { etatPrio } from "@/lib/prioritaire";
import { familleDe } from "@/lib/parProduit";
import PhotosEmballage from "@/components/admin/PhotosEmballage";
import { PhotosNoel } from "@/components/admin/OptionsVendues";

const CADEAU = { surprise: "Surprise", femme: "Plutôt femme", homme: "Plutôt homme" };
const EMPLACEMENT = { face: "face avant", fond: "fond du verre", deux: "face + fond" };
const OPTION_DEVIS = /^(socle|texte gravé|texte |gravure|inscription|boîte|boite|emballage|option|coffret|sac|pochette)/i;
const PHYSIQUE = /socle|boîte|boite|coffret|emballage|sac|pochette|étui|etui|câble|cable|écrin|ecrin/i;
const sansPrix = (t) => String(t || "").replace(/\s*\(\s*\+?\s*[\d.,]+\s*€\s*\)/g, "").replace(/\s*[—-]\s*[\d.,]+\s*€.*$/, "").replace(/\s*[—-]\s*offerte?$/i, " (offert)").trim();
const lotDe = (t) => Number((String(t || "").match(/lot de (\d+)/i) || [])[1] || (String(t || "").match(/^(\d+)\s+verres?\b/i) || [])[1] || 1);
const heure = (iso) => {
  const d = new Date(iso || 0);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }).replace(":", " h ");
};

/** « Livrer à » : nom + adresse (ou point relais), en lignes. */
function livrerA(order) {
  const nom = nomLivraison(order).complet || order.customerName || "";
  const r = String(order.relaisPoint || "").trim();
  if (r) {
    const parts = r.split(/\s+—\s+/).map((x) => x.trim()).filter(Boolean);
    const num = (parts.find((x) => /^n°/i.test(x)) || "").replace(/^n°\s*/i, "");
    const reste = parts.slice(1).filter((x) => !/^n°/i.test(x));
    return { nom, lignes: [`Point relais${num ? ` n° ${num}` : ""} : ${reste[0] || ""}`.trim(), ...reste.slice(1)] };
  }
  const a = order.shippingAddress || {};
  const pays = paysDeLaCommande(order);
  return {
    nom,
    lignes: [order.shippingCompany, a.line1, a.line2, [a.postal_code, String(a.city || "").toUpperCase()].filter(Boolean).join(" "), pays.etranger ? pays.nom.toUpperCase() : ""].filter(Boolean),
  };
}

/** Mode d'envoi court : « Mondial Relay — point relais », « Livraison à domicile »… */
function envoi(order) {
  const m = String(order.shippingMethod || "").trim();
  if (order.relaisPoint) return `${(String(order.relaisPoint).split(/\s+—\s+/)[0] || m.split(/\s+—\s+/)[0] || "Point relais").trim()} — point relais`;
  return m.split(/\s+—\s+/)[0] || "";
}

/** Les pièces de la commande, avec ce qu'il faut graver (une carte chacune). */
function piecesDe(order) {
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
        if (PHYSIQUE.test(nom) && !/^(gravure|inscription|texte)/i.test(nom)) options.push(`${(it.quantity || 1) > 1 ? `${it.quantity} × ` : ""}${sansPrix(nom)}`);
        else if (pieces.length) pieces[pieces.length - 1].infos.push(sansPrix(nom));
        return;
      }
      const [titre, ...suite] = nom.split(/\s+—\s+/);
      const n = lotDe(nom) * (Number(it.quantity) || 1);
      // Gravures du devis rangées sous la pièce (« Texte gravé « Castor » ») + pièce d'un complément (04/12/2026, 1XIZ5BKM).
      const textesDevis = (it.gravuresDevis || []).map((g) => ({ face: /«/.test(g.nom) ? sansPrix(g.nom).replace(/\s*«[^»]*»\s*/g, " ").trim() : "", texte: texteGravureDevis(g.nom) }));
      const infosDevis = [...(suite.length ? [sansPrix(suite.join(" — "))] : []), ...(it.complement ? [`➕ Ajouté après coup : #${it.complement.ref}${it.complement.devis ? ` (${it.complement.devis})` : ""} — même colis`] : [])];
      pieces.push({ q: n, nom: titre, chip: "", textes: textesDevis, infos: infosDevis, visuel: null, vlabel: "" });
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
      const src = (seul && dernier ? dernier.src : "") || x.artworkImage || x.fields?.photo || x.photo || x.photoSrc || "";
      if (!/^(\/|https?:|data:)/.test(String(src))) return { visuel: null, vlabel: "" };
      return { visuel: src, vlabel: seul && dernier && src === dernier.src ? "Dessin à graver (envoyé à la cliente)" : "Image à graver" };
    };
    const seulSurLaCommande = items.filter((x, k) => specs[k]).length === 1;
    const carte = (x, q, titre, extraInfos = []) => {
      const g = gravurePapier(x);
      const infos = [...extraInfos];
      if (pol && g.grand.length) infos.unshift(`Police : ${pol.label}${pol.defaut ? " (proposée)" : ""}`);
      g.petit.forEach((t) => infos.push(t));
      if (!estBijou && x.artworkImageFond && x.artworkImageFond !== x.artworkImage) infos.push("Gravure du fond aussi : voir l'écran de la commande");
      const im = imageDe(x, seulSurLaCommande && verres.length < 2);
      return { q, nom: titre, chip, textes: g.grand.map((t) => ({ ...t, cls })), infos, ...im };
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
      const det = sansPrix(o.noel || o.detail || o.libelle);
      // 07/12/2026 (gérant, 00LARDKG : « pourquoi tu mets pas la photo de la boîte cadeau… mets-moi la photo des
      // accessoires que les gens commandent ») : la photo de l'emballage part aussi sur le papier.
      options.push({ t: `${a.quantite > 1 ? `${a.quantite} × ` : ""}${o.noel ? "🎄 " : ""}${det}`, emb: o.libelle === "Emballage" ? o.detail : "", noel: o.noel || "" });
    }
  }
  if (order.quoteEmballage) options.push({ t: sansPrix(order.quoteEmballage), emb: order.quoteEmballage, noel: "" });
  const cadeaux = String(order.cadeauChoix || "").split("+").filter(Boolean);
  if (cadeaux.length) options.push({ t: `🎁 Cadeau à glisser : ${cadeaux.map((c) => CADEAU[c] || c).join(" + ")}${order.cadeauPromis ? ` (${order.cadeauPromis})` : ""}` });
  const vus = new Set();
  return { pieces, options: options.filter((x) => !vus.has(x.t) && vus.add(x.t)) };
}

export default function FichePapier({ order }) {
  const [pret, setPret] = useState(false);
  useEffect(() => setPret(true), []); // portail seulement côté navigateur
  if (!pret || typeof document === "undefined") return null;

  const ref = order.ref || (order.id || "").slice(-6);
  const prio = order.prioritaire ? etatPrio(order) : null;
  const d = delaiCommande(order);
  const pays = paysDeLaCommande(order);
  const langues = languesDeLaCommande(order);
  const liv = livrerA(order);
  const { pieces, options } = piecesDe(order);
  const compact = pieces.length > 2;
  const imagesCliente = order.surMesure ? (order.imagesEchangees || []).filter((x) => x.de !== "atelier").slice(0, 6) : [];

  const alertes = [];
  if (prio?.etat === "apercu") alertes.push("Prioritaire EN PAUSE : aperçu à faire valider par le client avant de graver");
  if (pays.etranger) alertes.push(`${pays.drapeau} À ENVOYER EN ${pays.nom.toUpperCase()} : affranchir pour l'international`);
  if (langues.length) alertes.push(`🌐 Gravure en ${nomsLangues(langues)} — pas en français : graver le fichier, jamais recopié à la main`);
  if (order.alerteInterne) alertes.push(`Geste promis : ${order.alerteInterne}`);
  if (Array.isArray(order.alerteImage) && order.alerteImage.length) alertes.push(`Date dans l'image — à regarder avant de graver (${order.alerteImage.length} ${order.alerteImage.length > 1 ? "images" : "image"}, détail à l'écran)`);
  if (order.adminNote) alertes.push(`Note : ${order.adminNote}`);

  return createPortal(
    <div className="zone-impression fp2">
      <header className="fp2-tete">
        <div className="fp2-ref">#{ref}</div>
        {prio ? (
          <div className="fp2-prio">🚀 PRIORITAIRE — à déposer avant {prio.jourTexte}, {prio.transporteur?.ferme || 18} h</div>
        ) : d ? (
          <div className="fp2-dl">⏱ À expédier avant {jourFr(d.limite)}</div>
        ) : null}
      </header>

      <div className="fp2-qui">
        <div className="fp2-liv">
          <div className="fp2-liv-t">Livrer à</div>
          <div className="fp2-liv-n">{liv.nom || "—"}</div>
          {liv.lignes.map((l, i) => <div key={i} className="fp2-liv-a">{l}</div>)}
        </div>
        <div className="fp2-cote">
          <div className="fp2-env">{envoi(order)}</div>
          <div className="fp2-dt">Commandée le {heure(order.createdAt)}</div>
          {order.quoteNumber ? <div className="fp2-dt">Devis {order.quoteNumber}</div> : null}
        </div>
      </div>

      {alertes.map((a, i) => <div key={i} className="fp2-al">⚠️ {a}</div>)}

      <div className={`fp2-grille${compact ? " g2" : ""}`}>
        {pieces.map((p, i) => (
          <section key={i} className={`fp2-pc${compact ? " cp" : ""}`}>
            <div className="fp2-pc-h">
              <span className="fp2-ck">☐</span><b className="fp2-q">{p.q} ×</b><span className="fp2-nm">{p.nom}</span>
              {p.chip ? <span className="fp2-var">{p.chip}</span> : null}
            </div>
            <div className="fp2-pc-b">
              <div className="fp2-pc-l">
                {p.textes.map((t, k) => (
                  <div key={k} className="fp2-tx">
                    {p.textes.length > 1 || /verre/i.test(t.face) ? <div className="fp2-tx-f">{t.face}</div> : null}
                    <div className={`fp2-tx-v ${t.cls}`}>{t.texte}</div>
                  </div>
                ))}
                {p.infos.length ? <ul>{p.infos.map((x, k) => <li key={k}>{x}</li>)}</ul> : null}
              </div>
              {p.visuel ? (
                <figure className="fp2-vis">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.visuel} alt="" />
                  <figcaption>{p.vlabel}</figcaption>
                </figure>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      {imagesCliente.length ? (
        <div className="fp2-imgs">
          <div className="fp2-op-t">Images reçues du client</div>
          <div className="fp2-imgs-l">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {imagesCliente.map((x) => <img key={x.src} src={x.src} alt="" />)}
          </div>
        </div>
      ) : null}

      {options.length ? (
        <div className="fp2-op">
          <div className="fp2-op-t">À ne pas oublier dans le colis</div>
          {options.map((x, i) => (
            <div key={i} className="fp2-op-i">
              <span className="fp2-ck">☐</span>
              <span className="fp2-op-x">{x.t}
                {x.emb ? <PhotosEmballage detail={x.emb} petit /> : null}
                {x.noel ? <PhotosNoel texte={x.noel} petit /> : null}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      <footer className="fp2-pied">
        <span><span className="fp2-ck">☐</span> Gravé</span>
        <span><span className="fp2-ck">☐</span> Vérifié (orthographe, police)</span>
        <span><span className="fp2-ck">☐</span> Emballé</span>
        <span><span className="fp2-ck">☐</span> Étiquette</span>
      </footer>
    </div>,
    document.body
  );
}
