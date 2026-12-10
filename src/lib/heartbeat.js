// Déclencheur intégré : lance les tâches périodiques quand le site reçoit des
// visites, SANS aucun planificateur externe (Google Cloud Scheduler inutile).
// Throttle via claimJob() → chaque tâche ne part qu'à l'intervalle voulu, une
// seule fois (verrou). Tout est isolé : ne peut jamais casser une page.
import { claimJob, getSettings } from "@/lib/stock";
import { runScheduledJobs, runCashbackJobs, runBirthdayJobs, runOffreGravureJob, runPriceWatchJob } from "@/lib/jobs";
import { syncInbox } from "@/lib/inbox";
import { syncAllAndListUnread } from "@/lib/batSync";
import { offreActive } from "@/lib/offreGravure";
import { runFetesAlerte } from "@/lib/fetesAlerte";
import { runUrssafAlerte } from "@/lib/urssafAlerte";
import { runRangementMails, heureDuRangement } from "@/lib/rangementMails";
import { runEnvoisApresLivraison } from "@/lib/envoisApresLivraison";
import { runProgrammations } from "@/lib/programmations";
import { runAvisExpedition } from "@/lib/avisExpedition";
import { runResumeMatin } from "@/lib/resumeMatin";
import { runIndexNow } from "@/lib/indexNow";
import { runGardien } from "@/lib/gardien";
import { runGestionnaireStock } from "@/lib/gestionnaireStock";
import { syncRemboursementsStripe } from "@/lib/remboursementsStripe";
import { faireSauvegarde, heureDeLaSauvegarde } from "@/lib/sauvegarde";
import { setJobNote } from "@/lib/stock";
import { runLettresProgrammees } from "@/lib/lettreEnvoi";

const MIN = 60000;

// 🔴 16/10/2026 : l'ANCIEN site Netlify (exquisite-khapse-7af3a0.netlify.app) tournait encore et envoyait
// les e-mails automatiques en double (demande d'avis reçue 4 fois par un client) : ses données lui sont
// propres, son registre anti-doublon ne tenait pas. Seul le site en ligne (Firebase) a le droit d'envoyer.
export function siteAutoriseAEnvoyer() {
  const url = String(process.env.NEXT_PUBLIC_SITE_URL || "");
  return !process.env.NETLIFY && !process.env.NETLIFY_IMAGES_CDN_DOMAIN && !/netlify\.app/i.test(url);
}

