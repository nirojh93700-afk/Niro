import { getQuote } from "@/lib/firebase";
import { verifierCodeDevis } from "@/lib/promoDevis";
import { devisEffectif } from "@/lib/devisEffectif";
import { estRajout } from "@/lib/devisRajout";

export const dynamic = "force-dynamic";

// Vérifie un code promo sur un devis (public, comme /api/promo-validate) et renvoie la
// remise réelle + le nouveau total. Rien n'est enregistré ici : le code n'est consommé
// qu'au paiement (webhook Stripe).
export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return Response.json({ valid: false }); }
  const q0 = body?.id ? await getQuote(body.id) : null;
  if (!q0 || q0.type === "facture" || q0.status === "paye") return Response.json({ valid: false });
  if (estRajout(q0)) return Response.json({ valid: false }); // devis de rajout : pas de code promo
  if (q0.sansCodePromo === true) return Response.json({ valid: false, sansCode: true }); // remise déjà dans le devis
  const { q } = await devisEffectif(q0, body?.n, body?.options);
  const email = String(body?.email || q.client?.email || "");
  const r = await verifierCodeDevis(body?.code, email, q.items);
  if (!r.valid) return Response.json(r);
  return Response.json({ ...r, total: Math.round((q.total - r.remise) * 100) / 100 });
}
