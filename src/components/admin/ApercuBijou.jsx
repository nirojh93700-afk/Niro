"use client";

// OÙ GRAVER, POUR LES BIJOUX SANS APERÇU 3D, LE PUZZLE ET LES BIJOUX SANS GRAVURE — 29/11/2026
// (gérant : « il faut que je vois où graver, je t'ai demandé pour toutes les commandes »).
// Avant : le texte flottait au milieu de la photo, à côté de la plaque. Maintenant :
//  1. la photo de la COULEUR commandée, avec la plaque entourée en doré (« à graver ici ») ;
//  2. la plaque dessinée à plat, avec le texte de la cliente dans sa police, recto / verso s'il y en a deux.
// Les zones sont relevées à la main sur chaque photo (fraction de l'image : centre, longueur, épaisseur, angle).
// Une photo sans zone connue : pas d'anneau, et la fiche le dit (jamais un endroit inventé).

import { getFontClass } from "@/lib/fonts";
import { photoCommandee } from "@/lib/detailProduit";

// nom du fichier → [cx, cy, longueur, épaisseur, angle en degrés]
const ZONES = {
  "bracelet-plaque-breloque-dore-coeur.jpg": [0.68, 0.64, 0.34, 0.09, -32],
  "bracelet-plaque-breloque-dore-etoile.jpg": [0.63, 0.63, 0.42, 0.09, -23],
  "bracelet-plaque-breloque-argente-coeur.jpg": [0.51, 0.74, 0.42, 0.08, -8],
  "bracelet-plaque-breloque-argente-etoile.jpg": [0.49, 0.68, 0.43, 0.08, -3],
  "bracelet-plaque-breloque-argente-papillon.jpg": [0.51, 0.71, 0.43, 0.08, -3],
  "bracelet-homme-plaque-1.jpg": [0.51, 0.28, 0.32, 0.13, 90],
  "bracelet-homme-plaque-4.jpg": [0.56, 0.34, 0.32, 0.14, -8],
  "bracelet-homme-plaque-3.jpg": [0.56, 0.33, 0.32, 0.14, -8],
  "bracelet-gourmette-plaque-1.jpg": [0.66, 0.64, 0.36, 0.1, -34],
  "bracelet-gourmette-plaque-5.jpg": [0.62, 0.56, 0.32, 0.09, -24],
  "bracelet_cuir_tresse_a_graver_argente.jpg": [0.42, 0.4, 0.67, 0.12, 113],
  "bracelet_cuir_tresse_a_graver_dore.jpg": [0.45, 0.33, 0.58, 0.12, 122],
  "bracelet_cuir_tresse_a_graver_noir.jpg": [0.43, 0.36, 0.66, 0.12, 124],
  "bracelet-homme-deux-rangs-blanc.jpg": [0.3, 0.41, 0.36, 0.07, 2],
  "collier-double-coeur-1.jpg": [0.71, 0.8, 0.26, 0.22, 0],
  "collier-double-coeur-5.jpg": [0.72, 0.78, 0.26, 0.22, 0],
  "collier-double-coeur-8.jpg": [0.65, 0.78, 0.26, 0.22, 0],
  "bracelet_femme_coeur_a_graver_dore.jpg": [0.73, 0.72, 0.2, 0.15, -10],
  "coeur-or-rose.jpg": [0.45, 0.52, 0.28, 0.2, 0],
  "coeur-argente.jpg": [0.47, 0.53, 0.28, 0.2, 0],
  "coeur-multicolore.jpg": [0.5, 0.55, 0.28, 0.2, 0],
  "bracelet-cordon-plaque-1.jpg": [0.4, 0.62, 0.22, 0.09, -12],
  "bracelet-cordon-plaque-2.jpg": [0.39, 0.59, 0.22, 0.09, -12],
  "bracelet-cordon-plaque-3.jpg": [0.4, 0.61, 0.22, 0.09, -12],
};

// Forme de la pièce gravée, dessinée à plat : rapport longueur / hauteur, cœur ou rectangle, et son nom.
const PIECES = {
  "bracelet-plaque-breloque": { forme: "barre", ratio: 6, nom: "la plaque fine (pas la breloque)" },
  "bracelet-homme-plaque-cuir": { forme: "barre", ratio: 3.6, nom: "la plaque en acier" },
  "bracelet-gourmette-plaque": { forme: "barre", ratio: 4.5, nom: "la plaque de la gourmette" },
  "bracelet-homme-cuir-tresse-acier": { forme: "barre", ratio: 6, nom: "la plaque en acier" },
  "bracelet-homme-deux-rangs": { forme: "barre", ratio: 8, nom: "le rang plat en simili cuir (pas la plaque à bandeau noir)" },
  "collier-double-coeur": { forme: "coeur", nom: "le cœur lisse, derrière le cœur à zircons" },
  "bracelet-femme-coeur": { forme: "coeur", nom: "le cœur" },
  "bracelet-cordon-plaque": { forme: "barre", ratio: 3, nom: "la plaque en acier du cordon" },
  "bracelet-empreinte-pied-bebe": { forme: "barre", ratio: 4, nom: "endroit non précisé sur la fiche produit", inconnu: true },
};

export const aApercuBijou = (p) => Boolean(p && (PIECES[p.slug] || p.slug === "puzzle-photo-grave" || sansGravure(p)));

function sansGravure(p) {
  if (!p || p.category !== "bijoux" || p.crystal3d) return false;
  return !(p.personalizationFields || []).some((f) => !["note", "font"].includes(f.type));
}

