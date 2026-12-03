import fs from "fs";
import { etatDelai, texteDelaiCourt } from "@/lib/fileCommandes";
import { jourFr } from "@/lib/delaiCommande";
const m = await import("@/lib/products"); const P = m.products || m.default;
const bySlug = {}, byVar = {};
for (const p of P) { bySlug[p.slug] = p; for (const v of p.variants || []) byVar[v.id] = p; }
const FAM = (p) => {
  if (!p) return "autres";
  const s = p.slug;
  if (/gobelet/.test(s)) return "gobelets";
  if (/^decoration-noel|cristal/.test(s)) return "cristal";
  if (p.category === "verres" || /verre|flute|carafe|tumbler/.test(s)) return "verres";
  if (p.category === "bijoux") return "bijoux";
  if (p.category === "cristal" || /cristal/.test(s)) return "cristal";
  if (/carnet|marque-page|marque_page|papeterie/.test(s)) return "papeterie";
  return "autres";
};
const nettoie = (t) => { t = String(t).replace(/\s+/g, " "); const m = t.match(/Personnalisation : (.*?)( · Gravure :|$)/); if (m) t = m[1]; t = t.replace(/Gravure : Verre 1[^—·]*[—·]?/g, "").replace(/^[^—]*— /, "").trim(); return t.slice(0, 120); };
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const orders = d.orders.filter((x) => !x.test && (!x.status || x.status === "a_preparer" || x.status === "en_gravure"));
const pieces = [];
for (const o of orders) {
  const e = etatDelai(o);
  let last = null;
  for (const it of o.items || []) {
    const opt0 = /^(socle|texte gravé|texte |gravure|inscription|boîte|emballage|option)/i.test(it.name || "");
    if (opt0 && last) { last.extras.push(it.name); continue; }
    const p = bySlug[it.slug] || byVar[it.variantId] || (/cristal/i.test(it.name) ? bySlug["cristal-photo-3d-horizontal"] : null) || (/verre à vin/i.test(it.name) ? bySlug["verre-a-vin-grave"] : null) || (/flûte/i.test(it.name) ? bySlug["flute-a-champagne-gravee"] : null) || (/carafe/i.test(it.name) ? bySlug["carafe-a-whisky-gravee"] : null) || (/verre/i.test(it.name) && !/inscription/i.test(it.name) ? bySlug["verre-a-whisky-grave"] : null);
    const estOption = !p && /gravure|texte|socle|emballage|option|livraison|inscription|boîte/i.test(it.name || "");
    if (estOption && last) { last.extras.push(it.name); continue; }
    const pc = { ref: o.ref || o.id, client: (o.customerName || o.shippingName || "").replace(/\s+/g, " ").trim(), statut: o.status || "a_preparer",
      fam: FAM(p), produit: p ? (p.name || p.title).split(" — ")[0] : (it.name || "").split(" — ")[0], variante: (it.name || "").split(" · ").slice(1).join(" · ") || it.variantTitle || "",
      qte: it.quantity || 1, gravure: nettoie(it.details || it.personalization || ""), extras: [],
      photo: it.imageProduit || (p && (p.cardImage || (p.images || [])[0])) || "", rang: { late: 0, today: 1, week: 2, later: 3, none: 5 }[e.k] ?? 4,
      delai: e.d ? `${e.k === "late" ? "En retard" : "Avant le"} ${jourFr(e.d.limite)}` : "", lim: e.d ? +new Date(e.d.limite) || e.d.limite : 9e15, k: e.k, express: !!(o.prioritaire || o.express) };
    pieces.push(pc); last = pc;
  }
}
fs.writeFileSync(process.argv[2], JSON.stringify(pieces));
const c = {}; for (const x of pieces) c[x.fam] = (c[x.fam] || 0) + x.qte; console.log(orders.length, pieces.length, c);
