"use client";
// =============================================================================
// GARDE-RÉSEAU DE GESTION (10/12/2026, gérant : « pourquoi admin est au ralenti, ça prend trop de temps »).
// Mesuré sur le site : l'accueil de Gestion demandait 3 fois le matériel, 2 fois les produits, 3 fois les
// fichiers de gravure… Le serveur n'a que 2 machines : chaque demande en double ralentit les autres.
// Ici, deux LECTURES identiques lancées en même temps n'en font plus qu'une (chacune reçoit sa copie de la
// réponse). Une ÉCRITURE (POST, DELETE…) n'est jamais regroupée, vide la liste, et marque la mémoire des écrans
// comme périmée pour que la lecture suivante revienne du serveur.
// Installé une seule fois par AdminShell, AVANT l'affichage des écrans.
// =============================================================================
import { marquerPerime } from "@/components/admin/adminCache";

// Écritures de fond qui ne changent rien à ce que les écrans affichent.
const SANS_EFFET = ["/api/admin/inbox-sync", "/api/admin/appareils"];

export function installerGardeReseau() {
  if (typeof window === "undefined" || window.__nivGardeReseau) return;
  window.__nivGardeReseau = true;
  const orig = window.fetch.bind(window);
  const enVol = new Map(); // adresse → promesse de réponse
  window.fetch = (input, init) => {
    let chemin = "";
    let cle = "";
    try {
      const u = new URL(typeof input === "string" ? input : input?.url || "", window.location.origin);
      if (u.origin === window.location.origin && u.pathname.startsWith("/api/admin/")) { chemin = u.pathname; cle = u.pathname + u.search; }
    } catch { /* adresse illisible : appel normal */ }
    if (!chemin) return orig(input, init);
    const methode = String(init?.method || (typeof input !== "string" && input?.method) || "GET").toUpperCase();
    if (methode !== "GET") {
      if (SANS_EFFET.includes(chemin)) return orig(input, init);
      enVol.clear();
      marquerPerime();
      const p = orig(input, init);
      // À la fin aussi : une lecture partie pendant l'écriture a pu ramener l'ancienne version.
      p.then(() => { enVol.clear(); marquerPerime(); }, () => {});
      return p;
    }
    if (init?.signal || init?.body) return orig(input, init); // appel annulable : laissé tel quel
    const deja = enVol.get(cle);
    if (deja) return deja.then((r) => r.clone());
    const p = orig(input, init);
    enVol.set(cle, p);
    const fini = () => { if (enVol.get(cle) === p) enVol.delete(cle); };
    p.then(fini, fini);
    return p.then((r) => r.clone());
  };
}
