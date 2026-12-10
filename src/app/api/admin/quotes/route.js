import { isAdmin } from "@/lib/stock";
import { createQuote, listQuotes, updateQuoteStatus, getQuote, deleteQuote, setQuoteCounter, updateQuoteQuantite, updateQuotePanier, updateQuoteLien, updateQuoteRajout, updateQuoteSansCode } from "@/lib/firebase";
import { quoteEmail } from "@/lib/email";
import { sendClientMail } from "@/lib/clientMail";
import { nettoyerRef } from "@/lib/commandeLiee";
import { LIGNE_FRAIS_RAJOUT, fraisRajout } from "@/lib/devisRajout";
import { indexVariantes } from "@/lib/indexVariantes";
import { erreurDevis, completerStock } from "@/lib/devisControle";
import { jsonCompresse } from "@/lib/jsonCompresse";

export const dynamic = "force-dynamic";

function siteOrigin(req) {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  for (const c of [raw, raw && `https://${raw}`]) {
    try { if (c) return new URL(c).origin; } catch {}
  }
  try { return new URL(req.url).origin; } catch { return ""; }
}

// « La cliente peut changer le nombre » (01/11/2026) : { modifiable, min, max } ou rien.
function nettoyerQte(qte) {
  if (!qte || qte.modifiable !== true) return null;
  const min = Math.max(1, Math.min(50, parseInt(qte.min, 10) || 1));
  const max = Math.max(min, Math.min(50, parseInt(qte.max, 10) || 12));
  return { modifiable: true, min, max };
}
const prixOuNull = (v) => (v === "" || v == null || !(parseFloat(v) >= 0) ? null : Math.round(parseFloat(v) * 100) / 100);

export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  const quotes = await listQuotes(150);
  return jsonCompresse(req, { quotes: quotes || [], firebase: quotes !== null });
}

