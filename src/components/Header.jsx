"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useCart } from "./CartContext";
import { CATEGORIES } from "@/lib/products";
import { LOGO_FICHIER } from "@/lib/photosLocales";

// Menu déroulant des rayons (10/12/2026) : un univers du menu + ses rayons. Ordinateur : le panneau s'ouvre au
// survol ou au clavier (CSS). Téléphone : une flèche à droite ouvre les rayons sous l'univers, un seul à la fois.
// Les photos ne sont chargées qu'à la première ouverture (sinon 20 petites images sur chaque page).
function Univers({ href, label, style, rayons, ouvert, onBasculer, onVu, vu }) {
  const id = `nvd-${href.replace(/[^a-z0-9]/gi, "")}`;
  // Après un clic, le panneau se referme (même si la souris est encore dessus) jusqu'à ce qu'elle reparte.
  const [ferme, setFerme] = useState(false);
  const fermer = (e) => { if (e.currentTarget.blur) e.currentTarget.blur(); setFerme(true); };
  return (
    <span className={`nvd${ouvert ? " open" : ""}${ferme ? " nvd-off" : ""}`} onMouseEnter={onVu} onFocus={onVu} onMouseLeave={() => setFerme(false)}>
      <Link href={href} style={style} onClick={fermer}>{label}</Link>
      <button
        type="button"
        className="nvd-btn"
        aria-expanded={ouvert}
        aria-controls={id}
        aria-label={`${ouvert ? "Masquer" : "Voir"} les rayons : ${typeof label === "string" ? label : "Cristal Photo 3D"}`}
        onClick={(e) => { e.stopPropagation(); onVu(); onBasculer(); }}
      />
      <span className="nvd-panel" id={id}>
        {rayons.map((r) => (
          <Link key={r.href} href={r.href} onClick={fermer}>
            {r.img ? (vu
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={r.img} alt="" width="42" height="42" loading="lazy" decoding="async" />
              : <span className="nvd-ph" aria-hidden="true" />) : null}
            <span className="nvd-nom">{r.nom}</span>
            <small>{r.n}</small>
          </Link>
        ))}
        <Link href={href} className="nvd-all" onClick={fermer}><span className="nvd-nom">Tout voir</span><small aria-hidden="true">→</small></Link>
      </span>
    </span>
  );
}

