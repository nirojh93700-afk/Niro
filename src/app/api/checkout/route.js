import { gobeletSupplement } from "@/lib/gobeletParcours";
import { decouperStock } from "@/lib/stockMeta";
import { manqueLangue } from "@/lib/traductionGravure";
import { cnNormaliser, cnPrixGravure, cnResume } from "@/lib/carnet";
import { supNormaliser, supSupplement, supResume, supVariantId } from "@/lib/supportCreateur";
import { musNormaliser, musSupplement, musResume, musVariantId } from "@/lib/musiqueCreateur";
import { randomBytes } from "crypto";
import { mpNormaliser, mpCalcul, mpResume } from "@/lib/marquePages";
import Stripe from "stripe";
import { getCatalog, stripBijouxPromos } from "@/lib/catalog";
import { cumulPermis, remiseCumulee, remisePourPort } from "@/lib/cumulCodes";
import { toCents } from "@/lib/format";
import { nettoyerProvenance, compacterProvenance } from "@/lib/provenance";
import { EXPRESS_START } from "@/lib/shipping";
import { getPromos, getSettings, getPromoCodes, hasUsedCode, getCagnotte, getStockMap } from "@/lib/stock";
import { readSession, SESSION_COOKIE } from "@/lib/customerAuth";
import { cookies } from "next/headers";
import { saveOrderSpec, creerCreation } from "@/lib/firebase";
import { vacationActive, cadeauColisActif } from "@/lib/vacation";
import { PRIO, optionsDisponibles, jourDepot, jourTexte } from "@/lib/prioritaire";
import { engravingExtra, prixPremiereGravure, libelleSupplements } from "@/lib/engravingPrice";
import { prixGravureVerres, estRegleVerres, detailEnTexte } from "@/lib/prixVerres";
import { packagingExtra } from "@/lib/packaging";
import { packagingNoelExtra } from "@/lib/fetes";
import { nouvelEtatPort, ajouterLignePort, optionsPort, PORT_MP_BOITE } from "@/lib/panierPort";
import { getQuote } from "@/lib/firebase";
import { devisEffectif } from "@/lib/devisEffectif";
import { lignesDevisPanier, produitPrincipal, devisPanierPossible } from "@/lib/devisPanier";
import { formatModele, CG_SLUG } from "@/lib/cristauxGraves";

// Nettoie une fiche de réglages avant de la stocker (taille maîtrisée en base) :
// on tronque les textes trop longs et on retire les images "data:" (jamais stockées).
function sanitizeSpec(spec) {
  if (!spec || typeof spec !== "object") return null;
  const clean = (val, depth = 0, cle = "") => {
    if (val == null || depth > 6) return val;
    if (typeof val === "string") {
      if (val.startsWith("data:")) return "[image envoyée]";
      // « autour » (gobelet) = un élément par ligne : jusqu'à 13 lignes, on ne coupe pas la liste.
      const max = cle === "autour" ? 3000 : 1500; // 400 avant le 08/12/2026 : la liste de prénoms des ronds de serviette (600) était coupée
      return val.length > max ? val.slice(0, max) : val;
    }
    if (Array.isArray(val)) return val.slice(0, 40).map((x) => clean(x, depth + 1));
    if (typeof val === "object") {
      const out = {};
      // 80 clés : des marque-pages gravés dans une autre langue portent deux champs par texte (gravé + français tapé).
      for (const k of Object.keys(val).slice(0, 80)) out[k] = clean(val[k], depth + 1, k);
      return out;
    }
    return val;
  };
  return clean(spec);
}

// Le retrait en main propre n'est proposé que si le code postal de la cliente
// est dans la zone autorisée (réglée dans l'admin). Zone vide = pas de restriction.
function pickupAllowed(cp, zonesStr) {
  const zones = String(zonesStr || "").split(/[^0-9]+/).map((s) => s.trim()).filter(Boolean);
  if (!zones.length) return true; // aucune zone définie → pas de restriction
  const code = String(cp || "").replace(/\D/g, "");
  if (!code) return false; // zone définie mais pas de code postal fourni → pas de retrait
  return zones.some((z) => code.startsWith(z));
}

// Construit une table variantId -> { product, variant } pour valider côté serveur.
async function buildVariantIndex() {
  const index = new Map();
  const products = await getCatalog();
  for (const product of products) {
    for (const variant of product.variants) {
      index.set(variant.id, { product, variant });
    }
  }
  return index;
}

// Pays vers lesquels nous expédions.
const SHIPPING_COUNTRIES = ["FR", "BE", "CH", "LU", "DE", "ES", "IT", "NL", "PT", "MC"];

