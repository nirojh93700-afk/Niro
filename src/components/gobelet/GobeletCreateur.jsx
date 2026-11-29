"use client";

// CRÉEZ VOTRE GOBELET — 29/11/2026 (gérant : « applique la maquette du gobelet » → « remplace et pousse »).
// Remplace le parcours guidé de la fiche (GobeletParcours) : le gobelet en direct, dans sa couleur, sur ses 3 côtés
// (vraies photos vierges), la gravure dorée (crème, rose) ou irisée (blanc, bleu marine), les éléments posés et agrandis
// au doigt sur la PARTIE DROITE seulement (jamais là où il se rétrécit), un texte tout autour, tout modifiable, prix
// élément par élément (src/lib/gobeletParcours.js : un cadre + son nom = 2, une lettre + son nom = 2).
// Les champs écrits sont ceux d'avant (gobeletEcrire) : paiement, panier, e-mails et Gestion les lisent comme avant.
// En plus, à l'ajout au panier : l'image de chaque côté et le fichier à graver de chaque côté (spec.gobelet).
// Maquette : tools/maquettes/gobelet-createur.py · artifact https://claude.ai/artifact/VCDjH4BsfzQPdPDmsSFqkB

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FONTS, getFontClass } from "@/lib/fonts";
import {
  gobeletListe, gobeletEcrire, gobeletPrix, prixTexte, gobeletSupplement, gobeletTextes, gobeletAPlat, gobeletDepuisAPlat,
  GOB_ELEMENTS_MAX, GOB_CADRE_MIN, GOB_CADRE_MAX, GOB_CADRES_ABSENTS,
} from "@/lib/gobeletParcours";
import { langueActive, aDesLettres } from "@/lib/traductionGravure";
import LangueGravure from "@/components/LangueGravure";
import PhotoUpload, { GUIDE_PHOTO_GRAVURE } from "@/components/PhotoUpload";
import "@/app/gobelet-createur.css";

// ── Géométrie (photos 720 px) ───────────────────────────────────────────────────────────────
const AXE = { face: 385, gauche: 385, droite: 335 };
const DEMI = 95, YH = 165, YB = 452, RAYON = 107;
const AIMANT = { haut: 215, milieu: 300, bas: 398 };
const ANGLE = { face: 0, droite: Math.PI / 2, gauche: -Math.PI / 2 };
const COTES = { face: "Face", gauche: "Côté gauche", droite: "Côté droit" };
const TAILLE = { dessin: 165, cadre: 92, lettre: 150, texte: 46, photo: 190 };
const TAILLE_TOUR = 30;
const BANDE_LETTRE = { A: 0.533, B: 0.508, C: 0.545, D: 0.531, E: 0.524, F: 0.446, G: 0.481, H: 0.431, I: 0.479, J: 0.46, K: 0.479, L: 0.479, M: 0.479, N: 0.397, O: 0.468, P: 0.473, Q: 0.398, R: 0.493, S: 0.468, T: 0.481, U: 0.453, V: 0.453, W: 0.459, X: 0.466, Y: 0.466, Z: 0.474 };
const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const CADRES = Array.from({ length: GOB_CADRE_MAX - GOB_CADRE_MIN + 1 }, (_, i) => GOB_CADRE_MIN + i).filter((n) => !GOB_CADRES_ABSENTS.includes(n));
const POL_KEYS = ["great-vibes", "allura", "pacifico", "playfair", "cinzel", "cinzel-deco", "montserrat", "inter"];
const POL_NOM = Object.fromEntries(FONTS.map((f) => [f.key, f.label.split(" — ")[0]]));

export const couleurGobelet = (titre) => {
  const s = String(titre || "").toLowerCase();
  return /marine|bleu/.test(s) ? "marine" : /blanc/.test(s) ? "blanc" : /rose/.test(s) ? "rose" : "creme";
};
const gravureOr = (c) => c === "creme" || c === "rose";
const srcVue = (c, vue) => `/produits/gobelet/createur/${vue === "face" ? "face" : "cote"}-${c}.jpg`;
const srcDessin = (cfg, n) => `${cfg?.dessinUnite || "/produits/gobelet/dessins/"}${String(n).padStart(2, "0")}.webp`;
const srcCadre = (n) => `/produits/gobelet/cadres/${n}.png`;
const srcLettre = (L) => `/produits/gobelet/lettres/${L}.png`;
const eur = (n) => `${Number(n).toFixed(2).replace(".", ",")} €`;

const zoneDe = (side, d) => {
  if (side === "tour") return d.y < (YH + YB) / 2 ? "haut" : "bas";
  if (side === "face" && Math.abs(d.dx) > 40 && d.y >= 258 && d.y <= 350) return d.dx < 0 ? "gauche" : "droite";
  return d.y < 258 ? "haut" : d.y > 350 ? "bas" : "milieu";
};
const dispoParDefaut = (e) => {
  if (e.side === "tour") return { dx: 0, y: e.zone === "haut" ? YH + 24 : YB - 26, h: TAILLE_TOUR };
  const dx = e.zone === "gauche" ? -45 : e.zone === "droite" ? 45 : 0;
  return { dx, y: AIMANT[e.zone] || AIMANT.milieu, h: TAILLE[e.kind] || 120 };
};
const quoi = (e) => {
  if (e.kind === "dessin") return `Dessin n° ${e.num}`;
  if (e.kind === "cadre") return `Cadre n° ${e.num}${e.nom ? ` avec « ${e.nom} »` : ""}`;
  if (e.kind === "lettre") return `Lettre fleurie ${e.lettre}${e.nom ? ` avec « ${e.nom} »` : ""}`;
  if (e.kind === "texte") return e.side === "tour" ? `« ${e.texte} » tout autour` : `« ${e.texte} »`;
  if (e.kind === "photo") return "Votre photo / logo";
  return "";
};
const placeMots = (e, d) => {
  const z = zoneDe(e.side, d);
  const mots = { haut: "en haut", milieu: "au milieu", bas: "en bas", gauche: "à gauche", droite: "à droite" }[z];
  return e.side === "tour" ? `Tout autour, ${mots}` : `${COTES[e.side] || "Face"}, ${mots}`;
};

