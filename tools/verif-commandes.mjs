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
//  ⑤ pièce rangée dans « Bois & cadeaux » alors que son nom parle de verre / cristal / bijou (tri « Par produit ») ;
//  ⑥ fichier à graver (03/12/2026, 0LMVYQYP : « pourquoi tu l'as pas mis dans la commande ? ») : un SVG préparé dans
//     docs/commandes/<RÉF>/ doit être rangé dans la commande (Gestion › « Fichiers SVG à graver — validés ») ;
//     une commande sur devis active avec une image de la cliente et aucun SVG rangé est signalée (à préparer / à ranger) ;
//  ⑦ choix de la cliente que l'atelier ne montre pas (même filet que le cadre rouge de la fiche, oubliesAtelier) ;
//  ⑧ CONTRÔLE AVANT GRAVURE (04/12/2026, 12S1VBFS : « il manque des polices ») : chaque texte d'un devis doit exister
//     en fichier (texte dessiné dans sa police, ou noté « déjà dans le fichier »), chaque image en fichier rangé
//     (même contrôle que le cadre « Contrôle avant gravure » de la fiche commande, controleAvantGravure).
// =============================================================================
import { products } from "@/lib/products";
import { piecesAFaire } from "@/lib/parProduit";
import { oubliesAtelier } from "@/lib/controleAtelier";
import { controleAvantGravure } from "@/lib/controleAvantGravure";
import { piecesDe } from "@/lib/fichePapier";
import { existsSync, readdirSync } from "node:fs";

const jours = Number(process.argv[2]) || 14;
const KEY = process.env.NIV_ADMIN_KEY;
if (!KEY) { console.error("NIV_ADMIN_KEY manquant"); process.exit(1); }
const r = await fetch("https://nivcreation.fr/api/admin/orders", { headers: { "x-admin-key": KEY } });
const orders = ((await r.json()).orders || []).filter((o) => !o.test);
const fg = (await (await fetch("https://nivcreation.fr/api/admin/fichiers-gravure", { headers: { "x-admin-key": KEY } })).json()).fichiers || {};
const svgRanges = (o) => Object.values(fg[o.id]?.items || {}).filter((x) => x.statut === "valide").length;
const svgRefuses = (o) => Object.values(fg[o.id]?.items || {}).filter((x) => x.statut === "refuse").length;
const svgDepot = (ref) => { const d = `docs/commandes/${ref}`; return existsSync(d) ? readdirSync(d, { recursive: true }).filter((f) => String(f).endsWith(".svg")).map(String) : []; };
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
    if (!it.slug && !it.variantId && pp && !/\d+\s?cl/i.test(nm) && !/\d+\s?cl/i.test(o.adminNote || "")) pb.push(`④ ligne de devis sans taille : « ${nm.slice(0, 70)} »`);
  }
  // ⑤ tri « Par produit »
  for (const x of piecesAFaire([{ ...o, status: "a_preparer" }])) {
    if (x.fam === "autres" && /verre|cristal|collier|bracelet|bague|flûte|carafe/i.test(x.produit)) pb.push(`⑤ « ${x.produit} » rangé dans Bois & cadeaux`);
  }
  // ⑥ fichier à graver rangé dans la commande
  if (actives(o)) {
    const depot = svgDepot(o.ref || "");
    const n = svgRanges(o);
    if (depot.length && !n) pb.push(`⑥ fichier à graver prêt (${depot.join(", ")}) mais PAS rangé dans la commande`);
    else if (!depot.length && !n && !svgRefuses(o) && (o.surMesure || o.quoteNumber) && (o.imagesEchangees || []).some((x) => x.de === "cliente"))
      pb.push("⑥ commande sur devis avec une image de la cliente : aucun fichier à graver dans la commande (à préparer, ou « pas besoin » si c'est une photo)");
  }
  // ⑦ oublis de l'atelier
  if (actives(o)) for (const s of spec) {
    let ou = []; try { ou = oubliesAtelier(s); } catch { ou = []; }
    for (const x of ou) pb.push(`⑦ ${BY[s.slug]?.name || s.slug} : « ${x.libelle} » choisi par la cliente mais pas montré à l'atelier (${x.photo ? "photo" : String(x.valeur).slice(0, 60)})`);
  }
  // ⑧ contrôle avant gravure
  if (actives(o)) {
    const c = controleAvantGravure(o, fg[o.id]?.items);
    for (const p of c.pieces.filter((q) => q.devis)) for (const x of p.controles.filter((y) => !y.ok)) pb.push(`⑧ ${p.nom.slice(0, 60)} — ${x.quoi} : ${x.detail}`);
  }
  // ⑨ FICHE PAPIER (08/12/2026, gérant, 0YKUM4A8 : « elle est où l'image ? ») : chaque pièce d'une commande active doit
  // sortir de l'imprimante avec une image (ou son texte à graver) et ses consignes ; chaque option du colis avec son nom.
  if (actives(o)) {
    try {
      const f = piecesDe(o);
      for (const q of f.pieces) {
        if (!q.textes.length && !q.visuel && !(q.photos || []).length && !f.fichiers.length && !(o.imagesEchangees || []).length) pb.push(`⑨ fiche papier : aucune image pour « ${q.nom.slice(0, 60)} » — ranger le fichier / la photo dans la commande`);
        if (!q.textes.length && !q.infos.length) pb.push(`⑨ fiche papier : aucune consigne pour « ${q.nom.slice(0, 60)} »`);
      }
      for (const x of f.options) if (!x?.t || /^(\d+ × )?(oui|non)$/i.test(x.t)) pb.push(`⑨ fiche papier : option mal écrite « ${x.t} »`);
    } catch (e) { pb.push(`⑨ fiche papier : elle plante (${String(e?.message || e).slice(0, 80)})`); }
  }
  if (pb.length) lignes.push({ ref: o.ref || o.id, client: o.customerName || o.shippingName || "", etat, pb: [...new Set(pb)] });
}
// ⑧ Commandes à plusieurs produits différents (04/12/2026, gérant : « fais attention s'ils commandent plusieurs produits
// différents… vérifie et dis-moi ») : liste à préparer ensemble, chaque produit doit être une pièce dans « Par produit ».
const multi = [];
for (const o of orders.filter((x) => actives(x))) {
  const pcs = piecesAFaire([o]);
  const fams = [...new Set(pcs.map((x) => x.fam))];
  if (fams.length > 1) multi.unshift(`- ⚠️ MIXTE #${o.ref} (${o.customerName || o.shippingName || ""}) : ${fams.map((f) => `${f} = ${pcs.filter((x) => x.fam === f).map((x) => `${x.qte}× ${x.produit}${x.variante ? ` (${x.variante})` : ""}`).join(" + ")}`).join(" | ")} — ne pas expédier une famille sans l'autre`);
  else if (pcs.length > 1) multi.push(`- #${o.ref} (${o.customerName || o.shippingName || ""}) : ${pcs.map((x) => `${x.qte}× ${x.produit}${x.variante ? ` (${x.variante})` : ""}`).join(" + ")}${(o.complements || []).length ? " — avec un complément payé" : ""}`);
}
console.log(`# Vérification des commandes — actives + parties depuis ${jours} jours (${new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" })})\n`);
if (!lignes.length) console.log("Aucun problème trouvé ✓");
for (const l of lignes) console.log(`- #${l.ref} (${l.client}) — ${l.etat}\n${l.pb.map((x) => `    ${x}`).join("\n")}`);
if (multi.length) console.log(`\n## Commandes à plusieurs produits — à préparer ensemble, un seul colis (${multi.length})\n${multi.join("\n")}`);
