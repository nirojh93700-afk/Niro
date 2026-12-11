# Cristal photo 3D, cristaux déjà gravés, socles

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## 💖 CŒUR EN CRISTAL 10 × 10 × 5 cm SUR DEMANDE — PRIX DU GÉRANT, 02/12/2026
- ✅ 02/12 23 h 13 : Romuald a PAYÉ DEV-1587 → commande **1OW5K3HB** (121,30 € = 114,80 + Mondial Relay 6,50 €, Ressourcerie Labri, Val-de-Reuil) ; il a répondu « oui cela me convient, je viens de confirmer » (alerte ise2fftd8bjx7l1sf09z941u8vc76spbmx6omxbk). Aperçu promis dès la commande validée. 02/12 23 h 25 : mail de remerciement ENVOYÉ par send-client-email (l'alerte /api/reply était « déjà traitée ») : commande bien reçue + « Nous vous enverrons un aperçu de la gravure avant de la réaliser ».
- Pas sur le site ; se vend par devis. Prix donnés par le gérant le 02/12/2026 : **89,90 €** le cœur (il avait d'abord dit 79,90 €, puis « OK » pour 89,90 €), socle LED **+19,90 €** → **109,80 €** avec socle.
- Repère concurrent (capture du gérant, masterpics.fr, Cyber Monday) : cœur Petit 8×6,5×3,5 = 99 € (barré 129), Moyen 10×9×6 = 139 € (barré 199), Large 16×13×8 = 199 € (barré 249) ; arrière-plan +10 €.
- 1er client : Romuald (romualdbotte6@gmail.com), photo de ses deux lapins.
- 02/12 18 h 20 : socle du cœur = **socle LED carré** (photo donnée par le gérant, `/api/img/A3h1I5ueq2bPhkiixgoq`) — ⛔ gérant : « tu dois l'utiliser QUE pour ce devis » : cette photo sert seulement au devis / mail de Romuald, jamais sur le site ni pour un autre client. Nouveau devis complet **DEV-1587** (cœur 89,90 + socle carré 19,90 + texte « Canelle&Caramel » 5 € = 114,80 €, poids du socle mis à 550 g faute de mieux) ; DEV-1582 **annulé** le 02/12 à 18 h 20 (son accord). Réponse envoyée à Romuald le 02/12 à 18 h 21 par /api/reply (photo du socle carré en tête, lien DEV-1587, sans prix ; il choisit sa livraison sur la page). L'alerte en double (même message, jeton 59io7e…) reste ouverte.
- 02/12 20 h 19 : relance envoyée (send-client-email) : « Pouvez-vous nous dire s'il vous convient ? » + lien DEV-1587 (gérant : « tu demandes si c'est bon ou pas »). DEV-1587 non payé au moment de l'envoi.

## 🎄 DÉCORATION DE NOËL RONDE EN CRISTAL GRAVÉE — ✅ EN LIGNE LE 09/11/2026 (« Mets en cristal et applique »)
- Fiche `decoration-noel-verre-gravee` (slug gardé), nom « Décoration de Noël en cristal gravée », catégorie `deco`, rayon « Décoration de Noël » de
  l'univers Cristal (`univers.js`), carte + paragraphe dans le guide « Cristal photo 3D » (`guide-cristal-3d.html`). Stock non suivi (illimité) tant qu'il
  ne le saisit pas. 2ᵉ photo = celle qu'il a redonnée le 09/11 (« Merry Christmas Grandma & Grandpa », sans le bandeau « Custom designs ») → `deco-noel-cristal-exemple.jpg`. + 4 images « EXEMPLE » (09/11, « Toutes, tu peux mettre sur la fiche ») `deco-noel-cristal-ex-1..4.jpg` = sa photo, gravure anglaise effacée (inpaint), gravure française en blanc givré (dessin 3 Camille · photo couple · dessin 20 Famille Martin · photo enfant), générateur `tools/maquettes/deco-noel-cristal-exemples.py`. Prix vérifiés par `test-textes-prix` : les textes écrivent 16,90 / 21,90 € (jamais « +5 € », qui n'est pas un supplément payé).
- ✅ 09/11 (« OK tu le mets… quand je désactive option Noël ça doit disparaître aussi ») : **liée à l'interrupteur Noël** (`fete: "noel"` sur le
  produit, filtre `feteEteinte` dans `getCatalog`) : Noël éteint dans Gestion → Fêtes = fiche 404, plus de carte sur `/cristaux`, plus dans l'univers
  Cristal, `/offrir/noel` (`NOEL_SLUGS`), accueil, guide, plan du site. Carte sur `/cristaux` juste après « Cristaux déjà gravés »
  (`CristalVivant` prop `decoNoel`, maquette https://claude.ai/artifact/RmkwqH88XoffxRSzuVVNMS). Le paragraphe du guide cristal est retiré (texte fixe) ;
  la carte du guide reste (lue dans le catalogue, disparaît avec Noël). Tout nouveau produit de fête : `fete: "<clé>"`.
- ✅ ACCUEIL (09/11, maquette https://claude.ai/artifact/LNChABXiBgaQQEzQCCdAWK v2, « Applique la maquette de l'accueil ») : le bloc rouge « Ce Noël, offrez
  un cadeau unique » est REMONTÉ juste au-dessus de « Les dernières sorties de l'atelier » ; Noël allumé = 4 photos (cristal, collier, whisky, décoration
  au premier plan, classe `.fan.fan4` dans univers-site.css) + ligne « Nouveau : la décoration de Noël en cristal à graver, dès 16,90 € » ; Noël éteint =
  les 3 photos d'avant, pas de ligne (le bloc lui-même suit l'interrupteur Apparence `sections.noel`).
