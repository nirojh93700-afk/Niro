# Site : accueil, univers, audits, SEO, guides, domaine

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## 🔴 MENU DU TÉLÉPHONE INVISIBLE SUR iPHONE — 10/12/2026, de 9 h 36 au soir (0 vente ce jour-là, 17 la veille)
- Capture du gérant à 21 h 33 : la croix du menu est affichée (menu « ouvert ») mais rien ne s'affiche.
- Cause : `.header{overflow-x:clip}` ajouté le matin avec le menu déroulant (commit cdcf9181). Sur Safari, couper un seul
  axe coupe aussi l'autre : le menu du téléphone (`.nav.open`, posé SOUS l'en-tête) était coupé. Chrome ne le fait pas :
  mes essais (Chromium seulement, pas de moteur Safari ici) passaient.
- Corrigé : règle retirée. Sans elle, avant le chargement du JavaScript, un panneau peut dépasser de 29 à 56 px entre
  901 et 1024 px de large pendant une fraction de seconde (`caler()` le replace ensuite).
- ⛔ **Jamais `overflow: clip / hidden` sur `.header`** (le menu et la recherche s'ouvrent dessous). ⛔ **Tout changement
  de l'en-tête ou du menu se vérifie sur le vrai iPhone du gérant AVANT de dire que c'est bon** : le lui demander.
- Chiffres du 10/12 (Gestion › Visiteurs) : 180 visites, 4 ajouts au panier (38 la veille), 1 paiement commencé, 0 vente.

## ❓ MAQUETTE « QUESTIONS-RÉPONSES CRISTAL ET VERRES » (pour être cité par les IA) — 28/11/2026 (gérant : « oui » à l'audit IA puis « Ok » à la maquette) — ✅ ENREGISTRÉE TELLE QUELLE LE 28/11/2026 (« Enregistre ») = VERSION 1 de l'artifact, CELLE à reproduire au « applique », ne plus la modifier sans sa demande. RIEN en ligne
- Constat du 28/11 : Google bloque les recherches automatiques (page « trafic exceptionnel »), Bing renvoie de faux résultats aux robots ; vu par Tavily : le site est bien lu (≈ 30 pages, 4,8/5 · 313 avis), sorti en 1er sur « Niv Création », mais ABSENT des recherches de produits (« bloc cristal photo 3D », « verre à whisky gravé » : Amazon, Etsy, Callie, Photogravia, Minacieli, YourSurprise). Accès réseau www.google.com, www.google.fr, www.bing.com, search.brave.com, www.perplexity.ai ajouté à l'environnement Default.
- https://claude.ai/artifact/Jiix9Nn2Fgn44eYYU3mK5N · `python3 tools/maquettes/faq-ia.py <capture> <sortie>` (capture = HTML + 3 CSS de /boutique/cristal et /boutique/verres en ligne). Bloc « Vos questions » en bas de chaque page univers : cristal 8 questions (tailles en tableau, photo à envoyer, décor non gravé, gravure blanche, socle 14,90 / 19,90 €, texte +5 €, 3 à 5 jours ouvrés, entretien) · verres 7 (blanc mat givré, lave-vaisselle, prix de gravure verre 1 / suivants, photo ou logo, tableau des verres, fond du verre +7 €, livraison dès 60 €) + données FAQPage pour Google.
- ⚠️ À faire valider : « le décor n'est pas gravé » (règle du 23/11 : le fond PEUT se graver sur demande, avec aperçu). Au « applique » : réponses lues dans le catalogue (prix jamais en dur).

## 📡 BING WEBMASTER TOOLS + INDEXNOW — 24/11/2026 (gérant : « branche IndexNow »)
- Search Console : contact.nivcreation@gmail.com ajouté PROPRIÉTAIRE (le site était sur le compte perso). Bing Webmaster Tools : site importé depuis Search Console avec le compte du site, plan du site soumis (167 adresses, 0 erreur).
- IndexNow : `src/lib/indexNow.js` (clé publique `7f8fc88e140177843ad7d2b9734ec706`, fichier `public/<clé>.txt`), lancé par le battement toutes les heures (`claimJob("indexNow", 60 min)`) : compare le plan du site + l'empreinte de chaque fiche (nom, prix, photo, badge) au passage précédent (`jobNotes.indexNow`) et envoie à api.indexnow.org les adresses nouvelles / modifiées / retirées ; le 1er passage envoie tout. L'état n'avance que si l'envoi est accepté (200 / 202). Seulement sur https://nivcreation.fr.

## 🏛️ PAGE À PROPOS ENRICHIE — ✅ EN LIGNE LE 24/11/2026 (« applique », maquette https://claude.ai/artifact/Nr46B2aRXE5QYHvXTSUNHk)
- `src/app/a-propos/page.jsx` (CSS `.ap2` fin de globals.css, générateur de la maquette `tools/maquettes/a-propos.py`) : héros + 3 points, six familles (liens), 4 étapes, matières, garanties (note des avis LUE EN DIRECT comme /avis, seuil de livraison et délai lus dans les réglages), 5 questions (FAQPage), identité (SIRET, contact) + données AboutPage / Organization avec les 2 politiques de retour. ⛔ Aucun nom de personne, atelier « en France ». Le texte « À propos » de Gestion (`settings.apropos`), s'il existe, s'affiche sous le héros. Photos de l'atelier : à fournir par le gérant (pas encore sur la page).

## 🧭 AUDIT DU 13/11/2026 + MAQUETTE « LE SITE REFAIT » (gérant : « fais une vraie audit du site… refaire le site organisé correctement, toutes les mises en page, l'accueil… une vraie maquette, sans toucher au site ») — ⛔ ACCUEIL REFUSÉ, LE RESTE ENREGISTRÉ POUR PLUS TARD (13/11/2026), RIEN en ligne
- ⛔✅ **SA RÉPONSE DU 13/11/2026 : « j'aime pas l'accueil, on va laisser comme c'est, les restes enregistre pour plus tard »** : l'ACCUEIL du site reste
  tel qu'il est en ligne, ne plus proposer cet accueil refait (ni ses blocs : tuiles des 8 univers, vitrine à onglets, « En ce moment », accueil raccourci). Le RESTE de la
  maquette (page de catégorie, fiche produit, Créez le vôtre, panier, avis, menu, barre du bas, pied de page, lien de rétractation) est ENREGISTRÉ TEL QUEL = version 1
  de l'artifact, pour plus tard : ne pas le modifier, ne rien appliquer, ne pas le relancer ; c'est LUI qui en reparle.
- **Artifact** https://claude.ai/artifact/9G8KcTBKPQnwUMtC4tfTh8 (v1) · relevé du catalogue EN LIGNE `python3 -I tools/maquettes/site-refait-releve.py <sortie>` (pages `/boutique/<univers>` : 91 créations,
  prix du jour, photos 360 px) → `python3 tools/maquettes/site-refait.py <sortie>/catalogue.json <sortie>/img <sortie>/grand <sortie>/maq` (2,3 Mo, non commité). Sept vues : Accueil · Catégorie
  (les 8 univers + toute la boutique) · Fiche produit (Collier Cœur gravé, vrais prix et textes) · Créez le vôtre (7 outils, maisonnette comprise) · Panier · Avis · « Ce qui change ».
- **Audit** `docs/audits/audit-2026-11-13.md` : 0 ❌ · 7 ⚠️ connus (pas de CSP · Google Analytics sans demande d'accord · 38 prix barrés permanents · accueil et cristal 4,4 Mo · contraste de 34 éléments).
  **Nouveau, trouvé en vérifiant les règles sur Internet : depuis le 19/06/2026 (ordonnance du 05/01/2026, art. L221-21) la rétractation doit pouvoir se faire EN LIGNE par une fonction du site**
  pour les articles non personnalisés ; le site n'a qu'un texte et un e-mail. Contrôle ajouté à `tools/audit-complet.mjs` (❌ tant qu'il n'y a pas de lien `/retractation` ou équivalent).
  RIEN corrigé sur le site : à faire sur son mot (page « Me rétracter d'une commande » : n° de commande, e-mail, article ; accusé de réception par e-mail), à faire valider par un professionnel.
- **Constats d'organisation (mesurés sur le site en ligne, téléphone 390 px)** : accueil 18,7 écrans, 12 blocs, 220 liens produits ; à l'arrivée 4 choses sur le titre (fenêtre −10 %, 2 boutons
  flottants, bulle « Nouveauté ») · menu d'ordinateur 16 entrées sur 2 lignes (en-tête 214 px) · fiches 13 à 18 écrans, « demande particulière » AVANT le titre et le prix, réassurance 3 fois, pas de
  bouton d'achat toujours visible · « Toute la boutique » 19 écrans (91 cartes d'un coup) · page Avis 66 écrans · pied de page ≈ 2,5 écrans · les 7 créateurs n'ont pas de place.
- **Ce que propose la maquette** : ligne « −10 % » à la place de la fenêtre à l'arrivée · accueil ≈ 7 écrans (cristal → ruban → 8 univers en tuiles photo → UNE vitrine à onglets, 2 lignes qui
  glissent → Créez le vôtre → « En ce moment » Noël / carafe / marque-pages → Trouver un cadeau en 2 étapes → avis + confiance une fois → sur mesure) · menu 7 entrées (Boutique ▾ · ✦ Créez le vôtre ·
  Cristal photo 3D · Offrir ▾ · Promotions · Idées & conseils · L'atelier ▾) · téléphone : barre du bas (Accueil · Boutique · Créer · Favoris · Panier) à la place des boutons flottants, menu avec les
  8 univers en photos · rayon : 12 cartes puis « Afficher les autres », Budget et Tri en 2 menus · fiche ≈ 4,5 écrans : nom court, prix, choix numérotés, total + « Ajouter au panier » collés en bas,
  le reste en volets · avis : 6 puis « Afficher plus » · pied de page en volets · lien « Me rétracter d'une commande ». Logo = fichier d'origine, même taille, au milieu ; couleurs et polices du site.
  Vérifié Chromium 390 / 1280 : 0 erreur, 0 débordement, 9 vues, total de la fiche 30,11 € (22,41 + 2 faces + sac), panier, filtres.
- **Proposé par moi, à valider** : la barre du bas (remplace « La boutique » / « Une question ? » flottants, qu'il avait choisis) · la fenêtre −10 % qui ne s'ouvre plus toute seule · le mur de
  toutes les créations retiré de l'accueil · les blocs par famille (bijoux, verres, bébé, marque-pages, carafe) réunis · le menu à 7 entrées · le nom court en titre de fiche (le titre long reste pour
  Google). ⛔ L'en-tête du site reste intouché tant qu'il n'a pas dit « applique ».

## 🧰 LOT DU 09/11/2026 SOIR — SITE 1, 4, 7, 8, 9 + GESTION 1 À 6 (gérant : « tu me fais ça », numéros choisis dans ma liste) — CONSTRUIT SUR LA BRANCHE DE TRAVAIL `claude/cool-maxwell-qh1kcw`, PAS EN LIGNE : attendre son « mets en ligne » (puis fusion vers `claude/site-product-overview-1t2de`)
- **Site** : ① provenance des commandes (`src/lib/provenance.js`, `ProvenanceCapture.jsx`, `metadata.prov` → `order.provenance`, pastille « Venue de » + filtre dans la file,
  carte dans la fiche commande, page Gestion → Marketing → « D'où viennent les ventes » `/gestion/provenance` avec les liens à copier pour les bios, ligne 6 ter de
  Confidentialité, `npm run test-provenance`) · ④ recherche dans l'en-tête (loupe à droite sur ordinateur, À GAUCHE sur téléphone pour ne pas passer sur le logo ;
  `/boutique?q=` sans accents, plusieurs mots) · ⑦ « hypoallergénique » / « chirurgical » retirés (FAQ + `sansAllegations` dans `catalog.js` pour les descriptions
  enregistrées dans Gestion) · ⑨ « Me prévenir si le prix baisse » sur la fiche (`AlertePrix.jsx`, même API que Mes favoris, connexion demandée) · ⑤ tuile Maison : déjà corrigée avant.
