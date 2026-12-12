import Stripe from "stripe";
import { lireStockMeta, texteStock } from "@/lib/stockMeta";
import { texteAvecDecor } from "@/lib/decorTexte";
import { langueActive, langueDe, ecritureLangue, languesDeLaCommande, nomsLangues, textesEnLangue } from "@/lib/traductionGravure";
import { liensFichierGravure } from "@/components/admin/FichierGravure";
import { decrementMany, recordCodeUsage, recordCommission, getSettings, creditCagnotte, debitCagnotte, getPromoCodes, logOrderEmail, ensureReferralCode, setPromoCode, addScheduledEmail, hasAutoSent, markAutoSent, logComm } from "@/lib/stock";
import { sendClientMail, brandedMessage, boutonRepondre } from "@/lib/clientMail";
import { genCodeCadeau, texteEmailDestinataire, texteEmailAcheteur, CARTE_VALIDITE_JOURS } from "@/lib/carteCadeau";
import { rattacherCommande } from "@/lib/commandeLieeServeur";
import { recordSiteOrder, claimSiteOrder, updateQuoteStatus, getQuote, getOrderSpec, deleteOrderSpec, findSiteOrderByPaymentIntent, updateSiteOrder, getSiteOrders } from "@/lib/firebase";
import { vacationActive, vacationMessage, vacationGiftMessage, cadeauColisActif } from "@/lib/vacation";
import { cadeauPromisPour } from "@/lib/cadeauPromis";
import { eclaterParVerre } from "@/lib/orderSpec";
import { oubliesAtelier } from "@/lib/controleAtelier";
import { controleDatesCommande, lignesAlerteImage } from "@/lib/lectureImage";
import { getProductBySlug } from "@/lib/products";
import { verifierEmailCommande } from "@/lib/emailTypoServeur";
import { lignesGravure, policeDeGravure } from "@/lib/engravingSheet";
import { detailVariante, photoCommandee } from "@/lib/detailProduit";
import { envoyerAlerteAdmin } from "@/lib/pushAdmin";
import { LOGO_URL } from "@/lib/photosLocales";
import { paysDeLaCommande } from "@/lib/paysLivraison";
import { pasUnNomDePersonne, nomManquant, texteNomManquant } from "@/lib/nomLivraison";
import { lireProvenanceCompacte } from "@/lib/provenance";
import { PRIO, prioPourCommande, jourTexte as prioJourTexte, transporteurPrio } from "@/lib/prioritaire";

// Webhook Stripe : reçoit l'événement "paiement réussi" et envoie à la
// boutique un e-mail récapitulatif (produits + perso + adresse de livraison).
//
// Variables d'environnement nécessaires :
//   STRIPE_SECRET_KEY     -> clé secrète Stripe
//   STRIPE_WEBHOOK_SECRET -> secret de signature du webhook (whsec_...)
//   RESEND_API_KEY        -> clé Resend (envoi e-mail)
//   CONTACT_EMAIL         -> ton adresse qui reçoit les récaps
//   CONTACT_FROM          -> expéditeur (onboarding@resend.dev en test)

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function euro(cents, currency = "eur") {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format((cents || 0) / 100);
}

function formatAddress(details) {
  if (!details) return "—";
  const a = details.address || {};
  return [
    details.name,
    a.line1,
    a.line2,
    `${a.postal_code || ""} ${a.city || ""}`.trim(),
    a.country,
  ]
    .filter(Boolean)
    .join("\n");
}

// =============================================================================
// Marque & mise en page des e-mails (or & crème — identité Niv Création)
// -----------------------------------------------------------------------------
// LOGO_URL : laisser vide tant que le logo n'est pas hébergé (en-tête typographique
// élégant en repli). Le logo est servi par le site (/logo-niv-creation.jpg) ; pour en changer,
// ou définir la variable d'environnement LOGO_URL.
// =============================================================================
const BRAND = {
  gold: "#a98935",
  cream: "#faf6ee",
  ink: "#2b2620",
  logoUrl: LOGO_URL,
  siteUrl: ((process.env.NEXT_PUBLIC_SITE_URL || "https://nivcreation.fr").trim().replace(/\/$/, "")),
  siteLabel: "nivcreation.fr",
  contact: process.env.CONTACT_EMAIL || "contact.nivcreation@gmail.com",
  instagram: (process.env.INSTAGRAM_URL || "https://instagram.com/nivcreation").trim(),
};

function brandHeader() {
  if (BRAND.logoUrl) {
    // Logo en bannière pleine largeur (son propre fond crème devient l'en-tête).
    return `<img src="${BRAND.logoUrl}" alt="Niv Création — Atelier de personnalisation" style="display:block;width:100%;max-width:600px;height:auto;border:0;">`;
  }
  // Repli typographique (sans image) — élégant et lisible partout.
  return `<div style="text-align:center;">
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:38px;line-height:1;color:${BRAND.gold};font-weight:bold;letter-spacing:1px;">NiV</div>
      <div style="font-family:Georgia,serif;font-size:17px;letter-spacing:7px;color:${BRAND.gold};margin-top:6px;">CRÉATION</div>
      <div style="font-size:10px;letter-spacing:3px;color:#bdab86;margin-top:8px;">ATELIER DE PERSONNALISATION</div>
    </div>`;
}

// Enveloppe une zone de contenu HTML dans la mise en page de marque complète.
function emailLayout({ heading, bodyHtml }) {
  return `
  <div style="background:#f1e9da;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:${BRAND.ink};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #ece3d2;">
        <tr><td style="background:${BRAND.cream};padding:${BRAND.logoUrl ? "0" : "30px 24px"};border-bottom:3px solid #dcc88f;">${brandHeader()}</td></tr>
        <tr><td style="padding:30px 30px 6px;">
          <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:23px;color:${BRAND.gold};">${heading}</h1>
        </td></tr>
        <tr><td style="padding:0 30px 26px;font-size:15px;line-height:1.55;">${bodyHtml}</td></tr>
        <tr><td style="background:${BRAND.ink};padding:24px;text-align:center;color:#e9dfca;font-size:12px;line-height:1.7;">
          <div style="font-family:Georgia,serif;color:#dcc88f;font-size:16px;letter-spacing:3px;margin-bottom:10px;">NiV CRÉATION</div>
          <a href="${BRAND.siteUrl}" style="color:#e9dfca;text-decoration:none;">${BRAND.siteLabel}</a>
          &nbsp;·&nbsp;
          <a href="mailto:${BRAND.contact}" style="color:#e9dfca;text-decoration:none;">${BRAND.contact}</a>
          &nbsp;·&nbsp;
          <a href="${BRAND.instagram}" style="color:#e9dfca;text-decoration:none;">Instagram</a>
          <div style="margin-top:12px;color:#bdab86;letter-spacing:1px;">✦ Personnalisé en France · Gravure &amp; découpe laser ✦</div>
        </td></tr>
      </table>
      <div style="color:#bdab86;font-size:11px;margin-top:14px;">© Niv Création — Atelier de personnalisation</div>
    </td></tr></table>
  </div>`;
}

async function sendEmail({ to, subject, html, replyTo }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM || "Niv Création <onboarding@resend.dev>";
  if (!apiKey) {
    console.warn("RESEND_API_KEY manquant : e-mail non envoyé.");
    return;
  }
  if (!to) return;
  const payload = { from, to: [to], subject, html };
  if (replyTo) payload.reply_to = replyTo;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) console.error("Resend erreur:", await res.text());
}

