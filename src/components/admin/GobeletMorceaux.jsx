"use client";

// GOBELET : LES MORCEAUX SÉPARÉS, À TÉLÉCHARGER — 30/11/2026 (gérant : « si j'ai une commande pour le gobelet dans admin
// je veux exactement ce qu'elle veut … tu prépares … que moi j'ai accès aussi de mon côté pour télécharger », « … pour que
// je le fasse moi-même si tu l'as mal fait » → maquette https://claude.ai/artifact/CSBMpQS5oTtBMvUvhK9qGD → « Pousse »).
// Sous le fichier déjà assemblé de chaque côté : chaque élément SEUL, en noir sur blanc (dessin, cadre, lettre fleurie,
// chaque texte dans son écriture, photo d'origine + photo préparée en points), avec son côté, son endroit, son écriture,
// et son bouton « Télécharger » ; « Tout télécharger » = un seul .zip (fichiers assemblés + morceaux).
// Tout est refait ici, dans le navigateur, à partir des champs de la commande : ça marche aussi pour les commandes
// d'avant (aucune écriture, rien d'envoyé au serveur).

import { useEffect, useRef, useState } from "react";
import { gobeletListe, GOB_COTES, GOB_PLACES } from "@/lib/gobeletParcours";
import { getFontClass, getFontLabel } from "@/lib/fonts";
import { zipStore } from "@/lib/exportClients";

const srcDessin = (cfg, n) => `${cfg?.dessinUnite || "/produits/gobelet/dessins/"}${String(n).padStart(2, "0")}.webp`;
const srcCadre = (n) => `/produits/gobelet/cadres/${n}.png`;
const srcLettre = (L) => `/produits/gobelet/lettres/${L}.png`;
const nomFichier = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 40) || "texte";

function charger(src) {
  return new Promise((ok, ko) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ko(new Error("image introuvable")); i.src = src; });
}
const versBlob = (c) => new Promise((ok) => c.toBlob(ok, "image/png"));

