// CLÉ DU STOCK — une seule source de vérité (01/12/2026, gérant : « je veux plus jamais ce problème »).
// Le stock est rangé sous le `stockId` d'une variante (ou son `id` s'il n'en a pas). Plusieurs variantes peuvent partager
// la même pièce : les blocs de cristal (vertical, horizontal, déjà gravé → « bloc-cristal-petit »…). Écrire sous l'id de la
// variante au lieu du stockId crée un stock fantôme que personne ne lit (bug du bouton − / + de « À recommander », 01/12).
// Toute écriture de stock passe donc par cette traduction, côté serveur.
export function cleStock(id, products) {
  const k = String(id || "");
  if (!k) return k;
  for (const p of products || []) {
    for (const v of p?.variants || []) {
      if (v?.id === k) return v.stockId || v.id;
    }
  }
  return k; // déjà un stockId (ou une option / boîte / emballage) : inchangé
}
