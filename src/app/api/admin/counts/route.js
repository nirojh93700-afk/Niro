import { isAdmin, getAdminCountsData, getSettings, getBatTousLesFils } from "@/lib/stock";
import { classerApercus } from "@/lib/apercus";
import { reglageTelephone } from "@/lib/notifTelephone";
import { getSiteOrders } from "@/lib/firebase";
import { calculReachat } from "@/lib/reachatServeur";
import { etatPrio } from "@/lib/prioritaire";

export const dynamic = "force-dynamic";

// Pastilles de la barre latérale de Gestion (02/10/2026). Avant : à CHAQUE clic de menu,
// l'admin téléchargeait les commandes, les avis, les restaurants, les réponses préparées
// et relisait Gmail (≈ 1 Mo, 5 s) juste pour afficher 5 chiffres. Ici : des chiffres
// seulement, gardés 30 s en mémoire, sans Gmail.
let memo = { at: 0, data: null };
const TTL = 30 * 1000;
// « À racheter » (vitesse de vente) : calcul plus lourd, gardé 10 minutes.
let memoRachat = { at: 0, n: 0 };
async function nbRachat() {
  if (Date.now() - memoRachat.at < 10 * 60 * 1000) return memoRachat.n;
  try { const r = await calculReachat(); memoRachat = { at: Date.now(), n: (r.produits?.length || 0) + (r.materiel?.length || 0) }; }
  catch { memoRachat = { at: Date.now(), n: 0 }; }
  return memoRachat.n;
}

export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  if (memo.data && Date.now() - memo.at < TTL) return Response.json(memo.data);
  const [c, orders] = await Promise.all([
    getAdminCountsData().catch(() => ({ replies: 0, unread: 0, reviews: 0, pros: 0 })),
    getSiteOrders(300).catch(() => []),
  ]);
  const prep = (orders || []).filter((x) => !x.test && !x.rattacheA?.id && (!x.status || x.status === "a_preparer")).length;
  // 🚀 Prioritaires à faire (06/12/2026) : option payée, pas encore partie ni annulée.
  const prio = (orders || []).filter((x) => !x.test && !x.rattacheA?.id && x.prioritaire && !["parti", "annulee"].includes(etatPrio(x)?.etat || "annulee")).length;
  // Aperçus à envoyer (10/12/2026) : commandes avec une photo de la cliente, sans aperçu parti.
  let apercus = 0;
  try { apercus = classerApercus(orders || [], (await getBatTousLesFils()) || {}).a_envoyer.length; } catch { /* jamais bloquant */ }
  let badge = "prep";
  try { badge = reglageTelephone((await getSettings())?.notifications).badge; } catch { /* défaut */ }
  const data = { prep, prio, apercus, ...c, rachat: await nbRachat(), badge };
  memo = { at: Date.now(), data };
  return Response.json(data);
}
