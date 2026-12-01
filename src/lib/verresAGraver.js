// =============================================================================
// VERRES À GRAVER (01/12/2026, gérant : « dans admin, il faut que je voie combien il y a de commandes par verre »,
// maquette https://claude.ai/artifact/6hYSAKJT7Ph4SUCzerrKnU, « OK ça tu peux le faire »).
// Calcul PUR à partir des commandes de /api/admin/orders (déjà enrichies : devisLies, compléments regroupés) :
// combien de verres il faut graver, type par type (whisky 30 cl, vin 36 cl…), avec les commandes de chacun.
//   · commandes à préparer / en gravure seulement (tests, expédiées, livrées, annulées, remboursées exclues) ;
//   · « Lot de 4 » = 4 verres ; une ligne de devis « 4 verres à whisky… » = 4 ;
//   · devis de rajout payés (2e verre ajouté à une commande) comptés ;
//   · la carafe est un type à part.
// Utilisé par Gestion › Commandes › Verres à graver (/gestion/verres) et le résumé de l'accueil de Gestion.
// =============================================================================
import { delaiCommande, jourFr } from "./delaiCommande.js";

const FINIS = new Set(["livree", "annulee", "remboursee", "expediee"]);
const SLUG_VERRE = /whisky|verre-a-vin|vin-grave|flute|champagne|cocktail|tumbler|carafe/;

const cl = (s) => (String(s || "").match(/(\d{2})\s?cl/i) || [])[1];
const lot = (s) => Number((String(s || "").match(/lot de (\d+)/i) || [])[1] || 1);

/** Type de verre lu dans le nom et la variante (null si ce n'est pas un verre). */
export function typeDeVerre(nom, variante = "") {
  const t = `${nom || ""} ${variante || ""}`.toLowerCase();
  const c = cl(variante) || cl(nom);
  if (/carafe/.test(t)) return "Carafe à whisky";
  if (/tumbler/.test(t)) return `Verre tumbler en cristal${c ? ` ${c} cl` : ""}`;
  if (/whisky/.test(t)) return `Verre à whisky ${c || "30"} cl`;
  if (/fl[ûu]te|champagne/.test(t)) return "Flûte à champagne";
  if (/cocktail/.test(t)) return "Verre à cocktail";
  if (/verre à vin|verre a vin|vin gravé|vin grave/.test(t)) return `Verre à vin ${c || "36"} cl`;
  return null;
}

/** Famille de photo d'un type (whisky, vin, tumbler, carafe, flute, cocktail). */
export function familleVerre(type) {
  const t = String(type || "").toLowerCase();
  return ["carafe", "tumbler", "whisky", "flûte", "cocktail", "vin"].find((k) => t.includes(k)) || "";
}

const nettoie = (s) => String(s || "").replace(/\s+/g, " ").trim();
const LIGNE_PAS_VERRE = /^(gravure|inscription|texte grav|bo[iî]te|frais|emballage|livraison)/i;

/** Lignes « verre » d'une commande : [{ type, qte, quoi }]. */
export function verresDeLaCommande(c) {
  const out = [];
  const spec = Array.isArray(c?.spec) ? c.spec : [];
  if (spec.length) {
    const items = (c.items || []).filter((i) => !/livraison|emballage/i.test(i?.name || ""));
    spec.forEach((s, i) => {
      if (!SLUG_VERRE.test(String(s?.slug || ""))) return;
      const variante = s.variantDetail || s.variantTitle || "";
      const type = typeDeVerre(s.name || s.slug, variante);
      if (!type) return;
      const qte = lot(variante) * (Number(items[i]?.quantity) || 1);
      const quoi = String(s.personalization || "").split(" · ").slice(0, 2).join(" · ").slice(0, 110);
      out.push({ type, qte, quoi });
    });
  } else {
    for (const it of c?.items || []) {
      const n = nettoie(it?.name);
      if (!n || LIGNE_PAS_VERRE.test(n)) continue;
      const type = typeDeVerre(n, n);
      if (!type) continue;
      const m = n.match(/^(\d+) verres/i);
      out.push({ type, qte: (m ? Number(m[1]) : lot(n)) * (Number(it.quantity) || 1), quoi: `Sur devis : ${n.slice(0, 90)}` });
    }
  }
  // Devis de rajout payés (ex. 2e verre ajouté après coup) : lus ligne par ligne.
  for (const d of (c?.devisLies || []).filter((x) => !x?.principal && x?.status === "paye")) {
    for (const l of d.lignes || []) {
      const desc = nettoie(l?.desc);
      if (!desc || LIGNE_PAS_VERRE.test(desc)) continue;
      const type = typeDeVerre(desc, desc);
      if (!type) continue;
      const m = desc.match(/^(\d+) verres/i);
      out.push({ type, qte: (m ? Number(m[1]) : lot(desc)) * (Number(l.qty) || 1), quoi: `${d.number || "Devis"} : ${desc.slice(0, 80)}` });
    }
  }
  return out;
}

/**
 * Tous les verres à graver, regroupés par type (le type le plus nombreux d'abord).
 * → { groupes: [{ type, famille, verres, cmd: [{ ref, id, client, qte, statut, limite, limiteN, reste, quoi: [] }] }],
 *     pieces, commandes, plusUrgent }
 */
export function verresAGraver(orders, maintenant = Date.now()) {
  const groupes = new Map();
  for (const c of orders || []) {
    if (!c || c.test || FINIS.has(c.status)) continue;
    const lignes = verresDeLaCommande(c);
    if (!lignes.length) continue;
    let d = null;
    try { d = delaiCommande(c, maintenant); } catch { d = null; }
    for (const l of lignes) {
      const g = groupes.get(l.type) || { type: l.type, famille: familleVerre(l.type), verres: 0, parRef: new Map() };
      groupes.set(l.type, g);
      const k = c.ref || c.id;
      const e = g.parRef.get(k) || {
        ref: c.ref || "", id: c.id || "", client: nettoie(c.shippingName || c.customerName || c.customerEmail || ""),
        qte: 0, statut: c.status || "", limite: d?.limite != null ? jourFr(d.limite) : "", limiteN: d?.limite ?? 9e15,
        reste: d && Number.isFinite(d.ouvresRestants) ? d.ouvresRestants : null, quoi: [],
      };
      g.parRef.set(k, e);
      e.qte += l.qte;
      g.verres += l.qte;
      if (l.quoi && !e.quoi.includes(l.quoi)) e.quoi.push(l.quoi);
    }
  }
  const liste = [...groupes.values()].map(({ parRef, ...g }) => ({
    ...g, cmd: [...parRef.values()].sort((a, b) => a.limiteN - b.limiteN || a.ref.localeCompare(b.ref)),
  })).sort((a, b) => b.verres - a.verres || a.type.localeCompare(b.type));
  const toutes = liste.flatMap((g) => g.cmd);
  const plusUrgent = [...toutes].sort((a, b) => a.limiteN - b.limiteN)[0] || null;
  return {
    groupes: liste,
    pieces: liste.reduce((s, g) => s + g.verres, 0),
    commandes: new Set(toutes.map((x) => x.ref || x.id)).size,
    plusUrgent,
  };
}
