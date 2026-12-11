# Outils de création (Atomm), L'atelier, musique à scanner, puzzle

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## 🗺️ MAQUETTE « CRÉEZ VOTRE PLAN DE VILLE EN BOIS » (générateur « Classic Map Generator » d'Atomm) — 10/12/2026 soir — EN ATTENTE DE SON AVIS, RIEN en ligne
- Gérant : « Fais la maquette ». Maquette https://claude.ai/artifact/TREamHb2QXWnEJBNeDjEFg (version 3 = 4 planches + prix 59,90 / 89,90, ENREGISTRÉE le 11/12) · `python3 tools/maquettes/plan-ville.py <capture d'une fiche du site> <dossier css> <dossier des villes> <sortie>`
  (sortie 2,2 Mo NON commitée). Classes « pdv- ». Aperçu = un canvas (couche « bois » percée par l'eau, posée sur le fond de couleur avec son ombre = le relief).
- **Plans = données libres d'OpenStreetMap**, par les tuiles d'OpenFreeMap (`tiles.openfreemap.org`, ajouté au réseau sur son accord ; `overpass-api.de` ne passe pas) :
  `node tools/maquettes/plan-ville/tuiles.mjs <nom> <lat> <lon> 4` (dans un dossier où `npm i @mapbox/vector-tile@1.3.1 pbf@3.2.1` est fait ; tuiles z14 téléchargées par curl) →
  `ville-<nom>.json` (routes en 3 classes : autoroute / primaire · secondaire / tertiaire · rues ; eau en polygones ; pas de 3 m ; 125 à 190 Ko par ville, 8 km de côté).
  Six villes faites : Paris, Lyon, Marseille, Bordeaux, Toulouse, Nantes (planche `docs/maquettes/assets/plan-ville/maquette-six-villes.jpg`).
  ⚠️ Remplir l'eau en « nonzero » (les morceaux de deux tuiles se recouvrent : en « evenodd » il restait des bandes de bois dans la mer). Mention obligatoire :
  « © les contributeurs d'OpenStreetMap » (elle est sous le bouton du panier).
- Contenu : ① le lieu (6 villes d'exemple ; sur le site : recherche de n'importe quelle ville ou adresse), ce qu'on voit (toute la ville 6 km / le centre 4,2 km / le quartier 2,6 km),
  le plan se glisse au doigt, cœur gravé au milieu en option ② forme : rectangle, arrondi, arche, rond, cœur ③ taille : Petit 14 × 19 cm, Grand 20 × 27 cm (rond / cœur 14 ou 20 cm)
  ④ textes : en grand (22 car., le nom de la ville par défaut) et en petit (34 car., les coordonnées du centre par défaut, mises à jour quand on glisse), 8 écritures du site
  ⑤ couleur du fond = l'eau (bleu nuit, bleu clair, noir, brun foncé) ⑥ résumé, total. En bas : les deux pièces de l'atelier (plan : contour rouge, eau en bleu, gravure noire ; fond).
- ⚠️ **PRIX = EXEMPLES de ma main** : Petit 39,90 €, Grand 59,90 €. Aucun relevé de marché fait.
- 🔴 **11/12 : MA MAQUETTE N'A QUE 2 PLANCHES, ATOMM EN A 4** (gérant : « vérifie sur le site qu'on a analysé, y a pas que 2 planches »). Vérifié dans leur outil (vue Export + 3D,
  captures `docs/maquettes/assets/plan-ville/atomm-export-4-planches.png` et `atomm-3d-4-planches.png`) : ① Base (water) = planche pleine ; ② Land = planche avec l'eau DÉCOUPÉE
  et les petites rues GRAVÉES ; ③ Major roads = les grandes routes DÉCOUPÉES en dentelle, posées par-dessus ; ④ Frame = le cadre (anneau) avec la bande du bas et les textes gravés.
  4 planches empilées = 3 collages.
