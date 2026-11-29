# Prix de la gravure : règles successives

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## ⏪ GRAVURE : RETOUR AUX PRIX D'AVANT LE 15/11 + 1re GRAVURE OFFERTE SUR MARQUE-PAGES, SUPPORT, CARNET — 19/11/2026 (gérant : « je veux que tu reviennes juste comme avant, pour les bijoux et pour les autres, comme avant le 15 ») — PRÉPARÉ, À POUSSER SUR SON « POUSSE »
- Annulé : « la moins chère est offerte » (15/11, 083f2a6a + c0855cb6), « une seule gravure offerte » bijoux (16/11, 8bf137e4), plaques de naissance /
  numéro de table / coffrets de marque-pages (16/11, be4762ca, le cache des photos est GARDÉ), verres (18/11, 2eba74a4), « offert » du support (15/11).
- Donc : **bijoux** chaque texte +3 €, rien d'offert (règle du 18/10 ; Collier Quatre Mots garde sa 1re face offerte du 02/11) · **verres** règle du 19/10 + 21/10
  (verre 1 : un élément offert — logo OU 1er texte —, chaque texte en plus +3 € ; chaque autre verre compté en ÉLÉMENTS, gérant 19/11 : « un élément gravé trois euros, deux éléments cinq euros » → logo seul ou texte seul +3 €, logo + texte ou texte + date +5 € ; face + fond +7 €) · **gobelet** 1er élément compris · **marque-pages** dessin / photo +4 €,
  texte +3 €, **la 1re gravure offerte, une seule par ligne, coffret compris** (gérant, 19/11 : « marque-pages, le premier offert », `mpGravureOfferte`) · **support** le 1er élément gravé OFFERT puis +3 € chacun, motif ajouré toujours +5 € (gérant, 19/11 : « une gravure offerte, après facturer » ; prix des tailles du 15/11 GARDÉS) · **plaques de naissance / numéro de table** comme avant ·
  **carafe** chaque texte +3 €. **carnet** texte 3 €, dessin / photo 4 €, la 1re gravure offerte, une seule (gérant, 19/11 : « carnet, pareil, juste une gravure offerte », `cnElements`).
