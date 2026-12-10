"use client";
// GRAND « APERÇU VALIDÉ » (10/12/2026, gérant : « pour chaque produit validé tu mets un grand validé pour que je
// vois »). Lu sur la commande : `order.apercuValide = { at, par: "cliente" | "gerant" }`, posé quand la cliente clique
// « Je valide » sur sa page de suivi, ou par le gérant (bouton « Marquer l'aperçu validé », action annotate
// `apercuValide`). Affiché : fiche commande, file de production, page Atelier, Aperçus à envoyer, fiche papier.

const JOURS = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/Paris" });
const HEURE = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

export function apercuValide(order) {
  const v = order?.apercuValide;
  return v && typeof v === "object" && Number(v.at) > 0 ? v : null;
}

export function quandValide(v) {
  if (!v) return "";
  if (!(Number(v.at) > 0)) return v.par === "cliente" ? "par la cliente" : "";
  const d = new Date(Number(v.at));
  return `${v.par === "cliente" ? "par la cliente" : "noté par l'atelier"} le ${JOURS.format(d)} à ${HEURE.format(d).replace(":", " h ")}`;
}

// taille : "grand" (fiche commande, aperçus) ou "moyen" (cartes de la file, atelier).
// valideFil : la cliente a validé dans son fil Aperçu (ancien chemin) sans que la commande porte la date.
export default function TamponValide({ order, taille = "grand", onChange, occupe = false, valideFil = false }) {
  const v = apercuValide(order) || (valideFil ? { at: 0, par: "cliente" } : null);
  if (!v) {
    return onChange ? (
      <button type="button" className="tv-mark" disabled={occupe} onClick={() => onChange(true)}>✓ Marquer l&apos;aperçu validé</button>
    ) : null;
  }
  return (
    <div className={`tv tv-${taille}`} role="status">
      <span className="tv-coche" aria-hidden="true">✓</span>
      <span className="tv-txt"><b>APERÇU VALIDÉ</b><small>{quandValide(v)}</small></span>
      {onChange && Number(v.at) > 0 ? <button type="button" className="tv-annule" disabled={occupe} onClick={() => onChange(false)}>Retirer</button> : null}
    </div>
  );
}
