// Limite simple du nombre d'appels (audit du 08/12/2026) : le formulaire de contact (appel Claude payant + alertes au
// gérant) et le lien de connexion (e-mail envoyé à n'importe quelle adresse) pouvaient être appelés en boucle.
// Compteur en mémoire, par serveur (6 au plus) : il ne bloque pas une vraie cliente, il coupe une boucle.
const seaux = new Map();

/** true si l'appel est permis ; `cle` = ce qu'on compte, `max` appels sur `fenetreMs`. */
export function permis(cle, max, fenetreMs) {
  const now = Date.now();
  const l = (seaux.get(cle) || []).filter((t) => now - t < fenetreMs);
  if (l.length >= max) { seaux.set(cle, l); return false; }
  l.push(now);
  seaux.set(cle, l);
  if (seaux.size > 5000) for (const [k, v] of seaux) if (!v.length || now - v[v.length - 1] > fenetreMs) seaux.delete(k);
  return true;
}
