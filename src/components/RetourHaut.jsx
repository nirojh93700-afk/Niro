"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Bouton « revenir en haut » (maquette « animations du site », mise en ligne le 10/12/2026).
// Rond, en bas à droite, AU-DESSUS du bouton « La boutique ».
//  · ordinateur : visible dès qu'on est descendu de 700 px ;
//  · téléphone / tactile : visible seulement quand on REMONTE la page, et s'efface au bout de 3 s ;
//  · jamais quand la fenêtre « Une question ? » ou la fenêtre « Nouveauté » est ouverte (elles occupent ce coin).
// Absent des pages où « La boutique » est absent : Gestion, fiches produit (aperçu de gravure flottant en bas à
// droite), devis, réponses aux e-mails.
const CACHE_SUR = ["/gestion", "/produit", "/document", "/reponse", "/repondre", "/suivi"];
const SEUIL = 700;
const DUREE = 3000;

export default function RetourHaut() {
  const pathname = usePathname();
  const masque = pathname && CACHE_SUR.some((p) => pathname.startsWith(p));
  const [on, setOn] = useState(false);

  // Hauteur de l'en-tête collant, mesurée en continu (--hdr-site sur <html>) : les rayons visés depuis le menu
  // déroulant s'arrêtent juste dessous (univers-site.css, .mx .ur). Avant la mesure : valeurs par défaut du CSS.
  useEffect(() => {
    const h = document.querySelector(".header");
    if (!h) return undefined;
    const maj = () => document.documentElement.style.setProperty("--hdr-site", `${h.offsetHeight}px`);
    maj();
    const ro = "ResizeObserver" in window ? new ResizeObserver(maj) : null;
    if (ro) ro.observe(h);
    window.addEventListener("resize", maj);
    return () => { if (ro) ro.disconnect(); window.removeEventListener("resize", maj); };
  }, []);

  useEffect(() => {
    if (masque) return undefined;
    const tactile = window.matchMedia("(max-width: 1100px), (pointer: coarse)");
    let yAvant = window.scrollY;
    let t = null;
    const gene = () => document.documentElement.classList.contains("flot-garde") || Boolean(document.querySelector("[data-nouveaute-ouverte]"));
    const voir = () => {
      const y = window.scrollY;
      const monte = y < yAvant - 4, descend = y > yAvant + 4;
      if (y < SEUIL || gene()) { clearTimeout(t); setOn(false); }
      else if (!tactile.matches) setOn(true);
      else if (monte) { setOn(true); clearTimeout(t); t = setTimeout(() => setOn(false), DUREE); }
      else if (descend) { clearTimeout(t); setOn(false); }
      yAvant = y;
    };
    window.addEventListener("scroll", voir, { passive: true });
    voir();
    return () => { window.removeEventListener("scroll", voir); clearTimeout(t); };
  }, [masque, pathname]);

  if (masque) return null;
  const monter = () => {
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calme ? "auto" : "smooth" });
  };
  return (
    <button type="button" className={`btt${on ? " on" : ""}`} aria-label="Revenir en haut de la page" tabIndex={on ? 0 : -1} aria-hidden={!on} onClick={monter}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5" /><path d="M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
