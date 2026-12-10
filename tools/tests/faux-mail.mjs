// Faux envoi : garde la liste de ce qui « part », peut faire échouer une adresse ou « couper » un lot.
export const boite = { envois: [], echouer: new Set(), couperApres: 0 };
export async function sendClientMail({ to, subject, html }) {
  if (boite.couperApres && boite.envois.length >= boite.couperApres) throw new Error("serveur coupé");
  if (boite.echouer.has(to)) return { ok: false, error: "refusé" };
  boite.envois.push({ to, subject, html });
  return { ok: true, via: "faux" };
}
