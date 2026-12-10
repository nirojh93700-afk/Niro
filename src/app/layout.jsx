// Polices HÉBERGÉES DANS LE SITE (src/app/fonts/, fichiers d'origine Google Fonts,
// sous-ensemble latin, mêmes graisses qu'avant). Avant le 04/11/2026 elles étaient
// téléchargées chez Google à CHAQUE construction (next/font/google) : quand Google
// répondait mal, Firebase échouait (« An error occurred in next/font »), d'où les
// « Build failed » au hasard depuis octobre. Plus aucun accès réseau au build.
import localFont from "next/font/local";
import "./globals.css";
import "./univers.css";
import "./univers-site.css";
import { cookies, headers } from "next/headers";
import { CartProvider } from "@/components/CartContext";
import Header from "@/components/Header";
import BandeauDelai from "@/components/BandeauDelai";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import SiteGate from "@/components/SiteGate";
import ShopButton from "@/components/ShopButton";
import RetourHaut from "@/components/RetourHaut";
import CartesInclinees from "@/components/CartesInclinees";
import QuestionWidget from "@/components/QuestionWidget";
import FlottantsAuto from "@/components/FlottantsAuto";
import WelcomePopup from "@/components/WelcomePopup";
import RefCapture from "@/components/RefCapture";
import ProvenanceCapture from "@/components/ProvenanceCapture";
import SiteAnalytics from "@/components/SiteAnalytics";
import Heartbeat from "@/components/Heartbeat";
import SalesBanner from "@/components/SalesBanner";
import { getSettings, getVisibilite } from "@/lib/stock";
import { getCatalog } from "@/lib/catalog";
import { vacationActive, vacationMessage, vacationGiftMessage } from "@/lib/vacation";
import { CATEGORIES } from "@/lib/products";
import { UNIVERS, rangerCatalogue } from "@/lib/univers";
import { vignette } from "@/lib/vignettes";
import { LOGO_URL } from "@/lib/photosLocales";

