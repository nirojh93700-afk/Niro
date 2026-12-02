// =============================================================================
// FABRICATION PRIORITAIRE (options payantes) — mise en ligne le 02/12/2026 (gérant : « vas-y mets en ligne »,
// maquettes https://claude.ai/artifact/Nsr5YT2H2AGKdAvzpUTtJp et https://claude.ai/artifact/3MNgA8gywJaFAW4DA1KY8a).
// Prix donnés par le gérant : 9,90 € (semaine) et 17,90 € (week-end). Règles (CGV article 5 bis) :
//  · Fabrication prioritaire : heure limite 18 h. Validée avant 18 h un jour ouvré → déposée au plus tard 2 jours
//    ouvrés après ; après 18 h → on compte à partir du jour ouvré suivant (3 jours ouvrés après). Commande du
//    vendredi (jusqu'à minuit) → lundi. Samedi, dimanche, férié → on compte à partir du jour ouvré suivant.
//  · Prioritaire week-end : proposée du samedi 0 h au dimanche 18 h → déposée le lundi (jour ouvré suivant).
//  · Aperçu à valider : le délai part de l'accord (même calcul) ; week-end → jour ouvré qui suit l'accord.
//  · Gestion : le colis doit partir avant la fermeture du transporteur ce jour-là (18 h La Poste, 19 h Mondial Relay).
//  · Les deux options s'allument / s'éteignent séparément dans Gestion › Réglages (settings.prioritaire).
// Jours ouvrés et fériés : ceux de src/lib/delaiCommande.js (heure de Paris). Fonctions pures (`npm run test-prioritaire`).
// =============================================================================
import { numJour, estOuvre, ajouterOuvres } from "./delaiCommande.js";

export const PRIO = {
  semaine: { prix: 9.9, nom: "Fabrication prioritaire", court: "🚀 Fabrication prioritaire" },
  weekend: { prix: 17.9, nom: "Prioritaire week-end", court: "🚀 Prioritaire week-end" },
};
export const HEURE_LIMITE = 18;          // heure limite de commande (Paris), du lundi au vendredi et le dimanche pour le week-end
export const ALERTE_MS = 3 * 3600e3;     // « ⚠ dernier dépôt possible » moins de 3 h avant la fermeture

