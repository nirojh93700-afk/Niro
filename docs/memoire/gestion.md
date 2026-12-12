# Gestion (admin) : écrans, fonctions, API

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## 🎁 PHOTO DE L'EMBALLAGE SUR LA FICHE IMPRIMÉE — ✅ EN LIGNE LE 07/12/2026 (« Applique »)
- Gérant (00LARDKG, fiche imprimée « Boîte cadeau » sans image) : « pourquoi tu mets pas la photo de la boîte cadeau… mets-moi la photo des accessoires que les gens commandent ».
- `FichePapier.jsx` : sous « À ne pas oublier dans le colis », chaque emballage montre sa photo (`PhotosEmballage`, bibliothèque Gestion › Packaging, liaison `emballagesDuDetail` par nom + prix) et les emballages de Noël (`PhotosNoel`, couleur + étiquette). Emballage d'un devis (`quoteEmballage`) aussi. Styles `.fp2-op .ov-emb` (photo 30 mm). L'écran (fiche commande, atelier) les montrait déjà.
- Règle : tout accessoire à mettre dans le colis doit avoir sa PHOTO partout où le gérant prépare (écran ET papier).

## ☑️ « PAR PRODUIT » : SEULE LA CASE COCHE UNE PIÈCE — ✅ EN LIGNE LE 05/12/2026 (69f56924, « pousse »)
- Gérant : « je rentre dans un produit, ça se coche automatiquement… ça dit je l'ai fini, j'ai même pas commencé ». Cause : chaque ligne
  était un `<label>` entier → toucher le nom, le texte ou le statut cochait la pièce (et « Gravée » si toutes les pièces l'étaient).
  Correction : ligne = `<div>`, case dans `.pp-chk` (zone de 40 px). Vérifié en ligne (390) : toucher le texte ne coche plus, 0 erreur JS.
- 0VSLDGHL (Julia Chanca) cochée par erreur (pièce faite + « Gravée ») → décochée le 05/12 à la demande du gérant (« décoche Julia »).

## ✅ GESTION RANGÉE — EN LIGNE LE 04/12/2026 (« OK, mais en ligne » → « Toute la maquette », Expédition : « Toutes », mail : « Les deux »)
- **Menu** (`AdminShell.jsx`, SECTIONS) : 12 rubriques ; un onglet peut REGROUPER des écrans (`pages`) → puces `.ash-segs` sous la barre d'onglets. Aucune adresse supprimée.
  Commandes : À fabriquer (Par commande /commandes · Par produit · Verres seulement) · Atelier (Fichiers à graver · SVG à valider) · Expédition (Numéros de suivi /expedition · Envois à faire · Étiquettes) · Retours · Devis & factures · Toutes les commandes (/fiches).
  Catalogue : Produits · Visibilité & ordre · Gravure & aperçus · Emballages vendus · Tailles & coûts · Santé. **Stock** (nouvelle rubrique) : Tout le stock (+ Fiches du matériel /materiel) · À recommander · Réceptions (/achats) · Inventaire (/recomptage) · Mouvements.
  Finances : Bénéfices · Ventes (+ Inventaire & compta) · Visiteurs · Comptabilité. Réglages en 4 groupes : Boutique · Automatismes · Sécurité · Surveillance. Onglet du bas téléphone : « Stock » remplace « Produits ».
- **/gestion/expedition** (Numéros de suivi) : TOUTES les commandes pas encore expédiées (filtre « Gravées, prêtes »), case n° de suivi (contrôle La Poste / Mondial Relay, doublon en rouge, Entrée = suivante), n° du point relais + copier. « Valider » = comme « Expédier… » de la fiche (matériel conseillé décompté s'il ne l'est pas, statut expédiée + suivi) ; mail « colis parti » : **tout de suite** = programmé à +75 s et envoyé par la page au bout d'1 min (« Annuler » remet statut, mail, matériel) OU **à l'heure choisie** (avisExpedition). « Tout valider (N) ». Retrait à l'atelier : pas de case.
- **/gestion/stock** (Tout le stock, `src/lib/toutLeStock.js`) : une ligne par `stockId` + matériel ; dans l'atelier = disponible + réservé (réservé = calcul d'À recommander). « Corriger » : on tape ce qu'on compte + motif (Recomptage, Reçu du fournisseur, Cassé ou raté, Retour d'un client, Autre) + note → `/api/admin/stock` (stock = compté − réservé) ou `/api/admin/materiel` action item ; motif écrit au journal (label « … — motif (note) », source « correction » / « materiel »).
- **/gestion/mouvements** : lignes « stock » du journal + ratés, recherche. Catalogue › Produits : stock en LECTURE (pastille + lien « changer » → /gestion/stock?q=<stockId>).
- **Aujourd'hui** : 4 cases (`CasesAujourdhui.jsx`) : en retard · à expédier aujourd'hui/demain (→ /expedition) · à régler avant de graver · pièces à recommander.
- **Gardien** (`gardien.js`, ctrlEmails) : vrai test d'ENVOI Gmail vers la boutique (BRAND.contact), au plus toutes les 12 h (échec retesté au passage suivant), sujet « 🛡️ Test d'envoi du Gardien (…) — rien à faire ». Refus → rouge + alerte.

## 🗂️ MAQUETTE « GESTION RANGÉE » (toute la Gestion, comme les grands sites) — 04/12/2026 — ✅ ENREGISTRÉE TELLE QUELLE (« Enregistre la maquette », 04/12) → ✅ EN LIGNE LE 04/12 (voir au-dessus)
- **v2 (04/12, 15 h 40) — écran « Expédition rapide »** (Commandes › Expédition), demandé par le gérant : « une page où il y a toutes les commandes avec les numéros de commande… où je peux taper les numéros de suivi… et valider comme ça le client il reçoit ». Il n'a pas répondu à mes 2 questions ; choix par défaut faits dans la maquette (à lui faire confirmer) : filtre « Gravées, prêtes à partir » (contrôle `gravee`) / « Toutes pas encore expédiées » ; mail au client « tout de suite » (part après 1 min, « Annuler » possible) ou à 18/19/20 h.
  Une ligne par commande : photo, #réf, client, produit, pastilles « Gravée, prête » / « Pas encore gravée » + délai, livraison (Mondial Relay + n° du point relais avec « copier »), case du n° de suivi (+ ▥ scanner), « Valider ». Transporteur reconnu comme `suiviColis.js` (La Poste / Mondial Relay), orange si le numéro ne colle pas avec le mode, rouge si le même numéro est sur deux commandes. Barre du bas : « N numéros prêts » + « Tout valider (N) ». Entrée = case suivante. La case « à expédier » de l'accueil ouvre cet écran.
  Données : `gestion-rangee-data2.mjs` (`d.exp`). Même URL d'artifact (version 2). Rien en ligne.
- Demande : « l'admin tu regardes tout d'A à Z et tu refais une maquette tout bien rangé… le stock il y a plusieurs endroits… cherche
  les applications des grands sites… tout ça dans une maquette » puis « pas que les stocks, tout l'environnement… adapté à mon site ».
- Maquette v1 : https://claude.ai/artifact/8sgxHsP5fFawNHX6VxG3xN (cliquable, vraies données du 04/12 : 53 commandes en cours, 220 pièces
  de stock dont 27 de matériel, 40 mouvements). Générateur `tools/maquettes/gestion-rangee.py` (+ `-data1.mjs`, `-data2.mjs`, `-defauts.json`),
  CSS = les feuilles de `.next/static/css`, testé Chromium 1280 / 390 sans débordement.
