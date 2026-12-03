// =============================================================================
// VÉRIFICATION AUTOMATIQUE DES COMMANDES (03/12/2026, gérant : « quand je t'ai dit de tout vérifier,
// tout mettre en ordre pour les commandes, c'est à toi de vérifier automatiquement… vérifie aussi
// sur les trucs gravés envoyés jusqu'à deux semaines »).
// Lecture seule. Usage : NIV_ADMIN_KEY=… node --import ./tools/alias-register.mjs tools/verif-commandes.mjs [jours=14]
// Pour chaque commande à préparer / en fabrication + expédiée ou livrée depuis N jours, pièce par pièce :
//  ① couleur / modèle choisi bien enregistré (produit à plusieurs variantes) ;
//  ② taille du verre connue (36 / 47 cl, 20 / 30 cl, 37 / 39 cl) ;
//  ③ lot de N verres : nombre de verres réglés (perGlass) = N ;
//  ④ ligne de devis de verre sans taille ;
//  ⑤ pièce rangée dans « Bois & cadeaux » alors que son nom parle de verre / cristal / bijou (tri « Par produit »).
// =============================================================================
import { products } from "@/lib/products";
import { piecesAFaire } from "@/lib/parProduit";

const jours = Number(process.argv[2]) || 14;
const KEY = process.env.NIV_ADMIN_KEY;
if (!KEY) { console.error("NIV_ADMIN_KEY manquant"); process.exit(1); }
const r = await fetch("https://nivcreation.fr/api/admin/orders", { headers: { "x-admin-key": KEY } });
const orders = ((await r.json()).orders || []).filter((o) => !o.test);
const BY = Object.fromEntries(products.map((p) => [p.slug, p]));
const depuis = Date.now() - jours * 864e5;
const actives = (o) => !o.status || o.status === "a_preparer" || o.status === "en_gravure";
const parties = (o) => ["expediee", "livree", "remise_main_propre"].includes(o.status) && +new Date(o.shippedAt || o.deliveredAt || o.createdAt) >= depuis;
const lot = (s) => Number((String(s || "").match(/lot de (\d+)/i) || [])[1] || (String(s || "").match(/^(\d+)\s+verres?\b/i) || [])[1] || 1);

const lignes = [];
for (const o of orders.filter((x) => actives(x) || parties(x))) {
  const etat = actives(o) ? (o.status === "en_gravure" ? "en fabrication" : "à préparer") : `PARTIE le ${String(o.shippedAt || o.createdAt).slice(0, 10)}`;
  const pb = [];
  const spec = Array.isArray(o.spec) ? o.spec.filter(Boolean) : [];
  for (const s of spec) {
    const p = BY[s.slug]; if (!p) continue;
    const vs = p.variants || [];
    const v = vs.find((x) => x.id === s.variantId);
    const titre = s.variantTitle || s.variantDetail || v?.title || "";
    // ① couleur / modèle
    const couleurs = new Set(vs.map((x) => String(x.title || "").replace(/lot de \d+.*|à l'unité/gi, "").trim()).filter(Boolean));
    if (couleurs.size > 1 && !titre && !s.variantId) pb.push(`① ${p.name} : couleur / modèle NON enregistré`);
    // ② taille
    if (p.tailles && !(v?.taille) && !/\d+\s?cl/i.test(`${titre} ${s.name || ""}`)) pb.push(`② ${p.name} : taille du verre inconnue`);
    // ③ lot
    const n = lot(titre || v?.title);
    if (n > 1 && Array.isArray(s.perGlass) && s.perGlass.length && s.perGlass.length !== n) pb.push(`③ ${p.name} ${titre} : ${s.perGlass.length} verre(s) réglé(s) au lieu de ${n}`);
  }
  // ④ ligne de devis de verre sans taille
  for (const it of o.items || []) {
    const nm = it.name || "";
    const pp = products.find((p) => p.tailles && /verre/i.test(p.name) && new RegExp(p.name.split(" ").slice(0, 3).join(" ").replace(/^Verre/i, "verres?"), "i").test(nm));
    if (!it.slug && !it.variantId && pp && !/\d+\s?cl/i.test(nm)) pb.push(`④ ligne de devis sans taille : « ${nm.slice(0, 70)} »`);
  }
  // ⑤ tri « Par produit »
  for (const x of piecesAFaire([{ ...o, status: "a_preparer" }])) {
    if (x.fam === "autres" && /verre|cristal|collier|bracelet|bague|flûte|carafe/i.test(x.produit)) pb.push(`⑤ « ${x.produit} » rangé dans Bois & cadeaux`);
  }
  if (pb.length) lignes.push({ ref: o.ref || o.id, client: o.customerName || o.shippingName || "", etat, pb: [...new Set(pb)] });
}
console.log(`# Vérification des commandes — actives + parties depuis ${jours} jours (${new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" })})\n`);
if (!lignes.length) console.log("Aucun problème trouvé ✓");
for (const l of lignes) console.log(`- #${l.ref} (${l.client}) — ${l.etat}\n${l.pb.map((x) => `    ${x}`).join("\n")}`);
