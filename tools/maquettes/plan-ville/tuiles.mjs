// Plans libres d'OpenStreetMap (tuiles OpenFreeMap, schéma OpenMapTiles) → fichier compact par ville.
// node tuiles.mjs <nom> <lat> <lon> [demi-côté en km]   (les tuiles sont téléchargées par curl, qui passe par le proxy)
import fs from "fs"; import { execFileSync } from "child_process"; import { createRequire } from "module";
const require = createRequire(import.meta.url); const { VectorTile } = require("@mapbox/vector-tile"); const Pbf = require("pbf"); const zlib = require("zlib");
const [, , nom, lat0, lon0, demiKm = "4"] = process.argv; const lat = +lat0, lon = +lon0, R = +demiKm, Z = 14, N = 2 ** Z;
const BASE = "https://tiles.openfreemap.org/planet/20261122_124456_pt";
const tx = (lo) => (lo + 180) / 360 * N, ty = (la) => (1 - Math.log(Math.tan(la * Math.PI / 180) + 1 / Math.cos(la * Math.PI / 180)) / Math.PI) / 2 * N;
const dLat = R / 111.32, dLon = R / (111.32 * Math.cos(lat * Math.PI / 180));
const x0 = Math.floor(tx(lon - dLon)), x1 = Math.floor(tx(lon + dLon)), y0 = Math.floor(ty(lat + dLat)), y1 = Math.floor(ty(lat - dLat));
fs.mkdirSync("tuiles", { recursive: true });
const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 111320, PAS = 3, lim = Math.round(R * 1000 / PAS);
const versLocal = (gx, gy) => { const lo = gx / N * 360 - 180, la = Math.atan(Math.sinh(Math.PI * (1 - 2 * gy / N))) * 180 / Math.PI; return [Math.round((lo - lon) * kx / PAS), Math.round((lat - la) * ky / PAS)]; };
function simpl(pts, tol) { if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = 0, im = -1; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const dd = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L; if (dd > m) { m = dd; im = i; } } if (m > tol) { keep[im] = 1; st.push([a, im], [im, b]); } }
  return pts.filter((_, i) => keep[i]); }
function simplAnneau(p, tol) { if (p.length < 5) return p; let k = 0, m = -1; for (let i = 1; i < p.length - 1; i++) { const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]); if (d > m) { m = d; k = i; } }
  return simpl(p.slice(0, k + 1), tol).concat(simpl(p.slice(k), tol).slice(1)); }
const dedup = (p) => p.filter((x, i) => !i || x[0] !== p[i - 1][0] || x[1] !== p[i - 1][1]);
const dedans = (p) => p.some(([x, y]) => Math.abs(x) <= lim * 1.02 && Math.abs(y) <= lim * 1.02);
const CL = { motorway: 0, trunk: 0, primary: 0, secondary: 1, tertiary: 1, minor: 2 };
const routes = [[], [], []], eau = []; let nT = 0;
for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
  const f = `tuiles/${Z}-${x}-${y}.pbf`;
  if (!fs.existsSync(f) || fs.statSync(f).size < 50) { try { execFileSync("curl", ["-sS", "-m", "60", "--retry", "2", "-o", f, `${BASE}/${Z}/${x}/${y}.pbf`]); } catch (e) { console.error("échec", f); continue; } }
  let buf = fs.readFileSync(f); if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf);
  const t = new VectorTile(new Pbf(buf)); nT++;
  const geo = (ft) => ft.loadGeometry().map((r) => r.map((p) => versLocal(x + p.x / ft.extent, y + p.y / ft.extent)));
  const tr = t.layers.transportation;
  if (tr) for (let i = 0; i < tr.length; i++) { const ft = tr.feature(i), pr = ft.properties, c = CL[pr.class]; if (c === undefined || ft.type !== 2 || pr.brunnel === "tunnel" || pr.ramp === 1 && c === 2) continue;
    for (const l of geo(ft)) { const p = dedup(simpl(dedup(l), c === 2 ? 1.1 : 0.7)); if (p.length > 1 && dedans(p)) routes[c].push(p); } }
  const w = t.layers.water;
  if (w) for (let i = 0; i < w.length; i++) { const ft = w.feature(i); if (ft.type !== 3) continue; const rings = geo(ft).map((r) => dedup(simplAnneau(dedup(r), 0.7))).filter((r) => r.length > 3 && dedans(r)); if (rings.length) eau.push(rings); }
}
const aire = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const [xa, ya] = p[i], [xb, yb] = p[(i + 1) % p.length]; a += xa * yb - xb * ya; } return Math.abs(a) / 2 * PAS * PAS; };
const eau2 = eau.filter((rs) => Math.max(...rs.map(aire)) > 1500);
// rues : on retire les bouts de moins de 12 m
routes[2] = routes[2].filter((p) => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L * PAS >= 12; });
const enc = (p) => { let s = "", px = 0, py = 0; for (const [a, b] of p) { s += (a - px) + "," + (b - py) + ","; px = a; py = b; } return s.slice(0, -1); };
const out = { nom, lat, lon, pas: PAS, lim, routes: routes.map((l) => l.map(enc).join(";")), eau: eau2.map((rs) => rs.map(enc).join(";")) };
fs.writeFileSync(`ville-${nom}.json`, JSON.stringify(out));
console.log(nom, "· tuiles", nT, "· routes", routes.map((l) => l.length).join(" / "), "· eau", eau2.length, "· fichier", Math.round(fs.statSync(`ville-${nom}.json`).size / 1024), "Ko");