// Exemples (les photos d'exemple de la fiche) : un point de départ, tout reste modifiable.
const EXEMPLES = [
  { nom: "Papillon · Camille", couleur: "Crème", img: "/produits/gobelet/ex1-creme-papillon-camille.jpg", els: [{ kind: "dessin", num: 48, side: "face", d: { dx: 0, y: 262, h: 170 } }, { kind: "texte", texte: "Camille", police: "great-vibes", side: "face", d: { dx: 0, y: 392, h: 62 } }] },
  { nom: "Cheval · PAUL", couleur: "Bleu marine", img: "/produits/gobelet/ex2-marine-cheval-paul.jpg", els: [{ kind: "dessin", num: 67, side: "face", d: { dx: 0, y: 262, h: 180 } }, { kind: "texte", texte: "PAUL", police: "cinzel", side: "face", d: { dx: 0, y: 398, h: 44 } }] },
  { nom: "Rose · Léa", couleur: "Rose", img: "/produits/gobelet/ex3-rose-rose-lea.jpg", els: [{ kind: "dessin", num: 22, side: "face", d: { dx: 0, y: 262, h: 165 } }, { kind: "texte", texte: "Léa", police: "great-vibes", side: "face", d: { dx: 0, y: 392, h: 66 } }] },
  { nom: "Colibri · Inès", couleur: "Blanc", img: "/produits/gobelet/ex4-blanc-colibri-ines.jpg", els: [{ kind: "dessin", num: 71, side: "face", d: { dx: 0, y: 262, h: 175 } }, { kind: "texte", texte: "Inès", police: "allura", side: "face", d: { dx: 0, y: 394, h: 66 } }] },
  { nom: "Super Papy", couleur: "Bleu marine", img: "/produits/gobelet/ex6-marine-texte-super-papy.jpg", els: [{ kind: "texte", texte: "Super Papy", police: "great-vibes", side: "face", d: { dx: 0, y: 262, h: 62 } }, { kind: "texte", texte: "DEPUIS 2026", police: "cinzel", side: "face", d: { dx: 0, y: 318, h: 24 } }] },
];

function svgGob(cote) {
  const anse = { gauche: "M20 25h-6a4 4 0 0 0-4 4v19a4 4 0 0 0 4 4h7.5", droite: "M44 25h6a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4h-7.5" }[cote];
  return (
    <svg viewBox="0 0 64 76" aria-hidden="true">
      {anse && <path d={anse} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />}
      <rect x="21" y="12" width="22" height="56" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
      <rect x="19" y="8" width="26" height="6" rx="2" fill="currentColor" /><rect x="24" y="26" width="16" height="22" rx="2" fill="#c9a14e" />
    </svg>
  );
}

async function envoyerImage(dataUrl, slug) {
  const res = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl, productSlug: slug }) });
  const d = await res.json().catch(() => ({}));
  if (!res.ok || !d.ref) throw new Error(d.error || "envoi");
  return "/api/img/" + d.ref;
}

