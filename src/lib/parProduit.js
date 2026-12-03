// =============================================================================
// GESTION › COMMANDES › « PAR PRODUIT » (03/12/2026, maquette
// https://claude.ai/artifact/QQyPMneYseFNY2Cn1GLiww, gérant : « trier par produit… quand je
// commence les verres pour faire tous les verres, quand je fais les bijoux »).
// Les pièces à faire (commandes à préparer / en fabrication), une par ligne de commande,
// rangées par famille puis par produit, de la plus urgente à la moins urgente.
// Les lignes d'option (socle, texte en plus, boîte, emballage…) sont rattachées à la pièce d'avant.
// Pur calcul, lecture seule : la page /gestion/par-produit fait les actions.
// =============================================================================
import { products } from "@/lib/products";
import { etatDelai } from "@/lib/fileCommandes";
import { jourFr } from "@/lib/delaiCommande";

export const FAMILLES = [
  ["verres", "🥃", "Verres & carafes"],
  ["bijoux", "💍", "Bijoux"],
  ["cristal", "💎", "Cristal & déco de Noël"],
  ["papeterie", "📓", "Papeterie"],
  ["gobelets", "🥤", "Gobelets"],
  ["autres", "🪵", "Bois & cadeaux"],
];

const BY_SLUG = {}; const BY_VAR = {};
for (const p of products || []) { BY_SLUG[p.slug] = p; for (const v of p.variants || []) BY_VAR[v.id] = p; }

export function familleDe(p) {
  if (!p) return "autres";
  const s = p.slug || "";
  if (/gobelet/.test(s)) return "gobelets";
  if (/^decoration-noel/.test(s)) return "cristal";
  // Un verre en cristal (tumbler…) reste un VERRE : les verres passent avant le cristal.
  if (p.category === "verres" || /verre|flute|carafe|tumbler/.test(s)) return "verres";
  if (/cristal/.test(s)) return "cristal";
  if (p.category === "bijoux") return "bijoux";
  if (p.category === "cristal") return "cristal";
  if (/carnet|marque-page|marque_page|papeterie/.test(s)) return "papeterie";
  return "autres";
}

function produitDe(it) {
  const n = it.name || "";
  return BY_SLUG[it.slug] || BY_VAR[it.variantId]
    // Ligne de devis sans fiche : une décoration / boule de Noël n'est pas un bloc de cristal (gérant, 03/12, 0DUSNNUT).
    || (/d[ée]coration de no[eë]l|d[ée]co de no[eë]l|boule/i.test(n) ? BY_SLUG["decoration-noel-verre-gravee"] : null)
    || (/cristal/i.test(n) ? BY_SLUG["cristal-photo-3d-horizontal"] : null)
    || (/verre à vin/i.test(n) ? BY_SLUG["verre-a-vin-grave"] : null)
    || (/flûte/i.test(n) ? BY_SLUG["flute-a-champagne-gravee"] : null)
    || (/carafe/i.test(n) ? BY_SLUG["carafe-a-whisky-gravee"] : null)
    || (/verre/i.test(n) && !/inscription/i.test(n) ? BY_SLUG["verre-a-whisky-grave"] : null);
}

const nettoie = (t) => {
  t = String(t || "").replace(/\s+/g, " ");
  const m = t.match(/Personnalisation : (.*?)( · Gravure :|$)/); if (m) t = m[1];
  t = t.replace(/Gravure : Verre 1[^—·]*[—·]?/g, "").replace(/^[^—]*— /, "").trim();
  return t.slice(0, 120);
};

const RANG = { late: 0, today: 1, week: 2, later: 3, none: 5 };
export const ACTIVE = (o) => o && !o.test && (!o.status || o.status === "a_preparer" || o.status === "en_gravure");

/** Toutes les pièces à faire : { id, ref, ligne, client, statut, fam, produit, qte, gravure, extras, photo, rang, delai, lim, k, fait } */
export function piecesAFaire(orders, maintenant = Date.now()) {
  const pieces = [];
  for (const o of (orders || []).filter(ACTIVE)) {
    const e = etatDelai(o, maintenant);
    const faites = new Set(o.piecesFaites || []);
    let last = null;
    (o.items || []).forEach((it, ligne) => {
      const nom = it.name || "";
      if (/^(socle|texte gravé|texte |gravure|inscription|boîte|emballage|option)/i.test(nom) && last) { last.extras.push(nom); return; }
      const p = produitDe(it);
      if (!p && /gravure|texte|socle|emballage|option|livraison|inscription|boîte/i.test(nom) && last) { last.extras.push(nom); return; }
      const lim = e.d ? +new Date(e.d.limite) || 0 : 0;
      const pc = {
        id: o.id, ref: o.ref || o.id, ligne,
        client: String(o.customerName || o.shippingName || "").replace(/\s+/g, " ").trim(),
        statut: o.status || "a_preparer",
        fam: familleDe(p),
        produit: p ? String(p.name || p.title || "").split(" — ")[0] : nom.split(" — ")[0],
        qte: it.quantity || 1,
        gravure: nettoie(it.details || it.personalization || ""),
        extras: [],
        photo: it.imageProduit || (p && (p.cardImage || (p.images || [])[0])) || "",
        rang: RANG[e.k] ?? 4,
        delai: e.d ? `${e.k === "late" ? "En retard" : "Avant le"} ${jourFr(e.d.limite)}` : "",
        lim: lim || 9e15, k: e.k,
        fait: faites.has(ligne),
      };
      pieces.push(pc); last = pc;
    });
  }
  return pieces;
}

/** Pièces d'une famille ("" = tout), triées par date limite, regroupées par produit (le plus nombreux d'abord). */
export function groupesFamille(pieces, fam) {
  const L = pieces.filter((x) => !fam || x.fam === fam).sort((a, b) => (a.lim - b.lim) || (a.rang - b.rang));
  const g = {}; for (const x of L) (g[x.produit] = g[x.produit] || []).push(x);
  const somme = (l) => l.reduce((s, x) => s + x.qte, 0);
  return { liste: L, groupes: Object.entries(g).sort((a, b) => somme(b[1]) - somme(a[1])) };
}

export const nbPieces = (l) => l.reduce((s, x) => s + x.qte, 0);
export const nbCommandes = (l) => new Set(l.map((x) => x.ref)).size;