const legende = { fontSize: "0.72rem", fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: "#5a4d2c", margin: "0 0 4px" };
const note = { fontSize: "0.74rem", color: "#888", marginTop: 4 };
const fichier = (u) => String(u || "").split("?")[0].split("/").pop();

function PhotoAvecZone({ src, zone, largeur }) {
  return (
    <div style={{ position: "relative", width: largeur, maxWidth: "100%", borderRadius: 10, overflow: "hidden", border: "1px solid #e7d9bd" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" style={{ width: "100%", display: "block" }} />
      {zone ? (
        <div aria-hidden="true" style={{
          position: "absolute", left: zone[0] * 100 + "%", top: zone[1] * 100 + "%",
          width: zone[2] * 100 + "%", height: 0, paddingBottom: zone[3] * 100 + "%",
          transform: `translate(-50%, -50%) rotate(${zone[4]}deg)`,
          border: "2.5px solid #d4a017", borderRadius: 999, boxShadow: "0 0 0 2px rgba(255,255,255,.85), 0 0 12px rgba(212,160,23,.8)",
        }} />
      ) : null}
      {zone ? (
        <span style={{
          position: "absolute", left: Math.min(0.78, Math.max(0.22, zone[0])) * 100 + "%", top: (zone[1] > 0.5 ? zone[1] - zone[3] - 0.13 : zone[1] + zone[3] + 0.08) * 100 + "%",
          transform: "translateX(-50%)", background: "#d4a017", color: "#fff", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 999, whiteSpace: "nowrap",
        }}>à graver ici</span>
      ) : null}
    </div>
  );
}

function PieceAPlat({ piece, texte, police, titre, largeur }) {
  const W = largeur;
  const coeur = piece.forme === "coeur";
  const H = coeur ? W * 0.82 : Math.max(34, W / piece.ratio);
  const lignes = String(texte || "").split("\n").map((s) => s.trim()).filter(Boolean);
  const plusLongue = Math.max(1, ...lignes.map((l) => l.length));
  const zoneW = coeur ? W * 0.62 : W * 0.88;
  const zoneH = coeur ? H * 0.45 : H * 0.8;
  const taille = Math.max(9, Math.min(zoneH / Math.max(1, lignes.length) * 0.8, zoneW / (0.56 * plusLongue)));
  return (
    <div>
      {titre ? <div style={{ fontSize: 11, fontWeight: 700, color: "#5a4d2c", marginBottom: 3 }}>{titre}</div> : null}
      <div style={{ position: "relative", width: W, height: H, maxWidth: "100%" }}>
        {coeur ? (
          <svg viewBox="0 0 100 82" width={W} height={H} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
            <path d="M50 80 C20 60 2 44 2 24 C2 10 13 2 26 2 C37 2 45 8 50 17 C55 8 63 2 74 2 C87 2 98 10 98 24 C98 44 80 60 50 80 Z" fill="#f4efe3" stroke="#b9a678" strokeWidth="1.4" />
          </svg>
        ) : (
          <div style={{ position: "absolute", inset: 0, background: "#f4efe3", border: "1.4px solid #b9a678", borderRadius: Math.min(10, H / 3) }} />
        )}
        <div className={getFontClass(police || "playfair")} style={{
          position: "absolute", left: "50%", top: coeur ? "40%" : "50%", transform: "translate(-50%, -50%)", width: zoneW,
          textAlign: "center", fontSize: taille, lineHeight: 1.15, color: "#2c2414", whiteSpace: "nowrap",
        }}>
          {lignes.length ? lignes.map((l, i) => <div key={i}>{l}</div>) : <span style={{ fontFamily: "inherit", fontSize: 11, color: "#9a8f78" }}>rien à graver ici</span>}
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

  if (!PIECES[p.slug]) {
    return (
      <div style={{ width: largeur, maxWidth: "100%" }}>
        <div style={legende}>{titreOption || p.name} — sans gravure</div>
        <PhotoAvecZone src={src} largeur={largeur} />
        <div style={note}>Ce bijou ne se grave pas : rien à graver, seulement à préparer.</div>
      </div>
    );
  }

  const piece = PIECES[p.slug];
  const zone = ZONES[fichier(src)];
  const faces = (f.recto !== undefined || f.verso !== undefined)
    ? [{ titre: "Recto", texte: f.recto }, { titre: "Verso (au dos du même cœur)", texte: f.verso }]
    : [{ titre: "", texte: f.texte }];
  return (
    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "flex-start", maxWidth: "100%" }}>
      <div style={{ width: largeur, maxWidth: "100%" }}>
        <div style={legende}>{titreOption || "Photo"} — où graver</div>
        <PhotoAvecZone src={src} zone={piece.inconnu ? null : zone} largeur={largeur} />
        <div style={note}>{piece.inconnu || !zone ? "⚠️ Endroit de gravure non repéré sur cette photo : " + piece.nom + "." : "À graver : " + piece.nom + "."}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: largeur, maxWidth: "100%" }}>
        <div style={legende}>Gravure, à plat</div>
        {faces.map((fa, i) => <PieceAPlat key={i} piece={piece} texte={fa.texte} police={f.police} titre={fa.titre} largeur={piece.forme === "coeur" ? (papier ? 100 : 170) : largeur} />)}
        <div style={note}>Police : {f.police || "non choisie (Playfair par défaut)"}. Le texte exact est dans « À graver ».</div>
      </div>
    </div>
  );
}
