"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "niv-creation-cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Charger le panier depuis le navigateur au démarrage.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setItems(JSON.parse(stored));
    } catch {
      // localStorage indisponible : on ignore.
    }
    setHydrated(true);
  }, []);

  // Sauvegarder à chaque changement.
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  // Vidage AUTOMATIQUE après une commande payée : Stripe renvoie sur une URL
  // contenant "session_id". Quelle que soit la page d'arrivée, on vide le panier.
  useEffect(() => {
    if (!hydrated) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("session_id")) {
        setItems([]);
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [hydrated]);

  // Une ligne de panier est unique par variante + personnalisation.
  const lineKey = (variantId, personalization) =>
    `${variantId}::${(personalization || "").trim()}`;

  // Empreinte courte des réglages (audit du 08/12/2026) : deux cristaux de même taille avec deux PHOTOS différentes
  // avaient le même résumé (« Photo personnalisée ») → une seule ligne × 2, la 2e photo et ses réglages perdus.
  const empreinte = (o) => { let h = 5381; const t = JSON.stringify(o) || ""; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

  const addItem = useCallback((item) => {
    setItems((prev) => {
      const sp = item.spec;
      const reglKey = !item.cleLigne && sp ? "::r=" + empreinte([sp.fields, sp.photoSrc, sp.modele, sp.layout, sp.emplacement, sp.composition, item.fields]) : "";
      // La ligne est aussi distinguée par l'emballage choisi (sinon un même bijou
      // avec/sans écrin fusionnerait à tort).
      const pkgKey = Array.isArray(item.packaging) && item.packaging.length
        ? "::pkg=" + item.packaging.slice().sort().join(",")
        : "";
      const noelKey = item.packagingNoel?.id ? `::noel=${item.packagingNoel.id}-${item.packagingNoel.couleur || ""}` : "";
      // Verres (16/10/2026) : la gravure est chiffrée pour le NOMBRE de verres choisi sur la fiche
      // → ligne à part, jamais fusionnée, quantité fixe (sinon le prix affiché ne serait plus le prix payé).
      // Marque-pages (27/10/2026) : deux photos différentes ont le même résumé → clé de la composition en plus.
      const key = lineKey(item.variantId, item.personalization) + pkgKey + noelKey + reglKey + (item.cleLigne ? "::c=" + item.cleLigne : "") + (item.verresFixe ? "::v=" + Date.now() : "");
      const existing = item.verresFixe ? null : prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, { ...item, key }];
    });
    setDrawerOpen(true);
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key && !i.verresFixe ? { ...i, quantity: Math.max(1, quantity) } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        count,
        total,
        hydrated,
        drawerOpen,
        setDrawerOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit être utilisé dans un CartProvider");
  return ctx;
}
