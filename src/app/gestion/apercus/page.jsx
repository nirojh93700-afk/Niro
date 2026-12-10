"use client";

// =============================================================================
// GESTION → COMMANDES → « APERÇUS À ENVOYER » (10/12/2026, gérant : « une page où il y a tous les aperçus à envoyer
// en même temps… photos sur les verres, les cristal… » → maquette https://claude.ai/artifact/Nk3zSePWqjMDneE5vTx21K
// → « Pousse la maquette »). Commandes en cours avec une photo ou un logo de la cliente, en 4 groupes : à envoyer,
// réponses à relire, en attente de la cliente, validés. Lecture seule : les boutons ouvrent la fiche commande sur son
// fil Aperçu (#fc-messages), AUCUN envoi d'ici. Calcul : src/lib/apercus.js. Données : /api/admin/apercus. CSS .apx-*.
// =============================================================================
import { useEffect, useState } from "react";
import Link from "next/link";
import PageHead from "@/components/admin/PageHead";
import TamponValide from "@/components/admin/TamponValide";

const GROUPES = [
  { k: "a_envoyer", t: "À envoyer", sous: "Les express et les plus pressées d'abord.", bouton: "Envoyer l'aperçu", ouvert: true },
  { k: "relire", t: "Réponses à relire", sous: "La cliente a répondu après l'aperçu.", bouton: "Lire la réponse", ouvert: true },
  { k: "attente", t: "En attente de la cliente", sous: "Aperçu parti, pas encore de réponse.", bouton: "Voir le fil", ouvert: true },
  { k: "valide", t: "Validés", sous: "Prêts à graver.", bouton: "Voir le fil", ouvert: true },
];
const ETAT = {
  relire: { c: "r", t: "La cliente a répondu après l'aperçu : à relire (validation ou modification)." },
  attente: { c: "a", t: "Aperçu envoyé, en attente de sa réponse." },
  valide: { c: "v", t: "Aperçu validé ✓" },
};
const fiche = (ref) => `/gestion/commande/${encodeURIComponent(ref)}`;

function Carte({ x, g, onValide, occupe }) {
  const e = g.k === "valide" ? null : ETAT[g.k];
  return (
    <article className="apx-card">
      <header>
        <div><b className="apx-ref">#{x.ref}</b> <span className="apx-nom">{x.nom}</span></div>
        <div className="apx-chips">
          {x.express ? <span className="apx-chip ex">⚡ Express</span> : null}
          {x.prio ? <span className="apx-chip pr">🚀 Prioritaire</span> : null}
          {x.limiteTxt ? <span className={`apx-lim ${x.urgence}`}>À expédier avant {x.limiteTxt}</span> : null}
        </div>
      </header>
      {g.k === "valide" ? <TamponValide order={x} onChange={(v) => onValide(x, v)} occupe={occupe} valideFil /> : null}
      {e ? <p className={`apx-etat ${e.c}`}>{e.t}</p> : null}
      {g.k === "relire" || g.k === "attente" ? <TamponValide order={x} onChange={(v) => onValide(x, v)} occupe={occupe} /> : null}
      {x.pieces.map((p, i) => (
        <div className="apx-piece" key={i}>
          <p className="apx-pn">{p.nom}{p.variante ? <span> · {p.variante}</span> : null}</p>
          {p.photo || p.apercu ? (
            <div className="apx-vis">
              {p.photo ? <figure><a href={p.photo} target="_blank" rel="noreferrer"><img src={p.photo} alt="" loading="lazy" /></a><figcaption>Photo de la cliente</figcaption></figure> : null}
              {p.apercu ? <figure><a href={p.apercu} target="_blank" rel="noreferrer"><img src={p.apercu} alt="" loading="lazy" /></a><figcaption>Aperçu sur l&apos;article</figcaption></figure> : null}
            </div>
          ) : <div className="apx-vide">Photo reçue par e-mail (dans le fil de la commande)</div>}
        </div>
      ))}
      <footer>
        <Link className="apx-b" href={fiche(x.ref)}>Ouvrir la commande</Link>
        <Link className={`apx-b${g.k === "a_envoyer" || g.k === "relire" ? " or" : ""}`} href={`${fiche(x.ref)}#fc-messages`}>{g.bouton}</Link>
      </footer>
    </article>
  );
}

export default function ApercusPage() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  const [occupe, setOccupe] = useState("");
  const cle = () => { try { return sessionStorage.getItem("niv-admin-key") || ""; } catch { return ""; } };
  const charger = () => {
    const k = cle();
    if (!k) { setErr("Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion."); return Promise.resolve(); }
    return fetch("/api/admin/apercus", { headers: { "x-admin-key": k }, cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d?.ok) setData(d.groupes); else setErr(d?.error || "Lecture impossible."); })
      .catch(() => setErr("Lecture impossible (réseau)."));
  };
  useEffect(() => { charger(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Poser ou retirer le grand « APERÇU VALIDÉ » sur la commande.
  const onValide = async (x, v) => {
    setOccupe(x.id);
    try {
      const r = await fetch("/api/admin/orders", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": cle() }, body: JSON.stringify({ id: x.id, action: "annotate", apercuValide: v }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d?.ok) setErr(d?.error || "Enregistrement impossible.");
      await charger();
    } finally { setOccupe(""); }
  };

  const n = (k) => (data?.[k] || []).length;
  return (
    <div className="apx">
      <PageHead
        eyebrow="Commandes"
        title="Aperçus à envoyer"
        subtitle="Toutes les commandes en cours avec une photo ou un logo de la cliente à graver. Rien ne part d'ici : « Envoyer l'aperçu » ouvre le fil Aperçu de la commande."
        kpis={data ? [
          { label: "à envoyer", value: n("a_envoyer"), tone: n("a_envoyer") ? "warn" : "good" },
          { label: "réponses à relire", value: n("relire"), tone: n("relire") ? "bad" : undefined },
          { label: "en attente de la cliente", value: n("attente") },
          { label: "validés", value: n("valide"), tone: "good" },
        ] : []}
      />
      {err ? <p className="apx-err">{err}</p> : null}
      {!data && !err ? <p className="faint">Chargement…</p> : null}
      {data ? GROUPES.map((g) => (
        <details className={`apx-grp g-${g.k}`} key={g.k} open={g.ouvert}>
          <summary><h2>{g.t} <span className="apx-n">{n(g.k)}</span></h2><p>{g.sous}</p></summary>
          {n(g.k) ? <div className="apx-grid">{data[g.k].map((x) => <Carte key={x.id} x={x} g={g} onValide={onValide} occupe={occupe === x.id} />)}</div> : <p className="faint">Rien ici.</p>}
        </details>
      )) : null}
    </div>
  );
}
