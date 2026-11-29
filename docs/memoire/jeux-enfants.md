# Jeux pour enfants, puzzles

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## 🧩 PUZZLE PHOTO GRAVÉ — ✅ EN VENTE DEPUIS LE 09/10/2026 SOIR (« tu pousses aussi le puzzle »)
> **14/10/2026 (gérant : « je peux pas faire 120 »)** : le plus grand choix est **100 pièces** (37,90 €, même identifiant
> `puzzle-photo-120` gardé pour les paniers) — corrigé partout (fiche, accroche, description, `productInfo`, guide régénéré).
> Photo de famille « bureau » retirée de la fiche (`puzzle-photo-bureau.jpg` plus utilisé) : la 1re photo est maintenant les enfants.
> Mis en ligne tel que la maquette v5 : `puzzle-photo-grave` (catégorie `jeux`, rayon « Jeux en bois » en tête, aussi dans
> « Les dernières sorties »), 24 / 48 / 80 / 120 pièces à 29,90 / 32,90 / 34,90 / 37,90 €, 21 × 15 cm, 95 g lettre suivie,
> photo obligatoire, mention 36 mois, 4 photos `public/produits/puzzle-photo-{bureau,enfants,famille,amis}.jpg` (bureau en
> premier), entrée `productInfo.js` (entretien « un coup de chiffon sec suffit »), date dans `productDates.js`. Stock non
> suivi = illimité. Vérifié en local 390 / 1280 : 0 débordement, 0 erreur JS, 120 pièces = 37,90 €.
### (historique) MAQUETTE « PUZZLE PHOTO GRAVÉ » — 09/10/2026 SOIR
> Gérant : « on laisse 29,90 € [puzzles à encastrer]… j'aimerais mettre puzzle gravé avec les photos que les clients donnent…
> un petit peu plus grand que le puzzle… de 4 jusqu'à 120 morceaux, gravé n'importe quelle photo » + 3 photos d'exemple.
- **Artifact** https://claude.ai/artifact/UEkvNMNmgoPTkvsLsZKZzG (`docs/maquettes/puzzle-photo.html`, générateur
  `tools/maquettes/puzzle-photo.py <capture>`, photos `docs/maquettes/assets/puzzle-photo/` recadrées 900 × 675).
- **Méthode** (réutilisable) : fiche ajoutée à `products.js` SUR LA MACHINE SEULEMENT, `npm run build` + `next start`, capture de
  `/produit/puzzle-photo-grave`, puis `git checkout -- src/lib/products.js` + photos temporaires `public/produits/zz-maquette-*`
  supprimées → le site n'a JAMAIS été modifié ni poussé. La maquette = la fiche du site telle quelle (catégorie `jeux`), sans
  l'« aperçu témoin » texte (inutile ici : au vrai ajout, `noEngravePreview: true`).
- **Contenu proposé (à valider)** : plateau **21 × 15 cm** (un peu plus grand que 18,5 × 13,5), 6 choix de pièces **4 · 12 ·
  24 · 48 · 80 · 120**, prix proposés **29,90 · 29,90 · 32,90 · 34,90 · 37,90 · 39,90 €** (marché : puzzles photo en CARTON
  15–27 €, rien de fiable en bois gravé), poids proposé 95 g (lettre suivie). Champ photo obligatoire + vérification atelier.
  Âge proposé : 4 et 12 pièces « dès 2 ans, sous surveillance d'un adulte » ; 24 pièces et plus « ne convient pas aux enfants
  de moins de 36 mois (petits éléments) ». ⚠️ 120 pièces sur 21 × 15 cm = pièces d'environ 1,7 cm : à confirmer à la découpe.
- Vérifié Chromium 390/1280 : 0 débordement, 0 erreur JS, 120 pièces × 2 = 79,80 €, « Choisir une photo » pose la photo en
  noir et blanc sur la grande image.
