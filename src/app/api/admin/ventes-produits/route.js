// Gestion → Finances → Ventes → « Ventes par produit » (25/11/2026, maquette https://claude.ai/artifact/JNfZA75BXSsnLUiujb2oen).
// GET (admin, lecture seule) → une ligne par article vendu (commandes payées, hors tests / annulées / remboursées),
// avec sa variante exacte, le prix payé, les options, la remise et le coût d'achat. Le regroupement se fait à l'écran.
import { isAdmin } from "@/lib/stock";
import { getSiteOrders } from "@/lib/firebase";
import { getCatalogAdmin } from "@/lib/catalog";
import { detaillerCommande } from "@/lib/detailProduit";
import { ventesDesCommandes } from "@/lib/ventesProduits";
import { jsonCompresse } from "@/lib/jsonCompresse";

export const dynamic = "force-dynamic";

export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ ok: false, error: "Accès refusé." }, { status: 401 });
  const [orders, catalog] = await Promise.all([
    getSiteOrders(2000).catch(() => null),
    getCatalogAdmin().catch(() => []),
  ]);
  if (!orders) return Response.json({ ok: false, error: "Commandes illisibles pour le moment." }, { status: 503 });
  const bySlug = Object.fromEntries((catalog || []).map((p) => [p.slug, p]));
  const detaillees = orders.map((o) => { try { return detaillerCommande(o); } catch { return o; } });
  const ventes = ventesDesCommandes(detaillees, bySlug).map(({ details, orderId, image, ...v }) => ({ ...v, id: orderId })); // statut gardé : « en cours » de À recommander (01/12)
  // Commandes sur devis : stock retiré par stockId (lignes sans produit) → « en cours » de À recommander (01/12/2026).
  const devisStock = [];
  for (const o of orders) {
    if (!o || o.test || ["annulee", "remboursee"].includes(o.status) || !(o.items || []).some((it) => !it?.slug)) continue;
    let pairs = [];
    try { pairs = Array.isArray(o.stock) ? o.stock : JSON.parse(o.stock || "[]"); } catch { pairs = []; }
    if (Array.isArray(pairs) && pairs.length) devisStock.push({ statut: o.status || "", date: o.createdAt || "", pairs });
  }
  return jsonCompresse(req, { ok: true, ventes, devisStock, commandesLues: orders.length, at: new Date().toISOString() });
}
