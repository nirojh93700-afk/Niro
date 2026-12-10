"use client";

import { useEffect } from "react";

// Cartes produits qui s'inclinent légèrement sous la souris (maquette « animations du site », en ligne le 10/12/2026).
// Seulement avec une vraie souris (rien sur téléphone) et sans « réduire les animations ». Un seul écouteur pour
// toute la page (les cartes chargées plus tard en profitent aussi). Ne rend rien.
export default function CartesInclinees() {
  useEffect(() => {
    const souris = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)");
    let courante = null;
    const remettre = () => { if (courante) { courante.style.transform = ""; courante = null; } };
    const bouge = (e) => {
      if (!souris.matches || calme.matches || e.pointerType !== "mouse") return;
      const carte = e.target instanceof Element ? e.target.closest(".mx .uc") : null;
      const im = carte ? carte.querySelector(".uc-img") : null;
      if (im !== courante) remettre();
      if (!im) return;
      courante = im;
      const r = im.getBoundingClientRect();
      const x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
      const y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
      im.style.transform = `perspective(700px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) scale(1.02)`;
      im.style.setProperty("--gx", `${Math.round(x * 100 + 50)}%`);
      im.style.setProperty("--gy", `${Math.round(y * 100 + 50)}%`);
    };
    document.addEventListener("pointermove", bouge, { passive: true });
    document.addEventListener("pointerleave", remettre);
    window.addEventListener("blur", remettre);
    return () => {
      document.removeEventListener("pointermove", bouge);
      document.removeEventListener("pointerleave", remettre);
      window.removeEventListener("blur", remettre);
      remettre();
    };
  }, []);
  return null;
}
