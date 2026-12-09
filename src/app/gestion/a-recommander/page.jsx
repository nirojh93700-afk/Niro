"use client";

// Gestion → Stock & achats → « À recommander » (01/12/2026, gérant : « fais une page pour les produits les mieux vendus,
// comme ça je recommande facilement » ; maquette https://claude.ai/artifact/EUosaUWvphH3ccwj53KSPt, « applique »).
// v2 « en cours » + « dans l'atelier » (01/12/2026 soir, maquette https://claude.ai/artifact/18GXCuCmjkaqBoF9dd86BV, « OK applique »).
// v3 : « dans l'atelier » se corrige avec − / + puis Enregistrer (maquette https://claude.ai/artifact/K7qaSJqi8ypVdCFnGFj8fF, « Applique »).
// Calcul : src/lib/aRecommander.js, sur /api/admin/ventes-produits + /api/admin/products (lecture seule). CSS .rc-* (globals.css).
import { useEffect, useMemo, useState } from "react";
import { aRecommander, SEUIL } from "@/lib/aRecommander";

const FAMILLES = ["Tout", "Bijoux", "Verres", "Cristal", "Autres"];

const cleAdmin = () => { try { return sessionStorage.getItem("niv-admin-key") || ""; } catch { return ""; } };

// « Dans l'atelier » corrigeable : jamais moins que « en cours » ; stock enregistré = atelier − en cours.
function Atelier({ c, onSaved }) {
  const [v, setV] = useState(String(c.atelier));
  const [etat, setEtat] = useState("");
  useEffect(() => { setV(String(c.atelier)); }, [c.atelier]);
  const n = Math.max(c.encCommun, parseInt(v || "0", 10) || 0);
  const change = n !== c.atelier;
  const d = n - c.atelier;
  const enregistrer = async () => {
    if (!c.sid) { setEtat("Couleur introuvable dans le stock."); return; }
    setEtat("…");
    try {
      const r = await fetch("/api/admin/stock", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": cleAdmin() }, body: JSON.stringify({ variantId: c.sid, stock: n - c.encCommun }) }); // clé du stock = stockId (blocs de cristal communs)
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error();
      onSaved(c.sid, j.stock ?? n - c.encCommun);
      setEtat("ok");
      setTimeout(() => setEtat(""), 2500);
    } catch { setEtat("Enregistrement impossible, réessayez."); }
  };
  return (
    <span className="rc-vt">
      <span className="rc-at">
        <button type="button" className="rc-m" aria-label="Un de moins" onClick={() => { setEtat(""); setV(String(Math.max(c.encCommun, n - 1))); }}>−</button>
        <input className="rc-in" type="number" min={c.encCommun} inputMode="numeric" value={v} aria-label="Dans l'atelier" onChange={(e) => { setEtat(""); setV(e.target.value); }} />
        <button type="button" className="rc-p" aria-label="Un de plus" onClick={() => { setEtat(""); setV(String(n + 1)); }}>+</button>
      </span>
      <span className="rc-al">dans l&apos;atelier</span>
      {c.encAutres > 0 ? <span className="rc-commun">pièce commune à d&apos;autres produits : {c.encCommun} en cours en tout</span> : null}
      {change || (etat && etat !== "") ? (
        <span className="rc-save">
          {etat === "ok" ? <span className="rc-hint">✓ Enregistré</span>
            : etat && etat !== "…" ? <span className="rc-hint rc-err">{etat}</span>
            : <span className="rc-hint">{d > 0 ? `+${d}` : d} → le stock passera à {n - c.encCommun}</span>}
          {change && etat !== "ok" ? <button type="button" className="rc-ok" disabled={etat === "…"} onClick={enregistrer}>{etat === "…" ? "…" : "Enregistrer"}</button> : null}
        </span>
      ) : null}
    </span>
  );
}

// 📦 Gestionnaire de stock (01/12/2026) : son dernier passage (toutes les 5 h) + « Vérifier maintenant ».
function AgentStock() {
  const [r, setR] = useState(null);
  const [etat, setEtat] = useState("");
  useEffect(() => {
    fetch("/api/admin/gestionnaire-stock", { headers: { "x-admin-key": cleAdmin() }, cache: "no-store" }).then((x) => x.json()).then((d) => setR(d?.rapport || null)).catch(() => {});
  }, []);
  const lancer = async () => {
    setEtat("…");
    try {
      const x = await fetch("/api/admin/gestionnaire-stock", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": cleAdmin() }, body: JSON.stringify({ action: "lancer" }) });
      const d = await x.json().catch(() => ({}));
      if (!x.ok || !d.ok) throw new Error(d.error || "");
      setR(d.rapport); setEtat("ok");
    } catch (e) { setEtat(e.message || "Passage impossible pour le moment."); }
  };
  const quand = r?.at ? new Date(r.at).toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : "pas encore de passage";
  const lignes = !r ? ["Il passe toutes les 5 heures : il corrige une vente qui n'aurait pas baissé le stock et signale le reste."] : [
    r.corrections?.length ? `Corrigé : ${r.corrections.map((c) => `#${c.ref} (${c.pieces.map(([s, q]) => `${s} −${q}`).join(", ")})`).join(" · ")}` : "Toutes les ventes ont bien baissé le stock.",
    r.ruptures?.length ? `Rupture : ${r.ruptures.map((x) => x.nom + (x.enCours ? ` (${x.enCours} en cours)` : "")).join(" · ")}` : "Aucune rupture sur ce qui se vend.",
    r.bas?.length ? `Stock bas : ${r.bas.map((x) => `${x.nom} (${x.stock})`).join(" · ")}` : "Aucun stock bas.",
    `${r.enCours || 0} pièce(s) en cours (vendues, pas expédiées).`,
    ...(r.nonRemises?.length ? [`Annulées sans remise en stock : ${r.nonRemises.map((x) => "#" + x.ref).join(", ")} (à remettre à la main si les pièces ne sont pas gravées)`] : []),
    ...([...(r.inconnues || []), ...(r.invalides || [])].length ? [`⚠ À regarder : ${[...(r.inconnues || []), ...(r.invalides || [])].join(", ")}`] : []),
  ];
  return (
    <div className="rc-agent">
      <div className="rc-agent-h"><b>Gestionnaire de stock</b><span>toutes les 5 h · dernier passage : {quand}</span>
        <button type="button" className="rc-only" disabled={etat === "…"} onClick={lancer}>{etat === "…" ? "Vérification…" : "Vérifier maintenant"}</button></div>
      <ul>{lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>
      {etat && etat !== "…" && etat !== "ok" ? <p className="rc-err">{etat}</p> : null}
    </div>
  );
}

export default function ARecommanderPage({ incruste = false }) {
  const Titre = incruste ? "h2" : "h1"; // aussi affichée sous « Ventes par produit » (09/12/2026)
  const [ventes, setVentes] = useState(null);
  const [devis, setDevis] = useState([]);
  const [produits, setProduits] = useState(null);
  const [err, setErr] = useState("");
  const [f, setF] = useState("Tout");
  const [seulement, setSeulement] = useState(false);
  const [seulEnCours, setSeulEnCours] = useState(false);

  useEffect(() => {
    let k = "";
    try { k = sessionStorage.getItem("niv-admin-key") || ""; } catch { /* navigation privée */ }
    if (!k) { setErr("Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion."); return; }
    const h = { headers: { "x-admin-key": k }, cache: "no-store" };
    Promise.all([
      fetch("/api/admin/ventes-produits", h).then((r) => (r.ok ? r.json() : Promise.reject(new Error("Ventes illisibles pour le moment.")))),
      fetch("/api/admin/products", h).then((r) => (r.ok ? r.json() : Promise.reject(new Error("Stock illisible pour le moment.")))),
    ]).then(([v, p]) => { setVentes(Array.isArray(v?.ventes) ? v.ventes : []); setDevis(Array.isArray(v?.devisStock) ? v.devisStock : []); setProduits(p || {}); })
      .catch((e) => setErr(e.message || "Données illisibles pour le moment."));
  }, []);

  const majStock = (id, stock) => setProduits((p) => ({ ...p, rows: (p?.rows || []).map((x) => ((x.stockId || x.variantId) === id ? { ...x, stock } : x)) }));
  const r = useMemo(() => (ventes && produits ? aRecommander(ventes, produits, Date.now(), devis) : null), [ventes, produits, devis]);
  const liste = (r?.produits || []).filter((x) => (f === "Tout" || x.famille === f) && (!seulement || x.alerte) && (!seulEnCours || x.enCours > 0));

  return (
    <div className="rc">
      <div className="rc-head">
        <Titre>À recommander</Titre>
        <p>Vos produits les plus vendus, du plus vendu au moins vendu, avec chaque couleur et son stock. Une couleur qui se vend et qui n&apos;a plus que {SEUIL} pièces ou moins passe en rouge.</p>
      </div>
      {err ? <div className="notice">{err}</div> : null}
      {!err ? <AgentStock /> : null}
      {!r && !err ? <p>Chargement…</p> : null}
      {r ? (
        <>
          <div className="rc-kpis">
            <div className="rc-kpi"><span>Produits</span><b>{r.produits.length}</b></div>
            <div className="rc-kpi bad"><span>À recommander</span><b>{r.aRecommander}</b></div>
            <div className="rc-kpi enc"><span>En cours</span><b>{r.enCours}</b></div>
            <div className="rc-kpi"><span>Ventes</span><b>{r.ventes}</b></div>
          </div>
          <div className="rc-legend">
            <span><b>En cours</b> = payé, pas encore expédié (à préparer + en gravure)</span>
            <span><b>En stock</b> = ce qui reste à vendre (les commandes en cours sont déjà retirées au paiement)</span>
            <span><b>Dans l&apos;atelier</b> = en stock + en cours, les pièces que vous avez encore chez vous. Vous en comptez plus ou moins ? Changez le chiffre avec − / + puis « Enregistrer » : le stock est corrigé tout seul.</span>
          </div>
          <div className="rc-bar">
            <div className="rc-seg">
              {FAMILLES.map((x) => <button key={x} type="button" className={f === x ? "on" : ""} onClick={() => setF(x)}>{x}</button>)}
            </div>
            <button type="button" className={`rc-only${seulement ? " on" : ""}`} onClick={() => setSeulement((s) => !s)}>Seulement à recommander</button>
            <button type="button" className={`rc-only rc-enc${seulEnCours ? " on" : ""}`} onClick={() => setSeulEnCours((s) => !s)}>Seulement en cours</button>
          </div>
          <div className="rc-list">
            {liste.map((x) => (
              <article key={x.slug} className="rc-card" data-alerte={x.alerte ? "1" : "0"} data-enc={x.enCours ? "1" : "0"}>
                <div className="rc-rank">{r.produits.indexOf(x) + 1}</div>
                <img className="rc-ph" src={x.image} alt="" loading="lazy" />
                <div className="rc-body">
                  <div className="rc-h"><b>{x.nom}</b>{x.alerte ? <span className="rc-alert">À recommander</span> : null}</div>
                  <div className="rc-k"><span><b>{x.total}</b> vendus</span><span><b>{x.d30}</b> sur 30 jours</span>{x.enCours ? <span className="rc-encp"><b>{x.enCours}</b> en cours</span> : null}<span className="rc-f">{x.famille}</span></div>
                  <div className="rc-vars">
                    {x.couleurs.map((c) => (
                      <div key={c.t} className={`rc-v${c.bas ? " low" : ""}`}>
                        <span className="rc-vn">{c.t.length < 46 ? c.t : `${c.t.slice(0, 44)}…`}</span>
                        <span className="rc-vq">{c.n} vendu{c.n > 1 ? "s" : ""}</span>
                        <span className="rc-ve">{c.enc ? <b className="enc">{c.enc} en cours</b> : <span className="zero">0 en cours</span>}</span>
                        <span className="rc-vs">{c.stock == null ? <i>stock non suivi</i> : c.bas ? <b className="bad">{c.stock} en stock</b> : `${c.stock} en stock`}</span>
                        {c.atelier != null ? <Atelier c={c} onSaved={majStock} /> : <span className="rc-vt" />}
                      </div>
                    ))}
                    {x.autres.length ? <div className="rc-autres">Autres couleurs en stock : {x.autres.map((a) => `${a.t} : ${a.s}`).join(" · ")}</div> : null}
                  </div>
                </div>
              </article>
            ))}
            {!liste.length ? <p>Aucun produit pour ce choix.</p> : null}
          </div>
          <p className="rc-note">Ventes lues dans les commandes payées (devis compris quand le produit est connu). Le stock est celui de Gestion › Stock : il est juste si les quantités y sont à jour. Le stock est montré pour tous les produits qui ont un stock dans Gestion, sauf les verres (stock non suivi). Les commandes sur devis sont comptées par la pièce retirée du stock.</p>
        </>
      ) : null}
    </div>
  );
}
