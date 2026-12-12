import { detaillerCommande } from "@/lib/detailProduit";
import { indexProblemes, historiqueClient } from "@/lib/clientsASurveiller";
import { isAdmin, getSettings, logOrderEmail, reverseCagnotteForOrder, getBatTousLesFils, deplacerCagnotte, getCommsAll, listPendingReplies } from "@/lib/stock";
import { getSiteOrders, getSiteOrdersActives, updateSiteOrder, deleteSiteOrder, getSiteOrder, listQuotes, storeCustomerUpload } from "@/lib/firebase";
import nodeCrypto from "crypto";
import { PHOTOS_COLIS } from "@/lib/photosColis";
import { devisDeLaCommande, imagesDuFil } from "@/lib/historiqueDevis";
import { shippedEmail, cancelledEmail, reviewRequestEmail, BRAND } from "@/lib/email";
import { sendClientMail } from "@/lib/clientMail";
import { messageFetesColis } from "@/lib/fetes";
import { envoyerAvisExpedition } from "@/lib/avisExpedition";
import { sansAncienHebergeur } from "@/lib/photosLocales";
import { joindreSuivis } from "@/lib/suiviColis";
import { normaliserRetour, RETOUR_ETAT } from "@/lib/retours";
import { journaliser } from "@/lib/journal";
import { remettreEnStock, reprendreDuStock } from "@/lib/remiseStock";
import { regrouperComplements } from "@/lib/commandeLiee";
import { rattacherCommande, detacherCommande, suivreCommandeOrigine } from "@/lib/commandeLieeServeur";
import { jsonCompresse } from "@/lib/jsonCompresse";

export const dynamic = "force-dynamic";

// Liste des commandes du site (réservé à l'admin).
export async function GET(req) {
  if (!(await isAdmin(req))) {
    return Response.json({ error: "Accès refusé." }, { status: 401 });
  }
  // Première ouverture de Gestion plus rapide (10/12/2026) :
  // · `?actives=1` ne lit que les commandes EN COURS (à préparer, en gravure) : l'écran s'affiche avec elles,
  //   la liste complète (expédiées, livrées…) arrive juste après par l'appel normal ;
  // · les commandes et les autres données (devis, fils, dossiers) sont lues EN MÊME TEMPS, plus l'une après l'autre.
  const actives = new URL(req.url).searchParams.get("actives") === "1";
  const t0 = Date.now();
  // Historique (02/11/2026) : devis / factures liés et images échangées dans le fil de la commande.
  // + le dossier du site de chaque cliente (08/11/2026) : l'image qu'elle a envoyée par le formulaire / « Répondre »
  // et l'aperçu que l'atelier lui a envoyé sont là dès l'instant, sans attendre le rangement du fil.
  const [orders, quotes, fils, comms, attentes] = await Promise.all([
    actives ? getSiteOrdersActives() : getSiteOrders(3000), // 300 avant le 08/12/2026 : la 301e commande aurait fait disparaître la plus ancienne
    listQuotes(400).catch(() => null), getBatTousLesFils().catch(() => ({})), getCommsAll().catch(() => ({})), listPendingReplies().catch(() => []),
  ]);
  if (orders === null) {
    return Response.json({ orders: [], firebase: false });
  }
  const tLecture = Date.now() - t0;
  // Secours (16/11/2026, commande 1OIRDYI2) : la photo jointe au formulaire / à « Une question ? » est AUSSI gardée
  // avec la réponse préparée par l'agent (autre document de la base). Si le dossier de la cliente l'a perdue, elle
  // revient d'ici. Doublons retirés par imagesDuFil.
  const photosAttente = {};
  for (const r of attentes || []) {
    const e = String(r?.email || "").trim().toLowerCase();
    if (!e || !Array.isArray(r.photos) || !r.photos.length) continue;
    (photosAttente[e] = photosAttente[e] || []).push({ from: "cliente", at: r.at, photos: r.photos, subject: r.subject || "" });
  }
  const enrichir = (o) => {
    const devisLies = devisDeLaCommande(o, quotes || []);
    const mail = String(o.customerEmail || "").trim().toLowerCase();
    const dossier = comms?.[mail];
    const plus = photosAttente[mail] || [];
    const images = imagesDuFil(fils?.[o.id], plus.length ? { ...(dossier || {}), messages: [...(dossier?.messages || []), ...plus] } : dossier);
    return { ...o, ...(devisLies.length ? { devisLies } : {}), ...(images.length ? { imagesEchangees: images } : {}) };
  };
  // Produit exact de chaque ligne (taille du verre à vin, etc.) pour tous les écrans de Gestion (13/10/2026).
  // Compléments payés par devis (18/11/2026) : rangés sous leur commande d'origine, plus de deuxième carte.
  // Clients à surveiller (30/11/2026) : réclamations / remboursements déjà eus sur leurs AUTRES commandes.
  // (liste partielle : l'index serait incomplet, l'alerte arrive avec la liste complète)
  let idxPb = new Map();
  if (!actives) { try { idxPb = indexProblemes(orders); } catch { idxPb = new Map(); } }
  const surveiller = (o) => { try { const h = historiqueClient(o, idxPb); return h.length ? { ...o, clientASurveiller: h } : o; } catch { return o; } };
  return jsonCompresse(req, { orders: regrouperComplements(sansAncienHebergeur(orders.map((o) => { try { return surveiller(enrichir(detaillerCommande(o))); } catch { return o; } }))), firebase: true, ...(actives ? { partiel: true } : {}) }, { headers: { "Server-Timing": `lecture;dur=${tLecture}, total;dur=${Date.now() - t0}` } });
}

