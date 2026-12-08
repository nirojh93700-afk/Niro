import { maybeRunJobs } from "@/lib/heartbeat";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 120;

// Déclencheur automatique des tâches (messages programmés, règles auto, rappels
// de cagnotte, anniversaires). Appelé discrètement par le site à la visite.
// Aucun secret nécessaire : la route ne fait QUE des tâches throttlées (elle
// n'accepte aucune commande), donc l'appeler souvent ne fait rien de plus.
export async function GET() {
  try {
    // SÉCURITÉ (audit du 08/12/2026) : le compte rendu des tâches (noms, e-mails, références de commande) n'est plus
    // renvoyé au navigateur : cette route est appelée par chaque visiteur.
    await maybeRunJobs();
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false });
  }
}
