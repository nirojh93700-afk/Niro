// Potrace SVG (g transform translate/scale + chemins relatifs m l c z) -> tracés absolus M/L/Z, en dixièmes de mm.
import { readFileSync, writeFileSync } from "fs";
const [, , src, out] = process.argv;
const s = readFileSync(src, "utf8");
const vb = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number); // en pt
const tr = s.match(/translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)/).slice(1).map(Number);
const PT_MM = 25.4 / 72, U = 10; // 10 unités par mm
const T = (x, y) => [((tr[0] + x * tr[2]) * PT_MM * U), ((tr[1] + y * tr[3]) * PT_MM * U)];
const DEC = Number(process.env.DEC ?? 2), PAS = Number(process.env.PAS ?? 0); // PAS > 0 : segments adaptés (en 1/10 mm) pour alléger un fichier lourd
const f = (n) => (Math.round(n * 10 ** DEC) / 10 ** DEC).toString();
const paths = [];
for (const m of s.matchAll(/<path d="([^"]+)"/g)) {
  const toks = m[1].match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g);
  let i = 0, cmd = "", cx = 0, cy = 0, sx = 0, sy = 0, d = "";
  const num = () => Number(toks[i++]);
  const P = (x, y, c) => { const [a, b] = T(x, y); d += c + f(a) + " " + f(b); };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === "Z") { d += "Z"; cx = sx; cy = sy; continue; }
    if (C === "M") { let x = num(), y = num(); if (rel) { x += cx; y += cy; } cx = sx = x; cy = sy = y; P(x, y, "M"); cmd = rel ? "l" : "L"; continue; }
    if (C === "L") { let x = num(), y = num(); if (rel) { x += cx; y += cy; } cx = x; cy = y; P(x, y, "L"); continue; }
    if (C === "C") {
      let a = [num(), num(), num(), num(), num(), num()];
      if (rel) a = a.map((v, k) => v + (k % 2 ? cy : cx));
      const [x1, y1, x2, y2, x, y] = a;
      const lg = (() => { const p = [[cx, cy], [x1, y1], [x2, y2], [x, y]].map(([u, v]) => T(u, v)); let L = 0; for (let k = 1; k < 4; k++) L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return L; })();
      const N = PAS > 0 ? Math.max(1, Math.min(10, Math.ceil(lg / PAS))) : 10;
      for (let k = 1; k <= N; k++) { const t = k / N, u = 1 - t;
        P(u*u*u*cx + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x, u*u*u*cy + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y, "L"); }
      cx = x; cy = y; continue;
    }
    throw new Error("commande inconnue " + cmd);
  }
  paths.push(d);
}
const w = vb[0] * PT_MM * U, h = vb[1] * PT_MM * U;
const D = /^[MLZ0-9. -]+$/;
console.log(src, "paths", paths.length, "ok", paths.every((p) => D.test(p)), "cadre", f(w), f(h), "mm", f(w / U), f(h / U), "taille", paths.join("").length);
writeFileSync(out, JSON.stringify({ paths, cadre: { w: Math.round(w * 100) / 100, h: Math.round(h * 100) / 100 }, largeurMm: Math.round(w / U * 100) / 100 }));