const display = localFont({
  src: [{ path: "./fonts/playfair-display-ef05b3.woff2", weight: "500 700", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const body = localFont({
  src: [{ path: "./fonts/inter-260c81.woff2", weight: "400 700", style: "normal" }],
  variable: "--font-body",
  display: "swap",
});

// Polices de gravure (palette Niv Création).
const cinzel = localFont({ src: [{ path: "./fonts/cinzel-e7ed1a.woff2", weight: "400 600", style: "normal" }], variable: "--font-cinzel", display: "swap", adjustFontFallback: "Times New Roman" });
const cinzelDeco = localFont({
  src: [
    { path: "./fonts/cinzel-decorative-281359.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cinzel-decorative-280e13.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-cinzel-deco", display: "swap", adjustFontFallback: "Times New Roman",
});
const montserrat = localFont({ src: [{ path: "./fonts/montserrat-311d35.woff2", weight: "400 600", style: "normal" }], variable: "--font-montserrat", display: "swap" });
const greatVibes = localFont({ src: [{ path: "./fonts/great-vibes-51c0e8.woff2", weight: "400", style: "normal" }], variable: "--font-great-vibes", display: "swap" });
const allura = localFont({ src: [{ path: "./fonts/allura-9ff526.woff2", weight: "400", style: "normal" }], variable: "--font-allura", display: "swap" });
const pacifico = localFont({ src: [{ path: "./fonts/pacifico-d150e6.woff2", weight: "400", style: "normal" }], variable: "--font-pacifico", display: "swap" });

const fontVars = [cinzel, cinzelDeco, montserrat, greatVibes, allura, pacifico]
  .map((f) => f.variable)
  .join(" ");

// Résout l'URL de base sans jamais planter le build (même si la variable
// NEXT_PUBLIC_SITE_URL est mal écrite, vide, ou sans https://).
function resolveMetadataBase() {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  for (const candidate of [raw, `https://${raw}`, "https://nivcreation.fr"]) {
    try {
      if (candidate) return new URL(candidate);
    } catch {
      // on essaie le candidat suivant
    }
  }
  return new URL("https://nivcreation.fr");
}

const metadataBase_ = {
  metadataBase: resolveMetadataBase(),
  manifest: "/manifest.webmanifest",
  title: {
    default: "Niv Création — Bijoux, mariage & cadeaux personnalisés au laser",
    template: "%s | Niv Création",
  },
  description:
    "Atelier français de gravure et découpe laser. Bijoux personnalisés, décorations de mariage et cadeaux gravés sur mesure, personnalisés en France.",
  keywords: [
    "gravure laser",
    "cadeau personnalisé",
    "bijoux personnalisés",
    "décoration mariage",
    "numéro de table",
    "personnalisé en France",
  ],
  openGraph: {
    title: "Niv Création — Créations personnalisées au laser",
    description:
      "Bijoux, décorations de mariage et cadeaux gravés sur mesure, personnalisés en France.",
    type: "website",
    locale: "fr_FR",
    siteName: "Niv Création",
    images: [{ url: LOGO_URL }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Niv Création — Créations personnalisées au laser",
    description: "Bijoux, mariage et cadeaux gravés sur mesure, personnalisés en France.",
    images: [LOGO_URL],
  },
  appleWebApp: {
    capable: true,
    title: "Niv Création",
    statusBarStyle: "default",
  },
};

// Métadonnées finales : les infos ci-dessus + le code de vérification Google
// Search Console, collé par la gérante dans Gestion → Réglages (aucune
// modification de code nécessaire pour le changer).
export async function generateMetadata() {
  let google = "";
  try { google = (await getSettings())?.googleVerification || ""; } catch { /* jamais bloquant */ }
  return google ? { ...metadataBase_, verification: { google } } : metadataBase_;
}

// N'accepte qu'une couleur hexadécimale valide (sécurité : pas d'injection CSS).
function safeHex(c) {
  return typeof c === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c.trim()) ? c.trim() : "";
}

// Polices disponibles -> variable CSS correspondante (déjà chargées plus haut).
const FONT_VARS = {
  playfair: "var(--font-display)",
  cinzel: "var(--font-cinzel)",
  "cinzel-deco": "var(--font-cinzel-deco)",
  montserrat: "var(--font-montserrat)",
  "great-vibes": "var(--font-great-vibes)",
  allura: "var(--font-allura)",
  pacifico: "var(--font-pacifico)",
  inter: "var(--font-body)",
};

export default async function RootLayout({ children }) {
  let settings = {
    color: "", fontHeading: "", fontBody: "",
    announce: { enabled: false, text: "", link: "" },
  };
  try {
    settings = await getSettings();
  } catch {
    // valeurs par défaut si indisponible
  }
  const color = safeHex(settings.color);
  const rootRules = [];
  if (color) rootRules.push(`--gold:${color}`, `--gold-dark:${color}`);
  if (FONT_VARS[settings.fontHeading]) rootRules.push(`--font-display:${FONT_VARS[settings.fontHeading]}`);
  if (FONT_VARS[settings.fontBody]) rootRules.push(`--font-body:${FONT_VARS[settings.fontBody]}`);
  const colorCss = rootRules.length ? `:root{${rootRules.join(";")};}` : "";
  const announce = settings.announce || {};
  // Bandeau Soldes : l'admin a la priorité dès qu'un texte y est saisi (on/off).
  // Sinon, on active automatiquement le bandeau des soldes d'été (s'arrête le 21/07).
  const adminSb = settings.salesBanner || {};
  const SALES_DEFAULT = { enabled: true, text: "Profitez de nos prix réduits pour les soldes d'été ✦", start: "2026-06-24", end: "2026-07-21" };
  const sb = adminSb.text ? adminSb : SALES_DEFAULT;
  const nowMs = Date.now();
  const sbStartOk = !sb.start || nowMs >= new Date(sb.start).getTime();
  const sbEndOk = !sb.end || nowMs <= (new Date(sb.end).getTime() + 86400000); // inclut le jour de fin
  const showSales = Boolean(sb.enabled && sb.text && sbStartOk && sbEndOk);

  // 🏖️ Mode vacances : bandeau d'annonce du délai (éteint par défaut ; s'allume
  // et s'éteint tout seul aux dates réglées dans Gestion → Apparence).
  const vac = vacationActive(settings.vacation);
  const vacMsg = vac ? vacationMessage(vac) : "";
  const vacGift = vac ? vacationGiftMessage(vac) : "";

  // Menu du haut : les UNIVERS de la boutique (maquette « accueil + univers »,
  // appliquée le 09/10/2026) — Bijoux, Verres & Carafes, Bébé & Enfant, Mariage,
  // Maison & Déco, Petits cadeaux ; le cristal garde son entrée « 💎 » à part.
  // Les catégories des produits (products.js) ne changent pas : voir src/lib/univers.js.
  // Catégorie masquée dans Gestion → Visibilité sur le site : son onglet disparaît du menu (22/10/2026).
  let visibilite = { univers: {} };
  try { visibilite = await getVisibilite(); } catch { /* jamais bloquant */ }
  const universCache = (id) => Boolean(visibilite.univers?.[id]);
  let menuCategories = UNIVERS.filter((u) => !universCache(u.id)).map((u) => ({ slug: u.id, label: u.nom, short: u.short }));
  void CATEGORIES;
  // Menu déroulant des rayons (maquette « animations du site », mise en ligne le 10/12/2026) : les rayons de chaque
  // univers, lus dans le catalogue EN DIRECT (rangerCatalogue : produits masqués et rayons vides déjà retirés),
  // avec la petite photo de la première création du rayon. Seulement les univers qui ont au moins 2 rayons.
  let menuRayons = {};
  try {
    const R = rangerCatalogue(await getCatalog());
    const CIBLES_CRISTAL = { "Blocs photo 3D": "/cristaux", "Cristaux déjà gravés": "/cristaux-graves" };
    for (const u of R.univers) {
      const rs = u.rayons.filter((r) => !r.bientot && r.slugs.length);
      if (rs.length < 2) continue;
      menuRayons[u.id] = rs.map((r) => {
        const c = r.slugs.map(R.carteDe).find((x) => x && x.image);
        return {
          href: (u.id === "cristal" && CIBLES_CRISTAL[r.nom]) || `/boutique/${u.id}#${r.id}`,
          nom: r.nom, n: r.slugs.length, img: c ? vignette(c.image) : "",
        };
      });
    }
  } catch { menuRayons = {}; /* jamais bloquant : sans rayons, le menu reste comme avant */ }

  // Accès admin : un cookie correspondant au code d'accès débloque tout
  // (mode privé ET maintenance) — c'est ce qui te permet d'accéder à /gestion.
  // Verrou retiré : le site suit le réglage admin (en ligne / privé).
  const FORCE_PRIVATE = false;
  // L'admin (/gestion) n'est PAS soumis au code du site : il a déjà son propre
  // mot de passe. Le code du site ne protège que la boutique publique.
  const pathname = headers().get("x-pathname") || "";
  // Audit 08/12/2026 : les pages à lien secret (/repondre, /reponse, /suivi, /document) envoyaient leur adresse complète,
  // jeton compris, à Google Analytics et Meta. Pas de mesure d'audience sur ces pages.
  const pageSecrete = /^\/(repondre|reponse|suivi|document)\//.test(pathname);
  const isAdminPath = pathname.startsWith("/gestion") || pathname.startsWith("/suivi");
  const access = settings.access || { locked: false, code: "" };
  const maintenance = settings.maintenance || { enabled: false, message: "" };
  const provided = cookies().get("site-access-v3")?.value;
  const hasAccess = Boolean(access.code) && provided === access.code;
  const showMaintenance = maintenance.enabled && !hasAccess && !isAdminPath;
  const showGate = !showMaintenance && (FORCE_PRIVATE || access.locked) && !hasAccess && !isAdminPath;
  const gateOpen = !showMaintenance && !showGate;

  // Balises marketing (validées : chiffres pour le Pixel, alphanum pour Google).
  const pixelId = /^[0-9]{5,30}$/.test(settings.metaPixelId || "") ? settings.metaPixelId : "";
  const gaId = /^[A-Za-z0-9-]{5,30}$/.test(settings.gaId || "") ? settings.gaId : "";

  // Données structurées (SEO) : aide Google à identifier la boutique.
  const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://nivcreation.fr").replace(/\/$/, "");
  const LOGO = LOGO_URL;
  const orgLd = {
    "@context": "https://schema.org", "@type": "Store",
    name: "Niv Création", url: SITE_URL, image: LOGO, logo: LOGO,
    description: "Atelier français de gravure et découpe laser. Bijoux, décorations de mariage et cadeaux personnalisés, personnalisés en France.",
    sameAs: ["https://instagram.com/nivcreation"],
    address: { "@type": "PostalAddress", addressCountry: "FR" },
    areaServed: "FR",
  };
  const siteLd = {
    "@context": "https://schema.org", "@type": "WebSite",
    name: "Niv Création", url: SITE_URL,
  };

  return (
    <html lang="fr" className={`${display.variable} ${body.variable} ${fontVars}`}>
      <body>
        {colorCss ? <style dangerouslySetInnerHTML={{ __html: colorCss }} /> : null}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />
        {gaId && !pageSecrete && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');` }} />
          </>
        )}
        {pixelId && !pageSecrete && (
          <script dangerouslySetInnerHTML={{ __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');` }} />
        )}
        {gateOpen ? (
          <>
            {showSales ? (
              <SalesBanner text={sb.text} end={sb.end ? `${sb.end}T23:59:59` : ""} link={announce.link || "/boutique"} />
            ) : null}
            {announce.enabled && announce.text ? (
              <div className="announce-bar">
                {announce.link ? (
                  <a href={announce.link}>{announce.text}</a>
                ) : (
                  announce.text
                )}
              </div>
            ) : null}
            {/* Bandeau « délai allongé » cliquable (fenêtre cadeau) — sans 🏖️
                (on ne parle pas de vacances), masqué sur le panier. */}
            {vacMsg ? <BandeauDelai message={vacMsg} gift={vacGift} /> : null}
            <CartProvider>
              <Header categories={menuCategories} cristal={!universCache("cristal")} rayons={menuRayons} />
              <main>{children}</main>
              <Footer masques={Object.keys(visibilite.univers || {})} />
              <CartDrawer />
              <FlottantsAuto />
              <ShopButton />
              <RetourHaut />
              <CartesInclinees />
              {settings.agents?.widget !== false ? <QuestionWidget /> : null}
              <WelcomePopup enabled={settings.welcome?.enabled} code={settings.welcome?.code} text={settings.welcome?.text} />
              <RefCapture />
              <ProvenanceCapture />
              <SiteAnalytics />
              <Heartbeat />
            </CartProvider>
          </>
        ) : showMaintenance ? (
          <SiteGate maintenance message={maintenance.message} />
        ) : (
          <SiteGate />
        )}
      </body>
    </html>
  );
}
