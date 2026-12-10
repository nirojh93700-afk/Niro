// =============================================================================
// Connexion à Firebase (application de gestion Niv Création)
// -----------------------------------------------------------------------------
// Utilise la clé de service (variable d'environnement FIREBASE_SERVICE_ACCOUNT).
// Lecture du stock depuis le doc backup/master (champ niv_catalogue, JSON).
// Écriture des ventes du site dans une collection dédiée "siteOrders"
// (sans toucher aux données de l'appli, pour ne rien casser).
// =============================================================================
import admin from "firebase-admin";

let app = null;
function getApp() {
  if (app) return app;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const sa = typeof raw === "string" ? JSON.parse(raw) : raw;
    app = admin.apps.length ? admin.app() : admin.initializeApp({ credential: admin.credential.cert(sa) });
    return app;
  } catch (e) {
    console.error("Firebase init impossible:", e.message);
    return null;
  }
}

export function firebaseReady() {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT);
}

// Accès direct à Firestore (ou null si la clé n'est pas configurée).
// Utilisé par le stockage du site (stock.js) quand DATA_BACKEND=firestore.
export function getFirestoreDb() {
  const a = getApp();
  return a ? admin.firestore() : null;
}

// Bucket Firebase Storage (fichiers 3D .glb) — nom via FIREBASE_STORAGE_BUCKET,
// sinon déduit du projet (<project_id>.firebasestorage.app).
export function getStorageBucketSafe() {
  const a = getApp();
  if (!a) return null;
  try {
    let pid = null;
    try { pid = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT).project_id; } catch {}
    const name = process.env.FIREBASE_STORAGE_BUCKET || (pid ? `${pid}.firebasestorage.app` : null);
    return name ? admin.storage().bucket(name) : null;
  } catch {
    return null;
  }
}

// Diagnostic complet : la clé est-elle présente, lisible, et connectée à la base ?
// Renvoie un objet clair pour la page Réglages (sans révéler la clé).
export async function firebaseDiagnostic() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    return { present: false, parsed: false, connected: false, error: "Variable FIREBASE_SERVICE_ACCOUNT absente." };
  }
  let projectId = null;
  try {
    const sa = typeof raw === "string" ? JSON.parse(raw) : raw;
    projectId = sa.project_id || null;
  } catch (e) {
    return { present: true, parsed: false, connected: false, error: "Clé illisible (JSON invalide) : " + e.message };
  }
  const a = getApp();
  if (!a) {
    return { present: true, parsed: true, connected: false, projectId, error: "Initialisation Firebase impossible (clé refusée)." };
  }
  try {
    // Lecture triviale pour confirmer l'accès réel à la base.
    await admin.firestore().collection("backup").doc("master").get();
    return { present: true, parsed: true, connected: true, projectId, error: null };
  } catch (e) {
    return { present: true, parsed: true, connected: false, projectId, error: "Connexion à la base échouée : " + e.message };
  }
}

// =============================================================================
// STATISTIQUES DE VISITES (compteur intégré, façon Shopify)
// -----------------------------------------------------------------------------
// Collection "siteAnalytics" : un document par jour (id = AAAA-MM-JJ, heure de
// Paris). Compteurs incrémentés à chaque événement (visites, vues produit,
// ajouts panier, paiements, ventes). Aucune donnée personnelle n'est stockée.
// =============================================================================
function parisDate(d = new Date()) {
  // Format AAAA-MM-JJ dans le fuseau de Paris (en-CA produit cet ordre).
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(d);
}

export async function recordAnalyticsEvent(event, data = {}) {
  const a = getApp();
  if (!a) return false;
  const inc = admin.firestore.FieldValue.increment;
  const date = parisDate();
  const slug = (data.slug || "").toString().toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
  const value = Math.max(0, Number(data.value) || 0);
  const update = { date };
  switch (event) {
    case "session": update.sessions = inc(1); break;
    case "pageview": update.pageviews = inc(1); break;
    case "view_item":
      update.viewItem = inc(1);
      if (slug) update.viewsByProduct = { [slug]: inc(1) };
      break;
    case "add_to_cart":
      update.addToCart = inc(1);
      if (slug) update.cartByProduct = { [slug]: inc(1) };
      break;
    case "begin_checkout": update.beginCheckout = inc(1); break;
    // 14/10/2026 : une seule fois PAR VISITE (trackOnce côté navigateur) — c'est ce qui permet de
    // compter des PERSONNES qui ont rempli un panier / lancé un paiement, et non des clics.
    case "cart_open": update.cartSessions = inc(1); break;
    case "checkout_session": update.checkoutSessions = inc(1); break;
    case "purchase":
      update.purchase = inc(1);
      update.revenue = inc(value);
      break;
    default: return false;
  }
  try {
    await admin.firestore().collection("siteAnalytics").doc(date).set(update, { merge: true });
    return true;
  } catch (e) {
    console.error("Analytics enregistrement:", e.message);
    return false;
  }
}

