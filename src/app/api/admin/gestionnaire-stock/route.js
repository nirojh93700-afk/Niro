import { isAdmin } from "@/lib/stock";
import { lireGestionnaireStock, runGestionnaireStock } from "@/lib/gestionnaireStock";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 120;

// 📦 Gestionnaire de stock (01/12/2026). GET : dernier rapport. POST {action:"lancer"} : vérifier maintenant
// (même passage que le battement toutes les 5 h : corrige une vente non décomptée, signale le reste).
export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  return Response.json({ ok: true, rapport: await lireGestionnaireStock().catch(() => null) });
}

export async function POST(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let body = {};
  try { body = await req.json(); } catch { /* vide */ }
  if (body?.action !== "lancer") return Response.json({ error: "Action inconnue." }, { status: 400 });
  try { return Response.json({ ok: true, rapport: await runGestionnaireStock() }); }
  catch (e) { return Response.json({ ok: false, error: e.message || "Passage impossible pour le moment." }, { status: 503 }); }
}
