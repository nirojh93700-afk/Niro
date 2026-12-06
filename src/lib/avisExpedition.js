// =============================================================================
// MAIL « VOTRE COLIS EST PARTI » À L'HEURE CHOISIE (04/12/2026, gérant : « programmer pour que le mail
// disant que votre colis est parti parte à une heure précise… pour pas qu'il sache que j'ai fait maintenant »
// → « tu me donnes le choix à quelle heure »).
// À « Confirmer l'expédition », le gérant choisit « tout de suite » ou une heure : la commande passe en
// « expédiée » tout de suite (sans mail) et garde `avisExpedition = { statut: "programme", at, tracking }`.
// Le battement du site (toutes les minutes au plus) envoie le mail habituel (shippedEmail) dès que l'heure
// est passée, si la commande est toujours « expédiée ». Rien ne part en double (statut « envoi » posé avant).
// =============================================================================
import { getSiteOrders, updateSiteOrder, getSiteOrder } from "@/lib/firebase";
import { logOrderEmail } from "@/lib/stock";
import { shippedEmail, BRAND } from "@/lib/email";
import { sendClientMail } from "@/lib/clientMail";
import { getSettings } from "@/lib/stock";
import { messageFetesColis } from "@/lib/fetes";

/** Envoie le mail d'expédition d'UNE commande (programmé ou « envoyer maintenant »). */
export async function envoyerAvisExpedition(id) {
  const order = await getSiteOrder(id);
  const a = order?.avisExpedition;
  if (!order || !a || a.statut !== "programme") return { ok: false, raison: "rien de programmé" };
  if (!order.customerEmail) { await updateSiteOrder(id, { avisExpedition: { ...a, statut: "annule", raison: "pas d'e-mail" } }); return { ok: false, raison: "pas d'e-mail" }; }
  if (order.status !== "expediee" && order.status !== "livree") {
    await updateSiteOrder(id, { avisExpedition: { ...a, statut: "annule", raison: `commande ${order.status || "à préparer"}` } });
    return { ok: false, raison: "commande plus expédiée" };
  }
  const tracking = String(order.tracking || a.tracking || "").trim();
  if (!tracking) { await updateSiteOrder(id, { avisExpedition: { ...a, statut: "erreur", raison: "pas de numéro de suivi" } }); return { ok: false, raison: "pas de suivi" }; }
  await updateSiteOrder(id, { avisExpedition: { ...a, statut: "envoi" } }); // verrou : jamais deux mails
  let fetes = false;
  try { fetes = messageFetesColis(await getSettings()); } catch { /* sans réglages : mail habituel */ }
  const mail = shippedEmail(order, tracking, { fetes });
  const r = await sendClientMail({ to: order.customerEmail, subject: mail.subject, html: mail.html, bcc: BRAND.contact });
  if (r.ok) {
    await updateSiteOrder(id, { avisExpedition: { ...a, statut: "envoye", envoyeA: Date.now() } });
    try { await logOrderEmail(id, { subject: mail.subject, customerEmail: order.customerEmail, customerName: order.customerName, ref: order.ref }); } catch { /* le journal ne bloque jamais */ }
    return { ok: true };
  }
  await updateSiteOrder(id, { avisExpedition: { ...a, statut: "erreur", raison: String(r.error || "envoi impossible").slice(0, 200) } });
  return { ok: false, raison: r.error || "envoi impossible" };
}

/** Battement : envoie les mails d'expédition dont l'heure est passée. */
export async function runAvisExpedition(maintenant = Date.now()) {
  const orders = (await getSiteOrders(300)) || [];
  const dus = orders.filter((o) => o?.avisExpedition?.statut === "programme" && Number(o.avisExpedition.at) <= maintenant);
  const out = [];
  for (const o of dus) {
    try { out.push({ ref: o.ref, ...(await envoyerAvisExpedition(o.id)) }); } catch (e) { out.push({ ref: o.ref, ok: false, raison: e.message }); }
  }
  return out;
}
