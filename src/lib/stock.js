// =============================================================================
// Gestion du stock et des données du site (catalogue, promos, réglages…)
// -----------------------------------------------------------------------------
// Deux stockages possibles, choisis par la variable d'environnement DATA_BACKEND :
//   - (défaut)            : Netlify Blobs — comportement historique, inchangé.
//   - DATA_BACKEND=firestore : Firestore (collection "siteConfig"), pour
//     l'hébergement Firebase App Hosting. Chaque section est un document
//     { json: "..." } — pas de souci de noms de champs, et écriture en lot
//     (atomique, cohérence immédiate).
// Le stock est une simple table { variantId: nombre }.
//   - variante absente de la table = stock "non suivi" (produit vendable, pas de badge)
//   - nombre > 0  = "X en stock"
//   - nombre = 0  = "épuisé" (achat bloqué)
// En local (sans aucun stockage), on retombe sur une mémoire temporaire.
// =============================================================================
import { reduireSection, octets, SECTIONS_REDUCTIBLES } from "./tailleSection";
import nodeCrypto from "crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { decisionAssistant } from "./droitsAssistant";
import { getFirestoreDb, getStorageBucketSafe } from "./firebase";
import { DEFAULT_PACKAGING, DEFAULT_PRODUCT_PACKAGING } from "./packagingSeed";
import { MESSAGE_TEMPLATES_SEED, AUTO_RULES_SEED } from "./messageTemplatesSeed";
import { REVIEWS_SEED } from "./reviewsSeed";
import { MATERIEL_SEED } from "./materielSeed";
import { sansAncienHebergeur } from "./photosLocales";
import { copieParesseuse } from "./copieParesseuse";
import { trouverProspect, demandeStop, estAvisNonDistribution, PROSPECT_STATUTS } from "./prospects";

const STORE_NAME = "niv-stock";
const KEY = "stock";
const FS_COLLECTION = "siteConfig"; // collection Firestore (mode firestore)

function useFirestore() {
  return process.env.DATA_BACKEND === "firestore";
}

let memoryFallback = {}; // utilisé en local / si stockage indisponible

// Cache mémoire (mode Firestore uniquement) : évite de relire la base à chaque
// visite — Firestore facture à la lecture. Durée courte (60 s) : les modifs
// admin restent visibles vite, et le quota gratuit est largement préservé.
const FS_CACHE_TTL = 60 * 1000;
const fsCache = { catalog: null, catalogAt: 0, stock: null, stockAt: 0 };
function cacheCopy(v) {
  try { return structuredClone(v); } catch { return JSON.parse(JSON.stringify(v)); }
}

async function getStoreSafe() {
  if (useFirestore()) return null; // mode Firestore : on n'utilise pas les Blobs
  try {
    const { getStore } = await import("@netlify/blobs");
    return getStore(STORE_NAME);
  } catch {
    return null;
  }
}

// --- Mode Firestore : lecture/écriture d'une section (document JSON) -------
async function fsReadDoc(name) {
  const db = getFirestoreDb();
  if (!db) return null;
  try {
    const doc = await db.collection(FS_COLLECTION).doc(name).get();
    if (!doc.exists) return null;
    return JSON.parse(doc.data()?.json || "null");
  } catch (e) {
    console.error("Firestore lecture " + name + ":", e.message);
    return null;
  }
}

async function fsWriteDoc(name, value) {
  const db = getFirestoreDb();
  if (!db) return false;
  try {
    await db.collection(FS_COLLECTION).doc(name).set({ json: JSON.stringify(value), updatedAt: new Date().toISOString() });
    return true;
  } catch (e) {
    console.error("Firestore écriture " + name + ":", e.message);
    return false;
  }
}

// STOCK DE DÉPART posé par le code (05/11/2026, gobelet : « le stock c'est pour admin… dès que c'est vendu, il faut qu'il
// soit en rupture ») : une ligne ABSENTE du stock prend cette quantité ; dès que le stock est réécrit (vente, Gestion),
// elle y est enregistrée et vit sa vie. Une ligne déjà présente n'est JAMAIS touchée. Jamais affiché aux clientes.
export const STOCK_DEPART = {
  "gobelet-40oz-creme": 1,
  "gobelet-40oz-rose": 2,
  "gobelet-40oz-marine": 2,
  "gobelet-40oz-blanc": 3,
  // 16/11/2026 : quantités du bon Nihao NHFR610292420591 (gérant : « les vrais stocks »).
  "collier-papillon-bleu": 12,
  "collier-papillon-rose": 10,
  "collier-papillon-rouge": 12,
  "collier-papillon-noir": 12,
  "collier-papillon-dore": 12,
  "collier-papillons-scintillants-dore": 5,
  "collier-papillon-ajoure-dore": 5,
  "collier-envol-papillons-dore": 5,
  "collier-noeud-scintillant-dore": 5,
  "bracelet-plaque-breloque-dore-coeur": 5,
  "bracelet-plaque-breloque-dore-etoile": 5,
  "bracelet-plaque-breloque-argente-coeur": 5,
  "bracelet-plaque-breloque-argente-etoile": 5,
  "bracelet-plaque-breloque-argente-papillon": 5,
  "bracelet-homme-trois-rangs-noir-dore": 5,
  "bracelet-homme-trois-rangs-noir-argente": 5,
  "bracelet-homme-trois-rangs-tout-noir": 5,
  "bracelet-homme-plaque-longue-acier": 6,
  "bracelet-homme-plaque-longue-noir": 6,
  "bracelet-homme-deux-rangs": 5,
  "bracelet-homme-tresse-noir": 0,
  "bracelet-homme-tresse-blanc": 0,
  "bracelet-homme-tresse-dore": 5,
  "bracelet-homme-tresse-camel": 5,
  "bracelet-homme-maille-venitienne-dore": 5,
  "bracelet-homme-maille-venitienne-argente": 5,
  "bracelet-homme-perles-tresse": 5,
  "ensemble-homme-plaque-noire-noir": 5,
  "ensemble-homme-plaque-acier-argente": 5,
};
export function avecStockDepart(map) {
  const m = map && typeof map === "object" ? map : {};
  for (const [id, n] of Object.entries(STOCK_DEPART)) if (typeof m[id] !== "number") m[id] = n;
  return m;
}

// `frais = true` : relit la base (Gestion doit voir tout de suite une vente faite par une autre instance du
// site) ; sinon le cache de 60 s suffit (affichage des fiches).
export async function getStockMap(frais = false) {
  if (frais) { try { return await lireStockFrais(); } catch { /* repli sur le cache */ } }
  return avecStockDepart(await lireStockBrut());
}
async function lireStockBrut() {
  if (useFirestore()) {
    if (fsCache.stock && Date.now() - fsCache.stockAt < FS_CACHE_TTL) return cacheCopy(fsCache.stock);
    const data = await fsReadDoc(KEY);
    if (data) {
      fsCache.stock = cacheCopy(data);
      fsCache.stockAt = Date.now();
    }
    return data || memoryFallback;
  }
  const store = await getStoreSafe();
  if (store) {
    try {
      const data = await store.get(KEY, { type: "json" });
      return data || {};
    } catch {
      return memoryFallback;
    }
  }
  return memoryFallback;
}

async function persist(map) {
  if (useFirestore()) {
    if (await fsWriteDoc(KEY, map)) {
      fsCache.stock = cacheCopy(map); // cache à jour immédiatement
      fsCache.stockAt = Date.now();
      return;
    }
    memoryFallback = map;
    return;
  }
  const store = await getStoreSafe();
  if (store) {
    try {
      await store.setJSON(KEY, map);
      return;
    } catch {
      // bascule en mémoire
    }
  }
  memoryFallback = map;
}

// =============================================================================
// ALERTES « RETOUR EN STOCK » (01/09/2026, demande gérante).
// Les clients s'inscrivent sur une fiche épuisée ; les inscriptions s'accumulent
// par produit. AUCUN e-mail automatique : la gérante clique « Prévenir » dans
// Gestion quand ELLE est prête (le stock peut être manipulé sans risque).
// Stockage : section `restockAlerts` du blob catalogue = { slug: [{email, at}] }.
// Écritures FRAÎCHES + par section (anti-écrasement, cf. correctif 26/08).
// =============================================================================
export async function addRestockAlert(slug, email) {
  const s = String(slug || "").trim();
  const e = normEmail(email);
  if (!s || !validEmail(e)) return { ok: false };
  const data = await getCatalogRaw(true);
  data.restockAlerts = data.restockAlerts || {};
  const liste = data.restockAlerts[s] || [];
  if (liste.some((x) => x.email === e)) return { ok: true, deja: true };
  if (liste.length >= 500) return { ok: false };
  data.restockAlerts[s] = [...liste, { email: e, at: Date.now() }];
  await persistCatalog(data, ["restockAlerts"]);
  return { ok: true };
}

// =============================================================================
// CONNEXIONS À L'ESPACE CLIENT (19/09/2026, maquette validée puis « applique »).
// Section `logins` du blob = { [email]: { lien, at, n, hist } } :
//   · lien = dernière DEMANDE de lien de connexion (l'e-mail est parti)
//   · at   = dernière OUVERTURE réelle de l'espace · n = total d'ouvertures
//   · hist = dernières ouvertures (12 max), pour compter « ce mois »
// Données minimales (e-mail + horaires), conservées 90 jours (purge au fil de
// l'eau), mentionnées sur la page Confidentialité. LECTURE SEULE côté Gestion :
// l'écran /gestion/connexions n'envoie jamais rien.
// =============================================================================
const LOGINS_RETENTION = 90 * 24 * 3600 * 1000;
const loginsMemo = new Map(); // anti-rafale en mémoire : 1 écriture / 6 h / cliente

export async function recordEspaceLogin(email, kind = "ouvert") {
  const e = normEmail(email);
  if (!validEmail(e)) return false;
  const now = Date.now();
  // Garde mémoire AVANT toute lecture : /api/espace/me est appelée souvent,
  // on ne relit pas le blob pour une cliente déjà vue il y a moins de 6 h.
  if (kind === "ouvert") {
    const seen = loginsMemo.get(e) || 0;
    if (now - seen < 6 * 3600 * 1000) return true;
  }
  try {
    const data = await getCatalogRaw(true);
    const all = data.logins || {};
    const it = all[e] || { n: 0, hist: [] };
    if (kind === "lien") {
      it.lien = now;
    } else {
      if (it.at && now - it.at < 6 * 3600 * 1000) { loginsMemo.set(e, now); return true; }
      it.at = now;
      it.n = (it.n || 0) + 1;
      it.hist = [...(it.hist || []), now].slice(-12);
      loginsMemo.set(e, now);
    }
    all[e] = it;
    for (const [k, v] of Object.entries(all)) {
      if (Math.max(v.at || 0, v.lien || 0) < now - LOGINS_RETENTION) delete all[k];
    }
    data.logins = all;
    await persistCatalog(data, ["logins"]);
    return true;
  } catch {
    return false; // jamais bloquant : la connexion de la cliente prime
  }
}

export async function getLoginsAll() {
  const data = await getCatalogRaw(true);
  return data.logins || {};
}

// =============================================================================
// SUIVI DES E-MAILS DE CAMPAGNE : ouvertures (pixel) et clics (lien tracé).
// Stocké dans le blob catalogue : data.emailStats = {
//   [campaignId]: { subject, at, recipients:[email], opens:{email:{n,first,last}},
//                   clicks:{email:[{url,at}]} } }
// N'affecte rien d'existant : écriture ciblée sur la seule section emailStats.
// ⚠️ Une ouverture n'est PAS une preuve de lecture : Apple Mail précharge les
// images (faux positifs) et une cliente qui bloque les images n'est pas comptée
// (faux négatifs). Les CLICS, eux, sont fiables.
// =============================================================================
export async function startEmailCampaign(id, { subject = "", recipients = [], ajouter = false } = {}) {
  const cid = String(id || "").trim();
  if (!cid) return null;
  const data = await getCatalogRaw(true);
  data.emailStats = data.emailStats || {};
  // Campagne envoyée par lots : les lots suivants AJOUTENT leurs destinataires (ouvertures et clics gardés).
  if (ajouter && data.emailStats[cid]) {
    const c = data.emailStats[cid];
    c.recipients = [...new Set([...(c.recipients || []), ...(recipients || []).map(normEmail).filter(validEmail)])].slice(0, 2000);
    await persistCatalog(data, ["emailStats"]);
    return cid;
  }
  data.emailStats[cid] = {
    subject: String(subject || "").slice(0, 200),
    at: Date.now(),
    recipients: [...new Set((recipients || []).map(normEmail).filter(validEmail))].slice(0, 2000),
    opens: {},
    clicks: {},
  };
  // On ne garde que les 40 dernières campagnes (le blob reste léger).
  const ids = Object.keys(data.emailStats).sort((a, b) => (data.emailStats[b].at || 0) - (data.emailStats[a].at || 0));
  for (const old of ids.slice(40)) delete data.emailStats[old];
  await persistCatalog(data, ["emailStats"]);
  return cid;
}

export async function recordEmailOpen(campaignId, email) {
  const cid = String(campaignId || "").trim();
  const e = normEmail(email);
  if (!cid || !validEmail(e)) return false;
  const data = await getCatalogRaw(true);
  const c = (data.emailStats || {})[cid];
  if (!c) return false;
  c.opens = c.opens || {};
  const now = Date.now();
  const prev = c.opens[e];
  c.opens[e] = { n: (prev?.n || 0) + 1, first: prev?.first || now, last: now };
  await persistCatalog(data, ["emailStats"]);
  return true;
}

export async function recordEmailClick(campaignId, email, url) {
  const cid = String(campaignId || "").trim();
  const e = normEmail(email);
  if (!cid || !validEmail(e)) return false;
  const data = await getCatalogRaw(true);
  const c = (data.emailStats || {})[cid];
  if (!c) return false;
  c.clicks = c.clicks || {};
  const liste = c.clicks[e] || [];
  if (liste.length < 50) liste.push({ url: String(url || "").slice(0, 300), at: Date.now() });
  c.clicks[e] = liste;
  await persistCatalog(data, ["emailStats"]);
  return true;
}

// Annulation / remboursement d'une commande : on remet la cagnotte à l'endroit.
// Deux mouvements, souvent oubliés, et qui vont dans les DEUX sens :
//   1. le cashback GAGNÉ sur cette commande est retiré (sinon la cliente garde
//      un avoir sur un achat qui n'a pas eu lieu) ;
//   2. la cagnotte qu'elle avait DÉPENSÉE lui est rendue (sinon elle perd son
//      argent alors que la commande est annulée — le plus grave des deux).
// Idempotent : rejouer l'annulation ne rejoue pas les mouvements.
export async function reverseCagnotteForOrder(order) {
  const e = normEmail(order?.customerEmail);
  if (!validEmail(e)) return { ok: false, raison: "commande sans e-mail" };
  const ref = String(order?.ref || order?.id || "");
  const gagne = Math.round((Number(order?.cashbackEarned) || 0) * 100) / 100;
  const utilise = Math.round((Number(order?.cagnotteUsed) || 0) * 100) / 100;
  if (gagne <= 0 && utilise <= 0) return { ok: true, retire: 0, rendu: 0 };

  const cle = `${ref}:annulation`;
  const data = await getCatalogRaw(true);
  data.cagnotte = data.cagnotte || {};
  const c = data.cagnotte[e] || { balance: 0, history: [] };
  if ((c.history || []).some((h) => h.orderId === cle)) {
    return { ok: true, deja: true, retire: 0, rendu: 0 };
  }

  // Déjà retiré par un remboursement partiel (10/11/2026) : on ne le retire pas une 2e fois.
  const dejaRetire = (c.history || []).filter((h) => String(h.orderId || "").startsWith(`${ref}:remb:`)).reduce((s, h) => s - (Number(h.amount) || 0), 0);
  const mouvements = [];
  let retire = 0, rendu = 0;
  if (gagne - dejaRetire > 0) {
    // On ne descend jamais sous zéro : si elle a déjà dépensé ce cashback,
    // on ne lui crée pas une dette.
    retire = Math.min(c.balance, Math.round((gagne - dejaRetire) * 100) / 100);
    if (retire > 0) mouvements.push({ amount: -retire, reason: "Commande annulée : cashback retiré", orderId: cle, at: Date.now() });
  }
  if (utilise > 0) {
    rendu = utilise;
    mouvements.push({ amount: rendu, reason: "Commande annulée : cagnotte restituée", orderId: cle, at: Date.now() });
  }
  if (!mouvements.length) {
    // Rien à bouger, mais on pose la marque pour ne pas repasser ici.
    mouvements.push({ amount: 0, reason: "Commande annulée : rien à ajuster", orderId: cle, at: Date.now() });
  }
  c.balance = Math.round((c.balance - retire + rendu) * 100) / 100;
  if (c.balance < 0) c.balance = 0;
  c.history = [...mouvements, ...(c.history || [])].slice(0, 100);
  c.updatedAt = Date.now();
  c.remindedAt = 0;
  data.cagnotte[e] = c;
  await persistCatalog(data, ["cagnotte"]);
  return { ok: true, retire, rendu, balance: c.balance };
}

// Remboursement PARTIEL (10/11/2026, gérant : « il faut que le cashback diminue automatiquement ») :
// le cashback gagné sur la commande baisse dans la même proportion que l'argent rendu.
// Ex. 50 % remboursé → la moitié du cashback est retirée. Une seule fois par remboursement
// (clé = id Stripe du remboursement), jamais sous zéro (un cashback déjà dépensé ne crée pas de dette).
export async function reduireCashbackRemboursementPartiel(order, montant, refundId) {
  const e = normEmail(order?.customerEmail);
  if (!validEmail(e)) return { ok: false, raison: "commande sans e-mail" };
  const total = Number(order?.total) || 0;
  const gagne = Number(order?.cashbackEarned) || 0;
  const m = Number(montant) || 0;
  if (total <= 0 || gagne <= 0 || m <= 0) return { ok: true, retire: 0 };
  const ref = String(order?.ref || order?.id || "");
  const cle = `${ref}:remb:${refundId || Math.round(m * 100)}`;
  const data = await getCatalogRaw(true);
  data.cagnotte = data.cagnotte || {};
  const c = data.cagnotte[e] || { balance: 0, history: [] };
  if ((c.history || []).some((h) => h.orderId === cle || h.orderId === `${ref}:annulation`)) return { ok: true, deja: true, retire: 0 };
  const part = Math.min(1, m / total);
  const aRetirer = Math.round(gagne * part * 100) / 100;
  const retire = Math.min(Number(c.balance) || 0, aRetirer);
  c.history = [{ amount: -retire, reason: `Remboursement partiel de ${m.toFixed(2).replace(".", ",")} € : cashback réduit`, orderId: cle, at: Date.now() }, ...(c.history || [])].slice(0, 100);
  c.balance = Math.max(0, Math.round(((Number(c.balance) || 0) - retire) * 100) / 100);
  c.updatedAt = Date.now();
  data.cagnotte[e] = c;
  await persistCatalog(data, ["cagnotte"]);
  return { ok: true, retire, balance: c.balance };
}

// =============================================================================
// RÉPONSES À VALIDER — l'agent e-mail en mode « il prépare, le gérant décide ».
// data.pendingReplies = { [id]: { id, token, name, email, phone, subject, message,
//   draft, draftSubject, reason, at, exp, status: "pending"|"sent"|"dismissed",
//   finalText, finalSubject, resolvedAt } }
// RIEN ne part d'ici : l'envoi réel se fait dans /api/reply/[token], sur le clic
// du gérant depuis la page /repondre/[token] (lien reçu dans son alerte).
// =============================================================================
const REPLY_TTL_MS = 30 * 24 * 3600 * 1000; // un lien de validation vit 30 jours
function makeReplyToken() {
  return (
    Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2) + Date.now().toString(36)
  ).slice(0, 40);
}

