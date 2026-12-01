// CONTRÔLE DU STOCK (01/12/2026, gérant : « je veux plus jamais ce problème, corrige l'admin »).
// Même idée que les grandes boutiques (Shopify : « disponible » + « engagé » = « en main ») : UNE clé de stock par pièce,
// toutes les écritures passent par elle, et on vérifie régulièrement que tout se recoupe.
// Lecture seule. Usage : NIV_ADMIN_KEY=… npm run test-stock   (sans clé : seuls les contrôles hors ligne tournent)
import { cleStock } from "@/lib/cleStock";
import { getCatalogAdmin } from "@/lib/catalog";
import { analyserStock, DEPUIS } from "@/lib/gestionnaireStock";

const SITE = process.env.NIV_SITE || "https://nivcreation.fr";
const KEY = process.env.NIV_ADMIN_KEY || "";
let erreurs = 0, alertes = 0;
const ko = (m) => { erreurs++; console.log("✗", m); };
const att = (m) => { alertes++; console.log("⚠", m); };

// 1. Hors ligne : toute variante qui partage une pièce est traduite vers la clé du stock.
const produits = await getCatalogAdmin().catch(() => []);
let partages = 0;
for (const p of produits) for (const v of p.variants || []) {
  if (cleStock(v.id, produits) !== (v.stockId || v.id)) ko(`cleStock(${v.id}) ≠ ${v.stockId || v.id}`);
  if (v.stockId && v.stockId !== v.id) partages++;
}
console.log(`clé du stock : ${partages} variantes avec une pièce commune, toutes traduites`);

if (!KEY) { console.log("(pas de NIV_ADMIN_KEY : contrôles en ligne sautés)"); process.exit(erreurs ? 1 : 0); }
const h = { headers: { "x-admin-key": KEY } };
const [{ stock: map }, prod, { orders }] = await Promise.all([
  fetch(`${SITE}/api/stock`).then((r) => r.json()),
  fetch(`${SITE}/api/admin/products`, h).then((r) => r.json()),
  fetch(`${SITE}/api/admin/orders`, h).then((r) => r.json()),
]);
// Même analyse que l'agent « Gestionnaire de stock » (src/lib/gestionnaireStock.js), sans rien corriger.
// Catalogue EN LIGNE (produits créés dans Gestion compris), rebâti depuis les lignes de stock de Gestion.
const parSlug = new Map();
const cache = new Map((prod.editable || []).map((e) => [e.slug, e]));
for (const r of prod.rows || []) {
  const p = parSlug.get(r.productSlug) || { slug: r.productSlug, name: r.productName, category: r.category, hidden: Boolean(cache.get(r.productSlug)?.hidden), variants: [] };
  p.variants.push({ id: r.variantId, stockId: r.stockId, title: r.variantTitle });
  parSlug.set(r.productSlug, p);
}
const a = analyserStock({ map, products: [...parSlug.values()], orders });
for (const k of a.inconnues) ko(`NOUVELLE clé de stock lue par aucun produit (écriture au mauvais endroit ?) : ${k}`);
for (const k of a.invalides) ko(`stock invalide ${k}`);
for (const m of a.manquants) ko(`commande ${m.ref} : vendu mais le stock n'a pas baissé (${m.pieces.map(([s, q]) => s + " ×" + q).join(", ")})`);
if (a.nonRemises.length) att(`annulées / remboursées sans remise en stock : ${a.nonRemises.map((x) => x.ref).join(", ")}`);
const lues = (orders || []).filter((o) => !o.test && String(o.createdAt) >= DEPUIS).length;
console.log(`${lues} commandes vérifiées · ${a.bas.length} stock(s) bas · ${a.ruptures.length} rupture(s) · ${a.enCours} pièce(s) en cours`);
console.log(erreurs ? `✗ ${erreurs} erreur(s), ${alertes} alerte(s)` : `✓ stock cohérent (${alertes} alerte(s))`);
process.exit(erreurs ? 1 : 0);
