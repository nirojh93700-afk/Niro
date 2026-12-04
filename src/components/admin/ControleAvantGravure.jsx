"use client";
// =============================================================================
// CONTRÔLE AVANT GRAVURE, en haut de « À graver » (04/12/2026, gérant : « il manque des fichiers, des images,
// des polices… regarde les autres, meilleurs que toi »). Comme le « preflight » des imprimeurs : avant de graver,
// la fiche dit en vert « tout est là » ou en rouge ce qui manque. Un texte sans fichier se règle ICI : police +
// épaisseur + largeur → aperçu → « Ranger dans la commande » (le texte devient un dessin, plus de police à chercher).
// Si le texte est déjà dessiné dans un fichier rangé, un clic le note.
// =============================================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { controleAvantGravure } from "@/lib/controleAvantGravure";
import { FONTS } from "@/lib/fonts";

const GRAISSES = {
  playfair: [400, 500, 600, 700, 800, 900], cinzel: [400, 500, 600, 700, 800, 900], "cinzel-deco": [400, 700, 900],
  montserrat: [300, 400, 500, 600, 700, 800], inter: [300, 400, 500, 600, 700, 800], "great-vibes": [400], allura: [400], pacifico: [400],
};
const NOM_G = { 300: "fine", 400: "normale", 500: "moyenne", 600: "demi-grasse", 700: "grasse", 800: "très grasse", 900: "noire" };
const cleAdmin = (k) => k || (typeof window !== "undefined" ? sessionStorage.getItem("niv-admin-key") : "") || "";
const largeurParDefaut = (piece) => (/bo[iî]te/i.test(piece) ? 90 : /carafe/i.test(piece) ? 52 : /fl[uû]te/i.test(piece) ? 26 : /cristal/i.test(piece) ? 40 : /whisky/i.test(piece) ? 38 : 40);