const PARTS = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" });
const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Jour (numéro), heure, minute et jour de la semaine à Paris pour l'instant t (ms). */
export function partsParis(t) {
  const p = Object.fromEntries(PARTS.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return { jour: numJour(t), h: Number(p.hour) % 24, m: Number(p.minute), wd: WD[p.weekday] };
}

const suivantOuvre = (n) => ajouterOuvres(n, 1);

/** Réglages : les deux options sont allumées tant que le gérant ne les éteint pas. */
export function reglagePrioritaire(settings) {
  const r = (settings && settings.prioritaire) || {};
  return { semaine: r.semaine !== false, weekend: r.weekend !== false };
}

/** La Prioritaire week-end se vend-elle à cet instant ? (samedi toute la journée, dimanche avant 18 h) */
export function fenetreWeekend(t) {
  const p = partsParis(t);
  return p.wd === 6 || (p.wd === 0 && p.h < HEURE_LIMITE);
}

/** Options proposées à cet instant (selon les interrupteurs de Gestion). */
export function optionsDisponibles(settings, t = Date.now()) {
  const r = reglagePrioritaire(settings);
  const out = [];
  if (r.semaine) out.push("semaine");
  if (r.weekend && fenetreWeekend(t)) out.push("weekend");
  return out;
}

/** Jour de dépôt promis (numéro de jour de Paris) pour une commande validée à l'instant t. */
export function jourDepot(type, t) {
  const p = partsParis(t);
  if (type === "weekend") return suivantOuvre(p.jour);
  if (!estOuvre(p.jour)) return ajouterOuvres(suivantOuvre(p.jour), 2);   // samedi, dimanche, férié
  if (p.wd === 5) return suivantOuvre(p.jour);                            // vendredi, jusqu'à minuit → lundi
  return ajouterOuvres(p.jour, p.h < HEURE_LIMITE ? 2 : 3);
}

/** Instant (ms) correspondant à `h` heures pile, heure de Paris, le jour n. */
export function instantParis(n, h) {
  for (const decalage of [1, 2, 0]) {
    const t = n * 86400000 + (h - decalage) * 3600e3;
    const p = partsParis(t);
    if (p.jour === n && p.h === h) return t;
  }
  return n * 86400000 + (h - 1) * 3600e3;
}

/** Transporteur de la commande → heure de fermeture (18 h La Poste, 19 h Mondial Relay). */
export function transporteurPrio(order) {
  const txt = `${order?.shippingMethod || ""} ${order?.relaisPoint || ""}`;
  return /mondial/i.test(txt) ? { nom: "Mondial Relay", ferme: 19 } : { nom: "La Poste", ferme: 18 };
}

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
/** « jeudi 3 déc. » */
export function jourTexte(n) {
  const d = new Date(n * 86400000);
  return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`;
}

/** Données enregistrées sur la commande au paiement. */
export function prioPourCommande(type, t) {
  const o = PRIO[type];
  if (!o) return null;
  return { type, nom: o.nom, prix: o.prix, payeLe: new Date(t).toISOString(), jour: jourDepot(type, t), jourTexte: jourTexte(jourDepot(type, t)) };
}

/** Aperçu validé à l'instant t : nouveau jour de dépôt (règle des CGV). */
export function jourApresApercu(type, t) {
  return type === "weekend" ? suivantOuvre(partsParis(t).jour) : jourDepot("semaine", t);
}

const FINIS = new Set(["expediee", "livree", "remise_main_propre"]);

/**
 * État pour Gestion : { type, nom, prix, jour, jourTexte, transporteur, limite (ms), reste (ms), etat }.
 * etat : "apercu" (en pause, aperçu à valider) · "ok" · "dernier" (< 3 h) · "retard" · "parti" · "annulee".
 */
export function etatPrio(order, maintenant = Date.now()) {
  const pr = order?.prioritaire;
  if (!pr || !PRIO[pr.type]) return null;
  const tr = transporteurPrio(order);
  const jour = Number(pr.apercu?.valideLe ? jourApresApercu(pr.type, Date.parse(pr.apercu.valideLe)) : pr.jour) || jourDepot(pr.type, Date.parse(pr.payeLe || order.createdAt || "") || maintenant);
  const limite = instantParis(jour, tr.ferme);
  const prix = Number(pr.prix) || PRIO[pr.type].prix;
  // Option remboursée : marquée à la main, ou au moins son prix déjà rendu (bouton « Rembourser les X € » de la fiche).
  const rembourse = pr.rembourseLe || (Number(order.rembourse) >= prix - 0.001 ? "oui" : "");
  const base = { type: pr.type, nom: PRIO[pr.type].nom, prix, jour, jourTexte: jourTexte(jour), transporteur: tr, limite, reste: limite - maintenant, rembourse };
  if (["annulee", "remboursee"].includes(order?.status)) return { ...base, etat: "annulee" };
  if (FINIS.has(order?.status)) {
    const parti = Date.parse(order.shippedAt || order.remisAt || order.deliveredAt || "") || maintenant;
    return { ...base, etat: "parti", aTemps: parti <= limite };
  }
  if (pr.apercu?.attendu && !pr.apercu?.valideLe) return { ...base, etat: "apercu" };
  if (maintenant > limite) return { ...base, etat: "retard" };
  return { ...base, etat: base.reste < ALERTE_MS ? "dernier" : "ok" };
}

/** « 41 h 05 min » */
export function texteReste(ms) {
  if (!(ms > 0)) return "0 min";
  const h = Math.floor(ms / 3600e3), m = Math.floor((ms % 3600e3) / 60e3);
  return h > 0 ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
}