- **Gestion** : ① une facture de matériel remplit le stock de Matériel (`mat:<id>` dans `/api/admin/purchases`, à la PIÈCE, pas compté en dépense) · ② « à racheter »
  calculé sur 60 jours de ventes (`src/lib/reachat.js`, `reachatServeur.js`, `/api/admin/reachat`, pastille sur Stock & achats, panneau en tête d'Achats & factures,
  `npm run test-reachat`) · ③ l'agent e-mail voit les devis de l'adresse (`devisDeLAdresse` dans `inbox.js`) · ④ coûts d'achat manquants saisis dans Bénéfices
  (`CoutsManquants`, enregistre le « coût » de la fiche) · ⑤ le matériel habituel du colis se coche dans le formulaire « Expédier » (`FormExpedition`, jamais deux fois) ·
  ⑥ fichier à graver aussi en PNG et PDF (`FichierGravureFormats.jsx`, fabriqués dans le navigateur, 600 points par pouce, 60 × 30 mm).
- **Site ⑧ langues sur les fiches à part** (carnet, marque-pages, gobelet, cristaux déjà gravés) : `src/components/LangueFiche.jsx` (pont vers `LangueGravure`), une langue par article du
  panier, mêmes clés à plat (`langue`, `langueCles`, `<clé>`, `<clé>Source`, `tradOk`, `direct` ; carnet `cnFaceHaut…`, marque-pages `mp1FaceHaut…`, gobelet `gt1…`, cristal `texte` /
  `zPrenom` / `zVille`), bouton grisé tant que la case n'est pas cochée (vérifié au navigateur 390 / 1280 sur les 4 fiches), refus au paiement par `manqueLangue`, aucun supplément.
  Limites : marque-pages = une langue pour toute la ligne ; aperçu à pastilles du gobelet sans l'écriture de la langue ; e-mail 🛎️ avec la clé brute quand il y a plusieurs textes ;
  texte vertical des marque-pages en arabe / hébreu / tamoul pas regardé. `sanitizeSpec` garde 80 clés. `npm run test-traduction` (71).
- Gestion ⑧ : le 09/11 soir il a redit « plus tard pour l'accès ».
- 🔴 **STOCK QUI NE BAISSAIT PAS À LA VENTE (gérant, 09/11 soir)** — deux causes trouvées dans le code, corrigées sur la branche de travail :
  ① la vente, Gestion et les achats lisaient le stock dans le cache de 60 s de leur instance puis réécrivaient le document ENTIER → une copie périmée effaçait la baisse
  d'une autre instance. Maintenant TOUTE écriture passe par `modifierStock(fn)` (`stock.js` : lecture fraîche + écriture dans une transaction Firestore ; base muette = rien
  n'est écrit) : `setStock`, `adjustStockMany`, `decrementMany`, `ajouterRate`, `annulerRate` ; Gestion lit en frais (`getStockMap(true)`).
  ② la liste envoyée à Stripe était coupée à 480 caractères → gros panier = texte illisible = rien retiré. Maintenant `src/lib/stockMeta.js` (`decouperStock` sur les clés
  `stock`, `stock2`…, `lireStockMeta`, `texteStock`), `npm run test-stock-meta`. ⛔ Ne jamais écrire le stock autrement que par `modifierStock`.
  Rappel donné au gérant : un produit sans stock saisi (« non suivi ») ne baisse jamais : carnet, puzzles, verre à vin 47 cl, cocktail, tumbler, supports téléphone,
  porte-serviettes, cartes étapes, veilleuse prénom, photophore, 2 options de la décoration de Noël (relevé du 09/11). Emballages / matériel : baissent à « Valider » ou à « Expédier ».
- ✅ **LOT MIS EN LIGNE LE 09/11/2026 SOIR (« Oui mets en ligne et prépare-moi la liste », fbe32f3)** + écran **Gestion → Stock & achats → « Stock à recompter »**
  (`/gestion/recomptage`, API `/api/admin/recomptage`, `src/lib/recomptage.js`) : tout ce qui s'est vendu depuis le début par ligne de stock (pièces, commandes, dernière
  vente, annulées à part), le chiffre de Gestion et un champ « Compté » qui enregistre le vrai stock ; onglet « Vendus sans stock saisi ». Le gérant recompte lui-même.
- ⛔ Gestion ⑦ (42 vieilles promos) : PAS touché (il l'a exclu). Gestion ⑧ (accès limité pour une aide) : PAS construit, question reposée (il l'avait mis « pour plus tard » le 08/11).
- www.nivcreation.fr redirige DÉJÀ vers nivcreation.fr (vérifié le 09/11) ; flux Google `flux-google.xml` répond (91 produits) ; médiateur : son adhésion d'abord.
- ⚠️ Environnement « Crafia » : npm passe seulement par le relais → `NO_PROXY=localhost,127.0.0.1 no_proxy=localhost,127.0.0.1 npm_config_noproxy=localhost,127.0.0.1 npm ci`.

## 🔤 TITRES GOOGLE DU GOBELET ET DE /naissance — 06/11/2026 (audit : titre de 92 caractères, titres en double) — ✅ EN LIGNE
- Gobelet : `title` « Gobelet isotherme gravé 40 oz : prénom, dessin ou photo » (55 + « | Niv Création » = 70) ; c'est aussi le H1 de la fiche.
- `/naissance` : « Plaque de naissance en bois gravée, fille ou garçon » (la fiche `plaque-de-naissance` garde son titre).
- Règle : un `title` ≤ 55 caractères (le site ajoute « | Niv Création »), choisi par le gérant parmi des propositions.

## 🏠 ACCUEIL : VERRES JUSTE APRÈS LES BIJOUX, MARQUE-PAGES APRÈS LES NOUVEAUTÉS, GOBELET 2ᵉ — ✅ EN LIGNE LE 06/11/2026 (« tu peux mettre en ligne »)
- Ordre : cristal → ruban → bijoux → **Verres, carafes & gobelet** (titre, phrase et lien renommés avec le gobelet, `page.jsx` + libellé de
  l'interrupteur dans `AppearanceAdmin`) → Les dernières sorties (**verre à whisky, gobelet, puzzle Savane** en tête, puis par date) → marque-pages →
  Bébé & Enfant… Maquette https://claude.ai/artifact/Y1eExUKqQ69UJkf9za54L3 (`tools/maquettes/accueil-mpb-apres-nouveautes.py`).
  Les 5 photos du bloc des verres restent whisky · cocktail · vin · flûte · carafe (question posée : ajouter le gobelet en photo ?).

## 🔎 AUDIT EXTERNE DU 04/11/2026 — CORRECTIONS MISES EN LIGNE LE SOIR MÊME (gérant : « commence par les prix, montre-moi avant de pousser »)
- **Promotions** (4a3c9daa) : `/offres` lisait les promos BRUTES → 42 vieilles « remises rapides » bijoux de juin (ignorées partout ailleurs par
  `stripBijouxPromos`) donnaient « -0 % », « -1 % » et 15,90 → 15,92 €. La page passe par `stripBijouxPromos` comme la fiche et le paiement ;
  `ProductCard` / `ProductDetail` n'affichent un badge que si remise ≥ 1 % et prix barré > promo ; « quantités limitées » retiré. Les 42 promos
  restent en base (inutiles) : à supprimer dans Gestion → Promotions sur son mot.
- **Textes légaux** (6b1d56e5) : hébergeur = Google Ireland / Firebase (plus Netlify) ; Confidentialité déclare Google Analytics (§5, §7) ; CGV :
  carte / PayPal / Klarna selon disponibilité, paragraphe frais de livraison (45 € bijoux, 60 € verres), lien RLL ec.europa.eu RETIRÉ (plateforme
  fermée le 20/07/2025) ; Retours : garantie légale 2 ans sans délai de signalement, « photo sous 24 h / 14 jours » → « dès réception »,
  frais d'annulation = 10 € partout, « validation de l'aperçu » → « lancement de la fabrication ». Médiateur : FAIT le 10/11 (CM2C, voir en tête).
- **« Sans nickel »** (e64fad75) : retiré des 2 fiches (Collier Enveloppe, Médaillon Cœur ouvrable) et de la FAQ (le 316L contient du nickel) ;
  la FAQ renvoie à la matière de chaque fiche (316L ou 304). 1er déploiement Firebase en échec (2 min 22), relancé par ce commit.
- **Reste de l'audit, à faire sur son mot** : accueil 22 Mo (87 images du mur préchargées : `MurUnivers` sans `loading="lazy"` ; le PNG
  `Gemini_Generated_Image_rdfslxrdfslxrdfs.png` du numéro de table eucalyptus fait 5,1 Mo ; `/_next/image` répond 404 en prod, aucune page
  n'utilise l'optimiseur) · www.nivcreation.fr (plan domaine dans EN-ATTENTE) · en-têtes de sécurité absents · avis sans date affichée ·
  « Fait main en France » sur l'accueil.

## 🌐 DOMAINE nivcreation.fr À SORTIR DE HOSTINGER AVANT LE 28/03/2027 — 22/10/2026 (gérant : « quand je te demanderai, tu me diras »)
- Compte Hostinger restreint définitivement : plus de renouvellement possible chez eux. Plan sûr, SANS coupure, détaillé dans
  `docs/EN-ATTENTE.md` (« DOMAINE nivcreation.fr ») : captures DNS → Cloudflare DNS gratuit (nuage gris) → serveurs de noms changés
  dans hPanel (DNSSEC off) → transfert du domaine chez OVHcloud en gardant les serveurs Cloudflare. ⛔ Jamais de transfert tant que
  les DNS sont chez Hostinger. Le redonner tel quel quand il redemande.