- ✅ **MAQUETTE ENREGISTRÉE TELLE QUELLE LE 11/12/2026 (gérant : « Vas-y, change le prix et enregistre la maquette ») = VERSION 3 de l'artifact** : 4 planches, **Petit 59,90 €, Grand 89,90 €** (son accord sur mon conseil). C'est CETTE version à reproduire au « applique » ; ne plus la modifier sans sa demande. RIEN en ligne. Restent ouverts : texte compris dans le prix (comme la maquette) ou en supplément (pas de réponse) ; taille du Grand (20 × 27 cm dépasse la zone 200 × 200 mm de la machine) ; bois, épaisseur, fond.
- **Prix du marché relevé le 11/12 (gérant : « le prix est trop bas, sur le marché il fait combien ? »)**, extraits de recherche, fiches NON ouvertes (sites bloqués d'ici) : Jerhus (France, 3 couches, rond) 59,90 € en 20 × 20 cm et 99,90 € en 30 × 30 cm · Atelika WoodMaps (3 couches) 24 / 69 / 109 € · La Fabrique Rémoise (gravé seulement, 1 planche de 4 mm) 55 à 112 € · Boilise 30 × 30 cm 149 € · PrimoLaser 3 couches 40 × 30 cm 290 € · Etsy multicouche 89 à 139 $. **Conseil donné : Petit 59,90 €, Grand 89,90 €** (au lieu des exemples 39,90 / 59,90). À LUI de trancher ; maquette non modifiée.
- ✅ **v2 (11/12, 11 h 58) : maquette REFAITE en 4 planches**, même artifact (version 2). `dessiner()` empile fond (couleur choisie) → terre (eau percée, rues `P.r[1]` et `P.r[2]` gravées) → grandes routes `P.r[0]` découpées (largeur `RT` = 1,5 mm, tenues par un anneau caché sous le cadre) → cadre (tour + bande du bas + textes). Atelier : 4 dessins `fp1` à `fp4` (rouge = découpe, bleu = eau à jour, noir = gravure). Test `scratchpad/carteMap/test.cjs` 390 / 1280 : tout bon. À prévoir à la construction : une grande route qui ne touche ni le tour ni une autre route tombe à la découpe (la retirer ou la relier).
- 11/12 : relevé de prix fait (Etsy, extraits de recherche) : 30 à 70 $ en entrée, 100 à 135 $ au milieu, 106 € une carte découpée en bouleau, 140 à 300 € avec époxy. Conseil donné :
  Petit 44,90 €, Grand 69,90 € (pas validé). ⚠️ Machine F2 Ultra UV = zone 200 × 200 mm : le Grand 20 × 27 cm NE RENTRE PAS (proposé : 18 × 18 cm, pas validé). La recherche d'adresse
  ne peut pas marcher dans une maquette (pas d'appel extérieur) : six villes préparées ; il veut voir « une adresse, par exemple chez moi » → attendre l'adresse.
- À valider par lui : les prix · la fabrication (deux épaisseurs plan + fond de couleur, ou un seul bois gravé ; bois, épaisseur, fond peint / teinté / acrylique) · les tailles ·
  les petits morceaux flottants (îles, quais) à retirer ou relier avant la découpe (à prévoir dans l'outil de Gestion) · la recherche d'adresse sur le site (il faudra un service de
  recherche de lieux, à choisir).
- Vérifié Chromium 390 / 1280 (`scratchpad/carteMap/test.cjs`, 22 vérifications) : 0 débordement, 0 erreur JS, 6 villes et 5 formes dessinées, glisser change les coordonnées, zoom,
  résumé, total, fichier de l'atelier. Pas essayé : vrai iPhone (glisser au doigt), découpe réelle, plus de six villes.
## (historique) 🗺️ GÉNÉRATEUR ATOMM « CLASSIC MAP GENERATOR » — analyse du 10/12/2026 soir
- Gérant : « Enregistre » (la maquette carte de visite) + lien https://www.atomm.com/creativetools/generator/classic-map-generator/ .
- Leur outil (ouvert le 10/12, sur www.atomm.com directement ; fond de carte = tuiles `maptiler-proxy.atomm.com/mt/tiles/v3/…pbf`, hôte ajouté à « Default » ; capture
  `docs/maquettes/assets/plan-ville/atomm-outil.png`) : on cherche une ville ou un lieu (ou « me localiser »), on déplace et on zoome la carte derrière un cadre ; formes Rect,
  Rounded rect, Circle, Squircle, Polygon (nombre de côtés), Arch, Heart ; largeur × hauteur (150 × 200 mm par défaut), largeur du cadre 6 mm, bande du bas 25 mm (texte) ;
  textes ajoutables (par défaut le nom de la ville 8,8 mm + les coordonnées 4,2 mm, soulignement), 9 écritures (Bebas Neue, Archivo Black, DM Serif, Anton, Poppins, Righteous,
  Abril Fatface, Lobster, Pacifico) ; fabrication : détail minimum 1 mm, morceaux flottants < 16 mm² retirés, découpes < 4 mm² laissées pleines ; matières : contreplaqué tilleul /
  bouleau / noyer, MDF, acrylique blanc / noir / rouge / bleu ; COUCHES : cadre (plein), grandes routes (découpées : autoroute, voie rapide, primaire), petites routes (gravées :
  secondaire, tertiaire, rues), limites de quartier, bâtiments (gravés, au zoom fort), terre (planche pleine), fond = eau. Vues 2D / 3D / export.
- ⛔ **Bloqué le 10/12** : pour dessiner NOS plans sans rien copier il faut les données libres d'OpenStreetMap. `overpass-api.de` a été ajouté au réseau (accord du gérant) mais la
  connexion est coupée à chaque essai (« ws_closed_mid_exchange », 5 essais). Pas d'autre source essayée (règle du réseau : ne pas chercher la même chose sur une autre adresse sans
  son accord). Script prêt : `scratchpad/carteMap/osm.mjs` (requête Overpass routes + eau, simplification, fichier compact par ville).
- À décider avec lui : autre source OpenStreetMap à autoriser (ex. les tuiles libres d'OpenFreeMap), ou reprendre plus tard. Mention obligatoire sur le produit et la fiche :
  « © les contributeurs d'OpenStreetMap » (licence ODbL, vente autorisée avec cette mention).

## 🪪 MAQUETTE « CRÉEZ VOTRE CARTE DE VISITE EN BOIS » (générateur « Business Card Generator » d'Atomm) — 10/12/2026 soir — ✅ ENREGISTRÉE TELLE QUELLE LE 10/12/2026 SOIR (« Enregistre ») = VERSION 3 de l'artifact, CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne
- Gérant : lien https://www.atomm.com/creativetools/community/generator/business-card-generator/ puis « reprends l'analyse et fais la maquette ».
- Maquette https://claude.ai/artifact/W2pWi8CNFGkNRxuu6e1LrF (version 1) · `python3 tools/maquettes/carte-visite.py <capture d'une fiche du site> <dossier css> node_modules/qrcode-generator/qrcode.js <sortie>`
  (capture = `curl https://nivcreation.fr/produit/puzzle-photo-grave` + ses feuilles `/_next/static/css/*.css` ; sortie NON commitée). Classes « cdv- ».
- Atomm (leur outil ouvert dans le navigateur le 10/12, hôte `business-card-generator.generator.atommapps.com` ajouté au réseau de « Default » sur son accord ;
  `static-res.makextool.com` reste bloqué = leur script d'export, pas nécessaire) : carte 85,6 × 53,98 mm (mm ou pouces), marge 4 mm, coins 3 mm ; 12 modèles
  (Lisière, Canopée, Écrin, Totem, Handy phone stand, Estampille, Orbite, Ruler, Silence, Tangente, Colonne, Index ; planches `docs/maquettes/assets/carte-visite/atomm-modeles-*.jpg`) ;
  recto seul ou recto verso ; blocs Titre / Séparateur / Texte (avec icône) / QR code / Image ou logo, déplaçables, dupliqués, passés au dos ; logo : aucun, importé, initiales
  (classiques ou entrelacées) ; 20 écritures ; matières bois, métal laqué, papier 250 / 300 g ; 11 motifs découpés (taille 5,5 mm, pont 0,65 mm, décalage) ; vues 2D / 3D / SVG.
- Maquette (RIEN copié : modèles, motifs, icônes et QR code dessinés / calculés par la page) : ① 10 modèles (Fenêtre ajourée, Ruban, Écrin, Portrait, Cachet, Grand logo, Règle,
  Arcs, Colonne, Épuré), vignettes dessinées avec les textes de la cliente ② nom en grand (32 car.) + jusqu'à 6 lignes par face (icône, texte 44 car., monter / descendre / retirer),
  recto seul ou recto verso ③ logo : initiales (1 à 3, entrelacées ou classiques), logo importé (passé en « gravé »), aucun ④ QR code (lien, « https:// » ajouté tout seul, au recto
  ou au verso) ⑤ 8 écritures du site + alignement ⑥ 6 motifs ajourés (losanges, alvéoles, ronds dégradés, triangles, lames, carreaux ; seulement des trous entiers, ponts 0,7 mm,
  bois plein autour du logo) ⑦ lot ⑧ résumé, total, bouton grisé + « il manque… ». Aperçu collé sous l'en-tête sur téléphone, Recto / Verso / En relief. En bas : le fichier de la
  machine (rouge contour, bleu découpes à jour, noir gravure).
- ✅ **PRIX RETENUS LE 10/12/2026 SOIR = VERSION 3 de l'artifact** (gérant : « regarde sur Internet » → « tu me conseilles combien ? » → « oui mets ces prix dans la maquette ») :
  **carte gravée 19,90 € les 10 · 34,90 € les 25 · 59,90 € les 50 · 99,90 € les 100** ; **carte ajourée + 20 %** (23,90 / 41,90 / 71,90 / 119,90 €, modèles Fenêtre, Ruban, Écrin, Portrait) ;
  **verso + 30 % du lot** (arrondi à 10 centimes : 25 gravées recto verso = 45,40 €). Mon conseil, à ajuster quand il aura chronométré une carte gravée et une carte ajourée.
  Marché relevé le 10/12 (extraits de recherche, fiches non ouvertes) : Mabouteille 70 € les 100 · Figura Sfondo 0,80 à 1,00 € HT la carte (contreplaqué 1,6 mm) · Noar dès 1,05 € ·
  gravure-du-bois.fr 2,90 € la carte (tilleul 2 mm) · Etsy : recto 2,48 £ / recto verso 3,30 £ par 50 (+ 33 %), placage 20 $ / 25 $ les 50 (+ 25 %), 100 cartes découpées et gravées 174 $.
- (ancien) prix d'exemple de la v1 : 10 cartes 19,90 € · 25 = 39,90 € · 50 = 69,90 € · 100 = 119,90 € ; recto verso + 30 %. Recherche du 10/12 : aucune grille
  fiable trouvée pour des cartes en bois gravées (seul repère : 100 cartes en aluminium à graver 27,99 € chez LaserPecker, vierges).
- ✅ v2 (10/12 soir, gérant : « pour le verso, il faut que ça soit payant ») : le verso était déjà à + 30 % ; il est maintenant écrit EN EUROS sur le bouton (« Recto verso + 12,00 € » pour 25 cartes, + 36,00 € pour 100), avec la phrase « Le recto est compris dans le prix. La gravure du verso est en supplément. » et une ligne « Gravure du verso » dans le résumé. Le montant reste un exemple : il doit donner le sien.
- À valider par lui : les prix · le bois et son épaisseur (une carte demande 1 à 2 mm) · les 10 modèles et 6 motifs · la carte « support de téléphone » d'Atomm non reprise (principe
  pas compris) · cartes en métal noir / papier non reprises · aperçu à valider avant de graver un lot.
- Vérifié Chromium 390 / 1280 (`scratchpad/carte/test.cjs`, 32 vérifications) : 0 débordement, 0 erreur JS, aucun texte hors de la carte sur les 10 modèles, totaux
  (25 recto verso 51,90 € ; 100 recto verso 155,90 €), bouton grisé sans nom / lien faux / logo manquant. Pas essayé : vrai iPhone, QR code scanné, fichier dans xTool, découpe.

## 👆 MAQUETTE « SUPPORT, MAIN GUIDÉE » — 29/11/2026 nuit — EN ATTENTE DE SON AVIS, RIEN en ligne
- Gérant, après la maquette du gobelet : « OK pouce, fais la même chose aussi pour les autres trucs … je cherche tout ce qu'on a mis en place sur le site ». Inventaire donné : support de téléphone ; 8 fiches verres + carafe (calques texte / photo / dessin déplaçables, 👆 fixe « Touchez et glissez… ») ; 6 fiches cristal (texte déplaçable, « ✋ Glissez le texte… » fixe). Rien à déplacer sur bijoux, musique, couverts, marque-pages, carnet. Puis : « Fais pour le téléphone » (= le support de téléphone).
- Maquette https://claude.ai/artifact/CWW6gJMEBdsVARypYM3jXr (version 1), faite par `tools/maquettes/support-geste.py` à partir de la maquette enregistrée du support (artifact ARNf7BxbQxsTvkpJxgQKD7, lue avec Artifact read path index.html) : main 👆 qui fait glisser le 1er élément posé (4 aller-retour au plus, déplace seulement l'image — `transform` sur le `.sc-el` et `#poignee` —, pas l'état), « Glissez avec le doigt pour placer » (ordinateur : « Cliquez et faites glisser pour placer »), part au 1er toucher et ne revient plus ; la bulle « Touchez un texte… » existante se cache pendant la main ; poignée ✥ au coin du cadre choisi. Pas de rond doré (la taille se règle par les boutons). Bouton « Revoir la main » = maquette seulement.
- Au « applique » : reproduire à l'identique dans `public/createurs/support/outil.js` (fabriqué par `tools/createurs/support-site.py` à partir de la maquette).
- Verres et cristal : pas encore faits (il a choisi le support d'abord).

## 👆 MAQUETTE « GOBELET, MAIN GUIDÉE » — 29/11/2026 nuit — EN ATTENTE DE SON AVIS, RIEN en ligne
- Gérant : « il faut que tu montres que les gens ils peuvent le toucher pour placer … regarde sur Internet comment tu peux faire et dis-moi avant de toucher, fais rien sans me dire » → proposition en 5 points (Material Design « gesture education », NN/g « instructional overlays » : geste mimé, une astuce à la fois, disparaît quand le geste est fait) → « Fais-le ».
- Maquette https://claude.ai/artifact/5CsB4wiL6KYH1pZmBV2ex9 (version 1), faite par `tools/maquettes/gobelet-geste.py` à partir de la maquette v8 (`gobelet-createur.html` du scratchpad) : 1) main 👆 qui fait glisser le 1er élément posé (aller-retour, 4 fois au plus) + « Glissez avec le doigt pour placer » (ordinateur : « Cliquez et faites glisser pour placer ») ; 2) part dès qu'on touche le gobelet, ne revient plus (site : retenu dans le navigateur) ; 3) après le 1er déplacement, le rond doré pulse avec « Tirez le rond pour agrandir » ; 4) poignée ✥ au coin haut-gauche du cadre choisi ; 5) haut / milieu / bas gardés. Bouton « Revoir la main » = maquette seulement.
- Au « applique » : reproduire à l'identique dans `GobeletScene` / `useGobeletCreateur` (src/components/gobelet/GobeletCreateur.jsx).

## 🥤 CRÉEZ VOTRE GOBELET — ✅ EN LIGNE LE 29/11/2026 SOIR (gérant : « applique la maquette du gobelet » → « remplace et pousse »)
- La fiche `/produit/gobelet-isotherme-40oz` : `src/components/gobelet/GobeletCreateur.jsx` (`useGobeletCreateur` = l'état partagé, `GobeletScene` = le gobelet en direct dans la colonne photos, `GobeletPanneau` = les choix à la place de `GobeletParcours`, qui n'est plus affiché) + `src/app/gobelet-createur.css`. Branché dans `ProductDetail.jsx` (colonne `gcr-col`, vignette « Votre création », capture à l'ajout au panier).
- Images : `public/produits/gobelet/createur/{face,cote}-<couleur>.jpg` (face = anse effacée en miroir, côté droit = côté gauche retourné), `lettres/<A-Z>.png`, `cadres/<75-102>.png` (75–87 et 95 découpés le 29/11 dans leurs planches ; les autres = découpes des marque-pages). Dessins = `dessinUnite`.
- Les CHAMPS écrits sont ceux d'avant (`gobeletEcrire`) → paiement, panier, e-mails, consignes de Gestion inchangés ; zone (haut / milieu / bas…) déduite de la place au doigt. En plus `spec.gobelet` = { couleur, apercus {face, gauche, droite} (images /api/img), fichiers {face, gauche, droite} (encre noire sur blanc ×3, cadrée sur la partie droite), tour [{texte, place, fichier déroulé}], dispo [{dx, y, h}] } → Gestion (`ApercuPapeterie` › `GobeletCreation`) montre les images et « ⬇ Fichier à graver » ; sans images (envoi raté, anciennes commandes) = l'ancien dessin des côtés.
- PRIX (`src/lib/gobeletParcours.js`) : `unitesElement` / `gobeletPrix` / `prixTexte` ; un cadre + son nom = 2, une lettre + son nom = 2 ; `gobeletSupplement` compte les choses gravées (fiche = paiement = Gestion). Exemple testé : dessin + texte + lettre J « Jade » + texte tout autour = 47,90 + 12 = 59,90 €.
- Titre « Gobelet isotherme gravé 40 oz, chaud et froid : prénom, dessin ou photo », accroche « … qui garde vos boissons chaudes ou froides pendant des heures — … », description et « Personnalisation & Entretien » réécrites (créateur + prix), guide « Verres et carafes gravés » : « Le gobelet isotherme gravé : chaud ou froid, partout avec vous ».
- Paiement : la liste « autour » n'est plus coupée à 400 caractères (3000).
- 29/11 nuit, « Pousse » (aa93aa3c) : avant les photos de chaque côté, `attendreImages()` attend que dessins, cadres, lettres et photos tramées soient chargés (la photo « côté droit » perdait la lettre J). Vérifié en ligne.
- 29/11 nuit, « Pousse » (92aac16b) : gérant « dès que la personne choisit la couleur … il faut que l'image change ». Bug : après un clic sur une photo de la galerie, la photo restait affichée. Maintenant choisir une couleur (`useEffect` sur `variantIndex`) ou cliquer dans les choix (`onClickCapture` autour de `GobeletPanneau`) remet le gobelet en direct, et `GobeletScene` redessine le canvas à son retour (`photo` dans les dépendances).

## 🥤 MAQUETTE « CRÉEZ VOTRE GOBELET » — 29/11/2026 (gérant : « une maquette pour le gobelet comme la création qu'on a fait pour les autres … analyse bien la page, les couleurs … je te laisse décider, tu peux tout faire ») — EN ATTENTE DE SON AVIS, RIEN en ligne
- Artifact : https://claude.ai/artifact/VCDjH4BsfzQPdPDmsSFqkB · générée par `tools/maquettes/gobelet-createur.py <capture> <assets> <sortie>` (capture = `curl localhost:3140/produit/gobelet-isotherme-40oz` d'un `next start`) ; images préparées par `tools/maquettes/gobelet-createur-assets.py <dossier>`. Sortie (6,9 Mo) NON commitée.
- Choix faits (le gérant m'a laissé décider) : le créateur REMPLACE le parcours guidé de la fiche ; placement libre au doigt avec aimant (centré, haut 215 / milieu 300 / bas 398 sur la photo 720 px) ; 3 vues à plat sur les vraies photos vierges (Face = anse effacée par miroir du corps, Côté gauche = photo telle quelle, Côté droit = photo retournée) + « Faire tourner » ; vrais dessins sur le gobelet, gravure dorée (crème, rose) ou irisée (blanc, bleu marine) comme `gobelet-exemples.py`. ⚠️ En septembre il avait préféré les NUMÉROS sur l'aperçu (dessins jugés « moches ») : lui redemander si les vrais dessins lui vont maintenant.
- Contenu : 6 modèles prêts (Papillon Camille, Cheval PAUL, Rose Léa, Colibri Inès, Lettre Jade, Super Papy) ; ajouter un dessin (74, par familles), cadre + nom (12 cadres : 88–94, 96, 98, 100–102 ; 75–87 et 95 encore à découper), lettre fleurie + nom (A–Z découpées de l'alphabet fleuri ; N = le Ñ sans tilde), texte (8 écritures), photo (tramée comme la gravure) ; liste des éléments avec prix (1er compris, +3 €, photo en plus +6 €) ; taille, haut / milieu / bas, changer de côté, supprimer ; « Ajouter au panier » montre ce que l'atelier recevra (image de chaque côté + liste).
- v2 (29/11, gérant : « oui il fait comme ça et fais attention pour les prix, chaque truc gravé c'est payant ») : plusieurs côtés = la cliente touche Face / Côté gauche / Côté droit et ajoute sur le côté affiché, ou déplace un élément avec « → Face / → Côté gauche / → Côté droit » ; ajout de « Tout autour » (texte qui fait le tour, en haut ou en bas, rendu en cylindre sur les 3 vues ; modèle « Tour · Camille »). Prix = ceux du site (`gobeletSupplement`) : 1er élément compris, +3 € par élément en plus (dessin, cadre + son nom, lettre + son nom, texte, texte tout autour), photo en plus +6 € ; écrit en clair en tête du créateur et sur chaque ligne.
- v3 (29/11, gérant : « fais-moi l'image comme pour le support de téléphone, ça doit descendre pour que le client voie ce qu'il fait ») : comme `createur-support.css` — téléphone (≤ 860 px) : le gobelet collé sous l'en-tête (`--gcr-top` = hauteur de l'en-tête collant, mesurée en JS), pleine largeur, 36vh, boutons des côtés sur une ligne (« Face · gauche · droit · tourner ») ; ordinateur : la colonne du gobelet collée sous l'en-tête, image limitée à la hauteur de l'écran ; la note « Maquette » passée dans la colonne de droite pour que la gauche tienne dans l'écran. Testé 390 / 1280 en bas de page : le gobelet reste visible.
- v4 (29/11, gérant, capture : dessins empilés sur le modèle Colibri — « pourquoi ça superpose, il faut que le gobelet soit vierge ») : le gobelet démarre VIERGE (les modèles restent à toucher) ; toucher un dessin / cadre / lettre = l'ESSAYER, en toucher un autre = le CHANGER au même endroit ; « ＋ Garder … et en ajouter un autre » pour en mettre plusieurs ; un nouvel élément va à une place libre sans chevauchement (réduit si besoin), sinon tout le côté est rangé de haut en bas et réduit, avec un message ; plus de place du tout → message « touchez un autre côté ».
- v5 (29/11, gérant : « il faut pas que tu forces les gens à choisir les modèles … même s'ils choisissent le modèle il faut qu'ils aient accès pour changer le nom … comment ils font pour avoir les vierges … ils doivent personnaliser eux-mêmes d'A à Z ») : étape 1 = « Composez votre gobelet » (ajouter soi-même) ; les modèles = « Besoin d'idées ? Partir d'un exemple (tout reste modifiable) », replié, après ; toucher un élément (gobelet ou liste) ouvre « Modifier » : le texte / le nom, l'écriture, « Changer de dessin / de cadre / de lettre / de photo » (remplace au même endroit), taille, place, côté, supprimer ; bouton « ↺ Repartir d'un gobelet vierge » (deux touches pour confirmer). ⛔ Ne plus jamais pousser les modèles en premier.
- v6 (29/11, gérant : « c'est juste sur le haut ou en bas mais pas où ça descend ou ça diminue » ; « le vrai dessin, et aussi que je puisse télécharger pour le graver dans admin ») : ZONE GRAVABLE = la partie droite du gobelet seulement (y 165 → 452 sur la photo 720 px), jamais la partie qui se rétrécit, texte tout autour compris ; VRAIS DESSINS validés (plus les numéros) ; « ce que l'atelier recevra » montre aussi le FICHIER À GRAVER de chaque côté (encre noire sur blanc, cadrée sur la zone, ×3) avec « Télécharger », et pour un texte tout autour UN fichier déroulé sur tout le tour. Le jour du « applique » : ces fichiers à télécharger dans la fiche de la commande de Gestion.
- v7 (29/11, gérant : « oui chaque élément gravé c'est payant, choisir un cadre et le nom c'est deux choses différentes ») : un CADRE + SON NOM = 2 éléments, une LETTRE FLEURIE + SON NOM = 2 éléments (le 1er élément compris, puis +3 € chacun, photo en plus +6 €) ; chaque ligne détaille « le cadre compris · le nom +3,00 € ». Exemple vérifié : cadre+nom, lettre+nom, dessin, photo = 47,90 + 18 = 65,90 €.
- v8 (29/11, gérant : « est-ce que les clients savent qu'ils vont l'utiliser pour du froid et du chaud ? » → « dans le titre aussi » → « dans conseils aussi ») : constat en ligne = déjà dit 2 fois (description en gras + « Personnalisation & Entretien »), pas dans le titre ni l'accroche. Maquette : TITRE « Gobelet isotherme gravé 40 oz, chaud et froid : prénom, dessin ou photo » (le titre Google suit : ~85 caractères avec « | Niv Création », Google coupe vers 60) ; ACCROCHE « … avec anse et paille, qui garde vos boissons chaudes ou froides pendant des heures — gravé à votre prénom… » ; GUIDE « Verres et carafes gravés » (le seul qui parle du gobelet, dit déjà « café chaud et eau fraîche ») : titre du paragraphe → « Le gobelet isotherme gravé : chaud ou froid, partout avec vous ». À faire au « applique » : `title` + `tagline` dans products.js, titre du bloc dans guidesContent.js.
  ⚠️ Le site compte encore cadre + nom = 1 élément (`gobeletSupplement` / `gobeletElements` dans `src/lib/gobeletParcours.js`, aussi utilisé au paiement et dans Gestion) : à changer au « applique » de cette maquette, PAS avant (règle 2).
- (ancien) Zone gravable affichée « ≈ 8 × 13 cm par côté, à confirmer » — remplacé par la partie droite (v6). Testé Chromium 1280 / 390 (aucune erreur, pas de débordement).

## 🎵 PLAQUE ET PORTE-CLÉS MUSIQUE À SCANNER — ✅ EN LIGNE LE 26/11/2026 SOIR (gérant : « mets en ligne », maquette v11)
- Fiche `/produit/plaque-musique-a-scanner` (`createur: "musique"`, rayon « Porte-clés & pièce à graver » de Petits cadeaux, lettre suivie, badge Nouveau) = la maquette v11 réécrite en React : `src/components/createurs/MusiqueFiche.jsx` (mêmes classes `.mzq-*`, CSS `src/app/createur-musique.css` et logos des plateformes `src/lib/musiqueCreateurData.js` GÉNÉRÉS par `python3 tools/createurs/musique-site.py <maquette.html>`).
- UNE source pour tout : `src/lib/musiqueCreateur.js` (pur : `musLireLien`, `musNormaliser`, `musGeo`, `musMatrice` (npm `qrcode-generator`), `musApercu`, `musFichier`, `musResume`, `musConsignes`). Prix = les 6 options du produit (`musique-plaque-p/m/g` 15,90 / 19,90 / 24,90 · `musique-porte-p/m/g` 14,90 / 15,90 / 16,90, modifiables dans Gestion) + photo gravée `MUS_PRIX.photo` = 5 €. Titre, dédicace, « Scannez pour écouter » compris. ⚠️ Prix à revoir avec le gérant (« on va revoir après »).
- Paiement (`/api/checkout`, branche `createur === "musique"`) : lien de musique revérifié, taille = l'option payée, petite plaque + photo refusée, création vérifiée rangée dans `spec.fields.mus` (petite : pas de collection `creations`).
- Atelier : `consignesGravure` (modèle, taille, lien en clair, mousqueton, textes, photo, dos du porte-clés), « Vendu en plus » (photo 5 €, mousqueton à monter), photo de la cliente téléchargeable, et **« 📥 Fichier pour la machine »** dans la fiche commande et la page Atelier (`src/components/admin/FichierMusique.jsx`, appelé par `FichierAGraver`) : SVG en mm, rouge = découpe + trou, noir = QR code (relu par `jsqr` : « ✓ QR vérifié ») + textes passés en TRACÉS (`tracerEnPlace` de traceurGravure.js) + photo en niveaux de gris ; porte-clés avec photo = **DEUX FICHIERS SÉPARÉS, automatiques pour chaque commande (08/12/2026, gérant : « le recto tout seul, verso tout seul… il faut que ça se fasse automatiquement »)** : « ⬇ RECTO : gravure + découpe » et « ⬇ VERSO : gravure du dos » (`musFichier` → `recto` / `verso` ; verso = pièce retournée, contour BLEU = repère à ne pas découper). Ne jamais remettre recto et verso dans un même fichier.
- Photos de la fiche = 5 rendus de l'aperçu (`public/produits/musique/exemple-*.jpg`), PAS de vraies photos : à remplacer dès qu'il a des pièces gravées. Stock non suivi (illimité), mousquetons non suivis. Guide « Porte-clés et pièce à graver » : paragraphe + carte.
- Vidéo : la 79 a été REFUSÉE (« il faut que tu montres plus ce qu'ils peuvent graver, des photos aussi ») → vidéo 80 (trois plaques aux textes différents, trois plaques avec photo, porte-clés qui se retourne), `tools/video/musique_scanner_80.py`. Page À propos : « plaques musique à scanner » ajouté à la famille Papeterie & petits cadeaux (26/11 soir, « oui mets en ligne »).
- 🏠 **MAQUETTE « LE PRODUIT MUSIQUE SUR L'ACCUEIL » — 26/11/2026 soir (gérant : « on peut mettre quelque part sur la page d'accueil, analyse et tu me dis » → « les trois ») — ✅ BLOC À LUI (n° 3) ENREGISTRÉ TEL QUEL LE 26/11/2026 SOIR (« juste dans le nouveau, et enregistre la maquette de bloc pour lui tout seul, on verra plus tard après Noël ») = VERSION 1 de l'artifact : ne pas le modifier, ne pas l'appliquer, ne pas le relancer avant Noël ; c'est LUI qui en reparle** : https://claude.ai/artifact/JVJBFVuxmMzuWjBUqNDfsE · `python3 tools/maquettes/accueil-musique.py <curl de l'accueil> <dossier des css> <dossier des /api/img> <sortie>` (sortie de 6,7 Mo non commitée). Le vrai accueil en ligne + trois changements encadrés : ① la carte passe en TÊTE des « dernières sorties » (avant le verre à whisky, qui passe 2ᵉ ; le gobelet 3ᵉ) · ② une ligne dans le bloc de Noël (« Nouveau : votre chanson gravée sur du bois, à scanner, dès 14,90 € », comme celle de la décoration en cristal) · ③ un bloc à lui juste après les marque-pages, CLAIR (la bande des marque-pages est sombre), texte à gauche, 3 photos à droite : « Votre chanson, gravée sur du bois », 3 gestes numérotés (vous collez le lien · nous gravons · on scanne), « à partir de » lu dans le catalogue, bouton « Créer la mienne ». Avant l'analyse, le produit n'était que 4ᵉ du rail, dans la fenêtre « Nouveauté », le mur et « Trouver le bon cadeau ». Au « applique » : `page.jsx` (`tete`, ligne `mxnoel-note` liée à Noël, section `msb` masquée si la fiche est retirée) + CSS `.mx .msb*` dans `univers-site.css`.
- ✅ **EN TÊTE DES « DERNIÈRES SORTIES » DE L'ACCUEIL DEPUIS LE 26/11/2026 SOIR** (gérant : « en première place ») : `tete = [musique, whisky, gobelet, puzzle]` dans `page.jsx`. Même soir : décoration de Noël du bloc rouge SANS l'étiquette « EXEMPLE » (`deco-noel-cristal-noel-accueil.jpg`, générateur `--sans-etiquette`), et page Petits cadeaux : rayon « Porte-clés & pièce à graver » AVANT « Clés USB » (`univers.js`).
- 🧩 **MAQUETTE « LES OUTILS DE CRÉATION SUR L'ACCUEIL » — 26/11/2026 soir (gérant : « tout ce que j'ai mis en place pour les trucs de création, est-ce que t'arrives à faire un truc joli pour la page d'accueil ? j'en ai d'autres plus tard ») — ✅ ENREGISTRÉE TELLE QUELLE LE 26/11/2026 SOIR (« Enregistre ça la maquette ») = version 1, puis ✅ **VERSION 2 (avec le puzzle photo, 3 cartes) ENREGISTRÉE TELLE QUELLE LE 27/11/2026 (« Enregistre la maquette ») = CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne** : https://claude.ai/artifact/DZxGyb4QekViN8WdzgjMZQ (v2) · `python3 tools/maquettes/accueil-creations.py <curl de l'accueil> <dossier des css> <dossier des /api/img> <sortie>` (sortie de 7 Mo non commitée). Le vrai accueil en ligne + UN bloc encadré, juste après les marque-pages (proposé), clair sur fond quadrillé : « Créez-le vous-même, nous le gravons », 3 gestes (vous créez · vous voyez l'aperçu · nous gravons), une carte par outil EN LIGNE (`createur:` dans products.js : support de téléphone, plaque et porte-clés musique) = photo d'exemple qui change toute seule + pastilles pour choisir l'exemple, « à partir de » lu dans la page, bouton « Créer le mien / la mienne » ; téléphone : cartes à faire glisser. Liste `CREATIONS` du générateur : un outil de plus = une entrée de plus. Bouton de la barre « Voir avec d'autres créations » = le même bloc à 4 cartes (arbre, maisonnette marqués « Exemple · pas en ligne », seulement pour montrer). Au « applique » : composant d'accueil qui lit les produits `createur` du catalogue (masqué = carte retirée, bloc retiré s'il n'en reste aucun), `LienPhoto`, CSS `.mx .crz*` dans `univers-site.css`. Le bloc musique enregistré pour après Noël (JVJBFVuxmMzuWjBUqNDfsE) n'est pas touché. **v2 (26/11 soir, gérant : « t'as pas mis tous… il y a les puzzles aussi, non ? ») : 3ᵉ carte « Puzzle photo gravé sur bois » (fiche en vente `puzzle-photo-grave`, « à partir de » lu dans la page, exemples Enfants / Famille / Amis), grille à 3 colonnes, rail à glisser sous 980 px ; bouton de la barre = 3 exemples pas en ligne (arbre, maisonnette, décoration à suspendre). Enregistrée le 27/11 ; la v1 reste dans l'historique de l'artifact.** ⚠️ Seuls le support et la musique ont un vrai outil de création en ligne ; le puzzle en ligne = photo envoyée + nombre de pièces (le créateur de puzzle RgYvtcULstxdaQozaepqzA est une maquette, pas en ligne).
- `npm run test-musique` (62 vérifs, QR relu sur 5 liens). Navigateur 390 / 1280 : 0 erreur, 0 débordement, panier vérifié. ⚠️ Pas essayé : une vraie commande payée, le fichier dans xTool, un vrai iPhone.

## 🎵 MAQUETTE « PLAQUE ET PORTE-CLÉS MUSIQUE À SCANNER » (générateur « Spotify Music QR & Keychain » d'Atomm) — 26/11/2026 (gérant : lien puis « fais la maquette ») — ✅ ENREGISTRÉE TELLE QUELLE LE 26/11/2026 (« Enregistre ») = VERSION 2 de l'artifact, CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne
- ✅✅ **RÉ-ENREGISTRÉE TELLE QUELLE LE 26/11/2026 SOIR (« enregistre la maquette ») = VERSION 11** (logos des plateformes, note redessinée, aperçu collé sur téléphone, 7 mousquetons sans dessin sur l'aperçu, photo côte à côte sur plaque / carte, porte-clés recto-verso, photo +5 €). C'est la v11 à reproduire au « applique ». ⚠️ Les PRIX sont à revoir avec le gérant (« on va revoir après »).
- ✅ v3 (26/11 soir, gérant : « des petits logos pour qu'il comprenne qu'il peut coller tous ces liens, pas sur la gravure, juste sur la maquette », « c'est pas interdit ») : sous le champ du lien, les 5 pastilles portent le logo de chaque plateforme (Spotify, Deezer, Apple Music, YouTube, SoundCloud ; dessins de la collection libre simple-icons, CC0, Deezer pris dans la version 9). Jamais de logo sur la gravure. v4 (même soir, « le logo musique est mal fait » + « comme pour le support téléphone quand tu descends ») : note de musique redessinée (deux croches liées, `NOTE`), et sur téléphone l'aperçu reste collé sous l'en-tête pendant les étapes puis se décolle au résumé (`decoller`, `#etRes`, comme le support). v5 (même soir, photo de 7 mousquetons du gérant : « j'ai les 7 couleurs, même prix, c'est pour le porte-clés ») : étape 3 du porte-clés = « Couleur du mousqueton · même prix », 7 pastilles photo (Or rose, Gris anthracite, Doré, Argenté, Noir, Bronze, Champagne ; découpes `docs/maquettes/assets/musique-qr/mousquetons/*.png`), le mousqueton choisi est dessiné sur l'aperçu, passé dans le trou (38 mm, `mousqSvg`), écrit dans le résumé et dans le fichier de l'atelier. v6 (même soir, « l'argenté est mal fait ») : découpes refaites (les reflets blancs du métal étaient pris pour du vide ; seuls les vrais trous, repérés sur le mousqueton noir, sont transparents) et argenté un peu assombri pour se lire gris métal. ⛔ v7 (même soir, « enlève ça sur la grande photo, tu laisses tout en bas, ça fait bizarre ») : le mousqueton n'est PLUS dessiné sur l'aperçu (retour à l'anneau gris simple) ; le choix des 7 couleurs reste en bas (pastilles), dans le résumé et le fichier de l'atelier. ✅ ENREGISTRÉE TELLE QUELLE LE 26/11/2026 SOIR (« Enregistre la maquette ») = VERSION 7, celle à reproduire au « applique », ne plus la modifier sans sa demande. Prix du marché des porte-clés relevés le même soir : voir `docs/prix-marche.md` (« Porte-clés musique à scanner »). 💶 v10 (même soir, gérant : « baisse un peu le prix sans la photo pour les deux ») : plaque / carte **15,90 / 19,90 / 24,90 €**, porte-clés **14,90 / 15,90 / 16,90 €**, photo **+5 € la gravure** (gérant, 26/11 soir : « pour les photos tu mets cinq euros de plus pour gravure ») ; porte-clés = **recto-verso** (« Recto-verso : QR devant, photo au dos », pas de côte à côte : trop petit). v9 (même soir, gérant : « la photo et leur QR code côte à côte… tu améliores la maquette qu'on est en train de faire ») : étape 2 « Votre photo (facultatif) » = QR code seul / QR code + ma photo **+4 €** (prix PROPOSÉ) ; plaque et carte = photo à gauche, QR à droite, plaque en largeur (78 % de haut), tailles Moyenne et Grande seulement (Petite grisée) ; porte-clés = photo AU DOS (bouton « Le dos » sur l'aperçu, pièce retournée) ; photo gravée en nuances de brun (traitée dans la page), exemple = photo de couple tant qu'elle n'a pas choisi la sienne, panier grisé sans photo ; fichier de l'atelier : photo en niveaux de gris, dos du porte-clés à côté (« retourner la pièce »).
- https://claude.ai/artifact/YEY36tGKxeCeYo1kn56NnP (v2 : classes « mzq- », car « mq- » du site écrasait les étapes à 52 px sur iPhone) · `python3 tools/maquettes/musique-qr.py <capture d'une fiche (en-tête / pied)> <dossier css> <qrcode.js> <jsQR.js> <sortie>` (`npm pack qrcode-generator@1.4.4` MIT, `npm pack jsqr@1.4.0` Apache-2.0, écrits DANS la page). Hôte `spotify-music-qr-keychain-generator.generator.atommapps.com` ajouté au réseau.
- Atomm (analysé le 26/11) : 4 modèles Minimal / Music card / Music strip keychain / QR keychain, lien Spotify → QR ordinaire, QR inversé, largeur 80–150 mm (plaque 110 × 123,3), porte-clés 30–100 mm (70 × 58,3), contreplaqué 3 mm conseillé. ⛔ Le « Music strip keychain » (code Spotify officiel, barres) est INTERDIT à la vente (règles de Spotify, écrit par Atomm) : NON repris. Le QR ordinaire et le lien sont autorisés ; jamais le mot « Spotify » dans le nom du produit.
- Maquette : ① la cliente colle le lien (Spotify, Deezer, Apple Music, YouTube, SoundCloud ; liens courts et `spotify:` acceptés, `?si=` retiré ; autre lien = message rouge, panier grisé) ② Plaque simple / Carte musique (note) / Porte-clés ③ taille (plaque 8 / 11 / 15 cm de large, ×1,121 de haut ; porte-clés 5 / 6 / 7 cm, QR ≥ 3,2 cm) ④ titre 28 car. + dédicace 36 car. + 8 écritures + « Scannez pour écouter » (plaques) ⑤ résumé. Aperçu de face / en relief, « Exemple » tant que pas de lien, la cliente peut scanner l'écran. Atelier : SVG en mm (rouge découpe + trou, noir gravure), lien en clair, QR RELU par jsQR (« ✓ QR vérifié »).
- Prix (26/11 soir, après « vas-y monte » puis « baisse un peu ») : plaque 15,90 / 19,90 / 24,90 €, porte-clés 14,90 / 15,90 / 16,90 €, photo +5 € ; nom ; rayon « Petits cadeaux ».

## 🧩 MAQUETTE « CRÉEZ VOTRE PUZZLE PHOTO » (générateur « Jigsaw Puzzle » d'Atomm) — 26/11/2026 (gérant : « la même chose que pour le support téléphone… retravaille le puzzle en ligne, ne fais rien sur le site ») — ✅ ENREGISTRÉE TELLE QUELLE LE 26/11/2026 (« Enregistre la maquette ») = VERSION 7 de l'artifact, CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne
- https://claude.ai/artifact/RgYvtcULstxdaQozaepqzA (v1) · `python3 tools/maquettes/puzzle-createur.py <capture /produit/puzzle-photo-grave> <dossier css> <d3-delaunay.min.js> <sortie>` (`npm pack d3-delaunay@6.0.4`, ISC, écrit DANS la page).
- Atomm (analysé le 26/11 dans le navigateur, sur www.atomm.com directement) : formes Rectangle / Rounded / Circle / Ellipse / Heart, ratio, 12 / 48 / 150 pièces ou libre, Grid / Voronoi, attaches Classic / Round / Triangle, tab size 8–45, roundness 0–100, frequency, Reshuffle, largeur × hauteur en mm. Les découpes de la maquette sont CALCULÉES par la page (rien copié).
- Maquette = la vraie fiche `puzzle-photo-grave` (titre, prix 24 / 48 / 80 / 100 pièces lus dans la capture, description, volets) : aperçu vivant (photo gravée sur bois, à glisser, zoom), ① photo ② forme (rectangle, coins arrondis, rond Ø 15, ovale, cœur) ③ pièces ④ style (en grille / irrégulières, attaches classiques / rondes / pointues, « Mélanger les pièces », réglages fins) ⑤ résumé + bouton grisé sans photo ; « Voir les pièces » (vue éclatée) ; en bas le fichier de découpe rouge 210 × 150 mm.
- À valider : formes et leur prix (même prix que le rectangle), réglages fins laissés à la cliente ou non.
- v3 (26/11, gérant : « mets 17,6 × 17,6 ») : la MAQUETTE est un plateau CARRÉ **17,6 × 17,6 cm** (zone machine 180 × 180 moins 2 mm de marge de chaque côté) : carré / coins arrondis 17,6 × 17,6, rond Ø 17,6, ovale 17,6 × 13,2, cœur 17,6 × 15,5 ; fichier de découpe 176 × 176 mm. (v2 = 17,5 × 12,5, remplacée.)
- v4 (26/11, gérant : « plus grand, plus cher », « les deux ») : étape « La taille » = **Petit 12 × 12 · Moyen 15 × 15 (+3 €) · Grand 17,6 × 17,6 cm (+6 €)** ; prix de la FORME en plus : seulement le cœur +2 € ; carré, coins arrondis, rond, ovale = prix de base (gérant, 26/11). Total = prix des pièces (24 / 48 / 80 / 100) + taille + forme. Montants = MES propositions, à valider. Alerte « pièces très petites » sous 1,4 cm (Petit + 80 / 100 pièces). Bois : **contreplaqué de 3 mm** (gérant, 26/11), écrite sur la fiche, l'étape taille, le résumé et le fichier de l'atelier. La fiche EN LIGNE reste à 21 × 15 cm (« celui-là, tu laisses comme ça »).

## ∞ MOTIF « INFINI » : DEUX RONDS NOIRS DANS LE LOGICIEL DU LASER — 27/11/2026 (commande 1GHIGERG, médaillon livre ; gérant : « quand je télécharge cette image, c'est deux ronds noirs ») — ✅ EN LIGNE LE 27/11/2026 (« Pousse », 38606560, fichier vérifié sur le site)
- Cause : `public/motifs/infini.svg` était dessiné en TRAIT ÉPAIS (`fill="none"` + `stroke-width`). Le navigateur l'affiche bien, mais le logiciel du laser ignore l'épaisseur du trait et remplit les deux boucles.
- Corrigé : le même dessin retracé en FORME PLEINE avec ses deux trous (rendu Chromium 3000 px puis potrace, même cadre 100 × 60) ; comparé à l'ancien à 1000 px : identique (130 pixels de bord sur 600 000). Copie donnée au gérant : `docs/commandes/1GHIGERG/motif-infini-page3.svg`.
- ⛔ Un motif ou un dessin à graver ne s'écrit JAMAIS en trait épais : toujours une forme pleine. `npm run test-motifs` échoue si un motif proposé (`MOTIFS`, src/lib/motifs.js) contient `stroke-width` ou `fill="none"`. `coeur-infini.svg` et `fleur.svg` sont en trait épais mais ne sont proposés nulle part.

## 📱 SUPPORT DE TÉLÉPHONE : LE CRÉATEUR REMPLACE LA FICHE — ✅ EN LIGNE LE 14/11/2026 SOIR (gérant : « Je veux dire OK pour remplacer et mettre en ligne »)
- Même adresse `/produit/support-telephone-bois-grave`, mêmes photos, avis et référencement. La fiche = la maquette enregistrée v11 (artifact ARNf7BxbQxsTvkpJxgQKD7) :
  `src/components/createurs/SupportFiche.jsx` (React : titre, favoris, total, bouton, réassurance, description, volets) + les deux morceaux de la maquette (aperçu, étapes)
  animés par SON script `public/createurs/support/outil.js` (`window.NivSupport.monter({photos, prix})` → renvoie `demonter()`). TOUT est GÉNÉRÉ par
  `python3 tools/createurs/support-site.py <maquette index.html> <three.min.js r128>` (maquette relue avec l'outil Artifact `read` + `path index.html` ; `npm pack three@0.128.0`) :
  outil.js, 12 dessins + 26 lettres + planche + exemple (`public/createurs/support/`), les 8 écritures (`public/createurs/polices/`), three r128 (`public/createurs/vendor/`),
  `src/lib/supportCreateurData.js`, `src/app/createur-support.css` (style de la maquette sous `.scf`). Ne pas les modifier à la main.
- Produit : `createur: "support"`, 3 options = les tailles (`support-tel-petit` 15,90 · `-standard` 18,90 · `-grand` 21,90, depuis le 15/11/2026) ; chaque élément gravé + 3 €, motif ajouré + 5 €, **le moins cher de la création compris** (`supOffert`, gérant 15/11 : « tu offres que le moins cher »), le total affiché compte toujours taille + motif (avant il restait « dès 12,90 € » tant que rien n'était gravé)
  (`src/lib/supportCreateur.js` : `supNormaliser`, `supSupplement`, `supResume`, `supConsignes`, `supPhotos` ; le MÊME calcul dans `/api/checkout`, taille trichée refusée).
  Les anciens champs / dessins numérotés / cadre restent dans `products.js` SEULEMENT pour relire les commandes d'avant le 14/11 dans Gestion (anciennes options retirées).
- Images : un élément posé garde l'ADRESSE de son image (`url`) et la porte en données (`src`) pour l'aperçu 3D ; au panier la photo de la cliente part par `/api/upload`,
  l'aperçu exact (dessin + écritures) est photographié et gardé (`spec.previewImage`), une ligne de panier par création (`fields.sup`, `cleLigne`).
- Commande ↔ création : au paiement le serveur garde l'état vérifié dans `creations/<id>` (`creerCreation`) et met `spec.creation = {outil:"support", id}` → boutons
  « ✎ Corriger dans l'outil » et « ⬇ Fichiers pour la machine » de Gestion. `/gestion/retouche` charge les images par leur adresse avant de poser la création (`avecImages`) et
  remet l'adresse avant de garder la version de l'atelier (`sansImages`). Atelier : `consignesGravure` (forme, taille, câble, motif, chaque élément avec son image), « Vendu en
  plus », photos de la cliente, images d'origine. Code « gravure offerte » = un élément (3 €).
- Essais : `npm run test-support` (35) · fiche 390 / 1280 `scratchpad/supsite/t.cjs` 46 sur 46 (formes, tailles, 5 éléments, motif, 3D, panier, aperçu, retour sur la page) ·
  Gestion `tg.cjs` 10 sur 10 (création posée, fichier SVG fabriqué). ⚠️ Pas essayé : une vraie commande payée, un vrai iPhone, la découpe. Le support ajouré « feuilles et lierre » n'est pas touché.
- ⛔ Le script de la maquette ne doit JAMAIS redevenir `var D=…, NS=…` coupé par une instruction (bug évité le 14/11) ; toute écoute sur `window` / `document` passe par `ECOUTE`.
- 🔧 **14/11 soir (gérant, captures Oreilles d'ours + Soleil / Étoiles : « je peux pas descendre le nom, c'est bloqué »)** : avec un motif ajouré, la gravure allait du haut au PLUS HAUT trou ; les motifs à rangée de trous en haut la collaient en haut (bloquée dans 81 combinaisons sur 216). Maintenant `bande()` (remplacement dans `support-site.py`) = la plus grande bande LIBRE entre les trous ; essai `scratchpad/supsite/tb.cjs` : 0 bloquée, 0 gravure sur un trou ; `t.cjs` 46/46, `test-support` 35/35. ✅ EN LIGNE LE 14/11 SOIR (« Oui, mais en ligne corrige »), vérifié sur le site : 216 réglages, 0 bloqué.
  ✅ **15/11 : la même correction dans l'outil de Gestion** (L'atelier + « Corriger dans l'outil », `public/atelier-outils/atelier-support.html`, gérant : « oui, mais à jour ») par `support_bande` de `tools/maquettes/atelier_patchs.py` (code identique au site) : avant 81 réglages bloqués sur 216, après 0, 0 gravure sur un trou, fabrication du fichier OK.

## 🎄 DÉCORATION À SUSPENDRE : MOTIFS DÉCOUPÉS AVEC LE CADRE, EN GRAND — 13/11/2026 nuit (gérant, deux boules ajourées d'un autre atelier en exemple : « c'est bien collé avec le contour pour pas que ça se casse » → « le motif est découpé dans un seul morceau, et après le prénom, je peux coller au-dessus en superposé, ou le client choisit » → « c'est trop petit… il faut qu'il puisse sélectionner les tailles ») — NOUVELLE maquette à juger, RIEN en ligne, Gestion PAS régénéré
- **Artifact NEUF** https://claude.ai/artifact/RFk8koRobSLSjN9BkdHXxh (v5). L'ancienne maquette enregistrée (6Gs8LNkzpdvWMRDNZpE775, v16) n'est PAS touchée. Même générateur
  `decoration-createur.py` (mêmes 6 arguments ; modèles refaits : `$S/soude/mod/modeles-maquette.json` par `decoration-modeles.cjs`), puis `ajouter-valider.py`.
- **Règle** (Classique, tailles 9 et 11 cm) : un dessin en contreplaqué est DÉCOUPÉ AVEC LE CADRE, d'une seule pièce (`e.soude`, mis d'office ; `soudable` / `soudee`) ; il doit
  MORDRE sur le bois (`AIRE` = 6 mm² au moins, mesuré sur sa vraie silhouette : `alpha`, `cases`, `pose`, `mord`), ne pas dépasser de la forme, ne pas être à moitié caché dans le bois ;
  il peut passer un peu sous le nom. Le NOM reste collé par-dessus (en relief) ; dans sa fiche, la cliente peut choisir « Découpé avec le cadre » (bois seulement). À 7 cm, en acrylique,
  ou pour une photo : pièce à part, collée, comme avant. Plaque pleine : inchangée.
- **Tailles des dessins** : Petit · Moyen · Grand (`TD` : 24 %, 33 %, 44 % de la largeur de la décoration ; les − + restent) dans la fiche du dessin et dans « Au hasard » ; départ = Moyen.
  Sur ses exemples : flocons d'un quart à un tiers de la boule, renne presque la moitié. Placement `endroitSoude` ; `placerAuto(e, cible, fixe)` ne réduit jamais sous 0,62.
- **Détails GRAVÉS (gérant, même nuit : « il faut que les détails soient gravés aussi »)** = artifact **v2** : mode `detail` (réglage de départ de tout dessin qui a des détails) :
  la FORME pleine du dessin est découpée (`d.sil`) et ses détails (les blancs enfermés dans la forme : yeux, traits, étoiles ; `d.det`, calculé par `epaisseurs()` avec OpenCV,
  215 dessins sur 257) sont gravés, comme le renne de ses exemples. Dans la fiche : « Détails gravés » · « Ajouré » (tout découpé, les détails sont des trous).
  ⚠️ Un grand vide enfermé (centre d'une couronne, anse d'une tasse) est gravé plein lui aussi. Le générateur met environ 2 minutes (images des détails).
- ⛔ **UN NOM EN ACRYLIQUE NE SE GRAVE PAS (gérant, 14/11, capture de la fiche du nom : « sur le nom avec acrylique on peut pas graver, y a que la découpe, y a que
  contreplaqué qu'on peut graver pour les noms »)** = artifact **v3** : le choix « Découpé / Gravé » n'est proposé que pour un nom en contreplaqué ; choisir un acrylique
  le remet en « Découpé » et affiche « En acrylique, le nom est découpé… Seul le contreplaqué se grave » (`ACRYL`), dans la fiche du nom ET dans le panneau d'ajout ;
  filet dans `dessiner()` (un nom en acrylique venu d'un modèle ou de la mémoire n'est jamais « gravé »). Essai `scratchpad/soude/ta.cjs` 30 sur 30. Corrigé au passage :
  la fiche d'un dessin se refermait parfois toute seule juste après l'ajout (`recaserDessins` vidait `S.sel`). Gestion (`editeur.js`) et l'ancienne maquette v16 ne sont PAS modifiés.
- ⛔ **UN DESSIN (DÉCO) N'EST JAMAIS EN ACRYLIQUE : SEUL LE NOM PEUT L'ÊTRE (gérant, 14/11, capture d'un renne en acrylique blanc à + 3 € : « y a que le nom avec
  acrylique, tout ce qui est déco c'est en découpe direct, y a pas d'acrylique, c'est avec le bois contreplaqué » → plan montré → « oui, y a pas de prix en plus, ça se coupe
  direct sur le bois, c'est juste pour le nom que tu mets en plus »)** = artifact **v4** : plus de cases de matière dans la fiche d'un dessin, `matEl` ne rend l'acrylique que
  pour un texte, `prixEl` ne compte le + 2 € acrylique que pour un nom (un dessin ne coûte RIEN, voir plus bas), choix « Sur une pièce » retiré (`MODESD` = Détails gravés · Ajouré),
  filet dans `dessiner()` (un dessin venu d'un modèle ou de la mémoire repasse en contreplaqué et en « Détails gravés » / « Ajouré »). La planche d'acrylique de l'atelier ne
  contient plus que des noms. Essais `scratchpad/soude/td.cjs` 46 sur 46, `ta.cjs` 30 sur 30, `t.cjs` 58 sur 58. 
- ✅ **TOUT DESSIN DÉCOUPÉ / GRAVÉ DANS LE BOIS EST COMPRIS, SEUL LE NOM SE PAIE (gérant, 14/11 : « tout ce qui est gravé directement sur le bois, c'est gratuit, même la
  renne, y a que le nom qui est payant »)** = artifact **v5** : `D.prix.dessin = 0`, `prixTxt(e)` écrit « compris », bouton « Un dessin · compris », légendes « Les dessins sont
  compris ; seuls les textes et les photos se paient : + 3 € chacun », modèles prêts recalculés (`decoration-modeles.cjs`). Nom + 3 € (acrylique + 2 €). ⚠️ La PHOTO reste à + 3 €
  (non tranché : question posée). Essais `td.cjs` 50 sur 50, `t.cjs` 58 sur 58, `ta.cjs` 30 sur 30. Ancien prix (dessin 1 €) : `docs/prix-historique.md`.
- Aperçu : pièces soudées dans le calque `#gravS`, SOUS le bois du cadre (un seul contour, pas de couture) ; 3D : dans l'épaisseur du cadre. Atelier : dans le fichier, la pièce soudée est
  dessinée à sa place sur le cadre (`data-soude`, trait rouge seulement hors du bois), « surface qui tient chaque dessin », alerte « traits fins » (`ep` mesuré par OpenCV, `traitFin`) ;
  plan de collage : « ✓ découpé avec le cadre : rien à coller », numéros = pièces à coller seulement (`num`).
- Essai `scratchpad/soude/t.cjs` : 58 sur 58 (390 et 1280 px). ⚠️ Pas essayé sur un vrai iPhone ni sur la machine. ⚠️ Beaucoup de dessins ont des traits de moins de 0,8 mm en « Petit ».
- ⚠️ **Gestion** (`public/atelier-outils/atelier-decoration.html`) n'est PAS régénéré : à sa prochaine régénération (`retouche-site.py`, `atelier-unique.py`) il prendra cette règle ;
  vérifier alors `editeur.js` (son « Soudée au cadre » lit le même champ `e.soude`, sans la condition de taille) et `fabrique.js` (il replace lui-même les pièces soudées).
- **Proposé par moi, à valider** : le seuil de 6 mm² · passer tout seul en « Gravé » (forme pleine, détails gravés, comme le renne de ses exemples) un dessin aux traits trop fins ·
  la même règle dans Gestion.

## 🖨️ BOUTON OK CORRIGÉ + MACHINES xTOOL DANS « MA MACHINE » + IMPRESSION 3D À L'ESSAI — 13/11/2026 soir (gérant : « corrige le bouton OK… pour l'imprimante 3D je te verrai plus tard, tu prépares… je veux le choix, imprimer ou découper… je sélectionne les composants, j'appuie sur le bouton création… intègre les paramètres xTool, toutes les machines »)
- **Bouton « OK ✓ »** (`valider-champ.js`) : il restait posé PAR-DESSUS l'aperçu collé quand on faisait défiler (capture de l'arbre). Maintenant `visible(r)` (champ dans l'écran ET non recouvert,
  `elementFromPoint`) : le bouton se cache dès que son champ passe sous l'aperçu ou sort de l'écran, et revient avec lui. `ajouter-valider.py` REMPLACE l'ancien bloc `<!-- niv-ok -->` d'une page.
  Republié (même contenu + ce bouton) : arbre **v11** · lettre cliente **v7** · décoration à prénom **v8** · lettre d'atelier **v13** · fleur **v6** · support **v14** · décoration à suspendre **v16** ·
  suspension **v4** · maisonnette **v6** ; les 9 pages de `public/atelier-outils/` (Gestion) mises à jour et EN LIGNE. Essai `scratchpad/ok/t.cjs` (390 px) sur 7 pages. Pas refait : l'artifact de démonstration L'atelier.
- **Machines xTool** (L'atelier → « Ma machine », `atelier-unique.py`, `MACHINES`, EN LIGNE dans Gestion `logiciel.html`) : liste « Ma machine xTool », 21 lignes ; choisir une machine met la ZONE toute seule
  (gardée dans `niv-atelier-machine`, clé `mach`), les champs restent modifiables (il garde 180 sur une zone de 200 s'il veut). Départ = « Réglage à la main », rien ne change tant qu'il ne choisit pas.
  Zones relevées sur xtool.com / support.xtool.com le 13/11 : F2 Ultra UV 200 × 200 (tapis 200 × 500, dans le verre 70 × 70) · F2 Ultra 220 × 220 (tapis 220 × 500) · F1 Ultra 220 × 220 (tapis 220 × 500) ·
  F2 115 × 115 (rallonge 115 × 400) · F1 / F1 Lite 115 × 115 (rallonge 115 × 400) · X1 615 × 320 (tapis 610 × 1220) · P3 915 × 458 · P2S / P2 600 × 305 (nid d'abeille 556 × 280) · S1 40 W 498 × 319, 20 W 498 × 330 ·
  M2 40 W 426 × 312, 10 / 20 W 426 × 320 · M1 Ultra 300 × 300 · M1 385 × 300 · D1 Pro 430 × 390 (xTool écrit aussi 430 × 348 ailleurs). ⛔ Le trait de coupe et le jeu NE changent PAS avec la machine
  (ils dépendent du bois, pièce d'essai) ; puissance et vitesse se règlent dans le logiciel de xTool, pas dans le fichier : c'est écrit sous la liste. Essai `scratchpad/ok/tm.cjs` 22 sur 22.
- **Impression 3D, À L'ESSAI** (lettre d'atelier **v15**, https://claude.ai/artifact/WeB2GPqJNDTcntagUx1HSw ; ✅ **DANS GESTION depuis le 13/11 soir** (« Oui mets l'impression 3D dans Gestion, tu peux mettre
  une petite photo du produit pour pas que je me trompe ») : `public/atelier-outils/lettre.html` régénéré (lettre ET boîte seule), **une petite image de chaque pièce à côté de sa case** (`i3Img(id)` : la pièce en clair,
  le reste de l'objet en ombre, dessinée avec les mêmes tracés que les fichiers, seulement volet ouvert) ; essai de la version Gestion `scratchpad/i3/tg.cjs` 24 sur 24 (outil seul, boîte seule, dans L'atelier, 3MF
  enregistré et relu), `npm run build` OK. ⚠️ Sur iPhone, le STL (plusieurs fichiers) ne sortira peut-être qu'un fichier à la fois : préférer le 3MF) : volet « 7 · Impression 3D (à l'essai) » de l'outil lettre et boîte (et boîte seule). Cases par pièce (fond blanc, dessus de couleur, pièces blanches, prénom et plaque, détails gravés,
  cale, fond de boîte, contour, couronne), boutons « Le couvercle en une pièce » / « La boîte en une pièce », couleurs du couvercle (plusieurs couleurs = un morceau par couleur · blanc puis couleur avec
  changement de bobine à l'épaisseur du fond · une seule couleur = pièces en creux de 1 mm, détails en relief), fichier 3MF (un seul, objets = couvercle / boîte / cale côte à côte) ou STL (un par morceau),
  case « Retirer ces pièces des planches à découper » (= le choix imprimer OU découper, `i3Hors`), taille de chaque objet et du plateau nécessaire, alerte « détails de moins de 0,8 mm ».
  Boîte imprimée = fond + contour en UNE pièce (hauteur des côtés), la cale s'imprime à part et se colle sous le couvercle (ajustée à l'intérieur du contour, 0,3 mm de jeu, quand la couronne n'est pas imprimée).
  Code : `tools/maquettes/impression3d.js` (`NivImpr3D` : `solide` = volume fermé par construction, côtés montés sur le bord réel du dessus ; `stl` ; `mf3` = archive faite main ; `controle`),
  `tools/maquettes/vendor/earcut.min.js` (libre, ISC), moteur `lettre-incrustee.js` (`I3C`, `i3()`, `i3Objets`, `i3Maj`, `i3Creer`, `S.i3`, `window.NivLettre3D`). Essai `scratchpad/i3/t2.cjs` : 40 sur 40
  (volumes fermés sur 9 lettres et chiffres + 4 boîtes seules, 3MF relu, 5 STL), anciens essais t3, t7, t14, t15, tp et version cliente td, t2 au vert.
  ⚠️ PAS essayé dans un logiciel d'imprimante (Bambu Studio, PrusaSlicer, Cura) ni sur une imprimante : l'imprimante n'est pas choisie. Les couleurs du 3MF sont des noms de morceaux : c'est dans le logiciel
  de l'imprimante qu'il dit quelle bobine prend quel morceau.
- **Répondu, rien construit** : « coller une adresse Internet dans L'atelier et un agent transforme » → transformer des FICHIERS (SVG à couches → 3D, fichiers achetés) = faisable dans L'atelier (case à cocher) ;
  reproduire seul tout un générateur depuis un lien = non, ça reste un travail fait ici, à sa demande. **Suite proposée, à valider** : les décorations à couches (décoration à suspendre,
  décoration à prénom, fleur, suspension : fond + devant) · un outil « mon fichier SVG → 3D » pour les fichiers achetés · les réglages de son imprimante le jour où il la connaît.

## 👶 MAQUETTE « LETTRE DE NAISSANCE », VERSION SIMPLE POUR LES CLIENTES — 13/11/2026 soir (gérant, devant l'outil lettre : « tu touches pas à l'atelier que tu m'as fait, j'aime bien tous les détails… il faut que tu facilites au maximum pour les clients, pour mettre sur le site. Ne mets rien sur le site… dans admin tu laisses comme c'est… une deuxième version des produits qu'on a mis ») — EN ATTENTE DE SON AVIS, RIEN en ligne
- **Artifact** https://claude.ai/artifact/KGkiaB9gP3qSj1xHqtiDLo (v6) · `python3 tools/maquettes/lettre-client.py <page de base> <clipper.js> <opentype.min.js> <sortie.html>`
  (`<page de base>` = sortie d'un autre créateur, ex. `arbre-base.html` ; sortie de 2,1 Mo non commitée).
- **Principe** : la fiche du site + un parcours court, par-dessus le MÊME calcul que l'outil d'atelier, sans y toucher : `lettre-incrustee.js` et les champs de `lettre-incrustee.py`
  sont posés dans la page mais CACHÉS (`<div hidden id="moteur">`), la couche cliente (`window.NivLettreCliente`) écrit dans `NivLettre.etat()` puis `NivLettre.maj()`.
  Mémoire à part (`niv-lettre-cliente`, moteur `niv-lettre-cliente-moteur`) : celle de l'atelier n'est jamais touchée. ⛔ L'outil d'atelier et L'atelier de Gestion ne sont PAS modifiés.
- **Parcours** : ① prénom (la 1re lettre fait la grande lettre) · ② naissance : date, heure, taille, poids, tous facultatifs (vide = pas posé) + case « signe du zodiaque » ·
  ③ couleur (les 7 de l'outil) · ④ dessin (11 visibles + « Voir tous les dessins », « Aucun ») + petits décors (étoiles, nuages, cœurs, lune, mélange, sans) + volet replié
  « forme de la lettre / écriture du prénom » · ⑤ sa boîte, comprise (deux images fermée / ouverte + « Voir ma boîte s'ouvrir ») · ⑥ résumé, total, bouton grisé sans prénom. Aperçu De face / 3D collé sous l'en-tête.
  Tant que rien n'est écrit : un exemple « Camille » avec l'étiquette « Exemple », retiré dès la 1re lettre tapée. La cliente ne déplace rien ; lettre fine (I, J, V) épaissie
  toute seule (0 → 3 → 6 mm) ; ce qui ne tient toujours pas (I : signe et dessin) est DIT (« il n'y a pas la place pour… »), jamais caché.
  Aucun réglage de machine, aucune planche, jamais le nombre de pièces. Bas de page « De votre côté » + « À valider ».
- **v2 (13/11 soir, gérant : « il faut que tu fasses des images aussi pour montrer que c'est des boîtes, tu ouvres la boîte… une petite animation… tu fais tourner à 360 »)** :
  en 3D la lettre TOURNE TOUTE SEULE sur 360° (un tour en 12 s ; toucher l'arrête, bouton « ↻ Faire tourner ») et, avec la boîte, le couvercle SE SOULÈVE ET SE REPOSE en boucle
  (`ouverture(t)`, −14 mm = posé, +10 mm = soulevé) ; choisir « La lettre et sa boîte » ouvre la vue 3D toute seule. Le moteur expose sa scène (`window.NivLettre3`,
  remplacement d'une ligne de `rendre()` fait par le générateur, fichier du moteur intact). Images d'exemple « boîte fermée / boîte ouverte » (exemple Camille,
  dessinées par l'outil) à l'étape 5 :
  `NODE_PATH=$(npm root -g) node tools/maquettes/lettre-client-images.cjs <page> <three.min.js> docs/maquettes/assets/lettre-cliente` puis relancer le générateur.
  À remplacer par de vraies photos dès qu'il en a. Essais : 60 + 22 vérifications, 0 erreur. « Même pour les autres trucs » : question posée (quels produits ?).
- **v3 (13/11 soir, capture « Léa » sur le L : « il faut pas que la lettre soit aussi à l'extérieur… à peu près centré sur le L, sur la barre… même pour les autres lettres, pas la moitié
  de la matière à l'extérieur… juste en dessous de l'heure »)** : dans la version cliente, le prénom est posé SUR la matière de la lettre, à la hauteur juste sous l'heure (`fy = 0.565`),
  centré là où il repose le plus (`bandes`, `meilleur`), et il rétrécit (jusqu'à 0,4) tant que moins de la moitié de sa plaque est sur la lettre (`partReelle`, mesure de surface ; `poser`,
  cache `PLQ`). Mesuré sur 78 prénoms (26 lettres × court, moyen, long) : au moins 52 % sur la lettre partout, plus petite taille 0,46. ⛔ L'outil d'atelier et L'atelier de Gestion gardent
  LEUR placement (non touchés, sa consigne) : question posée, veut-il la même règle là aussi ? Images d'exemple refaites. Essais : t2, t5, t8 au vert, planche des 26 lettres regardée.
- 👆 **LA CLIENTE DÉPLACE LES ÉLÉMENTS AU DOIGT (13/11 soir, gérant : « ils avaient accès avant pour toucher avec le doigt, déplacer les éléments, t'as enlevé cette option… remets-la pour les clients…
  il faut qu'ils aient accès même dans les autres maquettes »)** : maquette cliente **v6**. C'est le glisser de l'outil d'atelier (`.li-el`, non modifié) rouvert côté cliente : prénom, date, horloge, heure, signe,
  dessin, étoiles. Places gardées dans `C.pos[id] = {fx, fy, k}` (mémoire `niv-lettre-cliente`), valables pour UNE lettre et UNE forme (`C.posCle` = initiale + forme : une autre lettre repart de
  l'automatique). Bouton « ↺ Tout replacer » (visible dès qu'une place est choisie), phrase d'aide « glissez-le avec le doigt ». Un élément posé hors de la lettre ou sur un autre est entouré de rouge,
  la note dit « À replacer : … » et le panier est grisé ; le prénom déplacé ne doit pas sortir de plus de la moitié. Essai `scratchpad/lettre-cliente/td.cjs` : 24 sur 24 (à la souris, 390 et 1280 px ;
  ⚠️ pas essayé avec un vrai doigt sur iPhone). ⛔ Leçon : « simplifier pour les clientes » ne veut PAS dire retirer une liberté qu'ils avaient (déplacer) : la garder, en plus du placement automatique.
  **Les autres maquettes (faites le même soir)** : · **Arbre de vie v10** (https://claude.ai/artifact/9h1rXBNMnNEYgkaFH1NTFa) : bloc « Déplacer ou agrandir un prénom (facultatif) » sous la liste des prénoms
  (on choisit le prénom, puis ← → ↑ ↓ − + ↺ ; `S.aj[i] = {dx, dy, s}`, les mêmes décalages que la retouche de l'atelier, bornés à ± 30 % de la largeur, ± 45 % de la hauteur de l'emplacement, taille 0,7 à 1,3 ;
  le réglage suit le prénom quand on change l'ordre ; un autre arbre ou une autre forme repart de l'automatique), essai `scratchpad/arbre/tm.cjs` 24 sur 24. · **Décoration à prénom v7**
  (https://claude.ai/artifact/XY51xPNECRwf4Eemtt9jga) : bloc « Déplacer ou agrandir le prénom (facultatif) » à l'étape 6 (`lieu(n)`, `libre(n, f)` : le prénom ne peut ni sortir de la lettre ni toucher un décor,
  même masque que le placement automatique ; comme il remplit déjà la place, la page dit de le rétrécir avec « − » avant de le bouger), essai `scratchpad/nom/tm.cjs` 22 sur 22.
  · Déjà possible avant : support de téléphone, décoration à suspendre, fleur (la fleur seulement). · **Suspension à prénoms et maisonnette : rien à déplacer par nature** (formes empilées, maison paramétrée) :
  question posée au gérant. ⚠️ Ces deux générateurs servent aussi à Gestion (`retouche-site.py`, `atelier-unique.py`) : les fichiers de Gestion ne sont PAS régénérés (rien changé en ligne).
- 🤏 **LANGUETTE DU COUVERCLE (13/11 soir, gérant : « pour les boîtes, tu peux faire des petites poignées discrètes… c'est pour ouvrir »)** : dans le MOTEUR (`lettre-incrustee.js`,
  `languette(g)`, `S.bt.poig`, coché d'office, case « Petite languette discrète sur le bord du couvercle, pour l'ouvrir » dans le volet de la boîte) : une petite patte arrondie
  (14 × 5 mm à 170 mm de haut, jamais moins de 11 × 4 mm) qui fait partie du couvercle (fond blanc de la lettre, ou couvercle plein `CV` de la boîte seule) et dépasse du bord de la boîte,
  là où le contour va le plus loin : à droite d'abord, sinon à gauche, en bas, en haut, du côté où le couvercle tient encore dans la zone de la machine (raccourcie jusqu'à 3,5 mm si besoin) ;
  pied adouci ; dite dans le texte de montage. Essais : 36 lettres et chiffres + 8 boîtes seules (`scratchpad/lettre/tp.cjs`), t3, t7, t14, t15 au vert, t11 = ses 2 faux KO connus.
  Lettre d'atelier **v12**, cliente **v5**. ✅ **Dans Gestion depuis le 13/11 soir (« Oui mets la languette dans Gestion aussi… pour les autres boîtes »)** : `public/atelier-outils/lettre.html`
  régénéré (lettre ET boîte seule : même fichier, ouvert avec `#boite`), essai de la version Gestion 36 sur 36, `npm run build` OK. L'artifact L'atelier (démonstration) reste en v11, sans la languette.
  Sa question du même message sur « l'arrière-plan derrière les lettres, comme les trucs de boutique » (le mur avec le logo encadré des autres créateurs, que la lettre n'a jamais eu) : il a dit « non c'est bon », rien changé.
  ⚠️ Constaté au passage : à 165 mm de haut, les lettres M (184 mm), Q (179 mm) et W (220 mm) sont plus larges que la zone de 180 mm (déjà avant la languette ; l'outil le signale).
- ✅ **PRIX DONNÉ PAR LE GÉRANT LE 13/11 SOIR (« pour la boîte, ça va ensemble de toute façon, pour les deux 54,90 € »)** : **54,90 € la lettre ET sa boîte, toujours ensemble** (plus de « lettre seule », plus de supplément boîte ; tout ce que la cliente choisit est compris). `PRIX = {"ensemble": 54.9}`, `C.boite` toujours vrai. Maquette v4. Anciens prix proposés : `docs/prix-historique.md`.
- **Proposé par moi, à valider** : une seule taille, 16,5 cm · les 7 couleurs = celles de l'aperçu de l'outil, à remplacer par ses vraies couleurs · texte libre, horloge ajourée, « Gravé »,
  réglages de la boîte non proposés à la cliente · catégorie « Bébé & Enfant ».
- **Sa question du même message (prénom « Ishaan » sur la lettre I : « il a pas de place pour le nom… on retire le signe ? »)** : répondu sans rien modifier : la plaque du prénom
  dépasse de la lettre par construction (elle fait partie du fond blanc, elle tient) ; retirer le signe ne suffit pas, le prénom est plus large que le I ; « Épaissir la lettre »
  (3 à 6 mm) le fait mieux tenir ; il peut aussi glisser la plaque (pièce P).
- Essais 390 / 1280 : 60 vérifications (exemple, prénom seul, naissance, signe, couleur, dessins, décors, écritures, boîte, résumé, 3D, rechargement, 26 lettres), 0 erreur,
  0 débordement. ⚠️ Pas essayé sur un vrai iPhone. ⚠️ `animaux.ttf` (avec les dessins de signes ajoutés) est refusée par le navigateur comme police d'affichage (tables
  verticales non mises à jour par `lettre-signes.py`) : le calcul (opentype.js) la lit bien ; la page cliente donne aux boutons une copie sans `vhea` / `vmtx` / `STAT`.
- **Les 7 autres créations ont déjà leur version cliente** (support, arbre, décoration à suspendre, décoration à prénom, suspension, fleur, maisonnette = les maquettes enregistrées).
  Question posée : veut-il que je les simplifie aussi, et la boîte seule en version cliente ?

## 🧰 L'ATELIER EST DANS GESTION + OUTILS DE GESTION MIS À JOUR + MASQUAGE PAR FAMILLE + PRIX — 13/11/2026 soir (gérant : « Oui pour le 1 et le 2 et 3, pour le quatre non, pour le six c'est bon, pour le neuf oui tu mets dans le gestion, pour le 10 le premier prix tu commences à 24,90 €, tu augmentes après, pour les fleurs 19,90 € plus quatre euros pour la peinture »)
- **1 et 2 (Gestion en ligne, ADMIN seulement)** : les trois outils `public/atelier-outils/atelier-*.html` ont le bouton « OK ✓ » des champs ; le support est rangé pour 180 mm
  (grand **179 × 169 mm**, standard 167 × 155, petit 159 × 146) ; `fabrique.js` met **2 mm de marge** (au lieu de 5) autour des pièces de TOUS les fichiers fabriqués
  (support, arbre 184 × 184, décoration). Réglages réunis dans **`tools/maquettes/atelier_patchs.py`** (`ok`, `support_180`, `marges`, `pont`, chacun ne s'applique qu'une fois ;
  `python3 tools/maquettes/atelier_patchs.py public/atelier-outils`) : `retouche-site.py`, `editeur-demo.py` et `atelier-unique.py` passent par lui (une régénération les garde).
- **9 (L'atelier dans Gestion)** : Gestion → **« Logiciel de création »** (catégorie à part du menu depuis le 13/11 soir : « pas dans ton test… une nouvelle catégorie » ; « Fichiers laser à essayer » et « Retoucher et fabriquer » restent dans Tests) → **« L'atelier (toutes les créations) »** (`/gestion/logiciel`, `src/app/gestion/logiciel/page.jsx`) ouvre en plein écran
  `public/atelier-outils/logiciel.html` (+ `lettre.html`, `prenom/`, `suspension.html`, `fleur.html`, `maison.html` ; les trois outils déjà en ligne sont réutilisés, avec un pont de
  messages `<!-- niv-pont -->` sans effet hors d'un cadre). Fabrication : `python3 tools/maquettes/atelier-unique.py <demo> <lettre complet> <prenom> <suspension.html> <fleur.html>
  <maison.html> public/atelier-outils gestion` (8e mot « gestion » : `SITE=true`, bouton « ‹ Gestion » qui referme le cadre sans le décharger, fichiers enregistrés par un lien de
  téléchargement, ou par le partage du téléphone sur écran tactile ; l'outil lettre enregistre lui-même quand il n'est pas dans un artifact). « Ma machine » et le masquage restent
  sur l'appareil. « Retoucher et fabriquer » est GARDÉ (le bouton « Corriger dans l'outil » des commandes s'en sert). Les formes de la décoration à prénom n'existent plus qu'en une
  copie : `public/atelier-outils/prenom/formes` (retirées de `docs/maquettes/assets/prenom/`). Dépôt : 438 Mo de fichiers suivis (limite ~440).
- **3 (masquer par famille À L'INTÉRIEUR d'un outil)** : écran « Masquer ou afficher sur le site » → volet « À l'intérieur » sous la décoration à suspendre (17 familles de dessins :
  Noël, Bougies, Sapins, Cadeaux, Cloches, Flocons, Rennes, Chaussettes, Bonnets = Noël ; Œufs de Pâques, Lapins = Pâques ; le reste toute l'année), la décoration à prénom (4 modèles :
  renne et bonnet = Noël, oreilles de lapin = Pâques) et la maisonnette (20 dessins : les 16 de Noël + étoile, cœur, lune, rond). Par ligne : case « affiché sur le site » + menu de
  l'évènement ; « Tout masquer / Tout afficher » d'un évènement prend aussi ces lignes ; tuile « N masqués à l'intérieur ». Données `PARTIES` (Python, fin de `atelier-unique.py`),
  `V.pt` (évènement) et `V.pm` (masqué) dans `niv-atelier-site`. Avec « Voir comme sur le site », la décoration à prénom et la maisonnette s'ouvrent sans ce qui est masqué
  (message `niv-masques`, écouté par `prenom-createur.py` et `maison-createur.py`) ; dans l'outil d'atelier de la décoration à suspendre, rien ne disparaît (c'est du site que ça partira).
  MON rangement de départ, à valider. ⚠️ Toujours une démonstration : rien n'est en vente, ce réglage ne commande rien sur le site (consigne du jour de la mise en vente plus bas).
- **4 NON, puis « j'aime pas ceci non plus zodiaque », puis (13/11 soir) « je préfère le A mais j'aime pas les jumeaux, j'aime pas le lion, tu dois refaire Vierge et Verseau »** :
  le MÉDAILLON (style A : symbole en haut, dessin au milieu, nom en rond) est GARDÉ ; 8 signes gardent leur dessin Noto Emoji ; **4 sont refaits** avec des pictogrammes libres composés
  et tracés (`docs/maquettes/assets/lettre/signes-dessins/*.svg` + `LICENCES.txt`, ajoutés à `animaux.ttf` par `python3 tools/maquettes/lettre-signes.py <dossier> <animaux.ttf>`, cases U+E001…) :
  Gémeaux = deux jumeaux face à face (U+E001) · Lion = lion rugissant de profil (U+E004) · Vierge = dame en robe et épis de blé (U+E006) · Verseau = la jarre qui verse l'eau (U+E009).
  Autres choix montrés au gérant et gardés dans la police (il dit le numéro) : Gémeaux 2 garçons / 3 filles main dans la main (E002, E003) · Lion 2 tête de face (E005) ·
  Vierge 2 jeune femme aux cheveux longs / 3 gerbe de blé (E007, E008) · Verseau 2 porteur d'eau à genoux / 3 amphore (E00A, E00B). 
  ⏸️ **ZODIAQUE MIS DE CÔTÉ PAR LUI (13/11 soir : « j'aime bien avec des animaux des signes… mets ça de côté, on va voir après, tu finis les autres »)** : il a donné une image de
  douze symboles calligraphiés, je les ai essayés pour les quatre signes, puis il a dit « j'aime pas les trucs que je t'ai donné » → essai retiré, rien d'enregistré. L'état gardé =
  celui-ci (animaux + les quatre dessins ci-dessus). Ne plus toucher aux signes tant qu'il n'en reparle pas.
  ✅ **TRANCHÉ LE 13/11 NUIT (« Choix un »)** : il a rouvert le sujet, n'aimait AUCUN dessin pour Gémeaux, Lion, Vierge, Verseau (ni ceux du début, ni les refaits, ni une série d'Openclipart
  montrée), puis : « utilise les signes que je t'ai donné, c'est plus simple, c'est pour les enfants ». **Ces quatre signes = le SYMBOLE « au pinceau » en grand dans le médaillon (sans le petit
  symbole du haut), avec le nom en rond ; les huit autres gardent leur animal.** Les douze symboles sont dessinés par nous (`tools/maquettes/lettre-signes-pinceau.py` → `signes-dessins/cal-*.svg`
  → cases U+E010 à U+E01B de `animaux.ttf` par `lettre-signes.py`), son image n'est pas recopiée. Moteur : `SIGNE_PINCEAU`, `SIGNE_SANS_DESSIN = [1, 5, 7, 8]`, `signePinceau(si)`.
  Le choix « Symboles au pinceau, gravés (les douze signes) » existe aussi dans la liste « Le signe » (`signeStyle: 'pinceau'`, son « choix 2 », non retenu comme réglage de départ).
  Lettre d'atelier **v16**, Gestion `public/atelier-outils/lettre.html` à jour. ⚠️ La maquette cliente (v7) n'est PAS régénérée : elle prendra ces symboles à sa prochaine fabrication.
  Il garde la GRAVURE (il essaiera de la peinture foncée dans la gravure) ; « découper au lieu de graver » (horloge, pieds en creux) = expliqué, pas construit.
  ⚠️ Sources game-icons.net (CC BY 3.0) et EmojiOne (CC BY 4.0) : le jour de la mise en vente, une ligne de crédit sur le site (mentions légales). Mes essais de silhouettes
  tirées de SES figures des cristaux : pas nets à 14 mm, abandonnés. `sous.py` (scratchpad) refait la police SANS ces cases : relancer `lettre-signes.py` après.
- **6 OK** : le rangement par évènement (Noël = décoration à suspendre, décoration à prénom, maisonnette · Naissance = lettre).
- **Prix** : maisonnette petite **24,90 €** (donné par lui), moyenne 29,90 € et grande 34,90 € = MON choix (+ 5 € chacun), à confirmer · fleur à prénom **19,90 €**, fond peint **+ 4 €**
  (donnés par lui). Maisonnette **v5**, fleur **v5**. La page « Créez le vôtre » (artifact v1) affiche encore l'ancien prix de la fleur : générateur corrigé, pas republié.
- Versions : L'atelier **v11**, lettre **v11** (quatre signes refaits ; Gestion `public/atelier-outils/lettre.html` à jour). Essais du 13/11 soir : atelier 26 + 36, familles 40, version Gestion 36 (9 créations ouvertes, fabrication du support, téléchargement sur
  ordinateur, partage sur écran tactile), trois outils seuls 18 + bouton OK 3, `npm run build` OK. ⚠️ Pas essayé sur un vrai iPhone ni sur la machine ; la page `/gestion/logiciel`
  elle-même n'a pas été ouverte dans un navigateur (seulement compilée), la page du logiciel oui.
- Points de ma liste encore sans réponse : 5 (lettre 165 mm par défaut), 7 (réglages de la boîte), 8 (pieds), 11 à 14, essais sur la machine.

## 📐 TROIS OUTILS RANGÉS POUR 180 mm, L'ARBRE RESTE À 18 cm — 13/11/2026 soir (gérant : « oui fais les trois et laisse l'arbre à 18 cm », après ma réponse « y aura-t-il des problèmes ? »)
- AUCUNE pièce ne change de taille (tenons, fentes, objets identiques) ; seul le rangement change. Démonstration : rien en ligne, `public/atelier-outils/` (Gestion) PAS touché.
- **Maisonnette** (`maison-createur.py`, `D.planche` 190 → **176**) et **décoration à prénom** (`prenom-createur.py`, `ZONE` 176 à la place de `LMAX=190`) : planches de 176 mm au plus (zone 180 moins 2 mm de marge
  de chaque côté) ; elles écoutent `niv-machine` (zone de « Ma machine » moins 4 mm). Mesuré : maisonnette petite 2 planches · moyenne 3 · grande 5 (plus grande 174,4 mm) ; à 400 × 400 → 1 planche.
  Maquettes republiées : maisonnette **v4**, décoration à prénom **v6**.
- **Support de téléphone, dans L'atelier seulement** (`atelier-unique.py` : `support_180` corrige la copie de `atelier-support.html`, `marges_fichiers` corrige la copie de `fabrique.js`) : marges de 2 mm au lieu de 5,
  3 mm entre le dossier et le pied → fichier grand **179 × 169 mm** (avant 186 × 175), standard 167 × 155, petit 159 × 146. Conséquence de `marges_fichiers` : TOUS les fichiers fabriqués dans L'atelier
  (support, arbre, décoration à suspendre) ont 2 mm de marge au lieu de 5.
- **Arbre de vie : laissé à 18 cm** (sa décision). ⚠️ Constaté en lisant `fabrique.js` : le FICHIER de l'arbre fait 190 × 190 mm dans Gestion (184 × 184 dans L'atelier), l'arbre dedans fait 180 mm :
  c'est l'objet qui compte pour la machine, pas le cadre du fichier.
- L'atelier **v8**. Essais : 10 mesures + 36 + 26, 0 erreur. Pas d'essai machine.
- ✅ 13/11 soir : le même rangement est appliqué à l'outil de Gestion en ligne (son « oui pour le 2 »), `public/atelier-outils/` est donc À JOUR lui aussi.

## ♈ SIGNES EN MÉDAILLON + ⛔ LE JOUR DE LA MISE EN VENTE DES CRÉATIONS : MASQUAGE RELIÉ À GESTION — 13/11/2026 soir
- **Signes (gérant : « ça ressemble pas au zodiaque, on dirait un animal, il faut qu'on reconnaisse les signes »)** : le signe « en dessin » est un MÉDAILLON gravé sur un rond blanc de 28 mm :
  le symbole (♈…) en haut, le dessin au milieu, le NOM du signe écrit en rond en bas (`forme('signe')`, lettres posées une à une sur un arc). Gémeaux = le symbole en grand (aucun dessin reconnaissable).
  « En symbole découpé » reste au choix. Lettre **v9**, L'atelier **v7**. Vierge = toujours l'ange, Verseau = l'amphore (à confirmer par lui).
- ⛔⛔ **CONSIGNE DU GÉRANT POUR LE JOUR OÙ IL VALIDE ET OÙ LES CRÉATIONS SONT MISES EN VENTE (« oublie pas… il faut que tu relies absolument tout, relié et fonctionnel, pour masquer tout dans Gestion / Atelier, fais attention »)** :
  ce jour-là, AVANT de pousser : ① le réglage « Masquer ou afficher sur le site » (par création, par évènement, étiquette Nouveau) est ENREGISTRÉ dans Gestion (section à part, fusion clé par clé, jamais en bloc),
  plus dans le navigateur ; ② le site le LIT partout : page « Créez le vôtre », menu, accueil, fiche de chaque créateur (404 si masqué), plan du site, flux Google, guides, recherche ;
  ③ l'interrupteur de chaque fête dans Gestion → Fêtes masque d'un coup toutes les créations de cette fête ; ④ dans l'atelier de Gestion rien ne disparaît (création masquée = toujours ouvrable, marquée) ;
  ⑤ essai réel : masquer Noël → vérifier en ligne que chaque création de Noël a disparu de chaque endroit, réafficher → tout revient ; ⑥ `audit-photos` et `audit-site` relancés. Ne pas dire « c'est en ligne » avant ces essais.
- **Grand format (sa question : « si je modifie plus tard, je peux augmenter les valeurs, les dessins s'adaptent ? »)** : OUI, confirmé. Toutes les pièces sont dessinées pour une lettre de 170 mm puis mises à l'échelle
  (`u = S.H / 170`) : augmenter la zone et la hauteur agrandit la lettre, les pièces, les dessins et la boîte ensemble (essayé 380 mm sur 600 × 400). 165 mm n'est que la valeur de départ pour 180 × 180.

## 📐 ZONE DE LA MACHINE PAR DÉFAUT = 180 × 180 mm — 13/11/2026 soir (gérant, capture de « Ma machine » réglée à 180 : « en attendant que j'achète l'autre machine, par défaut tu mets 180 »)
- L'atelier (`M` dans `atelier-unique.py`) et l'outil lettre / boîte seule (`neuf()` : `zw: 180, zh: 180, zdef: 180`) partent de 180 × 180. Un réglage resté à l'ancienne valeur par défaut (200 × 200) suit tout seul ;
  une zone qu'il a choisie lui-même (ex. 600 × 400) est gardée.
- ⚠️ Conséquence : une lettre de 170 mm + 3 mm de bord = 176 mm, qui ne tient plus dans 180 avec les marges de la planche → **hauteur par défaut de la lettre et de la boîte seule = 165 mm** (MON choix, à valider ;
  une lettre restée à 170 par défaut passe à 165 avec la zone). La bande de la boîte du « K » sort en 4 morceaux au lieu de 3.
- ⚠️ Les autres outils ont des tailles FIXES pensées pour 200 × 200 : planches de la maisonnette et de la décoration à prénom jusqu'à 190 mm, planche du support de téléphone 186 × 175 mm, arbre de vie 180 × 180 (juste à la limite).
  L'accueil de L'atelier l'écrit sous « Ma machine » quand la zone fait moins de 190 mm. RIEN changé dans ces outils : à faire sur son accord, un par un.
- Lettre **v8**, L'atelier **v6**. Essais rejoués : lettre 54, boîte seule 40, atelier 26 + 36.

## 🗓️ « L'ATELIER » v3 : MASQUER PAR ÉVÈNEMENT + BOÎTE SEULE + PIEDS GRAVÉS — 13/11/2026 soir (gérant : « après Noël je masque tous les trucs de Noël… dans le logiciel ça disparaît pas, mais du site ça peut disparaître… un accès dans admin… après y aura la Saint-Valentin » ; « que je puisse faire que la boîte, les boîtes de chiffre ou normales » ; « pour les pieds aussi il faut les détails gravés, comme pour l'animal ») — DÉMONSTRATION, RIEN en ligne, RIEN dans Gestion
- **L'atelier v3** https://claude.ai/artifact/S43Tkb7YKhWEb1B4JoHkh4 (9 créations) · **Lettre v6** https://claude.ai/artifact/WeB2GPqJNDTcntagUx1HSw.
- **Évènements** (`atelier-unique.py`, objet `V`, gardé sur l'appareil `niv-atelier-site`) : Noël, Saint-Valentin, Pâques, Fête des mères, Fête des pères, Naissance + « Ajouter un évènement ».
  Accueil : filtres « Tout · Noël · Naissance · Toute l'année », pastilles sur chaque création (évènement, « Nouveau », « Masqué sur le site »), case « Voir comme sur le site ».
  Écran « Masquer ou afficher sur le site… » : par évènement « Tout masquer » / « Tout afficher » ; par création : case « Affichée sur le site », case « Étiquette Nouveau », évènements à cocher.
  ⛔ Règle du gérant : dans le logiciel RIEN ne disparaît (une création masquée reste, grisée, et s'ouvre) ; c'est du SITE qu'elle disparaît.
  Rangement de départ (MON choix, à valider) : Noël = décoration à suspendre, décoration à prénom, maisonnette · Naissance = lettre à incruster · le reste toute l'année.
  ⚠️ Les créations ne sont pas en vente : ce réglage ne commande rien sur le site aujourd'hui. Au « applique » : le mettre dans Gestion (section de réglage à part, fusion clé par clé), le site le lit,
  et l'interrupteur Noël de Gestion → Fêtes éteint tout Noël d'un coup. PAS fait : masquer une partie À L'INTÉRIEUR d'un outil (dessins de Noël de la décoration à suspendre, modèles renne / bonnet…).
- **Boîte seule** = le même outil que la lettre, ouvert avec `#boite` (`SEULE`, mémoire à part `niv-boite-seule`, boutons « Lettre décorée et sa boîte » / « La boîte seule » dans la page seule,
  masqués dans L'atelier) : forme Lettre ou chiffre · Rectangle · Rond · Ovale · Cœur (`S.bforme`, `S.bw`, `lettre()` rend la forme, `bordB()` = 0 pour une forme simple), couvercle PLEIN (pièce `CV`),
  cale, fond à encoches, couronne, dos, bande en morceaux ; planches « bois de la boîte » seulement, liste et montage écrits (`listeBoite`), fichiers `boite-<forme>-planche-N.svg`.
  Un cœur de 170 mm sort à 158 mm de haut (la pointe est arrondie au rayon). Suit « Ma machine ». Essais 390 / 1280 : 40 sur 40 (P, 8, 4, A, 0, 4 formes, 150 × 80, 3D, retour à la lettre).
- **Pieds** : pièce blanche à la silhouette des deux pieds + empreintes GRAVÉES (plante avec la voûte, deux plis, cinq orteils séparés), `pied()` ; en « Gravé », les empreintes seules sur le dessus.
  ⛔ Règle confirmée : toute pièce à dessin = pièce blanche + détails gravés (animal, signe, horloge, règle, pieds).
- **3D (13/11 soir, capture : « c'est en 3D et les détails qui disparaissent »)** : la vue 3D montre maintenant la gravure (cadran, animal, signe, règle, pieds sur les pièces blanches ; pièces
  en « Gravé » sur le dessus) : couche de 0,16 mm posée dessus dans `trois()`. Lettre **v7**, L'atelier **v4**. Confirmé au gérant : les emplacements sont découpés par la machine (pièce + jeu),
  il pose chaque pièce blanche dans son emplacement et colle ; rien à tracer à la main.
- Essais rejoués : lettre 54 sur 54, boîte seule 40, atelier 26 + 36, 0 erreur, 0 débordement. Pas essayé sur les pages publiées ni sur un vrai iPhone.
- **Proposé par moi, à valider** : masquer aussi par famille DANS chaque outil · un texte gravé sur le couvercle de la boîte seule · d'autres formes de boîte (étoile, sapin, hexagone).

## ✅ BOUTON « OK ✓ » DANS CHAQUE CHAMP À ÉCRIRE — 13/11/2026 soir (gérant, capture iPhone de la décoration à prénom : « dès que le clavier apparaît l'image 3D se coupe… mets un bouton à côté du nom pour valider pour que le clavier disparaisse tout de suite… pour les autres maquettes aussi… les clients vont pas chercher les boutons »)
- ⛔ **Règle : dans un créateur, tout ce qui se valide est À CÔTÉ du champ.** Dès qu'on touche un champ (prénom, texte, chiffre), un bouton doré « OK ✓ » apparaît AU BOUT du champ ;
  le toucher (ou la touche Entrée) range le clavier, l'aperçu se revoit. Seulement sur appareil tactile ou écran de moins de 760 px ; rien ne change sur ordinateur.
- Code : `tools/maquettes/valider-champ.js` (un seul bouton flottant `.niv-ok`, posé sur le champ en cours ; champs `input` texte / nombre et `textarea` de 120 px au moins) ·
  `python3 tools/maquettes/ajouter-valider.py <page.html> …` l'ajoute à une page déjà faite (repère `<!-- niv-ok -->`, sans doublon). **Toute nouvelle maquette de créateur y passe** ;
  `lettre-incrustee.py` et `atelier-unique.py` l'ajoutent tout seuls.
- Republié le 13/11 soir (même contenu qu'avant + le bouton ; ce sont CES versions qui valent maintenant) : support téléphone **v12** · décoration à suspendre **v15** · arbre de vie **v9** ·
  décoration à prénom **v5** · suspension à prénoms **v2** · fleur à prénom **v3** · maisonnette **v2** · lettre à incruster **v5** · L'atelier **v2**.
- Essayé en vue téléphone 390 px (Chromium tactile) sur prénom, suspension, fleur, arbre, lettre : bouton dans le champ, le toucher retire le clavier, 0 erreur, 0 débordement.
  ⚠️ Pas essayé sur un vrai iPhone. Support, décoration à suspendre et maisonnette : le champ n'apparaît qu'après un choix, pas essayé là.
- **Proposé par moi, à valider** : le même bouton dans les trois outils de Gestion déjà en ligne (`public/atelier-outils/`, PAS touchés) et, plus tard, sur les fiches du site (champs de gravure).

## 🧰 « L'ATELIER » : UN SEUL LOGICIEL POUR TOUTES LES CRÉATIONS — 13/11/2026 soir (gérant : « rassembler toutes les maquettes pour que ça fasse un seul logiciel, pas une dizaine d'outils… je choisis Noël, le support de téléphone, je paramètre, dans le même logiciel » ; « plus tard, avec un grand format, pouvoir changer les tailles de gravure et de découpe ») — DÉMONSTRATION v1, RIEN en ligne, PAS dans Gestion
- **Artifact** https://claude.ai/artifact/S43Tkb7YKhWEb1B4JoHkh4 (v1, capacité `downloads`, 41 fichiers, 26 Mo) · `python3 tools/maquettes/atelier-unique.py <demo> <lettre complet> <prenom> <suspension.html> <fleur.html>
  <maison.html> <sortie>` (`<demo>` = sortie de `editeur-demo.py` ; les autres = sorties des générateurs de chaque créateur ; publier `index.html` + tous les fichiers du dossier, `root` = le dossier).
- **Ce que c'est** : un accueil « Que voulez-vous fabriquer ? » (8 produits) + « ☰ Produits » pour y revenir ; chaque outil s'ouvre dans la même page (cadre), un outil déjà ouvert garde ses réglages.
  ① Lettre ou chiffre à incruster + boîte (fichiers dans l'outil) · ② Support de téléphone ③ Arbre de vie ④ Décoration à suspendre = les trois outils de Gestion (éditeur pièce par pièce, bouton
  « Fabriquer les fichiers » en haut) · ⑤ Décoration à prénom ⑥ Suspension à prénoms ⑦ Fleur à prénom ⑧ Maisonnette = les maquettes ENREGISTRÉES, ouvertes telles quelles (NON modifiées :
  leurs planches sont en bas de la page, avec l'habillage du site).
- **« Ma machine »** (accueil) : zone, trait de coupe, jeu, épaisseur, réglés UNE fois, gardés sur l'appareil (`niv-atelier-machine`). ⚠️ Aujourd'hui seul l'outil « Lettre » suit ce réglage (essayé :
  600 × 400 → bande de la boîte en 2 morceaux). Les 7 autres ont des tailles FIXES pensées pour 200 × 200 (arbre 18 cm, fleur 18 cm, suspension 170 mm, décoration 7 / 9 / 11 cm…) : les ouvrir au
  grand format = un travail par outil, à faire sur son accord (et ce sont ses décisions de taille enregistrées).
- Vérifié Chromium 390 / 1280 : 8 produits ouverts, 0 erreur, 0 débordement, machine suivie, « Fabriquer les fichiers » du support, retour à l'accueil.
- **Proposé par moi, à valider** : la liste et l'ordre des produits · mettre ce logiciel dans Gestion (un seul écran « Atelier » à la place de Tests → Retoucher) · passer les outils ⑤ à ⑧ en vrais
  outils d'atelier (sans l'habillage du site, fichiers à télécharger) · ouvrir chaque outil au grand format.

## 🔠 OUTIL DE L'ATELIER « LETTRE À INCRUSTER » — 13/11/2026 (gérant, photo d'une lettre « K » de naissance vue sur Instagram : « tu me crées un petit logiciel… dans admin… le blanc en plusieurs morceaux et les emplacements pour que je l'intègre après sur le K » ; « c'est un exemple, il faut les autres lettres, tous les zodiaques, que je personnalise ») — DÉMONSTRATION À ESSAYER, RIEN en ligne, PAS encore dans Gestion
- **Artifact** https://claude.ai/artifact/WeB2GPqJNDTcntagUx1HSw (v2 du 13/11 = animaux + boîte, voir plus bas ; capacité `downloads`) · `python3 tools/maquettes/lettre-incrustee.py <clipper.js> <opentype.min.js> <sortie.html> [complet]`
  (`npm pack clipper-lib@6.4.2 opentype.js@1.3.4`, écrites DANS la page ; « complet » = page entière pour Gestion plus tard) · calcul `tools/maquettes/lettre-incrustee.js`
  (`window.NivLettre` : `etat()`, `calcul()`, `maj()`, `svg(i)`, `liste()`) · écritures `docs/maquettes/assets/lettre/` (Fredoka Bold, Lilita One, Titan One allégées + `signes.ttf` =
  les 12 signes tirés de DejaVu Sans Bold) et `docs/maquettes/assets/fleur/polices` (prénom).
- **Ce qu'il sort** : ① FOND blanc (lettre + bord réglable, 3 mm, + forme de la plaque) ② DESSUS de couleur = la lettre avec un EMPLACEMENT découpé par pièce (les petits centres de
  couleur des chiffres / anneaux tombent à la découpe : à garder et recoller) ③ PIÈCES BLANCHES numérotées (date sur 2 lignes, horloge à l'heure donnée, heure, signe dans son rond,
  taille + règle, pieds + poids, chat endormi, 0 à 6 étoiles, texte libre) ④ plaque blanche du prénom dans son emplacement + prénom de couleur collé dessus ⑤ gravure noire par-dessus
  (graduations de la règle, visage du chat). Par pièce : Incrusté / Gravé (dessiné sur le dessus, sans découpe) / Retiré, taille − +, flèches 1 mm, glisser sur l'aperçu,
  « Placer automatiquement ». Toutes les lettres A–Z et chiffres, 3 formes de lettre, « Épaissir la lettre » pour I, J, L ; signe calculé avec la date ou choisi (12) ; 7 couleurs d'aperçu.
- **Machine** : zone de travail (200 × 200 par défaut), trait de coupe et jeu (0,1 mm : pièce tracée +trait/2, emplacement = pièce + jeu), épaisseur. Planches rangées par matière
  (blanc / couleur), SVG en mm, rouge #FF0000 = découpe, noir = gravure, un `<path id>` par pièce, aucune transformation ; + plan de pose numéroté + liste des pièces (texte).
  Grand format : changer la zone et la hauteur de la lettre (essayé 380 mm sur 600 × 400). Alertes : sort de la lettre, trop près du bord, se touchent, traits < 1 mm, centres < 2 mm,
  planche plus grande que la zone, pièce sans place (elle n'est alors PAS découpée).
- Place automatique = carte de la lettre à 1 point par mm (`Carte`, `chercher`) : date / horloge / heure en bloc en haut à gauche, signe en haut à droite, taille / règle / pieds / poids en
  bloc en bas à gauche, chat en bas à droite, étoiles là où il reste le plus de place ; réduction jusqu'à ×0,47. Vérifié Chromium 390 / 1280 : 26 lettres × 3 formes, 12 signes,
  28 gestes, 0 erreur, 0 débordement, calcul ≈ 0,2 s. Exemple de départ « Katia » (bouton « Tout vider » ; vide = « P » et « Prénom »). État gardé sur l'appareil (`niv-lettre-incrustee`).
- **Proposé par moi, à valider** : 170 mm de haut · bord 3 mm · même épaisseur partout (3 mm) · dessins faits par moi (chat, pieds, règle, horloge : le modèle est le produit d'un autre
  créateur, on reprend le principe, pas ses dessins) · à 170 mm les centres des chiffres font moins de 2 mm (les passer en « Gravé » ou agrandir).
- 📦 **v2 (13/11/2026, gérant : « pour le chat y a pas assez de détails… cherche des animaux bien dessinés » · « la boîte option 2… des petites bandes pour que ça plie… en plusieurs
  morceaux… des encoches… ça se pose au-dessus… une vraie boîte » + liens Atomm Arc Box et Number Box with Living Hinge · « on peut utiliser les chiffres aussi »)** — même artifact, VERSION 2 :
  · **48 animaux détaillés** (liste « Animal ») = dessins de la police **Noto Emoji** de Google (licence libre OFL, usage commercial permis), gardés dans `docs/maquettes/assets/lettre/animaux.ttf`
    (+ `animaux-LICENCE-OFL.txt`) : pièce blanche à la silhouette du dessin (1,2 mm de marge), dessin GRAVÉ dessus ; en « Gravé », le dessin seul sur le dessus. `ANIMAUX`, `animalChoisi()`.
    Mon chat dessiné à la main est supprimé. ⛔ Pas d'image prise sur un site (droits) : seulement cette collection libre.
  · **La boîte (volet 4, cochée d'office)** = le principe du Number Box d'Atomm (analysé : leur outil ouvert dans le navigateur, `tools/maquettes/boite-atomm-releve.cjs`, hôtes
    `arc-box.` et `number-box-with-living-hinge.generator.atommapps.com` ajoutés au réseau) : **fond à encoches** (BF) · **bande de côté** à tenons haut et bas, **fentes là où le contour
    tourne** (+ 10 mm avant / après, une colonne sur deux à ponts décalés de 4,2 mm, écart 2 mm réglable 1 à 6), **coupée en morceaux A, B, C… selon la largeur de la zone machine** (jonctions
    en doigts de 1,5 × l'épaisseur, placées de préférence dans une partie droite ; nombre au choix) · **couronne** du haut (BC, rebord 5 mm) · **cale** collée sous le couvercle (BK, jeu 0,2)
    · **dos** plein facultatif (BD) · lettres de repère gravées sur chaque morceau et sur le fond. Le couvercle = la lettre décorée (fond blanc + dessus). Contour = lettre + bord, creux et
    pointes arrondis à 8 mm (réglable), trous de la lettre fermés par le fond blanc ; par défaut la boîte suit la lettre seule (la plaque du prénom dépasse et sert de prise ; case pour la suivre).
    Pas de tenon dans un virage serré (rayon < 12 mm). Hauteur des côtés 40 mm (15 à 400) → boîte fermée 49 mm, 34 mm utiles. Fichiers : planches « bois de la boîte » (`lettre-K-boite-N.svg`,
    un tracé `…-fentes` par morceau), **« Essai de pliage »** (bout de bande de 72 mm à découper d'abord), liste et montage écrits. 3D : la boîte sous le couvercle soulevé.
    Code : `calculerBoite` (résultat gardé en mémoire `BTC`), `morceauBande`, `zonesSouples`, `virage`, `blocsBoite`, `essaiCharniere` ; état `S.bt`.
  · Vérifié Chromium 390 / 1280 : 26 lettres + 10 chiffres × 3 formes sans erreur (calcul ≤ 0,4 s), 48 animaux, 26 gestes de la boîte + les 28 d'avant, 380 mm sur 600 × 400, 0 débordement.
  · **Proposé par moi, à valider** : hauteur 40 mm · rayon 8 mm · fentes tous les 2 mm (Atomm : 1,5) · rebord 5 mm · la boîte suit la lettre seule · trous de lettre fermés · dos plein coché.
    ⚠️ À essayer sur SON bois avant tout : l'essai de pliage, puis une boîte entière (fil du bois dans le sens des fentes). L'Arc Box d'Atomm (boîte rectangulaire à coins ronds) n'est PAS repris.
- 🧰 **v3 / v4 (13/11/2026 soir, ses retours)** — même artifact, VERSION 4 :
  · **Signe = DESSIN gravé** (bélier, taureau, jumeaux, crabe, lion, ange pour la Vierge, balance, scorpion, arc, chèvre, amphore, poisson : `SIGNE_DESSIN`, même collection libre) dans un rond
    blanc d'une seule pièce ; « En symbole découpé » reste au choix (`S.signeStyle`). **Places échangées** : le signe en bas à droite (à la place de l'animal), l'animal en haut à droite.
  · **Horloge** (« comment je sais où coller pour 10 heures ? ») : par défaut **cadran blanc d'une seule pièce, tour, traits, 12 · 3 · 6 · 9 et aiguilles GRAVÉS** à l'heure tapée (rien à orienter) ;
    « Ajourée comme le modèle » reste au choix, avec un détrompeur (grand trait à 12, trait moyen à 3 : le rond de couleur ne rentre que dans un sens), dit dans la liste (`S.horloge`).
  · **Règle** comme une vraie : un trait gravé par millimètre, plus long à 5 et à 10, chiffres 0 · 1 · 2. ⛔ Règle du gérant : **tous les détails sont GRAVÉS**, pas découpés.
  · **Petits décors** (`S.decor`) : étoiles · nuages · cœurs · une lune et des étoiles · mélange. La liste « Animal ou dessin » a 10 dessins de plus (bébé emmailloté, biberon, couronne, ballon,
    arc-en-ciel, fleur, soleil, cadeau, trèfle, empreintes de pattes) : 58 au total, `animaux.ttf` = 69 dessins.
  · **Repères de la boîte** placés là où il y a de la place : sur la bande, au milieu de la plus grande partie sans fentes (sinon en petit sur le premier tenon, caché une fois emboîté) ;
    sur le fond, en grand, vers le milieu de la lettre. (MA lecture de « graver où il y a de la place pour que ce soit plus sympa emboîté », à confirmer.)
  · L'outil écoute `niv-machine` (zone, trait, jeu, épaisseur) et envoie `niv-enregistrer` quand il est ouvert dans « L'atelier ». Essais : 54 gestes sur 54, 12 signes, 58 dessins.
- **Suite, sur son mot** : le mettre dans Gestion (ex. Tests / Atelier, `public/atelier-outils/`), autres animaux, autres modèles (« à chaque fois que je te donnerai des modèles » :
  un modèle de plus dans la liste « Modèle » du même outil), essai de découpe pour régler le jeu.

## 🏠 MAQUETTE « MAISONNETTE EN BOIS » (générateur « House Ornament » d'Atomm) — 13/11/2026 (gérant : lien donné, « analyses bien pour le faire ») — ENREGISTRÉE LE 13/11/2026 (« t'as enregistré », MA lecture : v1 de l'artifact, comme la fleur v2 et « Créez le vôtre » v1 ; ne plus les modifier sans sa demande ; ses réponses aux points « à valider » restent attendues). RIEN en ligne
- **Artifact** https://claude.ai/artifact/BWVe3PyAdcb18PeKpZtxK4 (v1) · `python3 tools/maquettes/maison-createur.py <page de base> docs/maquettes/assets/maison/motifs.json <clipper.js> <sortie>`
  (`npm pack clipper-lib@6.4.2`, écrite DANS la page avec `tools/maquettes/maison-geo.js` ; three.js r128 chargé de cdnjs pour la 3D, la vue « De face » marche sans lui).
- **Ce que fait Atomm (analysé le 13/11 : leur outil ouvert dans le navigateur, état lu dans la page, texte de leur programme lu)** : une petite maison de 3 mm en **8 pièces à tenons** :
  2 pignons (dessin central découpé + petites découpes autour), 2 murs (fenêtres), 1 base à fentes, 2 pans de toit (tuiles GRAVÉES), 1 poutre d'accroche avec anneau. Deux usages : « ornament »
  (anneau) ou « String light shade » (trou pour le fil d'une guirlande, pas de poutre = 7 pièces). 16 dessins de Noël (renne, sapin, flocon, cloche, pain d'épices, chaussette, ange, houx, bougie,
  boule, bonnet, sucre d'orge, traîneau, chalet, bonhomme de neige, nœud) + étoile, rond, cœur, lune, aucun + dessin par IA (compte). Réglages et limites : largeur 45–140 (64), profondeur 40–140
  (52), murs 42–150 (60), murs resserrés 0–8 (4), toit 18–65 (30), épaisseur 1,5–5 (3), jeu 0–0,5 (0,15), trait de coupe 0–0,5 (0,13), débord du toit 2–12 (5), débord de la base 1–10 (3) ;
  dessin 10–65 (30), hauteur 15–100 (32), même dessin devant / derrière ou non ; découpes autour étoile / rond / cœur / aucune, 0–12 (6), taille 3–9 (5), distance 7–18 (9), retirées toutes
  seules si elles touchent le dessin ou un assemblage ; fenêtres arche / carrée / ronde / aucune, 1–3 rangées × 1–3, largeur 4–20 (8), hauteur 6–28 (14), écart 3–14 (7), croisillon 0–3,
  côté droit différent possible ; anneau trou 2–8 (4), diamètre 7–18 (10), place 20–80 % ; fil 2–12 (5), ampoule Ø 3–20 (8) × 5–40 (20) ; tuiles 5–16 (8). Alertes : pièce coupée en deux,
  découpe trop fine pour le trait de coupe, ampoule trop grosse. Vues 3D / Assembly (éclatée) / Export (rouge = découpe, bleu = tuiles) + démonstration de montage en 8 étapes.
  Le trait de coupe est DÉJÀ compensé dans leur tracé (pièces élargies d'un demi-trait). Matières = aperçu. Aucun prénom ni texte. Export = compte.
- **Le calcul est le même que le leur** : `maison-geo.js` (`NivMaison.calculer(params)` → `parts` / `cutParts` / `warnings`), vérifié par
  `node tools/maquettes/maison-test.cjs <clipper.js> docs/maquettes/assets/maison/motifs.json docs/maquettes/assets/maison/ref-atomm.json` : 498 vérifications sur 6 maisons
  (surfaces, boîtes, tenons, tuiles, trait de coupe, place en 3D). Références relevées dans LEUR outil : `NODE_PATH=$(npm root -g) node tools/maquettes/maison-atomm-releve.cjs <ref-atomm.json>`
  (leur magasin de données `houseOrnamentGeneratorConfig` se lit et se règle depuis la page).
- **La maquette** : 6 étapes (taille · dessin de la façade, autre dessin à l'arrière possible · petites découpes autour · fenêtres, côté droit différent possible · toit · suspendue ou sur
  guirlande) ; TOUS les réglages d'Atomm, rangés dans des volets fermés ; ceux de la MACHINE (épaisseur réelle, jeu, trait de coupe, débord de la base) sont dans la partie atelier, pas côté
  cliente. Vues « De face » / « 3D » (fil blanc, ampoule allumée en mode guirlande) / « Pièces » (éclatée). Atelier : planches de 19 cm au plus (2 pour la petite, 3 pour les autres), pièces
  numérotées, rouge = découpe, NOIR = tuiles gravées ; montage pièce après pièce en 3D (8 étapes, pièce du moment en doré). `sousEntete()` / `decoller()` repris.
  Vérifié Chromium 390 / 1280 : 21 dessins × 3 tailles sans alerte, 0 erreur, 0 débordement, aperçu jamais derrière l'en-tête.
- **Proposé par moi, à valider** : 3 tailles fixes (petite 6,4 × 5,2 × 9,3 cm = la maison de départ d'Atomm · moyenne 8 × 6,5 × 11,6 · grande 9,6 × 7,8 × 13,8) au lieu des dimensions libres ;
  prix : 24,90 € la petite (donné par lui le 13/11 soir : « le premier prix tu commences à 24,90 €, tu augmentes après »), 29,90 € et 34,90 € = MON choix (+ 5 € chacun), à confirmer (marché relevé : lanterne de Noël en bois découpé 20 €, photophore chalet personnalisé 12,90–21 €) ; vendue MONTÉE et collée (kit à plat possible) ; guirlande
  non fournie, LED seulement ; pas de prénom (Atomm n'en a pas : à ajouter seulement s'il le demande) ; pas de dessin par IA ; lien éventuel avec l'interrupteur Noël.
  ⚠️ Avant toute vente : une maison d'essai découpée pour régler le jeu des tenons sur son bois.

## 🌹 MAQUETTE « FLEUR À PRÉNOM » (générateur « Flower » d'Atomm) + 🧭 MAQUETTE DE LA PAGE « CRÉEZ LE VÔTRE » — 13/11/2026 (gérant : « pour mettre sur le site, cherche sur Internet comment on peut mettre » → « fais-moi une maquette en même temps… analyse bien » + lien du générateur de fleurs) — EN ATTENTE DE SON AVIS, RIEN en ligne
- 🧭 **Page « Créez le vôtre »** : https://claude.ai/artifact/1UafcEcee7BUjU42SxZ3kN (v1) · `python3 tools/maquettes/creez-le-votre.py <page de base> docs/maquettes/assets/creez-le-votre <sortie>` ·
  images = l'aperçu de CHAQUE outil photographié sur fond transparent (`NODE_PATH=$(npm root -g) node tools/maquettes/creez-le-votre-images.cjs <racine des 6 maquettes> <paper-full.min.js> <sortie>`
  puis WebP 560 px ; les fichiers sont donnés au navigateur par `ctx.route('http://maq.local/**')`, ⛔ pas de serveur lancé en arrière-plan : refusé par la sécurité).
  Trois vues : la page (titre, 3 pas, rail « Nos modèles prêts à personnaliser » = 8 exemples, « Ou partez de zéro » = les 6 outils avec « dès … € » et « Créer le mien », 3 réassurances) ·
  le bloc de l'accueil « Créez votre cadeau vous-même » (proposé entre « Verres, carafes & gobelets » et « Les dernières sorties ») · le menu du téléphone. UNE entrée de menu en plus,
  dorée, juste après « Boutique » (`.clv-menu`) ; rien d'autre ne change dans l'en-tête. Recherche du 13/11 : Nike By You et Zazzle (une page d'entrée), Popcarte / Vistaprint / YourSurprise
  (modèles prêts dont on change le prénom), 4 à 7 entrées de menu, prix toujours visible sur téléphone. **Proposé, à valider** : le nom de l'entrée, sa place, la place du bloc, les 8 modèles,
  une fiche par outil dans son rayon, les 2 décorations de Noël liées à l'interrupteur Noël, un outil mis en vente à la fois après ses essais de découpe.
- 🌹 **Fleur à prénom** : https://claude.ai/artifact/VX8XHyYdfhCnJzhj7WdnN6 (v1) · relevé `python3 -I tools/maquettes/fleur-atomm-releve.py <dossier>` (listes de leur service : 26 fleurs, 8 feuillages,
  9 écritures + images) → `python3 -I tools/maquettes/fleur-formes.py <relevé> docs/maquettes/assets/fleur/formes.json [planche]` (images suivies au contour par OpenCV, 1 unité = 1/72 de pouce,
  épaisseur des traits mesurée) → `python3 tools/maquettes/fleur-createur.py <page de base> <formes.json> docs/maquettes/assets/fleur/polices <clipper.js> <opentype.min.js> <sortie>`
  (`npm pack clipper-lib@6.4.2 opentype.js@1.3.4` ; les deux sont écrites DANS la page ; three.js r128 chargé seulement pour la 3D).
- **Ce que fait Atomm (analysé le 13/11, leur outil ouvert dans le navigateur + lecture de leurs réglages)** : « Custom name flower » = une fleur au bout d'une tige, deux feuilles, le prénom sur la tige.
  26 fleurs (les 12 fleurs de naissance : œillet janvier, violette, jonquille, marguerite, muguet ×2, rose ×3, delphinium, coquelicot, volubilis ×2, souci, pivoine ×2, houx ; puis dahlia, arum, lys,
  bouquet de roses, lotus, frangipanier, fleur de cerisier, iris, monstera) + fleur inventée par IA (compte exigé) ; la fleur se déplace, se tourne, se redimensionne ; 8 feuillages (dont « sans feuille »),
  taille et décalage de chaque feuille ; 9 écritures (Praegefest, Bukhari Script, Pacifico, Mistery, Brestina, Lobster, Rilley, Black, Local Wisdom : seules Pacifico et Lobster sont libres) ;
  texte : taille 24–200, gauche / droite / vertical −50…50, contour 0–100, espacement ; tige : partie 1 (35–141 mm), partie 2 (0–353 mm), largeur 2,8–14 mm ; matières = aperçu (contreplaqué, MDF,
  acrylique) ; vues 2D / 3D / Export. **DEUX COUCHES** : dessus = réunion (tiges, feuilles, contour du prénom) − prénom, + fleur ; fond = silhouette pleine. Atomm conseille de PEINDRE. Pièce de 379 × 107 mm
  au départ ; export = compte (1 gratuit par mois).
- **La maquette** : 6 étapes (prénom 14 lettres, facultatif · fleur, filtres « Fleurs de naissance » / « Autres » · feuilles · écriture · tige · couleur du fond) ; TOUS les réglages d'Atomm, rangés dans des volets
  fermés ; la fleur se glisse sur l'aperçu ; vue de face / 3D ; planche de l'atelier (fond + dessus, rouge = découpe, nombre de petits morceaux à recoller, traits les plus fins).
  **Toujours 18 cm de long** (machine 200 × 200 ; chez Atomm 38 cm) : tout est mis à l'échelle. Garde-fous : traits de la fleur ≥ 0,8 mm, sinon le prénom et le bout de tige se réduisent tout seuls
  (jusqu'à 40 %), une fleur trop fine est agrandie toute seule au choix (violette → 150 %), sinon panier bloqué ; la tige passe SOUS le prénom (un prénom en deux mots tient en un morceau) ; un signe à part
  élargit le contour tout seul ; une pièce détachée (fleur glissée trop loin) bloque le panier. Vérifié Chromium 390 / 1280 : 26 fleurs, 8 feuillages, 10 écritures, prénoms accentués et composés, 0 erreur,
  0 débordement, calcul ≈ 30 ms.
- 🔧 **v2 (13/11, capture iPhone : « quand je descends, le visuel est coupé en deux »)** : l'aperçu se collait en haut de l'écran, DERRIÈRE l'en-tête du site. La page de base perd ses scripts
  quand on la reprend : toute nouvelle maquette de créateur doit reprendre `sousEntete()` (pose `--sc-top` = hauteur de l'en-tête) et `decoller()` (l'aperçu se retire au résumé). ⚠️ Les maquettes
  ENREGISTRÉES « suspension à prénoms » et « décoration à prénom » ont le même défaut (pas de `sousEntete`) : à corriger seulement sur sa demande. Test à 390 px de large (pas l'émulation
  « iPhone » de Playwright : sans balise viewport dans le fichier, elle affiche la page en largeur d'ordinateur).
- **Prix donnés par lui le 13/11 soir : 19,90 € en bois naturel, fond peint à la main + 4 €.** Proposé par moi, à valider : 18 cm ; couleurs du fond (noir, blanc, rouge, rose poudré, vert sauge) ; 8 écritures libres à la place des 7 payantes d'Atomm ; pas de fleur par IA.

## 🧱 GÉNÉRATEUR ATOMM « CREATE YOUR STACK » — ANALYSÉ LE 12/11/2026 SOIR (gérant : lien donné, « Analyse bien ») puis MAQUETTE « SUSPENSION À PRÉNOMS » (gérant : « 170mm ») — ✅ ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« OK, enregistre la maquette ») = VERSION 1 de l'artifact, CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne
- 🧱 **MAQUETTE v1 (12/11/2026 soir, sa réponse « 170mm » à « je prépare la maquette ? »)** : https://claude.ai/artifact/PpnA3aSf9gMaxuoSr5onFp ·
  générateur `python3 tools/maquettes/empile-createur.py <page de base = sortie d'un autre créateur> docs/maquettes/assets/empile/formes.json <sortie>` ·
  formes : `NODE_PATH=$(npm root -g) node tools/maquettes/empile-formes.cjs <paper-full.min.js> docs/maquettes/assets/empile/brut <formes.json>`
  (les 21 formes à leur taille de travail : contour `o`, fenêtre `i`, boîtes, décalages du texte et de l'anneau). La page charge paper.js 0.12.17
  (cdnjs, autorisé dans un artifact ; à servir par le site au « applique ») et refait le calcul d'Atomm : fond = formes pleines + anneau, devant = contour évidé.
  **« 170 mm » = hauteur maximale de la suspension, anneau compris (MA lecture, à confirmer)** : au-delà les formes se rapprochent toutes seules
  (jusqu'à 20 mm de chevauchement), puis le nombre de prénoms est limité (cœur : 6 ; « + Ajouter » grisé), bordure trop large = panier bloqué.
  Parcours : ① prénoms (un champ par prénom, ↑ ↓ ✕, 14 lettres) ② forme (21, 8 visibles + « Voir les 13 autres », chaque vignette porte le prénom en
  cours) ③ écriture (les 14 d'Atomm) ④ les 3 réglages d'Atomm (taille des prénoms 20–100 %, rapprocher 0–20 mm, bordure du fond 100–140 %) ⑤ résumé.
  Fil blanc, pas de 3D. Planche de l'atelier : fond à gauche, devant à droite, rouge = découpe, noir = prénoms (deux planches au-delà de 200 mm de large).
  **Proposé par moi, à valider** : 12,90 € avec 2 prénoms, + 3 € par prénom en plus ; contreplaqué 3 mm pour les deux pièces ; les 3 réglages laissés à
  la cliente ; 14 écritures d'Atomm. Garde-fou ajouté : la taille des prénoms ne dépasse jamais 85 % du pas (deux prénoms ne se touchent pas).
  Vérifié Chromium 390 / 1280 : 3 cœurs = 140,16 mm (comme Atomm), 21 formes × 3 prénoms ≤ 170 mm, 6 prénoms = 169,7 mm et 24,90 €, 0 erreur, 0 débordement.
  ⚠️ À 6 prénoms les cœurs se chevauchent tant qu'ils forment un ruban festonné (pareil chez Atomm au plus serré). ⚠️ La maquette « décoration à prénom »
  (enregistrée) écrit ses lignes de résumé avec une classe sans style (`prc-sum-l` au lieu de `prc-sumrow`) : à corriger seulement s'il le demande.
- Hôte `create-your-stack.generator.atommapps.com` (ajouté au réseau). Outil d'une seule page (28 Ko) + `paper.js` 0.12.17 (cdnjs, bloqué d'ici : servi en local au navigateur,
  `npm pack paper@0.12.17`). Relevé : `NODE_PATH=$(npm root -g) node tools/maquettes/empile-atomm-analyse.cjs <paper-full.min.js> <dossier de sortie>` (LEUR outil ouvert dans
  le navigateur). Formes d'origine : `docs/maquettes/assets/empile/brut/` (21 formes + 12 « -paths ») + `planche-formes-atomm.png`.
- **Ce que fait l'outil** : une « pile » à suspendre = UNE forme par prénom, empilées de haut en bas et soudées. **21 formes** : cœur, fleur, ornement, écusson, hexagone, diamant,
  goutte, nuage, coquillage, cloche, sapin, boule, étoile, maison, maison à pignon (« canal »), feston, crâne, fantôme, cercle, ovale, œuf. **Deux pièces** : le FOND (toutes les
  formes pleines soudées + l'anneau en haut, Ø 9 mm, trou 3,8 mm ; les prénoms sont GRAVÉS dessus) et le DEVANT (le même contour évidé = un cadre autour de chaque prénom), collé
  sur le fond. Réglages : prénoms (un par ligne, sans limite, lignes vides ignorées) · 14 écritures (Arial, Fredoka, Twinkle Star, Sniglet, Grand Hotel, Luckiest Guy, Pacifico,
  Courgette, Dancing Script, Montserrat, Patua One, Lobster Two, Special Elite, Viga) · taille du texte 20–100 % de la place (85 %), LA MÊME pour tous les prénoms (le plus long
  commande) · espacement 0 à −20 mm (les formes se chevauchent : pas de 42 mm à 22 mm) · taille du fond 100–140 % (le fond dépasse et fait une bordure) · aperçu « Visual » /
  « SVG's ». Export `stackdesign.svg` en mm : fond à gauche, cadre à droite, rouge = découpe, noir = texte (texte NON passé en tracés).
- **Ce qu'il n'a PAS** : aucun choix de taille (largeur fixe par forme, 28 mm « canal » à 78 mm ovale ; cœur 56 mm), aucune matière ni couleur, pas de 3D, pas de dessin ni de photo,
  une seule forme pour toute la pile. Mesures relevées (cœur, espacement 0) : 1 prénom ≈ 56 × 56 mm · 3 prénoms ≈ 56 × 140 mm · 8 prénoms ≈ 56 × 350 mm (dépasse la zone 200 mm).
  À 190 mm de haut : 4 prénoms à l'espacement 0, 7 au plus serré.

## 🦌 MAQUETTE « CRÉEZ VOTRE DÉCORATION À PRÉNOM » (générateur « Personalized Holiday Name Ornament » d'Atomm) — 12/11/2026 SOIR (gérant : lien donné, « analyse bien le nouveau truc… il faut que ça soit fait correctement… tu me prépares comme pour cela ») — ✅ ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« Enregistre la maquette ») = VERSION 4 de l'artifact (v3 + fil d'accroche BLANC), RÉ-ENREGISTRÉE le 12/11 soir (« Enregistre les maquettes »), CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne
- **Artifact** https://claude.ai/artifact/XY51xPNECRwf4Eemtt9jga (v4) · générateur `python3 tools/maquettes/prenom-createur.py <page de base = sortie d'un autre créateur, ex. arbre> public/atelier-outils/prenom/formes <sortie>` (les formes sont là depuis le 13/11 : une seule copie, celle que Gestion sert)
  (index.html + formes/ publiés ensemble) · formes : `node tools/maquettes/prenom-atomm-releve.cjs` (LEUR outil ouvert dans le navigateur, hôte
  `personalized-holiday-name-ornament.generator.atommapps.com` ajouté au réseau ; à lancer depuis un dossier qui a `brut/`) → `python3 -I tools/maquettes/prenom-atomm-donnees.py <brut> <formes>`
  (16 fichiers = 4 modèles × 4 polices d'initiale, 26 lettres, 2,6 Mo).
- **Ce que fait Atomm (analysé le 12/11)** : 4 modèles (Reindeer, Santa hat, Rabbit ears, Devil horns) ; une grande INITIALE (Lilita One, Titan One, Paytone One, Alfa Slab One),
  hauteur 50–140 mm (80), bordure 1,5–6 (2,5), taille du décor 60–150 %, largeur du nez 10–28 mm (renne), anneau (Ø 12, trou 5, décalage, hauteur) ; le prénom gravé DANS la lettre
  (Pacifico, Lobster, Courgette, Satisfy, Lora, Bree Serif, Arvo, Lato Bold ; taille 50–100 % ; placement automatique / horizontal / vertical, parfois en biais) ; jusqu'à 40 prénoms,
  un par ligne ; initiale = 1re lettre sans accent (Élodie → E), chiffres et Œ / Ø refusés ; DEUX couches par décoration : le fond (lettre + bordure + décor + anneau) et le devant
  (la lettre) ; Atomm fait PEINDRE (devant blanc, nez / bonnet / cornes rouges, oreilles roses, reflet blanc) : « Paint, then engrave », traits bleus = guides de peinture ;
  bois clair / noyer = aperçu seulement ; plan de découpe « fond à gauche, devant à droite », écart 6 mm.
- **La maquette v1** : fiche du site, 7 étapes : modèle · prénoms (1 à 10, une décoration par prénom, 14 lettres) · forme de la lettre (4) · taille (lettre 6 / 8 / 10 cm = formes d'Atomm
  réduites ou agrandies) · couleurs (« Blanc et rouge » = lettre en acrylique blanc + décors en acrylique rouge / blanc collés, + 4 € ; « Tout en bois » = décors gravés) · écriture du
  prénom (8) et place (au mieux / horizontale / verticale) · résumé. Le prénom est placé par MON calcul (plus grand rectangle libre dans la lettre, hors décors, à plat préféré) :
  proche d'Atomm, pas identique (Atomm met plus souvent en biais). Planches de l'atelier par matière, 190 mm au plus, pièces numérotées.
- ✅ **v2 (12/11/2026 soir, gérant : « Peinture alors »)** : comme Atomm, DEUX pièces par prénom, tout en contreplaqué 3 mm : le fond et la lettre. « Peinte à la main » (+ 4 €,
  proposé) = lettre peinte en blanc, nez / bonnet / cornes en rouge, bande et pompon en blanc, intérieur des oreilles en rose ; « Bois naturel » = sans peinture, décors gravés.
  Planches : rouge = découpe, noir = prénom gravé (APRÈS la peinture), BLEU = repère de peinture (trait léger, facultatif). Plus d'acrylique ni de petits morceaux à coller.
- ✅ **v3 (12/11/2026 soir, capture iPhone : « t'as mis C comme visuel, c'est S pour choisir… tout doit correspondre, même les noms »)** : les vignettes des 4 modèles
  montraient un « S » fixe alors que le prénom était « Camille ». Maintenant TOUT suit le prénom en cours : vignettes des modèles (sa lettre, dans la forme de lettre et la
  finition choisies, `vigModele`), formes de lettre, écritures, pastille ; mis à jour à chaque lettre tapée (`suivre()`), au changement de prénom, de forme, de finition.
  Rien d'écrit = « P » et « Prénom ». ⛔ Règle : dans un outil de création, AUCUNE lettre ni prénom d'exemple fixe ; chaque vignette reprend ce que la cliente a tapé.
- **Proposé par moi, à valider** : (v1, remplacé par la peinture) prix 12,90 € + 2 / + 4 € (taille) + 4 € (couleurs) ; tailles 6 / 8 / 10 cm ; réglages d'Atomm NON proposés
  (bordure, taille du décor, largeur du nez, anneau, taille du prénom) ; pas de vue 3D ; pas d'acrylique rose (oreilles gravées).

## 🌳 MAQUETTE « CRÉEZ VOTRE ARBRE DE VIE » (générateur « Family Tree / Life Tree » d'Atomm) — 12/11/2026 (gérant : « analyse bien le logiciel de création » → « fais-moi la maquette ») — ✅ ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« Enregistre la maquette ») = VERSION 6 de l'artifact, CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne
- **Artifact** https://claude.ai/artifact/9h1rXBNMnNEYgkaFH1NTFa (v6) · générateur `tools/maquettes/arbre-createur.py <capture> <css> <sortie> <arbres.json> <vignettes>`
  (même capture / css que le support de téléphone) · données `python3 -I tools/maquettes/arbre-atomm-donnees.py <dl> <availability.json> <sortie>`
  (gabarits téléchargés sur `family-tree-life-tree-generator.generator.atommapps.com` : `templates/availability.json`, chaque gabarit = 1 tracé + un
  `.svg.patch.json` (copies de JETONS de commandes du tracé source, empreinte sha256 vérifiée) + métadonnées des emplacements : centre, contour, trou,
  cadre du texte) → `arbres/<arbre>-<heart|circle>-<n>.txt` (117 tracés, 38 Mo, publiés À CÔTÉ de la page et chargés à la demande) + `arbres.json`.
- **Ses décisions** : **18 cm** (zone 200 × 200 de la F2 Ultra UV, avec marge, « pas au maximum ») · **6 prénoms au plus** (« ok ») · chaque prénom
  ajouté fait apparaître SON cœur (comme Atomm : un gabarit par nombre de prénoms) · **PAS de photo** (« on peut pas graver de photo ») · **PAS de collage
  ni de prénoms seuls** (« c'est découpe ») · **PAS d'acrylique** (les matières d'Atomm ne sont qu'un aperçu) → une seule pièce en contreplaqué 3 mm.
- **Parcours** : ① 9 arbres (vie, chêne, saule, pommier, olivier, cèdre, cerisier, jacaranda, figuier) · ② prénoms 1 à 6 (10 lettres, ↑ ↓ ✕, bouton
  « 6 prénoms au maximum ») · ③ cœurs ou cercles · ④ 10 écritures d'Atomm (Pacifico, Lobster, Courgette, Lobster Two, Oleo Script, Pattaya, Leckerli One,
  Berkshire Swash, Sriracha, Lily Script One, OFL) · ⑤ résumé, prénom vide = panier bloqué. Prénom = bois dans le trou de son cœur, 1re lettre reliée au
  bord gauche, dernière au bord droit, accents reliés (comme Atomm). Vue Face / 3D (logo au mur), fichier atelier 180 × 180 mm en rouge.
- **Prix (gérant, 12/11) : 2 prénoms compris, +3 € par prénom en plus** (base 24,90 € proposée par moi, à confirmer ; 6 prénoms = 36,90 €), artifact v2.
  **Pied pour poser l'arbre** : il va donner le lien d'un AUTRE fichier (pied) à intégrer : taille adaptée à l'arbre (pas au choix de la cliente),
  gravure du pied possible si la cliente veut, fichier de découpe du pied fourni EN MÊME TEMPS que celui de l'arbre.
- **v3 (12/11, le pied : lien https://www.atomm.com/creativetools/community/generator/card-stand/)** : le « Card Stand Generator » d'Atomm (hôte
  `card-stand.generator.atommapps.com`, ajouté au réseau) = 2 pièces de même profil emboîtées en croix (A fente par le haut, B par le bas, une
  pièce découpée retournée), l'arbre se pose sur les deux bouts et s'appuie sur les montants, gravure possible sur le bas des pièces. Réglé
  par moi pour l'arbre de 18 cm, PAS au choix de la cliente : **100 mm de haut, 90 mm de long, bois 3 mm** → 2 pièces imbriquées sur
  **129,5 × 136,25 mm**. Tracés obtenus avec LEUR outil ouvert dans le navigateur (`node tools/maquettes/arbre-pied-atomm.cjs <dossier>` →
  `pied-100x90.json`, 6ᵉ argument du générateur ; ⛔ leur code n'est jamais lancé sur la machine, refusé par la sécurité). Maquette : étape
  « Le pied » (fourni, case « Graver le pied (+5 €) », prix donné par lui le 12/11 : texte 20 car., 10 écritures, sur les deux pièces ou une seule), pied vu de face sous
  l'arbre, vignette « le pied, vu de côté », 3D (arbre incliné de 12° posé sur le pied), fichier = **deux planches** (arbre 180 × 180 +
  pied 129,5 × 136,25 : ensemble ils ne tiennent pas dans 200 × 200), rouge découpe, noir gravure. À valider : pied compris dans le prix.
- **v5 (12/11, « pour les noms tu mets en marron »)** : sur l'aperçu (face et 3D) seules les LETTRES des prénoms sont en MARRON (dégradé #7a4a24 → #4f2c12) ; v6 (« la barre qui touche le cœur, pas en marron ») : les traits qui relient le prénom au cœur restent couleur bois ; le fichier atelier reste en rouge (découpe).
- **v7 (12/11 soir, gérant : « pour le pied gravé, le client peut sélectionner le pied droit et / ou gauche »)** : trois choix sous « Graver le pied
  (+5 €) » : **Pied gauche · Pied droit · Les deux pieds** (`S.pied.ou` = gauche / droite / deux ; pièce A = gauche, pièce B = droite ; l'ancien
  « une » = gauche). Aperçu de face, 3D, vignette « Le pied gauche / droit, vu de côté », résumé et fichier de l'atelier suivent. Même prix (+5 €).
- **v8 (12/11 soir, gérant : « commencer sur le premier et continuer sur le deuxième s'il a envie, les deux c'est pour cinq euros »)** : 4ᵉ choix
  **« La suite sur le 2ᵉ pied »** (un texte à gauche `pied.texte`, la suite à droite `pied.texte2`, 20 lettres chacun, toujours + 5 € pour tout) ;
  alerte sous les prénoms quand l'un est long (« il sera gravé plus petit que les autres », réduction de plus de 28 %).
- ✅✅ **ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« tu enregistres les maquettes, les trois maquettes et dans admin ») = VERSION 8 de l'artifact** :
  c'est CELLE à reproduire au « applique », ne plus la modifier sans sa demande.
- **À valider** : contour de la maquette = aperçu (vrais tracés soudés à la construction) ; dessins d'Atomm repris (sa décision, comme le support).

## 🎄 MAQUETTE « CRÉEZ VOTRE DÉCORATION À SUSPENDRE » (générateur « Ornament » d'Atomm) — 12/11/2026 (gérant : « fais la même chose pour cette création… tout comme sur le site ») — ✅ ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR = VERSION 6 de l'artifact (v5 + noms jamais coupés en Classique), CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne
- 🤍 **FIL D'ACCROCHE BLANC (12/11/2026 soir, gérant : « les fils qui sont accrochés, tu peux les mettre en blanc, pas rouge, pour ça et l'autre maquette déco Noël »)** :
  décoration à suspendre = **VERSION 14** de l'artifact https://claude.ai/artifact/6Gs8LNkzpdvWMRDNZpE775, ✅ ENREGISTRÉE TELLE QUELLE le 12/11 soir (« Enregistre les maquettes ») : c'est CELLE à reproduire au « applique », elle remplace la v13 (v13 + fil blanc, de face `#ruban` + liseré `#rubanO`, et en 3D) ;
  décoration à prénom = version 4. ⛔ Plus de fil rouge dans les créateurs. L'outil de Gestion (`public/atelier-outils/atelier-decoration.html`) garde encore le fil rouge :
  il passera au blanc à sa prochaine régénération (`retouche-site.py`), pas refait ce soir (non demandé).
- ✅✅ **ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« tu enregistres les maquettes, les trois maquettes et dans admin ») = VERSION 13 de l'artifact**
  (v12 + bouton « Tout recaler sur le cadre » : chaque pièce mal posée retrouve une place collée, `recalerTout` ; + « Plan de collage » numéroté dans
  la partie atelier, `plan()`, mêmes numéros que le fichier). C'est CELLE à reproduire au « applique », elle remplace la v6.
- 🆕 **v7 (12/11 soir, gérant : « je voulais que tu fasses exactement le truc qu'il y a sur le logiciel de création… t'as oublié tout ça ») = les
  « ÉLÉMENTS » D'ATOMM AJOUTÉS** (oubliés jusque-là : j'avais lu « pas de dessins » du 12/11 comme « pas ceux d'Atomm non plus », ERREUR) : bouton
  « Un dessin » à côté de « Un texte » / « Ma photo », les **257 dessins** d'Atomm en 17 familles (Noël, Bougies, Sapins, Cadeaux, Cloches, Flocons,
  Rennes, Papillons, Œufs de Pâques, Feuillages, Autres, Lapins, Croix, Fleurs, Formes, Chaussettes, Bonnets). Comme Atomm : chaque dessin **découpé**
  (pièce à sa forme, contreplaqué ou acrylique +2 €) ou **gravé** (sur une pièce découpée 1,6 mm autour de sa silhouette), taille, tourner ↺ ↻ (15°),
  retourner, flèches, glisser ; en Plaque pleine il est gravé sur la plaque ; + 3 € par dessin. Chaîne : `node tools/maquettes/decoration-elements-atomm.cjs`
  (leur panneau Element dans le navigateur → cats.json) → téléchargement des PNG → `python3 -I tools/maquettes/decoration-elements.py <elements.json>
  <png> <elements-maquette.json>` (WebP 320 px + silhouette pleine) → 5ᵉ argument de `decoration-createur.py`. Page 6,5 Mo. EN ATTENTE DE SON AVIS.
  **v8 (12/11 soir, gérant : « un euro pour les petits déco… un bouton, ça place automatiquement… collé pour pas que ça tombe… un bouton
  aléatoire… combien ils veulent de déco »)** : chaque dessin = **1 €** (acrylique + 2 €, texte / photo toujours + 3 €) ; un dessin ajouté se pose
  TOUT SEUL sur le bois du cadre (collé, jamais « flottant ») + bouton « Placer automatiquement » dans sa fiche (`placerAuto` : endroit libre sur le
  cadre, le plus loin des autres pièces ; en plaque pleine, entièrement sur la plaque) ; bloc « Au hasard » dans le panneau des dessins : − N +
  (1 à 10), « Tirer N décors au hasard » dans la famille choisie, posés et collés tout seuls, un nouveau tirage remplace le précédent (`auHasard`).
  **v9 (12/11 soir, capture iPhone : « Aléatoire… ça a tout mis au-dessus, il faut que ça les place à des endroits précis »)** : les décors tirés au
  hasard sont RÉPARTIS tout autour de la forme (`placerAuto(e, cible)`, un angle par décor : 2 = les deux côtés, 3 = coins du haut + bas, 4 = les
  4 coins…) ; en Classique le centre du décor peut aller partout sur la barre du cadre (avant, il devait tenir entièrement dans la forme, donc
  seul le nœud du haut était assez large). « Placer automatiquement » d'un seul dessin garde l'endroit le plus loin des autres pièces.
  **v10 (12/11 soir, gérant : « pour les tailles, deux euros de plus à chaque fois »)** : Petite 7 cm = compris · Moyenne 9 cm **+ 2 €** · Grande
  11 cm **+ 4 €** (4ᵉ valeur de `tailles`, `prixTaille()` dans le total, affiché sous chaque taille et dans le résumé).
  **v11 (12/11 soir, capture d'un sapin : « il faut que ça soit collé sur les côtés ou le nom »)** : en Classique, un décor (au hasard ou
  « Placer automatiquement ») se pose DANS l'ouverture du cadre, collé contre le bord intérieur ou posé sur le haut du nom (jamais à cheval
  sur la barre, jamais sur les lettres) : `endroitClassique` (ouverture lue sur une grille mise en cache `carte()`, bois ≤ 30 %, nom ≤ 30 %
  de la hauteur du décor), décor réduit jusqu'à 5 fois s'il ne trouve pas de place. Vérifié sur 5 formes × 3 / 5 décors : 0 flottant, 0 erreur.
  **v12 (12/11 soir, capture 3D de dos : « quand je retourne, le nom disparaît » + « prépare quatre ou cinq exemples, ils commanderont en
  changeant le nom »)** : en 3D, vu de dos, on voit le dos des pièces collées (en miroir, à la couleur de la pièce, sans la gravure,
  `dosDe(cv)` + plan `BackSide`, 2ᵉ lumière derrière). Rangée « Nos modèles prêts à personnaliser » en tête de l'outil : 5 modèles
  (`MODELES` du générateur : Flocons de neige · boule « Camille » acrylique bleu 19,90 · La forêt de Noël · sapin « Léo » acrylique rouge
  19,90 · Étoile d'hiver · étoile « Inès » acrylique blanc 18,90 · Notre premier Noël · cœur « Léa & Tom » + « 2026 » 21,90 · Pour Mamie ·
  cadeau plaque pleine 17,90 ; prénoms d'exemple). Toucher un modèle = la création s'ouvre telle que sur la vignette, le prénom est ouvert
  à l'étape 4 pour être changé. Fabrication : générateur → `node tools/maquettes/decoration-modeles.cjs <page> <dossier>` (compose chaque
  modèle avec le placement automatique, garde les pièces, le prix et l'image → modeles-maquette.json) → générateur avec ce 6ᵉ argument.
  ⛔ Leçon : « fais exactement comme le logiciel » = TOUS ses réglages ; ce qu'il exclut se retire seulement si c'est EXACTEMENT ce qu'il a nommé.
- ✅✅ **V6 ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« Enregistre la maquette ») : c'est CELLE à reproduire au « applique » (remplace la v5), ne plus la modifier sans sa demande.**
- ✅ **v6 (12/11 soir, captures iPhone : « les noms quand ils dépassent de l'objet ça coupe, on voit pas, il faut pas que ça se coupe »)** = VERSION 6 de l'artifact, CELLE à reproduire : en style **Classique**, un nom ou une photo est une pièce COLLÉE par-dessus le cadre → affiché ENTIER même s'il dépasse (plus de découpe à la forme sur l'aperçu de face) ; en **Plaque pleine** (tout gravé sur la plaque) rien ne sort de la forme, comme avant.
- ⛔ **RÈGLE (gérant, 12/11, après une 1re version fausse) : quand il donne un logiciel ou un site à reproduire, L'ANALYSER À FOND AVANT de construire**
  (ouvrir l'outil avec Playwright, ajouter un texte, un élément, une photo, regarder chaque mode, la 3D tournée, l'export, chaque réglage du panneau de
  droite) pour faire EXACTEMENT la même chose. J'avais d'abord fait une forme pleine à graver, puis « découpe seule » : faux. Atomm fait des
  **découpes en plusieurs morceaux à superposer et coller**.
- **Ce que fait Atomm (analysé le 12/11, `scratchpad/orn/ex/`)** : 46 formes (Outline) ; mode **Classic** = la base est un **CADRE** (image `mainImg`,
  intérieur vide) ; chaque texte (12 écritures anglaises, « Hollow », espacement, courbe) et chaque élément (257 dessins) a un **Process : Cut** (la
  silhouette découpée, pièce à part) **ou Engrave** (gravé sur une pièce découpée avec « Outline offset » 1,5 mm) ; « Upload image » (photo, compte
  exigé) ; « Default overflow » ; 8 matières (tilleul, contreplaqué, noyer, liège, acrylique blanc / noir / rouge / bleu) ; mode **Color** = plaque
  pleine (`maskImg`) avec palettes et sortie « Score lines » (traits à peindre) ou « Color print ». Export = compte exigé.
- **Décisions du gérant** : PAS de dessins (« pas ces images, tu mets que les photos » : ni les dessins de Noël, ni nos modèles, ni la lettre fleurie) ;
  **pas d'impression couleur** (« c'est avec une autre machine, je peux pas imprimer ») → le mode Color devient « Plaque pleine » gravée.
- **Artifact** https://claude.ai/artifact/6Gs8LNkzpdvWMRDNZpE775 (v4 : bulle « Glissez un nom pour le placer » sur l'aperçu, phrase dans l'étape, flèches ← ↑ ↓ → dans la fiche de chaque pièce) · générateur `tools/maquettes/decoration-createur.py <capture> <css> <sortie> <contours.json>`
  (même capture / css que le support de téléphone) · contours `tools/maquettes/decoration-contours.py <layouts.json> <masques> <sortie.json> <cadres>`
  (layouts = `api.xtool.com/efficacy/v1/data/type/aimake_cms_generator_layouts/items`, masques = `maskImg`, cadres = `mainImg`, OpenCV, plus grand côté 100 mm).
- **Parcours** : ① forme (46, par groupe) · ② taille 30–150 mm, proportions liées · ③ style **Classique** (cadre découpé + pièces collées) / **Plaque pleine**
  (une pièce, tout gravé) · ④ matière (8, 3 mm) · ⑤ textes (Découpé = lettres soudées / Gravé = sur une pièce découpée 1,6 mm autour ; lettres creuses,
  espacement, courbe, 8 écritures du site) et photos (gravées sur une pièce rectangle ou ovale) · ⑥ résumé. Un nom se pose tout seul d'un bord du cadre
  à l'autre (encre mesurée) ; une pièce qui ne pose pas sur le cadre est entourée de rouge et bloque « Ajouter au panier ». 3D : cadre + pièces 3 mm
  devant, logo au mur. Fichier atelier : cadre + chaque pièce rangée dessous, numérotée (rouge = découpe, noir = gravure), alerte au-delà de 200 × 200 mm.
- **v3 (12/11, gérant : « en matière tu gardes que contreplaqué et les acryliques, les couleurs c'est juste pour les noms et les textes ; il faut que ça
  touche quelque part, il faut pas que ça tombe ; les tailles tu laisses pas décider les clients, tu donnes quelques tailles »)** : cadre / plaque / photo =
  **contreplaqué 3 mm seulement** ; chaque nom ou texte = contreplaqué ou **acrylique blanc / noir / rouge / bleu** (+ 2 €) ; **3 tailles** Petite 7 cm ·
  Moyenne 9 cm · Grande 11 cm (plus grand côté, même prix, à valider) ; une pièce doit toucher le cadre **ou une pièce qui tient** (sinon rouge,
  « elle tomberait », panier bloqué) ; le fichier atelier dit la matière de chaque pièce. v2 = aperçu réduit sur téléphone (34vh).
- **Prix PROPOSÉS par moi, à valider** : 9,90 € (cadre ou plaque) + 3 € par texte ou photo + 2 € pour un nom en acrylique. Questions : ruban, colle, prix de la grande.

## 🛠️ MAQUETTE « CRÉEZ VOTRE SUPPORT DE TÉLÉPHONE » — 12/11/2026 (gérant, lien du générateur Atomm de xTool : « est-ce qu'on peut utiliser cet outil de création sur mon site ? … fais-moi une maquette pour la deuxième solution ») — ✅ ENREGISTRÉE TELLE QUELLE LE 12/11/2026 (« Tout est bon… enregistre la maquette ») = VERSION 4 (lettre fleurie comprise), puis refaite à sa demande en v5 et v6 (formes Atomm, ci-dessous). ✅ **V6 ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« Enregistre la maquette telle quelle »), artifact version 6 : c'est CELLE à reproduire au « applique », ne plus la modifier sans sa demande.** Au « applique » : à la commande, le site range UN fichier SVG à la taille réelle (rouge = découpe, noir = gravure) dans le dossier de la commande ; textes passés en tracés (comme `fichierGravure.js`), dessins en vectoriel (`public/vectoriel/`), photo en image. RIEN en ligne.
- ✅ **RÉ-ENREGISTRÉE LE 12/11/2026 SOIR avec les deux autres (« les trois maquettes ») = toujours la VERSION 11** (rien changé : l'outil empêche déjà de poser une gravure sur les fentes, `limites()` / `borner`).
- **v6 (12/11 soir, gérant : « tu crées pas toi-même, tu prends sur le site » ; « prends vraiment les formes qu'ils ont de découpe » ; « pas de tablettes,
  l'un ou l'autre, un peu plus cher ») — CELLE à reproduire au « applique ».** Les formes de découpe viennent du générateur Atomm (xTool,
  `phone-stand-generator.generator.atommapps.com`, bouton « Download SVG », sans compte) : SA décision, prise après que je lui ai dit que leurs
  conditions (blog/608-copyright-statement) interdisent d'utiliser leurs fichiers ailleurs. Seule la couche DÉCOUPE est gardée ; leurs dessins
  gravés (aigle…) ne sont JAMAIS repris. Chaîne : `node tools/maquettes/support-atomm-telecharge.cjs` (Playwright, aides `support-atomm-cap.cjs`,
  600 fichiers ≈ 5 min, à lancer dans le scratchpad) → `python3 tools/maquettes/support-atomm-donnees.py <donnees.json> <support-atomm.json>`
  (contour, 3 fentes, pied, trous ajourés, 1 Mo) → `python3 tools/maquettes/support-createur.py <capture> <css> <sortie> <support-atomm.json>` et
  `python3 tools/maquettes/support-atomm-fichiers.py <support-atomm.json> docs/maquettes/assets/support-telephone/decoupe [ajoures.zip]`.
  Maquette : ① 4 formes (Rectangle arrondi · Arche · Tête de chat · Oreilles d'ours) + 3 tailles (petit 76 × 142 · standard 80 × 151 · grand
  86 × 165 mm, + 2 €), PAS de tablette · ② Gravé (texte, dessin, photo, lettre fleurie, prix de la fiche, + 3 € par élément) OU Ajouré 16,90 €
  (8 motifs : Cœurs, Pattes, Soleil, Nid d'abeille, Losanges, Persienne, Fenêtre, Étoiles · densité Moins / Moyen / Plus · « motif aussi sur le pied »),
  jamais les deux · ③ inclinaison 10 / 13 (conseillé) / 16 / 20° (la longueur du pied change) + passage du câble · ④ résumé · vue Face / 3D
  (three.js r128, deux pièces emboîtées, gravure posée dessus) · fichier de l'atelier en mm (planche max 186 × 175 mm, tient dans 200 × 200 de la
  F2 Ultra UV), bois 3 mm fixe. ⚠️ Comme sur Atomm : en Ajouré, les trous ne sont que dans le bas du dossier (le haut reste plein) ; Persienne et
  Fenêtre ne découpent que le pied (sauf grand + Plus) → la case « sur le pied » est alors forcée. Fichiers de découpe : 12 SVG (3 tailles × 4 formes,
  13°, câble) dans `docs/maquettes/assets/support-telephone/decoupe/` + zip des 288 ajourés (non commité), envoyés au gérant le 12/11 soir.
  Mes formes dessinées de la v5 (`support_geometrie.py` et ses 4 SVG) sont SUPPRIMÉES.
- **v7 (12/11 soir, gérant : « standard trois euros de plus, six euros pour le grand, graver trois euros de plus, motif trois euros de plus, motif plus
  gravure 6 € » + réponses : base 12,90 €, + 3 € par élément)** = VERSION 7 de l'artifact, celle à reproduire au « applique » : support petit **12,90 €**
  (sans rien) · standard **+ 3 €** · grand **+ 6 €** · chaque élément gravé (texte, dessin, photo, lettre fleurie) **+ 3 €** · motif ajouré **+ 3 €** ·
  GRAVURE ET MOTIF POSSIBLES ENSEMBLE (remplace « l'un ou l'autre »), deux cases à cocher ; avec un motif, la gravure reste au-dessus des trous.
  Ex. standard + cœurs + « Camille » + dessin = 24,90 € ; grand + motif + texte + dessin = 27,90 €. Les anciens prix par type (texte 12,90, photo 19,90…) ne
  valent plus pour ce support.
- **v8 (12/11 soir, gérant : « quand ils choisissent la découpe sur le pied, y a pas d'image en 3D »)** = VERSION 8 de l'artifact, celle à reproduire :
  le pied était caché derrière le dossier. Maintenant, dès qu'un motif est découpé sur le pied : vignette « Le pied, vu de dessus » en bas à gauche de
  la vue de face, et en 3D la caméra monte (et se met de dos quand le motif n'est QUE sur le pied, Persienne / Fenêtre), avec « le motif du pied se voit de dos ».
- **v9 (12/11 soir, gérant : « mettre mon logo comme s'il était accroché sur le mur en arrière-plan » → « oui vas-y »)** = VERSION 9 de l'artifact : en 3D, un mur clair et un bureau fixes, le logo d'origine du site (`public/logo-niv-creation.jpg`, sans retouche) dans un cadre bois, en haut à gauche, qui ne tourne pas avec le support.
- ✅ **v10 ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« Enregistre la maquette… tu mets aussi le logo… en face aussi »)** = VERSION 10 de l'artifact, CELLE à reproduire au « applique », ne plus la modifier sans sa demande : v9 + le logo encadré accroché au mur aussi sur la vue de face (en haut à gauche, derrière le support, hors photo et hors 3D).
- ✅ **v11 ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« oublie pas d'enregistrer les deux maquettes ») = VERSION 11 de l'artifact, CELLE à reproduire au « applique », ne plus la modifier sans sa demande** (gérant : « pour l'autre maquette aussi, il faut que tu fasses pareil ») : v10 + bulle « Glissez un élément pour le placer » sur l'aperçu (disparaît au 1er déplacement), phrase « Vous le placez où vous voulez… » dans l'étape gravure, flèches ← ↑ ↓ → dans la fiche de chaque élément.
- (v5, remplacée) nos propres formes dessinées et calculées (dossier 80 × 150, 13°).
- L'outil d'Atomm (xTool) ne s'installe pas sur un autre site : on construit le nôtre. ⛔ Ne pas se servir de `morluto/rea` (outil qui démonte un logiciel) pour recopier le leur.
- https://claude.ai/artifact/ARNf7BxbQxsTvkpJxgQKD7 (v1) · générateur `tools/maquettes/support-createur.py <capture> <dossier css> <sortie>`
  (capture = `curl https://nivcreation.fr/produit/support-telephone-bois-grave` + ses feuilles de style ; sortie de 2 Mo non commitée).
- La fiche du support téléphone gravé, où la galerie devient un aperçu DESSINÉ en direct (collé sous l'en-tête sur téléphone) et la
  personnalisation un parcours en 3 étapes : ① forme du dossier (Classique · Arche · Cœur · Chat · Nuage · Maison, MES propositions) ·
  ② texte (8 écritures), dessin (modèles n° du site), photo (gravée en brun), plusieurs possibles, chacun se glisse au doigt, taille − / +,
  Centrer, retirer · ③ résumé et total. En bas : le fichier que l'atelier recevrait (rouge = découpe, noir = gravure).
- Prix LUS dans la fiche en ligne : texte 12,90 · dessin 14,90 · lettre fleurie 14,90 · photo 19,90, chaque élément en plus +3 € (photo + texte = 22,90 comme aujourd'hui).
- À trancher par lui : les formes à vendre et leur prix, les autres produits en bois où réutiliser l'outil.
  Vérifié Chromium 390 / 1280 : 0 erreur JS, 0 débordement, 6 formes sans chevauchement, glisser, modifier, retirer.
- **v2 (12/11, « Et les photos qu'on a déjà mises sur le site ? » → « oui ajoute-le »)** : la galerie montre d'abord les VRAIES photos de la fiche
  (lues dans la capture, flèches + vignettes) ; dès que la cliente choisit une forme ou ajoute un élément, la grande image devient son aperçu et une
  vignette « Votre création » (silhouette de la forme) s'ajoute en tête ; elle passe de l'un à l'autre sans rien perdre. Sur téléphone, seule la création
  reste collée sous l'en-tête. ⚠️ Pas de vraie photo pour les formes autres que « Classique » : une par forme à prévoir.
- **v3 (12/11, capture iPhone : « l'aperçu reste affiché quand elle descend au niveau des prix, il faut que ça disparaisse »)** : sur téléphone,
  l'aperçu collé est poussé vers le haut par l'étape 3 (résumé) puis disparaît ; il revient quand elle remonte. Ordinateur inchangé.
- **v4 (12/11, « Ajoute aussi la lettre fleurie »)** : 4ᵉ bouton « Une lettre fleurie » = planche du site + boutons A–Z + « le nom dans la bande »
  (facultatif, compris, 20 car.) + écriture ; les 26 lettres sont DÉCOUPÉES de `public/produits/alphabet-fleuri.jpg` par le générateur (N = le Ñ sans
  son tilde ; bande vide entre les deux traits trouvée sur chaque lettre, W par défaut). Prix lu : lettre fleurie 14,90 € ; + 3 € par autre élément.