export async function maybeRunJobs() {
  const out = {};
  if (!siteAutoriseAEnvoyer()) return { skipped: "ancien site : aucune tâche automatique" };
  // Lettre programmée (10/12/2026) : à l'heure dite, les lots acceptés par le gérant partent, un ou deux par passage.
  try {
    if (await claimJob("lettresProgrammees", 1 * MIN)) { const r = await runLettresProgrammees(); if (!r.rien) out.lettresProgrammees = r; }
  } catch { /* jamais bloquant */ }
  // Mails « votre colis est parti » programmés à une heure choisie (04/12/2026) : vérifiés chaque minute.
  try {
    if (await claimJob("avisExpedition", 1 * MIN)) { const r = await runAvisExpedition(); if (r.length) out.avisExpedition = r; }
  } catch (e) { out.avisExpeditionError = e.message; }
  // Messages programmés + règles auto : au plus une fois toutes les 15 min.
  try {
    if (await claimJob("scheduled", 15 * MIN)) out.scheduled = await runScheduledJobs();
  } catch (e) { out.scheduledError = e.message; }
  // Boîte mail surveillée : au plus une fois toutes les 15 min. Range les e-mails
  // des clientes dans leur dossier + leur commande, et prépare une réponse à
  // valider. AUCUN e-mail ne part à une cliente ici : seule une alerte part au
  // gérant. Branché ici pour ne dépendre d'AUCUN outil extérieur (incident
  // 07/09/2026 : la routine Claude horaire s'est arrêtée sans prévenir).
  try {
    if (await claimJob("inbox", 15 * MIN)) out.inbox = await syncInbox({ force: true });
  } catch (e) { out.inboxError = e.message; }
  // Réponses des clientes dans les fils des commandes (pastilles « non lu ») :
  // au plus toutes les 5 min, pour que l'admin n'attende plus Gmail (02/10/2026).
  try {
    if (await claimJob("batUnread", 5 * MIN)) out.batUnread = (await syncAllAndListUnread()).length;
  } catch (e) { out.batUnreadError = e.message; }
  // Cagnotte (rappels/expiration) : au plus une fois par jour.
  try {
    if (await claimJob("cashback", 24 * 60 * MIN)) out.cashback = await runCashbackJobs();
  } catch (e) { out.cashbackError = e.message; }
  // Anniversaires : au plus une fois par jour.
  try {
    if (await claimJob("birthdays", 24 * 60 * MIN)) out.birthdays = await runBirthdayJobs();
  } catch (e) { out.birthdaysError = e.message; }
  // Offre « gravure offerte » : au plus une fois par jour. Ne fait RIEN tant
  // que le gérant n'a pas activé l'offre ; sert aussi à servir au fil de l'eau
  // les inscrites qui atteignent les 3 jours pendant la période.
  // Le verrou n'est pris QUE si l'offre est ouverte : sinon un passage à 6 h
  // sur une offre qui s'ouvre à 9 h consommerait la journée et rien ne partirait
  // avant le lendemain. Clé neuve (`offreGravureJob`) pour ne pas hériter d'un
  // verrou posé par l'ancienne version alors que l'offre était fermée.
  try {
    const s = await getSettings();
    if (offreActive(s?.gravureOfferte) && await claimJob("offreGravureJob", 24 * 60 * MIN)) {
      out.offreGravure = await runOffreGravureJob();
    }
  } catch (e) { out.offreGravureError = e.message; }
  // Baisse de prix sur un favori : au plus une fois par jour. N'écrit à une
  // cliente QUE si elle a coché la cloche ET que le prix a réellement baissé.
  try {
    if (await claimJob("priceWatch", 24 * 60 * MIN)) out.priceWatch = await runPriceWatchJob();
  } catch (e) { out.priceWatchError = e.message; }
  // 🎄 Fêtes : alerte au gérant 2 mois avant chaque fête (une fois par fête et par an).
  try {
    if (await claimJob("fetesAlerte", 12 * 60 * MIN)) out.fetesAlerte = await runFetesAlerte();
  } catch (e) { out.fetesAlerteError = e.message; }
  // URSSAF : rappel au gérant 7 jours avant la fin du mois de déclaration, la veille, puis en cas de retard.
  try {
    if (await claimJob("urssafAlerte", 6 * 60 * MIN)) out.urssafAlerte = await runUrssafAlerte();
  } catch (e) { out.urssafAlerteError = e.message; }
  // 📂 Chaque soir (dès 21 h, Paris) : tous les mails de la journée rangés dans le dossier de chaque
  // commande, y compris ceux reçus AVANT la commande. Par lots, toutes les 10 min jusqu'à la fin.
  try {
    if (heureDuRangement() && await claimJob("rangementMails", 10 * MIN)) {
      const r = await runRangementMails();
      out.rangementMails = { faits: (r.faits || []).length, total: r.total, ajoutes: r.ajoutes, fini: r.fini };
    }
  } catch (e) { out.rangementMailsError = e.message; }
  // Messages programmés « N jours après la livraison » (31/10/2026 : mail cagnotte de Noël).
  try {
    if (await claimJob("envoisApresLivraison", 30 * MIN)) out.apresLivraison = await runEnvoisApresLivraison();
  } catch (e) { out.apresLivraisonError = e.message; }
  // ⏰ Programmations (08/11/2026) : un prix, une fête, un code, une visibilité qui changent à l'heure dite
  // (Réglages › Programmations). Au plus toutes les 15 min ; chaque exécution se note dans le Journal d'activité.
  try {
    if (await claimJob("programmations", 15 * MIN)) out.programmations = await runProgrammations();
  } catch (e) { out.programmationsError = e.message; }
  // 🔔 Résumé du matin (08/11/2026) : e-mail au gérant à l'heure réglée (Réglages › Notifications). Ne fait rien
  // tant que la case n'est pas cochée ; une seule fois par jour (jobNotes.resumeMatin).
  try {
    if (await claimJob("resumeMatin", 15 * MIN)) out.resumeMatin = await runResumeMatin();
  } catch (e) { out.resumeMatinError = e.message; }
  // 🛡️ Gardien du site (16/11/2026) : 9 contrôles toutes les 15 min (photos, connexion, paiement, pages, e-mails,
  // livraison, stock, tâches, mise en ligne). Lecture seule ; prévient le gérant d'un problème NOUVEAU.
  try {
    if (await claimJob("gardien", 15 * MIN)) { const r = await runGardien(); out.gardien = r.checks.filter((x) => x.etat !== "ok").map((x) => x.id); }
  } catch (e) { out.gardienError = e.message; }
  // 📦 Gestionnaire de stock (01/12/2026) : toutes les 5 h, corrige une vente non décomptée et signale stocks bas,
  // ruptures, pièces à remettre (gestionnaireStock.js).
  try {
    if (await claimJob("gestionnaireStock", 5 * 60 * MIN)) { const r = await runGestionnaireStock(); out.gestionnaireStock = { corrections: r.corrections.length, bas: r.bas.length, ruptures: r.ruptures.length }; }
  } catch (e) { out.gestionnaireStockError = e.message; }
  // IndexNow (24/11/2026) : signale à Bing les pages nouvelles, modifiées ou retirées, une fois par heure.
  try {
    if (await claimJob("indexNow", 60 * MIN)) out.indexNow = await runIndexNow();
  } catch (e) { out.indexNowError = e.message; }
  // Remboursements faits directement dans Stripe (27/11/2026) : recopiés dans Gestion une fois par heure,
  // pour que les Bénéfices et le montant à déclarer ne comptent plus ce qui a été rendu. Aucun e-mail.
  try {
    if (await claimJob("remboursementsStripe", 60 * MIN)) out.remboursementsStripe = (await syncRemboursementsStripe()).corrigees;
  } catch (e) { out.remboursementsStripeError = e.message; }
  // 💾 Sauvegarde de Gestion (28/11/2026) : une copie complète par nuit dans Firebase Storage (30 gardées),
  // faite au 1er passage après 3 h (Paris) ; les passages suivants recopient les photos des clientes
  // pas encore sauvegardées. Lecture seule sur la base. Le Mac du gérant récupère la copie chaque soir.
  try {
    if (heureDeLaSauvegarde() && await claimJob("sauvegarde", 60 * MIN)) {
      const r = await faireSauvegarde();
      out.sauvegarde = r.fichier ? r.fichier.nom : "déjà faite";
      if (r.fichier) await setJobNote("sauvegarde", { at: Date.now(), ...r.fichier, photos: r.photos });
    }
  } catch (e) {
    out.sauvegardeError = e.message;
    try { await setJobNote("sauvegarde", { at: Date.now(), erreur: e.message }); } catch {}
  }
  return out;
}
