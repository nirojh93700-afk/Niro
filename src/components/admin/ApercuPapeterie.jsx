"use client";

// APERÇU DE LA COMMANDE, TEL QUE LA CLIENTE L'A VU (09/11/2026, gérant : « sur le carnet je sais pas comment la cliente
// a choisi la gravure… je veux l'aperçu de la commande, comment le client a choisi, pour toutes les commandes »).
// Le carnet, les marque-pages et le gobelet n'enregistrent pas d'image : on REDESSINE ici la gravure avec le MÊME
// code que leur fiche (Gravure du carnet, Signet des marque-pages, GobeletPreview), à partir des réglages enregistrés.
// Marche donc aussi pour les commandes déjà passées.

import "@/app/marque-pages.css";
import "@/app/marque-pages-site.css";
import { Gravure } from "@/components/carnet/CarnetFiche";
import { Signet, itemsDe } from "@/components/marquePages/MarquePagesFiche";
import { cnNormaliser, cnFaceGravee, CN_FACES } from "@/lib/carnet";
import { mpNormaliser } from "@/lib/marquePages";
import { gobeletElements, GOB_PLACES } from "@/lib/gobeletParcours";
import { getFontClass } from "@/lib/fonts";
import GobeletMorceaux from "@/components/admin/GobeletMorceaux";
import { useEffect } from "react";
import { langueActive, textesEnLangue } from "@/lib/traductionGravure";
import { chargerPoliceLangue } from "@/lib/policeLangueClient";

// Gravure dans une autre langue (09/11/2026) : l'aperçu prend l'écriture de la langue, comme sur la fiche.
function useLangue(item) {
  const f = item?.fields || {};
  const code = langueActive(f) ? f.langue : "";
  const lettres = code ? textesEnLangue(f).map((t) => t.grave).join("") : "";
  useEffect(() => { if (code && lettres) chargerPoliceLangue(code, lettres + "0123456789."); }, [code, lettres]);
  return code;
}

export const aApercuPapeterie = (p) => Boolean(p?.carnet || p?.marquePages || p?.gobeletParcours);

const legende = { fontSize: "0.72rem", fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: "#5a4d2c", margin: "0 0 4px" };
const note = { fontSize: "0.74rem", color: "#888", marginTop: 4 };

