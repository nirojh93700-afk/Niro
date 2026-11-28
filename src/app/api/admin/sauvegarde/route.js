import { isAdmin, getJobNote } from "@/lib/stock";
import { listerSauvegardes, lireFichierSauvegarde, faireSauvegarde, SAUVEGARDE_GARDER } from "@/lib/sauvegarde";

// Sauvegardes de Gestion (28/11/2026). Réservé au gérant (droitsAssistant).
// GET                      → liste des copies + compte rendu de la dernière nuit
// GET ?fichier=AAAA-MM-JJ.json.gz | ?fichier=derniere → la copie elle-même (téléchargement)
// POST {action:"maintenant"} → refait la copie du jour tout de suite
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  const url = new URL(req.url);
  let fichier = url.searchParams.get("fichier");
  try {
    if (fichier) {
      if (fichier === "derniere") fichier = (await listerSauvegardes())[0]?.fichier || "";
      const buf = await lireFichierSauvegarde(fichier);
      if (!buf) return Response.json({ error: "Sauvegarde introuvable." }, { status: 404 });
      return new Response(buf, {
        headers: {
          "Content-Type": "application/gzip",
          "Content-Disposition": `attachment; filename="niv-creation-sauvegarde-${fichier}"`,
          "Cache-Control": "no-store",
        },
      });
    }
    const [liste, note] = await Promise.all([listerSauvegardes(), getJobNote("sauvegarde", true)]);
    return Response.json({ ok: true, garder: SAUVEGARDE_GARDER, liste, derniere: note });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (body?.action !== "maintenant") return Response.json({ ok: false, error: "Action inconnue." }, { status: 400 });
  try {
    const r = await faireSauvegarde({ forcer: true });
    return Response.json({ ok: true, ...r });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}
