// Mémoire partagée entre les écrans de Gestion (02/10/2026).
// Revenir sur un écran déjà vu = affichage IMMÉDIAT des dernières données connues,
// puis mise à jour silencieuse derrière (« stale-while-revalidate »).
// · en mémoire (survit aux changements d'écran) + sessionStorage (survit à un rechargement
//   de page, s'efface à la fermeture de l'onglet / de l'appli) ;
// · jamais bloquant : stockage plein ou indisponible → simple chargement réseau ;
// · rien d'écrit sur le serveur, rien de partagé entre navigateurs.
const mem = new Map();
const PREFIXE = "niv-cache:";
const DUREE = 6 * 60 * 60 * 1000; // au-delà de 6 h, on n'affiche plus l'ancienne version

export function lireCache(url) {
  const m = mem.get(url);
  if (m && Date.now() - m.at < DUREE) return m.data;
  try {
    const raw = sessionStorage.getItem(PREFIXE + url);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v || Date.now() - v.at > DUREE) return null;
    mem.set(url, v);
    return v.data;
  } catch { return null; }
}

export function ecrireCache(url, data) {
  const v = { at: Date.now(), data };
  mem.set(url, v);
  try { sessionStorage.setItem(PREFIXE + url, JSON.stringify(v)); } catch { /* plein : la mémoire suffit */ }
}

export function viderCache() {
  mem.clear();
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(PREFIXE)) sessionStorage.removeItem(k);
    }
  } catch { /* ignore */ }
}

/**
 * Affiche tout de suite la version connue (si elle existe) puis la version fraîche.
 * `onData(data, depuisCache)` est appelé 1 ou 2 fois. Renvoie { ok, status, data }.
 */
// Rapidité de Gestion (10/12/2026, gérant : « admin est au ralenti ») : passer d'un écran à l'autre relançait à
// chaque fois la lecture de TOUTES les commandes (2 s de serveur, 750 Ko). Une copie de moins de 20 s est
// maintenant gardée telle quelle… sauf si un enregistrement a eu lieu depuis (changement de statut, note,
// stock…) : `marquerPerime()` est appelé par le garde-réseau de Gestion (adminFetch.js) à chaque écriture.
const FRAIS = 20 * 1000;
let dernierChangement = 0;
export function marquerPerime() { dernierChangement = Date.now(); }
function ageFrais(url) {
  const m = mem.get(url);
  return Boolean(m && m.at > dernierChangement && Date.now() - m.at < FRAIS);
}

export async function chargerAvecCache(url, adminKey, onData, init = {}) {
  const connu = lireCache(url);
  if (connu != null) { try { onData(connu, true); } catch { /* ignore */ } }
  if (connu != null && ageFrais(url) && !init.forcer) return { ok: true, status: 200, data: connu, frais: true };
  let r;
  try {
    const { forcer: _f, ...reste } = init;
    r = await fetch(url, { ...reste, headers: { ...(init.headers || {}), "x-admin-key": adminKey } });
  } catch (e) {
    return { ok: false, status: 0, data: connu, reseau: true, error: e };
  }
  if (!r.ok) return { ok: false, status: r.status, data: connu };
  const data = await r.json();
  ecrireCache(url, data);
  try { onData(data, false); } catch { /* ignore */ }
  return { ok: true, status: r.status, data };
}

// Première ouverture de Gestion plus rapide (10/12/2026) : tant que la liste des commandes n'est pas en mémoire,
// l'écran reçoit d'abord les commandes EN COURS (à préparer, en gravure : `/api/admin/orders?actives=1`, petite
// lecture), puis la liste complète dès qu'elle arrive. `onData(data, depuisCache)` : `data.partiel === true` tant
// que seules les commandes en cours sont là. La liste partielle n'est JAMAIS gardée en mémoire (un autre écran ne
// peut pas la prendre pour la liste complète). Pour les écrans qui travaillent sur les commandes en cours (file de
// production, fiche commande, atelier, étiquettes) ; les écrans de chiffres gardent `chargerAvecCache`.
const URL_COMMANDES = "/api/admin/orders";
export async function chargerCommandes(adminKey, onData, init = {}) {
  if (lireCache(URL_COMMANDES) != null) return chargerAvecCache(URL_COMMANDES, adminKey, onData, init);
  let complet = false;
  fetch(URL_COMMANDES + "?actives=1", { headers: { "x-admin-key": adminKey } })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && d.partiel && Array.isArray(d.orders) && !complet) { try { onData(d, false); } catch { /* ignore */ } } })
    .catch(() => { /* la liste complète arrive de toute façon */ });
  return chargerAvecCache(URL_COMMANDES, adminKey, (d, cache) => { complet = true; onData(d, cache); }, init);
}
