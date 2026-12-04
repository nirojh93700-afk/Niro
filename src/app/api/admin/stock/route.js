import { setStock, isAdmin, getStockMap } from "@/lib/stock";
import { journaliser } from "@/lib/journal";
import { getCatalogAdmin } from "@/lib/catalog";
import { cleStock } from "@/lib/cleStock";

export const dynamic = "force-dynamic";

// Met à jour le stock d'une variante (réservé à l'admin).
export async function POST(req) {
  if (!(await isAdmin(req))) {
    return Response.json({ error: "Accès refusé." }, { status: 401 });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (!body?.variantId) {
    return Response.json({ error: "variantId manquant." }, { status: 400 });
  }
  // Toujours la clé du STOCK (stockId), jamais l'id d'une variante qui partage sa pièce (01/12/2026, voir cleStock.js).
  const cle = cleStock(body.variantId, await getCatalogAdmin().catch(() => []));
  const avant = (await getStockMap(true).catch(() => ({})))[cle] ?? null;
  const map = await setStock(cle, body.stock);
  const apres = map[cle] ?? null;
  // Journal d'activité (08/11/2026).
  // Motif (04/12/2026, Stock › Tout le stock : « Recomptage », « Reçu du fournisseur », « Cassé ou raté »…) : écrit dans
  // le journal, lu par Stock › Mouvements. Sans motif (anciens écrans), la ligne reste « produits » comme avant.
  const txt = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
  const motif = txt(body.motif, 40), note = txt(body.note, 120), nom = txt(body.nom, 100);
  const label = `${nom || `Stock ${cle}`}${motif ? ` — ${motif}` : ""}${note ? ` (${note})` : ""}`;
  journaliser({ type: "stock", cible: cle, label, avant, apres, source: motif ? "correction" : (txt(body.source, 30) || "produits"), retablir: { kind: "stock", variantId: cle, valeur: avant } }).catch(() => {});
  return Response.json({ ok: true, stock: apres, cle });
}