- (historique de la maquette ci-dessous)
- https://claude.ai/artifact/ST5AS45CQDddcC9kTyj7P7 (captures de la vraie fiche construite en local, puis tout remis à zéro). Ses réponses : **16,90 €** ·
  **boîte bleue avec mousse EN OPTION** (prix proposé par moi : +3,90 €, à valider) · **ruban bleu seulement** · **10 cm**. Fournisseur : Small Bridge WDY-SD
  (verre, 0,59–0,77 € pièce, 10 minimum, colis 14 × 11 × 10 cm, 140 g). Marché : ornements en verre gravés 12,95 € à 17,90 €.
- Fiche : 3 choix à 16,90 € (un des 27 dessins de Noël n° 1–27 · mon texte · ma photo ou mon logo), texte en plus +3 € avec dessin / photo, date +3 €,
  8 écritures, aperçu sur la photo vierge, colis (verre), `deco` › Art de la table. Ex. dessin 3 + texte + date + boîte = 26,80 €.
- Au « applique » : `python3 tools/maquettes/deco-noel-verre-ajout.py` (ajoute le produit à products.js, productInfo.js, productDates.js), copier
  `docs/maquettes/assets/deco-noel-verre/{vierge,exemple,boite}.jpg` en `public/produits/deco-noel-verre-{vierge,boite}.jpg` + `deco-noel-cristal-exemple.jpg`, rayon dans
  `univers.js`, guide « Idées & conseils », build. ⚠️ Photos : la photo du sapin (fournisseur) porte un texte ANGLAIS :
  à remplacer par une vraie photo gravée. Nom : « verre » (fiche fournisseur), pas « cristal ».
- v3 (09/11) : les images « Exemple » en blanc givré ont été REFUSÉES (« c'est un peu moche, on fait comme avant ») et supprimées ;
  la photo de la boîte = SA nouvelle photo (boîte bleue, ruban BLEU, fond blanc), l'ancienne (ruban rouge) est retirée.
- v4 (09/11, gérant : « pour l'image, c'est payant » → dessin de Noël ET photo, +5 €) : Mon texte 16,90 € · Un dessin de Noël 21,90 € ·
  Ma photo ou mon logo 21,90 € ; un texte est COMPRIS dans les trois, date +3 €, boîte +3,90 €. Ex. dessin 3 + texte + date + boîte = 28,80 €.

## 🧾 DEVIS DE CRISTAL : SOCLE ET TEXTE À COCHER PAR LA CLIENTE — 06/11/2026 (gérant, devis DEV-1549 d'Alissia : « tu peux appliquer… si le client a déjà choisi le socle et que dans le devis il y est, il faut pas que ça s'affiche, pareil pour le texte »)
- Page `/document/<id>` d'un devis dont une ligne est rattachée à un cristal (`variantId` d'un produit `crystal3d`), à nombre fixe : bloc
  « Options de votre cristal » (`DevisOptions.jsx`) = socle LED (prix et socle de la FICHE selon la taille : petit carré 14,90 / grand
  rectangle 19,90) + « Un texte gravé en plus » (+5 €, 40 car., 8 écritures, aperçu). Lignes ajoutées au tableau, totaux à jour, bouton grisé
  si texte coché vide. ⛔ Une ligne du devis qui contient « socle » (ou « texte ») = cette option N'EST PAS proposée (jamais deux fois).
- Calcul `src/lib/devisOptions.js` (pur) branché dans `devisEffectif(q, n, options)` → quote-shipping, quote-promo, quote-pay, `/api/checkout`
  (devis mis au panier : `devis.options`) : prix, port (socle 300 / 550 g), stock du socle décompté, lignes Stripe « Option : … » (lues par l'atelier).
  État partagé côté page : `src/lib/devisChoixStore.js`. Pas d'options sur un devis à nombre modifiable.

## 💎 CRISTAL À DOMICILE = 14,90 € MINIMUM, TOUTES TAILLES — 05/11/2026, PRÉPARÉ, À POUSSER SUR SON MOT (gérant : « tu mets 14,90 € pour toutes les tailles »)
- `portDomicileMini: 14.9` sur les blocs (vertical, horizontal, déjà gravé, pyramide, trophée) → `ajouterLignePort` / `optionsPort` / `homeOptions` :
  le port à DOMICILE d'un panier qui contient un bloc ne descend jamais sous 14,90 € (le 05/11, étiquette > 11 € pour un horizontal Moyen + socle,
  la cliente 1KC9OWWQ avait payé 8,90 €). Avant : 9,90 € (03/11). Relais, Express, porte-clés et clé USB cristal : inchangés.
  Au-delà de 5 kg la grille par poids (22,90 €…) reste. XL : à lui de dire s'il le veut plus cher (question posée le 05/11).

## 💎 LES TROIS MAQUETTES CRISTAL — ✅ EN LIGNE LE 10/10/2026 (gérant : « les trois »)
- ✅ **ZODIAQUE = DEUX OPTIONS AU CHOIX (gérant, 10/10/2026, confirmé « Oui, c'est ça »)** : « Le nom gravé » +5 € (prénom
  ou nom seul) OU « Tout gravé » +8 € (nom, date, heure, ville où la personne habite). Champ `zOption` (nom/tout), prix au
  paiement par `flatExtras` sur `zOption` ; plus de +2 € par mention (remplacé). « Tout gravé » exige nom, date et ville.
- ⛔ **PRIX DU TEXTE (10/10/2026, après erreur) : texte des modèles et dessins = +5 € (gérant 07/10 : « le texte c'est
  payant »), zodiaque = nom du signe COMPRIS, prénom / date / ville où la personne habite +2 € chacun.** J'avais rendu le
  texte « Compris » en lisant mal « le premier texte c'est gratuit » (= le nom du signe) → corrigé (`71a16b0`).
