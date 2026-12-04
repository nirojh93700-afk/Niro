// Gestion › Commandes › Fichiers à graver (21/11/2026) : décisions du gérant sur les SVG préparés par l'agent.
// GET  → toutes les décisions (ou ?orderId= pour une commande).
// POST { action:"valider", orderId, ref, imageId, src, largeurMm, cadre:{w,h}, paths:[d…] } → SVG enregistré, rangé dans la commande.
// POST { action:"texte", orderId, texte, police, graisse, largeurMm, piece, apercu? } (04/12/2026) → le texte dessiné dans
//      la police choisie (lettres en tracés, plus de police à chercher), rangé dans la commande ; apercu:true = SVG seulement.
// POST { action:"contient", orderId, imageId, textes:[…] } (04/12/2026) → ce fichier contient déjà ces textes (dessinés dedans).
// POST { action:"refuser", orderId, ref, imageId } → « pas besoin ». POST { action:"annuler", orderId, imageId } → décision retirée.
import { isAdmin, getFichiersGravure, setFichierGravure } from "@/lib/stock";
import { storeCustomerUpload } from "@/lib/firebase";
import { svgGravure, D_VALIDE } from "@/lib/traceurGravure";
import { texteEnTraces } from "@/lib/texteEnTrace";

const slug = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "texte";

export const dynamic = "force-dynamic";

export async function GET(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  const tout = await getFichiersGravure(true);
  const oid = new URL(req.url).searchParams.get("orderId");
  return Response.json({ ok: true, fichiers: oid ? { [oid]: tout[oid] || null } : tout });
}

export async function POST(req) {
  if (!(await isAdmin(req))) return Response.json({ error: "Accès refusé." }, { status: 401 });
  let b;
  try { b = await req.json(); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const { action, orderId, ref, imageId } = b || {};
  try {
    if (action === "refuser") {
      return Response.json({ ok: true, commande: await setFichierGravure(orderId, imageId, ref, { statut: "refuse", src: String(b.src || "").slice(0, 200) }) });
    }
    if (action === "annuler") {
      return Response.json({ ok: true, commande: await setFichierGravure(orderId, imageId, ref, null) });
    }
    if (action === "contient") {
      const cur = (await getFichiersGravure(true))[orderId]?.items?.[imageId];
      if (!cur || cur.statut !== "valide") return Response.json({ error: "Fichier introuvable dans cette commande." }, { status: 400 });
      const textes = [...new Set([...(cur.contient || []), ...(Array.isArray(b.textes) ? b.textes : [])].map((t) => String(t).trim().slice(0, 200)).filter(Boolean))].slice(0, 30);
      const { at, ...reste } = cur; // eslint-disable-line no-unused-vars
      return Response.json({ ok: true, commande: await setFichierGravure(orderId, imageId, ref, { ...reste, contient: textes }) });
    }
    if (action === "texte") {
      const r = await texteEnTraces({ texte: b.texte, police: b.police, graisse: b.graisse, largeurMm: b.largeurMm });
      const svg = svgGravure(r.paths, r.cadre, r.largeurMm);
      if (b.apercu) return Response.json({ ok: true, svg, hauteurMm: r.hauteurMm, nomPolice: r.nomPolice });
      if (!orderId) return Response.json({ error: "Commande manquante." }, { status: 400 });
      const cle = `texte-${slug(b.texte)}${b.piece ? "-" + slug(b.piece) : ""}-${String(r.largeurMm).replace(".", "-")}mm`;
      const svgId = await storeCustomerUpload("data:image/svg+xml;base64," + Buffer.from(svg, "utf8").toString("base64"), { kind: "svgGravure", orderId: String(orderId).slice(0, 120) });
      if (!svgId) return Response.json({ error: "Enregistrement du fichier impossible." }, { status: 500 });
      const commande = await setFichierGravure(orderId, cle, ref, {
        statut: "valide", svgId, largeurMm: r.largeurMm, hauteurMm: r.hauteurMm,
        texte: String(b.texte).slice(0, 200), police: r.nomPolice, piece: String(b.piece || "").slice(0, 80),
        src: `texte « ${String(b.texte).replace(/\n/g, " / ").slice(0, 120)} » — ${r.nomPolice}`,
      });
      return Response.json({ ok: true, svgId, cle, hauteurMm: r.hauteurMm, nomPolice: r.nomPolice, commande });
    }
    if (action === "valider") {
      const paths = Array.isArray(b.paths) ? b.paths.map(String) : [];
      const total = paths.reduce((a, d) => a + d.length, 0);
      if (!paths.length || total > 3_500_000 || !paths.every((d) => D_VALIDE.test(d))) return Response.json({ error: "Tracé invalide." }, { status: 400 });
      const largeurMm = Math.max(5, Math.min(400, Number(b.largeurMm) || 50));
      const svg = svgGravure(paths, b.cadre, largeurMm);
      const svgId = await storeCustomerUpload("data:image/svg+xml;base64," + Buffer.from(svg, "utf8").toString("base64"), { kind: "svgGravure", orderId: String(orderId || "").slice(0, 120) });
      if (!svgId) return Response.json({ error: "Enregistrement du fichier impossible." }, { status: 500 });
      const commande = await setFichierGravure(orderId, imageId, ref, { statut: "valide", svgId, largeurMm, src: String(b.src || "").slice(0, 200) });
      return Response.json({ ok: true, svgId, commande });
    }
    return Response.json({ error: "Action inconnue." }, { status: 400 });
  } catch (e) {
    return Response.json({ error: e.message || "Erreur." }, { status: 400 });
  }
}