export async function POST(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }

  if (body.action === "status") {
    const ok = await updateQuoteStatus(body.id, String(body.status || "").slice(0, 20));
    return Response.json({ ok });
  }

  // Monter le compteur de numérotation (le prochain devis/facture portera value+1).
  // Jamais vers le bas : impossible de créer deux documents au même numéro.
  if (body.action === "counter") {
    const r = await setQuoteCounter(body.type === "facture" ? "facture" : "devis", body.value);
    if (!r) return Response.json({ error: "Valeur invalide ou connexion à la base requise." }, { status: 400 });
    if (!r.ok) return Response.json({ error: `Le compteur est déjà à ${r.current} : on ne redescend jamais.` }, { status: 400 });
    return Response.json({ ok: true, current: r.current });
  }

  // Activer / régler la quantité modifiable d'un devis déjà créé.
  if (body.action === "quantite") {
    const q = await getQuote(body.id);
    if (!q) return Response.json({ error: "Document introuvable." }, { status: 404 });
    if (q.status === "paye") return Response.json({ error: "Ce devis est déjà payé." }, { status: 400 });
    const qte = nettoyerQte(body.qte);
    const lignes = (Array.isArray(body.lignes) ? body.lignes : []).map((l) => ({ suit: l?.suit === true, prixSuivant: prixOuNull(l?.prixSuivant) }));
    if (qte && !lignes.some((l) => l.suit)) return Response.json({ error: "Cochez au moins une ligne qui suit le nombre." }, { status: 400 });
    const ok = await updateQuoteQuantite(body.id, qte, qte ? lignes : []);
    return Response.json({ ok });
  }

  // Page du devis : emballage + « Compléter votre commande » proposés ou non (02/11/2026, actif par défaut).
  if (body.action === "panier") {
    const ok = await updateQuotePanier(body.id, body.off === true);
    return Response.json({ ok });
  }

  // Régler « Complète la commande n° … » sur un devis existant (vide = retiré).
  if (body.action === "lien") {
    const ok = await updateQuoteLien(body.id, nettoyerRef(body.commandeLiee));
    return Response.json({ ok, commandeLiee: nettoyerRef(body.commandeLiee) });
  }

  // Devis de rajout (27/11/2026) : sans choix de livraison ni code promo. Il lui faut la commande complétée.
  if (body.action === "rajout") {
    const q = await getQuote(body.id);
    if (!q) return Response.json({ error: "Document introuvable." }, { status: 404 });
    if (body.on === true && !nettoyerRef(q.commandeLiee)) return Response.json({ error: "Indique d'abord la commande que ce devis complète." }, { status: 400 });
    const ok = await updateQuoteRajout(body.id, body.on === true);
    return Response.json({ ok, rajout: body.on === true });
  }

  // Devis sans code promo (29/11/2026) : aucun code promo accepté, ni sur le lien ni au panier.
  if (body.action === "sansCode") {
    const ok = await updateQuoteSansCode(body.id, body.on === true);
    return Response.json({ ok, sansCodePromo: body.on === true });
  }

  if (body.action === "delete") {
    if (!body.id) return Response.json({ error: "Identifiant manquant." }, { status: 400 });
    const ok = await deleteQuote(body.id);
    return Response.json({ ok });
  }

  // Envoi du devis / de la facture par e-mail à la cliente (avec lien pour payer).
  if (body.action === "send") {
    const q = await getQuote(body.id);
    if (!q) return Response.json({ error: "Document introuvable." }, { status: 404 });
    const to = (body.email || q.client?.email || "").trim();
    if (!to) return Response.json({ error: "Aucune adresse e-mail pour ce document." }, { status: 400 });
    // Blocage (10/12/2026) : jamais un devis envoyé sans livraison calculable (anciens devis compris).
    if (!q.portSeul) {
      const err = erreurDevis({ type: q.type, rajout: q.rajout === true, items: q.items }, await indexVariantes());
      if (err) return Response.json({ error: err }, { status: 400 });
    }
    const link = `${siteOrigin(req)}/document/${body.id}`;
    const mail = quoteEmail(q, link);
    // Gmail en priorité (arrive vers toute adresse), Resend en secours.
    const r = await sendClientMail({ to, subject: mail.subject, html: mail.html });
    return Response.json({ ok: r.ok, to, error: r.ok ? undefined : (r.error || "L'envoi de l'e-mail a échoué.") });
  }

  // Création d'un devis ou d'une facture
  const type = body.type === "facture" ? "facture" : "devis";
  const items = (Array.isArray(body.items) ? body.items : [])
    .map((it) => ({
      desc: String(it.desc || "").slice(0, 200),
      qty: Math.max(1, parseInt(it.qty, 10) || 1),
      price: Math.max(0, Math.round((parseFloat(it.price) || 0) * 100) / 100),
      // Article du stock à décompter au paiement (facultatif, 02/10/2026).
      ...(String(it.stockId || "").trim() ? { stockId: String(it.stockId).trim().slice(0, 80) } : {}),
      // Poids d'UNE pièce en grammes (03/10/2026) : sert au calcul de la livraison choisie par le client.
      ...(parseInt(it.weight, 10) > 0 ? { weight: Math.min(30000, parseInt(it.weight, 10)) } : {}),
      // Produit du site auquel la ligne est rattachée (règles de livraison du site) + emballage en boîte rigide.
      ...(String(it.variantId || "").trim() ? { variantId: String(it.variantId).trim().slice(0, 80) } : {}),
      ...(it.boite === true ? { boite: true } : {}),
      // Ligne qui suit le nombre choisi par la cliente + prix de chaque pièce en plus (01/11/2026).
      ...(it.suit === true ? { suit: true, ...(prixOuNull(it.prixSuivant) != null ? { prixSuivant: prixOuNull(it.prixSuivant) } : {}) } : {}),
    }))
    .filter((it) => it.desc);
  // Devis de rajout : la ligne « Frais de livraison en plus » est ajoutée ici, au montant tapé.
  const rajout = type === "devis" && body.rajout === true;
  if (rajout && !nettoyerRef(body.commandeLiee)) return Response.json({ error: "Un devis de rajout a besoin du numéro de la commande qu'il complète." }, { status: 400 });
  if (rajout && items.length && fraisRajout(body.fraisLivraison) > 0) items.push({ desc: LIGNE_FRAIS_RAJOUT, qty: 1, price: fraisRajout(body.fraisLivraison) });
  if (!items.length) return Response.json({ error: "Ajoute au moins une ligne." }, { status: 400 });
  // Frais de livraison seuls d'une commande déjà payée (02/12/2026) : lignes à 0 € rattachées au produit.
  const portSeul = type === "devis" && !rajout && body.portSeul === true;
  if (portSeul && !nettoyerRef(body.commandeLiee)) return Response.json({ error: "Indique la commande dont ce devis règle la livraison." }, { status: 400 });
  if (portSeul && items.some((it) => !it.variantId && !it.weight)) return Response.json({ error: "Chaque ligne doit être rattachée à un produit ou avoir un poids." }, { status: 400 });
  // Blocage (10/12/2026) : livraison calculable obligatoire, ligne de stock complétée depuis l'article du site.
  const index = await indexVariantes();
  if (!portSeul) {
    const err = erreurDevis({ type, rajout, items }, index);
    if (err) return Response.json({ error: err }, { status: 400 });
  }
  const itemsOk = completerStock(items, index);
  items.splice(0, items.length, ...itemsOk);
  const total = Math.round(items.reduce((s, it) => s + it.qty * it.price, 0) * 100) / 100;

  const data = {
    type,
    client: {
      name: String(body.client?.name || "").slice(0, 100),
      email: String(body.client?.email || "").slice(0, 120),
      address: String(body.client?.address || "").slice(0, 300),
    },
    items,
    total,
    note: String(body.note || "").slice(0, 500),
    // « Complète la commande n° … » (18/11/2026) : une fois payé, ce devis se range sous cette commande.
    ...(nettoyerRef(body.commandeLiee) ? { commandeLiee: nettoyerRef(body.commandeLiee) } : {}),
    ...(type === "devis" && body.sansCodePromo === true ? { sansCodePromo: true } : {}),
    ...(rajout ? { rajout: true } : {}),
    ...(portSeul ? { portSeul: true, sansCodePromo: true } : {}),
    ...(!rajout && nettoyerQte(body.qte) && items.some((it) => it.suit) ? { qte: nettoyerQte(body.qte) } : {}),
  };
  const created = await createQuote(data);
  if (!created) return Response.json({ error: "Connexion à la base requise (Firebase)." }, { status: 500 });
  return Response.json({ ok: true, ...created });
}