- ✅ **v2 (09/10 soir, gérant : « pas besoin de l'âge pour les plus petits… enlever les plus gros morceaux, c'est plus pour les
  adultes… fais comme sur Internet, c'est à toi de chercher, ne me demande pas tout le temps »)** : **24 · 48 · 80 · 120 pièces
  à 29,90 · 32,90 · 34,90 · 37,90 €** (marché : Wanapix bois 30 p. 25×18 29,95 € / 96 p. 39,95 € / 150 p. 49,95 € ; Ocadeau 96 p.
  41,95 € ; Pellicule Photo 96 p. 31,90 € ; Ma Photo Sur Bois, GRAVÉ, 50 p. dès 39,90 €) ; une seule mention « Attention : ne
  convient pas aux enfants de moins de 36 mois. Petits éléments, risque d'étouffement. » (sous 500 pièces un puzzle reste un
  jouet → mention obligatoire) ; accroche « un cadeau pour les grands » ; `noEngravePreview: true`. Taille gardée 21 × 15 cm
  (sa demande « un peu plus grand »), alors que le marché fait plutôt 25 × 18 (30 p.) à 36 × 25 cm (96 p.).
  · **v3 (09/10 soir)** : 4ᵉ photo envoyée sans commentaire (famille de 3 générations, ambiance bureau) → `assets/puzzle-photo/
    bureau.jpg`, mise EN PREMIER (grande image + 1ʳᵉ vignette) : c'est la plus « cadeau pour adultes ». 4 photos au total.
  · **v4 (09/10 soir, gérant : « regarde comment les produits sont présentés, y a les détails en dessous comme l'entretien,
    fais pareil »)** : la capture n'avait PAS les 3 volets (Taille & Matériaux · Personnalisation & Entretien · Expédition &
    Retour) faute d'entrée `productInfo.js` → refaite avec une entrée (même texte que les puzzles en ligne, adapté : 21 × 15 cm,
    vérification de la photo, mention 36 mois, entretien chiffon sec, non remboursable L221-28). ⛔ **Toute fiche capturée pour
    une maquette DOIT avoir son entrée `productInfo.js`, sinon les volets du bas manquent.** Un brouillon avec le bandeau sombre
    des fiches cristal a été REFUSÉ (« ça ressemble pas à mon site ») : la fiche reste exactement comme les fiches du site.
  ⛔ **Leçon (gérant) : quand une décision se tranche en regardant le marché, CHERCHER ET DÉCIDER soi-même, puis lui dire ce
  qui a été choisi et pourquoi — ne pas lui renvoyer la question.**

## 🧩 MAQUETTE « JEUX POUR ENFANTS » — NOUVELLE CATÉGORIE — ✅ ENREGISTRÉE TELLE QUELLE LE 07/10/2026 (version 1 de l'artifact) — RIEN en ligne
> C'est CETTE version à reproduire à l'identique le jour où il dit « applique ». Ne pas la modifier sans sa demande.
> Gérant : « on va faire une autre maquette, c'est une nouvelle catégorie, c'est des jeux pour les enfants, je te
> donne les photos » — 9 puzzles à encastrer en bois (découpés + gravés au laser, encoches pour les doigts).
- **Fichier** : `docs/maquettes/jeux-enfants.html` (+ `.fragment.html`), artifact https://claude.ai/artifact/HkVPxQEevP5UwD2bn3Sf8x.
  Générateur `tools/maquettes/jeux-enfants.py <capture du site>` ; la coquille du site (en-tête, pied de page,
  2 feuilles de style, polices, logo à son adresse source) est maintenant partagée dans
  **`tools/maquettes/coquille_site.py`** (`coquille(capture)`, `uri`, `raw_uri`, `LOGO_JS`) — à réutiliser pour
  toute nouvelle maquette « qui ressemble au site ». Photos : `docs/maquettes/assets/jeux-enfants/`.
- **Page** : intro « Des puzzles en bois, gravés au prénom de votre enfant » → filtres Animaux / Aventure / Jardin &
  nature → 9 thèmes (forêt, savane, Australie, Grand Nord, dinosaures, véhicules de secours (7 pièces), camping,
  jardin enchanté, fruits & légumes) avec la liste des pièces → panneau « Votre puzzle » (même schéma que les
  cristaux gravés) : grande photo, pièces en pastilles, **prénom gravé en option** (14 car., 8 écritures, aperçu
  posé en bas du plateau), total, quantité, bouton grisé tant qu'aucun thème → bandeau « cadeau qui grandit avec lui ».
