"use client";

// =============================================================================
// 🚀 FABRICATION PRIORITAIRE AU PANIER (02/12/2026) — reprise à l'identique de la maquette validée
// (https://claude.ai/artifact/Nsr5YT2H2AGKdAvzpUTtJp, v23). Option payante JAMAIS cochée d'office
// (art. L121-17 du Code de la consommation). Du lundi au dimanche 18 h : « Fabrication prioritaire » 9,90 € ;
// du samedi au dimanche 18 h : les deux options, le client choisit (ou aucune). Chaque option suit son
// interrupteur de Gestion › Réglages, et les règles d'une option ne parlent pas d'une option éteinte.
// Rien pendant le mode vacances, rien pour un retrait en main propre (pas de dépôt chez un transporteur).
// Le serveur (api/checkout) revérifie tout : disponibilité, prix, date.
// =============================================================================
import { useEffect, useState } from "react";
import { PRIO, optionsDisponibles, jourDepot, jourTexte } from "@/lib/prioritaire";
import { numJour, ajouterOuvres } from "@/lib/delaiCommande";
import { formatEuro } from "@/lib/format";

const LIV = "🚚 Cette option concerne la fabrication et le dépôt du colis. Le délai d'acheminement du transporteur s'ajoute ensuite : il vous est indiqué au choix du mode de livraison. Vos droits en cas de retard de livraison restent entiers.";

/** Options proposées maintenant : [] tant que la config n'est pas lue. */
export function usePrioritaire() {
  const [cfg, setCfg] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let ok = true;
    fetch("/api/shipping-config").then((r) => r.json()).then((d) => { if (ok) setCfg(d || {}); }).catch(() => {});
    const t = setInterval(() => setNow(Date.now()), 60000); // 18 h, minuit, week-end : la date suit l'heure
    return () => { ok = false; clearInterval(t); };
  }, []);
  if (!cfg || cfg.vacation) return { options: [], now, reglage: null };
  return { options: optionsDisponibles({ prioritaire: cfg.prioritaire }, now), now, reglage: cfg.prioritaire || {} };
}

export default function PrioritaireChoix({ value, onChange, desactive = false }) {
  const { options, now, reglage } = usePrioritaire();
  const dispo = desactive ? [] : options;
  // Une option qui n'est plus proposée (18 h passée, interrupteur éteint…) se décoche toute seule.
  useEffect(() => { if (value && !dispo.includes(value)) onChange(""); }, [value, dispo.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!dispo.length) return null;
  const semaineOn = reglage?.semaine !== false, weekendOn = reglage?.weekend !== false;
  const choisir = (k, coche) => onChange(coche ? k : "");
  // Date normale la plus proche (même calcul que la fiche produit : 24 h pour modifier, puis 3 à 5 jours ouvrés).
  const normale = jourTexte(ajouterOuvres(numJour(now) + 1, 3));

  return (
    <div className="pc-wrap">
      {dispo.includes("semaine") && (
        <div className={`pc-box${value === "semaine" ? " on" : ""}`}>
          {!dispo.includes("weekend") && <span className="pc-tag">Nouveau</span>}
          <label>
            <input type="checkbox" checked={value === "semaine"} onChange={(e) => choisir("semaine", e.target.checked)} />
            <span>
              <span className="pc-p">+{formatEuro(PRIO.semaine.prix)}</span>
              <span className="pc-t">🚀 {PRIO.semaine.nom}</span><br />
              <span className="pc-d">Gravée et déposée chez le transporteur <strong>au plus tard le {jourTexte(jourDepot("semaine", now))}</strong> au lieu du {normale}</span>
            </span>
          </label>
          <details className="pc-det">
            <summary>Lire les règles et les détails</summary>
            <ul>
              <li>La fabrication démarre tout de suite (fabrication immédiate) : la commande ne peut plus être modifiée.</li>
              <li><b>Heure limite de commande : 18 h.</b> Commande validée avant 18 h un jour ouvré : déposée au plus tard 2 jours ouvrés après. Validée après 18 h : on compte à partir du jour ouvré suivant.</li>
              <li>Les samedis, dimanches et jours fériés ne comptent pas. Commande passée le vendredi, jusqu&apos;à minuit : déposée le lundi.{weekendOn ? " Du samedi au dimanche 18 h, vous pouvez aussi choisir la « Prioritaire week-end » (17,90 €) pour un dépôt le lundi." : ""} Commande passée le dimanche après 18 h : on compte à partir du lundi.</li>
              <li>Exemples : commandée mardi à 10 h → déposée au plus tard jeudi. Mardi à 19 h → vendredi. Vendredi (jusqu&apos;à minuit) → lundi. Samedi → mercredi{weekendOn ? " (ou lundi avec la Prioritaire week-end)" : ""}. Dimanche après 18 h → mercredi.</li>
              <li>Si nous devons vous envoyer un aperçu à valider, les 48 h commencent à votre accord sur l&apos;aperçu.</li>
              <li>La date exacte vous est donnée avant le paiement, puis rappelée dans votre e-mail de confirmation.</li>
              <li>Vérifiez bien votre texte avant de commander : la gravure reprend exactement ce que vous avez écrit.</li>
              <li><strong>Si nous dépassons ce délai, les 9,90 € vous sont remboursés.</strong></li>
            </ul>
            <div className="pc-liv">{LIV}</div>
          </details>
        </div>
      )}
      {dispo.includes("weekend") && (
        <div className={`pc-box${value === "weekend" ? " on" : ""}`}>
          <span className="pc-tag">Week-end</span>
          <label>
            <input type="checkbox" checked={value === "weekend"} onChange={(e) => choisir("weekend", e.target.checked)} />
            <span>
              <span className="pc-p">+{formatEuro(PRIO.weekend.prix)}</span>
              <span className="pc-t">🚀 {PRIO.weekend.nom}</span><br />
              <span className="pc-d">Gravée et déposée chez le transporteur <strong>le {jourTexte(jourDepot("weekend", now))}</strong>{semaineOn ? " (au lieu du mercredi)" : ""}</span>
            </span>
          </label>
          <details className="pc-det">
            <summary>Lire les règles et les détails</summary>
            <ul>
              <li><b>Proposée du samedi au dimanche 18 h</b> (heure limite de commande : dimanche 18 h).{semaineOn ? " La Fabrication prioritaire à 9,90 € reste proposée à côté (colis déposé le mercredi) : vous choisissez." : ""}</li>
              {semaineOn && <li>Après dimanche 18 h, seule la Fabrication prioritaire à 9,90 € est proposée (colis déposé le mercredi).</li>}
              <li>La fabrication démarre tout de suite : la commande ne peut plus être modifiée.</li>
              <li>Si le lundi est férié, votre colis est déposé le jour ouvré suivant.</li>
              <li>Si un aperçu est nécessaire, nous vous l&apos;envoyons pendant le week-end. Validé le samedi ou le dimanche : colis déposé le lundi. Validé plus tard : déposé le jour ouvré qui suit votre accord.</li>
              <li>Vérifiez bien votre texte avant de commander : la gravure reprend exactement ce que vous avez écrit.</li>
              <li><strong>Si votre colis n&apos;est pas déposé à cette date, les 17,90 € vous sont remboursés.</strong></li>
            </ul>
            <div className="pc-liv">{LIV}</div>
          </details>
        </div>
      )}
    </div>
  );
}
