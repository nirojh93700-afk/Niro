# Noël et fêtes

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## 🎄 MAQUETTE « CRÉEZ VOTRE DÉCO DE NOËL » — 14/11/2026 soir (gérant, après la vidéo 57 : « fais-moi la maquette comment on va mettre que les maquettes Noël, et pour le téléphone tu le mets dans le téléphone ») — ✅ ENREGISTRÉES TELLES QUELLES LE 14/11/2026 SOIR (« Enregistre les maquettes, je te dirai pour mettre en ligne ») = page Noël VERSION 4 (GrGRNvh2GWaa6SrBKTfF49) + accueil réel VERSION 2 (PRFYptcqnjjP9uSaV5DJMP) : CE sont elles à reproduire à l'identique au « mets en ligne », ne plus les modifier sans sa demande. RIEN en ligne
- https://claude.ai/artifact/GrGRNvh2GWaa6SrBKTfF49 · `python3 tools/maquettes/creez-noel.py <page de base> docs/maquettes/assets/creez-le-votre <sortie>` (base = sortie d'un autre créateur ;
  sortie = index.html + page.html, publier les deux). Seulement les 3 créations de Noël (décoration à suspendre, décoration à prénom, maisonnette). Quatre vues : la page (bandeau rouge et or,
  3 créations, 8 modèles prêts, ligne « date limite pour Noël » à donner par lui) · la même page dans un téléphone (comme la vidéo 57) · le bloc sur l'accueil juste après « Ce Noël, offrez
  un cadeau unique » · l'entrée rouge « 🎄 Créez votre déco de Noël » du menu, juste après « Boutique ». Tout relié à l'interrupteur Noël (proposé). Prix : maisonnette dès 24,90 € (lui),
  décoration à suspendre dès 9,90 € et à prénom dès 12,90 € = mes propositions. La maquette « Créez le vôtre » (1UafcEcee7BUjU42SxZ3kN, enregistrée) n'est PAS touchée.