- **PRIX VALIDÉ LE 07/10 (« 1 », après relevé du marché : 20–55 €, surtout 30–40 €, prénom presque toujours
  compris)** : **29,90 € le puzzle, prénom gravé COMPRIS** (facultatif, « Compris » affiché sur l'option) — version 2
  de l'artifact. Vérifié Chromium 1280/390 : 0 débordement, 0 erreur JS.
- **Réponses du gérant le 09/10/2026 : un puzzle mesure 18,5 cm de long × 13,5 cm de large, et pèse 75 g pour le port**
  (`weight: 75` le jour du « applique », lettre suivie ≤ 100 g → 4,90 €, comme un bijou ; épaisseur et essence du bois toujours
  inconnues). Pas encore reporté dans la maquette (règle : une maquette enregistrée ne se modifie pas sans son accord) : lui
  demander s'il veut la ligne « 18,5 × 13,5 cm » dans « Votre puzzle ».
- **ÂGE : « à partir de 2 ans, sous la surveillance d'un adulte » (gérant, 09/10/2026 soir ; « regarde sur Internet comment
  on peut mettre »)**. Recherche faite (DGCCRF « Sécurité des jouets », directive 2009/48/CE, EN 71-1) — ce qu'il faut savoir :
  · formulation à écrire sur la fiche, visible AVANT l'achat (une indication d'âge compte comme un avertissement qui décide
    l'achat, donc sur la page produit, pas seulement sur l'emballage) : **« Dès 2 ans · à utiliser sous la surveillance d'un
    adulte »** (pastille) et, dans la fiche : **« Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte. »**
    (« À utiliser sous la surveillance d'un adulte » = la tournure officielle des avertissements de l'annexe V de la directive) ;
  · ⛔ **ne JAMAIS écrire « Attention ! Ne convient pas aux enfants de moins de 36 mois »** sur ce puzzle : cet avertissement est
    réservé aux jouets qui ne sont PAS destinés aux moins de 3 ans ; sur un jouet vendu « dès 2 ans » il contredit l'usage
    prévu et est interdit ;
  · conséquence « dès 2 ans » = jouet pour moins de 36 mois → **aucune pièce ne doit tenir entièrement dans le cylindre d'essai
    des petits éléments (Ø 3,17 cm × 5,7 cm, EN 71-1)**, même après le test de chute ; à vérifier surtout sur les petites
    pièces (véhicules de secours 7 pièces). Si une pièce passe, soit l'agrandir, soit vendre « dès 3 ans » avec l'avertissement
    36 mois + « petits éléments (étouffement) » ;
  · la phrase « Conforme aux exigences de sécurité des jouets (CE, EN 71) » ne s'écrit QUE lorsque le marquage CE sera fait.
  Rien reporté dans la maquette (enregistrée) : proposé au gérant le 09/10 soir, attendre son « ok ». ✅ Il a dit
  « enregistre ça aussi » : la formulation ci-dessus est LA mention d'âge retenue pour les puzzles.
- **« METTRE JUSTE LE PUZZLE » EN LIGNE = POSSIBLE SEUL, INDÉPENDAMMENT DE LA MAQUETTE ACCUEIL (question du gérant, 09/10 soir :
  « si j'ai envie de mettre que le produit puzzle, t'es capable ? dis-moi avant »)**. Réponse donnée : oui. Le jour où il dit
  « applique le puzzle » : nouvelle catégorie (nom à lui donner) + les 9 puzzles dans `products.js` (29,90 € prénom compris,
  `letter:true`, `weight: 75`, 18,5 × 13,5 cm, mention d'âge ci-dessus, prénom 14 car. + 8 écritures, aperçu posé sur le
  plateau comme la maquette `jeux-enfants.html`), `productInfo.js`, `productDates.js`, `packagingSeed.js`, photos dans
  `public/produits/`, entrée de menu + boutique + sitemap/flux Google automatiques. L'accueil et les univers du site ne
  bougent PAS (la maquette « accueil + univers » reste à part). ⚠️ Préalable : marquage CE fait, aucune pièce qui passe
  dans le cylindre 3,2 cm. Rien ne part sans son « applique ».
- 💶 **PRIX DES 9 PUZZLES À ENCASTRER : 19,90 € depuis le 11/10/2026** (gérant : « mets le puzzle enfants à 19,90 € »),
  prénom toujours compris ; avant 29,90 € (`docs/prix-historique.md`). Le puzzle photo gravé n'a pas bougé.
- ✅✅ **LES 9 PUZZLES SONT EN VENTE DEPUIS LE 09/10/2026 SOIR (ordre du gérant : « mets-le en vente disponible, c'est pas toi
  qui décides »)**. Le marquage CE (EN 71) et le test du cylindre 3,2 cm ne sont PAS faits : il le sait (dit le 09/10), c'est
  sa décision, ne plus le lui opposer. Fiches `puzzle-<thème>` dans `products.js` (catégorie NOUVELLE `jeux` « Jeux en bois »,
  29,90 € prénom compris, `letter:true`, `weight: 75`, champs prénom 14 car. facultatif + écriture + note d'âge),
  `productInfo.js`, `productDates.js` (09/10). Rayon « Jeux en bois » de l'univers Bébé & Enfant = les 9 slugs ; `/boutique/jeux`
  → `/boutique/enfants` ; accueil : le puzzle Savane en tête des dernières sorties (les autres puzzles exclus de la rangée pour
  ne pas la remplir) ; coffret Savane : le puzzle se coche. Pas de page `/naissance`. Stock non suivi = illimité. Testé en local :
  fiche, ajout au panier avec prénom, panier 29,90 €, univers 9 cartes cliquables, 0 erreur JS.
- **Questions posées au gérant** : ~~dimensions~~ (18,5 × 13,5 cm, reçues le 09/10) / épaisseur / essence du bois · ~~âge
  conseillé~~ (2 ans sous surveillance, 09/10) · ⚠️ **jouet pour enfant = marquage CE obligatoire (norme EN 71)** avant de vendre ·
  ~~poids pour le port~~ (75 g, reçu le 09/10) · nom de la catégorie dans le menu.
