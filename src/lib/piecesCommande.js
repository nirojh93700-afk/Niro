// =============================================================================
// VUE « PRODUCTION » D'UNE COMMANDE (04/12/2026, commande 1XIZ5BKM de Frédéric Floret : « il y a des erreurs
// énormément, tu peux pas faire des erreurs comme ça »).
// Deux erreurs corrigées pour TOUS les écrans de fabrication (fiche commande, fiche atelier, fiche imprimée) :
//  1. Une ligne de devis qui n'est qu'une gravure (« Texte gravé « Castor » », « Gravure du fond : … »,
//     « Inscription … ») n'est PAS une pièce à fabriquer : c'est la gravure de la pièce juste au-dessus.
//     Elle est rangée sous cette pièce (`gravuresDevis`), son prix ajouté au prix de la pièce.
//  2. Un complément payé par devis (2e verre ajouté après coup, rattaché à la commande) fait partie du MÊME
//     colis : ses pièces s'affichent avec celles de la commande (`complement: { ref, devis }`), au lieu d'une
//     seule ligne « Complément payé » où l'on ne voit pas qu'il y a un verre de plus à graver.
// Fonctions pures. Les écritures (pièces faites, contrôles) restent sur la commande d'origine.
// =============================================================================

const LIVRAISON = /livraison|point relais|retrait|expédition|frais de port|^\s*(lettre|colis)\s+suivi|déjà réglée|déjà payée/i;
// Accessoire qui accompagne une pièce (socle, boîte, emballage…) : une gravure de devis ne va dessus QUE si elle le nomme.
const ACCESSOIRE = /^(\d+\s*[×x]\s*)?(socle|boîte|boite|coffret|emballage|sac|pochette|écrin|ecrin|support)\b/i;
// 12/12/2026 (0OZHI7PP, 0L6NIKFR) : « Initiale gravée… », « Dessin gravé au recto… », « Logo… » sont aussi des gravures de la pièce.
const GRAVURE_SEULE = /^(texte|prénom|prenom|inscription|gravure|date|message|initiales?|lettre\s*«|dessin|logo|motif|photo\b|recto|verso)/i;
const rond = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** Ligne d'envoi (livraison, frais de port, « Lettre suivie », devis « déjà réglée ») : jamais une pièce. */
export const estLigneEnvoi = (it) => LIVRAISON.test(String(it?.name || ""));

/** Ligne de devis qui n'est que la gravure de la pièce précédente (pas une pièce en plus). */
export function estLigneGravureSeule(it) {
  return Boolean(it) && !it.slug && !it.variantId && GRAVURE_SEULE.test(String(it.name || "").trim());
}

/** Lignes des compléments payés (sans les frais de livraison), marquées de leur commande et de leur devis. */
export function itemsDesComplements(order) {
  return (order?.complements || []).flatMap((c) => (c.items || [])
    .filter((it) => !LIVRAISON.test(String(it.name || "")))
    .map((it) => ({
      ...it,
      slug: "",
      quantity: Number(it.quantity) || 1,
      total: it.total ?? it.amount ?? null,
      complement: { ref: c.ref || "", devis: c.quoteNumber || "" },
    })));
}

/**
 * Lignes à fabriquer : les lignes de la commande + celles des compléments, les lignes « gravure seule »
 * rangées sous leur pièce. Chaque ligne garde `indexOrigine` (position dans order.items, -1 pour un complément).
 */
export function lignesProduction(order) {
  const base = (order?.items || []).map((it, i) => ({ ...it, indexOrigine: i }));
  const comp = itemsDesComplements(order).map((it) => ({ ...it, indexOrigine: -1 }));
  const out = [];
  for (const it of [...base, ...comp]) {
    // Pièce qui reçoit une ligne « gravure seule » : la dernière pièce de la même commande, en sautant les
    // accessoires (socle, boîte…) sauf si la gravure les nomme (04/12/2026, 1OW5K3HB : « Canelle&Caramel » se
    // grave dans le CRISTAL, pas sur le socle ; 12S1VBFS : « Gravure de la boîte » va bien sur la boîte).
    const source = it.complement?.ref || "";
    const nomG = String(it.name || "").toLowerCase();
    const candidats = out.filter((x) => (x.complement?.ref || "") === source && !LIVRAISON.test(String(x.name || "")));
    const accessoireNomme = (x) => { const m = String(x.name || "").match(ACCESSOIRE); return m && nomG.includes(m[2].toLowerCase()); };
    const prec = [...candidats].reverse().find((x) => !ACCESSOIRE.test(String(x.name || "").trim()) || accessoireNomme(x))
      || candidats[candidats.length - 1] || null;
    if (estLigneGravureSeule(it) && prec) {
      const nom = String(it.name || "").trim();
      prec.gravuresDevis = [...(prec.gravuresDevis || []), { nom, prix: it.total ?? it.subtotal ?? null, quantite: Number(it.quantity) || 1, ...(it.details ? { details: String(it.details) } : {}) }];
      const ajout = Number(it.total ?? it.subtotal) || 0;
      if (prec.prixPiece === undefined) prec.prixPiece = prec.total ?? null; // prix de la pièce seule (sans ses gravures)
      if (ajout && prec.total != null) prec.total = rond(Number(prec.total) + ajout);
      continue;
    }
    out.push({ ...it });
  }
  return out;
}

/** La commande vue par l'atelier : mêmes champs, `items` = lignes à fabriquer (voir lignesProduction). */
export function vueProduction(order) {
  if (!order) return order;
  // Les pièces des compléments sont déjà dans `items` : `complements` vidé pour ne pas les compter deux fois
  // (gardés dans `complementsInclus` pour l'affichage).
  return { ...order, items: lignesProduction(order), complements: [], complementsInclus: order.complements || [] };
}

/** Texte court d'une gravure de devis : « Texte gravé « Castor » » → « Castor » (sinon le nom entier). */
export function texteGravureDevis(nom) {
  const m = /«\s*([^»]+?)\s*»/.exec(String(nom || ""));
  return m ? m[1] : String(nom || "").trim();
}
