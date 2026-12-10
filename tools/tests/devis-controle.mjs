// npm run test-devis-controle — blocage des devis sans livraison calculable (10/12/2026, DEV-1607).
import { products } from "@/lib/products";
import { erreurDevis, completerStock } from "@/lib/devisControle";
const index = new Map();
for (const p of products) for (const v of p.variants || []) index.set(v.id, { product: p, variant: v });
let ok = 0, ko = 0;
const t = (nom, cond) => { if (cond) ok++; else { ko++; console.log("✗", nom); } };
// DEV-1607 tel qu'il a été fait : bloqué
t("DEV-1607 bloqué", erreurDevis({ items: [
  { desc: "Bracelet cordon à plaque gravée", qty: 2, price: 17.91, weight: 72 },
  { desc: "Gravure « Team Teuteu ♡ »", qty: 2, price: 3 },
  { desc: "Initiale intérieure", qty: 2, price: 3 }] }, index) !== "");
// Le même, relié à la fiche : accepté, stock complété
const bon = [
  { desc: "Bracelet cordon à plaque gravée — Noir / boucle noire", qty: 2, price: 17.91, variantId: "bracelet-cordon-plaque-noir-noir" },
  { desc: "Gravure extérieure", qty: 2, price: 3 }, { desc: "Initiale intérieure", qty: 2, price: 3 }];
t("relié accepté", erreurDevis({ items: bon }, index) === "");
t("stock complété", completerStock(bon, index)[0].stockId === "bracelet-cordon-plaque-noir-noir");
t("stock non touché sur les lignes de gravure", !completerStock(bon, index)[1].stockId);
// Article hors site avec un poids : accepté (colis au poids)
t("libre avec poids", erreurDevis({ items: [{ desc: "Clé USB 64 Go", qty: 1, price: 20, weight: 60 }] }, index) === "");
// Article hors site sans poids : bloqué
t("libre sans poids bloqué", erreurDevis({ items: [{ desc: "Objet spécial", qty: 1, price: 20 }] }, index) !== "");
// Ligne de livraison saisie à la main : accepté
t("livraison à la main", erreurDevis({ items: [{ desc: "Objet spécial", qty: 1, price: 20 }, { desc: "Livraison", qty: 1, price: 6.9 }] }, index) === "");
// Rajout et facture : jamais bloqués
t("rajout", erreurDevis({ rajout: true, items: [{ desc: "Objet", qty: 1, price: 5 }] }, index) === "");
t("facture", erreurDevis({ type: "facture", items: [{ desc: "Objet", qty: 1, price: 5 }] }, index) === "");
// Article supprimé du site : bloqué
t("article inconnu", erreurDevis({ items: [{ desc: "Vieux", qty: 1, price: 5, variantId: "n-existe-pas" }] }, index) !== "");
console.log(ko ? `${ko} échec(s), ${ok} ok` : `✓ ${ok} vérifications`);
process.exit(ko ? 1 : 0);