/** Un dessin / cadre / lettre du site → encre noire sur blanc (la transparence devient le blanc). */
async function imageEnNoir(src) {
  const i = await charger(src);
  const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight;
  const g = c.getContext("2d"); g.drawImage(i, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  let transparent = false; for (let k = 3; k < p.length; k += 4) if (p[k] < 250) { transparent = true; break; }
  for (let k = 0; k < p.length; k += 4) {
    const encre = transparent ? p[k + 3] / 255 : 1 - (0.3 * p[k] + 0.59 * p[k + 1] + 0.11 * p[k + 2]) / 255;
    const v = Math.round(255 * (1 - encre)); p[k] = p[k + 1] = p[k + 2] = v; p[k + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return c;
}

/** Un texte dans l'écriture choisie, noir sur blanc, en grand (200 px de haut de lettre). */
async function texteEnNoir(texte, famille) {
  try { await document.fonts.load(`200px ${famille}`, texte); } catch { /* police déjà là ou absente */ }
  const m = document.createElement("canvas").getContext("2d"); m.font = `200px ${famille}`;
  const w = Math.ceil(m.measureText(texte).width) + 80;
  const c = document.createElement("canvas"); c.width = Math.max(200, w); c.height = 300;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  g.font = `200px ${famille}`; g.fillStyle = "#000"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, c.width / 2, 160);
  return c;
}

/** Photo de la cliente préparée en points, comme sur le gobelet (sur un gobelet clair, le sombre est gravé). */
async function photoEnPoints(src, clair) {
  const i = await charger(src);
  const H = 700, W = Math.max(1, Math.round((i.naturalWidth * H) / i.naturalHeight));
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"); g.drawImage(i, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H), p = d.data, v = new Float32Array(W * H); let mn = 255, mx = 0;
  for (let k = 0; k < W * H; k++) { const l = 0.3 * p[k * 4] + 0.59 * p[k * 4 + 1] + 0.11 * p[k * 4 + 2]; v[k] = l; mn = Math.min(mn, l); mx = Math.max(mx, l); }
  for (let k = 0; k < W * H; k++) { let n = (v[k] - mn) / Math.max(1, mx - mn); if (clair) n = 1 - n; v[k] = n; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, on = v[k] > 0.5, err = v[k] - (on ? 1 : 0);
    if (x + 1 < W) v[k + 1] += (err * 7) / 16;
    if (y + 1 < H) { if (x > 0) v[k + W - 1] += (err * 3) / 16; v[k + W] += (err * 5) / 16; if (x + 1 < W) v[k + W + 1] += err / 16; }
    const o = on ? 0 : 255; p[k * 4] = p[k * 4 + 1] = p[k * 4 + 2] = o; p[k * 4 + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return c;
}

/** La liste des morceaux d'une commande, dans l'ordre où la cliente les a posés. */
export function morceauxGobelet(fields, cfg) {
  const out = [];
  const ou = (e) => ({ cote: GOB_COTES[e.side] || "Face", endroit: e.side === "atelier" ? "au choix de l'atelier" : GOB_PLACES[e.zone] || "au milieu" });
  const texte = (t, e, titre, cle) => { if (String(t || "").trim()) out.push({ type: "texte", texte: String(t).trim(), police: e.police || "", titre, nom: `${cle}-${nomFichier(t)}.png`, ...ou(e) }); };
  for (const e of gobeletListe(fields || {})) {
    const tour = e.side === "tour";
    if (e.kind === "dessin") out.push({ type: "image", src: srcDessin(cfg, e.num), titre: `Dessin n° ${e.num}`, nom: `dessin-${e.num}.png`, ...ou(e) });
    else if (e.kind === "cadre") { out.push({ type: "image", src: srcCadre(e.num), titre: `Cadre n° ${e.num}`, nom: `cadre-${e.num}.png`, ...ou(e) }); texte(e.nom, e, `Prénom « ${e.nom} » (dans le cadre n° ${e.num})`, "prenom"); }
    else if (e.kind === "lettre") { out.push({ type: "image", src: srcLettre(e.lettre), titre: `Lettre fleurie ${e.lettre}`, nom: `lettre-${e.lettre}.png`, ...ou(e) }); texte(e.nom, e, `Prénom « ${e.nom} » (posé sur la lettre ${e.lettre})`, "prenom"); }
    else if (e.kind === "photo") {
      if (e.photo) {
        out.push({ type: "photo", src: e.photo, titre: "Photo / logo de la cliente, d'origine", nom: "photo-origine", ...ou(e) });
        out.push({ type: "points", src: e.photo, titre: "La même photo préparée pour graver (en points)", nom: "photo-preparee.png", ...ou(e) });
      }
      texte(e.sous, e, `Texte sous la photo « ${e.sous} »`, "texte-sous-photo");
    } else texte(e.texte, e, tour ? `Texte tout autour « ${e.texte} »` : `Texte « ${e.texte} »`, tour ? "tout-autour" : "texte");
  }
  return out;
}

const carte = { border: "1px solid #eadfca", borderRadius: 12, padding: 10, display: "flex", flexDirection: "column", gap: 6, minWidth: 0, background: "#fff" };
const vis = { background: "#fff", border: "1px solid #f0e8d8", borderRadius: 8, height: 120, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" };
const bouton = { alignSelf: "flex-start", font: "inherit", fontSize: "0.76rem", fontWeight: 700, border: "1.5px solid #b8923c", background: "#fffaf0", color: "#5a4318", borderRadius: 999, padding: "4px 11px", cursor: "pointer" };

function telecharger(blob, nom) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 8000);
}

export default function GobeletMorceaux({ item, p, couleur }) {
  const cfg = p?.gobeletParcours || {};
  const liste = morceauxGobelet(item?.fields || {}, cfg);
  const polices = useRef(null);
  const [vues, setVues] = useState({});
  const [etat, setEtat] = useState("");
  const clair = (couleur || item?.gobelet?.couleur || "") !== "marine";
  const cle = liste.map((m) => m.nom + m.texte + m.src).join("|");

  // La vraie famille de chaque écriture (classe next/font) : lue sur un petit span caché.
  const famille = (police) => {
    const s = polices.current?.querySelector(`[data-p="${police || "playfair"}"]`);
    return (s && getComputedStyle(s).fontFamily) || "serif";
  };
  const fabriquer = async (m) => {
    if (m.type === "image") return imageEnNoir(m.src);
    if (m.type === "points") return photoEnPoints(m.src, clair);
    if (m.type === "texte") return texteEnNoir(m.texte, famille(m.police));
    return null;
  };

  useEffect(() => {
    let fini = false;
    (async () => {
      const n = {};
      for (const [k, m] of liste.entries()) {
        try { n[k] = m.type === "photo" ? m.src : (await fabriquer(m)).toDataURL("image/png"); } catch { n[k] = null; }
        if (fini) return;
        setVues({ ...n });
      }
    })();
    return () => { fini = true; };
  }, [cle]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!liste.length) return null;

  const octetsDe = async (m) => {
    if (m.type === "photo") { const r = await fetch(m.src); const b = await r.blob(); const ext = (b.type.split("/")[1] || "jpg").replace("jpeg", "jpg"); return { blob: b, nom: `${m.nom}.${ext}` }; }
    return { blob: await versBlob(await fabriquer(m)), nom: m.nom };
  };
  const un = async (m) => { try { const { blob, nom } = await octetsDe(m); telecharger(blob, `gobelet-${nom}`); } catch { setEtat("Ce fichier n'a pas pu être préparé."); } };
  const tout = async () => {
    setEtat("Préparation du dossier…");
    const fichiers = []; const vus = new Set();
    const ajoute = (nom, octets) => { let n = nom, i = 2; while (vus.has(n)) n = nom.replace(/(\.[a-z]+)$/, `-${i++}$1`); vus.add(n); fichiers.push([n, octets]); };
    const g = item?.gobelet || {};
    for (const [c, url] of Object.entries(g.fichiers || {})) {
      try { ajoute(`1-pret-a-graver/${c}.png`, new Uint8Array(await (await fetch(url)).arrayBuffer())); } catch { /* absent */ }
    }
    for (const [i, x] of (g.tour || []).entries()) {
      if (!x.fichier) continue;
      try { ajoute(`1-pret-a-graver/tout-autour-${i + 1}.png`, new Uint8Array(await (await fetch(x.fichier)).arrayBuffer())); } catch { /* absent */ }
    }
    for (const m of liste) {
      try { const { blob, nom } = await octetsDe(m); ajoute(`2-morceaux/${nom}`, new Uint8Array(await blob.arrayBuffer())); } catch { /* absent */ }
    }
    const lisez = ["Gobelet — ce qu'il faut graver", "", ...liste.map((m) => `- ${m.titre} : ${m.cote}, ${m.endroit}${m.type === "texte" ? `, écriture ${getFontLabel(m.police) || m.police || "Playfair"}` : ""}`)].join("\r\n");
    ajoute("LISEZ-MOI.txt", lisez);
    telecharger(zipStore(fichiers, "application/zip"), `gobelet-${String(item?.orderId || item?.id || "commande").slice(0, 12)}.zip`);
    setEtat("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: "100%" }}>
      <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: "#5a4d2c" }}>
        Les morceaux séparés — pour le refaire vous-même si le fichier assemblé ne va pas
      </div>
      <div ref={polices} aria-hidden="true" style={{ position: "absolute", left: -9999, top: 0, visibility: "hidden" }}>
        {[...new Set(liste.map((m) => m.police || "playfair"))].map((k) => <span key={k} data-p={k} className={getFontClass(k)}>Aa</span>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 10 }}>
        {liste.map((m, k) => (
          <div key={k} style={carte}>
            <div style={vis}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {vues[k] ? <img src={vues[k]} alt="" style={{ maxWidth: "92%", maxHeight: 110, objectFit: "contain" }} /> : <span style={{ fontSize: "0.72rem", color: "#9a8f7b" }}>{vues[k] === null ? "Image introuvable" : "Préparation…"}</span>}
            </div>
            <div style={{ fontSize: "0.82rem", fontWeight: 700, overflowWrap: "anywhere" }}>{m.titre}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1, fontSize: "0.74rem", color: "#5d5444" }}>
              <span><b>Côté :</b> {m.cote}</span>
              <span><b>Endroit :</b> {m.endroit}</span>
              {m.type === "texte" ? <span><b>Écriture :</b> {getFontLabel(m.police) || m.police || "Playfair"}</span> : null}
            </div>
            <button type="button" style={bouton} onClick={() => un(m)}>⬇ Télécharger</button>
          </div>
        ))}
      </div>
      <button type="button" onClick={tout} disabled={Boolean(etat && etat.startsWith("Prép"))}
        style={{ alignSelf: "flex-start", font: "inherit", fontSize: "0.84rem", fontWeight: 700, border: 0, background: "#2b2620", color: "#fff", borderRadius: 12, padding: "10px 14px", cursor: "pointer" }}>
        ⬇ Tout télécharger (les fichiers prêts + tous les morceaux, un seul dossier .zip)
      </button>
      {etat ? <div style={{ fontSize: "0.76rem", color: "#7a6f5c" }}>{etat}</div> : null}
    </div>
  );
}