export async function POST(req) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    return Response.json(
      {
        error:
          "Le paiement n'est pas encore configuré. Ajoutez votre clé STRIPE_SECRET_KEY.",
      },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const items = Array.isArray(body?.items) ? body.items : [];
  if (items.length === 0) {
    return Response.json({ error: "Votre panier est vide." }, { status: 400 });
  }

  const postalCode = String(body?.postalCode || "").trim();
  const promoCode = String(body?.promoCode || "").trim().toUpperCase();
  // 2e code (19/10/2026, gérant : « laisse la personne utiliser les 10 % même si
  // elle utilise le code pour gravure ») : un code « gravure offerte » se cumule
  // avec UN autre code (bienvenue, parrainage…). Jamais deux codes du même genre.
  const promoCode2Raw = String(body?.promoCode2 || "").trim().toUpperCase();
  const promoCode2 = promoCode2Raw && promoCode2Raw !== promoCode ? promoCode2Raw : "";
  // E-mail saisi au panier pour le code promo (limite « une fois par personne »).
  const promoEmailRaw = String(body?.promoEmail || "").trim().toLowerCase();
  const promoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(promoEmailRaw) ? promoEmailRaw : "";
  // Pays de livraison choisi sur le panier (défaut France). Détermine la zone de
  // tarif (France/Europe) et restreint l'adresse Stripe au pays choisi.
  const country = SHIPPING_COUNTRIES.includes(String(body?.country || "").toUpperCase())
    ? String(body.country).toUpperCase()
    : "FR";
  const isFrance = country === "FR" || country === "MC";
  const allowedCountries = isFrance ? ["FR", "MC"] : [country];

  // Choix de livraison fait sur le panier (avant Stripe).
  const deliveryMethod = ["relais", "domicile", "retrait"].includes(body?.deliveryMethod) ? body.deliveryMethod : "";
  // 🎁 Préférence de cadeau d'attente choisie sur le PANIER (mode délai allongé).
  // Simple (« femme ») ou double dès 80 € (« femme+homme » = cadeau 1 + cadeau 2).
  const cadeauChoisi = /^(surprise|femme|homme)(\+(surprise|femme|homme))?$/.test(body?.cadeau || "") ? body.cadeau : "";
  const rp = body?.relaisPoint && typeof body.relaisPoint === "object" ? body.relaisPoint : null;
  // Transporteur du point relais choisi (Mondial Relay, Relais Colis, Colissimo…)
  // → sert à facturer le bon tarif au poids et à créer l'étiquette.
  const relaisCarrier = rp ? String(rp.carrier || "").toUpperCase().slice(0, 8) : "";
  const relaisCarrierName = rp ? String(rp.carrierName || "").slice(0, 40) : "";
  // Étiquette courte pour Stripe (nom + ville) et adresse complète pour la commande.
  const relaisLabel = rp
    ? [String(rp.name || "").slice(0, 45), String(rp.city || "").slice(0, 25)].filter(Boolean).join(", ")
    : "";
  const relaisFull = rp
    ? [relaisCarrierName, rp.name, rp.street, [rp.zipCode, rp.city].filter(Boolean).join(" "),
       // N° du point chez le transporteur (16/11/2026, 05WMONLB : le gérant ne trouvait pas le locker dans la liste Boxtal ;
       // avec le numéro, il se cherche directement).
       /^[A-Za-z0-9-]{2,16}$/.test(String(rp.code || "")) ? `n° ${rp.code}` : ""].filter(Boolean).join(" — ").slice(0, 240)
    : "";
  const variantIndex = await buildVariantIndex();
  const promos = await stripBijouxPromos(await getPromos()); // bijoux : remise permanente uniquement
  const settings = await getSettings().catch(() => ({}));
  // 🚀 Fabrication prioritaire (02/12/2026, CGV 5 bis) : revérifiée ici (interrupteurs de Gestion, heure de Paris,
  // mode vacances, retrait en main propre). Une option qui n'est plus proposée est refusée avec un message clair.
  const prioDemande = Object.prototype.hasOwnProperty.call(PRIO, String(body?.prioritaire || "")) ? String(body.prioritaire) : "";
  const prioMaintenant = Date.now();
  if (prioDemande && (vacationActive(settings?.vacation) || deliveryMethod === "retrait" || !optionsDisponibles(settings, prioMaintenant).includes(prioDemande))) {
    return Response.json({ error: `L'option « ${PRIO[prioDemande].nom} » n'est plus proposée en ce moment. Rechargez le panier pour voir les options du moment.` }, { status: 409 });
  }
  const prioJour = prioDemande ? jourDepot(prioDemande, prioMaintenant) : null;

  // Normalise l'URL du site : ajoute https:// si oublié dans la variable
  // d'environnement, et retombe sur l'origine de la requête en dernier recours.
  function resolveSiteUrl() {
    const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
    for (const candidate of [raw, raw && `https://${raw}`]) {
      try {
        if (candidate) return new URL(candidate).origin;
      } catch {
        // on essaie le candidat suivant
      }
    }
    return new URL(req.url).origin;
  }
  const siteUrl = resolveSiteUrl();

  // Stripe exige des URLs d'image absolues : on préfixe les chemins locaux
  // (/produits/...) par l'adresse du site, et on ignore tout ce qui n'est pas une URL valide.
  function absoluteImage(src) {
    if (!src) return null;
    try {
      return new URL(src).href; // déjà absolue (https://...)
    } catch {}
    try {
      return new URL(src, siteUrl).href; // chemin local -> absolu
    } catch {}
    return null;
  }

  const lineItems = [];
  // Calcul du port PARTAGÉ avec les devis (src/lib/panierPort.js) : poids, sous-total, colis / lettre,
  // verres, seuils de livraison offerte… (sorti tel quel le 03/10/2026, parité testée).
  const etatPort = nouvelEtatPort();
  const boughtVariants = []; // pour décrémenter le stock après paiement
  const creations = []; // supports de téléphone créés : { item, sup } (création gardée à part après la session)
  const musiques = []; // plaques / porte-clés « musique à scanner » : { item, mus } (création vérifiée, rangée dans les réglages)
  // Offre « gravure offerte » : prix de la PREMIÈRE gravure payante trouvée dans
  // le panier (ordre du panier). 0 = aucune gravure payante → le code ne déduit rien.
  let gravureOfferte = 0;
  // Devis payé avec le panier (02/11/2026) : un seul par commande (le webhook le marque « payé »).
  let devisMeta = null;
  let devisSansCode = false; // devis « sans code promo » dans le panier (29/11/2026)

  for (const item of items) {
    // DEVIS DANS LE PANIER : prix, lignes, poids et stock RELUS dans le devis (jamais ceux du navigateur) ;
    // l'emballage choisi sur la page du devis est recalculé sur le produit principal du devis.
    if (item?.devis && typeof item.devis === "object") {
      if (devisMeta) return Response.json({ error: "Un seul devis par commande : réglez d'abord le premier." }, { status: 400 });
      const q0 = await getQuote(String(item.devis.id || "").slice(0, 80));
      if (!q0) return Response.json({ error: "Le devis de votre panier n'existe plus : retirez-le pour continuer." }, { status: 400 });
      if (q0.status === "paye") return Response.json({ error: "Ce devis est déjà payé : retirez-le du panier." }, { status: 400 });
      if (q0.status === "annule") return Response.json({ error: "Ce devis a été annulé : retirez-le du panier." }, { status: 400 });
      const { q, app } = await devisEffectif(q0, item.devis.n, item.devis.options);
      if (!devisPanierPossible(q, variantIndex)) {
        return Response.json({ error: "Ce devis se règle uniquement depuis son lien : retirez-le du panier." }, { status: 400 });
      }
      const lignesD = lignesDevisPanier(q.items, variantIndex);
      const principal = produitPrincipal(q.items, variantIndex);
      const pkgD = principal ? packagingExtra(principal.product, item.packaging || []) : { amount: 0, weight: 0, labels: [], chosen: [] };
      const pkgND = principal ? packagingNoelExtra(principal.product, item.packagingNoel, item.packaging || []) : { amount: 0, weight: 0, colis: false, label: "", stockIds: [] };
      const boiteD = (pkgD.chosen || []).some((id) => /boite|pack/i.test(String(id))) || pkgND.colis;
      lignesD.forEach((l, i) => {
        // Emballage : son poids va sur la 1re ligne, et une boîte fait partir le colis comme pour un bijou.
        ajouterLignePort(etatPort, { ...l, unitGrams: l.unitGrams + (i === 0 ? (pkgD.weight || 0) + (pkgND.weight || 0) : 0), pkgBoite: l.pkgBoite || boiteD });
      });
      for (const [sid, n] of app.stock || []) boughtVariants.push({ variantId: sid, qty: Number(n) || 1 });
      for (const sid of pkgND.stockIds || []) boughtVariants.push({ variantId: sid, qty: 1 });
      for (const it of q.items) {
        lineItems.push({
          quantity: Math.max(1, Number(it.qty) || 1),
          price_data: {
            currency: "eur",
            unit_amount: toCents(it.price),
            product_data: { name: String(it.desc || "Article du devis").slice(0, 240), description: `Devis ${q.number || ""}`.trim() },
          },
        });
      }
      const extraPkg = Math.round(((pkgD.amount || 0) + (pkgND.amount || 0)) * 100) / 100;
      if (extraPkg > 0) {
        ajouterLignePort(etatPort, { product: principal.product, unitGrams: 0, unitPrice: extraPkg, quantity: 1, pkgBoite: boiteD });
        lineItems.push({
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: toCents(extraPkg),
            product_data: {
              name: "Emballage cadeau",
              description: [pkgD.labels.length ? `Emballage : ${pkgD.labels.join(", ")}` : "", pkgND.label, `Devis ${q.number || ""}`.trim()].filter(Boolean).join(" — ").slice(0, 900),
            },
          },
        });
      }
      if (q0.sansCodePromo === true) devisSansCode = true;
      devisMeta = {
        quoteId: q0.id || String(item.devis.id),
        quoteNumber: q.number || "",
        ...(app.n ? { qte: String(app.n) } : {}),
        ...(pkgD.labels.length || pkgND.label ? { quoteEmballage: [pkgD.labels.join(", "), pkgND.label].filter(Boolean).join(" · ").slice(0, 480) } : {}),
      };
      continue;
    }
    const match = variantIndex.get(item.variantId);
    if (!match) {
      return Response.json(
        { error: "Un article du panier n'existe plus." },
        { status: 400 }
      );
    }
    const quantity = Math.min(Math.max(parseInt(item.quantity, 10) || 1, 1), 99);
    const { product, variant } = match;

    // Cristal déjà gravé (05/12/2026, 0P0CZAVB) : un modèle 3D n'existe que dans SON sens (vertical ou horizontal).
    if (product.slug === CG_SLUG) {
      const sens = formatModele(item.fields?.modele);
      const choisi = /cristal-grave-h-/.test(String(variant.id)) ? "h" : "v";
      if (sens && sens !== choisi) {
        return Response.json({ error: `Le modèle « ${String(item.fields?.modele || "").replace(/^Modèle gravé : /, "")} » se grave seulement en ${sens === "h" ? "horizontal" : "vertical"} : retirez-le du panier et choisissez-le à nouveau.` }, { status: 400 });
      }
    }

    // Gravure traduite (07/11/2026) : JAMAIS sans la case « J'ai relu le texte traduit » cochée.
    const reglagesLigne = [item.fields || {}, ...(Array.isArray(item.perGlass) ? item.perGlass.slice(0, 60) : [])];
    if (reglagesLigne.some((fv) => fv && typeof fv === "object" && manqueLangue(fv))) {
      return Response.json({ error: "Un texte traduit de votre panier n'a pas été confirmé : ouvrez l'article, relisez la traduction et cochez « J'ai relu le texte traduit »." }, { status: 400 });
    }

    // Support de téléphone à créer (14/11/2026) : forme, taille, éléments gravés (+ 3 € chacun), motif ajouré (+ 3 €) —
    // recalcul de confiance avec la même fonction que la fiche (src/lib/supportCreateur.js). La taille payée = l'option.
    if (product.createur === "support") {
      const sup = supNormaliser(item.fields?.sup);
      if (!sup || supVariantId(sup.taille) !== variant.id) {
        return Response.json({ error: "Un support de téléphone du panier n'est plus valable : retirez-le et composez-le à nouveau." }, { status: 400 });
      }
      const unit = Math.round((variant.price + supSupplement(sup)) * 100) / 100;
      // code « gravure offerte » : pas sur le support, sa 1re gravure est déjà offerte (19/11/2026)
      boughtVariants.push({ variantId: variant.stockId || variant.id, qty: quantity });
      ajouterLignePort(etatPort, { product, unitGrams: variant.weight || product.weight, unitPrice: unit, quantity });
      lineItems.push({
        quantity,
        price_data: {
          currency: "eur",
          unit_amount: toCents(unit),
          product_data: {
            name: product.name,
            description: `${variant.title} · ${supResume(sup)}`.slice(0, 900),
            images: [absoluteImage(product.images[0])].filter(Boolean),
            metadata: { slug: product.slug },
          },
        },
      });
      creations.push({ item, sup });
      continue;
    }

    // Plaque / porte-clés « musique à scanner » (26/11/2026) : lien de musique vérifié, taille = l'option payée, photo gravée + 5 €.
    // Recalcul de confiance avec la même fonction que la fiche (src/lib/musiqueCreateur.js).
    if (product.createur === "musique") {
      const mus = musNormaliser(item.fields?.mus);
      if (!mus || musVariantId(mus.modele, mus.tl) !== variant.id) {
        return Response.json({ error: "Une création « musique à scanner » du panier n'est plus valable : retirez-la et composez-la à nouveau." }, { status: 400 });
      }
      const unit = Math.round((variant.price + musSupplement(mus)) * 100) / 100;
      boughtVariants.push({ variantId: variant.stockId || variant.id, qty: quantity });
      ajouterLignePort(etatPort, { product, unitGrams: variant.weight || product.weight, unitPrice: unit, quantity });
      lineItems.push({
        quantity,
        price_data: {
          currency: "eur",
          unit_amount: toCents(unit),
          product_data: {
            name: product.name,
            description: musResume(mus).slice(0, 900),
            images: [absoluteImage(product.images[0])].filter(Boolean),
            metadata: { slug: product.slug },
          },
        },
      });
      musiques.push({ item, mus });
      continue;
    }

    // Carnet A5 (07/11/2026) : couleur + gravure couverture / dos (+3 € le texte, +4 € le dessin / logo, la 1re gravure offerte, 19/11/2026) — recalcul de confiance
    // avec la même fonction que la fiche (src/lib/carnet.js).
    if (product.carnet) {
      const cn = cnNormaliser(product, item.fields?.cn);
      if (!cn) return Response.json({ error: "Un carnet du panier n'est plus valable : retirez-le et composez-le à nouveau." }, { status: 400 });
      const unit = variant.price + cnPrixGravure(cn.v);
      // code « gravure offerte » : pas sur le carnet, sa 1re gravure est déjà offerte (19/11/2026)
      boughtVariants.push({ variantId: variant.stockId || variant.id, qty: quantity });
      ajouterLignePort(etatPort, { product, unitGrams: variant.weight || product.weight, unitPrice: unit, quantity });
      // 20/11/2026 (gérant : « c'est plus de 300 g, c'est 7,71 € ») : à domicile, jamais moins que le timbre La Poste au poids.
      etatPort.portLaPoste = true;
      lineItems.push({
        quantity,
        price_data: {
          currency: "eur",
          unit_amount: toCents(unit),
          product_data: {
            name: product.name,
            description: cnResume(product, cn, variant.title).slice(0, 900),
            images: [absoluteImage(variant.image || product.images[0])].filter(Boolean),
            metadata: { slug: product.slug },
          },
        },
      });
      continue;
    }

    // Marque-pages (27/10/2026) : format, boîte, une couleur et une gravure PAR marque-page — recalcul de confiance
    // avec la même fonction que la fiche (src/lib/marquePages.js) ; stock décompté pièce par pièce + la boîte.
    if (product.marquePages) {
      const mp = mpNormaliser(product, item.fields?.mp);
      if (!mp) {
        return Response.json({ error: "Un marque-page du panier n'est plus valable : retirez-le et composez-le à nouveau." }, { status: 400 });
      }
      const c = mpCalcul(product, mp);
      // code « gravure offerte » : pas sur les marque-pages, leur 1re gravure est déjà offerte (19/11/2026)
      for (const [sid, n] of c.stock) boughtVariants.push({ variantId: sid, qty: n * quantity });
      const mpColis = c.enBoite || c.pieces.some((p) => p.variant.colis);
      ajouterLignePort(etatPort, { product, unitGrams: c.grams, unitPrice: c.total, quantity, pkgBoite: mpColis });
      // 20/11/2026 (gérant : « une marque-page et la boîte, je viens de payer 6,87 € ») : en boîte (plus de 3 cm),
      // le colis à domicile coûte au moins PORT_MP_BOITE, quelle que soit la taille de la boîte, et n'est jamais offert.
      if (mpColis) {
        etatPort.portDomicileMini = Math.max(etatPort.portDomicileMini || 0, PORT_MP_BOITE);
        etatPort.jamaisOffert = true;
        etatPort.tousBijouxLettre = false; // même prix pour toutes les boîtes (pas la grille lettre au poids)
      }
      lineItems.push({
        quantity,
        price_data: {
          currency: "eur",
          unit_amount: toCents(c.total),
          product_data: {
            name: product.name,
            description: mpResume(product, mp).slice(0, 900),
            images: [absoluteImage(c.boite?.image || c.pieces[0].variant.image || product.images[0])].filter(Boolean),
            metadata: { slug: product.slug },
          },
        },
      });
      continue;
    }

    // Applique le prix promo s'il est défini et inférieur au prix normal.
    const promo = promos[variant.id];
    const basePrice = typeof promo === "number" && promo < variant.price ? promo : variant.price;
    // Recalcul de confiance du supplément de gravure (depuis les champs envoyés).
    // Lot personnalisé PAR verre : on additionne les options (texte, deux faces…) de CHAQUE verre.
    let extra;
    // Verres (règle du 16/10/2026) : la gravure se compte pour TOUTE la ligne (verre 1, verres
    // différents +5 €, frais des verres identiques) — même calcul que la fiche (src/lib/prixVerres.js).
    const gravV = estRegleVerres(product)
      ? prixGravureVerres(product, variant, quantity, item.fields || {}, Array.isArray(item.perGlass) && item.perGlass.length ? item.perGlass.slice(0, 60) : null)
      : null;
    if (gravV) {
      extra = { amount: 0, weight: gravV.weight || 0, stockIds: gravV.stockIds || [] };
    } else if (Array.isArray(item.perGlass) && item.perGlass.length > 0) {
      extra = item.perGlass.slice(0, 12).reduce((acc, fv) => {
        const e = engravingExtra(product, fv || {}, variant.id);
        return {
          amount: acc.amount + (e.amount || 0),
          weight: acc.weight + (e.weight || 0),
          stockIds: [...acc.stockIds, ...(e.stockIds || [])], // options suivies en stock
          pages: (acc.pages || 0) + (e.pages || 0),
          details: [...acc.details, ...(e.details || [])], // nom de chaque option payante, pièce par pièce
        };
      }, { amount: 0, weight: 0, stockIds: [], pages: 0, details: [] });
    } else {
      extra = engravingExtra(product, item.fields || {}, variant.id);
    }
    // Offre « gravure offerte » : on retient la première pièce du panier qui
    // porte une gravure payante, et le prix d'UNE gravure sur cette pièce.
    if (!gravureOfferte) {
      const champs = (Array.isArray(item.perGlass) && item.perGlass.length > 0) ? (item.perGlass[0] || {}) : (item.fields || {});
      gravureOfferte = prixPremiereGravure(product, champs, variant.id) || 0;
    }
    // Recalcul de confiance de l'emballage choisi (prix depuis le catalogue serveur).
    const pkg = packagingExtra(product, item.packaging || []);
    // 🎄 Emballage de Noël (Gestion → Fêtes allumée) : prix du catalogue serveur, et seulement s'il rentre
    // avec l'emballage habituel choisi ; boîte ou pack = colis ; étiquette offerte décomptée du stock.
    const pkgN = packagingNoelExtra(product, item.packagingNoel, item.packaging || []);
    // Recalcul de confiance du configurateur gobelet : motifs en plus de l'inclus.
    let motifExtra = 0, motifExtraCount = 0;
    if (product.motifComposer) {
      const inc = Number(product.motifComposer.included) || 4;
      const per = Number(product.motifComposer.extra) || 2.9;
      const mc = Math.max(0, Math.min(20, parseInt(item.fields?.motifCount, 10) || 0));
      motifExtraCount = Math.max(0, mc - inc);
      motifExtra = Math.round(motifExtraCount * per * 100) / 100;
    }
    // Gobelet (parcours guidé) : 1 élément compris (le centre), chaque élément en plus +3 € —
    // le MÊME calcul que la fiche (src/lib/gobeletParcours.js).
    if (product.gobeletParcours) {
      const sup = gobeletSupplement(item.fields || {}, product.gobeletParcours);
      motifExtraCount = sup.enPlus;
      motifExtra = sup.montant;
    }
    let unitPrice = basePrice + extra.amount + pkg.amount + pkgN.amount + motifExtra;
    // Verres : si la gravure de la ligne ne se partage pas au centime entre les verres, la ligne
    // part en UNE seule ligne Stripe (quantité 1, vraie quantité dans metadata.qte) : le montant
    // payé est exactement celui affiché sur la fiche.
    let ligneUnique = false;
    if (gravV && gravV.total > 0) {
      const cents = Math.round(gravV.total * 100);
      if (quantity > 1 && cents % quantity !== 0) ligneUnique = true;
      unitPrice = unitPrice + gravV.total / quantity;
    }

    boughtVariants.push({ variantId: variant.stockId || variant.id, qty: quantity });
    // Options qui consomment un vrai article du stock (ex. socle lumineux LED) :
    // elles sont décomptées comme un produit, sinon on pourrait en vendre plus
    // qu'on n'en a. Le contrôle de rupture ci-dessous les couvre aussi.
    for (const sid of extra.stockIds || []) boughtVariants.push({ variantId: sid, qty: quantity });
    for (const sid of pkgN.stockIds || []) boughtVariants.push({ variantId: sid, qty: quantity });
    // Poids réel par TAILLE (variant.weight) + poids des options (ex. socle, emballage),
    // multiplié par la quantité → frais de port corrects pour n'importe quel panier.
    const unitGrams = (Number(variant.weight) || Number(product.weight) || 200) + (extra.weight || 0) + (pkg.weight || 0) + (pkgN.weight || 0);
    // 📦 Un bijou emballé dans une BOÎTE rigide (boîte cadeau, Pack Collier / Pack Bracelet) dépasse
    // les 3 cm de la Lettre Suivie → il part en petit colis (règle gérante, 31/08/2026).
    const pkgBoite = (pkg.chosen || []).some((id) => /boite|pack/i.test(String(id))) || pkgN.colis;
    ajouterLignePort(etatPort, { product, unitGrams, unitPrice, quantity, pkgBoite });

    // Taille du produit (verre à vin 36 / 47 cl…) écrite AVEC l'option : l'atelier sait quoi prendre (13/10/2026).
    const tailleOpt = variant.taille ? (product.tailles?.options?.find((o) => o.id === variant.taille)?.title || `${variant.taille} cl`) : "";
    const descriptionParts = [[tailleOpt, variant.title].filter(Boolean).join(" · ")];
    if (gravV && gravV.lignes.length) {
      descriptionParts.push(`Gravure : ${detailEnTexte(gravV)}`);
    }
    if (extra.amount > 0) {
      descriptionParts.push(libelleSupplements(extra)); // option par option (01/12/2026, plus de « 0 gravure(s) en plus »)
    }
    if (motifExtra > 0) {
      descriptionParts.push(`${motifExtraCount} ${product.gobeletParcours ? "élément(s) de gravure" : "motif(s)"} en plus (+${motifExtra.toFixed(2)} €)`);
    }
    if (pkg.labels.length) {
      descriptionParts.push(`Emballage : ${pkg.labels.join(", ")}`);
    }
    if (pkgN.label) descriptionParts.push(pkgN.label);
    if (item.personalization) {
      descriptionParts.push(`Personnalisation : ${String(item.personalization).slice(0, 220)}`);
    }

    if (ligneUnique) descriptionParts.unshift(`Quantité : ${quantity}`);
    lineItems.push({
      quantity: ligneUnique ? 1 : quantity,
      price_data: {
        currency: "eur",
        // prix de confiance (promo appliquée si définie) ; ligne unique = toute la ligne
        unit_amount: ligneUnique ? Math.round((basePrice + pkg.amount + pkgN.amount + motifExtra) * 100) * quantity + Math.round(gravV.total * 100) : toCents(unitPrice),
        product_data: {
          name: ligneUnique ? `${product.name} × ${quantity}` : product.name,
          description: descriptionParts.join(" — "),
          // photo de l'option (couleur) payée : c'est elle que Gestion et l'e-mail de commande affichent (27/11/2026)
          // Cristal déjà gravé : la photo du MODÈLE choisi (05/12/2026 : la commande montrait le Bouddha pour le chaton).
          images: [absoluteImage((product.slug === CG_SLUG && /^\/produits\/cristaux-graves\/[\w.-]+$/.test(String(item.spec?.previewImage || "")) ? item.spec.previewImage : null) || variant.image || product.images[0])].filter(Boolean),
          // slug : e-mail « laisser un avis » + appariement des réglages ; qte : vraie quantité d'une ligne unique
          metadata: ligneUnique ? { slug: product.slug, qte: String(quantity) } : { slug: product.slug },
        },
      },
    });
  }

  // Sécurité RUPTURE DE STOCK : jusqu'ici, rien n'empêchait de payer un article
  // épuisé (la page produit le grise, mais un panier resté ouvert ou deux
  // clientes en même temps passaient au travers). On refuse avant le paiement.
  // Même règle que l'affichage : seules les variantes réellement suivies en
  // stock (valeur numérique) sont contrôlées — les autres restent illimitées.
  try {
    const stockMap = await getStockMap();
    const besoins = new Map();
    for (const b of boughtVariants) besoins.set(b.variantId, (besoins.get(b.variantId) || 0) + b.qty);
    for (const [sid, qte] of besoins) {
      const dispo = stockMap[sid];
      if (typeof dispo === "number" && dispo < qte) {
        return Response.json({
          error: dispo <= 0
            ? "Un article de votre panier vient d'être épuisé. Retirez-le pour continuer."
            : `Il ne reste que ${dispo} exemplaire(s) d'un article de votre panier.`,
        }, { status: 400 });
      }
    }
  } catch { /* lecture du stock impossible → on ne bloque pas la vente */ }

  const stripe = new Stripe(secret);

  // IP de la visiteuse (pour limiter un code à une seule utilisation).
  const clientIp = (req.headers.get("x-nf-client-connection-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0] || "").trim();

  // Code promo géré dans l'admin → coupon Stripe créé à la volée (pas besoin du dashboard).
  let discounts;
  let appliedCode = "";
  let giftUsed = 0; // carte cadeau : montant réellement déduit (débité au webhook)
  let appliedCode2 = ""; // code « gravure offerte » cumulé avec un autre code
  // Ce que le code retire du panier : la livraison offerte se compare au montant
  // APRÈS la remise (28/10/2026, tous les codes promo ; pas la carte cadeau).
  let remisePort = 0;
  // Devis « sans code promo » dans le panier : aucun code de réduction (la carte cadeau reste possible).
  if (devisSansCode && promoCode) {
    const codesSC = await getPromoCodes();
    const tous = [promoCode, promoCode2].filter(Boolean);
    if (tous.some((c) => codesSC[c] && codesSC[c].kind !== "cadeau")) {
      return Response.json({ error: "Le devis de votre panier ne peut pas être cumulé avec un code promo : retirez le code pour continuer." }, { status: 400 });
    }
  }
  if (promoCode) {
    try {
      const codes = await getPromoCodes();
      // Un code est-il utilisable par cette personne, maintenant ?
      // Code ambassadeur (reusable) : utilisable plusieurs fois. Sinon : 1 fois
      // PAR PERSONNE — on contrôle sur l'e-mail saisi au panier (fiable), et à
      // défaut sur l'adresse internet (ancien comportement, garde-fou).
      // Code NOMINATIF : il n'est valable que pour l'adresse à laquelle il a été
      // envoyé. C'est le garde-fou final — même si quelqu'un contourne le
      // panier, la remise ne s'applique pas ici.
      const utilisable = async (code) => {
        const pc = codes[code];
        if (!pc) return null;
        const mauvaiseAdresse = pc.email && pc.email !== String(promoEmail || "").trim().toLowerCase();
        const blocked = mauvaiseAdresse || (!pc.reusable && (promoEmail
          ? await hasUsedCode(code, { email: promoEmail })
          : await hasUsedCode(code, { ip: clientIp })));
        const expired = pc.expiresAt && Date.now() > pc.expiresAt;
        return blocked || expired ? null : pc;
      };
      const pc = await utilisable(promoCode);
      const pc2 = promoCode2 ? await utilisable(promoCode2) : null;
      // CUMUL : exactement un code « gravure offerte » + un code ordinaire
      // (pourcentage ou montant ; ni carte cadeau, ni second code gravure).
      const paire = pc && pc2 && cumulPermis(pc.kind, pc2.kind)
        ? (pc.kind === "gravure" ? { g: promoCode, n: promoCode2, pn: pc2 } : { g: promoCode2, n: promoCode, pn: pc })
        : null;
      // Sans cumul possible : le premier code valable s'applique seul (ou, si
      // le panier n'a aucune gravure payante, le code ordinaire de la paire).
      const sansGravure = paire && !(gravureOfferte > 0);
      const seul = sansGravure ? paire.pn : (pc || pc2);
      const seulCode = sansGravure ? paire.n : (pc ? promoCode : promoCode2);
      if (paire && gravureOfferte > 0) {
        // La gravure est offerte d'abord, puis le code ordinaire s'applique sur
        // le reste du panier (−10 % sur le reste, ou son montant fixe). Un seul
        // coupon Stripe (une session n'en accepte qu'un) qui porte les deux.
        const cents = Math.round(remiseCumulee(etatPort.subtotal, gravureOfferte, paire.pn) * 100);
        if (cents > 0) {
          appliedCode = paire.n;    // code ordinaire : commission ambassadeur, statistiques
          appliedCode2 = paire.g;   // code gravure : utilisation enregistrée aussi
          const coupon = await stripe.coupons.create({
            amount_off: cents, currency: "eur", duration: "once",
            name: `Gravure offerte (${paire.g}) + code ${paire.n}`.slice(0, 40),
          });
          discounts = [{ coupon: coupon.id }];
          remisePort = cents / 100;
        }
      } else if (seul && seul.kind === "gravure") {
        // OFFRE « GRAVURE OFFERTE » (règle du gérant, 11/09 puis 17/09/2026) :
        // la remise n'est pas un montant fixe mais le PRIX RÉEL de la première
        // gravure payante du panier — 3 € sur un bijou, 5 € sur un cristal…,
        // une seule par commande, sur n'importe quel produit. Sans gravure
        // payante dans le panier, le code ne déduit rien (et le panier l'a
        // déjà dit à la cliente).
        if (gravureOfferte > 0) {
          appliedCode = seulCode;
          const coupon = await stripe.coupons.create({
            amount_off: Math.round(gravureOfferte * 100), currency: "eur", duration: "once",
            name: `Gravure offerte (${seulCode})`,
          });
          discounts = [{ coupon: coupon.id }];
          remisePort = remisePourPort(etatPort.subtotal, [{ kind: "gravure", type: "fixed", value: gravureOfferte }]);
        }
      } else if (seul && seul.kind === "cadeau" && seul.value > 0) {
        // CARTE CADEAU : on déduit au plus le SOLDE, plafonné au sous-total
        // (jamais de total négatif). Le solde est débité au webhook, une fois
        // le paiement réellement encaissé.
        const useAmt = Math.min(seul.value, etatPort.subtotal);
        if (useAmt > 0.009) {
          appliedCode = seulCode;
          giftUsed = Math.round(useAmt * 100) / 100;
          const coupon = await stripe.coupons.create({
            amount_off: Math.round(useAmt * 100), currency: "eur", duration: "once",
            name: `Carte cadeau (${seulCode})`,
          });
          discounts = [{ coupon: coupon.id }];
        }
      } else if (seul && seul.value > 0) {
        appliedCode = seulCode;
        const coupon = await stripe.coupons.create(
          seul.type === "fixed"
            ? { amount_off: Math.round(seul.value * 100), currency: "eur", duration: "once", name: `Code ${seulCode}` }
            : prioDemande
              // 🚀 Option prioritaire : la remise en % ne porte que sur les articles (jamais sur l'option) → montant fixe.
              ? { amount_off: Math.round(etatPort.subtotal * Math.min(100, seul.value)), currency: "eur", duration: "once", name: `Code ${seulCode}` }
              : { percent_off: Math.min(100, seul.value), duration: "once", name: `Code ${seulCode}` }
        );
        discounts = [{ coupon: coupon.id }];
        remisePort = remisePourPort(etatPort.subtotal, [seul]);
      }
    } catch { /* code ignoré si souci */ }
  }

  // Cagnotte fidélité : la cliente CONNECTÉE peut payer une partie avec sa cagnotte
  // (jusqu'à 50 % du sous-total). L'e-mail vient de la SESSION SIGNÉE (jamais du
  // client) → aucune fraude possible. Un seul coupon Stripe autorisé : la cagnotte
  // ne s'applique donc PAS si un code promo est déjà appliqué (exclusif, géré côté UI).
  let cagnotteEmail = "";
  let cagnotteAmount = 0;
  if (body?.useCagnotte === true && !discounts) {
    try {
      const sessEmail = readSession(cookies().get(SESSION_COOKIE)?.value);
      if (sessEmail) {
        const { balance } = await getCagnotte(sessEmail);
        const subtotalCents = toCents(etatPort.subtotal);
        const maxCents = Math.floor(subtotalCents * 0.5);      // plafond : 50 % du panier
        const useCents = Math.min(toCents(balance), maxCents); // jamais plus que le solde
        if (useCents > 0) {
          const coupon = await stripe.coupons.create({
            amount_off: useCents, currency: "eur", duration: "once", name: "Ma cagnotte fidélité",
          });
          discounts = [{ coupon: coupon.id }];
          cagnotteEmail = sessEmail;
          cagnotteAmount = Math.round(useCents) / 100; // montant à débiter après paiement
        }
      }
    } catch { /* cagnotte ignorée si souci — le paiement continue normalement */ }
  }

  // Provenance de la cliente : nettoyée ici, facultative, ne peut jamais gêner le paiement.
  let provMeta = "";
  try { provMeta = compacterProvenance(nettoyerProvenance(body?.provenance)); } catch { provMeta = ""; }

  try {
    // 🚀 Ligne de l'option, à part (hors seuil de livraison offerte, hors remise en %).
    if (prioDemande) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: toCents(PRIO[prioDemande].prix),
          product_data: {
            name: `🚀 ${PRIO[prioDemande].nom}`,
            description: `Gravée et déposée chez le transporteur au plus tard le ${jourTexte(prioJour)}`,
            metadata: { prio: prioDemande },
          },
        },
      });
    }
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      metadata: {
        // sert à décrémenter le stock après paiement (variantId:quantité), sur plusieurs clés si la liste est longue
        ...decouperStock(boughtVariants.map((b) => [b.variantId, b.qty])),
        promoCode: appliedCode,
        // Devis payé avec le panier : le webhook le marque « payé » et joint sa demande à la commande.
        ...(devisMeta || {}),
        ...(appliedCode2 ? { promoCode2: appliedCode2 } : {}),
        ...(giftUsed ? { giftUsed: String(giftUsed) } : {}),
        clientIp,
        // E-mail saisi au panier : enregistré comme « ayant utilisé le code »,
        // même si la cliente en saisit un autre sur la page de paiement.
        ...(appliedCode && promoEmail ? { promoEmail } : {}),
        // Cagnotte utilisée (débitée après paiement par le webhook). Vide si non utilisée.
        ...(cagnotteEmail && cagnotteAmount > 0 ? { cagnotteEmail, cagnotteAmount: String(cagnotteAmount) } : {}),
        // Point relais choisi sur le panier (adresse complète pour la commande).
        ...(relaisFull ? { relaisPoint: relaisFull } : {}),
        // Cadeau : préférence choisie sur le panier, seulement si un cadeau est
        // offert aujourd'hui (mode délai allongé OU interrupteur « cadeau dans
        // chaque colis ») — sinon on n'enregistre rien.
        ...(cadeauChoisi && cadeauColisActif(settings) ? { cadeauChoix: cadeauChoisi } : {}),
        // D'où vient la cliente (Google, Instagram, lien marqué…) : JSON compact, rangé sur la commande par le webhook.
        ...(provMeta ? { prov: provMeta } : {}),
        // 🚀 Fabrication prioritaire : type + jour de dépôt promis (numéro de jour, heure de Paris).
        ...(prioDemande ? { prioritaire: prioDemande, prioJour: String(prioJour) } : {}),
      },
      locale: "fr",
      currency: "eur",
      // Panier abandonné : la session expire après 3 h ; Stripe génère alors un
      // lien de reprise (e-mail de relance envoyé par notre webhook).
      expires_at: Math.floor(Date.now() / 1000) + 3 * 60 * 60,
      after_expiration: { recovery: { enabled: true } },
      // Avec l'option 🚀, pas de code saisi sur la page Stripe (une remise en % y toucherait l'option) : le code se met au panier.
      ...(discounts ? { discounts } : { allow_promotion_codes: !prioDemande }),
      billing_address_collection: "auto",
      phone_number_collection: { enabled: true },
      // On collecte toujours l'adresse : Stripe n'affiche/ne facture les frais de
      // livraison (dont le point relais 4,90 €) que si l'adresse est demandée.
      // Pour un point relais, cette adresse sert de contact (le colis part au
      // relais choisi sur le panier, enregistré à part sur la commande).
      shipping_address_collection: { allowed_countries: allowedCountries },
      shipping_options: optionsPort(etatPort, {
        settings,
        country, // France (+ Monaco) = tarifs habituels ; sinon grille Europe par zone/poids
        // Retrait proposé si un article mariage est marqué OU si le colis est lourd (≥ 2 kg),
        // et seulement dans la zone autorisée.
        retraitOk: pickupAllowed(postalCode, settings?.pickupZones),
        // Express Chronopost : ouvert à partir du 24/09/2026, jamais pendant le mode « délai allongé »
        // (on ne vend pas du 24/48 h avec des semaines de confection), et coupable via settings.shipping.expressOff.
        express: Date.now() >= EXPRESS_START
          && !vacationActive(settings?.vacation)
          && settings?.shipping?.expressOff !== true,
        deliveryMethod, // "domicile" ou "relais" (choisi sur le panier)
        relaisLabel,    // nom du point relais choisi (affiché dans Stripe)
        relaisCarrier,  // transporteur du point relais → tarif au poids correct
        remise: remisePort, // seuils de livraison offerte comparés au montant APRÈS le code promo
      }),
      // Mode vacances : plus aucun champ → on omet custom_fields (Stripe
      // refuse une liste vide).
      // 🚀 Avec l'option prioritaire, la fabrication démarre forcément tout de suite : pas de question « lancement ».
      custom_fields: vacationActive(settings?.vacation) || prioDemande ? undefined : [
        // ⛔ Case libre « Précisions de personnalisation (gravure) » RETIRÉE le
        // 24/09/2026 (rappel du gérant : « je t'ai déjà dit d'enlever cette
        // case »). C'était la même case que « Message ou date à graver »,
        // retirée le 25/08, revenue sous un autre libellé. Une cliente y a tapé
        // « Belle rencontre » (#1Z17IKQ8) : un texte hors fiche, jamais payé,
        // qui brouille ce qu'il faut graver. TOUT texte à graver se saisit sur
        // la fiche produit (champs payants). Ne JAMAIS remettre de case libre
        // de gravure au paiement, sous aucun libellé. Le webhook lit encore
        // `personnalisation` pour les anciennes commandes (vide sinon).
        // 🏖️ Mode vacances : on RETIRE le choix « Lancement de la fabrication »
        // (impossible de promettre « tout de suite » pendant les congés). Il
        // revient automatiquement dès que le mode vacances s'éteint.
        {
          key: "fabrication",
          label: { type: "custom", custom: "Lancement de la fabrication" },
          type: "dropdown",
          dropdown: {
            options: [
              { label: "Garder 24 h pour modifier ma commande", value: "delai" },
              { label: "Lancer la fabrication tout de suite (plus rapide)", value: "immediate" },
            ],
          },
          optional: true,
        },
        // 🎁 Cadeau d'attente : la préférence se choisit désormais SUR LE PANIER
        // (encadré CadeauChoix → metadata.cadeauChoix) — plus de question ici,
        // pour ne pas demander deux fois (demande gérante, 01/09/2026).
        // ⚠️ Le champ « Message ou date à graver (facultatif) » a été RETIRÉ
        // (25/08/2026, demande de la gérante) : son libellé laissait croire
        // qu'une gravure supplémentaire (ex. une date) était offerte, alors que
        // tout texte en plus est payant. Ne pas le remettre (ni sous un autre
        // libellé : voir la note en tête de custom_fields).
      ],
      success_url: `${siteUrl}/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/annule`,
    });

    // Fiche atelier : on mémorise les réglages détaillés, liés à la session
    // (relus par le webhook pour les joindre à la commande). Sans risque si échec.
    try {
      // Créations (support de téléphone) : l'état complet, vérifié par le serveur, est gardé à part ; l'article de la
      // commande n'en porte que la référence → boutons « Corriger dans l'outil » et « Fichiers pour la machine » de Gestion.
      const refCreation = new Map();
      for (const c of creations) {
        const id = `sup-${Date.now().toString(36)}-${randomBytes(6).toString("hex")}`;
        if (await creerCreation(id, "support", c.sup)) refCreation.set(c.item, id);
      }
      const specs = items.map((it) => {
        const c = creations.find((x) => x.item === it);
        const mu = musiques.find((x) => x.item === it);
        const s = sanitizeSpec(it.spec) || (c ? { slug: "support-telephone-bois-grave", personalization: supResume(c.sup) } : null)
          || (mu ? { slug: "plaque-musique-a-scanner", personalization: musResume(mu.mus) } : null);
        if (!s) return null;
        // Musique à scanner : la création VÉRIFIÉE par le serveur (lien nettoyé, textes, photo) remplace ce que le navigateur a envoyé.
        if (mu) { s.fields = { mus: mu.mus }; s.personalization = musResume(mu.mus).slice(0, 400); }
        if (c) { s.fields = { sup: c.sup }; if (refCreation.has(it)) s.creation = { outil: "support", id: refCreation.get(it) }; }
        return { ...s, variantId: String(it.variantId || "").slice(0, 120) || undefined };
      }).filter(Boolean);
      if (specs.length) await saveOrderSpec(session.id, specs);
    } catch { /* ignore */ }

    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Stripe error:", err);
    return Response.json(
      { error: "Erreur lors de la création du paiement. Réessayez." },
      { status: 500 }
    );
  }
}
