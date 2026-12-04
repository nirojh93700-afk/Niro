import fs from "node:fs";
import { aRecommander } from "@/lib/aRecommander";
const D = process.argv[2];
const L = (n) => JSON.parse(fs.readFileSync(`${D}/${n}.json`, "utf8"));
const produits = L("products"), ventes = L("ventes-produits"), mat = L("materiel"), jr = L("journal");
const vs = ventes.ventes || ventes.lignes || ventes.rows || ventes;
console.error("ventes keys", Object.keys(ventes), Array.isArray(vs) ? vs.length : "");
const r = aRecommander(Array.isArray(vs) ? vs : [], produits, Date.now(), ventes.devisStock || []);
const cat = new Map(produits.catalog.map((p) => [p.slug, p]));
const FAM = { bijoux: "Bijoux", verres: "Verres", cristal: "Cristal" };
// une ligne par clé de stock
const par = new Map();
for (const row of produits.rows) {
  if (row.stock == null) continue;
  const sid = row.stockId || row.variantId;
  const p = cat.get(row.productSlug) || {};
  if (p.hidden && !row.stock) continue;
  const e = par.get(sid) || { sid, nom: row.productName, vars: [], fam: FAM[row.category] || (/(carnet|marque)/.test(row.productSlug) ? "Papeterie" : "Bois & cadeaux"), slug: row.productSlug, img: (p.overrideImages && p.overrideImages[0]) || (p.baseImages && p.baseImages[0]) || "", stock: row.stock, res: 0, v30: 0, vtot: 0, produitsLies: new Set(), masque: Boolean(p.hidden) };
  e.vars.push(row.variantTitle); e.produitsLies.add(row.productName); par.set(sid, e);
}
for (const x of r.produits) for (const c of x.couleurs) {
  if (!c.sid || !par.has(c.sid)) continue;
  const e = par.get(c.sid);
  e.res = Math.max(e.res, c.encCommun || c.enc || 0); e.vtot += c.n;
}
const j30 = Date.now() - 30 * 864e5;
for (const v of (Array.isArray(vs) ? vs : [])) {
  if (!v.variantId) continue;
  const row = produits.rows.find((q) => q.productSlug === v.slug && q.variantId === v.variantId);
  const sid = row && (row.stockId || row.variantId);
  if (sid && par.has(sid) && new Date(v.date).getTime() >= j30) par.get(sid).v30 += Number(v.qte) || 1;
}
const pieces = [...par.values()].map((e) => ({ ...e, produitsLies: [...e.produitsLies], vars: [...new Set(e.vars)].slice(0, 4) }));
const materiel = (mat.items || []).map((i) => ({ id: i.id, nom: i.nom, cat: (mat.cats.find((c) => c.id === i.cat) || {}).nom || i.cat, stock: i.stock ?? null, seuil: i.seuil ?? null, cout: i.cout, lot: i.lot, img: i.image || i.photo || "", utilise: (mat.utilise || {})[i.id] || 0 }));
const mouv = (jr.journal || []).filter((x) => /stock/i.test(x.type || "") || /stock/i.test(x.source || "")).slice(0, 40).map((x) => ({ at: x.at, label: x.label, avant: x.avant, apres: x.apres, par: x.par, source: x.source, type: x.type }));
const rates = (mat.rates || []).slice(0, 12).map((x) => ({ at: x.at, ref: x.ref, name: x.name, v: x.variantTitle, avant: x.avant, apres: x.apres }));
fs.writeFileSync(`${D}/maquette-data.json`, JSON.stringify({ pieces, materiel, mouv, rates, reco: { n: r.aRecommander, enCours: r.enCours } }));
console.error("pieces", pieces.length, "materiel", materiel.length, "mouv", mouv.length, "types journal", [...new Set((jr.journal || []).map((x) => x.type))].join(","));
console.error(JSON.stringify(materiel[0]), JSON.stringify(mouv[0]));
const fam = {}; for (const p of pieces) fam[p.fam] = (fam[p.fam] || 0) + 1; console.error(fam);
console.error(pieces.filter((p) => p.stock <= 2).map((p) => `${p.nom} · ${p.vars[0]} : ${p.stock} (+${p.res})`).slice(0, 20).join("\n"));