// Met à jour le statut d'une commande (à préparer / expédiée).
export async function POST(req) {
  if (!(await isAdmin(req))) {
    return Response.json({ error: "Accès refusé." }, { status: 401 });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }
  const { id, status, tracking, restock } = body || {};
  let { notifyCustomer } = body || {};

  // Marquer / démarquer une commande comme "test" (exclue des statistiques).
  if (id && typeof body?.test === "boolean") {
    const ok = await updateSiteOrder(id, { test: body.test });
    return Response.json({ ok });
  }

  // Rattacher une commande (complément payé par devis) à sa commande d'origine, ou la détacher (18/11/2026).
  if (id && body?.action === "rattacher") {
    const r = body.detacher ? await detacherCommande(id) : await rattacherCommande(id, body.ref);
    if (r.ok) journaliser({ type: "commande", cible: id, label: body.detacher ? "Complément détaché" : `Complément rattaché à #${r.parent?.ref || body.ref}`, avant: null, apres: body.detacher ? "" : (r.parent?.ref || "") }).catch(() => {});
    return Response.json({ ok: r.ok, error: r.error, parent: r.parent ? { id: r.parent.id, ref: r.parent.ref } : undefined }, { status: r.ok ? 200 : 400 });
  }

  // Annoter une commande depuis la file de production : note interne + étiquettes
  // (⏳ attend, 🎁 cadeau, 🎨 gravure offerte, 🚨 urgent…) + alerte rouge facultative.
  // Ne touche ni au statut ni au client : purement interne à Gestion.
  // Mail d'expédition programmé (04/12/2026) : { action:"avisExpedition", id, quoi:"maintenant"|"annuler"|"heure", at }.
  if (id && body?.action === "avisExpedition") {
    const o = await getSiteOrder(id);
    const a = o?.avisExpedition;
    if (!a || a.statut !== "programme") return Response.json({ ok: false, error: "Aucun mail programmé sur cette commande." }, { status: 400 });
    if (body.quoi === "annuler") { await updateSiteOrder(id, { avisExpedition: { ...a, statut: "annule", raison: "annulé par le gérant" } }); return Response.json({ ok: true }); }
    if (body.quoi === "heure") {
      const at = Number(body.at) || 0;
      if (!(at > Date.now() && at < Date.now() + 7 * 864e5)) return Response.json({ ok: false, error: "Heure invalide." }, { status: 400 });
      await updateSiteOrder(id, { avisExpedition: { ...a, at } }); return Response.json({ ok: true });
    }
    if (body.quoi === "maintenant") { const r = await envoyerAvisExpedition(id); return Response.json({ ok: r.ok, emailed: r.ok, error: r.ok ? undefined : r.raison }); }
    return Response.json({ ok: false, error: "Action inconnue." }, { status: 400 });
  }
  if (id && body?.action === "annotate") {
    const FLAGS = ["attend", "cadeau", "gravure_offerte", "urgent", "appel", "attente_client"];
    const patch = {};
    if (typeof body.adminNote === "string") patch.adminNote = body.adminNote.trim().slice(0, 1000);
    if (Array.isArray(body.flags)) patch.flags = [...new Set(body.flags.map(String).filter((f) => FLAGS.includes(f)))];
    if (typeof body.alerteInterne === "string") patch.alerteInterne = body.alerteInterne.trim().slice(0, 600);
    // Liste de contrôle de la fiche commande (04/11/2026) : gravée · contrôlée · emballée · étiquette · expédiée.
    const CONTROLES = ["gravee", "controlee", "emballee", "etiquette", "expediee"];
    if (Array.isArray(body.controles)) patch.controles = [...new Set(body.controles.map(String).filter((c) => CONTROLES.includes(c)))];
    // Prix RÉEL de l'étiquette payée (TTC), donné par le gérant (11/11/2026) : prime sur l'estimation dans Bénéfices.
    if (body.etiquetteReelle !== undefined) {
      const v = body.etiquetteReelle === "" || body.etiquetteReelle === null ? null : Math.round(Number(String(body.etiquetteReelle).replace(",", ".")) * 100) / 100;
      if (v === null || (Number.isFinite(v) && v >= 0 && v < 500)) patch.etiquetteReelle = v;
    }
    // Gestion › Commandes › « Par produit » (03/12/2026) : pièces cochées « faites » (numéros des lignes de la commande).
    if (Array.isArray(body.piecesFaites)) patch.piecesFaites = [...new Set(body.piecesFaites.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0 && n < 200))].sort((x, y) => x - y);
    // Grand « APERÇU VALIDÉ » (10/12/2026) : posé ou retiré par le gérant ({ apercuValide: true | false }).
    if (body.apercuValide === true) patch.apercuValide = { at: Date.now(), par: "gerant" };
    if (body.apercuValide === false) patch.apercuValide = null;
    if (!Object.keys(patch).length) return Response.json({ error: "Rien à enregistrer." }, { status: 400 });
    const ok = await updateSiteOrder(id, patch);
    return Response.json({ ok, patch });
  }

  // 🎨 Écrire la couleur / le détail sur une ligne de commande (12/12/2026, 0OZHI7PP, commande sur devis : « quel
  // bracelet a choisi ? t'as juste mis bracelet cordon à plaque gravée, quelle couleur ? »). Les lignes d'un devis
  // n'ont que leur nom : { action:"detailLigne", id, ligne, detail } écrit `variantDetail` sur la ligne, affiché à
  // côté du nom dans « Produits de la commande », l'atelier et la fiche imprimée. L'ancien détail est gardé.
  if (id && body?.action === "detailLigne") {
    const order = await getSiteOrder(id);
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    const items = Array.isArray(order.items) ? order.items.map((it) => ({ ...it })) : [];
    const li = Number(body.ligne);
    const detail = String(body.detail || "").replace(/\s+/g, " ").trim().slice(0, 200);
    if (!Number.isInteger(li) || li < 0 || li >= items.length) return Response.json({ ok: false, error: "Ligne inconnue." }, { status: 400 });
    const avant = items[li].variantDetail || "";
    items[li].variantDetail = detail;
    if (!String(items[li].details || "").trim()) items[li].details = detail;
    const ok = await updateSiteOrder(id, { items });
    journaliser({ type: "commande", cible: id, label: `#${order.ref || id} : détail de la ligne « ${items[li].name} »`, avant, apres: detail }).catch(() => {});
    return Response.json({ ok, ligne: li, detail });
  }

  // 🔁 Remplacer le produit d'une ligne (12/12/2026, 0KLTLBQX : la cliente accepte le Bracelet Homme Deux Rangs à la place
  // du Perles et Tresse qui ne se grave pas — gérant : « tu corriges correctement dans les commandes, le nom »).
  // { action:"remplacerProduit", id, ligne, slug, variantId?, champs?:{texte, police…}, note? } : la ligne prend le nom,
  // l'identifiant, la photo et la variante du nouveau produit ; ses réglages (spec) aussi, avec les champs donnés.
  // Prix payé, quantité et emballage inchangés. L'ancienne ligne est gardée dans `produitsRemplaces`.
  // 🧾 Commande sur devis → rangée comme une commande normale (12/12/2026, 0OZHI7PP) : produit du catalogue,
  // option, gravures face par face, écriture. Lignes d'origine gardées dans `itemsDevis`.
  if (id && body?.action === "devisEnCommande") {
    const { convertirDevisEnCommande } = await import("@/lib/devisCommandeServeur");
    const r = await convertirDevisEnCommande(id);
    if (r.change) journaliser({ type: "commande", cible: id, label: `#${id} : devis rangé comme une commande` }).catch(() => {});
    return Response.json(r, { status: r.ok ? 200 : 404 });
  }

  if (id && body?.action === "remplacerProduit") {
    const order = await getSiteOrder(id);
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    const { getProductBySlug } = await import("@/lib/products");
    const p = getProductBySlug(String(body.slug || ""));
    if (!p) return Response.json({ ok: false, error: "Produit inconnu." }, { status: 400 });
    const v = (p.variants || []).find((x) => x.id === body.variantId) || (p.variants || [])[0];
    const items = Array.isArray(order.items) ? order.items.map((it) => ({ ...it })) : [];
    const li = Number(body.ligne);
    if (!Number.isInteger(li) || li < 0 || li >= items.length) return Response.json({ ok: false, error: "Ligne inconnue." }, { status: 400 });
    const ancien = { ...items[li] };
    const champs = body.champs && typeof body.champs === "object" ? Object.fromEntries(Object.entries(body.champs).map(([k, x]) => [String(k).slice(0, 40), String(x ?? "").slice(0, 200)])) : {};
    const note = String(body.note || "").trim().slice(0, 200);
    const emballage = String(ancien.details || "").match(/Emballage\s*:[^—]*/)?.[0]?.trim() || "";
    const textes = Object.entries(champs).filter(([k, x]) => x && k !== "police").map(([, x]) => `« ${x} »`).join(" · ");
    const details = [v?.title || "", textes ? `Gravure : ${textes}` : "", note, emballage].filter(Boolean).join(" — ");
    items[li] = { ...ancien, name: p.name, slug: p.slug, variantId: v?.id || p.slug, image: v?.image || p.images?.[0] || ancien.image, imageProduit: v?.image || p.images?.[0] || ancien.imageProduit, details, variantDetail: v?.title || "" };
    const spec = Array.isArray(order.spec) ? order.spec.map((s) => ({ ...s })) : [];
    const si = spec.findIndex((s) => s && s.slug === ancien.slug);
    const nouvSpec = { slug: p.slug, name: p.name, variantTitle: v?.title || "", variantId: v?.id || p.slug, fields: champs, personalization: details };
    if (si >= 0) spec[si] = { ...spec[si], ...nouvSpec, fields: { ...(spec[si].fields || {}), ...champs } };
    else spec.push(nouvSpec);
    const produitsRemplaces = [...(order.produitsRemplaces || []), { at: Date.now(), ligne: li, avant: { name: ancien.name, slug: ancien.slug, variantId: ancien.variantId, details: ancien.details }, apres: { name: p.name, slug: p.slug, variantId: v?.id } }];
    // Firestore refuse toute valeur « undefined » (ex. une ancienne ligne sans variantId) : on les retire avant d'écrire.
    const propre = (x) => JSON.parse(JSON.stringify(x));
    const ok = await updateSiteOrder(id, propre({ items, spec, produitsRemplaces }));
    journaliser({ type: "commande", cible: id, label: `#${order.ref || id} : produit remplacé`, avant: ancien.name, apres: p.name }).catch(() => {});
    return Response.json({ ok, ligne: items[li], spec: si >= 0 ? spec[si] : nouvSpec });
  }

  // 🖼️ Remplacer la photo d'un verre par une photo envoyée ensuite par le client (02/12/2026, 0TUJIYRI :
  // « remplace l'ancien par les nouveaux qu'elle nous a envoyés »). { action:"photoVerre", id, ligne, verre, src }
  // src = /api/img/<id> déjà rangée. L'ancienne photo est gardée dans `photosRemplacees` (rien n'est perdu).
  // ✏️ Corriger une faute dans le texte à graver (11/12/2026, 16LXFECK : la cliente a écrit « SAULEMENT » puis demandé
  // « SEULEMENT »). { action:"corrigerTexte", id, de, par } : remplace `de` par `par` dans les réglages (spec, tous les
  // textes, à toute profondeur) ET dans le détail des articles, pour que le tableau « À graver », la fiche imprimée et le
  // fichier de gravure disent la même chose. Rien d'autre ne change ; l'ancien texte est gardé dans `correctionsTexte`.
  if (id && body?.action === "corrigerTexte") {
    const order = await getSiteOrder(id);
    const de = String(body.de || "");
    const par = String(body.par || "");
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    if (de.trim().length < 2 || de.length > 200 || par.length > 200) return Response.json({ ok: false, error: "Texte à corriger invalide." }, { status: 400 });
    let n = 0;
    const remplacer = (v) => {
      if (typeof v === "string") { if (!v.includes(de)) return v; n += v.split(de).length - 1; return v.split(de).join(par); }
      if (Array.isArray(v)) return v.map(remplacer);
      if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, remplacer(x)]));
      return v;
    };
    const spec = remplacer(Array.isArray(order.spec) ? order.spec : []);
    const items = (Array.isArray(order.items) ? order.items : []).map((it) => ({ ...it, ...(typeof it.details === "string" ? { details: remplacer(it.details) } : {}), ...(typeof it.personalization === "string" ? { personalization: remplacer(it.personalization) } : {}) }));
    if (!n) return Response.json({ ok: false, error: `« ${de} » n'apparaît pas dans le texte à graver.` }, { status: 400 });
    const correctionsTexte = [...(order.correctionsTexte || []), { at: Date.now(), de, par, n }];
    const ok = await updateSiteOrder(id, { spec, items, correctionsTexte });
    journaliser({ type: "commande", cible: id, label: `#${order.ref || id} : texte à graver corrigé`, avant: de, apres: par }).catch(() => {});
    return Response.json({ ok, remplacements: n });
  }

  if (id && body?.action === "photoVerre") {
    const order = await getSiteOrder(id);
    const src = String(body.src || "");
    const li = Number(body.ligne) || 0;
    const vi = Number(body.verre);
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    if (!/^\/api\/img\/[A-Za-z0-9]{10,40}$/.test(src)) return Response.json({ ok: false, error: "Photo invalide." }, { status: 400 });
    const spec = Array.isArray(order.spec) ? order.spec.map((s) => ({ ...s })) : [];
    const ligne = spec[li];
    if (!ligne || !Array.isArray(ligne.perGlass) || !Number.isInteger(vi) || !ligne.perGlass[vi]) return Response.json({ ok: false, error: "Verre introuvable." }, { status: 400 });
    const avant = ligne.perGlass[vi].photo || "";
    ligne.perGlass = ligne.perGlass.map((g, i) => (i === vi ? { ...g, photo: src } : g));
    if (vi === 0) {
      ligne.fields = { ...(ligne.fields || {}), photo: src };
      if (ligne.photoSrc === avant) ligne.photoSrc = src;
      if (ligne.artworkImageFond === avant) ligne.artworkImageFond = src;
      if (ligne.artworkImage === avant) ligne.artworkImage = src;
    }
    spec[li] = ligne;
    const photosRemplacees = [...(order.photosRemplacees || []), { at: Date.now(), ligne: li, verre: vi + 1, avant, apres: src }];
    const ok = await updateSiteOrder(id, { spec, photosRemplacees });
    journaliser({ type: "commande", cible: id, label: `#${order.ref || id} : photo du verre ${vi + 1} remplacée`, avant, apres: src }).catch(() => {});
    return Response.json({ ok, avant, apres: src });
  }

  // 🚀 Fabrication prioritaire (02/12/2026) : aperçu à faire valider → compte à rebours en pause ; aperçu validé →
  // nouvelle date de dépôt (CGV 5 bis, calcul dans src/lib/prioritaire.js). Rien d'autre n'est modifiable.
  if (id && body?.action === "prioApercu") {
    const order = await getSiteOrder(id);
    if (!order?.prioritaire) return Response.json({ ok: false, error: "Commande non prioritaire." }, { status: 404 });
    const ap = { ...(order.prioritaire.apercu || {}) };
    if (body.etat === "attendu") { ap.attendu = true; delete ap.valideLe; }
    else if (body.etat === "valide") { ap.attendu = true; ap.valideLe = new Date().toISOString(); }
    else if (body.etat === "aucun") { delete ap.attendu; delete ap.valideLe; }
    else return Response.json({ ok: false, error: "État inconnu." }, { status: 400 });
    const prioritaire = { ...order.prioritaire, apercu: ap };
    const ok = await updateSiteOrder(id, { prioritaire });
    journaliser({ type: "commande", cible: id, label: `🚀 #${order.ref || id} : ${body.etat === "attendu" ? "aperçu à faire valider (pause)" : body.etat === "valide" ? "aperçu validé par le client" : "plus d'aperçu attendu"}`, avant: order.prioritaire.apercu || null, apres: ap }).catch(() => {});
    return Response.json({ ok, prioritaire });
  }

  // ↩ Demande de retour (24/11/2026) : déclarer, faire avancer (accepté, reçu, remboursé, échangé, refusé) ou retirer.
  // Rangée sur la commande (champ `retour`). Aucun e-mail, aucun remboursement : le remboursement reste le bouton
  // « Rembourser » de « Plus d'actions ».
  if (id && body?.action === "retour") {
    const order = await getSiteOrder(id);
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    if (body.retirer) {
      const ok = await updateSiteOrder(id, { retour: null });
      journaliser({ type: "commande", cible: id, label: `Demande de retour retirée · #${order.ref || id}`, avant: order.retour?.etat || null, apres: null }).catch(() => {});
      return Response.json({ ok, retour: null });
    }
    const retour = normaliserRetour(body.retour || {}, order.retour || null);
    const ok = await updateSiteOrder(id, { retour });
    journaliser({ type: "commande", cible: id, label: `Retour #${order.ref || id} : ${RETOUR_ETAT[retour.etat].lib}`, avant: order.retour?.etat || null, apres: retour.etat }).catch(() => {});
    return Response.json({ ok, retour });
  }

  // 📷 Photos du colis (15/11/2026, maquette Niv Admin) : contenu · boîte fermée · étiquette (+ autres).
  // Chaque photo est rangée avec la commande, avec la date et l'heure du serveur et son empreinte (sha256 du fichier gardé).
  if (id && body?.action === "photoColis") {
    const order = await getSiteOrder(id);
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    const liste = Array.isArray(order.photosColis) ? [...order.photosColis] : [];
    if (body.retirer) {
      const reste = liste.filter((p) => p.ref !== body.retirer);
      const ok = await updateSiteOrder(id, { photosColis: reste });
      return Response.json({ ok, photosColis: reste });
    }
    const k = PHOTOS_COLIS.some((x) => x.k === body.k) ? body.k : "autre";
    const dataUrl = String(body.dataUrl || "");
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl)) return Response.json({ ok: false, error: "Photo invalide." }, { status: 400 });
    if (dataUrl.length > 1_000_000) return Response.json({ ok: false, error: "Photo trop lourde, réessayez." }, { status: 400 });
    const octets = Buffer.from(dataUrl.split(",")[1], "base64");
    const sha = nodeCrypto.createHash("sha256").update(octets).digest("hex");
    const ref = await storeCustomerUpload(dataUrl, { photoColis: k, orderId: id, sha256: sha });
    if (!ref) return Response.json({ ok: false, error: "Enregistrement impossible." }, { status: 500 });
    const at = new Date().toISOString();
    const entree = { k, ref, at, sha, taille: octets.length, source: body.source === "galerie" ? "galerie" : "appareil" };
    // Une seule photo par case guidée (la nouvelle remplace l'ancienne, gardée dans les envois) ; « autre » s'ajoute.
    const next = k === "autre" ? [...liste, entree] : [...liste.filter((p) => p.k !== k), entree];
    const ok = await updateSiteOrder(id, { photosColis: next.slice(-12) });
    try { await journaliser({ type: "commande", cible: id, label: `Photo du colis « ${k} » · #${order.ref || id}`, avant: null, apres: ref }); } catch { /* jamais bloquant */ }
    return Response.json({ ok, photosColis: next.slice(-12), photo: entree });
  }

  // Corriger l'e-mail d'une commande (16/10/2026, commande 10OPUHMO : la cliente avait tapé « gmail.comn »
  // au paiement → confirmation rebondie ; sans correction, l'e-mail d'expédition et l'espace client ratent aussi).
  if (id && body?.action === "email") {
    const email = String(body.customerEmail || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) return Response.json({ ok: false, error: "Adresse invalide." }, { status: 400 });
    const order = await getSiteOrder(id);
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    const ok = await updateSiteOrder(id, { customerEmail: email, emailCorrigeDe: order.customerEmail || "" });
    // La cagnotte (cashback) suit la bonne adresse, sinon la cliente ne la voit pas dans son espace (03/11/2026).
    let cagnotteDeplacee = 0;
    try { if (ok && order.customerEmail) cagnotteDeplacee = await deplacerCagnotte(order.customerEmail, email); } catch { /* jamais bloquant */ }
    return Response.json({ ok, avant: order.customerEmail || "", apres: email, cagnotteDeplacee });
  }

  // Changer le point relais d'une commande (22/10/2026, renvoi du verre cassé #1ZGOWMIL vers le point
  // choisi par la cliente). L'adresse du client reste celle du paiement (contact) ; l'ancienne
  // livraison est gardée dans `livraisonAvant`.
  // Corriger le nom / l'adresse de livraison d'une commande (02/11/2026, commande 04AT1IG4 : nom de l'hôtel
  // demandé sur l'étiquette). Seuls les champs envoyés changent ; l'état d'avant est gardé une fois (livraisonCorrigeeDe).
  if (id && body?.action === "livraison") {
    const order = await getSiteOrder(id);
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    const txt = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
    const patch = {};
    if (typeof body.shippingName === "string") {
      if (!txt(body.shippingName, 100)) return Response.json({ ok: false, error: "Le nom ne peut pas être vide." }, { status: 400 });
      patch.shippingName = txt(body.shippingName, 100);
    }
    if (typeof body.shippingCompany === "string") patch.shippingCompany = txt(body.shippingCompany, 100);
    const adr = { ...(order.shippingAddress || {}) };
    let adrChange = false;
    for (const k of ["line1", "line2", "postal_code", "city"]) {
      if (typeof body[k] === "string") { adr[k] = txt(body[k], 150) || null; adrChange = true; }
    }
    if (adrChange) {
      if (!adr.line1 || !adr.postal_code || !adr.city) return Response.json({ ok: false, error: "Adresse, code postal et ville sont obligatoires." }, { status: 400 });
      patch.shippingAddress = adr;
    }
    if (typeof body.customerPhone === "string" && txt(body.customerPhone, 30)) patch.customerPhone = txt(body.customerPhone, 30);
    if (!Object.keys(patch).length) return Response.json({ error: "Rien à enregistrer." }, { status: 400 });
    if (!order.livraisonCorrigeeDe) {
      patch.livraisonCorrigeeDe = {
        shippingName: order.shippingName || "", shippingCompany: order.shippingCompany || "",
        shippingAddress: order.shippingAddress || null, customerPhone: order.customerPhone || "", at: Date.now(),
      };
    }
    const ok = await updateSiteOrder(id, patch);
    return Response.json({ ok, patch });
  }

  if (id && body?.action === "relais") {
    const relaisPoint = String(body.relaisPoint || "").trim().slice(0, 300);
    if (!relaisPoint) return Response.json({ ok: false, error: "Point relais manquant." }, { status: 400 });
    const order = await getSiteOrder(id);
    if (!order) return Response.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    const patch = { relaisPoint, shippingMethod: String(body.shippingMethod || "Point relais Mondial Relay").slice(0, 120) };
    if (!order.livraisonAvant) patch.livraisonAvant = { relaisPoint: order.relaisPoint || "", shippingMethod: order.shippingMethod || "", at: Date.now() };
    const ok = await updateSiteOrder(id, patch);
    return Response.json({ ok, patch });
  }

  // Envoyer MAINTENANT la demande d'avis au client (bouton admin, à la demande).
  // Utilise le même e-mail (avec lien direct vers la fiche produit #avis) que la
  // règle automatique, mais immédiatement.
  if (id && body?.action === "review") {
    const order = await getSiteOrder(id);
    if (!order?.customerEmail) return Response.json({ ok: false, error: "Cette commande n'a pas d'e-mail client." }, { status: 400 });
    const mail = reviewRequestEmail(order);
    const r = await sendClientMail({ to: order.customerEmail, subject: mail.subject, html: mail.html, bcc: BRAND.contact });
    if (r?.ok) {
      try { await logOrderEmail(id, { subject: mail.subject, customerEmail: order.customerEmail, customerName: order.customerName, ref: order.ref }); } catch { /* le journal ne bloque jamais */ }
    }
    return Response.json({ ok: Boolean(r?.ok), emailed: Boolean(r?.ok), error: r?.error });
  }

  // Compléter une commande DÉJÀ passée avec le détail du prix (sous-total avant
  // remise, remise, code promo, photos des articles) en le relisant chez Stripe.
  // Sert aux commandes enregistrées AVANT l'amélioration « Détail du prix » —
  // les nouvelles commandes ont déjà tout dès le paiement.
  // Diagnostic LECTURE SEULE : vérifie chez Stripe combien de fois un paiement
  // a réellement été prélevé (charges), pour distinguer un doublon de COMMANDE
  // (bug d'enregistrement, argent prélevé une fois) d'un doublon de PAIEMENT
  // (deux prélèvements réels — beaucoup plus grave). Ajouté 01/09/2026.
  if (id && body?.action === "checkPayment") {
    const order = await getSiteOrder(id);
    if (!order?.paymentIntentId) return Response.json({ ok: false, error: "Commande sans identifiant de paiement." }, { status: 400 });
    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) return Response.json({ ok: false, error: "Clé Stripe absente." }, { status: 500 });
    try {
      const { default: Stripe } = await import("stripe");
      const stripe = new Stripe(secret);
      const pi = await stripe.paymentIntents.retrieve(order.paymentIntentId, { expand: ["charges"] });
      const charges = (pi.charges?.data || pi.latest_charge ? [pi.latest_charge].filter(Boolean) : []);
      return Response.json({
        ok: true,
        paymentIntentId: pi.id,
        status: pi.status,
        amount: (pi.amount || 0) / 100,
        amountReceived: (pi.amount_received || 0) / 100,
        nbCharges: pi.charges?.data?.length ?? (pi.latest_charge ? 1 : 0),
        charges: (pi.charges?.data || []).map((c) => ({ id: c.id, amount: (c.amount || 0) / 100, paid: c.paid, refunded: c.refunded, created: c.created })),
      });
    } catch (e) {
      return Response.json({ ok: false, error: e.message }, { status: 500 });
    }
  }

  if (id && body?.action === "syncPricing") {
    const order = await getSiteOrder(id);
    if (!order?.sessionId) return Response.json({ ok: false, error: "Commande sans référence de paiement." }, { status: 400 });
    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) return Response.json({ ok: false, error: "Clé Stripe absente." }, { status: 500 });
    try {
      const { default: Stripe } = await import("stripe");
      const stripe = new Stripe(secret);
      const session = await stripe.checkout.sessions.retrieve(order.sessionId, {
        expand: ["line_items.data.price.product"],
      });
      const patch = {
        subtotal: (session.amount_subtotal || 0) / 100,
        discount: (session.total_details?.amount_discount || 0) / 100,
        promoCode: order.promoCode || session.metadata?.promoCode || "",
        cagnotteUsed: Number(order.cagnotteUsed || session.metadata?.cagnotteAmount || 0) || 0,
        items: (session.line_items?.data || []).map((li, i) => ({
          ...(order.items?.[i] || {}),
          name: li.price?.product?.name || li.description || order.items?.[i]?.name || "",
          image: (li.price?.product?.images || [])[0] || order.items?.[i]?.image || "",
          quantity: li.quantity,
          unitPrice: (li.price?.unit_amount || 0) / 100,
          subtotal: (li.amount_subtotal || 0) / 100,
          total: (li.amount_total || 0) / 100,
        })),
      };
      const ok = await updateSiteOrder(id, patch);
      return Response.json({ ok, patch: { subtotal: patch.subtotal, discount: patch.discount, promoCode: patch.promoCode } });
    } catch (e) {
      return Response.json({ ok: false, error: e.message }, { status: 500 });
    }
  }

  if (!id || !["a_preparer", "en_gravure", "expediee", "livree", "annulee", "remise_main_propre"].includes(status)) {
    return Response.json({ error: "Paramètres invalides." }, { status: 400 });
  }
  const patch = { status };
  if (typeof tracking === "string" || Array.isArray(tracking)) patch.tracking = joindreSuivis(tracking); // plusieurs colis : « n1, n2 »
  // Journal d'activité (08/11/2026) : l'ancien statut est gardé pour « Rétablir ».
  const avantStatut = await getSiteOrder(id).catch(() => null);
  // Horodatage du changement de statut (sert aux règles auto « X jours après
  // expédition/livraison »). Chaîne ISO, comme createdAt.
  const nowIso = new Date().toISOString();
  if (status === "expediee") patch.shippedAt = nowIso;
  // Mail d'expédition à l'heure choisie (04/12/2026) : la commande est expédiée maintenant, le mail part plus tard
  // (src/lib/avisExpedition.js, battement du site). `notifyAt` = horodatage (ms) dans le futur.
  const notifyAt = Number(body?.notifyAt) || 0;
  if (status === "expediee" && notifyCustomer && patch.tracking && notifyAt > Date.now() + 60000 && notifyAt < Date.now() + 7 * 864e5) {
    patch.avisExpedition = { statut: "programme", at: notifyAt, tracking: patch.tracking, programmeLe: Date.now() };
    patch.shippedAt = new Date(notifyAt).toISOString(); // la date d'expédition vue partout = l'heure du mail
    notifyCustomer = false;
  }
  if (status === "livree") patch.deliveredAt = nowIso;
  // Remise en main propre = la commande a été remise en personne (déco/mariage).
  // On horodate remisAt ET deliveredAt (elle est "reçue") pour les règles auto.
  if (status === "remise_main_propre") { patch.remisAt = nowIso; patch.deliveredAt = nowIso; }
  const ok = await updateSiteOrder(id, patch);
  // Les compléments rattachés suivent la commande d'origine (statut, suivi), sans e-mail à la cliente.
  if (ok) { try { await suivreCommandeOrigine(id, patch); } catch { /* jamais bloquant */ } }
  if (ok && avantStatut && avantStatut.status !== status) {
    journaliser({ type: "statut", cible: avantStatut.ref || id, label: `Commande #${avantStatut.ref || id}`, avant: avantStatut.status || "", apres: status, source: "commandes",
      retablir: { kind: "statut", orderId: id, valeur: avantStatut.status || "a_preparer" } }).catch(() => {});
  }

  // Commande annulée : la cagnotte suit. On retire le cashback gagné sur cette
  // commande et on restitue celle que la cliente avait dépensée dessus.
  if (ok && status === "annulee") {
    try {
      const o = await getSiteOrder(id);
      if (o) await reverseCagnotteForOrder(o);
    } catch { /* l'annulation reste valable même si l'ajustement échoue */ }
  }
  // Case « Remettre les pièces en stock » (01/12/2026) ; une commande rétablie reprend ces pièces.
  let stockRemis = null;
  if (ok && status === "annulee" && restock === true) {
    try { stockRemis = await remettreEnStock(await getSiteOrder(id)); } catch (e) { stockRemis = { ok: false, error: e.message }; }
  }
  if (ok && status !== "annulee" && avantStatut?.status === "annulee" && avantStatut?.stockRemis) {
    try { await reprendreDuStock(await getSiteOrder(id)); } catch { /* le statut reste changé */ }
  }

  // E-mail au client (expédition avec suivi, ou annulation), si demandé et possible.
  let emailed = false;
  // Audit 08/12/2026 : un second clic (ou un nouvel essai) sur la même commande déjà dans ce statut, avec le même
  // numéro de suivi, renvoyait le même mail à la cliente. Même statut + même suivi qu'avant = aucun mail.
  const dejaFait = avantStatut && avantStatut.status === status && (status !== "expediee" || String(avantStatut.tracking || "") === String(patch.tracking || ""));
  if (dejaFait) notifyCustomer = false;
  if (ok && notifyCustomer) {
    const order = await getSiteOrder(id);
    if (order?.customerEmail) {
      let mail = null;
      if (status === "expediee" && patch.tracking) {
        let fetes = false;
        try { fetes = messageFetesColis(await getSettings()); } catch { /* sans réglages : mail habituel */ }
        mail = shippedEmail(order, patch.tracking, { fetes });
      }
      else if (status === "annulee") mail = cancelledEmail(order);
      else if (status === "livree") {
        // Si une règle automatique « après la livraison » est active (ex. avis à
        // J+2), elle enverra l'e-mail d'avis au bon moment → on n'envoie PAS
        // l'e-mail immédiat ici, pour éviter un doublon. Sinon, envoi immédiat.
        let hasLivreeRule = false;
        try {
          const st = await getSettings();
          hasLivreeRule = (st?.autoRules || []).some((r) => r.active && r.trigger === "livree" && r.body);
        } catch { /* en cas de doute, on envoie l'e-mail immédiat */ }
        if (!hasLivreeRule) mail = reviewRequestEmail(order);
      }
      if (mail) {
        // Gmail en priorité (arrive vers toute adresse), Resend en secours ; copie à la gérante.
        const r = await sendClientMail({ to: order.customerEmail, subject: mail.subject, html: mail.html, bcc: BRAND.contact });
        emailed = r.ok;
        // Journalise l'e-mail dans le fil de la commande (suivi des messages envoyés).
        if (r.ok) {
          try {
            await logOrderEmail(id, { subject: mail.subject, customerEmail: order.customerEmail, customerName: order.customerName, ref: order.ref });
          } catch { /* le journal ne doit jamais bloquer */ }
        }
      }
    }
  }
  return Response.json({ ok, emailed, stockRemis, avisProgramme: patch.avisExpedition ? patch.avisExpedition.at : null });
}

// Supprime définitivement une commande (ex : commande de test).
export async function DELETE(req) {
  if (!(await isAdmin(req))) {
    return Response.json({ error: "Accès refusé." }, { status: 401 });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }
  const { id } = body || {};
  if (!id) return Response.json({ error: "Identifiant manquant." }, { status: 400 });
  const ok = await deleteSiteOrder(id);
  return Response.json({ ok });
}