export async function addPendingReply({ name, email, phone = "", subject = "", message, draft = "", draftSubject = "", reason = "", orderId = "", orderRef = "", gmailId = "", gmailThreadId = "", messageId = "", references = "", source = "", productSlug = "", productName = "", photos = [] }) {
  const e = normEmail(email);
  if (!validEmail(e) || !String(message || "").trim()) return null;
  const data = await getCatalogRaw(true);
  data.pendingReplies = data.pendingReplies || {};
  const now = Date.now();
  for (const k of Object.keys(data.pendingReplies)) {
    if ((data.pendingReplies[k]?.exp || 0) < now) delete data.pendingReplies[k];
  }
  const id = `r${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const item = {
    id, token: makeReplyToken(),
    name: String(name || "").slice(0, 120), email: e, phone: String(phone || "").slice(0, 40),
    subject: String(subject || "").slice(0, 200), message: String(message || "").slice(0, 4000),
    draft: String(draft || "").slice(0, 6000), draftSubject: String(draftSubject || "").slice(0, 200),
    reason: String(reason || "").slice(0, 300),
    // Lien avec la commande + le fil Gmail (réponse dans la même conversation).
    orderId: String(orderId || "").slice(0, 80), orderRef: String(orderRef || "").slice(0, 40),
    gmailId: String(gmailId || "").slice(0, 80), gmailThreadId: String(gmailThreadId || "").slice(0, 80),
    messageId: String(messageId || "").slice(0, 300), references: String(references || "").slice(0, 2000),
    source: String(source || "contact").slice(0, 20),
    // Fiche produit depuis laquelle la cliente a écrit (widget « Une question ? »).
    productSlug: String(productSlug || "").slice(0, 120), productName: String(productName || "").slice(0, 160),
    // Photos jointes par la cliente (01/11/2026), identifiants /api/img/<id>.
    photos: (Array.isArray(photos) ? photos : []).map((x) => String(x || "").trim()).filter((x) => /^[A-Za-z0-9_-]{8,64}$/.test(x)).slice(0, 3),
    at: now, exp: now + REPLY_TTL_MS, status: "pending",
  };
  data.pendingReplies[id] = item;
  await persistCatalog(data, ["pendingReplies"]);
  return item;
}

// Expéditeurs marqués « Pub » par le gérant (section `inboxBlock` = { clé: {at, nom} },
// clé = adresse ou « @domaine » pro, voir `cleBlocage`). La boîte surveillée les ignore.
export async function getInboxBlock() {
  const data = await getCatalogRaw(true);
  return data.inboxBlock || {};
}
export async function addInboxBlock(cle, nom = "") {
  const k = String(cle || "").toLowerCase().trim();
  if (!k) return null;
  const data = await getCatalogRaw(true);
  data.inboxBlock = data.inboxBlock || {};
  data.inboxBlock[k] = { at: Date.now(), nom: String(nom || "").slice(0, 80) };
  await persistCatalog(data, ["inboxBlock"]);
  return data.inboxBlock;
}

// Classe (sans envoi) les réponses « à valider » dont `quand(it)` est vrai.
// Retourne le nombre classé. `via` garde la raison (pub, sans-suite, traite…).
export async function classerPendingSi(quand, via = "auto") {
  const data = await getCatalogRaw(true);
  let n = 0;
  for (const it of Object.values(data.pendingReplies || {})) {
    if (it.status !== "pending") continue;
    let oui = false;
    try { oui = !!quand(it); } catch { oui = false; }
    if (!oui) continue;
    it.status = "dismissed"; it.resolvedAt = Date.now(); it.resolvedVia = String(via).slice(0, 30);
    n++;
  }
  if (n) await persistCatalog(data, ["pendingReplies"]);
  return n;
}

// Compteurs des pastilles de Gestion (02/10/2026) : UNE lecture (cache 60 s) au lieu de
// 4 routes complètes téléchargées juste pour compter. Ni Gmail, ni écriture.
export async function getAdminCountsData() {
  const data = await getCatalogRaw();
  const now = Date.now();
  const replies = Object.values(data.pendingReplies || {}).filter((r) => r.status === "pending" && (r.exp || 0) >= now).length;
  const unread = Object.values(data.bat || {}).filter((th) => th && th.clientUnread).length;
  let reviews = 0;
  for (const list of Object.values(data.reviews || {})) reviews += (list || []).filter((r) => !r.approved).length;
  const pros = Object.values(data.prospects || {}).filter((p) => p && p.nonLu).length;
  const envois = (Array.isArray(data.envois) ? data.envois : []).filter((e) => e && e.statut === "a_envoyer").length;
  return { replies, unread, reviews, pros, envois };
}

// Nettoyage + liste en UNE SEULE lecture (02/10/2026). `quand(it, data)` renvoie la raison
// de classement (« pub », « sans-suite »…) ou rien ; une demande déjà répondue par un autre
// canal (message atelier plus récent dans le dossier) est classée « deja-repondu ».
// Avant : 5 lectures complètes de la base à chaque ouverture du tableau de bord.
export async function classerEtListerPending(quand) {
  const data = await getCatalogRaw(true);
  const now = Date.now();
  let change = false;
  for (const it of Object.values(data.pendingReplies || {})) {
    if (it.status !== "pending") continue;
    let via = "";
    const dossier = (data.comms || {})[normEmail(it.email)];
    if (dossier && (dossier.messages || []).some((m) => m.from === "nous" && (Number(m.at) || 0) > (Number(it.at) || 0) + 60000)) via = "deja-repondu";
    if (!via) { try { via = (quand && quand(it, data)) || ""; } catch { via = ""; } }
    if (!via) continue;
    it.status = "dismissed"; it.resolvedAt = now; it.resolvedVia = String(via).slice(0, 30);
    change = true;
  }
  if (change) await persistCatalog(data, ["pendingReplies"]);
  return Object.values(data.pendingReplies || {})
    .filter((r) => (r.exp || 0) >= now)
    .sort((a, b) => (b.at || 0) - (a.at || 0));
}

// =============================================================================
// ALERTES SUR LE TÉLÉPHONE DU GÉRANT (notifications « push », 02/10/2026).
// data.pushConfig = { publicKey, privateKey } (clés VAPID créées une fois, JAMAIS envoyées
// au navigateur sauf la publique) · data.pushSubs = { [endpoint]: { sub, at, appareil } }.
// =============================================================================
export async function getPushKeys(creer = true) {
  const data = await getCatalogRaw(true);
  if (data.pushConfig?.publicKey && data.pushConfig?.privateKey) return data.pushConfig;
  if (!creer) return null;
  const { default: webpush } = await import("web-push");
  const k = webpush.generateVAPIDKeys();
  data.pushConfig = { publicKey: k.publicKey, privateKey: k.privateKey, at: Date.now() };
  await persistCatalog(data, ["pushConfig"]);
  return data.pushConfig;
}
export async function addPushSub(sub, appareil = "") {
  if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return false;
  const data = await getCatalogRaw(true);
  data.pushSubs = data.pushSubs || {};
  data.pushSubs[String(sub.endpoint).slice(0, 1000)] = {
    sub: { endpoint: String(sub.endpoint).slice(0, 1000), keys: { p256dh: String(sub.keys.p256dh).slice(0, 200), auth: String(sub.keys.auth).slice(0, 100) } },
    at: Date.now(), appareil: String(appareil || "").slice(0, 120),
  };
  await persistCatalog(data, ["pushSubs"]);
  return true;
}
export async function removePushSub(endpoint) {
  const data = await getCatalogRaw(true);
  if (!data.pushSubs || !data.pushSubs[endpoint]) return false;
  delete data.pushSubs[endpoint];
  await persistCatalog(data, ["pushSubs"]);
  return true;
}
export async function listPushSubs() {
  const data = await getCatalogRaw(true);
  return Object.values(data.pushSubs || {});
}

export async function getPendingReplyByToken(token) {
  const t = String(token || "").trim();
  if (!t) return null;
  const data = await getCatalogRaw(true);
  const it = Object.values(data.pendingReplies || {}).find((r) => r.token === t);
  if (!it || (it.exp || 0) < Date.now()) return null;
  return it;
}

export async function listPendingReplies() {
  const data = await getCatalogRaw(true);
  const now = Date.now();
  return Object.values(data.pendingReplies || {})
    .filter((r) => (r.exp || 0) >= now)
    .sort((a, b) => (b.at || 0) - (a.at || 0));
}

// Réserve la réponse (pending → sent/dismissed). `claimed` dit si C'EST CE
// clic qui a fait la transition : un double clic ne renvoie jamais deux fois.
export async function resolvePendingReply(token, { status, finalText = "", finalSubject = "" }) {
  const t = String(token || "").trim();
  const data = await getCatalogRaw(true);
  const it = Object.values(data.pendingReplies || {}).find((r) => r.token === t);
  if (!it) return null;
  if (it.status !== "pending") return { item: it, claimed: false };
  it.status = status === "sent" ? "sent" : "dismissed";
  it.finalText = String(finalText || "").slice(0, 6000);
  it.finalSubject = String(finalSubject || "").slice(0, 200);
  it.resolvedAt = Date.now();
  await persistCatalog(data, ["pendingReplies"]);
  return { item: it, claimed: true };
}

// Si l'envoi a échoué après la réservation, on rouvre pour que le gérant puisse réessayer.
export async function reopenPendingReply(token) {
  const t = String(token || "").trim();
  const data = await getCatalogRaw(true);
  const it = Object.values(data.pendingReplies || {}).find((r) => r.token === t);
  if (!it) return null;
  it.status = "pending"; it.resolvedAt = 0;
  await persistCatalog(data, ["pendingReplies"]);
  return it;
}

// =============================================================================
// FIL DE L'ASSISTANT UNIFIÉ (« hub ») : la conversation du gérant est mémorisée
// côté serveur pour reprendre là où il en était, du téléphone ou de l'ordinateur.
// data.hubHistory = [ { role, content, at, agent?, actions?, action?, done? } ]
// =============================================================================
const HUB_MAX = 80;
export async function getHubHistory() {
  const data = await getCatalogRaw(true);
  return Array.isArray(data.hubHistory) ? data.hubHistory : [];
}
export async function appendHubHistory(items) {
  const data = await getCatalogRaw(true);
  const cur = Array.isArray(data.hubHistory) ? data.hubHistory : [];
  const add = (items || []).map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content || "").slice(0, 8000),
    at: Number(m.at) || Date.now(),
    ...(m.agent ? { agent: String(m.agent).slice(0, 30) } : {}),
    ...(m.actions ? { actions: m.actions } : {}),
    ...(m.action ? { action: m.action } : {}),
  }));
  data.hubHistory = [...cur, ...add].slice(-HUB_MAX);
  await persistCatalog(data, ["hubHistory"]);
  return data.hubHistory;
}
// Marque un message (ex. « appliqué ✓ » / « envoyé ✓ ») pour ne pas reproposer l'action.
export async function markHubMessage(at, done) {
  const data = await getCatalogRaw(true);
  const cur = Array.isArray(data.hubHistory) ? data.hubHistory : [];
  const it = cur.find((m) => m.at === Number(at));
  if (!it) return null;
  it.done = String(done || "").slice(0, 120);
  await persistCatalog(data, ["hubHistory"]);
  return it;
}
export async function clearHubHistory() {
  const data = await getCatalogRaw(true);
  data.hubHistory = [];
  await persistCatalog(data, ["hubHistory"]);
  return true;
}

export async function getEmailStats() {
  const data = await getCatalogRaw(true);
  return data.emailStats || {};
}

export async function getRestockAlerts() {
  const data = await getCatalogRaw(true);
  return data.restockAlerts || {};
}

export async function clearRestockAlerts(slug) {
  const s = String(slug || "").trim();
  if (!s) return false;
  const data = await getCatalogRaw(true);
  if (data.restockAlerts && data.restockAlerts[s]) {
    delete data.restockAlerts[s];
    await persistCatalog(data, ["restockAlerts"]);
  }
  return true;
}

// =============================================================================
// FAVORIS DES CLIENTES — rangés dans le COMPTE, pas seulement dans le navigateur.
// Section `favoris` du blob catalogue : { [email]: { slugs: [...], at } }.
//
// Pourquoi côté serveur : le ♡ existait déjà mais en `localStorage`, donc par
// navigateur — une cliente qui change de téléphone perdait tout, et l'atelier ne
// voyait rien. Le navigateur reste utilisé quand elle n'est PAS connectée, et
// `mergeFavoris` remonte cette liste dans son compte au moment où elle se
// connecte (sinon personne ne se connecte AVANT de mettre un cœur).
//
// L'e-mail vient TOUJOURS de la session signée (`readSession`), jamais du client.
// Écriture ciblée sur la seule section `favoris` : rien d'autre ne peut casser.
// =============================================================================
const FAVORIS_MAX = 200; // par cliente — largement au-delà d'un usage normal

function nettoieSlugs(liste) {
  return [...new Set((Array.isArray(liste) ? liste : [])
    .map((x) => String(x || "").trim())
    .filter((x) => x && x.length <= 120))].slice(0, FAVORIS_MAX);
}

export async function getFavoris(email) {
  const e = normEmail(email);
  if (!validEmail(e)) return [];
  const data = await getCatalogRaw(true);
  return nettoieSlugs(data.favoris?.[e]?.slugs);
}

// Ajoute ou retire un favori. Renvoie la liste à jour + l'état du cœur.
export async function toggleFavori(email, slug) {
  const e = normEmail(email);
  const s = String(slug || "").trim();
  if (!validEmail(e) || !s) return { ok: false, slugs: [] };
  const data = await getCatalogRaw(true);
  data.favoris = data.favoris || {};
  const avant = nettoieSlugs(data.favoris[e]?.slugs);
  const dedans = avant.includes(s);
  const slugs = dedans ? avant.filter((x) => x !== s) : nettoieSlugs([...avant, s]);
  data.favoris[e] = { slugs, at: Date.now() };
  await persistCatalog(data, ["favoris"]);
  return { ok: true, slugs, fav: !dedans };
}

// Fusion à la connexion : les favoris du navigateur rejoignent le compte.
// Rien n'est jamais supprimé ici — on ne fait qu'ajouter ce qui manque.
export async function mergeFavoris(email, slugs) {
  const e = normEmail(email);
  if (!validEmail(e)) return { ok: false, slugs: [], ajoutes: 0 };
  const entrants = nettoieSlugs(slugs);
  const data = await getCatalogRaw(true);
  data.favoris = data.favoris || {};
  const avant = nettoieSlugs(data.favoris[e]?.slugs);
  const manquants = entrants.filter((x) => !avant.includes(x));
  if (!manquants.length) return { ok: true, slugs: avant, ajoutes: 0 };
  const apres = nettoieSlugs([...avant, ...manquants]);
  data.favoris[e] = { slugs: apres, at: Date.now() };
  await persistCatalog(data, ["favoris"]);
  return { ok: true, slugs: apres, ajoutes: manquants.length };
}

// Tout le tableau, pour l'écran Gestion → Favoris (lecture seule).
export async function getFavorisAll() {
  const data = await getCatalogRaw(true);
  return data.favoris || {};
}

// =============================================================================
// « PRÉVENEZ-MOI SI LE PRIX BAISSE » sur un favori (19/09/2026, « applique »).
// Section `priceWatch` = { [email]: { [slug]: { base, at } } } — `base` = le
// prix au moment où la cliente coche (relevé CÔTÉ SERVEUR, jamais envoyé par le
// navigateur). Le job quotidien compare au prix du catalogue en direct : plus
// bas → UN e-mail, puis la base est ramenée au nouveau prix (pas de doublon).
// Comme les favoris : e-mail de session signée uniquement, écriture ciblée.
// =============================================================================
const PRICE_WATCH_MAX = 100; // par cliente

export async function togglePriceWatch(email, slug, on, basePrice) {
  const e = normEmail(email);
  const s = String(slug || "").trim();
  if (!validEmail(e) || !s) return { ok: false };
  const data = await getCatalogRaw(true);
  data.priceWatch = data.priceWatch || {};
  const mien = { ...(data.priceWatch[e] || {}) };
  if (on) {
    const base = Number(basePrice);
    if (!Number.isFinite(base) || base <= 0) return { ok: false };
    if (!mien[s] && Object.keys(mien).length >= PRICE_WATCH_MAX) return { ok: false };
    mien[s] = { base: Math.round(base * 100) / 100, at: Date.now() };
  } else {
    delete mien[s];
  }
  if (Object.keys(mien).length) data.priceWatch[e] = mien;
  else delete data.priceWatch[e];
  await persistCatalog(data, ["priceWatch"]);
  return { ok: true, on: !!on };
}

export async function getPriceWatch(email) {
  const e = normEmail(email);
  if (!validEmail(e)) return {};
  const data = await getCatalogRaw(true);
  return (data.priceWatch || {})[e] || {};
}

export async function getPriceWatchAll() {
  const data = await getCatalogRaw(true);
  return data.priceWatch || {};
}

// Recale la base après un e-mail envoyé (ou une hausse de prix), en une seule
// écriture pour tout un lot : { [email]: { [slug]: nouvelleBase } }.
export async function rebasePriceWatch(lot) {
  const entrees = Object.entries(lot || {});
  if (!entrees.length) return true;
  const data = await getCatalogRaw(true);
  data.priceWatch = data.priceWatch || {};
  for (const [email, slugs] of entrees) {
    const e = normEmail(email);
    const mien = data.priceWatch[e];
    if (!mien) continue;
    for (const [slug, base] of Object.entries(slugs || {})) {
      if (mien[slug] && Number.isFinite(Number(base))) {
        mien[slug] = { ...mien[slug], base: Math.round(Number(base) * 100) / 100 };
      }
    }
  }
  await persistCatalog(data, ["priceWatch"]);
  return true;
}

// ⛔ TOUTE ÉCRITURE DU STOCK PASSE PAR ICI (09/11/2026, gérant : « quand il y a des ventes, les stocks
// ne diminuent pas automatiquement »). Avant : la vente, Gestion et les achats lisaient le stock dans le
// cache de 60 s de LEUR instance du site, puis réécrivaient le document ENTIER. Avec plusieurs instances,
// une copie périmée effaçait la baisse faite par une autre (ou une baisse était calculée sur un ancien
// chiffre). Maintenant : lecture FRAÎCHE et écriture dans une même transaction ; `fn(map)` modifie la
// carte et rend `false` s'il n'y a rien à écrire. `fn` peut être rejouée : elle ne garde rien hors d'elle.
async function modifierStock(fn) {
  if (useFirestore()) {
    const db = getFirestoreDb();
    if (db) {
      try {
        const ref = db.collection(FS_COLLECTION).doc(KEY);
        const res = await db.runTransaction(async (tx) => {
          const doc = await tx.get(ref);
          let m = {};
          try { m = doc.exists ? JSON.parse(doc.data()?.json || "{}") || {} : {}; } catch { m = {}; }
          m = avecStockDepart(m);
          const retour = fn(m);
          if (retour !== false) tx.set(ref, { json: JSON.stringify(m), updatedAt: new Date().toISOString() });
          return { map: m, retour };
        });
        fsCache.stock = cacheCopy(res.map);
        fsCache.stockAt = Date.now();
        return res;
      } catch (e) {
        // La base n'a pas répondu : on N'ÉCRIT RIEN (réécrire une carte lue de travers effacerait tout le stock).
        console.error("Stock (transaction) :", e.message);
        return { map: await getStockMap().catch(() => ({})), retour: false, echec: true };
      }
    }
  }
  const map = await lireStockFrais();
  const retour = fn(map);
  if (retour !== false) await persist(map);
  return { map, retour };
}

export async function setStock(variantId, value) {
  const { map } = await modifierStock((m) => {
    if (value === null || value === "" || value === undefined) delete m[variantId]; // repasse en "non suivi"
    else m[variantId] = Math.max(0, parseInt(value, 10) || 0);
  });
  return map;
}

// Ajoute des quantités (réception d'un achat fournisseur) en UNE écriture.
// items : [{ stockId, qty }]. Une variante « non suivie » devient suivie.
export async function adjustStockMany(items) {
  const { retour } = await modifierStock((map) => {
    const applied = [];
    for (const it of items || []) {
      const id = String(it?.stockId || "").trim();
      const qty = parseInt(it?.qty, 10) || 0;
      if (!id || !qty) continue;
      const before = typeof map[id] === "number" ? map[id] : 0;
      map[id] = Math.max(0, before + qty);
      applied.push({ stockId: id, before, after: map[id], qty });
    }
    return applied.length ? applied : false;
  });
  return retour || [];
}

// =============================================================================
// ACHATS FOURNISSEURS (factures importées → stock) : historique, section `purchases`.
// =============================================================================
const PURCHASES_KEEP = 200;
export async function getPurchases() {
  const data = await getCatalogRaw(true);
  return Array.isArray(data.purchases) ? data.purchases : [];
}
export async function addPurchase(rec) {
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.purchases) ? data.purchases : [];
  const item = { id: "ach_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), ...rec };
  data.purchases = [item, ...list].slice(0, PURCHASES_KEEP);
  await persistCatalog(data, ["purchases"]);
  return item;
}

// items : [{ variantId, qty }]
export async function decrementMany(items) {
  const { map } = await modifierStock((m) => {
    let changed = false;
    for (const it of items || []) {
      if (typeof m[it.variantId] === "number") {
        m[it.variantId] = Math.max(0, m[it.variantId] - (parseInt(it.qty, 10) || 1));
        changed = true;
      }
    }
    return changed;
  });
  return map;
}

// Renvoie true si TOUTES les variantes suivies du produit sont à 0 (rupture).
// Un produit sans aucun stock suivi n'est jamais "en rupture" (stock illimité).
export function productSoldOut(product, stockMap) {
  if (!product || !Array.isArray(product.variants) || !stockMap) return false;
  const tracked = product.variants
    .map((v) => stockMap[v.stockId || v.id])
    .filter((s) => typeof s === "number");
  if (tracked.length === 0) return false; // aucune variante suivie → pas de rupture
  return tracked.every((s) => s <= 0);
}

// --- Mot de passe admin ----------------------------------------------------
// Au départ, le mot de passe est le secret Firebase ADMIN_PASSWORD. Depuis le 10/10/2026, le gérant peut le
// changer dans Gestion → Réglages : le nouveau est gardé CHIFFRÉ (scrypt + sel, jamais en clair) dans la
// section « adminAuth » ; dès qu'il existe, l'ancien (secret Firebase) ne marche plus.
// ⚠️ En cas d'oubli : supprimer le document Firestore siteConfig/catalog__adminAuth → le secret Firebase
// redevient le mot de passe.
const ADMIN_AUTH_SECTION = "adminAuth";
let adminAuthCache = { val: undefined, at: 0 };
let adminAuthFreshAt = 0;

function hashAdminPassword(pw, salt) {
  return nodeCrypto.scryptSync(String(pw), String(salt), 32).toString("hex");
}

function egalSur(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && nodeCrypto.timingSafeEqual(x, y);
}

async function readAdminAuth(fresh = false) {
  if (!fresh && adminAuthCache.val !== undefined && Date.now() - adminAuthCache.at < FS_CACHE_TTL) return adminAuthCache.val;
  let val = null;
  try {
    const db = useFirestore() ? getFirestoreDb() : null;
    if (db) {
      const snap = await db.collection(FS_COLLECTION).doc(FS_SECTION_PREFIX + ADMIN_AUTH_SECTION).get();
      if (snap.exists) val = JSON.parse(snap.data()?.json || "null");
    } else {
      val = (await getCatalogRaw(fresh))?.[ADMIN_AUTH_SECTION] || null;
    }
  } catch {
    // Lecture impossible : on garde la valeur connue (jamais d'ouverture par défaut).
    if (adminAuthCache.val !== undefined) return adminAuthCache.val;
  }
  val = val && val.hash && val.salt ? val : null;
  adminAuthCache = { val, at: Date.now() };
  return val;
}

function correspond(auth, key) {
  try { return egalSur(hashAdminPassword(key, auth.salt), auth.hash); } catch { return false; }
}

// Mot de passe du GÉRANT seulement (son mot de passe, ou une session Face ID).
async function estCleGerant(k) {
  // Clé ouverte par Face ID (15/11/2026) : jeton de session, jamais le mot de passe.
  if (k.startsWith(JETON_PREFIXE)) return sessionAdminValide(k);
  let auth = await readAdminAuth(false);
  if (auth && correspond(auth, k)) return true;
  // Le mot de passe vient peut-être d'être changé sur un autre serveur : relecture fraîche (au plus toutes les 5 s).
  if (Date.now() - adminAuthFreshAt > 5000) {
    adminAuthFreshAt = Date.now();
    auth = await readAdminAuth(true);
    if (auth && correspond(auth, k)) return true;
  }
  if (auth) return false;
  return Boolean(process.env.ADMIN_PASSWORD) && egalSur(k, process.env.ADMIN_PASSWORD);
}

/** Qui entre avec cette clé : "gerant", "assistant" ou null. */
export async function roleAdminKey(key) {
  const k = typeof key === "string" ? key : "";
  if (!k) return null;
  if (k.startsWith(REJEU_PREFIXE)) return null; // un jeton de feu vert ne vaut que dans isAdmin, pour SA demande
  if (await estCleGerant(k)) return "gerant";
  if (await estCleAssistant(k)) return "assistant";
  return null;
}

/** Vrai pour les DEUX mots de passe (lecture des écrans). Pour une action, passer par isAdmin(req). */
export async function checkAdminKey(key) {
  return Boolean(await roleAdminKey(key));
}

/** Vrai seulement pour le mot de passe du gérant (ou Face ID). */
export async function checkGerantKey(key) {
  return (await roleAdminKey(key)) === "gerant";
}

// Qui fait l'action en cours (lu par le Journal d'activité : « fait par : assistant »).
const acteurCourant = new AsyncLocalStorage();
export function acteurActuel() {
  return acteurCourant.getStore()?.par || "";
}

export async function isAdmin(req) {
  const key = req.headers.get("x-admin-key") || "";
  const url = new URL(req.url, "http://local");
  const methode = String(req.method || "GET").toUpperCase();
  // Feu vert donné par le gérant sur une demande de l'assistant : valable une fois, pour cette demande seulement.
  if (key.startsWith(REJEU_PREFIXE)) {
    const okRejeu = await consommerJetonRejeu(key, url.pathname, methode);
    if (okRejeu) acteurCourant.enterWith({ par: "assistant (feu vert du gérant)" });
    return okRejeu;
  }
  const role = await roleAdminKey(key);
  if (role === "gerant") return true;
  if (role !== "assistant") return false;
  let corps = null;
  if (methode !== "GET" && methode !== "HEAD") {
    try { corps = await req.clone().json(); } catch { corps = null; }
  }
  const { verdict, motif } = decisionAssistant(url.pathname, methode, corps);
  if (verdict === "ok") {
    acteurCourant.enterWith({ par: "assistant" });
    if (methode !== "GET" && methode !== "HEAD") {
      noterFaitAssistant({ chemin: url.pathname, methode, action: typeof corps?.action === "string" ? corps.action : "" }).catch(() => {});
    }
    return true;
  }
  if (verdict === "valider") {
    await ajouterDemandeAssistant({ chemin: url.pathname + url.search, methode, corps, motif }).catch(() => {});
  } else {
    await noterRefusAssistant({ chemin: url.pathname, methode, motif }).catch(() => {});
  }
  return false;
}

// --- Mot de passe de l'ASSISTANT (19/11/2026) -----------------------------------------------------------------
// Section « adminAssistant » : { hash, salt, at, coupeAt } (jamais en clair). Droits : src/lib/droitsAssistant.js.
// Section « demandesAssistant » : { demandes:[{id, at, chemin, methode, corps, motif, statut, decideAt, resultat, rejeu}],
// refus:[{at, chemin, methode, motif}] }. Le gérant donne son feu vert dans Réglages › Accès de l'assistant.
const ASSISTANT_SECTION = "adminAssistant";
const DEMANDES_SECTION = "demandesAssistant";
const REJEU_PREFIXE = "nvr_";
let assistantCache = { val: undefined, at: 0 };
let assistantFreshAt = 0;

async function lireSectionFraiche(nom, fresh) {
  try {
    const db = useFirestore() ? getFirestoreDb() : null;
    if (db) {
      const snap = await db.collection(FS_COLLECTION).doc(FS_SECTION_PREFIX + nom).get();
      return snap.exists ? JSON.parse(snap.data()?.json || "null") : null;
    }
    return (await getCatalogRaw(fresh))?.[nom] || null;
  } catch { return undefined; }
}

async function readAssistant(fresh = false) {
  if (!fresh && assistantCache.val !== undefined && Date.now() - assistantCache.at < FS_CACHE_TTL) return assistantCache.val;
  let val = await lireSectionFraiche(ASSISTANT_SECTION, fresh);
  if (val === undefined) return assistantCache.val ?? null; // lecture impossible : jamais d'ouverture par défaut
  val = val && val.hash && val.salt && !val.coupeAt ? val : null;
  assistantCache = { val, at: Date.now() };
  return val;
}

async function estCleAssistant(k) {
  let a = await readAssistant(false);
  if (a && correspond(a, k)) return true;
  if (Date.now() - assistantFreshAt > 5000) {
    assistantFreshAt = Date.now();
    a = await readAssistant(true);
    if (a && correspond(a, k)) return true;
  }
  return false;
}

export async function assistantInfo() {
  const raw = await lireSectionFraiche(ASSISTANT_SECTION, true);
  return { actif: Boolean(raw && raw.hash && !raw.coupeAt), at: raw?.at || null, coupeAt: raw?.coupeAt || null };
}

export async function setAssistantPassword(next) {
  const salt = nodeCrypto.randomBytes(16).toString("hex");
  const val = { hash: hashAdminPassword(next, salt), salt, at: new Date().toISOString(), coupeAt: null };
  const data = await getCatalogRaw(true);
  data[ASSISTANT_SECTION] = val;
  await persistCatalog(data, [ASSISTANT_SECTION]);
  assistantCache = { val, at: Date.now() };
  return val.at;
}

export async function couperAssistant() {
  const data = await getCatalogRaw(true);
  const cur = data[ASSISTANT_SECTION] && typeof data[ASSISTANT_SECTION] === "object" ? data[ASSISTANT_SECTION] : {};
  data[ASSISTANT_SECTION] = { ...cur, coupeAt: new Date().toISOString() };
  await persistCatalog(data, [ASSISTANT_SECTION]);
  assistantCache = { val: null, at: Date.now() };
  return true;
}

function demandesVides(v) {
  const d = v && typeof v === "object" ? v : {};
  return { demandes: Array.isArray(d.demandes) ? d.demandes : [], refus: Array.isArray(d.refus) ? d.refus : [], faits: Array.isArray(d.faits) ? d.faits : [] };
}

async function modifierDemandes(fn) {
  const data = await getCatalogRaw(true);
  const cur = demandesVides(data[DEMANDES_SECTION]);
  const next = demandesVides(fn(cur) || cur);
  next.demandes = next.demandes.slice(-80);
  next.refus = next.refus.slice(-60);
  next.faits = next.faits.slice(-150);
  data[DEMANDES_SECTION] = next;
  await persistCatalog(data, [DEMANDES_SECTION]);
  return next;
}

export async function getDemandesAssistant() {
  return demandesVides(await lireSectionFraiche(DEMANDES_SECTION, true));
}

async function ajouterDemandeAssistant({ chemin, methode, corps, motif }) {
  const brut = JSON.stringify(corps ?? null);
  const trop = brut.length > 150000;
  const d = {
    id: "da_" + nodeCrypto.randomBytes(6).toString("hex"),
    at: Date.now(), chemin: String(chemin).slice(0, 300), methode, motif: String(motif || "").slice(0, 120),
    corps: trop ? null : corps ?? null, tropGros: trop, statut: "attente",
  };
  // Une même demande envoyée deux fois de suite ne crée qu'une ligne.
  let nouvelle = false;
  await modifierDemandes((x) => {
    const deja = x.demandes.find((e) => e.statut === "attente" && e.chemin === d.chemin && JSON.stringify(e.corps) === brut);
    if (deja) return x;
    nouvelle = true;
    return { ...x, demandes: [...x.demandes, d] };
  });
  // Notification sur le téléphone du gérant (une par demande ; jamais bloquant).
  if (nouvelle) {
    import("./pushAdmin").then((m) => m.envoyerAlerteAdmin({ title: "Feu vert demandé par l'assistant", body: d.motif, url: "/gestion/acces-assistant", tag: "assistant-" + d.motif, type: "message" })).catch(() => {});
  }
  return d.id;
}

async function noterFaitAssistant({ chemin, methode, action }) {
  await modifierDemandes((x) => ({ ...x, faits: [...(x.faits || []), { at: Date.now(), chemin: String(chemin).slice(0, 200), methode, action: String(action || "").slice(0, 40) }] }));
}

async function noterRefusAssistant({ chemin, methode, motif }) {
  await modifierDemandes((x) => ({ ...x, refus: [...x.refus, { at: Date.now(), chemin: String(chemin).slice(0, 200), methode, motif }] }));
}

/** Le gérant accepte : un jeton à usage unique, valable 2 minutes, pour rejouer CETTE demande. */
export async function accepterDemandeAssistant(id) {
  const jeton = REJEU_PREFIXE + nodeCrypto.randomBytes(24).toString("hex");
  let trouvee = null;
  await modifierDemandes((x) => ({
    ...x,
    demandes: x.demandes.map((e) => {
      if (e.id !== id || e.statut !== "attente" || e.tropGros) return e;
      trouvee = e;
      return { ...e, statut: "en_cours", decideAt: Date.now(), rejeu: { h: hacherJeton(jeton), exp: Date.now() + 120000, utilise: false } };
    }),
  }));
  return trouvee ? { demande: trouvee, jeton } : null;
}

export async function finirDemandeAssistant(id, resultat) {
  await modifierDemandes((x) => ({
    ...x,
    demandes: x.demandes.map((e) => (e.id === id ? { ...e, statut: resultat?.ok ? "acceptee" : "echec", resultat: String(resultat?.texte || "").slice(0, 300), rejeu: null } : e)),
  }));
}

export async function refuserDemandeAssistant(id) {
  await modifierDemandes((x) => ({
    ...x,
    demandes: x.demandes.map((e) => (e.id === id && e.statut === "attente" ? { ...e, statut: "refusee", decideAt: Date.now() } : e)),
  }));
}

async function consommerJetonRejeu(jeton, chemin, methode) {
  const h = hacherJeton(jeton);
  let ok = false;
  try {
    await modifierDemandes((x) => ({
      ...x,
      demandes: x.demandes.map((e) => {
        const r = e.rejeu;
        if (!r || r.h !== h || r.utilise || r.exp < Date.now()) return e;
        if (String(e.chemin).split("?")[0] !== chemin || e.methode !== methode) return e;
        ok = true;
        return { ...e, rejeu: { ...r, utilise: true } };
      }),
    }));
  } catch { return false; }
  return ok;
}

export async function setAdminPassword(next) {
  const salt = nodeCrypto.randomBytes(16).toString("hex");
  const auth = { hash: hashAdminPassword(next, salt), salt, at: new Date().toISOString() };
  const data = await getCatalogRaw(true);
  data[ADMIN_AUTH_SECTION] = auth;
  await persistCatalog(data, [ADMIN_AUTH_SECTION]);
  adminAuthCache = { val: auth, at: Date.now() };
  // Changer le mot de passe déconnecte tous les appareils entrés avec Face ID (maquette Niv Admin, 15/11/2026).
  try { await modifierAdminDevices((d) => ({ ...d, devices: [], sessions: [], challenges: [] })); } catch { /* jamais bloquant */ }
  return auth.at;
}

// --- Face ID : appareils connectés (15/11/2026, maquette « Niv Admin ») ------------------------------
// Section « adminDevices » : { devices:[{id, pk, counter, transports, nom, at, lastAt}], sessions:[{h, dev, exp}],
// challenges:[{c, kind, exp}], vus:[{nom, at}] }. Un appareil = une clé d'accès (passkey) liée au téléphone ;
// une ouverture par Face ID donne un jeton de session (nvs_…) gardé chiffré (sha256) côté serveur, 30 jours.
// Le mot de passe reste valable en secours.
const DEV_SECTION = "adminDevices";
const JETON_PREFIXE = "nvs_";
const JETON_JOURS = 30;
let devCache = { val: undefined, at: 0 };
let devFreshAt = 0;

function devVide(v) {
  const d = v && typeof v === "object" ? v : {};
  return {
    devices: Array.isArray(d.devices) ? d.devices : [],
    sessions: Array.isArray(d.sessions) ? d.sessions : [],
    challenges: Array.isArray(d.challenges) ? d.challenges : [],
    vus: Array.isArray(d.vus) ? d.vus : [],
  };
}

async function readDevices(fresh = false) {
  if (!fresh && devCache.val !== undefined && Date.now() - devCache.at < FS_CACHE_TTL) return devCache.val;
  let val = null;
  try {
    const db = useFirestore() ? getFirestoreDb() : null;
    if (db) {
      const snap = await db.collection(FS_COLLECTION).doc(FS_SECTION_PREFIX + DEV_SECTION).get();
      if (snap.exists) val = JSON.parse(snap.data()?.json || "null");
    } else {
      val = (await getCatalogRaw(fresh))?.[DEV_SECTION] || null;
    }
  } catch {
    if (devCache.val !== undefined) return devCache.val;
  }
  const d = devVide(val);
  devCache = { val: d, at: Date.now() };
  return d;
}

export function hacherJeton(t) {
  return nodeCrypto.createHash("sha256").update(String(t)).digest("hex");
}

export async function getAdminDevices() {
  return readDevices(true);
}

// Lecture FRAÎCHE + écriture de cette seule section ; les sessions, défis expirés et appareils retirés sont nettoyés.
export async function modifierAdminDevices(fn) {
  const data = await getCatalogRaw(true);
  const cur = devVide(data[DEV_SECTION]);
  const next = devVide(fn(cur) || cur);
  const now = Date.now();
  const ids = new Set(next.devices.map((x) => x.id));
  next.sessions = next.sessions.filter((x) => x.exp > now && ids.has(x.dev)).slice(-60);
  next.challenges = next.challenges.filter((x) => x.exp > now).slice(-20);
  next.vus = next.vus.slice(-12);
  next.devices = next.devices.slice(-12);
  data[DEV_SECTION] = next;
  await persistCatalog(data, [DEV_SECTION]);
  devCache = { val: next, at: Date.now() };
  return next;
}

// Crée un jeton de session pour un appareil ; renvoie le jeton en clair (une seule fois).
export async function ouvrirSessionAdmin(devId) {
  const jeton = JETON_PREFIXE + nodeCrypto.randomBytes(32).toString("hex");
  const h = hacherJeton(jeton);
  const at = new Date().toISOString();
  await modifierAdminDevices((d) => ({
    ...d,
    sessions: [...d.sessions, { h, dev: devId, exp: Date.now() + JETON_JOURS * 86400000 }],
    devices: d.devices.map((x) => (x.id === devId ? { ...x, lastAt: at } : x)),
  }));
  return jeton;
}

export async function sessionAdminValide(jeton) {
  const h = hacherJeton(jeton);
  const ok = (d) => {
    const s = d.sessions.find((x) => x.h === h && x.exp > Date.now());
    return Boolean(s && d.devices.some((x) => x.id === s.dev));
  };
  if (ok(await readDevices(false))) return true;
  if (Date.now() - devFreshAt > 5000) {
    devFreshAt = Date.now();
    return ok(await readDevices(true));
  }
  return false;
}

// Appareil dont vient ce jeton (pour « cet appareil » dans la liste).
export async function appareilDuJeton(jeton) {
  if (!String(jeton || "").startsWith(JETON_PREFIXE)) return null;
  const d = await readDevices(false);
  return d.sessions.find((x) => x.h === hacherJeton(jeton))?.dev || null;
}

export async function adminPasswordInfo() {
  const auth = await readAdminAuth(true);
  return { change: Boolean(auth), at: auth?.at || null };
}

// --- Photos personnalisées par produit (ajoutées depuis l'admin) -----------
const CATALOG_KEY = "catalog";
const FS_SECTION_PREFIX = "catalog__"; // mode Firestore : un document par section
let catalogMemory = {};

// fresh = true : ignore le cache (60 s) et relit la base — OBLIGATOIRE avant
// toute écriture « lecture-modification-écriture » sensible (anti-doublon…),
// sinon on repart d'une copie périmée et on écrase ce qu'un autre serveur a
// écrit entre-temps (bug du 25/08/2026 : e-mail d'avis envoyé 3 fois).
let fsLectureEnCours = null; // relecture de la base en cours (partagée par les lectures ordinaires)
// Lit toutes les sections dans Firestore et les met en mémoire. Rend l'objet lu (à ne jamais modifier :
// les appelants reçoivent une copie), ou null si la lecture a échoué.
async function lireCatalogueFirestore(db) {
  try {
    const snap = await db.collection(FS_COLLECTION).get();
    const data = {};
    for (const doc of snap.docs) {
      if (!doc.id.startsWith(FS_SECTION_PREFIX)) continue;
      const section = doc.id.slice(FS_SECTION_PREFIX.length);
      try {
        const v = JSON.parse(doc.data()?.json || "null");
        if (v !== null && v !== undefined) data[section] = v;
      } catch {}
    }
    fsCache.catalog = data;
    fsCache.catalogAt = Date.now();
    return data;
  } catch (e) {
    console.error("Firestore lecture catalogue:", e.message);
    return null;
  }
}

async function getCatalogRaw(fresh = false) {
  if (useFirestore()) {
    // 10/12/2026 : on ne recopie plus toute la base à chaque lecture (38 copies complètes par fiche
    // produit, ≈ 3 s) : chaque section n'est recopiée que si l'appelant la lit (copieParesseuse).
    if (!fresh && fsCache.catalog && Date.now() - fsCache.catalogAt < FS_CACHE_TTL) return copieParesseuse(fsCache.catalog);
    const db = getFirestoreDb();
    if (!db) return catalogMemory;
    // Mémoire périmée : UNE seule relecture de la base à la fois. Avant, chaque lecture arrivée pendant
    // la relecture en lançait une autre (8 d'un coup pour une seule page). Une lecture « fresh » garde
    // la sienne : elle doit voir ce qui a été écrit juste avant elle.
    if (!fresh && fsLectureEnCours) {
      const partagee = await fsLectureEnCours;
      return partagee ? copieParesseuse(partagee) : catalogMemory;
    }
    const lecture = lireCatalogueFirestore(db);
    if (!fresh) fsLectureEnCours = lecture;
    try {
      const data = await lecture;
      return data ? copieParesseuse(data) : catalogMemory;
    } finally {
      if (fsLectureEnCours === lecture) fsLectureEnCours = null;
    }
  }
  const store = await getStoreSafe();
  if (store) {
    try {
      return (await store.get(CATALOG_KEY, { type: "json" })) || {};
    } catch {
      return catalogMemory;
    }
  }
  return catalogMemory;
}

// { slug: [url, url, ...] }
export async function getImageOverrides() {
  const data = await getCatalogRaw();
  return sansAncienHebergeur(data.images || {});
}

export async function setProductImages(slug, images) {
  const data = await getCatalogRaw(true); // lecture fraîche avant d'écrire
  data.images = data.images || {};
  const clean = (images || []).map((u) => String(u).trim()).filter(Boolean);
  if (clean.length) data.images[slug] = clean;
  else delete data.images[slug];
  // Audit du 08/12/2026 : en mode Firestore rien n'était écrit (seul l'ancien stockage l'était) → « enregistré »
  // affiché, rien en base. On passe par l'écriture commune, section par section.
  await persistCatalog(data, ["images"]);
  return data.images;
}

// --- Promotions (prix barré) : { variantId: prixPromo } ---------------------
export async function getPromos() {
  const data = await getCatalogRaw();
  return data.promos || {};
}

export async function setPromo(variantId, salePrice) {
  const data = await getCatalogRaw(true); // lecture fraîche avant d'écrire
  data.promos = data.promos || {};
  if (salePrice === null || salePrice === "" || salePrice === undefined) {
    delete data.promos[variantId];
  } else {
    data.promos[variantId] = Math.max(0, Math.round(parseFloat(salePrice) * 100) / 100);
  }
  // Audit du 08/12/2026 : en mode Firestore rien n'était écrit (seul l'ancien stockage l'était) → « enregistré »
  // affiché, rien en base. On passe par l'écriture commune, section par section.
  await persistCatalog(data, ["promos"]);
  return data.promos;
}

// Applique plusieurs promos en une seule lecture/écriture (rapide, pas de délai dépassé).
export async function setPromosMany(updates) {
  const data = await getCatalogRaw(true); // lecture fraîche avant d'écrire
  data.promos = data.promos || {};
  for (const u of updates || []) {
    const sp = u.salePrice;
    if (sp === null || sp === "" || sp === undefined) {
      delete data.promos[u.variantId];
    } else {
      data.promos[u.variantId] = Math.max(0, Math.round(parseFloat(sp) * 100) / 100);
    }
  }
  // Audit du 08/12/2026 : en mode Firestore rien n'était écrit (seul l'ancien stockage l'était) → « enregistré »
  // affiché, rien en base. On passe par l'écriture commune, section par section.
  await persistCatalog(data, ["promos"]);
  return data.promos;
}

// --- Modifications de produits faites depuis l'admin -----------------------
// overrides : { slug: { name, tagline, title, descriptionHtml, category,
//                       subcategory, type, hidden, prices:{variantId:nb} } }
export async function getProductOverrides() {
  const data = await getCatalogRaw();
  return data.overrides || {};
}

// Taxonomie réglée depuis l'admin : { categories:[{slug,label,short}],
// subcategories:{cat:[{slug,label}]}, productOrder:{cat:[slug,...]} }.
// Vide = on utilise la taxonomie du code (products.js) en repli.
export async function getTaxonomy() {
  const data = await getCatalogRaw();
  return data.taxonomy || {};
}

export async function saveTaxonomy(next) {
  const data = await getCatalogRaw();
  data.taxonomy = next && typeof next === "object" ? next : {};
  await persistCatalog(data);
  return data.taxonomy;
}

export async function setProductOverride(slug, patch) {
  const data = await getCatalogRaw();
  data.overrides = data.overrides || {};
  const cur = data.overrides[slug] || {};
  const next = { ...cur, ...patch };
  Object.keys(next).forEach((k) => {
    if (next[k] === "" || next[k] === null || next[k] === undefined) delete next[k];
  });
  if (Object.keys(next).length === 0) delete data.overrides[slug];
  else data.overrides[slug] = next;
  await persistCatalog(data);
  return data.overrides[slug] || {};
}

// Efface TOUTES les modifications admin d'un produit (revient au code) +
// son prix promo. Sert quand une vieille modif bloque un changement du code.
export async function resetProductToCode(slug) {
  const data = await getCatalogRaw();
  if (data.overrides) delete data.overrides[slug];
  // on retire aussi les éventuels prix promo liés à ce produit (par variante)
  await persistCatalog(data);
  return true;
}

// Enregistre en UNE seule écriture : les modifications produit (override) ET
// les prix promo des variantes. Évite que deux écritures successives sur le
// même stockage (cohérence différée) ne s'écrasent l'une l'autre.
export async function saveProductEditAtomic(slug, overridePatch, promoUpdates) {
  // Lecture FRAÎCHE (22/10/2026) : avec le cache de 60 s, une autre instance pouvait écrire
  // les réglages produit pendant ce temps et l'enregistrement les écrasait (même famille que crystalZones).
  const data = await getCatalogRaw(true);
  // 1) Override produit (nom, prix, etc.)
  data.overrides = data.overrides || {};
  const cur = data.overrides[slug] || {};
  const next = { ...cur, ...overridePatch };
  Object.keys(next).forEach((k) => {
    if (next[k] === "" || next[k] === null || next[k] === undefined) delete next[k];
  });
  if (Object.keys(next).length === 0) delete data.overrides[slug];
  else data.overrides[slug] = next;
  // 2) Prix promo des variantes (remise en %)
  if (Array.isArray(promoUpdates)) {
    data.promos = data.promos || {};
    for (const u of promoUpdates) {
      if (typeof u.salePrice === "number") data.promos[u.variantId] = u.salePrice;
      else delete data.promos[u.variantId];
    }
  }
  await persistCatalog(data, ["overrides", "promos"]);
  return data.overrides[slug] || {};
}

// Efface TOUS les prix enregistrés à la main (overrides) en une seule écriture,
// pour revenir aux prix du catalogue (code). Évite les écritures multiples qui
// se chevauchent sur le stockage Netlify (cohérence différée).
export async function clearAllPriceOverrides() {
  const data = await getCatalogRaw();
  const overrides = data.overrides || {};
  let count = 0;
  for (const slug of Object.keys(overrides)) {
    if (overrides[slug] && overrides[slug].prices) {
      delete overrides[slug].prices;
      count += 1;
      if (Object.keys(overrides[slug]).length === 0) delete overrides[slug];
    }
  }
  data.overrides = overrides;
  await persistCatalog(data);
  return count;
}

// --- BAT / Discussion par commande (validation avant gravure) --------------
// Blobs : data.bat = { [orderId]: { token, status, customerEmail, customerName,
// ref, messages: [{ from:"atelier"|"cliente", text, image, decision, at }] } }
function newBatToken() {
  return (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 24);
}

export async function getBatThread(orderId) {
  const data = await getCatalogRaw();
  return (data.bat || {})[orderId] || null;
}

export async function getBatThreadByToken(token) {
  const t = String(token || "").trim();
  if (!t) return null;
  const data = await getCatalogRaw();
  const bat = data.bat || {};
  for (const id of Object.keys(bat)) {
    if (bat[id]?.token === t) return { orderId: id, ...bat[id] };
  }
  return null;
}

// Message de l'atelier (aperçu/texte). Crée le fil si besoin. Écriture unique.
export async function batAtelierMessage(orderId, info = {}) {
  const id = String(orderId || "").trim();
  if (!id) return null;
  const data = await getCatalogRaw(true);
  data.bat = data.bat || {};
  const th = data.bat[id] || { token: newBatToken(), status: "en_attente", ref: info.ref || "", messages: [] };
  if (info.customerEmail) th.customerEmail = info.customerEmail;
  if (info.customerName) th.customerName = info.customerName;
  if (info.ref) th.ref = info.ref;
  th.messages.push({ from: "atelier", text: (info.text || "").toString(), image: (info.image || "").toString(), at: Number(info.at) || Date.now() });
  // Un simple message de suivi (réponse validée par le gérant) ne remet pas le
  // fil « en attente de validation » : seul un aperçu/BAT le fait.
  if (!info.keepStatus) th.status = "en_attente";
  th.clientUnread = false; // on répond → plus de « non lu »
  th.updatedAt = Date.now();
  data.bat[id] = th;
  await persistCatalog(data, ["bat"]);
  return th;
}

// Importe des réponses reçues par e-mail (Gmail) dans le fil d'aperçu d'une
// commande. Dédoublonnage par identifiant Gmail (jamais deux fois le même mail).
// msgs = [{ gmailId, text, at }]. Écriture unique si au moins un ajout.
export async function batImportEmails(orderId, msgs = []) {
  const id = String(orderId || "").trim();
  if (!id || !Array.isArray(msgs) || !msgs.length) return 0;
  const data = await getCatalogRaw(true);
  const th = (data.bat || {})[id];
  if (!th) return 0;
  th.importedGmailIds = th.importedGmailIds || [];
  let added = 0;
  for (const m of msgs) {
    const gid = String(m?.gmailId || "").trim();
    if (!gid || th.importedGmailIds.includes(gid)) continue;
    const msg = { from: "cliente", text: String(m?.text || "").trim(), at: Number(m?.at) || Date.now(), viaEmail: true, gmailId: gid };
    const ph = (Array.isArray(m?.photos) ? m.photos : []).map((x) => String(x || "").trim()).filter((x) => /^[A-Za-z0-9_-]{8,64}$/.test(x)).slice(0, 3);
    if (ph.length) msg.photos = ph;
    if (m?.decision === "valide" || m?.decision === "modif") msg.decision = m.decision;
    th.messages.push(msg);
    th.importedGmailIds.push(gid);
    if (msg.decision === "valide") th.status = "valide";
    added++;
  }
  if (added) {
    th.status = th.status === "valide" ? "valide" : "modif_demandee";
    th.clientUnread = true; // pastille « nouvelle réponse » sur la commande
    th.updatedAt = Date.now();
    data.bat[id] = th;
    await persistCatalog(data, ["bat"]);
  }
  return added;
}

// Crée le fil de communication d'une commande s'il n'existe pas encore (sans
// message) : sert quand une cliente écrit AVANT qu'on lui ait envoyé quoi que ce
// soit — son e-mail doit quand même être tracé dans sa commande.
export async function ensureCommThread(orderId, info = {}) {
  const id = String(orderId || "").trim();
  if (!id) return null;
  const data = await getCatalogRaw(true);
  data.bat = data.bat || {};
  if (data.bat[id]) return data.bat[id];
  const th = { token: newBatToken(), status: "discussion", ref: info.ref || "", messages: [], importedGmailIds: [], updatedAt: Date.now() };
  if (info.customerEmail) th.customerEmail = info.customerEmail;
  if (info.customerName) th.customerName = info.customerName;
  data.bat[id] = th;
  await persistCatalog(data, ["bat"]);
  return th;
}

// -----------------------------------------------------------------------------
// BOÎTE MAIL SURVEILLÉE : mémoire des e-mails déjà traités par l'assistant
// (section `inboxSeen`), pour ne jamais préparer deux fois la même réponse.
// -----------------------------------------------------------------------------
const INBOX_KEEP = 600;
export async function getInboxState() {
  const data = await getCatalogRaw(true);
  const st = data.inboxSeen || {};
  return { ids: st.ids || {}, lastRun: Number(st.lastRun) || 0, lastResult: st.lastResult || null };
}
export async function saveInboxState({ ids, lastRun, lastResult }) {
  const data = await getCatalogRaw(true);
  const cur = data.inboxSeen || {};
  const merged = { ...(cur.ids || {}), ...(ids || {}) };
  // On garde les plus récents seulement.
  const keys = Object.keys(merged).sort((a, b) => (merged[b] || 0) - (merged[a] || 0)).slice(0, INBOX_KEEP);
  const kept = {}; for (const k of keys) kept[k] = merged[k];
  data.inboxSeen = { ids: kept, lastRun: Number(lastRun) || cur.lastRun || 0, lastResult: lastResult || cur.lastResult || null };
  await persistCatalog(data, ["inboxSeen"]);
  return data.inboxSeen;
}

// Importe dans le fil d'une commande des messages ENVOYÉS par nous par e-mail
// (Gmail « envoyés », réponses faites à la main). Dédoublonnage par id Gmail.
export async function batImportOutgoing(orderId, msgs = []) {
  const id = String(orderId || "").trim();
  if (!id || !Array.isArray(msgs) || !msgs.length) return 0;
  const data = await getCatalogRaw(true);
  const th = (data.bat || {})[id];
  if (!th) return 0;
  th.importedGmailIds = th.importedGmailIds || [];
  let added = 0;
  for (const m of msgs) {
    const gid = String(m?.gmailId || "").trim();
    if (!gid || th.importedGmailIds.includes(gid)) continue;
    th.messages.push({ from: "atelier", text: String(m?.text || "").trim(), at: Number(m?.at) || Date.now(), viaEmail: true, gmailId: gid });
    th.importedGmailIds.push(gid);
    added++;
  }
  if (added) {
    th.messages.sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0));
    th.updatedAt = Date.now();
    data.bat[id] = th;
    await persistCatalog(data, ["bat"]);
  }
  return added;
}

// Importe l'HISTORIQUE complet d'une cliente dans le fil d'une commande
// (e-mails reçus ET envoyés, anciens compris, + messages du dossier : formulaire
// de contact, page « Répondre »…). Contrairement à batImportEmails, c'est un
// RATTRAPAGE : ne change ni le statut du fil ni la pastille « non lu ».
// msgs = [{ key, from: "cliente"|"atelier", text, at, subject }]. Doublons évités
// par clé, et par proximité (même sens, ±10 min) avec un message déjà présent —
// un e-mail envoyé par le site est aussi dans les « envoyés » Gmail.
export async function batImportHistorique(orderId, msgs = [], info = {}) {
  const id = String(orderId || "").trim();
  if (!id || !Array.isArray(msgs) || !msgs.length) return 0;
  const data = await getCatalogRaw(true);
  data.bat = data.bat || {};
  let th = data.bat[id];
  if (!th) {
    th = { token: newBatToken(), status: "discussion", ref: info.ref || "", messages: [], importedGmailIds: [], updatedAt: Date.now() };
    if (info.customerEmail) th.customerEmail = info.customerEmail;
    if (info.customerName) th.customerName = info.customerName;
  }
  th.importedGmailIds = th.importedGmailIds || [];
  const debut = (t) => String(t || "").replace(/\s+/g, " ").trim().slice(0, 60).toLowerCase();
  let added = 0;
  for (const m of msgs) {
    const key = String(m?.key || "").trim();
    const text = String(m?.text || "").trim();
    if (!key || !text || th.importedGmailIds.includes(key)) continue;
    const from = m.from === "cliente" ? "cliente" : "atelier";
    const at = Number(m.at) || Date.now();
    const doublon = th.messages.some((x) => x.from === from && Math.abs((Number(x.at) || 0) - at) < 10 * 60 * 1000
      && (from === "atelier" || debut(x.text) === debut(text)));
    th.importedGmailIds.push(key);
    if (doublon) continue;
    const ph = (Array.isArray(m.photos) ? m.photos : []).map((x) => String(x || "").trim()).filter((x) => /^[A-Za-z0-9_-]{8,64}$/.test(x)).slice(0, 3);
    th.messages.push({ from, text: text.slice(0, 3000), at, viaEmail: true, gmailId: key, historique: true, imagesLu: true, ...(ph.length ? { photos: ph } : {}), ...(m.subject ? { subject: String(m.subject).slice(0, 200) } : {}) });
    added++;
  }
  th.messages.sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0));
  th.historiqueAt = Date.now();
  data.bat[id] = th;
  await persistCatalog(data, ["bat"]);
  return added;
}

// Tous les fils de commande (lecture du cache, pour l'historique affiché dans Gestion).
export async function getBatTousLesFils() {
  const data = await getCatalogRaw();
  return data.bat || {};
}

// Images retrouvées dans des e-mails déjà rangés (02/11/2026) : { gmailId: [ids] }.
// Marque chaque message relu (`imagesLu`) pour ne jamais le relire.
export async function batAjouterImages(orderId, parGmailId = {}) {
  const id = String(orderId || "").trim();
  const cles = Object.keys(parGmailId || {});
  if (!id || !cles.length) return 0;
  const data = await getCatalogRaw(true);
  const th = data.bat?.[id];
  if (!th) return 0;
  let n = 0;
  for (const m of th.messages || []) {
    if (!m.gmailId || !cles.includes(m.gmailId)) continue;
    const ph = (parGmailId[m.gmailId] || []).map((x) => String(x || "").trim()).filter((x) => /^[A-Za-z0-9_-]{8,64}$/.test(x)).slice(0, 3);
    if (ph.length && !(m.photos || []).length) { m.photos = ph; n++; }
    m.imagesLu = true;
  }
  await persistCatalog(data, ["bat"]);
  return n;
}

// =============================================================================
// DOSSIER DE COMMUNICATION PAR CLIENTE (section `comms`, clé = e-mail) :
// TOUT ce qui est échangé (e-mails reçus, e-mails envoyés — par le site OU à la
// main depuis Gmail —, formulaire de contact) est rangé ici, avec ou sans
// commande. Le fil de la commande garde en plus ce qui la concerne.
// message = { id, from: "cliente"|"nous", at, text, subject, via, orderId, orderRef, gmailId }
// =============================================================================
const COMMS_PER_CLIENT = 300;
const COMMS_CLIENTS_MAX = 3000;
export async function logComm({ email, name = "", from, text, subject = "", at = 0, via = "", orderId = "", orderRef = "", gmailId = "", dedupeWindowMs = 0, photos = [] }) {
  const e = normEmail(email);
  if (!validEmail(e) || !String(text || "").trim()) return null;
  const data = await getCatalogRaw(true);
  data.comms = data.comms || {};
  const dossier = data.comms[e] || { name: "", messages: [] };
  if (name && !dossier.name) dossier.name = String(name).slice(0, 120);
  const gid = String(gmailId || "").trim();
  if (gid && dossier.messages.some((m) => m.gmailId === gid)) return null; // déjà rangé
  // Même message déjà rangé par une autre voie (ex. envoyé par le site ET retrouvé
  // dans les « envoyés » Gmail) : on garde le premier.
  const when = Number(at) || Date.now();
  if (dedupeWindowMs > 0 && dossier.messages.some((m) => m.from === (from === "nous" ? "nous" : "cliente") && Math.abs((m.at || 0) - when) < dedupeWindowMs)) return null;
  const msg = {
    id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    from: from === "nous" ? "nous" : "cliente",
    at: Number(at) || Date.now(),
    text: String(text).slice(0, 6000),
    subject: String(subject || "").slice(0, 200),
    via: String(via || "").slice(0, 30),
    orderId: String(orderId || "").slice(0, 80), orderRef: String(orderRef || "").slice(0, 40),
    gmailId: gid.slice(0, 80),
  };
  // Photos jointes par la cliente (01/11/2026) : identifiants /api/img/<id>, 3 max.
  const ph = (Array.isArray(photos) ? photos : []).map((x) => String(x || "").trim()).filter((x) => /^[A-Za-z0-9_-]{8,64}$/.test(x)).slice(0, 3);
  if (ph.length) msg.photos = ph;
  dossier.messages.push(msg);
  dossier.messages.sort((a, b) => (a.at || 0) - (b.at || 0));
  if (dossier.messages.length > COMMS_PER_CLIENT) dossier.messages = dossier.messages.slice(-COMMS_PER_CLIENT);
  dossier.updatedAt = Date.now();
  data.comms[e] = dossier;
  const keys = Object.keys(data.comms);
  if (keys.length > COMMS_CLIENTS_MAX) {
    keys.sort((a, b) => (data.comms[a].updatedAt || 0) - (data.comms[b].updatedAt || 0));
    for (const k of keys.slice(0, keys.length - COMMS_CLIENTS_MAX)) delete data.comms[k];
  }
  // UN MESSAGE DE L'ATELIER = LA DEMANDE EST TRAITÉE (19/09/2026). Quand on écrit à
  // une cliente par N'IMPORTE QUEL canal (Messages clients, commande, envoi programmé),
  // la réponse que l'agent avait préparée pour elle n'a plus lieu d'être : on la
  // classe. Sinon elle restait « à valider » dans le tableau de bord, la pastille
  // « à traiter » et l'Assistant, alors que la cliente avait déjà sa réponse
  // (constaté avec TRAN et Alicia, répondues le 17/09 par Messages clients).
  const sections = ["comms"];
  if (msg.from === "nous" && classerPendingPourEmail(data, e, msg.at, via)) sections.push("pendingReplies");
  await persistCatalog(data, sections);
  return msg;
}

// Classe (dismissed) les réponses préparées encore « pending » pour cette adresse,
// antérieures au message de l'atelier. Renvoie true si quelque chose a changé.
function classerPendingPourEmail(data, email, atelierAt, via = "") {
  let change = false;
  for (const it of Object.values(data.pendingReplies || {})) {
    if (it.status !== "pending") continue;
    if (normEmail(it.email) !== email) continue;
    if ((Number(it.at) || 0) > (Number(atelierAt) || 0) + 60000) continue; // demande plus récente : on la garde
    it.status = "dismissed";
    it.resolvedAt = Date.now();
    it.resolvedVia = String(via || "autre canal").slice(0, 30);
    change = true;
  }
  return change;
}

// Auto-réparation à la lecture : une réponse « à valider » dont l'adresse a reçu un
// message de l'atelier PLUS RÉCENT (dossier de communication) est classée. Rattrape
// tout ce qui a été répondu avant le 19/09 par un autre canal.
export async function purgeAnsweredPendingReplies() {
  const data = await getCatalogRaw(true);
  let change = false;
  for (const it of Object.values(data.pendingReplies || {})) {
    if (it.status !== "pending") continue;
    const dossier = (data.comms || {})[normEmail(it.email)];
    if (!dossier) continue;
    const repondu = (dossier.messages || []).some((m) => m.from === "nous" && (Number(m.at) || 0) > (Number(it.at) || 0) + 60000);
    if (!repondu) continue;
    it.status = "dismissed"; it.resolvedAt = Date.now(); it.resolvedVia = "deja-repondu";
    change = true;
  }
  if (change) await persistCatalog(data, ["pendingReplies"]);
  return change;
}
export async function getCommsFor(email) {
  const e = normEmail(email);
  const data = await getCatalogRaw(true);
  const d = (data.comms || {})[e];
  return d ? { name: d.name || "", messages: d.messages || [], updatedAt: d.updatedAt || 0 } : { name: "", messages: [], updatedAt: 0 };
}
// Aperçu léger pour le CRM : nombre de messages + date du dernier, par e-mail.
// Section `comms` brute (dossiers complets, clé = e-mail). Sert au ciblage de
// l'offre gravure offerte : distinguer une VRAIE conversation (la cliente nous
// a écrit, devis par e-mail) d'un simple e-mail automatique de bienvenue.
export async function getCommsAll() {
  const data = await getCatalogRaw();
  return data.comms || {};
}

export async function getCommsMeta() {
  const data = await getCatalogRaw();
  const out = {};
  for (const [e, d] of Object.entries(data.comms || {})) {
    const last = (d.messages || [])[d.messages.length - 1];
    out[e] = { count: (d.messages || []).length, lastAt: last?.at || 0, lastFrom: last?.from || "" };
  }
  return out;
}

// =============================================================================
// RESTAURANTS & BARS — PROSPECTION B2B (section `prospects`, clé = e-mail de
// l'établissement). Séparés des clientes : une réponse d'un établissement démarché
// est reconnue (adresse, fil Gmail ou domaine pro — trouverProspect) et rangée ICI,
// pas comme une demande de cliente (pas de brouillon de l'agent B2C).
// p = { name, ville, type, source, verifie, statut, note, ajouteAt, envoyeAt,
//       nbEnvois, threadIds[], reponduAt, nonLu, reponses[{at, from, extrait, via, gmailId}] }
// Écritures FRAÎCHES et limitées à la section, clé par clé (jamais de remplacement
// en bloc — règle de l'incident du 26/09/2026).
// =============================================================================
const PROSPECTS_MAX = 3000;
// Dérivé de PROSPECT_STATUTS (prospects.js) — UNE SEULE SOURCE. Incident du
// 26/09/2026 : cette liste avait sa propre copie, oubliée lors de l'ajout du
// statut « invalide » → `updateProspect` répondait {ok:true} sans rien changer.
const PROSPECT_STATUTS_OK = Object.keys(PROSPECT_STATUTS);

export async function getProspectsAll(fresh = false) {
  const data = await getCatalogRaw(fresh);
  return data.prospects || {};
}

export async function upsertProspects(list) {
  const data = await getCatalogRaw(true);
  data.prospects = data.prospects || {};
  let ajoutes = 0, deja = 0;
  for (const it of Array.isArray(list) ? list : []) {
    const e = normEmail(it?.email);
    if (!validEmail(e)) continue;
    const cur = data.prospects[e];
    if (cur) {
      // Déjà connu : on complète seulement ce qui manque (jamais d'écrasement).
      for (const k of ["name", "ville", "type", "source"]) if (!cur[k] && it[k]) cur[k] = String(it[k]).slice(0, k === "source" ? 300 : 120);
      deja++;
      continue;
    }
    if (Object.keys(data.prospects).length >= PROSPECTS_MAX) break;
    data.prospects[e] = {
      name: String(it.name || "").slice(0, 120), ville: String(it.ville || "").slice(0, 60),
      type: String(it.type || "").slice(0, 80), source: String(it.source || "").slice(0, 300),
      verifie: Boolean(it.verifie), statut: "a_contacter", note: "", ajouteAt: Date.now(),
      envoyeAt: 0, nbEnvois: 0, threadIds: [], reponduAt: 0, nonLu: false, reponses: [],
    };
    ajoutes++;
  }
  await persistCatalog(data, ["prospects"]);
  return { ajoutes, deja };
}

export async function updateProspect(email, patch = {}) {
  const e = normEmail(email);
  const data = await getCatalogRaw(true);
  const p = (data.prospects || {})[e];
  if (!p) return null;
  if (patch.verifie !== undefined) p.verifie = Boolean(patch.verifie);
  if (patch.nonLu !== undefined) p.nonLu = Boolean(patch.nonLu);
  // Un statut inconnu est un VRAI échec (avant : ignoré en silence, {ok:true}
  // trompeur — incident du 26/09/2026).
  if (patch.statut !== undefined) {
    if (!PROSPECT_STATUTS_OK.includes(patch.statut)) return { error: "statut inconnu" };
    p.statut = patch.statut;
  }
  for (const k of ["note", "name", "ville", "type"]) {
    if (patch[k] !== undefined) p[k] = String(patch[k] || "").slice(0, k === "note" ? 1000 : 120);
  }
  await persistCatalog(data, ["prospects"]);
  return p;
}

export async function deleteProspect(email) {
  const e = normEmail(email);
  const data = await getCatalogRaw(true);
  if (!(data.prospects || {})[e]) return false;
  delete data.prospects[e];
  await persistCatalog(data, ["prospects"]);
  return true;
}

// Avant un envoi : l'adresse est-elle un établissement démarché, et a-t-il
// demandé à ne plus être contacté ? (lecture seule)
export async function prospectPourEnvoi(email) {
  const e = normEmail(email);
  const p = ((await getCatalogRaw(true)).prospects || {})[e];
  return p ? { key: e, stop: p.statut === "stop" } : null;
}

// Après un envoi réussi à un établissement démarché : date, compteur, fil Gmail
// (pour reconnaître une réponse venue d'une autre boîte). Ne fait rien pour une cliente.
export async function markProspectSent(email, { threadId = "", at = 0 } = {}) {
  const e = normEmail(email);
  const data = await getCatalogRaw(true);
  const p = (data.prospects || {})[e];
  if (!p) return false;
  p.envoyeAt = Number(at) || Date.now();
  p.nbEnvois = (Number(p.nbEnvois) || 0) + 1;
  if (p.statut === "a_contacter") p.statut = "envoye";
  p.nonLu = false; // nous venons de lui écrire : sa dernière réponse est traitée
  const tid = String(threadId || "").trim();
  if (tid && !(p.threadIds || []).includes(tid)) p.threadIds = [...(p.threadIds || []), tid].slice(-10);
  await persistCatalog(data, ["prospects"]);
  return true;
}

// Un e-mail reçu (boîte surveillée ou bouton « Répondre ») vient-il d'un
// établissement démarché ? Si oui : rangé dans sa fiche, statut « A répondu »
// (ou « Ne plus contacter » s'il demande STOP), pastille « non lu ».
// Renvoie { key, stop, deja } ou null (ce n'est pas un établissement démarché).
export async function recordProspectReply({ email, threadId = "", text = "", at = 0, via = "", gmailId = "" }) {
  const data = await getCatalogRaw(true);
  const key = trouverProspect(data.prospects || {}, { email, threadId });
  if (!key) return null;
  const p = data.prospects[key];
  const gid = String(gmailId || "").trim();
  p.reponses = Array.isArray(p.reponses) ? p.reponses : [];
  if (gid && p.reponses.some((r) => r.gmailId === gid)) return { key, stop: p.statut === "stop", deja: true };
  // Avis de non-distribution (adresse morte) : Gmail le renvoie dans le MÊME
  // fil que notre envoi → `trouverProspect` le rapproche à tort d'une vraie
  // réponse. Incident du 26/09/2026 : 3 adresses mortes comptées « a répondu ».
  const bounce = estAvisNonDistribution(email);
  const stop = !bounce && demandeStop(text);
  const quand = Number(at) || Date.now();
  p.reponses.push({ at: quand, from: normEmail(email), extrait: String(text || "").slice(0, 600), via: String(via || "").slice(0, 20), gmailId: gid.slice(0, 80), bounce });
  p.reponses = p.reponses.slice(-20);
  if (bounce) {
    // Jamais « a répondu », jamais de pastille « nouvelle réponse » : c'est
    // un échec technique, pas un signe d'intérêt. Le statut STOP est gardé
    // s'il l'était déjà (une adresse morte ne peut évidemment plus écrire STOP).
    if (p.statut !== "stop") p.statut = "invalide";
  } else {
    p.reponduAt = Math.max(Number(p.reponduAt) || 0, quand);
    p.statut = stop || p.statut === "stop" ? "stop" : "repondu";
    p.nonLu = true;
  }
  await persistCatalog(data, ["prospects"]);
  return { key, stop, bounce, deja: false };
}

// Métadonnées légères de tous les fils d'aperçu (pour la vérification globale
// des nouvelles réponses + les pastilles côté Commandes).
export async function getBatThreadsMeta() {
  const data = await getCatalogRaw();
  const bat = data.bat || {};
  return Object.keys(bat).map((orderId) => {
    const th = bat[orderId] || {};
    const msgs = th.messages || [];
    const lastAtelierAt = msgs
      .filter((m) => m.from === "atelier")
      .reduce((mx, m) => Math.max(mx, Number(m.at) || 0), 0);
    // Dernier message de la cliente (pour l'aperçu dans le widget).
    const lastClient = [...msgs].reverse().find((m) => m.from === "cliente") || null;
    return {
      orderId,
      customerEmail: th.customerEmail || "",
      customerName: th.customerName || "",
      ref: th.ref || "",
      status: th.status || "",
      lastAtelierAt,
      lastClientText: lastClient ? String(lastClient.text || "").trim() : "",
      lastClientAt: lastClient ? (Number(lastClient.at) || 0) : 0,
      importedGmailIds: th.importedGmailIds || [],
      clientUnread: Boolean(th.clientUnread),
    };
  });
}

// Marque le fil d'une commande comme lu (retire la pastille). Écriture unique.
export async function markBatRead(orderId) {
  const id = String(orderId || "").trim();
  if (!id) return false;
  const data = await getCatalogRaw(true);
  const th = (data.bat || {})[id];
  if (th && th.clientUnread) {
    th.clientUnread = false;
    data.bat[id] = th;
    await persistCatalog(data, ["bat"]);
  }
  return true;
}

// Plusieurs fils marqués lus d'un coup (bouton « Retirer » de l'accueil, 30/10/2026). Une seule écriture.
// Ne supprime RIEN : les messages restent dans le fil de chaque commande.
export async function markBatReadMany(orderIds) {
  const ids = [...new Set((orderIds || []).map((x) => String(x || "").trim()).filter(Boolean))];
  if (!ids.length) return 0;
  const data = await getCatalogRaw(true);
  let n = 0;
  for (const id of ids) {
    const th = (data.bat || {})[id];
    if (th && th.clientUnread) { th.clientUnread = false; data.bat[id] = th; n++; }
  }
  if (n) await persistCatalog(data, ["bat"]);
  return n;
}

// Journalise un e-mail ENVOYÉ à la cliente dans le fil de sa commande (suivi de
// tous les messages). Léger : n'ajoute qu'une entrée « atelier » et NE TOUCHE PAS
// au statut du BAT ni à la pastille « non lu » (ce n'est qu'un journal d'envoi).
// Crée le fil s'il n'existe pas (statut vide → pas de faux « en attente »).
export async function logOrderEmail(orderId, { subject = "", text = "", customerEmail = "", customerName = "", ref = "" } = {}) {
  const id = String(orderId || "").trim();
  if (!id) return null;
  const data = await getCatalogRaw();
  data.bat = data.bat || {};
  const th = data.bat[id] || { token: newBatToken(), status: "", ref: ref || "", messages: [] };
  if (customerEmail && !th.customerEmail) th.customerEmail = customerEmail;
  if (customerName && !th.customerName) th.customerName = customerName;
  if (ref && !th.ref) th.ref = ref;
  const body = [subject ? `« ${subject} »` : "", (text || "").toString()].filter(Boolean).join("\n");
  th.messages.push({ from: "atelier", text: `📧 E-mail envoyé ${body}`.trim(), at: Date.now(), viaEmail: true, kind: "log" });
  th.updatedAt = Date.now();
  data.bat[id] = th;
  await persistCatalog(data);
  return th;
}

// =============================================================================
// MESSAGES PROGRAMMÉS (file d'attente) + REGISTRE anti-doublon des règles auto.
// Stockés dans le blob catalogue : data.scheduled = [ {id,to,name,subject,body,
// sendAt,createdAt,sent,sentAt,error,source,orderId} ], data.autoSent = {ruleId:{orderId:true}}.
// =============================================================================
function newId(p) { return p + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }

export async function getScheduledEmails() {
  const data = await getCatalogRaw();
  return data.scheduled || [];
}

export async function addScheduledEmail({ to, name, subject, body, sendAt, source, orderId, imageUrl }) {
  const data = await getCatalogRaw(true); // lecture FRAÎCHE (09/12/2026 : deux envois programmés coup sur coup → le 1er effacé)
  data.scheduled = data.scheduled || [];
  const item = {
    id: newId("sch_"),
    to: String(to || "").trim(),
    name: String(name || "").trim(),
    subject: String(subject || "").slice(0, 200),
    body: String(body || "").slice(0, 6000),
    sendAt: Number(sendAt) || Date.now(),
    createdAt: Date.now(),
    sent: false, sentAt: 0, error: "",
    source: source || "manuel",
    orderId: orderId || "",
    // Image affichée en haut du mail (adresse hébergée, ex. /api/img/<ref>).
    imageUrl: String(imageUrl || "").trim().slice(0, 500),
  };
  data.scheduled.push(item);
  // On garde la file raisonnable (200 derniers).
  if (data.scheduled.length > 200) data.scheduled = data.scheduled.slice(-200);
  await persistCatalog(data, ["scheduled"]);
  return item;
}

export async function cancelScheduledEmail(id) {
  const data = await getCatalogRaw(true); // lecture FRAÎCHE (09/12/2026 : deux envois programmés coup sur coup → le 1er effacé)
  const before = (data.scheduled || []).length;
  data.scheduled = (data.scheduled || []).filter((s) => s.id !== id);
  if (data.scheduled.length !== before) await persistCatalog(data, ["scheduled"]);
  return true;
}

export async function markScheduledSent(id, { ok, error } = {}) {
  const data = await getCatalogRaw(true); // lecture FRAÎCHE (09/12/2026 : deux envois programmés coup sur coup → le 1er effacé)
  const s = (data.scheduled || []).find((x) => x.id === id);
  if (s) {
    s.sent = Boolean(ok);
    s.sentAt = Date.now();
    s.error = ok ? "" : String(error || "").slice(0, 600);
    await persistCatalog(data, ["scheduled"]);
  }
  return s || null;
}

// Registre anti-doublon des règles automatiques (une règle ne s'envoie qu'une
// fois par commande).
export async function hasAutoSent(ruleId, orderId) {
  const data = await getCatalogRaw(true); // lecture FRAÎCHE : un cache périmé = e-mail en double
  return Boolean(data.autoSent?.[ruleId]?.[orderId]);
}

// Lettres programmées (section « lettresProgrammees » : { [clé]: { lots:[{id, signature, corps, fait, enCoursAt, resultat}], recapEnvoye } }).
export async function lireLettresProgrammees() {
  const data = await getCatalogRaw(true);
  return data.lettresProgrammees && typeof data.lettresProgrammees === "object" ? data.lettresProgrammees : {};
}
export async function modifierLettresProgrammees(fn) {
  const data = await getCatalogRaw(true);
  const cur = data.lettresProgrammees && typeof data.lettresProgrammees === "object" ? data.lettresProgrammees : {};
  data.lettresProgrammees = fn(cur) || cur;
  await persistCatalog(data, ["lettresProgrammees"]);
  return data.lettresProgrammees;
}

// Toutes les clés déjà servies d'une règle (campagne e-mail envoyée par lots : qui l'a déjà reçue). Lecture FRAÎCHE.
export async function getAutoSentMap(ruleId) {
  const data = await getCatalogRaw(true);
  return { ...(data.autoSent?.[ruleId] || {}) };
}

export async function markAutoSent(ruleId, orderId) {
  const data = await getCatalogRaw(true);
  data.autoSent = data.autoSent || {};
  data.autoSent[ruleId] = data.autoSent[ruleId] || {};
  data.autoSent[ruleId][orderId] = true;
  await persistCatalog(data, ["autoSent"]);
  return true;
}

// Efface complètement le fil / la conversation d'aperçu d'une commande
// (permet de « recommencer à zéro »). Écriture unique.
export async function resetBatThread(orderId) {
  const id = String(orderId || "").trim();
  if (!id) return false;
  const data = await getCatalogRaw(true);
  if (data.bat && data.bat[id]) {
    delete data.bat[id];
    await persistCatalog(data, ["bat"]);
  }
  return true;
}

// Réponse de la cliente (via le lien sécurisé). Écriture unique.
export async function batCustomerMessage(token, { text, decision } = {}) {
  const t = String(token || "").trim();
  if (!t) return null;
  const data = await getCatalogRaw();
  const bat = data.bat || {};
  const id = Object.keys(bat).find((k) => bat[k]?.token === t);
  if (!id) return null;
  const th = bat[id];
  const dec = decision === "valide" ? "valide" : decision === "modif" ? "modif" : "";
  th.messages.push({ from: "cliente", text: (text || "").toString(), decision: dec, at: Date.now() });
  if (dec === "valide") th.status = "valide";
  else if (dec === "modif") th.status = "modif_demandee";
  th.clientUnread = true; // pastille « nouvelle réponse » sur la commande
  th.updatedAt = Date.now();
  data.bat[id] = th;
  await persistCatalog(data);
  return { orderId: id, ...th };
}

// --- Bouton « Répondre » des e-mails clients (appliqué le 15/09/2026) -------
// Chaque e-mail « Messages clients » porte un bouton vers /reponse/<jeton> :
// la cliente écrit là, sa réponse est rangée dans son dossier (logComm) et
// dans le fil de sa commande. Jeton valable 30 jours, propre à chaque message.
// data.replyLinks = { [token]: { email, name, subject, excerpt, orderId, orderRef, at, replies } }
const REPLY_LINK_TTL = 30 * 24 * 3600 * 1000;

export async function addReplyLink({ email, name = "", subject = "", excerpt = "", orderId = "", orderRef = "" }) {
  const e = String(email || "").trim().toLowerCase();
  if (!e) return null;
  const data = await getCatalogRaw(true);
  data.replyLinks = data.replyLinks || {};
  const token = makeReplyToken();
  data.replyLinks[token] = {
    email: e, name: String(name || ""), subject: String(subject || "").slice(0, 200),
    excerpt: String(excerpt || "").slice(0, 240), orderId: orderId || "", orderRef: orderRef || "",
    at: Date.now(), replies: 0,
  };
  // Petit ménage : on garde les 300 jetons les plus récents.
  const keys = Object.keys(data.replyLinks);
  if (keys.length > 300) {
    keys.sort((a, b) => (data.replyLinks[a].at || 0) - (data.replyLinks[b].at || 0));
    for (const k of keys.slice(0, keys.length - 300)) delete data.replyLinks[k];
  }
  await persistCatalog(data);
  return token;
}

export async function getReplyLink(token) {
  const t = String(token || "").trim();
  if (!t) return null;
  const data = await getCatalogRaw();
  const it = (data.replyLinks || {})[t];
  if (!it || Date.now() - (it.at || 0) > REPLY_LINK_TTL) return null;
  return { token: t, ...it };
}

export async function recordReplyLinkUse(token) {
  const t = String(token || "").trim();
  const data = await getCatalogRaw(true);
  const it = (data.replyLinks || {})[t];
  if (!it) return null;
  it.replies = (it.replies || 0) + 1;
  await persistCatalog(data);
  return it;
}

// --- Produits créés depuis l'admin (nouveaux produits) ---------------------
export async function getCustomProducts() {
  const data = await getCatalogRaw();
  return data.custom || [];
}

export async function saveCustomProduct(product) {
  const data = await getCatalogRaw();
  data.custom = data.custom || [];
  const i = data.custom.findIndex((p) => p.slug === product.slug);
  if (i >= 0) data.custom[i] = product;
  else data.custom.push(product);
  await persistCatalog(data);
  return product;
}

export async function deleteCustomProduct(slug) {
  const data = await getCatalogRaw();
  data.custom = (data.custom || []).filter((p) => p.slug !== slug);
  await persistCatalog(data);
  return true;
}

// --- Fichiers 3D (.glb / .gltf) --------------------------------------------
// Binaire, peut être lourd. Servis via /api/model3d/<id>.
//   - Mode Netlify : Netlify Blobs (store "niv-models").
//   - Mode Firestore : Firebase Storage (dossier models3d/).
const MODEL_STORE = "niv-models";
async function getModelStore() {
  if (useFirestore()) return null;
  try {
    const { getStore } = await import("@netlify/blobs");
    return getStore(MODEL_STORE);
  } catch {
    return null;
  }
}

export async function saveModelFile(buffer, contentType) {
  const id = "m_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  if (useFirestore()) {
    const bucket = getStorageBucketSafe();
    if (!bucket) return null;
    try {
      await bucket.file("models3d/" + id).save(Buffer.from(buffer), {
        contentType: contentType || "model/gltf-binary",
        resumable: false,
      });
      return id;
    } catch (e) {
      console.error("Storage 3D écriture:", e.message);
      return null;
    }
  }
  const store = await getModelStore();
  if (!store) return null;
  try {
    await store.set(id, buffer, { metadata: { contentType: contentType || "model/gltf-binary" } });
    return id;
  } catch {
    return null;
  }
}

export async function getModelFile(id) {
  if (useFirestore()) {
    const bucket = getStorageBucketSafe();
    if (!bucket) return null;
    try {
      const file = bucket.file("models3d/" + String(id || ""));
      const [meta] = await file.getMetadata().catch(() => [null]);
      if (!meta) return null;
      const [data] = await file.download();
      return { data, contentType: meta.contentType || "model/gltf-binary" };
    } catch {
      return null;
    }
  }
  const store = await getModelStore();
  if (!store) return null;
  try {
    const res = await store.getWithMetadata(id, { type: "arrayBuffer" });
    if (!res) return null;
    return { data: res.data, contentType: res.metadata?.contentType || "model/gltf-binary" };
  } catch {
    return null;
  }
}

// --- Codes promo (gérés dans l'admin, appliqués au paiement) ---------------
// { CODE: { type: "percent"|"fixed", value } }
// --- Suivi des déclarations URSSAF ------------------------------------------
// La gérante coche « Déclarée » sur un mois dans Gestion → Bénéfices : on
// mémorise la date du clic. Sert à afficher automatiquement ce qu'il RESTE à
// déclarer. data.urssafDeclared = { "2026-07": "2026-08-18T…" }.
export async function getUrssafDeclared(fresh = false) {
  const data = await getCatalogRaw(fresh);
  return data.urssafDeclared || {};
}
export async function setUrssafDeclared(month, on) {
  if (!/^\d{4}-\d{2}$/.test(month || "")) return null;
  const data = await getCatalogRaw(true); // lecture fraîche : jamais d'écrasement par un cache
  data.urssafDeclared = { ...(data.urssafDeclared || {}) };
  if (on) data.urssafDeclared[month] = new Date().toISOString();
  else delete data.urssafDeclared[month];
  await persistCatalog(data, ["urssafDeclared"]);
  return data.urssafDeclared;
}

export async function getPromoCodes() {
  const data = await getCatalogRaw();
  return data.promoCodes || {};
}
export async function setPromoCode(code, def) {
  const c = String(code || "").trim().toUpperCase();
  if (!c) return false;
  const data = await getCatalogRaw();
  data.promoCodes = data.promoCodes || {};
  const prev = data.promoCodes[c] || {};
  // Durée de validité (jours) : 0 / vide = illimité. Si fournie, on (re)calcule
  // la date d'expiration à partir de maintenant.
  const daysGiven = def?.days != null && def?.days !== "";
  const days = daysGiven ? Math.max(0, Math.floor(Number(def.days) || 0)) : (prev.days || 0);
  const expiresAt = daysGiven ? (days > 0 ? Date.now() + days * 86400000 : 0) : (prev.expiresAt || 0);
  data.promoCodes[c] = {
    type: def?.type === "fixed" ? "fixed" : "percent",
    value: Math.max(0, Number(def?.value) || 0),
    // CODE NOMINATIF (17/09/2026, demande du gérant « un code par client ») :
    // si `email` est renseigné, le code ne fonctionne QUE pour cette adresse.
    // Le partager ne sert à rien : une autre adresse est refusée au panier ET
    // au paiement. Vide = code ouvert (comportement d'avant, inchangé).
    email: def?.email != null
      ? String(def.email).trim().toLowerCase().slice(0, 120)
      : (prev.email || ""),
    // NATURE du code : "gravure" = offre « gravure offerte » (17/09/2026). Au
    // paiement, la remise n'est PAS `value` mais le PRIX RÉEL de la première
    // gravure du panier (3 €, 5 €, 7 €… selon la pièce). `value` ne sert qu'à
    // l'affichage de secours. Vide = code classique (montant fixe ou %).
    kind: def?.kind != null ? String(def.kind).slice(0, 20) : (prev.kind || ""),
    // Affiliation / ambassadeur (optionnel) :
    ambassador: def?.ambassador != null ? String(def.ambassador).slice(0, 60) : (prev.ambassador || ""),
    commission: def?.commission != null ? Math.max(0, Math.min(100, Number(def.commission) || 0)) : (prev.commission || 0),
    reusable: def?.reusable != null ? Boolean(def.reusable) : Boolean(prev.reusable),
    days, expiresAt,
  };
  await persistCatalog(data);
  return data.promoCodes; // version à jour (évite une relecture parfois en retard)
}
// --- Code de BIENVENUE : création automatique ------------------------------
// Le code de bienvenue (pop-up d'inscription + e-mail « −10 % ») n'était qu'un
// TEXTE d'affichage : il fallait le recréer À LA MAIN dans Promotions, sinon il
// était refusé au paiement (« code non valide ») alors qu'on l'avait promis par
// e-mail. On l'enregistre donc automatiquement comme VRAI code promo.
// Sûr : si le code existe déjà, on n'y touche pas (les réglages faits à la main
// dans Promotions — valeur, durée, réutilisable — sont toujours prioritaires).
function remiseDepuisTexte(texte) {
  const t = String(texte || "");
  const pourcent = /(\d+(?:[.,]\d+)?)\s*%/.exec(t);
  if (pourcent) return { type: "percent", value: Number(pourcent[1].replace(",", ".")) };
  const euros = /(\d+(?:[.,]\d+)?)\s*€/.exec(t);
  if (euros) return { type: "fixed", value: Number(euros[1].replace(",", ".")) };
  return { type: "percent", value: 10 }; // valeur par défaut = celle annoncée partout
}

export async function ensureWelcomeCode() {
  try {
    const s = await getSettings();
    const w = s?.welcome || {};
    if (w.enabled === false) return null; // fenêtre de bienvenue désactivée
    const code = String(w.code || "").trim().toUpperCase();
    if (!code) return null;
    const codes = await getPromoCodes();
    if (codes[code]) return code; // déjà créé → on ne modifie rien
    const { type, value } = remiseDepuisTexte(w.text);
    if (!(value > 0)) return null;
    await setPromoCode(code, { type, value });
    return code;
  } catch {
    return null; // ne doit jamais bloquer une inscription ou un paiement
  }
}

// Même problème pour le code de PARRAINAGE (« partagez ce code avec une amie »,
// glissé dans l'e-mail de confirmation quand il est activé) : il n'était jamais
// créé non plus. Il est réutilisable, puisqu'il est fait pour être partagé.
export async function ensureReferralCode() {
  try {
    const s = await getSettings();
    const r = s?.referral || {};
    if (!r.enabled) return null; // parrainage désactivé → aucun code promis
    const code = String(r.code || "").trim().toUpperCase();
    if (!code) return null;
    const codes = await getPromoCodes();
    if (codes[code]) return code; // déjà créé → on ne modifie rien
    const { type, value } = remiseDepuisTexte(r.text);
    if (!(value > 0)) return null;
    await setPromoCode(code, { type, value, reusable: true });
    return code;
  } catch {
    return null;
  }
}

// --- Suivi des commissions ambassadeurs -----------------------------------
// data.codeStats[CODE] = { orders, sales (€), commission (€), paid (€) }
export async function getCodeStats() {
  const data = await getCatalogRaw();
  return data.codeStats || {};
}
// Enregistre une vente réalisée avec un code : incrémente commandes, ventes et
// commission due (au taux du code au moment de la commande).
export async function recordCommission(code, salesEuro) {
  const c = String(code || "").trim().toUpperCase();
  if (!c) return;
  const sales = Math.max(0, Number(salesEuro) || 0);
  const data = await getCatalogRaw();
  const pc = (data.promoCodes || {})[c];
  if (!pc || !(Number(pc.commission) > 0)) return; // pas un code ambassadeur → rien
  data.codeStats = data.codeStats || {};
  const s = data.codeStats[c] || { orders: 0, sales: 0, commission: 0, paid: 0 };
  s.orders += 1;
  s.sales = Math.round((s.sales + sales) * 100) / 100;
  s.commission = Math.round((s.commission + sales * pc.commission / 100) * 100) / 100;
  data.codeStats[c] = s;
  await persistCatalog(data);
}
// Marque une commission comme versée (ajoute au total payé).
export async function setCommissionPaid(code, amountEuro) {
  const c = String(code || "").trim().toUpperCase();
  if (!c) return {};
  const data = await getCatalogRaw();
  data.codeStats = data.codeStats || {};
  const s = data.codeStats[c] || { orders: 0, sales: 0, commission: 0, paid: 0 };
  s.paid = Math.max(0, Math.round((Number(amountEuro) || 0) * 100) / 100);
  data.codeStats[c] = s;
  await persistCatalog(data);
  return data.codeStats;
}
// Suivi des utilisations d'un code (une seule fois par visiteuse : IP + e-mail).
export async function getCodeUsage() {
  const data = await getCatalogRaw();
  return data.codeUsage || {};
}
export async function hasUsedCode(code, { ip, email } = {}) {
  const u = (await getCodeUsage())[String(code || "").trim().toUpperCase()];
  if (!u) return false;
  if (ip && (u.ips || []).includes(ip)) return true;
  if (email && (u.emails || []).includes(String(email).toLowerCase())) return true;
  return false;
}
export async function recordCodeUsage(code, { ip, email } = {}) {
  const c = String(code || "").trim().toUpperCase();
  if (!c) return;
  const data = await getCatalogRaw();
  data.codeUsage = data.codeUsage || {};
  const u = data.codeUsage[c] || { ips: [], emails: [] };
  if (ip && !u.ips.includes(ip)) u.ips.push(ip);
  if (email) { const e = String(email).toLowerCase(); if (!u.emails.includes(e)) u.emails.push(e); }
  data.codeUsage[c] = u;
  await persistCatalog(data);
}

// NETTOYAGE DES CODES NOMINATIFS MORTS (demande du gérant, 17/09/2026 : « fais le
// nettoyage des codes expirés »). Ne touche QU'AUX codes qui portent une adresse
// (un code par cliente) et qui sont soit EXPIRÉS, soit DÉJÀ UTILISÉS par cette
// adresse. Les codes ouverts (BIENVENUE10, ambassadeurs, codes créés à la main)
// ne sont jamais touchés — ils portent des statistiques et des commissions.
// Lancé par le battement quotidien de l'offre et par le bouton de l'écran.
export async function purgeExpiredPromoCodes({ now = Date.now() } = {}) {
  const data = await getCatalogRaw();
  const codes = data.promoCodes || {};
  const usage = data.codeUsage || {};
  const morts = [];
  for (const [c, def] of Object.entries(codes)) {
    if (!def || !def.email) continue; // pas nominatif → on ne touche pas
    const expire = Boolean(def.expiresAt && now > def.expiresAt);
    const utilise = (usage[c]?.emails || []).includes(def.email);
    if (expire || utilise) morts.push(c);
  }
  if (!morts.length) return { supprimes: 0, codes: [] };
  for (const c of morts) delete data.promoCodes[c];
  await persistCatalog(data);
  return { supprimes: morts.length, codes: morts };
}

export async function deletePromoCode(code) {
  const data = await getCatalogRaw();
  data.promoCodes = data.promoCodes || {};
  delete data.promoCodes[String(code || "").trim().toUpperCase()];
  await persistCatalog(data);
  return data.promoCodes; // version à jour
}

// --- Avis clients ----------------------------------------------------------
// { slug: [{ id, name, rating, text, date, approved }] }
export async function getReviews() {
  await ensureSeedReviews();
  const data = await getCatalogRaw();
  return data.reviews || {};
}

// Importe UNE SEULE FOIS dans la base les avis semés dans le code (reviewsSeed.js).
// Chaque avis semé porte un `id` stable : on retient les id déjà importés dans
// data.importedReviewSeeds, donc un avis n'est jamais réimporté — même après avoir
// été modifié ou supprimé dans l'admin (il ne « repousse » pas). Une fois importés,
// ce sont de vrais avis en base, modifiables et supprimables depuis Gestion → Avis.
// Sécurité doublon : un avis semé dont le « prénom + texte » existe déjà en base
// (ex. ajouté à la main) n'est pas réinséré, mais son id est quand même marqué importé.
async function ensureSeedReviews() {
  const data = await getCatalogRaw();
  const imported = new Set(data.importedReviewSeeds || []);
  let changed = false;
  data.reviews = data.reviews || {};
  for (const [slug, seeds] of Object.entries(REVIEWS_SEED || {})) {
    for (const s of seeds || []) {
      if (!s || !s.id || imported.has(s.id)) continue;
      const text = String(s.text || "").slice(0, 1000);
      if (text.length < 2) { imported.add(s.id); changed = true; continue; }
      const entry = {
        id: "r_" + s.id,
        name: String(s.name || "").slice(0, 60) || "Cliente",
        rating: Math.min(5, Math.max(1, parseInt(s.rating, 10) || 5)),
        text,
        photo: String(s.photo || "").slice(0, 600),
        date: /^\d{4}-\d{2}-\d{2}/.test(String(s.date || "")) ? new Date(s.date).toISOString() : new Date().toISOString(),
        approved: true,
      };
      const list = data.reviews[slug] || (data.reviews[slug] = []);
      if (!list.some((r) => reviewKey(r) === reviewKey(entry))) list.push(entry);
      imported.add(s.id);
      changed = true;
    }
  }
  if (changed) {
    data.importedReviewSeeds = [...imported];
    await persistCatalog(data);
  }
}

// Résumé des avis approuvés par produit : { slug: { avg, count } }.
export async function getRatingSummaries() {
  const all = await getReviews();
  const out = {};
  for (const slug of Object.keys(all)) {
    const ok = (all[slug] || []).filter((r) => r.approved);
    if (ok.length) {
      out[slug] = { avg: Math.round((ok.reduce((s, r) => s + (r.rating || 0), 0) / ok.length) * 10) / 10, count: ok.length };
    }
  }
  return out;
}
// Signature d'un avis pour repérer les doublons (même nom + même texte).
function reviewKey(r) {
  const norm = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  return norm(r.name) + "|" + norm(r.text);
}

export async function addReview(slug, review, { approved = false } = {}) {
  const data = await getCatalogRaw();
  data.reviews = data.reviews || {};
  const list = data.reviews[slug] || [];
  // Date personnalisée (avis recopié depuis Instagram/WhatsApp…) sinon aujourd'hui.
  const customDate = /^\d{4}-\d{2}-\d{2}/.test(String(review.date || "")) ? new Date(review.date).toISOString() : "";
  const entry = {
    id: "r_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name: String(review.name || "").slice(0, 60) || "Cliente",
    // E-mail de la cliente (vérifié comme acheteuse avant l'écriture de l'avis,
    // 27/09/2026) — jamais renvoyé par l'API publique, visible seulement dans
    // Gestion → Avis pour savoir qui a écrit et pouvoir la recontacter.
    email: String(review.email || "").trim().toLowerCase().slice(0, 200),
    rating: Math.min(5, Math.max(1, parseInt(review.rating, 10) || 5)),
    text: String(review.text || "").slice(0, 1000),
    photo: String(review.photo || "").slice(0, 600),
    date: customDate || new Date().toISOString(),
    approved: approved === true,
    // Aide à la validation (27/10/2026) : produit / client / non — vide pour un avis ajouté à la main.
    verifie: ["produit", "client", "non"].includes(review.verifie) ? review.verifie : "",
  };
  // Anti-doublon : un avis identique déjà présent (double clic, double envoi) est ignoré.
  if (list.some((r) => reviewKey(r) === reviewKey(entry))) return false;
  list.push(entry);
  data.reviews[slug] = list.slice(-300);
  await persistCatalog(data);
  return true;
}

// Modifie un avis existant (prénom, note, texte, date) — pour retoucher un
// doublon ou corriger une coquille sans le supprimer.
export async function updateReview(slug, id, patch) {
  const data = await getCatalogRaw();
  data.reviews = data.reviews || {};
  const list = data.reviews[slug] || [];
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  const next = { ...list[idx] };
  if (typeof patch.name === "string" && patch.name.trim()) next.name = patch.name.trim().slice(0, 60);
  if (patch.rating !== undefined) next.rating = Math.min(5, Math.max(1, parseInt(patch.rating, 10) || next.rating));
  if (typeof patch.text === "string" && patch.text.trim().length >= 2) next.text = patch.text.slice(0, 1000);
  if (/^\d{4}-\d{2}-\d{2}/.test(String(patch.date || ""))) next.date = new Date(patch.date).toISOString();
  list[idx] = next;
  data.reviews[slug] = list;
  await persistCatalog(data);
  return true;
}
export async function moderateReview(slug, id, action) {
  const data = await getCatalogRaw();
  data.reviews = data.reviews || {};
  let list = data.reviews[slug] || [];
  if (action === "delete") list = list.filter((r) => r.id !== id);
  else if (action === "approve") list = list.map((r) => (r.id === id ? { ...r, approved: true } : r));
  data.reviews[slug] = list;
  await persistCatalog(data);
  return true;
}

// --- Newsletter (abonnées) -------------------------------------------------
// Renvoie la liste des e-mails abonnés (normalisée) — compatible ancien format
// (tableau de chaînes) ET nouveau format (tableau d'objets {email,date}).
export async function getSubscribers() {
  const data = await getCatalogRaw();
  return (data.subscribers || [])
    .map((s) => (typeof s === "string" ? s : (s && s.email) || ""))
    .filter(Boolean);
}

// Liste détaillée : [{ email, date }] (date "" pour les anciens abonnés).
export async function getSubscribersDetailed() {
  const data = await getCatalogRaw();
  return (data.subscribers || [])
    .map((s) => (typeof s === "string" ? { email: s, date: "" } : { email: (s && s.email) || "", date: (s && s.date) || "" }))
    .filter((x) => x.email);
}

// =============================================================================
// ESPACE CLIENT : cagnotte fidélité (avoir) + jetons de connexion « lien magique ».
// Stocké dans le blob catalogue : data.cagnotte = { email: { balance, history } },
// data.magic = { token: { email, exp } }. N'affecte rien d'existant.
// =============================================================================
const normEmail = (e) => String(e || "").trim().toLowerCase();
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export async function getCagnotte(email) {
  const e = normEmail(email);
  const data = await getCatalogRaw();
  const c = (data.cagnotte || {})[e];
  const balance = Math.round(((c?.balance) || 0) * 100) / 100;
  const updatedAt = c?.updatedAt || (c?.history?.[0]?.at) || 0;
  // Date d'expiration = dernière activité + 12 mois (uniquement si solde > 0).
  const expiresAt = balance > 0 && updatedAt ? updatedAt + CAGNOTTE_EXPIRY_DAYS * 86400000 : 0;
  return { balance, history: c?.history || [], updatedAt, expiresAt };
}

// Ajoute (crédite) un montant à la cagnotte d'une cliente. Écriture unique.
export async function creditCagnotte(email, amount, reason = "", orderId = "") {
  const e = normEmail(email);
  const amt = Math.round((Number(amount) || 0) * 100) / 100;
  if (!validEmail(e) || amt <= 0) return null;
  const data = await getCatalogRaw(true); // frais : jamais depuis un cache périmé
  data.cagnotte = data.cagnotte || {};
  const c = data.cagnotte[e] || { balance: 0, history: [] };
  // Anti-doublon : ne crédite pas deux fois la même commande pour la même raison.
  if (orderId && (c.history || []).some((h) => h.orderId === orderId && h.reason === reason && h.amount > 0)) {
    return { balance: c.balance };
  }
  c.balance = Math.round((c.balance + amt) * 100) / 100;
  c.history = [{ amount: amt, reason: String(reason).slice(0, 80), orderId: String(orderId), at: Date.now() }, ...(c.history || [])].slice(0, 100);
  c.updatedAt = Date.now(); // toute activité repousse l'expiration (12 mois d'inactivité)
  c.remindedAt = 0;         // nouvelle activité → on pourra re-rappeler plus tard
  data.cagnotte[e] = c;
  await persistCatalog(data, ["cagnotte"]);
  return { balance: c.balance };
}

// Débite (utilise) un montant. Renvoie le montant réellement débité (jamais > solde).
export async function debitCagnotte(email, amount, orderId = "") {
  const e = normEmail(email);
  const want = Math.round((Number(amount) || 0) * 100) / 100;
  if (!validEmail(e) || want <= 0) return 0;
  const data = await getCatalogRaw(true);
  data.cagnotte = data.cagnotte || {};
  const c = data.cagnotte[e] || { balance: 0, history: [] };
  // Anti-double débit : si cette commande a déjà débité la cagnotte (événement
  // Stripe rejoué), on ne débite pas une seconde fois.
  if (orderId && (c.history || []).some((h) => h.orderId === orderId && h.amount < 0)) {
    return 0;
  }
  const used = Math.min(c.balance, want);
  if (used <= 0) return 0;
  c.balance = Math.round((c.balance - used) * 100) / 100;
  c.history = [{ amount: -used, reason: "Utilisé sur une commande", orderId: String(orderId), at: Date.now() }, ...(c.history || [])].slice(0, 100);
  c.updatedAt = Date.now();
  c.remindedAt = 0;
  data.cagnotte[e] = c;
  await persistCatalog(data, ["cagnotte"]);
  return used;
}

// Déplace la cagnotte d'une adresse mal tapée vers la bonne (03/11/2026, Céline Naulin « gmail.comn »).
// Solde ajouté à celui de la bonne adresse, historique fusionné, la date d'activité la plus récente gardée
// (l'expiration ne bouge pas). L'ancienne adresse est vidée. Renvoie le montant déplacé.
export async function deplacerCagnotte(from, to) {
  const a = normEmail(from), b = normEmail(to);
  if (!a || !validEmail(b) || a === b) return 0;
  const data = await getCatalogRaw(true);
  data.cagnotte = data.cagnotte || {};
  const src = data.cagnotte[a];
  if (!src || !(src.balance > 0)) return 0;
  const dst = data.cagnotte[b] || { balance: 0, history: [] };
  const amt = Math.round(src.balance * 100) / 100;
  dst.balance = Math.round(((dst.balance || 0) + amt) * 100) / 100;
  dst.history = [{ amount: 0, reason: `Cagnotte reprise de ${a}`.slice(0, 80), orderId: "", at: Date.now() },
    ...[...(src.history || []), ...(dst.history || [])].sort((x, y) => (y.at || 0) - (x.at || 0))].slice(0, 100);
  dst.updatedAt = Math.max(dst.updatedAt || 0, src.updatedAt || 0) || Date.now();
  dst.remindedAt = 0;
  data.cagnotte[b] = dst;
  data.cagnotte[a] = { ...src, balance: 0, updatedAt: Date.now(),
    history: [{ amount: -amt, reason: `Déplacée vers ${b}`.slice(0, 80), orderId: "", at: Date.now() }, ...(src.history || [])].slice(0, 100) };
  await persistCatalog(data, ["cagnotte"]);
  return amt;
}

// --- Expiration de la cagnotte (12 mois d'inactivité) ----------------------
// Un rappel e-mail est envoyé ~30 jours avant l'expiration (voir /api/cron/cashback).
export const CAGNOTTE_EXPIRY_DAYS = 365;      // expire après 12 mois sans activité
export const CAGNOTTE_REMIND_BEFORE = 30;     // rappel 30 jours avant

// Liste toutes les cagnottes avec un solde > 0 (pour le cron de rappel/expiration).
export async function listCagnottes() {
  const data = await getCatalogRaw();
  const out = [];
  for (const [email, c] of Object.entries(data.cagnotte || {})) {
    const balance = Math.round(((c?.balance) || 0) * 100) / 100;
    if (balance <= 0) continue;
    const lastAt = c?.updatedAt || (c?.history?.[0]?.at) || 0;
    out.push({ email, balance, updatedAt: lastAt, remindedAt: c?.remindedAt || 0 });
  }
  return out;
}

// Note qu'un rappel d'expiration a été envoyé (évite les doublons).
export async function markCagnotteReminded(email) {
  const e = normEmail(email);
  const data = await getCatalogRaw();
  const c = (data.cagnotte || {})[e];
  if (!c) return;
  c.remindedAt = Date.now();
  data.cagnotte[e] = c;
  await persistCatalog(data);
}

// Expire (remet à zéro) la cagnotte d'une cliente inactive depuis trop longtemps.
export async function expireCagnotte(email) {
  const e = normEmail(email);
  const data = await getCatalogRaw();
  const c = (data.cagnotte || {})[e];
  if (!c || !(c.balance > 0)) return null;
  const lost = c.balance;
  c.history = [{ amount: -lost, reason: "Cashback expiré (12 mois)", orderId: "", at: Date.now() }, ...(c.history || [])].slice(0, 100);
  c.balance = 0;
  c.updatedAt = Date.now();
  c.remindedAt = 0;
  data.cagnotte[e] = c;
  await persistCatalog(data);
  return lost;
}

// Jeton de connexion « lien magique » (expire en 20 min). Écriture unique.
export async function createMagicToken(email) {
  const e = normEmail(email);
  if (!validEmail(e)) return null;
  const token = (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 28);
  const data = await getCatalogRaw();
  data.magic = data.magic || {};
  // Nettoyage des jetons expirés.
  const now = Date.now();
  for (const t of Object.keys(data.magic)) { if ((data.magic[t]?.exp || 0) < now) delete data.magic[t]; }
  data.magic[token] = { email: e, exp: now + 20 * 60 * 1000 };
  await persistCatalog(data);
  return token;
}

// Valide et consomme un jeton → renvoie l'e-mail (ou null). Usage unique.
export async function consumeMagicToken(token) {
  const t = String(token || "").trim();
  if (!t) return null;
  const data = await getCatalogRaw();
  const rec = (data.magic || {})[t];
  if (!rec || (rec.exp || 0) < Date.now()) return null;
  delete data.magic[t];
  await persistCatalog(data);
  return rec.email;
}
// Anniversaires (opt-in) : { "email": "AAAA-MM-JJ" }. Stockés à part pour ne
// rien casser de la liste d'abonnées existante.
export async function getBirthdays() {
  const data = await getCatalogRaw();
  return data.birthdays || {};
}
export async function setBirthday(email, date) {
  const e = String(email || "").trim().toLowerCase();
  const d = String(date || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const data = await getCatalogRaw();
  data.birthdays = data.birthdays || {};
  data.birthdays[e] = d;
  await persistCatalog(data);
  return true;
}

export async function addSubscriber(email) {
  const e = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return false;
  // Lecture FRAÎCHE + écriture de la seule section (03/11/2026) : avec le cache de 60 s, une inscription
  // faite juste avant sur une autre instance du site pouvait être effacée.
  const data = await getCatalogRaw(true);
  data.subscribers = data.subscribers || [];
  // Compatible ancien format (chaînes) : on vérifie l'existence sur l'e-mail,
  // et on enregistre le NOUVEL abonné avec sa date d'inscription.
  const exists = data.subscribers.some((s) => (typeof s === "string" ? s : s?.email) === e);
  if (!exists) {
    data.subscribers.push({ email: e, date: new Date().toISOString() });
    await persistCatalog(data, ["subscribers"]);
  }
  return true;
}

// Retire une adresse de la newsletter (demande de désinscription). Lecture FRAÎCHE + écriture
// de la seule section « subscribers ». Renvoie true si l'adresse était inscrite.
export async function removeSubscriber(email) {
  const e = String(email || "").trim().toLowerCase();
  if (!e) return false;
  const data = await getCatalogRaw(true);
  const avant = (data.subscribers || []).length;
  data.subscribers = (data.subscribers || []).filter((s) => String(typeof s === "string" ? s : s?.email || "").trim().toLowerCase() !== e);
  if (data.subscribers.length === avant) return false;
  await persistCatalog(data, ["subscribers"]);
  return true;
}

// --- Réglages d'apparence (thème) ------------------------------------------
// Tout est optionnel : un champ vide = on garde la valeur par défaut du site.
// fresh = true : relit la base sans passer par le cache 60 s (voir getCatalogRaw)
// — OBLIGATOIRE avant une écriture qui fusionne avec l'existant (setSettings),
// sinon plusieurs serveurs peuvent repartir d'une copie périmée et s'écraser
// l'un l'autre (incident du 26/09/2026 : réglages de gravure qui s'effaçaient).
export async function getSettings(fresh = false) {
  const data = await getCatalogRaw(fresh);
  const s = data.settings || {};
  const acc = s.access || {};
  return {
    color: s.color || "",
    fontHeading: s.fontHeading || "",   // police des titres
    fontBody: s.fontBody || "",         // police du texte
    // Accès privé : si "locked", le site demande un code avant d'être visible.
    // Par défaut : site EN LIGNE (public). Il n'est privé que si l'admin l'active explicitement.
    access: {
      locked: acc.locked === true,
      code: (typeof acc.code === "string" && acc.code.trim()) ? acc.code.trim() : "Niro2026",
    },
    announce: { enabled: false, text: "", link: "", ...(s.announce || {}) },
    // Bandeau Soldes animé (dates de début/fin réglables ; s'arrête tout seul).
    salesBanner: { enabled: false, text: "", start: "", end: "", ...(s.salesBanner || {}) },
    // 🏖️ Mode vacances : ÉTEINT par défaut. Quand activé (+ dates), le site
    // annonce le délai partout (bandeau, fiche, panier, e-mail de confirmation)
    // et s'éteint tout seul à la date de fin. `gift` = cadeau offert pendant
    // les congés (message en plus). Voir src/lib/vacation.js.
    vacation: { enabled: false, start: "", end: "", resume: "", text: "", gift: false, giftText: "", ...(s.vacation || {}) },
    // 🎁 Cadeau dans chaque colis, indépendant du mode vacances (voir
    // cadeauColisActif dans src/lib/vacation.js). Éteint tant qu'il n'est pas coché.
    cadeauColis: { enabled: false, text: "", until: "", ...(s.cadeauColis || {}) },
    // Lettre programmée (10/12/2026) : les lots de la campagne `cle` acceptés avant `at` (ms) partent à cette heure-là.
    lettreProgrammee: { cle: String(s.lettreProgrammee?.cle || ""), at: Number(s.lettreProgrammee?.at) || 0, remplacements: Array.isArray(s.lettreProgrammee?.remplacements) ? s.lettreProgrammee.remplacements : [] },
    // 🚀 Fabrication prioritaire (02/12/2026) : deux interrupteurs séparés, allumés tant que le gérant ne les éteint pas
    // (Gestion › Réglages). Voir src/lib/prioritaire.js.
    prioritaire: { semaine: s.prioritaire?.semaine !== false, weekend: s.prioritaire?.weekend !== false },
    // Offre « gravure offerte » : e-mail ciblé aux inscrites SANS commande,
    // inscrites depuis plus de `minJours` jours. Rien sur le site (cf.
    // src/lib/offreGravure.js). Éteinte par défaut.
    gravureOfferte: {
      enabled: false, start: "", end: "", code: "GRAVUREOFFERTE",
      montant: 3, minJours: 3, cadeau: true, ...(s.gravureOfferte || {}),
    },
    hero: { eyebrow: "", title: "", text: "", cta1: "", cta2: "", image: "", ...(s.hero || {}) },
    categories: Array.isArray(s.categories) ? s.categories : [], // 3 cartes [{label,sub,image}]
    atelier: { eyebrow: "", title: "", text1: "", text2: "", image: "", ...(s.atelier || {}) },
    sections: { categories: true, trust: true, featured: true, atelier: true, newArrivals: true, verresBand: true, mur: true, noel: true, ...(s.sections || {}) },
    apropos: s.apropos || "", // contenu HTML de la page À propos (vide = défaut)
    // Gestes promis par client [{email, note}] : détectés automatiquement à
    // chaque commande (alerte rouge e-mail + Gestion). Réglés via l'API admin.
    clientNotes: Array.isArray(s.clientNotes) ? s.clientNotes : [],
    // Prix conseillé : % ajouté au-dessus du prix, affiché barré avec un libellé
    // (comparaison honnête « moins cher qu'ailleurs », pas une fausse promo).
    refMarkup: Number(s.refMarkup) || 0,
    // Fenêtre de bienvenue (pop-up inscription + code promo).
    welcome: {
      enabled: s.welcome?.enabled !== false, // active par défaut (sauf si explicitement décochée)
      code: (typeof s.welcome?.code === "string" && s.welcome.code.trim()) ? s.welcome.code.trim() : "BIENVENUE10",
      text: (typeof s.welcome?.text === "string" && s.welcome.text.trim()) ? s.welcome.text.trim() : "−10 % sur votre première commande",
    },
    // Parrainage : DÉSACTIVÉ par défaut (aucune remise tant que tu ne l'actives pas).
    // Si activé, un code à partager est ajouté à l'e-mail de confirmation de commande.
    referral: {
      enabled: s.referral?.enabled === true,
      code: typeof s.referral?.code === "string" ? s.referral.code.trim() : "",
      text: (typeof s.referral?.text === "string" && s.referral.text.trim()) ? s.referral.text.trim() : "−10 % à offrir à une amie",
    },
    // Balises marketing (vides tant que pas configurées dans l'admin).
    metaPixelId: typeof s.metaPixelId === "string" ? s.metaPixelId.trim() : "",
    gaId: typeof s.gaId === "string" ? s.gaId.trim() : "",
    // Code de vérification Google Search Console (balise meta). Se colle dans
    // Gestion → Réglages : Google demande de prouver qu'on possède le site.
    googleVerification: typeof s.googleVerification === "string" ? s.googleVerification.trim() : "",
    // Objectif de chiffre d'affaires mensuel (€) — affiché en jauge dans les stats.
    salesGoal: Number(s.salesGoal) || 0,
    // Cashback fidélité (cagnotte) : % du montant produits crédité après paiement.
    // Défaut 5 %. Bornes 0–20 % (0 = désactivé). Réglable dans l'admin.
    cashbackPercent: (s.cashbackPercent != null && Number.isFinite(Number(s.cashbackPercent)))
      ? Math.max(0, Math.min(20, Number(s.cashbackPercent)))
      : 5,
    // Modèles de message prêts à l'emploi. Par défaut = modèles fournis (la gérante
    // peut les modifier / en ajouter dans Gestion → Messages ; sauvegarde persistante).
    messageTemplates: Array.isArray(s.messageTemplates) ? s.messageTemplates : MESSAGE_TEMPLATES_SEED,
    // Règles d'envoi automatique. Par défaut = règle « avis + cagnotte 2 j après
    // livraison » ACTIVE (le site envoie tout seul). La gérante garde le contrôle
    // total (modifier / désactiver / supprimer dans Gestion → Messages).
    // Fusion : on garde les règles enregistrées ET on ajoute les règles du code
    // absentes (par id) — ainsi une nouvelle règle seed (ex. relance inscription)
    // s'active même si la gérante a déjà enregistré des règles.
    autoRules: Array.isArray(s.autoRules)
      // Audit du 08/12/2026 : une règle supprimée dans Gestion revenait du code, ACTIVE → envois automatiques rallumés
      // sans que le gérant le demande. Elle revient maintenant ÉTEINTE : c'est lui qui la rallume.
      ? [...s.autoRules, ...AUTO_RULES_SEED.filter((r) => r && !s.autoRules.some((x) => x && x.id === r.id)).map((r) => ({ ...r, active: false }))]
      : AUTO_RULES_SEED,
    // Notes CRM par cliente : { "email_minuscule": "note libre" }.
    crmNotes: (s.crmNotes && typeof s.crmNotes === "object") ? s.crmNotes : {},
    crmTags: (s.crmTags && typeof s.crmTags === "object") ? s.crmTags : {},
    // Positions de gravure des couverts enfants (réglées dans /gestion/couverts-reglage).
    couvertsZones: (s.couvertsZones && typeof s.couvertsZones === "object") ? s.couvertsZones : {},
    // Zones de gravure des cristaux (réglées dans /gestion/cristal-reglage).
    crystalZones: (s.crystalZones && typeof s.crystalZones === "object") ? s.crystalZones : {},
    // Gmail connecté ? (vrai/faux seulement — les identifiants ne sont JAMAIS exposés ici).
    gmailConnected: Boolean(s.gmail?.refreshToken),
    // Mode maintenance : si activé, les visiteurs voient une page "en maintenance"
    // (l'administratrice garde l'accès via le code d'accès).
    maintenance: {
      enabled: Boolean(s.maintenance?.enabled),
      message: typeof s.maintenance?.message === "string" ? s.maintenance.message : "",
    },
    // Codes postaux où le retrait en main propre est autorisé (atelier en Val-d'Oise 95).
    // Par défaut : 95 + départements voisins. Modifiable dans l'admin.
    pickupZones: (typeof s.pickupZones === "string" && s.pickupZones.trim())
      ? s.pickupZones
      : "95, 78, 92, 93, 75, 60",
    // Jeton du planificateur « boîte mail surveillée » (/api/cron/inbox?token=…).
    // Généré par Gestion → Équipe d'agents ; ne donne accès à AUCUNE donnée.
    inboxToken: typeof s.inboxToken === "string" ? s.inboxToken : "",
    // Frais de livraison personnalisés (Gestion → Réglages → 🚚 Livraison).
    // Objet vide = tarifs par défaut du code (src/lib/shipping.js).
    shipping: (s.shipping && typeof s.shipping === "object") ? s.shipping : {},
    // Équipe d'agents IA. emailAutoReply : DÉSACTIVÉ par défaut. Quand activé,
    // l'agent e-mail répond seul aux messages simples du formulaire de contact
    // (les cas spéciaux sont toujours remontés à la gérante « à valider »).
    agents: {
      emailAutoReply: s.agents?.emailAutoReply === true,
      // Mode « il prépare, je décide » (demande du gérant, 02/09/2026) : l'agent
      // rédige la réponse, le gérant reçoit une alerte et valide avant envoi.
      // ACTIVÉ par défaut ; il prime sur emailAutoReply. Rien ne part sans clic.
      emailDraft: s.agents?.emailDraft !== false,
      // Bouton flottant « Une question ? » sur le site (formulaire rapide).
      widget: s.agents?.widget !== false,
    },
    // Réseaux sociaux : identifiants pour la publication Instagram (API Meta).
    // Vides tant que la gérante ne les a pas renseignés dans le centre des agents.
    social: {
      igUserId: typeof s.social?.igUserId === "string" ? s.social.igUserId.trim() : "",
      igToken: typeof s.social?.igToken === "string" ? s.social.igToken.trim() : "",
    },
    // Emballages (page Gestion → Packaging).
    // packaging = bibliothèque : [ { id, name, desc, buy, sell, weight, photo } ].
    // productPackaging = attribution par produit : { [slug]: { on, ids, free } }.
    // packagingLive = INTERRUPTEUR MAÎTRE : tant qu'il est false, RIEN ne s'affiche
    //   sur le site (même si des produits sont configurés). Défaut : false.
    // Tant que la gérante n'a rien enregistré, on pré-remplit avec la config de
    // départ (ses prix/règles) pour qu'elle n'ait qu'à ajouter les photos.
    // Emballages VISIBLES sur le site par défaut (demande de la gérante). Elle
    // peut toujours les masquer en enregistrant packagingLive:false dans l'admin.
    packagingLive: s.packagingLive !== false,
    packaging: Array.isArray(s.packaging) ? s.packaging : DEFAULT_PACKAGING,
    // FUSION config de départ + réglages enregistrés : la config du code sert de
    // BASE (donc tout nouveau bijou ajouté à DEFAULT_PRODUCT_PACKAGING reçoit
    // automatiquement son packaging), et les réglages de la gérante l'emportent
    // par produit (ses choix perso sont gardés). Sans cette fusion, un produit
    // ajouté dans le code n'apparaîtrait jamais si elle a déjà enregistré une fois.
    productPackaging: (s.productPackaging && typeof s.productPackaging === "object")
      ? { ...DEFAULT_PRODUCT_PACKAGING, ...s.productPackaging }
      : DEFAULT_PRODUCT_PACKAGING,
    // Dépenses / charges (fournitures d'expédition, cartons, scotch…) pour le
    // bénéfice net (Gestion → Bénéfices).
    expenses: Array.isArray(s.expenses) ? s.expenses : [],
    // 🎄 Fêtes de l'année (Gestion → Fêtes, 29/10/2026) : { noel: { on, images, produits, emballages } }.
    // Vide = toutes les fêtes éteintes (le site d'aujourd'hui, à l'identique). Voir src/lib/fetes.js.
    fetes: (s.fetes && typeof s.fetes === "object") ? s.fetes : {},
    // ⚙️ Coût de gravure par pièce + 🔔 notifications (08/11/2026) : absents = rien ne change.
    coutGravure: (s.coutGravure && typeof s.coutGravure === "object") ? s.coutGravure : null,
    notifications: { resumeMatin: false, heure: "07:30", joursOff: [], ...(s.notifications || {}) },
    // ⏰ Programmations (08/11/2026) : changements à une date (prix, fête, code, visibilité, bandeau). Liste.
    programmations: Array.isArray(s.programmations) ? s.programmations : [],
    // 🏷️ Étiquettes (23/11/2026) : adresse de RETOUR de l'atelier (étiquette à glisser dans un colis).
    etiquettes: { retour: typeof s.etiquettes?.retour === "string" ? s.etiquettes.retour : "" },
    // Point relais (Boxtal). La CLÉ SECRÈTE n'est JAMAIS renvoyée (seulement
    // hasSecret = true/false). Lecture serveur via getBoxtalCreds().
    boxtal: {
      enabled: s.boxtal?.enabled === true,
      appId: typeof s.boxtal?.appId === "string" ? s.boxtal.appId : "",
      hasSecret: Boolean(s.boxtal?.appSecret),
      pointRelaisPrice: Number.isFinite(Number(s.boxtal?.pointRelaisPrice)) ? Number(s.boxtal.pointRelaisPrice) : 4.9,
    },
  };
}

// 🎄 Fêtes : modification CLÉ PAR CLÉ, sur une lecture fraîche (jamais un remplacement en bloc :
// incident crystalZones du 26/09/2026). `modif(fetes)` reçoit une copie à modifier et la renvoie.
export async function setFetes(modif) {
  const data = await getCatalogRaw(true);
  const cur = (data.settings?.fetes && typeof data.settings.fetes === "object") ? JSON.parse(JSON.stringify(data.settings.fetes)) : {};
  const next = modif(cur) || cur;
  data.settings = { ...(data.settings || {}), fetes: next };
  await persistCatalog(data);
  return next;
}

export async function setSettings(patch) {
  // Lecture-modification-écriture : TOUJOURS repartir d'une copie fraîche
  // (jamais du cache 60 s), sinon un serveur peut écraser ce qu'un autre
  // vient d'écrire (même incident que getSettings ci-dessus).
  const data = await getCatalogRaw(true);
  data.settings = { ...(data.settings || {}), ...patch };
  await persistCatalog(data);
  return data.settings;
}

// --- Déclencheur intégré (heartbeat) ---------------------------------------
// Mémorise la dernière exécution de chaque tâche (data.cronState) pour ne les
// relancer qu'à intervalle voulu, même si le site reçoit beaucoup de visites.
// claimJob() pose le nouveau timestamp AVANT d'exécuter (verrou optimiste) :
// deux visites simultanées ne lancent pas la tâche deux fois.
export async function claimJob(key, minIntervalMs) {
  const k = String(key || "");
  if (!k) return false;
  // 1er tri sur le cache (le battement passe à chaque visite : pas de lecture complète
  // de la base pour rien), puis vérification FRAÎCHE avant de prendre le verrou.
  const vu = await getCatalogRaw();
  if (Date.now() - (Number((vu.cronState || {})[k]) || 0) < minIntervalMs) return false;
  const data = await getCatalogRaw(true);
  data.cronState = data.cronState || {};
  const last = Number(data.cronState[k]) || 0;
  const now = Date.now();
  if (now - last < minIntervalMs) return false; // trop tôt → on ne relance pas
  data.cronState[k] = now;
  await persistCatalog(data, ["cronState"]);
  return true;
}

// --- Compte rendu du dernier passage d'une tâche (diagnostic admin) ---------
// Section `jobNotes` = { [clé]: { at, … } }. Sert à voir POURQUOI un passage
// n'a rien envoyé (incident du 20/09/2026 : 49 codes créés, 0 e-mail parti,
// aucune trace). Jamais bloquant.
export async function setJobNote(key, note) {
  const data = await getCatalogRaw(true);
  data.jobNotes = data.jobNotes || {};
  data.jobNotes[String(key || "")] = note || null;
  await persistCatalog(data, ["jobNotes"]);
}
export async function getJobNote(key, fresh = false) {
  const data = await getCatalogRaw(fresh);
  return (data.jobNotes || {})[String(key || "")] || null;
}

// --- Offre « gravure offerte » : mémoire des envois ------------------------
// Section `offreGravure` = { "email": timestamp }. Sert à n'envoyer qu'UNE
// SEULE fois l'offre à chaque inscrite, même si le site relance la tâche.
// Lecture FRAÎCHE (19/11/2026) : l'envoi par lots relit cette liste entre deux appels rapprochés, sur des
// instances différentes ; avec le cache de 60 s, des inscrites déjà servies étaient resélectionnées (doublons).
export async function getOffreGravureSent(fresh = true) {
  const data = await getCatalogRaw(fresh);
  return data.offreGravure || {};
}

// Accepte une liste d'adresses, OU une liste d'objets {email, code} depuis que
// chaque cliente reçoit SON code nominatif (17/09/2026) — on garde le code à
// côté de son adresse pour pouvoir le retrouver si elle écrit « mon code ne
// marche pas ». Ancien format (email -> horodatage) toujours lu sans souci.
export async function markOffreGravureSent(emails) {
  const list = (Array.isArray(emails) ? emails : [emails])
    .map((x) => (typeof x === "string" ? { email: x, code: "" } : x || {}))
    .map((x) => ({ email: String(x.email || "").trim().toLowerCase(), code: String(x.code || "").trim().toUpperCase() }))
    .filter((x) => x.email);
  if (!list.length) return 0;
  const data = await getCatalogRaw(true);
  data.offreGravure = data.offreGravure || {};
  const now = Date.now();
  for (const x of list) data.offreGravure[x.email] = x.code ? { at: now, code: x.code } : now;
  await persistCatalog(data, ["offreGravure"]);
  return list.length;
}

// Identifiants Gmail (agent e-mail) — lecture côté serveur uniquement,
// jamais renvoyés par getSettings() (donc jamais exposés au public).
export async function getGmailCreds() {
  const data = await getCatalogRaw();
  const g = (data.settings || {}).gmail || {};
  return { clientId: g.clientId || "", clientSecret: g.clientSecret || "", refreshToken: g.refreshToken || "", oauthState: g.oauthState || "" };
}

// Met à jour partiellement les infos Gmail (sans écraser le reste).
export async function updateGmail(patch) {
  const data = await getCatalogRaw();
  const cur = (data.settings || {}).gmail || {};
  data.settings = { ...(data.settings || {}), gmail: { ...cur, ...patch } };
  await persistCatalog(data);
  return true;
}

// Clés API Boxtal (point relais) — lecture SERVEUR uniquement (jamais exposées
// par getSettings, qui ne renvoie que hasSecret).
export async function getBoxtalCreds() {
  const data = await getCatalogRaw();
  const b = (data.settings || {}).boxtal || {};
  return { appId: b.appId || "", appSecret: b.appSecret || "" };
}

// Met à jour partiellement les infos Boxtal (sans écraser la clé si non fournie).
export async function updateBoxtal(patch) {
  const data = await getCatalogRaw();
  const cur = (data.settings || {}).boxtal || {};
  const next = { ...cur };
  if (patch.appId !== undefined) next.appId = String(patch.appId || "").trim().slice(0, 200);
  if (patch.appSecret) next.appSecret = String(patch.appSecret).trim().slice(0, 300); // uniquement si fournie
  if (patch.enabled !== undefined) next.enabled = Boolean(patch.enabled);
  if (patch.pointRelaisPrice !== undefined) {
    const p = Number(patch.pointRelaisPrice);
    next.pointRelaisPrice = Number.isFinite(p) && p >= 0 && p <= 100 ? Math.round(p * 100) / 100 : 4.9;
  }
  data.settings = { ...(data.settings || {}), boxtal: next };
  await persistCatalog(data);
  return true;
}

export async function setGmailCreds({ clientId, clientSecret, refreshToken }) {
  return updateGmail({
    clientId: String(clientId || "").trim(),
    clientSecret: String(clientSecret || "").trim(),
    refreshToken: String(refreshToken || "").trim(),
  });
}

// sections (optionnel) : n'écrire QUE ces sections en base (ex. ["bat"]).
// Sans ça, chaque écriture réécrit TOUTES les sections depuis la copie en
// mémoire — si elle est périmée, elle écrase le travail des autres (doublons
// d'e-mails du 25/08/2026). Toute nouvelle écriture ciblée doit passer la liste.
async function persistCatalog(data, sections) {
  if (useFirestore()) {
    const db = getFirestoreDb();
    if (db) {
      try {
        // Écriture en lot (atomique) : un document par section du catalogue.
        const batch = db.batch();
        const at = new Date().toISOString();
        // 🔴 02/10/2026 : sans liste de sections, on réécrivait TOUTES les sections avec la
        // copie lue (souvent le cache de 60 s) → une écriture faite entre-temps par une autre
        // instance du site (nouvelle réponse cliente, statut de prospect…) pouvait être
        // EFFACÉE en silence (même famille que l'incident crystalZones du 26/09). Désormais,
        // seules les sections réellement MODIFIÉES par l'appelant sont écrites.
        const avant = fsCache.catalog;
        const cles = Array.isArray(sections) && sections.length
          ? sections.filter((s) => s in (data || {}))
          : Object.keys(data || {}).filter((k) => !avant || JSON.stringify(data[k]) !== JSON.stringify(avant[k]));
        if (!cles.length) return;
        for (const section of cles) {
          // Garde de taille (16/11/2026) : un document Firestore = 1 Mo. Au-delà, l'écriture échouait EN
          // SILENCE (photo du formulaire d'Olivier perdue). Les dossiers et fils sont réduits avant d'écrire.
          if (SECTIONS_REDUCTIBLES.includes(section)) {
            const r = reduireSection(data[section]);
            if (r.reduit) {
              data[section] = r.valeur;
              console.warn(`Section ${section} réduite avant écriture : ${r.avant} → ${r.apres} octets`);
            }
          }
          const json = JSON.stringify(data[section]);
          if (octets(json) > 1_040_000) console.error(`Section ${section} trop grosse pour Firestore (${octets(json)} octets) : écriture refusée`);
          const ref = db.collection(FS_COLLECTION).doc(FS_SECTION_PREFIX + section);
          batch.set(ref, { json, updatedAt: at });
        }
        await batch.commit();
        // Cache : on n'y recopie QUE les sections écrites (les autres gardent leur valeur à jour).
        // Les sections en mémoire ne sont jamais modifiées sur place : on reprend les autres telles
        // quelles (plus de copie de toute la base à chaque écriture).
        const maj = avant ? { ...avant } : {};
        for (const section of cles) maj[section] = cacheCopy(data[section]);
        fsCache.catalog = avant ? maj : cacheCopy(data);
        fsCache.catalogAt = Date.now();
        return;
      } catch (e) {
        console.error("Firestore écriture catalogue:", e.message);
      }
    }
    catalogMemory = data;
    return;
  }
  const store = await getStoreSafe();
  if (store) {
    try {
      await store.setJSON(CATALOG_KEY, data);
      return;
    } catch {
      // bascule mémoire
    }
  }
  catalogMemory = data;
}

// --- Export / import complet (migration Netlify → Firebase) ----------------
export async function exportAllData() {
  const [catalog, stockMap] = await Promise.all([getCatalogRaw(), getStockMap()]);
  return { catalog, stock: stockMap, exportedAt: new Date().toISOString() };
}

export async function importAllData({ catalog, stock: stockMap } = {}) {
  let sections = 0;
  if (catalog && typeof catalog === "object") {
    await persistCatalog(catalog);
    sections = Object.keys(catalog).length;
  }
  if (stockMap && typeof stockMap === "object") await persist(stockMap);
  return { sections, stockEntries: stockMap ? Object.keys(stockMap).length : 0 };
}

// Indique quelles intégrations sont configurées (sans révéler les valeurs).
export function getConfigStatus() {
  return {
    stripe: Boolean(process.env.STRIPE_SECRET_KEY),
    stripeWebhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
    email: Boolean(process.env.RESEND_API_KEY),
    contactEmail: Boolean(process.env.CONTACT_EMAIL),
    photoUpload: Boolean(
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME && process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
    ),
    siteUrl: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
  };
}

// =============================================================================
// MATÉRIEL & CONDITIONNEMENT (11/10/2026) — cartons, calage, étiquettes, emballages bijoux, bois.
// Sections du blob : `materiel` (liste des articles + stock) et `materielUsage` ({ [orderId]: validation }).
// RÈGLES : lecture FRAÎCHE avant chaque écriture (pas de cache 60 s : plusieurs instances du site),
// écriture CIBLÉE des seules sections touchées, validation idempotente par commande (re-valider
// RENDEZ d'abord l'ancien matériel au stock, puis décompte le nouveau).
// =============================================================================
const MAT_CHAMPS_TXT = ["nom", "court", "lot", "usage", "dim", "mat", "pour", "achat", "photo", "cat"];
function materielListe(data) {
  const saved = Array.isArray(data?.materiel) ? data.materiel : null;
  if (!saved || !saved.length) return MATERIEL_SEED.map((x) => ({ ...x }));
  // Un article ajouté au code après le premier enregistrement (ex. sac blanc et or, 19/10/2026) apparaît
  // aussi : on ne supprime jamais un article (on l'archive), donc un id absent de la base est un nouveau.
  const ids = new Set(saved.map((x) => x.id));
  // Photo ajoutée au code après coup (sac blanc et or, 22/10/2026) : reprise si la base n'en a pas.
  const photoCode = new Map(MATERIEL_SEED.filter((x) => x.photo).map((x) => [x.id, x.photo]));
  return [...saved.map((x) => ({ ...x, photo: x.photo || photoCode.get(x.id) || x.photo })), ...MATERIEL_SEED.filter((x) => !ids.has(x.id)).map((x) => ({ ...x }))];
}
const numOuNull = (v) => (v === null || v === "" || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : null);

export async function getMateriel(fresh = true) {
  const data = await getCatalogRaw(fresh);
  return { items: materielListe(data), usage: data.materielUsage && typeof data.materielUsage === "object" ? data.materielUsage : {} };
}

// Modifier un article (stock, seuil, coût, textes…) ou en créer un (patch.nouveau = true).
export async function saveMaterielItem(patch) {
  const data = await getCatalogRaw(true);
  const items = materielListe(data);
  let it;
  if (patch.nouveau) {
    const id = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    it = { id, cat: "exp", nom: "Nouveau matériel", lot: "", cout: 0, usage: "1 pièce", stock: 0, achete: 0, seuil: 0, sug: false };
    items.push(it);
  } else {
    it = items.find((x) => x.id === patch.id);
    if (!it) return null;
  }
  for (const k of MAT_CHAMPS_TXT) if (typeof patch[k] === "string") it[k] = patch[k].slice(0, 400);
  if ("cout" in patch) it.cout = Math.max(0, Number(String(patch.cout).replace(",", ".")) || 0);
  if ("seuil" in patch) it.seuil = Math.max(0, parseInt(patch.seuil, 10) || 0);
  if ("stock" in patch) it.stock = numOuNull(patch.stock) === null ? null : Math.max(0, Math.round(Number(patch.stock)));
  if ("achete" in patch) it.achete = numOuNull(patch.achete) === null ? null : Math.max(0, Math.round(Number(patch.achete)));
  if ("archive" in patch) it.archive = Boolean(patch.archive);
  if ("sug" in patch) it.sug = Boolean(patch.sug); // « suggéré » par défaut dans la fenêtre de conditionnement
  data.materiel = items;
  await persistCatalog(data, ["materiel"]);
  return it;
}

// Réception d'un achat : +qty en stock (et dans « acheté », pour que la barre reste juste).
export async function recevoirMateriel(id, qty) {
  const q = Math.max(0, Math.min(100000, parseInt(qty, 10) || 0));
  if (!q) return null;
  const data = await getCatalogRaw(true);
  const items = materielListe(data);
  const it = items.find((x) => x.id === id);
  if (!it) return null;
  it.stock = (typeof it.stock === "number" ? it.stock : 0) + q;
  it.achete = (typeof it.achete === "number" ? it.achete : 0) + q;
  data.materiel = items;
  await persistCatalog(data, ["materiel"]);
  return it;
}

function rendreAuStock(items, lines) {
  for (const [id, q] of Object.entries(lines || {})) {
    const it = items.find((x) => x.id === id);
    if (it && typeof it.stock === "number") it.stock += Number(q) || 0;
  }
}

// Recalcule produit + gain des commandes déjà conditionnées (couts = { [orderId]: { produit, manquants } }).
export async function recalculerGains(couts) {
  const data = await getCatalogRaw(true);
  const usage = data.materielUsage && typeof data.materielUsage === "object" ? { ...data.materielUsage } : {};
  const r2 = (v) => Math.round((Number(v) || 0) * 100) / 100;
  const changes = [];
  for (const [id, rec] of Object.entries(usage)) {
    const c = couts[id];
    if (!c) continue;
    const avant = rec.gain;
    const n = { ...rec, produit: r2(c.produit) };
    if (c.manquants?.length) n.coutsManquants = c.manquants.slice(0, 12).map((x) => String(x).slice(0, 120)); else delete n.coutsManquants;
    n.gain = r2(n.encaisse - n.produit - n.matCost - n.etiquette - n.stripe);
    usage[id] = n;
    if (n.gain !== avant || (c.manquants?.length || 0) !== (rec.coutsManquants?.length || 0)) changes.push({ ref: rec.ref, avant, apres: n.gain, manquants: c.manquants });
  }
  data.materielUsage = usage;
  await persistCatalog(data, ["materielUsage"]);
  return { changes };
}

// Valide (ou corrige) le matériel d'une commande. lines : { [idArticle]: quantité }.
export async function validerMateriel({ orderId, ref, lines, etiquette, stripe, produit, encaisse, manquants = [] }) {
  if (!orderId) return null;
  const data = await getCatalogRaw(true);
  const items = materielListe(data);
  const usage = data.materielUsage && typeof data.materielUsage === "object" ? { ...data.materielUsage } : {};
  if (usage[orderId]) rendreAuStock(items, usage[orderId].lines); // correction : on rend l'ancien d'abord
  const propres = {};
  let matCost = 0;
  for (const [id, q] of Object.entries(lines || {})) {
    const n = Math.max(0, Math.min(999, parseInt(q, 10) || 0));
    const it = items.find((x) => x.id === id);
    if (!n || !it) continue;
    propres[id] = n;
    matCost += n * (Number(it.cout) || 0);
    if (typeof it.stock === "number") it.stock = Math.max(0, it.stock - n);
  }
  const r2 = (v) => Math.round((Number(v) || 0) * 100) / 100;
  const rec = {
    at: Date.now(), ref: String(ref || ""), lines: propres, matCost: r2(matCost),
    etiquette: r2(etiquette), stripe: r2(stripe), produit: r2(produit), encaisse: r2(encaisse),
    ...(manquants.length ? { coutsManquants: manquants.slice(0, 12).map((x) => String(x).slice(0, 120)) } : {}),
  };
  rec.gain = r2(rec.encaisse - rec.produit - rec.matCost - rec.etiquette - rec.stripe);
  usage[orderId] = rec;
  data.materiel = items;
  data.materielUsage = usage;
  await persistCatalog(data, ["materiel", "materielUsage"]);
  return { usage: rec, items };
}

// Annule la validation d'une commande : le matériel est rendu au stock.
export async function annulerMateriel(orderId) {
  const data = await getCatalogRaw(true);
  const usage = data.materielUsage && typeof data.materielUsage === "object" ? { ...data.materielUsage } : {};
  if (!usage[orderId]) return null;
  const items = materielListe(data);
  rendreAuStock(items, usage[orderId].lines);
  delete usage[orderId];
  data.materiel = items;
  data.materielUsage = usage;
  await persistCatalog(data, ["materiel", "materielUsage"]);
  return { items };
}

// =============================================================================
// PIÈCES RATÉES / À REFAIRE (12/10/2026) — gérant : « si je grave mal et je recommence, je dis
// combien, il faut que ça diminue le stock automatiquement ». Section `rates` du blob (liste) ;
// chaque raté retire sa quantité de la ligne de stock choisie (si elle est suivie) et garde son coût
// (déduit dans Bénéfices). « Annuler » rend la quantité au stock. Lecture FRAÎCHE du stock avant
// d'écrire (plusieurs instances du site), jamais le cache 60 s.
// =============================================================================
const RATES_KEEP = 1000;
async function lireStockFrais() {
  if (useFirestore()) {
    const data = await fsReadDoc(KEY);
    return avecStockDepart(data || {});
  }
  return getStockMap();
}

export async function getRates(fresh = false) {
  const data = await getCatalogRaw(fresh);
  return Array.isArray(data.rates) ? data.rates : [];
}

export async function ajouterRate({ orderId, ref, slug, name, variantTitle, verre, stockId, qty, cout, envoi, note }) {
  const q = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));
  const sid = String(stockId || "").trim().slice(0, 120);
  let avant = null, apres = null;
  if (sid) {
    const { retour } = await modifierStock((map) => {
      if (typeof map[sid] !== "number") return false;
      const av = map[sid];
      map[sid] = Math.max(0, av - q);
      return { avant: av, apres: map[sid] };
    });
    if (retour) { avant = retour.avant; apres = retour.apres; }
  }
  const r2 = (v) => Math.round((Number(String(v ?? "").replace(",", ".")) || 0) * 100) / 100;
  const rec = {
    id: "rt_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    at: Date.now(), orderId: String(orderId || "").slice(0, 80), ref: String(ref || "").slice(0, 20),
    slug: String(slug || "").slice(0, 120), name: String(name || "").slice(0, 160),
    variantTitle: String(variantTitle || "").slice(0, 120), verre: Number(verre) || null,
    stockId: sid, qty: q, cout: Math.max(0, r2(cout)), note: String(note || "").slice(0, 300),
    // Colis à renvoyer (pièce cassée à la livraison…) : prix de la nouvelle étiquette, compté dans la perte.
    envoi: Math.max(0, r2(envoi)),
    suivi: avant !== null, // false = stock non suivi (illimité) : rien n'a été retiré
    // retire = ce qui a VRAIMENT quitté le stock (on ne rendra pas plus à l'annulation).
    retire: avant !== null ? avant - apres : 0, avant, apres,
  };
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.rates) ? data.rates : [];
  data.rates = [rec, ...list].slice(0, RATES_KEEP);
  await persistCatalog(data, ["rates"]);
  return rec;
}

// Corrige le coût d'un raté déjà saisi (pièces et / ou colis renvoyé), sans toucher au stock.
export async function corrigerRate(id, { cout, envoi } = {}) {
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.rates) ? data.rates : [];
  const rec = list.find((r) => r.id === id);
  if (!rec) return null;
  const r2 = (v) => Math.max(0, Math.round((Number(String(v ?? "").replace(",", ".")) || 0) * 100) / 100);
  if (cout !== undefined && cout !== "") rec.cout = r2(cout);
  if (envoi !== undefined && envoi !== "") rec.envoi = r2(envoi);
  rec.corrigeLe = Date.now();
  await persistCatalog(data, ["rates"]);
  return rec;
}

export async function annulerRate(id) {
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.rates) ? data.rates : [];
  const rec = list.find((r) => r.id === id);
  if (!rec) return null;
  if (rec.stockId && rec.retire > 0) {
    await modifierStock((map) => {
      if (typeof map[rec.stockId] !== "number") return false;
      map[rec.stockId] += rec.retire;
      return true;
    });
  }
  data.rates = list.filter((r) => r.id !== id);
  await persistCatalog(data, ["rates"]);
  return rec;
}

// =============================================================================
// VISIBILITÉ PAR CATÉGORIE / RAYON (22/10/2026) — section `visibilite` du catalogue.
// Lecture FRAÎCHE avant écriture et écriture de cette seule section, clé par clé :
// un enregistrement ne peut jamais effacer le réglage d'un autre groupe (cf. crystalZones).
// =============================================================================
export async function getVisibilite(fresh = false) {
  const data = await getCatalogRaw(fresh);
  const v = data.visibilite || {};
  return { univers: v.univers || {}, rayons: v.rayons || {} };
}

export async function setVisibilite(type, cle, masque) {
  if (type !== "univers" && type !== "rayon") throw new Error("type inconnu");
  const data = await getCatalogRaw(true);
  const v = { univers: { ...(data.visibilite?.univers || {}) }, rayons: { ...(data.visibilite?.rayons || {}) } };
  const bloc = type === "univers" ? v.univers : v.rayons;
  if (masque) bloc[cle] = { at: new Date().toISOString() };
  else delete bloc[cle];
  data.visibilite = v;
  await persistCatalog(data, ["visibilite"]);
  return v;
}

// ── Adresses à imprimer sur les étiquettes, ajoutées à la main (Etsy ou autre) — 29/10/2026 ────────────
// Gérant : « mets dans la liste sur le site où il y a les tickets ». Section « etiquettesAdresses » du
// catalogue : [{ id, site, texte, at }]. Lecture fraîche + écriture de cette seule section.
export async function getEtiquettesAdresses() {
  const data = await getCatalogRaw(true);
  return Array.isArray(data.etiquettesAdresses) ? data.etiquettesAdresses : [];
}

export async function modifierEtiquettesAdresses(fn) {
  const data = await getCatalogRaw(true);
  const liste = Array.isArray(data.etiquettesAdresses) ? data.etiquettesAdresses : [];
  data.etiquettesAdresses = fn(liste).slice(-60);
  await persistCatalog(data, ["etiquettesAdresses"]);
  return data.etiquettesAdresses;
}

// --- Envois programmés « X jours après la livraison » (31/10/2026) ----------
// Gérant : « programme pour envoyer automatiquement dès qu'ils ont été livrés, quatre jours plus tard ».
// Section `envoisApresLivraison` = { [id]: { to, name, subject, message, modele, orderId, delayDays, until,
// status: "attente" | "envoye" | "annule" | "trop-tard" | "echec", createdAt, sentAt, error } }.
// Lecture FRAÎCHE + écriture de cette seule section (jamais de remplacement en bloc).
export async function getEnvoisApresLivraison(fresh = false) {
  const data = await getCatalogRaw(fresh);
  return data.envoisApresLivraison || {};
}
export async function addEnvoisApresLivraison(items) {
  const data = await getCatalogRaw(true);
  const cur = data.envoisApresLivraison || {};
  let n = 0;
  for (const it of Array.isArray(items) ? items : []) {
    const to = String(it?.to || "").trim().toLowerCase();
    const orderId = String(it?.orderId || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || !orderId || !String(it?.message || "").trim()) continue;
    const id = `${orderId}:${String(it.modele || "message")}`;
    if (cur[id]) continue; // déjà programmé : on ne double jamais
    cur[id] = {
      to, name: String(it.name || "").slice(0, 80), subject: String(it.subject || "").slice(0, 200),
      message: String(it.message).slice(0, 5000), modele: String(it.modele || ""), orderId,
      delayDays: Math.max(0, Math.min(60, Number(it.delayDays) || 0)), until: Number(it.until) || 0,
      status: "attente", createdAt: Date.now(),
    };
    n++;
  }
  data.envoisApresLivraison = cur;
  await persistCatalog(data, ["envoisApresLivraison"]);
  return n;
}
export async function majEnvoiApresLivraison(id, patch) {
  const data = await getCatalogRaw(true);
  const cur = data.envoisApresLivraison || {};
  if (!cur[id]) return false;
  cur[id] = { ...cur[id], ...(patch || {}) };
  data.envoisApresLivraison = cur;
  await persistCatalog(data, ["envoisApresLivraison"]);
  return true;
}

// =============================================================================
// JOURNAL D'ACTIVITÉ (08/11/2026) : qui a changé quoi, avant → après, « Rétablir ».
// Section `journal` = [{ id, at, type, cible, label, avant, apres, par, source, retabli }], la plus récente
// en tête, 12 mois gardés (2000 lignes max). Écriture ciblée sur la seule section `journal` (jamais en bloc).
// Jamais bloquant : une erreur de journal ne doit faire échouer aucune action.
// =============================================================================
const JOURNAL_MAX = 2000;
const JOURNAL_JOURS = 365;
export async function ajouterJournal(entree) {
  try {
    const data = await getCatalogRaw(true);
    const liste = Array.isArray(data.journal) ? data.journal : [];
    const limite = Date.now() - JOURNAL_JOURS * 86400000;
    const e = {
      id: "j_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
      at: Date.now(),
      type: String(entree?.type || "autre").slice(0, 30),
      cible: String(entree?.cible || "").slice(0, 160),
      label: String(entree?.label || "").slice(0, 200),
      avant: entree?.avant === undefined ? null : entree.avant,
      apres: entree?.apres === undefined ? null : entree.apres,
      par: String((acteurActuel() && (!entree?.par || entree.par === "gérant")) ? acteurActuel() : (entree?.par || "gérant")).slice(0, 40),
      source: String(entree?.source || "").slice(0, 60),
      ...(entree?.retablir && typeof entree.retablir === "object" ? { retablir: entree.retablir } : {}),
    };
    // Une valeur trop volumineuse (réglage en bloc) est résumée : le journal doit rester dans un seul document.
    for (const k of ["avant", "apres"]) {
      const s = JSON.stringify(e[k]);
      if (s && s.length > 1500) e[k] = { resume: s.slice(0, 300) + "…", taille: s.length };
    }
    data.journal = [e, ...liste.filter((x) => Number(x?.at) >= limite)].slice(0, JOURNAL_MAX);
    await persistCatalog(data, ["journal"]);
    return e;
  } catch (err) {
    console.error("journal:", err?.message || err);
    return null;
  }
}
export async function getJournal(fresh = false) {
  const data = await getCatalogRaw(fresh);
  return Array.isArray(data.journal) ? data.journal : [];
}
export async function marquerJournalRetabli(id, parId = "") {
  const data = await getCatalogRaw(true);
  const liste = Array.isArray(data.journal) ? data.journal : [];
  const e = liste.find((x) => x.id === id);
  if (!e) return null;
  e.retabli = { at: Date.now(), par: parId || "" };
  data.journal = liste;
  await persistCatalog(data, ["journal"]);
  return e;
}

// --- État du système (08/11/2026) : dernier passage de chaque tâche du battement (lecture seule) ------
export async function getCronState(fresh = false) {
  const data = await getCatalogRaw(fresh);
  return data.cronState && typeof data.cronState === "object" ? { ...data.cronState } : {};
}

// ── Essais des fichiers laser (Gestion → Tests) — 12/11/2026 ─────────────────────────────────────────────
// Gérant : « envoie-moi des tests… pour que j'essaie sur la machine ». Section « testsLaser » du catalogue :
//   { notes: { [fichier]: { etat: "ok" | "ko" | "", note, at } }, reglages: { [matiere]: { decoupe, gravure, at } } }
// Lecture fraîche + écriture de cette seule section, clé par clé (jamais de remplacement en bloc).
export async function getTestsLaser(fresh = false) {
  const data = await getCatalogRaw(fresh);
  const t = data.testsLaser || {};
  return { notes: t.notes || {}, reglages: t.reglages || {} };
}

export async function setTestLaser({ fichier, etat, note, matiere, decoupe, gravure }) {
  const data = await getCatalogRaw(true);
  const t = { notes: { ...(data.testsLaser?.notes || {}) }, reglages: { ...(data.testsLaser?.reglages || {}) } };
  const txt = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const at = new Date().toISOString();
  if (fichier) {
    const cle = txt(fichier, 120);
    const e = ["ok", "ko"].includes(etat) ? etat : "";
    const n = txt(note, 600);
    if (!e && !n) delete t.notes[cle];
    else t.notes[cle] = { etat: e, note: n, at };
  }
  if (matiere) {
    const cle = txt(matiere, 60);
    const d = txt(decoupe, 200), g = txt(gravure, 200);
    if (!d && !g) delete t.reglages[cle];
    else t.reglages[cle] = { decoupe: d, gravure: g, at };
  }
  data.testsLaser = t;
  await persistCatalog(data, ["testsLaser"]);
  return t;
}

// --- 🧾 Classeur des factures (15/11/2026, maquette « Niv Admin ») ---------------------------------
// Chaque facture d'achat est gardée dans son fichier d'ORIGINE (photo ou PDF) dans Firebase Storage
// (« factures/<id> »), avec son empreinte sha256, pour 10 ans. La liste vit dans la section « factures ».
// Une facture peut être reliée à un achat (Achats & factures) ou à une dépense (Bénéfices).
export const FACTURE_CATEGORIES = { marchandises: "Achat de marchandises", emballage: "Emballage", envoi: "Frais d'envoi", materiel: "Matériel / outillage", frais: "Abonnements et frais", autre: "Autre" };

export async function getFactures() {
  const data = await getCatalogRaw(true);
  return Array.isArray(data.factures) ? data.factures : [];
}

export async function ajouterFacture(rec) {
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.factures) ? data.factures : [];
  const item = { id: "fac_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), ...rec };
  data.factures = [item, ...list].slice(0, 3000);
  await persistCatalog(data, ["factures"]);
  return item;
}

export async function modifierFacture(id, patch) {
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.factures) ? data.factures : [];
  let trouve = null;
  data.factures = list.map((f) => (f.id === id ? (trouve = { ...f, ...patch, majAt: Date.now() }) : f));
  if (!trouve) return null;
  await persistCatalog(data, ["factures"]);
  return trouve;
}

export async function saveFactureFile(buffer, contentType) {
  const id = "f_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const bucket = getStorageBucketSafe();
  if (!bucket) return null;
  try {
    await bucket.file("factures/" + id).save(Buffer.from(buffer), { contentType: contentType || "application/octet-stream", resumable: false });
    return id;
  } catch (e) {
    console.error("Storage facture écriture:", e.message);
    return null;
  }
}

export async function getFactureFile(id) {
  const bucket = getStorageBucketSafe();
  if (!bucket || !/^f_[a-z0-9]+$/.test(String(id || ""))) return null;
  try {
    const file = bucket.file("factures/" + id);
    const [meta] = await file.getMetadata().catch(() => [null]);
    if (!meta) return null;
    const [data] = await file.download();
    return { data, contentType: meta.contentType || "application/octet-stream" };
  } catch {
    return null;
  }
}

// =============================================================================
// ENVOIS À FAIRE (20/11/2026, gérant : « une nouvelle catégorie, comme les commandes, produit manquant par exemple »).
// Produit manquant, remplacement, renvoi gratuit : ce qui doit partir chez une cliente SANS nouvelle commande.
// Section `envois` = [{ id, at, motif, orderId, ref, client, email, articles:[{nom, stockId, qty, retire}],
//   adresse:{nom, line1, line2, cp, ville, pays}, note, statut:"a_envoyer"|"expedie"|"termine", tracking, expedieLe, termineLe }].
// Lecture FRAÎCHE + écriture de cette seule section. Le stock baisse à l'ajout (rendu si l'envoi est supprimé).
// =============================================================================
const ENVOIS_MAX = 500;
export const ENVOI_STATUTS = { a_envoyer: "À envoyer", expedie: "Expédié", termine: "Terminé" };
export const ENVOI_MOTIFS = { manquant: "Produit manquant", remplacement: "Remplacement", renvoi: "Renvoi", autre: "Autre" };
const txtE = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);

export async function getEnvois(fresh = false) {
  const data = await getCatalogRaw(fresh);
  return Array.isArray(data.envois) ? data.envois : [];
}

function adresseEnvoi(a) {
  const x = a && typeof a === "object" ? a : {};
  return { nom: txtE(x.nom, 120), societe: txtE(x.societe, 120), line1: txtE(x.line1, 160), line2: txtE(x.line2, 160), cp: txtE(x.cp, 20), ville: txtE(x.ville, 80), pays: txtE(x.pays, 2).toUpperCase() || "FR", tel: txtE(x.tel, 30) };
}

/** Ajoute un envoi. `dejaRetire` = le stock a déjà été baissé à la main : on ne le retire pas une 2e fois. */
export async function ajouterEnvoi({ motif, orderId, ref, client, email, articles, adresse, note, dejaRetire }) {
  const lignes = (Array.isArray(articles) ? articles : []).slice(0, 10).map((a) => ({
    nom: txtE(a?.nom, 160), stockId: txtE(a?.stockId, 120), qty: Math.max(1, Math.min(99, parseInt(a?.qty, 10) || 1)), retire: 0,
  })).filter((a) => a.nom);
  if (!lignes.length) throw new Error("Écrivez ce qu'il faut envoyer.");
  if (!dejaRetire) {
    for (const l of lignes) {
      if (!l.stockId) continue;
      const { retour } = await modifierStock((map) => {
        if (typeof map[l.stockId] !== "number") return false;
        const av = map[l.stockId];
        map[l.stockId] = Math.max(0, av - l.qty);
        return av - map[l.stockId];
      });
      l.retire = typeof retour === "number" ? retour : 0;
    }
  }
  const rec = {
    id: "env_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    at: Date.now(), motif: ENVOI_MOTIFS[motif] ? motif : "manquant",
    orderId: txtE(orderId, 80), ref: txtE(ref, 20), client: txtE(client, 120), email: txtE(email, 160).toLowerCase(),
    articles: lignes, adresse: adresseEnvoi(adresse), note: String(note || "").slice(0, 600),
    statut: "a_envoyer", tracking: "", dejaRetire: Boolean(dejaRetire),
  };
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.envois) ? data.envois : [];
  data.envois = [rec, ...list].slice(0, ENVOIS_MAX);
  await persistCatalog(data, ["envois"]);
  return rec;
}

/** Change le statut, le suivi, la note ou l'adresse d'un envoi (jamais le stock). */
export async function majEnvoi(id, { statut, tracking, note, adresse } = {}) {
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.envois) ? data.envois : [];
  const rec = list.find((e) => e.id === id);
  if (!rec) return null;
  if (statut !== undefined) {
    if (!ENVOI_STATUTS[statut]) throw new Error("Statut inconnu.");
    rec.statut = statut;
    if (statut === "expedie" && !rec.expedieLe) rec.expedieLe = Date.now();
    if (statut === "termine") rec.termineLe = Date.now();
    if (statut === "a_envoyer") { rec.expedieLe = null; rec.termineLe = null; }
  }
  if (tracking !== undefined) rec.tracking = txtE(tracking, 200);
  if (note !== undefined) rec.note = String(note || "").slice(0, 600);
  if (adresse !== undefined) rec.adresse = adresseEnvoi(adresse);
  rec.majLe = Date.now();
  await persistCatalog(data, ["envois"]);
  return rec;
}

/** Supprime un envoi et rend au stock ce qui en était sorti. */
export async function supprimerEnvoi(id) {
  const data = await getCatalogRaw(true);
  const list = Array.isArray(data.envois) ? data.envois : [];
  const rec = list.find((e) => e.id === id);
  if (!rec) return null;
  for (const l of rec.articles || []) {
    if (!l.stockId || !(l.retire > 0)) continue;
    await modifierStock((map) => {
      if (typeof map[l.stockId] !== "number") return false;
      map[l.stockId] += l.retire;
      return true;
    });
  }
  data.envois = list.filter((e) => e.id !== id);
  await persistCatalog(data, ["envois"]);
  return rec;
}

// =============================================================================
// FICHIERS À GRAVER PRÉPARÉS PAR L'AGENT (21/11/2026) — section `fichiersGravure` :
// { [orderId]: { ref, items: { [imageId]: { statut: "valide"|"refuse", svgId, largeurMm, src, at } } } }
// L'agent (page Gestion › Commandes › Fichiers à graver) propose un SVG pour chaque dessin de cliente ;
// rien n'est rangé dans la commande avant le « C'est bon » du gérant.
// =============================================================================
export async function getFichiersGravure(fresh = false) {
  const data = await getCatalogRaw(fresh);
  return data.fichiersGravure && typeof data.fichiersGravure === "object" ? data.fichiersGravure : {};
}

export async function setFichierGravure(orderId, imageId, ref, rec) {
  const oid = String(orderId || "").slice(0, 120), iid = String(imageId || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60);
  if (!oid || !iid) throw new Error("Commande ou image manquante.");
  const data = await getCatalogRaw(true);
  const tout = data.fichiersGravure && typeof data.fichiersGravure === "object" ? data.fichiersGravure : {};
  const cmd = tout[oid] || { ref: String(ref || "").slice(0, 20), items: {} };
  if (rec) cmd.items[iid] = { ...rec, at: Date.now() };
  else delete cmd.items[iid];
  if (ref) cmd.ref = String(ref).slice(0, 20);
  if (Object.keys(cmd.items).length) tout[oid] = cmd; else delete tout[oid];
  data.fichiersGravure = tout;
  await persistCatalog(data, ["fichiersGravure"]);
  return cmd;
}
