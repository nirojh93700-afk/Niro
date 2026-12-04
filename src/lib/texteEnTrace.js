// =============================================================================
// TEXTE → FICHIER À GRAVER (04/12/2026, commande 12S1VBFS de David Sjoberg : « c'est quoi la police que je dois
// utiliser pour mettre en dessous de l'image… il manque des polices »).
// Comme les meilleurs outils de personnalisation (Zakeke, Customily, imprimeurs : « texte vectorisé ») : le texte
// est livré DÉJÀ DESSINÉ dans la bonne police, à la bonne taille en mm. Plus jamais de police à chercher.
// HarfBuzz met le texte en forme (approches, ligatures), chaque lettre devient un tracé, les contours qui se
// chevauchent sont fusionnés (sinon un trait non gravé apparaît dans « e », « 9 »… : vu le 04/12 sur Playfair 600),
// puis tout est écrit en M/L/Z, le format des fichiers rangés dans la commande (/api/admin/fichiers-gravure).
// Serveur seulement.
// =============================================================================
import ClipperLib from "clipper-lib";
import { harfbuzz, ouvrir, former } from "@/lib/fichierGravure";
import { policeSite, sousEnsemble, POLICES_SITE, NOM_GRAISSE } from "@/lib/policeGravure";

const PAS = 10; // segments par courbe