// ════════════════════════════════════════════════════════════════════════════════════════════
// L'état partagé entre le gobelet (colonne de gauche) et les choix (colonne de droite).
// ════════════════════════════════════════════════════════════════════════════════════════════
export function useGobeletCreateur({ product, couleurTitre, fieldValues, setFieldValues, actif }) {
  const cfg = product?.gobeletParcours || null;
  const couleur = couleurGobelet(couleurTitre);
  const liste = useMemo(() => (actif ? gobeletListe(fieldValues) : []), [actif, fieldValues]);
  const [dispo, setDispo] = useState([]);
  const [vue, setVue] = useState("face");
  const [sel, setSel] = useState(null);
  const [essai, setEssai] = useState(null); // index de l'élément qu'on essaie (toucher un autre dessin le remplace)
  const [glisse, setGlisse] = useState(false);
  const [aide, setAide] = useState("");
  const [tick, setTick] = useState(0);
  const imgs = useRef(new Map());
  const polices = useRef({});
  const boites = useRef({});

  // La disposition suit la liste (une ligne ajoutée ailleurs, une traduction…) : rien ne se perd, le manquant prend sa place.
  const dispoVue = useMemo(() => liste.map((e, i) => dispo[i] || dispoParDefaut(e)), [liste, dispo]);

  const image = useCallback((src) => {
    const m = imgs.current;
    if (m.has(src)) return m.get(src);
    const i = new Image();
    i.onload = () => setTick((t) => t + 1);
    i.src = src;
    m.set(src, i);
    return i;
  }, []);

  // Photo de la cliente → gravure (petits points) ; sur un gobelet clair, les zones sombres de la photo sont gravées.
  const tramee = useCallback((src) => {
    const cle = `${src}|${couleur}`;
    const m = imgs.current;
    if (m.has(cle)) return m.get(cle);
    m.set(cle, null);
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => {
      const H = 260, W = Math.max(1, Math.round((i.naturalWidth * H) / i.naturalHeight));
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d"); g.drawImage(i, 0, 0, W, H);
      let d; try { d = g.getImageData(0, 0, W, H); } catch { return; }
      const p = d.data, v = new Float32Array(W * H); let mn = 255, mx = 0;
      for (let k = 0; k < W * H; k++) { const l = 0.3 * p[k * 4] + 0.59 * p[k * 4 + 1] + 0.11 * p[k * 4 + 2]; v[k] = l; mn = Math.min(mn, l); mx = Math.max(mx, l); }
      const clair = couleur !== "marine";
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = y * W + x; let n = (v[k] - mn) / Math.max(1, mx - mn); if (clair) n = 1 - n;
        const r = ((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2; v[k] = n * Math.max(0, Math.min(1, (1 - r) / 0.25));
      }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = y * W + x, on = v[k] > 0.5, err = v[k] - (on ? 1 : 0);
        if (x + 1 < W) v[k + 1] += (err * 7) / 16;
        if (y + 1 < H) { if (x > 0) v[k + W - 1] += (err * 3) / 16; v[k + W] += (err * 5) / 16; if (x + 1 < W) v[k + W + 1] += err / 16; }
        p[k * 4] = p[k * 4 + 1] = p[k * 4 + 2] = 0; p[k * 4 + 3] = on ? 255 : 0;
      }
      g.putImageData(d, 0, 0); m.set(cle, c); setTick((t) => t + 1);
    };
    i.src = src;
    return null;
  }, [couleur]);

  // Les écritures du site (next/font) : leur vrai nom de famille, pour dessiner dans le canevas.
  useEffect(() => {
    if (!actif) return;
    const box = document.createElement("div"); box.className = "gcr-polfont"; document.body.appendChild(box);
    const out = {};
    for (const k of POL_KEYS) {
      const s = document.createElement("span"); s.className = getFontClass(k); s.textContent = "Aa"; box.appendChild(s);
      out[k] = getComputedStyle(s).fontFamily || "serif";
    }
    polices.current = out;
    Promise.allSettled(Object.values(out).map((f) => document.fonts.load(`40px ${f}`))).then(() => { box.remove(); setTick((t) => t + 1); });
  }, [actif]);

  // Hauteur de l'en-tête collant (le gobelet se colle juste dessous, comme le support de téléphone).
  useEffect(() => {
    if (!actif) return;
    const f = () => { const h = document.querySelector("header"); let top = 0; if (h && /sticky|fixed/.test(getComputedStyle(h).position)) top = h.getBoundingClientRect().height; document.documentElement.style.setProperty("--gcr-top", Math.round(top) + "px"); };
    f(); addEventListener("resize", f); const t = setTimeout(f, 500);
    return () => { removeEventListener("resize", f); clearTimeout(t); };
  }, [actif]);

  // ── écrire la liste (les champs d'avant) + la disposition ────────────────────────────────────
  const ecrire = useCallback((nouvelle, nouvDispo, texteChange = false) => {
    const propre = nouvelle.map((e, i) => {
      const d = nouvDispo[i] || dispoParDefaut(e);
      const { ligne, compris, ...rest } = e;
      return { ...rest, zone: zoneDe(e.side, d) };
    });
    setDispo(nouvDispo);
    setFieldValues((prev) => gobeletEcrire(texteChange && langueActive(prev) ? { ...prev, tradOk: "" } : prev, propre));
  }, [setFieldValues]);

  const prevenir = useCallback((m) => { setAide(m); clearTimeout(prevenir.t); prevenir.t = setTimeout(() => setAide(""), 4500); }, []);

  // Place libre sur le côté, sans chevauchement ; plus de place → tout le côté rangé de haut en bas et réduit.
  const placer = useCallback((e, l, d) => {
    if (e.side === "tour") return { dx: 0, y: YB - 26, h: TAILLE_TOUR };
    const h0 = TAILLE[e.kind] || 120;
    const autres = l.map((x, i) => ({ x, d: d[i] })).filter((o) => o.x.side === e.side);
    const ok = (y, hh) => y - hh / 2 >= YH - 4 && y + hh / 2 <= YB + 4 && autres.every((o) => Math.abs(o.d.y - y) >= (o.d.h + hh) / 2 + 4);
    for (let hh = h0; hh >= h0 * 0.45; hh *= 0.85) {
      let meilleur = null;
      for (let y = YH + hh / 2; y <= YB - hh / 2; y += 6) if (ok(y, hh) && (meilleur === null || Math.abs(y - AIMANT.milieu) < Math.abs(meilleur - AIMANT.milieu))) meilleur = y;
      if (meilleur !== null) return { dx: 0, y: meilleur, h: hh };
    }
    const tous = autres.map((o) => o.d).concat([{ dx: 0, y: 0, h: h0 }]);
    const dispoH = (YB - YH) - 8 * (tous.length + 1), total = tous.reduce((s, x) => s + x.h, 0);
    if (dispoH / total < 0.28) return null;
    const r = Math.min(1, dispoH / total); let y = YH + 8;
    const tri = autres.map((o, k) => ({ ...o, k })).sort((a, b) => a.d.y - b.d.y);
    for (const o of tri) { o.d.h *= r; o.d.y = y + o.d.h / 2; o.d.dx = 0; y += o.d.h + 8; }
    prevenir("Les éléments de ce côté ont été rangés et réduits pour tenir sans se chevaucher.");
    return { dx: 0, y: y + (h0 * r) / 2, h: h0 * r };
  }, [prevenir]);

  const ajouter = useCallback((e, { essayer = false } = {}) => {
    const side = e.side || (vue === "tourner" ? "face" : vue);
    const el = { police: "", ...e, side };
    // Essai en cours du même genre, sur ce côté : on le CHANGE au même endroit.
    if (essayer && essai !== null && liste[essai] && liste[essai].kind === el.kind && liste[essai].side === side) {
      const l = liste.map((x, i) => (i === essai ? { ...x, ...el } : x));
      ecrire(l, dispoVue.slice(), true);
      setSel(essai); return;
    }
    if (liste.length >= GOB_ELEMENTS_MAX + 1) { prevenir(`${GOB_ELEMENTS_MAX + 1} éléments au plus sur un gobelet.`); return; }
    const d = dispoVue.map((x) => ({ ...x }));
    const pl = placer(el, liste, d);
    if (!pl) { prevenir(`Plus de place sur « ${COTES[side]} » : touchez un autre côté sous le gobelet.`); return; }
    const l = [...liste, el];
    ecrire(l, [...d, pl], true);
    setSel(l.length - 1); setEssai(essayer ? l.length - 1 : null);
  }, [vue, essai, liste, dispoVue, ecrire, placer, prevenir]);

  const modifier = useCallback((i, patch, texte = false) => {
    if (!liste[i]) return;
    ecrire(liste.map((x, k) => (k === i ? { ...x, ...patch } : x)), dispoVue.slice(), texte);
  }, [liste, dispoVue, ecrire]);
  const deplacer = useCallback((i, patch) => {
    const d = dispoVue.map((x, k) => (k === i ? { ...x, ...patch } : x));
    setDispo(d);
  }, [dispoVue]);
  const validerPlace = useCallback(() => { ecrire(liste, dispoVue); }, [liste, dispoVue, ecrire]);
  const supprimer = useCallback((i) => {
    ecrire(liste.filter((_, k) => k !== i), dispoVue.filter((_, k) => k !== i));
    setSel(null); setEssai(null);
  }, [liste, dispoVue, ecrire]);
  const changerCote = useCallback((i, side) => {
    if (!liste[i]) return;
    const d = dispoVue.map((x) => ({ ...x }));
    const sans = liste.filter((_, k) => k !== i), dSans = d.filter((_, k) => k !== i);
    const pl = placer({ ...liste[i], side }, sans, dSans);
    if (!pl) { prevenir(`Plus de place sur « ${COTES[side]} ».`); return; }
    const nd = d.map((x, k) => (k === i ? { ...pl, h: Math.min(x.h, pl.h) } : dSans[k < i ? k : k - 1] || x));
    ecrire(liste.map((x, k) => (k === i ? { ...x, side } : x)), nd);
    setVue(side);
  }, [liste, dispoVue, placer, ecrire, prevenir]);
  const vider = useCallback(() => { ecrire([], []); setSel(null); setEssai(null); setVue("face"); }, [ecrire]);
  const appliquerExemple = useCallback((ex) => {
    ecrire(ex.els.map(({ d, ...e }) => ({ police: "", ...e })), ex.els.map((e) => ({ ...e.d })), true);
    setSel(null); setEssai(null); setVue("face");
  }, [ecrire]);

  // ── dessin ────────────────────────────────────────────────────────────────────────────────
  const fitTexte = (c, t, fam, taille, maxW) => { let s = taille; c.font = `${s}px ${fam}`; while (s > 8 && c.measureText(t).width > maxW) { s -= 1; c.font = `${s}px ${fam}`; } return s; };
  const famille = (p) => polices.current[p || "great-vibes"] || polices.current["great-vibes"] || "serif";

  const encre = useCallback((c, e, d, cx, vueRendu) => {
    const x = cx + d.dx, y = d.y; let w = 0, h = d.h;
    c.save(); c.fillStyle = "#000"; c.textAlign = "center"; c.textBaseline = "middle";
    if (e.side === "tour") {
      const C = 2 * Math.PI * RAYON, bande = document.createElement("canvas"); bande.width = Math.ceil(C); bande.height = Math.ceil(d.h * 1.6);
      const b = bande.getContext("2d"); b.textAlign = "center"; b.textBaseline = "middle"; b.fillStyle = "#000";
      fitTexte(b, e.texte || "", famille(e.police), d.h, C * 0.92); b.fillText(e.texte || "", C / 2, bande.height / 2);
      const a0 = ANGLE[vueRendu] || 0;
      for (let px = -RAYON + 1; px < RAYON; px++) {
        const th = Math.asin(px / RAYON) + a0; let u = Math.round(((th / (2 * Math.PI)) * C + C / 2) % C); if (u < 0) u += C;
        c.drawImage(bande, u, 0, 1, bande.height, AXE[vueRendu] + px, y - bande.height / 2, 1, bande.height);
      }
      w = RAYON * 2; h = bande.height * 0.7;
      c.restore(); return { x: AXE[vueRendu] - RAYON, y: y - h / 2, w, h };
    }
    const im = e.kind === "dessin" ? image(srcDessin(cfg, e.num)) : e.kind === "cadre" ? image(srcCadre(e.num)) : e.kind === "lettre" ? image(srcLettre(e.lettre)) : null;
    if (im && im.complete && im.naturalWidth) {
      w = (h * im.naturalWidth) / im.naturalHeight;
      if (w > DEMI * 2) { const r = (DEMI * 2) / w; w *= r; h *= r; }
      c.drawImage(im, x - w / 2, y - h / 2, w, h);
      if (e.kind === "cadre" && e.nom) { fitTexte(c, e.nom, famille(e.police), h * 0.42, w * 0.62); c.fillText(e.nom, x, y + h * 0.02); }
      if (e.kind === "lettre" && e.nom) {
        const by = y - h / 2 + h * (BANDE_LETTRE[e.lettre] || 0.5);
        c.globalCompositeOperation = "destination-out"; c.fillRect(x - w * 0.47, by - h * 0.055, w * 0.94, h * 0.11);
        c.globalCompositeOperation = "source-over"; fitTexte(c, e.nom, famille(e.police), h * 0.11, w * 0.86); c.fillText(e.nom, x, by + 1);
      }
    } else if (e.kind === "texte") {
      const s = fitTexte(c, e.texte || "", famille(e.police), d.h, DEMI * 2); c.fillText(e.texte || "", x, y); w = c.measureText(e.texte || "").width; h = s * 1.1;
    } else if (e.kind === "photo" && e.photo) {
      const t = tramee(e.photo);
      if (t) { w = (h * t.width) / t.height; if (w > DEMI * 2) { const r = (DEMI * 2) / w; w *= r; h *= r; } c.drawImage(t, x - w / 2, y - h / 2, w, h); }
      else { w = h * 0.8; }
    }
    c.restore();
    return { x: x - w / 2, y: y - h / 2, w, h };
  }, [cfg, image, tramee]); // eslint-disable-line react-hooks/exhaustive-deps

  const rendre = useCallback((ctx, vueRendu, { ui = true, masqueSeul = false, cotesSeuls = false } = {}) => {
    const cx = AXE[vueRendu];
    const masque = document.createElement("canvas"); masque.width = masque.height = 720; const mc = masque.getContext("2d");
    const bx = {};
    liste.forEach((e, i) => {
      const vu = cotesSeuls ? e.side === vueRendu : e.side === vueRendu || e.side === "tour";
      if (vu) bx[i] = encre(mc, e, dispoVue[i], cx, vueRendu);
    });
    if (masqueSeul) return masque;
    ctx.clearRect(0, 0, 720, 720);
    const base = image(srcVue(couleur, vueRendu));
    if (base.complete && base.naturalWidth) {
      if (vueRendu === "droite") { ctx.save(); ctx.translate(720, 0); ctx.scale(-1, 1); ctx.drawImage(base, 0, 0, 720, 720); ctx.restore(); }
      else ctx.drawImage(base, 0, 0, 720, 720);
    }
    const metal = document.createElement("canvas"); metal.width = metal.height = 720; const tc = metal.getContext("2d");
    let gr;
    if (gravureOr(couleur)) {
      gr = tc.createLinearGradient(cx - DEMI, 0, cx + DEMI, 0);
      gr.addColorStop(0, "#9c7a3a"); gr.addColorStop(0.35, "#d3ad5c"); gr.addColorStop(0.55, "#e7c978"); gr.addColorStop(1, "#a7843f");
    } else {
      gr = tc.createLinearGradient(cx - DEMI, 160, cx + DEMI, 460);
      const s = couleur === "marine" ? ["#5ff0cd", "#6ee196", "#50c8eb", "#9b78f0", "#e182d2", "#ebaf8c"] : ["#46dcbe", "#28aac8", "#3c5acd", "#783cb9", "#be5f96", "#cd8c6e"];
      s.forEach((col, k) => gr.addColorStop(k / (s.length - 1), col));
    }
    tc.fillStyle = gr; tc.fillRect(0, 0, 720, 720); tc.globalCompositeOperation = "destination-in"; tc.drawImage(masque, 0, 0);
    ctx.save(); ctx.globalAlpha = 0.94; ctx.drawImage(metal, 0, 0); ctx.restore();
    if (ui) {
      if (glisse || sel !== null) {
        ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = "rgba(160,120,40,.55)"; ctx.lineWidth = 2;
        ctx.strokeRect(cx - DEMI, YH, DEMI * 2, YB - YH); ctx.restore();
      }
      if (sel !== null && bx[sel]) {
        const b = bx[sel]; ctx.save(); ctx.strokeStyle = "#b8923c"; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.strokeRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12); ctx.setLineDash([]);
        ctx.fillStyle = "#b8923c"; ctx.beginPath(); ctx.arc(b.x + b.w + 6, b.y + b.h + 6, 11, 0, 7); ctx.fill(); ctx.restore();
      }
      boites.current = bx;
    }
    return null;
  }, [liste, dispoVue, encre, image, couleur, glisse, sel]);

  // ── capture à l'ajout au panier : l'image de chaque côté + le fichier à graver de chaque côté ─────────
  // Avant la photo de chaque côté : toutes les images (dessins, cadres, lettres, côtés du gobelet, photos tramées) chargées.
  const attendreImages = useCallback(async () => {
    const srcs = new Set(["face", "gauche"].map((v) => srcVue(couleur, v)));
    for (const e of liste) {
      if (e.kind === "dessin") srcs.add(srcDessin(cfg, e.num));
      if (e.kind === "cadre") srcs.add(srcCadre(e.num));
      if (e.kind === "lettre") srcs.add(srcLettre(e.lettre));
    }
    const fin = Date.now() + 6000;
    await Promise.all([...srcs].map((s) => new Promise((ok) => {
      const i = image(s);
      if (i.complete && i.naturalWidth) return ok();
      i.addEventListener("load", () => ok(), { once: true }); i.addEventListener("error", () => ok(), { once: true });
      setTimeout(ok, 6000);
    })));
    // Photos de la cliente : le tramage se fait en arrière-plan.
    for (const e of liste.filter((x) => x.kind === "photo" && x.photo)) {
      while (!tramee(e.photo) && Date.now() < fin) await new Promise((r) => setTimeout(r, 120));
    }
  }, [liste, couleur, cfg, image, tramee]);

  const capturer = useCallback(async () => {
    if (!actif || !liste.length) return null;
    await attendreImages();
    const slug = product.slug;
    const tour = liste.some((e) => e.side === "tour");
    const cotes = ["face", "gauche", "droite"].filter((c) => tour || liste.some((e) => e.side === c));
    const out = { couleur, apercus: {}, fichiers: {}, tour: [], dispo: dispoVue.map((d) => ({ dx: Math.round(d.dx), y: Math.round(d.y), h: Math.round(d.h) })) };
    const cv = document.createElement("canvas"); cv.width = cv.height = 720; const cx = cv.getContext("2d");
    for (const c of cotes) {
      rendre(cx, c, { ui: false });
      out.apercus[c] = await envoyerImage(cv.toDataURL("image/jpeg", 0.88), slug).catch(() => null);
      if (liste.some((e) => e.side === c)) {
        const m = rendre(null, c, { masqueSeul: true, cotesSeuls: true });
        const z = document.createElement("canvas"); z.width = DEMI * 2 * 3; z.height = (YB - YH) * 3; const zc = z.getContext("2d");
        zc.fillStyle = "#fff"; zc.fillRect(0, 0, z.width, z.height); zc.imageSmoothingQuality = "high";
        zc.drawImage(m, AXE[c] - DEMI, YH, DEMI * 2, YB - YH, 0, 0, z.width, z.height);
        out.fichiers[c] = await envoyerImage(z.toDataURL("image/png"), slug).catch(() => null);
      }
    }
    for (const e of liste.filter((x) => x.side === "tour")) {
      const i = liste.indexOf(e), d = dispoVue[i], k = 3, C = 2 * Math.PI * RAYON;
      const z = document.createElement("canvas"); z.width = Math.ceil(C * k); z.height = Math.ceil(d.h * 1.7 * k); const g = z.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, z.width, z.height); g.fillStyle = "#000"; g.textAlign = "center"; g.textBaseline = "middle";
      fitTexte(g, e.texte || "", famille(e.police), d.h * k, C * k * 0.92); g.fillText(e.texte || "", z.width / 2, z.height / 2);
      out.tour.push({ texte: e.texte || "", place: zoneDe("tour", d), fichier: await envoyerImage(z.toDataURL("image/png"), slug).catch(() => null) });
    }
    return out;
  }, [actif, liste, dispoVue, couleur, product, rendre, attendreImages]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    actif, cfg, couleur, liste, dispo: dispoVue, vue, setVue, sel, setSel, essai, setEssai, glisse, setGlisse, aide, setAide, prevenir,
    tick, rendre, boites, ajouter, modifier, deplacer, validerPlace, supprimer, changerCote, vider, appliquerExemple, capturer,
    fieldValues, setFieldValues, product,
  };
}

