"use client";

// OÙ GRAVER, POUR TOUT PRODUIT QUI N'A NI 3D NI IMAGE ENREGISTRÉE À LA COMMANDE — 29/11/2026
// (gérant : « il faut que je vois où graver, je t'ai demandé pour toutes les commandes … tu dois regarder si c'est
// fait comme ça pour les produits »).
// Avant : le texte flottait au milieu de la photo, à côté de la plaque. Maintenant :
//  1. la photo de la COULEUR commandée, avec chaque endroit à graver entouré en doré ;
//  2. chaque gravure dessinée à plat (barre, cœur, rond…), avec son intitulé (« Recto », « Bague », « 2e cœur »…)
//     et le texte de la cliente dans sa police.
// Les zones sont relevées à la main sur chaque photo (fraction de l'image). Photo sans zone relevée : pas
// d'anneau, la fiche le dit, et l'intitulé de chaque gravure dit l'endroit (jamais un endroit inventé).
// Garde-fou : tools/tests/ou-graver.mjs fait échouer le build de test si un produit gravable n'a pas de visuel.

import { getFontClass } from "@/lib/fonts";
import { photoCommandee } from "@/lib/detailProduit";
import { PIECES, champsTexte, sansChamp, zonesDe, formeDuChamp, sansPrix } from "@/lib/ouGraver";
export { aApercuBijou, bijouPrioritaire } from "@/lib/ouGraver";

const legende = { fontSize: "0.72rem", fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: "#5a4d2c", margin: "0 0 4px" };
const note = { fontSize: "0.74rem", color: "#888", marginTop: 4 };

