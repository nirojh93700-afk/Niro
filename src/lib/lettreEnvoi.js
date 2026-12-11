// Envoi d'une lettre (newsletter) : toute la logique, appelée par la route de Gestion ET par l'envoi programmé.
//  - avec productSlugs → e-mail riche (cartes produits) ; sinon → message texte simple.
//  - par lots (campagneCle) : une adresse n'est JAMAIS servie deux fois (réservation avant l'envoi + registre).
//  - programmée (réglage `lettreProgrammee` = { cle, at }) : un lot accepté avant l'heure est rangé et part à l'heure dite.
import { getSubscribers, getGmailCreds, startEmailCampaign, getSettings, lireLettresProgrammees, modifierLettresProgrammees } from "@/lib/stock";
import { getSiteOrders, reserverUnique, confirmerUnique, libererUnique, listerUniques } from "@/lib/firebase";
import { addTracking } from "@/lib/emailTrack";
import { BRAND, emailLayout, escapeHtml, newsletterProductsEmail } from "@/lib/email";
import { sendClientMail } from "@/lib/clientMail";
import { gmailAccessToken, gmailSendHtml } from "@/lib/gmail";
import { getCatalog, priceFrom } from "@/lib/catalog";

const euro = (n) => (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace(".", ",") + " €";
const cleCampagne = (v) => String(v || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40);
const idReserve = (cle, email) => `${cle}__${String(email).toLowerCase().replace(/[^a-z0-9@._+-]/g, "_")}`.slice(0, 400);

/** Envoie (ou range pour plus tard) une lettre. Rend { status, json } comme la route. */
export async function envoyerLettre(body, { programmable = false } = {}) {
  const subject = String(body?.subject || "").trim();
  const message = String(body?.message || "").trim();
  const intro = String(body?.intro || "").trim();
  const slugs = Array.isArray(body?.productSlugs) ? body.productSlugs.slice(0, 8) : [];

  if (!subject) return { status: 400, json: { error: "Sujet obligatoire." } };

  // Lettre programmée : si le réglage donne une heure à venir pour cette campagne, le lot accepté est RANGÉ (rien ne
  // part) ; la tâche du battement l'enverra à l'heure dite (runLettresProgrammees). Le même lot rangé deux fois ne compte qu'une fois.
  const cleProg = cleCampagne(body?.campagneCle);
  if (programmable && cleProg) {
    const prog = (await getSettings(true))?.lettreProgrammee || {};
    if (prog.cle === cleProg && Number(prog.at) > Date.now()) {
      const signature = JSON.stringify((Array.isArray(body?.recipients) ? body.recipients : []).map((e) => String(e || "").trim().toLowerCase()).sort());
      await modifierLettresProgrammees((q) => {
        const c = q[cleProg] && !q[cleProg].recapEnvoye ? q[cleProg] : { lots: [] };
        if (!c.lots.some((l) => l.signature === signature)) c.lots.push({ id: `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, signature, corps: body, fait: false, enCoursAt: 0 });
        q[cleProg] = c;
        return q;
      });
      return { status: 200, json: { ok: true, programme: true, at: Number(prog.at) } };
    }
  }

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
  if (!subs.length) return { status: 400, json: { error: "Aucun destinataire." } };
  // Anti-doublon d'une campagne envoyée par lots : avec `campagneCle`, une adresse déjà servie pour cette clé n'est
  // JAMAIS resservie (registre relu en frais avant le lot, complété après CHAQUE envoi réussi).
  const cle = String(body?.campagneCle || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40);
  const regle = cle ? `camp-${cle}` : "";
  let dejaServies = 0;
  if (regle) {
    const deja = new Set((await listerUniques("envoisCampagne", regle)).filter((d) => d.envoye).map((d) => d.email));
    const avant = subs.length;
    subs = subs.filter((e) => !deja.has(e));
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
    if (!products.length) return { status: 400, json: { error: "Aucun produit valide sélectionné." } };
    // Facultatifs : petit mot au-dessus du titre et encadré (dates limites, carte cadeau). Texte seul, liens du site seulement.
    const txt = (v, n) => String(v || "").trim().slice(0, n);
    const enc = body?.encadre && typeof body.encadre === "object" ? body.encadre : null;
    const lien = enc?.lien && String(enc.lien.url || "").startsWith("/") ? { label: txt(enc.lien.label, 60), url: txt(enc.lien.url, 120) } : null;
    const encadre = enc ? { titre: txt(enc.titre, 80), lignes: (Array.isArray(enc.lignes) ? enc.lignes : []).slice(0, 4).map((l) => ({ fort: txt(l?.fort, 80), texte: txt(l?.texte, 140) })), lien } : null;
    ({ html } = newsletterProductsEmail({ subject, intro, heading: String(body?.heading || "").trim(), products, eyebrow: txt(body?.eyebrow, 30), encadre }));
  } else {
    if (!message) return { status: 400, json: { error: "Écris un message ou choisis des produits." } };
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
    // RÉSERVATION AVANT L'ENVOI (campagne par lots) : un document créé une seule fois par adresse, côté base. Si un autre
    // passage l'a déjà créé (lot rejoué, deux serveurs en même temps), on n'envoie pas : aucun doublon possible.
    if (regle && !(await reserverUnique("envoisCampagne", idReserve(regle, to), { cle: regle, email: to }))) { dejaServies++; continue; }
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
        // Noté AUSSITÔT sur le document de l'adresse : c'est lui qui fait foi pour le récapitulatif.
        if (regle) await confirmerUnique("envoisCampagne", idReserve(regle, to));
      } else { failed++; echecs.push(to); if (regle) await libererUnique("envoisCampagne", idReserve(regle, to)); }
    } catch { failed++; echecs.push(to); if (regle) await libererUnique("envoisCampagne", idReserve(regle, to)); }
  }
  // Campagne par lots : les adresses en échec sont gardées pour le récapitulatif final.
  if (regle) { for (const e of echecs) { try { await reserverUnique("envoisCampagneEchecs", idReserve(regle, e), { cle: regle, email: e }); } catch { /* jamais bloquant */ } } }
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
  if (regle && totalCampagne) { try { await envoyerRecapCampagne(cle, subject, totalCampagne); } catch { /* le récapitulatif ne doit jamais faire échouer la campagne */ } }
  return { status: 200, json: { ok: true, sent, total: subs.length, failed, campaignId, dejaServies, echecs } };
}

/** UN seul mail à l'atelier pour toute une campagne par lots, compté sur le registre. */
export async function envoyerRecapCampagne(cle, subject, total) {
  const regle = `camp-${cleCampagne(cle)}`;
  const servies = (await listerUniques("envoisCampagne", regle)).filter((d) => d.envoye).map((d) => d.email);
  const ratees = [...new Set((await listerUniques("envoisCampagneEchecs", regle)).map((d) => d.email))].filter((e) => !servies.includes(e));
  const manque = Math.max(0, (Number(total) || 0) - servies.length);
  const recap = `<p style="margin:0 0 12px;">Campagne « ${escapeHtml(subject)} » :</p>
    <p style="margin:0 0 12px;font-size:18px;"><strong>${manque ? "⚠️" : "✓"} ${servies.length} envoyé${servies.length > 1 ? "s" : ""} sur ${total}</strong>${manque ? ` · ${manque} non servi${manque > 1 ? "s" : ""}` : " — tout est parti, une seule fois par adresse."}</p>
    ${ratees.length ? `<p style="margin:0 0 6px;">Adresses en échec :</p><ul style="margin:0 0 12px;">${ratees.slice(0, 80).map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul>` : ""}
    <p style="margin:0;color:#7a7268;">Ouvertures et clics : Gestion → Marketing → Newsletter.</p>`;
  return sendClientMail({ to: BRAND.contact, subject: `${manque ? "⚠️" : "✓"} Newsletter envoyée : ${servies.length}/${total}`, html: emailLayout({ heading: "Récapitulatif d'envoi", bodyHtml: recap }), bcc: "" });
}

// Correction du texte d'une lettre déjà acceptée et rangée (11/12/2026, gérant : « au lieu de dire la date de dépôt, dis la
// date d'envoi ») : le réglage `lettreProgrammee.remplacements` = [{ de, par }] s'applique au moment de l'envoi, sur l'objet,
// le titre, l'introduction, le message et l'encadré. Rien d'autre n'est touché (destinataires, produits, images).
export function appliquerRemplacements(corps, remplacements) {
  const R = (Array.isArray(remplacements) ? remplacements : []).filter((x) => x && typeof x.de === "string" && x.de && typeof x.par === "string");
  if (!R.length) return corps;
  const fix = (t) => (typeof t === "string" ? R.reduce((acc, x) => acc.split(x.de).join(x.par), t) : t);
  const c = { ...corps };
  for (const k of ["subject", "heading", "intro", "message", "eyebrow"]) c[k] = fix(c[k]);
  if (c.encadre && typeof c.encadre === "object") {
    c.encadre = { ...c.encadre, titre: fix(c.encadre.titre), lignes: (c.encadre.lignes || []).map((l) => ({ ...l, fort: fix(l?.fort), texte: fix(l?.texte) })) };
    if (c.encadre.lien) c.encadre.lien = { ...c.encadre.lien, label: fix(c.encadre.lien.label) };
  }
  return c;
}

/** Tâche du battement : envoie, à l'heure dite, les lots rangés (un ou deux par passage), puis UN récapitulatif. */
export async function runLettresProgrammees({ budgetMs = 35000 } = {}) {
  const debut = Date.now();
  const file = await lireLettresProgrammees();
  const cles = Object.keys(file || {});
  if (!cles.length) return { rien: true };
  const prog = (await getSettings(true))?.lettreProgrammee || {};
  const out = {};
  for (const cle of cles) {
    const c = file[cle];
    if (!c || c.recapEnvoye) continue;
    // Le réglage commande : changé → on suit la nouvelle heure ; effacé → la campagne ne part pas.
    if (prog.cle !== cle) { out[cle] = "en pause (réglage effacé)"; continue; }
    if (Number(prog.at) > Date.now()) { out[cle] = "pas encore l'heure"; continue; }
    let envoyes = 0, lotsFaits = 0;
    for (const lot of c.lots || []) {
      if (lot.fait) continue;
      if (lot.enCoursAt && Date.now() - lot.enCoursAt < 10 * 60000) continue; // un autre passage s'en occupe
      if (lotsFaits > 0 && Date.now() - debut > budgetMs) break; // au moins un lot par passage, un deuxième s'il reste du temps
      let pris = false;
      await modifierLettresProgrammees((q) => { const l = (q[cle]?.lots || []).find((x) => x.id === lot.id); if (l && !l.fait && !(l.enCoursAt && Date.now() - l.enCoursAt < 10 * 60000)) { l.enCoursAt = Date.now(); pris = true; } return q; });
      if (!pris) continue;
      let r = null;
      try { r = await envoyerLettre(appliquerRemplacements({ ...lot.corps, sansRecap: true, recapFinal: null }, prog.remplacements), { programmable: false }); } catch (e) { r = { status: 500, json: { error: String(e?.message || e) } }; }
      const ok = r?.status === 200;
      await modifierLettresProgrammees((q) => { const l = (q[cle]?.lots || []).find((x) => x.id === lot.id); if (l) { l.fait = ok; l.enCoursAt = ok ? 0 : Date.now(); l.resultat = ok ? { sent: r.json.sent, failed: r.json.failed, deja: r.json.dejaServies } : { erreur: String(r?.json?.error || r?.status).slice(0, 200) }; } return q; });
      lotsFaits++;
      if (ok) envoyes += r.json.sent || 0;
    }
    out[cle] = { envoyes };
    // Tous les lots faits → UN récapitulatif (réservé avant l'envoi : jamais deux).
    const apres = (await lireLettresProgrammees())[cle];
    if (apres && !apres.recapEnvoye && (apres.lots || []).length && apres.lots.every((l) => l.fait)) {
      let aMoi = false;
      await modifierLettresProgrammees((q) => { if (q[cle] && !q[cle].recapEnvoye) { q[cle].recapEnvoye = Date.now(); aMoi = true; } return q; });
      if (aMoi) {
        const total = new Set(apres.lots.flatMap((l) => (l.corps?.recipients || []).map((e) => String(e).trim().toLowerCase()))).size;
        const annonce = Math.max(...apres.lots.map((l) => Number(l.corps?.recapFinal?.total) || 0), 0);
        try { await envoyerRecapCampagne(cle, apres.lots[0]?.corps?.subject || "", Math.max(total, annonce)); } catch { /* jamais bloquant */ }
        out[cle].recap = true;
      }
    }
  }
  return out;
}