## 👁️ MASQUER UNE CATÉGORIE OU UN RAYON ENTIER — ✅ EN LIGNE LE 22/10/2026 (« applique », maquette https://claude.ai/artifact/Poz1FxBbtpTtGWhFi16nk3)
- Gestion → Catalogue → **Visibilité sur le site** (`/gestion/visibilite`, API `/api/admin/visibilite`) : interrupteur par catégorie (univers)
  et par rayon, fenêtre de confirmation (produits qui partent, produit rangé aussi ailleurs, onglet du menu), « Masqué depuis le … ».
- Réglage = section `visibilite` du catalogue (`getVisibilite` / `setVisibilite` en fin de `stock.js` : lecture fraîche, écriture de cette
  seule section, clé par clé). Règle pure `src/lib/visibilite.js` (`retiresParGroupe`, `rayonsDe`, `cleRayon` → « maison:bougeoirs »),
  appliquée dans `getCatalog` (produits retirés partout, fiches 404) et `getCatalogAdmin` (`masqueGroupe` → pastille « masqué · rayon X »
  dans Produits & stock). Catégorie masquée : onglet du menu, lien du pied de page, page `/boutique/<id>` (→ /boutique), plan du site,
  entrée « 💎 Cristal » si c'est le cristal. Un produit rangé dans un rayon masqué disparaît du site entier (une seule fiche).
  Un produit masqué SEUL reste masqué quand son groupe revient. `npm run test-visibilite` (11 vérifs).
- 🔴 **Pourquoi son « Masqué » de Gestion n'avait pas pris (Veilleuse Arbre de Vie Ronde)** : le formulaire du produit gardait l'ancien
  « visible » après « Retirer du site » (clé React = slug seul) et le renvoyait au prochain « Enregistrer ». Corrigé : le formulaire se
  recharge, et `hidden` n'est envoyé que si la case a changé. `saveProductEditAtomic` lit maintenant en frais et n'écrit que
  `overrides` + `promos`. La veilleuse ronde garde `retire: true` (masquée quoi que dise Gestion : retirer cette ligne pour la remettre).

## 🔌 PLUS AUCUNE CLÉ USB SUR LE SITE — 02/12/2026 soir (gérant : « je veux plus voir l'USB, tu les masques partout sur le site »)
- Les 3 produits masqués dans Gestion (catalog edit `hidden: true`) : cle-usb-personnalisee, cle-usb-bois-coffret, cle-usb-cristal-3d → fiches en 404, photos et liens disparus partout.
- Code : guide « Clé USB gravée » (`cle-usb-personnalisee-gravee`) marqué `masque: true` dans `src/lib/guides.js` (GUIDES filtré : /idees, page, plan du site, llms.txt) ; rayon cristal « Porte-clés & USB » → « Porte-clés » ; accroche « Petits cadeaux » et descriptions Google des catégories cadeaux / cristal sans « clé USB ». Tuile « Petits cadeaux » : photo de la clé en bois remplacée toute seule (sécurité du 02/12).
- Gardé : « câble USB » des socles LED (pas une clé USB). Pour les remettre : décocher « masqué » dans Gestion + enlever `masque: true` du guide.

## 🖼️ PHOTOS DE PRODUITS : TOUJOURS CLIQUABLES, JAMAIS UN PRODUIT MASQUÉ — 22/10/2026 (gérant : « quand je te demande de faire une audit… je peux même pas cliquer sur les photos pour aller dans les articles, et il y a un article que j'ai même pas mis, t'as laissé la photo »)
- « Nos coups de cœur » (ex « Nos réalisations », bas de CHAQUE fiche, `TrustSection.jsx`) montrait 4 photos fixes, sans lien, dont la Lampe Arbre de Vie MASQUÉE.
  Maintenant : `REALISATIONS` (candidats) + `realisationsVisibles(catalogue, slug)` côté serveur (`produit/[handle]/page.jsx`) → seulement
  des produits EN VENTE, jamais la fiche ouverte, chaque photo = lien vers sa fiche.
- Aussi : tuile du guide « Déco lumineuse » sur `/idees` (`imageGuideVisible`, photo prise dans une carte dont le produit est en vente),
  photo d'en-tête des pages univers (`R.lienPhoto`), photo de `/a-propos`, photo animée de `/cristaux` → liens vers leur fiche.
- ✅ **CONTRÔLE AJOUTÉ À L'AUDIT : `npm run audit-photos`** (`tools/audit-photos.mjs`, `--site` possible) : lit tout le plan du site, signale
  ❌ toute photo d'un produit qui n'est pas en vente et ⚠️ toute photo de produit sans lien vers sa fiche (hors galerie de la fiche et tuiles
  de choix). ⛔ **« Vérifie mon site » / « fais un audit » = `npm run audit-complet`** (il lance aussi audit-site et audit-photos), voir la règle du 05/11 en tête de fichier.
