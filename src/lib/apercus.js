// GESTION → COMMANDES → « APERÇUS À ENVOYER » (10/12/2026, gérant : « prépare-moi dans admin une page qui regroupe
// tous les aperçus à envoyer en même temps… photos sur les verres, les cristal… photos à graver » → maquette
// https://claude.ai/artifact/Nk3zSePWqjMDneE5vTx21K → « Pousse la maquette »).
// Pur (aucun accès réseau) : la route /api/admin/apercus lui passe les commandes et les fils Aperçu (section `bat`).
// Testé par `npm run test-apercus`. Rien n'est envoyé d'ici : la page ouvre le fil Aperçu de la fiche commande.
import { delaiCommande, numJour, jourFr } from "@/lib/delaiCommande";

const ACTIFS = new Set(["", "a_preparer", "en_gravure"]);
const IMG = /\/api\/img\/([A-Za-z0-9_-]{8,64})/;
// Commande sur devis (sans réglages) : une ligne qui parle d'une photo, d'un logo ou d'un dessin de la cliente.
const LIGNE_IMAGE = /photo|logo|dessin/i;

function premiereImage(v) {
  if (!v) return "";
  const m = (typeof v === "string" ? v : JSON.stringify(v)).match(IMG);
  return m ? `/api/img/${m[1]}` : "";
}

// Pièces de la commande qui portent une photo ou un logo de la cliente : [{ nom, variante, photo, apercu }].
export function piecesAvecPhoto(order) {
  const spec = Array.isArray(order?.spec) ? order.spec : [];
  const out = [];
  for (const s of spec) {
    // La photo de la cliente est dans ses réglages (champs photo / logo, ou carnet / musique / support encodés),
    // jamais dans l'aperçu fabriqué par le site (previewImage, artworkImage).
    const photo = premiereImage(s?.fields) || premiereImage(s?.photoSrc) || premiereImage(s?.photoSrcFond);
    if (!photo) continue;
    out.push({ nom: String(s?.name || s?.slug || "Article"), variante: String(s?.variantTitle || ""), photo, apercu: premiereImage(s?.previewImage) });
  }
  if (out.length || spec.length) return out;
  // Commande sur devis : pas de réglages, la photo arrive par e-mail (rangée dans le fil de la commande).
  return (Array.isArray(order?.items) ? order.items : [])
    // « Gravure de votre modèle : dessin… » = un modèle du site, pas une image de la cliente.
    .filter((i) => LIGNE_IMAGE.test(String(i?.name || "")) && !/mod[eè]le/i.test(String(i?.name || "")))
    .map((i) => ({ nom: String(i.name), variante: "", photo: "", apercu: "" }));
}

const estImageAtelier = (m) => m?.from === "atelier" && (Boolean(m.image) || (Array.isArray(m.photos) && m.photos.length > 0) || (Array.isArray(m.images) && m.images.length > 0));

// État du fil Aperçu : "a_envoyer" | "relire" | "attente" | "valide".
// Le statut stocké (`modif_demandee`) ne suffit pas : une simple réponse de la cliente le pose aussi.
export function etatFil(thread) {
  const msgs = (Array.isArray(thread?.messages) ? thread.messages : []).slice().sort((a, b) => (Number(a?.at) || 0) - (Number(b?.at) || 0));
  let dernierApercu = -1;
  msgs.forEach((m, i) => { if (estImageAtelier(m)) dernierApercu = i; });
  if (dernierApercu < 0) return "a_envoyer";
  const apres = msgs.slice(dernierApercu + 1);
  const dernier = apres[apres.length - 1];
  if (dernier && dernier.from === "cliente") return dernier.decision === "valide" ? "valide" : "relire";
  // L'atelier a écrit en dernier (ou rien depuis l'aperçu) : validé si la cliente l'a validé entre-temps.
  if (apres.some((m) => m?.from === "cliente" && m.decision === "valide")) return "valide";
  return "attente";
}

