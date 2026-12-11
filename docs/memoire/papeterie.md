# Marque-pages, carnet, papeterie, précommande

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## 📓 CARNET : PRIX PAR ÉLÉMENT GRAVÉ — 16/11/2026 (commande 1IQXA36I : titre + photo + prénom sur la couverture, 2 textes au dos, facturée 7 € ; gérant : « je t'ai jamais dit la couverture c'est gratuit… 3 € le texte, 4 € la photo, corrige… je t'ai déjà dit qu'il y a UN truc qui est gratuit, là je suis perdant »)
- ⛔ « Le moins cher compris » = UNE SEULE gravure offerte (un élément), jamais une face entière. Le 15/11 j'avais offert toute la couverture.
- `src/lib/carnet.js` : `cnElements` (chaque texte +3 €, chaque dessin / cadre / logo / photo +4 €, le texte écrit dans un cadre = un texte de plus),
  `cnPrixGravure` = tout sauf le moins cher, `cnPremiereGravure` (code gravure offerte), `cnPrixZone` / `cnPrixFace` (étiquettes de la fiche).
  Fiche (prix dans chaque menu et à côté de chaque emplacement), paiement, résumé Stripe, « Vendu en plus » (une ligne par élément), atelier, agent e-mail.
  1IQXA36I avec la nouvelle règle : 15,90 + 13 € = 28,90 € (elle a payé 22,90 avant −10 % : rien à lui réclamer).

## 🗂️ « PAPETERIE & BUREAU » — ✅ EN LIGNE LE 13/11/2026 (gérant : « mets en ligne la maquette Papeterie & Bureau, dans le menu aussi »)
- Maquette https://claude.ai/artifact/W5k33bztj4JPMfdo8uExoF. L'univers `papeterie` (`src/lib/univers.js`) s'appelle « Papeterie & Bureau » (menu du
  haut, onglets, page, fil d'Ariane des fiches marque-pages / carnet et des 6 produits `subcategory: "bureau"`) : marque-pages bois, métal, carnets +
  rayon « Bureau » (supports téléphone gravé / ajouré, 4 porte-stylos), retiré de « Petits cadeaux » (7 : clés USB, porte-clés, pièce). Adresse
  `/boutique/papeterie` inchangée. La déco de Noël en cristal reste dans Cristal (Maison & Déco refusé : « juste pour le 1 »). Pied de page : lien « Papeterie & Bureau » ajouté dans la colonne Boutique (13/11, « Oui »).

## 📓 CARNETS MARRON ÉPUISÉS — 11/12/2026
- Stock relevé le 11/12 : marron 0, noir 0, gris 18 ; 7 commandes marron à faire (1PP8OIAZ, 1Q8DHDEJ, 0FRZCYGY, 15IPI3NL, 1RAVVMVX, 01XO2UTD, 16LXFECK) + 1 gris (0W9SHOO8).
- Dépannage étudié : Mlife A5 ligné marron (Amazon, 13,99 €, 200 pages, 100 g, PU rigide, élastique, boucle stylo) = le plus proche, marron un peu plus FONCÉ ; Lonely Oak (160 pages, caramel) écarté ; Action n° 2558402 (1,79 €) noir seulement. Essai de gravure à faire avant de graver pour une cliente.
- ✉️ 11/12 ~16 h 25 : mail envoyé (son « Envoie ») à la cliente de **1RAVVMVX** (Baloche) : gris (photo) ou marron un peu plus foncé, et « si aucune de ces deux couleurs ne vous convient, nous vous remboursons intégralement votre commande (23,21 €) ». Note interne « ne pas graver avant sa réponse » posée. Le même mail préparé pour 0FRZCYGY n'est PAS parti (le gérant a changé de commande).

## 📓 CARNET A5 GRAVÉ + ONGLET « PAPETERIE » — ✅ EN LIGNE LE 07/11/2026 (gérant : maquette https://claude.ai/artifact/8LUUWhWoLbd9hJZ9smto4s → « Papeterie avec le carnet »)
- L'univers « Marque-pages » devient **« Papeterie »** (`src/lib/univers.js`, id `papeterie`) : marque-pages en bois, en métal, **Carnets** ;
  `/boutique/marque-pages` redirige vers `/boutique/papeterie` (next.config.js). Générateur de la maquette : `tools/maquettes/papeterie.py`.
- Fiche `carnet-a5-grave` (`carnet: true`) = la maquette v9 : `src/components/carnet/CarnetFiche.jsx` (3 couleurs, quatre emplacements
  couverture + quatre au dos, menus Rien / Un texte (2 lignes) / Un de nos dessins ou cadres (n°) / Mon logo, 8 écritures, gravure posée sur la
  grande photo, vignette « Dos ») · calcul pur `src/lib/carnet.js` (**15,90 € depuis le 07/11/2026**, avant 12,90 € ; +7 € par face gravée, `cnNormaliser` aussi au paiement) ·
  branche dans `/api/checkout` · atelier `consignesCarnet` (une face par bloc, vignette du dessin), « Vendu en plus », images d'origine ·
  guide « Marque-pages personnalisés » (paragraphe « Et le carnet qui va avec »). Planches / envoi de photo repris de `MarquePagesFiche`.
- ⚠️ Photos = couvertures DESSINÉES de la maquette + exemples (à remplacer par de vraies photos gravées) · poids 380 g ESTIMÉ (à peser) ·
  stock NON suivi (illimité) tant que le gérant ne le saisit pas dans Gestion → Produits & stock (60 carnets reçus, répartition par couleur inconnue).

## 🔖 LES TROIS MARQUE-PAGES — ✅ EN VENTE DEPUIS LE 27/10/2026 (gérant : « mets en vente, sur le site, les maquettes »)
- Fiches `marque-page-bois-pompon` (9,90 €, 6 couleurs) · `marque-page-bois-oiseau` (13,90 €, 4 couleurs) · `marque-page-metal-peinture`
  (15,90 €, Papillon · coffret 19,90 €, 8 tableaux, SANS gravure). **Onglet « Marque-pages » dans le menu** (`/boutique/marque-pages`, univers à part, 27/10 :
  « tu fais pas un petit cadeau » → il a choisi « Marque-pages », « on changera après »), rayons « en bois » / « en métal ».
- **Fiche dédiée** `src/components/marquePages/MarquePagesFiche.jsx` (choisie dans `produit/[handle]/page.jsx` quand `product.marquePages`)
  = les maquettes enregistrées (modèle 1 v17, modèle 2 v16, métal v4) SANS l'encadré précommande : couleur, 4 formats (seul / boîte 4,90 /
  coffret 2 à 5,90 / coffret 4 à 7,90), 4 emplacements de gravure (texte +3, dessin ou photo +4, texte dans un cadre +3), planches du gobelet,
  aperçu face + dos dans la grande photo, coffret pas à pas + « la même gravure », photos envoyées par `/api/upload`.
  CSS `src/app/marque-pages.css` (GÉNÉRÉ depuis `mp_apercu.py` + `marque-pages.py`) + `marque-pages-site.css`. Photos `public/marque-pages/`
  et données `src/lib/marquePagesData.js` GÉNÉRÉES par `python3 tools/marque-pages-site.py`.