export default function Header({ categories, cristal = true, rayons = {} }) {
  const { count, setDrawerOpen, hydrated } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  // Recherche dans l'en-tête (09/11/2026) : la loupe ouvre un champ, la recherche se fait sur /boutique?q=
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const searchRef = useRef(null);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);
  const chercher = (e) => {
    e.preventDefault();
    const t = q.trim();
    if (!t) return;
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(`/boutique?q=${encodeURIComponent(t)}`);
  };
  const router = useRouter();
  const pathname = usePathname();
  const showBack = pathname && pathname !== "/";
  // Catégories à afficher : celles passées (non vides) ou toutes en secours.
  // La famille cristal a sa propre entrée « 💎 Cristal Photo 3D » (page /cristaux) :
  // on retire la catégorie « Cristal » du menu pour ne pas l'avoir en double.
  const menuCats = (Array.isArray(categories) ? categories : CATEGORIES) // tableau vide = toutes les catégories masquées dans Gestion
    .filter((c) => c.slug !== "cristal");
  // Menu déroulant : univers ouvert sur téléphone (un seul), univers déjà survolés (photos chargées).
  const [ouvert, setOuvert] = useState("");
  const [vus, setVus] = useState({});
  const navRef = useRef(null);
  const headerRef = useRef(null);
  const voir = (k) => setVus((v) => (v[k] ? v : { ...v, [k]: true }));
  const basculer = (k) => setOuvert((o) => (o === k ? "" : k));
  // Menu du téléphone : il défile dans l'écran (hauteur = écran moins l'en-tête), sinon avec des rayons ouverts
  // on ne pouvait plus descendre (capture du gérant, 10/12/2026).
  useEffect(() => {
    if (!menuOpen) { setOuvert(""); return undefined; }
    const ajuster = () => {
      const n = navRef.current, h = headerRef.current;
      if (!n || !h) return;
      n.style.maxHeight = `${Math.max(200, window.innerHeight - Math.max(0, h.getBoundingClientRect().bottom))}px`;
    };
    ajuster();
    window.addEventListener("resize", ajuster);
    window.addEventListener("scroll", ajuster, { passive: true });
    return () => {
      window.removeEventListener("resize", ajuster);
      window.removeEventListener("scroll", ajuster);
      if (navRef.current) navRef.current.style.maxHeight = "";
    };
  }, [menuOpen]);
  // Ordinateur : un panneau centré sous un univers du bord droit (Cristal) sortirait de l'écran ; on le décale
  // juste assez pour qu'il reste entier (12 px de marge).
  useEffect(() => {
    const caler = () => {
      const n = navRef.current;
      if (!n || window.innerWidth <= 900) return;
      n.querySelectorAll(".nvd-panel").forEach((pn) => {
        pn.style.setProperty("--dx", "0px");
        const r = pn.getBoundingClientRect(), vw = document.documentElement.clientWidth;
        let dx = 0;
        if (r.right > vw - 12) dx = vw - 12 - r.right;
        if (r.left + dx < 12) dx = 12 - r.left;
        pn.style.setProperty("--dx", `${Math.round(dx)}px`);
      });
    };
    caler();
    window.addEventListener("resize", caler);
    return () => window.removeEventListener("resize", caler);
  }, [rayons]);
  // L'univers qu'on vient d'ouvrir reste visible en haut du menu.
  useEffect(() => {
    if (!ouvert || !navRef.current) return;
    const n = navRef.current, el = n.querySelector(".nvd.open");
    if (!el) return;
    const r = el.getBoundingClientRect(), b = n.getBoundingClientRect();
    if (r.bottom > b.bottom - 90 || r.top < b.top) n.scrollTop += r.top - b.top - 10;
  }, [ouvert]);
  const lien = (k, href, label, style) => (rayons[k] && rayons[k].length > 1 ? (
    <Univers key={k} href={href} label={label} style={style} rayons={rayons[k]} ouvert={ouvert === k}
      onBasculer={() => basculer(k)} onVu={() => voir(k)} vu={!!vus[k]} />
  ) : <Link key={k} href={href} style={style}>{label}</Link>);

  return (
    <header className="header header-centered" ref={headerRef}>
      <div className="container header-top">
        {showBack && (
          <button className="header-back" onClick={() => router.back()} aria-label="Retour">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <span className="header-back-label">Retour</span>
          </button>
        )}
        {/* Téléphone : la loupe va à GAUCHE (à droite, quatre icônes passaient sur le logo). */}
        <button
          type="button"
          className={`cart-btn header-search-btn hs-mob${showBack ? " hs-apres-retour" : ""}`}
          aria-label={searchOpen ? "Fermer la recherche" : "Rechercher une création"}
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen((o) => !o)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.6-3.6" />
          </svg>
        </button>
        <Link href="/" className="logo" onClick={() => setMenuOpen(false)} aria-label="Niv Création — accueil">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="logo-img"
            src={LOGO_FICHIER}
            alt="Niv Création — Atelier de personnalisation"
          />
        </Link>

        <div className="header-actions">
          <button
            type="button"
            className="cart-btn header-search-btn hs-desk"
            aria-label={searchOpen ? "Fermer la recherche" : "Rechercher une création"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((o) => !o)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.6-3.6" />
            </svg>
          </button>
          <Link href="/espace" className="cart-btn" aria-label="Mon espace" style={{ display: "inline-flex", transform: "translateX(8px)" }}>
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
            </svg>
          </Link>
          <button
            className="cart-btn"
            aria-label="Ouvrir le panier"
            onClick={() => setDrawerOpen(true)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            {hydrated && count > 0 && <span className="cart-badge">{count}</span>}
          </button>

          <button
            className="menu-toggle"
            aria-label="Menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {menuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {searchOpen && (
        <form className="header-search" role="search" onSubmit={chercher}>
          <div className="container header-search-in">
            <input
              ref={searchRef}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Escape") setSearchOpen(false); }}
              placeholder="Rechercher : collier, verre, cristal, prénom…"
              aria-label="Rechercher dans la boutique"
              enterKeyHint="search"
            />
            <button type="submit" className="header-search-ok">Rechercher</button>
          </div>
        </form>
      )}

      <nav ref={navRef} className={`nav ${menuOpen ? "open" : ""}`} onClick={() => setMenuOpen(false)}>
        <Link href="/boutique">Boutique</Link>
        {menuCats.map((c) => lien(c.slug, c.slug === "naissance" ? "/naissance" : c.slug === "cristal" ? "/cristaux" : `/boutique/${c.slug}`, c.short))}
        {cristal && lien("cristal", "/cristaux", "💎 Cristal Photo 3D", { color: "#a5822f", fontWeight: 700 })}
        <Link href="/offres" style={{ color: "#b4452f", fontWeight: 600 }}>Promotions</Link>
        <Link href="/offrir">Trouver un cadeau</Link>
        <Link href="/carte-cadeau">Carte cadeau</Link>
        <Link href="/idees">Idées &amp; conseils</Link>
        <Link href="/a-propos">À propos</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/espace" className="nav-account">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "-3px", marginRight: 6 }}>
            <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
          </svg>Mon compte
        </Link>
      </nav>
    </header>
  );
}