- 🔴 **02/12/2026, 20 h 29 — ENCORE UNE PHOTO DE PRODUIT MASQUÉ** (capture du gérant : « pourquoi t'as mis cette image le produit il est masqué,
  je veux que tu fasses une audite pour voir s'il y a d'autres problèmes comme ça ») : la tuile **« Maison & Déco »** de l'accueil (« Nos univers »)
  montrait le **photophore fée** (`/produits/photophore-fee-1.jpg`, produit `photophore-fee-bois` MASQUÉ). Cause : la photo de chaque univers est
  ÉCRITE EN DUR dans `src/lib/univers.js` (`img:`) et ne regarde pas si le produit est en vente. `audit-photos` le trouvait, mais il n'avait pas été lancé.
  Audit du 02/12 (171 pages, 7 produits masqués : pyramide cristal, trophée cristal, lampe PSG, arbre de vie lumineux, veilleuse arbre de vie ronde,
  bougeoir mandala, photophore fée) : ❌ tuile Maison & Déco de l'accueil · ❌ grande photo en tête de `/boutique/maison` (même photo, sans lien) ·
  ❌ image de partage (og:image) du guide `/idees/deco-lumineuse-bois` = arbre de vie lumineux masqué. Aucun lien vers une fiche masquée, rien d'autre.
  ⛔ **RÈGLE : toute photo fixe du site (tuile d'univers, en-tête de page, image de partage, guide) doit montrer un produit EN VENTE** — dès qu'un
  produit est masqué, vérifier les photos fixes qui le montrent (`npm run audit-photos` après chaque masquage).

## 📊 ÉTUDE DE MARCHÉ DU CATALOGUE — 26/09/2026 (constat, RIEN appliqué)
> Demande du gérant : « fais une étude de marché par rapport à ses produits ». Dossier
> **`docs/etude-marche-2026-09.md`** + page **`docs/etude-marche-2026-09.html`** (artifact
> https://claude.ai/artifact/VWntbMV3t7VNiadodvW7f2). Complète `docs/prix-marche.md` (verres, 16/09).
> ⚠️ Les fiches concurrentes sont bloquées par le proxy (`EGRESS_BLOCKED`) : prix tirés des extraits
> de recherche, à vérifier avant décision.
- **Au niveau** : verres, carafe, cristal (Zephyr 39→169 €, Rayjan 29,90→119 €), clés USB, plaques
  de naissance, pièce laiton, numéros de table, ronds de serviette, collier puzzle.
- **Sous le marché (pistes, à valider par LUI)** : porte-clés cuir 7,90 € (marché 12,95–13,90) →
  9,90 · veilleuse/lampe arbre de vie 29,90 € (marché 37–49) → 34,90 · bracelets homme cuir/gourmette
  25–30 € (Petits Trésors 35–39) → 34,90.
- **Vigilance** : plaque de porte enfant 29,99 € (marché 19,50–28,50) · menu mariage 34,90 € (pas de
  comparable) · gobelet 40 oz 39,90 € (Etsy 30–45).
- **Bijoux acier** : TOUT le marché inclut la 1re gravure (CadeauGravure 10,90–26,90 € gravure
  incluse ; Petits Trésors/Aismée/Merci Maman gravure offerte). Chez nous +3 € → c'est la question
  ouverte du 14/09, à trancher par le gérant.
- Saisonnalité : recherches « cadeau personnalisé » +145 % déc., +138 % mai, +129 % fév.

## ⏳ MODE « DÉLAI ALLONGÉ » (vacances 2→23 SEPT) — PRÊT, EN ATTENTE DU « LANCE » (30/08/2026)
> Tout est préparé et ÉTEINT. **Quand la gérante dit « lance » (ou « active ») : passer
> `settings.vacation.enabled` à `true`** (POST /api/admin/settings) — rien d'autre à faire, le mode
> s'allume tout seul le 02/09. **PAS de date de fin (choix gérante 01/09)** : il reste allumé
> jusqu'à ce qu'ELLE le désactive (Gestion → Apparence → Mode vacances, case « Activer », ou en
> me le demandant) — son retour est incertain (~23/09, avant ou après). Ne JAMAIS l'activer NI
> le désactiver sans son mot.
- **Déjà réglé dans `settings.vacation`** (enabled:false) : start 2026-09-02, end/resume VIDES,
  texte SANS parler de congés (« Fabriqué à la commande — forte demande — délai de confection actuel
  3 à 4 semaines minimum — commandes traitées dans leur ordre d'arrivée »), cadeau activé
  (« un cadeau surprise est glissé dans chaque commande »).
- **Code déployé (dormant tant que le mode est éteint)** : case au paiement « 🎁 Votre cadeau
  d'attente (offert) » (Surprise / Plutôt femme / Plutôt homme, clé `cadeau`) → stockée sur la
  commande (`cadeauChoix`) → encadré doré dans Gestion + e-mail d'alerte, avec rappel rouge
  **« 🎁🎁 Commande ≥ 80 € → DEUX cadeaux »** (règle gérante).
- Après activation, VÉRIFIER : bandeau + encart fiche/panier affichés, `/api/shipping-config`
  renvoie `vacation.message`, et la case cadeau apparaît au paiement.
- La gérante part en vacances le jeudi 03/09 environ ; elle revient le 23/09.

## 📚 PAGES « IDÉES & CONSEILS » — EN LIGNE (19/08/2026)
> 9 pages de conseil pour le référencement Google, validées puis mises en ligne à la demande
> de la gérante. Adresses : `/idees` (sommaire) + `/idees/<slug>`.
- **Source = les maquettes validées** `docs/maquettes/guide-*.html`. **NE JAMAIS réécrire le contenu
  à la main dans le code** : on modifie la maquette, puis on relance **`node tools/generer-guides.mjs`**
  qui régénère `src/lib/guidesContent.js` (contenu + questions fréquentes extraites). Le générateur
  rend les liens internes, encadre le tableau des prix (défilement mobile) et refuse un lien absolu oublié.
- **Fichiers** : `src/lib/guides.js` (liste, titres/descriptions Google, `getGuide`, `guidePourProduit`) ·
  `src/lib/guidesContent.js` (GÉNÉRÉ) · `src/app/idees/page.jsx` (sommaire) ·
  `src/app/idees/[slug]/page.jsx` (guide + fil d'Ariane + données structurées FAQ) ·
  styles `.guide*` à la fin de `src/app/globals.css` (couleurs du site, aucune couleur en dur).
- **Où on les voit** : menu du haut (« Idées & conseils »), colonne du bas de page, lien discret sous
  chaque fiche produit (`guidePourProduit` choisit le guide selon la catégorie ; aucun lien si rien ne
  correspond), et `sitemap.xml`.
- **Ajouter un guide** : créer la maquette dans `docs/maquettes/`, l'ajouter à `MAP` dans
  `tools/generer-guides.mjs`, ajouter son entrée (slug, nav, title, description, `auto`) dans
  `GUIDES` (`src/lib/guides.js`), régénérer, `npm run build`.
- **🔄 AUTOMATIQUE — RIEN À REFAIRE QUAND LE CATALOGUE CHANGE (19/08/2026, demande de la gérante)** :
  les guides n'ont **AUCUN produit recopié en dur**. Le générateur ne garde que les identifiants
  (slug) + la petite phrase d'accroche ; **nom, photo et PRIX sont lus dans le catalogue en direct**
  (`getCatalog()`) à chaque affichage. Conséquences :
  · un prix changé dans Gestion (ou une promo) se met à jour tout seul sur les guides ;
  · un produit **masqué/supprimé disparaît** des guides → jamais de lien mort ni de vieux prix ;
  · un **nouveau produit se range tout seul DANS LA BONNE SECTION** du guide de sa famille
    (un nouveau collier femme rejoint « Les colliers gravés », un bracelet rejoint « Les
    bracelets à personnaliser »). Règle `auto` par guide (`{category, subcategory, motCle}`
    dans `src/lib/guides.js`, fonction `produitsEnPlus`), puis placement par
    `repartirNouveaux` (`src/lib/guideHtml.js`) : même catégorie + même sous-catégorie +
    même **famille** (1er mot du type/nom : collier, bracelet, verre, lampe…), max 2 par
    section. Ce qui ne trouve pas sa place va en bas sous « Nos autres modèles à découvrir ».
    L'étiquette « Nouveau dans l'atelier » n'est mise que si le produit porte vraiment le
    badge « Nouveau » (sinon « À découvrir ») — on n'annonce pas une fausse nouveauté.
  · ⚠️ **ne jamais écrire un NOMBRE de produits dans le texte d'un guide** (« nos quatre
    modèles ») : la grille s'agrandit toute seule. Corrigé une fois dans `guide-cadeaux-homme.html`.
  → Pour qu'un nouveau produit tombe dans le bon guide, il suffit de lui mettre la bonne
  **catégorie/sous-catégorie** (ce qui est déjà obligatoire, cf. §10 point 4bis). Rien d'autre à faire.
- ⚠️ **PIÈGE À NE PAS REFAIRE** : le guide doit être rendu en **UN SEUL bloc HTML**
  (`guideHtmlComplet` dans `src/lib/guideHtml.js`). Une première version découpait le texte pour
  insérer des composants React au milieu → les morceaux n'étaient plus des blocs HTML complets,
  le navigateur les refermait tout seul → **erreurs d'hydratation React #418/#423 sur les 9 pages**.
  Les grilles sont donc construites en HTML côté serveur (`grilleHtml`), pas en composants.
- **Vérifié avant mise en ligne** : les 9 pages en mobile (390 px) et ordinateur (1440 px) — aucun
  débordement, aucune erreur JavaScript, un seul H1 par page ; 43 images et 52 liens internes testés
  un par un ; titres/descriptions/canoniques présents ; FAQ + fil d'Ariane en données structurées.
- ⚠️ **Connu, ANTÉRIEUR à ces pages** : la page d'accueil produit des avertissements React
  d'hydratation (#425/#418/#423). Vérifié en retirant toutes les nouvelles pages : c'était déjà le cas.
  Invisible pour la cliente, à corriger séparément si la gérante le demande.

### GUIDE « PUZZLES EN BOIS » + ALERTE AUTOMATIQUE (10/10/2026, gérant : « fais les idées et conseils pour les
### nouveaux produits, il faut que ce soit automatique »)
- Nouveau guide `/idees/puzzles-bois-personnalises` (maquette `docs/maquettes/guide-puzzles-bois.html`, artifact
  https://claude.ai/artifact/FRP8v7Pd4XUwEfNG5mkFB1) : puzzles à encastrer (prénom compris, dès 2 ans sous surveillance) +
  puzzle photo gravé (24 à 120 pièces, 36 mois). `auto: { category: "jeux" }` → tout nouveau jeu en bois y entre seul ;
  `guidePourProduit` : catégorie `jeux` → ce guide. Le cristal déjà gravé entre seul dans le guide cristal (catégorie cristal).
- **Alerte automatique** : `catalogAudit` signale maintenant tout produit en vente qu'AUCUN guide ne couvre (type `guide`,
  priorité moyenne → e-mail hebdomadaire de surveillance du catalogue). Vérifié le 10/10 : 0 produit sans guide.
- ⚠️ Préparé et vérifié en local (build OK, guide 200, 10 puzzles liés, lien sur les fiches puzzle, sommaire et sitemap) ;
  mise en ligne sur son « pousse ».

### 4 GUIDES DE PLUS + OPTION PHOTO (19/08/2026) — 13 guides au total
- Nouveaux guides (mêmes règles que les 9 autres) : `/idees/cle-usb-personnalisee-gravee` ·
  `/idees/porte-cles-piece-a-graver` · `/idees/cadeau-enfant-personnalise` ·
  `/idees/porte-stylo-bois-personnalise`. Ils couvrent les 10 produits qui n'avaient aucun guide
  → **les 55 produits ont désormais tous leur lien de conseils** (`guidePourProduit`).
- ⚠️ **Une page par produit = NON** (page pauvre pour Google, et concurrence la fiche produit).
  Un guide = un SUJET avec plusieurs produits dedans. C'est pour ça qu'on a fait 4 pages, pas 10.
- **Option « graver une photo »** ajoutée sur `piece-ronde-laiton` et `porte-cles-cuir-a-graver`
  (demande de la gérante) : un champ `select` **gravure** (Un texte / Une photo) pilote l'affichage
  via `showIfField`/`showIfValue` (mécanisme déjà présent dans `ProductDetail.jsx`). Les champs
  cachés ne sont pas exigés à l'ajout au panier (la validation ne regarde que `visibleFields`).
  ⚠️ Ne PAS écrire « (facultatif) » dans un `label` : le composant l'ajoute déjà quand `optional:true`.

## 🏠 PAGE D'ACCUEIL — NOUVELLE ORGANISATION (appliquée le 21/08/2026, validée par la gérante)
> Maquettes : `docs/maquettes/accueil-mur-tout-en-bas.html` (VERSION B, appliquée) et
> `accueil-vient-d-arriver.html` (version A, gardée de côté). La gérante tient au haut de
> page (cristal + carafe) : **ne pas y toucher**.
- **Ordre** : cristal → carafe édition limitée → bandeau **« Vient d'arriver »** (4 derniers
  produits par date, automatique) → bandeau **« Verres & carafes gravés »** (5 produits fixes :
  whisky portrait, whisky perso, vin, flûte, carafe — lus dans le catalogue en direct) → page
  inchangée (collections, phares, savoir-faire, sur-mesure) → **« mur de l'atelier »** tout en
  bas (TOUTES les créations visibles, 3 rangées qui défilent ; arrêt au survol/toucher, reprise
  auto après 4 s sans clic) → fenêtre flottante nouveautés.
- **Fichiers** : `src/components/home/BandeauAccueil.jsx` (+ `prixBandeau`) ·
  `src/components/home/MurAtelier.jsx` (client, JS pause/reprise) · CSS `.na-*` / `.mur-*` à la
  fin de `globals.css` · branchés dans `src/app/page.jsx` (l'ancienne grande section « Nos
  nouveautés » a été SUPPRIMÉE — elle faisait double emploi et cachait les verres).
- **Dates produits** : `src/lib/productDates.js` (retrouvées dans git). Étiquette « Nouveau »
  auto-éteinte à 30 jours dans `getCatalog` (catalog.js). Cf. règle §10 4ter.
- **Interrupteurs** : `settings.sections.newArrivals` (bandeau nouveautés), `.verresBand`,
  `.mur` — tous par défaut à vrai.
- ⚠️ Les avertissements React #425/#418/#423 de l'accueil sont ANTÉRIEURS (déjà documentés),
  vérifiés identiques avant/après.

## 🏖️ MODE VACANCES — CONSTRUIT ET ÉTEINT (15/08/2026, à activer SEULEMENT sur demande)
> La gérante part bientôt en vacances. **Tout le mécanisme est en place mais ÉTEINT**
> (`settings.vacation.enabled = false` par défaut). **NE JAMAIS l'activer sans sa demande explicite**
> (« active le mode vacances du … au … »). Maquette validée : `docs/maquettes/mode-vacances.html`
> (artifact https://claude.ai/code/artifact/d84e78d4-0f30-440f-b6d5-9d4a52cea804).
- **Principe** : la boutique RESTE OUVERTE (jamais fermée — ventes + référencement préservés) ; le délai
  est annoncé partout : bandeau haut de site (`layout.jsx`), encart fiche produit + panier
  (`VacationNotice.jsx`, alimenté par `/api/shipping-config` → `vacation: null` si éteint), et
  paragraphe dans l'e-mail de confirmation cliente (webhook Stripe). Logique : `src/lib/vacation.js`.
- **Réglage** : Gestion → Apparence → « 🏖️ Mode vacances » — case Activer + 3 dates (début, fin,
  reprise des expéditions) + message personnalisé (sinon message auto avec les dates) + option
  **🎁 cadeau** (« un petit cadeau glissé dans chaque commande passée pendant les congés »).
  Avec les dates, s'allume/s'éteint TOUT SEUL (jour de fin inclus).
- **Pour activer** : cocher dans l'admin OU régler `settings.vacation` (enabled + dates). Vérifié :
  éteint → `vacation:null`, rien nulle part ; le build passe ; rendu réel testé (fiche + panier).

## 🎨 SKILLS DE DESIGN INSTALLÉS DANS LE DÉPÔT — 03/10/2026
> Demande du gérant : « installe pour que ça fonctionne dans toutes les conversations ». Copiés dans
> **`.claude/skills/`** (chargés automatiquement à chaque conversation, rien à réinstaller) :
> **`impeccable`** (pbakaus/impeccable 4.5.0, Apache 2.0 — design/critique/audit/finition d'interfaces) et
> **`ui-ux-pro-max`** (nextlevelbuilder/ui-ux-pro-max-skill — base locale de styles/palettes/polices/règles UX,
> `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<sujet>" --design-system -p "<projet>"`).
- ⛔ **Ils n'autorisent PAS à toucher au site** : la règle « maquette d'abord, rien en ligne sans “applique” »
  reste entière. Ils servent à CONCEVOIR (maquettes, audits). Leurs recommandations génériques (palette bleue,
  style « Swiss ») ne remplacent JAMAIS la charte de la boutique (or #c9a24b / crème / encre) ni le gabarit
  des fiches : en cas de conflit, CLAUDE.md gagne.
- Dossier sans effet sur le build du site (Next ne lit pas `.claude/`).

## ⭐ MAQUETTE « BEST-SELLERS » — ✅ ENREGISTRÉE TELLE QUELLE LE 10/10/2026 (version 1) — RIEN en ligne
- `docs/maquettes/best-sellers.html` (+ `.fragment.html`), artifact https://claude.ai/artifact/N2eUzA3BCz3T9MG5ARJBLn, générateur
  `tools/maquettes/best-sellers.py <capture de l'accueil>`. Étiquette « Best-seller » calculée sur les VRAIES commandes des
  90 derniers jours (hors annulées / remboursées / tests, en pièces), sur les 5 produits les plus vendus, posée partout où leur
  carte apparaît, + rangée « Nos meilleures ventes » juste après « Les dernières sorties ». L'étiquette posée à la main sur le
  Collier 3 Cœurs disparaît sauf s'il est vraiment dans le classement. Classement de la maquette = EXEMPLE (ventes illisibles
  d'ici). Au « applique » : réutiliser le calcul « Produits les plus vendus » de Gestion → Statistiques, côté serveur.
- Même soir : le verre à whisky RESTE en tête des « dernières sorties » (« non c'est bon », après avoir demandé son retrait) ;
  le retrait préparé en local a été annulé sans être poussé.

## 🗂️ ACCUEIL + UNIVERS « MÉLANGE » — ✅ APPLIQUÉE AU SITE LE 09/10/2026 SOIR (« Bah applique la maquette avec le puzzle » → « OK, vas-y »)

> 🔗 **14/10/2026 — TOUTE PHOTO DE L'ACCUEIL MÈNE À LA FICHE DU PRODUIT QU'ELLE MONTRE** (gérant : « quand le client clique sur
> une photo qui lui plaît, il faut qu'il aille directement dans le produit concerné »). Composant `LienPhoto` dans `page.jsx`
> (lien en `display:contents` = mise en page inchangée, produit masqué = pas de lien) : cristal du héros et de l'atelier,
> 3 photos de bijoux, couverts (Bébé & Enfant), carafe, 3 photos de Noël, verre à vin ; coffret : `photos` accepte
> `{src, href, name}`. ⛔ **Toute nouvelle photo posée sur l'accueil doit passer par `LienPhoto`.** ⚠️ Ne pas envelopper une image
> dans un lien sans vérifier les sélecteurs `:first-child` (cas du coffret, recalé dans `univers-site.css`). Restent volontairement
> sans fiche : les tuiles « Pour qui / Occasion » (ce sont des choix du parcours) et les tuiles « Nos univers » (une catégorie).
> **Version appliquée = la maquette AVEC puzzles (v8), puzzles « Bientôt », non achetables** (pas de marquage CE encore ; il n'a
> pas répondu à « Bientôt ou en vente ? », le « vas-y » a été pris au sens de la maquette telle quelle).
> ⏪ **POINT DE RETOUR = commit `44f2f64`** (le site tel qu'il était avant, promis au gérant : « si tu veux revenir en arrière,
> une commande »). Pour revenir : `git revert <commit de l'application>` (ou `git checkout 44f2f64 -- src/app/page.jsx
> src/app/boutique src/app/offrir/page.jsx src/app/layout.jsx src/app/sitemap.js next.config.js` + supprimer `src/lib/univers*.js`,
> `src/components/univers/`, `src/app/univers*.css`), build, push. Les réglages de Gestion, commandes, stock ne sont pas dans le code.
- **Ce qui a changé** : `src/app/page.jsx` (accueil : écrin cristal → ruban → bijoux sur photo → dernières sorties → **« Verres &
  carafes gravés, notre spécialité »** (renommé comme avant et remonté juste après les nouveautés à sa demande, 09/10 soir) → Bébé & Enfant →
  parcours 2 étapes → coffret Savane → carafe → verres → Noël → univers → atelier → mur → avis → sur mesure) ·
  `src/app/boutique/page.jsx` (« Toute la boutique », un rayon par univers ; `?q=` garde une recherche) ·
  `src/app/boutique/[categorie]/page.jsx` (pages univers `bijoux / cristal / verres / enfants / mariage / maison / cadeaux` ;
  `deco` → `maison`, `naissance` → `enfants` redirigés, aussi dans `next.config.js`) · `src/app/offrir/page.jsx` (= le parcours
  avec toutes les idées, `?qui=&occ=` pré-cochent ; `/offrir/<occasion>` inchangées) · `src/app/layout.jsx` (menu du haut = les
  univers, feuilles `univers.css` + `univers-site.css`) · `src/app/sitemap.js` (adresses des univers).
- **Ce qui n'a PAS changé** : `Header.jsx`, `Footer.jsx`, le logo, les fiches produit, le panier/paiement, Gestion, les e-mails,
  `/cristaux`, `/naissance`, les guides, les catégories des produits dans `products.js` (le rangement est une couche
  d'affichage : `src/lib/univers.js`, `UNIVERS` + `rangerCatalogue(catalog)`). ⚠️ **Gestion → Catégories & ordre ne pilote plus
  le menu ni la boutique** (noms/ordre des univers = `src/lib/univers.js`) ; les produits masqués dans Gestion disparaissent bien.
- **Moteur** : `src/lib/univers.js` (rangement identique au générateur ; une création non rangée tombe dans l'univers de sa
  catégorie, rayon « Autres créations » : rien ne disparaît) · `src/lib/universFinder.js` (tuiles photo du parcours, fêtes) ·
  `src/components/univers/` : `Carte` (carte produit + cœur favoris), `Finder` (client : 2 étapes, fêtes ≤ 92 j calculées au
  montage, grisage, « Voir les N idées » → `/offrir?…`), `PageUnivers` (client : rayons, filtres pour qui / budget / tri, menus
  déroulants ≤ 640 px), `UniversPage` (serveur), `Rail`, `MurUnivers`, `Coffret` + `CoffretSavane`, `Reveal` (apparition
  IntersectionObserver + `--hdr` = hauteur de l'en-tête), `UvTabs`/`Crumb`, `icones`.
- **CSS** : `src/app/univers.css` est GÉNÉRÉ par `tools/maquettes/css-univers.py` à partir du CSS du générateur de la maquette :
  tout est préfixé `.mx` (le conteneur des pages refaites), les classes en collision avec globals.css sont renommées `mx…`
  (`btn→mxbtn`, `hero→mxhero`, `frame→mxframe`, `band→mxband`, `noel→mxnoel`, `ic→mxic`, `up→mxup`, `bt→mxbt`,
  `statement→mxstatement`), en-tête/tiroir/menu/pied de page/barre de maquette non repris. `univers-site.css` = adaptations
  (vraies `<img>`, **`.mx{overflow-x:clip}`** : sans lui, sur téléphone, le ruban et le mur élargissaient la fenêtre à 1518 px ;
  `overflow:hidden` casserait les barres collantes). Polices = celles du site (`--font-display` / `--font-body`).
- **Écarts assumés par rapport à la maquette** (dits au gérant) : le **coffret n'annonce PAS « moins 10 % dès 2 pièces »** (la
  remise n'existe pas au paiement — règle « aucune promesse qui ne marche pas » ; total simple des pièces cochées, puzzle grisé
  « bientôt », bouton → rayon Repas & chambre) ; l'avis « 4,8/5 sur 286 » est remplacé par la VRAIE note du site (bloc masqué
  s'il n'y a aucun avis) ; les panneaux déroulants du menu de la maquette n'existent pas (Header.jsx intact) ; « Cristaux déjà
  gravés » = encadré « Bientôt » non cliquable.
- 🔴 **INCIDENT DU PREMIER SOIR (09/10, capture du gérant : la photo Bébé & Enfant énorme et les cartes par-dessus sur téléphone)** :
  `css-univers.py` jetait la RÈGLE ENTIÈRE dès qu'UN de ses sélecteurs touchait l'en-tête/pied de page → la règle
  `@media (max-width:900px){.mxhero,.enf-grid,.cof,.limited,.mxnoel,.at-row,.mxup-head,.foot-news{grid-template-columns:1fr}}`
  avait disparu (à cause de `.foot-news`) : accueil et pages univers restaient en 2 colonnes sur téléphone. Corrigé : les
  sélecteurs sont filtrés UN PAR UN. ⚠️ Le balayage de largeurs ne l'avait pas vu parce qu'il excusait tout élément sous un
  ancêtre `overflow:clip` — et `.mx` en porte un : **le test exclut maintenant `.mx` lui-même des ancêtres qui excusent**, et
  vérifie que `.enf-grid` passe à 1 colonne ≤ 900 px. Leçon : un « ✓ » de test ne vaut rien si le filtre excuse le conteneur racine.
- **Bandeau confiance remis (09/10 soir, gérant : « ils sont où… paiement en plusieurs fois, sécurisé, on avait un petit
  truc »)** : le bandeau `.trust` du site d'avant (note du site, 4 atouts, logos de paiement, « payez en plusieurs fois sans
  frais ») est rendu TEL QUEL entre « Nos univers » et l'atelier, HORS des conteneurs `.mx` (la page a deux `.mx`, `Reveal`
  les gère tous) ; le bloc « avis » de la maquette (note + étoiles) est retiré pour ne pas afficher la note deux fois.
- **Ruban or = réassurance seulement** (gérant, 09/10 soir : « enlève avis dans la bande », puis « livraison gratuite, chaque
  produit est différent, n'affiche pas ») : Gravé en France · Gravé à la commande dans notre atelier · Paiement sécurisé ·
  Livraison suivie · Emballage soigné. ⛔ **Aucun seuil de livraison offerte sur l'accueil** (ni ruban, ni phrase sous les
  bijoux — retirée aussi) : les seuils (45 € bijoux, 60 € verres) restent dans le panier, les fiches et la FAQ. Le bloc carafe
  garde « livraison offerte dès 60 € » comme sur l'ancien accueil.
- 🪟 **FENÊTRE FLOTTANTE « NOUVEAUTÉ ✦ » — MAQUETTE FAITE LE 09/10 SOIR, EN ATTENTE DE SON CHOIX** (gérant : « t'as supprimé le
  bandeau où les produits apparaissaient… tu peux faire en deux fenêtres, comme ça on affiche plusieurs produits, fais-moi une
  petite maquette »). L'ancien accueil avait `NewArrivalsToast` (une carte en bas à gauche, un produit à la fois), retiré avec la
  refonte. Maquette `docs/maquettes/fenetre-nouveautes.html` (+ `.fragment.html`), générateur
  `tools/maquettes/fenetre-nouveautes.py <capture de l'accueil>` (vrai accueil en ligne, polices et photos intégrées) : variante
  **A · deux fenêtres empilées** (un produit chacune, changent ensemble) ou **B · une fenêtre, deux produits côte à côte** ;
  apparaît après 2,5 s, reste 7 s, passe aux suivants, ✕ mémorisé ; sur téléphone posée AU-DESSUS des deux boutons flottants.
  Produits = ceux du rail « Les dernières sorties ». ✅ **TRANCHÉ le 09/10 soir : « ne mets pas 2 fenêtres, tu mets qu'une » →
  `NewArrivalsToast` d'avant (une fenêtre, un produit) REMIS tel quel dans `page.jsx` (6 dernières sorties). Et « deux fenêtres »
  voulait dire LE RAIL « Les dernières sorties » sur téléphone : il montrait UNE carte à 68 % de l'écran → maintenant DEUX cartes
  par écran (`univers-site.css`, `.mx .rail{grid-auto-columns:calc(50% - 9px)}` ≤ 640 px). La maquette A/B reste dans
  `docs/maquettes/` à titre d'archive, sans suite.**
  ✅ **PUIS (09/10 soir, « deux produits de ligne un au-dessus de l'autre » + « t'as pas mis le nouveau produit le puzzle »)** :
  sur téléphone (≤ 640 px) « Les dernières sorties » n'est plus un rail à glisser mais une **GRILLE 2 par ligne sur 3 lignes**
  (les 6 visibles d'un coup, flèches masquées ; `univers-site.css`) — sur ordinateur le rail à flèches reste. Et le **puzzle
  en bois (Savane) est en TÊTE des dernières sorties, étiquette « Bientôt », sans lien ni cœur** (`cartesPuzzles()` dans
  `page.jsx`, puis les 5 dernières créations par date) ; la fenêtre flottante, elle, ne montre que les produits achetables
  (`nouveautesToast`, jamais une carte « Bientôt »).
  ⛔ **MAIS CE N'EST PAS CE QU'IL VOULAIT (09/10 soir, juste après) : « je t'ai dit deux lignes, mais ça doit être comme avant,
  que les gens ils peuvent défiler… de la gauche vers la droite comme avant, mais les deux lignes de produits… fais-moi une
  maquette »** → la grille 2 × 3 EN LIGNE est à remplacer par un RAIL À DEUX LIGNES qui glisse. Maquette faite le soir même :
  `docs/maquettes/rail-deux-lignes.html` (+ `.fragment.html`), artifact https://claude.ai/artifact/5Mcz1AKiC8VqxcsKsLe3xD,
  générateur `tools/maquettes/rail-deux-lignes.py <capture de l'accueil>` : variante **A · les deux lignes glissent ensemble**
  (un seul `.rail` en `grid-auto-flow:column` + `grid-template-rows:auto auto`) ou **B · chaque ligne glisse séparément**
  (deux `.rail`) ; téléphone = 2 produits par ligne à l'écran, flèches gardées ; 10 produits (puzzle « Bientôt » en tête,
  puis les dernières sorties par date — `dernieresSorties(R.cartes, 9)` le jour du « applique »). Testée Chromium 390/1280 :
  0 débordement, 0 erreur JS, glissement vérifié. Il a choisi **B**. ✅ **APPLIQUÉE LE 09/10 SOIR (« Applique juste la
  dernière sortie de l'atelier »), commit `374bb1b`** : `Rail.jsx` prend une prop `lignes` (deux rails qui glissent chacun
  de son côté, flèches communes), `page.jsx` coupe les 10 nouveautés en deux lignes (puzzle « Bientôt » en tête),
  `univers-site.css` remplace la grille 2 × 3 par 2 cartes par écran et par ligne sur téléphone. Build OK avant le push.
  ⚠️ Le push a attendu 2 heures parce que j'attendais le mot « applique » alors qu'il avait déjà choisi B : la prochaine fois,
  dès qu'il tranche, lui REDEMANDER aussitôt « je mets en ligne ? » au lieu de laisser la page refusée en ligne.
- **Interrupteurs Gestion → Apparence → Sections** toujours lus : `newArrivals` = dernières sorties · `featured` = bijoux sur
  photo · `verresBand` = verres · `noel` · `categories` = nos univers · `atelier` · `trust` = bandeau confiance · `mur`.
- **Vérifié avant le push** (`next build` OK, `next start` local, Playwright 390 / 1280 px sur `/`, `/boutique`, `/boutique/bijoux`,
  `/boutique/enfants`, `/boutique/cristal`, `/boutique/mariage`, `/offrir`, `/offrir?qui=elle&occ=noel`, `/cristaux`, 2 fiches
  produit, `/panier`) : 0 débordement, 0 erreur JS, 1 h1 par page (sauf `/panier`, antérieur), parcours joué, filtre budget,
  9 puzzles « Bientôt », redirection `deco → maison`, images du mur et des puzzles chargées.
### (historique) MAQUETTE « ACCUEIL + UNIVERS » — DIRECTION « MÉLANGE » CONSTRUITE LE 09/10/2026
> **09/10 après-midi : le gérant a répondu « Mélange » (deux fois) aux trois pistes, sans dire quelles parties.** Les DEUX
> versions (sans / avec puzzles) ont été refaites dans un monde qui réunit les trois pistes, en gardant toutes les corrections
> du 09/10 ; les deux artifacts sont republiés (sans puzzles v12, avec puzzles v8). Détail du monde dans `DESIGN.md` (réécrit).
> · **piste A (L'Écrin)** pour le haut de page, la carafe et le sur mesure : encre, halo or, cadre doré à double filet, laser,
>   reflet, étiquette nom + prix, **ruban or qui défile** sous le héros (il remplace le bandeau encre du haut) ;
> · **piste C (Atelier)** pour « Trouver le bon cadeau » : ① Pour qui ② Pour quelle occasion — **EN DEUX ÉTAPES depuis le 09/10
>   soir (gérant : « trois étapes tu mets en deux étapes et t'enlèves la troisième ») : plus d'étape budget dans le parcours ni
>   dans le menu « Offrir » (la colonne « Quel budget ? » est devenue « Et aussi » : carte cadeau, promotions, toute la
>   boutique). Le filtre Budget des pages univers, lui, reste.** Même grammaire pour « l'atelier en trois gestes » et la tuile
>   « Offrir » (① Pour qui ② L'occasion) ;
>   ⛔ **2ᵉ REFUS DU 09/10 (capture de son téléphone)** : la première version du parcours en **cartes blanches à cocher avec une
>   petite icône** (`.fc`) → « j'aime pas celui-là, je trouve que c'est bizarre ». Remplacée le jour même par des **TUILES PHOTO**
>   (`.ft`, piste A) : pour qui = 5 photos de pièces gravées (collier cœur gravé, verre whisky, cristal couple, couverts enfant,
>   cristal famille), occasion = 5 photos (carafe pour Noël, couverts prénom pour Naissance, numéro de table pour Mariage, collier
>   plaques pour Anniversaire, double cœur pour Amour ; la fête du moment est injectée avec sa photo `FETE_PHOTO`) ; les 3 pavés
>   de prix du budget ont existé une heure (v9 / v5) puis ont été retirés avec l'étape budget (v12 / v8).
>   Sur téléphone : rails qu'on fait défiler du doigt (138 px, 2,6 visibles, `scroll-snap`) ; sur ordinateur :
>   5 tuiles par ligne. ⚠️ Piège : Chrome recale un rail `scroll-snap` sur l'ancienne 1re tuile quand on insère la fête AVANT
>   elle → `scrollLeft = 0` après l'injection. Leçon : sur téléphone, pas de grandes cartes blanches vides avec une petite
>   icône ; des photos de pièces gravées, denses, qu'on fait défiler ;
>   partout ailleurs le ton de C : crème / sable, photos arrondies 20 px, cartes blanches à ombre douce, bouton or dégradé ;
> · **piste B (Plein cadre)** pour les bijoux : photo plein cadre (`bracelet-femme-acier-porte.jpg`, bracelet gravé porté)
>   + panneau de verre dépoli (titre, 3 bijoux dont « Best-seller » Collier 3 Cœurs, raccourcis Femme/Homme/Couple/Bébé,
>   bouton, livraison offerte dès 45 €).
> Inter revient à la place de Jost (polices du site). Logo intouché. Jugé d'abord à 390 px : écrin empilé, tuiles du
> parcours en rails, produits 2 par ligne, verres 2 par ligne (la grande en tête), rail des nouveautés à 68 %.
> **Vérifié** (`t-mix.mjs`, jetable, supprimé) sur les 2 fichiers à 390 / 640 / 901 / 1024 / 1140 / 1280 px : 0 débordement
> (accueil + 9 vues), 0 erreur JS, parcours joué (elle + moins de 20 € → 8 idées parmi 12, budget respecté, grisés), tuile
> Noël injectée avec sa photo, page Offrir = le même parcours avec l'état repris, menu sur une ligne à 1280, tiroir à 390, cibles ≥ 44 px,
> aucun texte < 11 px ; captures regardées ; `impeccable detect` : restent des avertissements assumés (halo or et ruban
> = signatures de la piste A, italique Playfair = identité du site, tirets dans les NOMS de produits du catalogue).
> ⚠️ Piège corrigé au passage : le clone du parcours sur la page Offrir gardait `id="trouver"` (doublon d'id).
> ⛔ **3ᵉ REFUS DU 09/10 (capture de son téléphone, page « Toute la boutique ») : la barre des rayons + filtres des pages
> univers** : « sur le portable c'est gênant quand tu descends, c'est trop gros, les cases, c'est trop moche ». Elle était
> COLLANTE et empilait 7 rayons + 5 « pour qui » + 3 budgets + le tri en puces → un écran entier de pavés beiges qui suivait le
> défilement. **Corrigé le jour même (téléphone seulement, ordinateur inchangé)** : barre NON collante, rayons sur UNE ligne
> qu'on fait glisser, et les filtres en trois petits menus déroulants natifs « Pour qui ▾ · Budget ▾ · Trier ▾ » (`.uf-sel`,
> même logique que les puces : un `change` coche la puce correspondante, les choix sans résultat sont grisés dans le menu).
> Leçon (3 refus en un jour, tous sur téléphone) : **jamais plus de deux lignes de pavés/puces sur téléphone** ; au-delà, un
> rail à glisser ou un menu déroulant ; et rien de collant qui dépasse une ligne.
> ⛔ **« DIS-MOI AVANT DE LE FAIRE » (gérant, 09/10, deux fois)** : sur cette maquette, tout déplacement ou ajout se PROPOSE
> d'abord en une phrase, et ne se fait qu'après son « ok ». ✅ **Son « OK fais-le » du 09/10 soir, appliqué (v11 / v7)** :
> ① le bloc « Trouver le bon cadeau » est descendu **après les quatre créations Bébé & Enfant et juste avant le coffret
> assorti** (ordre : écrin → ruban → bijoux → nouveautés → Bébé & Enfant → parcours → coffret → carafe → verres → Noël →
> univers → atelier → mur → avis → sur mesure ; le coffret a sa propre section `.enf-cof` sable) ;
> ② **« tu dois mieux vendre le produit »** : sous le titre du parcours, la phrase « Fait main en France : chaque pièce est
> gravée et découpée dans notre atelier. » (`.fd-lead`). À garder pour toute maquette : les arguments « fait main · gravé ·
> découpé en France » s'écrivent, ils ne se sous-entendent pas.
> **Suite = son avis** : s'il valide → c'est CETTE version à reproduire (page.jsx + composants home + CSS, `Header.jsx` intact) ;
> s'il veut un autre dosage (plus de A, plus de B…), le dire en une phrase suffit, le générateur sépare les trois mondes.

### (historique) VERSION LUXE DU 09/10/2026 REFUSÉE PAR LE GÉRANT → 3 PISTES À CHOISIR
> ⛔⛔ **REFUSÉE LE 09/10/2026 (capture de son téléphone, bloc « Trouver un cadeau en trois clics » avec ses puces) :
> « j'aime pas, recommence… là ça fait mal, trouve une autre idée… j'aime pas la maquette que t'as fait ».** Ne PAS retoucher
> cette version luxe : elle reste dans les deux artifacts (sans puzzles v7, avec puzzles v3) et dans git tant qu'il n'a pas
> choisi la suite. Ce qu'il a visiblement rejeté : le style « éditorial calme » (beaucoup de crème vide, petites
> capitales espacées, listes de puces-formulaire sur téléphone, Jost). Il regarde SUR TÉLÉPHONE : toute maquette se juge
> d'abord à 390 px.
> ✅ **RÉPONSE : 3 PISTES VISUELLES à choisir AVANT de refaire toutes les pages** — `docs/maquettes/pistes-accueil.html`
> (générateur `tools/maquettes/pistes-accueil.py <cat.json>`, artifact https://claude.ai/artifact/8nwU5hA2o4AphYUm941zTC), une page avec un sélecteur
> A / B / C, chaque piste = héros · « Trouver un cadeau » · bijoux · carafe, mêmes couleurs, logo intouché :
> · **A · L'Écrin** : encre et or, cadres dorés à double filet, ruban or qui défile, laser sur la photo, tuiles-photos « Pour
>   qui » (reprend le thème « L'Écrin » qu'il avait validé le 06/07) ;
> · **B · Plein cadre** : photo plein écran avec le texte posé dessus, panneaux de verre, grandes cartes arrondies,
>   chercheur en phrase « Je cherche un cadeau pour … pour … avec un budget de … » ;
> · **C · Atelier** : chaleureux et clair comme le site aujourd'hui (cartes arrondies 20 px, sable, bouton or), collage de
>   photos, et « Trouver le bon cadeau en trois étapes » en PARCOURS GUIDÉ numéroté ①②③ avec cartes à coche (la référence
>   des fiches du site). Vérifié Chromium 1280 / 390 : 0 débordement, 0 erreur, chercheur joué.
> **Suite = la piste qu'il nomme (ou un mélange)** → ✅ FAIT : il a dit « Mélange », voir en tête de section.

> ⛔ **INCIDENT 08/10** : sur sa remarque « le puzzle je l'ai pas mis en ligne », j'ai RETIRÉ les puzzles de la maquette
> enregistrée → « je t'ai pas dit de changer la maquette, enregistre celle-là et celle d'avant ». Une remarque n'est PAS
> une demande de modification : sur une maquette enregistrée, on DEMANDE avant de toucher (règle du 23/07).
> **09/10, après la refonte des corrections, le gérant a donné le feu vert à une refonte VISUELLE complète** : « refais toutes
> les pages comme un vrai site, avec tous les skills installés… tu peux tout changer, je te laisse, sauf le logo… des trucs
> vraiment jolis, modernes, classe, luxe, avec les mêmes couleurs ». Les deux versions sont donc REFAITES dans un nouveau
> monde visuel ; les versions précédentes restent dans git (commit `0d7ae16`) et dans l'historique des artifacts.
> · **sans puzzles** : `docs/maquettes/accueil-univers.html`, artifact https://claude.ai/artifact/Y96RDZxfvpMEHgnMQmmwj6
>   (version 7 = luxe, version 8 = Mélange, version 9 = tuiles photo, version 10 = filtres compacts, version 11 = parcours avant le coffret + fait main en France, **version 12 = deux étapes, sans budget**) — seulement les 75 produits en ligne, coffret « Chambre d'enfant » ;
> · **avec puzzles** : `docs/maquettes/accueil-univers-avec-puzzles.html`, artifact https://claude.ai/artifact/2gPUibrL9LzWW4tY1n3HAM
>   (version 3 = luxe, version 4 = Mélange, version 5 = tuiles photo, version 6 = filtres compacts, version 7 = parcours avant le coffret + fait main en France, **version 8 = deux étapes, sans budget**) — rayon « Jeux en bois » (9 puzzles « Bientôt »), encadré « Cristaux déjà gravés », coffret Savane.
> Les deux sortent du MÊME générateur **`tools/maquettes/accueil-univers.py <cat.json> [--puzzles]`** (l'ancien
> `accueil-v2.py`, qui réutilisait la maquette « accueil moderne », est supprimé). La maquette ENREGISTRÉE
> `accueil-moderne.html` (04/10) n'est pas touchée.
- **Monde visuel de la version LUXE (remplacé par le Mélange le 09/10 ; `DESIGN.md` décrit maintenant le Mélange, `PRODUCT.md` reste la vérité produit)** :
  papier crème `#fbf7ee`, encre `#1a1206`, or `#c9a24b` en filet et sur les prix (or lisible sur crème = `#7c6120`, contraste
  5,5) ; **Playfair Display** pour les titres (police du site) avec UN mot en italique or ; **Jost** pour le reste
  (proposition, à la place d'Inter) ; photos de pièces GRAVÉES, grandes, rayon 6 px ; boutons pilule avec la flèche dans sa
  pastille ; puces 44 px ; UNE grammaire de mouvement (apparition au défilement par IntersectionObserver, zoom lent des
  photos, laser qui révèle la photo du héros une fois, mur qui s'arrête sous le doigt, tout immobile en
  `prefers-reduced-motion`). ⛔ **Le logo est intouché** : copie octet pour octet de `logo-source.jpg`, 92 / 64 px, arrondi
  10 px, 190 px au pied de page. Palette inchangée (sa seule contrainte avec le logo) ; le rouge et or ne sert qu'à Noël.
- **Accueil** : ruban (livraison offerte dès 45 € sur les bijoux · gravé en France · paiement sécurisé) → logo centré + menu
  8 entrées en capitales avec panneaux → héros 2 colonnes (« Votre photo, sculptée dans le cristal. », photo dans une arche,
  légende prix) → ligne d'engagements → « Trouver un cadeau en trois clics » → bijoux en vitrine (colonne collante + 6 bijoux
  gravés, « Best-seller » sur le Collier 3 Cœurs) → rail des 6 dernières sorties (triées par `date` de `productDates.js`,
  exportée par `catalogue-export.mjs`) → Bébé & Enfant (grande photo + 4 cartes + coffret) → carafe édition limitée (bande
  encre, prix lu du catalogue) → verres en mosaïque (5 tuiles = 8 cellules, pas d'orpheline) → Noël (rouge et or, 3 photos
  en éventail) → « Nos univers » (Bijoux en grand + 6 tuiles + bande Offrir) → l'atelier (énoncé + 3 gestes : vous
  choisissez / nous gravons / vous offrez + 2 photos) → le mur (3 rangées, tous les produits avec photo locale) → avis
  4,8/5 sur 286 → sur mesure → pied de page (lettre d'information, coordonnées, QR Instagram, 4 colonnes).
- **Pages univers** : en-tête (fil d'Ariane, titre Playfair, accroche, nombre, photo 3:2), barre collante rayons + filtres
  (Pour qui / Budget / Trier), rayons avec les mêmes cartes, coffret sur Bébé & Enfant ; « Toute la boutique » (75) ;
  « Offrir » = le chercheur de cadeau ; onglets d'univers collants avec le nombre de créations.
- **TOUT ce qui a été corrigé le 09/10 est gardé** (rangement dédoublonné : Bijoux 32 · Cristal 5 · Verres 6 · Bébé & Enfant 8
  · Mariage 12 · Maison 7 · Petits cadeaux 13 ; retour accueil par logo / fil d'Ariane / onglet / tiroir ; menu avec ancres,
  clavier, fermeture après clic ; tiroir = dialogue ; budget sur l'intervalle [mini, maxi] ; boutons grisés ; fêtes calculées
  nom seul ≤ 92 jours ; « Pour qui » complet ; textes sans « au prénom » hors nom de produit ; « Prêt à offrir » sur les 16
  pièces non gravables ; 9 photos CDN chargées chez le gérant avec repli).
- **Règles de rédaction tirées des skills (design-taste / Impeccable) et respectées ici** : aucun tiret cadratin dans NOS
  textes (les noms de produits du catalogue en gardent), aucun « eyebrow » au-dessus d'un titre, aucune pilule décorative
  posée sur une photo (l'étiquette va SOUS la photo), texte fonctionnel ≥ 11 px, un seul défilement automatique par page
  (le mur), une seule famille d'icônes au trait 1,4, pas de faux avis inventés (seulement 4,8/5 sur 286), pas de nombre
  en dur dans les phrases.
- **Vérification** : `t-luxe.mjs` (jetable, supprimé après) sur les DEUX fichiers à 901 / 1024 / 1140 / 1280 / 390 px :
  0 débordement, 0 erreur JS, menu sur une ligne (tiroir dès 1020 px), héros avec boutons visibles sans défiler, 70
  assertions reprises de la refonte du 09/10 + captures regardées ; détecteur `impeccable detect` passé une fois
  (restent des avertissements assumés : italique Playfair dans les titres = identité du site, halo du laser = l'effet lui-même).
  ⚠️ Pièges vus : f-string Python avec antislash (interdite avant 3.12) ; `animationDuration` en reduced-motion est sérialisée
  en secondes (« 0.00001s ») ; une bulle fixe en bas à GAUCHE chevauchait le bouton du héros → bulle à droite.
- **Reste à trancher par lui** : la version (avec / sans puzzles), Jost à la place d'Inter (facile à revenir), le coffret
  assorti (prix, −10 % dès 2 pièces), « Pour qui » / « Anniversaire » / fêtes datées à reporter dans `occasions.js` au
  « applique », puis l'application au site (page.jsx + composants home + CSS, `Header.jsx` garde le logo tel quel).

## 🏠 MAQUETTE « ACCUEIL MODERNE » — 03/10/2026 (en attente de son avis, RIEN en ligne)
> ⛔ **LE LOGO ET L'EN-TÊTE NE SE TOUCHENT PAS** (gérant, 04/10, très ferme : « de quel droit tu touches à mon logo… tu
> modifies pas les réglages qu'on a déjà faits, tu fais juste une maquette moderne »). Dans toute maquette, l'en-tête
> est la COPIE exacte du site (`Header.jsx` + `.header-centered` : logo `IMG_6758.jpg` centré 92 px / 64 px mobile,
> compte + panier + menu à droite, menu complet dessous) et le pied de page garde `footer-logo` 190 px. Jamais de
> logo redessiné, recadré, redimensionné ou « de remplacement », jamais la capture d'écran qu'il envoie pour montrer.
> On modernise UNIQUEMENT le contenu de la page. v3 de la maquette corrigée dans ce sens.
> ✅ **LE LOGO DU SITE = `docs/maquettes/assets/logo-source.jpg` (08/10/2026, donné par le gérant : « tu gardes ce logo en
> mémoire, c'est le logo de mon site, je te le donne parce que tu n'arrives pas à y accéder »)** — 1376 × 768 px, JPEG 240 Ko,
> « NiV » doré en relief + point sur le i + trait + « CRÉATION » + « ATELIER DE PERSONNALISATION » sur papier crème. Copié
> OCTET POUR OCTET depuis son envoi, jamais retouché/recadré/redimensionné. Les générateurs de maquettes (`accueil-moderne.py`
> → `logo_uri()`, `accueil-v2.py`) le prennent automatiquement à cet emplacement à la place de l'adresse Shopify (bloquée d'ici).
> `coquille_site.py` (autres maquettes) garde l'adresse source : le brancher sur ce fichier seulement s'il le demande.
> **Priorité dite par le gérant (08/10) : « si tu peux réutiliser le logo du site, tu l'utilises »** → ce fichier n'est qu'une
> COPIE du logo du site, à n'employer que parce que l'adresse Shopify est injoignable d'ici (et bloquée dans l'aperçu des
> artifacts, qui n'affiche que les images intégrées). Jamais un autre logo, jamais une variante ; dès que le site est
> joignable, c'est son adresse qui prime.
> ⛔ Une PREMIÈRE image (1152 × 925, même dessin, cadrage plus haut) envoyée juste avant a été refusée par lui (« ne prends pas
> en compte ce logo ») : ne jamais l'utiliser, elle n'est copiée nulle part. ⛔ Le site, lui, n'est pas touché (il garde IMG_6758.jpg).
> ⛔ **JAMAIS une copie basse qualité du logo** (capture d'écran, recadrage d'un e-mail, icône `/icon` 256 px) — refusé
> deux fois le 04/10. SEUL le fichier original (`IMG_6758.jpg` à sa source) est accepté. Tant qu'il n'est pas
> téléchargeable depuis l'environnement (`cdn.shopify.com` absent de l'accès réseau personnalisé), la maquette garde
> l'adresse source telle quelle et on n'y touche pas.
> Gérant : « utilise ce qu'on a installé aujourd'hui pour faire une maquette de la page d'accueil, plus
> moderne, plus fluide, unique, même thème, mêmes couleurs ». Faite avec les skills Impeccable + UI UX Pro Max.
- **Fichier** : `docs/maquettes/accueil-moderne.html` (+ `.fragment.html` pour l'artifact), générateur
  `tools/maquettes/accueil-moderne.py` (photos réelles de `public/produits/`, textes et prix RÉELS de l'accueil actuel).
  Artifact : https://claude.ai/artifact/W8kig3DjxpGYeFxxpnpq4J. Testée Chromium 1440/390 px : 0 débordement, 0 erreur JS.
- ✅ **ENREGISTRÉE TELLE QUELLE LE 04/10/2026 (« Enregistre la maquette », version 5 de l'artifact)**. C'est CETTE version
  à reproduire à l'identique le jour où il dit « applique ». Ordre de la page :
  en-tête du site INCHANGÉ (logo, compte, panier, menu complet) → héros cristal sombre (photo dans une arche dorée,
  le laser la dévoile, puces « Gravé en France » / « dès 39,90 € », ligne d'engagements) → **bijoux au premier plan**
  (« Des bijoux gravés au prénom de votre choix », 6 bijoux gravés avec prix, étiquette « Best-seller » sur le Collier
  3 Cœurs — voulue par le gérant, raccourcis Femme/Homme/Couple/Bébé, « Livraison offerte dès 45 € sur les bijoux »)
  → nouveautés (rail avec flèches) → carafe édition limitée → verres & carafes en mosaïque → Noël (photos en éventail)
  → collections en mosaïque → phrase de l'atelier (mots qui s'allument) → **mur en 3 rangées** comme sur le site
  (titre + phrase d'origine, toucher = arrêt + nom + prix, reprise après 4 s) → avis 4,8/5 → sur mesure →
  **pied de page du site INCHANGÉ** (inscription, coordonnées, QR Instagram, 4 colonnes, ligne du bas).
- Inchangé : couleurs, polices (Playfair Display + Inter), textes et prix réels, logo (adresse source, jamais copié ;
  si l'aperçu ne peut pas l'afficher, la case vide est masquée — sur le site il s'affiche comme aujourd'hui).
- Au « applique » : reproduire dans `page.jsx` + composants `home/` + CSS, garder `Header.jsx` et le pied de page tels
  quels, garder les interrupteurs Apparence (sections) et le catalogue en direct (prix/noms lus en direct, pas en dur).

## 🖥️ ACCUEIL SUR TOUS LES ÉCRANS — ✅ EN LIGNE LE 13/10/2026 (« la maquette… j'aime bien, applique »)
> Gérant, capture de son écran très large : « le bandeau commence qu'à la moitié de l'écran… l'image du bracelet c'est trop
> zoomé… fais un autre truc ». Maquette https://claude.ai/artifact/HWThfYnqbmHH2pnqrNykLD (avant / après sur 5 largeurs).
- **Ruban doré** : écrit 10 fois (`page.jsx`), animation 200 s (même vitesse) → plein jusqu'au bord jusqu'à ~6400 px. Avant,
  il s'arrêtait dès 1280 px (une copie ≈ 1277 px).
- **Bijoux** : plus de photo de fond étirée. Classe `bij2` : texte + 3 bijoux à gauche, mosaïque de 3 photos gravées à droite
  (collier 3 cœurs porté, bracelet gravé, bracelets homme), au-dessus sur téléphone.
- **Carafe + Noël** : contenu centré à la largeur du site (`--wrap`), fond toujours plein écran.
- CSS dans `univers-site.css` (jamais dans `univers.css`, généré). Vérifié 390 / 1280 / 1920 / 3440 / 5120 : 0 débordement, 0 erreur.

## 🖼️ PLUS AUCUNE PHOTO NI LOGO CHEZ SHOPIFY — 17/10/2026 (« fais tout pour qu'on ne parle plus jamais de Shopify »)
- Avant : le logo (`IMG_6758.jpg`) et 36 photos (9 fiches produit, 4 motifs fleurs, bandeau de confiance, guides) étaient servis par
  `cdn.shopify.com` (ancienne boutique Shopify) : fermer Shopify les aurait fait disparaître du site.
- Maintenant : fichiers d'ORIGINE copiés tels quels (sans retouche) dans `public/produits/catalogue/<nom d'origine>` et le logo dans
  `public/logo-niv-creation.jpg` (mêmes octets que l'ancien `IMG_6758.jpg`). Copie faite par une page temporaire `/api/copie-photos/[nom]`
  (le réseau de la session bloque Shopify, le serveur du site non), SUPPRIMÉE juste après.
- `src/lib/photosLocales.js` : `LOGO_FICHIER` (adresse relative), `LOGO_URL` (adresse complète pour e-mails / icônes / Google ; la variable
  d'environnement LOGO_URL est ignorée si elle pointe encore vers Shopify), `photoLocale` / `sansAncienHebergeur` = toute ancienne adresse
  Shopify encore enregistrée (réglages de Gestion, descriptions, anciennes commandes) est remplacée à la lecture par la copie du site
  (branché dans `applyOverride` du catalogue, `getImageOverrides`, `GET /api/admin/orders`). `cdn.shopify.com` retiré de `next.config.js`.
- `tools/audit-site.mjs` signale en ❌ toute photo encore hébergée hors du site. ⛔ Ne jamais remettre une photo hébergée ailleurs que dans
  le site (`public/` ou `/api/img/<id>` des téléversements de Gestion).

## 💶 PRIX DONNÉ À GOOGLE = PRIX À L'OUVERTURE DE LA FICHE — ✅ EN LIGNE LE 01/12/2026 (« Corrige le prix de la plaque musique pour Google », 9115464e)
- `prixOuverture` (catalog.js) prend `varianteOuverture` du produit s'il existe. Plaque musique : `varianteOuverture: "musique-plaque-m"` (le créateur s'ouvre sur Plaque Moyenne) → Google (JSON-LD + flux-google.xml) reçoit 19,90 € au lieu de 14,90 €. Vérifié en ligne.
- Tout créateur qui s'ouvre sur une autre option que la première : lui donner `varianteOuverture`.

## ✉️ CONTACT PAR E-MAIL SEULEMENT — NUMÉRO DE TÉLÉPHONE RETIRÉ (07/12/2026, « enlève le numéro… le contact par mail »)
- Retiré : page Contact (bouton 📞 + carte « Par téléphone »), case « Votre téléphone » du formulaire de contact, bas de
  toutes les pages, « ou écrivez-nous · 07 66… » de « Faire une demande particulière », bas des devis / factures.
- Gardé : Mentions légales et CGV (texte, sans bouton d'appel), et l'expéditeur des étiquettes dans Gestion (BoxtalCopie).
- Version d'avant sauvegardée : `docs/sauvegardes/2026-12-07-numero-telephone/` (fichiers + captures + comment revenir).
- ⛔ Ne plus remettre le numéro ni de case « téléphone / pour être rappelé » côté clientes sans sa demande.
