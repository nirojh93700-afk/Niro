// Réception des messages du formulaire de contact.
// Envoi de l'e-mail via Resend (https://resend.com) si configuré.
// Variables d'environnement nécessaires (voir .env.example) :
//   RESEND_API_KEY  -> ta clé API Resend
//   CONTACT_EMAIL   -> l'adresse qui reçoit les messages (ex : contact.nivcreation@gmail.com)
//   CONTACT_FROM    -> l'expéditeur vérifié dans Resend (sinon onboarding@resend.dev en test)
//
// AGENT E-MAIL AUTONOME : si la réponse automatique est activée (Réglages →
// Équipe d'agents), l'agent lit le message, rédige une réponse et décide :
//   - cas simple  -> il répond TOUT SEUL à la cliente (copie envoyée à la gérante) ;
//   - cas spécial -> il ne répond pas, il remonte à la gérante « à valider ».

import { getSettings, addPendingReply, logComm, getCommsFor } from "@/lib/stock";
import { sendEmail, emailLayout, escapeHtml as esc, BRAND } from "@/lib/email";
import { triageIncomingEmail } from "@/lib/agents/registry";
import { sendDraftAlert } from "@/lib/replyAlert";
import { getCatalogAdmin } from "@/lib/catalog";
import { nettoyerPhotos } from "@/lib/photosMessage";
import { imagesPourAgent } from "@/lib/photosMessageServeur";
import { blocPhotos } from "@/lib/replyAlert";
import { permis } from "@/lib/limiteur";

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const name = String(body?.name || "").trim();
  const email = String(body?.email || "").trim();
  const phone = String(body?.phone || "").trim();
  const subject = String(body?.subject || "").trim() || "Nouveau message";
  const message = String(body?.message || "").trim();
  // Photos jointes (01/11/2026) : identifiants renvoyés par /api/upload, 3 max.
  const photos = nettoyerPhotos(body?.photos);

  if (!name || !email || !message) {
    return Response.json({ error: "Merci de remplir tous les champs obligatoires." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Adresse e-mail invalide." }, { status: 400 });
  }
  // Audit 08/12/2026 : aucune limite → appel Claude payant + alerte au gérant à chaque envoi, en boucle possible.
  if (message.length > 8000 || name.length > 150 || subject.length > 250) {
    return Response.json({ error: "Message trop long." }, { status: 400 });
  }
  if (!permis("contact:" + email.toLowerCase(), 5, 10 * 60 * 1000) || !permis("contact:tout", 40, 10 * 60 * 1000)) {
    return Response.json({ error: "Trop de messages envoyés d'un coup : merci de réessayer dans quelques minutes." }, { status: 429 });
  }

  // --- Fiche produit d'origine (widget « Une question ? » / demande particulière) --
  // Le client envoie le slug de la fiche depuis laquelle il écrit ; on retrouve le
  // produit dans le catalogue pour que le gérant sache EXACTEMENT de quoi on parle
  // (jamais bloquant : sans produit, tout marche comme avant).
  let produit = null;
  try {
    const slugBrut = String(body?.productSlug || "").trim() ||
      (String(body?.page || "").match(/^\/produit\/([^/?#]+)/)?.[1] || "");
    const slug = decodeURIComponent(slugBrut).slice(0, 120);
    if (slug && /^[a-z0-9-]+$/i.test(slug)) {
      const p = (await getCatalogAdmin()).find((x) => x.slug === slug);
      if (p) {
        const prix = (p.variants || []).map((v) => Number(v.price)).filter((n) => Number.isFinite(n));
        produit = {
          slug: p.slug, name: p.name || p.title || p.slug,
          priceMin: prix.length ? Math.min(...prix) : null,
          priceMax: prix.length ? Math.max(...prix) : null,
        };
      }
    }
  } catch { produit = null; }
  const produitLigne = produit ? `Écrit depuis la fiche produit : ${produit.name} (/produit/${produit.slug})` : "";
  const produitContext = produit
    ? `La cliente écrit DEPUIS LA FICHE PRODUIT « ${produit.name} » (${BRAND.siteUrl}/produit/${produit.slug}${
        produit.priceMin != null
          ? produit.priceMin === produit.priceMax
            ? `, ${produit.priceMin.toFixed(2).replace(".", ",")} €`
            : `, de ${produit.priceMin.toFixed(2).replace(".", ",")} € à ${produit.priceMax.toFixed(2).replace(".", ",")} €`
          : ""
      }). Sa question concerne très probablement CE produit précis : réponds pour ce produit, sans lui demander de préciser le modèle et sans généraliser aux autres.`
    : "";

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL || "contact.nivcreation@gmail.com";
  const from = process.env.CONTACT_FROM || "Niv Création <onboarding@resend.dev>";

  // Si l'e-mail n'est pas encore configuré, on l'indique clairement.
  if (!apiKey) {
    return Response.json(
      {
        error:
          "Le formulaire n'est pas encore relié à l'e-mail (clé RESEND_API_KEY manquante).",
      },
      { status: 503 }
    );
  }

  // --- Mode « il prépare, le gérant décide » (par défaut) ---------------------
  // L'agent rédige une réponse, on la range « à valider », et le gérant reçoit
  // UNE alerte avec le message de la cliente, la réponse proposée et un lien
  // pour relire / modifier / envoyer. RIEN ne part à la cliente d'ici.
  // Dossier de communication de la cliente : le message du formulaire y est rangé.
  const commText = produit && !message.includes(`/produit/${produit.slug}`)
    ? `${message}\n\n— — —\n${produitLigne}`
    : message;
  try { await logComm({ email, name, from: "cliente", text: commText, subject, via: "formulaire", photos }); } catch { /* jamais bloquant */ }
  let settings = null;
  try { settings = await getSettings(); } catch { settings = null; }
  if (settings?.agents?.emailDraft !== false) {
    let draft = null;
    // Historique complet de la cliente (tous canaux) — même règle que la boîte
    // surveillée (15/09/2026) : l'agent relit tout avant d'écrire, pour ne
    // jamais reposer une question déjà répondue.
    let histo = "";
    try {
      const dossier = await getCommsFor(email);
      const msgs = (dossier.messages || []).slice(-10);
      if (msgs.length) {
        histo = "\nHISTORIQUE COMPLET avec cette cliente, tous canaux (du plus ancien au plus récent) — à relire AVANT d'écrire :\n" +
          msgs.map((m) => `- [${m.from === "nous" ? "Nous" : "Cliente"} · ${new Date(m.at || 0).toLocaleDateString("fr-FR")}] ${String(m.text || "").replace(/\s+/g, " ").slice(0, 400)}`).join("\n");
      }
    } catch { /* sans dossier */ }
    let images = [];
    try { images = photos.length ? await imagesPourAgent(photos) : []; } catch { images = []; }
    try { draft = await triageIncomingEmail({ name, email, subject, message, context: `${produitContext || ""}${histo}`, origin: "formulaire de contact du site", images }); } catch { draft = null; }
    let item = null;
    try {
      item = await addPendingReply({
        name, email, phone, subject, message,
        draft: draft?.reply || "",
        draftSubject: draft?.subject || (subject ? `Re : ${subject}` : "Votre message — Niv Création"),
        reason: draft?.reason || "",
        productSlug: produit?.slug || "", productName: produit?.name || "",
        photos,
      });
    } catch { item = null; }
    if (item) {
      // Alerte commune (formulaire + boîte mail) : message, réponse préparée, bouton.
      const r = await sendDraftAlert(item, { reason: draft?.reason || "", source: "contact" });
      if (r?.ok) return Response.json({ ok: true, autoReplied: false, pending: true });
      // Alerte impossible : on continue vers la notification classique ci-dessous
      // pour que le message du client ne soit jamais perdu.
    }
  }

  // --- Agent e-mail autonome (si activé dans les réglages) -------------------
  let triage = null;
  let autoReplied = false;
  try {
    if (settings?.agents?.emailAutoReply) {
      triage = await triageIncomingEmail({ name, email, subject, message, context: produitContext, origin: "formulaire de contact du site" });
      // Cas simple : l'agent répond tout seul à la cliente.
      if (triage?.ok && !triage.needsValidation && triage.reply) {
        const clientHtml = emailLayout({
          heading: "Votre message — Niv Création",
          bodyHtml: `<div style="white-space:pre-line;font-size:15px;line-height:1.6;">${esc(triage.reply)}</div>`,
        });
        const sent = await sendEmail({ to: email, subject: triage.subject, html: clientHtml, replyTo: to });
        autoReplied = sent.ok;
      }
    }
  } catch (e) {
    console.error("Agent e-mail (contact) :", e?.message);
    // On n'interrompt jamais : la gérante reçoit le message dans tous les cas.
  }

  // --- Encart « agent » ajouté à la notification de la gérante --------------
  let agentBlock = "";
  if (autoReplied) {
    agentBlock = `
      <div style="margin-top:18px;padding:14px;border-radius:10px;background:#e7f4ea;border:1px solid #bfe3c8;">
        <strong>Réponse automatique envoyée à la cliente</strong>
        <p style="margin:8px 0 0;white-space:pre-line;">${escapeHtml(triage.reply)}</p>
      </div>`;
  } else if (triage?.reply) {
    agentBlock = `
      <div style="margin-top:18px;padding:14px;border-radius:10px;background:#fff5e0;border:1px solid #f0d28a;">
        <strong>À valider — l'agent a préparé une réponse mais préfère ton avis</strong>
        ${triage.reason ? `<p style="margin:6px 0;color:#9a6b00;"><em>${escapeHtml(triage.reason)}</em></p>` : ""}
        <p style="margin:8px 0 0;white-space:pre-line;">${escapeHtml(triage.reply)}</p>
        <p style="margin:10px 0 0;font-size:13px;color:#7a7268;">Pour répondre : ouvre le Centre des agents (Gestion → Équipe d'agents), colle ce message dans l'agent e-mail, ajuste et envoie.</p>
      </div>`;
  }

  const html = `
    <h2>Nouveau message — Niv Création</h2>
    <p><strong>Nom :</strong> ${escapeHtml(name)}</p>
    <p><strong>E-mail :</strong> ${escapeHtml(email)}</p>
    ${phone ? `<p><strong>Téléphone :</strong> ${escapeHtml(phone)}</p>` : ""}
    <p><strong>Sujet :</strong> ${escapeHtml(subject)}</p>
    ${produit ? `<p><strong>🛍️ Écrit depuis la fiche produit :</strong> <a href="${BRAND.siteUrl}/produit/${produit.slug}">${escapeHtml(produit.name)}</a></p>` : ""}
    <p><strong>Message :</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
    ${blocPhotos(photos)}
    ${agentBlock}
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `[Contact site] ${subject}${autoReplied ? " — répondu auto" : triage?.reply ? " — à valider" : ""}`,
        html,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("Resend error:", detail);
      return Response.json({ error: "L'envoi a échoué. Réessayez plus tard." }, { status: 502 });
    }

    return Response.json({ ok: true, autoReplied });
  } catch (err) {
    console.error("Contact error:", err);
    return Response.json({ error: "Erreur réseau lors de l'envoi." }, { status: 500 });
  }
}