/** Chemin SVG d'une lettre (M L Q C Z, unités de la police, y vers le haut) → contours [[x,y]…] décalés et retournés. */
function contours(d, dx, dy, k = 1) {
  const out = []; let c = null, x = 0, y = 0;
  const pt = (px, py) => [px * k + dx, -(py * k) + dy];
  const toks = String(d).match(/[MLQCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) || [];
  let i = 0; const n = () => Number(toks[i++]);
  while (i < toks.length) {
    const t = toks[i++];
    if (t === "M") { if (c && c.length > 2) out.push(c); x = n(); y = n(); c = [pt(x, y)]; }
    else if (t === "L") { x = n(); y = n(); c.push(pt(x, y)); }
    else if (t === "Q") {
      const ax = n(), ay = n(), bx = n(), by = n();
      for (let k = 1; k <= PAS; k++) { const s = k / PAS, u = 1 - s; c.push(pt(u * u * x + 2 * u * s * ax + s * s * bx, u * u * y + 2 * u * s * ay + s * s * by)); }
      x = bx; y = by;
    } else if (t === "C") {
      const ax = n(), ay = n(), bx = n(), by = n(), ex = n(), ey = n();
      for (let k = 1; k <= PAS; k++) {
        const s = k / PAS, u = 1 - s;
        c.push(pt(u ** 3 * x + 3 * u * u * s * ax + 3 * u * s * s * bx + s ** 3 * ex, u ** 3 * y + 3 * u * u * s * ay + 3 * u * s * s * by + s ** 3 * ey));
      }
      x = ex; y = ey;
    } else if (t === "Z" || t === "z") { if (c && c.length > 2) out.push(c); c = null; }
  }
  if (c && c.length > 2) out.push(c);
  return out;
}
const ECH = 100; // Clipper travaille en entiers : 1/100 d'unité de police
/** Tous les contours → union selon la règle « non nulle » des polices (contours qui se chevauchent fusionnés,
 *  vrais trous gardés). Clipper rend des contours propres, sans chevauchement : la règle pair-impair du SVG suffit. */
function unionNonNulle(cs) {
  const c = new ClipperLib.Clipper();
  c.AddPaths(cs.map((r) => r.map(([x, y]) => ({ X: Math.round(x * ECH), Y: Math.round(y * ECH) }))), ClipperLib.PolyType.ptSubject, true);
  const sol = new ClipperLib.Paths();
  c.Execute(ClipperLib.ClipType.ctUnion, sol, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);
  return sol.map((r) => r.map((p) => [p.X / ECH, p.Y / ECH])).filter((r) => r.length > 2);
}

/**
 * { texte, police (clé de fonts.js), graisse, largeurMm } → { paths:[d], cadre:{w,h}, hauteurMm, nomPolice }.
 * Plusieurs lignes : séparées par « \n », centrées. Erreur claire si la police ne se charge pas.
 */
export async function texteEnTraces({ texte, police = "playfair", graisse = 400, largeurMm = 40 }) {
  const lignes = String(texte || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 4);
  if (!lignes.length) throw new Error("Texte vide.");
  if (!POLICES_SITE[police]) throw new Error("Police inconnue.");
  const buf = await policeSite(police, graisse, lignes.join(""));
  if (!buf) throw new Error("La police n'a pas pu être chargée (Google Fonts).");
  const hb = await harfbuzz();
  const F = ouvrir(hb, buf);
  const upem = F.upem;
  // Lettre absente de la police (♥, ★…) : prise dans Noto Sans Symbols 2, sinon erreur qui la nomme.
  const manque = [...new Set([...lignes.join("")])].filter((ch) => !/\s/.test(ch) && former(hb, F, ch).some((g) => g.g === 0));
  let S = null;
  if (manque.length) {
    const bs = await sousEnsemble("symboles", manque.join(""));
    S = bs ? ouvrir(hb, bs) : null;
    const introuvable = manque.filter((ch) => !S || former(hb, S, ch).some((g) => g.g === 0));
    if (introuvable.length) { S?.fermer(); F.fermer(); throw new Error(`La police n'a pas ces signes : ${introuvable.join(" ")}`); }
  }
  try {
    const rangs = lignes.map((t) => {
      const morceaux = [];
      for (const ch of t) {
        const p = manque.includes(ch) ? S : F, der = morceaux[morceaux.length - 1];
        if (der && der.p === p) der.t += ch; else morceaux.push({ p, t: ch });
      }
      let x = 0; const lettres = [];
      for (const m of morceaux) {
        const k = upem / m.p.upem;
        for (const g of former(hb, m.p, m.t)) {
          const d = m.p.font.glyphToPath(g.g);
          if (d) lettres.push({ d, dx: x + g.dx * k, dy: g.dy * k, k });
          x += g.ax * k;
        }
      }
      return { w: x, lettres };
    });
    const W = Math.max(...rangs.map((r) => r.w));
    const tous = [];
    rangs.forEach((r, i) => {
      const base = upem * (1 + i * 1.25), x0 = (W - r.w) / 2;
      for (const l of r.lettres) tous.push(...contours(l.d, x0 + l.dx, base - l.dy, l.k));
    });
    const union = unionNonNulle(tous);
    const pts = union.flat();
    if (!pts.length) throw new Error("Aucune lettre dessinée.");
    const minx = Math.min(...pts.map((p) => p[0])), maxx = Math.max(...pts.map((p) => p[0]));
    const miny = Math.min(...pts.map((p) => p[1])), maxy = Math.max(...pts.map((p) => p[1]));
    const m = (maxx - minx) * 0.02;
    const w = maxx - minx + 2 * m, h = maxy - miny + 2 * m;
    const f = (v) => (Math.round(v * 10) / 10).toString();
    const d = union.map((ring) => ring.map((p, k) => `${k ? "L" : "M"}${f(p[0] - minx + m)} ${f(p[1] - miny + m)}`).join("") + "Z").join("");
    const L = Math.max(5, Math.min(400, Number(largeurMm) || 40));
    const g = POLICES_SITE[police].graisses.includes(Number(graisse)) ? Number(graisse) : 400;
    return {
      paths: [d], cadre: { w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 }, largeurMm: L,
      hauteurMm: Math.round((L * h / w) * 10) / 10,
      nomPolice: `${POLICES_SITE[police].famille} ${NOM_GRAISSE[g] || g}${POLICES_SITE[police].graisses.length > 1 ? ` (${g})` : ""}`,
    };
  } finally { F.fermer(); S?.fermer(); }
}