function Carnet({ item, p, largeur }) {
  const langue = useLangue(item);
  const norme = cnNormaliser(p, item.fields?.cn);
  const v = (p.variants || []).find((x) => x.id === item.variantId) || p.variants?.[0];
  if (!norme || !v) return <div style={note}>Aperçu impossible : réglages du carnet absents.</div>;
  const couleur = String(v.title || "").toLowerCase();
  const photo = (side) => (side === "dos" ? `/carnet/dos-${couleur}.jpg` : v.image);
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      {CN_FACES.map(([side, nom]) => (
        <div key={side} style={{ width: largeur, maxWidth: "100%" }}>
          <div style={legende}>{nom} · {v.title}</div>
          <div className="gallery-main" style={{ width: "100%", boxShadow: "none", borderRadius: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo(side)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <Gravure v={norme.v} side={side} couleur={couleur} police={norme.police} langue={langue} />
          </div>
          {!cnFaceGravee(norme.v, side) ? <div style={note}>Rien à graver sur cette face.</div> : null}
        </div>
      ))}
    </div>
  );
}

function MarquePages({ item, p, H }) {
  const langue = useLangue(item);
  const norme = mpNormaliser(p, item.fields?.mp);
  if (!norme) return <div style={note}>Aperçu impossible : réglages des marque-pages absents.</div>;
  const modele = p.marquePages.modele;
  return (
    <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
      {norme.slots.map((s, i) => {
        const v = (p.variants || []).find((x) => x.id === s.c);
        // Modèle sans gravure (métal) : pas de tracé de gravure, la photo du tableau choisi suffit.
        if (!p.marquePages.gravure) {
          return (
            <div key={i}>
              <div style={legende}>{norme.slots.length > 1 ? `Marque-page ${i + 1} · ` : ""}{v?.title || ""}</div>
              {v?.image ? <img src={v.image} alt={v.title || ""} style={{ height: H, width: "auto", borderRadius: 6, display: "block" }} /> : null}
              <div style={note}>Sans gravure.</div>
            </div>
          );
        }
        const items = itemsDe(s.v, norme.police, langue);
        return (
          <div key={i}>
            <div style={legende}>{norme.slots.length > 1 ? `Marque-page ${i + 1} · ` : ""}{v?.title || ""}</div>
            <div className="mq-apw" style={{ justifyContent: "flex-start" }}>
              {["face", "dos"].map((side) => <Signet key={side} modele={modele} side={side} items={items} H={H} couleur={v?.title} />)}
            </div>
            {p.marquePages.gravure && !items.length ? <div style={note}>Sans gravure.</div> : null}
          </div>
        );
      })}
    </div>
  );
}

// GOBELET : un dessin PAR CÔTÉ gravé (29/11/2026, gérant, commande 1IZKVIOB : tout était sur le côté droit et l'aperçu
// ne montrait que la face, vide). Chaque côté : le petit gobelet tourné comme la cliente l'a vu (anse du bon côté) +
// la photo du gobelet de sa couleur avec chaque élément à sa place (haut / milieu / bas…), le texte dans SON écriture.
// La photo du gobelet montre l'anse à GAUCHE : pour le côté droit on la retourne (anse à droite). Le corps est
// décalé de l'anse : centre ≈ 58 % (anse à gauche) ou 42 % (anse à droite).
const ZONE_Y = { milieu: 52, haut: 39, bas: 65, gauche: 52, droite: 52 };
const ZONE_DX = { gauche: -11, droite: 11 };
const COTES_ORDRE = ["face", "gauche", "droite", "tour", "atelier"];
const COTE_TITRE = { face: "Face — à l'opposé de l'anse", gauche: "Côté gauche — l'anse à gauche", droite: "Côté droit — l'anse à droite", tour: "Tout autour", atelier: "Endroit au choix de l'atelier" };

function MiniGob({ cote }) {
  const g = "#a98935", trait = "#8a7a5c";
  const anse = cote === "gauche" ? "M20 25h-6a4 4 0 0 0-4 4v19a4 4 0 0 0 4 4h7.5" : cote === "face" ? null : "M44 25h6a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4h-7.5";
  return (
    <svg viewBox="0 0 64 80" width="44" height="55" aria-hidden="true">
      {anse && <path d={anse} fill="none" stroke={trait} strokeWidth="4" strokeLinecap="round" />}
      <path d="M36 12l4-9" stroke={trait} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="18" y="11" width="28" height="8" rx="2.5" fill="#efe7d6" stroke={trait} strokeWidth="1.8" />
      <path d="M19 19h26l-2.6 30-3 26H24.6l-3-26z" fill="#fbf7ee" stroke={trait} strokeWidth="1.8" strokeLinejoin="round" />
      {cote === "tour" ? <path d="M20.2 33h23.6l-.9 12H21.1z" fill={g} /> : cote === "atelier" ? null : <rect x="26" y="29" width="12" height="18" rx="2.5" fill={g} />}
    </svg>
  );
}

function ElementGob({ e, cfg }) {
  const police = getFontClass(e.police || "");
  const texte = { fontSize: 15, lineHeight: 1.1, color: "#2b2620", textAlign: "center", textShadow: "0 0 3px #fff, 0 0 6px #fff" };
  if (e.kind === "dessin") return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cfg?.dessinUnite ? <img src={`${cfg.dessinUnite}${String(e.num).padStart(2, "0")}.webp`} alt="" style={{ width: 54, height: 46, objectFit: "contain", mixBlendMode: "multiply" }} /> : null}
      <span style={{ fontSize: 10, fontWeight: 800, background: "#a98935", color: "#fff", borderRadius: 8, padding: "0 5px" }}>dessin n° {e.num}</span>
    </span>
  );
  if (e.kind === "cadre") return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", border: "2px dashed #a98935", borderRadius: 10, padding: "3px 8px", background: "rgba(255,255,255,.7)" }}>
      <span className={police} style={texte}>{e.nom || ""}</span>
      <span style={{ fontSize: 10, fontWeight: 800, color: "#8a6d1f" }}>cadre n° {e.num}</span>
    </span>
  );
  if (e.kind === "lettre") return <span className={police} style={{ ...texte, fontSize: 14 }}><b style={{ fontSize: 22 }}>{e.lettre}</b> {e.nom}</span>;
  if (e.kind === "photo") return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {e.photo ? <img src={e.photo} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 6, border: "2px solid #fff" }} /> : <span style={{ fontSize: 11 }}>Photo</span>}
      {e.sous ? <span className={police} style={{ ...texte, fontSize: 12 }}>{e.sous}</span> : null}
    </span>
  );
  return <span className={police} style={texte}>{e.texte || ""}</span>;
}

