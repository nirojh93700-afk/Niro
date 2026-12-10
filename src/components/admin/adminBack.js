"use client";

import { useEffect } from "react";

// =============================================================================
// BOUTON « RETOUR » DE LA BARRE DU HAUT (téléphone).
//
// Problème réglé (demande du gérant, 19/09/2026) : « quand je suis en train de
// lire les mails, je peux pas retourner en arrière, j'ai pas de bouton retour ».
// Quand une page ouvre quelque chose PAR-DESSUS elle-même (un e-mail, une fiche,
// un fil), elle le déclare ici ; la barre du haut remplace alors le ☰ par une
// flèche ‹ qui referme cet écran. Sur ordinateur, rien ne change visuellement.
//
// Usage dans une page : useAdminBack(!!ouvert, "Boîte mail", () => setOuvert(null));
// =============================================================================

let courant = null;
const abonnes = new Set();

function prevenir() { abonnes.forEach((cb) => { try { cb(); } catch { /* ignore */ } }); }

export function lireAdminBack() { return courant; }

export function sAbonnerAdminBack(cb) {
  abonnes.add(cb);
  return () => abonnes.delete(cb);
}

/**
 * Déclare un retour « dans la page ».
 * @param {boolean} actif   vrai quand l'écran par-dessus est ouvert
 * @param {string}  label   d'où l'on revient (affiché en petit sous le titre)
 * @param {Function} fn     appelée quand on touche la flèche
 */
export function useAdminBack(actif, label, fn) {
  useEffect(() => {
    if (!actif || typeof fn !== "function") return undefined;
    const entree = { label: label || "", fn };
    courant = entree;
    prevenir();
    return () => {
      // On ne libère que SA propre entrée (une autre page a pu prendre la main).
      if (courant === entree) { courant = null; prevenir(); }
    };
  }, [actif, label, fn]);
}

// =============================================================================
// « PRÉCÉDENT » COMME DANS UN NAVIGATEUR (10/12/2026, gérant : « pour toutes les pages, un par un en arrière »).
// L'appli Gestion s'ouvre souvent dans une fenêtre sans barre de navigation : il faut SES boutons précédent / suivant.
// On retient la suite des écrans ouverts dans cet onglet (sessionStorage) pour savoir s'il y a un écran d'avant.
// S'il n'y en a pas (écran ouvert directement, nouvel onglet), le bouton retombe sur l'écran parent.
// =============================================================================
const CLE_PILE = "niv-nav-pile";
let pile = null;
function lirePile() {
  if (pile) return pile;
  try { const v = JSON.parse(sessionStorage.getItem(CLE_PILE) || "[]"); pile = Array.isArray(v) ? v : []; } catch { pile = []; }
  return pile;
}
function garderPile() { try { sessionStorage.setItem(CLE_PILE, JSON.stringify(pile)); } catch { /* la mémoire suffit */ } }

/** Appelé par AdminShell à chaque changement d'écran. */
export function noterEcran(adresse) {
  const p = lirePile();
  if (!adresse || p[p.length - 1] === adresse) return;
  if (p.length >= 2 && p[p.length - 2] === adresse) p.pop(); // retour à l'écran d'avant
  else p.push(adresse);
  if (p.length > 60) p.splice(0, p.length - 60);
  garderPile();
  prevenir();
}

export function peutRevenir() {
  if (typeof window === "undefined") return false;
  return lirePile().length > 1 && window.history.length > 1;
}

/** Écran précédent s'il existe, sinon `secours` (l'écran parent). */
export function revenir(router, secours) {
  if (peutRevenir()) window.history.back();
  else if (secours) router.push(secours);
}

// =============================================================================
// MOT DE PASSE DE GESTION DANS UN NOUVEL ONGLET / UNE NOUVELLE FENÊTRE (10/12/2026, gérant : « est-ce que je peux
// ouvrir plusieurs pages… j'ouvre une autre fenêtre »). La clé vit dans sessionStorage : un nouvel onglet ne l'a pas
// et redemandait le mot de passe. Un onglet de Gestion déjà ouvert la lui passe (même navigateur, même site,
// rien n'est écrit sur le disque). Aucun autre onglet ouvert → on demande le mot de passe, comme avant.
// =============================================================================
const CANAL = "niv-gestion-cle";

/** Répond aux nouveaux onglets tant que celui-ci a la clé. À appeler une fois (AdminShell). */
export function partagerCle() {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const c = new BroadcastChannel(CANAL);
  c.onmessage = (e) => {
    if (e.data?.t !== "demande") return;
    let k = "";
    try { k = sessionStorage.getItem("niv-admin-key") || ""; } catch { k = ""; }
    if (k) c.postMessage({ t: "cle", k });
  };
  return () => c.close();
}

/** Demande la clé aux autres onglets ; résout vrai si elle est arrivée (300 ms au plus). */
export function demanderCle() {
  return new Promise((resolve) => {
    try { if (sessionStorage.getItem("niv-admin-key")) { resolve(true); return; } } catch { resolve(false); return; }
    if (typeof BroadcastChannel === "undefined") { resolve(false); return; }
    const c = new BroadcastChannel(CANAL);
    const fin = (ok) => { try { c.close(); } catch { /* ignore */ } resolve(ok); };
    const t = setTimeout(() => fin(false), 300);
    c.onmessage = (e) => {
      if (e.data?.t !== "cle" || !e.data.k) return;
      clearTimeout(t);
      try { sessionStorage.setItem("niv-admin-key", e.data.k); } catch { /* ignore */ }
      fin(true);
    };
    c.postMessage({ t: "demande" });
  });
}