// Agrège les N derniers jours pour le tableau de bord admin.
export async function getAnalyticsSummary(days = 30) {
  const a = getApp();
  if (!a) return null;
  const n = Math.min(120, Math.max(1, Number(days) || 30));
  const ids = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    ids.push(parisDate(new Date(now.getTime() - i * 86400000)));
  }
  try {
    const refs = ids.map((id) => admin.firestore().collection("siteAnalytics").doc(id));
    const snaps = await admin.firestore().getAll(...refs);
    const byDate = {};
    for (const s of snaps) if (s.exists) byDate[s.id] = s.data();
    const num = (v) => (typeof v === "number" ? v : 0);
    const series = ids.slice().reverse().map((id) => {
      const d = byDate[id] || {};
      return {
        date: id,
        sessions: num(d.sessions), pageviews: num(d.pageviews),
        viewItem: num(d.viewItem), addToCart: num(d.addToCart),
        beginCheckout: num(d.beginCheckout), purchase: num(d.purchase),
        revenue: num(d.revenue),
        cartSessions: num(d.cartSessions), checkoutSessions: num(d.checkoutSessions),
      };
    });
    const totals = series.reduce((t, d) => ({
      sessions: t.sessions + d.sessions, pageviews: t.pageviews + d.pageviews,
      viewItem: t.viewItem + d.viewItem, addToCart: t.addToCart + d.addToCart,
      beginCheckout: t.beginCheckout + d.beginCheckout, purchase: t.purchase + d.purchase,
      revenue: t.revenue + d.revenue,
      cartSessions: t.cartSessions + d.cartSessions, checkoutSessions: t.checkoutSessions + d.checkoutSessions,
    }), { sessions: 0, pageviews: 0, viewItem: 0, addToCart: 0, beginCheckout: 0, purchase: 0, revenue: 0, cartSessions: 0, checkoutSessions: 0 });
    const views = {}, carts = {};
    for (const id of ids) {
      const d = byDate[id]; if (!d) continue;
      for (const [k, v] of Object.entries(d.viewsByProduct || {})) views[k] = (views[k] || 0) + num(v);
      for (const [k, v] of Object.entries(d.cartByProduct || {})) carts[k] = (carts[k] || 0) + num(v);
    }
    return { days: n, series, totals, views, carts };
  } catch (e) {
    console.error("Analytics lecture:", e.message);
    return null;
  }
}

