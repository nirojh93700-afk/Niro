"use client";

// =============================================================================
// DATES SUR LA FICHE PRODUIT (02/12/2026, maquette validée https://claude.ai/artifact/3MNgA8gywJaFAW4DA1KY8a v10 :
// « le plus discret possible »). Deux petites lignes grises sous « Ajouter au panier » :
//  📦 délai normal (le client garde 24 h pour modifier → départ le lendemain, puis 3 à 5 jours ouvrés, comme delaiCommande.js) ;
//  🚀 l'option prioritaire proposée en ce moment (interrupteurs de Gestion, heure de Paris, src/lib/prioritaire.js).
// Rien pendant le mode vacances (l'encadré vacances annonce déjà le délai).
// =============================================================================
import { usePrioritaire } from "@/components/PrioritaireChoix";
import { numJour, ajouterOuvres } from "@/lib/delaiCommande";
import { PRIO, jourDepot, jourTexte } from "@/lib/prioritaire";
import { formatEuro } from "@/lib/format";

export default function DatesExpedition() {
  const { options, now, reglage } = usePrioritaire();
  if (!reglage) return null; // config pas encore lue, ou mode vacances
  const depart = numJour(now) + 1;
  const semaine = options.includes("semaine"), weekend = options.includes("weekend");
  const dS = jourTexte(jourDepot("semaine", now)), dW = jourTexte(jourDepot("weekend", now));
  return (
    <div className="dx-dates">
      <div className="dx-l"><span className="dx-i" aria-hidden="true">📦</span><span>Expédiée entre le <b>{jourTexte(ajouterOuvres(depart, 3))}</b> et le <b>{jourTexte(ajouterOuvres(depart, 5))}</b></span></div>
      {semaine || weekend ? (
        <div className="dx-l"><span className="dx-i" aria-hidden="true">🚀</span><span>
          {weekend
            ? <>Pressé ? Déposée <b className="dx-r">le {dW}</b> avec la Prioritaire week-end (+{formatEuro(PRIO.weekend.prix)}){semaine ? <>, ou <b className="dx-r">au plus tard le {dS}</b> avec la Fabrication prioritaire (+{formatEuro(PRIO.semaine.prix)})</> : null}</>
            : <>Pressé ? Avec la Fabrication prioritaire (+{formatEuro(PRIO.semaine.prix)}) : <b className="dx-r">déposée au plus tard le {dS}</b></>}
        </span></div>
      ) : null}
    </div>
  );
}
