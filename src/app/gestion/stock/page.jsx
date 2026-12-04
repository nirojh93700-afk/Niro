"use client";

// Gestion → Stock → « Tout le stock » (04/12/2026, maquette « Gestion rangée » https://claude.ai/artifact/8sgxHsP5fFawNHX6VxG3xN,
// gérant : « tout ce qui est stock il y a plusieurs endroits… », puis « mets en ligne toute la maquette »).
// UN seul endroit pour tous les chiffres de stock (produits + matériel), comme Shopify : dans l'atelier / réservé / disponible.
// « Corriger » = on écrit ce qu'on compte sur l'étagère + un motif ; le site garde les pièces réservées et note la
// ligne dans le journal (→ Stock › Mouvements). Calcul : src/lib/toutLeStock.js. CSS .ts-* (fin de globals.css).
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toutLeStock, trierStock, etatPiece, atelierDe, FAMILLES, MOTIFS } from "@/lib/toutLeStock";

const ETAT = { ko: "Rupture", low: "Stock bas", ok: "OK" };
const cle = () => { try { return sessionStorage.getItem("niv-admin-key") || ""; } catch { return ""; } };
const sansAccent = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function ToutLeStock() {
  const [pieces, setPieces] = useState(null);
  const [err, setErr] = useState("");
  const [fam, setFam] = useState("Tout");
  const [et, setEt] = useState("tous");
  const [q, setQ] = useState("");
  const [n, setN] = useState(40);
  const [corr, setCorr] = useState(null); // { p, compte, motif, note, etat }
  const [toast, setToast] = useState("");
  const montrer = (t) => { setToast(t); clearTimeout(montrer.t); montrer.t = setTimeout(() => setToast(""), 3500); };

  const charger = useCallback(() => {
    if (!cle()) { setErr("Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion."); return; }
    const h = { headers: { "x-admin-key": cle() }, cache: "no-store" };
    const lire = (u) => fetch(u, h).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status === 401 ? "Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion." : "Stock illisible pour le moment."))));
    Promise.all([lire("/api/admin/products"), lire("/api/admin/ventes-produits").catch(() => ({})), lire("/api/admin/materiel").catch(() => null)])
      .then(([p, v, m]) => setPieces(toutLeStock(p, v?.ventes || [], v?.devisStock || [], m)))
      .catch((e) => setErr(e.message || "Stock illisible pour le moment."));
  }, []);
  useEffect(() => { charger(); }, [charger]);
  // Lien « changer » depuis Catalogue › Produits : /gestion/stock?q=<clé du stock>.
  useEffect(() => { try { const v = new URLSearchParams(window.location.search).get("q"); if (v) setQ(v); } catch { /* ignore */ } }, []);

  const liste = useMemo(() => {
    if (!pieces) return [];
    const s = sansAccent(q.trim());
    return trierStock(pieces.filter((p) => (fam === "Tout" || p.fam === fam) && (et === "tous" || etatPiece(p) === et)
      && (!s || sansAccent(`${p.nom} ${p.v} ${p.sid || ""}`).includes(s))));
  }, [pieces, fam, et, q]);
  const nb = useMemo(() => ({
    ko: (pieces || []).filter((p) => etatPiece(p) === "ko").length,
    low: (pieces || []).filter((p) => etatPiece(p) === "low").length,
    res: (pieces || []).reduce((t, p) => t + (p.res || 0), 0),
  }), [pieces]);

  async function enregistrer() {
    const p = corr.p;
    const compte = Math.max(0, parseInt(corr.compte, 10) || 0);
    const dispo = Math.max(0, compte - (p.res || 0));
    setCorr((c) => ({ ...c, etat: "…" }));
    try {
      const body = p.matId
        ? { action: "item", id: p.matId, stock: compte, motif: corr.motif, note: corr.note }
        : { variantId: p.sid, stock: dispo, motif: corr.motif, note: corr.note, nom: `${p.nom}${p.v ? ` · ${p.v}` : ""}` };
      const r = await fetch(p.matId ? "/api/admin/materiel" : "/api/admin/stock", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": cle() }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.ok === false) throw new Error(d.error || "Enregistrement impossible.");
      const apres = p.matId ? compte : (typeof d.stock === "number" ? d.stock : dispo);
      setPieces((l) => l.map((x) => (x.id === p.id ? { ...x, dispo: apres } : x)));
      setCorr(null);
      montrer(`${p.nom} : ${p.dispo} → ${apres} disponible · écrit dans « Mouvements » (${corr.motif})`);
    } catch (e) { setCorr((c) => ({ ...c, etat: e.message })); }
  }

  if (err) return <div className="ts"><p className="ts-err">{err}</p></div>;
  if (!pieces) return <div className="ts"><p className="ts-sub">Chargement du stock…</p></div>;
  const compte = corr ? Math.max(0, parseInt(corr.compte, 10) || 0) : 0;
  return (
    <div className="ts">
      <h1>Tout le stock</h1>
      <p className="ts-sub">Un seul endroit pour tous les chiffres de stock : ce que tu vends et ce que tu consommes (cartons, boîtes…). Une ligne par pièce ; le même chiffre partout dans Gestion. Pour changer un chiffre : « Corriger », avec un motif.</p>
      <div className="ts-kpis">
        <button type="button" className={et === "tous" ? "on" : ""} onClick={() => setEt("tous")}><b>{pieces.length}</b><span>pièces suivies</span><small>produits + matériel</small></button>
        <button type="button" className={`bad${et === "ko" ? " on" : ""}`} onClick={() => setEt("ko")}><b>{nb.ko}</b><span>en rupture</span><small>0 disponible</small></button>
        <button type="button" className={`warn${et === "low" ? " on" : ""}`} onClick={() => setEt("low")}><b>{nb.low}</b><span>en stock bas</span><small>au seuil ou en dessous</small></button>
        <div><b>{nb.res}</b><span>réservées</span><small>payées, pas encore parties</small></div>
      </div>
      <div className="ts-legend"><span><b>Dans l&apos;atelier</b> = ce que tu peux compter sur l&apos;étagère</span><span><b>Réservé</b> = déjà payé par un client, pas encore expédié</span><span><b>Disponible</b> = ce que le site peut encore vendre</span></div>
      <div className="ts-chips">
        {FAMILLES.map((f) => <button type="button" key={f} className={fam === f ? "on" : ""} onClick={() => { setFam(f); setN(40); }}>{f}<i>{f === "Tout" ? pieces.length : pieces.filter((p) => p.fam === f).length}</i></button>)}
        <input value={q} onChange={(e) => { setQ(e.target.value); setN(40); }} placeholder="Chercher une pièce, une couleur…" aria-label="Chercher une pièce" />
      </div>
      <div className="ts-wrap">
        <table className="ts-tbl">
          <thead><tr><th>Pièce</th><th>Dans l&apos;atelier</th><th>Réservé</th><th>Disponible</th><th>Vendu 30 j</th><th>État</th></tr></thead>
          <tbody>
            {liste.slice(0, n).map((p) => {
              const e = etatPiece(p);
              return (
                <tr key={p.id}>
                  <td><div className="ts-p">{p.img ? <img src={p.img} alt="" loading="lazy" /> : <span className="ts-ph" />}<div><b>{p.nom}{p.lies > 1 ? <em>sert à {p.lies} produits</em> : p.nv > 1 ? <em>{p.nv} options, 1 stock</em> : null}</b><small>{p.v}{p.fam === "Matériel" && p.cat ? `${p.v ? " · " : ""}${p.cat}` : ""}</small></div></div></td>
                  <td data-l="Dans l'atelier" className="ts-big">{atelierDe(p)}</td>
                  <td data-l="Réservé">{p.res == null ? <span className="ts-mut">—</span> : (p.res || <span className="ts-mut">0</span>)}</td>
                  <td data-l="Disponible"><b>{p.dispo}</b></td>
                  <td data-l={p.fam === "Matériel" ? "Utilisé" : "Vendu 30 j"}>{p.v30 || <span className="ts-mut">0</span>}</td>
                  <td className="ts-act"><span className={`ts-pill ${e}`}>{ETAT[e]}</span> <button type="button" onClick={() => setCorr({ p, compte: String(atelierDe(p)), motif: MOTIFS[0], note: "", etat: "" })}>Corriger</button></td>
                </tr>
              );
            })}
            {!liste.length ? <tr><td colSpan={6}>Aucune pièce.</td></tr> : null}
          </tbody>
        </table>
      </div>
      {liste.length > n ? <button type="button" className="ts-more" onClick={() => setN((x) => x + 60)}>Afficher les {liste.length - n} pièces suivantes</button> : null}
      <p className="ts-sub" style={{ marginTop: 14 }}>Les fiches du matériel (coût, lot, seuil, photo) : <Link href="/gestion/materiel">Fiches du matériel</Link>. Ce qui a fait bouger un stock : <Link href="/gestion/mouvements">Mouvements</Link>.</p>

      {corr ? (
        <div className="ts-drawer" role="dialog" aria-modal="true" aria-label={`Corriger ${corr.p.nom}`}>
          <div className="ts-bg" onClick={() => setCorr(null)} />
          <div className="ts-pan">
            <button type="button" className="ts-x" onClick={() => setCorr(null)}>Fermer</button>
            <h3>{corr.p.nom}</h3><div className="ts-mut">{corr.p.v}</div>
            <label>Combien tu en comptes dans l&apos;atelier ?<input inputMode="numeric" value={corr.compte} autoFocus onChange={(e) => setCorr((c) => ({ ...c, compte: e.target.value.replace(/[^0-9]/g, ""), etat: "" }))} /></label>
            <div className="ts-calc">
              <div><span>Compté dans l&apos;atelier</span><b>{compte}</b></div>
              {corr.p.matId ? null : <div><span>− réservé pour des commandes payées</span><b>{corr.p.res || 0}</b></div>}
              <div><span>= disponible{corr.p.matId ? "" : " à la vente sur le site"}</span><b>{corr.p.matId ? compte : Math.max(0, compte - (corr.p.res || 0))}</b></div>
            </div>
            <label>Pourquoi ce changement ?<select value={corr.motif} onChange={(e) => setCorr((c) => ({ ...c, motif: e.target.value }))}>{MOTIFS.map((m) => <option key={m}>{m}</option>)}</select></label>
            <label>Une note (facultatif)<input value={corr.note} maxLength={120} placeholder="ex. colis Nihao du 4 décembre" onChange={(e) => setCorr((c) => ({ ...c, note: e.target.value }))} /></label>
            <p className="ts-mut" style={{ fontSize: ".82rem", margin: "12px 0" }}>Tu écris ce que tu vois sur l&apos;étagère. Le site calcule tout seul ce qu&apos;il peut encore vendre, sans toucher aux pièces déjà réservées.</p>
            {corr.etat && corr.etat !== "…" ? <p className="ts-err">{corr.etat}</p> : null}
            <button type="button" className="ts-ok" disabled={corr.etat === "…" || corr.compte === ""} onClick={enregistrer}>{corr.etat === "…" ? "Enregistrement…" : "Enregistrer"}</button>
          </div>
        </div>
      ) : null}
      {toast ? <div className="xr-toast" role="status">{toast}</div> : null}
    </div>
  );
}