function FabriquerTexte({ c, order, adminKey, fichiers, onFait }) {
  const [police, setPolice] = useState("playfair");
  const [graisse, setGraisse] = useState(400);
  const [largeur, setLargeur] = useState(largeurParDefaut(c.piece));
  const [texte, setTexte] = useState(c.texte);
  const [apercu, setApercu] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const images = fichiers.filter((f) => f.statut === "valide");
  const post = async (corps) => {
    const r = await fetch("/api/admin/fichiers-gravure", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": cleAdmin(adminKey) }, body: JSON.stringify({ orderId: order.id, ref: order.ref, ...corps }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error(d.error || "Échec.");
    return d;
  };
  const corps = { action: "texte", texte, police, graisse, largeurMm: Number(largeur) || 40, piece: c.piece };
  async function voir() { setBusy(true); setErr(""); try { setApercu(await post({ ...corps, apercu: true })); } catch (e) { setErr(e.message); } finally { setBusy(false); } }
  async function ranger() { setBusy(true); setErr(""); try { await post(corps); onFait(`Fichier « ${texte} » rangé dans la commande`); } catch (e) { setErr(e.message); } finally { setBusy(false); } }
  async function dejaDedans(id) { setBusy(true); setErr(""); try { await post({ action: "contient", imageId: id, textes: [c.texte] }); onFait(`Noté : « ${c.texte} » est dans « ${id} »`); } catch (e) { setErr(e.message); } finally { setBusy(false); } }
  const gs = GRAISSES[police] || [400];
  return (
    <div className="cag-fab">
      <div className="cag-row">
        <label>Texte<textarea rows={texte.includes("\n") ? 2 : 1} value={texte} onChange={(e) => { setTexte(e.target.value); setApercu(null); }} /></label>
      </div>
      <div className="cag-row">
        <label>Police<select value={police} onChange={(e) => { setPolice(e.target.value); const g = GRAISSES[e.target.value] || [400]; if (!g.includes(graisse)) setGraisse(g.includes(400) ? 400 : g[0]); setApercu(null); }}>{FONTS.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}</select></label>
        <label>Épaisseur<select value={graisse} disabled={gs.length < 2} onChange={(e) => { setGraisse(Number(e.target.value)); setApercu(null); }}>{gs.map((g) => <option key={g} value={g}>{NOM_G[g]} ({g})</option>)}</select></label>
        <label>Largeur<span className="cag-mm"><input inputMode="decimal" value={largeur} onChange={(e) => { setLargeur(e.target.value.replace(",", ".")); setApercu(null); }} /> mm</span></label>
      </div>
      <div className="cag-row">
        <button type="button" className="fc-btn sm" disabled={busy || !texte.trim()} onClick={voir}>👁 Voir le fichier</button>
        <button type="button" className="fc-btn sm pri" disabled={busy || !apercu} onClick={ranger} title={apercu ? "" : "Voir le fichier d'abord"}>✂️ Ranger dans la commande</button>
        {images.length ? <span className="cag-deja">ou déjà dessiné dans :{images.map((f) => <button key={f.id} type="button" className="fc-btn sm" disabled={busy} onClick={() => dejaDedans(f.id)}>✓ {f.id.replace(new RegExp(`^${order.ref}-?`, "i"), "")}</button>)}</span> : null}
      </div>
      {apercu ? <div className="cag-apercu"><span dangerouslySetInnerHTML={{ __html: apercu.svg.replace(/<\?xml[^>]*>/, "") }} /><small>{apercu.nomPolice} · {Number(largeur)} × {apercu.hauteurMm} mm — lettres en tracés, aucune police à installer</small></div> : null}
      {err ? <div className="cag-err">{err}</div> : null}
    </div>
  );
}

export default function ControleAvantGravure({ order, adminKey, onToast }) {
  const [fichiers, setFichiers] = useState(null);
  const [occupe, setOccupe] = useState(false);
  const [ouvert, setOuvert] = useState("");
  const [voirTout, setVoirTout] = useState(false);
  const charger = useCallback(() => {
    const k = cleAdmin(adminKey);
    if (!order?.id || !k) return;
    fetch(`/api/admin/fichiers-gravure?orderId=${encodeURIComponent(order.id)}`, { headers: { "x-admin-key": k }, cache: "no-store" })
      .then((r) => r.json()).then((j) => setFichiers(j?.fichiers?.[order.id]?.items || {})).catch(() => setFichiers({}));
  }, [order?.id, adminKey]);
  useEffect(() => { charger(); }, [charger]);
  const r = useMemo(() => (fichiers ? controleAvantGravure(order, fichiers) : null), [order, fichiers]);
  if (!r || !r.pieces.length) return null;
  const liste = Object.entries(fichiers || {}).map(([id, v]) => ({ id, ...v }));
  const images = liste.filter((f) => f.statut === "valide" && !String(f.id).startsWith("texte-"));
  async function dejaDedans(id, texte) {
    setOccupe(true);
    try {
      const r = await fetch("/api/admin/fichiers-gravure", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": cleAdmin(adminKey) }, body: JSON.stringify({ action: "contient", orderId: order.id, ref: order.ref, imageId: id, textes: [texte] }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) throw new Error(d.error || "Échec.");
      fait(`Noté : « ${texte} » est dessiné dans le fichier`);
    } catch (e) { onToast?.(e.message); } finally { setOccupe(false); }
  }
  const fait = (msg) => { setOuvert(""); charger(); onToast?.(msg); if (typeof window !== "undefined") window.dispatchEvent(new Event("niv-fichiers-gravure")); };
  return (
    <div className={`cag ${r.pret ? "ok" : "ko"}`}>
      <div className="cag-t">
        {r.pret ? <>✅ <b>Contrôle avant gravure : tout est là</b> — textes, images et fichiers rangés.</> : <>⛔ <b>Avant de graver : il manque {r.manques} chose{r.manques > 1 ? "s" : ""}</b></>}
        {r.pret ? <button type="button" className="cag-lien" onClick={() => setVoirTout((v) => !v)}>{voirTout ? "masquer" : "voir le détail"}</button> : null}
      </div>
      {!r.pret || voirTout || r.pieces.some((p) => p.controles.some((c) => c.info)) ? r.pieces.filter((p) => voirTout || p.controles.some((c) => !c.ok || c.info)).map((p, i) => (
        <div key={i} className="cag-p">
          <div className="cag-pn">{p.quantite > 1 ? `${p.quantite}× ` : ""}{p.nom}{p.complement ? ` (ajouté après coup, #${p.complement.ref})` : ""}</div>
          {p.controles.filter((c) => voirTout || !c.ok || c.info).map((c, j) => {
            const k = `${i}-${j}`;
            return (
              <div key={j} className={`cag-c ${c.info ? "info" : c.ok ? "ok" : "ko"}`}>
                <span>{c.info ? "ⓘ" : c.ok ? "✓" : "✗"} <b>{c.quoi}</b> : {c.detail}</span>
                {!c.ok && c.texte ? images.map((f) => (
                  <span key={f.id} className="cag-dedans">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/img/${f.svgId}`} alt="" />
                    <button type="button" className="fc-btn sm" disabled={occupe} onClick={() => dejaDedans(f.id, c.texte)} title={`« ${c.texte} » est déjà dessiné dans ce fichier`}>✓ déjà dedans</button>
                  </span>
                )) : null}
                {!c.ok && c.texte ? <button type="button" className="fc-btn sm act" onClick={() => setOuvert(ouvert === k ? "" : k)}>{ouvert === k ? "Fermer" : "Fabriquer le fichier"}</button> : null}
                {ouvert === k ? <FabriquerTexte c={c} order={order} adminKey={adminKey} fichiers={liste} onFait={fait} /> : null}
              </div>
            );
          })}
        </div>
      )) : null}
    </div>
  );
}
