// Fausse base Firestore en mémoire (tests). Mêmes appels que ceux de src/lib/stock.js :
// collection().get(), collection().doc().get() / .set(), batch().set() / .commit().
export * from "../../src/lib/firebase.js";
export const fausse = { docs: {}, lectures: 0, lecturesDoc: 0, ecritures: 0, delaiMs: 0 };
const attendre = () => new Promise((r) => setTimeout(r, fausse.delaiMs));
const cle = (col, id) => col + "/" + id;
const db = {
  collection(col) {
    return {
      async get() {
        fausse.lectures++;
        // Instantané pris AU DÉBUT de la lecture, comme une vraie base.
        const docs = Object.entries(fausse.docs).filter(([k]) => k.startsWith(col + "/")).map(([k, v]) => { const copie = JSON.parse(JSON.stringify(v)); return { id: k.slice(col.length + 1), data: () => copie }; });
        await attendre();
        return { docs };
      },
      doc(id) {
        return {
          _cle: cle(col, id),
          async get() { fausse.lecturesDoc++; const v = fausse.docs[cle(col, id)]; return { exists: v !== undefined, data: () => (v === undefined ? undefined : JSON.parse(JSON.stringify(v))) }; },
          async set(v) { fausse.ecritures++; fausse.docs[cle(col, id)] = JSON.parse(JSON.stringify(v)); },
          async create(v) { if (fausse.docs[cle(col, id)] !== undefined) { const e = new Error("ALREADY_EXISTS"); e.code = 6; throw e; } fausse.docs[cle(col, id)] = JSON.parse(JSON.stringify(v)); },
          async delete() { delete fausse.docs[cle(col, id)]; },
        };
      },
    };
  },
  batch() {
    const ops = [];
    return { set(ref, v) { ops.push([ref._cle, v]); }, async commit() { fausse.ecritures++; for (const [k, v] of ops) fausse.docs[k] = JSON.parse(JSON.stringify(v)); } };
  },
};
export function getFirestoreDb() { return db; }
export function getStorageBucketSafe() { return null; }
// Commandes du site (collection « siteOrders ») lues dans la fausse base.
export async function getSiteOrders() {
  return Object.entries(fausse.docs).filter(([k]) => k.startsWith("siteOrders/")).map(([k, v]) => ({ id: k.slice(11), ...JSON.parse(JSON.stringify(v)) }));
}
// Réservation « une seule fois » sur la fausse base (même règle que la vraie : create() échoue si le document existe).
const idDoc = (id) => String(id).replace(/\//g, "_");
export async function reserverUnique(collection, id, data = {}) {
  await null; // rend la main, comme un vrai appel réseau
  const k = collection + "/" + idDoc(id);
  if (fausse.docs[k] !== undefined) return false;
  fausse.docs[k] = { ...data, envoye: false };
  return true;
}
export async function confirmerUnique(collection, id) { const k = collection + "/" + idDoc(id); if (fausse.docs[k]) fausse.docs[k].envoye = true; }
export async function libererUnique(collection, id) { delete fausse.docs[collection + "/" + idDoc(id)]; }
export async function listerUniques(collection, cle) { return Object.entries(fausse.docs).filter(([k, v]) => k.startsWith(collection + "/") && v.cle === cle).map(([, v]) => ({ ...v })); }