export async function POST(req) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !webhookSecret) {
    return Response.json({ error: "Webhook non configuré." }, { status: 500 });
  }

  const stripe = new Stripe(secret);
  const body = await req.text(); // corps brut requis pour vérifier la signature
  const sig = req.headers.get("stripe-signature");

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error("Signature webhook invalide:", err.message);
    return Response.json({ error: "Signature invalide." }, { status: 400 });
  }

  // Panier abandonné : la session a expiré sans paiement → e-mail de relance
  // avec le lien de reprise Stripe (si la cliente avait saisi son e-mail).
  if (event.type === "checkout.session.expired") {
    try {
      const s = event.data.object || {};
      const to = (s.customer_details?.email || s.customer_email || "").trim();
      const url = s.after_expiration?.recovery?.url || "";
      // Audit 08/12/2026 : la relance partait même si la cliente avait commandé entre-temps (2e session).
      let aCommande = false;
      if (to && url) {
        try {
          const depuis = (Number(s.created) || 0) * 1000;
          aCommande = ((await getSiteOrders(200)) || []).some((o) => String(o.customerEmail || "").toLowerCase() === to.toLowerCase() && +new Date(o.createdAt || 0) >= depuis - 60000);
        } catch { /* dans le doute, pas de relance */ aCommande = true; }
      }
      if (to && url && !aCommande && process.env.RESEND_API_KEY) {
        const html = emailLayout({
          heading: "Votre panier vous attend",
          bodyHtml: `
            <p style="margin:0 0 12px;">Bonjour,</p>
            <p style="margin:0 0 14px;">Vous étiez sur le point de commander une création personnalisée chez <strong>Niv Création</strong>, mais votre commande n'a pas été finalisée.</p>
            <p style="margin:0 0 14px;">Bonne nouvelle : votre panier est toujours là. Vous pouvez reprendre exactement là où vous en étiez :</p>
            <p style="margin:0 0 20px;text-align:center;">
              <a href="${url}" style="display:inline-block;background:${BRAND.gold};color:#fff;text-decoration:none;padding:12px 26px;border-radius:8px;font-weight:bold;">Reprendre ma commande</a>
            </p>
            <p style="margin:0;color:#7a7268;">Une question, une hésitation sur la gravure ? Répondez simplement à cet e-mail, nous serons ravies de vous aider.<br>L'atelier Niv Création</p>`,
        });
        await sendEmail({ to, subject: "Votre panier vous attend ✦ Niv Création", html, replyTo: BRAND.contact });
      }
    } catch (e) {
      console.error("Relance panier abandonné:", e.message);
    }
    return Response.json({ received: true });
  }

  // ⚠️ LITIGE (15/11/2026, maquette Niv Admin) : une contestation de paiement (carte ou PayPal via Stripe) ouverte,
  // mise à jour ou close. Rangée sur la commande (order.litige), alerte sur le téléphone (même la nuit) et
  // e-mail au gérant avec la date limite pour répondre. À cocher dans Stripe → Webhooks :
  // charge.dispute.created, charge.dispute.updated, charge.dispute.closed.
  if (/^charge\.dispute\./.test(event.type)) {
    try {
      const dp = event.data.object || {};
      const pi = String(dp.payment_intent || "");
      const order = pi ? await findSiteOrderByPaymentIntent(pi) : null;
      const montant = ((dp.amount || 0) / 100).toLocaleString("fr-FR", { style: "currency", currency: (dp.currency || "eur").toUpperCase() });
      const due = dp.evidence_details?.due_by ? new Date(dp.evidence_details.due_by * 1000) : null;
      const dueTxt = due ? due.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Paris" }) : "";
      const ref = order?.ref || (pi ? pi.slice(-8).toUpperCase() : "");
      const litige = { id: dp.id, statut: dp.status || "", motif: dp.reason || "", montant: (dp.amount || 0) / 100, avantLe: due ? due.toISOString() : null, maj: new Date().toISOString(), evenement: event.type };
      if (order?.id) await updateSiteOrder(order.id, { litige });
      const ferme = event.type === "charge.dispute.closed";
      const titre = ferme ? `Litige clos (${dp.status === "won" ? "gagné" : dp.status === "lost" ? "perdu" : dp.status}) · #${ref}` : `⚠️ Litige ${event.type === "charge.dispute.created" ? "ouvert" : "mis à jour"} · #${ref}`;
      await envoyerAlerteAdmin({ title: titre, body: `${order?.customerName || "Client"} · ${montant}${dueTxt && !ferme ? ` · répondre avant le ${dueTxt}` : ""} · motif : ${dp.reason || "?"}`, url: order?.ref ? `/gestion/commande/${encodeURIComponent(order.ref)}` : "/gestion/commandes", tag: `litige-${dp.id}`, type: "litige" });
      if (event.type !== "charge.dispute.updated") {
        await sendEmail({
          to: BRAND.contact,
          subject: `${titre} — ${montant}`,
          html: emailLayout({
            heading: ferme ? "Litige clos" : "Un litige vient d'être ouvert",
            bodyHtml: `<p style="margin:0 0 10px;">Commande <strong>#${escapeHtml(ref)}</strong>${order?.customerName ? ` · ${escapeHtml(order.customerName)}` : ""} · <strong>${escapeHtml(montant)}</strong></p>
              <p style="margin:0 0 10px;">Motif donné par la banque : <strong>${escapeHtml(dp.reason || "non précisé")}</strong> · statut : ${escapeHtml(dp.status || "")}</p>
              ${dueTxt && !ferme ? `<p style="margin:0 0 10px;color:#a32a1d;"><strong>Répondre dans Stripe avant le ${escapeHtml(dueTxt)}.</strong></p>` : ""}
              <p style="margin:0;">Dans Gestion, fiche de la commande → Plus d'actions → « Dossier de preuve (litige) » : le PDF à joindre (photos du colis, suivi, échanges).</p>`,
          }),
        });
      }
    } catch (e) { console.error("Litige Stripe:", e.message); }
    return Response.json({ received: true });
  }

  if (event.type !== "checkout.session.completed") {
    return Response.json({ received: true });
  }

  // ==========================================================================
  // CARTE CADEAU (19/09/2026) : une session `metadata.giftcard` n'est PAS une
  // commande de la boutique — pas de colis, pas de stock, pas de fiche dans
  // Gestion → Commandes. On crée le code POUR DE VRAI (kind:"cadeau", solde =
  // montant, verrouillé sur l'adresse du destinataire, 1 an), puis l'e-mail
  // part — tout de suite, ou par les envois programmés du site à la date
  // choisie. Anti-doublon : marqueur par session (Stripe peut livrer 2×).
  // ==========================================================================
  if (event.data.object?.metadata?.giftcard === "1") {
    const session = event.data.object;
    try {
      if (await hasAutoSent("carteCadeau", session.id)) {
        return Response.json({ received: true, duplicate: true });
      }
      await markAutoSent("carteCadeau", session.id);

      const md = session.metadata || {};
      const montant = Math.max(0, Number(md.giftMontant) || 0);
      const destEmail = String(md.giftDestEmail || "").trim().toLowerCase();
      const destName = String(md.giftDestName || "").trim();
      const message = String(md.giftMessage || "").trim();
      const sendAt = Number(md.giftSendAt) || 0;
      if (!montant || !destEmail) return Response.json({ received: true, giftcard: "incomplet" });

      // 1) Le code, créé AVANT toute promesse envoyée (règle de la boutique).
      const codes = await getPromoCodes();
      const code = genCodeCadeau(codes);
      await setPromoCode(code, {
        type: "fixed", value: montant, kind: "cadeau",
        email: destEmail,      // réservé à l'adresse du destinataire
        reusable: true,        // en plusieurs fois, jusqu'à épuisement du solde
        days: CARTE_VALIDITE_JOURS,
      });

      // 2) L'e-mail au destinataire — maintenant, ou programmé à la date choisie.
      const sujetDest = destName ? `${destName}, un cadeau vous attend` : "Un cadeau vous attend";
      const corpsDest = texteEmailDestinataire({ destName, montant, message, code, siteUrl: BRAND.siteUrl });
      let livraison = "envoyee";
      if (sendAt > Date.now() + 60000) {
        await addScheduledEmail({ to: destEmail, name: destName, subject: sujetDest, body: corpsDest, sendAt, source: "carte-cadeau" });
        livraison = "programmee";
      } else {
        const btn = await boutonRepondre({ email: destEmail, name: destName, subject: sujetDest, excerpt: corpsDest.slice(0, 240) });
        const r = await sendClientMail({ to: destEmail, subject: sujetDest, html: brandedMessage(sujetDest, corpsDest, btn), bcc: "" });
        if (r?.ok) { try { await logComm({ email: destEmail, name: destName, from: "nous", text: corpsDest, subject: sujetDest, via: r.via || "site" }); } catch { /* ignore */ } }
      }

      // 3) Confirmation à l'acheteuse + info au gérant (jamais bloquant).
      const buyerEmail = (session.customer_details?.email || "").trim();
      const dateEnvoi = sendAt ? new Date(sendAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" }) : "";
      if (buyerEmail) {
        try {
          const sujetA = "Votre carte cadeau Niv Création est prête";
          const corpsA = texteEmailAcheteur({ destName, destEmail, montant, envoyeeMaintenant: livraison === "envoyee", dateEnvoi });
          await sendClientMail({ to: buyerEmail, subject: sujetA, html: brandedMessage(sujetA, corpsA), bcc: "" });
        } catch { /* ignore */ }
      }
      try {
        await sendClientMail({
          to: BRAND.contact,
          subject: `Carte cadeau vendue — ${montant} €`,
          html: brandedMessage(`Carte cadeau vendue — ${montant} €`,
            `Acheteuse : ${buyerEmail || "?"}\nDestinataire : ${destName ? `${destName} · ` : ""}${destEmail}\nCode : ${code} (solde ${montant} €, valable 1 an)\nEnvoi : ${livraison === "programmee" ? `programmé le ${dateEnvoi}` : "parti tout de suite"}`),
          bcc: "",
        });
      } catch { /* ignore */ }

      return Response.json({ received: true, giftcard: livraison });
    } catch (e) {
      console.error("Carte cadeau — webhook:", e.message);
      return Response.json({ received: true, giftcardError: e.message });
    }
  }

  // ANTI-DOUBLON RÉEL, ATOMIQUE — AVANT TOUT ENVOI D'E-MAIL (01/09/2026) :
  // si Stripe renvoie deux fois le même événement (quasi simultanément), une
  // seule des deux requêtes obtient la réservation ; l'autre s'arrête ici,
  // AVANT d'assembler ou d'envoyer quoi que ce soit au client. Voir le
  // commentaire de claimSiteOrder() dans lib/firebase.js pour le pourquoi.
  const sid = event.data.object?.id;
  const claimedDocId = sid ? await claimSiteOrder(sid) : null;
  if (sid && !claimedDocId) {
    return Response.json({ received: true, duplicate: true });
  }

  // Si c'est le paiement d'un devis (commande sur mesure), on le marque "payé"
  // ET on récupère la demande du client pour la JOINDRE à la commande.
  let quote = null;
  try {
    const quoteId = event.data.object?.metadata?.quoteId;
    if (quoteId) {
      quote = await getQuote(quoteId);
      await updateQuoteStatus(quoteId, "paye");
    }
  } catch (e) {
    console.error("MAJ statut devis:", e.message);
  }

  // Décrémente le stock des variantes achetées (si suivi).
  try {
    const pairs = lireStockMeta(event.data.object?.metadata); // [[variantId, qty], ...] sur une ou plusieurs clés
    if (pairs.length) await decrementMany(pairs.map(([variantId, qty]) => ({ variantId, qty })));
  } catch (e) {
    console.error("Décrément stock impossible:", e.message);
  }

  // Enregistre l'utilisation du code promo (une seule fois par IP / e-mail).
  try {
    const obj = event.data.object || {};
    const md = obj.metadata || {};
    if (md.promoCode) {
      await recordCodeUsage(md.promoCode, {
        ip: md.clientIp || "",
        email: obj.customer_details?.email || "",
      });
      // E-mail saisi au panier pour obtenir la remise : on l'enregistre aussi,
      // sinon il suffirait d'en indiquer un autre au paiement pour réutiliser
      // un code à usage unique.
      if (md.promoEmail && md.promoEmail !== (obj.customer_details?.email || "").toLowerCase()) {
        await recordCodeUsage(md.promoCode, { email: md.promoEmail });
      }
      // Commission ambassadeur : ventes = total payé − livraison (en euros).
      const shipping = obj.shipping_cost?.amount_total ?? 0;
      const sales = Math.max(0, ((obj.amount_total ?? 0) - shipping) / 100);
      await recordCommission(md.promoCode, sales);
      // 2e code cumulé (code « gravure offerte » + un autre code, 19/10/2026) :
      // son utilisation est enregistrée de la même façon (une fois par personne).
      if (md.promoCode2) {
        await recordCodeUsage(md.promoCode2, { ip: md.clientIp || "", email: obj.customer_details?.email || "" });
        if (md.promoEmail && md.promoEmail !== (obj.customer_details?.email || "").toLowerCase()) {
          await recordCodeUsage(md.promoCode2, { email: md.promoEmail });
        }
      }
      // CARTE CADEAU : on débite le solde du montant réellement déduit. À 0,
      // le code ne vaut plus rien (promo-validate et checkout le refusent).
      if (md.giftUsed) {
        const codesG = await getPromoCodes();
        const cg = codesG[String(md.promoCode).trim().toUpperCase()];
        if (cg && cg.kind === "cadeau") {
          const reste = Math.max(0, Math.round((Number(cg.value) - Number(md.giftUsed)) * 100) / 100);
          await setPromoCode(md.promoCode, { type: "fixed", value: reste, kind: "cadeau", email: cg.email, reusable: reste > 0 });
        }
      }
    }
  } catch (e) {
    console.error("Enregistrement code promo:", e.message);
  }

  // Audit du 08/12/2026 : la réservation est prise avant, l'enregistrement arrive bien plus bas. Si une erreur tombait
  // entre les deux (panne d'e-mail, réglage inattendu), Stripe recevait « 200 » et la commande PAYÉE n'existait pas
  // dans Gestion. On note si l'enregistrement a eu lieu ; sinon le bloc d'erreur écrit une commande de secours.
  let commandeEnregistree = false;
  try {
    const session = await stripe.checkout.sessions.retrieve(event.data.object.id, {
      expand: ["line_items.data.price.product", "shipping_cost.shipping_rate"],
    });

    const customer = { ...(session.customer_details || {}) };
    // Adresse mal tapée au paiement (16/10/2026, « gmail.comn ») : si le domaine ne reçoit aucun e-mail et
    // ressemble à un fournisseur courant, on corrige (confirmation, commande, espace client) ; sinon alerte.
    let emailVerif = { corrigeeDe: "", alerte: "" };
    try {
      emailVerif = await verifierEmailCommande(customer.email || "");
      if (emailVerif.corrigeeDe) customer.email = emailVerif.email;
    } catch { /* jamais bloquant */ }
    const shipping =
      session.shipping_details || session.collected_information?.shipping_details || null;
    const currency = session.currency || "eur";

    // Nom de la personne qui a payé (10/11/2026, commande 07UNS8IG : adresse tapée dans le champ « nom »,
    // aucun nom nulle part alors que PayPal le connaissait). Relevé SEULEMENT si le nom manque ou ressemble
    // à une adresse : PayPal = nom du compte ; carte = nom du titulaire. Jamais bloquant.
    let payeurNom = "", payeurSource = "";
    try {
      const nomEcrit = String(shipping?.name || customer.name || "").trim();
      if ((!nomEcrit || pasUnNomDePersonne(nomEcrit)) && session.payment_intent) {
        const pi = await stripe.paymentIntents.retrieve(String(session.payment_intent), { expand: ["latest_charge"] });
        const ch = pi?.latest_charge && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
        const pp = String(ch?.payment_method_details?.paypal?.payer_name || "").trim();
        const titulaire = String(ch?.billing_details?.name || "").trim();
        if (pp && !pasUnNomDePersonne(pp)) { payeurNom = pp; payeurSource = "PayPal"; }
        else if (titulaire && !pasUnNomDePersonne(titulaire)) { payeurNom = titulaire; payeurSource = "titulaire de la carte"; }
      }
    } catch { /* jamais bloquant */ }
    const nomAVerifier = nomManquant({ shippingName: shipping?.name || "", customerName: customer.name || "", quoteClientName: quote?.client?.name || "", payeurNom, payeurSource });

    const lines = (session.line_items?.data || [])
      .map((li) => {
        const name = li.price?.product?.name || li.description || "Article";
        const details = li.price?.product?.description || "";
        // Photo du produit : permet de reconnaître la commande d'un coup d'œil
        // depuis le téléphone, sans ouvrir la gestion.
        const photo = (li.price?.product?.images || [])[0] || "";
        // Couleur / modèle commandé : c'est toujours le 1er élément des détails
        // (le titre de la variante). On le met en évidence pour ne pas graver la
        // mauvaise version, et on ne le répète pas dans la ligne de détails.
        const premier = details.split(" — ")[0].trim();
        const couleur = premier && !premier.startsWith("Personnalisation") && !premier.startsWith("Emballage") ? premier : "";
        const reste = couleur && details.startsWith(couleur) ? details.slice(couleur.length).replace(/^\s*—\s*/, "") : details;
        // Bijou à plusieurs couleurs sans photo pour celle commandée : pas de photo trompeuse, un avertissement rouge (27/11/2026).
        let autreCouleur = false;
        try { autreCouleur = Boolean(couleur && photoCommandee(null, li.price?.product?.metadata?.slug, couleur).autreCouleur); } catch {}
        const photoHtml = photo && !autreCouleur
          ? `<img src="${escapeHtml(photo)}" alt="" width="54" height="54" style="width:54px;height:54px;object-fit:cover;border-radius:8px;border:1px solid #e7d3a1;display:block;">`
          : "";
        // Entre deux repères : gardé dans l'e-mail de l'atelier, retiré de la confirmation de la cliente.
        const alerteCouleur = autreCouleur ? `<!--atelier--><br><span style="color:#b32b2b;font-size:12px;font-weight:bold;">⚠️ Pas de photo pour cette couleur : prendre « ${escapeHtml(couleur)} ».</span><!--/atelier-->` : "";
        // La cellule photo est TOUJOURS présente (vide si pas de photo), sinon
        // les colonnes du tableau se décalent par rapport à l'en-tête.
        return `<tr>
          <td style="padding:8px 0 8px 8px;border-bottom:1px solid #eee;width:62px;">${photoHtml}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;">
            <strong>${escapeHtml(name)}</strong>${couleur ? ` <span style="display:inline-block;padding:1px 9px;border-radius:999px;background:#f7ecd4;border:1px solid #e0c88a;color:#8a6d1f;font-size:12px;font-weight:bold;">${escapeHtml(couleur)}</span>` : ""}${alerteCouleur}<br>
            <span style="color:#666;font-size:13px;">${escapeHtml(reste)}</span>
          </td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${Number(li.price?.product?.metadata?.qte) || li.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;">${euro(li.amount_total, currency)}</td>
        </tr>`;
      })
      .join("");

    // 🚀 Fabrication prioritaire (02/12/2026, CGV 5 bis) : type + jour promis au panier (metadata posées par api/checkout).
    const prioType = Object.prototype.hasOwnProperty.call(PRIO, String(session.metadata?.prioritaire || "")) ? String(session.metadata.prioritaire) : "";
    let prioInfo = null;
    if (prioType) {
      prioInfo = prioPourCommande(prioType, (Number(session.created) || Date.now() / 1000) * 1000);
      const jPromis = Number(session.metadata?.prioJour);
      if (jPromis > 0) { prioInfo.jour = jPromis; prioInfo.jourTexte = prioJourTexte(jPromis); }
    }
    const prioPrix = prioType ? `${PRIO[prioType].prix.toFixed(2).replace(".", ",")} €` : "";

    // Choix « lancement de la fabrication » (à part, pas une personnalisation). Option 🚀 = fabrication immédiate d'office.
    const immediateStart = Boolean(prioType) ||
      (session.custom_fields || []).find((f) => f.key === "fabrication")?.dropdown?.value === "immediate";

    const customFields = (session.custom_fields || [])
      // Cases libres de gravure (« Précisions de personnalisation »,
      // « Message ou date à graver ») : RETIRÉES partout le 24/09/2026, même si
      // une ancienne session Stripe en contient encore.
      .filter((f) => !["fabrication", "personnalisation", "message_cadeau"].includes(f.key))
      .map((f) => {
        const val = f.text?.value || f.dropdown?.value || f.numeric?.value || "";
        if (!val) return "";
        const label = f.label?.custom || f.key;
        return `<p style="margin:4px 0;"><strong>${escapeHtml(label)} :</strong> ${escapeHtml(val)}</p>`;
      })
      .join("");

    const shippingRateName = session.shipping_cost?.shipping_rate?.display_name || "—";
    // 🚀 Heure de fermeture du transporteur choisi (18 h La Poste, 19 h Mondial Relay) pour le bandeau et la notification.
    const prioTransp = transporteurPrio({ shippingMethod: shippingRateName, relaisPoint: session.metadata?.relaisPoint || "" });
    const shippingAmount = session.shipping_cost?.amount_total ?? 0;
    const orderRef = (session.payment_intent || session.id || "").toString().slice(-8).toUpperCase();

    const sectionTitle = (t) =>
      `<h3 style="font-family:Georgia,serif;font-weight:normal;font-size:15px;color:${BRAND.gold};border-bottom:1px solid #ece3d2;padding-bottom:6px;margin:22px 0 10px;">${t}</h3>`;

    // Fiche atelier : réglages détaillés enregistrés à la création du paiement.
    // Récupérés ici pour les JOINDRE à l'e-mail (photo du client + récap des réglages).
    let orderSpec = null;
    try { orderSpec = await getOrderSpec(session.id); } catch { /* ignore */ }

    // Met une URL d'image en absolu (pour qu'elle s'affiche dans l'e-mail).
    const absUrl = (u) => {
      if (!u || typeof u !== "string") return "";
      if (u.startsWith("http") || u.startsWith("data:")) return u;
      if (u.startsWith("/")) return BRAND.siteUrl + u;
      return "";
    };

    // Section « Personnalisation » : pour chaque article personnalisé, la photo
    // envoyée par le client (si présente) + le récap exact de ses réglages.
    const specItems = Array.isArray(orderSpec) ? orderSpec.filter(Boolean) : (orderSpec ? [orderSpec] : []);
    const imgTag = (u, alt) => {
      const a = absUrl(u);
      return a.startsWith("http") ? `<img src="${a}" alt="${alt}" style="display:inline-block;max-width:230px;width:100%;border-radius:8px;border:1px solid #ddd;margin:0 8px 10px 0;vertical-align:top;">` : "";
    };
    const emplacementDe = (it) => (it.emplacement === "fond" ? "Au fond du verre"
      : it.deuxEmplacement ? "Face avant + fond du verre" : "Face avant");
    // Lot « chacun différent » : un encart PAR VERRE (sa photo, ses textes) —
    // jamais une seule photo pour quatre gravures (incident #1LTYHZ6D, 30/09/2026).
    const blocVerre = (v) => {
      let lignes = [];
      try { lignes = lignesGravure(v); } catch { lignes = []; }
      const rows = lignes.map((l) =>
        `<tr><td style="border:1px solid #d9cdb4;padding:4px 8px;font-weight:bold;width:40%;">${escapeHtml(l.face)}</td><td style="border:1px solid #d9cdb4;padding:4px 8px;${l.police ? "" : "font-size:16px;"}">${escapeHtml(l.texte)}</td></tr>`).join("");
      return `
        <div style="border:1px solid #c9a24b;border-radius:8px;margin:0 0 10px;background:#fff;overflow:hidden;">
          <p style="margin:0;padding:5px 10px;background:#fbf3e6;border-bottom:1px solid #e7d3a1;font-weight:bold;color:#8a6d1f;">Verre ${v.verre} / ${v.verres}</p>
          <div style="padding:8px 10px;">
            ${imgTag(v.photoSrc, `Photo du verre ${v.verre}`)}
            <p style="margin:0 0 4px;"><strong>Emplacement :</strong> ${escapeHtml(emplacementDe(v))}</p>
            ${langueHtml(v)}
            ${rows ? `<table style="border-collapse:collapse;width:100%;font-size:14px;">${rows}</table>` : `<p style="margin:0;color:#7a7268;">${v.photoSrc ? "Photo / logo seul, sans texte" : "Sans gravure"}</p>`}
          </div>
        </div>`;
    };
    // Lignes du texte telles que l'aperçu 3D les a montrées (03/11/2026, 0QEIXDI5 : « Axandre / Maxim »).
    const dispositionHtml = (it) => {
      const al = it.apercuLignes;
      if (!al || typeof al !== "object") return "";
      const faces = Object.entries(al).filter(([, l]) => Array.isArray(l) && l.length > 1);
      if (!faces.length) return "";
      const rows = faces.map(([k, l]) => `<tr><td style="border:1px solid #d9cdb4;padding:4px 8px;font-weight:bold;width:30%;">${escapeHtml(k)}</td><td style="border:1px solid #d9cdb4;padding:4px 8px;font-size:16px;font-weight:bold;">${l.map((x) => escapeHtml(x)).join("<br>")}</td></tr>`).join("");
      return `<p style="margin:8px 0 4px;color:#8a6d1f;font-weight:bold;">📐 Disposition vue par la cliente sur l'aperçu (ligne par ligne, centré)</p><table style="border-collapse:collapse;width:100%;font-size:14px;">${rows}</table>`;
    };
    // Texte dans une autre langue (07/11/2026) : langue, texte tapé, texte gravé, contrôle + fichier à graver.
    const langueHtml = (it) => {
      const f = it?.fields || {};
      const textes = textesEnLangue(f).filter((t) => t.grave);
      if (!textes.length) return "";
      const liens = liensFichierGravure({ ...it, orderRef: typeof orderRef === "string" ? orderRef : "" });
      const plusieurs = textes.length > 1;
      return `<div style="margin:0 0 8px;padding:8px 10px;background:#fdecec;border:2px solid #d64545;border-radius:8px;">
        <p style="margin:0 0 4px;color:#b32b2b;font-weight:bold;">🌐 Gravure en ${escapeHtml(langueDe(f.langue).nom.toLowerCase())} — ${f.direct === "oui" ? "texte fourni par la cliente dans sa langue" : "traduction automatique relue et validée par la cliente (case cochée) : à relire avant de graver"}</p>
        ${textes.map((t) => `
        ${f.direct !== "oui" && t.source ? `<p style="margin:0 0 4px;"><strong>Texte tapé${plusieurs ? ` (${escapeHtml(t.cle)})` : ""} :</strong> ${escapeHtml(t.source)}</p>` : ""}
        <p style="margin:0 0 4px;"><strong>Texte à graver${plusieurs ? ` (${escapeHtml(t.cle)})` : ""} :</strong> <span dir="auto" style="font-size:18px;">${escapeHtml(texteAvecDecor(t.cle, f[t.cle], f) || t.grave)}</span></p>`).join("")}
        ${liens.map((lien) => `<p style="margin:0;"><a href="${BRAND.siteUrl}${lien.href}" style="color:${BRAND.gold};font-weight:bold;">⬇ ${escapeHtml(lien.nom)}</a> (lettres en tracés, prêt pour le laser)</p>`).join("")}
      </div>`;
    };
    const persoBlocks = specItems.map((it) => {
      // Variante EXACTE (taille du verre à vin comprise) — 13/10/2026.
      let varTxt = it.variantTitle || "";
      try { varTxt = detailVariante({ stock: texteStock(session?.metadata) }, it.slug, { variantId: it.variantId, variantTitle: it.variantTitle }).texte || varTxt; } catch { /* titre brut */ }
      const titre = `<p style="margin:0 0 8px;font-weight:bold;">${escapeHtml(it.name || "Article")}${varTxt ? ` — ${escapeHtml(varTxt)}` : ""}</p>`;
      const verres = eclaterParVerre(it);
      if (verres.length > 1) {
        return `
        <div style="border:1px solid #ece3d2;border-radius:10px;padding:12px;margin:0 0 12px;background:${BRAND.cream};">
          ${titre}
          <p style="margin:0 0 10px;padding:8px 10px;background:#fdecec;border:2px solid #d64545;border-radius:8px;color:#b32b2b;font-weight:bold;">⚠️ Lot de ${verres.length} verres, CHACUN DIFFÉRENT — ${verres.length} photos et ${verres.length} textes à graver, un par verre.</p>
          ${verres.map(blocVerre).join("")}
        </div>`;
      }
      const recap = (it.personalization || "").trim();
      // Police TOUJOURS écrite dès qu'il y a un texte (Playfair si la cliente n'a rien changé).
      let pol = null;
      try { pol = policeDeGravure(it); } catch { pol = null; }
      // Visuel exact préparé par le client (capture) ; sinon la photo brute envoyée.
      const visuals = [it.previewImage || it.apercu3dImage, it.previewImageFond].filter(Boolean);
      const imagesHtml = visuals.length
        ? visuals.map((u, i) => imgTag(u, i === 0 ? "Gravure face — placée par le client" : "Gravure fond — placée par le client")).join("")
        : imgTag(it.photoSrc, "Photo / logo envoyé par le client");
      return `
        <div style="border:1px solid #ece3d2;border-radius:10px;padding:12px;margin:0 0 12px;background:${BRAND.cream};">
          ${titre}
          ${imagesHtml}
          <p style="margin:0 0 4px;"><strong>Emplacement :</strong> ${escapeHtml(emplacementDe(it))}</p>
          ${langueHtml(it)}
          ${pol && !(langueActive(it.fields || {}) && ecritureLangue(it.fields || {})) ? `<p style="margin:0 0 4px;"><strong>Police :</strong> ${escapeHtml(pol.label)}${pol.defaut ? " (police proposée, non changée par la cliente)" : ""}</p>` : ""}
          ${recap ? `<p style="margin:0;white-space:pre-line;">${escapeHtml(recap)}</p>` : ""}
          ${dispositionHtml(it)}
        </div>`;
    }).join("");
    const persoSection = persoBlocks
      ? `${sectionTitle("Personnalisation — réglages du client")}${persoBlocks}<p style="color:#998;font-size:12px;margin:0 0 6px;">Page complète + fichiers à graver (SVG/PDF) : <a href="${BRAND.siteUrl}/gestion/atelier" style="color:${BRAND.gold};">gestion/atelier</a>.</p>`
      : "";

    // Commande sur mesure (issue d'un devis) : on met la demande du client EN HAUT,
    // c'est ce que la gérante doit fabriquer.
    const demandeText = (quote?.note || "").trim();
    const demandeBlock = quote
      ? `<div style="background:#eef6ff;border:1px solid #bcd4ea;padding:14px 16px;border-radius:10px;margin:0 0 16px;">
           <strong style="color:#2b5d8a;">📋 Commande sur mesure${quote.number ? ` (devis ${escapeHtml(quote.number)})` : ""}</strong>
           ${demandeText ? `<p style="margin:8px 0 0;white-space:pre-line;">${escapeHtml(demandeText)}</p>` : `<p style="margin:8px 0 0;color:#7a7268;">Voir le détail des articles ci-dessous.</p>`}
         </div>`
      : "";

    // ⚠️ GESTE PROMIS À CE CLIENT (réglage settings.clientNotes, ex. gravure
    // offerte à Nina B. suite au contretemps du 29/08). Détection AUTOMATIQUE
    // par adresse e-mail : impossible d'oublier, l'alerte est dans l'e-mail de
    // commande ET sur la fiche commande dans Gestion.
    let alerteInterne = "";
    try {
      const notes = (await getSettings())?.clientNotes || [];
      const em = (customer.email || "").trim().toLowerCase();
      const note = notes.find((n) => n && (n.email || "").trim().toLowerCase() === em);
      if (note?.note) alerteInterne = String(note.note);
    } catch { /* pas bloquant */ }
    const alerteBlock = alerteInterne
      ? `<div style="background:#fdecec;border:2px solid #d64545;padding:14px 16px;border-radius:10px;margin:0 0 16px;">
           <strong style="color:#b32b2b;">⚠️ GESTE PROMIS À CE CLIENT</strong>
           <p style="margin:8px 0 0;white-space:pre-line;">${escapeHtml(alerteInterne)}</p>
         </div>`
      : "";

    // 🎁 Cadeau d'attente (mode délai allongé) : préférence choisie au paiement
    // + rappel DEUX cadeaux dès 80 € (règle gérante, 30/08/2026).
    // Depuis le 01/09/2026 la préférence vient du PANIER (metadata) ; l'ancien
    // champ Stripe est gardé en repli pour les sessions ouvertes avant le changement.
    let choixCadeau = session.metadata?.cadeauChoix
      || (session.custom_fields || []).find((f) => f.key === "cadeau")?.dropdown?.value
      || "";
    // 🎁 CADEAU PROMIS PAR E-MAIL (22/09/2026) : le site ne propose plus de
    // cadeau, mais une cliente à qui l'offre « gravure offerte » a annoncé un
    // cadeau doit le recevoir → commande marquée « surprise » + motif affiché.
    let cadeauPromis = "";
    if (!choixCadeau) {
      try {
        const p = await cadeauPromisPour({ email: customer.email, promoCode: session.metadata?.promoCode2 || session.metadata?.promoCode });
        if (p) { cadeauPromis = p.motif; choixCadeau = "surprise"; }
      } catch { /* jamais bloquant */ }
    }
    const libCadeau = (v) => ({ surprise: "Surprise", femme: "Plutôt femme", homme: "Plutôt homme" }[v] || v);
    const partsCadeau = String(choixCadeau).split("+").filter(Boolean);
    const cadeauLabel = partsCadeau.length === 2
      ? `Cadeau 1 : ${libCadeau(partsCadeau[0])} · Cadeau 2 : ${libCadeau(partsCadeau[1])}`
      : libCadeau(choixCadeau);
    const deuxCadeaux = choixCadeau && ((session.amount_total || 0) / 100 >= 80 || partsCadeau.length === 2);
    const cadeauBlock = choixCadeau
      ? `<div style="background:#fbf3e6;border:2px solid #c9a24b;padding:12px 14px;border-radius:10px;margin:0 0 14px;">
           <strong>${cadeauPromis ? "🎁 CADEAU PROMIS à cette cliente — à glisser dans le colis" : "🎁 Cadeau d'attente à glisser dans le colis"}</strong> — préférence : ${escapeHtml(cadeauLabel)}
           ${cadeauPromis ? `<div style="margin-top:6px;">${escapeHtml(cadeauPromis)}</div>` : ""}
           ${deuxCadeaux ? `<div style="color:#b32b2b;font-weight:bold;margin-top:6px;">🎁🎁 Commande ≥ 80 € → DEUX cadeaux</div>` : ""}
         </div>`
      : "";

    // Contrôle « tout ce que la cliente a choisi est dans l'atelier » (16/10/2026) : si un choix ne
    // s'affiche pas dans le tableau « À graver », on le dit ICI, en rouge, avec sa valeur.
    let oublisBlock = "";
    try {
      const lignesOubli = [];
      for (const sp of specItems) for (const it of eclaterParVerre(sp)) {
        for (const o of oubliesAtelier(it)) {
          lignesOubli.push(`<li><strong>${escapeHtml(it.name || it.slug)}${it.verre ? ` — verre ${it.verre}` : ""} · ${escapeHtml(o.libelle)}</strong> : ${o.photo ? `<a href="${escapeHtml(o.valeur.startsWith("/") ? `${BRAND.siteUrl}${o.valeur}` : o.valeur)}">photo envoyée</a>` : escapeHtml(o.valeur)}</li>`);
        }
      }
      if (lignesOubli.length) {
        oublisBlock = `<div style="background:#fdecec;border:2px solid #d64545;padding:12px 14px;border-radius:10px;margin:0 0 16px;">
           <strong style="color:#b32b2b;">⚠️ Choix de la cliente à vérifier — ils ne s'affichent pas dans le tableau « À graver »</strong>
           <ul style="margin:8px 0 0;padding-left:18px;">${lignesOubli.join("")}</ul>
           <p style="margin:6px 0 0;font-size:12px;">Ils sont aussi affichés en rouge sur la page Atelier. Demande à Claude de ranger ce choix dans le tableau.</p>
         </div>`;
      }
    } catch { /* jamais bloquant */ }

    // Date écrite dans l'image de la cliente (26/10/2026) : l'agent relit chaque photo et compare
    // avec la case cochée. Jamais bloquant (la commande est déjà payée) : alerte au gérant seulement.
    let alertesImage = [];
    try {
      alertesImage = lignesAlerteImage(await controleDatesCommande(specItems, { eclater: eclaterParVerre, getProduct: getProductBySlug }));
    } catch { alertesImage = []; }
    const imageBlock = alertesImage.length
      ? `<div style="background:#fdecec;border:2px solid #d64545;padding:12px 14px;border-radius:10px;margin:0 0 16px;">
           <strong style="color:#b32b2b;">⚠️ Date dans l'image de la cliente — à regarder avant de graver</strong>
           <ul style="margin:8px 0 0;padding-left:18px;">${alertesImage.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
           <p style="margin:6px 0 0;font-size:12px;">La commande est passée normalement. À toi de décider : graver tel quel, ou écrire à la cliente pour le complément.</p>
         </div>`
      : "";

    const paysAlerte = paysDeLaCommande({ shippingAddress: shipping?.address || customer?.address || null });
    const ownerBody = `
        ${prioInfo ? `<div style="background:#c62828;color:#fff;font-weight:bold;font-size:18px;letter-spacing:.02em;border-radius:10px;padding:14px 16px;text-align:center;margin:0 0 16px;box-shadow:inset 0 0 0 3px #ff8a80;">🚀 COMMANDE PRIORITAIRE${prioType === "weekend" ? " WEEK-END" : ""} — payée ${prioPrix}<br><span style="display:block;font-size:15px;margin-top:4px;">À DÉPOSER AVANT : ${escapeHtml(prioInfo.jourTexte)} à ${prioTransp.ferme} h — fermeture ${prioTransp.ferme === 19 ? "du point Mondial Relay" : "de La Poste"}</span></div>` : ""}
        <p style="margin:0 0 16px;">Réf. commande : <strong>${escapeHtml(orderRef)}</strong></p>
        ${imageBlock}
        ${oublisBlock}
        ${nomAVerifier.manquant ? `<div style="background:#fdecec;border:2px solid #d64545;padding:12px 14px;border-radius:10px;margin:0 0 16px;"><strong style="color:#b32b2b;">⚠️ Nom manquant : ${escapeHtml(texteNomManquant(nomAVerifier))}</strong><p style="margin:6px 0 0;">${nomAVerifier.propose ? `Nom proposé pour l'étiquette (${escapeHtml(nomAVerifier.source)}) : <strong>${escapeHtml(nomAVerifier.propose)}</strong> — à confirmer avec la cliente si besoin.` : "Aucun autre nom connu : demande-lui le nom à mettre sur le colis."}</p></div>` : ""}
        ${emailVerif.alerte ? `<div style="background:#fdecec;border:2px solid #d64545;padding:12px 14px;border-radius:10px;margin:0 0 16px;"><strong style="color:#b32b2b;">⚠️ Adresse e-mail de la cliente</strong><p style="margin:6px 0 0;">${escapeHtml(emailVerif.alerte)}</p></div>` : ""}
        ${alerteBlock}
        ${cadeauBlock}
        ${demandeBlock}
        ${immediateStart ? `<p style="background:#fbf3e6;padding:12px 14px;border-radius:10px;border:1px solid #e7d3a1;margin:0 0 14px;"><strong>⚡ Fabrication immédiate demandée</strong> — la cliente a renoncé au délai de 24 h. Tu peux lancer la fabrication tout de suite (commande verrouillée).</p>` : ""}

        ${sectionTitle("Livraison")}
        ${paysAlerte.etranger
          ? `<div style="background:#fdecec;border:2px solid #d64545;padding:12px 14px;border-radius:10px;margin:0 0 10px;"><strong style="color:#b32b2b;font-size:16px;">${paysAlerte.drapeau} À ENVOYER EN ${escapeHtml(paysAlerte.nom.toUpperCase())}</strong><p style="margin:6px 0 0;">Envoi hors de France : affranchir pour l'international, jamais un timbre France.</p></div>`
          : `<p style="margin:0 0 8px;"><strong>Pays :</strong> ${paysAlerte.drapeau} ${escapeHtml(paysAlerte.nom)}</p>`}
        <p style="margin:0 0 8px;"><strong>Méthode :</strong> ${escapeHtml(shippingRateName)} (${euro(shippingAmount, currency)})</p>
        ${session.metadata?.relaisPoint ? `<p style="background:#fbf3e6;padding:12px 14px;border-radius:10px;border:1px solid #e7d3a1;margin:0 0 8px;"><strong>📍 Point relais choisi par le client :</strong><br>${escapeHtml(session.metadata.relaisPoint)}</p>` : ""}
        <p style="background:${BRAND.cream};padding:14px;border-radius:10px;white-space:pre-line;border:1px solid #ece3d2;">
<strong>${session.metadata?.relaisPoint ? "Coordonnées du client (contact) :" : "Adresse de livraison (pour ton étiquette) :"}</strong>
${escapeHtml(formatAddress(shipping) || formatAddress(customer))}</p>

        ${sectionTitle("Client")}
        <p style="margin:0;">
          ${escapeHtml(customer.name || "—")}${payeurNom ? ` <span style="color:#8a6d1f;">(payeur ${escapeHtml(payeurSource)} : ${escapeHtml(payeurNom)})</span>` : ""}<br>
          ✉️ ${escapeHtml(customer.email || "—")}<br>
          📞 ${escapeHtml(customer.phone || "—")}
        </p>

        ${sectionTitle("Articles")}
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr style="text-align:left;color:#998;font-size:12px;">
              <th style="padding:8px;" colspan="2">Produit</th>
              <th style="padding:8px;text-align:center;">Qté</th>
              <th style="padding:8px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${lines}</tbody>
        </table>

        ${persoSection}

        ${customFields ? `${sectionTitle("Personnalisation (champs Stripe)")}${customFields}` : ""}

        <p style="text-align:right;font-size:18px;margin-top:18px;color:${BRAND.gold};">
          <strong>Total payé : ${euro(session.amount_total, currency)}</strong>
        </p>
        <p style="color:#998;font-size:12px;background:#fbf3e6;border-radius:8px;padding:10px;">Pense à demander au client sa photo / son texte de gravure si nécessaire (réponds directement à son e-mail ci-dessus).</p>`;

    const html = emailLayout({ heading: "🛎️ Nouvelle commande", bodyHtml: ownerBody });

    // 1) E-mail récapitulatif pour la boutique (toi).
    const ownerEmail = process.env.CONTACT_EMAIL || "contact.nivcreation@gmail.com";
    await sendEmail({
      to: ownerEmail,
      subject: `${prioInfo ? `🚀 PRIORITAIRE${prioType === "weekend" ? " WEEK-END" : ""} — ` : ""}${alertesImage.length || nomAVerifier.manquant ? "⚠️ " : ""}${nomAVerifier.manquant ? "NOM MANQUANT · " : ""}${nomsLangues(languesDeLaCommande({ spec: specItems })) ? `🌐 ${nomsLangues(languesDeLaCommande({ spec: specItems }))} · ` : ""}${paysAlerte.etranger ? `${paysAlerte.drapeau} ${paysAlerte.nom.toUpperCase()} · ` : ""}🛎️ Commande ${orderRef} — ${customer.name || "Client"} (${euro(session.amount_total, currency)})`,
      html,
      replyTo: customer.email || undefined,
    });

    // 2) E-mail de confirmation pour la cliente.
    let clientConfirmed = false, clientConfirmSubject = "";
    if (customer.email) {
      // Bloc parrainage (uniquement si activé dans l'admin).
      let referralBlock = "";
      try {
        const ref = (await getSettings()).referral || {};
        if (ref.enabled && ref.code) {
          // Le code partagé doit exister vraiment, sinon l'amie se le voit refuser.
          await ensureReferralCode();
          referralBlock = `<div style="margin-top:20px;background:${BRAND.cream};border:1px dashed #dcc88f;border-radius:12px;padding:16px;text-align:center;">
            <div style="font-weight:bold;color:${BRAND.gold};margin-bottom:6px;">Faites plaisir à une amie 💛</div>
            <div style="font-size:14px;color:#7a7268;margin-bottom:8px;">${escapeHtml(ref.text || "Offrez une remise à une amie")} — partagez ce code :</div>
            <div style="display:inline-block;font-size:18px;font-weight:bold;letter-spacing:2px;color:${BRAND.gold};background:#fff;border:1px solid #e7d3a1;border-radius:8px;padding:8px 18px;">${escapeHtml(ref.code)}</div>
          </div>`;
        }
      } catch { /* ignore */ }
      const clientSection = (t) =>
        `<h3 style="font-family:Georgia,serif;font-weight:normal;font-size:15px;color:${BRAND.gold};border-bottom:1px solid #ece3d2;padding-bottom:6px;margin:22px 0 10px;">${t}</h3>`;
      // 🏖️ Mode vacances : la cliente est prévenue du délai DANS sa confirmation
      // (elle ne peut pas dire qu'elle ne savait pas). Rien si le mode est éteint.
      let vacationBlock = "";
      try {
        const st = await getSettings();
        const v = vacationActive(st?.vacation);
        if (v) {
          const gift = vacationGiftMessage(v);
          vacationBlock = `<p style="background:#fdf6e8;padding:14px;border-radius:10px;border:1px solid #e7d3a1;margin-top:18px;">${escapeHtml(vacationMessage(v))}${gift ? `<br><span style="color:#8a6d1f;">🎁 ${escapeHtml(gift)}</span>` : ""}</p>`;
        } else {
          // 🎁 Cadeau dans chaque colis (hors mode vacances) : seule la ligne cadeau,
          // plus aucun paragraphe de délai.
          const c = cadeauColisActif(st);
          if (c) vacationBlock = `<p style="background:#fdf6e8;padding:14px;border-radius:10px;border:1px solid #e7d3a1;margin-top:18px;color:#8a6d1f;">🎁 ${escapeHtml(c.text)}</p>`;
        }
      } catch { /* jamais bloquant */ }
      const clientBody = `
          <p style="margin:0 0 12px;">Bonjour ${escapeHtml(customer.name || "")},</p>
          <p style="margin:0 0 12px;">Nous avons bien reçu votre commande chez <strong>Niv Création</strong> et nous vous en remercions chaleureusement. Chaque pièce étant personnalisée et gravée avec soin, nous la préparons avec le plus grand soin.</p>
          <p style="margin:0 0 4px;">Référence de votre commande : <strong>${escapeHtml(orderRef)}</strong></p>

          ${clientSection("Votre commande")}
          <table style="width:100%;border-collapse:collapse;">
            <tbody>${lines.replace(/<!--atelier-->[\s\S]*?<!--\/atelier-->/g, "")}</tbody>
          </table>
          <p style="text-align:right;font-size:15px;margin-top:12px;">
            Livraison : ${escapeHtml(shippingRateName)} (${euro(shippingAmount, currency)})<br>
            <strong style="color:${BRAND.gold};font-size:17px;">Total payé : ${euro(session.amount_total, currency)}</strong>
          </p>

          ${prioInfo ? `<p style="background:#fbf3e6;padding:14px;border-radius:10px;border-left:4px solid #b8860b;margin-top:18px;"><strong>🚀 ${escapeHtml(PRIO[prioType].nom)}</strong><br>Votre commande sera gravée et déposée chez le transporteur au plus tard le <strong>${escapeHtml(prioInfo.jourTexte)}</strong> (sinon, les ${prioPrix} vous sont remboursés). Le délai d'acheminement du transporteur s'ajoute ensuite.</p>` : ""}
          ${customFields ? `${clientSection("Votre personnalisation")}${customFields}` : ""}
          ${vacationBlock}
          ${referralBlock}

          ${/retrait en main propre/i.test(shippingRateName)
            ? `<p style="background:#fbf3e6;padding:14px;border-radius:10px;border:1px solid #e7d3a1;margin-top:18px;"><strong>Retrait en main propre :</strong> nous vous contacterons très vite (par e-mail ou téléphone) pour convenir ensemble du <strong>lieu et de l'horaire</strong> de retrait. Inutile de vous déplacer avant notre message.</p>`
            : `<p style="background:${BRAND.cream};padding:14px;border-radius:10px;border:1px solid #ece3d2;margin-top:18px;">Nous vous tiendrons au courant de l'expédition. Pour toute question, ou pour nous transmettre une photo ou un texte de gravure, répondez simplement à cet e-mail.</p>`}
          <p style="color:#7a7268;font-size:14px;margin-top:16px;">Avec toute notre gratitude,<br><strong>L'atelier Niv Création</strong></p>`;
      const clientHtml = emailLayout({ heading: "Merci pour votre commande", bodyHtml: clientBody });
      // Gmail en priorité (arrive vers toute adresse) ; Resend en secours. Isolé :
      // ne doit jamais empêcher l'enregistrement de la commande.
      clientConfirmSubject = `Votre commande Niv Création est confirmée (réf. ${orderRef})`;
      try {
        const rc = await sendClientMail({ to: customer.email, subject: clientConfirmSubject, html: clientHtml });
        clientConfirmed = Boolean(rc?.ok);
      } catch { clientConfirmed = false; }
    }

    // Cagnotte : on traite le débit + le cashback AVANT d'enregistrer la commande,
    // pour que le débit ne soit jamais sauté si l'enregistrement échoue (chaque bloc
    // est isolé et anti-double via orderRef → aucun risque de double débit/crédit).
    // Cagnotte UTILISÉE au paiement (débit).
    try {
      const mdC = session.metadata || event.data.object?.metadata || {};
      const cEmail = String(mdC.cagnotteEmail || "").trim();
      const cAmount = Number(mdC.cagnotteAmount) || 0;
      if (cEmail && cAmount > 0) {
        await debitCagnotte(cEmail, cAmount, orderRef);
      }
    } catch (e) {
      console.error("Débit cagnotte:", e.message);
    }

    // Cashback fidélité gagné sur cette commande (crédit).
    let cashbackEarned = 0;
    try {
      const st = await getSettings();
      const pct = Number(st.cashbackPercent) || 0;
      // Montant produits (hors livraison), en euros. Base du cashback.
      const produits = Math.max(0, ((session.amount_total || 0) - (shippingAmount || 0)) / 100);
      // 1) Cashback de la cliente (crédité sur SA cagnotte, réutilisable ensuite).
      if (pct > 0 && customer.email && produits > 0) {
        const gain = Math.round(produits * pct) / 100; // produits × pct / 100, arrondi centime
        await creditCagnotte(customer.email, gain, "Cashback fidélité", orderRef);
        cashbackEarned = gain; // conservé sur la commande (balise {gagne} des messages)
      }
      // 2) Cashback ambassadeur : si le code porte une adresse e-mail d'ambassadeur,
      //    sa commission est aussi versée sur SA cagnotte (en plus du suivi codeStats).
      const md2 = session.metadata || event.data.object?.metadata || {};
      if (md2.promoCode) {
        const codes = await getPromoCodes();
        const pc = codes[String(md2.promoCode).trim().toUpperCase()];
        const amb = String(pc?.ambassador || "").trim();
        const commPct = Number(pc?.commission) || 0;
        if (commPct > 0 && produits > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(amb)) {
          const gainAmb = Math.round(produits * commPct) / 100;
          await creditCagnotte(amb, gainAmb, "Commission ambassadeur", orderRef);
        }
      }
    } catch (e) {
      console.error("Cashback cagnotte:", e.message);
    }

    let provenance = null;
    try { provenance = lireProvenanceCompacte(session?.metadata?.prov || event.data.object?.metadata?.prov || ""); } catch { provenance = null; }

    // Enregistre la vente dans la base (collection siteOrders, sans risque).
    const newOrderId = await recordSiteOrder({
      ref: orderRef,
      sessionId: session.id, // anti-doublon (si l'événement est rejoué)
      spec: orderSpec || null,
      // Textes tapés par la cliente au paiement (précisions gravure + date/message à graver).
      // 🎁 Préférence de cadeau d'attente (mode délai allongé) — affichée dans Gestion.
      cadeauChoix: choixCadeau,
      // Motif de la promesse (offre gravure) + drapeau « cadeau » de la file de production.
      ...(cadeauPromis ? { cadeauPromis, flags: ["cadeau"] } : {}),
      // Commande sur mesure : demande du client + n° de devis (visibles dans l'admin).
      demande: quote ? (quote.note || "").trim() : "",
      quoteNumber: quote?.number || "",
      // Nombre de pièces choisi par la cliente sur un devis à quantité modifiable (01/11/2026).
      ...(Number(session?.metadata?.qte) > 0 ? { quoteQte: Number(session.metadata.qte) } : {}),
      quoteClientName: quote?.client?.name || "", // sert si le client tape son adresse dans le champ « nom » de Stripe
      // Devis payé AVEC le panier (02/11/2026) : emballage choisi sur la page du devis.
      ...(session?.metadata?.quoteEmballage ? { quoteEmballage: String(session.metadata.quoteEmballage) } : {}),
      surMesure: Boolean(quote),
      // D'où vient la cliente (Google, Instagram, lien marqué…). Absente = rien.
      ...(provenance ? { provenance } : {}),
      paymentIntentId: (session.payment_intent || "").toString(),
      total: (session.amount_total || 0) / 100,
      // Détail de la vente (pour l'encadré « Détail du prix » dans l'admin) :
      // sous-total AVANT remise, remise appliquée, code utilisé, cagnotte.
      subtotal: (session.amount_subtotal || 0) / 100,
      discount: (session.total_details?.amount_discount || 0) / 100,
      promoCode: session.metadata?.promoCode || "",
      ...(session.metadata?.promoCode2 ? { promoCode2: session.metadata.promoCode2 } : {}),
      cagnotteUsed: Number(session.metadata?.cagnotteAmount || 0) || 0,
      cashbackEarned, // cashback crédité à la cliente pour CETTE commande
      currency,
      customerName: customer.name || "",
      customerEmail: customer.email || "",
      ...(emailVerif.corrigeeDe ? { emailCorrigeDe: emailVerif.corrigeeDe } : {}),
      ...(emailVerif.alerte ? { alerteEmail: emailVerif.alerte } : {}),
      ...(alertesImage.length ? { alerteImage: alertesImage } : {}),
      customerPhone: customer.phone || "",
      ...(payeurNom ? { payeurNom, payeurSource } : {}),
      shippingName: shipping?.name || "",
      shippingAddress: shipping?.address || null,
      shippingMethod: shippingRateName,
      shippingPrice: (shippingAmount || 0) / 100, // frais de livraison payés (pour le détail commande)
      relaisPoint: session.metadata?.relaisPoint || "",
      alerteInterne, // geste promis au client (affiché en rouge dans Gestion)
      immediateStart,
      // 🚀 Fabrication prioritaire : { type, nom, prix, payeLe, jour, jourTexte } (compte à rebours de Gestion : src/lib/prioritaire.js).
      ...(prioInfo ? { prioritaire: prioInfo } : {}),
      // La ligne de l'option n'est pas un article à graver : elle reste hors de la liste (montant dans `prioritaire.prix`).
      items: (session.line_items?.data || []).filter((li) => !li.price?.product?.metadata?.prio).map((li) => ({
        name: (li.price?.product?.name || li.description || "").replace(li.price?.product?.metadata?.qte ? / × \d+$/ : /$^/, ""),
        details: li.price?.product?.description || "",
        slug: li.price?.product?.metadata?.slug || "", // pour le lien avis direct
        image: (li.price?.product?.images || [])[0] || "", // vignette dans l'admin
        // Verres : une ligne Stripe unique porte la vraie quantité dans metadata.qte (16/10/2026).
        quantity: Number(li.price?.product?.metadata?.qte) || li.quantity,
        unitPrice: Number(li.price?.product?.metadata?.qte)
          ? Math.round((li.amount_subtotal || 0) / Number(li.price.product.metadata.qte)) / 100
          : (li.price?.unit_amount || 0) / 100, // prix unitaire avant remise
        subtotal: (li.amount_subtotal || 0) / 100,     // ligne avant remise
        total: (li.amount_total || 0) / 100,           // ligne après remise
      })),
      stock: texteStock(event.data.object?.metadata),
    }, claimedDocId); // écrit sur le document déjà réservé plus haut (anti-doublon)
    commandeEnregistree = true;
    // 🔔 Alerte sur le téléphone du gérant (02/10/2026) — jamais bloquant.
    try {
      const express = /express|chronopost/i.test(shippingRateName || "");
      await envoyerAlerteAdmin({
        title: `${prioInfo ? `🚀 PRIORITAIRE${prioType === "weekend" ? " WEEK-END" : ""} — nouvelle commande` : express ? "⚡ Commande EXPRESS" : "🛎️ Nouvelle commande"} #${orderRef}`,
        body: `${customer.name || customer.email || "Cliente"} · ${((session.amount_total || 0) / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}${quote ? ` · devis ${quote.number || ""}` : ""}${prioInfo ? ` · ${prioTransp.nom} · à déposer avant ${prioInfo.jourTexte} ${prioTransp.ferme} h` : ""}`,
        url: `/gestion/commandes?q=${encodeURIComponent(orderRef)}`,
        tag: `commande-${orderRef}`,
        type: "commande",
      });
    } catch { /* l'alerte ne doit jamais gêner la commande */ }

    // Devis « complète la commande n° … » (18/11/2026) : le paiement se range sous la commande d'origine,
    // plus de deuxième carte dans la file. Jamais bloquant.
    // Commande sur devis → rangée comme une commande normale (produit, option, gravures, écriture), 12/12/2026.
    if (quote && !orderSpec && newOrderId && typeof newOrderId === "string" && !quote.portSeul) {
      try {
        const { convertirDevisEnCommande } = await import("@/lib/devisCommandeServeur");
        await convertirDevisEnCommande(newOrderId);
      } catch (e) { console.error("Devis → commande:", e.message); }
    }
    if (quote?.commandeLiee && newOrderId && typeof newOrderId === "string") {
      try {
        const lien = await rattacherCommande(newOrderId, quote.commandeLiee);
        // Frais de livraison seuls (02/12/2026) : la livraison choisie et payée devient celle de la commande d'origine.
        if (quote.portSeul === true && lien?.ok && lien.parent?.id) {
          await updateSiteOrder(lien.parent.id, {
            shippingMethod: shippingRateName,
            shippingPrice: (shippingAmount || 0) / 100,
            relaisPoint: session.metadata?.relaisPoint || "",
            ...(shipping?.address ? { shippingAddress: shipping.address, shippingName: shipping.name || lien.parent.shippingName || "" } : {}),
            portPayePar: { quote: quote.number || "", ref: orderRef || "" },
            ...(prioInfo ? { prioritaire: prioInfo } : {}), // 🚀 prise avec la livraison : le compte à rebours suit la commande d'origine
          });
        }
      } catch (e) { console.error("Rattachement devis:", e.message); }
    }

    // Journalise l'e-mail de confirmation dans le fil de la commande (suivi admin,
    // invisible au client). Uniquement si l'e-mail est bien parti et la commande créée.
    if (clientConfirmed && newOrderId && typeof newOrderId === "string") {
      try {
        await logOrderEmail(newOrderId, { subject: clientConfirmSubject, customerEmail: customer.email, customerName: customer.name || "", ref: orderRef });
      } catch { /* le journal ne doit jamais bloquer */ }
    }

    // La fiche est désormais dans la commande : on supprime la copie temporaire.
    try { if (orderSpec) await deleteOrderSpec(session.id); } catch { /* ignore */ }

    return Response.json({ received: true });
  } catch (err) {
    console.error("Erreur traitement commande:", err);
    if (!commandeEnregistree && claimedDocId) {
      const o = event.data.object || {};
      const refSecours = String(o.payment_intent || o.id || "").slice(-8).toUpperCase();
      const motif = String(err?.message || err).slice(0, 160);
      try {
        await recordSiteOrder({
          ref: refSecours,
          sessionId: o.id,
          paymentIntentId: String(o.payment_intent || ""),
          total: (Number(o.amount_total) || 0) / 100,
          subtotal: (Number(o.amount_subtotal) || 0) / 100,
          currency: o.currency || "eur",
          customerName: o.customer_details?.name || "",
          customerEmail: o.customer_details?.email || o.customer_email || "",
          customerPhone: o.customer_details?.phone || "",
          promoCode: o.metadata?.promoCode || "",
          relaisPoint: o.metadata?.relaisPoint || "",
          items: [],
          secours: true,
          alerteInterne: `⚠️ COMMANDE DE SECOURS : le paiement est bien arrivé, mais l'enregistrement complet a échoué (${motif}). Le détail (articles, adresse, gravure) est à relire dans Stripe pour ce paiement.`,
        }, claimedDocId);
      } catch (e2) { console.error("Commande de secours:", e2?.message); }
      try {
        await sendEmail({
          to: process.env.CONTACT_EMAIL || "contact.nivcreation@gmail.com",
          subject: `🚨 Commande payée mal enregistrée #${refSecours}`,
          html: emailLayout({ heading: "🚨 Commande payée mal enregistrée", bodyHtml: `<p>Un paiement de ${((Number(o.amount_total) || 0) / 100).toFixed(2).replace(".", ",")} € est arrivé (référence ${refSecours}), mais la commande n'a pas pu être enregistrée normalement.</p><p>Une commande de secours a été créée dans Gestion : le détail (articles, adresse, gravure) est à relire dans Stripe.</p><p>Erreur : ${motif.replace(/[<>&]/g, " ")}</p>` }),
        });
      } catch { /* l'alerte ne doit jamais faire échouer la réponse à Stripe */ }
    }
    // On renvoie 200 pour éviter que Stripe ne réessaie en boucle un échec d'e-mail.
    return Response.json({ received: true, warning: "email_failed" });
  }
}
