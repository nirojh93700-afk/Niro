// CALCUL DU PORT PARTAGÉ entre le PANIER et les DEVIS (03/10/2026, « option 1 » choisie par le gérant :
// le devis doit calculer la livraison EXACTEMENT comme le site, et les deux ne doivent jamais se
// contredire). Ces fonctions sont l'ancien calcul de `/api/checkout`, sorti tel quel — toute règle de
// port (seuils offerts, lettre / colis, verres, bijou en boîte) vit donc ICI, à un seul endroit.
// Parité prouvée par `npm run test-port-parite` (milliers de paniers aléatoires : ancien code ≡ nouveau).
import { buildShippingOptions, resolveShippingConfig, letterPriceByWeight } from "@/lib/shipping";

export function nouvelEtatPort() {
  return {
    totalGrams: 0,
    subtotal: 0,
    parcelQty: 0,           // nombre d'articles "déco" (colis) dans le panier
    glassQty: 0,            // nombre de verres (fragiles) — envoi croissant dédié
    letterOnly: true,
    tousBijouxLettre: true, // tous les articles sont des bijoux/petits objets (avant emballage)
    bijouEnBoite: false,    // au moins un bijou emballé dans une boîte rigide
    allFreeShip: true,      // tous les articles ont la livraison offerte
    allPickup: true,        // retrait proposé seulement si TOUS les articles sont éligibles
    // Livraison offerte par SEUIL sur colis (ex. verres : lot de 4 ≥ 45 € → offerte).
    // Sûr : ne s'applique que si TOUS les colis du panier portent freeShipThreshold.
    allColisThreshFree: true,
    colisThresh: Infinity,
    // Point relais offert par SEUIL (07/12/2026, verres & carafe : `relaisOffertDes`, domicile payant).
    // Offert seulement si TOUS les colis du panier ont un seuil (relais ou complet) ou sont toujours offerts.
    allColisRelaisFree: true,
    relaisThresh: 0,        // le seuil le plus HAUT des articles du panier (jamais plus généreux que chaque fiche)
    // Plancher du port à DOMICILE (03/11/2026, gérant : « juste pour les cristal », « minimum 1,5 kg ») :
    // un bloc de cristal part en colis calé, jamais moins de 14,90 € à domicile (05/11/2026). Point relais inchangé.
    portDomicileMini: 0,
  };
}

// Marque-pages en boîte cadeau (plus de 3 cm = colis) : prix minimum du colis à domicile, toutes tailles de boîte
// (20/11/2026 : étiquette Colissimo payée 8,24 € TTC — 6,87 € HT — pour un marque-page en boîte). Jamais offert.
export const PORT_MP_BOITE = 8.9;

// Bijou en boîte cadeau livré à DOMICILE (08/12/2026, gérant : « 8,90 € quand y a les boîtes », puis 10,90 € le même soir : Boxtal est HORS TAXES, 7,94 € HT = 9,53 € TTC) : commande 05AQUABG,
// collier en boîte payé 6,90 € de port alors que Colissimo coûte 7,94 € + frais Stripe. Point relais inchangé.
export const PORT_BIJOU_BOITE = 10.9;

// Ajoute UNE ligne (produit × quantité). `pkgBoite` = emballage en boîte rigide (→ colis).
export function ajouterLignePort(e, { product, unitGrams, unitPrice, quantity, pkgBoite = false }) {
  e.totalGrams += unitGrams * quantity;
  e.subtotal += unitPrice * quantity;
  // 📦 Un bijou emballé dans une BOÎTE rigide dépasse les 3 cm de la Lettre Suivie → petit colis.
  if (product.letter && pkgBoite) {
    e.bijouEnBoite = true;
    e.portDomicileMini = Math.max(e.portDomicileMini || 0, PORT_BIJOU_BOITE);
  }
  if (!product.letter) e.tousBijouxLettre = false;
  if (!product.letter || pkgBoite) {
    e.letterOnly = false;
    e.parcelQty += quantity;
  }
  if (!product.letter) {
    // Un produit « livraison toujours offerte » ne doit PAS annuler la gratuité au seuil.
    if (product.freeShipping) { /* toujours offert → ne bloque rien */ }
    else if (product.freeShipThreshold) {
      e.colisThresh = Math.min(e.colisThresh, Number(product.freeShipThreshold));
      e.relaisThresh = Math.max(e.relaisThresh, Number(product.freeShipThreshold));
    } else if (product.relaisOffertDes) {
      // Verres & carafe : seul le point relais devient offert, jamais le domicile.
      e.allColisThreshFree = false;
      e.relaisThresh = Math.max(e.relaisThresh, Number(product.relaisOffertDes));
    } else { e.allColisThreshFree = false; e.allColisRelaisFree = false; }
  }
  if (product.category === "verres") e.glassQty += quantity;
  if (!product.freeShipping) e.allFreeShip = false;
  if (!product.pickup) e.allPickup = false;
  if (Number(product.portDomicileMini) > 0) e.portDomicileMini = Math.max(e.portDomicileMini || 0, Number(product.portDomicileMini));
}

// Options de livraison (format Stripe `shipping_options`) pour l'état accumulé.
// `remise` = ce que les codes promo retirent (28/10/2026) : les seuils de livraison
// offerte se comparent à ce que la cliente PAIE, pas au panier avant la remise.
export function optionsPort(e, { settings, deliveryMethod = "", relaisLabel = "", relaisCarrier = "", country = "FR", express = false, retraitOk = false, remise = 0 }) {
  const paye = Math.max(0, e.subtotal - (Number(remise) || 0));
  return buildShippingOptions({
    totalGrams: e.totalGrams, subtotal: paye, parcelQty: e.parcelQty, glassQty: e.glassQty, letterOnly: e.letterOnly,
    bijouxOnly: e.tousBijouxLettre, // bijou en boîte : jamais moins cher qu'en lettre
    // cristal : plancher du colis à domicile ; carnet (20/11/2026) : jamais sous le timbre La Poste au poids du colis
    portDomicileMini: Math.max(e.portDomicileMini || 0, e.portLaPoste ? letterPriceByWeight(e.totalGrams) : 0),
    // Gratuité : produits toujours offerts, seuil des colis (verres…), ET la promesse bijoux
    // « offerte dès 45 € » — qui reste vraie même quand une boîte cadeau fait passer le bijou en petit colis.
    freeShipping: !e.jamaisOffert && (e.allFreeShip
      || (e.allColisThreshFree && e.parcelQty > 0 && paye >= e.colisThresh)
      || (e.tousBijouxLettre && e.bijouEnBoite && paye >= resolveShippingConfig(settings?.shipping).bijouxFreeThreshold)),
    relaisOffert: !e.jamaisOffert && e.allColisRelaisFree && e.parcelQty > 0 && e.relaisThresh > 0 && paye >= e.relaisThresh,
    country,
    pickupEligible: e.allPickup && retraitOk,
    express,
    config: settings?.shipping, // tarifs personnalisés (admin)
    boxtal: settings?.boxtal,   // option point relais (admin)
    deliveryMethod, relaisLabel, relaisCarrier,
  });
}