function PhotoAvecZones({ src, zones, largeur }) {
  return (
    <div style={{ position: "relative", width: largeur, maxWidth: "100%", borderRadius: 10, overflow: "hidden", border: "1px solid #e7d9bd" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" style={{ width: "100%", display: "block" }} />
      {zones.map(({ z }, i) => (
        <div key={"r" + i} aria-hidden="true" style={{
          position: "absolute", left: z[0] * 100 + "%", top: z[1] * 100 + "%",
          width: z[2] * 100 + "%", height: 0, paddingBottom: z[3] * 100 + "%",
          transform: `translate(-50%, -50%) rotate(${z[4]}deg)`,
          border: "2.5px solid #d4a017", borderRadius: 999, boxShadow: "0 0 0 2px rgba(255,255,255,.85), 0 0 12px rgba(212,160,23,.8)",
        }} />
      ))}
      {zones.map(({ z, t }, i) => (
        <span key={"t" + i} style={{
          position: "absolute", left: Math.min(0.8, Math.max(0.2, z[0])) * 100 + "%",
          top: Math.min(0.92, Math.max(0.02, z[1] > 0.5 ? z[1] - Math.max(z[3], 0.06) - 0.12 : z[1] + Math.max(z[3], 0.06) + 0.05)) * 100 + "%",
          transform: "translateX(-50%)", background: "#d4a017", color: "#fff", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 999, whiteSpace: "nowrap",
        }}>{t}</span>
      ))}
    </div>
  );
}

const FORMES = {
  coeur: { svg: "M50 80 C20 60 2 44 2 24 C2 10 13 2 26 2 C37 2 45 8 50 17 C55 8 63 2 74 2 C87 2 98 10 98 24 C98 44 80 60 50 80 Z", vb: "0 0 100 82", h: 0.82, ty: "40%", zw: 0.62, zh: 0.45 },
  rond: { svg: "M50 2 A48 48 0 1 1 49.9 2 Z", vb: "0 0 100 100", h: 1, ty: "50%", zw: 0.72, zh: 0.55 },
  goutte: { svg: "M50 2 C80 30 96 55 96 72 C96 90 75 98 50 98 C25 98 4 90 4 72 C4 55 20 30 50 2 Z", vb: "0 0 100 100", h: 1, ty: "66%", zw: 0.7, zh: 0.4 },
};

function PieceAPlat({ forme = "barre", ratio = 4, texte, police, titre, largeur }) {
  const F = FORMES[forme];
  const W = F ? Math.min(largeur, 170) : largeur;
  const H = F ? W * F.h : forme === "carre" ? W * 0.4 : forme === "carte" ? W / 1.5 : Math.max(34, W / ratio);
  const lignes = String(texte || "").split("\n").map((s) => s.trim()).filter(Boolean);
  const plusLongue = Math.max(1, ...lignes.map((l) => l.length));
  const zoneW = F ? W * F.zw : W * 0.88;
  const zoneH = F ? H * F.zh : H * 0.82;
  const taille = Math.max(8, Math.min(30, (zoneH / Math.max(1, lignes.length)) * 0.8, zoneW / (0.56 * plusLongue)));
  return (
    <div>
      {titre ? <div style={{ fontSize: 11, fontWeight: 700, color: "#5a4d2c", marginBottom: 3 }}>{titre}</div> : null}
      <div style={{ position: "relative", width: W, height: H, maxWidth: "100%" }}>
        {F ? (
          <svg viewBox={F.vb} width={W} height={H} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
            <path d={F.svg} fill="#f4efe3" stroke="#b9a678" strokeWidth="1.4" />
          </svg>
        ) : (
          <div style={{ position: "absolute", inset: 0, background: "#f4efe3", border: "1.4px solid #b9a678", borderRadius: Math.min(10, H / 3) }} />
        )}
        <div className={getFontClass(police || "playfair")} style={{
          position: "absolute", left: "50%", top: F ? F.ty : "50%", transform: "translate(-50%, -50%)", width: zoneW,
          textAlign: "center", fontSize: taille, lineHeight: 1.15, color: "#2c2414", whiteSpace: "nowrap",
        }}>
          {lignes.map((l, i) => <div key={i}>{l}</div>)}
        </div>
      </div>
    </div>
  );
}

export default function ApercuBijou({ item, p, papier = false }) {
  const f = item?.fields || {};
  const titreOption = item.variantTitle || item.variantDetail || "";
  const { image } = photoCommandee(null, p.slug, titreOption) || {};
  const src = image || p.images?.[0];
  const largeur = papier ? 170 : 240;

  if (p.slug === "puzzle-photo-grave") {
    const pieces = (String(titreOption).match(/\d+/) || [])[0];
    return (
      <div style={{ width: 300, maxWidth: "100%" }}>
        <div style={legende}>Puzzle{pieces ? ` · ${pieces} pièces` : ""} — la photo couvre tout le puzzle</div>
        {item.photoSrc ? (
          <div style={{ position: "relative", borderRadius: 8, overflow: "hidden", border: "1px solid #e7d9bd" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.photoSrc} alt="Photo de la cliente" style={{ width: "100%", display: "block", filter: "grayscale(1)" }} />
            <svg viewBox="0 0 6 4" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden="true">
              {[1, 2, 3, 4, 5].map((x) => <line key={"x" + x} x1={x} y1="0" x2={x} y2="4" stroke="#fff" strokeOpacity=".7" strokeWidth=".03" />)}
              {[1, 2, 3].map((y) => <line key={"y" + y} x1="0" y1={y} x2="6" y2={y} stroke="#fff" strokeOpacity=".7" strokeWidth=".03" />)}
            </svg>
          </div>
        ) : <div style={note}>Photo de la cliente absente de la commande.</div>}
        <div style={note}>Photo de la cliente, en noir et blanc comme la gravure. Les traits blancs ne servent qu'à rappeler les pièces.</div>
      </div>
    );
  }

  if (sansChamp(p)) {
    return (
      <div style={{ width: largeur, maxWidth: "100%" }}>
        <div style={legende}>{titreOption || p.name} — sans gravure</div>
        <PhotoAvecZones src={src} zones={[]} largeur={largeur} />
        <div style={note}>Ce produit ne se grave pas : rien à graver, seulement à préparer.</div>
      </div>
    );
  }

  const piece = PIECES[p.slug] || {};
  const zones = piece.inconnu ? [] : zonesDe(src);
  const faces = champsTexte(p)
    .filter((c) => String(f[c.key] || "").trim())
    .map((c) => ({ ...formeDuChamp(p, c), titre: champsTexte(p).length > 1 ? sansPrix(c.label) || c.key : "", texte: f[c.key] }));
  const photoCliente = item.photoSrc && (p.personalizationFields || []).some((c) => c.type === "photo");
  const endroit = piece.nom ? `À graver : ${piece.nom}.` : "";
  return (
    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "flex-start", maxWidth: "100%" }}>
      <div style={{ width: largeur, maxWidth: "100%" }}>
        <div style={legende}>{titreOption || "Photo"} — où graver</div>
        <PhotoAvecZones src={src} zones={zones} largeur={largeur} />
        <div style={note}>
          {zones.length ? endroit || "Entouré en doré : l'endroit à graver." : `⚠️ Endroit non repéré sur cette photo${piece.nom ? " : " + piece.nom : " : voir l'intitulé de chaque gravure"}.`}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: largeur, maxWidth: "100%" }}>
        <div style={legende}>Gravure, à plat</div>
        {faces.length ? faces.map((fa, i) => <PieceAPlat key={i} {...fa} police={f.police} largeur={papier && fa.forme === "coeur" ? 100 : largeur} />)
          : !photoCliente ? <div style={note}>Aucun texte à graver dans la commande.</div> : null}
        {photoCliente ? (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#5a4d2c", marginBottom: 3 }}>Photo à graver</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.photoSrc} alt="Photo de la cliente" style={{ width: Math.min(largeur, 160), display: "block", borderRadius: 8, border: "1px solid #e7d9bd", filter: "grayscale(1)" }} />
          </div>
        ) : null}
        <div style={note}>Police : {f.police || "non choisie (Playfair par défaut)"}. Le texte exact est dans « À graver ».</div>
      </div>
    </div>
  );
}
