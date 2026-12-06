"use client";

// =============================================================================
// GESTION → COMMANDES → « 🚀 PRIORITAIRES » (06/12/2026, gérant : « dans les commandes, fais-moi une catégorie où il y a
// les commandes prioritaires, le paiement 9,90 des trucs urgents » → « Applique »).
// Toutes les commandes où le client a payé la fabrication prioritaire (9,90 € semaine / 17,90 € week-end) :
// à faire d'abord (la plus urgente en tête, date de dépôt promise, temps qui reste), puis celles déjà parties
// (à temps ou non), puis annulées. Lecture seule : les boutons (aperçu en pause, rembourser) restent sur la fiche.
// Calculs : src/lib/prioritaire.js (etatPrio, les mêmes que la fiche commande et les CGV 5 bis). CSS .pr-* (globals.css).
// =============================================================================
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { etatPrio, texteReste } from "@/lib/prioritaire";
import { hrefFiche, refDe } from "@/lib/fileCommandes";
import { nomAffiche } from "@/lib/nomLivraison";

const eur = (n) => `${Number(n).toFixed(2).replace(".", ",")} €`;
const STATUT = { a_preparer: "À préparer", en_gravure: "En gravure", expediee: "Expédiée", livree: "Livrée", remise_main_propre: "Remise en main propre", annulee: "Annulée", remboursee: "Remboursée" };
const ORDRE = { retard: 0, dernier: 1, ok: 2, apercu: 3 };

function ligneEtat(e) {
  const quand = `${e.jourTexte} à ${e.transporteur.ferme} h`;
  if (e.etat === "parti") return e.aTemps ? `✓ Déposée à temps (limite : ${quand})` : `⚠ Déposée après la limite (${quand})`;
  if (e.etat === "annulee") return "Commande annulée ou remboursée";
  if (e.etat === "apercu") return "⏸ En pause : aperçu à faire valider par le client (la date repart de son accord)";
  if (e.etat === "retard") return `⚠ EN RETARD — la limite était ${quand} (${e.transporteur.nom})`;
  return `${e.etat === "dernier" ? "⚠ Dernier dépôt possible — " : ""}À déposer avant ${quand} (${e.transporteur.nom}) · reste ${texteReste(e.reste)}`;
}

function Carte({ o, e }) {
  const articles = (o.items || []).filter((i) => !/fabrication prioritaire/i.test(i.name || ""));
  return (
    <Link href={hrefFiche(o)} className={`pr-card ${e.etat}`}>
      <div className="pr-top">
        <b>#{refDe(o)}</b>
        <span className="pr-nom">{nomAffiche(o) || o.customerName || "Client"}</span>
        <span className="pr-type">{e.type === "weekend" ? "🚀 Week-end" : "🚀 Semaine"} · {eur(e.prix)}</span>
      </div>
      <div className="pr-etat">{ligneEtat(e)}</div>
      <div className="pr-art">{articles.map((i) => `${i.quantity > 1 ? i.quantity + "× " : ""}${i.name}`).join(" + ") || "—"}</div>
      <div className="pr-pied">
        <span>{STATUT[o.status] || "À préparer"}</span>
        {e.rembourse ? <span>Option remboursée</span> : null}
        <span className="pr-ouvrir">Ouvrir la fiche ›</span>
      </div>
    </Link>
  );
}

export default function PrioritairesPage() {
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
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
    const tous = (orders || []).filter((o) => o && !o.test && !o.rattacheA?.id && o.prioritaire)
      .map((o) => ({ o, e: etatPrio(o, now) })).filter((x) => x.e);
    const afaire = tous.filter((x) => !["parti", "annulee"].includes(x.e.etat))
      .sort((a, b) => (ORDRE[a.e.etat] ?? 9) - (ORDRE[b.e.etat] ?? 9) || a.e.limite - b.e.limite);
    const parties = tous.filter((x) => x.e.etat === "parti").sort((a, b) => b.e.limite - a.e.limite);
    const annulees = tous.filter((x) => x.e.etat === "annulee");
    return { afaire, parties, annulees, total: tous.length, retard: afaire.filter((x) => x.e.etat === "retard").length, aTemps: parties.filter((x) => x.e.aTemps).length };
  }, [orders, now]);

  return (
    <div className="container" style={{ padding: "28px 16px 60px", maxWidth: 1060 }}>
      <div className="pr">
        <div className="pr-head">
          <h1>🚀 Commandes prioritaires</h1>
          <p>Les commandes où le client a payé la fabrication prioritaire (9,90 € en semaine, 17,90 € le week-end). La plus urgente en haut.</p>
        </div>
        {err ? <div className="notice">{err}</div> : null}
        {!orders && !err ? <p className="pr-vide">Chargement…</p> : null}
        {orders ? (
          <>
            <div className="pr-kpis">
              <div className={r.afaire.length ? "rouge" : ""}><small>À faire</small><b>{r.afaire.length}</b></div>
              <div className={r.retard ? "rouge" : ""}><small>En retard</small><b>{r.retard}</b></div>
              <div><small>Parties à temps</small><b>{r.aTemps} / {r.parties.length}</b></div>
            </div>

            <h2 className="pr-h2">À faire ({r.afaire.length})</h2>
            {r.afaire.length ? <div className="pr-liste">{r.afaire.map(({ o, e }) => <Carte key={o.id} o={o} e={e} />)}</div>
              : <p className="pr-vide">Aucune commande prioritaire à faire.</p>}

            <h2 className="pr-h2">Déjà parties ({r.parties.length})</h2>
            {r.parties.length ? <div className="pr-liste">{r.parties.map(({ o, e }) => <Carte key={o.id} o={o} e={e} />)}</div>
              : <p className="pr-vide">Aucune pour l&apos;instant.</p>}

            {r.annulees.length ? (
              <>
                <h2 className="pr-h2">Annulées ({r.annulees.length})</h2>
                <div className="pr-liste">{r.annulees.map(({ o, e }) => <Carte key={o.id} o={o} e={e} />)}</div>
              </>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