- 🔴 **DÉPLOIEMENTS FIREBASE EN ÉCHEC DU 09/10 23 h AU 10/10 (3 échecs à ~2 min 40)** : ils ont commencé quand le dépôt est
  passé de 442 à 463 Mo (maquettes Best-seller, 20 Mo). Repassé à 396 Mo en retirant les 13 `docs/maquettes/*.fragment.html`
  (copies servant seulement aux artifacts, régénérables) → `484c36b` déployé avec succès. Cause probable = taille du dépôt
  (journaux Firebase illisibles d'ici). ⛔ **Ne plus commiter de `.fragment.html`, et garder le dépôt sous ~440 Mo** : une
  maquette lourde (photos intégrées) se garde dans son artifact + son générateur. Un commit vide ne relance PAS Firebase.
- ✅ **/cristaux montre les cristaux déjà gravés (10/10, « mets les cristal ensemble »)** : carte « Cristaux déjà gravés »
  (photo Bouddha, « dès 39,90 € ») juste après les deux blocs photo dans `CristalVivant.jsx`, lien `/cristaux-graves`.
- ✅ **OPTIONS SÉPARÉES PAR FAMILLE (10/10, validé « oui c'est ça… tu peux mettre en ligne », `126810c`)** : onglet
  Modèles gravés / Dessins → UNE case « Ajouter un texte » +5 € ; onglet Zodiaque → DEUX cases « Le nom gravé » +5 € et
  « Tout gravé » +8 €. Avant tout choix, on suit l'onglet ouvert (`vueZod = m ? zod : grp === "zodiaque"`), après un choix
  on suit le cristal choisi. ⛔ Jamais trois cases ensemble (refusé le 10/10 : « pourquoi t'as mis autant »).
- **/cristaux-graves** (`src/app/cristaux-graves/page.jsx` + `src/components/cristal/CristauxGraves.jsx`, données
  `src/lib/cristauxGraves.js` recopiées du générateur, photos `public/produits/cristaux-graves/`) = maquette v14 à l'identique.
  Achat = produit **`cristal-deja-grave`** (products.js, 8 variantes `cristal-grave-<v|h>-<taille>`, stock des blocs partagé,
  `engravingPricing` : socle comme les blocs, texte +5 €, `zPrenom` / `zDate` / `zVille` +2 € chacun → prix de confiance au
  paiement). Sa fiche `/produit/cristal-deja-grave` REDIRIGE vers la page (`pageDediee`), et les cartes des univers y pointent
  (`href: p.pageDediee`). Rayon « Cristaux déjà gravés » de l'univers Cristal = ce produit (plus d'encadré « Bientôt »).
- **/cristaux** : `CristalVivant.jsx` réécrit dans l'habillage de `cristaux-blocs.html` (même contenu).
- **Fiches cristal verticale / horizontale** : `EcrinFicheCristal.jsx` au-dessus du fil d'Ariane ; la fiche dessous est INCHANGÉE.
- **CSS** : `src/app/cristaux-graves.css` (racine `.cgg`, + écrin des fiches) et `src/app/cristaux-blocs.css` (racine `.cgb`),
  GÉNÉRÉS par `tools/maquettes/css-cristaux.py` depuis les générateurs des maquettes (chaque sélecteur préfixé par la racine,
  les deux maquettes ayant les mêmes noms de classes `.cg-*` avec des règles différentes). Ne pas les modifier à la main.
- Vérifié en local 390 / 1280 : 0 débordement, 0 erreur JS, 1 h1, Grand + socle = 119,80 €, + texte = 124,80 €, Verseau +
  prénom / date / ville + socle (Grand) = 125,80 €, panier réel, redirection de la fiche.
### (historique) MAQUETTE « CRISTAUX DÉJÀ GRAVÉS » — RÉ-ENREGISTRÉE TELLE QUELLE LE 09/10/2026 SOIR (« Enregistre cette maquette », VERSION 14 de l'artifact) — RIEN en ligne
> C'est CETTE version (habillage Mélange, 2 blocs dans le titre, 16 modèles + 15 dessins + 12 signes du zodiaque avec leurs
> figures, texte +5 €, prénom / date / ville +2 € chacun, format au choix, socle, SANS carte « votre propre image » et SANS
> section sur-mesure) à reproduire à l'identique le jour où il dit « applique ». Ne pas la modifier sans sa demande.
> ⛔ **C'EST UNE NOUVELLE PAGE, PAS LA PAGE `/cristaux` DU SITE (gérant, 09/10 soir : « c'est pas pareil que pour le cristal qui
> est sur le site, c'est pas les mêmes pages »)** : `/cristaux` (blocs photo, sur-mesure) reste telle quelle. Le jour du
> « applique » = créer une page À PART (ex. `/cristaux-graves`) et y faire pointer l'encadré « Bientôt » de l'accueil et de
> l'univers Cristal. **Et juste AVANT de mettre en ligne, lui répondre / le prévenir** (sa demande explicite) — ne rien pousser
> sans ce dernier échange. (Enregistrement du 07/10 = version 5 ; versions 6 à 14 = ses demandes du 09/10, listées plus bas.)
> Gérant : « une page pour les blocs de cristal déjà gravés… le client peut sélectionner… améliore le sur-mesure
> après » + 16 photos de cristaux gravés, puis « améliore celui-là [cristal-surmesure-section] avec tout ce que t'as
> installé, il faut que ça ressemble au site ». L'ancienne maquette `cristal-configurateur.html` est supprimée.
- **Fichier** : `docs/maquettes/cristaux-graves.html` (+ `.fragment.html`), artifact
  https://claude.ai/artifact/X7GRtRJuZ8Hjw66rTZFcVz. Générateur `tools/maquettes/cristaux-graves.py <capture /cristaux>`
  (capture = `curl localhost:3140/cristaux` après `npm run build` + `next start`) : en-tête et pied de page RÉELS du
  site (logo à son adresse source, jamais copié), ses 2 feuilles de style + polices Inter/Playfair intégrées, seul
  `<main>` est neuf. Photos : `docs/maquettes/assets/cristaux-graves/` (16 modèles + 4 exemples sur-mesure repris de
  l'ancienne section).
- **Page** : intro « Des cristaux déjà gravés, prêts à offrir » → filtres (Amour, Animaux, Noël, Zen & spirituel,
  Légendes, Voyage) → grille des 16 modèles (« dès 39,90 € » seulement — ⛔ PAS d'étiquette Vertical/Horizontal/Cube sur
  les photos, retirée le 07/10 à sa demande) + carte « Votre propre image ? » →
  panneau « Votre cristal » à droite (collé à l'écran ; sous la grille au téléphone + barre en bas) : grande photo,
  format vertical/horizontal RIEN de présélectionné, c'est le client qui choisit (gérant 07/10 : « laisse le client
  choisir »), bouton grisé « il manque le format » tant qu'il n'a pas choisi, tailles = celles des blocs (classes `crystal-sizes` du site,
  39,90 / 59,90 / 99,90 / 149,90 €), **texte gravé en option +5 € comme les cristaux photo** (ajouté le 07/10 à sa
  demande : « fais comme pour le cristal, le texte c'est payant » — texte 40 car., 8 écritures du site, place
  bas/haut/gauche/droite, aperçu posé sur la grande photo ; option cochée sans texte = bouton grisé), socle LED
  (+14,90 petit / +19,90), total, quantité, bouton grisé tant qu'aucun
  modèle → section sur-mesure améliorée (icônes dessinées au lieu des emojis, mosaïque d'exemples, 3 étapes en ligne
  de temps, cartes vertical/horizontal, note). Testée Chromium 1280/390 : 0 débordement, 0 erreur JS, total vérifié
  (Grand + socle × 2 = 239,60 €).
- **15 DESSINS À GRAVER ajoutés le 07/10** (gérant : « je te donne ces images pour que les clients, s'ils ont envie,
  c'est pas sélectionné, intègre correctement ») : section « Ou choisissez l'un de nos dessins » sous la grille des
  modèles, RIEN de présélectionné. Images préparées par le générateur (`DESSINS` + assets `dessins/*.webp` : fond clair
  retiré, trait passé en BLANC sur fond transparent, bandeau Pinterest et filigranes pngtree effacés) et montrées
  « gravées » dans un bloc de cristal dessiné en CSS (`.cg-bloc`, fond sombre) ; le bloc passe en paysage quand le
  client choisit « horizontal ». Mêmes tailles, prix, texte +5 € et socle que les modèles. Filtres = modèles seulement.
  ⚠️ Points signalés au gérant : 2 images de mariés viennent de pngtree (filigrane = licence à vérifier) · « Fée aux
  ailes ciselées » ressemble à la Fée Clochette (Disney) · le colibri en couleur est le même dessin que le noir.
- ✅ **Prix = ceux des cristaux photo** (gérant 07/10 : « il faut que ça soit comme pour les photos ») ; tout modèle
  se grave en vertical OU horizontal, au choix du client.
- ✅ **HABILLAGE « NOUVEAU SITE » LE 09/10/2026 SOIR** (gérant : « est-ce qu'elle est adaptée par rapport au nouveau site ? » →
  « Adapte par rapport au nouveau site et tu me montres la maquette ») : même contenu (16 modèles, 15 dessins, texte +5 €,
  format au choix, socle, sur mesure), habillage repris de `DESIGN.md` (Mélange) — écrin encre & or en ouverture et pour le
  sur mesure (plus de halo crème ni de ligne en capitales), filtres en pavés sable (encre quand choisi), cartes claires
  arrondies à 20 px avec famille + nom + prix SOUS la photo (coche or en haut à droite), panneau blanc arrondi à 28 px ;
  en-tête = capture du site avec le NOUVEAU menu (univers). Générateur `cristaux-graves.py` (bloc `CSS += …` « Mélange »
  en fin de CSS, `FAM_LABEL`), artifact republié (même adresse). Testée Chromium 390/1280 : 0 débordement, 0 erreur JS,
  parcours joué (filtre, modèle, format, Grand + socle = 119,80 €, dessin). **En attente de son avis ; rien en ligne.**
- 🔴 **Correctif 09/10 soir (capture du gérant : « on voit pas trop »)** : dans l'habillage Mélange, la règle `.cg-tile .cg-img{background:sand}`
  recouvrait le fond sombre `.cg-xtal` → dessins blancs sur crème, invisibles. Remis (`.cg-tile .cg-img.cg-xtal{fond sombre}`), artifact v6.
- ♈ **SIGNES DU ZODIAQUE — DEMANDE DU 09/10 SOIR** : « j'aimerais bien faire tous les signes d'astrologie… donner comme exemple pour
  graver ça aussi ; si on met tout ça, ça fait trop pour les gens quand ils descendent, tu peux pas travailler différemment ».
  Ses 3 exemples (Lion, Sagittaire, Gémeaux : figure + constellation, nom du signe, prénom en écriture anglaise, date · heure,
  ville ; 2 rendus « lampe » en plus) sont copiés dans `docs/maquettes/assets/cristaux-graves/zodiaque/`.
  ✅ **FAIT le 09/10 soir (« Fais la maquette pour voir… sinon va chercher sur Internet »), artifact v7** : UNE grille avec trois
  pavés en tête (Modèles gravés 16 · Dessins 15 · Zodiaque 12) au lieu de trois sections empilées ; les familles (Amour, Animaux…)
  ne s'affichent que sous « Modèles » ; **8 cartes puis « Afficher les N autres »** ; 12 cartes zodiaque = bloc sombre avec le
  nom du signe, la **constellation tracée en SVG par le générateur** (`ZODIAQUE` : étoiles + segments schématiques, pas d'image
  trouvée : Wikimedia / Openclipart / svgrepo bloqués par le réseau, sites de vente seulement en recherche) et la **figure pour
  Lion, Sagittaire, Gémeaux** (ses images, découpées en blanc sur transparent par `fig-*.webp`, alpha = transparence d'origine ×
  luminance). Option « Ajouter prénom, date de naissance et ville » (+5 € comme le texte, **prix à confirmer par lui**) → aperçu
  sous la constellation (prénom en écriture anglaise, date · heure, ville, comme ses exemples). ⚠️ Les 9 figures manquantes
  (Bélier, Taureau, Cancer, Vierge, Balance, Scorpion, Capricorne, Verseau, Poissons) : constellation seule en attendant ses
  images. Testé 390/1280 : 0 débordement, 0 erreur JS, 20 vérifications (groupes, « plus », filtre, Lion → bloc, perso, total).
  · **v9 (gérant : « il y avait les textes aussi en bas, faut que tu le montres »)** : chaque carte zodiaque porte, sous la
    constellation, les textes d'EXEMPLE de ses photos (« Luna Vance » en écriture anglaise · « 24 nov. 2022 · 19:27 » · « Paris »,
    `.cg-zex`) ; dans le panneau, l'exemple reste affiché jusqu'à ce que le client coche l'option et tape les siens (alors
    `#zperso` le remplace). ⚠️ Dans l'aperçu de la maquette, Great Vibes n'est pas chargée par la capture de /cristaux → le prénom
    sort en Playfair ; sur le site, la classe `fnt-great-vibes` donne l'écriture anglaise. Il a dit qu'il enverra les autres
    figures (« je te donne les autres trucs aussi »).
  · **v10 (09/10 soir, il a envoyé 8 figures de plus : Cancer, Scorpion, Balance, Capricorne, Vierge, Bélier, Taureau, Poissons
    + 8 rendus « lampe » d'exemple)** : tout est dans `assets/cristaux-graves/zodiaque/` (`<signe>.png` original, `fig-<signe>.webp`
    découpe blanche, `<signe>-lampe-exemple.png`). **11 figures sur 12 — il manquait le VERSEAU** (reçu ensuite, voir v11). Cadrage des découpes = (560,230,1460,1045) pour ne pas attraper les textes du bas de ses images. Ses figures
    portent DÉJÀ leur constellation → le générateur ne trace sa constellation SVG que pour un signe SANS figure (sinon
    double tracé). `ZFIG` lit automatiquement tout `fig-*.webp` présent.
  · **v11 (09/10 soir, Verseau reçu + « il faut que tu mettes l'option prénom le lieu et la date deux euros à chaque fois »)** :
    **12 figures sur 12** (`fig-verseau.webp`, même découpe, plus aucune constellation SVG tracée). ✅ **PRIX TRANCHÉ PAR LE
    GÉRANT : prénom, date de naissance (avec l'heure) et ville = +2 € CHACUN** (`ZOD_PRIX = 2.00`, remplace le +5 € « à
    confirmer ») : l'étiquette de l'option dit « +2 € chacun » puis le montant réel (+2 / +4 / +6 €) au fil de la saisie ;
    l'option cochée sans rien d'écrit laisse le bouton grisé. Le texte libre des modèles / dessins reste à +5 €. Vérifié
    Chromium 390/1280 : 0 erreur JS, 0 débordement, Verseau + vertical + Moyen 59,90 → prénom 61,90 → + ville 63,90 →
    + date 65,90 → + socle 85,80 €. Rien en ligne.
  · **v12 (09/10 soir, gérant : « dans le titre, est-ce que tu peux mettre les 2, tu prends que les blocs… pour montrer qu'il
    y a ça aussi pour graver »)** : ses 2 photos (bloc « Gemini » gravé + bloc Bouddha sur lotus) RECADRÉES SUR LE BLOC SEUL
    (`assets/cristaux-graves/hero-gemeaux.webp` / `hero-bouddha.webp`, 600 × 800) posées dans l'écrin du titre, à droite du
    texte sur ordinateur, sous le texte côte à côte sur téléphone, cadre doré à double filet (piste A), légende SOUS la photo
    (« Votre signe du zodiaque » / « Un modèle déjà gravé » — en bandeau par-dessus, elle cachait le nom et la date gravés).
    Vérifié 390/1280 : 0 débordement, 0 erreur JS.
  · **v13 (09/10 soir, gérant : « enlève cette caisse, c'est plus simple, il peut pas me donner de photos dans cette partie,
    c'est juste pour les modèles déjà gravés »)** : la carte « Votre propre image ? » (`.cg-own`) est RETIRÉE de la grille des
    modèles. Ne pas la remettre.
  · **v14 (09/10 soir, capture de la section « Gravez ce que vous voulez dans le cristal » : « pas changé là »)** : la SECTION
    SUR-MESURE du bas de page est retirée aussi (`.cg-sur`, `#sur-mesure`) — cette page ne sert QU'aux modèles déjà gravés,
    dessins et zodiaque ; aucune photo du client n'y est demandée. La page se termine sur le panneau « Votre cristal » puis
    le pied de page. Le sur-mesure reste sur `/cristaux` (blocs photo), inchangé. Ne pas remettre la section ici.
- **Questions posées au gérant** : « Fillette au ballon » = œuvre de Banksy (droits d'auteur) ·
  « I Love You » en anglais sur l'ourson · noms des modèles · stock / fabrication de ces modèles par le fournisseur.

## 💎 MAQUETTE « CRISTAL PHOTO 3D » = LA PAGE `/cristaux` DU SITE DANS L'HABILLAGE DU NOUVEAU SITE — 09/10/2026 SOIR (en attente de son avis, RIEN en ligne)
> Gérant : « je t'ai déjà dit tout doit ressembler, alors fais comme sur cette maquette [cristaux-graves] pour les autres blocs
> de cristal qui est sur le site… tu touches pas le site… tu changes rien, tu changes juste la mise en page ».
- **Fichier** : `docs/maquettes/cristaux-blocs.html` (+ `.fragment.html`), artifact https://claude.ai/artifact/1J6Mr2CP4SiN3WQvTLbvGb.
  Générateur `tools/maquettes/cristaux-blocs.py <capture /cristaux>` : le CONTENU est LU dans la capture de la vraie page
  (titre « Votre photo devient cristal », phrase, badge et légendes de l'animation du laser, les 5 créations + le socle avec
  leurs photos, sous-titres et prix « dès … », la note 4,9/5, le lien retour) — rien d'inventé, rien retiré.
- **Habillage** = celui de `cristaux-graves` : écrin encre & or en ouverture (titre, phrase, 3 réassurances, et l'ANIMATION
  DU LASER de la page actuelle posée à droite dans un cadre doré, sous le texte sur téléphone), puis « Choisissez votre cristal »
  en cartes claires arrondies 20 px, étiquette + nom + prix SOUS la photo (3 par ligne, 2 sur téléphone), pavé note blanc,
  lien retour souligné or. Plus de mosaïque « multi-fenêtres » ni de prix posés sur les photos.
- Vérifié Chromium 390/1280 : 0 débordement, 0 erreur JS, 7 cartes, animation jouée. **Le site n'est pas touché.** Au
  « applique » : `src/app/cristaux/page.jsx` + `CristalVivant.jsx` à refaire dans ce rendu (contenu lu du catalogue, inchangé).

## 💎 MAQUETTE DE LA FICHE « CRISTAL PHOTO 3D — VERTICAL » = LA MÊME PRÉSENTATION QUE « CRISTAUX DÉJÀ GRAVÉS » — 09/10/2026 SOIR (en attente de son avis, RIEN en ligne)
> Gérant : « fais-moi une maquette pour le vertical quand je vais l'ouvrir » → deux versions REFUSÉES (v1 = fiche du site avec une
> surcouche de couleurs ; v2 = idem corrigée) : « je préfère comme c'est actuellement sur le site, c'est trop moche… tu prends la
> maquette des blocs de cristal déjà gravés, tu analyses comment t'as fait cette maquette, tu refais la même chose pour le
> vertical ». ⛔ **Leçon : « comme l'autre maquette » = la MÊME PAGE (mêmes blocs, même ordre, même CSS), pas une surcouche de
> style sur la fiche actuelle. Toute nouvelle maquette de fiche cristal se construit sur `cristaux-graves.py`.**
- **Fichier** : `docs/maquettes/fiche-cristal-vertical.html` (+ `.fragment.html`), artifact https://claude.ai/artifact/YcVSFHnGZtdLxaBGEergDN
  (version 3 = la bonne). Générateur `tools/maquettes/fiche-cristal-vertical.py <capture>` ; capture = `curl
  localhost:3140/produit/cristal-photo-3d-vertical` après `npx next start -p 3140` (gardée dans le scratchpad, `fiche-vertical-src.html`).
  **Le CSS, les icônes et les 8 écritures sont RELUS dans `cristaux-graves.py`** (regex sur `CSS = r'''…'''`, `CSS += …`, `ICON`,
  `FONTS`) : impossible d'avoir une couleur ou un réglage différent de l'autre maquette.
- **Page** (même ordre que cristaux-graves) : écrin encre & or (titre de la fiche avec « gravure personnalisée en France » en or,
  accroche, 3 réassurances, 2 photos de cristaux verticaux dans un cadre doré) → à gauche « Votre photo, gravée en 3D » = les
  8 visuels de la fiche en cartes claires (touchés → grande photo du panneau) → à droite le panneau blanc : grande photo, nom,
  accroche, **« Choisissez la taille »** (4 tailles 39,90 / 59,90 / 99,90 / 149,90, même style), **« Votre photo à graver en 3D »**
  (ligne à cocher « Choisir une photo » → « Photo envoyée » dans la maquette + les 2 textes d'aide de la fiche en texte simple),
  « Texte gravé en plus » +5 € (texte, 8 écritures, place, aperçu posé sur la photo), socle +14,90 (Petit) / +19,90, total,
  quantité, **bouton grisé tant que la photo n'est pas envoyée**, « Gravé à la commande », barre de téléphone « Choisir la
  taille » → SOUS le panneau : description, guide des tailles (pavé sable), 3 accordéons, « Commandez en toute confiance »
  (écrin), « Vous aimerez aussi » — tous LUS dans la capture de la vraie fiche. Pas de vidéo (image d'attente).
- ✅ **v4 (09/10 soir, gérant : « le haut c'est bien, mais t'enlèves les deux exemples [photos de l'écrin], tu laisses que le
  texte ; après [la grille] portrait, enfant avec animal… t'as pas besoin, tu laisses comme actuel sur le site »)** : écrin = titre,
  accroche, réassurances SEULS (plus de photos à droite) ; colonne de gauche = la GALERIE ACTUELLE du site (grande photo arrondie
  + 8 vignettes + flèches, image d'attente à la place de la vidéo), plus de grille d'exemples ni de titre « Votre photo, gravée
  en 3D » ; le panneau commence par le nom (plus de grande photo dedans : elle est dans la galerie) ; l'aperçu du texte se pose
  sur la grande photo de la galerie.
- ✅ **v5 (09/10 soir, capture de v4 : « je t'ai dit ne touche pas à ça, tu laisses comme c'est actuellement sur le site »)** :
  en haut l'écrin (titre, accroche, réassurances — la partie qu'il trouve « bien »), en dessous la FICHE ACTUELLE DU SITE
  TELLE QUELLE (le `<main>` de la capture, sans surcouche de style ; seule la vidéo est remplacée par son image fixe). Plus de
  panneau `cg-panel`. Le titre de l'écrin est un `<p class="cg-h1">` pour garder un seul h1 (celui de la fiche).
  **C'est CETTE version (v5) qui est à juger.**
- Vérifié Chromium 390/1280 : 0 débordement, 0 erreur JS, 1 h1, 8 vignettes, Grand + socle + texte × 2 = 249,60 €, bouton grisé
  sans photo. **Le site n'est pas touché.** Au « applique » : la fiche cristal (ProductDetail pour `crystal3d`) à refaire dans ce rendu,
  puis « pour les autres » s'il le dit.

## 💎 MAQUETTE « TOUT LE CRISTAL » — LES 4 MAQUETTES CRISTAL RÉUNIES — 09/10/2026 SOIR (RIEN en ligne)
> Gérant : « tu me rassembles tout ce qui est bloc cristal, même gravé, vertical, horizontal, tu me montres une maquette, ne
> pousse rien que les maquettes ».
- **Artifact** https://claude.ai/artifact/LuDinR6rgPoSWDR6jn2VMX (page `docs/maquettes/cristal-tout.html`, générateur
  `tools/maquettes/cristal-tout.py`) : barre d'onglets ① Page Cristal photo 3D (`cristaux-blocs.html`) ② Cristaux déjà gravés
  (`cristaux-graves.html`, v14) ③ Fiche verticale (`fiche-cristal-vertical.html`, v5) ④ Fiche horizontale
  (`fiche-cristal-horizontal.html`, NOUVELLE, même générateur que la verticale : `fiche-cristal-vertical.py <capture>
  fiche-cristal-horizontal`, écrin en haut + fiche actuelle du site telle quelle). Chaque maquette est chargée dans un cadre,
  publiée à côté de la page (artifact multi-fichiers) ; aucune n'est modifiée. Dans l'onglet ①, toucher « Vertical » ou
  « Horizontal » ouvre l'onglet de la fiche, comme le vrai site. Sur téléphone, les onglets tiennent sur UNE ligne qui glisse.
- Vérifié Chromium 390/1280 (serveur local) : 0 débordement, 0 erreur JS, clic Vertical → fiche verticale, horizontale Grand
  + socle = 119,80 €, 43 cartes dans les cristaux gravés, images chargées. **Le site n'est pas touché.**
- ⚖️ **MOT « CRISTAL » — VÉRIFIÉ LE 09/10 SOIR, LE GÉRANT GARDE TEL QUEL** (« non tu laisses comme ça ») : l'arrêté du 24 mai 2024
  (JO du 16/06/2024) rend obligatoire la norme NF B30-004 — « cristal supérieur 30 % / au plomb 24 % / sans plomb / cristallin /
  verre sonore » sont réservés aux verres conformes. Nos blocs sont en verre optique K9 (famille BK7, sans plomb, indice ≈ 1,517,
  donc pas du cristal au plomb ; seuils du « cristal sans plomb » non lus, norme payante). Concerné : « Cristal optique K9 »
  (réassurances), « Votre photo devient cristal », « cristaux déjà gravés », et les noms en ligne « Cristal Photo 3D ». Proposé :
  « verre optique K9 », « bloc photo 3D ». **Il a tranché : on garde « cristal » partout.** Ne pas le reproposer sauf s'il en
  reparle ; le risque lui a été dit une fois, avec les sources.

## 💡 SOCLES LED : PETIT = vertical Petit / Moyen / Grand, GRAND = vertical XL + tout l'horizontal (gérant, 30/10/2026 : « sur le vertical tu mets des petits socles pour tout, sauf XL » — remplace la règle du 29/10 ci-dessous ; pas de choix laissé à la cliente) + BASCULE AUTOMATIQUE VERS LES NOUVEAUX — 29/10/2026
- Grand socle rectangle (dessus 13 × 7 cm) = vertical Moyen / Grand / XL et TOUT l'horizontal (Petit compris, 8 cm ; XL 15 cm dépasse
  de 1 cm de chaque côté, accepté) ; petit socle carré = vertical Petit seulement (dessous 5 × 5). Prix 14,90 / 19,90 € inchangés.
- **Nouveaux socles** (Alibaba n° 33855788501043880, 20 de chaque) : petit gris argenté (dessus 5,2 × 5,2, piles AAA SEULEMENT) et
  grand noir (13,5 × 7,3 × 2,5, piles AAA OU câble USB, adaptateur de prise PAS fourni pour l'instant), tous deux multicolores.
  Coût rendu 1,56 / 5,58 €. ✅ **26/11/2026 : adaptateur de prise FOURNI avec le grand socle noir** (gérant) → `ADAPTATEUR_NOIR_FOURNI = true` ; le grand socle se dit « piles ou prise secteur », SANS le type de pile (gérant : « pas la taille de pile pour le grand »). Photos `public/produits/socle-led-carre-gris.jpg` / `socle-led-rectangle-noir.jpg` (celles SANS cotes).
- ✉️ **11/12/2026, 13 h 2x : mail « Un cadeau de Noël pour votre cristal » envoyé (son « Envoie ») à Marie Touchane (0WPEZ8VR, adresse de la commande arthurfromentin@hotmail.fr) et Dimitri Gosselin (11NZ7SME)** par `/api/admin/send-client-email`, un envoi chacun, présents dans la boîte d'envoi, aucun rebond. Contenu : UN TEXTE OFFERT gravé dans le cristal (au-dessus ou en dessous de la photo, « par exemple un prénom ou une date », sans limite de caractères écrite, à sa demande), « sans réponse nous gravons tel que validé », socle NOIR 19,90 € (piles ou prise secteur) ; pour Dimitri la phrase « une précision : le modèle disponible est le socle noir ». Note interne posée sur les deux commandes. Pas envoyé à Aisling Hughes ni Christophe Leroy (en fabrication, pas de réponse du gérant). Si un client répond avec un texte : le graver sans supplément ; s'il veut le socle : lui envoyer un lien de règlement de 19,90 €.
- 🔴 **Vérifié le 11/12 après son rappel (« il faut vérifier avant de dire des informations »)** : le mail du 10/12 à 18 h 09 à Dimitri Gosselin (11NZ7SME, cristal horizontal Grand) montrait l'ANCIEN grand socle argenté (image `/api/img/N8YAXKGV2rkM1SvkCvmy`) et disait « sur une prise secteur » : faux modèle, il est terminé (les deux derniers comptés dans les commandes 1JFOTKTJ Leroy et 0HXCKGRX Hughes, lignes de stock `socle-led-rectangle`). Le mail du 10/12 à Véronique Meyer (1YV0KGGN, vertical Petit) montrait le bon petit socle gris. À dire à Dimitri dans le prochain mail : le socle proposé est le noir (piles ou prise secteur).
- ⛔ **11/12/2026 (gérant : « je vais pas te dire 10 000 fois, ce socle il est terminé ») : dans un mail, le socle montré est CELUI EN VENTE** : au 11/12 les anciens socles argentés sont à 0 ; en vente = grand NOIR `socle-led-rectangle-noir.jpg` (18 en stock, 19,90 €, piles ou prise secteur) et petit GRIS `socle-led-carre-gris.jpg` (18, 14,90 €, piles). Avant d'écrire un mail qui propose le socle : lire `/api/stock` et prendre la photo du modèle que `socleEnVente()` donne. J'avais mis la photo de l'ancien socle argenté dans le brouillon « Un cadeau de Noël pour votre cristal ».
- ⛔ **LE GRAND SOCLE EN VENTE MARCHE AVEC DES PILES ET SUR PRISE ÉLECTRIQUE (gérant, 26/11 puis 27/11/2026, très ferme : « je t'ai déjà dit… vérifie avant de dire des conneries »)**. Ne JAMAIS écrire ni dire que le grand socle marche « seulement sur prise » : c'est ce que dit encore le texte de l'ancien modèle dans `socles.js` (la fiche en ligne l'affiche tant que Gestion compte un stock > 0 pour `socle-led-rectangle`, 8 au 27/11), mais ce n'est PAS ce que le gérant a en vente. Sur les socles, c'est sa parole qui fait foi, pas le code : grand socle = piles ou prise électrique (sans le type de pile) ; petit socle = piles seulement. Fiche en ligne à corriger sur son accord (question posée le 27/11).
- 💡 **LE GRAND SOCLE NOIR EST ADAPTÉ AU VERTICAL MOYEN (gérant, 27/11/2026, réclamation de Renélise Saint-Auret 0RPVCMNW : « c'est la taille adaptée… il faut le mettre au milieu, c'est fait exprès pour que ça dépasse un peu pour que ça éclaire sur les côtés »)** : sa partie lumineuse est volontairement un peu plus grande que la base du cristal ; on pose le cristal bien au milieu. Réponse envoyée par le site le 27/11 à 22 h 38 (canal « à valider » du 26/11). Ne pas proposer un autre socle sans sa décision ; l'étiquette de retour du petit socle promise le 20/11 n'est pas encore envoyée.
- `src/lib/socles.js` : dès qu'un ancien socle est à 0 en stock, le site vend le suivant (stock `socle-led-carre-gris` /
  `socle-led-rectangle-noir`, photo, texte), petit et grand chacun de son côté ; appliqué dans `getCatalog` (fiches + paiement),
  page `/cristaux-graves`, lignes de stock dans Gestion. Le jour où le gérant a les adaptateurs : `ADAPTATEUR_NOIR_FOURNI = true`.
  `npm run test-socles`.

## 💖 CRISTAL EN CŒUR — 01/12/2026 (gérant : « je fais des cristal en cœur, j'ai des stocks », « c'est juste que j'ai pas mis sur le site »)
- Taille donnée par le gérant : **100 × 100 × 50 mm** (10 × 10 × 5 cm). Pas en vente sur le site. Prix : pas encore donné.
- ⛔ Ne jamais dire à un client « on ne fait pas de cœur » (erreur du 01/12 avec Romuald).

## 🧭 CRISTAUX DÉJÀ GRAVÉS : CHAQUE MODÈLE A SON SENS (VERTICAL OU HORIZONTAL) — ✅ EN LIGNE LE 05/12/2026 (« applique »)
- Gérant (05/12, commande 0P0CZAVB Kim Kurtiss : « Chaton au pied du sapin » commandé en VERTICAL Petit alors qu'il ne se grave qu'en HORIZONTAL) :
  « il faut que tu analyses et tu me dises ce que tu dois corriger dans le site ». ⛔ La règle du 07/10 (« tout modèle se grave dans les deux
  formats ») est FAUSSE pour les modèles 3D : le sens dépend du modèle.
- Analyse des 16 photos : VERTICAL = ourson, rose, fillette-ballon, cheval, bouddha, génie, tour Eiffel · HORIZONTAL = colibri, perroquets,
  chat-sapin, ange · À CONFIRMER par le gérant (sujet presque carré ou photo ambiguë) = cœur, ours mandala, panda, sapin, dragon et lys.
- Corrections proposées (rien fait) : `format` par modèle dans `src/lib/cristauxGraves.js` + générateur ; panneau de `CristauxGraves.jsx` :
  seul le bon format proposé (présélectionné), phrase « chaque modèle se grave dans les deux formats » retirée ; contrôle serveur au paiement
  (variante cristal-grave-<v|h> refusée si le modèle n'a pas ce sens) ; photo de la ligne de commande = photo du MODÈLE choisi (aujourd'hui
  la 1re photo du produit, bouddha.jpg, sur 0P0CZAVB).
- ✅ Gérant 05/12 : cœur = HORIZONTAL, ours mandala = HORIZONTAL, panda = HORIZONTAL, dragon et lys = VERTICAL. Sapin étoilé = VERTICAL (gérant, 05/12). Total : 9 verticaux, 7 horizontaux.
- ✅ APPLIQUÉ (05/12, « applique ») : `format` "v"/"h" sur chaque modèle de `src/lib/cristauxGraves.js` + `formatModele(nom)` ; `CristauxGraves.jsx` : choisir un modèle coche son format, l'autre n'est plus proposé, phrase « chaque modèle se grave dans les deux formats » remplacée (« Ce modèle se grave en … , son seul format » ; dessins et zodiaque : « Vertical ou horizontal : c'est vous qui choisissez ») ; `/api/checkout` refuse un modèle dans le mauvais sens et met la photo DU MODÈLE sur la ligne de commande. Testé local 390/1280 (chaton → Horizontal seul, sapin/tour Eiffel → Vertical seul, dessin → les deux). ⚠️ Générateur de maquette `tools/maquettes/cristaux-graves.py` PAS mis à jour (sert seulement aux maquettes).
- 0P0CZAVB : payé Vertical Petit + PETIT socle 14,90 € ; en horizontal Petit il faut le GRAND socle (19,90 €) → 5 € d'écart, décision du gérant.
