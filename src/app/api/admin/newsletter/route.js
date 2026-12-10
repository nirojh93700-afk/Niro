import { isAdmin, removeSubscriber, getSubscribers, getSubscribersDetailed, getBirthdays } from "@/lib/stock";
import { getCatalog, priceFrom } from "@/lib/catalog";
import { envoyerLettre } from "@/lib/lettreEnvoi";

export const dynamic = "force-dynamic";

const euro = (n) => (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace(".", ",") + " €";

// Abonnées + liste de produits (pour le sélecteur de nouveautés).
export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  const subs = await getSubscribersDetailed();
  const birthdays = await getBirthdays();
  let products = [];
  try {
    products = (await getCatalog()).map((p) => ({
      slug: p.slug,
      name: p.name,
      image: (p.images || [])[0] || "",
      price: euro(priceFrom(p)),
      category: p.category || "",
    }));
  } catch { /* ignore */ }
  return Response.json({ count: subs.length, subscribers: subs, birthdays, products });
}

// Envoi d'une campagne (toute la logique : src/lib/lettreEnvoi.js).
export async function POST(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const r = await envoyerLettre(body, { programmable: true });
  return Response.json(r.json, { status: r.status });
}

// Désinscription d'une adresse (demande de la personne) : DELETE { email }.
export async function DELETE(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const ok = await removeSubscriber(body?.email);
  if (!ok) return Response.json({ error: "Cette adresse n'est pas dans la liste." }, { status: 404 });
  const count = (await getSubscribers()).length;
  return Response.json({ ok: true, count });
}