- ✅ **27/10/2026 — QUANTITÉ PUIS BOÎTE CADEAU, LA CLIENTE DÉCIDE (gérant : « comment le client choisit s'il veut plusieurs marque-pages sans
  la boîte ? … il faut qu'on donne le choix au client » → « Applique »)** : plus de cartes Seul / En boîte / Coffret de 2 / Coffret de 4. Sur
  la fiche : couleur → **Quantité** (− 1 +, 1 à 8, `MP_MAX`) → gravure (une pièce : sur la page ; plusieurs : « Composer mes marque-pages »,
  même fenêtre que les coffrets) → case **« Ajouter la boîte cadeau bleu nuit »** juste au-dessus du total. Cochée = le site PROPOSE d'office la
  combinaison la moins chère (`mpBoitesPour(n)` : 1 → 1 place, 2 → 2, 3-4 → 4, 5 → 4+1, 6 → 4+2, 7-8 → 4+4) puis trois lignes avec photo et
  − 0 + (boîte de 1 / 2 / 4 places) : **elle décide du nombre de chaque boîte**, ligne verte « N places pour vos N marque-pages : tout rentre »
  ou orange « 1 marque-page sans boîte » / « 1 place restera vide » — JAMAIS bloquant. Identifiants de format `n<k>` (sans boîte) et
  `n<k>b<c1>-<c2>-<c4>` (nombre de boîtes de 1, 2, 4 places), les anciens `seul / boite1 / coffret2 / coffret4` restent lus (paniers en cours).
  `mpFormat(id)`, `mpIdFormat`, `mpCompteBoites`, `mpBoitesDepuisCompte`, `mpBoitesTexte` dans `marquePages.js` ; atelier (`consignesGravure`)
  et « Vendu en plus » (`optionsVendues`, une ligne PAR boîte) suivent. Le − 1 + du bas de fiche est retiré sur ces fiches. Maquette (captures
  réelles) https://claude.ai/artifact/YSbZKd3NdNVVnmzaEjTfHC. `npm run test-marque-pages` (27 vérifs). Recherche faite à sa demande : Baymard
  (60 % des sites expliquent mal l'option cadeau → une case + prix), la quantité en − 1 + comme partout.
- **Un seul calcul** `src/lib/marquePages.js` (fiche ET paiement : `mpNormaliser`, `mpCalcul`, `mpResume`) ; `/api/checkout` a sa branche
  marque-pages (stock décompté pièce par pièce + la boîte, boîte ou Papillon = colis, seul = lettre suivie). Panier : `fields.mp`.
- Atelier : `consignesGravure` fait un bloc par marque-page et par côté (vignette du dessin / de la photo, « texte à la verticale » au milieu) ;
  « Vendu en plus » = la boîte. Stock des boîtes `mp-boite-1/2/4` dans Produits & stock (Options & accessoires), retirées de Matériel.
  Coûts dans `VARIANT_COSTS`. `npm run test-marque-pages` (21 vérifs).
- Vidéo 31 (annonce) : `docs/videos/REGISTRE-VIDEOS.md`.
- **Mail « Nouveau : nos marque-pages sont arrivés ✦ » (27/10, maquette https://claude.ai/artifact/9jcL4JdfD9k3grgJZ144Mq, `docs/maquettes/mail-marque-pages.html`)** :
  gabarit RÉEL `newsletterProductsEmail` (cartes métal, bois pompon, oiseau ; photos = exemples GRAVÉS via `productImages`, bouton « Découvrir » sur le
  métal non gravé via `cta`, titre via `heading` — ajoutés à `/api/admin/newsletter` le 27/10, PAS ENCORE EN LIGNE). ⛔ NON ENVOYÉ : maquette → envoi
  à lui seul pour contrôle → liste après son « envoie ».
  · 27/10 : modèle `newsletterProductsEmail` à largeur SOUPLE (avant, 600 px fixes = mail coupé sur téléphone) ; à la fin d'une campagne
    (plus d'une adresse), UN SEUL récapitulatif au gérant « ✓ Newsletter envoyée : N/N » + adresses en échec (aucune copie par destinataire).
    Gérant : « Envoie les mails, je t'ai dit » → 125 inscrites. 1er déploiement en échec Firebase (aa8f9860, « Build failed » à 2 min 52) : relancé.
    ✅ ENVOYÉ le 27/10 à 10 h 15 UTC : contrôle à l'atelier (campagne cmvqj1yku) puis 125/125 inscrites, 0 échec (campagne cmvqj2oa8),
    récapitulatif « ✓ Newsletter envoyée : 125/125 » reçu. Relance éventuelle des non-ouvreuses : objet différent, sur sa demande.
- **Maquette « bloc Marque-pages sur l'accueil » (27/10, « fais-moi une maquette pour donner envie »)** : https://claude.ai/artifact/HM4fssV7juQZZEsooPFM3w ·
  générateur `tools/maquettes/accueil-marque-pages.py <capture accueil>` : bande encre & or « Nos marque-pages gravés sont arrivés » (3 exemples gravés en bois + le métal Nymphéas, v2 du 27/10 « tu mets aussi le métal »,
  « à partir de 9,90 € », bouton vers `/boutique/marque-pages`) entre le cristal et les bijoux. ✅ EN LIGNE le 27/10 (« Applique la maquette sur l'accueil ») :
  `src/app/page.jsx` (bloc `mpb`, les 4 photos ET le bouton mènent à `/boutique/marque-pages` — gérant, 27/10 ; masqué si une fiche est retirée) + CSS `.mx .mpb` dans `univers-site.css`.
  La fenêtre flottante « Nouveauté ✦ » montre déjà les marque-pages tout seule (dernières sorties par date).

## 📓 MAQUETTE CARNET A5 GRAVÉ — ✅ ENREGISTRÉE TELLE QUELLE LE 23/10/2026 (« tu enregistres, tu mets rien en ligne » → « Enregistre ») — RIEN en ligne
- **Artifact** https://claude.ai/artifact/QSD8HCrAzEqrSEYA7viFMh (v9 au 24/10 soir : exemples photo ; sur le noir, une photo reste un POSITIF clair sur le noir, l'inversion ne vaut que pour les traits des dessins : la v8 montrait un négatif, « ça fait vraiment bizarre ») · `docs/maquettes/carnet-a5.html` (1,7 Mo, retiré du suivi git le 23/10 : se régénère avec le générateur) · générateur
  `tools/maquettes/carnet-a5.py <capture> <champ-photo>` (méthode du puzzle photo : fiche ajoutée EN LOCAL à `products.js` + `productInfo.js`, build,
  `next start -p 3140`, capture Playwright, puis `git checkout` — le site n'a pas été touché) · photos `docs/maquettes/assets/carnet/`.
- **Produit** (Alibaba, Wenzhou Senyuan, reçu #33986068501043880 du 23/10 : 60 carnets) : A5 21,2 × 14,5 cm, couverture rigide aspect cuir, élastique,
  100 feuilles 80 g, reliure cousue. **3 coloris : marron, noir, gris** (entourés par lui). ⚠️ « Ship to » du reçu = Cangnan, Wenzhou (Chine) : à vérifier.
- **Prix (gérant : « c'est sept euros pour les gravures »)** : carnet seul **12,90 €** · gravure de la couverture **+7 €** (texte 2 lignes + 8 écritures,
  ou logo / dessin / photo) · texte au dos **+7 €** → carnet gravé 19,90 €, les deux faces 26,90 €. **Coût rendu 3,55 €** le carnet (0,89 € + port 153,94 €
  + frais 6,20 € sur 60). Marché (`docs/prix-marche.md`) : artisans FR gravé 12,50–19,90 €, cuir vegan 39,90 €, Amazon 6,99 € non gravé.
- Vérifié Chromium 390 / 1280 : 0 débordement, 0 erreur JS, totaux 12,90 → 19,90 → 26,90.
- ✅ **v3 du 24/10 soir (gérant : « ses dessins tu ajoutes aussi sur le carnet en option… et pour les textes »)** : 3ᵉ choix « Un de nos
  dessins ou cadres (n°) » (le logo devient « Mon logo ou mon propre dessin »), les 14 planches du gobelet (même parcours que les
  marque-pages), le VRAI dessin gravé sur la couverture (clair sur le noir), un cadre = la 1ʳᵉ ligne du texte AU MILIEU du cadre (centrage
  sur l'encre des lettres, `mp_apercu.mqPoseCadre`), la 2ᵉ ligne dessous ; un dessin 1–74 = le texte dessous ; le texte seul est centré
  sur l'encre lui aussi. Prix inchangé (+7 € la couverture, dessin et texte compris ; +7 € le dos). Générateur
  `tools/maquettes/carnet-a5-dessins.py <base v2>` (la base v2 = la page de l'artifact, relue avec l'outil Artifact `read` + `path`
  `index.html` ; la capture du 23/10 n'existe plus). Vérifié 390 / 1280 : 0 erreur, 0 débordement, cadre 92 + « Camille » = 19,90 €,
  + dos = 26,90 €, n° 97 refusé.
- ✅ **v4 du 24/10 soir (gérant : « même pour le carnet, s'il veut choisir plusieurs trucs… écrire tout en bas à gauche et mettre un
  titre : regarde sur Internet comment ils font »)** — relevé : Amikado fait choisir gauche / centré / droite, Levenger oppose le
  coin inférieur discret au centre, notonthehighstreet propose un titre OU une inscription dans le coin bas droit, Sense2 facture
  la couverture arrière en plus → **QUATRE EMPLACEMENTS sur la couverture et quatre au dos** (même système que les marque-pages
  v12) : En haut (titre, une ligne) · Au milieu (grand) · En bas à gauche · En bas à droite (petits, discrets), chacun = Rien /
  Un texte (2 lignes possibles) / Un de nos dessins ou cadres (n°, bouton « Valider ✓ ») / Mon logo ou mon propre dessin. Les
  anciens champs (menu « Que voulez-vous faire graver », texte + 2ᵉ ligne, logo, texte au dos) et l'éditeur à glisser sont
  REMPLACÉS ; galerie, couleurs, description, volets inchangés ; vignette « Dos » ajoutée (la couverture dessinée retournée,
  zones décalées de 5 % vers la droite car l'élastique est à gauche). **Prix (mon choix, à valider, règle « c'est sept euros pour
  les gravures ») : couverture gravée +7 € quel que soit le nombre d'emplacements, dos +7 € pareil** → 12,90 / 19,90 / 26,90 €.
  Générateur `tools/maquettes/carnet-a5-emplacements.py <base v2>` (remplace `carnet-a5-dessins.py`, gardé pour mémoire ; la
  base v2 = la page de l'artifact relue avec `read` + `path index.html`). Vérifié 390 / 1280 : titre + rose n° 12 + « Camille /
  2026 » en bas à gauche = 19,90 €, + dos cadre 92 « Paul » + « Niro » en bas à droite = 26,90 €, noir en clair, photo
  fournisseur = aperçu masqué, 0 erreur, 0 débordement.
- ✅ **v5 du 24/10 soir (gérant : « pour le nom à droite ou à gauche le client peut choisir ; tu peux mettre des exemples mais pas mon
  nom ; des exemples de gravure avec un titre, un texte, le prénom en bas : tu fais des images pour montrer aux clients, avec les
  images »)** : ⛔ **JAMAIS LE NOM DU GÉRANT DANS UN EXEMPLE** (ni « Niro » ni aucun nom de personne réelle ; prénoms d'exemple :
  Camille, Léa, Paul, Inès). **4 images d'exemple dans la galerie** (après les 3 couvertures, étiquette « Exemple ») : marron « Carnet
  de voyage » + rose n° 12 + « Camille / 2026 » en bas à gauche · noir « Mes recettes » + cadre 92 « Léa » + « Depuis 2026 » en bas à
  droite · gris « Journal / de bord » au milieu + « Paul » en bas à droite · marron « Inès » en haut + dessin 65 + « Mes idées » en bas
  à gauche. Rendues avec le MÊME moteur d'aperçu : `node tools/maquettes/carnet-a5-exemples.mjs` (ouvre la maquette, `window.cnDemo`,
  capture de `.gallery-main` à ×2 → `docs/maquettes/assets/carnet/exemples/ex1-4.jpg`, 900 px, commitées) ; ordre : générateur →
  script → générateur. Vérifié 390 / 1280 : 10 vignettes, un exemple cliqué = photo fixe (aperçu masqué), retour couleur = aperçu, 0 erreur.
- **Avant tout « applique »** : vraies photos gravées (couvertures DESSINÉES dans la maquette), pesée réelle (380 g estimé → lettre 8,90 € / relais 4,90 €),
  puis construire comme un produit normal (§10 : `products.js`, `productInfo.js`, `productDates.js`, `packagingSeed.js`, `textExtra: 7` sur les deux faces).
  C'est CETTE version à reproduire à l'identique ; ne pas la modifier sans sa demande (règle du 23/07).

## ✅ LES TROIS MAQUETTES MARQUE-PAGES — ENREGISTRÉES TELLES QUELLES LE 23/10/2026 SOIR (« Enregistre toutes les maquettes ») — RIEN en ligne
> Versions FINALES enregistrées le 23/10 soir : **modèle 1 v3 · modèle 2 v3 (face = texte seul) · modèle 3 v4**, + les zones de gravure
> (`docs/maquettes/assets/marque-pages/zones/`). Ne plus les modifier sans sa demande ; c'est CES versions à reproduire au « applique ».
- **Modèle 1 « bois, pompon doré »** : https://claude.ai/artifact/SS39rAgHXq7yuJpD1vNctu (**v17 au 24/10 soir**, en attente de son avis) · 6 couleurs · **9,90 €** · dessin OU photo **+4 €** · texte **+3 €** ·
  boîtes 4,90 / 5,90 / 7,90 · fenêtre « Composer mon coffret » (couleur + dessin/photo + texte par marque-page).
  · **v4 (24/10, gérant : « intègre les images qu'on a choisies, comme pour le gobelet, avec les numéros… mets ceux que tu conseilles, fais la maquette »)** :
    « Avec un dessin » ouvre les **planches du gobelet** (lues dans `gobelet-configurateur-final.html` : 10 planches de dessins n° 1–74 + les cadres que j'ai
    conseillés pour un marque-page étroit : rubans fins **88–91**, cartouches **92–94**, filets/ornements **96–101**, volutes **102–103** — les grands cadres
    carrés, le cœur 75–79 et les grosses banderoles 80–87 ne tiennent pas), même parcours que le gobelet (classes `.prc-*` du site : planche agrandie au
    toucher, numéro tapé, grille repliée + « Changer de dessin » ; un cadre = le texte gravé +3 € s'écrit au milieu). **Place** : « en haut, sous le trou
    (petit) » / « en bas (grand) » = zones du 23/10 ; le texte prend l'autre emplacement (en bas = à la verticale). Fenêtre du coffret : n° du dessin + place
    par marque-page, « Voir les planches » (les 14 planches en une fenêtre). Numéros acceptés : 1–74, 88–94, 96–103 (`NUMS_OK` du générateur).
    Vérifié Chromium 390 / 1280 : 0 débordement, 0 erreur JS, dessin 12 = 13,90 → + « Léa » 16,90 · coffret de 2 « Paul » + dessin 7 + photo = 36,70 €.
    Modèle 2 : PAS touché (23/10 : « pas de dessin, il y a déjà un dessin »). Modèle 3 : sans gravure.
  · **v5 (24/10, gérant : « le client choisit : au-dessus, au milieu ou derrière, pareil pour les deux maquettes… et un aperçu pour
    qu'il comprenne, pas juste le numéro » → « oui en haut / au milieu, vrai dessin, fais les deux »)** :
    **Place choisie pour CHAQUE élément** — « Où graver le dessin ? » et « Où graver le texte ? » = 4 pastilles Face · en haut /
    Face · au milieu / Dos · en haut / Dos · au milieu (la place prise par l'autre élément est grisée ; défaut dessin = face au
    milieu, texte = face en haut). **Aperçu « Votre aperçu »** sous les champs : face ET dos côte à côte (photo redressée du 23/10,
    le dos = le même bois nu), le VRAI dessin posé dans sa zone en rendu gravé, le texte dans son écriture (en haut sur une ligne,
    au milieu à la verticale ; un dessin large ou un cadre se pose aussi à la verticale au milieu, un dessin haut reste droit),
    toucher = agrandir ; même aperçu (petit) par marque-page dans la fenêtre du coffret, avec un menu de place pour le dessin et
    un pour le texte. Les 74 dessins + 15 cadres sont DÉCOUPÉS des planches (`docs/maquettes/assets/marque-pages/dessins/`,
    LISEZ-MOI + CONTROLE.jpg) ; module partagé `tools/maquettes/mp_apercu.py` (photos, zones, dessins, CSS, JS `mqApercu`).
    (L'aperçu montrait le bois caramel quelle que soit la couleur : corrigé en v10, voir plus bas.) Vérifié 390 / 1280 : 0 erreur, 0 débordement.
  · **Modèle 2 v4 (24/10, même demande)** : https://claude.ai/artifact/CKqzt46EGgVntsypefi1Tv — texte seulement (règle du 23/10
    gardée) : face « Au-dessus de la fenêtre, sur une ligne » / « À côté de la fenêtre, à la verticale », **verso « En haut » /
    « Au milieu (vertical) »** (nouveau menu « Place au verso »), aperçu face + dos (dos = photo de la face retournée, bois nu
    reconstitué sous la fenêtre : `zones/m2-dos-apercu.jpg`), places et aperçu par marque-page dans le coffret (plus de place
    commune).
  · **v6 modèle 1 + v5 modèle 2 (24/10 soir, gérant, capture du cadre 92 + « Niro » : « c'est pas adapté la taille, il est trop petit,
    on voit pas… et pour la maquette 2, mettre l'option pour graver des logos etc. au dos, comme pour le 1, il y a de la place »)** :
    · **texte dans un cadre** : il était réduit à ~4 px (le `<span>` était étiré à toute la largeur de la boîte, donc toujours « trop
      large » pour l'ajustement) → centré par `transform`, taille = 50 % de la hauteur AFFICHÉE du cadre (`mp_apercu.py`) : « Niro »
      sort à 35 px dans le cartouche 92 (aperçu 460), lisible ;
    · **modèle 2 : dessin / cadre / photo AU VERSO (+4 €)**, menu « Dessin ou photo gravé au verso » (Sans / Avec un dessin ou un cadre /
      Avec ma photo) + les 14 planches du gobelet (même parcours, `NUMS_OK` 1–74, 88–94, 96–103) + place « En haut (petit) / Au milieu
      (grand) » ; le texte du verso prend l'autre place (chips et options grisées, bascule automatique), avec un cadre il s'écrit dedans
      (le menu de place du texte disparaît) ; coffret : menu Sans / dessin / photo + n° + place par marque-page, aperçu avec le dessin au
      dos (`mp_apercu.config(2)` charge maintenant les découpes). **La FACE reste texte seul** (23/10). Vérifié 390 / 1280 : 0 erreur,
      0 débordement, seul + « Léa » + dessin 12 = 20,90 € · coffret de 2 + « Paul » + dessin 7 = 40,70 €.
  · **v7 modèle 1 + v6 modèle 2 (24/10 soir, gérant : « centre bien le nom pour qu'il soit au milieu dans le dessin »)** : le texte
    d'un cadre est posé à un endroit LU SUR CHAQUE DESSIN (`POSE` dans `mp_apercu.py`, + centre du vide calculé pour les cartouches
    92–94) : rubans 88–91 = sur la bande · cartouches = au milieu du vide · ornements à un filet 96 / 98 = SOUS le filet, 97 / 99 =
    AU-DESSUS (le dessin se serre pour laisser la place) · deux filets 100 / 101 = entre les deux · volutes 102 / 103 = au centre ;
    et le centrage se fait sur l'ENCRE des lettres (mesure canvas : une boîte de texte garde de la place pour les jambages, donc un
    prénom sans jambage paraissait décalé). Vérifié sur les 15 cadres, en haut et au milieu : écart centre du texte / centre du
    cadre ≤ 1 px hors décalage voulu, 0 erreur.
  · ⛔ **v8 modèle 1 + v7 modèle 2 (24/10 soir, gérant, planches à l'appui : « 102 et 103, c'est une image, pas deux ; pareil 96 et 97,
    98 et 99 ; vérifie partout, corrige »)** : les ornements à DEUX filets sont UN cadre (le texte s'écrit entre les filets). Numéros
    gardés pour ne rien décaler ailleurs : **96 (= ex 96 + 97), 98 (= ex 98 + 99), 100, 101, 102 (= ex 102 + 103) ; 97, 99 et 103
    n'existent plus** (comme le 95 n'est pas retenu). Corrigé : découpes `dessins/096, 098, 102.png` (unions, 097 / 099 / 103 supprimés,
    86 fichiers, `marque-pages-decoupe-dessins.py` MANUAL 14 / 15), planches rebadgées (`docs/planches/cadres_96-101.png`,
    `cadres_102.png` ; badges 97 / 99 / 103 effacés), `mp_apercu.POSE` (texte dans la bande vide entre les filets), `NUMS_OK` partagé dans
    `mp_apercu.py`, les deux générateurs marque-pages, la maquette du **gobelet** (`gobelet-configurateur-final.html` : planches, libellés
    « Filets 96, 98, 100, 101 » / « Volute 102 », numéros 97 et 99 refusés ; `parcours-gobelet.py` + `gobelet-parcours-guide.html`
    régénéré, RETIRÉ du suivi git le 24/10 : il se régénère). **Le site n'a pas ces cadres** (le gobelet en ligne, masqué, n'a que les
    anciens dessins) : rien à corriger côté site. Vérifié : 97 / 99 / 103 refusés sur la fiche et dans le coffret, 96 / 98 / 100 / 102
    texte entre les filets, 0 erreur.
  · **v10 modèle 1 + v9 modèle 2 (24/10 soir, gérant : « le visuel doit correspondre à la couleur que le client choisit… quand ils
    choisissent quatre, personnaliser les quatre un par un sans que ça descende trop bas sur le portable, ou la même chose… l'aperçu
    comme pour le carnet, sur le côté »)** :
    · **la couleur choisie** : chaque photo fournisseur est REDRESSÉE (`tools/maquettes/marque-pages-redresse.py`, coins figés par
      photo → `assets/marque-pages/zones/faces/m1-<bois>.jpg`, `m2-<bois>.jpg` + `-dos.jpg` reconstitué ; le cadrage diffère d'une
      photo à l'autre) ; `mp_apercu.COULEURS` relie les titres des couleurs aux photos, `mqApercu(host, items, h, couleur)` ;
    · **l'aperçu dans la grande photo** (comme le carnet) : dès qu'il y a une gravure, la galerie montre face + dos de la couleur
      choisie (`#mq-galap`), vignette « Votre aperçu » dans la rangée ; plus de bloc « Votre aperçu » sous les champs ;
    · **coffret pas à pas** (recherche : sur téléphone, 4 fiches empilées descendent trop bas ; Baymard déconseille onglets /
      accordéons qui cachent ce qui est saisi → un pas-à-pas avec les pastilles de chaque pièce et le récapitulatif visible) :
      pastilles 1–4 (photo de la couleur, coche quand gravé), UNE carte à la fois, ‹ Précédent / Suivant › / Terminer ✓, et la case
      **« La même gravure sur les N marque-pages (chacun garde sa couleur) »** : la gravure du n° 1 se recopie sur les autres (cartes
      verrouillées, couleur toujours libre) ; `window.mqStepper` dans `mp_apercu.py`. Vérifié 390 / 1280 : 0 erreur, 0 débordement,
      photo = couleur choisie sur la page et dans le coffret, coffret de 4 + « Paul » partout = 59,50 € (modèle 1) / 75,50 € (modèle 2).
  · **v11 modèle 1 + v10 modèle 2 (24/10 soir, captures du coffret : « pour voir les planches il faut que ce soit différent, le client ne
    voit pas qu'il y a des choix ; simple, bien expliqué ; la photo, il faut que ce soit centré »)** : dans le coffret, plus de bouton
    « Voir les planches » ni de case numéro à part : « Avec un dessin » affiche LES PLANCHES dans la carte (une seule grille partagée,
    déplacée dans la carte du marque-page en cours, `mqPlanches(...).set(n)`), avec une phrase d'explication, le numéro et « Changer
    de dessin » ; « Avec ma photo » affiche « 📷 Choisir ma photo » + une phrase, et la place s'appelle « Photo : … ». Centrage : sur
    le bois nu (modèle 1 face et dos, dos du modèle 2) tout est centré en largeur (`centrer` dans `mp_apercu.config`, les rectangles du
    23/10 gardent leur hauteur) ; la photo n'est plus tournée (portrait, au milieu, droite). La face du modèle 2 garde ses places.
    Vérifié 390 : grille dans la carte, n° 12 → aperçu, retour sur la carte = numéro retrouvé, photo centrée (x = 0,50), 0 erreur.
  · **v12 modèle 1 + v11 modèle 2 (24/10 soir, capture du coffret, dessin 12 minuscule : « c'est trop petit là, faut que ça soit plus
    grand en longueur, et s'il veut ajouter à l'avant et au dos, au-dessus et en bas, devant ou dos, il faut qu'ils aient le choix »)** :
    · **QUATRE EMPLACEMENTS par marque-page**, chacun avec son menu : Face · en haut, Face · au milieu, Dos · en haut, Dos · au milieu =
      Rien / Texte (+3 €) / Dessin ou cadre (+4 €, + 3 € si un texte s'écrit dans le cadre) / Ma photo (+4 €). Un seul ou plusieurs,
      au choix. Plus de « place du dessin » ni de « place du texte » : la place EST l'emplacement. Modèle 2 : les deux emplacements de la
      FACE = texte seulement (23/10), le dos = tout. Éditeur partagé `mp_apercu.mqEditeur(host,{v,allow,cg,cgEl,cgWrap,onChange})` (+
      `mqEdVide / mqEdCopie / mqEdPrix / mqEdItems / mqEdResume`), le MÊME sur la fiche (`#mq-ed`) et dans chaque carte du coffret ;
      UNE grille de planches par page (`window.mqGridOwner`), montée dans l'emplacement en cours (« Choisir dans les planches » /
      « Changer de dessin » dans les autres). Les anciens champs `pf-dessin` / `pf-texte` de la capture sont retirés (écriture et
      note gardées).
    · **aperçu du coffret agrandi** : hauteur `min(560, 62 % de l'écran)` (≈ 523 px sur iPhone au lieu de 300 : le marque-page passe de
      59 à 102 px de large) ; la fiche garde l'aperçu dans la grande photo.
    Vérifié 390 / 1280 : 0 erreur, 0 débordement, modèle 1 seul + dessin 12 (face milieu) + « Léa » (dos haut) + cadre 92 « Paul » (dos
    milieu) = 23,90 € · coffret de 2 + « Paul » + dessin 7 = 32,70 €, « même gravure » = 39,70 € · modèle 2 : 27,90 € · 40,70 / 47,70 €.
  · **v13 modèle 1 + v12 modèle 2 (24/10 soir, gérant : « il faut le bouton pour valider à côté des chiffres… s'ils veulent un
    texte au-dessus et un dessin en dessous ou le contraire, il faut qu'ils puissent choisir deux trucs par face »)** : bouton doré
    **« Valider ✓ »** à côté du numéro du dessin (grisé tant que le numéro n'est pas bon, replie la grille comme la touche Entrée ;
    `grille_planches` + `mqPlanches`, donc aussi dans le carnet à sa prochaine régénération) ; `CSS_PLANCHES` est maintenant inclus
    par les deux générateurs. Deux gravures par face = déjà possible avec les quatre menus (Face · en haut = texte, Face · au
    milieu = dessin, ou l'inverse) : la phrase d'introduction le dit maintenant avec cet exemple. Vérifié 390 : « Léa » en haut +
    dessin 33 au milieu sur la face = 16,90 € (modèle 1), bouton grisé → actif → grille repliée, 0 erreur.
  · **v14 modèle 1 + v13 modèle 2 (24/10 soir, gérant : « tu fais la même chose pour les marque-pages, exemples d'images »)** :
    **images d'exemple dans la galerie** (après les couleurs, étiquette « Exemple », ⛔ jamais son nom) — modèle 1 : Caramel
    « Camille » en haut + rose 12 au milieu · Gris anthracite cadre 92 « Léa » + « 2026 » au dos · Rouge « Paul » + dessin 65,
    papillon 7 au dos · Blond clair « Bonne lecture » à la verticale + « Inès » au dos ; modèle 2 : Blond clair « Camille » +
    rose au dos · Brun roux « Léa » à la verticale + cadre 92 « Paul » au dos · Sable « Mes lectures » + « 2026 » et dessin 65 au
    dos. Rendues par `node tools/maquettes/marque-pages-exemples.mjs 1|2` (`window.mqDemo`, face + dos dans la grande photo, ×2)
    → `docs/maquettes/assets/marque-pages/exemples/m1|m2/ex*.jpg` (commitées) ; ordre générateur → script → générateur. Au
    passage : les vignettes des boîtes portent `.mq-thbox[data-n]` (plus d'index fixe dans la galerie), et `mqApercu` RÉAJUSTE la
    taille des textes quand la police arrive après la mesure (« Camille » sortait coupé). Vérifié 390 / 1280 : 17 / 12 vignettes,
    exemple = photo fixe, boîte du coffret retrouvée, 0 erreur.
    · **v15 / v14 (+ carnet v6) — « enlève la rose, remplace par une autre image plus jolie, juste sur les aperçus, pas dans le
      fichier »** : la rose n° 12 reste dans les planches, mais plus aucun exemple ne l'utilise → papillons fleuris n° 8 (modèle 1,
      Caramel), plume aux papillons n° 62 (modèle 2, Blond clair), colibri aux coquelicots n° 64 (carnet, « Carnet de voyage »).
  · ✅ **ENREGISTRÉES TELLES QUELLES LE 24/10/2026 SOIR (« enregistre les maquettes déjà ») : modèle 1 v15 · modèle 2 v14 · carnet v6 ·
    précommande Gestion v2.** C'est CES versions à reproduire au « applique » ; ne plus les modifier sans sa demande. **Ses réponses
    du 24/10 soir aux questions de la précommande** : · places par couleur = la facture Alibaba du 23/10 (modèle 1 : 20 par couleur,
    modèle 2 : 10 par couleur, boîtes 10 / 10 / 10 pour les deux modèles réunis, voir `docs/marque-pages-commande-alibaba-2026-10-12.md`) ;
    · port : un marque-page en BOÎTE CADEAU = un COLIS, au prix de l'option que la cliente choisit (relais, domicile, Express Chronopost
    = le plus cher), c'est-à-dire la règle normale du site, rien de spécial ; **le marque-page seul = LETTRE SUIVIE** (gérant : « c'est pas au grammage, ça sera une lettre suivie, t'as tous les prix ») : grille du site telle quelle, 4,90 € ; · la DATE d'arrivée
    (phrase « Expédition à partir du … ») : il la donnera. Panier mixte précommande + stock : pas tranché (un seul colis à la fin par défaut).
  · ⛔ **DESSIN N° 5 À L'ENVERS (24/10 soir, capture du coffret : « ce dessin il est à l'envers, il faut que tu fasses attention sur les
    dessins »)** : sur la planche du gobelet, le n° 5 est dessiné rose AU PIED, tige qui monte ; la découpe était fidèle à la planche, donc la
    rose sortait en bas du marque-page. `dessins/005.png` tourné de 180° (rose en haut, tige qui retombe ; `RETOURNES={5}` dans
    `marque-pages-decoupe-dessins.py`, CONTROLE.jpg et LISEZ-MOI à jour). Les 85 autres découpes revues une par une : dans le bon sens
    (le n° 6 a sa tige sous la fleur). Règle : **avant de servir un dessin dans un aperçu, le regarder dans le sens où il sera gravé**
    (fleur / animal en haut, tige en dessous) : une planche peut être dessinée autrement. Trois maquettes régénérées et republiées :
    modèle 1 v16 · modèle 2 v15 · carnet v7 (exemples inchangés : aucun n'utilise le n° 5). Vérifié 390 / 1280 : 0 erreur, 0 débordement.
  · ✅ **PHOTOS DE PERSONNES GRAVÉES DANS LES EXEMPLES (24/10 soir, gérant : « des photos comme des personnes gravées pour que [le client]
    comprenne qu'on peut graver des photos aussi… modèle 1 où tu veux, modèle 2 que en haut [de la face] et au dos en haut ou en bas…
    montre-moi avant » → « Parfait, tu peux mettre dans les images, la même chose pour le carnet aussi »)** : modèle 1 v17 · modèle 2 v16 ·
    carnet v8. **Règle du modèle 2 changée : la FACE accepte la photo EN HAUT (au-dessus de la fenêtre, +4 €)**, le bas de la face reste
    texte seul, le dos = tout (`ALLOW` = `function(s,z)` dans `marque-pages-fenetre.py`, textes de la fiche et bandeau à jour) ; modèle 1 :
    photo partout (déjà le cas). **Portraits d'exemple** = recadrages des photos de cristaux du site (`docs/maquettes/assets/marque-pages/
    exemples/portraits/enfant-chien, couple, femme, femme-visage.jpg` ; les photos de puzzle refusées : traits de découpe visibles) — jamais
    une photo d'une vraie cliente. **3 exemples photo de plus par marque-page** (m1 : Caramel « Camille » + enfant au chien face·bas · Gris
    sable « Paul » + couple dos·bas · Cuivré portrait face·haut + « Pour Mamie » + femme dos·bas ; m2 : Blond clair portrait face·haut +
    « Léa » dos · Brun roux « Camille » + enfant dos·bas · Sable « 2026 » + couple dos·bas) et **2 pour le carnet** (marron photo enfant au
    milieu + « Camille / 2026 » · noir « Nos souvenirs » + couple + « Léa & Paul », kind `logo` = « Mon logo ou mon propre dessin »).
    Scripts `marque-pages-exemples.mjs` / `carnet-a5-exemples.mjs` (photos lues en data URL), item `{kind:'photo', src, side, zone}` de
    `mqDemo`. Au passage (e41d2b7a) : la photo de l'aperçu prend toute la largeur de la zone, plus de rectangle clair. Vérifié 390 / 1280 :
    0 erreur JS, 0 débordement, 20 / 15 / 12 vignettes, exemple cliqué = photo fixe, modèle 2 face·haut = texte ou photo (17,90 €),
    face·bas = texte seul.
  · ✅ **TOUTES LES MAQUETTES ENREGISTRÉES TELLES QUELLES LE 24/10/2026 SOIR (« On enregistre toutes les maquettes maintenant ») :
    marque-pages modèle 1 v17 · modèle 2 v16 (photo en haut de la face) · modèle 3 métal v4 · carnet A5 v9 · précommande Gestion v2.**
    C'est CES versions à reproduire au « applique » ; ne plus les modifier sans sa demande. Même soir : **vidéo 30** (teaser « bientôt »
    des TROIS modèles, métal compris, exemples photo) → registre `docs/videos/REGISTRE-VIDEOS.md`.
- ✅ **27/10/2026 — MARQUE-PAGES REÇUS, PLUS DE PRÉCOMMANDE (gérant : « y a plus de précommande… parce que j'ai reçu les articles »)** :
  les trois modèles se vendront comme des produits normaux, avec du stock. **Quantités reçues, données par le gérant le 27/10 :
  modèle 1 (bois, pompon) 20 par couleur (6 couleurs = 120) · modèle 2 (ajouré, fenêtre) 10 par couleur (4 = 40) · métal 5 par tableau
  (8 = 40) · boîtes cadeau 10 de 1 place, 10 de 2, 10 de 4.** Les boîtes sont DÉJÀ dans Gestion → Matériel & emballages (27/10,
  « Boîte cadeau marque-page · 1 / 2 / 4 places », stock 10, coût 1,07 / 1,43 / 2,14 €, sans photo) ; les marque-pages n'ont pas encore de
  fiche sur le site, leur stock se saisira à la création des fiches. Au « applique » :
  PAS de badge / encadré « Précommande », PAS de bouton « Précommander », PAS de catégorie Précommandes pour eux. La maquette Gestion
  des précommandes (https://claude.ai/artifact/BBriuNsXydfiCN62JgsxUw) est GARDÉE pour d'autres produits plus tard (« tu peux laisser
  la page… pour d'autres produits ») : rien construit. Les 3 maquettes marque-pages portent encore l'encadré précommande : ne pas les
  modifier sans sa demande, l'enlever à la construction.
- **Modèle 2 « ajouré, oiseau et magnolia »** : https://claude.ai/artifact/CKqzt46EGgVntsypefi1Tv (v3, 23/10 : face gravable, TEXTE seulement) · 4 couleurs · **13,90 €** · texte sur la face **+3 €** (en haut / en bas à la verticale, jamais de dessin : le recto est déjà décoré) · texte au verso **+3 €** · mêmes boîtes.
- **Modèle 3 « métal, peintures célèbres »** : https://claude.ai/artifact/VaSkxKqaBF6oeRDpQwKcji (v4) · 8 tableaux · **15,90 €**, Papillon en coffret **19,90 €** ·
  **SANS gravure** · mêmes boîtes · fenêtre du coffret = choix des tableaux seulement.
- Générateurs : `tools/maquettes/marque-pages.py`, `marque-pages-fenetre.py`, `marque-pages-metal.py` (captures `scratchpad/mp-bm/cap1b / cap2b / cap3.html`,
  à refaire si le scratchpad disparaît : fiche ajoutée EN LOCAL à `products.js` + `productInfo.js`, build, `next start -p 3140`, curl, `git checkout`).
  Les anciens artifacts SVdzg13dw99fmeg1DSaYUa (modèle 1, dessin 2 €) et NvwXjxdShBw6a3sz5pdgkW (modèle 2, texte 2 €) sont PÉRIMÉS.
- C'est CETTE version de chaque maquette à reproduire à l'identique le jour de l'« applique » ; ne pas les modifier sans sa demande (règle du 23/07).
  Coûts rendus et marges : `docs/marque-pages-commande-alibaba-2026-10-12.md`. Précommande : mécanisme encore à construire (maquette Gestion
  https://claude.ai/artifact/BBriuNsXydfiCN62JgsxUw). Questions ouvertes : formats du Papillon (déjà en coffret), photos atelier, une seule famille de boîtes.

## 📍 OÙ GRAVER SUR LES MARQUE-PAGES — ZONES DONNÉES PAR LE GÉRANT LE 23/10/2026 (« il faut que je te montre où graver »)
- Outil à dessin https://claude.ai/artifact/6gNFwNMq5fsE4efqPoS6P6 (photos redressées, rouge = dessin, bleu = nom, « Copier le code »
  → `ZONES-MP {…}`). Résultat dans `docs/maquettes/assets/marque-pages/zones/` (`zones-gravure.json`, `zones-controle.jpg`, `ZONES-GRAVURE.md`).
- **Règle** : chaque face a 2 emplacements, **HAUT** (sous le trou) et **BAS** ; chacun reçoit le nom OU le dessin. Nom en haut =
  horizontal ; **nom en bas = à la VERTICALE** (« de bas en haut ou de haut en bas, pareil »). Dessin en haut = petit, en bas = grand.
  Modèle 1 : face = dos. Modèle 2 : haut = bande au-dessus de la fenêtre ajourée, bas = bande à gauche de la branche ; dos = comme le
  modèle 1. Modèle 3 : rien. ⚠️ Il a marqué des zones sur la FACE du modèle 2 alors que la maquette ne vend que le texte au verso :
  → ✅ **« Oui la face se grave aussi, ajoute sur la maquette » puis « pour ça y a pas de dessin, on peut faire que du texte, il y a déjà un
  dessin » (23/10)** : maquette du modèle 2 refaite (artifact CKqzt46EGgVntsypefi1Tv v3) : bloc « Sur la face » = texte (+3 €) + « Place sur la
  face » (en haut sur une ligne, au-dessus de la fenêtre / en bas à la verticale, à gauche de la branche) ; puis « Au verso » (+3 €, inchangé).
  ⛔ AUCUN dessin ni photo sur le modèle 2 (le recto est déjà décoré) — la v2 qui en avait a été remplacée. Fenêtre du coffret : par marque-page,
  couleur + texte face + texte verso ; place et écriture communes. Ex. seul + « Léa » + verso = 19,90 € · coffret de 4 + « Léa » + « Paul » au
  verso = 69,50 €. Les zones « dessin » qu'il avait marquées sur la face du modèle 2 ne servent donc qu'au texte.
- Au « applique » : `engrave.box` de la fiche + consignes atelier (« Nom : en bas, à la verticale »…) à partir de ce fichier.

## 🔖 MARQUE-PAGES — MODÈLE 3 « MÉTAL, PEINTURES CÉLÈBRES » — MAQUETTE DU 23/10/2026 (en attente de son avis, RIEN en ligne)
- Gérant : PDF fournisseur (37 modèles métal doré émaillé, Van Gogh / Monet) → commande de **8 tableaux × 5 pièces** (n° 1, 2, 9, 10, 11,
  14, 22, 24 ; n° 22 = papillon livré dans son coffret, 1,20 $ ; les autres 0,80 $). Suivi fournisseur `GFFR26293177616129`. Photos extraites
  du PDF : `docs/maquettes/assets/marque-pages-metal/` (README = descriptions). « Fais une troisième maquette, comme les autres » (pas d'intégration
  aux maquettes 1 et 2).
- **Artifact** https://claude.ai/artifact/VaSkxKqaBF6oeRDpQwKcji · générateur `tools/maquettes/marque-pages-metal.py <capture>` (dérivé de
  `marque-pages-fenetre.py` ; capture = fiche ajoutée EN LOCAL à `products.js` + `productInfo.js`, `next build`, `next start -p 3140`, curl, puis
  `git checkout` — le site n'a pas été touché). Même parcours que le modèle 2 : 8 modèles en pastilles photo, formats seul / boîte 4,90 / coffret
  de 2 (5,90) / coffret de 4 (7,90), fenêtre « Voir et personnaliser mon coffret » (tableau + texte au verso +2 € par marque-page), encadré
  précommande « cinq exemplaires par tableau ». **Prix proposés par moi (marché : occasion 4-9 € sur Vinted, neuf musée/Etsy ≈ 8-13 €) :
  8,90 € le marque-page, Papillon en coffret 12,90 €** — à valider. Vérifié Chromium 390 / 1280 : 0 débordement, 0 erreur JS, coffret de 4 =
  43,50 €, + texte « Léa » + papillon = 49,50 €.
- ⚠️ Les générateurs des modèles 1 et 2 et leurs photos n'étaient PAS sur la branche du site (restés sur `claude/reprise-projet-dfumwy`) :
  récupérés depuis `9e439653` et commités ici le 23/10. ⛔ Les `.html` / `.fragment.html` des maquettes ne se commitent toujours pas (poids).
- ✅ **23/10, réponses du gérant** : « sur le métal je peux pas graver, y a pas de place » → **modèle 3 SANS gravure** (bloc texte au verso retiré, la fenêtre
  du coffret ne sert qu'à choisir les tableaux, artifact v2). Et **modèle 1 (bois, pompon doré) : dessin ou photo +4 €, texte +3 €** (avant 2 € / 2 € ; texte passé à 3 € sur son « oui » du 23/10). « C'est dessin ou photo ? » → les DEUX, même prix : menu « Dessin ou photo gravé (+4 €) » = Sans / Avec un dessin / Avec ma photo (bloc « Choisir une photo », gravée en noir et blanc) ; dans la fenêtre du coffret, un menu Sans / dessin / photo par marque-page (artifact v3) →
  nouvel artifact https://claude.ai/artifact/SS39rAgHXq7yuJpD1vNctu (l'ancien SVdzg13dw99fmeg1DSaYUa n'était pas republiable d'ici sans relire 3 Mo ;
  il reste en v9 avec dessin +2 €). Le modèle 2 (13,90 €, texte +2 €) n'a pas bougé. Capture du modèle 1 repointée sur les CSS du build courant
  (`scratchpad/mp-bm/cap1b.html`) : les hachages CSS de la capture du 12/10 n'existent plus dans `.next`.
- **Coûts rendus (reçu Alibaba du 23/10, 315,41 € payés, × 1,574 port + frais)** : modèle 1 **1,15 €**, modèle 2 **2,14 €**, métal **1,15 €**, Papillon
  **1,72 €**, boîtes 1,07 / 1,43 / 2,14 € → `docs/marque-pages-commande-alibaba-2026-10-12.md` (restauré sur cette branche). À mettre dans `VARIANT_COSTS` à l'« applique ».
- ✅ 23/10, « le métal, c'est plus cher, regarde le marché » → 12,90 € puis, « la 3 est plus chère que les deux autres parce que c'est en métal » (ordre voulu : modèle 1 9,90 < modèle 2 13,90 <
  modèle 3) → **15,90 € le marque-page, Papillon en coffret 19,90 €** (artifact v4). Marché : unité 5,95 € eBay · 8,99 € La Romancière ·
  18 € Passion Estampes (laiton massif) · Etsy 3,5–11 $ · lots Amazon 7–11 €. Marges : 14,75 € / 18,18 €.
- Questions au gérant : prix 15,90 / 19,90 à confirmer ; le Papillon (déjà en coffret) doit-il avoir les formats boîte / coffret ? ; photos atelier à
  refaire (fond vert fournisseur) ; texte = 3 € sur les modèles 1 ET 2 (23/10 : « il faut que ce soit logique, le dos aussi »). Modèle 2 republié en nouvel artifact https://claude.ai/artifact/CKqzt46EGgVntsypefi1Tv ; l'ancien NvwXjxdShBw6a3sz5pdgkW reste en v6 à +2 €.

## 🔖 MAQUETTE « MARQUE-PAGES EN BOIS » — PRÉCOMMANDE, SÉRIE LIMITÉE — 11/10/2026 (en attente de son avis, RIEN en ligne)
> Gérant : nouveaux produits dont le stock n'est PAS encore arrivé (« je vais commander ») → vendus en précommande / série limitée ;
> marque-pages en bois, plusieurs modèles donnés un par un, personnalisables avec des dessins qu'il donnera plus tard. 1er modèle =
> 6 bois avec pompon doré (photos Alibaba).
- **Artifact** https://claude.ai/artifact/SVdzg13dw99fmeg1DSaYUa · `docs/maquettes/marque-pages.html` (+ `.fragment.html`, non commité),
  générateur `tools/maquettes/marque-pages.py <capture /produit/marque-pages-bois>`, photos `docs/maquettes/assets/marque-pages/`
  (9 : 6 bois + groupe + 2 ambiances, carrées 1100 px). Méthode = celle du puzzle photo (fiche ajoutée à `products.js` EN LOCAL,
  capturée, puis `git checkout`) : le site n'est pas touché.
- **COULEURS, PAS ESSENCES DE BOIS (gérant, 11/10 soir : « c'est pas plutôt choisir la couleur ? regarde sur Internet, il faut que ce soit correct »)** :
  les noms du fournisseur (Nanmu, Buis, Santal rouge, Palissandre de Birmanie, Ébène, Suanzhi) ne sont PAS fiables : l'« ébène » de la photo est
  gris (le vrai est noir), le « suanzhi » beige-gris (le vrai est brun-rouge), le « santal rouge » vrai a un veinage noir et rouge sombre → les
  photos sont probablement teintées. **La fiche vend 6 COULEURS : Caramel (ex « nanmu »), Blond clair (« buis »), Rouge (« santal rouge »),
  Cuivré (« palissandre »), Gris anthracite (« ébène »), Gris sable (« suanzhi »).** ⛔ Ne JAMAIS écrire un nom d'essence sur la fiche, le
  panier ou les e-mails tant que le fournisseur n'a pas confirmé par écrit l'essence réelle de chaque teinte. ⚠️ Risque réglementaire à
  vérifier AVANT de commander : tous les *Dalbergia* (palissandres, « suanzhi » = bois de rose chinois) et le *Pterocarpus santalinus* (santal rouge)
  sont en annexe II CITES (Dalbergia depuis 2017, santal rouge depuis 1994) ; un permis d'importation CITES peut être exigé à l'entrée dans l'UE
  (pas de certificat pour vendre ensuite à l'intérieur de l'UE ; sources indirectes, texte officiel UE non lu : règlement (CE) n° 338/97 annexe B).
  Demander au fournisseur l'essence exacte + s'il fournit les documents CITES. Sinon : choisir des bois sans risque (hêtre, bouleau, noyer, érable).
- **v5 (11/10 soir, gérant : « les boîtes c'est pas le même prix : 4,90 € pour une boîte seule, tu calcules à partir de là, plus cher pour 2, encore plus pour 4 »)** :
  **boîte cadeau bleu nuit : 4,90 € (1 marque-page) · 5,90 € (2) · 7,90 € (4)** — le 4,90 € est le prix qu'il donne pour la boîte d'un ; 5,90 et 7,90
  sont MES calculs (+1 € la 2ᵉ place, +2 € de plus pour la grande boîte), à valider, coût réel des boîtes toujours inconnu. **Totaux sans gravure :
  seul 9,90 · en boîte 14,80 · coffret de 2 = 25,70 · coffret de 4 = 47,50** ; gravure +2 € dessin / +2 € texte PAR marque-page (coffret de 4 avec
  les deux = 63,50 €). Trois boîtes distinctes (1, 2, 4) : sa photo de la boîte « 1 » n'existe pas encore (la maquette montre la boîte de 2 à la place) →
  lui demander la photo. ⚠️ **PORT** : une boîte rigide dépasse 3 cm → règle du site « bijou en boîte = petit colis » (6,90 € à domicile) et non lettre
  suivie 4,90 € ; le seul marque-page reste en lettre. À trancher à la construction (le port dépend alors du format choisi, pas seulement du produit).
  Marché relevé sur Etsy : marque-page gravé au prénom 9 à 13,50 € (9,00 · 9,80 · koala + prénom 13,50 · lot de 3 à 14,90 · photo 22,90).
- **v6 (11/10 soir, gérant : « les photos de la boîte, tu les mets aussi ici… et les photos des marque-pages correspondants à côté des couleurs »)** :
  chaque carte de FORMAT montre la PHOTO de sa boîte (seul = marque-page, 1 et 2 = boîte longue à 2 élastiques, 4 = boîte à 4 emplacements ; la
  boîte à 8 emplacements n'est pas utilisée) et, dans un coffret, chaque marque-page choisit sa couleur avec des pastilles PHOTO (la photo du
  marque-page + le nom de la couleur), plus de menu déroulant. ⚠️ Correspondance boîte ↔ nombre de marque-pages = mon hypothèse (1 et 2 → même
  photo de boîte longue) : à confirmer, car il dit que les boîtes d'un et de deux n'ont pas le même prix. Règle générale : **un choix visuel
  (couleur, boîte, modèle) s'affiche toujours avec sa photo, jamais en texte seul ni en menu déroulant.**
- **v7 (11/10 soir, gérant : « quand le client choisit une couleur, ça doit changer… 4 rangées de couleurs, ça fait trop chargé, cherche une autre idée »)** :
  recherche faite (modèle « bundle builder » : Glossier, apps Shopify Kefi / BOGOS : une couleur par produit OU une seule couleur pour tout le lot ;
  pastilles photo plutôt que menus). **Retenu** : l'ordre devient ① FORMAT (cartes avec photo de la boîte) ② COULEUR (UNE seule rangée de pastilles photo,
  qui s'applique à tous les marque-pages du coffret) ③ si coffret : case « Une couleur différente pour chaque marque-page » → N cases (1 par marque-page)
  qui se remplissent en touchant les couleurs de la rangée du dessus (toucher une case la vide) ; bouton « Précommander » grisé tant qu'il manque une
  couleur. La carte « Seul » change de photo avec la couleur choisie (et la grande photo de la galerie aussi). Plus aucune rangée de couleurs répétée.
- **11/10 soir — v7 REFUSÉE (« c'est pas bon du tout, les mots couleurs c'est mal placé, trop en bas, c'était mieux avant »)** : la couleur doit rester
  TOUT EN HAUT, avant le format (ordre des v1 à v5). Il demande PLUSIEURS IDÉES à choisir. Page de comparaison `docs/maquettes/marque-pages-idees.html`
  (générateur `tools/maquettes/marque-pages-idees.py`, réutilise le CSS de `marque-pages.html`, `.fragment.html` non commité) : **A** une couleur pour tout le
  coffret (pour mélanger : 2ᵉ coffret) · **B** + / − sur chaque couleur, jusqu'à 4, la boîte s'adapte (1 → 4,90 · 2 → 5,90 · 3 ou 4 → 7,90) ·
  **C** fenêtre « Composer mon coffret » (cases + une rangée de couleurs, récap en photos sur la page) · **D** assortiment composé par l'atelier ou une
  seule couleur. En attente de SON choix ; la maquette de la fiche (`marque-pages.html`, v7) n'est PAS modifiée tant qu'il n'a pas choisi
  (il faudra alors remettre la couleur avant le format).
- **11/10 soir — A et D REFUSÉES (« si le client veut plusieurs couleurs différentes, comment il fait ? réfléchis »)** : l'angle mort = un client qui prend
  plusieurs couleurs veut aussi, souvent, un TEXTE DIFFÉRENT sur chacune (prénoms) ; A et D (une couleur pour tout le coffret) et même B (+/−, gravure unique)
  ne le permettent pas. **Idée E ajoutée à la page de comparaison (même artifact)** : UN marque-page à la fois (couleur en haut, puis texte +2 € / dessin +2 €,
  « Ajouter au panier »), chaque marque-page est une ligne du panier avec SA couleur et SA gravure ; la BOÎTE CADEAU est proposée dans le panier et s'adapte
  au nombre de marque-pages (1 → 4,90 · 2 → 5,90 · 3 ou 4 → 7,90 · au-delà plusieurs boîtes : 5 = 4+1 → 12,80 · 6 = 4+2 → 13,80 · 8 = 4+4 → 15,80). Avantage
  technique : réutilise le panier actuel (une ligne = un jeu de réglages), pas de nouveau mécanisme « chacun différent » ; la boîte demande une petite logique
  de panier (produit « Boîte cadeau » ajouté selon le nombre de marque-pages). Recommandation faite : E (ou C si on veut tout régler sur la fiche). Attente de son choix.
- **11/10 soir — IDÉE C CHOISIE (« C ») ET APPLIQUÉE À LA MAQUETTE DE LA FICHE (v8, artifact https://claude.ai/artifact/SVdzg13dw99fmeg1DSaYUa)** :
  ordre = ① COULEUR (tout en haut, une rangée de pastilles photo) ② FORMAT (cartes avec photo de la boîte) ③ gravure (texte +2 €, dessin +2 €) pour « Seul » et
  « En boîte cadeau » (1 marque-page). **Coffret de 2 ou 4** : la gravure de la page disparaît (note explicative) et un récapitulatif en photos + bouton
  « Composer mon coffret » ouvrent une FENÊTRE (feuille du bas) : pour CHAQUE marque-page, sa couleur (6 pastilles photo), SON texte (+2 €), SON dessin (+2 €) ;
  l'écriture est la même pour tout le coffret ; total du coffret en direct ; « Valider mon coffret ». Par défaut tous les marque-pages ont la couleur choisie en
  haut (changer la couleur du haut met à jour ceux qu'il n'a pas touchés) → le coffret est complet sans rien faire, la fenêtre sert à personnaliser. Ça règle
  le cas « plusieurs couleurs ET plusieurs prénoms » sans nouveau panier. Totaux vérifiés : coffret de 2 rouge « Léa » (+dessin) + gris « Paul » = 31,70 €.
  À la construction : la fenêtre écrit un réglage PAR marque-page dans le panier (réutiliser le bloc « Les N identiques / Chacun différent » des verres :
  `perGlass`), la fiche atelier doit lister chaque marque-page (couleur + texte + dessin). En attente de son avis sur la maquette avant tout « applique ».
- (v3, remplacée) boîte +3 € (1 et 2) / +4 € (4) : le gérant a dit que 1 et 2 n'ont pas le même prix.
- (v2, remplacée) seul 6,90 €, dessin +3 €, texte +3 € : jugé trop bas par le gérant le 11/10.
  Dessin = grille numérotée (12 cases « dessin à venir » dans la maquette, à remplacer par SES dessins). Port : lettre suivie
  (`letter:true`, `weight: 40`, 4,90 € jusqu'à 100 g) ; un coffret de 4 reste sous 100 g à vérifier (boîte + 4 pièces).
  Coût Alibaba ≈ 0,63 € (0,47 € dès 100, 0,43 € dès 1000) + port d'import (4,66 € pour 1 pièce).
  À la construction : le dessin = `flatExtras` (`dessin: oui`) + `stylepicker` numéroté (`styleImages`), le texte = `textKeys`.
- **Précommande** : badge « Précommande » + encadré doré sous le titre : « Les marque-pages sont en cours d'approvisionnement. Votre
  commande est enregistrée dès maintenant, puis gravée à la réception du bois. Quantités limitées. » ; bouton « Précommander » dans la
  maquette. ⛔ AUCUNE date, aucun « sous X semaines », pas de nom de fournisseur. Le mécanisme « Précommander » n'existe PAS dans le site
  (bouton = « Ajouter au panier », le stock non suivi = illimité) → à construire si validé (voir docs/AMELIORATIONS.md).
- **Pas de dimensions** sur la fiche (inconnues : Alibaba dit « norme ») → à mesurer à la réception. **Dessins** : emplacement non prévu
  tant qu'il ne les a pas donnés (parcours numéroté comme les verres ensuite). Aperçu du texte sur la photo : NON fait (photos en
  diagonale, bois non vierge « de face »).
- **Question ouverte** : sa phrase sur « des boîtes » avec les marque-pages (boîte cadeau ? coffret ?) était illisible.

## 🔖 MARQUE-PAGES — MODÈLE 2 « AJOURÉ, OISEAU ET MAGNOLIA » — MAQUETTE DU 11/10/2026 (RIEN en ligne)
> Gérant : 4 photos (coffret de 4 couleurs + 3 marque-pages seuls) : « il me manquait une couleur, j'ai pas la photo, mais tu dois mettre les quatre couleurs
> comme ça dans le coffret ».
- **Artifact** à lire dans l'historique de la session ; fichiers : `docs/maquettes/marque-pages-fenetre.html` (+ `.fragment.html` non commité), générateur
  `tools/maquettes/marque-pages-fenetre.py <capture /produit/marque-pages-fenetre-oiseau>` (dérivé de `marque-pages.py`), photos
  `docs/maquettes/assets/marque-pages-fenetre/` (blond, roux, noir, groupe = ses photos ; **sable = RECADRÉE du coffret** : marque-page redressé, voisins masqués,
  posé sur le fond bleu du plateau → à remplacer par la vraie photo seule quand il l'aura).
- **Le produit** (d'après les photos, rien d'autre n'est connu) : demi-lune ajourée (croisillons de fenêtre), oiseau bleu sur branche de magnolia IMPRIMÉ en couleurs,
  cordon brun à deux perles de verre. **4 couleurs** : Blond clair · Brun roux · Sable · Brun foncé (jamais de nom d'essence, cf. règle des couleurs du modèle 1).
- **Formats (v2, 11/10 soir, gérant : « c'est comme pour l'autre : seul, par deux, par quatre, à l'unité… sinon tu fais deux maquettes séparées »)** : MÊMES formats, mêmes
  prix et mêmes boîtes bleu nuit que le modèle 1 : **Seul 9,90 · en boîte 14,80 · coffret de 2 = 25,70 · coffret de 4 = 47,50** (boîte 4,90 / 5,90 / 7,90 €), même fenêtre
  « Voir et personnaliser mon coffret » (couleur + texte au verso +2 € par marque-page, pas de dessin : recto décoré). Par défaut les marque-pages d'un coffret ont des
  couleurs DIFFÉRENTES dans l'ordre de ses photos (coffret de 4 = les 4 couleurs). **DEUX MAQUETTES SÉPARÉES** (une par modèle, `marque-pages.html` et `marque-pages-fenetre.html`,
  deux fiches) ; l'autre option (une seule fiche avec un choix de modèle en tête, jamais de mélange de modèles dans un coffret) est possible si il la préfère. Le coffret
  du fournisseur (plateau bleu-gris à liseré doré) n'est plus que 7ᵉ photo de la galerie.
  **PROPOSITIONS à valider** : prix 9,90 € comme le modèle 1 (modèle plus élaboré, marché non trouvé : seul repère = set de 4 marque-pages bois à perles 33,83 USD sur Pinkoi) ;
  texte au verso +2 € (verso supposé uni, non vu).
- **Coffret** : celui des photos du fournisseur (plateau bleu-gris au liseré doré, élastiques, boîte kraft à lotus dorés) ≠ les boîtes bleu nuit du modèle 1 → à confirmer
  laquelle il utilisera. Précommande / série limitée identique au modèle 1 (aucune date, aucun fournisseur nommé).
- **Inconnus** : dimensions, essence réelle des bois (CITES si palissandre / santal), poids, ce que donne le verso. En attente de son avis.

## 📦 BOÎTES DES MARQUE-PAGES : LES ÉLASTIQUES LIENT 1, 2 OU 4 MARQUE-PAGES — CORRECTION DU 11/10/2026 (gérant : « il manque la boîte de quatre »)
> J'avais mal lu ses 3 photos de boîtes (je n'utilisais que 2 et j'avais écarté la carrée « 8 emplacements »). **Chaque marque-page est tenu par DEUX élastiques (un en haut, un en bas)
> → le nombre de COLONNES de fentes = le nombre de marque-pages** : boîte LONGUE à 1 colonne = **1 marque-page** · boîte à 2 colonnes (rectangle) = **2 marque-pages** ·
> boîte CARRÉE à 4 colonnes (4 fentes en haut, 4 en bas) = **4 marque-pages**. Photos : `docs/maquettes/assets/marque-pages/boite1.jpg` (1), `boite2.jpg` (2), `boite4.jpg` (4), idem
> dans `marque-pages-fenetre/`. Les deux maquettes utilisent maintenant la bonne boîte sur chaque carte de format et dans la galerie (3 photos de boîtes, plus 2 « 8 emplacements » : supprimée).
> Prix 4,90 / 5,90 / 7,90 € inchangés (à valider). Modèle 2 : la vraie photo de la couleur Sable (marque-page pâle, boîtes kraft à lotus) remplace le recadrage du coffret.

> **12/10/2026 — photos du modèle 2 remplacées (gérant : « remplace les deux autres par cela »)** : `sable.jpg` = marque-page gris-beige sur boîtes kraft à lotus dorés
> (remplace la photo plus jaune posée le 11/10 soir, qui ressemblait en fait au Blond clair) et `noir.jpg` = Brun foncé (nouvelle photo, même décor). Le Blond clair et le Brun roux
> gardent leurs photos. Artifact du modèle 2 republié (même lien). La photo jaune pâle (`42190699`) n'est plus utilisée nulle part.

> **12/10/2026 — PRIX DU MODÈLE 2 : 12,90 € (gérant : « celui-là tu dois mettre un peu plus cher que l'autre, c'est plus travaillé, il y a même un dessin »)** — le modèle 1 reste à 9,90 €.
> Choisi par moi : +3 €, au-dessus du seul repère trouvé (Nature & Découvertes, marque-page bois imprimé simple 10,95 € ; aucun marque-page ajouré + imprimé comparable
> trouvé). **Totaux modèle 2 sans gravure : seul 12,90 · en boîte 17,80 · coffret de 2 = 31,70 · coffret de 4 = 59,50** (boîtes 4,90 / 5,90 / 7,90 € inchangées), texte +2 € par marque-page.
> À valider par lui. Générateur : constante `PU = 12.9` dans `tools/maquettes/marque-pages-fenetre.py` (le « 9,90 » de la capture est remplacé ; attention, le site écrit « 9,90\u00a0€ »
> avec une espace insécable).

> **12/10/2026 — PRIX DU MODÈLE 2 FIXÉ PAR LE GÉRANT : 13,90 €** (il a écrit « mais 14,90 € » puis, aussitôt, « 13,90 € » — c'est 13,90 qui compte ; remplace mon 12,90 ci-dessus). Modèle 1 : 9,90 €.
> **Totaux modèle 2 sans gravure : seul 13,90 · en boîte 18,80 · coffret de 2 = 33,70 · coffret de 4 = 63,50** (boîtes 4,90 / 5,90 / 7,90 € inchangées), texte +2 € par marque-page.
> Constante `PU = 13.9` dans `tools/maquettes/marque-pages-fenetre.py`.

## ✅ LES DEUX MAQUETTES MARQUE-PAGES — ENREGISTRÉES TELLES QUELLES LE 12/10/2026 (« Enregistre les deux maquettes ») — RIEN en ligne
- **Modèle 1 « pompon doré »** : https://claude.ai/artifact/SVdzg13dw99fmeg1DSaYUa (version 9) · `docs/maquettes/marque-pages.html` · générateur `tools/maquettes/marque-pages.py` · 6 couleurs, 9,90 €.
- **Modèle 2 « ajouré, oiseau et magnolia »** : https://claude.ai/artifact/NvwXjxdShBw6a3sz5pdgkW (version 6) · `docs/maquettes/marque-pages-fenetre.html` · générateur `tools/maquettes/marque-pages-fenetre.py` · 4 couleurs, **13,90 €**.
- Comparaison des idées de coffret (A à E) : https://claude.ai/artifact/64dwiXNn66qkXYBSVJxkZf (idée C choisie, voir plus haut). C'est CETTE version de chaque maquette à reproduire le jour de l'« applique », sans la modifier avant.
- ⚠️ **AVANT TOUT PUSH** : les 3 `.html` complets (3 + 3,6 + 1,7 Mo, photos intégrées) ont été commités PLUSIEURS FOIS en local (16 commits d'avance, `.git` = 532 Mo) ; la règle du 10/10 dit « garder le dépôt sous ~440 Mo » (déploiements Firebase en échec au-delà). Vérifier la taille et retirer ces `.html` de l'historique local (ils se régénèrent avec les générateurs + la capture) AVANT de pousser.
- ⛔ **Précommande : RIEN n'existe dans le site** (voir `docs/AMELIORATIONS.md`) ; le gérant a demandé le 12/10 comment ça fonctionne → explication donnée, décisions à prendre (paiement, places limitées, délai annoncé légalement, panier mixte).
