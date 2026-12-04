"use client";

// Gestion → Stock → « Mouvements » (04/12/2026, maquette « Gestion rangée » https://claude.ai/artifact/8sgxHsP5fFawNHX6VxG3xN).
// Tout ce qui a fait bouger un stock, du plus récent au plus ancien, comme l'« historique des ajustements » de Shopify :
// les lignes « stock » du Journal d'activité (ventes, réceptions, corrections avec motif, recomptages…) + les ratés
// (Matériel › Ratés). Lecture seule ; « Rétablir » reste dans Réglages › Journal d'activité. CSS .ts-* / .mv-*.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const cle = () => { try { return sessionStorage.getItem("niv-admin-key") || ""; } catch { return ""; } };
const SOURCE = { commandes: "Commande", stock: "Correction", produits: "Correction (ancien écran)", correction: "Correction", achats: "Réception", recomptage: "Inventaire", materiel: "Matériel", "gestionnaire-stock": "Gestionnaire de stock", rates: "Raté", retablir: "Rétabli" };
const quand = (ms) => new Date(ms).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const sansAccent = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const motifDe = (label) => { const m = String(label || "").match(/ — ([^()]+?)(?: \(|$)/); return m ? m[1].trim() : ""; };

export default function Mouvements() {
  const [lignes, setLignes] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [n, setN] = useState(80);

  useEffect(() => {
    if (!cle()) { setErr("Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion."); return; }
    const h = { headers: { "x-admin-key": cle() }, cache: "no-store" };
    Promise.all([
      fetch("/api/admin/journal?n=2000", h).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status === 401 ? "Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion." : "Journal illisible pour le moment.")))),
      fetch("/api/admin/materiel", h).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([j, m]) => {
      const l = (j?.journal || []).filter((x) => /stock/i.test(x.type || "") || /stock/i.test(x.source || ""))
        .map((x) => ({ at: Number(x.at) || Date.parse(x.at) || 0, quoi: x.label || x.cible || "", stock: String(x.avant ?? "") !== "" && x.avant != null ? `${x.avant} → ${x.apres ?? "—"}` : String(x.apres ?? ""),
          motif: motifDe(x.label) || SOURCE[x.source] || x.source || "", par: x.par || "", retabli: Boolean(x.retabli) }));
      for (const r of m?.rates || []) {
        l.push({ at: Number(r.at) || 0, quoi: `Raté : ${r.name || ""}${r.variantTitle ? ` · ${r.variantTitle}` : ""}${r.ref ? ` (commande #${r.ref})` : ""}`, stock: r.avant != null ? `${r.avant} → ${r.apres}` : `−${r.qty || 1}`, motif: "Cassé ou raté", par: "gérant", retabli: Boolean(r.annule) });
      }
      l.sort((a, b) => b.at - a.at);
      setLignes(l);
    }).catch((e) => setErr(e.message || "Journal illisible pour le moment."));
  }, []);

  const liste = useMemo(() => {
    const s = sansAccent(q.trim());
    return (lignes || []).filter((x) => !s || sansAccent(`${x.quoi} ${x.motif} ${x.par}`).includes(s));
  }, [lignes, q]);

  if (err) return <div className="ts"><p className="ts-err">{err}</p></div>;
  if (!lignes) return <div className="ts"><p className="ts-sub">Chargement des mouvements…</p></div>;
  return (
    <div className="ts">
      <h1>Mouvements</h1>
      <p className="ts-sub">Tout ce qui a fait bouger un stock, du plus récent au plus ancien : vente, réception, raté, remise en stock, correction (avec son motif). Pour défaire une ligne : <Link href="/gestion/journal">Réglages › Journal d&apos;activité</Link> (« Rétablir »).</p>
      <div className="ts-chips"><input value={q} onChange={(e) => { setQ(e.target.value); setN(80); }} placeholder="Chercher une pièce, un motif, une commande…" aria-label="Chercher un mouvement" style={{ flex: "1 1 260px" }} /></div>
      <div className="ts-wrap">
        <table className="ts-tbl mv">
          <thead><tr><th>Quoi</th><th>Quand</th><th>Stock</th><th>Motif</th><th>Par</th></tr></thead>
          <tbody>
            {liste.slice(0, n).map((m, i) => (
              <tr key={i} className={m.retabli ? "mv-off" : ""}>
                <td><b>{m.quoi}</b>{m.retabli ? <small> · rétabli / annulé</small> : null}</td>
                <td data-l="Quand">{m.at ? quand(m.at) : "—"}</td>
                <td data-l="Stock">{m.stock}</td>
                <td data-l="Motif">{m.motif}</td>
                <td data-l="Par">{m.par}</td>
              </tr>
            ))}
            {!liste.length ? <tr><td colSpan={5}>Aucun mouvement.</td></tr> : null}
          </tbody>
        </table>
      </div>
      {liste.length > n ? <button type="button" className="ts-more" onClick={() => setN((x) => x + 120)}>Afficher les {liste.length - n} mouvements suivants</button> : null}
    </div>
  );
}
