// =============================================================================
// SAUVEGARDE AUTOMATIQUE DE GESTION (28/11/2026, gérant : « est-ce que c'est possible qu'un jour
// tout soit effacé dans admin, les commandes… il y a un secours ? » → « fais les deux, est-ce que
// c'est possible de sauvegarder aussi sur mon Mac »).
// -----------------------------------------------------------------------------
// Chaque nuit (battement du site, après 3 h, heure de Paris), une copie COMPLÈTE des données est
// rangée dans Firebase Storage : `sauvegardes/AAAA-MM-JJ.json.gz` (les 30 dernières sont gardées).
// Contenu : commandes, devis, réglages de Gestion (catalogue, stock, clientes, cagnottes, codes…),
// créations, compteurs. Les PHOTOS des clientes (siteUploads) sont copiées UNE FOIS chacune dans
// `sauvegardes/photos/<id>.txt` (une photo ne change jamais), quelques-unes à chaque passage.
// Les mots de passe et jetons d'accès (Gmail, Boxtal, Instagram, Face ID) sont RETIRÉS de la copie :
// elle peut donc aller sur un ordinateur sans danger. LECTURE SEULE sur la base : rien n'est modifié.
// Le Mac du gérant récupère la même copie chaque soir (tools/sauvegarde-mac/).
// =============================================================================
import zlib from "node:zlib";
import { getFirestoreDb, getStorageBucketSafe } from "./firebase";

export const SAUVEGARDE_GARDER = 30; // nombre de nuits gardées dans Storage
const DOSSIER = "sauvegardes/";
const PHOTOS = "sauvegardes/photos/";
const PHOTOS_PAR_PASSAGE = 40;

// Collections recopiées en entier (les autres = caches recalculables : traductions, lectures d'images,
// statistiques de visites, envois uniques).
export const COLLECTIONS = ["siteOrders", "siteQuotes", "creations", "orderSpecs", "counters", "backup"];

// Champs retirés partout (secrets) : la copie ne doit jamais permettre d'entrer dans Gestion ni Gmail.
const SECRETS = new Set([
  "hash", "salt", "refreshToken", "clientSecret", "appSecret", "igToken", "accessToken",
  "sessions", "oauthState", "pk", "apiKey", "secret", "password", "motDePasse",
]);

export function sansSecrets(v) {
  if (Array.isArray(v)) return v.map(sansSecrets);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, x] of Object.entries(v)) {
      if (SECRETS.has(k)) continue;
      out[k] = sansSecrets(x);
    }
    return out;
  }
  return v;
}

// Date du jour à Paris (AAAA-MM-JJ) et heure.
export function jourParis(d = new Date()) {
  return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
export function heureParis(d = new Date()) {
  const p = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", hourCycle: "h23" }).formatToParts(d);
  return Number((p.find((x) => x.type === "hour") || {}).value) || 0;
}

// Lit tout et renvoie l'objet de sauvegarde (sans secrets).
export async function lireTout() {
  const db = getFirestoreDb();
  if (!db) throw new Error("Base de données non connectée.");
  const out = { version: 1, faiteLe: new Date().toISOString(), reglages: {}, collections: {} };
  const conf = await db.collection("siteConfig").get();
  for (const doc of conf.docs) {
    const d = doc.data() || {};
    let v = d;
    if (typeof d.json === "string") {
      try { v = JSON.parse(d.json); } catch { v = d.json; }
    }
    out.reglages[doc.id] = sansSecrets(v);
  }
  for (const c of COLLECTIONS) {
    const snap = await db.collection(c).get();
    out.collections[c] = snap.docs.map((doc) => ({ id: doc.id, ...sansSecrets(doc.data() || {}) }));
  }
  const nb = {};
  for (const [c, l] of Object.entries(out.collections)) nb[c] = l.length;
  out.nombres = { ...nb, reglages: Object.keys(out.reglages).length };
  return out;
}

export function compresser(obj) {
  return zlib.gzipSync(Buffer.from(JSON.stringify(obj), "utf8"), { level: 9 });
}

// Copie quelques photos de clientes pas encore sauvegardées. Renvoie le nombre copié.
async function sauverPhotos(bucket, db) {
  const [deja] = await bucket.getFiles({ prefix: PHOTOS });
  const faites = new Set(deja.map((f) => f.name.slice(PHOTOS.length).replace(/\.txt$/, "")));
  const refs = await db.collection("siteUploads").select().get();
  const manquantes = refs.docs.map((d) => d.id).filter((id) => !faites.has(id));
  let n = 0;
  for (const id of manquantes.slice(0, PHOTOS_PAR_PASSAGE)) {
    const doc = await db.collection("siteUploads").doc(id).get();
    const data = doc.data() || {};
    if (!data.dataUrl) continue;
    await bucket.file(PHOTOS + id + ".txt").save(String(data.dataUrl), { contentType: "text/plain", resumable: false });
    n++;
  }
  return { copiees: n, restent: Math.max(0, manquantes.length - n), total: refs.size };
}

// Fait la sauvegarde du jour (ou la refait si `forcer`). Garde les 30 dernières.
export async function faireSauvegarde({ forcer = false } = {}) {
  const bucket = getStorageBucketSafe();
  const db = getFirestoreDb();
  if (!bucket || !db) throw new Error("Stockage Firebase non disponible.");
  const jour = jourParis();
  const nom = `${DOSSIER}${jour}.json.gz`;
  let fichier = null;
  const [existe] = await bucket.file(nom).exists();
  if (!existe || forcer) {
    const data = await lireTout();
    const gz = compresser(data);
    await bucket.file(nom).save(gz, { contentType: "application/gzip", resumable: false, metadata: { metadata: { nombres: JSON.stringify(data.nombres) } } });
    fichier = { nom, taille: gz.length, nombres: data.nombres };
  }
  const photos = await sauverPhotos(bucket, db);
  // Ne garder que les 30 dernières nuits.
  const liste = await listerSauvegardes();
  for (const s of liste.slice(SAUVEGARDE_GARDER)) {
    await bucket.file(DOSSIER + s.fichier).delete().catch(() => {});
  }
  return { jour, fichier, photos };
}

export async function listerSauvegardes() {
  const bucket = getStorageBucketSafe();
  if (!bucket) return [];
  const [files] = await bucket.getFiles({ prefix: DOSSIER, delimiter: "/" });
  return files
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json\.gz$/.test(f.name.slice(DOSSIER.length)))
    .map((f) => {
      let nombres = null;
      try { nombres = JSON.parse(f.metadata?.metadata?.nombres || "null"); } catch {}
      return { fichier: f.name.slice(DOSSIER.length), jour: f.name.slice(DOSSIER.length, DOSSIER.length + 10), taille: Number(f.metadata?.size) || 0, faiteLe: f.metadata?.updated || null, nombres };
    })
    .sort((a, b) => (a.jour < b.jour ? 1 : -1));
}

export async function lireFichierSauvegarde(fichier) {
  if (!/^\d{4}-\d{2}-\d{2}\.json\.gz$/.test(String(fichier || ""))) return null;
  const bucket = getStorageBucketSafe();
  if (!bucket) return null;
  const f = bucket.file(DOSSIER + fichier);
  const [existe] = await f.exists();
  if (!existe) return null;
  const [buf] = await f.download();
  return buf;
}

// Pour le battement : une fois par nuit, après 3 h (heure de Paris).
export function heureDeLaSauvegarde(d = new Date()) {
  return heureParis(d) >= 3;
}
