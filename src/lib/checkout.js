"use client";

import { track, trackOnce } from "@/lib/track";
import { provenancePourPaiement } from "@/lib/provenance";

// Envoie le panier au serveur pour créer une session Stripe Checkout,
// puis redirige le client vers la page de paiement sécurisée Stripe.
export async function startCheckout(items, postalCode = "", promoCode = "", delivery = null, country = "FR", useCagnotte = false, promoEmail = "", cadeau = "", promoCode2 = "", prioritaire = "") {
  const payload = items.map((i) => ({
    variantId: i.variantId,
    quantity: i.quantity,
    personalization: i.personalization || "",
    fields: i.fields,
    perGlass: Array.isArray(i.perGlass) ? i.perGlass : undefined, // « chacun différent » : gravure de chaque verre (prix recalculé au paiement)
    packaging: Array.isArray(i.packaging) ? i.packaging : [], // emballages payants choisis (ids)
    packagingNoel: i.packagingNoel && i.packagingNoel.id ? { id: String(i.packagingNoel.id), couleur: i.packagingNoel.couleur || null } : undefined, // 🎄 emballage de Noël (recalculé au paiement)
    spec: i.spec || null, // réglages détaillés (fiche atelier)
    // Devis payé avec le panier (prix relu au serveur). Les options cochées sur la page du devis (socle, texte)
    // partent aussi : avant le 02/12/2026 elles se perdaient ici (DEV-1582, Romuald : 114,80 € au panier, 89,90 € chez Stripe).
    devis: i.devis && i.devis.id ? { id: String(i.devis.id), n: i.devis.n || undefined, options: i.devis.options && typeof i.devis.options === "object" ? i.devis.options : undefined } : undefined,
  }));

  // D'où vient la cliente (Google, Instagram, lien marqué…) : facultatif, jamais bloquant.
  let provenance;
  try { provenance = provenancePourPaiement(); } catch { provenance = undefined; }

  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: payload,
      postalCode,
      promoCode,
      promoCode2, // 2e code cumulé (code « gravure offerte » + un autre code)
      // E-mail saisi au panier pour le code promo : sert à vérifier qu'un code à
      // usage unique n'a pas déjà été utilisé PAR CETTE PERSONNE.
      promoEmail,
      country, // pays de livraison (France par défaut ; sinon tarif Europe)
      // Choix de livraison fait sur le panier : "domicile" ou "relais" + le
      // point relais sélectionné sur la carte (le cas échéant).
      deliveryMethod: delivery?.method || "",
      relaisPoint: delivery?.relais || null,
      useCagnotte: Boolean(useCagnotte), // payer une partie avec la cagnotte fidélité
      cadeau, // préférence de cadeau d'attente choisie sur le panier (mode délai allongé)
      prioritaire: prioritaire || "", // 🚀 option payante choisie au panier ("semaine" / "weekend"), revérifiée par le serveur
      provenance, // d'où vient la cliente (absent = rien, le paiement se fait comme avant)
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Le paiement est momentanément indisponible.");
  }
  // Statistiques Google Analytics : « paiement lancé » (n'a lieu que si un ID GA est réglé).
  // On mémorise aussi le panier pour déclencher l'événement « achat » sur /merci
  // (où le panier est déjà vidé).
  if (typeof window !== "undefined") {
    const gaItems = items.map((i) => ({ item_id: i.variantId, item_name: i.name, item_variant: i.variantTitle, price: i.price, quantity: i.quantity }));
    const total = Number(items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0).toFixed(2));
    track("begin_checkout", { value: total });
    trackOnce("paiement", "checkout_session"); // une personne qui va jusqu'au paiement (1 fois par visite)
    if (typeof window.gtag === "function") {
      window.gtag("event", "begin_checkout", { currency: "EUR", value: total, items: gaItems });
    }
    try { localStorage.setItem("ga-pending-purchase", JSON.stringify({ value: total, items: gaItems })); } catch { /* ignore */ }
  }
  window.location.href = data.url;
}
