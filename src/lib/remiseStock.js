// REMETTRE EN STOCK (01/12/2026, gérant : « oui, ajoute la case remettre en stock »).
// Comme Shopify (« Remettre les articles en stock » à l'annulation / au remboursement) : case NON cochée d'office, car une
// pièce déjà gravée est perdue. On remet exactement les pièces retirées au paiement (order.stock = [[stockId, qté]]),
// seulement celles dont le stock est suivi, UNE seule fois (order.stockRemis). « Rétablir » la commande les reprend.
import { adjustStockMany, decrementMany, getStockMap } from "./stock";
import { lireStockMeta } from "./stockMeta";
import { updateSiteOrder } from "./firebase";
import { journaliser } from "./journal";

export function piecesDeCommande(order) {
  const brut = order?.stock;
  const pairs = Array.isArray(brut) ? brut : lireStockMeta({ stock: typeof brut === "string" ? brut : "" });
  return (pairs || []).map(([id, q]) => [String(id || ""), parseInt(q, 10) || 0]).filter(([id, q]) => id && q > 0);
}

export async function remettreEnStock(order) {
  if (!order?.id) return { ok: false, error: "Commande introuvable." };
  if (order.stockRemis) return { ok: true, deja: true, pieces: [] };
  const map = await getStockMap(true).catch(() => ({}));
  const pieces = piecesDeCommande(order).filter(([id]) => typeof map[id] === "number"); // jamais un stock « non suivi » rendu suivi
  if (pieces.length) await adjustStockMany(pieces.map(([stockId, qty]) => ({ stockId, qty })));
  await updateSiteOrder(order.id, { stockRemis: new Date().toISOString(), stockRemisPieces: pieces });
  journaliser({ type: "stock", cible: order.ref || order.id, label: `Remis en stock (commande #${order.ref || order.id})`, avant: "", apres: pieces.map(([id, q]) => `${id} +${q}`).join(", ") || "rien de suivi", source: "commandes" }).catch(() => {});
  return { ok: true, pieces };
}

export async function reprendreDuStock(order) {
  if (!order?.id || !order.stockRemis) return { ok: true, pieces: [] };
  const pieces = Array.isArray(order.stockRemisPieces) ? order.stockRemisPieces : piecesDeCommande(order);
  if (pieces.length) await decrementMany(pieces.map(([variantId, qty]) => ({ variantId, qty })));
  await updateSiteOrder(order.id, { stockRemis: null, stockRemisPieces: null });
  journaliser({ type: "stock", cible: order.ref || order.id, label: `Repris du stock (commande #${order.ref || order.id} rétablie)`, avant: "", apres: pieces.map(([id, q]) => `${id} −${q}`).join(", "), source: "commandes" }).catch(() => {});
  return { ok: true, pieces };
}
