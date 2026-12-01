"use client";

// Gestion → Commandes → « Verres à graver » (01/12/2026, gérant : « dans admin, il faut que je voie combien il y a
// de commandes par verre » ; maquette https://claude.ai/artifact/6hYSAKJT7Ph4SUCzerrKnU, « OK ça tu peux le faire »).
// Combien de verres graver, type par type, et les commandes de chaque type du plus urgent au moins urgent.
// Calcul : src/lib/verresAGraver.js (sur /api/admin/orders, lecture seule). CSS .vg-* (fin de globals.css).
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { verresAGraver } from "@/lib/verresAGraver";

const PHOTO = {
  whisky: "/produits/verre_a_whisky_grave_ambiance.jpg",
  vin: "/produits/verre_vin_geniet.jpg",
  tumbler: "/produits/verre_tumbler_37_ex_maries.jpg",
  carafe: "/produits/carafe_ambiance.jpg",
  "flûte": "/produits/flute_ambiance.jpg",
  cocktail: "/produits/verre_a_cocktail_ambiance.jpg",
};
const STATUT = { a_preparer: "À préparer", en_gravure: "En gravure" };

export default function VerresAGraverPage() {
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState("");
  const [filtre, setFiltre] = useState("tout");
  const [ouverts, setOuverts] = useState(null);

  useEffect(() => {
    let k = "";
    try { k = sessionStorage.getItem("niv-admin-key") || ""; } catch { /* navigation privée */ }
    if (!k) { setErr("Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion."); return; }
    fetch("/api/admin/orders", { headers: { "x-admin-key": k }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status === 401 ? "Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion." : "Commandes illisibles pour le moment."))))
      .then((d) => setOrders(Array.isArray(d?.orders) ? d.orders : []))
      .catch((e) => setErr(e.message || "Commandes illisibles pour le moment."));
  }, []);

  const r = useMemo(() => {
    const tout = verresAGraver(orders || []);
    if (filtre === "tout") return tout;
    const groupes = tout.groupes
      .map((g) => { const cmd = g.cmd.filter((c) => c.statut === filtre); return { ...g, cmd, verres: cmd.reduce((s, c) => s + c.qte, 0) }; })
      .filter((g) => g.cmd.length);
    const toutes = groupes.flatMap((g) => g.cmd);
    return {
      groupes,
      pieces: groupes.reduce((s, g) => s + g.verres, 0),
      commandes: new Set(toutes.map((c) => c.ref || c.id)).size,
      plusUrgent: [...toutes].sort((a, b) => a.limiteN - b.limiteN)[0] || null,
    };
  }, [orders, filtre]);

  // Le premier type (le plus nombreux) est ouvert au départ, comme dans la maquette.
  const ouv = ouverts || new Set(r.groupes[0] ? [r.groupes[0].type] : []);
  const basculer = (t) => { const s = new Set(ouv); s.has(t) ? s.delete(t) : s.add(t); setOuverts(s); };

  return (
    <div className="container" style={{ padding: "28px 16px 60px", maxWidth: 1060 }}>
      <div className="vg">
        <div className="vg-head">
          <h1>Verres à graver</h1>
          <p>Combien de verres il faut graver, type par type, dans les commandes à préparer et en gravure. Un lot de 4 compte 4 verres ; les commandes sur devis sont lues ligne par ligne.</p>
        </div>
        {err ? <div className="notice">{err}</div> : null}
        {!orders && !err ? <p>Chargement…</p> : null}
        {orders ? (
          <>
            <div className="vg-kpis">
              <div className="vg-kpi"><span>Pièces à graver</span><b>{r.pieces}</b></div>
              <div className="vg-kpi"><span>Commandes</span><b>{r.commandes}</b></div>
              <div className="vg-kpi"><span>Types de verre</span><b>{r.groupes.length}</b></div>
              <div className="vg-kpi"><span>Le plus urgent</span><b>{r.plusUrgent?.limite || "—"}</b></div>
            </div>
            <div className="vg-seg" role="tablist">
              {[["tout", "Tout"], ["a_preparer", "À préparer"], ["en_gravure", "En gravure"]].map(([k, t]) => (
                <button key={k} type="button" className={filtre === k ? "on" : ""} onClick={() => setFiltre(k)}>{t}</button>
              ))}
            </div>
            <div className="vg-list">
              {!r.groupes.length ? <div className="vg-vide">Aucun verre à graver pour ce choix.</div> : null}
              {r.groupes.map((g) => {
                const open = ouv.has(g.type);
                return (
                  <section key={g.type} className={`vg-type${open ? " open" : ""}`}>
                    <button type="button" aria-expanded={open} onClick={() => basculer(g.type)}>
                      {PHOTO[g.famille] ? <img className="vg-ph" src={PHOTO[g.famille]} alt="" loading="lazy" /> : <span className="vg-ph" />}
                      <span className="vg-tn"><b>{g.type}</b><small>{g.cmd.length} commande{g.cmd.length > 1 ? "s" : ""}</small></span>
                      <span className="vg-n">{g.verres}<i>{g.verres > 1 ? (g.famille === "carafe" ? "carafes" : "verres") : g.famille === "carafe" ? "carafe" : "verre"}</i></span>
                      <svg className="vg-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
                    </button>
                    <div className="vg-rows">
                      <div className="vg-row vg-rowh"><span>À expédier le</span><span>Commande</span><span>Client · ce qu&apos;il faut graver</span><span style={{ textAlign: "right" }}>Verres</span><span style={{ textAlign: "right" }}>Statut</span></div>
                      {g.cmd.map((c) => {
                        const urg = c.reste !== null && c.reste <= 2;
                        return (
                          <div key={c.ref || c.id} className="vg-row">
                            <span className={`vg-lim${urg ? " urg" : ""}`}>{c.limite}{urg ? (c.reste <= 0 ? " · dernier jour" : ` · encore ${c.reste} j`) : ""}</span>
                            <Link className="r" href={`/gestion/commande/${encodeURIComponent(c.ref)}`}>#{c.ref}</Link>
                            <span className="vg-cl"><b>{c.client}</b><small>{c.quoi.join(" · ")}</small></span>
                            <span className="vg-q">× {c.qte}</span>
                            <span className={`vg-st ${c.statut}`}>{STATUT[c.statut] || c.statut}</span>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
            <p className="vg-note">Les verres déjà expédiés, annulés ou remboursés ne sont pas comptés. Cliquer sur un type pour voir ses commandes, du plus urgent au moins urgent ; cliquer sur la référence ouvre la fiche de la commande.</p>
          </>
        ) : null}
      </div>
    </div>
  );
}