// ════════════════════════════════════════════════════════════════════════════════════════════
// Le gobelet en direct (colonne de gauche, collé en haut pendant qu'on choisit).
// ════════════════════════════════════════════════════════════════════════════════════════════
export function GobeletScene({ ctrl, photo = null }) {
  const ref = useRef(null);
  const g = useRef(null);
  const tourne = useRef(null);
  const [tourner, setTourner] = useState(false);
  const { vue, setVue, rendre, liste, dispo, sel, setSel, setEssai, boites, deplacer, validerPlace, setGlisse, couleur, aide, setAide, tick } = ctrl;

  useEffect(() => {
    const c = ref.current; if (!c) return;
    rendre(c.getContext("2d"), vue);
  }, [rendre, vue, tick, photo]); // photo : le canvas revient après une photo de la galerie, il faut le redessiner

  useEffect(() => () => clearInterval(tourne.current), []);
  const choisirVue = (v) => { clearInterval(tourne.current); setTourner(false); setVue(v); };
  const faireTourner = () => {
    if (tourner) { clearInterval(tourne.current); setTourner(false); return; }
    const ordre = ["face", "droite", "gauche"]; let i = Math.max(0, ordre.indexOf(vue)); setSel(null); setTourner(true);
    tourne.current = setInterval(() => { i = (i + 1) % 3; setVue(ordre[i]); }, 1300);
  };

  const pt = (ev) => { const r = ref.current.getBoundingClientRect(); return { x: ((ev.clientX - r.left) * 720) / r.width, y: ((ev.clientY - r.top) * 720) / r.height }; };
  const vus = (i) => liste[i] && (liste[i].side === vue || liste[i].side === "tour");
  const onDown = (ev) => {
    const p = pt(ev), B = boites.current || {};
    if (sel !== null && B[sel]) {
      const b = B[sel];
      if (Math.hypot(p.x - (b.x + b.w + 6), p.y - (b.y + b.h + 6)) < 26) { g.current = { mode: "taille", i: sel, x0: p.x, y0: p.y, h0: dispo[sel].h }; ref.current.setPointerCapture(ev.pointerId); setGlisse(true); return; }
    }
    const idx = liste.map((_, i) => i).filter(vus).reverse().find((i) => { const b = B[i]; return b && p.x >= b.x - 8 && p.x <= b.x + b.w + 8 && p.y >= b.y - 8 && p.y <= b.y + b.h + 8; });
    if (idx !== undefined) {
      setSel(idx); setEssai(null); setAide("");
      g.current = { mode: "bouge", i: idx, ox: p.x - (ctrlAxe(vue) + dispo[idx].dx), oy: p.y - dispo[idx].y };
      ref.current.setPointerCapture(ev.pointerId); setGlisse(true);
    } else setSel(null);
  };
  const onMove = (ev) => {
    const s = g.current; if (!s) return;
    const p = pt(ev), d = dispo[s.i], e = liste[s.i]; if (!d || !e) return;
    if (s.mode === "taille") { deplacer(s.i, { h: Math.max(18, Math.min(330, s.h0 + (p.y - s.y0 + (p.x - s.x0)) * 0.9)) }); return; }
    const b = (boites.current || {})[s.i] || { w: 0, h: d.h };
    let dx = e.side === "tour" ? 0 : p.x - s.ox - ctrlAxe(vue), y = p.y - s.oy;
    if (e.side !== "tour") dx = Math.max(-DEMI + b.w / 2, Math.min(DEMI - b.w / 2, dx));
    y = Math.max(YH + b.h / 2, Math.min(YB - b.h / 2, y));
    if (Math.abs(dx) < 10) dx = 0;
    for (const a of Object.values(AIMANT)) if (Math.abs(y - a) < 12) y = a;
    deplacer(s.i, { dx, y });
  };
  const onUp = () => { if (g.current) { g.current = null; setGlisse(false); validerPlace(); } };

  const nb = (c) => liste.filter((e) => e.side === c).length;
  const titre = `${COTES[vue] || "Face"}${vue === "face" ? " (à l'opposé de l'anse)" : vue === "gauche" ? " (anse à gauche)" : " (anse à droite)"} · gravure ${gravureOr(couleur) ? "dorée" : "irisée"}`;
  return (
    <div className="gcr-stage">
      <span className="gcr-tag">{titre}</span>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="gcr-photo" src={photo} alt="" />
      ) : (
        <>
          {aide ? <span className="gcr-aide force">{aide}</span> : liste.length ? <span className="gcr-aide">Touchez un élément pour le déplacer ; tirez le rond doré pour l&apos;agrandir.</span> : null}
          <canvas ref={ref} width={720} height={720} aria-label="Votre gobelet gravé" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
        </>
      )}
      <div className="gcr-vues">
        {["face", "gauche", "droite"].map((c) => (
          <button key={c} type="button" className={`gcr-vue${vue === c && !tourner ? " on" : ""}`} onClick={() => choisirVue(c)}>
            {svgGob(c)}{c === "face" ? "Face" : <><span className="lg">Côté </span>{c === "gauche" ? "gauche" : "droit"}</>} <span className="nb">{nb(c)}</span>
          </button>
        ))}
        <button type="button" className={`gcr-vue${tourner ? " on" : ""}`} onClick={faireTourner}>⟳ <span className="lg">Faire </span>tourner</button>
      </div>
    </div>
  );
}
const ctrlAxe = (v) => AXE[v] || AXE.face;

