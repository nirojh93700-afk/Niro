"use client";
// =============================================================================
// RECHERCHE DE GESTION → L'ÉCRAN D'ARRIVÉE (10/12/2026, gérant : « quand je fais des recherches, ça fonctionne pas,
// ça ouvre pas des fois »). Avant : un résultat « produit » ou « devis » ouvrait la liste entière sans rien montrer,
// et un résultat ouvert alors qu'on était DÉJÀ sur l'écran ne faisait rien (l'écran ne relisait pas l'adresse).
// Ici, le mot cherché est transmis à l'écran d'arrivée, qu'il soit déjà ouvert ou non.
// =============================================================================
import { useEffect } from "react";

let enAttente = null; // { chemin, q, at }

/** Appelé par la recherche juste avant d'ouvrir l'écran `chemin`. */
export function poserRecherche(chemin, q) {
  if (typeof window === "undefined" || !q) return;
  enAttente = { chemin, q, at: Date.now() };
  window.dispatchEvent(new CustomEvent("niv-recherche", { detail: enAttente }));
}

/** À mettre dans l'écran : `appliquer(mot)` est appelé à l'arrivée (recherche, ou ?q= dans l'adresse) et à chaque nouvelle recherche. */
export function useRechercheRecue(chemins, appliquer) {
  useEffect(() => {
    const ok = (c) => chemins.includes(String(c || "").replace(/\/+$/, ""));
    if (enAttente && ok(enAttente.chemin) && Date.now() - enAttente.at < 8000) { appliquer(enAttente.q); enAttente = null; }
    else {
      try { const q = new URLSearchParams(window.location.search).get("q"); if (q && ok(window.location.pathname)) appliquer(q); } catch { /* ignore */ }
    }
    const recu = (e) => { if (e.detail && ok(e.detail.chemin)) { appliquer(e.detail.q); enAttente = null; } };
    window.addEventListener("niv-recherche", recu);
    return () => window.removeEventListener("niv-recherche", recu);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
