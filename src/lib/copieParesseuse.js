// Copie « à la demande » d'un objet à sections (la base du site : réglages, photos, promotions, fils de
// messages, dossiers clients…).
//
// Pourquoi (audit du 10/12/2026) : chaque lecture recopiait TOUTE la base — plusieurs mégaoctets — alors
// qu'une page n'en lit que quelques petites sections. Une fiche produit faisait 38 copies complètes
// (≈ 3 s de calcul sur le serveur), et quatre visiteurs en même temps attendaient 10 à 12 s chacun.
//
// Ici, une section n'est recopiée que lorsqu'on la lit pour la première fois ; les autres ne coûtent
// rien. Pour l'appelant, rien ne change : il reçoit sa propre copie de chaque section (il peut la
// modifier sans toucher à la source), les clés se parcourent, s'ajoutent et se suppriment comme sur un
// objet ordinaire.
//
// ⛔ Condition : les sections de `source` ne doivent jamais être modifiées sur place (la mémoire du site
// est toujours remplacée, jamais retouchée).

export function copieProfonde(v) {
  try { return structuredClone(v); } catch { return JSON.parse(JSON.stringify(v)); }
}

export function copieParesseuse(source) {
  const copie = {};
  if (!source || typeof source !== "object") return copie;
  for (const cle of Object.keys(source)) {
    const poser = (valeur) => Object.defineProperty(copie, cle, { value: valeur, writable: true, enumerable: true, configurable: true });
    Object.defineProperty(copie, cle, {
      enumerable: true,
      configurable: true,
      get() { const v = copieProfonde(source[cle]); poser(v); return v; },
      set(v) { poser(v); },
    });
  }
  return copie;
}