// Créez votre gobelet (29/11/2026) : la commande porte l'image de chaque côté, telle que la cliente l'a vue, et le
// fichier à graver de chaque côté (encre noire sur blanc, cadrée sur la partie droite du gobelet), à télécharger.
const COTE_NOM = { face: "Face", gauche: "Côté gauche", droite: "Côté droit" };
function GobeletCreation({ g, papier }) {
  const lien = { display: "inline-block", marginTop: 4, fontSize: "0.74rem", fontWeight: 700, color: "#7c5a14", textDecoration: "underline" };
  const cotes = ["face", "gauche", "droite"].filter((c) => g.apercus?.[c] || g.fichiers?.[c]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: "100%" }}>
      <div style={legende}>Le gobelet tel que la cliente l&apos;a créé</div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {cotes.map((c) => (
          <div key={c} style={{ width: papier ? 130 : 190, maxWidth: "100%" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#5a4d2c", marginBottom: 3 }}>{COTE_NOM[c]}</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {g.apercus?.[c] ? <img src={g.apercus[c]} alt={COTE_NOM[c]} style={{ width: "100%", display: "block", borderRadius: 8, border: "1px solid #e7d9bd" }} /> : null}
            {g.fichiers?.[c] && !papier ? <a href={g.fichiers[c]} download={`gobelet-${c}.png`} target="_blank" rel="noreferrer" style={lien}>⬇ Fichier à graver — {COTE_NOM[c]}</a> : null}
          </div>
        ))}
      </div>
      {(g.tour || []).filter((x) => x.fichier || x.texte).map((x, i) => (
        <div key={i}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#5a4d2c", marginBottom: 3 }}>Tout autour, {x.place === "haut" ? "en haut" : "en bas"} : « {x.texte} » (fichier déroulé sur tout le tour)</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {x.fichier ? <img src={x.fichier} alt="" style={{ width: "100%", maxWidth: 420, display: "block", border: "1px solid #e7d9bd", background: "#fff" }} /> : null}
          {x.fichier && !papier ? <a href={x.fichier} download={`gobelet-tout-autour-${i + 1}.png`} target="_blank" rel="noreferrer" style={lien}>⬇ Fichier à graver — tout autour</a> : null}
        </div>
      ))}
      <div style={note}>Fichiers à graver : encre en noir sur blanc, cadrés sur la partie droite du gobelet (jamais la partie qui se rétrécit).</div>
    </div>
  );
}

function Gobelet({ item, p, papier = false }) {
  const g = item.gobelet;
  if (g && Object.values(g.apercus || {}).some(Boolean)) return <GobeletCreation g={g} papier={papier} />;
  const v = (p.variants || []).find((x) => x.id === item.variantId) || (p.variants || []).find((x) => x.title === item.variantTitle) || p.variants?.[0];
  const cfg = p.gobeletParcours || {};
  const els = gobeletElements(item.fields || {}).filter((e) => e.kind !== "sous");
  const cotes = COTES_ORDRE.filter((c) => els.some((e) => (e.side || "face") === c));
  if (!els.length) return <div style={note}>Sans gravure.</div>;
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      {cotes.map((c) => {
        const ici = els.filter((e) => (e.side || "face") === c);
        return (
          <div key={c} style={{ width: 230, maxWidth: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <MiniGob cote={c} />
              <div style={legende}>{COTE_TITRE[c]} · {v?.title || ""}</div>
            </div>
            <div style={{ position: "relative", width: "100%", aspectRatio: "3/4", background: "#faf7f1", borderRadius: 12, overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v?.image || p.images?.[0]} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: 0.85, transform: c === "droite" ? "scaleX(-1)" : "none" }} />
              {c === "atelier" ? (
                <div style={{ position: "absolute", left: 8, right: 8, top: "40%", display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
                  {ici.map((e, i) => <ElementGob key={i} e={e} cfg={cfg} />)}
                </div>
              ) : ici.map((e, i) => {
                const x = (c === "droite" ? 42 : 58) + (ZONE_DX[e.zone] || 0);
                const y = ZONE_Y[e.zone] || ZONE_Y.milieu;
                return (
                  <div key={i} style={{ position: "absolute", left: x + "%", top: y + "%", transform: "translate(-50%,-50%)", maxWidth: "62%" }}>
                    <ElementGob e={e} cfg={cfg} />
                  </div>
                );
              })}
            </div>
            <ol style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: "0.74rem", color: "#5a4d2c" }}>
              {ici.map((e, i) => <li key={i}>{GOB_PLACES[e.zone] || (c === "atelier" ? "à placer par l'atelier" : "au milieu")} : {e.kind === "dessin" ? `dessin n° ${e.num}` : e.kind === "cadre" ? `cadre n° ${e.num} avec « ${e.nom} »` : e.kind === "lettre" ? `lettre ${e.lettre} avec « ${e.nom} »` : e.kind === "photo" ? "photo" : `« ${e.texte} »`}</li>)}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

export default function ApercuPapeterie({ item, p, papier = false }) {
  if (p?.carnet) return <Carnet item={item} p={p} largeur={papier ? 150 : 230} />;
  if (p?.marquePages) return <MarquePages item={item} p={p} H={papier ? 170 : 240} />;
  // 30/11/2026 : sous le fichier assemblé, chaque morceau seul à télécharger (pas sur la fiche imprimée).
  if (p?.gobeletParcours) return papier ? <Gobelet item={item} p={p} papier /> : (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: "100%" }}>
      <Gobelet item={item} p={p} />
      <GobeletMorceaux item={item} p={p} />
    </div>
  );
  return null;
}
