# Guide technique : stack, schéma produit, procédure d'ajout, état du projet

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

# Guide agent — Boutique Niv Création

## 🐢 SITE LENT : CHAQUE PAGE RECOPIAIT TOUTE LA BASE — 10/12/2026 (audit du gérant : « est-ce que tout fonctionne ? ») — correction PRÊTE EN LOCAL, pas en ligne tant qu'il n'a pas dit « pousse »
- Mesuré en ligne le 10/12 soir : fiche produit 3 à 7 s seule, 10 à 12 s à 4 visiteurs en même temps, 503 et délais dépassés quand l'audit ouvrait 6 fiches à la fois. Copie locale sans base : 0,03 s.
- Cause (comptée) : `getCatalogRaw` rendait `structuredClone` de TOUTE la base (toutes les sections : fils de messages, dossiers, statistiques…) à chaque appel ;
  une fiche produit l'appelle 38 fois, l'accueil 20, un rayon 17, le panier 10, `/api/shipping-config` 1. Les temps en ligne suivent ce compte (≈ 85 ms par copie).
- Correction : `src/lib/copieParesseuse.js` (une section n'est recopiée que si l'appelant la lit) utilisée par `getCatalogRaw` ; une seule relecture Firestore à la fois quand la
  mémoire de 60 s est périmée (les lectures `fresh` gardent la leur) ; `persistCatalog` ne recopie plus toute la mémoire à chaque écriture. ⛔ Les sections de `fsCache.catalog`
  ne se modifient jamais sur place (on remplace l'objet).
- Tests : `npm run test-copie` (30 vérifs, fausse base Firestore en mémoire `tools/tests/faux-firebase.mjs` : mêmes résultats que l'ancien code sur 28, les 2 autres = la relecture unique).
  Banc sur une base de 7,4 Mo : une fiche 1136 ms → 4 ms ; quatre fiches en même temps 4936 ms → 6 ms. Build + 53 jeux de tests + navigation locale 390 / 1280 : bon.
- Après la mise en ligne : refaire les mêmes mesures (`curl -w %{time_total}` sur une fiche, puis 4 et 8 en même temps) et le dire au gérant.
- Fausses alertes de `tools/audit-site.mjs` vues ce jour : le test de paiement prend un marque-page (à composer) ; « pas de bouton d'achat » sur le support téléphone (créateur, bouton posé par le navigateur).

## 1. Stack & déploiement
- **Next.js 14** (App Router, JavaScript) + **Stripe** (paiement) + **Resend** (e-mails).
- Hébergé sur **Netlify** : un `git push` sur la branche de déploiement déclenche
  un redéploiement automatique (~2-3 min).
- **Branche de déploiement : `claude/site-product-overview-1t2de`.** Toujours
  commit/push dessus (sauf consigne contraire de l'utilisatrice).
- Avant de pousser : **toujours** lancer `npm run build` pour vérifier qu'il n'y
  a pas d'erreur.

## 2. Carte des fichiers
| Fichier | Rôle |
|---|---|
| `src/lib/products.js` | **TOUS les produits** (la source à éditer pour ajouter/modifier) |
| `src/lib/productInfo.js` | Infos détaillées par produit (Taille & Matériaux, Entretien, Expédition & Retour) |
| `src/lib/fonts.js` | Palette des 8 polices de gravure |
| `src/lib/shipping.js` | Frais de livraison (forfaits, paliers) |
| `src/components/ProductDetail.jsx` | Fiche produit (rend les champs de gravure) |
| `src/app/boutique/page.jsx` | Catalogue + filtres catégories/sous-catégories |
| `docs/PERSONNALISATION-GRAVURE-3D.md` | **Guide gravure + aperçu 3D** (motifs, 3D, recette nouveau produit) |
| `docs/couts-cristal-alibaba.md` | **Coûts d'achat gamme CRISTAL 3D** (reçu Alibaba avr. 2026 : coût rendu par taille, transport compris) |
| `docs/prix-marche.md` | **Relevé du marché produit par produit** (ce que font les autres sites) + ce qui a été relevé ou laissé tel quel |
| `docs/prix-historique.md` | **Les prix d'AVANT chaque hausse**, pour pouvoir revenir en arrière. À COMPLÉTER à chaque changement de prix |
| `docs/cristal-3d-plan.md` | **DOSSIER Cristal 3D** (plan de vente : achats, prix concurrents, prix conseillés, mise en page fiche, marketing, plan d'action — en cours, gravure à trancher) |

## 3. Schéma d'un produit (`src/lib/products.js`)
Chaque produit est un objet du tableau `products`. Champs :

```js
{
  slug: "mon-produit",                 // identifiant URL unique (minuscules, tirets)
  name: "Nom court",                   // affiché sur les vignettes
  weight: 150,                          // poids EMBALLÉ en grammes (frais de port)
  pickup: false,                        // true = remise en main propre possible (déco bois/mariage)
  letter: true,                         // true = expédiable en Lettre Suivie (léger & fin < 3 cm : bijoux, petits objets)
  subcategory: "femme",                // UNIQUEMENT pour les bijoux : "femme" ou "homme"
  title: "Titre long et SEO",          // titre de la fiche + balise <title>
  category: "bijoux",                  // "bijoux" | "mariage" | "cadeaux"
  type: "Collier personnalisé",        // type affiché (chip sur la vignette)
  tagline: "Phrase d'accroche courte.",
  personalizable: true,
  personalizationLabel: "Résumé de la personnalisation",
  personalizationFields: [ /* voir §4 */ ],
  images: [                             // URLs hébergées (CDN Shopify ou Cloudinary)
    "https://cdn.shopify.com/.../photo1.jpg",
  ],
  variants: [                           // au moins une variante
    { id: "id-unique-variante", title: "Option", price: 24.90 },
  ],
  descriptionHtml: `<p>...</p>`,        // description riche (HTML : p, h3, ul, li, strong)
}
```

Règles importantes :
- **`id` de variante** : chaîne unique et stable (ex. `slug-option`). Sert au panier et au paiement.
- **Prix** : nombre en euros (point décimal), ex. `24.90`. Le site recalcule les prix côté serveur depuis ce fichier (sécurité).
- **Première variante = prix affiché** sur la vignette. Pour un tarif dégressif, mettre l'unité en premier, le lot ensuite.
- **`letter`/`pickup`/`weight`** pilotent la livraison (voir §6).

## 4. Champs de gravure (`personalizationFields`)
Liste de champs affichés sur la fiche. Types disponibles :
- `text` (défaut) : `{ key, label, placeholder, maxLength, optional }`
- `textarea` : pareil, pour plusieurs lignes (listes de prénoms, menu…)
- `select` : `{ key, type:"select", label, optional, options:[{value,label}] }`
- `font` : `{ key, type:"font", label, optional }` → menu déroulant des 8 polices (auto)
- `color` : `{ key, type:"color", label, optional, options:[{value:"#c9a24b",label:"Doré"}] }` → teinte l'aperçu
- `photo` : `{ key, type:"photo", label, optional, text }` → upload Cloudinary (sinon « envoyer par e-mail »)
- `note` : `{ key, type:"note", text }` → simple texte informatif, pas de saisie

Options communes :
- `optional: true` → champ facultatif (sinon obligatoire avant ajout au panier).
- `variantContains: "Recto-Verso"` → le champ n'apparaît **que** si le titre de la
  variante choisie contient ce texte (ex. afficher le verso seulement en recto-verso,
  ou la photo seulement pour l'option « Photo »).
- `maxLength` → limite de caractères (compteur affiché).

Un **aperçu de gravure en direct** s'affiche automatiquement dès qu'il y a un champ
texte : le texte saisi apparaît dans la **police** et la **couleur** choisies.

### Combien de faces graver ?
Configurer **exactement** le nombre de zones réellement gravables :
- 1 face → 1 champ texte. Recto-verso → 2 champs (le 2e avec `variantContains`).
- Plusieurs faces (ex. médaillon = 4) → un champ par face.
- En cas de doute, **demander à l'utilisatrice** le nombre de côtés gravables.

## 5. Catégories, sous-catégories & polices
- Catégories : `bijoux`, `mariage`, `cadeaux` (constante `CATEGORIES`).
- Sous-catégories : pour `bijoux` → `femme` / `homme` (constante `SUBCATEGORIES`).
  Pour en ajouter une nouvelle famille (ex. cristaux), ajouter à `CATEGORIES` et,
  si besoin, à `SUBCATEGORIES`, et mettre `category` (et `subcategory`) sur les produits.
- Polices de gravure (clé à utiliser dans un champ `font`) : `playfair`, `cinzel`,
  `cinzel-deco`, `montserrat`, `inter`, `great-vibes`, `allura`, `pacifico`.

## 6. Livraison (rappel)
Le site calcule **un seul frais** automatiquement (voir `src/lib/shipping.js`) :
- Panier 100 % `letter:true` → forfait lettre suivie (offert dès 45 € pour les bijoux).
- Dès qu'un article n'est pas `letter` (déco bois) → tarif colis par paliers de quantité.
- `pickup:true` → ajoute l'option « Remise en main propre » (7 €).
→ Bien renseigner `weight`, `letter`, `pickup` sur chaque nouveau produit.

**Poids AUTOMATIQUE par taille + options (maj 06/07/2026)** : le port se calcule sur le **poids réel du panier** (somme des poids × quantités), donc c'est correct pour plusieurs articles OU un mélange (bijou + bloc…), et automatique dès qu'un produit a un poids.
- **Poids par variante** : mettre `weight` (g, EMBALLÉ) **sur chaque variante** si les tailles pèsent différemment (ex. blocs cristal : petit 750 / moyen 1100 / grand 1800 / XL 2800). Repli : `product.weight`. Le checkout lit `variant.weight || product.weight`.
- **Poids d'une option** (ex. socle) : ajouter `weight` (et `weightByVariant`) sur l'entrée `engravingPricing.flatExtras` → ajouté au port quand l'option est prise (`engravingExtra().weight`).
- **Point relais** = grille par poids (`POINT_RELAIS_TIERS`). **Domicile** = max(tarif par quantité déco/verres, grille par poids `HOME_WEIGHT_TIERS`) → les colis lourds ne sont jamais sous-facturés, les petits produits ne changent pas.
- **LIVRAISON OFFERTE PAR SEUIL SUR COLIS (`freeShipThreshold`, maj 24/07/2026)** : mettre `freeShipThreshold: 45` sur un produit colis (verre à vin, flûte, carafe) → **livraison offerte dès que le sous-total du panier ≥ ce seuil**. Calculé dans `/api/checkout` : `allColisThreshFree` (vrai seulement si TOUS les colis du panier portent un `freeShipThreshold`) + `subtotal >= colisThresh` → `freeShipping` passé à `buildShippingOptions`. **Sûr et automatique en panier mixte** : le seuil s'applique sur le total (ex. vin lot 2 + flûte lot 2 = 49,80 € ≥ 45 → offert), un mélange avec un colis SANS seuil (ex. bloc cristal) reste facturé au poids (pas de gratuité indue). Le seuil bijoux/lettre (`bijouxFreeThreshold`, 45 €) reste séparé pour les paniers 100 % lettre. **Ne pas utiliser `freeShipping:true` (toujours offert) sur un produit qui peut être mélangé** → ça se perd en panier mixte ; préférer `freeShipThreshold`. Vérifié par script (paniers mixtes vin/flûte/carafe/bijou) le 24/07/2026 : ✔ additionne poids × quantités, ✔ seuil 45 € sur le total, ✔ carafe seule 54,90 € offerte.
- **BIJOU EN BOÎTE = PETIT COLIS (31/08/2026, demande gérante)** : un bijou emballé dans une
  **boîte rigide** (boîte cadeau carrée/allongée, Pack Collier, Pack Bracelet — id contenant
  `boite`/`pack`) dépasse les 3 cm de la Lettre Suivie → facturé au **tarif colis** (domicile 6,90 €,
  relais grille au poids) au lieu de 3,90 €. Sac / microfibre seuls = toujours lettre 3,90 €.
  **La promesse « offerte dès 45 € » reste vraie** pour un panier 100 % bijoux même en boîte
  (flag `tousBijouxLettre && bijouEnBoite` dans `/api/checkout`). Aligné sur le marché (recherche 31/08).
- **POINT RELAIS MULTI-TRANSPORTEURS (maj 06/07/2026)** : le client voit sur la carte **tous les points relais** autour de lui, **tous transporteurs confondus** (Mondial Relay, Relais Colis, Colissimo point retrait, Chrono Shop2Shop, UPS — tous gérés par Boxtal), et clique sur le plus proche ; **le prix s'ajuste au transporteur du point choisi**. Transporteurs + grilles par poids = `RELAIS_CARRIERS` dans `shipping.js` (chaque point porte `carrier`/`carrierName`/`offer`). `/api/relais` interroge tous les transporteurs en parallèle et fusionne les points (repli sûr : ceux qui ne remontent rien n'apparaissent pas). Le `RelaisPicker` affiche le nom du transporteur + le prix par point ; le checkout facture via `relaisCarrier` (tarif au poids du transporteur, jamais perdant) et enregistre le transporteur + le point sur la commande. Pour ajouter/retirer un transporteur : éditer `RELAIS_CARRIERS` (il doit aussi être activé sur Boxtal). Onglet « Transporteurs relais » du fichier Excel.
- **EUROPE (maj 03/11/2026 : UNE grille La Poste 2026 + marge pour tous les pays, `EU_GRILLE` ; `europeHomePrice` sert aussi au flux Google)** : livraison hors France gérée par **zone + poids** (`shippingZone(country)` + `EU_TIERS` dans `shipping.js`). Zones : **EU1** (BE/LU/NL/DE), **EU2** (ES/IT/PT), **CH** (Suisse). Le client choisit son **pays sur la page panier** (`COUNTRIES`) → envoyé au checkout (`country`) → `buildShippingOptions({country})` renvoie le tarif Europe (à domicile uniquement) ; l'adresse Stripe est verrouillée sur le pays choisi (`allowedCountries`). **France + Monaco = tarifs habituels inchangés.** Grille complète : onglet « Livraison Europe » du fichier Excel `docs/Niv-Creation-Prix-et-Port.xlsx`. Point relais Europe = à ajouter plus tard si besoin.

**Tarifs modifiables dans l'admin (maj 03/07/2026)** : page **Gestion → Réglages → 🚚 Livraison
(tarifs)** (`src/components/admin/ShippingAdmin.jsx`). Tous les montants (bijoux, seuil offert,
paliers déco, paliers verres, retrait) sont stockés en réglages (`settings.shipping`, sanitizé
dans `/api/admin/settings`) et appliqués au checkout via `resolveShippingConfig()` — repli sûr
sur les constantes du code si un champ est vide/invalide. La barre « livraison offerte » du
panier (`FreeShippingBar`) lit le seuil via `/api/shipping-config` ; la FAQ le lit côté serveur.
Les valeurs de `shipping.js` restent les tarifs PAR DÉFAUT (bouton « Rétablir » dans l'admin).

## 7. Infos détaillées (`src/lib/productInfo.js`)
Pour une fiche complète, ajouter une entrée `"slug": { material, usage, returns }`
(texte libre, sauts de ligne conservés) :
- `material` : Taille & Matériaux
- `usage` : Personnalisation & Entretien
- `returns` : Expédition & Retour (politique adaptée au produit)

## 8. Photos
- Utiliser des **URLs hébergées** (https). Sources possibles : CDN Shopify de la
  boutique, ou Cloudinary (compte de l'utilisatrice).
- Pour récupérer les vraies photos d'un produit déjà sur Shopify, utiliser les
  outils MCP Shopify (`get-product` / `search_products`) si disponibles.

## 9. Ton & style
- Tout en **français**, élégant, soigné. **Pas d'emojis** dans le contenu du site.
- Descriptions structurées (accroche en gras, sections `<h3>`, listes `<ul>`).

---

## 🧩 GABARIT FICHE PRODUIT — À RESPECTER SANS QU'ELLE AIT À LE REDEMANDER (20/08/2026)
> **Demande explicite de la gérante** : « il faut que tu gardes les mêmes réglages, la même mise en
> page pour tous les produits, tous les systèmes qu'on a déjà paramétrés — je vais pas te répéter à
> chaque fois ». **Avant toute maquette ou tout nouveau produit : lire ce gabarit ET regarder une
> fiche existante du même type** (`src/components/ProductDetail.jsx` + le produit voisin).

**Ordre EXACT des blocs d'une fiche produit** (tel que rendu par `ProductDetail.jsx`) :
1. Fil d'Ariane `Boutique / <Catégorie>` · bandeau jaune « Aperçu privé » si le produit est masqué
2. **Galerie** : grande photo + `gallery-thumbs` (vignettes) · flèches ‹ › · modèle 3D si `model3d`
3. Note d'aperçu si `engrave` (givré sur le verre / **`engraveNote`** pour une autre matière)
4. Catégorie en sur-titre doré · **H1** (le `title`) · `tagline` · note `pd-rating` (★ + nb d'avis)
5. **Prix** : `price-old` barré + `price-sale` + `promo-badge` (ou « Prix conseillé »)
6. **« Choisissez votre option »** : `variant-swatches` (les variantes = options/prix)
7. **« Personnalisation — gravure »** : les `field` dans l'ordre de `personalizationFields`
   (stylepicker n° · photo · lettreFleurie · textes · police · notes)
8. **« Votre emballage »** si `packaging` (sélecteur de formule)
9. **`pd-totbox`** — encadré doré **« Total tout compris »** (prix × quantité, options incluses)
10. **`pd-nfois`** — « Payez en plusieurs fois sans frais » (4× PayPal / 3× Klarna)
11. `VacationNotice` (n'affiche rien si le mode vacances est éteint)
12. **`qty-row`** — sélecteur de quantité (− 1 +) **à gauche** du bouton doré **« Ajouter au panier »**
13. **`trust-cards`** — 4 cartes : origine · Paiement sécurisé · Fait main / Gravé à la commande · Livraison suivie
14. **`pd-perso`** — « ✦ Pièce personnalisée » (délai 3-5 jours ouvrés + livraison)
15. `product-desc` — la description HTML · guide de tailles si cristal
16. **`info-accordion`** — Taille & Matériaux · Personnalisation & Entretien · Expédition & Retour
    (+ un 2e accordéon Qualité/Entretien sur les bijoux) → vient de `productInfo.js`
17. Lien discret vers le guide de conseils · « Vous aimerez aussi » · avis · vus récemment

**Systèmes déjà en place — les RÉUTILISER, ne jamais en réinventer :**
- **Modèles numérotés** : `type:"stylepicker"` + `styleImages` (42 modèles du verre à vin, 33 de la carafe)
- **Lettre fleurie** : `type:"lettreFleurie"` + `image:"/produits/alphabet-fleuri.jpg"` (A→Z)
- **Photo à graver** : `type:"photo"` (téléversement + vérification atelier)
- **Aperçu en direct** : `engraveImage` (photo du produit VIERGE, prise de face) + `engrave.box`
  - **Ce qui se pose sur le produit** (règle de la gérante, 20/08/2026) : un **modèle numéroté** ou
    la **photo** de la cliente → OUI, ils apparaissent sur la photo du produit ; la **lettre
    fleurie** → NON, on ne la pose pas ; le **texte** écrit par la cliente → OUI, toujours, y
    compris avec la lettre fleurie.
  - Le placement de la zone se règle **dans le code** (`engrave.box`), pas dans l'admin : le faire
    soi-même à partir de la photo vierge, puis lui demander « plus haut / plus grand » — ne pas lui
    faire faire le réglage.
- **Choix exclusif** : `showIfField` / `showIfValue` (ex. Texte / Photo)
- ⚠️ **RIEN N'EST AFFICHÉ EN PERMANENCE** (demande de la gérante, 20/08/2026) : la fiche commence
  par **« Que voulez-vous faire graver ? »** (modèle n° / photo / lettre fleurie), et **seuls les
  champs du choix retenu apparaissent**. La planche de l'alphabet fleuri, la bande de motifs et le
  téléversement de photo NE DOIVENT PAS rester visibles tout le temps — c'est lourd et ça perd la
  cliente. Le **texte à graver + la police** (les 8 écritures du site) restent proposés dans tous
  les cas ; avec la lettre fleurie, ce texte se grave **dans la bande** au milieu de la lettre.
- **Polices** : `type:"font"` (les 8 écritures) · **Couleur** : `type:"color"`
- **Emballage** : `packagingSeed.js` + `defaultPackagingFor()` · **Livraison** : `weight` + `letter`/`pickup`
- **Guide de conseils** : automatique via la catégorie (`guidePourProduit`)

**Pour une MAQUETTE de fiche** : reprendre les **2 feuilles de style réelles du site**
(`https://nivcreation.fr/_next/static/css/*.css`, récupérables avec curl) + les polices
Playfair Display / Inter, et les **mêmes classes** que ci-dessus. Modèle de référence déjà fait :
`docs/maquettes/support-telephone-fiche.html`. Les photos que la gérante envoie dans la conversation
sont **récupérables** dans le transcript de session (`~/.claude/projects/…/<session>.jsonl`, blocs
`{"type":"image","source":{"type":"base64",…}}`) — **ne jamais lui dire qu'on ne peut pas les récupérer**.

## 10. PROCÉDURE — Ajouter un produit (à suivre par l'agent)
1. **Comprendre** le produit fourni (photo / description / lien). Si un lien
   fournisseur/Etsy est donné, en extraire matière, dimensions, options, prix.
2. **Rechercher sur Internet** si besoin (matériaux, dimensions standard, bonnes
   pratiques de personnalisation pour ce type de produit).
3. **Déterminer** : catégorie, sous-catégorie (si bijou), type, prix, variantes,
   `weight`, `letter`, `pickup`, et les **champs de gravure** (nb de faces, police,
   couleur, photo…).
4. **Ajouter** l'objet produit dans `src/lib/products.js` (et une entrée dans
   `src/lib/productInfo.js`).
4quinquies. **🎨 UNE PHOTO PAR COULEUR (27/11/2026)** : produit à couleurs ou à modèles = `image` sur CHAQUE option (et cette photo dans `images`), puis `npm run test-photo-couleur`. Sans ça, Gestion ne peut pas montrer la bonne couleur à l'atelier (un bracelet perdu le 27/11).
4sexies. **📍 OÙ GRAVER (29/11/2026)** : produit gravable sans 3D ni zone `engrave` = relever l'endroit de la gravure sur CHAQUE photo de couleur dans `src/lib/ouGraver.js` (`ZONES`, et `PIECES` pour la forme), puis `npm run test-ou-graver`. Endroit inconnu : le demander au gérant. Sinon Gestion ne montre pas où graver.
4quater. **🖼️ VIGNETTES (04/11/2026)** : après tout ajout ou changement de photo de carte, lancer `npm run vignettes`
   (copies WebP 480 px dans `public/vignettes/` + `src/lib/vignettes.json`, originaux jamais touchés). Les cartes de la boutique
   (`Carte.jsx`) et le mur (`MurUnivers.jsx`) passent par `vignette(src)` ; sans vignette, la photo d'origine s'affiche.
4ter. **⚠️ DATE D'AJOUT OBLIGATOIRE** : ajouter le slug + la date du jour dans
   `src/lib/productDates.js` (`PRODUCT_DATES`). C'est elle qui : 1) fait passer le produit
   **en tête du bandeau « Vient d'arriver »** de l'accueil ; 2) **éteint l'étiquette
   « Nouveau » au bout de 30 jours** (autom., `estRecent()` appliqué dans `getCatalog`).
   Sans date : pas de bandeau, pas d'étiquette.
4bis. **⚠️ RÈGLE OBLIGATOIRE — UN NOUVEAU PRODUIT DOIT RESSEMBLER AUX AUTRES DU MÊME TYPE.**
   Ne jamais ajouter un produit « nu ». Le configurer **exactement comme ses semblables** :
   - **Packaging / emballages** : ajouter le slug dans `src/lib/packagingSeed.js`
     (`DEFAULT_PRODUCT_PACKAGING`). **Un bijou = comme les autres bijoux** : un **collier** →
     liste `COLLIERS` (sac + boîte carrée + microfibre + pack-collier) ; un **bracelet femme fin**
     → `BRACELETS_CARRE` ; un **bracelet homme/long** → `BRACELETS_LONG` (boîte allongée +
     pack-bracelet). Sinon la fiche n'a pas le sélecteur « Votre emballage » que les autres ont.
   - **Fiche détaillée** : entrée dans `productInfo.js` (Taille & Matériaux, Entretien, Retour).
   - **Champs communs** : `weight`, `letter`, `pickup`, `category`, `subcategory` (femme/homme pour
     les bijoux), `badge:"Nouveau"`, `type`, photos optimisées (~1200px, <300 Ko).
   - En résumé : **regarder un produit existant du même genre et copier TOUTE sa config** (pas que
     le nom/prix/photo). Si un bijou, il doit se comporter comme les autres bijoux de bout en bout.
   - **⚠️ GRAVURE = TOUJOURS UNE OPTION PAYANTE, JAMAIS INCLUSE** (demande explicite de la gérante).
     Ne jamais mettre la gravure « incluse/offerte ». Toujours une variante **« Sans gravure » / « Avec
     gravure » (+ supplément, ex. +3 €)** avec les champs de gravure en `variantContains:"Avec"` (modèle :
     `bracelet-homme-cuir-tresse-acier` = 3 couleurs × Sans/Avec, ou `collier-coeur-zircon`).
   - **COÛT D'ACHAT = prix fournisseur + FRAIS DE PORT/IMPORT** (jamais le prix article seul). Pour la
     commande Nihao NHFR607182266419 : +18,8 % environ (port 20,21 € / produits 107,66 €). Voir
     `docs/commande-fournisseur-NHFR607182266419.md`.
5. **Vérifier** : `npm run build` doit réussir (corriger toute erreur).
6. **Publier** : `git add -A && git commit -m "Ajout produit : <nom>"` puis
   `git push origin claude/site-product-overview-1t2de`.
7. **Confirmer** à l'utilisatrice l'URL de la fiche (`/produit/<slug>`) et lui
   demander de vérifier (rappel : recharger en navigation privée, le déploiement
   prend 2-3 min).

> En cas d'information manquante ou ambiguë (nombre de faces gravables, prix,
> couleurs disponibles…), **poser la question à l'utilisatrice** plutôt que d'inventer.

---

## 11. ÉTAT DU PROJET — confirmé par l'utilisatrice (à lire avant de reposer des questions)
> Ces points ont déjà été confirmés. **Ne pas les redemander.** Mettre à jour cette
> section quand l'utilisatrice confirme un nouvel élément.

- **Stripe : en mode RÉEL (Live).** Les vrais paiements fonctionnent. (Confirmé.)
- **Frais de port : corrects.** Les tarifs de livraison correspondent. (Confirmé.)
- **Variables d'environnement Netlify configurées** : `STRIPE_SECRET_KEY` + webhook (live),
  `RESEND_API_KEY`, `FIREBASE_SERVICE_ACCOUNT`, `CONTACT_EMAIL`, `ANTHROPIC_API_KEY`,
  `ANTHROPIC_MODEL`, `NEXT_PUBLIC_SITE_URL`.
- **Assistant admin (Claude)** : activé et fonctionnel.
- **E-mails** : confirmation cliente + alerte commande (vérifier les spams), suivi colis,
  annulation — tous à l'image de la marque (logo + or/crème).
- **Reçu Stripe** : logo + couleur or réglés ; numéro perso retiré (informations publiques Stripe).
- **POLITIQUE REMBOURSEMENT — RÈGLE FERME (déjà confirmée, NE PLUS REDEMANDER)** : les **produits
  personnalisés ne sont JAMAIS remboursés** (droit de rétractation exclu, art. L221-28 ; clause déjà
  dans les pages Retours/CGV). → Ne JAMAIS proposer remboursement/retour/avoir pour un article
  personnalisé. Si une commande « retrait » n'est pas venue chercher : on garde, **pas de remboursement**.
- **Atelier en Val-d'Oise (95)** ; domiciliation légale 6 rue d'Armaillé 75017 Paris = **correcte**, ne pas la remettre en question.
- **URSSAF : déclaration FAITE** (activité déclarée à l'URSSAF — confirmé par la gérante le 11/07/2026). Ne plus le redemander ni le rappeler.
- **Retrait en main propre** : déco/mariage **uniquement** (jamais les bijoux = livraison seule), gratuit,
  sur rendez-vous, limité par code postal (95 + voisins : 78, 92, 93, 75, 60), adresse jamais publiée.

### TEXTE RETIRÉ DES CRISTAUX — TEMPORAIRE (07/07/2026, À REMETTRE quand la gérante le dira)
> Le champ « texte à graver » a été retiré des cristaux ; **tout est sauvegardé en commentaire** dans `src/lib/products.js` (chercher « TEXTE RETIRÉ TEMPORAIREMENT »). Pour remettre : décommenter les champs `texte`/`police`.
- **Blocs vertical + horizontal** : photo uniquement (texte optionnel retiré, en commentaire).
- **Pyramide** (`pyramide-cristal-gravure-3d`) : passée de TEXTE → **PHOTO** (photo 3D + guide). Le texte d'origine (textarea+police) est en commentaire ; titre/tagline/description mis à jour en « photo ». Pour revenir au texte : remettre les 2 champs commentés, retirer le champ photo, et remettre les libellés « texte ».
- **Porte-clés cristal** (Cœur, Rectangle) : déjà photo uniquement (jamais de texte).

### PACKAGING / EMBALLAGES — construit le 17/07/2026 (masqué tant que non activé)
> Page **Gestion → Catalogue → 📦 Packaging & emballages** (`/gestion/emballages`, `src/app/gestion/emballages/page.jsx`).
- **Bibliothèque** d'emballages dans `settings.packaging` (`[{id,name,desc,buy,sell,weight,photo}]`) + **attribution par produit** `settings.productPackaging` (`{slug:{on,ids,free}}`). Sanitizers dans `/api/admin/settings`. Config de DÉPART pré-remplie (prix/règles de la gérante) dans `src/lib/packagingSeed.js` (s'affiche tant qu'elle n'a rien enregistré → elle ajoute juste les photos).
- **INTERRUPTEUR MAÎTRE** `settings.packagingLive` (défaut **false**) : tant qu'il est false, `getCatalog` n'attache PAS `product.packaging` → **RIEN sur le site** (fiches inchangées). L'admin a le toggle « visible sur le site ». Activation = la gérante coche + Enregistre (ou on met `packagingLive:true`).
- **Fiche** (`ProductDetail.jsx`) : si `product.packaging.on`, sélecteur « Votre emballage » en mode **choisir UNE formule** (radio) : Sans emballage / Sac / Boîte / Microfibre / Pack (mis en avant « meilleur choix »). Prix recalculé côté serveur au checkout (`packagingExtra` dans `src/lib/packaging.js`, appelé dans `/api/checkout`), poids ajouté au colis, emballage écrit sur la commande (description Stripe).
- Prix confirmés : Sac 1,20 · Boîte cadeau 3 (colliers) / 5 (bracelets) · Microfibre 1,90 · **Pack Collier 5,50**. Règles : sac+microfibre sur tous les bijoux · boîte cadeau (carrée) sur colliers + 3 bracelets fins (Femme Cœur/Papillon/Acier) · boîte cadeau (allongée) sur les autres bracelets. Maquettes validées : `docs/maquettes/admin-packaging.html` + `packaging-client-pack.html`. **Reste à trancher** : Pack Bracelet (oui/non) — non créé pour l'instant.

### RÈGLE — RIEN SUR LE SITE SANS VALIDATION (17/07/2026, demande explicite après incident)
- **INTERDIT de modifier le site visible** (fiches, pages, textes clients) **sans l'accord explicite de la gérante**. Le circuit est TOUJOURS : **maquette d'abord → elle valide → « applique » → alors seulement on touche au site.**
- En cas de doute sur ce qu'un « oui » valide exactement : **demander**, ne pas déduire.

### ⛔ RÈGLE RENFORCÉE — « MASQUÉ » NE VEUT PAS DIRE « PAS SUR LE SITE » (20/08/2026, incident)
> La gérante avait demandé une **maquette** du support téléphone. Pour lui « montrer la vraie page »,
> j'ai créé le produit dans `products.js` avec `hidden:true` et je l'ai poussé. Invisible pour les
> clientes, certes — **mais c'était quand même son site, sans son accord.** Elle l'a très mal pris,
> à juste titre. Produit et images supprimés, code remis à l'identique.
- **Ne JAMAIS modifier le code du site — même un produit masqué, même un réglage invisible, même
  « pour montrer » — tant que la gérante n'a pas écrit « applique » / « publie ».**
- Une maquette reste dans `docs/maquettes/` + artifact. Elle ne se construit PAS dans le site.
- Si montrer le vrai rendu impose de construire (aperçu privé `?apercu=niv2026`), **lui demander
  d'abord** : « pour vous montrer la vraie page, je dois la créer en mode masqué, d'accord ? »
- Le doute se tranche TOUJOURS dans le sens : je ne touche pas, je demande.

### RÈGLE — NE PAS MODIFIER LES MAQUETTES SANS DEMANDER (23/07/2026, demande explicite)
- **INTERDIT de modifier une maquette (artifact) sans demander d'abord l'accord de la gérante.** Même pour une « amélioration » évidente : on **propose et on attend son feu vert** avant de toucher/republier une maquette existante.
- Vaut pour TOUTES les maquettes (gobelet, carafe, cristal, thème, etc.). Republier une maquette = une modification → demander avant.
- Exception : si elle demande explicitement le changement, on le fait (c'est déjà son accord).

### MÉTHODE DE MAQUETTE — GARDER LA MÉTHODE CLASSIQUE (22/08/2026, demande explicite)
> Testé l'outil `/design` (canvas Claude Design éditable) pour une maquette de hero. **La gérante n'a pas aimé,
> elle veut qu'on reste sur la méthode habituelle.**
- **Ne plus utiliser `/design`** pour les maquettes du site. Revenir systématiquement à la méthode classique :
  page HTML autonome avec les **vraies feuilles de style de nivcreation.fr** (récupérées avec curl), testée avec
  Chromium headless (aucun débordement, texte lisible, pas d'erreur JS) avant d'être montrée, publiée en artifact.
- Cette règle est permanente, ne pas reproposer `/design` sauf si elle le redemande elle-même.

### RÈGLE DE COMMUNICATION (importante)
- **NE PLUS répéter** les rappels SIRET / médiateur / légal : l'utilisatrice est au courant et s'en occupe elle-même. Ne pas la « contrôler ».
- Quand elle demande quelque chose : **le faire**, sans re-justifier ni multiplier les avertissements. Réponses courtes.

### MAQUETTES CRISTAL 3D SUR MESURE — ENREGISTRÉES (08/07/2026, à appliquer quand la gérante le dira)
> Deux maquettes validées en test, **sauvegardées telles quelles** dans `docs/maquettes/`. Quand la gérante dit « mets-le / applique », reproduire **EXACTEMENT** (règle maquettes). Décision : proposer **LES DEUX** (modèles prêts + photo perso), **même prix que les blocs par taille** (Petit 39,90 · Moyen 59,90 · Grand 99,90 · XL 149,90).
- **`docs/maquettes/cristal-surmesure-section.html`** : section à ajouter en haut de `/cristaux` — titre « Gravez ce que vous voulez dans le cristal », tags (Photo/Animal/Dessin/Logo/Objet — **PAS** Couple&famille, déjà couvert par les blocs photo), 3 étapes, **galerie de 8 exemples** (cœur, sirène, dessin enfant, baleines, oiseaux, colibri, portrait, objet/échecs — images fournies par la gérante, IMG_9083..9089 + 8958), 2 cartes format (vertical/horizontal) → boutons vers les blocs.
- ~~`docs/maquettes/cristal-configurateur.html`~~ **SUPPRIMÉE le 07/10/2026** à la demande du gérant (« utilise cette maquette, l'autre tu peux la supprimer ») : remplacée par `cristaux-graves.html` (voir section « CRISTAUX DÉJÀ GRAVÉS »).
- **À vérifier côté gérante** : que le fournisseur peut produire ces modèles (cœur, sirène, échecs… = modèles standards, normalement oui).

### MAQUETTE EN ATTENTE — NOUVEAU THÈME « L'ÉCRIN » (enregistrée le 06/07/2026, à appliquer PLUS TARD)
> La gérante a demandé d'**enregistrer la maquette telle quelle** pour l'appliquer plus tard. Quand elle dira « applique le nouveau thème » : **reproduire EXACTEMENT** cette maquette (règle ci-dessous), sans réinventer.
- **Fichier** : `docs/maquettes/theme-ecrin.html` (autonome, images intégrées — ouvrir dans un navigateur pour revoir). Artifact : https://claude.ai/code/artifact/3e4f0c71-7b5c-4288-84cf-831970af0ab7
- **Contenu** : 2 vues avec boutons de bascule en haut — 🛍️ le SITE (accueil) et ⚙️ l'ADMIN (Gestion).
- **Principe** : mêmes couleurs de marque (or #c9a24b/#a98935/#e2c67e, crème #fbf7ee/#f3e8d3, encre #1a1206/#241a0c), nouveau décor « écrin de bijouterie ».
- **Site** : bandeau d'entrée SOMBRE (encre + halo or, photo cristal dans cadre doré double filet + reflet balayant + trait laser qui se grave sous le titre) · ruban marquee doré défilant (France ✦ 4,9/5 ✦ Europe…) · univers en mosaïque asymétrique 4 photos avec zoom au survol · cartes produit à cadre fin doré (photo zoome, carte se soulève, liseré blanc intérieur au survol) · 3 étapes « Comment ça marche » (bord haut doré) · avis en grande citation serif italique qui tourne toutes les ~5 s · bande finale sombre « Sur mesure » · apparitions douces au scroll (IntersectionObserver `.rv/.in`), `prefers-reduced-motion` respecté.
- **Admin** : menu latéral SOMBRE groupé (vraies rubriques de /gestion) avec pastilles dorées de compteurs · « Bonjour 👋 » + 4 tuiles chiffres (liseré or à gauche, tabular-nums) · commandes avec chips de statut (À préparer sable/or, À graver mauve, Expédiée verte, Livrée grise) · stock en barres (orange = bas, rouge RUPTURE) · panneau « À faire aujourd'hui » · panneau Assistant. Mobile : menu horizontal défilant.

### RÈGLE — RESPECTER LES TESTS / MAQUETTES VALIDÉS (TRÈS IMPORTANTE, demande explicite)
- Quand une **maquette / un test** (artifact) est validé par la gérante, il faut le **REPRODUIRE FIDÈLEMENT** sur le vrai site — **copier** le rendu du test, juste **l'adapter** aux couleurs/structure du site. NE PAS réinventer un rendu différent, sinon « les tests ne servent à rien ».
- **TESTER SOI-MÊME le rendu** (rendu HTML → screenshot via Chromium headless : `/opt/pw-browsers/chromium-1194/chrome-linux/chrome --headless --screenshot=...`) AVANT de dire à la gérante que c'est bon. Ne pas lui faire vérifier chaque détail.
- Ex. aperçu cristal 3D : la photo du client s'affiche dans un **bloc de verre** (comme la maquette `apercu-fiche-cristal.html`) : verre bleuté clair + `mix-blend-mode:luminosity` + `filter:grayscale(1) contrast(1.18) brightness(1.12)` opacity .74 + reflet animé. Le grand aperçu remplace l'image du haut dès l'upload (`.crystal-hero` dans `ProductDetail.jsx`).

### Reste à faire avant l'ouverture publique
- **Ouvrir le site au public** : décocher « Activer le code d'accès » dans gestion → Apparence (site encore privé en attendant).
- **SIRET** : `105 914 774 00010` renseigné dans Mentions légales + CGV (fait le 25/06/2026).
- **Catégories & ordre (admin)** : page `/gestion → Catalogue → 🗂️ Catégories & ordre` (`TaxonomyAdmin.jsx`). L'utilisatrice peut ajouter/renommer/supprimer/réordonner les catégories ET sous-catégories, et réordonner les produits dans chaque catégorie (flèches ▲▼ + Enregistrer). Stocké en base (`taxonomy` dans le blob catalogue, via `getTaxonomy`/`saveTaxonomy`), repli sûr sur le code (`CATEGORIES`/`SUBCATEGORIES` de products.js). La boutique fusionne via `src/lib/taxonomy.js` (`resolveCategories`/`resolveSubcategories`/`resolveProductOrder`/`makeProductSorter`). NB : renommer ne change que le libellé, pas l'identifiant (slug) — la logique produit (bijoux −10 %, crystal3d…) reste intacte.
- **Bijoux** : prix de référence à +25 % ; re-appliquer la remise −20 % (Promotions → Remise rapide) pour retomber sur les prix d'origine.
- Finir photos + stocks sur les produits restants.

### MIGRATION FIREBASE — EN COURS DE BASCULE DNS (maj 11/06/2026 soir)
- Netlify a atteint 100 % des minutes de build → migration vers **Firebase App Hosting**.
- Code prêt : stockage commutable via `DATA_BACKEND=firestore` (Firestore, cache 60 s, Storage pour .glb), `apphosting.yaml`, routes `/api/admin/export` + `/api/admin/import`.
- **Le site Netlify reste EN LIGNE et prend les commandes pendant toute la migration.** Ne PAS définir `DATA_BACKEND` sur Netlify.

**FAIT (Firebase App Hosting opérationnel) :**
- Backend `niv-creation` en `europe-west4`, Node 24, projet `niv-creation` (n° 619294563828), plan Blaze.
- URL Firebase : **`https://niv-creation--niv-creation.europe-west4.hosted.app`** — testée OK (commande + paiement + annulation + remboursement fonctionnent).
- 8 secrets créés dans Secret Manager + accès accordé via `firebase apphosting:secrets:grantaccess` (l'IAM manuel ne suffit PAS — toujours utiliser la CLI).
- `STRIPE_SECRET_KEY` : l'ancienne était révoquée → recréée dans Stripe, mise à jour (version valide `sk_live_`, compte `acct_1Te7Ku0So3AjxkUO`).
- Webhook Stripe Firebase créé (`/api/stripe/webhook`, events completed/expired/payment_failed) → `STRIPE_WEBHOOK_SECRET` mis à jour.
- Données migrées une fois (export Netlify → import Firebase : 7 sections catalogue).
- Bug corrigé : label custom_field cadeau > 50 car. (limite Stripe) — commit `493f10d`.

**BASCULE DNS — FAITE (vérifiée le 26/06/2026).** `nivcreation.fr` ET l'adresse `…hosted.app` renvoient désormais le MÊME backend Firebase (en-tête `cache-tag: 619294563828:niv-creation` sur les deux → projet niv-creation). Il n'y a donc plus qu'UN seul backend en ligne (Firebase/Firestore). Reste à VÉRIFIER/CONSOLIDER : une commande tombée sur l'ANCIEN Netlify juste avant la bascule peut ne pas être dans Firestore — à recopier si elle existe (export Netlify → import Firebase).

**Historique — BASCULE DNS (domaine chez HOSTINGER, pas OVH ni Netlify) :**
- DNS géré sur **hpanel.hostinger.com** → nivcreation.fr → DNS / Serveurs de noms. (NS = `dns-parking.com`.)
- Étape 1 FAITE : TXT `fah-claim=016-02-eb4357c4-...` + CNAME `_acme-challenge_goaabsql7whIflx` ajoutés et **propagés** (vérifiés OK). Reste à cliquer « Valider les enregistrements » dans Firebase.
- Étape 2 À FAIRE = LA BASCULE : remplacer l'ALIAS `@ → apex-loadbalancer.netlify.com` par l'IP Firebase **`35.219.200.110`** (+ retirer les A Netlify `75.2.60.5` / `99.83.231.61`). C'est CE changement qui bascule le trafic.
- **AVANT la bascule : refaire une migration données Netlify → Firebase** (récupérer dernières commandes/stock). À faire à une heure creuse.
- **APRÈS la bascule : VÉRIFIER LES COMMANDES SUR LES DEUX BACKENDS** (Netlify Blobs + Firestore) car pendant la propagation DNS des commandes peuvent tomber sur l'un ou l'autre. Consolider le tout côté Firebase. ← demande explicite de l'utilisatrice.
- NB : la remise bijoux est désormais **dans le code** (−10 % permanent, catalog.js) — la ligne « +25 % / −20 % » ci-dessus est obsolète.

### Actions externes en attente (à faire par l'utilisatrice — RAPPELER si elle demande « où on en est »)
- **Google Merchant Center** (gratuit, visibilité Google Shopping) : créer le compte, vérifier le site, puis ajouter le flux **`https://nivcreation.fr/flux-google.xml`** (Produits → Flux → Flux planifié). Le flux est déjà généré par le site.
- **Stripe → Webhooks** : cocher l'événement **`checkout.session.expired`** (nécessaire pour la relance e-mail des paniers abandonnés — déjà codée).
- **Resend** : vérifier le domaine `nivcreation.fr` (SPF/DKIM/DMARC) pour que les e-mails arrivent en boîte de réception et pas en spam.

### Fenêtre « Ajouter / Modifier un produit » enrichie (maj 26/06/2026)
> Inspirée des systèmes des autres apps (Crafia / app de gestion Niv) mais **adaptée au site** (modèle products.js).
Briques dans `src/components/admin/ProductFormParts.jsx` (`MarginBox`, `EngravingBuilder`, `SeasonalFields`, `makeTierVariant`), branchées dans `ProductsAdmin.jsx` (création ET édition). Stockage : champs `cost`, `lowStockThreshold`, `seasonal`, `personalizationFields` gérés dans `catalog.js` (applyOverride) + route `/api/admin/catalog` (sanitizers `sanitizePersonalizationFields`/`sanitizeSeasonal`).
- **Coût + marge en direct** : champ coût → marge €/% + voyant (pas de « prix conseillé » trompeur : le bois coûte ~0 €, le prix se fixe au marché/temps).
- **Gravure configurable** : ajouter/réordonner les champs (texte, texte long, choix, police, couleur, photo, note) avec libellé/facultatif/maxLength/options. En édition, l'override `personalizationFields` n'est envoyé QUE si modifié (préserve les produits à `engravingPricing` complexes — avertissement affiché).
- **Tarifs dégressifs** : bouton « + Tarif dégressif (lot) » → génère une variante « Lot de N (X €/pièce) ».
- **Stock** : seuil d'alerte `lowStockThreshold`. **Saisonnier** : `seasonal {name,start,end,hideOutOfSeason}` → masqué hors période (récurrence annuelle MM-JJ, filtré dans `getCatalog`).
- **Mise en avant accueil** : case `featured` (override) → page d'accueil lit les produits `featured` (repli `FEATURED_FALLBACK` dans `src/app/page.jsx`).

### Fonctionnalités livrées (rappel)
Modèles 3D (.glb) téléversables · suivi de colis (admin + cliente + e-mail) · commandes
(annuler/supprimer/rembourser/livrée + filtres/recherche) · assistant (masquer, prix, textes,
ajout/suppression, stock, promos) · boutique rangée par thème · remise rapide par catégorie ·
prix conseillé · bouton accueil « Idées cadeaux ».

## ⛔ MISE EN LIGNE EN ÉCHEC « spec.traffic: may not contain more than 2000 tags per-project per-region » — 02/12/2026 23 h 17
- Cause : chaque mise en ligne Firebase App Hosting ajoute une « étiquette » (tag) de trafic au service Cloud Run ; au bout de 2000, plus aucune mise en ligne ne passe (site figé sur la version d'avant, il marche quand même). Ce n'est PAS le code : la construction locale passe.
- Remède (Cloud Shell de la console Google Cloud, projet niv-creation) : `gcloud run services list --region europe-west4` puis `gcloud run services update-traffic <service> --region europe-west4 --clear-tags` (le trafic reste sur la version en ligne), puis relancer une mise en ligne. Je n'ai pas d'accès Google Cloud depuis la session (gcloud sans identifiants) : c'est le gérant qui lance.
- Prévention : moins de petites mises en ligne (règle « notes en commit local, pousser en une fois »).
- ✅ **RÉSOLU LE 03/12/2026 à 14 h 50** : `gcloud run services update-traffic … --clear-tags` échouait (« ALREADY_EXISTS: Revision named 'niv-creation-build-2026-12-02-018' with different configuration already exists » : gcloud réécrit le modèle de la révision posée par App Hosting). **Ce qui a marché** (Cloud Shell, projet niv-creation) — changer SEULEMENT le trafic par l'API v2 :
  `curl -s -X PATCH -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "Content-Type: application/json" "https://run.googleapis.com/v2/projects/niv-creation/locations/europe-west4/services/niv-creation?updateMask=traffic" -d '{"traffic":[{"type":"TRAFFIC_TARGET_ALLOCATION_TYPE_REVISION","revision":"<révision à 100 %>","percent":100}]}'`
  (la révision à 100 % se lit dans la sortie de la commande gcloud). Mise en ligne suivante (3cd71358) : succès à 15 h 03 (~12 min, plus longue que d'habitude).