- v3 (même soir, gérant : « dans le menu, après Bébé & Enfant ; sur l'accueil une vraie maquette avec la page actuelle, plus bas, après les verres ») : entrée du menu juste après
  « Bébé & Enfant » · **accueil réel** https://claude.ai/artifact/PRFYptcqnjjP9uSaV5DJMP (`python3 tools/maquettes/accueil-creez-noel.py <curl https://nivcreation.fr/> docs/maquettes/assets/creez-le-votre <sortie>`) :
  la page d'accueil en ligne telle quelle, le bloc rouge « Créez votre déco de Noël » posé juste après « Ce Noël, offrez un cadeau unique » (lui-même après les verres), avant
  « Les dernières sorties », encadré de flèches rouges. ⛔ Le gérant : « tu mets rien en ligne, tu me montres avant ».
- v4 (même soir, gérant : « on va mettre que la maisonnette et la boule de Noël, l'autre on ne met pas ») : ⛔ **la décoration à prénom (renne / bonnet) est RETIRÉE** des deux maquettes ;
  seules la décoration à suspendre (boule de Noël) et la maisonnette restent (« Deux décorations à créer », 6 modèles prêts, trio de l'accueil = boule « Camille », cœur « Léa & Tom », maisonnette).
- ✅ Vue téléphone VALIDÉE et enregistrée le 14/11 soir (« ça c'est bon, tu peux enregistrer ») : `docs/maquettes/assets/creez-noel/deco-noel-telephone.jpg` (menu · accueil · page · boule et maisonnette).
  Décision proposée : la page Noël s'AJOUTE (rien n'est remplacé) ; plus tard elle deviendra la partie « Noël » de « Créez le vôtre ».
- 🗣️ Même soir, question du gérant sur le SUPPORT DE TÉLÉPHONE (« remplacer l'objet déjà en vente ou le mettre en plus dans la création ? ») : réponse donnée = le créateur REMPLACE la fiche
  « Support téléphone en bois gravé » (même adresse `/produit/support-telephone-bois-grave`, mêmes photos, avis et référencement gardés ; il fait déjà texte / dessin / photo / lettre fleurie,
  + formes, tailles, motif ajouré) ; le « Support ajouré feuilles et lierre » reste tel quel (motif absent du créateur) ; dans « Créez le vôtre », une carte renverrait vers cette même fiche.
  Image téléphone : `docs/maquettes/assets/creez-noel/support-telephone-telephone.jpg`. ✅ Tranché et mis en ligne le 14/11 soir (section au-dessus).

## 🎄 RUBRIQUE « FÊTES » DANS GESTION (NOËL D'ABORD) — ✅ MAQUETTE ENREGISTRÉE TELLE QUELLE LE 28/10/2026 (« enregistre la maquette », version 1) — RIEN en ligne
> Gérant : « un nouveau truc pour Noël… des gravures vraiment pour Noël… des sacs, des boîtes pour Noël… que pour les verres, la carafe,
> les supports téléphone, le cristal, tout ce qui est gravure, pas le mariage, pas les bijoux… dès que je décoche, tout ce qui a rapport
> avec Noël doit disparaître, ça doit revenir normal… une alerte deux mois avant… après ce sera la Saint-Valentin etc.… il faut des
> numéros sur les images pour que le client sélectionne comme pour les autres… je veux pas de bug ».
- **Artifact** https://claude.ai/artifact/215micVgntigmyRFXsG49e (version 1 = CELLE à reproduire au « applique », ne pas la modifier sans sa demande) · générateur `tools/maquettes/fetes-noel.py <dossier css> <capture
  /produit/verre-a-vin-grave> <sortie>` (+ `fetes-noel-export.mjs` qui lit le parcours du vin dans `products.js`) ; css = les 3 feuilles en ligne,
  capture = `curl nivcreation.fr/produit/verre-a-vin-grave`. Le HTML (2,4 Mo) n'est PAS commité (règle du 10/10). Vérifié Chromium 390 / 1280 :
  0 débordement, 0 erreur JS, 44 vérifications (`scratchpad/t-fetes.mjs`) : 30 + 25 modèles, filtre Noël, n° 3 + « Camille » + boîte = 25,80 €,
  éteint → 30 modèles, plus d'emballage, 17,90 €.
- **Images** : `docs/maquettes/assets/noel/01…27-*.{jpg,png}` = ses 16 images + les 9 lettrages du zip (« Douce magie d'hiver » reçue en
  double : gardée une fois) + 2 images renvoyées le 28/10 soir (n° 26, 27 — v8). **Numérotées Noël n° 1 à 27, LE MÊME numéro dans Gestion et sur toutes les fiches** (à part des numéros des
  modèles de chaque verre, pour que l'atelier lise « Modèle de Noël n° 7 » partout).
- **Vue ① Gestion → Fêtes** (nouveau groupe du menu) : une ligne par fête (Noël 25/12/2026 · Saint-Valentin 14/02/2027 · Pâques 28/03/2027 ·
  Fête des mères 30/05/2027 · Fête des pères 20/06/2027, dates calculées), interrupteur, **alerte 2 mois avant** (bandeau rouge du tableau de
  bord + e-mail ; Noël : 25/10). Détail de Noël : produits concernés (gravés seulement : 5 verres, carafe, 3 cristaux, 2 supports téléphone
  cochés ; porte-clés cuir, pièce laiton, puzzle photo, marque-pages à lui de dire ; jamais bijoux ni mariage), les 25 images avec numéro,
  étiquettes (texte dans l'image, mots de Noël, ⚠ personnage protégé, niveaux de gris) et un prix par image, 2 emballages (sac, boîte : photo à
  venir, prix et stock à saisir), « déjà sur le site toute l'année » = les 2 cristaux déjà gravés Noël (🔒 jamais retirés, mis en avant).
- **Vue ② sur le site** (fiche RÉELLE du verre à vin) : Noël allumé = étiquette « 🎄 Noël » sur la carte « Un modèle décoré », chip « 🎄 Noël
  (n° 1–25) » dans la grille, 25 tuiles à badge rouge « Noël n° X » (légende « Dessin de Noël (+ prénom si vous voulez) »), prénom +3 € comme
  la règle du vin, bloc « 🎄 Votre emballage de Noël » (Sans / Sac / Boîte) avant le total ; éteint = la fiche d'aujourd'hui à l'identique.
- ✅ **Prix des images TRANCHÉS le 29/10 (v10)** : toute image de Noël = 1re gravure offerte (même avec un texte dedans) ; texte en bas +3 €, date +3 €.
- ⚠️ **À lui dire / à trancher** : n° 8 Tom et Jerry (Warner), n° 13 Mickey et Minnie (Disney), n° 15 le Grinch (Dr. Seuss / Universal) =
  personnages protégés ; n° 5 Père Noël bras croisés = image en niveaux de gris (demi-teintes), pas un trait ; textes anglais « Merry Christmas » ;
  photos et prix des sacs / boîtes ; le bandeau Noël de l'accueil et `/offrir/noel` gardent leur interrupteur Apparence (les relier ?).
- **À la construction (après « applique »)** : réglage `settings.fetes = { noel: { on, date, images:[{n, prix, masquee}], emballages, produits } }`
  (fusion par clé, jamais de remplacement en bloc), images dans `public/produits/noel/`, `ParcoursGuide` lit un groupe « Noël » ajouté par le
  catalogue (`getCatalog`) sur les produits cochés, `ProductDetail` ajoute l'emballage de fête (prix au paiement), `consignesGravure` écrit
  « Modèle de Noël n° X » avec la vignette, alerte J-60 dans le heartbeat + tableau de bord, `catalogAudit` signale une fête passée encore allumée.
- ✅ **28/10 soir : le gérant a envoyé lui-même les photos Temu** → `docs/maquettes/assets/noel/emballages/` (13 photos, une 14ᵉ en double
  écartée) : sachet métallisé rouge 12 × 17 cm (photos INEDACO) · boîte à ruban « Merry Christmas » 11,5 × 7 × 4,5 cm (vert, blanc, bleu
  nuit) · boîte rouge sapin doré 12 × 6 × 4 cm · étiquettes rouges 5,4 × 9 cm + ficelle · pochette bordeaux à languette dorée (taille ?) ·
  sac cabas bordeaux liseré or 19 × 15 × 7 cm. La maquette Fêtes (v1) n'est PAS modifiée sans sa demande.
  · Photos RENOMMÉES le 28/10 soir d'après SES associations (« A et K → 7, B C J → 3 et 5, D G → 4, E I → 6, F H N → 1, L M → 2 ») :
    le préfixe = la ligne de la facture Temu, la lettre = la photo envoyée (contrôle md5 fait). ⚠️ La 1re version les avait mal nommées.
    Sur les fiches : seulement les photos SANS cotes dessinées (gérant) : F, H · M · C, J · G · I · A.
    Page de choix des prix : https://claude.ai/artifact/QnWFRDN91PNo6J36VejXeN (coûts rendus : pochette 0,80 · sac 1,38 · boîte
    ruban 0,68 / 0,76 · boîte rouge 0,62 · étiquette 0,05 · sachet 0,13 €). Pour les BIJOUX ; prix à donner par lui.
- ✅ **28/10 soir — MAQUETTE FÊTES v2 (gérant : « C'est bon, mets ces prix avec le pack Noël et prépare-moi la maquette… intègre
  [dans] l'autre maquette de Noël… une maquette comment tu vas mettre sur le site »)** : même artifact 215micVgntigmyRFXsG49e, VERSION 2
  puis VERSIONS 3 à 9 le soir même (en attente de son avis). Générateur `tools/maquettes/fetes-noel.py <css> <capture vin> <sortie> <capture /produit/collier-coeur-grave>`
  (4ᵉ argument = la fiche réelle du collier ; ses photos `/api/img/<id>` sont lues dans le dossier de la capture, `<id>.jpg`).
  · **Gestion → Fêtes → « Emballages de Noël » = POUR LES BIJOUX** (plus les « sac / boîte à venir » des verres de la v1) : 6 cartes à SA
    photo (sans cotes) + l'étiquette offerte, menu prix, stock = quantités reçues, coût rendu et marge calculée. **Prix validés par lui le
    28/10** : sachet rouge 12 × 17 **0,90 €** (coût 0,13, 52) · pochette à languette dorée **3,90 €** (0,80, 40) · sac à anses bordeaux
    19 × 15 × 7 **4,90 €** (1,38, 20) · boîte à ruban « Merry Christmas » 11,5 × 7 × 4,5, vert sapin OU bleu nuit **3,90 €** (0,72, 48)
    · boîte rouge au sapin doré 12 × 6 × 4 **3,90 €** (0,62, 20) · **Pack de Noël = boîte à ruban (couleur au choix) + sac + étiquette
    7,90 €, barré 8,80** (= boîte 3,90 + sac 4,90 ; coût 2,15, 20) · étiquette rouge + ficelle **offerte** avec chaque emballage de Noël (0,05, 50). Boîtes = colis
    (règle du site) ; sachet et pochette = lettre suivie.
    **29/10 (gérant, capture iPhone) : sac à anses 4,90 €, pochette 3,90 €** (v12 de la maquette ; barré du pack recalculé). **Pack de Noël 7,90 €, barré 8,80 €** (gérant, 29/10, v13).
  · **Onglet ③ « Site : collier (emballages) »** = la fiche RÉELLE du Collier Cœur gravé (22,41 €) : Noël allumé = sous « Votre emballage »,
    APRÈS les 5 options actuelles (lues dans la capture : sans / sac 1,70 / boîte 3,90 / microfibre 2,70 / pack 6,50 barré 8,30), un
    séparateur « 🎄 Pour Noël » puis les 6 emballages de Noël (photo, prix, pastille « 🎄 NOËL » sur le pack), choix de la couleur de la
    boîte (vert sapin / bleu nuit) pour la boîte à ruban et le pack, ligne « l'étiquette est offerte » ; stock à 0 dans Gestion = option
    grisée « épuisé » ; un prix changé dans Gestion = la fiche suit. Noël éteint = la fiche d'aujourd'hui à l'identique (5 options).
    Onglet ② (verre à vin) : plus de bloc emballage (les emballages de Noël sont pour les bijoux).
  · ⛔ **v3 (28/10 soir, gérant : « la grosse boîte… si ça rentre pas il faut pas le mettre… fais en sorte que ça se déroule s'il veut et
    clique… sur le portable c'est trop, ça fait trop chargé »)** — DEUX COUCHES : la cliente garde son emballage habituel (sans / sac / boîte /
    microfibre / pack), et le bijou OU sa boîte va DANS l'emballage de Noël. **Ce qui ne rentre pas n'est pas proposé** : règle « Convient si le
    bijou est : seul / microfibre · sac cadeau · boîte carrée · boîte allongée · Pack » = cases par emballage dans Gestion (défaut d'après les
    tailles : sachet, pochette, boîte à ruban, boîte rouge, pack = bijou seul ou microfibre seulement ; sac de Noël 19 × 15 × 7 = aussi sac
    cadeau et boîte carrée ; boîte allongée et Pack boîte cadeau = rien, « à mesurer »). Sur la fiche : **UNE ligne repliée « 🎄 Ajouter un
    emballage de Noël · facultatif · dès 0,90 € · N choix · Voir ▾ »** sous « Votre emballage » ; un clic l'ouvre (Sans + seulement ce qui rentre,
    couleur de la boîte, étiquette offerte, « Fermer ▴ ») ; une fois choisi et refermé = résumé « 🎄 Emballage de Noël : Pack de Noël · bleu nuit
    +7,90 € · Modifier ». Changer d'emballage habituel pour un où le choix de Noël ne rentre plus = le choix de Noël se retire ; si rien ne
    rentre (Pack boîte cadeau) = une phrase grise, pas de ligne. Total = bijou + emballage habituel + emballage de Noël (22,41 → boîte carrée +
    sac de Noël = 29,21). Vérifié Chromium 390 / 1280 (`scratchpad/t-fetes2.mjs`, 70 vérifs) : 0 erreur JS, 0 débordement. Photo recadrée de
    la boîte verte : `assets/noel/emballages/3-5-boite-ruban-C-vert-recadree.jpg`. **À la construction : garder ces règles (`fit` par emballage),
    le bloc replié, et prévoir la boîte allongée des bracelets (sa taille est à mesurer avant de cocher quoi que ce soit).**
  · ⛔ **v4 (28/10 soir, gérant : « modèle décoré : mélange pas les dessins de Noël et les dessins standard… il faut que ce soit vraiment
    séparé »)** : la carte « Un modèle décoré » de l'étape 1 redevient EXACTEMENT celle du site (30 modèles, sans étiquette ni chip Noël) et,
    Noël allumé, une carte À PART **« 🎄 Un modèle de Noël »** (fond rosé, étiquette rouge) ouvre SA propre étape 2 « 🎄 Votre modèle de
    Noël » : grille des 25 seuls (filtres Tous / Dessins 16 / Mots de Noël 9), « Noël n° 1 » à « Noël n° 25 ». Changer de carte vide le
    modèle choisi. Noël éteint = la carte disparaît et un modèle de Noël choisi est vidé. ⛔ À la construction : **jamais les images de
    Noël dans la grille des modèles habituels** — un `mode: "noel"` à part dans `ParcoursGuide` (carte + grille + numéros « Noël n° X »),
    sur chaque produit coché. Vérifié 390 / 1280 : 84 vérifs, 0 erreur, 0 débordement (`z-index` ajouté au numéro des tuiles).
  · v5 (28/10 soir, « mets cette photo à la place de l'autre ») : photo du sachet rouge = celle qu'il a envoyée (sachet remis en main,
    table de Noël, filigrane INEDACO) → `assets/noel/emballages/7-sachet-rouge-O-remise.jpg` ; l'ancienne (A) reste dans le dossier, inutilisée.
  · **v6 (28/10 soir, gérant : « les prix que t'as mis, fais attention à prendre en compte aussi les livraisons »)** : règle du site RAPPELÉE et
    appliquée — sachet / pochette / sac de Noël (plat) = le bijou reste en **lettre suivie** (cliente 4,90 € ≤ 100 g, 6,50 € ≤ 250 g ; lui
    ≈ 4,45 / 5,77 €) ; boîte à ruban / boîte rouge / pack (boîte rigide) = **petit colis** comme la boîte cadeau actuelle (cliente 6,90 € à
    domicile, 4,90 € en relais ; lui ≈ 6,12 € Boxtal, 3,77 € relais) ; dès 45 € de bijoux la livraison reste offerte, donc le prix de chaque
    emballage doit couvrir sa marge seul (vrai pour les 6, marge ≥ 0,77 €). Le port se calcule au POIDS (72 g par bijou + emballages) :
    **poids ESTIMÉS à peser** — sachet 5 · pochette 20 · sac 25 · boîte ruban 60 · boîte rouge 45 · pack 90 g (champ « Poids » par
    emballage dans Gestion) ; ⚠️ microfibre 15 + pochette 20 + 72 = 107 g → 6,50 € au lieu de 4,90 : à trancher après pesée. Gestion : encadré
    « 📦 Livraison » + ligne lettre / colis sur chaque carte ; fiche : chaque option dit « reste en lettre suivie » / « part en colis », le bloc
    ouvert affiche « Livraison avec … : 4,90 € » ou « 6,90 € à domicile ou 4,90 € en point relais, offerte dès 45 € », le résumé replié aussi.
    À la construction : `colis:true` sur les boîtes et le pack (même règle que les ids `boite` / `pack` : `bijouEnBoite`), `weight` par emballage.
    92 vérifs, 0 erreur, 0 débordement.
  · **v7 (28/10 soir, capture iPhone : « les deux choix [de couleur], on voit pas trop, il faut que tu le fasses différemment entre le bleu et
    le vert »)** : le choix de couleur de la boîte à ruban / du pack = deux GRANDES tuiles photo côte à côte (photo 4:3, pastille de couleur
    vert sapin `#1f5a3a` / bleu nuit `#1f3561`, bordure et coche de la couleur, « · choisi »), la vignette de l'option et du résumé replié
    passent à la couleur choisie. Photo de la boîte bleue RECADRÉE sur la boîte (`3-5-boite-ruban-J-bleu-recadree.jpg`, l'original J avait
    80 % de blanc). Gestion : vignette + pastille + nom pour chaque couleur. ⛔ Règle : un choix de couleur se montre avec sa PHOTO en grand
    et une pastille de la couleur, jamais deux petites vignettes sombres.
  · **v8 (28/10 soir, gérant a RENVOYÉ ses 16 images : « t'as pas tout mis… tout ce qui manque tu rajoutes, ne mets pas en double »)** :
    contrôle par empreinte d'image (dhash) contre les 25 fichiers : 14 des 16 étaient déjà là (distance 0), **2 manquaient** → ajoutées
    SANS doublon : **Noël n° 26 « Renne aux bois décorés »** (tête de renne, boules et guirlandes, filigrane WIRESTOCK) et **n° 27 « Père
    Noël à lunettes, signe de paix »** (filigrane BUYANDCRAFT) → `assets/noel/26-…jpg`, `27-…jpg`, étiquette « ⚠ filigrane du vendeur »
    dans Gestion (image de banque, à vérifier avant de graver). Les n° 6 (crèche) et 9 (cerfs et traîneau) n'étaient pas dans ce renvoi
    mais restent. **27 images** partout (`NB_IMAGES`, `FETES[0].images`, KPI, grille : Dessins 18 · Mots 9). 94 vérifs, 0 erreur.
    ⛔ Méthode à garder : toute image renvoyée se compare par empreinte aux fichiers existants AVANT d'être ajoutée.
  · ✅ **ENREGISTRÉE TELLE QUELLE LE 28/10/2026 SOIR (« Enregistre la maquette telle quelle ») = VERSION 9** : c'est CETTE version à
    reproduire au « applique » ; ne plus la modifier sans sa demande.
  · ✅ **v10 (29/10, gérant : « les logos c'est gratuit… ajoute un texte en bas en plus c'est payant comme d'habitude ou la date… le logo
    comme le premier gravure, c'est gratuit »)** : RÈGLE TRANCHÉE — l'image de Noël choisie = la 1re gravure, **OFFERTE**, même si elle contient
    un texte (« Merry Christmas », mots de Noël 17–25) ; **texte en bas en plus +3 €, date +3 €**, comme d'habitude. Gestion : choix « Offerte
    (1re gravure) » / « Masquée » (plus de +3 € par image) ; fiche : champs « Texte en bas » + « Date » (+3 € chacun). Vérifié 390 / 1280
    (`scratchpad/t-fetes3.mjs`) : Noël n° 2 seul 17,90 → + texte 20,90 → + date 23,90 €, 0 erreur, 0 débordement. ⛔ Remplace les « prix
    PROPOSÉS » (+3 € par image avec texte) écrits plus haut.
  · ✅ **v11 (29/10, gérant : « tu fais comme sur le site »)** : le modèle de Noël choisi se remplit EXACTEMENT comme un modèle du site
    (`ParcoursGuide`) : phrase « Modèle de Noël n° X choisi ✓ — indiquez ce que vous voulez y faire graver (facultatif)… », champs
    `PARCOURS_CHAMPS` « Prénoms / nom / texte » et « Date ou année » avec « (facultatif, +3 €) », résumé une ligne par champ rempli ; les
    modèles habituels montrent aussi LEURS champs (n° 1 : prénoms seul ; n° 10 : prénoms + date). À la construction : `champs:["prenoms","date"]`
    sur chaque image de Noël, prix lus dans `engravingPricing` comme le site. Vérifié 390 / 1280 : Noël seul 17,90 → 20,90 → 23,90 €, 0 erreur.
  · **v9 (28/10 soir)** : le gérant a envoyé les versions PROPRES (sans filigrane) des n° 26 et 27 → fichiers remplacés (même
    numéro, même nom, empreinte vérifiée), étiquette « ⚠ filigrane du vendeur » retirée. 94 vérifs, 0 erreur.
  · **À la construction** : `settings.fetes.noel.emballages[]` (id, prix, stock, couleurs) fusionné par clé ; `ProductDetail` ajoute les
    options de Noël au sélecteur `packaging` des bijoux (`packagingExtra` au paiement, stock décompté comme les emballages de Matériel),
    `consignesGravure` / « Vendu en plus » écrivent « Emballage de Noël : pack, boîte bleu nuit » ; étiquette mise d'office.
- **Photos des emballages de Noël (commande Temu PO-069-16758227989111712 du 17/10, 13 lignes / 16 articles, reçue le 28/10)** : à récupérer sur
  les fiches Temu. Temu est bloqué dans les anciennes sessions : le gérant a créé le 28/10 l'environnement cloud « Temu » (temu.com, *.temu.com,
  kwcdn.com, *.kwcdn.com + les 3 adresses du site + gestionnaires de paquets) → le faire dans une NOUVELLE session sur cet environnement.

- 🔨 **CONSTRUIT SUR LE SITE LE 29/10/2026 (« Les deux » : pousser ce qui était prêt + construire Noël et le montrer AVANT de pousser) — ✅ EN LIGNE LE 29/10 (« Pousse », 0cc00e1f, déploiement réussi), NOËL ÉTEINT tant qu'il ne l'allume pas.**
  Réglage `settings.fetes` (`setFetes`, fusion clé par clé, lecture fraîche) ; absent = Noël éteint = site inchangé. `src/lib/fetes.js` (dates des
  fêtes, 27 images `public/produits/noel/`, 6 produits gravés, 6 emballages + étiquette offerte, `packagingNoelExtra`, `champsFicheAvecNoel`) ·
  Gestion → **Fêtes** (`/gestion/fetes`, API `/api/admin/fetes`) : interrupteur de Noël, produits, images (offerte / masquée), emballages (prix,
  stock, poids, « convient si », masquer) · bandeau du tableau de bord + e-mail d'alerte au gérant une fois par fête (`fetesAlerte.js`, heartbeat) ·
  fiches : carte « 🎄 Un modèle de Noël » à part dans `ParcoursGuide` (mode `noel`, champ `noelModele`, image = 1re gravure offerte, texte / date au
  tarif de la fiche), image posée sur la photo · bijoux : bloc replié « 🎄 Ajouter un emballage de Noël » (`packagingNoel {id, couleur}`, seulement ce
  qui rentre, boîtes et pack = colis), prix + poids + stock au paiement · atelier : « Modèle de Noël n° X » avec vignette, « Vendu en plus ».
  Stock de départ posé à la 1re activation (52 / 40 / 20 / 48 / 20 / 50) ; le pack décompte boîte à ruban + sac. `npm run test-fetes` (26 vérifs).
  Limites : cristaux photo et supports téléphone sans carte Noël (pas de parcours) ; autres fêtes sans images (interrupteur grisé) ; poids estimés.
  Au push : Noël reste ÉTEINT, il l'allume lui-même dans Gestion → Fêtes.
  · 29/10 : Noël ALLUMÉ par le gérant. Aperçu sur le verre = dessins DÉTOURÉS (`noel-NN-trace.png`, fond transparent ; le JPG
    gardait un carré blanc), poussé 11d5e6d8. **Cristaux déjà gravés** : pavé « 🎄 Noël » (après Dessins) avec les 27 dessins
    en blanc dans le bloc (`noel-NN-blanc.png`), mêmes tailles / prix / texte +5 € que les dessins, atelier « Modèle de Noël n° X »
    + image d'origine ; case « Cristaux déjà gravés » dans Gestion → Fêtes → Produits (`noelPourCristaux`).

## 🎄 PLAN NOËL 2026 + GOOGLE SHOPPING + PORT DES VERRES — ✅ ENREGISTRÉ LE 28/10/2026 (« Enregistre, on verra plus tard ») — RIEN en ligne
- Tout est dans `docs/EN-ATTENTE.md` (« PLAN NOËL 2026 ») : maquette https://claude.ai/artifact/2MMTv3xT4oeT1ZaAHnzZwo, dates limites proposées
  (jeu. 10 déc. / Express lun. 14 déc.), calendrier des newsletters et vidéos, 7 étapes Merchant Center (son compte), port des verres proposé
  7,90 / 9,90 / 12,90 €. Correction du flux Google (`cristal-deja-grave` retiré) commitée en local, NON poussée. Ne rien lancer sans sa demande.

## 🎄 NOËL 2026 — ✅ BANDEAU + PAGE EN LIGNE LE 25/09/2026 (« pour Noël tu peux mettre en ligne »)
> **CE QUI EST EN LIGNE** (maquette v4 `docs/maquettes/noel-sur-accueil-actuel.html` reproduite) :
> · `src/components/home/BandeauNoel.jsx` — bandeau rouge de Noël & or « Ce Noël, offrez un cadeau
>   unique », mosaïque 3×3 (cristal, verres, 5 bijoux GRAVÉS), **premier bloc de `page.jsx`**, donc
>   juste sous le logo + menu, AVANT l'entrée cristal (inchangée) ; lien → `/offrir/noel`.
>   ✅ **DÉPLACÉ LE 26/09/2026 (« OK vas-y tu peux pousser », après maquette
>   `docs/maquettes/noel-avant-collections.html`, artifact
>   https://claude.ai/artifact/2nEdfPc1PAs5XeeGu2RowH)** : le bandeau ET la « Sélection de Noël »
>   sont maintenant **juste après « Verres & carafes gravés » et juste AVANT « Explorez nos
>   collections »** (`id="collections"`) dans `page.jsx`. Le haut de page (cristal + carafe) est
>   redevenu comme avant. Ordre : cristal → carafe → Vient d'arriver → Verres & carafes →
>   bandeau Noël → Sélection de Noël → Explorez nos collections.
> · « Sélection de Noël » = `<BandeauAccueil cinq>` (5 produits du catalogue en direct) juste AVANT
>   « Vient d'arriver » dans `page.jsx`.
> · **7ᵉ occasion `noel`** dans `src/lib/occasions.js` (`NOEL_SLUGS`, liste fermée de 18 produits,
>   `max: 20`, `ordre` gardé ; `produitsPourOccasion` lit `o.max`) → `/offrir/noel`, tuile sur
>   `/offrir`, sitemap automatique. Un produit masqué dans Gestion disparaît tout seul.
> · **Interrupteur** `settings.sections.noel` (défaut vrai) — Gestion → Apparence → Sections de
>   l'accueil → « 🎄 Bandeau Noël + sélection de Noël » : **à décocher après les fêtes**. Au passage,
>   le sanitizer de `/api/admin/settings` garde maintenant aussi `newArrivals/verresBand/mur` (avant,
>   il les jetait) et ces 3 cases sont ajoutées à l'écran Apparence.
> · CSS `.noel-*` en fin de `globals.css`. Vérifié en local : accueil 1280/390 px sans débordement,
>   `/offrir/noel` 18 cartes, sitemap OK, build OK (les erreurs React #425 de l'accueil sont ANTÉRIEURES).
> **Toujours en attente** : la DATE LIMITE de commande pour Noël (à ajouter dans le bandeau et la page
> dès qu'il la donne) · la boule de Noël (enregistrée, PAS en ligne) · le gobelet (maquette redonnée
> le 25/09, il doit dire « mets en ligne »).
### (historique) NOËL 2026 — PLAN ENREGISTRÉ LE 25/09/2026 (« garde ça en mémoire »), RIEN EN LIGNE
> Recherche marché du 25/09 : le catalogue n'a AUCUN produit de Noël alors que c'est la période
> n° 1 des cadeaux personnalisés. Le gérant a demandé : maquette boules de Noël, puis maquette
> d'un bloc Noël sur l'accueil + page Noël avec les produits existants qui correspondent.
- **Boule de Noël en bois gravée** — maquette validée à montrer : `docs/maquettes/boule-noel-fiche.html`
  (artifact https://claude.ai/artifact/1pDPGZqAzLgssMW7KmLb3d). Fiche interactive : 4 modèles
  (Prénom & flocons · Mon premier Noël + année · Famille jusqu'à 4 prénoms · Joyeux Noël & sapin),
  8 écritures, aperçu qui se met à jour. **Prix proposés : 11,90 € l'unité · 29,90 € les 3 ·
  54,90 € les 6** (marché : à partir de 11,90 €, Ø 7-7,5 cm). Lettre suivie (~20 g), offerte dès 45 €
  comme les bijoux. **Questions ouvertes** : découpe maison (bois 3 mm) ou boule achetée ? diamètre ?
  ruban ? et **une vraie photo gravée** (les visuels de la maquette sont dessinés). Construire = comme
  un bijou (packaging, productInfo, productDates, `letter:true`, `weight: 72`).
- ⛔ **« Il faut pas que tu modifies la page actuelle, tu dois juste ajouter » (gérant, 25/09 soir)** :
  la maquette à montrer est **`docs/maquettes/noel-sur-accueil-actuel.html`** (artifact
  https://claude.ai/artifact/QTkgDBFVsvAmKo2aEFgKNP) = le VRAI rendu de l'accueil (HTML servi par
  `next start`, vraies feuilles de style, scripts retirés, photos réduites en data URI, polices
  Google, logo en texte car le CDN Shopify est injoignable d'ici) avec les blocs Noël **simplement
  insérés**, encadrés en pointillé « NOUVEAU — bloc ajouté ». Rien d'autre ne change.
  **v3 (25/09 soir, « mets-le juste après le logo, pas vert mais une couleur de Noël, tu mets pas en
  ligne »)** : le bandeau est **juste sous le logo + menu, avant l'entrée cristal** (dans le code :
  `layout.jsx` après l'en-tête), la « Sélection de Noël » reste avant « Vient d'arriver »
  (`page.jsx`). Couleur **rouge de Noël & or** (`#c0392b→#7a1512`) par défaut, bascule
  **bordeaux & or** dans la maquette. ⛔ Vert refusé. Rien en ligne, attendre « applique ».
  **v4 (« pas que des verres, aussi les bijoux qui vendent le plus »)** : mosaïque 3×3 = cristal V ·
  whisky · carafe · verre à vin + 5 bijoux GRAVÉS (`collier-coeur-grave-1`, `collier-double-coeur-3`,
  `bracelet-cordon-plaque-4`, `bracelet-femme-acier-grave`, `collier-coeur-plaques-1`). Pas de
  chiffres de vente accessibles d'ici (Firestore) : choix = bijoux les plus cités dans les commandes
  connues ; à confirmer par le gérant. ⚠️ Correctif de la liste vidéo : `bracelet-homme-plaque-1 à 5`
  sont VIERGES (planche regardée le 25/09), ne pas les compter comme gravées.
  Recette : capturer `curl localhost:3140/`, inliner `.next/static/css/*.css`, remplacer les
  `src` par des data URI (Pillow 640 px q72), insérer après `</header>`. La maquette
  `noel-accueil-et-page.html` (v2) garde la vue « page Noël ».
- **Bloc Noël sur l'accueil + page Noël — MAQUETTE v2 du 25/09** (`docs/maquettes/noel-accueil-et-page.html`,
  artifact https://claude.ai/artifact/RonyZq6a22CTEnGgyW5UGT, deux vues Accueil / Page). Corrections
  demandées par le gérant sur la v1 : ⛔ **PAS la boule de Noël** (« je t'ai dit d'enregistrer mais
  je t'ai pas dit de mettre ») · titre « offrez un cadeau qui porte leur prénom » refusé (« envoie
  pas trop ») → **« Ce Noël, offrez un cadeau unique »** (mot mis en avant par les boutiques de
  personnalisation ; 2 variantes proposées dans les notes) · couleur rouge sombre refusée →
  **vert sapin & or** par défaut (`#1d4a34→#0c2820`), bouton de bascule vers une version
  **crème & or** dans la maquette. Page : h1 « Des cadeaux de Noël uniques, gravés dans notre atelier ».
  **EMPLACEMENT EXACT (demandé par le gérant)** : `src/app/page.jsx`, juste après le `</section>` de
  la carafe « Édition limitée » et juste avant `{show.newArrivals && <BandeauAccueil eyebrow="Vient
  d'arriver" …>}` — 1 entrée cristal (inchangé) · 2 carafe (inchangé) · **3 bandeau Noël (nouveau)** ·
  **4 « Sélection de Noël » = un `<BandeauAccueil … cinq />` (nouveau, 5 produits)** · 5 Vient
  d'arriver · 6 Verres & carafes · 7 collections… Interrupteur `settings.sections.noel` (Apparence).
  La page = 7ᵉ occasion `noel` dans `src/lib/occasions.js` (`/offrir/noel`, catalogue en direct).
  17 produits retenus (tous « en vente » dans le code — vérifier les masquages Gestion) : cristal V/H,
  verre whisky, carafe, verre à vin, flûte, collier plaque acier, collier cœur gravé, bracelet homme
  tressé, collier puzzle, porte-clés cuir, clé USB coffret, veilleuse prénom, couverts enfants,
  plaque de porte enfant, photophore fée, porte-clés cristal LED cœur, pièce laiton.
  Filtres : Cristal photo · Verres & carafe · Bijoux · Enfants · Petits cadeaux & maison.
  **Argument à ajouter dès qu'il la donne : la DATE LIMITE de commande pour Noël.** En attente de
  son retour (couleur sapin ou crème, titre) puis « applique ».
- **Gobelet isotherme 40 oz** (question « il y en a combien ? ») : dans le code **39,90 €**, 4 couleurs
  (crème, blanc, bleu marine, rose), 4 dessins compris puis +2,90 €/dessin, **`hidden: true`**, pas de
  stock saisi (le gérant n'a pas dit combien il en a). ⚠️ La version en ligne n'est PAS la maquette
  finale validée en juillet (dessins renumérotés 1-74, cadres 75-103, « Écrire un nom », image
  principale obligatoire). Deux options proposées : le montrer tel quel (5 min) ou finir la version
  validée (quelques heures). **Pas de réponse encore.**
- ⛔ Rien de tout ça n'est en ligne : maquettes uniquement, attendre « applique ».