- Les 14 bijoux Nihao du 16/11 : drapeau retiré, notes « Gravure +3 € ». Test `test-moins-cher` supprimé. Tous les tests au vert, build OK.
- **Code « gravure offerte » (19/11, gérant : « il faut pas que le code fonctionne pour que le deuxième aussi soit offert, il y a qu'une gravure »)** : `gravureDejaOfferte(product)`
  (engravingPrice.js) = verres `regleVerres`, marque-pages, carnet, support, gobelet, Collier Quatre Mots → `prixPremiereGravure` = 0, et le paiement ne prend plus
  `mpPremiereGravure` / `cnPremiereGravure` / support : le code ne marche que sur les bijoux, le cristal et les autres créations sans gravure offerte. `npm run test-gravure-offerte`.
- ✉️ **Mail de Noël aux inscrites sans commande** (99, sans l'offre de septembre) : ENREGISTRÉ le 19/11 (« enregistre ce mail »), pas envoyé.
  Générateur `tools/mails/noel-inscrites.mjs <dossier>`, image `docs/maquettes/mail-noel-inscrites.jpg`. Code personnel, SANS date de fin (il ne veut ni date ni « c'est permanent »),
  liste des créations déjà offertes (verres 1er verre, marque-pages, support ; carnet RETIRÉ), photos bijoux / cristal / verres / marque-pages.
- ✉️ **Envoi du mail de Noël** (gérant 19/11 : « envoie », « les deux, pousse d'abord ») : `POST /api/admin/offre-gravure {action:"noel", dryRun?, test?, limite?}`
  → `runOffreGravureJob({noel:true})` + `src/lib/mailNoelInscrites.js` : mêmes exclusions que l'offre gravure (commande même annulée, devis, vrai échange,
  déjà servie, inscrite < 3 jours), code nominatif `GRAVURE-XXXXX` valable jusqu'au 10/01/2027 (gérant : « après Noël et nouvel an »), créé AVANT l'envoi, mémorisé dans `offreGravure` (jamais deux fois).
- 🔴 **ENVOI DE NOËL DU 19/11 (12 h 57 à 13 h 01) : 111 mails pour 76 inscrites** : 25 l'ont reçu plusieurs fois (15 deux fois, 10 trois fois), même code à chaque fois. Cause : `getOffreGravureSent()` lisait la liste « déjà servies » dans le cache de 60 s de chaque instance, les lots successifs revoyaient les mêmes inscrites. Corrigé : lecture FRAÎCHE par défaut. 2 adresses ont rebondi (marieeairon, agatheogot). ⛔ Avant tout envoi par lots : lecture fraîche de ce qui est déjà envoyé. ⛔ **RÈGLE (gérant, 19/11 : « je t'ai déjà dit de plus faire des erreurs ») : tout envoi à plusieurs personnes = un PREMIER petit lot, puis vérifier la boîte d'envoi (aucun doublon) avant de continuer ; à la fin, recompter adresse par adresse avant de dire « fini » ; au moindre doute, arrêter et le dire.**
- ✉️ **ENVOI GROUPÉ = UN SEUL MAIL À L'ATELIER (gérant, 19/11/2026 : « quand on fait des promos comme ça, il faut que tu m'envoies qu'un mail »)** : les mails d'un envoi à plusieurs clientes partent SANS copie à l'atelier ; `src/lib/recapEnvoi.js` (`noterEnvoiGroupe` / `envoyerRecapGroupe`) envoie UN récapitulatif à la fin (combien sont partis, adresses en échec). Mail de Noël / offre gravure : automatique quand il ne reste plus personne. Cagnotte : `POST /api/admin/mail-cagnotte {recap:true}` après le dernier envoi. Newsletter : déjà ainsi depuis le 27/10. ⛔ Tout nouvel envoi groupé fait pareil.
- ⛔ **Mail cagnotte NON envoyé le 19/11** : 33 des 34 l'avaient déjà reçu le 31/10 (gérant : « pour la cagnotte, on l'a pas envoyé aujourd'hui »).
- ✉️ **Mail « Votre cagnotte vous attend » pour Noël** : préparé le 19/11, pas envoyé. 85 cagnottes non utilisées (179,46 €), mais ⛔ gérant : « pas aux gens qui ont encore un délai pour demander le remboursement » → retirées : commande en cours (à préparer, en gravure, expédiée), livrée depuis moins de 14 jours, annulée / remboursée → **34 clientes, 64,41 €** au 19/11 (liste à refaire le jour de l'envoi).
  `tools/mails/cagnotte-noel.mjs <dossier>` (lit `cag-cible.json` = /api/admin/cagnottes + commandes), image `docs/maquettes/mail-cagnotte-noel.jpg`. « Bonjour, » sans prénom
  (noms parfois inversés ou adresses), montant, mode d'emploi (se connecter avec cette adresse, cocher « Utiliser ma cagnotte fidélité », jusqu'à 50 % du panier), pas de date.
- Dans un mail client : donner le prix de la fiche (`node tools/prix-fiche.mjs`) ; plus de phrase « la moins chère est offerte », sauf pour le carnet.

## 🍷 VERRES : UNE SEULE GRAVURE OFFERTE PAR COMMANDE, LA MOINS CHÈRE — 18/11/2026 (gérant, flûtes de Miguel / MaryLuz : « change partout… le moins cher offert », logo = 3 €) — ✅ EN LIGNE LE 18/11/2026 (« Pousse », 2eba74a4)
- Remplace le forfait du 19/10 (2e verre +5 € logo et texte / +3 € logo ou texte seul). Six verres `regleVerres` (vin 36 / 47 cl, flûte, whisky, cocktail, tumbler, Fête des pères).
- `prixGravureVerres` (`src/lib/prixVerres.js`) : UNE gravure offerte (l'image / le logo / le modèle du verre 1, sinon son 1er texte) ; tout le reste à l'élément : logo / image / modèle `PRIX_LOGO_VERRE` = 3 €, chaque texte +3 €, face + fond +7 € par verre. Renvoie `offert`.
- Une seule par COMMANDE sur les verres : `opts.offre:false` pour les lignes suivantes (`/api/checkout`, `gravureVerreDejaOfferte`) ; panier : `gravOffVerre` sur l'article, ajouté une fois par ligne suivante (`CartContext`, ligne « Gravures des autres articles »). Carafe et gobelet : inchangés.
- Ex. flûtes lot de 2, 2 logos + 4 textes = 33,90 + 15 = 48,90 €. Grille (`GrillePrixVerres`), phrases de la fiche, agent e-mail réécrits. Tests : prix-verres 48, date-image, fêtes (le test carafe de date-image échouait déjà avant).

## 📷 PHOTOS QUI NE S'AFFICHAIENT PAS (429) + UNE SEULE GRAVURE OFFERTE SUR 4 PRODUITS DE PLUS — 16/11/2026 (gérant : « plein de photos qui s'affichent pas » ; « corrige les quatre et mets en ligne »)
- Photos : servies en `max-age=0, private` (le middleware passait sur chaque fichier) → aucun cache, chaque photo au serveur limité à 2 machines →
  refus 429 sur une page de 100 photos. Corrigé : `next.config.js` (vignettes 1 an `immutable`, produits / marque-pages / matériel / carnet / motifs /
  vectoriel / créateurs : 1 jour navigateur, 7 jours cache), `src/middleware.js` ne passe plus sur les fichiers, `apphosting.yaml` maxInstances 2 → 6.
- Une seule gravure offerte : plaque de naissance (prénom offert, date +3 €), plaque de naissance cœur (idem), numéro de table arche géométrique
  (numéro offert, année +3 €) — `moinsCherCompris` ; marque-pages en coffret : UNE gravure offerte pour tout le coffret (`mpGravuresLot`).
- ✅ Bijoux (16/11, « une seule gravure offerte pour toute la commande ») : la gravure offerte ne vaut que pour le 1er exemplaire du 1er bijou
  gravé du panier ; les autres paient tout. Fiche (total + phrase quand quantité > 1), panier (ligne « Gravures des autres bijoux », `gravOfferte`
  sur chaque article, `gravuresEnPlus` de CartContext), paiement (`gravureBijouDejaOfferte` / `surplusLigne` dans /api/checkout, ligne Stripe
  unique « × N » si le montant ne se partage pas). Ex. collier cœur gravé « Léa » × 2 = 22,41 × 2 + 3 = 47,82 €.
- Reste à trancher : déco de Noël en cristal (texte compris en plus de l'image, sa décision du 09/11).

## 💶 « LE MOINS CHER DE LA GRAVURE EST COMPRIS » SUR TOUT LE SITE — 15/11/2026 (gérant : « tu offres que le moins cher, on va faire ça pour tout le site » ; bijoux : « 1er texte offert » ; gobelet : « le moins cher, si c'est marqué photo gratuit tu l'enlèves, audit complète ») — ✅ EN LIGNE LE 15/11/2026 (« Mais en ligne », 8fe6ac3c, déploiement réussi, fiches vérifiées sur nivcreation.fr)
- Calcul commun `engravingPricing.moinsCherCompris` (`src/lib/engravingPrice.js` : `articlesGravure`, `gravureComprise`, `etiquettePrixGravure`) : parmi les gravures payantes choisies (textes, motifs, photo, suppléments à plat de GRAVURE), la moins chère est comprise. `{ inclusSi: ["photo"] }` / `{ inclusSi: { mode: [...] } }` = sauf si une gravure comprise existe déjà. Sur 33 fiches : 31 bijoux + bougeoir lotus + support ajouré (`true`), clé USB cristal (`inclusSi photo`), carafe (`inclusSi mode modele/lettre/photo`).
- Gobelet : `gobeletElements(fields, cfg)` marque compris l'élément le MOINS CHER (photo seule comprise ; photo + dessin = 6 €). Marque-pages : `mpPrixGravure` = la moins chère de CHAQUE marque-page comprise. Carnet : `cnPrixGravure` = une face comprise, la 2e +7 €. Support : déjà fait le 15/11 (`supOffert`).
- INCHANGÉS (une gravure y est déjà comprise) : verres (`regleVerres`), cristaux photo et déjà gravés, plaque de naissance, porte-clés cuir, pièce laiton, déco de Noël.
- ⛔ Mot choisi par le gérant le 15/11 : « OFFERT », jamais « compris » (« Offert plutôt »), sur la fiche, le panier, l'atelier, les guides, le support créateur (régénéré).
- Fiche : « (offert) » / « (+3 €) » calculés à côté de chaque case + phrase « La gravure la moins chère… est comprise ». Atelier / Vendu en plus : la gravure comprise à 0 €. Code « gravure offerte » : n'offre qu'une gravure PAYANTE (`prixPremiereGravure`, `mpPremiereGravure`, `supPremiereGravure`, panier et paiement).
- Textes réécrits (notes, libellés, descriptions, fiches détaillées, guides verres et marque-pages, résumé de l'agent e-mail). ⚠️ La description du Médaillon cœur ouvrable enregistrée dans GESTION dit encore « Couverture — gravure de texte à +3 € » : à corriger dans Gestion (clé admin absente de la session).
- Tests : `npm run test-moins-cher` (24) + textes-prix, options, marque-pages, traduction mis à jour. Navigateur 390 / 1280 : bracelet cœur gravé 22,41 €, double cœur 24,21 / 27,21 €, carafe texte seul 54,90 €, 0 erreur, 0 débordement. Anciens prix : `docs/prix-historique.md`.

## 🍷 VERRE 1 : LOGO **OU** UN TEXTE OFFERT — 21/10/2026 (gérant : « si mettre qu'un texte c'est gratuit… il faut choisir entre logo ou texte »)
- Complète la règle du 19/10 : sur le **verre 1**, UNE gravure est offerte — l'image / logo / modèle s'il y en a un, SINON le premier texte.
  Chaque texte en plus +3 €. Ex. whisky 1 verre texte seul 19,90 (avant 22,90) · texte + date 22,90 · logo + texte 22,90 (inchangé) ·
  texte seul face + fond 26,90. Les autres verres ne changent pas (+5 / +3). `prixVerres.js` (`remise1`, ligne « Verre 1 · premier texte :
  offert »), `GrillePrixVerres.jsx`, `npm run test-prix-verres` (30 vérifs).
- **« Il faut que les clients sachent »** : `texteOffertVerre1(product, fields, variantId, candidats)` (prixVerres.js, pur) dit QUEL texte est
  offert (le premier rempli dans l'ordre de la fiche, sinon le premier) — la MÊME fonction sert au prix et aux étiquettes : le champ offert
  affiche « (offert) » à la place de « (+3 €) » (`etiquetteChamp` dans `ProductDetail.jsx`, `px` dans `ParcoursGuide.jsx`, prop `verre1`),
  et une ligne au-dessus des champs : « Verre 1 : votre logo, votre image, votre modèle — ou un texte — est offert. Chaque texte en plus : +3 €.
  Voir les prix ». Les libellés de `products.js` gardent « (+3 €) » (contrôle `textesPrix` inchangé).

## 🍷 VERRES : NOUVELLE RÈGLE DE GRAVURE — ✅ EN LIGNE LE 19/10/2026 (gérant : « deuxième verre cinq euros logo et texte, qu'un truc sur les deux trois euros… oui »)
- Remplace la règle du 16/10 (frais « verres identiques » supprimés). **Verre 1** : logo / image / modèle offert, chaque texte +3 €.
  **Chaque autre verre** (2ᵉ, 3ᵉ…, identique ou différent) : logo + texte = **+5 €** · logo seul ou texte seul = **+3 €** · vierge 0 €.
  Face + fond +7 € par verre inchangé. Les 5 verres `regleVerres` (vin, flûte, whisky portrait, cocktail, Fête des pères).
- Ex. whisky : 1 verre logo + texte 22,90 · 2 logo + texte 45,90 · 2 logo seul 40,90 · 6 logo + texte 137,80 · 6 logo seul 124,80.
- `src/lib/prixVerres.js` (`PRIX_VERRE_SUIVANT`, `aImage` = un champ gravé qui seul ne coûte rien, `aTexte` = un champ payant),
  `GrillePrixVerres.jsx`, phrase des onglets de verres (`ProductDetail.jsx`), `npm run test-prix-verres` (16 vérifs).
- ⚠️ Incident du même jour : une version intermédiaire (texte +3 € sur chaque verre) est partie en ligne alors que le gérant avait
  interrompu (≈ 17 h 25 → retour arrière poussé aussitôt). Une commande de verres passée dans ce créneau a pu être surfacturée.

## 💶 PRIX D'UN BIJOU DONNÉ PAR LE GÉRANT = À PEU PRÈS LE PRIX PAYÉ, PRIX BARRÉ TOUJOURS EN ,90 — 18/10/2026
> Gérant : « quand je dois donner un prix… le prix que tu barres, il faut toujours finir par 0,90 €, et le prix que je vais te
> demander, je dois l'avoir à peu près dans le prix que les clients doivent payer ».
- Le montant qu'il donne (« à peu près 25 € ») = ce que la cliente PAIE, environ. On choisit le **prix barré en ,90** dont le
  prix payé (barré − 10 %, remise bijoux) tombe le plus près de son montant ; « un peu plus de 22 » = le premier au-dessus.
  Ex. 25 € → barré 27,90 → payé 25,11 · 24 € → barré 26,90 → payé 24,21 · 22 € → barré 24,90 → payé 22,41.
- Le prix payé ne finit PAS en ,90 (impossible avec −10 %) : c'est le barré qui finit en ,90. Toujours lui montrer
  « barré X,90 → payé Y » avant d'appliquer.
- Dans `products.js`, le prix du code = celui d'où `applyBijouxSale` calcule le barré (`roundTo90(code × 0,9)`) : choisir un
  code en ,90 qui retombe sur le barré voulu (barré 24,90 → code 27,90 ; 21,90 → 23,90 ; 26,90 → 29,90 ; 27,90 → 30,90 ;
  28,90 → 31,90). Même prix pour toutes les couleurs sauf demande contraire. ⚠️ Un prix réglé dans Gestion passe AVANT le
  code : comparer avec la fiche en ligne (le JSON de la page porte `price` et `compareAt`).
- Gravure des bijoux : +3 € par texte gravé, aucun offert (18/10/2026) ; photo gravée +8 €.

## 🍷 VERRES : RÈGLE DE PRIX DE LA GRAVURE + FICHE ATELIER DÉTAILLÉE + SAUVEGARDE — 16/10/2026 (✅ EN LIGNE, « applique »)
- **Sauvegarde avant tout changement** (gérant : « avant de modifier le site tu enregistres le site actuel ») : `docs/sauvegardes/2026-10-16/`
  sur la branche de travail = code en ligne `bcfd1c4f` + données (`/api/admin/export`, SANS les clés secrètes : GitHub les refuse, elles
  restent dans Firestore) + 36 commandes. ⛔ Ce dossier contient des données clientes : jamais sur la branche du site. Les branches
  nouvelles et les étiquettes git sont refusées depuis la session : la sauvegarde va sur la branche de travail.
- **Règle de prix de gravure des verres (validée par le gérant)** : les PRIX DES VERRES NE CHANGENT PAS. Verre 1 : image / logo / modèle
  offert, texte +3 € ; chaque verre différent +5 € tout compris ; verres identiques : rien pour 1-2, +2 € pour 3-4, +5 € pour 5-6
  (une fois par commande, au-delà de 6 non tranché). Pour TOUS les verres : vin (maquette https://claude.ai/artifact/WKfxo5sq9QsPezi51uPdkB),
  flûte, whisky, cocktail, Fête des pères (maquette https://claude.ai/artifact/BSTaqkB9c34WXkxBWzB6at). Hypothèses à confirmer :
  face + fond reste +7 € par verre ; la date compte dans les 5 € d'un verre différent. Fiche plus courte : règle en une ligne
  + « Voir les prix », détail du prix replié, texte de l'étape 2 en une phrase, description en cartes et tableaux.
  ⛔ **Les 4 cartes « Que voulez-vous graver ? » restent TOUJOURS affichées** (gérant : « pour que les gens voient tout ce qu'on peut faire
  pour tous les verres ») : ne pas les replier sur le choix fait.
- **Fiche atelier : consignes rangées face par face** (gérant, commande 0XIF6DDO pendentif : « je dois graver du haut vers le bas ou en bas,
  tout doit être détaillé ») : `src/lib/consignesGravure.js` (pur, `npm run test-consignes`) → `TableGravure` (fiche commande, page Atelier,
  fiche imprimée) : en tête sens d'écriture avec flèche, police, emplacement face / fond ; un bloc par face, faces VIERGES comprises ;
  autres réglages ; « Où et à quelle taille graver » en mots (layout enregistré à la commande) ; alerte si la place choisie contredit
  l'aperçu (cristal). ✅ Poussé et en ligne le 16/10.
- ✅ **RÈGLE DE PRIX APPLIQUÉE LE 16/10/2026** (gérant : « ça fait 10 fois que je te demande de faire applique les prix ») :
  · `src/lib/prixVerres.js` (pur, `npm run test-prix-verres`) = UNE fonction `prixGravureVerres` pour la fiche ET le paiement.
    Au-delà de 6 verres identiques : +5 € (pas tranché par lui, par défaut). Un verre vierge ne coûte rien.
  · `regleVerres: true` sur vin, flûte, whisky, cocktail, Fête des pères (+ `perGlassLot` sur la Fête des pères). Vin + flûte : le texte
    principal et le prénom sont devenus payants (+3 €, `textKeys: ["texte","prenom","date","initiale"]`).
  · « Chacun différent » dès 2 verres, y compris « À l'unité » × 2 (`pgCount` dans `ProductDetail`). Détail du prix replié
    (`.pv-detail`), grille des prix dans le volet (`GrillePrixVerres.jsx`, ancre `#prix-gravure-verres`), volet en tableau
    (`product.voletVerres`), descriptions en cartes (`.pd2-*`).
  · Paiement (`/api/checkout`) : si la gravure de la ligne ne se partage pas au centime entre les verres, la ligne Stripe part en
    quantité 1 avec `metadata.qte` (nom « … × N ») ; le webhook relit la vraie quantité et retire « × N » du nom. `slug` gardé
    (`apparierSpec`). ⚠️ **Avant, le panier n'envoyait PAS `perGlass` au paiement** (`src/lib/checkout.js`) : les verres
    « chacun différent » étaient payés comme le verre 1 — corrigé.
  · Panier : une ligne de verres a une quantité FIXE (`verresFixe`, jamais fusionnée) — pour changer le nombre de verres, on
    retourne sur la fiche.
  · Conseils photo (`/produits/guide-photo-gravure.png`) : s'ouvrent en fenêtre quand la cliente touche « Choisir une photo »
    (`PhotoUpload` prop `guide`), sur les verres et toute fiche à parcours ; plus affichés en permanence.
  · Vérifié : build · 6 jeux de tests · navigateur 390/1280 (vin 1 verre + texte, ×2 identiques, 2ᵉ différent,
    3 verres dont 1 différent : fiche = panier = paiement · cocktail lot de 2 + texte · fenêtre photo · 0 erreur, 0 débordement).

## 🔎 PRIX ÉCRITS ↔ PRIX PAYÉS SUR TOUTES LES FICHES + « MOTIF : AUCUN » À L'ATELIER — 17/10/2026 (« vérifie partout… je veux plus de problème » → « corrige »)
> Gérant, commande 0XIF6DDO (pendentif) : « y a pas de motif, il a pas choisi le motif ».
- **Pendentif géométrique** : DEUX clés `engravingPricing` dans le même objet → la 2e effaçait la 1re, les motifs (« le 1er offert,
  chaque suivant +3 € ») n'étaient JAMAIS payés. Fusionnées en une seule ; la note qui disait « gravure des 4 faces incluse »
  (faux : face avant incluse, autres faces +3 €) corrigée.
- **Médaillon cœur ouvrable** : la description enregistrée dans Gestion disait « +3 € par page, photo +5 € » alors que la fiche et
  le paiement font 5 € et 8 € → corrigée dans Gestion ; titre / accroche / fiche détaillée « 4 faces » → « 5 faces », finition Doré ajoutée.
- **Atelier** (`consignesGravure`) : une face gravée qui propose un motif non choisi porte « Motif : aucun (la cliente n'en a pas
  choisi) » ; « Gravure — page 1 », « Motif — page 1 », « Prénom — 1er cœur », « Texte à graver — verso » sont rangés par face
  (avant, le médaillon livre avait une fausse face « Motif » et ses textes à part).
- **Pour que ça ne revienne pas** : `controlePrixEcrits` + `supplementsPayes` (`src/lib/textesPrix.js`) → chaque « +X € » / « X € par
  face » écrit dans les notes, options, accroche, description (Gestion comprise) et fiche détaillée doit être un supplément vraiment
  payé, et des motifs annoncés payants doivent l'être ; branché dans la surveillance du catalogue (type `prix-ecrit`, priorité haute).
  `npm run test-textes-prix` vérifie aussi qu'AUCUNE propriété n'est écrite deux fois dans un objet de `products.js`.
  Les verres à règle de prix (`regleVerres`) restent contrôlés par `npm run test-prix-verres`.
