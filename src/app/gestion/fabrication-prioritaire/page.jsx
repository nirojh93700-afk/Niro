"use client";

// =============================================================================
// GESTION → RÉGLAGES → FABRICATION PRIORITAIRE (02/12/2026, gérant : « après Noël, si j'ai envie de retirer une des
// deux options… je l'active pendant les fêtes, les congés, quand j'ai envie »). Deux interrupteurs séparés :
// éteint = l'option disparaît du site (panier, fiches produits) et les règles de l'autre option n'en parlent plus.
// Les commandes déjà payées gardent leur engagement. Chaque changement est noté dans le Journal d'activité.
// Réglage : /api/admin/settings {prioritaire:{semaine, weekend}}. Calculs : src/lib/prioritaire.js.
// =============================================================================
import { useEffect, useState } from "react";
import Link from "next/link";
import PageHead from "@/components/admin/PageHead";
import { PRIO } from "@/lib/prioritaire";

const eur = (n) => `${Number(n).toFixed(2).replace(".", ",")} €`;
const LIGNES = [
  ["semaine", `🚀 ${PRIO.semaine.nom} — ${eur(PRIO.semaine.prix)}`, "Allumée : proposée au panier et annoncée sur les fiches produits. Heure limite 18 h, dépôt 2 jours ouvrés après (vendredi → lundi)."],
  ["weekend", `🚀 ${PRIO.weekend.nom} — ${eur(PRIO.weekend.prix)}`, "Allumée : proposée du samedi au dimanche 18 h, dépôt le lundi. Si un aperçu est nécessaire, tu l'envoies pendant le week-end."],
];

export default function PrioritairePage() {
  const [r, setR] = useState(null);
  const [msg, setMsg] = useState("");
  const key = () => (typeof window !== "undefined" ? sessionStorage.getItem("niv-admin-key") || "" : "");
  useEffect(() => {
    fetch("/api/admin/settings", { headers: { "x-admin-key": key() }, cache: "no-store" })
      .then((x) => x.json()).then((j) => setR(j?.settings?.prioritaire || { semaine: true, weekend: true }))
      .catch(() => setMsg("Lecture impossible. Recharge la page."));
  }, []);
  const changer = async (k, v) => {
    const avant = r;
    const n = { ...r, [k]: v };
    setR(n); setMsg("");
    try {
      const x = await fetch("/api/admin/settings", { method: "POST", headers: { "x-admin-key": key(), "content-type": "application/json" }, body: JSON.stringify({ prioritaire: n }) });
      if (!x.ok) throw new Error();
      setMsg(v ? "Allumée : visible sur le site d'ici une minute." : "Éteinte : retirée du site d'ici une minute. Les commandes déjà payées gardent leur date.");
    } catch { setR(avant); setMsg("Le changement n'a pas été enregistré. Réessaie."); }
  };
  return (
    <main className="container" style={{ maxWidth: 760, margin: "24px auto", padding: 16 }}>
      <PageHead eyebrow="Réglages" title="Fabrication prioritaire" subtitle="Tu allumes ou tu éteins chaque option quand tu veux (fêtes, congés…). Les prix et les règles sont ceux des CGV, article 5 bis." />
      {msg && <p className="fp-msg">{msg}</p>}
      {!r ? <p>Chargement…</p> : (
        <div className="fp-box">
          {LIGNES.map(([k, titre, txt]) => (
            <label key={k} className="fp-sw">
              <input type="checkbox" checked={r[k] !== false} onChange={(e) => changer(k, e.target.checked)} />
              <span className="fp-sw-b" aria-hidden="true" />
              <span><b>{titre}</b><small>{r[k] !== false ? "Allumée. " : "Éteinte : rien sur le site. "}{txt}</small></span>
            </label>
          ))}
        </div>
      )}
      <p className="fp-note">Les commandes prioritaires apparaissent en rouge, en tête de la file (<Link href="/gestion/commandes">Commandes</Link>), avec le compte à rebours jusqu'à la fermeture : 18 h La Poste, 19 h Mondial Relay. Changements notés dans le <Link href="/gestion/journal">Journal d'activité</Link>.</p>
    </main>
  );
}
