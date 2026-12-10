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

import { piecesDe } from "@/lib/fichePapier";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { paysDeLaCommande } from "@/lib/paysLivraison";
import { languesDeLaCommande, nomsLangues } from "@/lib/traductionGravure";
import { nomLivraison } from "@/lib/nomLivraison";
import { delaiCommande, jourFr } from "@/lib/delaiCommande";
import { etatPrio } from "@/lib/prioritaire";
import PhotosEmballage from "@/components/admin/PhotosEmballage";
import { PhotosNoel } from "@/components/admin/OptionsVendues";
import TamponValide from "@/components/admin/TamponValide";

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
  const { pieces, options, fichiers } = piecesDe(order);
  const compact = pieces.length > 2;
  // Images reçues du client : commande sur mesure, ou toute commande dont une pièce n'a aucune image (08/12/2026).
  const sansImage = pieces.some((p) => !p.visuel && !(p.photos || []).length);
  const imagesCliente = order.surMesure || sansImage ? (order.imagesEchangees || []).filter((x) => x.de !== "atelier").slice(0, 6) : [];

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

      <TamponValide order={order} taille="moyen" />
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
              {p.visuel || (p.photos || []).length ? (
                <figure className="fp2-vis">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.visuel ? <img src={p.visuel} alt="" /> : null}
                  {p.visuel ? <figcaption>{p.vlabel}</figcaption> : null}
                  {(p.photos || []).length ? (
                    <div className="fp2-vis-ph">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.photos.map((u) => <img key={u} src={u} alt="" />)}
                      <figcaption>{p.photos.length > 1 ? "Images de la cliente à graver" : "Image de la cliente à graver"}</figcaption>
                    </div>
                  ) : null}
                </figure>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      {fichiers.length ? (
        <div className="fp2-imgs">
          <div className="fp2-op-t">{fichiers.length > 1 ? "Fichiers à graver (préparés par l'atelier)" : "Fichier à graver (préparé par l'atelier)"}</div>
          <div className="fp2-imgs-l">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {fichiers.map((x) => <img key={x.src} src={x.src} alt="" />)}
          </div>
        </div>
      ) : null}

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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {x.img ? <img className="fp2-op-img" src={x.img} alt="" /> : null}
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