- Rangement proposé (RIEN supprimé ; Fêtes, Logiciel de création et Tests restent à part = décisions du gérant des 28/10, 13/11, 12/11) :
  12 rubriques gardées, 61 écrans au menu → 51. Commandes 10 → 6 (À fabriquer = File + Par produit + Verres ; Atelier = Atelier + SVG à
  valider ; Expédition = Envois + Étiquettes ; Retours ; Devis & factures ; Toutes les commandes = Fiches complètes). Catalogue : Produits
  (le stock s'y lit, se change dans Stock), Visibilité & ordre, Gravure & aperçus, Emballages vendus (venu de Stock), Tailles & coûts, Santé.
  **Stock = 1 écran, 5 onglets** : Tout le stock (produits + matériel ; Dans l'atelier / Réservé / Disponible ; « Corriger » avec motif),
  À recommander (+ matériel, suggestion « pour tenir 30 j »), Réceptions (= Achats & factures), Inventaire (= Stock à recompter),
  Mouvements (lignes de stock du Journal + ratés). Finances : « Inventaire & compta » rangé dans Stock et Ventes. Réglages : 14 écrans en
  4 groupes (Boutique, Automatismes, Sécurité, Surveillance). Aujourd'hui : 4 cases « à faire » en haut. Téléphone : « Produits » → « Stock ».
- Sources regardées : Shopify (états du stock, historique des ajustements avec motif), Amazon Seller Central, Etsy, PrestaShop, Craftybase / Katana, Vendure.
- Défauts relevés (onglet « Défauts trouvés » de la maquette) : Gestion = stock corrigeable à 5 endroits, Gardien « e-mails OK » à tort,
  agent e-mail en panne, point relais absent de Boxtal (3 cas), bouton d'envoi qui cache l'erreur Google, etc. Site (audit complet du 04/12,
  `docs/audits/audit-2026-12-04.md` : 2 ❌, 9 ⚠️, 61 ✅) = /idees/cle-usb-personnalisee-gravee en 404, accueil lourd sur téléphone (4,6 Mo,
  3,9 s), 28 titres trop longs, 35 contrastes faibles, photos de produits masqués (connu), points légaux déjà en attente.

## ⛔ CONTRÔLE AVANT GRAVURE + TEXTE → FICHIER + DEVIS DANS LE ZIP DU JOUR — ✅ EN LIGNE LE 04/12/2026 À 9 H 40 (« Pousse », 03644292)
- `src/lib/controleAvantGravure.js` (pur) : commande + fichiers rangés → pièces, contrôles (✓ / ✗ / ⓘ), manques.
  Devis : chaque texte « » = un fichier (`fichiersDuTexte` : texte fabriqué, `contient` noté, ou mots dans le nom du fichier,
  la même pièce d'abord) ; image citée = fichier rangé ou « pas besoin » (sauf cristal) ; verre sans cl ; ⓘ aperçu jamais envoyé.
  Site : oubliesAtelier + taille du verre.
- `src/lib/texteEnTrace.js` (serveur) : HarfBuzz + police du site (Google Fonts, `policeSite`, épaisseur) → contours aplatis,
  fusion « non nulle » par Clipper (`clipper-lib`) → M/L/Z. Lettre absente (♥…) prise dans Noto Sans Symbols 2.
- `/api/admin/fichiers-gravure` : `action:"texte"` (apercu:true = SVG seul ; sinon rangé, clé `texte-<texte>-<pièce>-<mm>`,
  champs texte / police / piece) et `action:"contient"` (textes déjà dessinés dans un fichier rangé).
- `ControleAvantGravure.jsx` en haut de « À graver » (commandes actives) ; `SvgValides` se recharge (évènement
  `niv-fichiers-gravure`) ; badge `.fq-aregler` dans la liste des commandes (devis seulement).
- `dossierGravure.js` : `estDevis`, devis inclus dans `commandesDuJour`, fichiers rangés (`svgRange`), aperçu + images client,
  `texteConsignesDevis`, `manques` → LISEZ-MOI ; page Atelier passe aussi `devis` au zip.
- Outil en ligne de commande : `tools/gravure/texte-vers-gestion.py` (fontTools + skia-pathops).
- 04/12 9 h 41 : « contient » noté sur les fichiers de 0LMVYQYP, 0AV6PBQA, 1IAXCKHL, 0VSLDGHL, 12YMYJTK, 0GYPMQMG,
  0AFFVZK6. Restent à régler (police inconnue) : 1OW5K3HB « Canelle&Caramel », 0DUSNNUT (5 décorations), 0B7EXJEW.

## 📦 COMMANDES À PLUSIEURS PRODUITS DIFFÉRENTS — 04/12/2026 nuit (gérant : « fais attention s'ils commandent plusieurs produits différents… fais comme Par produit mais un truc spécial commande plusieurs produits, vérifie et dis-moi »)
- Contrôle des 15 commandes à plusieurs produits (actives + parties 14 j) : 3 erreurs corrigées dans `lignesProduction` (src/lib/piecesCommande.js) : ① une gravure de devis va sur la dernière PIÈCE, en sautant les accessoires (socle, boîte, coffret, emballage…) sauf si elle les nomme (1OW5K3HB : « Canelle&Caramel » était sous le socle → dans le cristal ; 12S1VBFS : « Gravure de la boîte » reste sur la boîte) ; ② ligne « Votre commande n° …, déjà réglée » d'un devis « frais de port seuls » = pas une pièce (0VSLDGHL) ; ③ « Lettre « A » gravée… » = gravure de la pièce (0PMYKFOH).
- « Par produit » passe par `lignesProduction` (mêmes pièces que la fiche) ; chaque pièce d'une commande à plusieurs produits porte le bandeau bleu « 📦 Commande à N produits (i/N) — part avec : … » (écran + liste imprimée).
- `npm run verif-commandes` liste à la fin « Commandes à plusieurs produits — à préparer ensemble, un seul colis ».
- Précision du gérant (04/12 2 h 25) : « différents produits, pas que des verres : cristal ou bijoux » = commande MIXTE (plusieurs familles). Dans « Par produit », bandeau ORANGE « ⚠️ Commande MIXTE : il y a aussi des bijoux — 1× … Ne pas expédier sans » (on ne voit pas l'autre famille quand on travaille une seule famille) ; verif-commandes met les mixtes en tête « ⚠️ MIXTE ». Relevé du 04/12 sur 162 commandes : AUCUNE commande mixte (la seule trouvée, 0GTB1LZ5, était une fausse : « Lettre suivie La Poste » comptée comme pièce → les lignes d'envoi ne sont plus des pièces, `estLigneEnvoi`).

## 📧 MAIL « COLIS PARTI » À L'HEURE CHOISIE — 04/12/2026 nuit (gérant : « programmer pour que le mail… parte à 1 h précise, pour pas qu'il sache que j'ai fait maintenant » → « tu me donnes le choix à quelle heure »)
- « Expédier » (FormExpedition, `CarteCommande.jsx`) : sous « Prévenir la cliente », « Le mail part : ○ tout de suite ○ à [HH:MM] » (heure de PARIS, la prochaine occurrence ; dernier choix retenu dans le navigateur). La commande passe « expédiée » tout de suite, `shippedAt` = l'heure du mail, `avisExpedition = { statut:"programme", at, tracking }`.
- Envoi : `src/lib/avisExpedition.js` (`runAvisExpedition` dans le battement, `claimJob("avisExpedition", 1 min)`) = le mail habituel `shippedEmail` + bcc atelier + journal du fil ; seulement si la commande est encore « expédiée / livrée » ; verrou « envoi » → jamais deux mails. Le battement part à chaque page ouverte (site ou Gestion) : le mail part dans la minute qui suit l'heure dès qu'il y a une visite.
- Bandeau bleu sur la fiche commande et la carte : « 📧 Mail « colis parti » programmé : ven. 4 déc., 13:00 » + Envoyer maintenant / Changer l'heure / Annuler le mail (API `/api/admin/orders {action:"avisExpedition", quoi}`) ; rouge si erreur.

## ➕ 2e VERRE AJOUTÉ APRÈS COUP + « TEXTE GRAVÉ » D'UN DEVIS = PLUS D'ERREURS DANS LA FICHE — 04/12/2026 (1XIZ5BKM, Frédéric Floret : « il y a des erreurs énormément, tu peux pas faire des erreurs comme ça »)
- Avant : la fiche comptait « Texte gravé « Castor » » comme une 2e PIÈCE à fabriquer, et le 2e verre (husky « Martin », complément 07PSF3ZD / DEV-1565) n'apparaissait que dans une ligne « Complément payé » (« · — »), ni dans les pièces, ni sur la fiche imprimée, ni dans « Par produit ». « Vendu en plus » disait « ancienne commande, sans réglages » ; SVG sans nom.
- `src/lib/piecesCommande.js` : `lignesProduction(order)` = lignes de la commande + celles des compléments (sans « Frais de livraison »), chaque ligne « gravure seule » de devis (Texte gravé / Gravure… / Inscription / Prénom / Date) rangée SOUS la pièce juste au-dessus (`gravuresDevis`, prix ajouté) ; `vueProduction(order)` pour FicheAtelier / FichePapier. Branché : fiche commande (Produits, À graver + bandeau vert « ➕ Ajouté après coup », photo du produit), FicheDevis (lignesDevis), « Vendu en plus », fiche imprimée (« Castor » / « Martin » en grand), Par produit (pièces des compléments), « 4 verres… » = 4 pièces. « Refaire → devis » garde les lignes telles que payées.
- SVG des commandes : nom lisible sous chaque fichier (id du fichier) ; castor renommé `castor-Castor-whisky-55mm` dans Gestion.
- `resumeComplement` garde aussi prix / total / détails des lignes du complément.
- 04/12 1 h 40 (gérant : « pourquoi tu fais des trucs à moitié, sur le paiement c'est marqué 27,80 € ») : bloc Paiement = « Payé à la commande 27,80 € » + « ➕ Complément #07PSF3ZD (DEV-1565) … 24,50 € » + « Total payé (2 paiements) 52,30 € » ; en-tête de la fiche, carte de la file et liste = total AVEC les compléments ; « Vendu en plus » = prix de la pièce seule (19,90) + gravure (+3,00) au lieu de 22,90 + 3,00. ⚠️ Quand je corrige une commande : vérifier TOUS ses blocs (pièces, paiement, en-tête, fiche imprimée, file), pas seulement celui montré.

## ★ DÉCOR SANS TEXTE = PLUS AFFICHÉ DANS GESTION — 03/12/2026 (commande 019LYMBG, Sylvianie Le Roux)
- Gérant : « c'est ça qui m'a mis en erreur les étoiles ». Elle avait laissé « Étoiles ★ texte ★ » coché sans écrire de texte → la fiche affichait « Décor autour du texte », il a cru qu'il y avait un texte à graver (les +7 € = option face + fond).
- `decorSansTexte(champs)` / `estChampDecor` (`src/lib/decorTexte.js`) : décor (et « où mettre le décor ») masqués quand le texte (ou la date, selon decorPlace) est vide — consignesGravure, lignesGravure, controleAtelier, dossierGravure (CSV). Avec un texte, le décor revient (« ★ Marc ★ »).

## 🖼️ REMPLACER LA PHOTO D'UN VERRE PAR CELLE RENVOYÉE PAR LE CLIENT — ✅ EN LIGNE LE 02/12/2026 (« pousse »)
- POST /api/admin/orders `{action:"photoVerre", id, ligne, verre (0 = verre 1), src:"/api/img/<id>"}` → remplace `spec[ligne].perGlass[verre].photo` (verre 1 : aussi fields.photo / photoSrc / artwork) ; ancienne photo gardée dans `photosRemplacees` + journal. Pas encore de bouton dans l'écran (API seulement). 1re utilisation : 0TUJIYRI (Patricia Buclon), verres 2 et 4.

## 🎁 NOMBRE DE SACS ET DE GRAVURES EN CLAIR SUR LA FICHE COMMANDE — ✅ EN LIGNE LE 02/12/2026 (« Applique et pousse les notes »)
- Construit : `optionsVendues.js` (`optionPourQuantite`, `resumeExemplaires`, `contenuColis`, `pluriel`, `nomPiece` — « lot de N » compté en lots), `OptionsVendues.jsx` (fiche atelier écran + papier), Atelier (`gestion/atelier`), fiche commande (encadré jaune `.fc-exemplaires` sous l'article + « 🎁 Dans le colis » dans Emballage & envoi). Tests : `npm run test-options` (57/57). Vérifié en local sur la vraie commande 0VF9G0CY.
- Gérant (commande 0VF9G0CY, 4 bracelets gourmette noirs « Azélie 18/11/26 », sac cadeau) : « Nulle part dans la commande t'as mis 4 sacs… il faut que ça soit en détail pour la commande ».
- Aujourd'hui : « Emballage : Sac cadeau (+1.70 €) » et « Texte… +3,00 € » = prix À L'UNITÉ, sans le nombre (la ligne a quantité 4 : 4 sacs et 4 gravures payés).
- Maquette v1 https://claude.ai/artifact/7fb7c9UhaYv2Xt91wRYAj5 (captures de la vraie fiche en ligne, 1280 / 390, source `scratchpad/maquette-sacs/build.cjs`) : encadré jaune « ⚠️ 4 exemplaires — tout est à faire 4 fois » sous l'article (4 gravures, même texte ; 4 sacs, 1 par bracelet) ; « Vendu en plus » : « 4 × Sac cadeau — 1 par bracelet · 4 × 1,70 € = 6,80 € », gravure « sur les 4 bracelets · 4 × 3,00 € = 12,00 € » ; « Emballage & envoi » : ce qui va dans le colis.
- À construire au « applique » : `src/lib/optionsVendues.js` + `OptionsVendues.jsx` (quantité × option), ligne de l'article de `gestion/commande/[ref]/page.jsx`, FicheAtelier / FichePapier, page Atelier.

## 🚀 FABRICATION PRIORITAIRE SUR LA PAGE DU DEVIS — ✅ EN LIGNE LE 02/12/2026 soir (gérant : « je t'ai dit d'ajouter » + « il faut que ça disparaisse quand j'enlève l'option, pousse tout »)
- Fait : `DocumentActions.jsx` (case `PrioritaireChoix` sous le mode de livraison, seulement sur un devis avec choix de livraison ; ligne 🚀 au récapitulatif et au total), `api/quote-pay` (revérifie interrupteurs de Gestion › Réglages, 18 h, vacances ; ligne Stripe `metadata.prio` ; `prioritaire` / `prioJour` en metadata), webhook inchangé sauf la recopie sur la commande d'origine d'un devis « port seul ». Interrupteur éteint dans Gestion → la case disparaît des devis ET le paiement la refuse (même réglage que le panier, lu par /api/shipping-config).

## ⚖️ LIGNE DE DEVIS SANS POIDS = SUIT LE PRODUIT — ✅ EN LIGNE LE 02/12/2026 soir (c8bb004f, gérant : « tu peux pas faire comme pour le site pour le devis ? » puis « Pousse »)
- `src/lib/portDevis.js` : une ligne sans `variantId` ni `weight` dans un devis qui a au moins un produit du site = `PRODUIT_SERVICE` (0 g, ne compte ni colis ni verre, ne casse pas la gratuité ; seul son prix compte pour les seuils). Le choix de livraison s'affiche donc TOUJOURS (fin de l'erreur DEV-1528 / 1531 / 1537 / 1583). Devis sans aucun produit du site : poids toujours obligatoire.
- `src/lib/devisPanier.js` : même `PRODUIT_SERVICE` au panier (avant : la gravure suivait le produit principal → comptée comme un verre / un colis de plus).
- Gestion › Devis : sous une ligne sans poids, « gravure / option : suit le colis de l'article du site (0 g) ».
- Vérifié : flûte + gravure sans poids = 11,90 / 4,90 (comme la flûte seule) ; cristal Moyen / Grand / XL = 14,90 domicile avec ou sans texte ; 4 Moyens 14,90 / 8,50 ; 4 Grands 22,90 / 9,90. Tests port-devis, port-parite (6000), devis-panier, rajout, quantité, remise, commande-liée, socles OK.

## 📦 DEVIS « FRAIS DE LIVRAISON SEULS » (`portSeul`) — ✅ EN LIGNE LE 02/12/2026 soir (Julia, 0VSLDGHL : « tu donnes le choix à la cliente de choisir quel mode de livraison »)
- Pour une commande DÉJÀ payée sans port : POST /api/admin/quotes avec `portSeul: true`, `commandeLiee: "<réf>"`, une ligne à 0 € rattachée au produit (`variantId` + `weight`) dont le texte NE nomme PAS le produit (ex. « Votre commande n° 0VSLDGHL, déjà réglée ») sinon « Verres à graver » le compte deux fois. Code promo bloqué d'office, pas de panier / options / quantité.
- Page du devis : message « déjà réglée, ce lien sert seulement à régler sa livraison », choix domicile / point relais (+ Express sur Stripe), 🚀 possible. Paiement accepté à 0 € d'articles (ligne Stripe à 0 €, API Stripe ≥ 2023-08-16).
- Payé : la petite commande se range sous l'originale (`rattacherCommande`) et la livraison choisie (mode, prix, point relais, adresse, 🚀) est recopiée sur la commande d'origine (`portPayePar`).
- `src/lib/devisRajout.js` (`estPortSeul`), `api/admin/quotes`, `api/quote-pay`, `document/[id]/page.jsx`, `devisPanier.js`, webhook.

## 🖨️ « FICHE IMPRIMÉE LISIBLE » — ✅ EN LIGNE LE 03/12/2026 (« OK, je valide, pousse »)
- EN LIGNE : `src/components/admin/FichePapier.jsx` réécrite (classes `.fp2-*` en fin de globals.css), pour TOUTES les impressions (fiche commande, file de production « Tournée du jour », accueil). `gravurePapier(item)` (engravingSheet.js) : textes à graver en grand, choix (date dans l'image, dessin n°…) en petit ; lot « chacun différent » = une carte PAR VERRE avec sa photo ; bijou = photo de la couleur commandée (`photoCommandee`) ; dessin envoyé par l'atelier (`imagesEchangees[0]`, de « atelier ») = image à graver quand la commande n'a qu'un article réglé ; devis : lignes décrites par leur nom, options physiques (socle, boîte, emballage) dans « À ne pas oublier », « Gravure de la boîte… » en info ; « Images reçues du client » pour les commandes sur devis. Testé sur 6 vraies commandes (0M2TGRUX, 0X6NL5GZ, 0B7EXJEW, 1DJ9WW4V, 0TUJIYRI, 12S1VBFS) : une page chacune, sans réduction.
- Gérant : « quand j'imprime les fiches… mettre le strict nécessaire en grand… trop d'informations qui servent à rien, c'est tout petit… généralisé pour tout ».
- Maquette v1 → v2 : https://claude.ai/artifact/6a5LMCcJh1S4HPxJcqBDaW (3 vraies commandes : 0M2TGRUX flûtes prioritaire, 0X6NL5GZ bracelet « Mattéo », 0B7EXJEW 4 blocs de cristal), une page A4 chacune : n° de commande en très grand, date limite (ou 🚀 prioritaire en rouge), nom du client + mode d'envoi, une carte par pièce (case ☐, quantité, produit, couleur / taille / lot, TEXTE À GRAVER écrit en très grand DANS SA POLICE, police, décor, où graver, visuel à graver), « À ne pas oublier dans le colis » (sac cadeau, socles…), cases Gravé / Vérifié / Emballé / Étiquette.
- RETIRÉ : photo du produit, prix, e-mail, téléphone, détail du prix, résumé technique (tout reste à l'écran). Script : `tools/maquettes/fiche-papier/maquette.py`. Fiche actuelle : `src/components/admin/FichePapier.jsx` + `src/lib/impression.js`.
- v3 (03/12, gérant : « pour les bijoux, il me faut la photo du bijou ») : sur la carte d'un BIJOU, la photo du bijou dans la COULEUR COMMANDÉE (à faire en vrai avec `photoCommandee`, repli : photo de la variante / 1re photo de la fiche). Verres / cristal : l'image à graver.
- v2 (03/12, gérant : « il faut le nom, le prénom… l'adresse de livraison, tu veux que je fasse quoi ? ») : bloc encadré « LIVRER À » (nom prénom + adresse complète, ou point relais avec son n° et son adresse) + mode d'envoi + date de commande. Recherche Internet (bordereaux d'expédition Shopify / ShipBob / Sendcloud) : n° + date de commande, adresse de livraison, chaque article avec variante et quantité ; prix en général retirés.

## 🚀 PRIORITAIRE : LE BLOC VERT « À EXPÉDIER AU PLUS TARD » SUIT LA DATE PRIORITAIRE — 03/12/2026
- 1re commande prioritaire (0M2TGRUX, Aurélie Rito, payée jeu. 3/12 à 20 h 52) : la carte rouge disait « mardi 8 déc. » mais le bloc vert disait « jeu. 10 déc., encore 5 j ouvrés » (délai normal). Gérant : « elle a payé pour que ça soit fait… corrige tous ces problèmes ».
- Correction : `delaiCommande` (src/lib/delaiCommande.js) prend la date de la prioritaire (`etatPrio`) quand la commande l'a payée → bloc vert, file de production, « Par produit », accueil, résumé du matin : « mar. 8 déc. (🚀 Fabrication prioritaire payée) ».
- Pourquoi mardi et pas 48 h : règle des CGV 5 bis (validée par le gérant le 02/12) : payée APRÈS 18 h → on compte à partir du jour ouvré suivant (vendredi) → 2 jours ouvrés après = mardi. La date « mardi 8 déc. » lui a été affichée avant de payer.

## 🚀 MAQUETTE « FABRICATION PRIORITAIRE SUR LA PAGE DU DEVIS » — 02/12/2026 — (appliquée le soir même, voir au-dessus)
- Demande du gérant (dictée) : « Dans le devis, ils envoient la possibilité de sélectionner graveur à 48 heures » → compris : proposer la 🚀 sur `/document/<id>`.
- Aujourd'hui : l'option n'existe qu'au panier (un devis mis au panier la propose déjà) ; « Accepter et payer en ligne » (quote-pay) ne la propose pas.
- Maquette v1 https://claude.ai/artifact/NCXGBzWWvR7n9bxjY8Sz4h : même case que le panier (`PrioritaireChoix`), sous le mode de livraison, avant « J'ai un code promo » ; ligne « 🚀 Fabrication prioritaire 9,90 € » au récapitulatif (exemple DEV-1582 : 104,80 → 114,70 €). Captures faites sur la vraie page en ligne (390 / 1280), source `scratchpad/maquette-devis-prio/build.cjs`.
- À construire au « applique » : DocumentActions.jsx (case + total), api/quote-pay (contrôle serveur, ligne Stripe metadata.prio, prioritaire/prioJour en metadata comme api/checkout), webhook (déjà prêt si les mêmes métadonnées).

## 🥃 « VERRES À GRAVER » (Gestion › Commandes) — 01/12/2026 — CONSTRUIT (« OK ça tu peux le faire » + « aussi sur la page d'accueil »), en attente du « pousse »
- Gérant : « dans admin, il faut que je voie combien il y a de commandes par verre ». Maquette v1 : https://claude.ai/artifact/6hYSAKJT7Ph4SUCzerrKnU
- Nouveau sous-onglet « Verres à graver » (après Atelier) : 4 chiffres (pièces à graver, commandes, types de verre, le plus urgent), filtre Tout / À préparer / En gravure, une carte par type (photo, nombre de verres, nombre de commandes) qui s'ouvre sur ses commandes du plus urgent au moins urgent (date limite, référence, client, ce qu'il faut graver, quantité, statut).
- Comptage : lot de 2 / 4 = 2 / 4 verres ; devis lus ligne par ligne (« 4 verres à whisky… » = 4) ; devis de rajout payés comptés (2e verre de Frédéric Floret) ; carafe comptée à part. Données du 01/12 : whisky 30 cl 20 (11 commandes), vin 36 cl 2, vin 47 cl 1, tumbler 37 cl 1, carafe 1.
- Générateur : `tools/maquettes/verres-a-graver.py <css Gestion> <verres.json> <sortie>` ; calcul `scratchpad/verres-maq/calc.mjs` (à porter en `src/lib/verresAGraver.js` au « applique »).

## 🥤 GOBELET : PRÊT À GRAVER + MORCEAUX SÉPARÉS DANS LA FICHE COMMANDE — 30/11/2026 — ✅ EN LIGNE (gérant : « c'est juste pour admin … Pousse alors »)
- Fait : `src/components/admin/GobeletMorceaux.jsx`, branché dans `ApercuPapeterie` (gobelet, pas sur la fiche imprimée). Tout est refait dans le navigateur à partir des champs (`gobeletListe`) : marche aussi pour les commandes d'avant, rien écrit au serveur. Dessins / cadres / lettres en noir sur blanc, chaque texte dans son écriture (200 px), photo d'origine + photo en points (700 px). « Tout télécharger » = .zip (`zipStore`) : 1-pret-a-graver/ (fichiers assemblés de la commande), 2-morceaux/, LISEZ-MOI.txt (côté, endroit, écriture). Essayé en local : 1 fichier + le zip (8 fichiers) téléchargés.
- Gérant : « si j'ai une commande pour le gobelet dans admin je veux exactement ce qu'elle veut … tu prépares, tu me le donnes et que moi j'ai accès aussi de mon côté pour télécharger », puis « préparer, et [les morceaux] pour que je le fasse moi-même si tu l'as mal fait » → reformulé, « Oui ».
- Maquette https://claude.ai/artifact/CSBMpQS5oTtBMvUvhK9qGD (v1), `tools/maquettes/gobelet-gestion-morceaux.py <css de nivcreation.fr> <images de la commande> <sortie>` : ① existant (image de chaque côté + fichier assemblé par côté + tout autour) ; ② NOUVEAU : chaque morceau seul (dessin, lettre / cadre, chaque texte dans son écriture, photo d'origine + photo tramée) avec côté, endroit, écriture et « Télécharger » ; « Tout télécharger » (un dossier). Données = commande d'essai du 29/11 (images /api/img du panier d'essai).
- Vu en faisant la maquette : dans le fichier assemblé de la face, « Camille » touche le bord du haut (cadrage serré) ; les dessins du site sont petits (ex. n° 48 = 229 × 241 px). À lui signaler.

## 📍 « OÙ GRAVER » POUR TOUS LES PRODUITS DANS GESTION + GARDE-FOU — 29/11/2026 (gérant : « il faut que tu enregistres pour chaque commande … vérifie, mets en place, tu dois regarder si c'est fait comme ça pour les produits »)
- Revue du catalogue entier : 47 produits gravables montraient dans Gestion un texte posé au milieu de la photo (bijoux, puzzles prénom, numéros de table, plaques de naissance, porte-clés, pièce en laiton, clés USB, veilleuses…).
- Tous passent maintenant par `ApercuBijou` quand la commande n'a pas d'image enregistrée : photo de la couleur avec CHAQUE endroit entouré (plusieurs anneaux étiquetés : « pendentif » / « bague », « cœur » / « plaque 1 » / « plaque 2 »…) + chaque gravure dessinée à plat (barre, cœur, rond, goutte, carte) avec son intitulé et sa police + la photo de la cliente s'il y en a une.
- Données dans `src/lib/ouGraver.js` (`ZONES` par fichier photo, `PIECES` par produit). 
- **Garde-fou `npm run test-ou-graver`** : échoue si un produit gravable n'a aucun visuel « où graver », ou si une photo de couleur d'un bijou n'a pas sa zone. Liste FERMÉE `SANS_ZONE` (29 produits dont la photo n'a pas d'anneau, l'intitulé du champ dit l'endroit : numéros de table, puzzles prénom, plaques de naissance, veilleuses, empreinte bébé…).
- Reste à demander au gérant : endroit de gravure du bracelet empreinte de pied de bébé ; du bracelet homme perles et tresse (« rang plat ») ; de la clé USB bois (clé ou coffret ?).

## 💍 BIJOUX SANS 3D + PUZZLE : « OÙ GRAVER » DANS GESTION — 29/11/2026 (gérant : « pousse et fais pareil pour les autres produits »)
- Avant : sur les bijoux sans aperçu 3D, le texte flottait au milieu de la photo, à côté de la plaque ; le puzzle posait la photo de la cliente en petit sur la photo d'exemple.
- `src/components/admin/ApercuBijou.jsx`, appelé par `GlassPreview` (FicheAtelier) pour tout bijou SANS 3D listé dans `PIECES`, le puzzle, et les bijoux sans gravure :
  - photo de la COULEUR commandée (`photoCommandee`, photos de Gestion comprises) avec la plaque entourée en doré « à graver ici » ; zones relevées à la main par fichier photo (`ZONES` : centre, longueur, épaisseur, angle) ;
  - la pièce dessinée à plat (barre ou cœur) avec le texte dans sa police ; collier double cœur = Recto + Verso ;
  - puzzle : la photo de la cliente en noir et blanc sur tout le puzzle, nombre de pièces ;
  - collier papillon, bracelet cœur acier, bracelet ange : « sans gravure, rien à graver ».
- ⚠️ Bracelet empreinte de pied de bébé : l'endroit de gravure n'est écrit nulle part (fiche produit muette) → pas d'anneau, la fiche le dit. À DEMANDER AU GÉRANT, puis ajouter sa zone.
- Nouvelle photo de bijou = ajouter sa zone dans `ZONES`, sinon la fiche dit « endroit non repéré ».
- Cristaux (CristalPreview), tumbler (image enregistrée), carnet, marque-pages, gobelet : déjà couverts.

## 🥤 GOBELET : « OÙ GRAVER » VISIBLE DANS GESTION — 29/11/2026 (commande 1IZKVIOB, gérant : « il faut que je vois où graver, pour toutes les commandes »)
- Le gobelet n'a jamais eu d'aperçu 3D côté cliente, et la fiche de Gestion ne montrait que la face.
- `src/components/admin/ApercuPapeterie.jsx` (section Gobelet) : une vue par côté gravé (face / côté gauche / côté droit / tour), avec la photo du gobelet de la couleur commandée (retournée pour le côté droit : anse à droite), chaque élément posé à sa zone (haut / milieu / bas / gauche / droite) dans sa police, le cadre en pointillés avec son numéro, les dessins en image avec leur numéro, et la liste des placements sous chaque vue. Les éléments « atelier » sont empilés.
- Lu depuis `gobeletElements(fields)` (`src/lib/gobeletParcours.js`), rien de changé côté cliente.
- Produits dont les commandes n'ont PAS d'aperçu capturé (relevé du 29/11) : cristal photo 3D (vertical / horizontal), puzzle, et des bijoux sans visionneuse 3D (bracelet-plaque-breloque, bracelet-homme-plaque-cuir, bracelet-gourmette-plaque, collier-papillon, bracelet-coeur-acier, bracelet-homme-cuir-tresse-acier, bracelet-homme-deux-rangs, collier-double-coeur, bracelet-empreinte-pied-bebe, bracelet-femme-coeur, bracelet-cordon-plaque, bracelet-ange). Carnet et marque-pages ont déjà leur aperçu redessiné.

## 💾 SAUVEGARDES DE GESTION — 28/11/2026 (gérant : « est-ce que c'est possible qu'un jour tout soit effacé… il y a un secours ? » → « fais les deux, est-ce que c'est possible de sauvegarder aussi sur mon Mac ») — ✅ EN LIGNE (b3618f09)
- Chaque nuit après 3 h (Paris), le battement (`claimJob("sauvegarde", 60 min)`) fait une copie COMPLÈTE dans Firebase Storage `sauvegardes/AAAA-MM-JJ.json.gz` (30 gardées) : tous les documents `siteConfig` (réglages, stock, clientes, cagnottes…), `siteOrders`, `siteQuotes`, `creations`, `orderSpecs`, `counters`, `backup`. Photos des clientes (`siteUploads`) recopiées une par une dans `sauvegardes/photos/<id>.txt` (40 par passage). Secrets RETIRÉS (`sansSecrets` : hash, salt, jetons Gmail / Boxtal / Instagram, sessions Face ID). Lecture seule. `src/lib/sauvegarde.js`, API `/api/admin/sauvegarde` (gérant seulement), page Réglages › **Sauvegardes** (`/gestion/sauvegardes` : liste, Télécharger, Sauvegarder maintenant).
- Mac : une ligne dans Terminal `curl -fsSL https://nivcreation.fr/outils/sauvegarde-mac.sh | bash` (mot de passe de Gestion rangé dans le Trousseau, agent launchd chaque soir 20 h → Documents › « Niv Création — sauvegardes », 60 gardées ; `--desinstaller` pour enlever).
- À faire par le gérant dans la console Firebase : activer la récupération à un instant donné (PITR, 7 jours) et une sauvegarde quotidienne de Firestore. Avant le 28/11, la seule copie complète était celle du 16/10 (à la main).

## 📊 VENTES PAR PRODUIT DANS GESTION — ✅ EN LIGNE LE 25/11/2026 (« applique », maquette https://claude.ai/artifact/JNfZA75BXSsnLUiujb2oen)
- Gestion → Finances → Ventes, en tête : `VentesProduits.jsx` (CSS `.vp-*` fin de globals.css), données `GET /api/admin/ventes-produits` (lecture seule) calculées par `src/lib/ventesProduits.js` (`ventesDesCommandes`, pur) sur `getSiteOrders(2000)` + `detaillerCommande` : une ligne par article vendu (variante exacte, prix payé, options « (+X €) » du libellé, remise, coût d'achat via `coutLigne`, null si inconnu). Tests / annulées / remboursées exclues ; compléments payés comptés.
- Écran : 5 chiffres (encaissé hors livraison, pièces, prix moyen, gain sur coût connu, produit n° 1 hors devis), période (début / ce mois / mois dernier / 30 j / dates), recherche, catégories, tri par colonne ; produit → taille / couleur → chaque vente (lien vers la fiche commande) ; lignes de devis réunies en bas ; exports Excel / CSV / PDF (une ligne par vente). Téléphone : cartes. Générateur de la maquette : `tools/maquettes/ventes-produits.py`.

## 🧾 FACTURE ÉLECTRONIQUE : PLATEFORME DE RÉCEPTION = INDY — 24/11/2026 (mail DGFiP du 17/11 « Désignation d'une plateforme de réception »)
- Le gérant s'est inscrit sur la PA **Indy** (app.indy.fr, offre gratuite, compte contact.nivcreation@gmail.com) : EI Nirojh Kamalanathan, SIRET 105 914 774 00010, IR, micro-entreprise, vente de produits physiques, sans TVA (293 B). Identité vérifiée, « Inscription finalisée » le 24/11 à 22 h 46 : SIREN rattaché à Indy dans l'annuaire du Portail Public de Facturation. Les rappels DGFiP sur ce sujet peuvent être ignorés.
- Factures fournisseurs électroniques reçues = Indy › Factures reçues ; les ranger aussi dans Gestion › Achats & factures (classeur). Émission obligatoire seulement au 01/09/2027. Ne jamais prendre d'offre payante Indy sans sa demande.

## ↩ DEMANDES DE RETOUR DANS GESTION — 24/11/2026 (gérant : « mets-moi en place tout ce qui est demande de retour… combien de demandes de retour par rapport aux commandes ») — ✅ EN LIGNE (f342e160)
- Champ `retour` sur la commande `{etat, motif, note, montant, demandeLe, majLe, hist}` (`src/lib/retours.js` : étapes Demandé · Accepté · Colis reçu · Remboursé · Échangé / renvoyé · Refusé ; motifs gravure fausse, mauvais produit, abîmé, manquant = erreurs de l'atelier ; rendu, rétractation, taille, autre). API `POST /api/admin/orders {id, action:"retour", retour}` (ou `retirer:true`), journalisé. Aucun e-mail, aucun remboursement Stripe (celui-ci reste dans « Plus d'actions »).
- Fiche commande : bloc « Demande de retour » (`BlocRetour.jsx`) · file : pastille « ↩ Retour » + filtre « Retour » · Gestion → Commandes → **Retours** (`/gestion/retours`) : taux de retour (demandes ÷ commandes, hors tests et compléments), en cours, erreurs de l'atelier, remboursé, par motif / produit / mois, recherche « Déclarer un retour ». La question sur les chiffres lit `retours`.
- Retours connus au 24/11 (pas encore déclarés dans Gestion, sur son accord) : 0HJ7N3LV Dorian Fagot (gravure, remboursement 78,32 € à la réception), 01LZ0V3U Patrick Nesle (mauvais bijou), 0RPVCMNW Renélise Saint-Auret (socle, en attente de sa réponse).

## ◉ TABLEAU EN DIRECT DANS GESTION — 21/11/2026 (gérant : le widget iPhone ne se met pas à jour assez souvent, « toutes les 30 secondes » → maquette https://claude.ai/artifact/NmsCXhyQMKq2ySSmRx4zQM → « applique »)
- `/gestion/direct` (menu Aujourd'hui › « Tableau en direct » + pastille « En direct » sous « Bonjour » de l'accueil) : relit `/api/admin/widget` toutes les 30 s tant que la page est visible (pause écran caché, relecture au retour), bandeau doré + son (bouton, retenu `niv-direct-son`) à chaque nouvelle commande, « garder l'écran allumé », liens vers les fiches. Lecture seule. Le widget API a gagné `id`, `at`, `resume`, `express` dans `recent` (le widget Scriptable les ignore).
- Un widget iPhone ne peut PAS se rafraîchir toutes les 30 s (iOS décide, 5 à 15 min). Script Scriptable corrigé envoyé le 21/11 (la ligne `ADMIN_KEY` était en commentaire).

## 📦 « ENVOIS À FAIRE » DANS GESTION + GRAND SOCLE POUR LE VERTICAL MOYEN / GRAND — 20/11/2026 (gérant : « une nouvelle catégorie comme les commandes, produit manquant par exemple » ; « 19,90 € pour le socle »)
- Gestion → Commandes → **Envois à faire** (`/gestion/envois`, API `/api/admin/envois`, section `envois` : `getEnvois / ajouterEnvoi / majEnvoi / supprimerEnvoi` en fin de `stock.js`, pastille `envois` du menu). Produit manquant, remplacement, renvoi gratuit : adresse reprise de la commande, stock retiré à l'ajout (case « déjà retiré à la main »), « Expédier… » avec suivi, « Terminé », supprimer = stock rendu (gérant seulement, `droitsAssistant.js`). Aucun e-mail à la cliente.
- Socle : vertical Petit = petit socle 14,90 € ; vertical Moyen, Grand, XL + tout l'horizontal = grand socle 19,90 € (products.js, cristauxGraves.js, CristauxGraves.jsx, `npm run test-socles`). Remplace la règle du 30/10.

## 🔐 DEUX MOTS DE PASSE DANS GESTION : GÉRANT / ASSISTANT — 19/11/2026 (gérant : « tu sépares en deux… toi un mot de passe pour envoyer les mails, faire des réglages ; moi tout ce qui est important, rembourser, il n'y a que moi ») — ✅ EN LIGNE
- Règles PURES dans `src/lib/droitsAssistant.js` (`decisionAssistant(chemin, méthode, corps)` → ok / gerant / valider). Ses choix du 19/11 : les PRIX → l'assistant peut ;
  ENVOIS À PLUSIEURS clientes et CODES PROMO → l'assistant prépare, il faut son FEU VERT. Réservé au gérant : rembourser, annuler une commande, créditer / déplacer une cagnotte,
  toute suppression, export, import, mots de passe, appareils Face ID, clés Boxtal / Instagram / Gmail / accès au site, régler l'accès de l'assistant.
- `stock.js` : `roleAdminKey(key)` (« gerant » / « assistant » / null), `checkGerantKey`, `isAdmin(req)` lit le corps (`req.clone()`) et applique les règles ; section `adminAssistant`
  (mot de passe chiffré scrypt, `coupeAt`) et `demandesAssistant` ({demandes, refus, faits}). Feu vert = jeton `nvr_` à usage unique, 2 min, pour CETTE route : la demande est rejouée
  côté serveur (`/api/admin/acces-assistant` action `accepter` / `accepterTout`). Journal d'activité : « par : assistant » (AsyncLocalStorage `acteurActuel`). Notification téléphone à chaque demande.
- Écran Gestion → Réglages → **Accès de l'assistant** (`/gestion/acces-assistant`) : créer / changer / couper le mot de passe, À valider (Accepter / Refuser / Tout accepter), ce que l'assistant a fait, refus.
- Le mot de passe de l'assistant ne s'écrit JAMAIS dans la conversation : formulaire sécurisé (`request_credential`, hôte nivcreation.fr, en-tête `X-Admin-Key`).
  ⛔ Une fois en place, je n'utilise plus le mot de passe du gérant. Le changer, lui, ne touche pas celui de l'assistant (« Couper » pour l'arrêter).
- ⛔ Toute nouvelle route d'administration qui touche à l'argent ou écrit à plusieurs personnes : l'ajouter dans `droitsAssistant.js`. Tests : `npm run test-acces-assistant` (25).

## 🎨 PHOTO DE LA COULEUR COMMANDÉE, PARTOUT — ✅ EN LIGNE LE 27/11/2026 (« Pousse », 74f9ef01, vérifié sur 0KCDY9UA, 1AXDLGXU, 0VF9G0CY, 1IZKVIOB) ; règle, test et surveillance du catalogue poussés le 27/11 (87e4d0ec) (0KCDY9UA : bracelet « Argenté · cœur » montré avec la photo dorée ; gérant : « je veux plus cette erreur dans aucune des commandes, j'ai perdu un bracelet à cause de toi »)
- Cause : au paiement, la ligne gardait la PREMIÈRE photo du produit (souvent la dorée), et Gestion l'affichait telle quelle.
- `photoCommandee(order, slug, titreOption)` (`src/lib/detailProduit.js`) = la photo de l'option commandée (`variant.image`), branchée dans `detaillerCommande` (donc toutes les fiches de Gestion, anciennes commandes comprises ; l'ancienne photo reste dans `imageProduit`) ; `/api/checkout` envoie maintenant la photo de l'option payée (page de paiement, e-mail 🛎️, confirmation).
- Bijou à plusieurs couleurs SANS photo pour la couleur commandée (`photoAutreCouleur`) : photo grisée + bandeau rouge « Photo d'une autre couleur » + ligne rouge « Couleur à prendre : … » dans les deux fiches commande ; dans l'e-mail 🛎️ pas de photo et la ligne rouge (retirée de la confirmation de la cliente, repères `<!--atelier-->`). Concernés : Bracelet Femme Cœur (hors Doré), Collier Enveloppe, Médaillon Cœur ouvrable, Bracelet Homme Acier & Silicone : une photo par couleur à lui demander.
- ⛔ Tout nouvel écran qui montre la photo d'un article commandé passe par `photoCommandee` / la commande détaillée, jamais par `product.images[0]`. ⛔ Tout nouveau produit à couleurs : `image` sur CHAQUE option.
- ⛔⛔ **RÈGLE ENREGISTRÉE À SA DEMANDE (27/11/2026 : « enregistre quelque part, il faut pas qu'il y ait des erreurs comme ça »)** : dans Gestion, une photo d'article commandé montre TOUJOURS la couleur / le modèle commandé, ou dit en rouge qu'elle ne le montre pas. Jamais une photo « par défaut » sans avertissement. Avant de mettre en ligne un produit à couleurs ou à modèles : une photo par option (`image` sur chaque variante), puis `npm run test-photo-couleur` (il ÉCHOUE si une couleur n'a pas sa photo ; liste fermée des 4 produits connus dans le test). La surveillance du catalogue le signale aussi (type `photo-couleur`, `couleursSansPhoto`). Après toute modification d'un écran de commande : relire une vraie commande à couleurs (ex. 0KCDY9UA) et comparer photo et pastille.

## ➕ DEVIS DE RAJOUT — ✅ EN LIGNE LE 27/11/2026 (gérant, 2e verre de Frédéric Floret : « tu mets juste frais de livraison en plus, il n'a pas à choisir de livraison… même le code promo tu peux l'enlever » → « un autre devis pour des rajouts quand d'autres commandes voudront rajouter » → « OK, vas-y »)
- Gestion → Devis → nouveau devis → case **« Rajout à une commande déjà passée »** : n° de la commande + « Frais de livraison en plus (€) » (la ligne `LIGNE_FRAIS_RAJOUT` est ajoutée par le serveur). Sur un devis existant qui complète une commande : case « Rajout (sans livraison ni code promo) » (action `rajout`).
- Champ `rajout: true` + `commandeLiee` (`src/lib/devisRajout.js`, `estRajout`). Page `/document/<id>` : articles, frais, total, Payer, phrase « Ce devis complète votre commande n° … : ces articles partent dans le même colis ». Ni choix de livraison, ni code promo (refusé aussi par `/api/quote-promo` et `/api/quote-pay`), ni emballage, ni options, ni nombre modifiable ; au paiement, ni adresse ni téléphone à retaper. Payé = rangé sous la commande d'origine (mécanisme du 18/11).
- API : `POST /api/admin/quotes {type:"devis", client, items, note, commandeLiee, rajout:true, fraisLivraison}`. `npm run test-devis-rajout` (9).
- ⚠️ La note d'un devis (`note`) s'affiche à la cliente (page et mail) : n'y écrire que ce qu'elle peut lire.

## 🔗 DEVIS QUI COMPLÈTE UNE COMMANDE = PLUS DE DEUXIÈME CARTE — 18/11/2026 (gérant : « pourquoi t'as mis deux fois la même commande ? », 0BXF7CYC → 0FUPET23 ; « OK fais tout ça et pousse »)
- Gestion → Devis : champ « Complète la commande n° » (création) + bouton « 🔗 Complète une commande… » (action `lien`, champ `commandeLiee`).
  Au paiement, le webhook rattache la nouvelle commande (`rattacheA = {id, ref}`, `src/lib/commandeLieeServeur.js`) : elle prend le statut et le suivi de l'origine.
- `/api/admin/orders` GET range les compléments sous leur commande (`regrouperComplements`, `src/lib/commandeLiee.js`) → plus de 2ᵉ carte, bloc « 🔗 Complément payé » sur la carte
  et la fiche ; compteurs « à préparer » (counts, widget, push, résumé du matin) les ignorent ; le CA du tableau de bord les compte ; Bénéfices / Comptabilité inchangés (lisent tout).
- Changer le statut / le suivi de l'origine = recopié sur ses compléments, SANS e-mail. Ancien cas : menu « ··· » → « Rattacher à une commande… » (action `rattacher`, `detacher:true` pour défaire).
  Ouvrir la fiche d'un complément ouvre sa commande d'origine. `npm run test-commande-liee`.

## 🛡️ GARDIEN DU SITE + « TES AGENTS » SUR L'ACCUEIL — APPLIQUÉ LE 16/11/2026 (« Une fenêtre par agent, applique »)
- `src/lib/gardien.js` (`runGardien`) : 9 contrôles L'UN APRÈS L'AUTRE (25 s max chacun), lancés par le battement toutes les 15 min
  (`claimJob("gardien")`) ou « Vérifier maintenant » : photos (chaque fichier de `public/` des fiches en vente + échantillon servi en ligne,
  photo hébergée ailleurs), connexion (base, espace client), paiement (clés Stripe + chaque paiement payé des 48 h a sa commande `sessionId`,
  cartes cadeaux exclues), pages (8, deux à la fois), e-mails (jeton Gmail, rebonds `from:mailer-daemon` 24 h), livraison (`/api/shipping-config`,
  `/api/relais`), stock et prix (`auditCatalog` + stock négatif), tâches (battement, envois programmés en retard / en erreur), mise en ligne
  (check-run « App Hosting » de GitHub). Rapport `jobNotes.gardien`, historique `jobNotes.gardienHist` (96 lignes). LECTURE SEULE, ne corrige rien.
- Alerte : un problème NOUVEAU est revérifié 10 s plus tard, puis notification téléphone (`envoyerAlerteAdmin`, `urgent` = passe les heures
  calmes si « la nuit » est coché) + e-mail à l'atelier, UNE fois par problème. Réglages `settings.gardien` {accueil, telephone, email, nuit}.
- Accueil (`AgentsAccueil.jsx`, après « Bonjour ») : fenêtre verte / orange / rouge + « Tes agents » = une fenêtre par agent lue dans
  `src/lib/rapportAgents.js` (Gardien, agent e-mail, boîte mail, rangement du soir, envois programmés, offre gravure, résumé du matin ; vraies traces,
  aucun chiffre inventé). Page Réglages › Gardien du site (`/gestion/gardien`), API `/api/admin/gardien`. CSS `.ag-*`.
- ⚠️ Essayé en local sans base ni Stripe (ces contrôles sortent « problème » ici, normal) ; affichage vérifié 390 / 1280 avec des données simulées.

## 🛡️ MAQUETTE « GARDIEN DU SITE » + RAPPORT DES AGENTS SUR L'ACCUEIL DE GESTION — 16/11/2026 (gérant : « un autre agent qui contrôle pour pas que j'aie des problèmes comme avec les photos, connexion, paiement… une fenêtre tout est OK ou une fenêtre par agent, il doit me dire tout ce qu'ils font ») — EN ATTENTE DE SON AVIS, RIEN en ligne
- https://claude.ai/artifact/NxPjJ5E2yt64asVpAsjBRD · `python3 tools/maquettes/surveillance-agents.py <css de /gestion> <sortie>` (coquille `gestion_coquille.py`).
- Accueil : fenêtre verte « Tout est OK sur le site » ou rouge (problème + « Quoi faire »), puis « Tes agents » = une fenêtre par agent (Gardien, agent e-mail,
  boîte mail, rangement du soir, santé du catalogue, envois programmés, offre gravure, résumé du matin) avec ce que chacun a fait ; variante « une seule fenêtre ».
- Gardien (nouveau) : 9 contrôles toutes les 15 min (photos, connexion, paiement, pages, e-mails, livraison, stock et prix, tâches automatiques, mise en ligne),
  historique, réglages d'alerte (accueil, téléphone, e-mail, nuit). Il ne corrige RIEN tout seul. Chiffres de la maquette = exemples.

## 💶 COÛT D'ACHAT DES LIGNES DE DEVIS + GAIN RECALCULÉ — 16/11/2026 (09NRJIZA, Coline Goossens : « comment je peux avoir un gain de 35,30 € », verre à whisky compté 0 €)
- `src/lib/coutLignes.js` (`coutLigne`, `coutProduitsCommande`) : ligne sans produit (devis) = coût du verre / flûte / socle lu dans son libellé
  (lot compris) ; texte, prénom, gravure, livraison = 0 € (rien à acheter) ; sinon « prix d'achat inconnu » affiché (fiche commande, Conditionnement),
  jamais 0 en silence. Utilisé par Conditionnement, Bénéfices et l'action `recalculer` de `/api/admin/materiel` (gains déjà enregistrés).
- Ajoutés à `VARIANT_COSTS` : carnet 3,55 € (Alibaba 23/10), bracelet ange 0,57 / 0,70 € (Nihao NHFR607182266419).
- ⚠️ TOUJOURS SANS PRIX D'ACHAT (le gérant doit les donner, rien dans le dépôt) : bracelet homme chaîne acier, bracelet empreinte, collier
  enveloppe, collier plaque acier, bracelet femme cœur, bracelet cordon à plaque, médaillons (pivotant, cœur ouvrable), collier cœur gravé,
  pendentif géométrique, gourmette identité, collier couple puzzle, carafe, support téléphone, pièce laiton, coffret en bois.

## 🧾 FICHE COMMANDE : TOUT CE QU'IL FAUT GRAVER + PHOTO PRODUIT PLUS PETITE SUR ORDINATEUR — 16/11/2026 (gérant, carnet 1IQXA36I : « ils sont où les textes que je dois graver… je vois rien » ; fiche Collier Enveloppe : « la photo est trop grande, il faut qu'il voie les autres photos en bas »)
- `/gestion/commande/<réf>` : sous chaque article, le tableau `TableGravure` (chaque face, chaque emplacement, chaque texte en clair, images avec « ⬇ Télécharger l'image »).
  Avant, seul l'ancien écran et la page Atelier l'avaient ; la nouvelle fiche ne montrait que le résumé. Les photos cassées de cette fiche venaient des refus 429 (corrigés le même jour).
- Fiches produit sur ordinateur (≥ 901 px) : grande photo limitée à la hauteur de l'écran (`max(400px, 100vh − 400px)`), vignettes visibles dessous (1440 × 900 : photo 500 px, vignettes à 871 px). Téléphone inchangé.

## 🖼️ PHOTO DU FORMULAIRE ABSENTE D'UNE COMMANDE SUR DEVIS — 16/11/2026 (commande 1OIRDYI2, Olivier Guérard, devis DEV-1552 ; gérant : « pourquoi j'ai pas la photo… il faut que tout soit prêt ») — ✅ EN LIGNE LE 18/11/2026 (« Pousse », 2eba74a4)
- La photo (`/api/img/uz0EvfjuBILBqOyA2CLF`, formulaire du 14/11) existe ; Gestion la montre d'après le dossier `comms` de la cliente.
- Cause probable (non mesurée, pas d'accès à la base d'ici) : `comms` (et `bat`) = UN document Firestore de 1 Mo ; le rangement des
  mails le remplit chaque soir ; au-delà, `persistCatalog` échouait EN SILENCE (message + photo perdus, gardés seulement en mémoire).
- Corrigé : `src/lib/tailleSection.js` (`reduireSection` : textes anciens raccourcis, puis moins de messages par dossier, JAMAIS ceux
  qui ont une image ; dossiers les plus anciens retirés en dernier recours) appelé dans `persistCatalog` pour `comms` / `bat` ;
  `/api/admin/orders` reprend aussi les photos gardées avec les réponses « à valider » (`listPendingReplies`, 30 jours).
  `npm run test-taille-section` (9).

## 📱 NIV ADMIN : FACE ID, PHOTOS DU COLIS, PREUVE, NOTIFICATIONS, CLASSEUR, COMPTABILITÉ — ✅ EN LIGNE LE 15/11/2026 (« Applique », maquette 1QyXZXvntzpRgAUCsVhSTG v1)
- **Face ID** (passkey, `@simplewebauthn` 13.2.2) : Réglages › **Appareils connectés** (`/gestion/appareils`, API `/api/admin/appareils`, entrée publique `/api/gestion-faceid`). Un appareil inscrit reçoit une session `nvs_…` (sha256 seul gardé, section `adminDevices`, 30 jours) acceptée par `checkAdminKey` ; le mot de passe reste en secours (« Utiliser le mot de passe »). Changer le mot de passe = tous les appareils et sessions effacés. Carte « Activer Face ID » sur l'accueil des écrans tactiles (`ProposerFaceId`).
- **📷 Photos du colis** (`PhotosColis.jsx`, `photosColis.js`, action `photoColis` de `/api/admin/orders`) : contenu / boîte fermée / étiquette (+ autres), date, heure, empreinte sha256, `order.photosColis` (12 max) ; pastille dans la file, bloc dans la fiche, rappel doux dans « Expédier » (jamais bloquant).
- **Dossier de preuve PDF** (fiche commande › Plus d'actions) : `dossierPreuve.js` + `DossierPreuve.jsx`, photos réduites jusqu'à < 2 Mo (limite Stripe). Litiges Stripe : webhook `charge.dispute.*` → `order.litige`, pastille rouge « Litige ouvert », push + e-mail. ✅ Événements `charge.dispute.created / updated / closed` cochés par le gérant le 15/11/2026 sur la destination Stripe « playful-oasis » (…hosted.app/api/stripe/webhook, 6 événements écoutés).
- **Téléphone** : Réglages › Notifications › « Sur le téléphone » (`notifTelephone.js` : commande, message, litige, matériel, résumé ; heures calmes sauf litiges ; chiffre sur l'icône = à préparer ou tout). **Écran allumé** (wake lock, `EcranAllume.jsx`) sur la fiche commande et l'Atelier.
- **Classeur des factures** (en tête de Stock & achats › Achats & factures, `ClasseurFactures.jsx`, API `/api/admin/factures`, fichiers d'origine dans Storage `factures/<id>` + sha256, section `factures`) : par mois / fournisseur / catégorie, « facture manquante » pour un achat ou une dépense sans pièce ; rien ne se supprime. Une facture validée dans Achats garde son fichier d'origine.
- **Finances › Comptabilité** (`/gestion/comptabilite`, `comptabilite.js`, API `/api/admin/comptabilite`) : tableau de bord + jauges (franchise TVA ventes 85 000 € / majoré 93 500 € ; micro 203 100 €), livre des recettes, registre des achats, URSSAF (12,3 % + CFP 0,1 % + VL 0 %, réglables, `settings.compta`), rapprochement des versements Stripe, pièces manquantes, exports. Début d'activité `2026-06`.
- **Facture électronique** : page d'information Réglages › Facture électronique (réception 01/09/2026, émission 01/09/2027), rien d'automatique.
- Tests : `npm run test-niv-admin` (34) ; navigateur 390 / 1280 (Face ID avec authentificateur simulé, faux jeton refusé, 0 débordement, PDF 64 Ko). ⚠️ PAS essayé : un vrai iPhone (Face ID, appareil photo), Storage réel, versements et litiges Stripe réels. Corrigé au passage : la page Notifications plantait (erreur React #31).

## 📱 MAQUETTE « NIV ADMIN : APPLICATION, COLIS, FACTURES, COMPTABILITÉ » — ✅ ENREGISTRÉE LE 15/11/2026 = VERSION 1, ✅ APPLIQUÉE LE 15/11 (voir section au-dessus)
- https://claude.ai/artifact/1QyXZXvntzpRgAUCsVhSTG · `python3 tools/maquettes/niv-admin-compta.py <dossier css de Gestion> <sortie>` (css = les feuilles de nivcreation.fr/gestion). C'est CETTE version à reproduire au « applique » ; ne pas la modifier sans sa demande.
- Contenu : Face ID (clé de connexion, mot de passe en secours, Réglages › Appareils connectés) · 📷 Photos du colis (contenu / boîte fermée / étiquette, date, heure, empreinte, pastille dans la file, rappel à « Expédier ») · Dossier de preuve PDF (litige PayPal / Stripe, limites Stripe 2 Mo / 4 Mo) · Notifications sur le téléphone + chiffre sur l'icône + écran allumé · Classeur des factures (10 ans, original + empreinte, par mois / fournisseur, « facture manquante ») · Finances › Comptabilité (tableau de bord + plafonds, livre des recettes, registre des achats, URSSAF, rapprochement Stripe / PayPal, pièces manquantes, exports) · Facture électronique (réception 01/09/2026, émission 01/09/2027). Détail et ordre conseillé : `docs/EN-ATTENTE.md`.
- À vérifier avant de construire : taux URSSAF (12,3 % vente de marchandises dans la maquette) et seuils 2026 ; part éventuelle de prestations de service (autres plafonds).

## 📥 FICHIER À GRAVER + « LE VERRE À PRENDRE » SUR CHAQUE ARTICLE DE GESTION — 14/11/2026 (gérant, capture d'un verre à whisky Fête des pères « Dad Est. / 2026 / Sibyle 22.05.2026 » : « je peux toujours pas télécharger le fichier pour graver… pour les nouvelles commandes à chaque fois y a pas… c'est marqué où quel verre utiliser, quels centilitres… je veux une case avec tout le détail ») — EN LIGNE
- Avant : seul un texte traduit avait son fichier ; un modèle fait de TEXTES (« élu Papa de l'année ») n'avait rien à télécharger, et le vrai verre (Lario 30 cl…) n'était écrit nulle part.
- **Fichier à graver** (`src/lib/fichierAtelier.js` + `FichierAGraver.jsx`, fiche commande ET page Atelier) : la gravure SEULE, en noir, à la taille RÉELLE, dessinée avec les règles de l'aperçu
  de la fiche (modèle = ModeleArt : classique, médaillon, empilé, design image ; verre face / fond = ApercuClient ; verre à message = photo + texte à leur place), base en mm = réglage
  de taille × la VRAIE largeur de la photo (`CADRE_REEL_MM` : diamètre du verre ÷ part de la photo qu'il occupe, mesuré : whisky 30 / 20 cl, cocktail 17 cl, tumbler 37 cl, flûte ;
  vin 36 / 47 cl estimés ; sinon `widthMm / maxWidthFrac`), 20 points / mm. ⚠️ Les « ≈ X cm » affichés à la cliente sont gonflés (jusqu'à 2,2 fois) : le fichier suit le vrai verre. SVG = contours tracés (traceur de `fabrique.js`, aucune police à installer), PNG avec sa taille écrite dedans (pHYs), PDF
  à la taille exacte. Une photo reste une image en niveaux de gris. Autres articles (bijoux, bois, verre avec un modèle numéroté) : les textes de chaque face, dans l'écriture choisie,
  lettres de 6 mm à ajuster (vecteurs) ; les images du modèle restent dans « Images d'origine ». PAS encore : gobelet, marque-pages, carnet (leur aperçu à part), dossier zip du jour.
- **« 🥃 Le verre à prendre »** (`src/lib/pieceAtelier.js` + `PieceAUtiliser.jsx`) en tête de chaque article : le vrai verre (Metro : Lario 30 cl, Lario 17 cl, long drink 33 cl, Montese 36 cl, 47 cl,
  Pinomaro 21 cl, Montese 37 / 39 cl, carafe), ses mesures, le produit et l'option, COMBIEN de pièces (lot × quantité), où graver. Références fournisseur = Gestion seulement.
- Trouvé au passage : dans Gestion, `.fc svg{width:16px}` écrasait les filets et le médaillon de l'aperçu des modèles (traits courts) ; sur la fiche du site la cliente les voit en entier :
  `ModeleArt` / `RoundBadge` portent maintenant leur taille en style (aucun changement sur le site). Essai `scratchpad/fg/t.cjs` 18 sur 18 (390 / 1280, SVG, PNG, PDF téléchargés), page Atelier 0 erreur.
  ⚠️ Pas essayé dans xTool ni sur une vraie commande en ligne. Un cadre réglé dans « Réglage cristaux, verres & carafe » (zone admin) n'est pas lu : la taille suit le code.

## ✎ GESTION → TESTS → « RETOUCHER ET FABRIQUER » — 12/11/2026 SOIR (gérant : « c'est à moi de corriger… changer le nom, la position où je vais graver, je veux avoir accès pour tout corriger ») — ✅ EN LIGNE LE 12/11/2026 SOIR
- Page `/gestion/retouche` (2ᵉ sous-onglet de Tests, `AdminShell`) + bouton « ✎ Corriger moi-même » sur chaque exemple de `/gestion/tests`
  (`?outil=support|arbre|decoration&ex=camille|lea-tom|flocons|mamie|coeur-photo`). Les trois outils s'ouvrent en plein écran dans un cadre
  (`public/atelier-outils/atelier-*.html`, fabriqués par `python3 tools/maquettes/retouche-site.py <support.html> <arbre.html> <decoration.html>
  <dossier arbres> public/atelier-outils` à partir des sorties des trois générateurs de maquettes ; habillage du site, titre et prix masqués ;
  arbre : flèches ← → ↑ ↓ − + ↺ pour chaque prénom et le texte du pied ; seul l'arbre « life » est copié, les 8 autres sont masqués, 37 Mo).
  Il change tout dans l'outil, « Fabriquer les fichiers » → liste « Vos fichiers » (aperçu, Télécharger, « Envoyer vers… » sur iPhone),
  « Retoucher encore » retrouve l'outil tel qu'il l'a laissé. Rien n'est enregistré sur le site (fichiers perdus si la page est quittée).
- **Fabrication dans le navigateur** = `public/atelier-outils/fabrique.js` (`NivFabrique.fabriquer(specs)`, `specs.support / arbre / deco`) : même
  découpage en objets que `fichiers-laser-test.cjs` (vect / cut / grav / image), sans Playwright ni potrace : chaque objet est rendu en image
  (SVG → canvas, polices Google embarquées en data URI, 25 points / mm, 3800 points de côté au plus pour l'iPhone), puis suivi de contour maison
  (carrés mobiles au demi-ton + allègement à 0,3 point) → tracés en mm. Vérifié contre les 9 fichiers de Tests : mêmes objets, tailles égales à
  0,04 mm près. **Contrôle des écritures** (`policesKo`) : chaque écriture utilisée est rendue des deux façons et comparée ; si l'appareil ne
  l'a pas chargée, l'écran l'écrit en rouge (jamais un nom livré en silence dans une autre écriture). ⚠️ Non essayé sur un vrai iPhone
  (seulement Chromium, vue iPhone 13) : à lui de dire si l'écriture sort bien ; la machine de test a Great Vibes, Playfair et Cinzel installées.
- xTool ne lit PAS les textes d'un SVG (aide xTool, article 544 : le texte disparaît) : un vrai texte double-cliquable demanderait un fichier
  projet `.xcs` (JSON non documenté) ; il faut un exemple de sa part (un projet avec un texte, enregistré) avant de promettre quoi que ce soit.
- 🛠️ **ÉDITEUR DE L'ATELIER (12/11/2026 soir, gérant : « je veux vraiment un vrai outil comme des sites pro… pourquoi t'as pas fait ça comme je t'ai demandé ») —
  CONSTRUIT, PAS POUSSÉ, démonstration à essayer : https://claude.ai/artifact/JYvdMPxea6HDVJUMaBHrsf** (`python3 tools/maquettes/editeur-demo.py
  public/atelier-outils <sortie>` : les 3 outils + un pont de messages + `polices.js`, un artifact n'ayant pas le droit de lire Google Fonts ; `window.NivPolices` dans fabrique.js).
  `public/atelier-outils/editeur.js` (`NivEditeur.demarrer(quoi)`, chargé par les 3 pages, modèle : LightBurn « Numeric Edits ») remplace le panneau de la cliente par :
  barre Annuler / Refaire / zoom / Tout voir · onglets « Pièces » et « Produit et ajouts » (= les réglages d'origine de l'outil) · liste des pièces · fiche de la pièce :
  texte, écriture, bord gauche / haut / largeur / hauteur EN MILLIMÈTRES (mesurés sur l'encre réelle, le fichier suit à 0,2 mm), flèches par pas de 0,1 / 0,5 / 1 / 5 mm,
  − +, centrer, aligner sur une autre pièce, retirer ; arbre : taille en %, « Place d'origine », alerte « ce prénom dépasse de son emplacement » ; décoration : « ne tient pas ».
  Un adaptateur par outil (`adaptateur(quoi)` : `geo`, `pieces`, `noeud`, `bouger`, `grossir`, `texte`, `police`, `alerte`…) ; `retouche-site.py` ouvre `maj`, `geo`, `polices` sur
  `scAtelier` / `abAtelier`. ⚠️ Pièges : l'outil d'origine décolle l'aperçu au défilement (`decoller()` pose transform + visibility sur `#stage`) et met `.sc-left` en
  `display:contents` sous 900 px → neutralisés par `body.niv-pro` ; mesurer un texte par `getBBox` est faux de 1 mm (case, pas l'encre) → canvas × 20.
  Commande : bouton **« ⬇ Fichiers pour la machine »** à côté de « Corriger dans l'outil » (`&fichiers=1`) = refabrique les fichiers de la version gardée, sans rien réécrire.
  Vérifié 390 / 1280 : mesures, fichier, annuler / refaire, zoom, alertes, commande simulée, 0 erreur, 0 débordement. Non essayé sur un vrai iPhone ni dans l'artifact réel.
- 📋 **PLAN DE COLLAGE + LISTE DES PIÈCES (12/11/2026 soir, gérant : « tout sera en détail et en morceaux… pour que je découpe, que je colle » → « oui ajoute… il faut
  que tout soit prêt et tu mets en ligne en même temps »)** : `nivAtelier.pieces()` (= `NivEditeur.pieces()` : le produit puis chaque pièce, texte, écriture, matière,
  place et taille en mm ; décoration = mêmes numéros que le fichier) et `nivAtelier.plan()` (décoration « Classique » : le plan numéroté de l'outil rendu en PNG + légende).
  Écran « Vos fichiers » : bloc « Plan de collage » (image, légende, Télécharger) + « Les pièces, en détail ». La liste est gardée avec la création
  (`creations/<id>.pieces` = cliente, `atelierPieces` = atelier ; `piecesPropres`, `setCreationPieces` : posée une fois à la 1re ouverture si elle manque ;
  `creerCreation(id, outil, etat, pieces)` le jour de la mise en vente) et s'affiche sur la fiche de la commande et la page Atelier (`PiecesCreation.jsx`).
  Vérifié sur une commande de décoration simulée, 390 / 1280 : 2 fichiers, plan, 5 pièces, liste sur la fiche, 0 erreur, 0 débordement.
- 🔗 **« SOUDÉE AU CADRE » (12/11/2026 soir, gérant, capture du plan : « pour le numéro trois, si j'ai envie que ça soit coupé en même temps que le cercle… au lieu que ça soit
  un morceau ») — EN LIGNE** : éditeur, décoration « Classique », pièce en CONTREPLAQUÉ (jamais une photo ni une pièce en acrylique) : « Pièce à part, à coller » / « Soudée au
  cadre » (`e.soude`, gardé dans l'état de la création). Fabrication (`specs.deco`) : la pièce est remise à sa place sur le cadre (centre mesuré par `NivEditeur._mesure`) et le
  cadre sort en UN tracé « cut » (cadre + pièces soudées, rendu puis suivi de contour) ; `touchent()` mesure la surface commune : 0 = « ne le touche pas, restera un morceau
  à part », < 4 mm² = « attache très fine » (écrit dans la note du fichier). Plan et liste : « soudé au cadre : rien à coller ». Un flocon posé tout seul par l'outil ne fait que
  TOUCHER le bord : il faut le pousser de quelques mm sur le bois. Dans xTool, la même chose se fait à la main (superposer, Combiner → Unir).
- ✅ **ÉDITEUR, BOUTONS DES COMMANDES, PLAN ET LISTE : MIS EN LIGNE LE 12/11/2026 SOIR** (son accord : « tu mets en ligne en même temps »). Gestion seulement, rien côté clientes.
- `next.config.js` : `X-Robots-Tag: noindex` sur `/atelier-outils/` et `/atelier-tests/`. ⚠️ Ces pages sont dans `public/` : joignables par
  leur adresse sans mot de passe (comme les fichiers de test), liées nulle part ailleurs que dans Gestion.

- **BOUTON « ✎ CORRIGER DANS L'OUTIL » DANS LES COMMANDES — 12/11/2026 SOIR (gérant : « dans la fiche gravure où il y a les détails, je veux un
  bouton pour corriger ; ça va directement dans l'outil du produit » → « on va faire le un, et le 2 garde en mémoire, on verra plus tard »)
  — CONSTRUIT, PAS POUSSÉ** : un article créé avec l'un des trois outils porte `spec.creation = { outil: "support" | "arbre" | "decoration", id }`.
  L'état complet de la création est gardé À PART (collection Firestore `creations/<id>` : `etat` = version de la cliente, jamais modifiée ;
  `atelier` = la retouche du gérant ; `getCreation / setCreationAtelier / creerCreation` dans firebase.js ; `sanitizeSpec` couperait l'état).
  `src/lib/creationOutil.js` (`lienCorriger(item, order)`) → bouton dans `FicheAtelier` (fiche commande, jamais sur le papier) et sur la page
  Atelier → `/gestion/retouche?creation=<id>&commande=<réf>` : l'outil s'ouvre sur la création de la cliente (`nivAtelier.charger(etat)`, ou sur
  la version de l'atelier si elle existe), « Fabriquer » garde sa version (`POST /api/admin/creation {id, atelier}`), « Revenir à la version
  de la cliente » l'efface, « ‹ Retour à la commande ». Vérifié sur une commande simulée, 390 / 1280 : chargement, retouche, fichiers,
  réouverture, retour. ⚠️ **Le bouton n'apparaîtra sur aucune vraie commande tant que ces trois produits ne sont pas EN VENTE** : le jour de
  l'« applique », la fiche du produit devra appeler `creerCreation(id, outil, etat)` (photos envoyées par `/api/upload`, pas en data URI :
  700 Ko au plus par création) et mettre `creation: { outil, id }` dans les réglages du panier.
- ⏳ **CAS 2, GARDÉ EN MÉMOIRE POUR PLUS TARD (sa décision du 12/11 soir)** : le même bouton « Corriger » pour les produits DÉJÀ en vente
  (verres, carafe, bijoux, cristal, gobelet, carnet, marque-pages) : ouvrir la gravure telle que la cliente l'a vue, changer le texte,
  l'écriture, la place, la taille, puis sortir le fichier pour la machine. Un outil par famille ; je conseillais de commencer par les verres
  et la carafe. Ne rien construire avant qu'il le redemande.

## 🔥 GESTION → TESTS → « FICHIERS LASER À ESSAYER » — 12/11/2026 (gérant : « dans admin fais une catégorie test… envoie-moi des tests pour que
## j'essaie sur la machine si ça fonctionne, les découpes, la gravure, pour les trois maquettes ; tu mets pas en ligne ») — PRÉPARÉ, PAS POUSSÉ
- Page `/gestion/tests` (nouvelle section « Tests » du menu, `AdminShell`), données `src/lib/testsLaser.json`, fichiers `public/atelier-tests/`
  (7 SVG + 4 aperçus) : support standard rectangle « Camille » · arbre de vie cœurs « Léa » / « Tom » (prêt à découper + MODIFIABLE) + pied gravé « Léa & Tom » · décoration
  « Flocons de neige » (contreplaqué + acrylique bleu, un fichier par matière) · décoration « Pour Mamie » (plaque pleine). Rien n'est vendu.
- Fabrication : `node tools/maquettes/fichiers-laser-test.cjs <support.html> <dossier du site de l'arbre> <decoration.html> <sortie>` puis
  copie (`scratchpad/copie-tests.py`, à refaire dans l'outil si besoin) : contours exacts gardés en vecteurs (formes Atomm, cadre, pied) ;
  noms soudés, pièces découpées autour, textes gravés = rendus à 25 points / mm puis potrace → tracés en mm absolus (aucune transformation,
  aucune police). Rouge #FF0000 = découpe, noir = gravure, taille réelle en mm. Décoration : `data-mat` / `data-piece` sur chaque pièce du
  fichier de l'atelier (invisible) pour séparer les matières. Photos gravées : pas encore gérées (seraient seuillées) → à faire en image.
- **Chaque nom, chaque pièce = UN objet déplaçable dans xTool Creative Space** (gérant, 12/11 : « il faut que je puisse bouger les noms sur la
  machine ») : un seul `<path id="…">` par objet (gravure-camille, piece-2-camille, prenom-lea…), couleur écrite sur chaque tracé. Arbre : fichier
  « prêt à découper » (une pièce) + « modifiable » (arbre vectoriel + chaque prénom à part, qui dépasse de 0,8 mm sur le bois autour du cœur → déplacer
  puis Combiner → Unir). Fonctions de XCS vérifiées dans l'aide xTool : Dissocier, Combiner → Unir, Décalage, Modifier les nœuds ; un nom est un tracé,
  il ne se retape pas dans XCS (changer le texte = dans Gestion).
- **Ajouts du 12/11 soir (« tu peux corriger tout ce que tu m'as dit »), PRÉPARÉS, à pousser sur son accord** : pièce d'essai d'emboîtement
  (`essai-emboitement-fentes.svg`, 5 fentes de 2,8 à 3,2 mm, 1 à 5 points gravés) · essai avec une PHOTO gravée (image en niveaux de gris à 12 points / mm
  posée en mm, type `image` de l'outil) · sous chaque fichier « ✓ Ça marche » / « ✗ À corriger » + note, et « Mes réglages machine, par matière »
  (section `testsLaser` : `getTestsLaser` / `setTestLaser` en fin de `stock.js`, API `/api/admin/tests-laser`, clé par clé) · copie et liste par
  `python3 -I tools/maquettes/tests-laser-publier.py <dossier des fichiers> <racine>` (10 fichiers).
- ✅ EN LIGNE DANS GESTION le 12/11/2026 soir (« Oui, envoie sur le site », d9deda22 sur la branche du site + miroirs main / master ; vérifié :
  `/gestion/tests` et les fichiers répondent 200). ⚠️ La branche distante `claude/reprise-projet-dfumwy` est une VIEILLE branche qui a divergé
  (1858 commits) : ne jamais la forcer ; on pousse sur la branche du site.
- ✅ **MAQUETTE « RETOUCHER AVANT DE GRAVER » — ENREGISTRÉE TELLE QUELLE LE 12/11/2026 SOIR (« et dans admin ») = VERSION 3, RIEN en ligne** :
  https://claude.ai/artifact/CC8T7W7kK48YJ4dpH9vKTG · générateur `tools/maquettes/retouche-atelier.py <css Gestion> <support.html> <arbre.html>
  <decoration.html> <dossier arbres> <sortie> [vignettes.json]` (coquille de Gestion + les trois outils ouverts en « mode atelier » dans un cadre :
  habillage du site masqué, création de la cliente chargée avec un défaut d'exemple, `postMessage` pour valider). 3 commandes d'exemple : il ouvre,
  corrige, « Valider et fabriquer les fichiers » → liste des fichiers par matière, « Version de la cliente » gardée à côté de « Version de l'atelier »,
  « Retoucher encore », « Revenir à la version de la cliente », « Fabriquer les fichiers tels quels ». Arbre : réglages de l'atelier en plus (flèches,
  − +, ↺ pour chaque prénom et pour le texte du pied : `S.aj[i]` / `S.pied.aj`, absents côté cliente ; `window.abAtelier`, `window.scAtelier`).
  Au « applique » : la commande doit garder l'ÉTAT COMPLET de la création (forme, taille, pièces, positions), l'outil s'ouvre depuis la fiche
  commande, la fabrication des fichiers se fait dans le navigateur (même chaîne que `fichiers-laser-test.cjs`, potrace à remplacer par un traceur JS).

## 🖼️ APERÇU DE LA COMMANDE TEL QUE LA CLIENTE L'A VU, POUR TOUS LES PRODUITS — 09/11/2026 (gérant : « sur le carnet je sais pas comment la cliente a choisi… je veux l'aperçu de la commande pour toutes les commandes ») — ✅ EN LIGNE LE 18/11/2026 (« Pousse », 2eba74a4)
- `ApercuPapeterie.jsx` (admin) REDESSINE la gravure avec le MÊME code que la fiche : carnet (`Gravure` exporté de CarnetFiche, couverture + dos de la
  couleur commandée), marque-pages (`Signet` + `itemsDe` exportés de MarquePagesFiche, face + dos de chaque pièce du coffret), gobelet (`GobeletPreview`
  avec `spec.composition`, sinon recalculé depuis les champs). Anciennes commandes comprises. Branché dans `GlassPreview` (FicheAtelier → fiche commande,
  fiche papier). `GlassPreview` montre aussi tel quel l'aperçu enregistré à la commande (`previewImage`) quand il existe (sauf modèle d'avant le 05/11).
- Page Atelier : chaque article qui n'est pas un verre a maintenant son bloc « Aperçu vu par la cliente » (avant : aucun visuel pour bijoux, cristaux, carnet…).

## 🖼️ DERNIÈRE IMAGE ÉCHANGÉE EN GRAND DANS LA FICHE ATELIER — 08/11/2026 (commande 1COCUCLN, Stéphanie Ranchon, devis DEV-1547 ; gérant : « pourquoi y a pas l'image qu'elle demande… même si c'est un devis on a échangé par mail, je veux les dernières images qu'ils ont validées dans les commandes ») — ✅ EN LIGNE LE 08/11/2026 (« Mets en ligne », 18273fe1), pour toutes les commandes
- **Cause** : `imagesEchangees` ne lisait que le FIL de la commande (`bat`), rempli seulement au rangement (ouverture des messages / 21 h) ;
  Stéphanie a tout échangé par le SITE (formulaire + bouton « Répondre » avec photo, aperçu envoyé par `send-client-email`) → ces images
  sont dans son DOSSIER (`comms`, `photos`), pas dans le fil → rien dans la fiche. Et même présentes, elles n'étaient qu'en vignettes tout en
  bas (« Historique »), pas dans la fiche atelier ; `PhotosEmail` / `MessagesEmail` ne lisent que Gmail (aucun mail Gmail d'elle).
- **Correction** : `imagesDuFil(thread, dossier)` fusionne fil + dossier du site, la plus récente EN PREMIER ; `/api/admin/orders` passe le
  dossier (`getCommsAll`). Nouveau `ImagesEchangees.jsx` = bloc doré « 🖼️ Dernière image de l'échange — envoyée par l'atelier / la cliente le … »
  EN GRAND + les précédentes en vignettes, dans `FicheAtelier` (branche devis ET branche normale, écran + papier) et dans les cartes devis de la
  page Atelier. `HistoriqueCommande` garde ses vignettes. Vérifié 390 / 1280 : 0 erreur, 0 débordement.

## 🧭 LES 8 IDÉES DU 8 NOVEMBRE CONSTRUITES DANS GESTION — ✅ EN LIGNE LE 08/11/2026 (« Mets en ligne », puis « Tu reprends et tu finis »)
- **Règle respectée** : seuls des écrans et des API ont été ajoutés ; AUCUNE donnée de Gestion n'a été touchée (pas de POST settings de ma part,
  pas de migration). Les nouveaux réglages (`settings.programmations`, `settings.notifications`, `settings.coutGravure`) et la section `journal`
  n'existent qu'à partir du premier clic du gérant ; absents = rien ne change (résumé du matin ÉTEINT, coût de gravure = 0, journal vide).
- **Réglages → 4 sous-onglets neufs** (`AdminShell` NAV) : **Programmations** (`/gestion/programmations`, API `/api/admin/programmations`,
  `src/lib/programmations.js` : prix d'une option · visibilité · fête · code promo · bandeau, à une date/heure de Paris, « À venir / Fait / Annulée /
  Erreur », exécutées par le battement `runProgrammations` toutes les 15 min, chaque exécution journalisée « par : site ») · **Notifications & résumés**
  (`/gestion/notifications`, API `/api/admin/notifications` GET aperçu + POST `{action:"envoyer"}` ; réglage par `/api/admin/settings {notifications}` ;
  `src/lib/resumeMatin.js` : `construireResume` PUR, `runResumeMatin` par le battement, UNE fois par jour dans le quart d'heure après l'heure,
  jamais un jour coché « sans résumé », e-mail à l'atelier seulement) · **Journal d'activité** (`/gestion/journal`, API `/api/admin/journal`,
  `src/lib/journal.js` + `ajouterJournal/getJournal/marquerJournalRetabli` dans stock.js : chaque changement fait dans Gestion — statut de commande,
  stock, prix / nom / masquage d'un produit, réglage clé par clé (hors crystalZones / motifTextZones / adminAuth), code promo, crédit de cagnotte,
  fête — avec avant → après et « Rétablir » (10 s pour annuler, puis `retablirEntree` : kinds stock · statut · override · reglage · promo · cagnotte ·
  fete), 12 mois, 2000 lignes max) · **État du système** (`/gestion/etat`, API `/api/admin/etat`, `src/lib/etatSysteme.js` : 11 feux lecture seule —
  Firestore, Stripe, Resend, Gmail (jeton), Claude, battement (`getCronState`), boîte mail surveillée, programmations, résumé, matériel, réponses à valider).
- **Ailleurs, à sa place** : Atelier → bouton **« Dossier de gravure du jour · .zip »** (`DossierGravureJour.jsx` + `src/lib/dossierGravure.js` :
  un dossier par commande à préparer / en gravure : face/fond PNG, images d'origine (SVG vectoriel si présent), photos de la cliente, SVG du texte en
  autre langue, consignes.txt ; + `gravure-du-jour.csv` + `LISEZ-MOI.txt` ; `zipStore` de exportClients accepte maintenant des octets) ·
  formulaire « Expédier » (file + fiche) → **« Scanner l'étiquette »** (photo → `/api/admin/lire-etiquette` → `lectureEtiquette.js`, Claude vision,
  numéro + transporteur, orange si incertain) · fiche commande « Plus d'actions » → **« Refaire la même commande (devis prérempli) »** et **« Créditer la
  cagnotte (avoir) »** (`ActionsCommande.jsx`, API devis / cagnottes existantes) · Finances › Ventes → **« Posez une question sur vos chiffres »**
  (`QuestionChiffres.jsx`, `/api/admin/question-chiffres`, `questionChiffres.js` : agrégats calculés sur les vraies commandes PUIS Claude rédige,
  jamais l'inverse) · Catalogue › Tailles & coûts → **« Coût de gravure par pièce »** (`CoutGravureForm.jsx`, `coutGravure.js` : laser € ÷ heures de
  vie + électricité €/h + main-d'œuvre, minutes par produit ; déduit dans Bénéfices, tuile « Coût de gravure », 0 sans réglage).
- ⛔ **Idée ⑥ (accès limité pour une aide à l'atelier) : PAS construite**, gardée dans `docs/AMELIORATIONS.md` sur sa demande.
- Vérifié : `npm run build` OK · tests existants (materiel, controle-atelier, options, consignes, orderspec) au vert · navigateur local 390 / 1280 sur
  les 10 écrans (API simulées, aucune écriture) : 0 erreur JS, 0 débordement. ⚠️ Sur téléphone `.fq-chipbar` est un rail `nowrap` : les rangées de
  puces qui doivent passer à la ligne portent `style={{ flexWrap: "wrap" }}`. Le loader de tests (`alias-loader.mjs`) ne résout pas les `.jsx` :
  `dossierGravure.js` (qui importe `FichierGravure.jsx`) ne se teste qu'au build / navigateur.

## 🧭 MAQUETTE « LES 8 IDÉES DU 8 NOVEMBRE, RANGÉES DANS GESTION » — 08/11/2026 (gérant : « fais-moi une maquette avec tout, mais tu dois ranger dans admin, tu ajoutes pas n'importe comment, bien organisé, et pour le six tu gardes en mémoire pour après ») — EN ATTENTE DE SON AVIS, RIEN en ligne
- https://claude.ai/artifact/9r4YN1hbK4cf8VTdJgTmgX (v1) · générateur `tools/maquettes/gestion-idees-08-11.py <dossier css du site> <sortie>` (coquille
  `gestion_coquille.py`, vraies classes `.ash-*` / `.fq-*` ; sortie `docs/maquettes/gestion-idees-08-11.html` ignorée par git). Vérifié Chromium 390 / 1280 :
  0 débordement, 0 erreur JS, 10 onglets, interactions jouées (scan → 74550444 Mondial Relay, question → réponse, programmation ajoutée, devis / avoir, coût, Rétablir + Annuler).
- **Onglet « Plan du menu »** = le menu actuel (9 sections + Fêtes), lignes en or = ce qui s'ajoute, à sa place ; RIEN déplacé, RIEN supprimé. Seuls
  4 sous-onglets neufs, tous dans **Réglages** : Programmations · Notifications & résumés · Journal d'activité · État du système.
- Où va chaque idée : ① Dossier de gravure du jour (zip SVG par commande + `gravure-du-jour.csv`) = Commandes › Atelier, à côté de « Tournée du jour » ·
  ② Scanner l'étiquette = bouton dans le formulaire « Expédier… » (file + fiche), lecture dans le navigateur · ③ Question sur les chiffres = Finances › Ventes ·
  ④ Programmer un changement = Réglages › Programmations (+ « Programmer » sur une fiche produit, un code promo, une fête) · ⑤ Refaire la même commande → devis
  prérempli et ⑧ Créditer la cagnotte (avoir) = « Plus d'actions » de la fiche commande · ⑦ Coût réel par pièce (usure laser, électricité, temps) = Catalogue ›
  Tailles & coûts + tuile dans Bénéfices · Résumé du matin = accueil + Réglages › Notifications · État du système (10 feux) · Journal (avant → après, Rétablir, Annuler 10 s).
- ⛔ **Idée ⑥ « accès pour une aide à l'atelier » (2ᵉ mot de passe limité) : PAS dans la maquette, gardée en mémoire pour plus tard, sur sa demande** (`docs/AMELIORATIONS.md`).
- Au « applique » : construire idée par idée, dans l'ordre qu'il donne, MÊMES API, aucune donnée de Gestion touchée (règle du 30/10).

## 📍 MAQUETTE « D'OÙ VIENNENT LES CLIENTES » — 08/11/2026 (gérant : « savoir les clients, ils viennent de quel lien de Google ou de Insta ou TikTok ») — EN ATTENTE DE SON AVIS, RIEN en ligne
- https://claude.ai/artifact/NnZ6EaM69wqzcKwrhqGPB4 · générateur `tools/maquettes/provenance-commandes.py <dossier css du site> <sortie>` (sortie non commitée).
  ① pastille « Venue de : Instagram » sur chaque carte de la file + filtre Provenance · ② bloc « Provenance de la cliente » dans la fiche commande
  (1re visite, revenue avant d'acheter, nb de visites, lien marqué) · ③ Marketing › « D'où viennent les ventes » (commandes, CA, panier par source,
  1re visite / dernière visite) + liens marqués à copier pour les bios (`?utm_source=instagram&utm_medium=bio`…) et lien par publication.
- Aujourd'hui le site ne garde AUCUNE provenance par commande (seul Google Analytics, en global). Au « applique » : relever référent + utm + gclid/fbclid/ttclid
  dans le navigateur (30 jours), l'envoyer au paiement (metadata Stripe), le ranger sur la commande, marquer tout seuls les liens des e-mails, ligne en plus dans Confidentialité.

## 🌐 GRAVURE DANS UNE AUTRE LANGUE SIGNALÉE PARTOUT DANS GESTION — 08/11/2026 (gérant : « si quelqu'un commande dans une autre langue, il faut que ce soit bien précisé pour moi ») — ✅ EN LIGNE LE 08/11/2026 (« Mets en ligne », 9e130c98, déploiement réussi)
- `languesDeLaCommande(order)` / `nomsLangues` (`traductionGravure.js`, lit chaque article ET chaque verre d'un lot) → pastille rouge « 🌐 Gravure en TAMOUL… »
  sur la carte de la file (+ filtre « Autre langue ») et dans les alertes de la fiche commande · bandeau rouge « GRAVURE EN … — PAS EN FRANÇAIS » en tête de
  chaque tableau « À graver » (`TableGravure` : fiche commande, Atelier, papier) · encadré en tête de la fiche papier · objet de l'e-mail 🛎️ « 🌐 TAMOUL · ».

## 🗂️ FILE DE PRODUCTION + FICHE COMMANDE REFAITES DANS GESTION — 04/11/2026 (gérant : « tu peux intégrer les deux sur le site, réunis pas les deux ») — ✅ EN LIGNE LE 04/11/2026 (fa50db13, déploiement réussi)
- **Les deux maquettes sont reproduites dans le site, pages SÉPARÉES** : `/gestion/commandes` (file, refaite) et **`/gestion/commande/<réf>` (nouvelle fiche)**.
  `/gestion/fiches` (l'ancienne fiche complète) est GARDÉE telle quelle ; la file y renvoie plus (ses liens vont sur la nouvelle fiche), le sous-onglet reste.
- **Code** : règles pures `src/lib/fileCommandes.js` (statuts, mode d'envoi, ordre de traitement, état de la date limite late / today / week / later / done,
  pastilles, filtres, tris) · `src/components/admin/CarteCommande.jsx` (carte compacte + `FormExpedition` dans la carte + `Pill`) ·
  `src/components/admin/IconesGestion.jsx` (icônes au trait, une famille) · `src/app/gestion/commandes/page.jsx` (KPI cliquables, vues, recherche `/`, tri
  retenu sur l'appareil `localStorage niv-file`, filtres, tableau 3 colonnes / liste, groupes par date limite, sélection → barre d'actions groupées, « Tournée du
  jour » = fiches atelier imprimées l'une après l'autre (`FichePapier` + `imprimerFiche`, événement `afterprint`) + « Étiquettes du jour », toast « Annuler »
  10 s, J / K / Entrée / X / ? ) · `src/app/gestion/commande/[ref]/page.jsx` (en-tête collé, alertes, frise + `DelaiCommande` + liste de contrôle, raccourcis,
  colonnes ; réutilise `FicheAtelier`, `RatesCommande`, `BlocConditionnement` / `FenetreConditionnement`, `BoxtalCopie` (+ corriger l'adresse), `BatThread`,
  `HistoriqueCommande`, `FichePapier`, `useAdminBack`) · CSS `.fq-*` et `.fc-*` en fin de `globals.css` (copiés des générateurs de maquettes).
- **API** : les MÊMES (`/api/admin/orders` statut / annotate / review / test / DELETE, `/api/admin/refund`, `/api/admin/materiel`, `/api/admin/bat`). Une seule
  nouveauté : `annotate` accepte `controles` (liste de contrôle de la fiche : gravee · controlee · emballee · etiquette · expediee). `/gestion/etiquettes?ids=a,b`
  coche plusieurs commandes (actions groupées). `AdminShell` : `/gestion/commande/*` = fil d'Ariane « Commandes › Fiche commande », flèche ‹ vers la file.
- **Plus aucun `prompt` / `confirm`** sur ces deux pages : expédition = formulaire dans la carte (n° de suivi, transporteur reconnu par `lienSuivi`, case
  « prévenir ») ; annuler / rembourser / supprimer / livrée = confirmation en ligne ; « Annuler » 10 s après fabrication commencée / livrée (jamais quand un
  e-mail est parti). Livrée envoie la demande d'avis si la case reste cochée (comme avant).
- **Vérifié le 04/11** : `npm run build` OK · navigateur local (`next start`, API simulées par Playwright avec l'export réel de 54 commandes du scratchpad,
  AUCUNE écriture sur le site) à 1280 / 390 : 0 erreur JS, 0 débordement, 6 vues, recherche, filtre, sélection + barre groupée, menu, étiquettes, formulaire
  d'expédition (Mondial Relay reconnu), note, J ; fiche : 12 cartes, menu, confirmation d'annulation, case de contrôle, action principale, champs Boxtal,
  J → fiche suivante. ⛔ Aucune donnée du site touchée (aucun POST réel) ; l'export avant / après n'a pas lieu d'être tant que rien n'est poussé.
- **Au « pousse »** : branche locale = la branche de déploiement + 12 commits locaux (fast-forward) ; `git push` puis miroirs `main` / `master`, puis vérifier
  en ligne `/gestion/commandes` et une fiche réelle. Si quelque chose manque par rapport à l'ancienne fiche : `/gestion/fiches` est toujours là.

## 🗂️ MAQUETTE « FILE DE PRODUCTION » DE GESTION RÉORGANISÉE — 04/11/2026 (gérant, après la fiche : « fais exactement ce que t'as fait pour l'autre maquette pour celui de cette page ») — EN ATTENTE DE SON AVIS, RIEN en ligne
- **Artifact** https://claude.ai/artifact/3B7UPQuyWCkAXxSQ6Sf2rE · générateur `tools/maquettes/file-production.py <dossier css> <sortie>` (css = les
  3 feuilles en ligne ; vraies classes `.ash-*`, seul `.fq-*` est neuf) · sortie `docs/maquettes/file-production.html` (684 Ko, ignorée par git) ·
  **coquille partagée `tools/maquettes/gestion_coquille.py`** (icônes au trait, logo d'origine, barre latérale / barre du haut / sous-onglets /
  onglets téléphone : `shell(...)`) — toute nouvelle maquette de Gestion part de là. 10 commandes d'EXEMPLE + 3 terminées.
- **Inventaire de la file actuelle (`/gestion/commandes`)** : KPI, recherche, 3 colonnes (À préparer · En fabrication · Expédiées récentes) + `details`
  terminées, ordre numéroté (urgentes puis FIFO), cartes longues (`DelaiCommande`, `DetailLivraison`, articles, `RatesCommande`, encadrés, chips,
  note, `BlocConditionnement`, 5 boutons sur une ligne). Pas de tri, pas de filtre, pas de sélection, expédition par `prompt`, tout au même niveau.
- **Ce que la maquette range (rien supprimé)** : chiffres du haut CLIQUABLES (à préparer · en fabrication · en retard · Express · réponses · expédiées)
  → barre collée : **vues en onglets avec compteur** (Tout · À préparer · En fabrication · Expédiées · **Par date limite** (En retard / Demain /
  Cette semaine / Parties) · Terminées) + recherche (`/`) + tri (ordre de traitement · date limite · récentes · montant) + filtres (Express · relais ·
  cadeau · réponse · hors France · alerte) → PC : tableau 3 colonnes ; téléphone : une liste, KPI et filtres en rails qui glissent → **carte compacte** :
  case à cocher, n° d'ordre, #réf (ouvre la fiche = artifact 43E3za7KKg1G87cSCtPowq), total · cliente · mode (Express en rouge, relais + point, retrait,
  pays hors France en rouge) · pastilles d'alerte TOUJOURS visibles (Express priorité, pays, réponse cliente, cadeau promis, date dans l'image, alerte
  interne, sur mesure + devis, photos par e-mail, e-mail corrigé) · articles avec ✍️ gravure · **« À expédier avant … »** coloré (rouge dépassé / orange
  demain / or semaine ; expédiée = « en N j ouvrés · dans les temps · transporteur n° ») · étiquettes (flags) + chip Conditionnement (à faire / validé ·
  gain) + note interne en ligne · **UNE grande action** (Commencer la fabrication → Expédier… → Livrée) + menu « ··· » (fiche, imprimer, étiquette,
  conditionnement, raté, étiqueter, note, communications, copier l'e-mail, annuler avec confirmation EN LIGNE). Expédier = formulaire DANS la carte
  (n° de suivi, transporteur reconnu, case « prévenir », rappel point relais / pays) ; chaque action = **toast « Annuler » 10 s**. Cases cochées →
  **barre d'actions groupées** (imprimer les fiches · étiquettes · passer en fabrication) ; **« Tournée du jour »** = fiches + étiquettes des commandes à
  préparer en un PDF ; terminées / annulées repliées en bas ; J / K / Entrée / X / « / » / « ? ».
- Sources (Shopify vues + bulk, Etsy ship-by, Amazon onglets + confirmer l'expédition, kanban Dispatch / Katana, Sendcloud Pack & Go, Linear, Clispot)
  dans le volet « D'où vient chaque idée » en bas. Vérifié Chromium 1280 / 390 : 0 erreur JS, 0 débordement, 6 vues, KPI-filtre, recherche, filtre, tri,
  sélection + passage groupé en fabrication, menu, étiquettes, expédition + annulation (toast), note, confirmation d'annulation, J, « ? », tournée.
- Au « applique » : `/gestion/commandes` refait avec les MÊMES API (`/api/admin/orders` statut / annotate, `/api/admin/materiel`, `/api/admin/bat?action=unread`),
  `delaiCommande`, `RatesCommande`, `Conditionnement`, `DelaiCommande` réutilisés ; jamais de `prompt` / `confirm` ; une seule logique d'expédition
  (n° + case « prévenir », partagée avec la fiche).

## 🗂️ MAQUETTE « FICHE COMMANDE » DE GESTION RÉORGANISÉE — 04/11/2026 (gérant : « la page commande c'est trop mélangé, rangé n'importe comment… aide-moi par étape… cherche dans les grands logiciels du monde entier et mélange le meilleur ») — EN ATTENTE DE SON AVIS, RIEN en ligne
- **Artifact** https://claude.ai/artifact/43E3za7KKg1G87cSCtPowq · générateur `tools/maquettes/fiche-commande.py <dossier css> <sortie>` (css = les 3 feuilles
  en ligne, vraies classes `.ash-*` ; seul `.fc-*` est neuf) · sortie `docs/maquettes/fiche-commande.html` (872 Ko, ignorée par git). 3 commandes
  d'EXEMPLE (Camille Durand à préparer / Paul Mercier en fabrication, Belgique / Inès Martin expédiée), J / K pour passer de l'une à l'autre.
- **Inventaire de la fiche actuelle (agent, 04/11)** : `PreparationCommande` (Raté + Conditionnement) affiché DEUX fois quand la fiche atelier est
  ouverte ; la gravure montrée sous 3 formes (TableGravure, ItemSheet, OptionsVendues) ; « Date dans l'image » et la demande sur mesure en double ;
  alertes critiques (geste, cadeau, e-mail corrigé) APRÈS les articles et le prix ; Rembourser / Annuler / Supprimer sur la même ligne que les
  statuts ; `relaisPoint`, les étiquettes (flags) et la note interne modifiable absents de la fiche (seulement dans la file) ; deux logiques
  d'expédition (prompt + confirm dans Gestion, e-mail automatique dans la file) ; « Imprimer » force l'ouverture de la fiche atelier.
- **Ce que la maquette range (rien supprimé)** : en-tête COLLÉ (n°, cliente, 3 statuts payée · fabrication · envoi, UNE grande action qui suit
  l'étape, « Plus d'actions » avec les actions dangereuses à confirmation EN LIGNE) → alertes TOUJOURS en haut (Express, pays, cadeau promis,
  date dans l'image, réponse cliente) → frise Payée → Livrée + « À expédier au plus tard » (ouvrés + calendaires) + « Ce qu'il reste à faire »
  (5 cases) → raccourcis « Aller à » → GAUCHE : À graver (une carte par face, aperçu de la cliente, photo, Vendu en plus, Raté, e-mails à lire)
  · Emballage & envoi (mode, point relais, matériel coché + gain, Boxtal champ par champ, étiquette, suivi) · Messages (fil unifié e-mails /
  Répondre / BAT / devis + réponse de l'assistant) · Historique (+ notes internes) ; DROITE : Cliente · Livraison (corriger) · Paiement (+ gain,
  remboursement possible ?) · Étiquettes & note · Cadeau & geste · Devis & documents. Téléphone : une colonne, grande action collée en bas.
- Sources (Shopify, Stripe, Etsy, Zendesk, Amazon, Linear, GotPhoto, Katana, Clispot) dans le volet « D'où vient chaque idée » en bas de la page.
  Vérifié Chromium 1280 / 390 : 0 erreur JS, 0 débordement, actions jouées (cases, menu, confirmations, J / K, étiquettes, Boxtal).
- Au « applique » : fiche = page à part (`/gestion/commande/<ref>`, ouverte depuis la file et la liste), MÊMES API qu'aujourd'hui (`/api/admin/orders`
  statut / annotate / livraison / relais / review, `/api/admin/materiel`, `/api/admin/bat`), `apparierSpec`, `RatesCommande`, `Conditionnement`,
  `TableGravure`, `DelaiCommande`, `BatThread` réutilisés ; une seule logique d'expédition (n° + case « prévenir ») ; jamais de `prompt` / `confirm`.

## ♥ CE QUE LA CLIENTE CHOISIT SE LIT PARTOUT DANS GESTION, TEL QU'ELLE L'A VU — 05/11/2026 (commande 1K8QTJYM, gérant : « je veux plus d'erreur comme ça… il faut que ça soit marqué dans toute l'admin pour tous les produits ») — ✅ EN LIGNE LE 18/11/2026 (« Pousse », 2eba74a4)
- La cliente avait choisi « Cœurs » autour du texte du verre à whisky : l'aperçu montrait « ♥ Super Papy d'Eloann ♥ », mais « Vendu en plus »
  et le tableau « À graver » écrivaient le texte SANS les cœurs (le décor était sur une ligne à part). Maintenant `texteAvecDecor` (`src/lib/decorTexte.js`)
  écrit le texte AVEC son décor partout : « Vendu en plus » (`optionsVendues`), « À graver » (`consignesGravure`), fiche papier (`lignesGravure`),
  résumé de la commande et résumé par verre (`ProductDetail`), résumé de la fiche (`parcoursGuide.js`).
- ⛔ Filet de sécurité : `oubliesAtelier` (`controleAtelier.js`) signale en rouge tout texte affiché sans le décor choisi, sur chaque commande
  et dans la surveillance du catalogue (simulation de tous les produits). Tout nouveau choix qui MODIFIE un autre (décor, cadre autour d'un
  texte…) doit être écrit DANS le texte qu'il modifie, et ajouté à ce contrôle. Test : `npm run test-controle-atelier`.
- Menu « Décor autour du texte ? » (Aucun · ★ · ♥ · ✿ · ◆ · •, gratuit) ajouté au verre à vin, à la flûte, au tumbler et à la carafe
  (`DECORS_TEXTE` / `CHAMP_DECOR` dans `products.js`, puces dans `ParcoursGuide.jsx` pour « Mon propre texte » et « texte sous la photo »).

## 🖼️ LE VISUEL EXACT DE LA CLIENTE DANS GESTION, POUR LES BIJOUX EN 3D — 05/11/2026 (commande 0BHBVOXK, gérant : « il me faut exactement le visuel ») — ✅ EN LIGNE LE 18/11/2026 (« Pousse », 2eba74a4)
- Avant : verres, carafe, cocktail, support téléphone gardaient l'image de l'aperçu (`previewImage`) ; les bijoux en 3D rien (la fiche montrait la photo du
  bijou avec le texte posé dessus, sur la mauvaise face). Maintenant : à l'ajout au panier, l'aperçu 3D affiché est photographié (`canvas[data-apercu3d]`,
  `preserveDrawingBuffer`) et envoyé (`spec.apercu3dImage`) ; Gestion (fiche atelier écran, fiche commande, liste) montre cette image + le même aperçu 3D
  redessiné à faire tourner (`Apercu3DCommande.jsx`) ; l'e-mail 🛎️ la joint. Anciennes commandes : aperçu 3D redessiné. Fiche papier : inchangée.
- Restent sans visuel enregistré : cristaux photo (Gestion les redessine, `CristalPreview`) et bijoux sans aperçu 3D (la cliente ne voit que le texte).

## 📐 DISPOSITION DE L'APERÇU 3D ENREGISTRÉE AVEC LA COMMANDE — 03/11/2026 (commande 0QEIXDI5, Vanessa Gorgol : l'aperçu montrait « AXANDRE / MAXIM » sur deux lignes, l'atelier l'a lu côte à côte ; gérant : « il faut que ce soit comme le client veut, regarde les photos qu'il a envoyées ») — ✅ EN LIGNE LE 18/11/2026 (« Pousse », 2eba74a4)
- Chaque aperçu 3D (plaque, enveloppe, médaillons livre / cœur, gourmette) note les lignes qu'il dessine (`noterLignes`, `src/lib/apercuLignes.js`) ;
  à l'ajout au panier la fiche range `spec.apercuLignes = { recto: ["Axandre","Maxim"], … }`. Atelier : bloc « 📐 Disposition vue par la cliente
  sur l'aperçu » dans `TableGravure` (`DispositionApercu.jsx` : fiche commande, page Atelier, fiche papier) ; ancienne commande = recalcul avec le
  MÊME code que l'aperçu (`lignesApercu` exporté par chaque composant 3D). E-mail 🛎️ : tableau des lignes. ⛔ Avant de décrire une gravure au
  gérant ou à une cliente : regarder l'aperçu / les photos de la cliente, jamais le seul texte tapé.

## 🌍 PAYS DE LIVRAISON DIT PARTOUT — 03/11/2026 (gérant, 1PCACXUM en Belgique : « heureusement que j'ai vu, sinon j'aurais pris un timbre pour la France… tu dois me dire pour quel pays c'est »)
- `src/lib/paysLivraison.js` (`paysDeLaCommande`) : fiche imprimée (pays sous la réf. + encadré rouge « À ENVOYER EN BELGIQUE » en tête + ligne « Pays »),
  file de production (bandeau rouge dans le bloc 🚚), fiche commande (pastille rouge sur la ligne + bandeau), e-mail 🛎️ (objet « 🇧🇪 BELGIQUE · » + encadré).
  Monaco = tarif France (pays dit, sans alerte). ⛔ Quand je parle d'une commande au gérant : TOUJOURS dire le pays si ce n'est pas la France.
- Aperçu de la fiche (`GlassPreview`) : le texte est réduit pour tenir dans l'image (il débordait du bracelet).

## 🗂️ HISTORIQUE D'UNE COMMANDE DANS GESTION — 02/11/2026 (commande 04AT1IG4 : « l'historique de devis… les images qu'on a envoyées, l'image qu'elle a sélectionnée, y a rien ») — ✅ EN LIGNE LE 18/11/2026 (« Pousse », 2eba74a4)
- Fiche commande (`/gestion`) et cartes devis de l'Atelier : bloc « 🗂️ Historique de la commande » (`HistoriqueCommande.jsx`) = note de l'atelier
  (choix de la cliente), devis et factures liés (`devisDeLaCommande` de `src/lib/historiqueDevis.js` : n° de devis de la commande, toute pièce
  qui cite la réf. ou ce devis, autres devis de la même adresse), vignettes des images envoyées / reçues (`imagesDuFil`). Calculé par `GET /api/admin/orders`.
- Les images du site posées dans un e-mail (`/api/img/<id>`) sont gardées avec le message : `gmailGetMessage().images`, import du fil
  (`syncHistoriqueCommande`) + relecture une fois des messages déjà rangés (`batAjouterImages`, `imagesLu`), et `send-client-email` (`photos` dans `logComm`).

## 🖨️ FICHE IMPRIMÉE = TOUJOURS UNE SEULE PAGE — 03/11/2026 (gérant : « quand c'est les devis, si j'ai encore quatre ou trois pages… je veux que ça fasse une page, tout concentré dessus »)
- Remplace le plancher 0,75 + « deuxième feuille » du 09/10. `impression.js` : texte agrandi si la page a de la place ; sinon échelle 1 → 0,75 ;
  puis on retire ce qui se relit ailleurs (niveau 1 : détail des lignes d'articles `.fp-detail`, « Détail du prix » ; niveau 2 : e-mails de la
  cliente plus anciens que le dernier), attributs `data-fp-niveau` + classes `fp-reduit-1/2` ; puis l'échelle continue jusqu'à 0,40 : UNE page.
- Pièces d'un devis serrées sur papier (`.fd-devis` / `.fd-carte` dans le bloc d'impression de globals.css) ; e-mails sans lignes vides.
  Logos de signature des e-mails plus jamais pris pour des photos (`sansSignatures`, gmail.js : < 15 Ko ou même image jointe à plusieurs mails).
- `npm run test-impression` : 7 fiches, toutes sur 1 page (devis chargé : 0,82 ; deux fois plus chargé : 0,60).

## 🛍️ DEVIS : EMBALLAGE CADEAU + AUTRES ARTICLES, PAYÉS ENSEMBLE AU PANIER — ✅ EN LIGNE LE 02/11/2026 (« Applique la maquette », https://claude.ai/artifact/Lo8LopW8uKma8KuAgriD6a, e74b0562)
- Page `/document/<id>` (`DevisPanier.jsx`) : « Votre emballage » (les emballages de la fiche du produit principal du devis = 1re ligne rattachée à
  un `variantId`, + emballage de Noël replié), total mis à jour ; « Compléter votre commande » (6 articles du même rayon + un petit cadeau,
  `articlesAssortis`) ; « Ajouter ce devis à mon panier ». Toucher un article = devis au panier + fiche ouverte. Avec un emballage choisi, le
  règlement direct (code promo, livraison, Payer) est remplacé par « Ajouter au panier et payer ». Sans emballage, la page reste comme avant.
- Panier : UNE ligne `variantId: "devis:<id>"`, `devis:{id,n}`, quantité fixe, remplacée si on rajoute le même devis. `/api/checkout` RELIT le
  devis (`getQuote` + `devisEffectif`) : une ligne Stripe par ligne du devis + « Emballage cadeau », poids/port par `lignesDevisPanier`
  (ligne sans produit ni poids = suit le produit principal à 0 g), stock du devis décompté, metadata `quoteId`/`quoteNumber`/`qte`/`quoteEmballage`
  → le webhook le marque payé et joint la demande. Un seul devis par commande ; payé / inexistant = refusé. Testé en ligne le 02/11.
- Pas proposé si : facture, payé, ligne « Livraison » saisie à la main, ligne impossible à peser, ou case décochée dans Gestion → Devis
  (« Emballage et autres articles », `panierOff`, action `panier`). Atelier : une commande mixte montre aussi la partie devis (`FicheDevis`
  ne garde que les lignes sans fiche produit) et « 📦 Emballage du devis ». Fichiers : `src/lib/devisPanier.js`, `npm run test-devis-panier`.
- ⚠️ DEV-1531 (Manuel) : réglé DIRECTEMENT par son lien, il ne paie AUCUNE livraison (la ligne « Gravure… » n'a pas de poids → pas de choix
  de livraison, comme DEV-1528) ; par le panier, la livraison est calculée. À trancher par le gérant.

## 🔢 DEVIS : LA CLIENTE CHOISIT LE NOMBRE DE PIÈCES — ✅ APPLIQUÉ LE 01/11/2026 (« Applique la maquette », https://claude.ai/artifact/UajL1z3fV5Fu5GF36voVcf)
- Gestion → Devis : case « La cliente peut changer le nombre » (min / max) + par ligne « Suit le nombre » (et « Prix des suivantes » pour une
  ligne de gravure) — à la création ET sur un devis existant (bouton « 🔢 Nombre modifiable », action `quantite`, seuls `qte` / `suit` /
  `prixSuivant` changent). La cliente ne change QUE le nombre (− 1 +) ; le devis reste écrit comme d'habitude.
- Calcul `src/lib/devisQuantite.js` (pur, `npm run test-devis-quantite`) COMME LE SITE : ligne rattachée à un produit vendu par lots → prix des
  lots de la fiche (gérant : remise dès 2 verres, lot de 2 et lot de 4, pas de lot de 3 → 3 = à l'unité, 6 = lot 4 + lot 2) ; ligne de gravure →
  prix de la ligne pour la 1re pièce puis `prixSuivant` (règle des verres : prénom 3 € puis 5 €). DEV-1528 : 22,90 · 45,90 · 72,70 · 89,90 €.
- Page `/document/<id>` (`DevisInteractif.jsx`) : cases « 1 verre / Lot de 2 / Lot de 4 » avec prix barré et remise, conseil « avec 1 verre de
  plus… », ligne verte « Remise lot de N », ancien total barré + « Vous économisez ». Port, code promo et paiement recalculés côté serveur pour
  le nombre choisi (`devisEffectif.js` dans quote-shipping / quote-promo / quote-pay) ; Stripe reçoit les lignes par lot ; stock décompté par
  lot ; `metadata.qte` → `order.quoteQte`. Un devis sans la case = exactement comme avant. E-mail du devis : une phrase le dit.

## 📷 PHOTOS JOINTES AUX MESSAGES DU SITE — ✅ APPLIQUÉ LE 01/11/2026 (« Applique la maquette », https://claude.ai/artifact/48MjaGPXc5RgmfVtqkGQYi)
- Avant : AUCUN formulaire ne permettait de joindre une photo (Alixia Coco « à partir de cette photo », rien n'arrivait). Maintenant
  « 📷 Ajouter une photo (facultatif) », 3 max, sur la page Contact, la bulle « Une question ? », « Faire une demande particulière » et la page
  « Répondre » des e-mails (`src/components/PhotosJointes.jsx` : réduite à 1600 px JPEG dans le navigateur, envoyée par `/api/upload` dès
  qu'elle est choisie, bouton d'envoi grisé « Envoi de la photo… » pendant ce temps ; CSS `.pjm-*`).
- Serveur : `/api/contact` et `/api/reponse/[token]` acceptent `photos` (ids, `nettoyerPhotos` de `src/lib/photosMessage.js`) → dossier
  (`logComm({photos})`), fil de la commande (`batImportEmails` msg.photos), réponse à valider (`addPendingReply({photos})`), l'agent les
  REGARDE (`imagesPourAgent`, `src/lib/photosMessageServeur.js`), alerte « [À valider] » avec vignettes (`blocPhotos` de `replyAlert.js`).
  Affichées dans Gestion (CRM dossier, BatThread) et sur `/repondre/<jeton>` (`src/components/PhotosMessage.jsx`). Page « Répondre » :
  une photo seule suffit (texte « (photo jointe) »). Sous le bouton « Répondre » des e-mails : « vous pouvez y joindre vos photos ».
- **Boutons flottants « Une question ? » / « La boutique » sur TÉLÉPHONE (≤ 760 px) seulement (gérant, 01/11/2026, « oui 4 secondes
  téléphone seulement »)** : visibles 4 s à l'ouverture, puis glissent vers le bas ; chaque toucher de l'écran les remontre 4 s ; la
  fenêtre « Une question ? » ouverte les garde (`FlottantsAuto.jsx`, classes `flot-btn` / `html.flot-cache` / `flot-garde`). Ordinateur inchangé.
- ✉️ Mail à Laure (galasa16@orange.fr, yeux bleus du chien → gravure blanc givré) ENVOYÉ par le site le 01/11. Alixia Coco : mail préparé,
  NON envoyé (le gérant a dit « pas l'autre »).

## 🧭 GESTION MODERNE v3 + ACCUEIL « VERSION B » — ✅ EN LIGNE LE 30/10/2026 (« Oui la plus récente, mets en ligne la version B … fais vraiment attention en Réglages »)
- Maquette appliquée : https://claude.ai/artifact/KipDFvam6ABJnV2JGc83PN (v3 + accueil B). **`AdminShell.jsx`** : barre latérale encre en
  **9 sections + sous-onglets** (Aujourd'hui · Commandes · Messages · Clients · Catalogue · Stock & achats · Marketing · Finances · Réglages)
  + la rubrique **Fêtes** gardée à part ; TOUTES les adresses `/gestion/*` inchangées (« Réglage des aperçus » = `/gestion/reglages` →
  cristal-reglage / couverts-reglage, PAS TOUCHÉS ; « Réponses à valider » = `/gestion/assistant` ; « Emballages vendus » = `/gestion/emballages`) ;
  raccourcis épinglés (bouton « Épingler » en haut de chaque écran) + 3 écrans récents, menu réductible à ses icônes, icônes SVG au trait
  (`Ico`), logo du site `/logo-niv-creation.jpg`, sous-onglets de la section sous la barre du haut, 5 onglets téléphone (Aujourd'hui ·
  Commandes · Messages · Produits · Plus). Réglages retenus sur l'appareil (`localStorage niv-gestion-menu`). CSS `.ash-*` réécrit aux tokens
  de la maquette (`--ash-*`), `.hb-*` ajouté en fin de `globals.css`.
- **Accueil `/gestion` = `src/components/admin/AccueilB.jsx`** : Bonjour + date, pastilles Express / à traiter / à valider / à racheter, bandeau
  rouge de la dernière commande Express, 4 chiffres du mois (CA, commandes, panier vs mois d'avant, objectif ou devis), **« À faire » groupé
  Urgent / Aujourd'hui / Cette semaine / Surveillance / Tout** (Express, date limite dépassée — `delaiCommande` —, messages > 24 h, à expédier
  aujourd'hui/demain, réponses à valider, réponses de clientes, devis, URSSAF, matériel sous seuil, ruptures, avis, santé du catalogue), chacun
  avec « Pourquoi c'est là » et « Plus tard (demain) » (localStorage) ; Messages à traiter (Pub / Traité) ; dernières commandes (vignette, délai) ;
  colonne droite : Activité récente, Ce mois en détail, et les anciens blocs en volets (Ventes hors site URSSAF, Stock des blocs cristal, Assistant).
  ⛔ TOUT vient des vraies données déjà chargées : aucun chiffre inventé. **NON construits (à lui demander)** : les 4 écrans « Nouveau (v3) » de la
  maquette (règles automatiques, notifications & résumé du matin, journal d'activité, état du système), la fiche commande en panneau à droite.
- Vérifié Chromium 390 / 1280 (données simulées) : 0 erreur JS, 0 débordement, tiroir, menu réduit, épingler, « Tout » 11 points, « Plus tard ».
### (historique) MAQUETTE « GESTION MODERNE » — v1 ENREGISTRÉE LE 29/10/2026, v2 du 30/10, **v3 du 30/10 (les 20 nouveautés) en attente de son avis**
> v1 enregistrée telle quelle (« Enregistre la maquette ») ; v2 = ses améliorations demandées le 30/10. Celle à reproduire au « applique » = celle qu'il validera.
> Gérant : « analyse la page admin… il y a un peu de tout partout, tu supprimes rien… plus fluide, plus professionnel, moderne…
> cherche comment font les grandes sociétés… fais-moi une maquette, toutes les catégories ».
- **Artifact** https://claude.ai/artifact/9vB5Px2dAPAsQocvHLoTYp · gabarit `tools/maquettes/gestion-moderne.tpl.html` + générateur
  `tools/maquettes/gestion-moderne.py` (logo d'origine `public/logo-niv-creation.jpg` intact, vignettes produits/matériel) ·
  sortie `docs/maquettes/gestion-moderne.html` (ignorée par git, se régénère).
- **Constat** : 37 entrées dans 7 groupes, doublons d'idée (Emballages / Matériel & emballages · Messages / Boîte mail / Assistant ·
  Réglages / Réglages produits · File / Fiches / Atelier), icônes en double (◎ ✦ ⚙), écrans qui disent « tu » et d'autres « vous ».
- **Proposition (rien supprimé, 37 écrans → 9 sections avec sous-onglets)** : Aujourd'hui · Commandes (file, fiches, atelier,
  étiquettes, devis) · Messages (boîte de réception, réponses à valider, envois & modèles) · Clients (clientes, avis, fidélité,
  favoris, connexions, restaurants) · Catalogue (produits & stock, visibilité, catégories, gravure, réglage des aperçus, tailles,
  santé) · Stock & achats (matériel, emballages vendus, achats & factures) · Marketing (newsletter, codes promo, offre gravure, étude
  de marché) · Finances (bénéfices, ventes, visiteurs, inventaire & compta) · Réglages (boutique, apparence, livraison, agents).
  Assistant = bouton en haut de chaque écran (panneau à droite, comme Shopify Sidekick 2026).
- **Repris des grands back-offices** : accueil « À faire maintenant » classé par urgence (Etsy 2025) · recherche ⌘K / Ctrl+K / « / »
  qui ouvre écrans, actions et commandes (Linear, Railway) · raccourcis épinglés + écrans récents (Stripe) · menu réductible à ses
  icônes (Shopify 2026) · fiche commande en panneau à droite · vues enregistrées avec compteurs + actions groupées · barre
  « Enregistrer » qui apparaît dès qu'un réglage change · 5 onglets en bas sur téléphone · icônes dessinées d'une seule famille.
- Écrans dessinés en entier : Aujourd'hui, file de production + fiche en panneau, boîte de réception avec réponse préparée,
  clientes, produits & stock, matériel, marketing, bénéfices (graphique), réglages. Les 28 autres sous-onglets montrent ce qu'ils
  gardent. Onglet « Ce qui change » = tableau des 37 écrans (ancien nom → nouvelle place). Données = exemples.
- Vérifié Chromium 1280 / 390, clair et sombre : 0 débordement, 0 erreur JS, 37 sous-onglets rendus, recherche « etiq » → Étiquettes.
- ✅ **v2 (30/10/2026, gérant : « regarde si tu peux améliorer des trucs comme je t'ai demandé »)** — même artifact, VERSION 2 (la v1
  reste dans l'historique) : **les 37 écrans sont dessinés** (plus aucun « écran conservé » en squelette : atelier avec fichiers, étiquettes
  avec la feuille 4 × 5 à cases touchables, devis, envois & modèles, avis à valider, fidélité, favoris, connexions, restaurants, visibilité
  par univers / rayon, catégories & ordre, gravure, réglage des aperçus (4 outils réunis + cadre sur la photo), tailles, santé, emballages,
  achats, codes promo, offre gravure avec « Connectée ? », étude de marché, ventes, visiteurs (entonnoir), compta, apparence, livraison,
  agents) · **fiche commande en panneau à 3 onglets** (Résumé / Messages / Historique), flèches commande précédente / suivante (touches
  J / K), **confirmation en ligne** avant « Commencer la gravure » (jamais de fenêtre système) · **tri des colonnes** (commande, cliente,
  statut, total) · bouton **« Épingler »** sur chaque écran (remplace le « Modifier » du menu) · **aide clavier « ? »** · date du jour
  calculée · fil d'Ariane cliquable · aucune liste vide sans message. Vérifié Chromium 1280 / 390 : 37 / 37 écrans, 0 débordement,
  0 erreur JS, tri, cases de la feuille, épingle, onglets du panneau, J, « ? ». En attente de son avis.
- **À trancher par lui** : le rangement proposé, garder « Emballages » et « Matériel » séparés, passer tout Gestion au « vous ».
- 💡 **30/10 : 20 idées de plus (« plus autonome, organisé, moderne »)** après recherche Shopify / Etsy / Amazon / Stripe / Square / Gorgias /
  HubSpot / Linear / Sendcloud / Xero / Zapier → `docs/AMELIORATIONS.md` § « GESTION PLUS AUTONOME » (centre d'actions, règles si/alors
  simulées, réachat calculé, résumé du matin, anomalies, état du système, fil client + résumé IA, tournée du jour en 1 PDF, QR sur les
  fiches, journal + annuler, édition en ligne, assistant à la voix). Proposées seulement ; la maquette v2 n'est pas touchée.
- ✅ **v3 (30/10/2026, gérant : « tout est connecté, tu peux tout faire quand tu prépares la maquette »)** — même artifact, VERSION 3 :
  les 20 idées de `docs/AMELIORATIONS.md` § « GESTION PLUS AUTONOME » sont DESSINÉES dans la maquette (générateur inchangé, gabarit étendu ;
  correctif appliqué par `scratchpad/patch-v3.py`, sauvegarde v2 du gabarit dans le scratchpad). **41 écrans** = 37 + 4 nouveaux dans Réglages
  (Règles automatiques · Notifications & résumés · Journal d'activité · État du système). Accueil = **centre d'actions** (4 groupes : Urgent ·
  Aujourd'hui · Cette semaine · Surveillance automatique, bouton « ? » = pourquoi, « ✕ » = ignorer avec motif + Annuler) + résumé du matin ·
  bandeau rouge persistant « Nouvelle commande » jusqu'au « Vu » + cloche avec historique lu / non lu · file : colonne **date limite** (jours
  ouvrés), vue « Par date limite » (En retard / Aujourd'hui / Cette semaine / Parties), bouton **« Tournée du jour »** (panneau : fiches +
  étiquettes + matériel, un PDF) · tiroir commande : **liste de contrôle** 5 étapes (cocher « Expédiée » passe le statut), **photo de la pièce
  finie** (envoi à la cliente jamais automatique), **QR** de la fiche ; atelier : QR + « Scanner » (panneau de scan avec les cases) ·
  messages : **étiquettes** (Suivi colis / Avant achat / Problème / Devis / Restaurant / Merci), urgence en rouge, délai de réponse (reste N h /
  dépassé), filtres, **devis lu** par l'assistant, « Pourquoi ce classement » · clientes : une ligne ouvre le **fil unifié + résumé IA** ·
  produits : **édition en ligne** du prix et du nom (Entrée = enregistré + Annuler 10 s, Échap = annule) + « Réachat conseillé » ; matériel :
  « À racheter, calculé » · étude de marché = **veille du lundi** · compta : **rapprochement Stripe**, livre des recettes, trésorerie 30 / 60 /
  90 j, provision URSSAF · règles **si / alors** (5 cartes, « Simuler » sur 30 jours, règle écrite en français → « Traduire en blocs ») ·
  journal (avant → après, « Rétablir ») · état du système (11 feux, déploiements) · **toast avec « Annuler »** (10 s, touche Z) sur les actions
  risquées · palette ⌘K avec **commandes rapides** confirmées (« Éteindre Noël », « Stock X = N » tapé) · assistant : contexte de l'écran +
  **micro** (dictée simulée). Onglet « Ce qui change » : tableau des 20 nouveautés + leur place. Vérifié Chromium 1280 / 390
  (`scratchpad/t-gm3.mjs`, 42 / 42 écrans, 0 débordement, 0 erreur JS, 40 vérifications d'interaction). En attente de son avis.
- 🆕 **AUTRE VERSION DE L'ACCUEIL « AUJOURD'HUI » (30/10/2026, gérant : « ça fait trop bizarre sur le portable, garde cette version, montre-moi une
  autre version, juste la page d'accueil »)** : la v3 n'est PAS modifiée. Page À PART `docs/maquettes/gestion-accueil-b.html` (ignorée par git),
  générateur `tools/maquettes/gestion-accueil-b.py` (lit la page v3 générée et ajoute un bouton **Version A / Version B** sur l'accueil ; le reste
  de la maquette est identique). **Version B = téléphone d'abord** : « Bonjour » + 4 pastilles (1 Express · 7 à traiter · 4 à valider · 2 à racheter),
  bandeau « nouvelle commande » en une ligne, chiffres en cartes qui glissent, « À faire » = UN groupe à la fois (pavés Urgent · Aujourd'hui ·
  Cette semaine · Surveillance · Tout), une seule grande action par ligne + menu « ··· » (Pourquoi · Ignorer avec motif · Plus tard), dernières
  commandes en cartes (plus de tableau), résumé du matin, activité et chiffres du mois repliés. Vérifié Chromium 1280 / 390 (`scratchpad/t-hb.mjs`) :
  0 débordement, 0 erreur, filtres, menu, ignorer + annuler, bascule A/B, autres écrans inchangés. En attente de son choix (A ou B).
  Au « applique » : `AdminShell.jsx` (NAV en 9 sections + sous-onglets, raccourcis, ⌘K déjà amorcé par `RechercheUniverselle`),
  les adresses actuelles /gestion/* gardées.
- ⛔⛔ **RÈGLE DU GÉRANT POUR LA MISE EN LIGNE DE GESTION (30/10/2026 : « il faut pas que tu modifies tous les réglages qu'on a
  déjà faits… les prix, les visuels, les cadres du bloc de cristal pour que les images soient bien imprimées, tous les réglages »)** :
  la refonte de Gestion ne change QUE l'habillage et le rangement des écrans. AUCUNE donnée enregistrée ne doit bouger :
  `settings.*` (crystalZones, motifTextZones, packaging, shipping, fetes, sections, vacation…), prix et options des produits
  (`overrides`), stock, matériel, commandes, codes. Interdits à la construction : toute écriture « en bloc » d'une section
  (règle crystalZones du 26/09), tout script de migration de données, tout `POST /api/admin/settings` de ma part. Les écrans
  gardent leurs API actuelles. Avant le push : `npm run build` + export de contrôle `/api/admin/export` AVANT / APRÈS identique
  (hors horodatages), et le lui dire. 30/10 : il a dit « tout est connecté, tu peux tout faire » → maquette v3 = v2 + les 20 idées.

## ✗ « RATÉ — À REFAIRE » : LE MÊME BOUTON PARTOUT — 22/10/2026 (gérant : « il faut que tout soit pareil… j'ai raté une flûte, je mets où »)
- `RatesCommande` (`src/components/admin/Rates.jsx`) = un bouton par article, utilisé par la file de production (TOUTES les cartes, expédiées
  et terminées comprises), la fiche complète (`PreparationCommande`) et l'atelier (articles + commandes SUR DEVIS, qui n'avaient rien).
  Tout statut sauf annulée / remboursée. Ligne de devis sans produit : le produit se retrouve par la ligne de stock payée, sinon il le
  choisit dans une liste. ⛔ Tout nouvel écran de commande passe par `RatesCommande`, jamais un bouton recopié avec ses propres conditions.

## ✉️ CONSIGNES ENVOYÉES PAR E-MAIL → SUR LA FICHE ATELIER, TOUT SEUL — 19/10/2026 (« il faut que ça soit automatique », 09SZ9VYH)
- Yohan Dufour (devis DEV-1523, collier puzzle) a écrit APRÈS paiement « gravure sur la pièce de puzzle gauche » : rien ne le montrait
  à l'atelier. Maintenant `MessagesEmail.jsx` (Gmail en lecture seule, `gmailListTextsFrom`, action `messages` de `/api/admin/gmail`,
  texte cité retiré) affiche « ✉️ Ce que la cliente a écrit par e-mail — à lire avant de graver » : fiche atelier (commandes normales
  ET devis), fiche papier (3 derniers, 400 caractères), page Atelier (une fois par commande). E-mails gardés : depuis 30 jours avant la
  commande. Les photos jointes restaient déjà affichées par `PhotosEmail`.
- Rappel déploiement : deux « Build failed » Firebase de suite le 19/10 (16 h 05, 16 h 08) sur des changements minimes, puis succès au
  3ᵉ envoi. Dépôt à 432 Mo de fichiers suivis (vidéos `docs/videos` + grosses maquettes) : si les échecs se répètent, proposer au
  gérant de les sortir des fichiers suivis (ils restent dans l'historique).

## 🥃 VERRE FACE + FOND : LES DEUX CÔTÉS DANS L'ATELIER, COMME LA CLIENTE LES A VUS — 16/10/2026 (commande 10OPUHMO, Céline Naulin)
> Gérant : « je n'ai pas la deuxième photo dans l'atelier de gravure… comme la cliente a choisi, il faut que ce soit pareil ».
- Constat : l'atelier ne montrait que la photo de la face ; l'aperçu enregistré de la face portait AUSSI le texte du fond ;
  l'aperçu du fond n'avait pas son texte ; le tableau « À graver » mélangeait les textes des deux côtés.
- `src/lib/apercuCote.js` (pur, `npm run test-apercu-cote`) : `cotesDeLArticle`, `contenuCote(item, side)` (photo du verre
  vierge, photo et place de la cliente, SES lignes, sa police), `photosEnvoyees`, `lignesDuCote` — mêmes règles que l'éditeur
  de la fiche (face = texte + date + décor, fond = texteFond ; fond seul = la photo et le texte principaux vont au fond).
- `ApercuClient.jsx` redessine chaque côté tel que la cliente l'a vu (cadre carré, rendu « gravé ») → page Atelier, fiche commande
  (écran + papier) ; les deux photos sont téléchargeables partout ; `consignesGravure` fait un bloc « Face avant » et un bloc
  « Fond du verre ». Marche aussi pour les ANCIENNES commandes (redessiné depuis les réglages, pas depuis la capture).
- Capture à la commande (`ProductDetail`, `composeEditorScene(…, cote)`) : un visuel par côté, chacun avec ses textes.
- ✅ **POUR QUE ÇA NE REVIENNE PLUS, SUR AUCUN PRODUIT (« je veux plus le même problème pour les commandes »)** :
  `src/lib/controleAtelier.js` (`npm run test-controle-atelier`) compare CHAQUE choix de la cliente (texte, photo, liste,
  modèle, couverts…) à ce que l'atelier affiche (tableau « À graver », photos, « Vendu en plus ») :
  · filet de sécurité DANS `TableGravure` (`OubliesAtelier.jsx`, encadré rouge « Aussi choisi par la cliente ») → atelier,
    fiche commande, fiche papier, chaque verre d'un lot : rien de ce qu'elle a choisi ne peut plus être caché ;
  · encadré rouge en tête de l'e-mail 🛎️ de commande si un choix manque au tableau ;
  · surveillance du catalogue (type `atelier`, priorité haute) : simulation de tous les champs de chaque produit.
  Trou trouvé et corrigé au passage : les textes des modèles Fête des pères (commande 1JXNFE0L) et les animaux des couverts
  n'étaient pas dans le tableau. Vérifié : 37 commandes réelles et 89 produits → 0 oubli.
  ⛔ Tout nouveau type de champ doit être rangé dans `consignesGravure` ; s'il ne l'est pas, le contrôle le signale.

## ✉️ ADRESSE E-MAIL MAL TAPÉE AU PAIEMENT — 16/10/2026 (commande 10OPUHMO « gmail.comn », gérant : « tu peux construire »)
- Gestion : `POST /api/admin/orders {id, action:"email", customerEmail}` corrige l'e-mail d'une commande (ancienne adresse gardée
  dans `emailCorrigeDe`) — fait pour Céline Naulin (naulinceline71@gmail.com), mail d'explication envoyé par le site le 16/10 20 h 46.
- `src/lib/emailTypo.js` (pur) : `suggestionEmail` (gmail.comn, gmial.com, gmail.fr, hotmial.fr, orange.f… → domaine courant ;
  jamais la partie avant @ ; yahoo.it / hotmail.be laissés tranquilles). `src/lib/emailTypoServeur.js` (DNS, serveur seulement :
  le navigateur n'a pas de module dns) : `verifierEmailCommande` → au webhook Stripe, si le domaine tapé ne reçoit AUCUN mail ET
  que le domaine proposé, lui, répond → adresse corrigée (confirmation, commande, espace client) + `emailCorrigeDe` ; sinon
  alerte seulement (`alerteEmail`). Garde : si le DNS dit que même le domaine proposé n'existe pas, rien n'est corrigé.
  Encadré rouge dans l'e-mail 🛎️, la fiche commande et la file de production.
- Panier : sous « Votre e-mail » (code promo), « Vouliez-vous dire … ? [Corriger] » (`.em-sugg`).
- `npm run test-email-typo` (21 vérifs). ⚠️ Constaté au passage : la page panier déborde à 390 px (ligne d'article 443 px de large),
  défaut ANTÉRIEUR, non corrigé.

## 🔎 CONTRÔLE AUTOMATIQUE « TEXTE GRAVÉ ↔ PRIX AFFICHÉ » — 16/10/2026 (« je veux pas que ça ait ce problème ailleurs » → « oui »)
- `src/lib/textesPrix.js` (`controleTextesPrix(product)`, pur, `npm run test-textes-prix`) : pour chaque case de texte, option par
  option, compare ce que le PAIEMENT fait payer (`engravingExtra`) à ce que la fiche ÉCRIT (« +X € » dans le libellé, ou les libellés
  du parcours guidé : champs demandés par les modèles, prénom de la lettre fleurie, texte, texte sous la photo, date). Anomalies :
  « payé sans prix affiché » / « prix affiché mais pas payé ».
- Branché dans la surveillance du catalogue (`catalogAudit.js`, type `texte-prix`, priorité haute → e-mail hebdomadaire + page
  Gestion → Santé du catalogue avec le conseil). Lit le catalogue AVEC les réglages de Gestion.
- ✅ **Les « +X € » du parcours guidé sont CALCULÉS** (`prixDe` dans `ParcoursGuide.jsx`, avec `engravingExtra`) : plus aucun prix écrit à
  la main, le test vérifie qu'il n'en revient pas. **Carafe (gérant, 16/10 « ok ») : prénom, initiale(s), rôle, texte +3 € chacun**
  (`flatExtras`, date déjà +3 €) → modèle + prénom = 57,90 €. Historique dans `docs/prix-historique.md`.

## 🔤 POLICE TOUJOURS CHOISIE ET TOUJOURS ÉCRITE — 12/10/2026 (commande 0ZH3LP9M, bracelet bébé « Eloïm »)
> Gérant : « il faut que la cliente sache ce qu'elle a sélectionné, moi il faut que je sache… corrige partout, je dois
> savoir ce que je dois imprimer ». Le menu police des fiches était vide (« — Choisir — », facultatif) alors que l'aperçu
> montrait Playfair → la commande arrivait SANS police.
- **Fiches (`ProductDetail.jsx`)** : le menu police n'a plus de choix vide, Playfair est affichée choisie ET enregistrée
  dès que le champ s'affiche (effet `policesVides`). Le parcours guidé (carafe, vin, flûte, whisky) n'est PAS touché :
  il gère sa police, et un MODÈLE décoré n'en a pas. Le résumé atelier n'écrit la police que s'il y a un texte.
- **Gestion / alerte / papier** : `policeDeGravure(item)` (`src/lib/engravingSheet.js`) = police à graver dès qu'il y a un
  texte ; si rien n'est enregistré (anciennes commandes) → « Playfair (police proposée, non changée) ». Utilisée par
  `lignesGravure` (tableau « À graver » : fiche commande, /gestion/atelier, fiche imprimée, lots), la ligne « Police »
  de `ReglagesItem` (écran) et l'e-mail d'alerte 🛎️. Pas de ligne police sans texte, ni en mode `modele`.
- ⛔ Tout nouveau champ `type:"font"` hérite de ces règles : ne jamais remettre un « — Choisir — » vide sur une police.

## 🔧 FICHE ATELIER D'UN DEVIS DE REMPLACEMENT — 02/10/2026
> Gérant, commande 0GTB1LZ5 (devis DEV-1509, remplacement de 1YPJVC5R) : « il manque la moitié des
> informations… j'ai pas la date, qu'est-ce que je grave ? ». Une commande sur devis n'a pas de `spec` :
> la fiche ne montrait que le texte du nom de ligne. **Corrigé** : `FICHIERS_DEVIS["0GTB1LZ5"]` dans
> `src/lib/devisGravure.js` porte maintenant texte, **date 15.07.2026**, **police Great Vibes**,
> emplacement face avant, sac cadeau (relus dans l'alerte e-mail d'origine du 25/08) ; `FicheDevis`
> affiche Date / Police / Emplacement / Emballage, et un encadré rouge « date non précisée » quand un
> devis dit « + date » sans la donner. Cœur : **💜** (tranché par le gérant le 02/10, remplace le 💞 de l'original).
> **Pour tout futur devis de remplacement : relire l'alerte « 🛎️ Commande <réf d'origine> » dans Gmail
> (lecture seule) et déclarer ses réglages dans `FICHIERS_DEVIS`.**

## 📦 DEVIS : NOM DE LIVRAISON + STOCK — 02/10/2026
> Gérant, commande 0GTB1LZ5 : « regarde comme t'as rempli le nom, l'adresse… même quand c'est un devis,
> tu enlèves la quantité du stock — c'est automatique ou pas ? »
- **Nom** : le client avait tapé son ADRESSE dans le champ « nom » de Stripe → Boxtal : prénom
  « 23quater », nom « avenue du president coty… ». `src/lib/nomLivraison.js` (`nomLivraison(order)`,
  `ressembleAUneAdresse`, table `NOMS_CORRIGES` : 0GTB1LZ5 → Lorenzo Franchi) : si le « nom » est une
  adresse → nom du devis (`order.quoteClientName`, enregistré par le webhook désormais) → correction
  connue → nom du client ; sinon gardé + **encadré rouge d'alerte** dans `BoxtalCopie`. Aussi branché
  sur `FichePapier` (Cliente / Livrer à). ⚠️ Adresse de cette commande : le nom tapé disait « app D15 »,
  la ligne d'adresse « app D16 » → **à confirmer avec le client**.
- **Stock** : AVANT, un devis ne touchait JAMAIS au stock (lignes sans identifiant, `quote-pay` sans
  `metadata.stock`). **MAINTENANT** : chaque ligne de devis a une liste « 📦 Retirer du stock » (facultative,
  `QuotesAdmin`, `items[].stockId`), `quote-pay` met `metadata.stock = [[stockId, qté]]` et le webhook
  décompte comme pour la boutique (`decrementMany`, ignore les articles non suivis). Une ligne laissée
  sur « rien » ne bouge rien. ⚠️ **Les devis DÉJÀ créés (dont DEV-1509) n'ont pas de stockId : leur stock
  se corrige à la main** dans Gestion → Produits & stock (bracelet gourmette −1, sac cadeau).

## 🧾 « VENDU EN PLUS » SUR LES FICHES DE TRAVAIL — 02/10/2026
> Gérant : « dans les fiches de travail de gravure, il faut que ça soit bien détaillé tout ce qui est
> vendu en plus, par exemple les emballages… faut pas que je me trompe » (PAS dans les e-mails).
- `src/lib/optionsVendues.js` (pur, `npm run test-options`, 13 vérifs) : `optionsArticle(specItem)`
  recalcule depuis `fields` + `engravingPricing`/`personalizationFields` du produit : emballage
  (`packaging`), `flatExtras` touchés (coffret, socle LED, date, face+fond…, montant `amountByVariant`),
  `modeleSubExtra`, `textKeys` (recto/verso), pages, `perExtraPage`, `photoSurcharge`, composition
  gobelet, lot « chacun différent ». `physique:true` = un OBJET à mettre dans le colis (📦) vs une
  gravure en plus (✒️). `optionsCommande(order)` apparie `items` ↔ `spec` via `apparierSpec` ; une
  ligne sans réglages relit la description Stripe (`details`). `livraisonCommande` → express (⚡ en
  rouge, « à graver EN PRIORITÉ »), relais, retrait.
- Encadré rouge **« 🧾 Vendu en plus — à ne pas oublier »** (`OptionsVendues.jsx`, CSS `.ov-*`) en TÊTE
  de : `FicheAtelier` (écran, les 2 branches : réglages et devis), `FichePapier` (colonne gauche, après
  geste/cadeau, `papier` → `.fp-encadre.alerte`), et la page `/gestion/atelier` (version compacte par
  article, sous le tableau de gravure). Quantité > 1 = pastille rouge « N exemplaires ».
- Vérifié : build OK · `test-impression` 4 feuilles sur 1 page · `test-orderspec` OK. Rendu réel non
  capturé (Firestore + clé admin requis).

## 🧱 GESTION — SQUELETTE MODERNE PARTAGÉ (02/09/2026, « un truc moderne »)
> Le gérant a autorisé un nouveau design admin, sans contrainte de l'ancienne maquette « L'Écrin ».
- `src/app/gestion/layout.jsx` → `src/components/admin/AdminShell.jsx` : **toutes** les pages
  `/gestion/*` partagent la barre latérale sombre (7 groupes : Pilotage, Commandes, Clients,
  Catalogue, Marketing, Finances, Réglages), la barre du haut (fil d'Ariane, recherche globale →
  `/gestion/commandes?q=`, pastille « N à traiter », bouton ✦ Assistant) et le tiroir mobile.
- **Compteurs en direct** (toutes les 2 min, si la clé admin est en session) : à préparer,
  réponses clientes non lues (`/api/admin/bat?action=unread`), réponses à valider, avis.
- Les onglets internes de `/gestion/page.jsx` sont ciblés par `/gestion#id` (la page écoute le
  hash). L'ancienne barre latérale de cette page a été RETIRÉE (contenu intact) ; `GestionShell` /
  `AdminSidebar` (jamais utilisés) supprimés. Styles `.ash-*` en fin de `globals.css`.
- **Ajouter une page admin** : créer `src/app/gestion/<slug>/page.jsx` (elle hérite du squelette)
  et l'entrée dans `NAV` d'`AdminShell.jsx`. Ne pas remettre de barre latérale dans une page.

## 🧭 TABLEAU DE BORD v2 — APPLIQUÉ LE 19/09/2026 (« Appliquer »)
> Le gérant a demandé « qu'est-ce que tu peux améliorer sur mon dashboard », a retenu 3 points, a
> demandé de regarder ce que font Shopify / WooCommerce / Etsy, puis la maquette
> (`docs/maquettes/tableau-de-bord-v2.html`, validée) avec le sélecteur de période en plus.
- **Composants** : `src/components/admin/DashBlocks.jsx` — `BandeauDelai` (②), `MessagesATraiter`
  (①), `ChiffresPeriode` (③+④). **Calculs purs et testés** (23 vérifications) dans
  `src/lib/dashPeriodes.js` : `chiffresPeriode` (CA / commandes / panier sur jour · 7 j · mois ·
  30 j, comparés à la période PRÉCÉDENTE de même longueur), `tendance`, `devisEnAttente`,
  `commandesEnRetard(orders, 14)`, `depuis`. Branché dans l'onglet accueil de `src/app/gestion/page.jsx`.
- **① Messages à traiter** = réponses préparées par l'agent (`/api/admin/pending-replies` → liste
  complète, plus seulement le compte) + réponses de clientes non lues dans leur commande
  (`/api/admin/bat?action=unread` renvoie maintenant AUSSI `unreadMeta` : orderId, ref, nom, date).
  Une ligne = initiale, nom, pièce/commande, chip, « il y a N h », bouton direct (« Relire et envoyer »
  → `/repondre/<jeton>` ; « Ouvrir la commande » → onglet Commandes, fiche dépliée, fil ouvert,
  pastille effacée). **Rouge passé 24 h.** Les plus anciennes en premier. Vide → « tout est traité ».
  La ligne « réponses à valider » du panneau « À faire » a été retirée (doublon).
  · ⚠️ **TROU CORRIGÉ LE 19/09 (remarque du gérant : « on a traité tous les messages, non ? »)** :
    une réponse préparée par l'agent ne se classait QUE par la page `/repondre/<jeton>`. Répondre à
    la cliente par **Messages clients** (ce que fait l'autre conversation) la laissait « à valider »
    pour toujours → TRAN et Alicia (répondues le 17/09) apparaissaient encore. Maintenant **un
    message de l'atelier, par n'importe quel canal, classe la réponse préparée** : `logComm`
    (`from:"nous"`) appelle `classerPendingPourEmail` (envois programmés rangent aussi dans le
    dossier désormais), et `GET /api/admin/pending-replies` commence par
    `purgeAnsweredPendingReplies()` (auto-réparation : pending + message atelier plus récent dans
    le dossier → classé `deja-repondu`). Une demande **plus récente** que le dernier message atelier
    reste bien en attente.
- **② Bandeau délai allongé** : lu dans `settings.vacation` (`vacationActive`), « Régler » → onglet
  Apparence, « Éteindre » → confirmation puis `POST /api/admin/settings {vacation:{…, enabled:false}}`.
  Invisible quand le mode est éteint.
- **③ Chiffres** : 4 tuiles (plus jamais 5 sur une grille de 4) — CA avec tendance et **barre vers
  `salesGoal`** (sur « Ce mois » seulement) · commandes · panier moyen · devis en attente
  (`/api/admin/quotes`, type devis, ni payé ni annulé ; clic → onglet Devis). Puis une ligne de
  pastilles : à préparer · **en retard (+14 j) avec la réf la plus ancienne** · en gravure · avis.
  Les anciennes tuiles « Commandes (total) » et « Clientes (total) » ont disparu de l'accueil (les
  totaux restent dans Statistiques / CRM).
- **④ Sélecteur** Aujourd'hui / 7 jours / Ce mois / 30 jours (`PERIODES`), défaut « Ce mois ».
  « vs août » est calculé sur le vrai mois précédent ; sans historique → « nouveau », sans rien → « = ».
- **CSS** `.dq-*` en fin de `globals.css` (mêmes classes que la maquette). Le reste du tableau de
  bord (dernières commandes, stock cristal, À faire, URSSAF, Assistant) est **inchangé**.
- ⚠️ Vérifié : build OK + calculs testés. **Le rendu réel de `/gestion` n'a pas pu être capturé**
  (Firestore + clé admin nécessaires, site injoignable depuis la session) → à regarder en ligne.

## 📱 GESTION SUR TÉLÉPHONE — APPLIQUÉ LE 19/09/2026 (« Applique »)
> Demande du gérant : « quand je lis les mails je peux pas retourner en arrière, j'ai pas de bouton
> retour… adapte l'admin pour les portables, pour le PC tu peux laisser comme ça… les mails c'est
> moche, j'arrive pas à lire, y a pas d'espace, c'est amateur… cherche comment font les grands
> sites ». Maquette `docs/maquettes/admin-mobile.html` (artifact
> https://claude.ai/artifact/H2PcXbdviEadpRrdVo1UPf) validée, puis construite.
- ⛔ **L'ORDINATEUR N'EST PAS TOUCHÉ.** Tout est dans `@media (max-width: 900px)` (ou 720 px pour
  les messages). Vérifié à 1440 px : barre d'onglets masquée, croix masquée, recherche d'écran
  masquée, barre latérale toujours à 244 px, bouton Assistant toujours à 106 px. **Ne jamais
  déplacer ces règles hors de leur media query.**
- **① Barre d'onglets en bas** (`.ash-tabs`, constante `TABS` d'`AdminShell`) : Accueil · Commandes ·
  Messages · Produits · **Plus** (ouvre le tiroir). Le modèle des applis de gestion (Shopify mobile,
  Etsy Seller) : 4-5 destinations au pouce plutôt que tout derrière un ☰. Pastilles rouges =
  `prep` et `unread + replies`, les compteurs déjà calculés. `.ash-content` réserve
  `calc(78px + env(safe-area-inset-bottom))` en bas — **si on grossit la barre, augmenter ce padding**.
- **② Flèche ‹ de retour** : remplace le ☰ dès qu'on est descendu d'un cran. Deux sources —
  · la page a ouvert un écran par-dessus elle → **`useAdminBack(actif, label, fn)`**
    (`src/components/admin/adminBack.js`, petit registre + `useSyncExternalStore` dans `AdminShell`) ;
  · sinon, si l'écran n'est pas une des destinations de `TABS` → retour à `/gestion`.
  Le `label` dit **où la flèche ramène** (« Tous les messages »), il s'affiche en petit SOUS le titre
  (`.ash-crumb-back`) ; le titre reste le nom de l'écran. **Toute page qui ouvre quelque chose
  par-dessus elle (e-mail, fiche, fil) doit appeler `useAdminBack`** — sinon pas de retour.
  Branché sur `/gestion/boite-mail` (e-mail ouvert). Testé : la flèche referme l'e-mail SANS changer
  de page, un 2ᵉ appui quitte vers `/gestion`.
- **③ Tiroir** : vraie croix `.ash-close` (40 × 40) + **recherche d'écran** `.ash-find` (sans accents,
  29 entrées devenaient illisibles au pouce). Le ✦ Assistant devient une pastille de 38 px.
- **④ LECTURE DES MESSAGES — la règle à réutiliser PARTOUT** : `.mb-text` / `.mb-quoted` portent
  **`overflow-wrap: anywhere`** + interligne 1,6. **C'était LE défaut** : les bulles étaient en
  `white-space: pre-line` SANS règle de coupure → un lien de suivi ou une adresse sortait de l'écran
  et le texte était tranché à droite (exactement ses captures). **Tout nouvel endroit qui affiche
  un message client doit passer par `<MailBody text={…} />`**, jamais par un `<div>` brut.
- **⑤ Texte cité replié** : `separerCitation()` dans **`src/lib/mailQuote.js`** coupe le message en
  `{main, quoted}` (lignes « > », « Le … a écrit : », « On … wrote: », « -----Message d'origine----- »,
  trait Outlook, « De : »). Replié derrière « ··· Afficher le texte cité (N lignes) » comme Gmail.
  ⚠️ **`main + quoted` contient TOUJOURS l'intégralité du texte** — en cas de doute la fonction ne
  coupe pas (citation seule, réponse vide au-dessus, moins de 40 caractères). 12 vérifications au vert.
- **⑥ Boutons au pouce** : `.bm-actions` collé en bas au-dessus de la barre d'onglets (≤ 720 px),
  cibles de 46 px. Le corps d'un e-mail **ne défile plus dans une boîte de 260 px** (`maxHeight` +
  `overflow:auto` retirés) : un cadre qui défile dans une page qui défile est le pire cas tactile.
- **Fichiers** : `src/lib/mailQuote.js` (+ test) · `src/components/admin/MailBody.jsx` ·
  `src/components/admin/adminBack.js` · `AdminShell.jsx` (TABS, retour, croix, recherche) ·
  `BatThread.jsx` (réécrit en classes `.bt-*`, séparateurs de jour, « Nous » / nom de la cliente) ·
  `src/app/gestion/boite-mail/page.jsx` (en-tête `.bm-*`, `MailBody`, `useAdminBack`) ·
  CSS `.ash-tabs/.ash-back/.ash-close/.ash-find`, `.mb-*`, `.bt-*`, `.bm-*` en fin de `globals.css`.
- 🔴 **PIÈGE CSS À NE PAS REFAIRE** : `font: 600 0.63rem/1.1 inherit` est **invalide** (`inherit`
  n'est pas une famille dans le raccourci `font`) → **toute la déclaration est ignorée** et les
  libellés des onglets se collaient les uns aux autres. Dans ce fichier, écrire `font-weight` /
  `font-size` / `line-height` séparément, ou mettre une vraie famille (`system-ui`).
- **Vérifié au navigateur** (390 px et 1440 px, `/gestion`, `/gestion/commandes`, `/gestion/boite-mail`,
  `/gestion/crm`) : aucun défilement horizontal, aucun élément qui déborde, 0 erreur JavaScript,
  tiroir qui s'ouvre et se ferme par la croix, filtre d'écran, flèche de retour dans les deux modes.

## 🖥️ GESTION — TOUTES LES TAILLES D'ÉCRAN (PC / Mac) — APPLIQUÉ LE 22/09/2026
> Demande du gérant : « il faut que t'adaptes l'application admin pour tous les écrans de PC au Mac,
> pour tous les écrans, toutes les tailles ». Mesuré au navigateur sur **21 largeurs** de 390 à
> 3840 px (téléphones, iPad, vieux PC 1024, Mac zoomé, MacBook Air/Pro, iMac 21/27, Full HD, 4K,
> ultra-large) — avant : 5 largeurs en défaut ; après : **21/21 sans défaut**.
- ⛔ **LE CONSTAT DE DÉPART** : l'admin ne connaissait qu'**UN palier (900 px)** plus deux paliers
  ad hoc. Toute la bande « petit portable » était orpheline. Ne plus ajouter un écran admin sans
  vérifier cette bande.
- **① Contenu centré sur grand écran** : `.ash-content` avait `max-width: 1500px` **sans
  `margin: 0 auto`** → le contenu était collé à gauche avec **816 px de vide à droite sur un
  iMac 27"** (1696 px en ultra-large). Ajout de `margin: 0 auto` → vide symétrique (408 px de
  chaque côté à 2560). Le plafond de 1500 px est **volontaire** (largeur de lecture, comme les
  grands back-offices) ; il est réglable s'il veut des tableaux plus larges.
- **② La page défilait horizontalement de 800 à 1152 px** (donc iPad, vieux PC, **et un Mac 1440
  affiché à 125 %**). Cause unique et bête : les champs de `.ach-meta` (Achats & factures)
  n'avaient **ni `box-sizing: border-box` ni `min-width: 0`** → leur largeur intrinsèque forçait
  la grille `auto-fit` et poussait la page entière. Corrigé + `.ach-meta > * { min-width: 0 }`.
  ⚠️ **Règle à retenir : tout `input`/`select` dans une grille admin doit porter
  `box-sizing: border-box` + `min-width: 0`**, sinon il élargit la page.
- **③ NOUVEAU PALIER `901–1200 px`** (bande petit portable / tablette / navigateur zoomé) :
  `--ash-side` passe de 244 à **208 px** et les marges de contenu de 22 à 16 px (**+36 px rendus
  au contenu**) · `.ach-line` resserrée pour ne plus être rognée (elle l'était de 45 px à 901 px) ·
  `.file-cols` passe à **2 colonnes** au lieu de 3 bandes de ~190 px illisibles.
- **④ Référence de commande rognée À TOUTES LES LARGEURS** : `.dash-orow` avait une colonne fixe de
  `68px` alors qu'une réf de 8 caractères en `tabular-nums` demande ~78 px → « 00CUYR2U » coupée
  partout, y compris sur un iMac. Passée en `minmax(78px, auto)`. Même défaut sur téléphone
  (palier 720 px, colonne de 52 px) → `minmax(72px, auto)`.
- **⑤ EN-TÊTE DU TABLEAU PRODUITS DÉCALÉ sous 1100 px** : le palier 1100 masque `.pt-cat` dans les
  lignes, mais l'en-tête écrivait `<span>Catégorie</span>` **sans la classe** → 6 cases pour
  5 colonnes, tous les libellés décalés d'un cran (« Prix » au-dessus du Stock…). Corrigé dans
  `ProductsAdmin.jsx`. ⚠️ **Toute colonne masquée par media query doit porter la même classe dans
  l'en-tête que dans les lignes.**
- **⑥ Champ de stock** : `.admin-stock-pill input` faisait 44 + 4 + 2 = **50 px** faute de
  `box-sizing` → débordait sa pastille. Corrigé.
- **Méthode réutilisable** : page de mesure temporaire sous `/gestion` reproduisant les blocs les
  plus larges (tuiles, `.dq-row`, `.file-cols`, `.co-head`, `.pt-row`, `.ach-line`), puis sonde
  Chromium sur la grille de largeurs. ⚠️ **Exclure `input`/`select` de la détection de contenu
  rogné** : un champ dont la valeur dépasse défile à l'intérieur, c'est normal (faux positif).
  La page de mesure a été **supprimée** après vérification.
- **Vérifié aussi** : `/gestion`, `/gestion/commandes`, `/gestion/achats`, `/gestion/crm` à 901,
  1024, 1280 et 2560 px — aucun défilement horizontal, un seul H1, 0 erreur JavaScript. Le travail
  téléphone du 19/09 (barre d'onglets, flèche de retour) fonctionne toujours : onglets visibles
  jusqu'à 900 px, absents au-dessus.

## 📎 PHOTO D'UNE COMMANDE SUR DEVIS DANS LA FICHE ATELIER — 23/09/2026
> Remarque du gérant (commande Sophie Berardo #0C1CGL2Q, devis DEV-0003) : « pourquoi dans la fiche
> de travail y a pas la photo qu'elle demande ». Une commande sur devis n'a PAS de `spec` : la photo
> arrive en **pièce jointe d'un e-mail** → la fiche disait « aucun réglage détaillé ».
- **Maintenant** : `FicheAtelier` (écran + papier) et `/gestion/atelier` (section « Sur mesure
  (devis) », commandes à préparer / en gravure) montrent **la demande du devis** + **les photos
  envoyées par la cliente**, lues dans la boîte Gmail connectée au site (LECTURE SEULE) :
  `gmailListPhotosFrom` / `gmailGetAttachment` (`src/lib/gmail.js`), API admin
  `GET /api/admin/gmail?action=photos&email=` puis `?action=attachment&msg=&att=&mime=`,
  composant `src/components/admin/PhotosEmail.jsx` (vignette + « Télécharger »).
- « Imprimer la fiche » attend que la photo soit chargée (8 s max) avant d'imprimer.
- **Photo RENVOYÉE par e-mail après une commande normale (24/09/2026)** : Rose Catarino #1Z17IKQ8 a
  commandé avec une photo en français puis renvoyé la version PORTUGAISE par e-mail le 15/09 ; la
  fiche à l'écran ne montrait que la photo du site. `FicheAtelier` affiche maintenant, sous les
  réglages de TOUTE commande, les photos reçues par e-mail (« à comparer avec celle de la commande :
  la plus récente est la bonne »), rien si aucune (`masquerSiVide`). La fiche papier le faisait déjà.
- ⚠️ **Déploiement** : le 23/09, 4 envois poussés en 10 minutes → le 4ᵉ a échoué côté Firebase
  (« Build failed » en 2 min 30 alors que le build local passait), les 3 autres ont réussi. Vérifier
  un déploiement : `curl -s https://api.github.com/repos/nirojh93700-afk/Niro/commits/<sha>/check-runs`
  (`conclusion` success/failure). En cas d'échec, relancer avec le commit suivant.

## 🖨️ FICHE ATELIER IMPRIMÉE — UNE SEULE FEUILLE A4 (24/09/2026) — ✅ RÉGLÉE POUR REMPLIR LA PAGE LE 09/10/2026
> **09/10/2026, gérant : « pour imprimer les fiches, il faut que tu adaptes [au] A4 sur l'imprimante, ça fait trop petit là,
> c'est pas adapté ».** Constat sur le test : une commande simple n'occupait que 73 % de la feuille en 9,2 pt, et une commande
> à 3 visuels sortait réduite à 60 % (5,5 pt). Corrigé (`impression.js`, `FichePapier.jsx`, CSS `.fp-*`) :
> · **le texte grandit quand la page a de la place** : facteur `--fp-k` (1,35 → 1,06 essayés, le plus grand qui tient) ;
>   TOUTES les tailles en pt de la feuille sont écrites `calc(X pt * var(--fp-k, 1))` — ne jamais remettre un `pt` nu ;
> · **3 visuels et plus** (lots « chacun différent », plusieurs articles gravés) : les visuels passent SOUS le texte, côte à
>   côte (`.fp-visuels`, grille `auto-fill` dont la cellule suit `--fp-vis`), au lieu d'une colonne de droite qui s'allongeait ;
> · **plancher relevé de 0,58 à 0,75** : en dessous, la fiche prend une deuxième feuille plutôt qu'un texte illisible
>   (c'est dit au gérant ; s'il préfère une seule feuille coûte que coûte, remettre `PLANCHER = 0.58`) ;
> · la recherche d'échelle est un **balayage monotone** (échelles 1 → 0,75 par crans de 0,03, à chaque cran la plus grande
>   taille de photo qui tient) : l'ancienne itération « point fixe » oscillait dès que la hauteur faisait des sauts (une
>   rangée de visuels en plus ou en moins). `tient()` mesure à la vraie largeur de mise en page `L / échelle`.
> · `npm run test-impression` : 5 feuilles (1 article → texte ×1,35 · 2 articles → 0,79 · 3 articles et 4 verres en grille →
>   0,75 sur 2 pages · devis → ×1,35), les cas au plancher ont droit à 2 pages. Rendu réel non capturé (Firestore).
> Demande du gérant : « dans les commandes, imprimer la fiche… il faut que ça soit concentré pour
> une feuille A4 et correctement, comme un truc professionnel — corrige pour TOUTES les commandes,
> là j'ai imprimé je suis en train de gratter » + « il faut que ça soit bien détaillé avec tous les
> détails de la commande, image comprise ». Avant : 2 à 3 pages, mise en page d'écran, bouton
> « Télécharger » et JSON brut imprimés pour rien.
- **Mise en page papier dédiée** `src/components/admin/FichePapier.jsx` (classes `.fp-*`) : en-tête
  (titre · date/devis · réf + statut + total), puis **deux colonnes** —
  · gauche = ce qu'on LIT : encadrés d'alerte (geste promis, **cadeau à glisser**, demande du devis,
    texte demandé), **tableau « À graver »** (le plus gros de la feuille, une face par ligne, +
    vignette du dessin numéroté), articles, client & livraison, détail du prix, note interne ;
  · droite = ce qu'on REGARDE : visuel reconstruit de chaque article (`GlassPreview`), ses réglages
    (`ReglagesItem`), et la **photo envoyée par la cliente** (`PhotosEmail`).
  Les deux blocs de droite sont **exportés de `FicheAtelier.jsx`** pour ne pas dupliquer l'écran.
- **Tient sur une page quoi qu'il arrive** — `src/lib/impression.js` (`imprimerFiche()`, branché sur
  le bouton « 🖨️ Imprimer la fiche ») : attend les photos, mesure la feuille, puis joue sur DEUX
  leviers dans cet ordre — **la taille des photos** (`--fp-vis` : 1 → 0,85 → 0,72 → 0,6 → 0,45, on
  s'arrête dès que le texte tient à ≥ 75 %), **puis** la taille générale (`--impr-echelle`, plancher
  0,58). Mesuré : 1 article = 100 % · 2 articles + 4 encadrés + photo = 81 % · 3 articles gravés
  différents = 60 %, tables « À graver » toujours lisibles.
- ✅ **TEST AUTOMATIQUE : `npm run test-impression`** (`tools/tests/impression-fiche.mjs`). Il
  reconstruit 4 feuilles avec le VRAI bloc CSS de `globals.css` **et la règle de plein écran de
  l'admin**, joue l'algorithme de `impression.js` en média écran, puis vérifie : feuille mesurable ·
  visible à l'impression · **pourcentage d'encre > 2 %** (c'est ça qui attrape la feuille blanche) ·
  **exactement 1 page** dans le PDF. `IMPR_GARDER=<dossier>` garde les images pour les regarder.
  Playwright n'est pas une dépendance du site (déploiement) : le test se saute tout seul s'il manque
  (`npm i --no-save playwright-core`).
- 🔴🔴 **LA FEUILLE BLANCHE (24/09/2026) — LE PIÈGE LE PLUS COÛTEUX.** Le gérant a imprimé : une
  page **entièrement vide**. La fiche est rendue dans un **portail**, c'est donc un **enfant direct
  du `<body>`** — et le plein écran de l'admin masque tous les enfants du body sauf `<main>` :
  `body:has(.ash) > *:not(main):not(script):not(style):not(link) { display: none !important; }`
  (fin de `globals.css`). Cette règle porte `!important`, donc **elle gagne contre n'importe quelle
  spécificité**. Les deux règles qui ré-affichent la feuille DOIVENT donc porter `!important` :
  `body.impression-fiche .zone-impression` (impression) et `body.impression-mesure .zone-impression`
  (mesure — sans lui, `scrollHeight` vaut 0 et la réduction est calculée n'importe comment).
  **Ne jamais retirer ces deux `!important`.** C'est `npm run test-impression` qui le surveille.
  ⚠️ Et quand on écrit un test pour ça : **mettre la règle de plein écran dans la feuille de style
  du test**. Un premier harnais y avait recopié des lignes de COMMENTAIRE citant le sélecteur →
  CSS invalide, règle avalée, la panne ne se reproduisait pas et le test passait au vert à tort.
- 🔴 **TROIS PIÈGES À NE PAS REFAIRE** (chacun a coûté un aller-retour) :
  1. **La mise en page `.fp-*` est HORS `@media print`.** Les styles d'impression ne s'appliquent
     QUE pendant l'impression : en les y laissant, la mesure (faite avant, en média écran) portait
     sur un bloc sans styles et la réduction calculée était fausse. La feuille reste `display:none`
     à l'écran, sauf pendant la mesure (`body.impression-mesure`, hors champ à −10000 px).
  2. **`zoom`, jamais `transform: scale()`.** Une transformation ne réduit pas la hauteur de MISE EN
     PAGE : le navigateur comptait toujours deux pages et sortait une feuille blanche.
  3. **Avec `zoom`, PAS de compensation de largeur** (`width: 100%`, pas `calc(100% / échelle)`) :
     `100%` est déjà exprimé dans les unités réduites — diviser en plus faisait déborder la fiche
     de la feuille par la droite.
- ⚠️ **Ne jamais redimensionner `GlassPreview` par une largeur CSS** : la gravure posée dessus est
  dimensionnée en pixels à partir de ses 300 px, elle se décalerait de la photo. On le réduit
  **en bloc avec `zoom`**, et seulement l'image (les réglages en dessous gardent leur taille).
- Sur papier, `PhotosEmail` n'imprime plus « aucune photo trouvée » (inutile à l'atelier), et si la
  colonne de droite est vide la feuille repasse sur **une seule colonne** (règle `:has()`).
- **Méthode de vérification réutilisable** : 4 fiches HTML de test (légère / moyenne / lourde /
  devis) portant le vrai bloc CSS, mesurées par Chromium avec l'algorithme exact d'`impression.js`
  **en média écran**, puis `page.pdf({format:"A4"})` → **compter les pages dans le PDF** et regarder
  le rendu. C'est le seul moyen de prouver « une feuille », le site étant injoignable d'ici.

## 🔴 DEUX LIGNES DU MÊME PRODUIT — GRAVURES MÉLANGÉES (corrigé le 24/09/2026)
> Remarque du gérant sur la commande **#00CUYR2U** (Cécilia Herrera, 2 lots de flûtes gravés
> différemment) : « je comprends pas là, c'est mal écrit ». Le tableau « À graver » de la 2ᵉ ligne
> **recopiait celui de la 1ʳᵉ** → risque réel de graver deux fois la même chose.
- **Cause** : `o.spec.find((x) => x.slug === it.slug)` dans `/gestion/page.jsx`. Deux lignes du
  MÊME produit → `find` renvoie toujours le PREMIER réglage. (Le visuel et le « Résumé » de la
  fiche atelier étaient justes, eux : ils parcourent `o.spec` directement.)
- **Corrigé** : `apparierSpec(items, spec)` dans **`src/lib/orderSpec.js`** apparie DANS L'ORDRE en
  consommant chaque réglage une seule fois (identifiant produit d'abord ; jamais les réglages d'un
  AUTRE produit — mieux vaut « aucun réglage » qu'une gravure fausse). 9 vérifications :
  `npm run test-orderspec`.
- ⚠️ **Pourquoi l'ordre suffit** : `/api/checkout` enregistre `items.map(...).filter(Boolean)` et
  Stripe rend les lignes dans le même ordre. Le `filter(Boolean)` retire les articles **non gravés**,
  d'où le décalage des rangs → apparier par rang seul serait faux aussi.
- ⛔ **À REFAIRE PARTOUT** : tout nouvel écran qui relie une ligne de commande à ses réglages doit
  passer par `apparierSpec`, **jamais** par un `find` sur le slug. (`/gestion/atelier` et la fiche
  papier parcourent `order.spec` directement : ils sont corrects.)

## ❓ LA FICHE LAISSE CHOISIR DEUX FAÇONS DE GRAVER À LA FOIS — À TRANCHER AVEC LE GÉRANT
> Trouvé en analysant #00CUYR2U : le 2ᵉ lot porte **à la fois** `numstyle: "15"` (onglet
> « Modèles (n°) ») **et** `gravureExemple: "plume"` (onglet « Gravures (photos) »).
- **Ce n'est pas un bug d'affichage : la cliente a bien enregistré les deux.** Les onglets de
  personnalisation (`product.personaTabs`, `setPersonaTab` dans `ProductDetail.jsx`) changent
  seulement ce qui est AFFICHÉ — **ils ne vident pas les champs de l'onglet quitté**. C'est le même
  piège que `showIfField` (règle « aucun champ payant masquable », 14/09).
- Concerne les 4 onglets de la flûte / du verre à vin / de la carafe : Modèles (n°) · Gravures
  (photos) · Lettre fleurie · Texte seul — ce sont des choix **alternatifs**, pas cumulables.
- **Correction proposée, PAS appliquée** (elle touche le site visible → attendre « applique ») :
  au changement d'onglet, vider les champs des autres onglets, ou afficher « vous avez choisi
  deux styles, gardez-en un ». À lui de trancher.

## 📬 HISTORIQUE COMPLET DES E-MAILS DANS CHAQUE COMMANDE — 24/09/2026
> Remarque du gérant : « j'ai des mails, ils sont pas complets dans mon dossier dans la commande…
> relis tous les mails que j'ai reçus par rapport aux commandes ». Le fil « Communications » d'une
> commande ne recevait que les réponses APRÈS notre dernier message (10 derniers mails) et ce que la
> boîte surveillée voyait passer (25 derniers, < 10 jours, boîte de réception seulement) → tout ce
> qui précédait la commande, était ancien ou archivé n'apparaissait jamais.
- **`syncHistoriqueCommande(order)`** (`src/lib/historiqueMails.js`) : Gmail
  `(from:X OR to:X) newer_than:365d` (archivés compris, 80 max, `gmailSearchIds` paginé) + le dossier
  du site (`getCommsFor`) → rangés dans le fil par **`batImportHistorique`** (`stock.js`) : clé =
  id Gmail ou `c:<id dossier>`, doublons évités (même sens ±10 min), **sans toucher au statut ni à
  la pastille « non lu »**, messages marqués `historique:true`. Le dossier de la cliente se complète
  au passage (`logComm`). Etsy exclu. Envois automatiques exclus (bienvenue, connexion, newsletter,
  offre gravure, favoris). Texte cité retiré (`separerCitation`), 3000 caractères max : **toute la
  section `bat` tient dans UN document Firestore (1 Mo max)** — ne jamais y ranger de corps entiers.
- **Déclenché à l'ouverture** des communications d'une commande (`GET /api/admin/bat?orderId=`, au
  plus toutes les 10 min) ; **`&historique=1`** force et renvoie `{ajoutes, lus, total}` (rattrapage).
- Rattrapage de toutes les commandes fait le 24/09 (boucle shell sur `/api/admin/orders`).

## 🗂️ FILE DE PRODUCTION — `/gestion/commandes` (02/09/2026)
> Demande du gérant : « un truc propre, dans l'ordre, pour pas que je mélange les commandes en
> arrivant ». Page dédiée, compacte, **ordre de traitement numéroté** (FIFO par date, urgentes
> d'abord), 3 colonnes sur ordinateur (À préparer · En fabrication · Expédiées récentes), empilées
> sur mobile. L'ancien onglet Commandes reste la fiche complète (lien « Fiche complète → »
> avec `?q=<ref>` qui pré-remplit la recherche).
- **Une carte = une commande** : n° d'ordre, réf, ancienneté, cliente, articles (nom ×qté + détail
  gravure / demande sur mesure), montant, étiquettes (⚡ immédiate, 🎁 cadeau, 📬 nouvelle réponse,
  🚨 alerte, 🏪 relais…), **note interne** éditable, actions rapides (Commencer la fabrication ·
  Expédier avec n° de suivi · Livrée).
- **API** : `POST /api/admin/orders` `{ id, action:"annotate", adminNote?, flags?, alerteInterne? }`
  (flags autorisés : attend, cadeau, gravure_offerte, urgent, appel, attente_client). Statuts via
  l'action existante `{ id, status, tracking, notifyCustomer }`. Réponses non lues : `GET
  /api/admin/bat?action=unread`.
- Commandes test exclues ; annulées/remboursées masquées par défaut (dépliable).
- Sophie Berardo (0C1CGL2Q) annotée : **accepte d'attendre (02/09) + 🎁 cadeau promis**.

## 🧱 GESTION MODERNE — 5 CHANTIERS LIVRÉS (02/09/2026, « fais les 5 un par un sans bug »)
> Suite du squelette admin (`AdminShell`). Tout est ADMIN uniquement (rien côté clientes).
1. **En-tête commun** `src/components/admin/PageHead.jsx` (`eyebrow`, `title`, `subtitle`, `actions`,
   `kpis:[{label,value,sub,tone:good|warn|bad|alert}]`, CSS `.ph-*`) sur les 18 sous-pages `/gestion/*`.
   Un nouvel écran admin DOIT commencer par `<PageHead …/>` (un seul H1 par page).
2. **Produits & stock** (`ProductsAdmin.jsx`, CSS `.pt-*`) : chiffres clés (ruptures / stock bas), recherche +
   filtre d'état + puces catégories, **tableau** (vignette · nom+étiquettes · catégorie · prix · **stock
   modifiable en ligne** · ›) ; clic sur une ligne → **panneau latéral** (`.pt-drawer`, Échap/fond pour
   fermer) avec le stock + la fiche complète (`EditProduct`) ; « + Ajouter » ouvre `AddProduct` dans le même
   panneau. Accessoires en option (socles LED) = lignes grisées à la fin de leur catégorie.
3. **Apparence** (`AppearanceAdmin.jsx`, CSS `.ap-*`) : colonne gauche = 6 thèmes avec **résumé d'état**
   (`subSummary`) + point orange si modifié ; **barre collée en bas « Enregistrer tout »** (compare `s` à
   `saved`, `SUB_KEYS`/`SETTING_KEYS`, POST des seules clés modifiées) + « Annuler ». Les boutons
   « Enregistrer » par section restent (chaque save met à jour `saved`).
4. **Retour « Enregistré ✓ » partout** : `src/components/admin/AdminToast.jsx` (monté dans `AdminShell`,
   CSS `.ash-toast`). Observe `window.fetch` : POST/DELETE réussi vers une route de `SAVE_ROUTES`
   (settings, catalog, stock, images, taxonomy, promo, orders, cagnottes, scheduled, benefices, refund…)
   → toast vert ; échec → toast rouge « rien n'a été enregistré ». Les ENVOIS (e-mail, newsletter, BAT,
   hub, agents) sont volontairement exclus (`SKIP_ACTIONS` : checkPayment, send, list, preview).
   Usage manuel : `import { toast } from "@/components/admin/AdminToast"; toast("…", "ok|err|info")`.
5. **Onglet Commandes** (`/gestion/page.jsx`, CSS `.co-*`) : une **ligne compacte par commande**
   (réf+date · cliente+résumé articles · chip statut · total · ▸) ; la fiche complète (inchangée) ne
   s'affiche qu'au clic (`openOrders`) ou quand la recherche `?q=` vise ≤ 2 commandes (`orderOpen`).
- **Plein écran admin** : `body:has(.ash) > *:not(main)…{display:none}` → bandeaux, en-tête boutique,
  pied de page et tiroir panier disparaissent dans Gestion (la vitrine prenait la moitié de l'écran mobile).
- Aussi : file de production → carte rouge « urgente » seulement si la commande est encore active ;
  `/gestion/cristal-reglage` réutilise la clé de session (plus de re-saisie du mot de passe).
- **Vérification live** : Chromium ne passe plus par le proxy pour nivcreation.fr (`ERR_CONNECTION_RESET`)
  → script `scratchpad/shot-ph.mjs` qui sert chaque requête du navigateur via **curl** (`page.route`),
  clé admin injectée en `sessionStorage` (`niv-admin-key`). Mesure : `.ph-title`, `.ash-side`, débordement,
  nb de H1, erreurs JS, à 1440 et 500 px.

## ⚠️ BUG CORRIGÉ — DOUBLE CONFIRMATION DE COMMANDE (01/09/2026)
> Constaté sur la commande de Sophie Berardo (réf. 0C1CGL2Q, devis DEV-0003) : elle a reçu l'e-mail
> de confirmation **2 fois** (à 1 seconde d'écart), et 2 commandes identiques existaient en base.
> Cause réelle : Stripe a livré 2× le même événement `checkout.session.completed` quasi
> simultanément ; l'ancien anti-doublon (« je cherche puis j'écris ») n'était PAS atomique — les deux
> requêtes voyaient « rien trouvé » avant qu'aucune n'ait écrit.
- **Corrigé** : `claimSiteOrder()` (`src/lib/firebase.js`) réserve la commande via un **id de document
  déterministe** (`s_<sessionId>`) + `Firestore .create()` — appelée en TOUT PREMIER dans le webhook
  (`src/app/api/webhooks/stripe/route.js`), AVANT tout envoi d'e-mail. Une seule requête peut réussir
  la réservation ; l'autre s'arrête aussitôt. `recordSiteOrder()` écrit ensuite les détails sur ce
  document déjà réservé (2e paramètre `claimedDocId`).
- Cashback vérifié : PAS doublé (creditCagnotte a son propre anti-doublon par orderId+reason).
- Doublon nettoyé en base (commande `EX8Eb8CF2l6q995vRyrw` supprimée, gardé `MlvykV6Aulj3nCoSzd0H`).

## 🔒 MOT DE PASSE DE GESTION MODIFIABLE DANS L'ADMIN — 10/10/2026 (« fais-le directement dans admin, pas besoin de maquette »)
- Gestion → Réglages → « 🔒 Mot de passe de Gestion » (`AdminPasswordForm.jsx`, API `/api/admin/password` GET/POST
  `{actuel, nouveau}`, 10 caractères min., double saisie). Après le changement, la page garde la session avec le nouveau.
- Le nouveau mot de passe est gardé CHIFFRÉ (scrypt + sel) dans la section `adminAuth` (document Firestore
  `siteConfig/catalog__adminAuth`). Dès qu'il existe, le secret Firebase `ADMIN_PASSWORD` NE MARCHE PLUS pour Gestion
  (il sert toujours à signer les sessions de l'espace client : les clientes ne sont pas déconnectées).
- `isAdmin(req)` est devenu ASYNCHRONE (`checkAdminKey`, cache 60 s + relecture fraîche au plus toutes les 5 s si la clé
  ne correspond pas) : **toujours écrire `if (!(await isAdmin(req)))`** dans une nouvelle route. Le widget iPhone
  (`/api/admin/widget?key=`) suit aussi le nouveau mot de passe.
- ⚠️ **En cas d'oubli** : supprimer le document Firestore `siteConfig/catalog__adminAuth` (console Firebase) → le secret
  Firebase redevient le mot de passe. ⛔ La clé admin ne s'écrit jamais dans un fichier.

## 📦 MAQUETTE « MATÉRIEL & CONDITIONNEMENT » — 11/10/2026 (en attente de son avis, RIEN en ligne)
> Gérant : « je te donne tout ce que j'ai acheté (cartons, calage, bois…), tu le mets dans la préparation de commande, je coche ce que
> j'utilise, ça réduit le stock et ça calcule ce que je dépense et mon bénéfice par commande, tout doit être lié » puis « fais une
> maquette, comme les grands sites, une fenêtre qui s'ouvre avec tous les produits, avec les photos, réunis avec les emballages bijoux ».
- **Artifact** https://claude.ai/artifact/NX5Nphz6VCshxgoPhk9dZZ · générateur `tools/maquettes/materiel-conditionnement.py <dossier css> <sortie>`
  (le dossier css = les 3 feuilles de nivcreation.fr : vraies classes `.ash-*` / `.file-*`, seul `.mp-*` est neuf) · photos recadrées dans ses
  captures Amazon : `docs/maquettes/assets/materiel/`. Le HTML complet (380 Ko, CSS du site inclus) n'est PAS versionné.
- **Contenu** : bloc « Conditionnement » dans chaque carte de la file de production → fenêtre (feuille du bas sur téléphone, boîte de dialogue
  sur PC) : kits (colis verre / pack collier / pack bracelet), filtres, cartes à photo cochables avec quantité, matériel suggéré selon le
  produit, calcul en direct (encaissé − produit − matériel − étiquette − Stripe = gain), « Valider » = le stock baisse, « Corriger » rend le
  stock. Page « Matériel & stock » : tout au même endroit (cartons, calage, étiquettes, emballages bijoux déjà dans Gestion → Emballages, bois).
- **Les 10 achats vus (Amazon, TTC)** : cartons blancs 25,4×20,3×15,3 lot 15 = 27,99 € (1,87) · cartons 25,4×20,4×15,3 lot 25 = 27,99 € (1,12) ·
  boîtes blanches 30,5×22,9×10,2 lot 20 = 39,99 € (2,00) · boîtes kraft 30,5×22,9×7,6 lot 20 = 32,99 € (1,65) · chips de calage bio 100 L = 35,44 € ·
  raffia 200 g = 10,99 € · étiquettes FRAGILE 168 = 7,99 € · contreplaqué bouleau A4 5 mm lot 10 = 34,95 € · A4 10 mm lot 10 = 49,95 € ·
  tilleul A5 3 mm lot 12 = 9,99 €. Doublons retirés (A4 10 mm et RLAVBL 15 envoyés deux fois).
- **À trancher par lui** : les portions de calage (chips ≈ 2 L = 0,71 €, raffia ≈ 10 g = 0,55 €), le stock de départ (= quantités achetées),
  le doute entre les deux cartons 25×20×15, les stocks et photos des emballages bijoux (à saisir dans Emballages).
- **À la construction** : section de stock `materiel` (pas de réécriture en bloc : fusion par clé, cf. incident crystalZones), validation une seule
  fois par commande (idempotente), coûts relus par la page Bénéfices (`productCosts.js` mis à jour le 11/10 d'après la facture Metro INV-26-FR-137934).
- **Mise à jour du 11/10 soir (« j'ai déjà donné des photos »)** : les 4 emballages bijoux (sac, boîte carrée, boîte allongée, microfibre) reprennent
  leurs VRAIES photos de Gestion → Emballages (`/api/img/<id>`, `settings.packaging`) au lieu d'icônes. Achats Temu / Amazon ajoutés (captures du
  11/10) : pochettes à cordon lin crème 10×14 lot 50 = 8,78 € · pochettes lin beige 10×14 lot 24 = 6,29 € (lequel acheté ? à confirmer) ·
  enveloppes à bulles abricot 25×20 lot 30 = 7,74 € · papier de soie plantes dorées 50,8×35,6 « 60 feuilles » = 8,99 € (quantité à confirmer) ·
  boîtes bois brut 20×10×5 lot 6 = 26,99 € (Amazon, 4,50 la pièce). Total 15 articles de matériel dans la maquette (artifact version 2).
- **Détails sous chaque photo (11/10, « il faut que ce soit détaillé pour que je sache »)** : chaque carte porte quatre lignes — **Taille** (dimensions exactes),
  **Matière**, **Pour** (produits qui y tiennent, déduit des dimensions du site, à vérifier), **Acheté** (site, vendeur, date du dernier achat). Source des
  textes : le dictionnaire `DETAIL` de `materiel-conditionnement.py`. Tailles encore « à saisir » : sac cadeau et microfibre (jamais renseignées dans Emballages),
  boîte allongée (« format bracelet »). Artifact version 3.

- **11/10/2026 (maquette Matériel & conditionnement, v4)** — gérant : « tous les emballages ensemble, pas pour bijoux etc., t'as mis plusieurs catégories ». **UNE SEULE liste, sans catégories** (sac/boîtes/microfibre bijoux mélangés aux cartons, chips, raffia, bois…), filtres réduits à « Tout le matériel » / « Suggérés pour cette commande » + champ de recherche. Écran Matériel = une liste « Tout le matériel · N articles » avec Taille / Matière / Pour / Acheté + barre de stock. Testé 390 / 1280 px : 0 erreur JS, 0 débordement. Toujours une maquette, rien en ligne.
- **11/10/2026 soir (maquette Matériel, v5)** — gérant : « tout comme t'as fait OU par catégorie, c'est plus simple… tu peux les séparer, mais mets tout ce que je t'ai donné, là et avant ». Les DEUX affichages sont dans la maquette, au choix : **« Tout ensemble »** (liste unique) et **« Par catégorie »** (Cartons, boîtes & enveloppes · Calage & papier · Étiquettes · Emballages bijoux · Bois à graver), dans la fenêtre ET sur la page Matériel (boutons `data-v`). Les 19 articles (anciens + nouveaux) y sont tous. Il choisira à l'usage ; une fois tranché, retirer l'autre. Testé 390 / 1280 : 0 erreur JS, 0 débordement.
- **11/10/2026 soir (maquette Matériel, v6)** — gérant : « mets les stocks à jour pour sac, boîtes et microfibre… c'est 100 pour les quatre produits ». Dans la maquette : sac cadeau, boîte carrée, boîte allongée et microfibre = **stock 100 chacun** (seuil « à racheter » 20). ⚠️ Il ne sait plus combien il en a vendu depuis l'achat : l'emballage choisi n'est écrit dans aucune commande exportée (rien à décompter), donc 100 = départ, à corriger à la main au premier vrai comptage. La vraie saisie des stocks (Gestion → Emballages) n'est PAS construite : attend son « applique ».
- **11/10/2026 soir (maquette Matériel, v7)** — gérant : « mets à jour par rapport aux ventes, c'est dans les commandes ». Stocks des 4 emballages bijoux = **100 achetés − vendus lus dans les 33 commandes** (`/api/admin/orders`, détail « Emballage : … », annulées exclues) : **sac 88** (10 commandes + 1 sac du Pack Collier + 1 sac du remplacement 0GTB1LZ5) · **boîte carrée 98** (bracelet femme cœur 1S9IOON5 + Pack Collier 0IR8QKHS) · **boîte allongée 99** (bracelet homme chaîne acier 02JTG1UH, +5,90 €) · **microfibre 99** (Pack Collier). Hypothèse : les 100 ont été reçus avant la 1re commande (26/07). Champ `vendu` dans `ITEMS` ; la page Matériel affiche « N vendus sur 100 ». À la construction, ce décompte sera automatique à chaque « Valider » ; d'ici là, recompter si doute.
- **11/10/2026 soir (maquette Matériel, v8)** — gérant : « prends en compte seulement les colis déjà partis, les commandes en cours je mettrai quand j'envoie ». Le décompte des emballages ne compte QUE les commandes **expédiées / livrées** (pas « à préparer », pas « en gravure »). Résultat : **sac 90** (10 vendus : 8 commandes expédiées + 1 sac du Pack Collier livré + 1 sac du remplacement 0GTB1LZ5), boîte carrée 98, boîte allongée 99, microfibre 99. Exclus car pas partis : 0ZH3LP9M (sac) et 1PUMYQBL (sac). À la construction : le stock ne baisse qu'à « Valider » (au départ du colis), jamais à la commande.
- **11/10/2026 soir (maquette Matériel, v9)** — gérant : la commande 1PUMYQBL (Nollez Jessica, bracelet cordon à plaque) est déjà emballée mais pas encore expédiée → son sac compte. **Sac = 89** (11 vendus). Règle retenue : un emballage est décompté quand le COLIS EST FAIT (emballé), pas seulement à l'expédition. Reste NON compté : 0ZH3LP9M (sac, à préparer), tant qu'il ne l'a pas emballé.

## 📦 MATÉRIEL & CONDITIONNEMENT — ✅ EN LIGNE LE 11/10/2026 SOIR (« Tu peux mettre en ligne », après la maquette v9)
> Gérant : « je te donne tout ce que j'ai acheté (cartons, calage, bois…), je coche ce que j'utilise sur la commande, je valide, le stock
> baisse et ça calcule ce que je dépense et mon bénéfice ; tout doit être lié ». ADMIN SEULEMENT : rien de visible côté clientes.
- **Page** Gestion → Catalogue → **Matériel & emballages** (`/gestion/materiel`) : 19 articles au départ (`src/lib/materielSeed.js`, photos
  `public/materiel/`), deux affichages au choix (tout ensemble / par catégorie), recherche, **« + Reçu »** (achat qui arrive : stock et « acheté »
  montent), **Modifier** (coût d'une utilisation, stock, seuil « à racheter », taille, matière, pour quoi, où acheté), **Archiver**, **+ Ajouter**.
- **File de production** (`/gestion/commandes`) : bloc « 📦 Conditionnement » dans CHAQUE carte (sauf annulée / remboursée) → fenêtre
  `Conditionnement.jsx` (cartes à photo, kits colis verre / pack collier / pack bracelet, « Suggérés » selon l'emballage choisi par la cliente,
  quantités ±, calcul du gain en direct : encaissé − coût du produit (`productCosts.js`) − matériel − étiquette d'envoi − Stripe 1,5 % + 0,25 €).
  **Valider** = le stock baisse ; **Corriger** = l'ancien matériel est RENDU puis le nouveau décompté (jamais deux fois) ; **Retirer la validation**
  = tout est rendu. Étiquette d'envoi = estimation modifiable (colis / relais 6,12 €, bijou en lettre 4,45 €, retrait 0 €).
- **Données** : sections du blob `materiel` (liste + stock) et `materielUsage` (`{ [orderId]: { lines, matCost, gain, … } }`), fonctions
  `getMateriel / saveMaterielItem / recevoirMateriel / validerMateriel / annulerMateriel` en fin de `stock.js` (lecture FRAÎCHE + écriture
  ciblée), API `/api/admin/materiel` (GET `?orderId=` · POST `valider / annuler / item / recevoir`). Tant que rien n'est enregistré, le seed est servi.
- **Bénéfices** : le matériel validé est déduit commande par commande (tuile « Matériel d'emballage », `profit = CA − coût d'achat − matériel`).
  ⚠️ Ne PAS ressaisir en « Dépenses » les cartons / emballages déjà validés (double comptage) : c'est écrit sur la page.
- **Stocks de départ au 11/10** : sac 89 · boîte carrée 98 · boîte allongée 99 · microfibre 99 (100 achetés − colis déjà emballés lus dans les
  commandes ; 0ZH3LP9M pas encore emballé) ; cartons, chips, etc. = quantités achetées.
- **Tests** : `npm run test-materiel` (12 vérifications : décompte, correction idempotente, annulation, jamais sous zéro, réception, virgule, ajout)
  + test navigateur 390 / 1280 (page, fenêtre, kit colis → gain 6,68 € sur 1ZNESNSV, 0 erreur, 0 débordement). `tools/alias-loader.mjs` accepte
  maintenant les imports relatifs sans extension (nécessaire pour importer `stock.js` dans un test).
- **19/10/2026 — sac cadeau blanc et or à anses** (Amazon YAAVAAW, lot de 6 à 10 € → **1,67 € le sac**, stock 6, id `sacor`) : SEULEMENT pour les bracelets en boîte allongée (la boîte n'entre pas dans le petit sac), envoyé plié à plat. Kit « Pack bracelet · sac blanc et or » (`packbor`) à côté de l'ancien kit. Pack Bracelet : coût 2,95 → 3,62 €, gain 4,55 → 3,88 € (vendu 7,50 €). ⛔ Admin seulement : la photo et le Pack Bracelet du site ne changent pas (gérant : « tu touches pas le site »). Photo : recadrée dans SA capture Amazon le 22/10 (`public/materiel/sac-blanc-or.webp`, gérant : « pourquoi t'as pas mis la photo ? »), comme les autres articles du matériel ; admin seulement. `materielListe` ajoute maintenant les articles du code absents de la base.
- **PAS FAIT (à proposer)** : lien avec **Achats & factures** (l'IA ne propose que les produits du catalogue, pas ce matériel — pour l'instant « + Reçu »
  à la main) · décompte automatique à l'expédition · alerte « à racheter » dans le menu · pochettes lin 50 / 24, papier de soie (60 ?), boîtes bois :
  quantités et usages à confirmer par lui.
- **11/10/2026 soir — réponses du gérant aux 6 questions du matériel** : pochettes lin = **24** (celles de 50 archivées) · papier de soie = **60** feuilles · boîtes en bois 20×10×5 = **produit à vendre**, pas du matériel (archivées) · raffia = **10 g** par utilisation · **cartons : c'est le lot de 25 (25,4 × 20,4 × 15,3 cm, 1,12 € pièce) qu'il a acheté** (lot de 15 archivé ; il avait d'abord écrit « 15 » par erreur) · tailles du sac / microfibre / boîte allongée : encore « à saisir », il les donnera. Le kit « Colis verre » et le carton « suggéré » utilisent donc `carton25`. `saveMaterielItem` accepte maintenant `sug` (suggéré par défaut).

## ⏳ MAQUETTE « PRÉCOMMANDE — CÔTÉ GESTION » — 12/10/2026 (« Fais la maquette de la partie Gestion ») — RIEN en ligne
- Générateur `tools/maquettes/precommande-gestion.py <dossier css du site> <sortie>` (le dossier css = les 3 feuilles de nivcreation.fr, comme la maquette
  Matériel ; vraies classes `.ash-*` / `.file-*` / `.dash-chip`, seul `.pc-*` est neuf ; `.fragment.html` non commité). Photos = `docs/maquettes/assets/marque-pages/`.
  Testée Chromium 390 / 1280 : 0 débordement, 0 erreur JS, les 4 écrans joués (places, arrivage reçu, message, fiche atelier).
- **4 écrans** : ① **Fiche produit** (Produits & stock → panneau) : bloc « ⏳ Précommande » = case « Vendre en précommande », date d'arrivée prévue, délai de gravure
  après l'arrivée (5 / 7 / 10 j) → la phrase que lit le client est CALCULÉE (« Expédition à partir du <arrivée + délai> », jamais plus précise), **places par couleur**
  (= quantité commandée au fournisseur ; vendues / restantes ; couleur à 0 grisée sur la fiche, tout à 0 = plus de bouton), aperçu de ce que voit le client ·
  ② **File de production** : colonne « ⏳ Précommandes · en attente » AVANT « À préparer », bandeau d'alerte, KPI « places restantes », cartes avec chip
  « ⏳ Précommande · arrivage prévu le … », une ligne PAR marque-page (couleur + texte + dessin, idée C) et « Commencer la fabrication » GRISÉ · ③ **Précommandes**
  (nouvel écran sous Commandes) : une ligne par produit (places vendues / restantes, barre, encaissé, « presque épuisé »), bouton **« Arrivage reçu »** (passe toutes les
  commandes en « À préparer », fiche remise en vente normale, case décochée), « Prévenir les clientes » (= brouillon ouvert dans Messages clients, une cliente à la
  fois, JAMAIS automatique), « Rembourser une précommande » (seul cas : le fournisseur ne livre pas ; depuis la commande, Stripe ; la règle « jamais remboursé » ne
  vaut pas tant que rien n'est gravé) · ④ **Fiche atelier** : encadré rouge « ⏳ PRÉCOMMANDE — ne pas graver avant l'arrivage » (vert « à graver » après l'arrivage),
  « Vendu en plus » (boîte, textes, dessin), tableau une ligne par marque-page (couleur avec photo, texte en Allura, dessin, écriture).
- **Décisions prises dans la maquette (à valider)** : paiement immédiat · places par couleur · délai affiché calculé et large (jamais de date fine) · stock = places ·
  mail de confirmation reprend la phrase de la fiche · aucun envoi automatique à l'arrivage · remboursement seulement si le fournisseur fait défaut.
- **Reste ouvert** : panier mixte (précommande + article en stock : un colis à la fin ou deux envois ?) · prix de la boîte au port (boîte rigide = colis 6,90 €) ·
  vérifier le délai légal (date ou délai obligatoire ; 30 jours sinon). À la construction : champ produit `precommande:{arrivee, delaiJours, places:{couleur:n}}`,
  statut de commande `precommande` (avant `a_preparer`), action admin « arrivage-recu », `catalogAudit` signale une précommande dont la date d'arrivée est dépassée.

> **v2 (12/10, gérant : « tu mets toutes les précommandes dedans, tu mélanges pas avec les commandes normales, tu fais une nouvelle catégorie dans admin » + « touche pas
> le site »)** : « Précommandes » devient une CATÉGORIE À PART du menu de Gestion (groupe « Précommandes » : écran Précommandes + « Produits en précommande »), entre
> Commandes et Catalogue. La file de production NORMALE ne montre plus jamais une précommande (juste une ligne grise « 3 précommandes sont rangées à part → Ouvrir
> Précommandes »). L'écran Précommandes a SA PROPRE FILE à 3 colonnes : ⏳ En attente d'arrivage → À préparer (arrivées) → Expédiées ; « Arrivage reçu » déplace les cartes
> dans la 2ᵉ colonne de CE MÊME écran (jamais vers la file normale) ; les précommandes expédiées restent là aussi. Même artifact (version 2). Le site n'est pas touché.

> ✅ **ENREGISTRÉE TELLE QUELLE LE 12/10/2026 (« Enregistre la maquette », version 2 de l'artifact https://claude.ai/artifact/BBriuNsXydfiCN62JgsxUw)**. C'est CETTE version
> à reproduire le jour de l'« applique » : catégorie « Précommandes » à part dans le menu, file normale sans précommande, écran Précommandes avec le tableau des produits
> (places par couleur, arrivée, « Arrivage reçu », « Prévenir les clientes » = brouillon dans Messages clients, « Rembourser »), sa propre file à 3 colonnes, bloc
> « Précommande » sur la fiche produit (date d'arrivée + délai → phrase calculée, places par couleur), fiche atelier avec l'encadré « ne pas graver ». Ne pas la modifier sans sa demande.

## 🚚 BÉNÉFICES ET RATÉS AU VRAI PRIX D'ENVOI — ✅ EN LIGNE LE 27/10/2026 (gérant, capture Boxtal : « combien je perds avec les ratés… il y a un problème de calcul »)
- **Raté compté à la PIÈCE** (`Rates.jsx`, `piecesDe`) : avant, un verre raté d'un « Lot de 4 » coûtait le prix du lot entier (0AYWFAHI : 3 verres 47 cl
  = 62,16 € au lieu de 15,54 € ; Kim 0XMR9EAS : 1 flûte = 4,98 € au lieu de 2,49 €, corrigés avec l'action `corrigerRate`). Un lot propose la ligne de
  stock « À l'unité » de la même taille. Case « Il faut renvoyer un colis » → `envoi` (prix de la nouvelle étiquette) compté dans la perte (`perteRate`).
- 💸 **REMBOURSEMENTS FAITS DANS STRIPE RETIRÉS DES COMPTES — 27/11/2026 (gérant : « dans le bénéfice et ce qu'il faut déclarer, il faut que tu retires les trucs que j'ai remboursés ») — PRÉPARÉ en local, à pousser sur son « pousse »** : Gestion retirait déjà une commande « remboursée » / « annulée » et les remboursements partiels faits par SON bouton, mais ne voyait pas un remboursement fait directement dans Stripe (la commande restait comptée : ex. 0HJ7N3LV Dorian Fagot 78,32 €, toujours « livrée »). `src/lib/remboursementsPlan.js` (`planRemboursements`, pur : tout rendu → statut « remboursée » ; une partie → `rembourse` + `remboursements`, Stripe fait foi) + `src/lib/remboursementsStripe.js` (`syncRemboursementsStripe`, lit `stripe.refunds.list`, cagnotte ajustée, AUCUN e-mail, aucun remboursement fait) lancé par le battement une fois par heure (`claimJob("remboursementsStripe")`) ; `GET /api/admin/remboursements-stripe` = ce qui reste à corriger (lecture seule), `POST` = corriger maintenant. `npm run test-remboursements` (9). Après la mise en ligne : lancer le GET, lui dire la liste, puis le POST.
- ⚖️ **PLAINTE SIGNALCONSO, COMMANDE 1KC9OWWQ (Léane Bizot, leane.bizot06@gmail.com, cristal horizontal Moyen + socle, 93,70 €, 02/11/2026)** : réponse de l'atelier sur SignalConso le 26/11 (visible par la DGCCRF) : photo en basse définition, couple en pied, cristal fidèle ; **remboursement PARTIEL de 40 % = 37,48 €, elle garde le cristal**, en attente de son accord. 27/11 (gérant : « réduis aussi celui en cours de procédure ») : déclaré dans le bloc « Demande de retour » (Demandé, motif rendu). Puis, même jour, gérant : « je vais rembourser la totalité, tu mets comme si j'ai remboursé la totalité » → **montant 93,70 €**, déjà déduit des Bénéfices ; le montant à déclarer baisse seulement quand l'argent est rendu (bouton « Rembourser » : remboursement total → commande « remboursée »). Compte SignalConso de l'entreprise : création demandée le 26/11 (lien reçu dans la boîte).
- 💸 **COMMANDE REMBOURSÉE = SON ARGENT SORT DU CHIFFRE, SES PERTES RESTENT (27/11/2026, gérant : « par exemple les cristal, le carnet… par rapport au raté aussi, fais attention »)** — préparé en local avec le point au-dessus : avant, une commande « remboursée » / « annulée » disparaissait EN ENTIER des Bénéfices, donc ses pièces ratées aussi (0AYWFAHI Diane Cook : 3 verres ratés, 15,54 €, n'étaient plus comptés). Maintenant (`/api/admin/benefices`) : ni CA ni livraison, mais ratés + matériel validé toujours comptés, et si le colis était parti (`shippedAt` ou suivi) l'étiquette payée + le coût d'achat des pièces envoyées. Tuile « Remboursées » (N commandes, argent rendu, pertes gardées). Remboursements PARTIELS retirés du « à déclarer » des Bénéfices le mois où l'argent a été rendu (`series[].ca`, `remb`). Remboursés par le gérant dans Stripe, à vérifier par la lecture Stripe après la mise en ligne : 0HJ7N3LV (cristal, Dorian Fagot, 78,32 €) et 0W2UWAED (carnet, Elise Chezaubernard, 29,80 €). ⚠️ Un carnet déjà gravé puis remboursé = à déclarer en « Raté » par lui (non parti : seul le raté compte). L'étiquette de RETOUR payée par l'atelier n'est suivie nulle part.
- ⛔ **LES PRIX DE BOXTAL NE CHANGENT PAS LES PRIX DE LIVRAISON DES CLIENTES (gérant, 27/11/2026 : « et tu changes pas les prix de livraison »)** : un prix d'étiquette qu'il donne sert seulement au calcul des Bénéfices (`etiquetteEnvoi.js`). Ne jamais toucher pour ça à `shipping.js`, `panierPort.js`, `/api/checkout`, `/api/shipping-config` ni aux réglages Gestion → Livraison.
- 🚚 **27/11/2026 (capture Boxtal du gérant : « je te donne pour les prix pour mettre pour les calculs »)** : Mondial Relay point relais **4,90 € HT** pour un colis de 1 à 2 kg (cristal Moyen + socle, 1HSS46YO) et Chrono Shop2Shop **2,99 € HT** pour un bijou en boîte (0CD0IBOZ). `etiquetteEnvoi.js` : `poidsCommande(order, produitDe)` (poids d'après les lignes de stock payées, socle compris) → Mondial Relay 3,14 € HT jusqu'à 1 kg, 4,90 € HT au-delà (au-delà de 2 kg : palier inconnu, libellé « à corriger ») ; Chrono Shop2Shop 2,99 € HT jusqu'à 1 kg. Prix réels saisis sur les deux commandes (`etiquetteReelle` 5,88 € et 3,59 € TTC). PRÉPARÉ en local, à pousser sur son « pousse ». Paliers Boxtal toujours inconnus : Mondial Relay 2 à 3 kg et plus, Chrono Shop2Shop au-delà de 1 kg, colis à domicile.
- **Prix d'étiquette** = source unique `src/lib/etiquetteEnvoi.js` (prix Boxtal HT × 1,2) : Mondial Relay 3,77 € · Colissimo point retrait 6,31 € ·
  lettre suivie 4,45 € · colis domicile 6,12 € (estimation) ; utilisé par Conditionnement, les ratés et Bénéfices.
- **Bénéfices** = CA produits + livraison payée − étiquettes − achat − matériel − ratés (avant, la livraison était dite « neutre »). Étiquette = celle
  saisie à « Valider », sinon le prix du mode d'envoi. La page plantait (500) quand `order.stock` était en texte : corrigé dans `unitCostForItem`.
- ⚠️ 35 lignes vendues sans coût d'achat connu (bijoux, carafe, devis…) et des lignes « Livraison » de devis comptées comme produits : bénéfice trop haut.

## ✗ PIÈCE RATÉE / À REFAIRE + CONDITIONNEMENT DANS L'ATELIER — 12/10/2026 ✅ EN LIGNE (1er déploiement en échec Firebase à 2 min 11, réussi au 2e essai c30ace8)
> Gérant : « il faut que les packaging soient aussi dans l'Atelier de gravure… et si je grave mal et je recommence, pour chaque
> produit commandé, un truc “raté / à refaire”, je dis combien, il faut que ça diminue le stock automatiquement ».
- **Page Atelier** (`/gestion/atelier`) : chaque carte d'article a maintenant le bloc **📦 Conditionnement** de sa commande
  (même composant et même fenêtre que la file de production) + le bouton **« ✗ Raté — à refaire »**.
- **File de production** : le même bouton sous chaque article des commandes « à préparer » / « en fabrication ».
- **Raté** (`src/components/admin/Rates.jsx`) : quantité (±), ligne de stock à baisser (proposée = celle que la commande a
  décomptée au paiement, `o.stock` ; le verre à vin affiche la taille « 36 cl · Lot de 2 »), coût perdu prérempli
  (`VARIANT_COSTS`, modifiable), note facultative. Enregistrer = le stock du produit baisse (jamais sous zéro ; stock non
  suivi = rien retiré, perte gardée). « Annuler » rend exactement ce qui était sorti.
- **Données** : section `rates` du blob (`ajouterRate` / `annulerRate` / `getRates` en fin de `stock.js`, stock lu en FRAIS),
  API `/api/admin/materiel` (POST `rate` / `annulerRate`, le GET renvoie aussi `rates` et `stock`).
- **Argent** : la perte est retirée du gain de la commande (bloc Conditionnement + calcul de la fenêtre) et des Bénéfices
  (tuile « Pièces ratées », `profit = CA − achat − matériel − ratés`).
- Vérifié : build OK · `npm run test-materiel` 17 vérifs · navigateur (commande simulée) 390 / 1280 px, atelier + file de
  production : stock 7 → 5, perte 12,96 €, 0 erreur, 0 débordement.

## 🔎 PRODUIT COMMANDÉ EN DÉTAIL DANS TOUT L'ADMIN + LIVRAISON DÉTAILLÉE — 13/10/2026 (« pousse », EN LIGNE)
> Gérant : « dans la fiche de gravure je veux les produits en détail… comment tu veux que je sache si le verre de vin fait
> quelle centilitres… tout le site, il faut que ça soit bien détaillé dans l'admin » + « là je choisis quoi comme mode de
> livraison » (cristal 1P5XZKRP payé en Express Chronopost, affiché « Domicile »).
- **`src/lib/detailProduit.js`** : `varianteCommandee` / `detailVariante` / `detaillerCommande` retrouvent la variante EXACTE
  (1. `variantId` enregistré avec la commande, 2. lignes de stock payées `order.stock`, 3. titre unique) et donnent
  « 47 cl · Lot de 2 ». Si rien ne tranche : « ⚠️ taille non enregistrée (36 cl ou 47 cl) : à vérifier avec la cliente ».
- `/api/admin/orders` renvoie chaque commande passée par `detaillerCommande` → `spec[].variantDetail` + `variantId`,
  `items[].variantDetail`. Affiché : page Atelier, fiche atelier (écran + papier), tableau « À graver », « Vendu en plus »,
  fiche commande, file de production, fenêtre « Raté ». L'aperçu du verre (`GlassPreview`) suit enfin la bonne taille.
- **Nouvelles commandes** : `/api/checkout` écrit la taille dans la description Stripe (« 47 cl · Lot de 2 », donc e-mails
  et Gestion) et `variantId` dans les réglages ; l'alerte 🛎️ affiche la variante exacte.
- **File de production** : bloc « 🚚 » sur chaque carte : mode exact payé + prix, Express en rouge « à graver EN PRIORITÉ »,
  adresse de l'étiquette ou point relais choisi (le point relais ne s'affichait jamais : `relaisPoint` est un texte).
- **Boxtal, rappel** : Express payé = **Chrono 18** (dépôt bureau de poste / Pickup, livré à domicile le lendemain avant 18 h),
  jamais une offre « Relais » / « Point retrait » / « Access Point ». « Chrono 18 collecte » = enlèvement chez lui (plus cher).

## 🛒 COMPTEUR DES PANIERS ABANDONNÉS REFAIT — 14/10/2026 (« pourquoi il y a autant d'abandons ? » → « refais le compteur »)
- Avant (Gestion → Finances → Visiteurs) : « abandons » = clics « Ajouter au panier » − retours sur /merci → gonflé (un panier de
  3 articles payé = 2 abandons ; une cliente qui paie sans revenir sur /merci = 1 abandon).
- Maintenant : **ventes = vraies commandes de la boutique** (`/api/admin/analytics` lit `getSiteOrders`, hors test et devis,
  `src/lib/statsVisites.js` → `ventesParJour`) ; **paniers et paiements = des PERSONNES**, une fois par visite (`trackOnce` →
  événements `cart_open` / `checkout_session`, champs `cartSessions` / `checkoutSessions` de `siteAnalytics`) ;
  `bilanPaniers` ne compte que depuis le 1er jour du nouveau compteur et sépare « partis au paiement » / « avant ».
  L'entonnoir devient Visiteurs → Ont rempli un panier → Sont allés au paiement → Ont acheté. `npm run test-stats` (8 vérifs).
- Réponse donnée le même jour sur la livraison : le tarif trop haut est **verres à domicile 11,90 € pour 1-2 verres**
  (`GLASS_TIERS`) ; pistes proposées (7,90 € / offert dès 45 € / afficher le relais 4,90 € sur les fiches), RIEN changé.

## ⏱ DATE LIMITE D'EXPÉDITION EN JOURS OUVRÉS + CALENDAIRES — 26/10/2026 (gérant : « si j'envoie tout demain je suis dans les temps ? … affiche les deux, ouvrables et non ouvrables »)
- La date affichée sur une commande = le jour du paiement ; Gestion ne calculait AUCUNE date limite. Maintenant `src/lib/delaiCommande.js`
  (pur, `npm run test-delai`, 13 vérifs) : promesse du site = 5 jours ouvrés de fabrication (lun.–ven., sans les jours fériés français,
  Pâques calculé), à partir du lendemain de la commande (+1 jour sans « fabrication immédiate », les 24 h pour modifier).
- **Les DEUX dates sur la carte** (gérant, 26/10 : « c'est là que tu dois afficher les deux dates, pousse ») : ligne 1 « À expédier au plus tard : mer. 28 oct. (jours ouvrés) · lun. 26 oct. (jours calendaires) » (`limiteCal` = départ + 5 jours calendaires), ligne 2 « Encore N j ouvrés · écoulés : … ». La couleur suit les jours ouvrés (ce que le site promet).
- `DelaiCommande.jsx` sur chaque carte de la file de production et en tête de chaque fiche complète : « À expédier au plus tard le … (encore
  N j ouvrés / dernier jour / dépassé de N j ouvrés) · écoulés : N j ouvrés · N j calendaires » (vert / orange / rouge) ; une commande partie
  affiche « Expédiée en N j ouvrés · N j calendaires · dans les temps / après la date limite ».

## ✏️ CORRIGER LE NOM / L'ADRESSE DE LIVRAISON D'UNE COMMANDE — ✅ EN LIGNE LE 02/11/2026 (« pousse », commande 04AT1IG4 Villa Marquis)
- Gestion → commande → « Copier pour Boxtal » → **« ✏️ Corriger le nom ou l'adresse »** (nom, société / établissement, adresse, complément,
  CP, ville, téléphone). API `POST /api/admin/orders {id, action:"livraison", shippingName?, shippingCompany?, line1?, line2?, postal_code?, city?,
  customerPhone?}` ; l'état d'avant est gardé une fois dans `livraisonCorrigeeDe`. La société (`shippingCompany`) s'affiche dans Boxtal (ligne
  « Société »), la file de production, la fiche commande, la fiche papier et les étiquettes La Poste.
- 04AT1IG4 corrigée : Chloé Faussone · Hôtel Villa Marquis · 35 rue Jean Goujon, 75008 Paris · 07 77 49 14 95 (avant : « Chloe faussone », 06 19 12 30 49).

## ⚠️ NOM MANQUANT AU PAIEMENT SIGNALÉ PARTOUT — 10/11/2026 (commande 07UNS8IG : adresse tapée dans le champ « nom », aucune alerte ; gérant : « t'as dû m'alerter avant ») — ✅ EN LIGNE LE 10/11/2026
- `nomManquant(order)` (`nomLivraison.js`) : nom vide ou adresse dans le champ nom → `{manquant, ecrit, propose, source}` (devis, client, puis payeur).
- Webhook Stripe : si le nom manque, relit le paiement (`latest_charge`) → nom du payeur PayPal (`paypal.payer_name`) ou du titulaire de la carte,
  gardé sur la commande (`payeurNom`, `payeurSource`) ; e-mail 🛎️ : objet « ⚠️ NOM MANQUANT · » + encadré rouge en tête (nom proposé ou « demande-lui le nom »).
- File de production : pastille rouge « Nom manquant · proposé : X » + filtre « Alerte ». Boxtal : rouge si aucun nom, orange si un nom est repris (à confirmer).
- Les commandes d'avant n'ont pas `payeurNom` : elles affichent « demander le nom » jusqu'à la correction (« ✏️ Corriger le nom ou l'adresse »).
- **Nom de LIEU à la place du nom (10/11/2026, 0FUPET23 « Résidence fond Vert » : l'étiquette sortait sans le nom de la personne ; gérant : « oui ajoute-le et pousse »)** :
  `estUnLieu` / `pasUnNomDePersonne` (`nomLivraison.js` : résidence, EHPAD, hôtel, société, école…) → même alerte rouge (motif « lieu », `texteNomManquant`),
  payeur PayPal / carte relevé aussi ; le lieu passe sur la ligne « Société » (Boxtal) / sous le nom (étiquette La Poste, `nomLivraison().lieu`). 0FUPET23 corrigée
  à la main : Halid Ibouroi · Résidence fond Vert · Rue des Cédrats (SANS numéro). Étiquettes (`etiquettes.js`, page, CSS) NON touchées depuis le 06/11 (48/48 tests).

## 🚫 DEVIS « PAS DE CODE PROMO » — ✅ EN LIGNE LE 29/11/2026 (gérant, devis remisé de 15 % de Lucas Rual : « il faut pas qu'il utilise le code 10 %… pour d'autres clients aussi… appliquer »)
- Case « Pas de code promo » dans Gestion → Devis (à la création ET sur chaque devis non payé). Champ `sansCodePromo` du devis (`updateQuoteSansCode`, action `sansCode` de `/api/admin/quotes`).
- Effet : champ code promo caché sur `/document/<id>` (`DocumentActions` `sansCode`), refus dans `/api/quote-promo` et `/api/quote-pay`, et dans `/api/checkout` quand ce devis est au panier (tout code sauf carte cadeau `kind:"cadeau"`).

## 🎨 PHOTOS DE COULEUR POUR GESTION SEULEMENT — 29/11/2026 (gérant : « tu fais rien sur le site, tu mets que pour moi dans admin »)
- `src/lib/photosCouleurGestion.js` (table slug → couleur → photo) lue par `photoCommandee` (detailProduit.js) : fiche commande, file, Gardien (« photo-couleur »). La fiche produit des clients ne la lit PAS (elle ne lit que `variant.image` / `images`).
- Photos dans `public/gestion-couleurs/` : enveloppe (doré, argent, or rose), médaillon (argent, doré découpé, bicolore), silicone (argent découpé, noir), cœur (or rose, argenté, multicolore découpés) ; cuir tressé et cœur doré = photos déjà sur le site. Planche montrée le 29/11. `npm run test-photo-couleur` (127, liste des produits sans photo = vide).

## ⚠ CLIENTS À SURVEILLER — ✅ EN LIGNE LE 30/11/2026 (« Pousse », 17be4ccc)
- Gérant : « tu me mets une alerte… quand elle commande, faire attention à la personne parce qu'elle a déjà demandé un remboursement… tous les gens qui demandent des remboursements ou envoient des mails en disant que c'est pas bien fait ».
- `src/lib/clientsASurveiller.js` (calcul pur) : problèmes d'une commande = demande de retour (tout motif), commande remboursée, remboursement partiel, litige. Même client = même e-mail (Gmail : points et « +… » ignorés) OU même nom + même code postal.
- `/api/admin/orders` (GET) ajoute `clientASurveiller` (problèmes des AUTRES commandes du client) ; `chipsDe` met en tête la pastille rouge « ⚠ Client à surveiller … » dans la file ET la fiche commande.
- Une réclamation reçue par mail doit être rangée comme « demande de retour » dans la fiche pour compter.
- Testé sur les vraies commandes : 4 commandes à problème (0W2UWAED, 1KC9OWWQ, 0HJ7N3LV, 0AYWFAHI), aucun client revenu pour l'instant ; test fictif avec l'e-mail de Dorian écrit avec des points = alerte OK.

## 🧾 URSSAF OCTOBRE 2026 DÉCLARÉE LE 30/11/2026 (21 h 10) — ET RÈGLE DES REMBOURSEMENTS
- Déclaré par le gérant : BIC ventes **803 €** → l'URSSAF calcule **109 €** (≈ 13,6 %), pas 99,58 € comme Gestion (12,3 % + 0,1 %) : il y a d'autres lignes (sans doute versement libératoire 1 % + taxe chambre des métiers ≈ 0,2 %, NON vérifié) → demander le détail au gérant et corriger `regl` dans Gestion.
- Marquer « octobre déclaré » dans Gestion : refusé par le contrôle automatique de cette session → à faire par le gérant (case du rappel URSSAF) ou sur son accord.
- ⛔ Gérant : « oublie pas que tu dois enlever les remboursements ». Méthode retenue : une commande remboursée sort du chiffre du mois où elle a été PAYÉE (Gestion le fait déjà). Octobre a donc déjà été déclaré SANS Dorian Fagot (0HJ7N3LV, 78,32 €) ni Diane Cook (0AYWFAHI, 78,21 €) → ne PAS les retirer une 2e fois en novembre.
- Novembre (à déclarer avant le 31/12) : relire le chiffre de Gestion › Comptabilité le jour même (4 418,19 € au 30/11 à 21 h, remboursées déjà retirées : Elise 0W2UWAED…) et revérifier les remboursements faits entre-temps (ex. Léane Bizot 1KC9OWWQ si remboursée).

## 🚨 BASE DE DONNÉES FIRESTORE OUVERTE À TOUT INTERNET — TROUVÉ LE 01/12/2026 — ✅ FERMÉE LE 01/12 (règles « if false » publiées par le gérant ; vérifié : 403 partout, site + Gestion OK ; l'ancienne règle « if true » disait « ton app fonctionne sans connexion Google » : une autre appli écrivait backup/master, dernière fois le 23/10/2026) (test des « 14 failles », vidéo envoyée par le gérant)
- Sans aucune clé, `https://firestore.googleapis.com/v1/projects/niv-creation/databases/(default)/documents/<collection>` répond 200 et donne les documents :
  siteOrders (noms, e-mails, téléphones, adresses des clients), siteQuotes, siteUploads (photos des clients), siteConfig (29 documents : adminAuth, bat, comms, cagnotte, journal…), backup/master. Écriture NON testée (jamais tester une écriture sur la vraie base), probablement ouverte aussi (règles « mode test »).
- Le site n'utilise QUE firebase-admin côté serveur (aucun SDK Firebase dans le navigateur) → des règles « tout refuser » ne cassent rien.
- À FAIRE PAR LE GÉRANT (console Firebase, projet niv-creation → Firestore Database → Règles) : remplacer par
  `rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { match /{document=**} { allow read, write: if false; } } }` puis Publier ; ensuite je revérifie (doit répondre 403). Puis changer les mots de passe de Gestion (gérant + assistant).
- Autres constats du même test : ⚠️ /api/upload accepte les images SVG et /api/img les renvoie en image/svg+xml sur nivcreation.fr (script possible) ; ⚠️ aucune limite d'essais sur le mot de passe de Gestion. OK : gestion fermée sans clé, prix / quantités recalculés par le serveur (1 à 99), webhook Stripe signé, commandes créées seulement par le webhook, codes promo revérifiés au paiement, aucune clé secrète dans le navigateur ni dans l'historique git, étiquettes échappées.

## 🏷️ LIBELLÉ DES OPTIONS PAYANTES DANS LES COMMANDES — 01/12/2026 (gérant : « corrige les libellés, faut que ça soit correct, partout, même pour les prochaines commandes »)
- Constat (1W6XW5OA) : « 0 gravure(s) en plus (+24.90 €) » pour un socle LED (19,90) + un texte (5).
- Prochaines commandes : `engravingExtra` renvoie `details` (option par option) et le paiement écrit `libelleSupplements(extra)` → « Avec socle LED (+19,90 €) · Texte à graver (+5,00 €) ».
- Commandes déjà passées : `detaillerCommande` réécrit l'affichage à partir des réglages de la commande (rien changé en base) ; sinon « Options (+X €) ».

## 📈 « À RECOMMANDER » (Gestion › Stock & achats) — ✅ EN LIGNE LE 01/12/2026 (« Applique ») — page `/gestion/a-recommander`, calcul `src/lib/aRecommander.js`, CSS `.rc-*` (globals.css)
- Gérant : « donne-moi les bijoux les mieux vendus pour que je recommande… fais une page pour les produits les mieux vendus… dis-moi avant de faire » → « Oui » (maquette).
- Maquette v1 : https://claude.ai/artifact/EUosaUWvphH3ccwj53KSPt — générateur `tools/maquettes/a-recommander.py` (données : `/api/admin/ventes-produits` + stock par couleur `/api/admin/products`, script scratchpad `reco-data.mjs`).
- Contenu : produits du plus vendu au moins vendu, photo, vendus + 30 derniers jours, chaque couleur vendue avec son stock, alerte rouge si une couleur vendue a ≤ 2 en stock, « autres couleurs en stock », filtres Tout / Bijoux / Verres / Cristal / Autres + « Seulement à recommander ». Verres = « stock non suivi ».
- Relevé du 01/12 : 39 produits vendus, 5 à recommander (cordon noir/boucle noire 1, gourmette noir 1, collier plaque argenté 2, breloque doré cœur 2, médaillon pivotant argenté 2).

## 🌙 RAPPORT DU SOIR — 01/12/2026 (« tous les soirs à 22 h… tu me fais un rapport le lendemain quand je te dirai rapport »)
- Tâche programmée `trig_014ZDjskuhPutKMVb2CzovzN`, « Rapport du soir Niv Création », `CRON_TZ=Europe/Paris 4 22 * * *`, elle revient dans la session du gérant.
- Elle lit toutes les commandes du jour + celles à préparer / en gravure (texte gravé, emoji, « ... », police, image rangée, adresse, point relais, options payées, date limite), lit Gmail des 24 h (lecture seule), range ce qui se range sans envoi, écrit `docs/rapports/rapport-AAAA-MM-JJ.md` et le commit en local.
- Jamais : envoi client, changement du site, push, message au gérant. Il demande « rapport » le lendemain → je lui donne le rapport de la veille, court et en français simple.

## 📦 MAQUETTE « À RECOMMANDER » v2 : « EN COURS » PAR COULEUR — 01/12/2026 soir — EN ATTENTE DE SON AVIS, RIEN en ligne
- Gérant : « tu dois dire combien de bracelets en cours… à préparer, en préparation… tu mets un total, c'est pas expédié… comme ça je peux calculer combien de stock il me reste ».
- Maquette https://claude.ai/artifact/18GXCuCmjkaqBoF9dd86BV (générateur `tools/maquettes/a-recommander-v2.py`, données vraies : commandes « à préparer » + « en gravure »).
- Par couleur : vendus · **en cours** (bleu) · en stock · **dans l'atelier = en stock + en cours**. Case « En cours » en haut (41 le 01/12), bouton « Seulement en cours », par produit « N en cours ».
- Fait vérifié dans le code : le stock de Gestion **baisse au paiement** (webhook Stripe `decrementMany`), donc « en stock » a déjà retiré les commandes en cours.
- Pour l'appliquer : `/api/admin/ventes-produits` doit garder `statut` (aujourd'hui retiré), `aRecommander` compte `enc` par variante (statut "", a_preparer, en_gravure), page + CSS comme la maquette.
- ✅ v2 EN LIGNE le 01/12/2026 soir (« OK applique », 4f62e01d) : `ventes-produits` garde `statut`, `aRecommander` donne `enc`, `atelier`, `enCours`.
- Gérant : « dans l'atelier = la totale, en cours + stock » (oui).

## ✏️ « À RECOMMANDER » v3 : CORRIGER « DANS L'ATELIER » — ✅ EN LIGNE LE 01/12/2026 soir (« Applique »)
- Gérant : « tu peux faire en sorte que je peux modifier dans l'atelier si j'en ai un ou deux en plus, puis ajouter ».
- Maquette https://claude.ai/artifact/K7qaSJqi8ypVdCFnGFj8fF (`tools/maquettes/a-recommander-v3.py`) : − / chiffre / + sur « dans l'atelier », ligne bleue « +2 → le stock passera à 7 » + bouton « Enregistrer ». Jamais moins que « en cours ».
- Pour l'appliquer : POST `/api/admin/stock` {variantId, stock = atelier − en cours} (déjà journalisé, « Rétablir » possible) ; il faut le `variantId` de chaque couleur dans `aRecommander`.
- 🔧 01/12/2026 soir — CORRIGÉ ET EN LIGNE (« vérifie s'il y a d'autres problèmes comme ça sur les autres produits et mets en ligne ») :
  1. Stock lu pour TOUT produit avec un stock chiffré (sauf verres) : marque-pages, carnet, gobelet, déco de Noël « dessin » l'ont maintenant. Ventes rangées sous le vrai modèle (marque-page « … · Amandier en fleurs » → Amandier ; carnet « Couleur Marron · Couverture » → Marron).
  2. Commandes sur devis (lignes sans produit) : `ventes-produits` renvoie `devisStock` (pièces retirées du stock par stockId). StockId d'un seul modèle → compté comme vente (ex. collier plaque argenté 1FGALXAA) ; stockId commun (blocs de cristal) → compté dans « en cours » commun (ex. DEV-1573 de Lucas : 3 Petits + 1 Moyen).
  3. Blocs de cristal = stock COMMUN au vertical, à l'horizontal et au déjà gravé : « dans l'atelier » = stock + tout l'en-cours de la même pièce (ligne « pièce commune à d'autres produits : N en cours en tout »).
  4. ⚠️ Bug du − / + : il enregistrait sous l'identifiant de la couleur et pas sous la clé du stock (`stockId`) → faux pour le cristal (bloc-cristal-*). Corrigé (POST `variantId: c.sid`). Journal vérifié : aucune correction faite avec ce bouton avant la correction.

## 🔑 CLÉ DU STOCK UNIQUE + CONTRÔLE AUTOMATIQUE DU STOCK — ✅ EN LIGNE LE 01/12/2026 nuit
- Gérant : « je veux que tu corriges tout et je veux plus encore le même problème… regarde sur Internet… prends un par un dans l'admin, vérifie, compare, corrige ».
- Modèle des grandes boutiques (Shopify : Disponible + Engagé = En main ; une seule clé par pièce, les lots / pièces communes décomptés sur la pièce) = ce que fait « À recommander » : en stock + en cours = dans l'atelier.
- Revu un par un : paiement (clé = stockId ✓), webhook Stripe (✓), réception d'achats (✓), page Stock (✓), Inventaire (✓), Recomptage (✓), Fêtes (✓), journal « Rétablir », création de produit (`/api/admin/catalog` écrivait sous `v.id` → corrigé `v.stockId || v.id`), « À recommander » (corrigé).
- `src/lib/cleStock.js` : `/api/admin/stock` traduit TOUJOURS l'id reçu vers la clé du stock (une variante qui partage sa pièce ne peut plus écrire à côté). Le journal note la vraie clé.
- Chaque ligne de commande porte `variantId` (pris dans ses réglages) → `ventes-produits` le renvoie → « À recommander » relie les ventes au stock par l'identifiant exact (136 lignes sur 137), le texte seulement pour les anciennes.
- `npm run test-stock` (`tools/tests/stock-coherence.mjs`, aussi dans `audit-complet`) : clés traduites, aucune NOUVELLE clé de stock lue par personne, aucun stock négatif, chaque article suivi vendu depuis le 10/11 a bien fait baisser le stock (66 vérifiés, 0 erreur le 01/12).
- Anciennes clés jamais lues gardées (rien effacé) : cristal-h-*/cristal-v-* (10 chacune, les vraies = bloc-cristal-*), sil-*-sans/-texte, gourm-*, rond-*, bougeoir-lotus-grave.
- ✅ CASE « REMETTRE LES PIÈCES EN STOCK » (gérant : « oui, ajoute la case remettre en stock », 01/12/2026) : dans « Annuler la commande » (fiche commande, carte de la file, ancienne page) et « Rembourser » (remboursement TOTAL seulement). JAMAIS cochée d'office (pièce gravée = perdue). `src/lib/remiseStock.js` : remet exactement `order.stock` (seulement les stocks suivis), UNE fois (`order.stockRemis`, `stockRemisPieces`), noté au journal et dans la fiche (« Pièces remises en stock »). « Rétablir » une commande annulée reprend ces pièces.

## 📦 AGENT « GESTIONNAIRE DE STOCK » — ✅ EN LIGNE LE 01/12/2026 nuit (« Oui mets en ligne » ; demande : « crée un agent, préparateur de commande ou gestionnaire de stock, son boulot c'est surveiller comme les autres agents, vérifier les stocks, mettre à jour, toutes les cinq heures »)
- `src/lib/gestionnaireStock.js` : `analyserStock` (pur, aussi utilisé par `npm run test-stock`) + `runGestionnaireStock` ; battement `claimJob("gestionnaireStock", 5 h)` ; rapport `jobNotes.gestionnaireStock`.
- Il CORRIGE seulement : une vente payée depuis le 10/11 dont la pièce suivie n'a pas baissé le stock → retirée une fois (`order.stockCorrige`), au journal. Il SIGNALE : stocks bas (≤ 2) de ce qui se vend, ruptures, pièces en cours, annulées / remboursées sans remise en stock (30 j), clé inconnue, stock invalide. Verres exclus.
- Fenêtre « Gestionnaire de stock » dans « Tes agents » (accueil de Gestion, `rapportAgents.js`) + bloc en haut de « À recommander » avec « Vérifier maintenant » (`/api/admin/gestionnaire-stock` GET / POST {action:"lancer"}).
- 1er essai sur les vraies données (01/12) : 0 vente oubliée ; 5 stocks bas (collier plaque argenté 2, médaillon pivotant argenté 2, gourmette noire 1, gobelet rose 1, breloque doré cœur 2) ; 39 pièces en cours ; 0W2UWAED (carnet noir remboursé) pièce pas remise.

## 🚀 FABRICATION PRIORITAIRE — ✅ EN LIGNE LE 02/12/2026 (gérant : « vas-y mets en ligne », maquettes panier v23 + fiche v10)
- Calculs : `src/lib/prioritaire.js` (PRIO 9,90 / 17,90 = prix du gérant ; jourDepot, fenetreWeekend, optionsDisponibles, etatPrio, transporteurPrio 18 h La Poste / 19 h Mondial Relay — autres points relais = 18 h par défaut) ; tests `npm run test-prioritaire` (jours fériés, Noël, Pâques, heure d'été).
- Réglages : `settings.prioritaire {semaine, weekend}` (allumés par défaut) → page Gestion › Réglages › « Fabrication prioritaire » (`/gestion/fabrication-prioritaire`), journal ; public via `/api/shipping-config` (`prioritaire`).
- Panier : `src/components/PrioritaireChoix.jsx` (jamais cochée d'office, week-end = 2 options, règles repliées, rien en mode vacances ni en retrait main propre) ; ligne « Fabrication prioritaire » + total.
- Paiement : `api/checkout` revérifie (409 si plus proposée), ligne Stripe à part (metadata.prio), metadata prioritaire/prioJour, code % converti en montant fixe (l'option jamais remisée), pas de code sur la page Stripe avec l'option, pas de question « lancement » (fabrication immédiate d'office).
- Webhook : `order.prioritaire {type, nom, prix, payeLe, jour, jourTexte}`, ligne de l'option HORS `items` (montant dans prioritaire.prix), immediateStart = true, bandeau rouge + objet « 🚀 PRIORITAIRE (WEEK-END) — » du mail atelier, notification téléphone, encadré dans le mail client avec la date.
- Gestion : file = 🚀 en tête (la plus proche de sa limite d'abord), carte rouge, pastille avec compte à rebours / « ⚠ dernier dépôt possible » (< 3 h) / « ⚠ EN RETARD — rembourser les X € » ; fiche commande = `PrioBloc` (pause « aperçu à faire valider » → action `prioApercu` de /api/admin/orders, « ✓ Le client a validé l'aperçu » → nouvelle date ; bouton « Rembourser les X € » = remboursement partiel habituel) ; ligne 🚀 dans Paiement ; accueil = « 🚀 N commandes prioritaires à expédier ».
- Fiche produit : `src/components/DatesExpedition.jsx` dans ProductDetail (02/12 : SEULEMENT la ligne 🚀, la ligne 📦 « date normale » retirée à la demande du gérant ; pas sur les fiches « créateur » à bouton propre). Espace client : date promise (jour seul). CGV : article 5 bis + ligne à l'article 5, mise à jour « 2 décembre 2026 ».
- Pas fait (pas décidé par le gérant) : nombre maximum par jour, produits exclus.

## ⚡ MAQUETTE « FABRICATION PRIORITAIRE » — 01/12/2026 nuit — (historique de la maquette, mise en ligne le 02/12 : voir au-dessus)
- Gérant : « on peut mettre une option en priorité payante ? » → recherche des prix (Verre Créations « Traitement Express Atelier » 15 € d'après la recherche, Etsy 1 à 65 $, souvent ~10 $ ; beaucoup de boutiques FR gravent en 24-72 h sans supplément et font payer Chronopost) → **prix donné par le gérant : 9,90 €** ; délai choisi : **« je crois que ça peut marcher pour 24 heures »**.
- Maquette https://claude.ai/artifact/Nsr5YT2H2AGKdAvzpUTtJp (vraie page panier capturée : `node tools/maquettes/capture-page.cjs http://localhost:3457/panier tools/maquettes/fabrication-prioritaire-scenario.cjs <sortie>`) : case « ⚡ Fabrication prioritaire +9,90 € » cochable, « gravée et expédiée sous 24 h ouvrées (lun-ven, hors fériés) », fabrication immédiate (plus modifiable), aperçu à valider → les 24 h partent de la validation, « le délai de livraison dépend du transporteur, pas de nous » ; ligne au récapitulatif ; encadré e-mail de confirmation ; badge rouge « ⚡ PRIORITAIRE » en tête de la file de Gestion.
- v2 (même lien) — gérant : « il y a déjà ce ⚡ » (fabrication immédiate, gratuite) → « garde les deux, quand je reçois la commande il faut que ce soit différent, dès que je vois je sache que c'est priorité » : option = 🚀 (⚡ reste la fabrication immédiate, cochée d'office avec la prioritaire). Mail « nouvelle commande » au gérant : objet « 🚀 PRIORITAIRE — Commande … » + gros bandeau ROUGE tout en haut « 🚀 COMMANDE PRIORITAIRE — À EXPÉDIER AVANT <date heure> » ; Gestion : carte rouge en tête de file (rouge = prioritaire, doré = ⚡ immédiate, blanc = normale) + case « 🚀 Prioritaires à expédier » sur l'accueil ; notification téléphone « 🚀 PRIORITAIRE ».
- Règle du gérant (01/12 nuit) : « si les gens commandent à midi aujourd'hui, il faut que ça parte avant midi le lendemain » = 24 h ouvrées à la minute près (vendredi 12 h → lundi 12 h) ; « parti » = DÉPOSÉ chez le transporteur + marqué expédiée avec le suivi (la livraison ne compte pas). Exemple ajouté dans la maquette (v4).
- ⚠️ CHANGÉ (gérant : « fais 48 heures et remboursement si on dépasse le délai ») : **48 h ouvrées** (mardi 12 h → jeudi 12 h ; vendredi 12 h → mardi 12 h), « déposée chez le transporteur » ; **9,90 € remboursés si on dépasse** (sa faute) ; + « vérifiez votre texte », transporteur (retards, grèves, incidents) exclu. Gestion : carte « ⚠ EN RETARD — rembourser les 9,90 € » avec bouton de remboursement partiel. Maquette v3 (même lien, version 5). Prix 9,90 € gardé.
- v4 (gérant : « mets un compte à rebours, et pour le vendredi si les gens commandent ça partira lundi ») : au panier, date limite calculée EN DIRECT (48 h ouvrées sans sam./dim./fériés, `tools/maquettes/fabrication-prioritaire-compte.js`) ; compte à rebours dans Gestion (carte rouge « reste 27 h 59 min ») et dans l'espace client ; exemples : vendredi 12 h → MARDI 12 h (48 h ouvrées), week-end → départ lundi 0 h. ⚠️ Le gérant a dit « vendredi → partira lundi » : avec 48 h ouvrées c'est MARDI — lui ai signalé, à confirmer.
- Fiche produit (gérant : « quand les gens viennent sur les produits, ils savent quand ce sera expédié s'ils commandent maintenant, et en dessous avec l'option ce jour-là ») : maquette https://claude.ai/artifact/3MNgA8gywJaFAW4DA1KY8a (`tools/maquettes/fiche-date-expedition-scenario.cjs` + `fiche-date-expedition.js`) — sous « Ajouter au panier » : « 📦 Commandée maintenant, expédiée entre le <J+3 ouvrés> et le <J+5 ouvrés> » (départ le lendemain : 24 h pour modifier, comme delaiCommande.js) + « 🚀 Vous êtes pressé ? Avec la Fabrication prioritaire (+9,90 €, à cocher dans le panier) : déposée au plus tard le <48 h ouvrées> » + « hors week-ends et fériés, livraison = transporteur ». Dates en direct.
- ⚠️ RÈGLE DU VENDREDI CORRIGÉE (gérant : « non, les commandes passées jusqu'à vendredi minuit, ça sera expédié lundi ») : toute commande prioritaire du vendredi (0 h → minuit) → déposée le LUNDI (jour ouvré suivant), au plus tard 23 h 59 ; autres jours = 48 h ouvrées ; samedi/dimanche → délai démarre lundi 0 h (déposée avant mercredi 0 h). `limiteRegle` dans les deux .js de maquette (panier v5 + fiche v2).
- 🌙 HEURE DE NUIT (gérant : « pourquoi sur les images tu mets ça sera expédié vendredi à minuit ») : les 48 h comptées à la minute depuis une commande passée après minuit tombaient en pleine nuit. Corrigé (panier v9, fiche v4) : côté CLIENT, seulement le JOUR (« déposé au plus tard le jeudi 3 déc. ») ; une limite avant 8 h est ramenée à la veille ouvrée 23 h 59 (`jourClient` / `effectif`) ; Gestion garde le compte à rebours exact.
- 🕕 FERMETURE DES TRANSPORTEURS (gérant, 02/12 : « La Poste ferme à 18 h et Mondial Relay à 19 h », puis « c'est pas plutôt minuit ? » → ok pour : cliente = jusqu'à minuit le jour prévu, Gestion = compte à rebours jusqu'à la fermeture) : maquette panier v10 — carte Gestion, mail, notification « à déposer avant <jour> à 19 h » (Mondial Relay) / « à 18 h » (La Poste) selon le choix de la cliente ; moins de 3 h : « ⚠ dernier dépôt possible » ; après : « ⚠ EN RETARD — rembourser les 9,90 € ». Espace client : « déposé au plus tard le <jour> ». Exemple du panier : « commandée le mardi (n'importe quelle heure) → déposée au plus tard le jeudi ».
- 📜 RÈGLE FINALE ÉCRITE (02/12, gérant : « on compte à partir de la validation… 48 h après » puis « ils vont pas dire qu'on triche ? écris bien les règles ») : 48 h ouvrées depuis la validation de la commande (sans sam./dim./fériés ; week-end → départ lundi) ; si elles finissent après 18 h → dépôt le jour ouvré suivant ; vendredi (jusqu'à minuit) → lundi ; aperçu → 48 h depuis l'accord. Le gérant a TOUJOURS au moins 48 h. Texte client (v12, gérant : « pas fermeture de La Poste, les autres disent comment ? ») = « Heure limite de commande : 18 h » (avant 18 h un jour ouvré → 2 jours ouvrés après ; après 18 h → à partir du jour ouvré suivant), même calcul. `jourDepot` dans les deux .js (panier v11, fiche v5). Règles écrites en clair au panier + exemples (mardi 10 h → jeudi, mardi 19 h → vendredi, vendredi → lundi, samedi → mercredi) + « date exacte donnée avant le paiement et dans le mail ». ⚠ Signalé : jeudi 19 h → mardi, alors que vendredi → lundi.
- 📅 OPTION « 🚀 PRIORITAIRE WEEK-END » (02/12, gérant : « s'ils veulent commander le week-end pour être expédié lundi, on peut mettre plus cher » → recherche : aucun site ne le fait, Etsy vend seulement un « rush » unique ; gérant : « ajouter l'option week-end ») : **prix donné par le gérant : 17,90 €**. Maquette v13 : proposée samedi et dimanche jusqu'à minuit, remplace la 9,90 € ces jours-là, déposée le LUNDI (lundi férié → jour ouvré suivant), 17,90 € remboursés si dépassé, Gestion : badge « 🚀 PRIORITAIRE WEEK-END · 17,90 € », compte à rebours lundi 18 h / 19 h, objet du mail « 🚀 PRIORITAIRE WEEK-END — … », pas de maximum. Ces détails (sauf le prix) = ma proposition, il ne les a pas contredits.
- v14 (02/12, gérant : « pour le week-end, la commande doit être passée dimanche avant 18 h » + « ça fait trop dans les trucs, fais une fenêtre fermée qui s'ouvre pour lire les détails ») : Prioritaire week-end = du samedi au DIMANCHE 18 h (après → la 9,90 €, déposée mercredi) ; dans les deux options du panier, seuls titre, prix, phrase principale et date restent visibles, les règles sont dans « ▸ Lire les règles et les détails » (repliable).
- v15 (02/12, gérant : « vendredi 19 h tout ce qui est fait part lundi plus cher » → je conseille 18 h comme les autres jours → « mets 18 h ») : Prioritaire week-end 17,90 € = du VENDREDI 18 h au DIMANCHE 18 h (remplace la 9,90 € pendant ce temps) ; 9,90 € : vendredi AVANT 18 h → lundi, dimanche après 18 h → mercredi. Fiche produit (v6) : affiche la Prioritaire week-end (+17,90 €, déposée le lundi) pendant ce créneau. Une seule heure limite partout : 18 h.
- v16 (02/12, gérant après la recherche « jusqu'à quelle heure le vendredi chez les autres ? » (Electro Dépôt midi, Swatch après-midi, ESR vendredi soir) : « 18 h vendredi ça peut bloquer les gens, mets toutes les commandes après 20 h ») : Prioritaire week-end 17,90 € = du VENDREDI 20 h au dimanche 18 h ; vendredi avant 20 h → 9,90 €, déposée lundi. Les autres jours : heure limite 18 h (inchangée).
- ✅ v17 (02/12, gérant : « non, même minuit pour vendredi ») — REMPLACE v15/v16 : vendredi toute la journée (jusqu'à minuit) → 9,90 €, déposée lundi ; Prioritaire week-end 17,90 € = du SAMEDI 0 h au DIMANCHE 18 h → lundi ; dimanche après 18 h → 9,90 €, mercredi ; lundi-jeudi : heure limite 18 h, 2 jours ouvrés.
- v18 (02/12, gérant : « c'est logique que vendredi 9,90 → lundi et samedi 17,90 → lundi ? » → mon conseil : montrer les deux options le week-end → « oui mets les deux options le week-end ») : du samedi au dimanche 18 h, panier ET fiche proposent 🚀 9,90 € (déposée mercredi) ET 🚀 week-end 17,90 € (déposée lundi), le client choisit. Panier v18, fiche v9.
- v19 APERÇU LE WEEK-END (02/12, gérant : « s'il faut des aperçus, j'enverrai le week-end ») : Prioritaire week-end + aperçu = aperçu envoyé pendant le week-end ; validé samedi/dimanche → déposé lundi ; validé plus tard → jour ouvré qui suit l'accord (pas de remboursement, le retard vient de la validation). Gestion : « 🖼 Aperçu à envoyer ce week-end » + rappel téléphone, compte à rebours en pause tant que le client n'a pas validé.
- ⚖️ v20 RÈGLES LÉGALES (02/12, gérant : « écris-le dans les règles, je veux pas de problème avec le gouvernement ») : vérifié sur Internet (sources secondaires, pas Légifrance directement) : art. L121-17 C. conso = option payante JAMAIS cochée d'office (la maquette avait la case 9,90 € cochée → corrigé, total 30,81 → 40,71 seulement si le client coche ; radios week-end non cochées) ; L216-1 et s. = droits du client en cas de retard de livraison intacts → phrase « le transporteur ne dépend pas de nous (ni retards, grèves…) » REMPLACÉE par « l'option concerne la fabrication et le dépôt ; le délai d'acheminement s'ajoute ; vos droits en cas de retard de livraison restent entiers » ; article CGV « 5 bis. Fabrication prioritaire (options payantes) » rédigé dans la maquette (options, engagement, calcul de la date, aperçu, commande non modifiable, remboursement sans démarche du client sauf faute du client / force majeure art. 1218 C. civ., droits légaux maintenus) + ligne à l'article 5. À faire relire par un juriste si possible.
- v21 INTERRUPTEURS (02/12, gérant : « après Noël si j'ai envie de retirer une des deux options… je l'active pendant les fêtes, les congés, quand j'ai envie ») : Gestion › Réglages › « Fabrication prioritaire » = deux interrupteurs séparés (9,90 € / week-end 17,90 €) ; éteint = rien sur le site (panier, fiches) ; commandes déjà payées gardent leur engagement ; changement noté au journal. CGV 5 bis : « lorsqu'elles sont proposées sur le site (Niv Création peut les proposer ou les retirer à tout moment, sans effet sur les commandes déjà passées) ».
- v22 (02/12, gérant : « quand je désactive, il faut que même dans les règles ce soit enlevé, que ça s'adapte à l'option laissée activée… change pas les CGV ») : les règles de chaque option (panier, boîte week-end) cachent toute mention de l'option éteinte (classes mq-si-we / mq-si-prio) ; CGV 5 bis INCHANGÉES (« lorsqu'elles sont proposées sur le site »).
- v23 / fiche v10 PLUS DISCRET (02/12, gérant : « faut pas que ce soit trop chargé, le plus discret possible pour les jours où ils recevront ») : fiche produit = 2 petites lignes grises sans cadre ni étiquette (« 📦 Expédiée entre le … et le … » / « 🚀 Pressé ? Avec la Fabrication prioritaire (+9,90 €) : déposée au plus tard le … ») ; phrase « la livraison ne dépend pas de nous » retirée. Panier : plus d'encadré noir de compte à rebours, la date est dans la phrase de l'option (« Gravée et déposée chez le transporteur au plus tard le … »), le reste dans « Lire les règles et les détails ».
- Pas encore décidé : nombre maximum par jour, produits exclus. Attend « applique ».
- 🐞 Trouvé en faisant la maquette : sur téléphone (390 px), la page panier ACTUELLE déborde à droite (ligne d'article 443 px de large) — pas encore corrigé, à lui proposer.

## 📦 « COMMANDES PAR PRODUIT » (Gestion › Commandes) — ✅ EN LIGNE LE 03/12/2026 (« je t'ai dit d'appliquer »)
- EN LIGNE : `/gestion/par-produit` (onglet « Par produit » + pastille « Nouveau » après File de production), `src/lib/parProduit.js` (familles, pièces, options rattachées), CSS `.pp-*` fin de globals.css. « Je commence » = commandes À PRÉPARER de la famille → « En fabrication » (sans e-mail, avec confirmation). Case cochée = `piecesFaites` (annotate) ; toutes les pièces d'une commande faites → case « Gravée » de sa fiche (`controles`). Zip = même dossier que l'Atelier (`DossierGravureJour`, `sideConfig`/`sidesOf` sortis dans `src/lib/atelierCotes.js`). « Imprimer la liste » = fenêtre imprimable.
- 03/12 soir (gérant : « vérifie… les couleurs, les modèles ») : couleur / modèle de la variante sur chaque ligne (pastille), verres rangés par TAILLE (36 / 47 cl, 20 / 30 cl, 37 / 39 cl via `variant.taille`), lots comptés en vrai nombre de pièces (lot de 4 = 4), lignes de devis montrées avec leur nom complet, « Décoration de Noël » d'un devis rangée avec les décorations (plus avec le Cristal photo 3D), tumbler en cristal dans Verres, retour d'une fiche ouverte depuis Par produit → Par produit (même famille, même position).
- ⚠️ Seul écart avec la maquette : la note disait « la commande passe toute seule dans Envois à faire » ; or « Envois à faire » sert aux remplacements / renvois, pas aux commandes normales → texte mis : « la commande est marquée « Gravée » dans sa fiche ». Dit au gérant.
- Demande du gérant : « trier par produit… quand je commence les verres pour faire tous les verres, quand je fais les bijoux… cherche sur Internet comment les applications font ».
- Recherche (03/12) : apps Shopify pour graveurs — Maker's Production View (regrouper par produit ou par option, statut « produit » par pièce), MakerBatch (lots sans ouvrir chaque commande), CrossBatch (file de production par matière / machine), pick lists Tidy Pick / PickKit (totaux par produit).
- Maquette v1 : https://claude.ai/artifact/QQyPMneYseFNY2Cn1GLiww — nouveau sous-onglet « Par produit » (après File de production) : 6 familles en grosses cartes avec le nombre de pièces (Tout, Verres & carafes, Bijoux, Cristal & déco de Noël, Papeterie, Bois & cadeaux ; Gobelets si présent), barre « famille : N pièces · N commandes · la plus urgente », boutons « ▶ Je commence les … » (tout passer en fabrication), « Imprimer la liste », « Fichiers à graver (zip) » ; pièces regroupées par produit (photo, nombre), une ligne par pièce (case à cocher, quantité, réf., client, gravure + options, date limite colorée, statut), triées par date limite. Idée : quand toutes les pièces d'une commande sont cochées → la commande passe dans « Envois à faire ».
- Faite sur la vraie page en ligne (vraies commandes à préparer du 03/12, famille « Verres » choisie), figée avec les feuilles de style du site, testée 1280 / 390. Scripts : `tools/maquettes/par-produit/` (data.mjs = familles + pièces, vue.js = rendu, fige.cjs = capture).

## 📦 COMMANDES EXPÉDIÉES DEPUIS PLUS DE 14 JOURS → « LIVRÉE » — 05/12/2026
- Gérant : « les commandes qu'on a envoyées il y a plus de 14 jours… il faut les mettre à valider comme s'ils avaient reçu ».
- Fait le 05/12 au soir, sans mail au client (`notifyCustomer:false`) : 09NRJIZA (expédiée 14/11), 1VPKR4DG, 0UWZGZDJ, 010EKXWW, 1IQXA36I (expédiées 20/11) → statut « livree », deliveredAt = 05/12. Rétablir possible depuis le Journal.
- Vérifié avant : règles « après livraison » éteintes (avis J+2 inactive), aucun envoi « après livraison » en attente → rien n'est parti.
- Pas encore automatique. Proposé le 05/12 : passage auto en « Livrée » à J+14 après expédition (sans mail) + mail « avis + cagnotte » le jour même, anciennes commandes exclues. Gérant : « envoie rien, on va attendre » → RIEN fait, règles toujours éteintes, rien sur le site.

## 🛡️ ALERTE GARDIEN « GOOGLE REFUSE D'ENVOYER » — 06/12/2026, 13 h 05 → 13 h 20 (passagère)
- Deux passages du Gardien (13 h 05, 13 h 20) : « Request had invalid authentication credentials » sur le test d'envoi. Gmail se lisait (jeton neuf OK), mes envois de 10 h 44 → 12 h 21 étaient partis par Gmail.
- Vérification relancée à 13 h 32 (POST /api/admin/gardien {action:"lancer"}, mail de test à la boutique seulement) : envoi OK, mail « Test d'envoi du Gardien (13:32) » vu dans la boîte. Rien à reconnecter. Pendant la panne, les mails clients passent par Resend en secours.

## 🚀 ONGLET « PRIORITAIRES » DANS COMMANDES — ✅ EN LIGNE LE 06/12/2026 (« Applique »)
- Gérant : « dans les commandes, fais-moi une catégorie où il y a les commandes prioritaires (le paiement 9,90) ». Appliqué directement (pas de maquette, sur son « Applique »).
- `/gestion/prioritaires` (`src/app/gestion/prioritaires/page.jsx`) : 1er onglet de Commandes « 🚀 Prioritaires » avec pastille = prioritaires à faire (`prio` dans `/api/admin/counts`, calcul `etatPrio`). Page : 3 chiffres (à faire, en retard, parties à temps), « À faire » (retard → dernier dépôt → ok → aperçu en pause, puis date), « Déjà parties » (à temps ou non), « Annulées ». Chaque carte ouvre la fiche. Lecture seule. CSS `.pr-*`.
- Au passage : pastille des sous-menus de la barre latérale qui s'étirait (`.ash-sub .ash-badge` flex 0 0 auto).
- Testé Chromium 390 / 1280 (vraies commandes) : 0 débordement, 0 erreur. Au 06/12 : 3 à faire (0PIUZKME Océane Durant, 1KKHA1DQ Berigel, 19LTCIJF Cornet, toutes avant mer. 9/12 19 h), 1 partie à temps (0M2TGRUX).

## ⚡ GESTION PLUS RAPIDE + PRÉCÉDENT / SUIVANT + PLUSIEURS FENÊTRES — 10/12/2026 (gérant : « pourquoi admin est au ralenti… corrige », « revenir en arrière un par un », « ouvrir plusieurs pages »)
- **Mesuré avant de corriger** (Playwright sur le site, `scratchpad/perf/probe.cjs`) : la page Atelier lançait plus de 70 lectures
  de la boîte Gmail d'un coup (30 s de réseau, 2 machines serveur saturées → tout le reste ralentit) ; l'accueil demandait
  3 fois le matériel et 2 fois les produits ; `/api/admin/orders` = 750 Ko NON compressés, 2 s de serveur, relu à chaque écran ;
  la synchro de la boîte mail (5 à 9 s) partait pendant le chargement.
- **Corrigé** : `MessagesEmail` ne lit la boîte que lorsque le bloc arrive à l'écran, 2 lectures à la fois, mémoire 10 min
  (fiche à imprimer : tout de suite) · `adminFetch.js` (garde-réseau posé par AdminShell) : deux lectures identiques en même temps
  n'en font qu'une ; une écriture marque la mémoire périmée (`marquerPerime`) · `adminCache.js` : une copie de moins de 20 s n'est
  pas relue, sauf après un enregistrement ou « Actualiser » · `src/lib/jsonCompresse.js` : grosses lectures compressées
  (orders, products, pending-replies, ventes-produits, materiel, reviews, quotes ; 737 Ko → 134 Ko) · synchro boîte mail et
  battement lancés 6 s après l'ouverture.
- **Navigation** : boutons ‹ › dans la barre du haut (ordinateur ; l'appli s'ouvre dans une fenêtre sans barre de navigation),
  bouton « nouvelle fenêtre » ; sur téléphone la flèche du haut revient à l'écran d'AVANT (`revenir`, pile `niv-nav-pile`),
  sinon à l'écran parent. Le retour du navigateur et la position dans la page marchaient déjà.
- **Plusieurs onglets / fenêtres** : un nouvel onglet redemandait le mot de passe (clé en sessionStorage). Il la reçoit maintenant
  d'un onglet de Gestion déjà ouvert (`partagerCle` / `demanderCle`, BroadcastChannel, 300 ms). Aucun autre onglet ouvert → mot de
  passe demandé, comme avant. AdminShell n'affiche l'écran qu'une fois ce passage fait (`pret`).
- ⛔ Dans AdminShell, ne rien lire du navigateur (historique, stockage) PENDANT le rendu : erreur React d'affichage (#425).
  Le lire dans un effet (`peutPrec`).
- Test : `scratchpad/perf/local.cjs` = nouveau code en local (`next start`) + lectures relayées vers le site, écritures bloquées.

## 🔎 RECHERCHE DE GESTION QUI « N'OUVRE PAS » — CORRIGÉE LE 10/12/2026 (gérant : « quand je fais des recherches, ça fonctionne pas, ça ouvre pas des fois »)
- Causes : ① une commande trouvée ouvrait la FILE de production filtrée (`/gestion/commandes?q=`) : une commande expédiée ou
  livrée n'y est pas → écran vide ; ② déjà sur l'écran d'arrivée, rien ne bougeait (l'écran ne lit `?q=` qu'à l'ouverture) ;
  ③ un produit ou un devis ouvrait la liste entière, sans rien montrer.
- Maintenant : commande → sa fiche (`hrefFiche`) ; produit → Produits avec le nom dans la case de recherche (filtres remis à
  « tout ») ; devis → Devis avec une NOUVELLE case de recherche (numéro, client, e-mail, article) ; cliente → Clientes.
  `src/components/admin/rechercheGestion.js` (`poserRecherche` / `useRechercheRecue`) transmet le mot à l'écran d'arrivée, déjà
  ouvert ou non. ⛔ Tout nouvel écran visé par la recherche doit appeler `useRechercheRecue`.
- Test : `scratchpad/perf/rech.cjs` (7 cas, dont « déjà sur l'écran »).

## Première ouverture de Gestion en deux temps (10/12/2026, « Vas-y nouveau possible »)
- `GET /api/admin/orders?actives=1` (`getSiteOrdersActives` dans `firebase.js`) ne lit que les commandes à préparer / en
  gravure et répond `partiel: true` ; l'appel normal lit maintenant commandes, devis, fils et dossiers EN MÊME TEMPS.
  En-tête `Server-Timing` (lecture / total) pour mesurer en ligne.
- `chargerCommandes(adminKey, onData)` (`adminCache.js`) : rien en mémoire → les commandes en cours s'affichent d'abord
  (`data.partiel`), la liste complète suit ; déjà en mémoire → comme avant. La liste partielle n'est jamais gardée.
- Branché sur : file de production (compteur et colonne « Expédiées » en attente « … »), fiche commande (« Aucune
  commande » seulement avec la liste complète), Atelier, Étiquettes. ⛔ Pas sur l'accueil de Gestion ni le CRM
  (leurs chiffres ont besoin de toutes les commandes).
- Liste partielle : pas d'alerte « client à surveiller » (index incomplet), un complément rattaché à une commande déjà
  expédiée peut apparaître une seconde en carte seule. Les deux se corrigent à l'arrivée de la liste complète.
- Test : `scratchpad/perf/deuxtemps.cjs` (16 vérifications). Reste lent : le réveil du serveur (minInstances 0,
  `apphosting.yaml`) ; le garder éveillé coûte chaque mois, décision du gérant.

## 🎨 COULEUR ET DÉTAILS TOUJOURS SUR LA LIGNE DU PRODUIT (gérant, 12/12/2026, 0OZHI7PP : « je vais pas passer une heure à chercher
## quelle couleur… il faut que ça soit au même endroit les détails »)
- La couleur, la taille, le modèle se lisent À CÔTÉ DU NOM du produit (« Produits de la commande », atelier, fiche imprimée),
  jamais seulement dans l'alerte ou la note. Commande normale : c'est automatique (variantDetail).
- Commande sur DEVIS : écrire la couleur DANS le nom de la ligne au moment du devis (ex. « Bracelet cordon à plaque gravée —
  Noir / boucle noire », comme DEV-1596). Si le client choisit après : action `detailLigne` {id, ligne, detail}
  (ajoutée le 12/12) dès sa réponse.

## 🧾 COMMANDES SUR DEVIS RANGÉES COMME DES COMMANDES NORMALES — 12/12/2026 (gérant : « pour tous les devis, il faut que ça ressemble à des commandes normales »)
- `src/lib/devisCommande.js` (`devisVersCommande`, pur) + `src/lib/devisCommandeServeur.js` (`convertirDevisEnCommande`) : chaque pièce du devis
  → son PRODUIT du catalogue (nom, option/couleur), ses lignes de gravure → `spec[].gravuresDevis` (face, quoi, valeur, précision), l'écriture → `fields.police`.
  `consignesGravure` affiche ces gravures face par face (tableau « À graver », récap « Produits de la commande », fiche papier).
- Prudence : le texte n'est EXTRAIT que s'il est sans ambiguïté (un seul « … », aucun prix) ; sinon la phrase exacte du devis est gardée.
- Automatique au paiement d'un devis (webhook Stripe, sauf devis payé avec le panier ou devis « port seul ») ; à la main : `POST /api/admin/orders {id, action:"devisEnCommande"}`.
- Les lignes d'origine du devis restent dans `itemsDevis`. ⚠️ Après conversion, les numéros de ligne (`detailLigne`, `corrigerTexte`…) sont ceux des NOUVELLES lignes.
- Rédiger les futurs devis proprement : une ligne produit (« Bracelet cordon à plaque gravée — Noir / boucle noire »), puis une ligne par gravure
  (« Gravure « Team Teuteu ♡ » sur la face extérieure », « Texte au verso : « … » — écriture Great Vibes »).
