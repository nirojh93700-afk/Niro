// =============================================================================
// GESTION › COMMANDES › « PAR PRODUIT » (03/12/2026, maquette
// https://claude.ai/artifact/QQyPMneYseFNY2Cn1GLiww, gérant : « trier par produit… quand je
// commence les verres pour faire tous les verres, quand je fais les bijoux »).
// Les pièces à faire (commandes à préparer / en fabrication), une par ligne de commande,
// rangées par famille puis par produit, de la plus urgente à la moins urgente.
// Les lignes d'option (socle, texte en plus, boîte, emballage…) sont rattachées à la pièce d'avant.
// Pur calcul, lecture seule : la page /gestion/par-produit fait les actions.
// =============================================================================
import { lignesProduction, estLigneEnvoi } from "@/lib/piecesCommande";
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

// Ligne de devis sans fiche : le produit dont le nom ouvre la ligne (« Collier Plaque Acier — Argenté »).
const PAR_NOM = [...(products || [])].filter((p) => p.name && p.name.length >= 8).sort((a, b) => b.name.length - a.name.length);
const sansAccent = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function produitParNom(n) {
  const t = sansAccent(n);
  return PAR_NOM.find((p) => t.startsWith(sansAccent(p.name))) || null;
}

export function produitDe(it) {
  const n = it.name || "";
  return BY_SLUG[it.slug] || BY_VAR[it.variantId] || produitParNom(n)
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
// Mode de livraison d'une commande, en court, pour la liste « Par produit » (11/12/2026, gérant :
// « mets dans les listes ces livraisons à domicile ou au point relais »). `detail` = le point relais complet (infobulle).
export function envoiCourt(o) {
  const m = String(o?.shippingMethod || "").trim();
  const relais = String(o?.relaisPoint || "").trim();
  if (/retrait|main propre/i.test(m) || o?.status === "remise_main_propre") return { k: "retrait", t: "🤝 Retrait", detail: m };
  if (/express|chrono/i.test(m)) return { k: "express", t: "⚡ Express Chronopost", detail: m };
  if (relais || /relais/i.test(m)) {
    const reseau = /colissimo/i.test(m + relais) ? "Colissimo" : /mondial/i.test(m + relais) ? "Mondial Relay" : /relais colis/i.test(m + relais) ? "Relais Colis" : /ups/i.test(m + relais) ? "UPS" : "";
    return { k: "relais", t: `📍 Relais${reseau ? ` ${reseau}` : ""}`, detail: relais || m };
  }
  if (/lettre/i.test(m)) return { k: "domicile", t: "✉️ Lettre suivie", detail: m };
  if (/domicile/i.test(m)) return { k: "domicile", t: `🏠 Domicile${/europe/i.test(m) ? " (Europe)" : ""}`, detail: m };
  return { k: "inconnu", t: "❓ Non indiquée", detail: m };
}

export function piecesAFaire(orders, maintenant = Date.now()) {
  const pieces = [];
  for (const o of (orders || []).filter(ACTIVE)) {
    const e = etatDelai(o, maintenant);
    const envoi = envoiCourt(o);
    const faites = new Set(o.piecesFaites || []);
    let last = null;
    // Lignes à fabriquer (04/12/2026) : celles de la commande + d'un complément payé (2e verre ajouté après coup,
    // numérotées après les lignes de la commande), les lignes « gravure seule » rangées sous LEUR pièce (lignesProduction).
    const n0 = (o.items || []).length; let k = 0;
    const debut = pieces.length;
    lignesProduction(o).forEach((it) => {
      const ligne = it.indexOrigine >= 0 ? it.indexOrigine : n0 + (k++);
      if (estLigneEnvoi(it)) return; // « Lettre suivie La Poste », frais de port… : pas une pièce
      const nom = it.name || "";
      if (/^(socle|texte gravé|texte |gravure|inscription|boîte|emballage|option)/i.test(nom) && last) { last.extras.push(nom); return; }
      const p = produitDe(it);
      if (!p && /gravure|texte|socle|emballage|option|livraison|inscription|boîte/i.test(nom) && last) { last.extras.push(nom); return; }
      const lim = e.d ? +new Date(e.d.limite) || 0 : 0;
      // Couleur / modèle / taille / lot (03/12/2026, gérant : « vérifie… sur les bijoux, les couleurs, les modèles »).
      let v = p && it.variantId ? (p.variants || []).find((x) => x.id === it.variantId) : null;
      // Couleur écrite dans le nom d'une ligne de devis (« … — Argenté »).
      if (p && !v && !it.slug) {
        const t = sansAccent(nom); const cl = (nom.match(/(\d+)\s?cl\b/i) || [])[1];
        v = (p.variants || []).find((x) => x.title && t.includes(sansAccent(x.title)) && (!cl || !x.taille || String(x.taille) === cl)) || null;
      }
      const titre = String(v?.title || it.variantTitle || "").split(" — ")[0].trim();
      const fam = familleDe(p);
      const nomProduit = p ? String(p.name || p.title || "").split(" — ")[0] : nom.split(" — ")[0];
      // Taille du verre (36 / 47 cl, 20 / 30 cl, 37 / 39 cl) : la variante la donne, sinon le nom de la ligne de devis.
      const taille = String((it.slug ? "" : (nom.match(/(\d+(?:[.,]\d+)?)\s?cl\b/i) || [])[1]) || v?.taille || (`${titre} ${nom}`.match(/(\d+(?:[.,]\d+)?)\s?cl\b/i) || [])[1] || "");
      const lotN = Number((`${titre} ${nom}`.match(/lot de (\d+)/i) || [])[1] || (nom.match(/^(\d+)\s+verres?\b/i) || [])[1] || 1);
      const variante = titre && !/^(à l'unité|unité)$/i.test(titre) && titre !== nomProduit ? titre : lotN > 1 ? `Lot de ${lotN}` : "";
      let gravure = nettoie(it.details || it.personalization || "");
      // Ligne de devis (pas de fiche) : tout est dans son nom (« … n° 2 — pieds de bébé + « Joyeux Noël Tata » »).
      if (!it.slug && !it.variantId && (!gravure || /^devis\b/i.test(gravure))) gravure = nom.slice(0, 160);
      const extras = (it.gravuresDevis || []).map((g) => g.nom);
      if (it.complement) extras.push(`➕ Ajouté après coup · #${it.complement.ref}${it.complement.devis ? ` (${it.complement.devis})` : ""} · même colis`);
      if (/^emballage/i.test(gravure)) { extras.push(gravure); gravure = ""; }
      const pc = {
        id: o.id, ref: o.ref || o.id, ligne,
        client: String(o.customerName || o.shippingName || "").replace(/\s+/g, " ").trim(),
        statut: o.status || "a_preparer",
        fam,
        // Les verres se rangent aussi par taille (36 cl / 47 cl…) : ce n'est pas le même verre à prendre.
        produit: nomProduit + (fam === "verres" && taille ? ` · ${taille} cl` : ""),
        variante,
        qte: lotN * (it.quantity || 1),
        gravure,
        extras,
        photo: it.imageProduit || (p && (p.cardImage || (p.images || [])[0])) || "",
        rang: RANG[e.k] ?? 4,
        delai: e.d ? `${e.k === "late" ? "En retard" : "Avant le"} ${jourFr(e.d.limite)}` : "",
        lim: lim || 9e15, k: e.k,
        fait: faites.has(ligne),
        envoi,
      };
      pieces.push(pc); last = pc;
    });
    // Commande à plusieurs produits différents (04/12/2026) : chaque pièce dit ce qui part avec elle dans le colis.
    const deLaCommande = pieces.slice(debut);
    if (deLaCommande.length > 1) {
      deLaCommande.forEach((pc, i) => {
        pc.nbDansCommande = deLaCommande.length;
        pc.rangDansCommande = i + 1;
        pc.avecAussi = deLaCommande.filter((x) => x !== pc).map((x) => `${x.qte}× ${x.produit}${x.variante ? ` (${x.variante})` : ""}`);
        // Commande MIXTE (04/12/2026, gérant : « différents produits, pas que des verres : cristal ou bijoux ») :
        // les autres familles ne se voient pas quand on travaille une seule famille → bandeau orange.
        pc.autresFamilles = [...new Set(deLaCommande.filter((x) => x.fam !== pc.fam).map((x) => x.fam))];
        pc.autresPieces = deLaCommande.filter((x) => x.fam !== pc.fam).map((x) => `${x.qte}× ${x.produit}${x.variante ? ` (${x.variante})` : ""}`);
      });
    }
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
