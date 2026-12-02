"use client";

// =============================================================================
// 🚀 BLOC « FABRICATION PRIORITAIRE » DE LA FICHE COMMANDE (02/12/2026) — maquette validée (carte rouge, compte à
// rebours jusqu'à la fermeture du transporteur : 18 h La Poste, 19 h Mondial Relay ; < 3 h : « dernier dépôt
// possible » ; dépassé : « EN RETARD — rembourser les X € » ; aperçu à faire valider : en pause).
// Les règles et les calculs sont dans src/lib/prioritaire.js (les mêmes que les CGV, article 5 bis).
// =============================================================================
import { useEffect, useState } from "react";
import { etatPrio, texteReste } from "@/lib/prioritaire";

const eur = (n) => `${Number(n).toFixed(2).replace(".", ",")} €`;

export default function PrioBloc({ o, onApercu, onRembourser, busy = false }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  const e = etatPrio(o, now);
  if (!e) return null;
  const titre = e.type === "weekend" ? "🚀 PRIORITAIRE WEEK-END" : "🚀 PRIORITAIRE";
  const quand = `${e.jourTexte} à ${e.transporteur.ferme} h`;
  const ap = o.prioritaire?.apercu || {};
  let ligne;
  if (e.etat === "parti") ligne = e.aTemps ? `Déposée à temps (limite : ${quand}).` : `Déposée après la limite (${quand}).`;
  else if (e.etat === "annulee") ligne = "Commande annulée ou remboursée.";
  else if (e.etat === "apercu") ligne = `⏸ En pause : aperçu à faire valider par le client${e.type === "weekend" ? " (à envoyer ce week-end)" : ""}. La date repart de son accord.`;
  else if (e.etat === "retard") ligne = `⚠ EN RETARD — la limite était ${quand} (${e.transporteur.nom}).`;
  else ligne = `${e.etat === "dernier" ? "⚠ Dernier dépôt possible — " : ""}À déposer avant ${quand} (fermeture ${e.transporteur.nom}) · reste ${texteReste(e.reste)}`;
  const aRembourser = (e.etat === "retard" || (e.etat === "parti" && !e.aTemps)) && !e.rembourse;

  return (
    <div className={`fc-prio ${e.etat}`}>
      <div className="fc-prio-t">{titre} <span>· payée {eur(e.prix)}</span></div>
      <div className="fc-prio-l">{ligne}</div>
      {e.rembourse ? <div className="fc-prio-s">Option remboursée ({eur(e.prix)}).</div> : null}
      {ap.valideLe ? <div className="fc-prio-s">Aperçu validé le {new Date(ap.valideLe).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} : nouvelle date calculée.</div> : null}
      <div className="fc-prio-b">
        {aRembourser ? <button type="button" className="fc-btn sm danger" disabled={busy} onClick={() => onRembourser(e.prix)}>Rembourser les {eur(e.prix)}…</button> : null}
        {!["parti", "annulee"].includes(e.etat) ? (
          ap.attendu && !ap.valideLe
            ? <><button type="button" className="fc-btn sm" disabled={busy} onClick={() => onApercu("valide")}>✓ Le client a validé l&apos;aperçu</button><button type="button" className="fc-btn sm" disabled={busy} onClick={() => onApercu("aucun")}>Annuler la pause</button></>
            : !ap.attendu ? <button type="button" className="fc-btn sm" disabled={busy} onClick={() => onApercu("attendu")}>🖼 Un aperçu est à faire valider (mettre en pause)</button> : null
        ) : null}
      </div>
    </div>
  );
}
