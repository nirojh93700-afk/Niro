import Stripe from "stripe";
import { decouperStock } from "@/lib/stockMeta";
import { getQuote } from "@/lib/firebase";
import { toCents } from "@/lib/format";
import { verifierCodeDevis } from "@/lib/promoDevis";
import { getSettings } from "@/lib/stock";
import { livraisonActive, portDevis } from "@/lib/portDevis";
import { devisEffectif } from "@/lib/devisEffectif";
import { nettoyerProvenance, compacterProvenance } from "@/lib/provenance";
import { estRajout, estPortSeul } from "@/lib/devisRajout";
import { PRIO, optionsDisponibles as prioOptions, jourDepot, jourTexte } from "@/lib/prioritaire";
import { vacationActive } from "@/lib/vacation";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return Response.json({ error: "Paiement non configuré." }, { status: 500 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const id = body?.id;
  if (!id) return Response.json({ error: "Document introuvable." }, { status: 400 });

  const q0 = await getQuote(id);
  if (!q0) return Response.json({ error: "Document introuvable." }, { status: 404 });
  if (q0.status === "paye") return Response.json({ error: "Ce document est déjà payé." }, { status: 400 });
  // Devis annulé (02/12/2026, DEV-1582 : annulé et remplacé par DEV-1587, mais encore payable par l'ancien lien).
  if (q0.status === "annule") return Response.json({ error: "Ce devis a été annulé. Utilisez le dernier lien que nous vous avons envoyé, ou écrivez-nous." }, { status: 400 });
  // Devis à quantité modifiable (01/11/2026) : lignes et total RECALCULÉS ici pour le nombre choisi
  // (prix des lots de la fiche, gravure pièce par pièce) — jamais un prix venu du navigateur.
  // Devis de rajout (27/11/2026) : payé tel quel, sans nombre modifiable, option, livraison ni code promo.
  const rajout = estRajout(q0);
  const { q, index, app } = rajout ? await devisEffectif({ ...q0, qte: null }) : await devisEffectif(q0, body?.n, body?.options);
  // Frais de livraison seuls (02/12/2026) : articles à 0 €, seule la livraison choisie est payée.
  const portSeul = estPortSeul(q0);
  if (!(q.total > 0) && !portSeul) return Response.json({ error: "Montant invalide." }, { status: 400 });

  function resolveSiteUrl() {
    const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
    for (const c of [raw, raw && `https://${raw}`]) {
      try { if (c) return new URL(c).origin; } catch {}
    }
    return new URL(req.url).origin;
  }
  const siteUrl = resolveSiteUrl();
  const stockPairs = app.stock;
  const stripe = new Stripe(secret);
  // Provenance de la cliente : nettoyée ici, facultative, ne peut jamais gêner le paiement.
  let provMeta = "";
  try { provMeta = compacterProvenance(nettoyerProvenance(body?.provenance)); } catch { provMeta = ""; }
  // Pays livrés (mêmes que la boutique) — pour collecter l'adresse de livraison.
  const SHIPPING_COUNTRIES = ["FR", "BE", "CH", "LU", "DE", "ES", "IT", "NL", "PT", "MC"];
  // Code promo saisi sur le lien du devis (03/10/2026) : revérifié ICI côté serveur (jamais
  // confiance au navigateur), puis coupon Stripe d'un montant fixe sur les lignes d'articles.
  // Livraison choisie par le client sur le lien du devis (03/10/2026) : prix recalculé ICI,
  // côté serveur, d'après le poids des lignes. Devis sans poids = comportement d'avant.
  let shippingOpts, relaisMeta = {}, countries = SHIPPING_COUNTRIES;
  if (portSeul && !livraisonActive(q.items, index)) return Response.json({ error: "Livraison indisponible." }, { status: 400 });
  if (!rajout && livraisonActive(q.items, index)) {
    const method = body?.deliveryMethod === "relais" ? "relais" : "domicile";
    const r = portDevis(q, await getSettings(), index, method, body?.relaisPoint);
    if (!r.ok) return Response.json({ error: r.error || "Livraison indisponible." }, { status: 400 });
    if (method === "relais" && !r.relaisFull) return Response.json({ error: "Choisissez votre point relais." }, { status: 400 });
    // À domicile : port standard + Express Chronopost (si ouvert) — la cliente choisit sur la page Stripe.
    shippingOpts = method === "domicile" && Array.isArray(r.options) ? r.options : [r.option];
    countries = ["FR", "MC"];
    if (r.relaisFull) relaisMeta = { relaisPoint: r.relaisFull };
  }
  // 🚀 Fabrication prioritaire choisie sur la page du devis (02/12/2026) : revérifiée ici comme dans api/checkout
  // (interrupteurs de Gestion, heure de Paris, jamais en vacances, seulement avec un choix de livraison).
  const prioDemande = Object.prototype.hasOwnProperty.call(PRIO, String(body?.prioritaire || "")) ? String(body.prioritaire) : "";
  let prioJour = null;
  if (prioDemande) {
    const reglages = await getSettings();
    if (!shippingOpts || vacationActive(reglages?.vacation) || !prioOptions(reglages, Date.now()).includes(prioDemande)) {
      return Response.json({ error: `L'option « ${PRIO[prioDemande].nom} » n'est plus proposée en ce moment. Rechargez la page pour voir les options du moment.` }, { status: 409 });
    }
    prioJour = jourDepot(prioDemande, Date.now());
  }
  let discounts, promoMeta = {};
  const promoCode = String(body?.promoCode || "").trim().toUpperCase();
  if (promoCode && q0.sansCodePromo === true) return Response.json({ error: "Ce devis ne peut pas être cumulé avec un code promo." }, { status: 400 });
  if (promoCode && rajout) return Response.json({ error: "Ce code promo n'est pas valable pour ce devis." }, { status: 400 });
  if (promoCode && q.type !== "facture") {
    const promoEmail = String(body?.promoEmail || q.client?.email || "").trim().toLowerCase();
    const r = await verifierCodeDevis(promoCode, promoEmail, q.items);
    if (!r.valid) return Response.json({ error: "Ce code promo n'est pas valable pour ce devis." }, { status: 400 });
    try {
      const coupon = await stripe.coupons.create({ amount_off: toCents(r.remise), currency: "eur", duration: "once", name: `Code ${r.code}` });
      discounts = [{ coupon: coupon.id }];
      promoMeta = { promoCode: r.code, ...(r.email ? { promoEmail: r.email } : {}) };
    } catch (err) {
      console.error("quote-pay coupon:", err);
      return Response.json({ error: "Erreur de paiement. Réessayez." }, { status: 500 });
    }
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      currency: "eur",
      customer_email: q.client?.email || undefined,
      // Commande sur mesure : on récupère l'adresse + le téléphone du client pour
      // que la commande créée soit directement expédiable.
      // Rajout : rien à retaper, il part dans le colis de la commande d'origine.
      ...(rajout ? {} : { phone_number_collection: { enabled: true }, shipping_address_collection: { allowed_countries: countries } }),
      ...(shippingOpts ? { shipping_options: shippingOpts } : {}),
      ...(discounts ? { discounts } : {}),
      line_items: [
        ...q.items.map((it) => ({
          quantity: it.qty,
          price_data: {
            currency: "eur",
            unit_amount: toCents(it.price),
            product_data: { name: it.desc },
          },
        })),
        // 🚀 Ligne de l'option, à part (même forme qu'au panier : le webhook la reconnaît par metadata.prio).
        ...(prioDemande ? [{
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: toCents(PRIO[prioDemande].prix),
            product_data: {
              name: `🚀 ${PRIO[prioDemande].nom}`,
              description: `Gravée et déposée chez le transporteur au plus tard le ${jourTexte(prioJour)}`,
              metadata: { prio: prioDemande },
            },
          },
        }] : []),
      ],
      // `stock` : les articles du stock vendus par ce devis → le webhook les décompte
      // (même mécanisme que la boutique). Les lignes sans stockId ne touchent à rien.
      metadata: {
        quoteId: id,
        quoteNumber: q.number || "",
        ...(app.n ? { qte: String(app.n) } : {}),
        ...promoMeta,
        ...relaisMeta,
        ...(provMeta ? { prov: provMeta } : {}), // d'où vient la cliente (facultatif)
        ...(prioDemande ? { prioritaire: prioDemande, prioJour: String(prioJour) } : {}),
        ...decouperStock(stockPairs),
      },
      success_url: `${siteUrl}/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/document/${id}`,
    });
    return Response.json({ url: session.url });
  } catch (err) {
    console.error("quote-pay:", err);
    return Response.json({ error: "Erreur de paiement. Réessayez." }, { status: 500 });
  }
}