// Aperçus envoyés par « Écrire à ce client » (/api/admin/send-client-email) : ils ne passent pas par le fil Aperçu
// mais sont rangés dans le dossier de la cliente (section `comms`, clé = e-mail) avec leur image (`photos`).
// On les ajoute au fil de la commande (10/12/2026), avec les réponses de la cliente qui y sont rangées.
const normEmail = (e) => String(e || "").trim().toLowerCase();
export function filAvecDossier(order, thread, dossier, nbCommandesActives = 1) {
  const base = Array.isArray(thread?.messages) ? thread.messages : [];
  const debut = Date.parse(order?.createdAt || "") || 0;
  const ref = String(order?.ref || "");
  const enPlus = [];
  for (const m of Array.isArray(dossier?.messages) ? dossier.messages : []) {
    if (!m || (Number(m.at) || 0) < debut) continue;
    const lie = (m.orderId && m.orderId === order.id) || (ref && (m.orderRef === ref || String(m.subject || "").includes(ref)));
    // Un message sans référence ne compte que si la cliente n'a qu'une commande en cours.
    if (!lie && (m.orderId || m.orderRef || nbCommandesActives > 1)) continue;
    if (m.from === "nous" && Array.isArray(m.photos) && m.photos.length) enPlus.push({ from: "atelier", photos: m.photos, at: m.at });
    else if (m.from === "cliente") enPlus.push({ from: "cliente", text: m.text || "", decision: m.decision || "", at: m.at });
  }
  return enPlus.length ? { ...(thread || {}), messages: [...base, ...enPlus] } : thread;
}

const estExpress = (o) => /express|chronopost/i.test(String(o?.shippingMethod || ""));

// → { a_envoyer:[], relire:[], attente:[], valide:[] }, chaque entrée prête pour l'écran.
export function classerApercus(orders, threads = {}, maintenant = Date.now(), comms = {}) {
  const g = { a_envoyer: [], relire: [], attente: [], valide: [] };
  const auj = numJour(maintenant);
  const actives = {};
  for (const o of Array.isArray(orders) ? orders : []) {
    if (o && !o.test && ACTIFS.has(o.status || "")) { const e = normEmail(o.customerEmail); actives[e] = (actives[e] || 0) + 1; }
  }
  for (const o of Array.isArray(orders) ? orders : []) {
    if (!o || o.test || o.rattacheA?.id || !ACTIFS.has(o.status || "")) continue;
    const e = normEmail(o.customerEmail);
    const th = filAvecDossier(o, threads?.[o.id] || null, comms?.[e], actives[e] || 1);
    // Grand « APERÇU VALIDÉ » posé sur la commande (cliente ou gérant) : prime sur le fil.
    const valideLe = o.apercuValide && Number(o.apercuValide.at) > 0 ? o.apercuValide : null;
    const etat = valideLe ? "valide" : etatFil(th);
    const pieces = piecesAvecPhoto(o);
    // Un aperçu déjà parti dans le fil suffit aussi (commande sur devis dont la photo est venue par e-mail).
    if (!pieces.length && etat === "a_envoyer") continue;
    const d = delaiCommande(o, maintenant);
    const limite = d?.limite ?? null;
    g[etat].push({
      id: o.id, ref: o.ref || String(o.id || "").slice(-6), nom: o.customerName || o.shippingName || "",
      createdAt: o.createdAt || "", express: estExpress(o), prio: Boolean(o.prioritaire),
      limite, limiteTxt: limite != null ? jourFr(limite) : "",
      urgence: limite == null ? "" : limite <= auj ? "today" : limite === auj + 1 ? "soon" : "",
      apercuValide: valideLe,
      pieces: pieces.length ? pieces : [{ nom: (o.items?.[0]?.name) || "Article", variante: "", photo: "", apercu: "" }],
    });
  }
  const tri = (a, b) => (b.express - a.express) || ((a.limite ?? 1e9) - (b.limite ?? 1e9)) || String(a.ref).localeCompare(String(b.ref));
  for (const k of Object.keys(g)) g[k].sort(tri);
  return g;
}