// Slug identique à celui de l'appli (pour retrouver la clé produit).
export function productKeySlug(s) {
  return (s || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

// Renvoie { productKey: qty } depuis l'appli (ou null si indisponible).
export async function getFirebaseStockByKey() {
  const a = getApp();
  if (!a) return null;
  try {
    const doc = await admin.firestore().collection("backup").doc("master").get();
    if (!doc.exists) return null;
    const cat = JSON.parse(doc.data().niv_catalogue || "[]");
    const map = {};
    for (const it of cat) {
      const key = productKeySlug(`${it.name} ${it.var || ""}`);
      map[key] = typeof it.qty === "number" ? it.qty : null;
    }
    return map;
  } catch (e) {
    console.error("Lecture stock Firebase:", e.message);
    return null;
  }
}

// Renvoie { variantId: qty } en reliant chaque variante du site à sa clé
// produit de l'appli (via le nom de fichier photo /produits/<clé>.jpg).
export async function getFirebaseVariantStock(products) {
  const byKey = await getFirebaseStockByKey();
  if (!byKey) return null;
  const out = {};
  for (const p of products) {
    p.variants.forEach((v, i) => {
      const img = p.images?.[i];
      if (!img) return;
      const m = img.match(/\/produits\/(.+)\.[a-zA-Z]+$/);
      if (!m) return;
      const key = m[1];
      if (key in byKey && typeof byKey[key] === "number") out[v.id] = byKey[key];
    });
  }
  return out;
}

// Enregistre une vente du site (collection dédiée, sans risque pour l'appli).
// ANTI-DOUBLON RÉEL (01/09/2026) : Stripe peut livrer DEUX FOIS le même
// événement « checkout.session.completed » (quasi simultanément). Une simple
// vérification « la commande existe déjà ? » suivie d'une écriture séparée
// N'EST PAS atomique : deux requêtes concurrentes peuvent toutes les deux voir
// « rien trouvé » avant qu'aucune n'ait écrit, et TOUTES LES DEUX envoient
// alors l'e-mail de confirmation au client (constaté sur la commande
// 0C1CGL2Q, Sophie Berardo — reçue deux fois, à 1 seconde d'écart).
//
// Corrigé en deux temps :
// 1) claimSiteOrder() — appelée en tout premier, AVANT tout envoi d'e-mail —
//    réserve un document Firestore à IDENTIFIANT DÉTERMINISTE (dérivé du
//    sessionId Stripe) via `.create()` : Firestore refuse tout seul la 2e
//    réservation si le document existe déjà. C'est la garantie atomique
//    qu'un simple test-puis-écriture ne peut pas offrir.
// 2) recordSiteOrder() écrit ensuite les détails complets SUR ce document déjà
//    réservé (un seul appelant possible, donc écrasement sûr).
export async function claimSiteOrder(sessionId) {
  const a = getApp();
  if (!a || !sessionId) return null;
  const docId = `s_${String(sessionId).replace(/[^a-zA-Z0-9_-]/g, "")}`;
  try {
    await admin.firestore().collection("siteOrders").doc(docId).create({
      sessionId, status: "en_cours", createdAt: new Date().toISOString(),
    });
    return docId;
  } catch (e) {
    if (e.code === 6 || /ALREADY_EXISTS/i.test(e.message || "")) return null; // vrai doublon
    console.error("Réservation commande Firebase:", e.message);
    return docId; // erreur Firestore autre qu'un doublon : on ne bloque pas un vrai paiement
  }
}

// Réservation « une seule fois » (envoi d'une campagne par lots : une adresse = un document { cle, email, envoye }).
// `create()` échoue si le document existe déjà, côté base : deux serveurs ne peuvent pas réserver la même adresse.
// Sans base (poste de développement) : on laisse passer.
const idDoc = (id) => String(id).replace(/\//g, "_");
export async function reserverUnique(collection, id, data = {}) {
  const a = getApp();
  if (!a || !id) return true;
  try {
    await admin.firestore().collection(collection).doc(idDoc(id)).create({ ...data, envoye: false, at: new Date().toISOString() });
    return true;
  } catch (e) {
    if (e.code === 6 || /ALREADY_EXISTS/i.test(e.message || "")) return false;
    console.error("Réservation unique:", e.message);
    return false; // dans le doute, on n'envoie pas (jamais de doublon)
  }
}
export async function confirmerUnique(collection, id) {
  const a = getApp();
  if (!a || !id) return;
  try { await admin.firestore().collection(collection).doc(idDoc(id)).set({ envoye: true, envoyeAt: new Date().toISOString() }, { merge: true }); } catch (e) { console.error("Confirmation d'envoi:", e.message); }
}
export async function libererUnique(collection, id) {
  const a = getApp();
  if (!a || !id) return;
  try { await admin.firestore().collection(collection).doc(idDoc(id)).delete(); } catch { /* jamais bloquant */ }
}
/** Tous les documents d'une campagne : [{ email, envoye }]. */
export async function listerUniques(collection, cle) {
  const a = getApp();
  if (!a || !cle) return [];
  const snap = await admin.firestore().collection(collection).where("cle", "==", cle).get();
  return snap.docs.map((d) => d.data());
}

export async function recordSiteOrder(order, claimedDocId = "") {
  const a = getApp();
  if (!a) return false;
  const data = { ...order, status: "a_preparer", createdAt: new Date().toISOString() };
  const col = admin.firestore().collection("siteOrders");
  try {
    const docId = claimedDocId || (order.sessionId ? `s_${String(order.sessionId).replace(/[^a-zA-Z0-9_-]/g, "")}` : "");
    if (docId) {
      await col.doc(docId).set(data); // écrase le document déjà réservé par claimSiteOrder
      return docId;
    }
    const ref = await col.add(data); // pas de sessionId (ancien cas) : repli sur un id auto
    return ref.id;
  } catch (e) {
    console.error("Enregistrement vente Firebase:", e.message);
    return false;
  }
}

// Renvoie les dernières commandes du site (pour l'admin).
export async function getSiteOrders(max = 300) {
  const a = getApp();
  if (!a) return null;
  try {
    const snap = await admin
      .firestore()
      .collection("siteOrders")
      .orderBy("createdAt", "desc")
      .limit(max)
      .get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.error("Lecture commandes Firebase:", e.message);
    return null;
  }
}

// Commandes EN COURS seulement (à préparer, en gravure) — 10/12/2026, première ouverture de Gestion plus rapide :
// une cinquantaine de commandes au lieu de toute la liste. Toute commande reçoit un statut à sa création
// (« a_preparer ») ; une très ancienne sans statut arrive avec la liste complète, lue juste après.
export async function getSiteOrdersActives() {
  const a = getApp();
  if (!a) return null;
  try {
    const snap = await admin.firestore().collection("siteOrders").where("status", "in", ["a_preparer", "en_gravure"]).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((x, y) => String(y.createdAt || "").localeCompare(String(x.createdAt || "")));
  } catch (e) {
    console.error("Lecture commandes en cours Firebase:", e.message);
    return null;
  }
}

// Cherche une commande déjà enregistrée pour une session Stripe (anti-doublon).
export async function findSiteOrderBySession(sessionId) {
  const a = getApp();
  if (!a || !sessionId) return null;
  try {
    const snap = await admin.firestore().collection("siteOrders").where("sessionId", "==", sessionId).limit(1).get();
    return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
  } catch (e) {
    console.error("findSiteOrderBySession:", e.message);
    return null;
  }
}

// Avis clients réservés aux vraies acheteuses (27/09/2026, demande du gérant :
// « comme Amazon/Etsy »). Vrai si l'e-mail donné a déjà commandé CE produit
// (comparaison insensible à la casse — Stripe ne garantit pas la casse de
// customer_details.email). Commande non annulée/remboursée uniquement.
// Balayage borné (pas d'index dédié) : largement suffisant pour ce volume de
// commandes ; à revoir avec un champ e-mail normalisé si le volume explose.
export async function emailOrderedProduct(email, slug) {
  const a = getApp();
  const e = String(email || "").trim().toLowerCase();
  const s = String(slug || "").trim();
  if (!a || !e || !s) return false;
  try {
    const snap = await admin
      .firestore()
      .collection("siteOrders")
      .orderBy("createdAt", "desc")
      .limit(5000)
      .get();
    return snap.docs.some((d) => {
      const o = d.data();
      if (o.status === "annulee" || o.status === "remboursee" || o.test) return false;
      if (String(o.customerEmail || "").trim().toLowerCase() !== e) return false;
      return (o.items || []).some((it) => it.slug === s);
    });
  } catch (err) {
    console.error("emailOrderedProduct:", err.message);
    return false;
  }
}

// Une adresse a-t-elle au moins une vraie commande chez nous (boutique OU devis) ?
// Sert seulement à aider le gérant à valider un avis (27/10/2026) : jamais bloquant.
export async function emailACommande(email) {
  const a = getApp();
  const e = String(email || "").trim().toLowerCase();
  if (!a || !e) return false;
  try {
    const snap = await admin.firestore().collection("siteOrders").orderBy("createdAt", "desc").limit(5000).get();
    return snap.docs.some((d) => {
      const o = d.data();
      if (o.status === "annulee" || o.status === "remboursee" || o.test) return false;
      return String(o.customerEmail || "").trim().toLowerCase() === e;
    });
  } catch (err) {
    console.error("emailACommande:", err.message);
    return false;
  }
}

// Cherche une commande par identifiant de paiement Stripe (couvre aussi les
// anciennes commandes qui n'ont pas de sessionId enregistré).
export async function findSiteOrderByPaymentIntent(paymentIntentId) {
  const a = getApp();
  if (!a || !paymentIntentId) return null;
  try {
    const snap = await admin.firestore().collection("siteOrders").where("paymentIntentId", "==", paymentIntentId).limit(1).get();
    return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
  } catch (e) {
    console.error("findSiteOrderByPaymentIntent:", e.message);
    return null;
  }
}

// Renvoie une commande précise par son id (pour le remboursement).
export async function getSiteOrder(id) {
  const a = getApp();
  if (!a) return null;
  try {
    const doc = await admin.firestore().collection("siteOrders").doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  } catch (e) {
    console.error("Lecture commande Firebase:", e.message);
    return null;
  }
}

// ---- Créations des outils (support de téléphone, arbre de vie, décoration) — 12/11/2026 ----
// Une création = l'état COMPLET de l'outil (forme, taille, pièces, textes, places), trop long pour les réglages d'une
// commande (sanitizeSpec coupe à 400 caractères) : il est gardé à part, la commande ne porte que { outil, id }.
// Le document garde la version de la CLIENTE (jamais modifiée) et, à côté, celle de l'ATELIER (retouche du gérant).
const OUTILS_CREATION = ["support", "arbre", "decoration"];
const idCreation = (id) => String(id || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60);
// La liste écrite des pièces d'une création (nom, matière, texte, écriture, place et taille en mm) : 60 pièces au plus.
function piecesPropres(L) {
  if (!Array.isArray(L)) return [];
  const t = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").slice(0, n);
  const mm = (v) => (Number.isFinite(+v) ? Math.round(+v * 10) / 10 : null);
  return L.slice(0, 60).map((p) => {
    const o = { n: Math.max(0, Math.min(99, parseInt(p && p.n, 10) || 0)), nom: t(p && p.nom, 80), sous: t(p && p.sous, 80) };
    if (p && p.texte !== undefined) o.texte = t(p.texte, 60);
    if (p && p.police) o.police = t(p.police, 40);
    for (const k of ["x", "y", "w", "h"]) { const v = p ? mm(p[k]) : null; if (v !== null && p[k] !== undefined && p[k] !== null) o[k] = v; }
    if (p && p.alerte) o.alerte = t(p.alerte, 200);
    return o;
  }).filter((o) => o.nom);
}
export async function getCreation(id) {
  const a = getApp(), k = idCreation(id);
  if (!a || !k) return null;
  try {
    const doc = await admin.firestore().collection("creations").doc(k).get();
    if (!doc.exists) return null;
    const d = doc.data() || {};
    const lire = (t) => { try { return t ? JSON.parse(t) : null; } catch { return null; } };
    return { id: k, outil: d.outil || "", etat: lire(d.etat), atelier: lire(d.atelier), at: d.at || "", atelierAt: d.atelierAt || "",
      pieces: lire(d.pieces) || [], atelierPieces: lire(d.atelierPieces) || [] };
  } catch (e) {
    console.error("Lecture création Firebase:", e.message);
    return null;
  }
}
// La version de l'atelier (etat = null : on revient à la version de la cliente). 700 Ko au plus (un document = 1 Mo).
export async function setCreationAtelier(id, etat, pieces) {
  const a = getApp(), k = idCreation(id);
  if (!a || !k) return { ok: false, error: "Base indisponible." };
  const txt = etat ? JSON.stringify(etat) : "";
  if (txt.length > 700000) return { ok: false, error: "Cette création est trop lourde pour être gardée (photo trop grande)." };
  try {
    const ref = admin.firestore().collection("creations").doc(k), doc = await ref.get();
    if (!doc.exists) return { ok: false, error: "Création introuvable." };
    await ref.update({ atelier: txt, atelierAt: txt ? new Date().toISOString() : "", atelierPieces: txt ? JSON.stringify(piecesPropres(pieces)) : "" });
    return { ok: true };
  } catch (e) {
    console.error("MAJ création Firebase:", e.message);
    return { ok: false, error: "Enregistrement impossible." };
  }
}
// La liste des pièces de la version de la CLIENTE, quand elle manque (création enregistrée sans liste) : posée une seule fois,
// à la première ouverture dans l'outil. Ne touche jamais à l'état.
export async function setCreationPieces(id, pieces) {
  const a = getApp(), k = idCreation(id);
  if (!a || !k) return { ok: false, error: "Base indisponible." };
  const L = piecesPropres(pieces);
  if (!L.length) return { ok: false, error: "Liste vide." };
  try {
    const ref = admin.firestore().collection("creations").doc(k), doc = await ref.get();
    if (!doc.exists) return { ok: false, error: "Création introuvable." };
    if (!(doc.data() || {}).pieces) await ref.update({ pieces: JSON.stringify(L) });
    return { ok: true };
  } catch (e) {
    console.error("Pièces création Firebase:", e.message);
    return { ok: false, error: "Enregistrement impossible." };
  }
}
// Enregistre la création d'une cliente (appelé par la fiche du produit le jour où ces produits seront en vente).
export async function creerCreation(id, outil, etat, pieces) {
  const a = getApp(), k = idCreation(id);
  if (!a || !k || !OUTILS_CREATION.includes(outil) || !etat || typeof etat !== "object") return false;
  const txt = JSON.stringify(etat);
  if (txt.length > 700000) return false;
  try {
    await admin.firestore().collection("creations").doc(k).create({ outil, etat: txt, atelier: "", at: new Date().toISOString(), atelierAt: "", pieces: JSON.stringify(piecesPropres(pieces)), atelierPieces: "" });
    return true;
  } catch (e) {
    console.error("Création Firebase:", e.message);
    return false;
  }
}

// Met à jour le statut d'une commande (a_preparer | expediee).
export async function updateSiteOrderStatus(id, status) {
  const a = getApp();
  if (!a) return false;
  try {
    await admin.firestore().collection("siteOrders").doc(id).update({ status });
    return true;
  } catch (e) {
    console.error("MAJ statut commande Firebase:", e.message);
    return false;
  }
}

export async function updateSiteOrder(id, patch) {
  const a = getApp();
  if (!a) return false;
  try {
    await admin.firestore().collection("siteOrders").doc(id).update(patch);
    return true;
  } catch (e) {
    console.error("MAJ commande Firebase:", e.message);
    return false;
  }
}

export async function deleteSiteOrder(id) {
  const a = getApp();
  if (!a) return false;
  try {
    await admin.firestore().collection("siteOrders").doc(id).delete();
    return true;
  } catch (e) {
    console.error("Suppression commande Firebase:", e.message);
    return false;
  }
}

// Réglages détaillés de personnalisation (fiche atelier), liés à une session Stripe.
// Enregistrés à la création du paiement, relus par le webhook pour les joindre à la commande.
export async function saveOrderSpec(sessionId, spec) {
  const a = getApp();
  if (!a || !sessionId) return false;
  try {
    await admin.firestore().collection("orderSpecs").doc(sessionId).set({
      spec,
      createdAt: new Date().toISOString(),
    });
    return true;
  } catch (e) {
    console.error("Enregistrement fiche atelier Firebase:", e.message);
    return false;
  }
}

export async function getOrderSpec(sessionId) {
  const a = getApp();
  if (!a || !sessionId) return null;
  try {
    const doc = await admin.firestore().collection("orderSpecs").doc(sessionId).get();
    return doc.exists ? (doc.data().spec || null) : null;
  } catch (e) {
    console.error("Lecture fiche atelier Firebase:", e.message);
    return null;
  }
}

// La fiche est recopiée dans la commande : on supprime la copie temporaire.
export async function deleteOrderSpec(sessionId) {
  const a = getApp();
  if (!a || !sessionId) return false;
  try {
    await admin.firestore().collection("orderSpecs").doc(sessionId).delete();
    return true;
  } catch { return false; }
}

// --- Devis & Factures ------------------------------------------------------
// Crée un devis ou une facture avec numérotation séquentielle (obligation légale
// pour les factures). Renvoie { id, number }.
export async function createQuote(data) {
  const a = getApp();
  if (!a) return null;
  const db = admin.firestore();
  try {
    const field = data.type === "facture" ? "facture" : "devis";
    const number = await db.runTransaction(async (t) => {
      const ref = db.collection("counters").doc("quotes");
      const snap = await t.get(ref);
      const cur = (snap.exists && snap.data()[field]) || 0;
      const next = cur + 1;
      t.set(ref, { [field]: next }, { merge: true });
      return next;
    });
    const prefix = data.type === "facture" ? "FAC" : "DEV";
    const num = `${prefix}-${String(number).padStart(4, "0")}`;
    const ref = await db.collection("siteQuotes").add({
      ...data,
      number: num,
      status: data.type === "facture" ? "facture" : "envoye",
      createdAt: new Date().toISOString(),
    });
    return { id: ref.id, number: num };
  } catch (e) {
    console.error("createQuote:", e.message);
    return null;
  }
}

export async function getQuote(id) {
  const a = getApp();
  if (!a) return null;
  try {
    const doc = await admin.firestore().collection("siteQuotes").doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  } catch (e) {
    console.error("getQuote:", e.message);
    return null;
  }
}

// Règle le compteur de numérotation (devis ou facture). Uniquement vers le haut :
// on ne redescend jamais, pour ne pas produire deux documents au même numéro.
export async function setQuoteCounter(type, value) {
  const a = getApp();
  if (!a) return null;
  const field = type === "facture" ? "facture" : "devis";
  const v = Math.floor(Number(value));
  if (!Number.isFinite(v) || v < 1) return null;
  try {
    const db = admin.firestore();
    return await db.runTransaction(async (t) => {
      const ref = db.collection("counters").doc("quotes");
      const snap = await t.get(ref);
      const cur = (snap.exists && snap.data()[field]) || 0;
      if (v <= cur) return { ok: false, current: cur };
      t.set(ref, { [field]: v }, { merge: true });
      return { ok: true, current: v };
    });
  } catch (e) {
    console.error("setQuoteCounter:", e.message);
    return null;
  }
}

export async function listQuotes(max = 100) {
  const a = getApp();
  if (!a) return null;
  try {
    const snap = await admin.firestore().collection("siteQuotes").orderBy("createdAt", "desc").limit(max).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.error("listQuotes:", e.message);
    return null;
  }
}

export async function deleteQuote(id) {
  const a = getApp();
  if (!a) return false;
  try {
    await admin.firestore().collection("siteQuotes").doc(id).delete();
    return true;
  } catch (e) {
    console.error("deleteQuote:", e.message);
    return false;
  }
}

// Réglage « la cliente peut changer le nombre » d'un devis déjà créé (01/11/2026) : seulement
// `qte` et, ligne par ligne, `suit` / `prixSuivant`. Les désignations, quantités et prix ne bougent pas.
// Devis : « emballage + autres articles » (passage par le panier) désactivé pour CE devis (02/11/2026).
export async function updateQuotePanier(id, off) {
  const a = getApp();
  if (!a) return false;
  try {
    const ref = admin.firestore().collection("siteQuotes").doc(id);
    const doc = await ref.get();
    if (!doc.exists) return false;
    await ref.update({ panierOff: off === true });
    return true;
  } catch (e) {
    console.error("updateQuotePanier:", e.message);
    return false;
  }
}

// Devis de rajout (27/11/2026) : sans choix de livraison ni code promo.
export async function updateQuoteRajout(id, on) {
  const a = getApp();
  if (!a || !id) return false;
  try {
    const r = admin.firestore().collection("siteQuotes").doc(id);
    if (!(await r.get()).exists) return false;
    await r.update({ rajout: on === true });
    return true;
  } catch (e) {
    console.error("updateQuoteRajout:", e.message);
    return false;
  }
}

// Devis « sans code promo » (29/11/2026, gérant : remise déjà faite dans le devis, pas de code 10 % en plus).
export async function updateQuoteSansCode(id, on) {
  const a = getApp();
  if (!a || !id) return false;
  try {
    const r = admin.firestore().collection("siteQuotes").doc(id);
    if (!(await r.get()).exists) return false;
    await r.update({ sansCodePromo: on === true });
    return true;
  } catch (e) {
    console.error("updateQuoteSansCode:", e.message);
    return false;
  }
}

// « Complète la commande n° … » d'un devis (18/11/2026). Vide = retiré.
export async function updateQuoteLien(id, ref) {
  const a = getApp();
  if (!a || !id) return false;
  try {
    const r = admin.firestore().collection("siteQuotes").doc(id);
    if (!(await r.get()).exists) return false;
    await r.update({ commandeLiee: ref || admin.firestore.FieldValue.delete() });
    return true;
  } catch (e) {
    console.error("updateQuoteLien:", e.message);
    return false;
  }
}

export async function updateQuoteQuantite(id, qte, lignes) {
  const a = getApp();
  if (!a) return false;
  try {
    const ref = admin.firestore().collection("siteQuotes").doc(id);
    const doc = await ref.get();
    if (!doc.exists) return false;
    const items = (doc.data().items || []).map((it, i) => {
      const l = Array.isArray(lignes) ? lignes[i] : null;
      const out = { ...it };
      delete out.suit; delete out.prixSuivant;
      if (l?.suit) { out.suit = true; if (l.prixSuivant != null) out.prixSuivant = l.prixSuivant; }
      return out;
    });
    await ref.update({ qte, items });
    return true;
  } catch (e) {
    console.error("updateQuoteQuantite:", e.message);
    return false;
  }
}

export async function updateQuoteStatus(id, status) {
  const a = getApp();
  if (!a) return false;
  try {
    await admin.firestore().collection("siteQuotes").doc(id).update({ status });
    return true;
  } catch (e) {
    console.error("updateQuoteStatus:", e.message);
    return false;
  }
}

// Stocke une photo envoyée par le client (gravure) dans la base.
// Renvoie l'identifiant du document (réf à transmettre à l'atelier).
export async function storeCustomerUpload(dataUrl, meta = {}) {
  const a = getApp();
  if (!a) return null;
  try {
    const ref = await admin.firestore().collection("siteUploads").add({
      dataUrl,
      ...meta,
      createdAt: new Date().toISOString(),
    });
    return ref.id;
  } catch (e) {
    console.error("Upload photo Firebase:", e.message);
    return null;
  }
}

// Récupère une photo stockée (data URL) par son identifiant.
// Lecture d'une image de cliente par l'agent (26/10/2026, « date dans l'image ») :
// résultat gardé par photo, pour ne pas relire deux fois la même (fiche puis paiement).
export async function getImageReading(id) {
  const a = getApp();
  if (!a || !id) return null;
  try {
    const doc = await admin.firestore().collection("imageReadings").doc(String(id)).get();
    return doc.exists ? doc.data() : null;
  } catch (e) {
    console.error("Lecture image (cache):", e.message);
    return null;
  }
}

export async function setImageReading(id, data) {
  const a = getApp();
  if (!a || !id) return false;
  try {
    await admin.firestore().collection("imageReadings").doc(String(id)).set({ ...data, at: Date.now() });
    return true;
  } catch (e) {
    console.error("Écriture image (cache):", e.message);
    return false;
  }
}

// Traductions des gravures (07/11/2026) : une même phrase dans une même langue n'est demandée qu'une fois.
export async function getTraduction(id) {
  const a = getApp();
  if (!a || !id) return null;
  try {
    const doc = await admin.firestore().collection("traductions").doc(String(id)).get();
    return doc.exists ? doc.data() : null;
  } catch (e) {
    console.error("Traduction (cache):", e.message);
    return null;
  }
}

export async function setTraduction(id, data) {
  const a = getApp();
  if (!a || !id) return false;
  try {
    await admin.firestore().collection("traductions").doc(String(id)).set({ ...data, at: Date.now() });
    return true;
  } catch (e) {
    console.error("Traduction (écriture):", e.message);
    return false;
  }
}

export async function getCustomerUpload(id) {
  const a = getApp();
  if (!a) return null;
  try {
    const doc = await admin.firestore().collection("siteUploads").doc(id).get();
    if (!doc.exists) return null;
    return doc.data()?.dataUrl || null;
  } catch (e) {
    console.error("Lecture photo Firebase:", e.message);
    return null;
  }
}

// ENVOI UNIQUE (03/11/2026, gérant : « quelqu'un s'est inscrit, il y a deux mails qui sont partis »).
// Deux demandes quasi simultanées (double toucher du bouton, deux instances du site) passaient toutes
// les deux le contrôle « déjà envoyé ? » avant que l'une ait écrit. Comme pour claimSiteOrder, la
// réservation est un document à identifiant FIXE créé par `.create()` : Firestore refuse le 2ᵉ.
// Renvoie true = c'est à moi d'envoyer ; false = déjà réservé (doublon). Erreur autre : true (on n'empêche
// pas un envoi légitime pour une panne de la base).
function cleEnvoi(cle) {
  return String(cle || "").toLowerCase().replace(/[^a-z0-9_.@-]/g, "_").replace(/\//g, "_").slice(0, 400);
}
export async function reserverEnvoiUnique(cle) {
  const a = getApp();
  if (!a || !cle) return true;
  try {
    await admin.firestore().collection("envoisUniques").doc(cleEnvoi(cle)).create({ cle: String(cle), at: new Date().toISOString() });
    return true;
  } catch (e) {
    if (e.code === 6 || /ALREADY_EXISTS/i.test(e.message || "")) return false;
    console.error("Réservation envoi unique:", e.message);
    return true;
  }
}
// L'envoi a échoué : on rend la réservation pour qu'un nouvel essai puisse partir.
export async function libererEnvoiUnique(cle) {
  const a = getApp();
  if (!a || !cle) return;
  try { await admin.firestore().collection("envoisUniques").doc(cleEnvoi(cle)).delete(); } catch { /* ignore */ }
}