// ════════════════════════════════════════════════════════════════════════════════════════════
// Les choix (colonne de droite) : ajouter, exemples, vos éléments, modifier, langue, prix.
// ════════════════════════════════════════════════════════════════════════════════════════════
export function GobeletPanneau({ ctrl, choisirCouleur, onComposition }) {
  const { cfg, liste, dispo, sel, setSel, essai, setEssai, ajouter, modifier, supprimer, changerCote, vider, appliquerExemple, deplacer, validerPlace, fieldValues, setFieldValues, product, vue, setVue } = ctrl;
  const [ouvert, setOuvert] = useState("");
  const [pol, setPol] = useState({ cadre: "great-vibes", lettre: "great-vibes", texte: "great-vibes", tour: "great-vibes" });
  const [nomCadre, setNomCadre] = useState("");
  const [nomLettre, setNomLettre] = useState("");
  const [texte, setTexte] = useState("");
  const [tour, setTour] = useState("");
  const [sur, setSur] = useState(false);
  const prix = gobeletPrix(fieldValues, cfg);
  const sup = gobeletSupplement(fieldValues, cfg);
  const s = sel !== null ? liste[sel] : null;

  useEffect(() => {
    onComposition && onComposition({ side: "face", motifs: [], count: sup.n, extraAmount: sup.montant, summary: "" });
  }, [sup.n, sup.montant]); // eslint-disable-line react-hooks/exhaustive-deps

  const familles = useMemo(() => (cfg?.dessins || []).map((p) => {
    const r = /(\d+)\s*[–-]\s*(\d+)/.exec(String(p.nums || ""));
    const a = r ? +r[1] : 1, b = r ? +r[2] : a;
    return { legende: p.legende, nums: p.nums, n: Array.from({ length: b - a + 1 }, (_, i) => a + i) };
  }), [cfg]);

  const ouvrir = (k) => { setOuvert((o) => (o === k ? "" : k)); setEssai(null); setSel(null); };
  const autre = () => { setEssai(null); setSel(null); };
  const chips = (grp, onPick) => (
    <div className="gcr-polices">
      {POL_KEYS.map((k) => <button key={k} type="button" className={`gcr-pol ${getFontClass(k)}${pol[grp] === k ? " on" : ""}`} onClick={() => { setPol((p) => ({ ...p, [grp]: k })); onPick && onPick(k); }}>{POL_NOM[k]}</button>)}
    </div>
  );

  // Langue de la gravure (comme avant) : le bloc commun lit et écrit les textes à plat.
  const textesLangue = gobeletTextes(liste).filter((x) => aDesLettres(x.ts || x.t));
  const setChampsLangue = (u) => setFieldValues((prev) => {
    const aPlat = gobeletAPlat(prev);
    const next = typeof u === "function" ? u(aPlat) : { ...aPlat, ...u };
    return !next || next === aPlat ? prev : gobeletDepuisAPlat(prev, next);
  });

  const mini = (e) => {
    if (e.kind === "dessin") return <img alt="" src={srcDessin(cfg, e.num)} />; // eslint-disable-line @next/next/no-img-element
    if (e.kind === "cadre") return <img alt="" src={srcCadre(e.num)} />; // eslint-disable-line @next/next/no-img-element
    if (e.kind === "lettre") return <img alt="" src={srcLettre(e.lettre)} />; // eslint-disable-line @next/next/no-img-element
    if (e.kind === "photo") return "📷";
    return e.side === "tour" ? "⟳" : "Aa";
  };

  return (
    <div className="gcr">
      <h2>Créez votre gobelet</h2>
      <p className="sous">Composez-le vous-même et voyez-le gravé tout de suite. Chaque chose gravée compte : la 1re est comprise, chacune en plus +{cfg?.extra || 3} € (un dessin, un cadre, le nom dans le cadre, une lettre fleurie, le nom dans la lettre, un texte, un texte tout autour), une photo en plus +{cfg?.extraPhoto || 6} €.</p>

      <div className="gcr-etape"><b>1</b> Composez votre gobelet : ajoutez sur le côté affiché</div>
      <div className="gcr-ajouts">
        {[["dessin", <img key="i" alt="" src={srcDessin(cfg, 48)} />, "Un dessin"], ["cadre", <img key="i" alt="" src={srcCadre(89)} />, "Cadre + nom"], ["lettre", <img key="i" alt="" src={srcLettre("A")} />, "Lettre fleurie"], ["texte", "Aa", "Mon texte"], ["photo", "📷", "Ma photo"], ["tour", "⟳", "Tout autour"]].map(([k, ic, lab]) => (
          <button key={k} type="button" className={`gcr-aj${ouvert === k ? " on" : ""}`} onClick={() => ouvrir(k)}><span className="ic">{ic}</span>{lab}</button>
        ))}
      </div>

      {ouvert === "dessin" && (
        <div className="gcr-panneau">
          <div style={{ fontSize: ".84rem", fontWeight: 600 }}>Touchez un dessin pour l&apos;essayer sur le gobelet ; touchez-en un autre pour le changer.</div>
          {essai !== null && <button type="button" className="gcr-autre" onClick={autre}>＋ Garder ce dessin et en ajouter un autre</button>}
          <div className="gcr-defile">
            {familles.map((f) => (
              <div key={f.nums}>
                <div className="gcr-fam">{f.legende} · n° {f.nums}</div>
                <div className="gcr-grille">
                  {f.n.map((n) => (
                    <button key={n} type="button" className="gcr-motif" onClick={() => ajouter({ kind: "dessin", num: n }, { essayer: true })}>
                      <span>{n}</span>{/* eslint-disable-next-line @next/next/no-img-element */}<img alt={`Dessin ${n}`} src={srcDessin(cfg, n)} loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {ouvert === "cadre" && (
        <div className="gcr-panneau">
          <label className="gcr-champ">Le nom dans le cadre<input value={nomCadre} maxLength={20} placeholder="Ex. Jessica" onChange={(ev) => setNomCadre(ev.target.value)} /></label>
          {chips("cadre")}
          <div className="gcr-fam">Choisissez le cadre (touchez-en un autre pour le changer)</div>
          {essai !== null && <button type="button" className="gcr-autre" onClick={autre}>＋ Garder ce cadre et en ajouter un autre</button>}
          <div className="gcr-grille">
            {CADRES.map((n) => (
              <button key={n} type="button" className="gcr-motif" onClick={() => ajouter({ kind: "cadre", num: n, nom: nomCadre.trim(), police: pol.cadre }, { essayer: true })}>
                <span>{n}</span>{/* eslint-disable-next-line @next/next/no-img-element */}<img alt={`Cadre ${n}`} src={srcCadre(n)} loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      )}
      {ouvert === "lettre" && (
        <div className="gcr-panneau">
          <label className="gcr-champ">Le nom dans la lettre<input value={nomLettre} maxLength={16} placeholder="Ex. Camille" onChange={(ev) => setNomLettre(ev.target.value)} /></label>
          {chips("lettre")}
          <div className="gcr-fam">Touchez l&apos;initiale (touchez-en une autre pour la changer)</div>
          {essai !== null && <button type="button" className="gcr-autre" onClick={autre}>＋ Garder cette lettre et en ajouter une autre</button>}
          <div className="gcr-az">
            {LETTRES.map((L) => (
              <button key={L} type="button" aria-label={`Lettre ${L}`} onClick={() => ajouter({ kind: "lettre", lettre: L, nom: nomLettre.trim(), police: pol.lettre }, { essayer: true })}>
                {/* eslint-disable-next-line @next/next/no-img-element */}<img alt="" src={srcLettre(L)} />
              </button>
            ))}
          </div>
        </div>
      )}
      {ouvert === "texte" && (
        <div className="gcr-panneau">
          <label className="gcr-champ">Votre texte<input value={texte} maxLength={30} placeholder="Ex. Super Maman" onChange={(ev) => setTexte(ev.target.value)} /></label>
          {chips("texte")}
          <button type="button" className="btn btn-gold gcr-ok" disabled={!texte.trim()} onClick={() => { ajouter({ kind: "texte", texte: texte.trim(), police: pol.texte }); setTexte(""); }}>Poser ce texte sur le gobelet</button>
        </div>
      )}
      {ouvert === "photo" && (
        <div className="gcr-panneau">
          <PhotoUpload key={liste.length} value="" productSlug={product.slug} guide={GUIDE_PHOTO_GRAVURE}
            onChange={(url) => { if (!url) return; if (s && s.kind === "photo" && essai === sel) modifier(sel, { photo: url }); else ajouter({ kind: "photo", photo: url }); }} />
          <p className="gcr-note">La photo est transformée en gravure (petits points), comme sur le vrai gobelet. Plusieurs photos ou logos ? Nous préparons la mise en page et vous envoyons un aperçu à valider avant la gravure.</p>
        </div>
      )}
      {ouvert === "tour" && (
        <div className="gcr-panneau">
          <label className="gcr-champ">Le texte qui fait le tour du gobelet<input value={tour} maxLength={40} placeholder="Ex. Joyeux anniversaire Camille" onChange={(ev) => setTour(ev.target.value)} /></label>
          {chips("tour")}
          <button type="button" className="btn btn-gold gcr-ok" disabled={!tour.trim()} onClick={() => { ajouter({ kind: "texte", texte: tour.trim(), police: pol.tour, side: "tour" }); setTour(""); }}>Graver ce texte tout autour</button>
          <p className="gcr-note">Il se lit en tournant le gobelet, en haut ou en bas de la partie droite : sur la face et les deux côtés.</p>
        </div>
      )}

      <details className="gcr-idees">
        <summary>Besoin d&apos;idées ? Partir d&apos;un exemple <span>(tout reste modifiable)</span></summary>
        <div className="gcr-modeles">
          {EXEMPLES.map((ex) => (
            <button key={ex.nom} type="button" className="gcr-modele" onClick={() => { choisirCouleur && choisirCouleur(ex.couleur); appliquerExemple(ex); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}<img alt="" src={ex.img} loading="lazy" />{ex.nom}
            </button>
          ))}
        </div>
        <p className="gcr-note">Un exemple n&apos;est qu&apos;un point de départ : touchez ensuite chaque élément pour changer le prénom, le dessin, l&apos;écriture, la place… ou supprimez-le.</p>
      </details>

      <div className="gcr-etape"><b>2</b> Vos éléments <span>— touchez-en un pour le modifier</span></div>
      <div className="gcr-liste">
        {!liste.length && <div className="gcr-vide">Rien pour l&apos;instant : touchez « Un dessin », « Mon texte »… au-dessus.</div>}
        {liste.map((e, i) => {
          const p = prix[i];
          return (
            <button key={i} type="button" className={`gcr-el${i === sel ? " on" : ""}`} onClick={() => { setSel(i); setEssai(null); if (e.side !== "tour" && e.side !== vue) setVue(e.side); }}>
              <span className="mini">{mini(e)}</span>
              <span style={{ minWidth: 0 }}><div className="t">{quoi(e)}</div><div className="o">{placeMots(e, dispo[i])}{e.police && e.kind !== "dessin" && e.kind !== "photo" ? ` · ${POL_NOM[e.police] || ""}` : ""}</div></span>
              <span className={`p${p && p.montant ? "" : " c"}`}>{p ? (p.montant ? `+${eur(p.montant)}` : "compris") : ""}{p && p.unites > 1 ? <small>{prixTexte(p)}</small> : null}</span>
            </button>
          );
        })}
      </div>

      {s && (
        <div className="gcr-outils">
          <div className="gcr-edit">
            <div className="ttl">Modifier : {quoi(s)}</div>
            {s.kind === "texte" && <label className="gcr-champ">Le texte<input value={s.texte || ""} maxLength={s.side === "tour" ? 40 : 30} onChange={(ev) => modifier(sel, { texte: ev.target.value }, true)} /></label>}
            {(s.kind === "cadre" || s.kind === "lettre") && <label className="gcr-champ">{s.kind === "cadre" ? "Le nom dans le cadre" : "Le nom dans la lettre"}<input value={s.nom || ""} maxLength={s.kind === "cadre" ? 20 : 16} onChange={(ev) => modifier(sel, { nom: ev.target.value }, true)} /></label>}
            {["texte", "cadre", "lettre"].includes(s.kind) && (
              <div className="gcr-polices">
                {POL_KEYS.map((k) => <button key={k} type="button" className={`gcr-pol ${getFontClass(k)}${s.police === k ? " on" : ""}`} onClick={() => modifier(sel, { police: k })}>{POL_NOM[k]}</button>)}
              </div>
            )}
            {["dessin", "cadre", "lettre", "photo"].includes(s.kind) && (
              <button type="button" className="gcr-chg" onClick={() => { setEssai(sel); setOuvert(s.kind); }}>Changer {s.kind === "dessin" ? "de dessin" : s.kind === "cadre" ? "de cadre" : s.kind === "lettre" ? "de lettre" : "de photo"}</button>
            )}
          </div>
          <label className="taille">Taille <input type="range" min={18} max={330} value={Math.round(dispo[sel]?.h || 60)} onChange={(ev) => deplacer(sel, { h: +ev.target.value })} onPointerUp={validerPlace} onKeyUp={validerPlace} /></label>
          {(s.side === "tour" ? ["haut", "bas"] : ["haut", "milieu", "bas"]).map((z) => (
            <button key={z} type="button" onClick={() => { deplacer(sel, { y: s.side === "tour" ? (z === "haut" ? YH + 24 : YB - 26) : AIMANT[z], dx: 0 }); setTimeout(validerPlace, 0); }}>{z === "haut" ? "En haut" : z === "bas" ? "En bas" : "Au milieu"}</button>
          ))}
          {s.side !== "tour" && ["face", "gauche", "droite"].filter((c) => c !== s.side).map((c) => (
            <button key={c} type="button" onClick={() => changerCote(sel, c)}>→ {COTES[c]}</button>
          ))}
          <button type="button" className="sup" onClick={() => supprimer(sel)}>Supprimer</button>
        </div>
      )}

      {liste.length > 0 && (
        <button type="button" className={`gcr-vierge${sur ? " sur" : ""}`} onClick={() => { if (!sur) { setSur(true); setTimeout(() => setSur(false), 3500); return; } setSur(false); vider(); }}>
          {sur ? "Tout effacer ? Touchez encore pour confirmer" : "↺ Repartir d'un gobelet vierge"}
        </button>
      )}

      {textesLangue.length > 0 && (
        <LangueGravure fv={gobeletAPlat(fieldValues)} setFieldValues={setChampsLangue} cles={textesLangue.map(({ key, label }) => ({ key, label }))} />
      )}

      <div className="gcr-total">
        <span>Gravure<small>{sup.n ? `${sup.n} chose${sup.n > 1 ? "s" : ""} gravée${sup.n > 1 ? "s" : ""} · la 1re comprise` : "Ajoutez au moins un élément"}</small></span>
        <span className="v">{sup.montant ? `+${eur(sup.montant)}` : sup.n ? "comprise" : ""}</span>
      </div>
      <p className="gcr-note">À l&apos;ajout au panier, l&apos;image de chaque côté gravé est enregistrée avec la commande : l&apos;atelier grave exactement ce que vous voyez.</p>
    </div>
  );
}
