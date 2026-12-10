import { isAdmin, removeSubscriber, getSubscribers, getSubscribersDetailed, getBirthdays, getGmailCreds, startEmailCampaign, getAutoSentMap, markAutoSent } from "@/lib/stock";
import { getSiteOrders } from "@/lib/firebase";
import { addTracking } from "@/lib/emailTrack";
import { BRAND, emailLayout, escapeHtml, newsletterProductsEmail } from "@/lib/email";
import { sendClientMail } from "@/lib/clientMail";
import { gmailAccessToken, gmailSendHtml } from "@/lib/gmail";
import { getCatalog, priceFrom } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const euro = (n) => (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace(".", ",") + " €";

// Abonnées + liste de produits (pour le sélecteur de nouveautés).
export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  const subs = await getSubscribersDetailed();
  const birthdays = await getBirthdays();
  let products = [];
  try {
    products = (await getCatalog()).map((p) => ({
      slug: p.slug,
      name: p.name,
      image: (p.images || [])[0] || "",
      price: euro(priceFrom(p)),
      category: p.category || "",
    }));
  } catch { /* ignore */ }
  return Response.json({ count: subs.length, subscribers: subs, birthdays, products });
}

// Envoi d'une campagne à toutes les abonnées.
//  - avec productSlugs → e-mail « Nouveautés » riche (cartes + photos)
//  - sinon → message texte simple (comme avant)
export async function POST(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const subject = String(body?.subject || "").trim();
  const message = String(body?.message || "").trim();
  const intro = String(body?.intro || "").trim();
  const slugs = Array.isArray(body?.productSlugs) ? body.productSlugs.slice(0, 8) : [];

  if (!subject) return Response.json({ error: "Sujet obligatoire." }, { status: 400 });

  const allSubs = await getSubscribers();
  // Destinataires : soit une SÉLECTION envoyée par l'admin (recipients), soit
  // toutes les abonnées. On ne garde que des e-mails valides.
  const rx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const picked = Array.isArray(body?.recipients)
    ? body.recipients.map((e) => String(e || "").trim().toLowerCase()).filter((e) => rx.test(e))
    : null;
  // Audit 08/12/2026 : la relance « celles qui n'ont pas ouvert » reprenait les destinataires figés le jour de la
  // campagne → une cliente désinscrite depuis la recevait. Une sélection ne garde que les inscrites ACTUELLES.
  const inscrites = new Set((allSubs || []).map((e) => String(e || "").trim().toLowerCase()));
  // `clientesAussi` : une sélection peut aussi viser d'anciennes clientes non inscrites (adresse d'une vraie commande,
  // ni annulée ni remboursée) ; l'adresse de l'atelier est toujours acceptée (envoi de contrôle).
  let clientes = new Set();
  if (picked && picked.length && body?.clientesAussi === true) {
    try {
      const orders = await getSiteOrders(3000);
      clientes = new Set((orders || []).filter((o) => !["annulee", "remboursee"].includes(o?.status) && !o?.test).map((o) => String(o?.customerEmail || "").trim().toLowerCase()).filter(Boolean));
    } catch { clientes = new Set(); }
  }
  const atelier = String(BRAND.contact || "").trim().toLowerCase();
  let subs = (picked && picked.length) ? [...new Set(picked)].filter((e) => inscrites.has(e) || clientes.has(e) || e === atelier) : allSubs;
  if (!subs.length) return Response.json({ error: "Aucun destinataire." }, { status: 400 });
  // Anti-doublon d'une campagne envoyée par lots : avec `campagneCle`, une adresse déjà servie pour cette clé n'est
  // JAMAIS resservie (registre relu en frais avant le lot, complété après CHAQUE envoi réussi).
  const cle = String(body?.campagneCle || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40);
  const regle = cle ? `camp-${cle}` : "";
  let dejaServies = 0;
  if (regle) {
    const deja = await getAutoSentMap(regle);
    const avant = subs.length;
    subs = subs.filter((e) => !deja[e]);
    dejaServies = avant - subs.length;
  }
  const sansRecap = body?.sansRecap === true;

  let html;
  if (slugs.length) {
    // Mode « Nouveautés » : on construit les cartes produits depuis le catalogue.
    const catalog = await getCatalog();
    const bySlug = Object.fromEntries(catalog.map((p) => [p.slug, p]));
    const products = slugs.map((s) => bySlug[s]).filter(Boolean).map((p) => ({
      name: p.name,
      tagline: p.tagline || "",
      price: euro(priceFrom(p)),
      // Photo choisie pour l'e-mail (ex. un exemple GRAVÉ plutôt que la photo vierge du fournisseur), sinon la 1re photo.
      image: (body?.productImages && typeof body.productImages[p.slug] === "string" && body.productImages[p.slug].startsWith("/")) ? body.productImages[p.slug] : ((p.images || [])[0] || ""),
      url: `/produit/${p.slug}`,
      cta: p.personalizable === false ? "Découvrir" : "Personnaliser", // un produit non gravé ne se « personnalise » pas
    }));
    if (!products.length) return Response.json({ error: "Aucun produit valide sélectionné." }, { status: 400 });
    // Facultatifs : petit mot au-dessus du titre et encadré (dates limites, carte cadeau). Texte seul, liens du site seulement.
    const txt = (v, n) => String(v || "").trim().slice(0, n);
    const enc = body?.encadre && typeof body.encadre === "object" ? body.encadre : null;
    const lien = enc?.lien && String(enc.lien.url || "").startsWith("/") ? { label: txt(enc.lien.label, 60), url: txt(enc.lien.url, 120) } : null;
    const encadre = enc ? { titre: txt(enc.titre, 80), lignes: (Array.isArray(enc.lignes) ? enc.lignes : []).slice(0, 4).map((l) => ({ fort: txt(l?.fort, 80), texte: txt(l?.texte, 140) })), lien } : null;
    ({ html } = newsletterProductsEmail({ subject, intro, heading: String(body?.heading || "").trim(), products, eyebrow: txt(body?.eyebrow, 30), encadre }));
  } else {
    if (!message) return Response.json({ error: "Écris un message ou choisis des produits." }, { status: 400 });
    const bodyHtml = `<div style="white-space:pre-line;font-size:15px;line-height:1.6;">${escapeHtml(message)}</div>
      <p style="margin-top:20px;"><a href="https://nivcreation.fr" style="color:#a98935;">Voir la boutique →</a></p>`;
    html = emailLayout({ heading: subject, bodyHtml });
  }

  // Envoi de masse : on récupère le jeton Gmail UNE SEULE fois (bien plus rapide
  // et fiable que de le refaire à chaque e-mail — évite les timeouts). Repli
  // Resend par e-mail si Gmail n'est pas connecté.
  // Suivi des ouvertures et des clics : une campagne = un identifiant, et un
  // jeton par destinataire (pixel + liens tracés). Si l'enregistrement échoue,
  // on envoie quand même : les statistiques ne doivent jamais bloquer un envoi.
  let campaignId = "";
  try {
    const repris = /^c[a-z0-9]{4,20}$/.test(String(body?.campaignId || "")) ? String(body.campaignId) : "";
    campaignId = repris || `c${Date.now().toString(36)}`;
    if (subs.length) await startEmailCampaign(campaignId, { subject, recipients: subs, ajouter: Boolean(repris) });
  } catch { campaignId = ""; }

  let sent = 0, failed = 0;
  const echecs = []; // adresses où l'envoi a échoué (récapitulatif au gérant)
  let gmailToken = null;
  try {
    const creds = await getGmailCreds();
    if (creds?.refreshToken) gmailToken = await gmailAccessToken(creds);
  } catch { gmailToken = null; }

  for (const to of subs) {
    // Chaque destinataire reçoit sa propre version : le pixel et les liens
    // portent son jeton, sinon on ne saurait pas QUI a ouvert ou cliqué.
    const perso = campaignId ? addTracking(html, campaignId, to) : html;
    try {
      let parti = false;
      if (gmailToken) {
        await gmailSendHtml(gmailToken, { to, subject, html: perso, bcc: "" });
        parti = true;
      } else {
        const r = await sendClientMail({ to, subject, html: perso, bcc: "" });
        parti = Boolean(r?.ok);
      }
      if (parti) {
        sent++;
        // Noté AUSSITÔT : un lot coupé en route ne ressert jamais une adresse déjà servie.
        if (regle) { try { await markAutoSent(regle, to); } catch { /* l'envoi est fait ; au pire l'adresse sera signalée à vérifier */ } }
      } else { failed++; echecs.push(to); }
    } catch { failed++; echecs.push(to); }
  }
  // Campagne par lots : les adresses en échec sont gardées pour le récapitulatif final.
  if (regle) { for (const e of echecs) { try { await markAutoSent(`${regle}-echecs`, e); } catch { /* jamais bloquant */ } } }
  // UN SEUL récapitulatif au gérant à la fin (27/10/2026, gérant : « je reçois pas 30 accusés… un accusé en disant tout est
  // envoyé ou pas »). Aucune copie par destinataire (bcc vide ci-dessus). Un envoi de test à une seule adresse n'en fait pas.
  if (subs.length > 1 && !sansRecap) {
    try {
      const recap = `<p style="margin:0 0 12px;">Campagne « ${escapeHtml(subject)} » :</p>
        <p style="margin:0 0 12px;font-size:18px;"><strong>${failed ? "⚠️" : "✓"} ${sent} envoyé${sent > 1 ? "s" : ""} sur ${subs.length}</strong>${failed ? ` · ${failed} échec${failed > 1 ? "s" : ""}` : " — tout est parti."}</p>
        ${echecs.length ? `<p style="margin:0 0 6px;">Adresses non servies :</p><ul style="margin:0 0 12px;">${echecs.slice(0, 50).map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul>` : ""}
        <p style="margin:0;color:#7a7268;">Ouvertures et clics : Gestion → Marketing → Newsletter.</p>`;
      await sendClientMail({ to: BRAND.contact, subject: `${failed ? "⚠️" : "✓"} Newsletter envoyée : ${sent}/${subs.length}`, html: emailLayout({ heading: "Récapitulatif d'envoi", bodyHtml: recap }), bcc: "" });
    } catch { /* le récapitulatif ne doit jamais faire échouer la campagne */ }
  }
  // DERNIER lot d'une campagne par lots (10/12/2026, gérant : « je veux pas 405 accusés de réception, tu m'envoies un à la
  // fin pour dire tout est bien passé ou pas ») : UN seul mail à l'atelier, compté sur le registre de TOUTE la campagne.
  const totalCampagne = Math.max(0, Number(body?.recapFinal?.total) || 0);
  if (regle && totalCampagne) {
    try {
      const servies = Object.keys(await getAutoSentMap(regle));
      const ratees = Object.keys(await getAutoSentMap(`${regle}-echecs`)).filter((e) => !servies.includes(e));
      const manque = Math.max(0, totalCampagne - servies.length);
      const recap = `<p style="margin:0 0 12px;">Campagne « ${escapeHtml(subject)} » :</p>
        <p style="margin:0 0 12px;font-size:18px;"><strong>${manque ? "⚠️" : "✓"} ${servies.length} envoyé${servies.length > 1 ? "s" : ""} sur ${totalCampagne}</strong>${manque ? ` · ${manque} non servi${manque > 1 ? "s" : ""}` : " — tout est parti, une seule fois par adresse."}</p>
        ${ratees.length ? `<p style="margin:0 0 6px;">Adresses en échec :</p><ul style="margin:0 0 12px;">${ratees.slice(0, 80).map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul>` : ""}
        <p style="margin:0;color:#7a7268;">Ouvertures et clics : Gestion → Marketing → Newsletter.</p>`;
      await sendClientMail({ to: BRAND.contact, subject: `${manque ? "⚠️" : "✓"} Newsletter envoyée : ${servies.length}/${totalCampagne}`, html: emailLayout({ heading: "Récapitulatif d'envoi", bodyHtml: recap }), bcc: "" });
    } catch { /* le récapitulatif ne doit jamais faire échouer la campagne */ }
  }
  return Response.json({ ok: true, sent, total: subs.length, failed, campaignId, dejaServies, echecs });
}

// Désinscription d'une adresse (demande de la personne) : DELETE { email }.
export async function DELETE(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const ok = await removeSubscriber(body?.email);
  if (!ok) return Response.json({ error: "Cette adresse n'est pas dans la liste." }, { status: 404 });
  const count = (await getSubscribers()).length;
  return Response.json({ ok: true, count });
}
