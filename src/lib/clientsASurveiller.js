// CLIENTS À SURVEILLER (30/11/2026, gérant : « tu me mets une alerte pour la prochaine fois quand elle commande,
// de faire attention à la personne parce qu'elle a déjà demandé un remboursement… tous les gens qui demandent des
// remboursements ou qui envoient des mails en disant que c'est pas bien fait, tu mets des alertes pour que je sache
// si c'est les mêmes gens »).
// Calcul pur : à partir de TOUTES les commandes, chaque commande reçoit la liste des problèmes déjà eus par le même
// client sur ses AUTRES commandes (demande de retour, remboursement total ou partiel, litige). Le même client =
// même adresse e-mail (Gmail : points et « +… » ignorés) OU même nom + même code postal de livraison.
// Une réclamation reçue par mail se range comme « demande de retour » dans la fiche commande : elle compte alors aussi.
import { RETOUR_ETAT, RETOUR_MOTIF } from "./retours.js";

const sansAccents = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");

export function cleEmail(email) {
  const e = String(email || "").trim().toLowerCase();
  const m = e.match(/^([^@\s]+)@([^@\s]+\.[^@\s]+)$/);
  if (!m) return "";
  let [, local, dom] = m;
  if (dom === "gmail.com" || dom === "googlemail.com") {
    local = local.split("+")[0].replace(/\./g, "");
    dom = "gmail.com";
  }
  return `mail:${local}@${dom}`;
}

export function cleNomCp(nom, cp) {
  const mots = sansAccents(nom).toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter((w) => w.length > 1).sort();
  const c = String(cp || "").replace(/\s/g, "");
  if (mots.length < 2 || !/^\d{4,5}$/.test(c)) return "";
  return `nom:${mots.join(" ")}|${c}`;
}

/** Les clés qui désignent le client d'une commande. */
export function clesClient(o) {
  const k = [cleEmail(o?.customerEmail || o?.email)];
  const cp = o?.shippingAddress?.postal_code;
  k.push(cleNomCp(o?.shippingName || o?.customerName, cp));
  if (o?.customerName && o?.customerName !== o?.shippingName) k.push(cleNomCp(o.customerName, cp));
  return [...new Set(k.filter(Boolean))];
}

const dateCourte = (iso) => {
  const t = Date.parse(iso || "");
  return Number.isFinite(t) ? new Date(t).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit", timeZone: "Europe/Paris" }) : "";
};
const euros = (n) => `${(Math.round(Number(n) * 100) / 100).toFixed(2).replace(".", ",")} €`;

/** Les problèmes d'UNE commande (vide s'il n'y en a pas). */
export function problemesDe(o) {
  if (!o || o.test) return [];
  const p = [];
  const r = o.retour && RETOUR_ETAT[o.retour.etat] ? o.retour : null;
  if (r) p.push(`retour demandé (${(RETOUR_MOTIF[r.motif]?.lib || "motif ?").toLowerCase()}) · ${RETOUR_ETAT[r.etat].lib.toLowerCase()}`);
  if (o.status === "remboursee") p.push(`remboursée${Number(o.total) > 0 ? ` (${euros(o.total)})` : ""}`);
  else if (Number(o.rembourse) > 0) p.push(`remboursement partiel de ${euros(o.rembourse)}`);
  if (o.litige) p.push(`litige bancaire (${o.litige.motif || "motif ?"})`);
  return p;
}

/**
 * Index « clé client → problèmes » sur toutes les commandes.
 * Chaque entrée : { ref, id, date, quoi: [..] }.
 */
export function indexProblemes(orders) {
  const idx = new Map();
  for (const o of orders || []) {
    const quoi = problemesDe(o);
    if (!quoi.length) continue;
    const ev = { ref: o.ref || "", id: o.id || "", date: o.createdAt || "", quoi };
    for (const k of clesClient(o)) {
      if (!idx.has(k)) idx.set(k, []);
      idx.get(k).push(ev);
    }
  }
  return idx;
}

/** Les problèmes déjà eus par le client de `o` sur ses AUTRES commandes (dédoublonnés, du plus récent au plus ancien). */
export function historiqueClient(o, idx) {
  const vus = new Map();
  for (const k of clesClient(o)) {
    for (const ev of idx.get(k) || []) {
      if ((ev.id && ev.id === o.id) || (ev.ref && ev.ref === o.ref)) continue;
      vus.set(ev.id || ev.ref, ev);
    }
  }
  return [...vus.values()].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)).slice(0, 5);
}

/** Pastille de la file et de la fiche (null si le client n'a jamais eu de problème). */
export function pastilleClientASurveiller(o) {
  const h = Array.isArray(o?.clientASurveiller) ? o.clientASurveiller : [];
  if (!h.length) return null;
  const detail = h.map((e) => `${e.ref || "?"}${e.date ? ` du ${dateCourte(e.date)}` : ""} : ${e.quoi.join(", ")}`).join(" · ");
  return { k: "surveille", tone: "bad", lib: `⚠ Client à surveiller · déjà ${h.length > 1 ? `${h.length} commandes` : "une commande"} avec réclamation ou remboursement — ${detail}` };
}
