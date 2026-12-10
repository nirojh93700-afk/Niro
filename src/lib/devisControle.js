// CONTRÔLE D'UN DEVIS AVANT CRÉATION ET AVANT ENVOI (10/12/2026, DEV-1607 de Maxime : bracelets saisis
// SANS article du site → aucune livraison proposée au paiement, stock non décompté, couleur inconnue).
// Gérant : « je veux plus ces problèmes là… tu corriges ce problème pour que ça recommence plus ».
// Pur (aucun accès réseau) : `index` = indexVariantes() (identifiant de variante → { product, variant }).
import { livraisonActive } from "@/lib/portDevis";
import { estLignePort } from "@/lib/remiseDevis";

// Complète la ligne de stock d'une ligne rattachée à un article du site (le stock baisse au paiement).
export function completerStock(items, index) {
  return (Array.isArray(items) ? items : []).map((it) => {
    if (!it?.variantId || it.stockId || !index) return it;
    const m = index.get(it.variantId);
    const sid = m ? (m.variant.stockId || m.variant.id) : "";
    return sid ? { ...it, stockId: String(sid).slice(0, 80) } : it;
  });
}

// Renvoie "" si le devis est bon, sinon le message à afficher dans Gestion.
// Un devis de rajout (frais saisis à la main) et une facture ne sont pas concernés.
export function erreurDevis({ type = "devis", rajout = false, items = [] }, index) {
  if (type !== "devis" || rajout) return "";
  const lignes = Array.isArray(items) ? items : [];
  if (!lignes.length) return "";
  if (lignes.some((it) => estLignePort(it?.desc))) return ""; // livraison saisie à la main
  const inconnu = lignes.find((it) => it?.variantId && index && !index.get(it.variantId));
  if (inconnu) return `« ${String(inconnu.desc || "").slice(0, 60)} » est relié à un article qui n'existe plus sur le site : choisis l'article dans la liste.`;
  if (!livraisonActive(lignes, index)) {
    return "Devis bloqué : la livraison ne peut pas être calculée. Relie chaque article à son produit du site (liste « Article du site », avec la bonne couleur), ou donne un poids aux articles qui ne sont pas sur le site. Sinon le client paie sans livraison et le stock ne baisse pas.";
  }
  return "";
}
