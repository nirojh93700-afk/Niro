// CONTRÔLE DU STOCK (01/12/2026, gérant : « je veux plus jamais ce problème, corrige l'admin »).
// Même idée que les grandes boutiques (Shopify : « disponible » + « engagé » = « en main ») : UNE clé de stock par pièce,
// toutes les écritures passent par elle, et on vérifie régulièrement que tout se recoupe.
// Lecture seule. Usage : NIV_ADMIN_KEY=… npm run test-stock   (sans clé : seuls les contrôles hors ligne tournent)
import { cleStock } from "@/lib/cleStock";
import { getCatalogAdmin } from "@/lib/catalog";
import { lireStockMeta } from "@/lib/stockMeta";
import { NOEL_STOCK_DEPART } from "@/lib/fetes";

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
const connues = new Set(prod.rows.map((r) => r.stockId || r.variantId));
for (const k of Object.keys(NOEL_STOCK_DEPART)) connues.add(k); // emballages de fête (Gestion › Fêtes)
// Anciennes clés relevées le 01/12/2026 : valeurs de départ jamais lues (les vraies sont sous la clé du stock, ex.
// cristal-h-petit = 10 alors que bloc-cristal-petit = 22). Sans effet ; gardées pour ne rien effacer sans le gérant.
const ANCIENNES = new Set(["gourm-gravure", "gourm-sans", "sil-argent-sans", "sil-argent-texte", "sil-noire-sans", "sil-noire-texte",
  "rond-hexagone", "rond-cercle", "rond-coeur", "cristal-h-petit", "cristal-h-moyen", "cristal-h-grand", "cristal-h-xl",
  "cristal-v-petit", "cristal-v-moyen", "cristal-v-grand", "cristal-v-xl", "bougeoir-lotus-grave"]);
// 2. Clés de stock que plus aucun produit ne lit (stock « fantôme »).
const fantomes = Object.keys(map || {}).filter((k) => !connues.has(k) && !ANCIENNES.has(k));
if (fantomes.length) ko(`NOUVELLE clé de stock lue par aucun produit (écriture au mauvais endroit ?) : ${fantomes.join(", ")}`);
// 3. Stock négatif ou pas un nombre entier.
for (const [k, n] of Object.entries(map || {})) if (typeof n !== "number" || n < 0 || !Number.isInteger(n)) ko(`stock invalide ${k} = ${n}`);
// 4. Commandes payées depuis le 10/11/2026 (date où chaque vente baisse le stock) : chaque article suivi a-t-il baissé le stock ?
const suivi = new Map(prod.rows.filter((r) => r.stock != null).map((r) => [r.variantId, r.stockId || r.variantId]));
let lues = 0;
for (const o of orders || []) {
  if (o.test || ["annulee", "remboursee"].includes(o.status) || String(o.createdAt) < "2026-11-10") continue;
  const pris = new Map();
  for (const [sid, q] of lireStockMeta({ stock: o.stock }) || []) pris.set(sid, (pris.get(sid) || 0) + (Number(q) || 0));
  for (const s of o.spec || []) {
    if (!s?.variantId || !suivi.has(s.variantId)) continue;
    lues++;
    const sid = suivi.get(s.variantId);
    if (!pris.has(sid)) ko(`commande ${o.ref} : ${s.variantId} vendu mais le stock « ${sid} » n'a pas baissé`);
  }
}
console.log(`${lues} articles suivis vérifiés dans les commandes`);
console.log(erreurs ? `✗ ${erreurs} erreur(s), ${alertes} alerte(s)` : `✓ stock cohérent (${alertes} alerte(s))`);
process.exit(erreurs ? 1 : 0);
