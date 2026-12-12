// Côté serveur : range une commande sur devis comme une commande normale (voir src/lib/devisCommande.js).
// Appelé au paiement d'un devis (webhook Stripe) et par l'action « devisEnCommande » de Gestion.
import { getSiteOrder, updateSiteOrder } from "@/lib/firebase";
import { getCatalogAdmin } from "@/lib/catalog";
import { devisVersCommande } from "@/lib/devisCommande";

export async function convertirDevisEnCommande(id) {
  const order = await getSiteOrder(id);
  if (!order) return { ok: false, error: "Commande introuvable." };
  let catalogue = [];
  try { catalogue = await getCatalogAdmin(); } catch { catalogue = []; }
  const r = devisVersCommande(order, catalogue);
  if (!r) return { ok: true, change: false };
  // Firestore refuse les valeurs « undefined ».
  const propre = (x) => JSON.parse(JSON.stringify(x));
  // Les « pièces faites » sont comptées sur les lignes : une commande déjà commencée garde ses cases à cocher
  // seulement si le nombre de pièces ne change pas.
  const patch = { items: r.items, spec: r.spec, itemsDevis: r.itemsDevis, devisConverti: Date.now() };
  const ok = await updateSiteOrder(id, propre(patch));
  return { ok, change: true, items: r.items, spec: r.spec };
}
