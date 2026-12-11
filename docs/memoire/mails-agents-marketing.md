# E-mails, agents IA, newsletter, offres, avis, prospection, vidéos, Etsy

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.


## 🎄 MAIL « IL EST ENCORE TEMPS POUR NOËL » — 10/12/2026 soir (gérant : « un mail aux inscrits qui n'ont pas commandé, c'est pas trop tard » → « envoie »)
- Objet « Noël : il est encore temps de faire graver votre cadeau », mot du haut « NOËL », encadré « Choisissez votre livraison » (livraison suivie · fabrication
  prioritaire · Express Chronopost · carte cadeau), 4 produits (cristal vertical, collier 3 cœurs, verre à whisky, carafe ; photos gravées choisies). ⛔ AUCUNE date
  dans le mail (gérant : « le transporteur pourra pas livrer… on met pas les dates, tu dis juste les modes de livraison »).
- Destinataires : 466 = 405 inscrites jusqu'au 09/12 sans aucune commande + 61 anciens clients (dernière commande > 30 jours, rien en cours ; « il y a longtemps » = mon seuil).
- Gabarit : `newsletterProductsEmail({ eyebrow, encadre })` (facultatifs). Route `/api/admin/newsletter` : `campagneCle` (registre `autoSent["camp-<clé>"]`, une adresse
  servie n'est jamais resservie, noté à chaque envoi), `sansRecap`, `recapFinal:{total}` sur le DERNIER lot (un seul mail à l'atelier), `clientesAussi`, `campaignId` repris.
  `npm run test-newsletter-lots` (16 vérifs). En ligne 8be34287.
- ⚠️ La clé de l'assistant ne peut PAS envoyer une newsletter seule (`droitsAssistant.js` : « valider ») : chaque POST répond 401 et crée une demande dans
  Gestion → Réglages → Accès de l'assistant ; c'est le gérant qui accepte (« tout accepter » rejoue dans l'ordre). `/api/admin/export` = réservé au gérant (5 refus notés le 10/12).
- Déposé le 10/12 vers 23 h 20 : 1 mail de contrôle (atelier seul) + 16 lots de 30 (clé `noel-2026-12-10`, campagne `cnoel20261210`). État à vérifier : boîte d'envoi Gmail
  (`subject:"il est encore temps de faire graver"`) et le récapitulatif « Newsletter envoyée : N/466 ». Ne jamais redéposer un lot sans avoir lu la boîte d'envoi.
- Pas de lien de désinscription dans le gabarit des lettres (signalé au gérant le 10/12, pas tranché).
- ⏰ **PROGRAMMÉE POUR LE VEN. 11/12 À 12 H (gérant, trois fois : « programme pour demain midi » → « mets en ligne »)**, en ligne b4550c7a : réglage
  `settings.lettreProgrammee = { cle: "noel-2026-12-10", at: 1796986800000 }` (posé par /api/admin/settings ; `{cle:""}` = annuler). Un lot ACCEPTÉ par le gérant avant
  l'heure est rangé (section `lettresProgrammees`), `runLettresProgrammees` (battement, verrou 1 min, un ou deux lots par passage) l'envoie à l'heure, puis UN récapitulatif.
  Anti-doublon : un document par adresse créé une seule fois avant l'envoi (collection Firestore `envoisCampagne`, `reserverUnique` / `confirmerUnique` / `listerUniques`
  dans firebase.js) ; le récapitulatif compte ces documents. `npm run test-newsletter-lots` (25 vérifs). Code d'envoi déplacé dans `src/lib/lettreEnvoi.js`.
- Son écran montrait 16 demandes en attente (17 déposées) : celle qui manque n'est pas identifiée (contrôle ou un lot). Depuis un lien ouvert dans un autre navigateur,
  l'écran dit « Réservé au gérant » : il doit passer par son application Gestion (Plus → Réglages → Sécurité → Accès de l'assistant).
- ⛔ Leçons du soir : 17 dépôts = 17 notifications sur son téléphone (à éviter : un seul dépôt programmé la prochaine fois) ; un push de code d'envoi demande son mot « mets en ligne ».

- 🔴 **À NE PAS REFAIRE : le mail de Noël est parti à Léane Bizot (1KC9OWWQ), cliente en litige (SignalConso, proposition de remboursement de 40 % en cours)**, parce que la liste « anciens clients » n'écartait que les commandes en cours. ⛔ Avant toute lettre : retirer aussi les clients dont le fil de commande est en litige, en demande de remboursement ou en réclamation (statut `modif_demandee`, mots remboursement / litige / SignalConso dans le fil). Elle a répondu à 12 h 13 qu'elle accepte les 40 % (demande 50 %) : signalé au gérant le 11/12, à LUI de décider et de rembourser.
- ✅ **MAIL DE NOËL PARTI LE VENDREDI 11/12/2026 À MIDI** (programmé, clé `noel-2026-12-10`) : 1er mail 12 h 01 min 23, dernier vers 12 h 12, accusé unique « Newsletter envoyée : 466/466 » reçu à 12 h 12. Boîte d'envoi comptée page par page : **466 messages pour 466 adresses = aucun doublon**. Texte relu sur un exemplaire (« la date d'envoi s'affiche avant de payer »). 10 adresses mortes (avis « Adresse introuvable » de Google) dans l'heure. Le battement a tourné par mes visites `/api/heartbeat` (une par minute) : 7 passages de 27 à 82 s. Rien redéposé.

## 🎄 MESSAGE DES FÊTES DANS LE MAIL « COLIS PARTI » — ✅ EN LIGNE LE 06/12/2026 (« 25 décembre c'est bien, applique »)
- Demande du gérant : quand le colis part avant Noël, dire « on a fait le plus rapidement possible, en espérant que ça vous plaise, bonnes fêtes », puis « dès que les fêtes sont finies il faut l'arrêter, que ça revienne comme maintenant ».
- Dans `shippedEmail` (src/lib/email.js), avant « Merci pour votre confiance » : « Nous avons fait de notre mieux pour préparer votre création le plus rapidement possible à l'approche des fêtes, en espérant de tout cœur qu'elle vous plaira. » + « Toute l'équipe de Niv Création vous souhaite de très belles fêtes de fin d'année ✨ ». Aucune promesse de livraison avant Noël.
- Arrêt automatique : `messageFetesColis` (src/lib/fetes.js) = Noël allumé dans Gestion › Fêtes ET jour de Paris en novembre ou décembre avant le 25. Le 25/12 à 0 h (Paris) ou Noël éteint → mail habituel. Vaut pour l'envoi « tout de suite » (orders) et à l'heure choisie (avisExpedition).

## 📄 FLYER À GLISSER DANS LES COLIS — A5 RECTO-VERSO — 02/12/2026 soir (v2, en attente de son avis)
- Source : `docs/flyers/flyer-a5.html` + `qr.svg` (QR → https://nivcreation.fr/?utm_source=flyer) ; rendu `node docs/flyers/rendu.cjs` → PDF 154 × 216 mm (A5 + 3 mm de fond perdu) + recto / verso PNG.
- Recto : cristal photo 3D « Toujours ensemble » en grand, « ♥ Merci pour votre commande », « Vos plus beaux souvenirs, *gravés* pour toujours », 4 vignettes. Verso : « Nos meilleures ventes » (relevé des commandes : v3 SANS PRIX (gérant : « retire les prix ») : cristal photo 3D, verre à whisky photo, verre à vin, flûte, tumbler cristal (photo « Inès » entière, badge EXEMPLE effacé), verre à whisky à modèle (Meilleur papa du monde). Bracelet retiré (« tu vas me dire que le bracelet c'est la meilleure vente ») : la vraie meilleure vente bijou = bracelet homme chaîne acier, mais sa seule photo a des mesures et pas de gravure), 3 étapes, QR, contact.
- v4 (02/12 20 h) : verso = 9 meilleures ventes, 3 × 3 (relevé des commandes) : verre à whisky photo, verre à vin, **bracelet homme chaîne acier** (photo portée du site, `img/bracelet-homme-poignet.jpg` — gérant : « va vérifier sur le site, t'as une photo sans les mesures »), tumbler cristal, cristal photo 3D, flûte, verre à whisky à modèle, **collier enveloppe** (carte « Love You », `img/collier-enveloppe-love-you.jpg`), **bracelet prénom femme** (photo portée du site). ⛔ **Jamais les boîtes / emballages** dans le flyer (« mais pas les boîtes »). ⛔ Les photos d'un produit : prendre celles de la FICHE EN LIGNE (réglages de Gestion), pas seulement `products.js`.
- ⛔ Gérant (02/12) : **dans un flyer / une pub, UNIQUEMENT des produits GRAVÉS, JAMAIS une photo avec des mesures** (« je t'ai déjà dit les règles… pas des trucs non gravés et pas avec des textes avec les mesures ») ; **pas le carnet** ; **les meilleures ventes**. Écartés : bracelet cœur T-bar (cœurs vierges), bracelet homme chaîne (photo avec mesures), verre whisky « ambiance » (vierge).

## 🍸 MAQUETTE « RELANCES DES RESTAURANTS & BARS » — ✅ ENREGISTRÉE TELLE QUELLE LE 25/11/2026 (« Enregistre mais pas en ligne ») = VERSION 1, RIEN en ligne
- https://claude.ai/artifact/8BBWNozScuBLQW7Xv692Fn · `python3 tools/maquettes/relances-prospects.py <dossier css de Gestion> <sortie>` (classes `.ash-*` / `.ph-*` du site, seul `.rl-*` est neuf).
- Gestion › Clients › Restaurants & bars : 4 chiffres (à relancer aujourd'hui, en attente, ont répondu, taux), rappel du jour, filtres, une ligne par établissement avec frise 1er mail · J+3 · J+7 · J+14, « Relancer (J+n) » (message prérempli à relire, « Envoyer la relance » / « Ne plus relancer »), « Demain », « Relancer les N du jour » (l'un après l'autre) ; en bas les 3 messages de relance modifiables (actifs ou non) et 5 réponses aux objections avec « Copier ». AUCUNE relance ne part seule ; une réponse ou un « STOP » arrête les relances. Établissements = exemples.
- Au « applique » : champs `relances` sur chaque prospect (section `prospects`), compteur dans la pastille du menu et le résumé du matin, envoi par le même canal que le 1er mail (même fil, bouton Répondre, refus si `stop`).

## 🪔 MAQUETTE « GRAVURE EN TAMOUL » — 06/11/2026 (gérant, après le rapport « Marché tamoul » : « prépare-moi des verres, des bijoux… avec le texte tamoul traditionnel : joyeux anniversaire, joyeux Noël pour les verres ; pour les bijoux des messages pour les parents ou les amoureux ») — EN ATTENTE DE SON AVIS, RIEN en ligne
- Artifact https://claude.ai/artifact/A1LsiJozYynsZoRGYnrjcx (v2) · générateur `tools/maquettes/gravure-tamoul.py <dossier captures> <sortie>` · sortie
  `docs/maquettes/gravure-tamoul.html` (ignorée par git). ⛔ La v1 (textes posés avec Pillow sur les photos) a été REFUSÉE (« très moche… il faut que
  ça soit vraiment comme sur le site ») : **toute image de gravure dans une maquette = l'aperçu du SITE** (fiche ouverte en local avec
  `npx next start -p 3140`, texte tapé dans le champ, curseur de taille au maximum via le setter natif de l'`input[type=range]` de
  `.ee-toolbar`, capture de `.gallery-main` ou du `canvas[data-apercu3d]`, recadrage sur le produit), jamais un rendu maison.
  Polices Noto Sans / Serif Tamil (OFL, `raw.githubusercontent.com/google/fonts/main/ofl/`) copiées dans `~/.fonts` + `fc-cache` pour que
  Chromium trouve les lettres tamoules.
- Montré : 6 verres (whisky anniversaire · cocktail Noël · vin Deepavali · flûte mariage · carafe Pongal · tumbler Nouvel An tamoul) + 3 verres
  avec un mot court (அப்பா, நன்றி, அன்பு : plus grand, le site plafonne la taille d'une phrase longue à 14 %) + 5 bijoux à aperçu 3D (plaque acier doré
  அம்மா · gourmette identité அப்பா · chaîne acier « meilleur papa du monde » · silicone அப்பா · papillon என் அன்பே) + tableau de 19 phrases.
- **IMAGES POUR LES RÉSEAUX (06/11, gérant : « si y en a pas, tu crées des images comme t'as fait pour le gobelet… tu mets rien sur le site, c'est juste pour
  les réseaux sociaux »)** : 18 images carrées 1080 × 1080 (v2 du 06/11 : produit entier au-dessus du bandeau, textes contrôlés ; Quatre Mots, enveloppe, puis n° 5, 10, 21, 22, 23, 24 retirés à sa demande) (bandeau encre & or : phrase tamoule, sens, produit, logo, nivcreation.fr), galerie
  https://claude.ai/artifact/QKxYQCFqHFS3YArL6gFMMp, zip `docs/maquettes/assets/tamoul-reseaux/gravure-tamoul-reseaux.zip` (non commité) + 3 exemples
  commités. Générateur `tools/maquettes/tamoul-reseaux.py <scratch> <sortie>` : verres = captures du site en DEUX lignes (texte + date : une phrase
  longue sur une ligne sort minuscule, le site plafonne), bijoux à aperçu 3D = captures du site, gobelets = moteur `gobelet-exemples.py` (`rendu()`
  avec Noto Serif Tamil), bijoux sans aperçu (cœur ouvrable, cœur, médaillon pivotant, Quatre Mots, cordon, enveloppe, gourmette et cuir sur photo)
  = texte gravé posé sur la photo (`grave_metal`). Pas de prix, pas de nombre, « Gravé en France ». Rien sur le site.
- **AUTRES LANGUES (06/11, gérant, rapport « Marché tamoul » v2 : « dans les autres langues que je te donne… l'amour, bonne fête, bonne année…
  tu fais quelques ») : 9 images réseaux** arabe / hébreu / chinois (3 chacune), galerie https://claude.ai/artifact/6V72kBbs6fxzkMn88Uevke,
  générateur `tools/maquettes/langues-reseaux.py <scratch> <sortie>` (mêmes captures du site, polices Noto Naskh Arabic / Sans Hebrew
  [axes Weight puis Width] / Sans SC dans `~/.fonts`). ⚠️ La plaque acier en 3D n'affiche PAS l'arabe (remplacée par le bracelet chaîne).
  Phrases à faire relire par un locuteur natif. + **vidéo 49** (tamoul + les 3 langues, `tools/video/langues_49.py`). Rien sur le site.
- **MAQUETTE « GRAVURE TRADUITE DANS LA LANGUE DE LA CLIENTE » (06/11, gérant : « ils tapent le texte, ils choisissent la langue, ça traduit
  automatiquement et ça s'affiche sur le verre… fais la maquette ») — ✅ ENREGISTRÉE TELLE QUELLE LE 06/11/2026 (« Enregistre la maquette telle quelle », puis RÉ-ENREGISTRÉE le 06/11 soir en VERSION 5 = avec la ligne « Fichier à graver » ; c'est CELLE à reproduire au « applique », ne plus la modifier sans sa demande), RIEN en ligne** : https://claude.ai/artifact/QGcb9tgJsgt7wBvcyvLQFj
  · générateur `tools/maquettes/gravure-traduction.py <vin-src.html> <dossier css> <sortie> <etape2.json>` (capture = `npx next start -p 3140` + curl de la fiche
  du verre à vin ; ⚠️ les css se copient depuis `.next/static/css/`, un `\` traînait dans les URL curl et les 404 avaient été pris pour du CSS) ·
  sortie `docs/maquettes/gravure-traduction.html` (ignorée par git). Fiche du verre à vin telle quelle ; ⛔ **v2 (06/11, gérant : « tu laisses comme c'est en ce moment, tu touches pas, juste en dessous du texte,
  tu mets les langues… l'anglais aussi… dans l'ordre alphabétique »)** : l'étape 2 « Écrivez votre texte » est CELLE DU SITE, capturée telle quelle
  (`etape2.json` = HTML relevé par Playwright après « Mon propre texte ») ; seul ajout = bloc « Langue de la gravure » SOUS le champ du texte :
  pastilles Anglais · Arabe · Chinois · Français · Hébreu · Tamoul (alphabétique, Français par défaut = rien ne change), texte en français → traduit (phrases connues = dictionnaire `PHRASES` ; autre texte =
  Claude en direct par la capacité `sample` de l'artifact, avec consigne « prénoms transcrits, pas traduits ») → posé sur la grande photo du verre
  vierge dans le cadre `engrave.box` lu dans la capture (police Noto de la langue, taille ajustée, rtl pour arabe / hébreu), les deux textes côte à
  côte, case obligatoire « J'ai relu le texte traduit et je confirme qu'il est exact. Il sera gravé exactement comme il s'affiche ci-dessus et ne pourra plus être modifié. »
  (v3 du 06/11, reformulée : aucune boutique n'a de case type, la pratique est « relire + gravé tel quel + plus de modification » ; au-dessus
  « Un doute ? Faites-le relire par une personne qui parle cette langue ») ; v3 aussi : **« Où mettre le décor ? » Autour du texte / Autour de
  la date / Les deux** (sous les puces du décor, titre « Décor autour du texte ou de la date » ; gérant : « des étoiles ou un cœur juste pour le
  texte… pour le chiffre… pour les deux ») ; à l'« applique » : champ `decorPlace`, `texteAvecDecor` étendu à la date, contrôle `oubliesAtelier` ; v4 (06/11, son choix) : les phrases de la liste `PHRASES` portent la MÊME mention que la traduction en direct
  (« Traduction automatique : à vérifier avant de commander ») tant qu'un locuteur ne les a pas relues, case « Je colle moi-même mon texte dans ma langue » ; date +3 € ; résumé ; tableau « ce que
  l'atelier verra » (texte tapé, langue, texte gravé, écriture Noto, contrôle). Prix lus dans la capture. Vérifié Chromium 390 / 1280 : 0 erreur JS,
  0 débordement. **Au « applique »** : traduction par la clé Claude du site (`/api/traduire`, cache), 9ᵉ à 12ᵉ écritures Noto (fiche + atelier +
  fichier de gravure), `spec.langue` + `spec.texteSource` + « traduction relue par la cliente » dans `consignesGravure` / alerte 🛎️, plaque 3D
  à corriger pour l'arabe. Toujours un garde-fou : aucune gravure traduite sans la case cochée.
- ✅✅ **EN LIGNE LE 07/11/2026 (« La maquette avec les langues tu peux mettre en ligne », 6f663891) — sur les fiches à parcours guidé
  (verre à vin, flûte, whisky, cocktail, tumbler, carafe), modes « Mon propre texte » et « Texte sous la photo »** : `LangueGravure.jsx`
  sous le champ (pastilles alphabétiques, Français par défaut = rien ne change, « J'écris directement… », deux colonnes, mention, case
  obligatoire) · règles pures `src/lib/traductionGravure.js` (LANGUES, PHRASES, `manqueLangue` = bouton grisé via `parcoursEtat` ET
  paiement refusé dans `/api/checkout`, `resumeLangue`) · champs `texte` (= texte GRAVÉ), `texteSource`, `langue`, `direct`, `tradOk`,
  `decorPlace` · traduction `/api/traduire` (liste puis Claude, cache Firestore `traductions`, 40 / 10 min par IP) · écritures
  `/api/police-gravure?l=&t=` (sous-ensemble Google Fonts servi par le site, classes `fnt-lang-ta/ar/he/zh`, `policeLangueClient.js`) ·
  fichier à graver `/api/fichier-gravure?l=&t=&d=&nom=` (`fichierGravure.js`, HarfBuzz `harfbuzzjs`, lettres en tracés, chiffres gardés
  de gauche à droite dans l'arabe / l'hébreu, ♥★ en Noto Sans Symbols 2) : aperçu + bouton dans « À graver » (`FichierGravure.jsx`,
  TableGravure → fiche commande, Atelier, chaque verre d'un lot) et lien dans l'e-mail 🛎️ (encadré rouge « 🌐 Gravure en … ») ·
  décor : `texteAvecDecor` accepte `date` / `texte2` selon `decorPlace` (aperçu, atelier, contrôle `oubliesAtelier`).
  `npm run test-traduction` (17). Navigateur 390 / 1280 : 0 erreur, 0 débordement. ⚠️ PNG / PDF du fichier : PAS faits (SVG seul).
  ✅ **09/11/2026 (« corrige le prix et mets aussi en ligne pour les langues, la maquette » ; maquette v3 https://claude.ai/artifact/RCEptQ5yXfzgnU1fauNffx)** :
  les pastilles deviennent UN menu fait main (`ChoixLangue` dans LangueGravure.jsx, CSS `.ml-*` : globe, « Français (par défaut) » en tête puis
  les langues par ordre alphabétique, chacune avec son nom dans sa langue `natif`, sans drapeau, sans groupes ni exemples — refusés « trop chargé »,
  clavier flèches / Entrée / Échap) + **Allemand, Espagnol, Italien, Portugais** (police vide = les 8 écritures, elles ont ñ ç ã ä ö ü ß ; prénoms
  gardés tels quels, « Joyeux anniversaire » dans PHRASES). ⛔ Langues d'Europe à alphabet élargi (polonais, tchèque…) ÉCARTÉES par lui : « juste
  les pays autour de la France ». **PRIX CORRIGÉ** : `langue`, `texteSource`, `direct`, `tradOk`, `decorPlace` ajoutés à `NEUTRES` (prixVerres.js) ;
  avant, choisir une autre langue comptait comme une « image » → le premier texte du verre 1 payé 3 € au lieu d'offert (07/11 → 09/11).
  Règle confirmée : AUCUN supplément pour la langue ou la traduction ; verre 1 = image offerte + texte 3 €, ou texte seul offert.
  ✅ **09/11 soir (capture : « Texte sous la photo (facultatif, offert) », « corrige-moi partout très vite »)** : dès que la cliente CHOISIT
  photo / logo, modèle, lettre fleurie ou dessin de Noël (même avant l'envoi de la photo), le texte est « +3 € » (`modeImage` dans prixVerres.js,
  prix ET étiquettes). Seul « Mon propre texte » garde le premier texte offert. Vérifié vin, flûte, whisky, cocktail.
  **RESTE (sur son mot) : le choix de langue sur les AUTRES produits à texte** (bijoux, cristal, bois…) avec les corrections listées plus bas.
  ✅ **09/11/2026 soir (« fais les langues sur la déco de Noël pour tout, même les bijoux » → « mets en ligne »)** : toute fiche `ProductDetail` à champs texte
  (bijoux recto / verso, déco de Noël, bois, cristal…) a le menu sous le DERNIER champ traduisible (dates, initiales, numéros exclus). UNE langue par pièce :
  chaque clé k = texte GRAVÉ, `kSource` = français tapé, `langueCles` = « recto,verso » (absent = « texte ») ; `clesLangue` / `textesEnLangue` /
  `aTexteEnLangue` (traductionGravure.js) ; une seule case « J'ai relu les textes… » ; `engrave3d` (Quatre Mots, pendentif) = langues latines seules.
  Atelier (`consignesGravure`), contrôle, e-mail 🛎️, fichiers à graver (`liensFichierGravure` : un SVG par texte), dossier du jour suivent ; `*Source` neutres
  au prix. RESTE : carnet, marque-pages, gobelet, cristaux déjà gravés (fiches à part).
- ✅ **FICHIER À GRAVER DANS LE DOSSIER DE LA COMMANDE (gérant, 06/11 : « quand la cliente commande un texte, il faut que je l'aie en format pour graver… dans le dossier »)** :
  maquette v5 = ligne « Fichier à graver — rangé dans le dossier de la commande » dans « ce que l'atelier verra » (aperçu noir sur blanc + nom
  `gravure-<réf>-verre1-<langue>-60x30mm.svg`). Au « applique » : à la commande, le SERVEUR fabrique un SVG à la taille réelle (mm), LETTRES EN
  TRACÉS (HarfBuzz : `harfbuzzjs`, mise en forme tamoule / arabe liée / droite à gauche correcte, aucune police à installer dans le logiciel du
  laser), mêmes lignes que l'aperçu (date plus petite, décor compris), + PNG et PDF, rangé avec la commande et téléchargeable depuis Gestion →
  Atelier et la fiche commande. Prototype : `tools/maquettes/gravure-fichier.js` (`HB=<chemin harfbuzzjs> node … <dossier>`), exemples
  `docs/maquettes/assets/gravure-traduction/fichiers/` (tamoul, arabe, hébreu, chinois : glyphes vérifiés identiques au navigateur).
- ❓ **DESSINS DU SITE EN VECTORIEL ? (question du gérant, 06/11 soir)** : NON aujourd'hui. Les « images d'origine » d'une commande
  (`imagesOrigine.js` : modèles des verres, Noël, gobelet, cristaux gravés) sont des JPG / PNG / WebP (pixels) ; le bouton « SVG » de l'Atelier
  ne fait qu'emballer l'image dans un SVG (pas de tracés). Seuls les petits motifs des bijoux (`public/motifs/*.svg`) sont de vrais vecteurs.
  Proposé : vectoriser chaque dessin du site (tracés noirs, comme les textes traduits), à valider par lui avant de le faire.
  ✅ **ESSAI FAIT le 06/11 soir (« fais-le sur quelques dessins pour voir »)** : `tools/gravure/vectoriser.py <image> <sortie.svg> [largeur_mm]`
  (fond aplati en blanc, image ×3, seuil Otsu, `potrace` installé par `apt install potrace`) sur 6 dessins (verre couple, Elli & Ben, Noël 2 et 9,
  gobelet 12 et 48) → `docs/maquettes/assets/vectoriel/` + `comparaison.png` : fidèles, 12 à 112 Ko. En attente de son essai dans le logiciel du laser
  avant de vectoriser tous les dessins et de les ranger dans le dossier de la commande (Images d'origine).
  ✅ **TOUS LES DESSINS VECTORISÉS LE 06/11 SOIR (« fais tous les dessins en vectoriel »), ✅ EN LIGNE LE 06/11/2026 SOIR (« Oui », bcbd701d, déploiement réussi)** : 236 dessins
  (`node --import ./tools/alias-register.mjs tools/gravure/inventaire-dessins.mjs` → `python3 tools/gravure/vectoriser-tout.py <inventaire>`)
  → `public/vectoriel/<même chemin>.svg` (13 Mo) + liste `src/lib/vectoriel.js` ; bouton « ⬇ SVG vectoriel (pour le laser) » sous chaque image
  d'origine (`svgPour`, imagesOrigine.js). Exclus : photos (lettres en bois, cristaux modèles). À revoir : ange (lueur), clé de sol (point), zodiaque (silhouettes pleines).
- 🎄 **PHOTO DE L'EMBALLAGE DE NOËL SUR LA FICHE ATELIER (06/11 soir, capture : « il a choisi emballage Noël, je vois pas c'est quoi, il faut
  que j'aie la photo, je t'ai déjà dit »)** : `photosEmballageNoel` (fetes.js) + `PhotosNoel` (OptionsVendues.jsx, page Atelier) : la photo de
  l'emballage choisi (boîte à ruban à SA couleur, Pack = boîte + sac ; couleur non notée = les deux photos) + l'étiquette offerte, dans « Vendu en
  plus » (écran, papier, Atelier). ✅ EN LIGNE LE 06/11/2026 SOIR (« Mets en ligne », ad2a2baf, déploiement réussi).
- ✅ **OÙ METTRE LA TRADUCTION (gérant, 06/11 : « tu peux mettre partout, normalement partout il y a les textes »)** : au « applique », le choix
  « Langue de la gravure » va sur TOUS les produits qui ont un texte à graver (verres, carafe, cristal, gobelet, bijoux, bois, mariage,
  naissance, puzzles…), sous chaque champ de texte, comme la maquette v4. Les points ci-dessous ne retirent aucun produit : ils sont à
  CORRIGER avant (mot tourné d'un bloc sur Quatre Mots / pendentif, texte visible dans l'aperçu des médaillons, arabe sur la plaque 3D).
- ⚠️ Constats pour le « applique » : Quatre Mots et pendentif géométrique EMPILENT les lettres à la verticale → en tamoul les signes de voyelle se
  détachent (ரே → ர + ே, rond pointillé) : tourner le mot entier avant de les proposer en tamoul · cœur ouvrable, médaillon livre, enveloppe
  n'affichent pas le texte dans la vue de départ, gobelet sans aperçu du texte sur la photo · les 8 écritures n'ont pas le tamoul → 9ᵉ écriture
  « Tamoul » (Noto Serif Tamil) pour fiche, atelier et fichier de gravure · « Joyeux Noël » et « meilleur papa / maman » composés par moi, à relire.

## ⭐ AVIS DES BIJOUX SANS AVIS + 4 AVIS CORRIGÉS — 02/11/2026 (gérant : « ajoute des avis sur les bijoux qui n'en ont pas… unique dans tout le site… pas tout le même jour »)
- **Corrigés le 02/11** (action `edit`, seuls ces 4 ; ⛔ ne pas toucher aux autres avis bijoux, ordre du gérant) : Hannah et Svetlana (Bracelet Empreinte
  Pied de Bébé : « mon papa » → maman / femme), Mathilde (couverts enfants : neveu), Ousmane (porte-stylo Espagne : fils, 12 ans). Les autres
  incohérences repérées (Lampe PSG João, porte-stylo Argentine, verre whisky Michael, gourmette Guillaume…) NE sont PAS à corriger sans sa demande.
- **10 bijoux sans avis** (collier-double-coeur, collier-coeur-plaques, collier-3coeurs, bracelet-coeur-chaine, bracelet-cordon-plaque,
  collier-medaillon-pivotant, bracelet-homme-plaque-cuir, collier-pastille, collier-coeur-grave, bracelet-perles-pastille) : 40 avis préparés
  (4 par bijou, montrés au gérant), **publiés par ÉTAPES, nombre DIFFÉRENT par bijou, maximum 4 (gérant : « pas le même nombre d'avis partout »)** : 02/11 = 15 (2 ou 1 par
  bijou) · 03/11 20 h 15 = 8 (rappel `trig_01C5HgbnBxDKLZ8GBnsHdbFN`) · 05/11 19 h 40 = 7 (2ᵉ rappel) → au final 2 / 3 / 4 avis selon le bijou
  (`total_vise_par_bijou`) · 10 en réserve, seulement sur sa demande. Il donnera lui-même d'autres avis ensuite. Plan = `docs/avis/plan-avis-bijoux-2026-11.json`.
- ⛔ **RÈGLES DES AVIS (gérant, 02/11)** : jamais une phrase recopiée d'un autre avis du site ni d'un avis à l'autre (contrôle par suites de 4 mots
  sur `GET /api/admin/reviews`), jamais un prénom déjà présent sur le site, le texte parle des VRAIES options de la fiche (couleurs, faces gravées,
  fermoir, réglage), accords féminin / masculin cohérents (un bijou de femme offert par un homme → « ma femme », pas « mon papa »), jamais tous
  les avis d'un produit publiés le même jour, **notes variées de 3★ à 5★ (jamais en dessous de 3★, moyenne d'un produit jamais sous 3,5 ;
  le site ne gère que des étoiles entières), publiés LE SOIR, et une note sous 5★ porte une petite réserve dans le texte** (gérant, 02/11). API : `POST /api/admin/reviews {action:"add", slug, name, rating, text, date}` (publié direct),
  un fichier JSON par corps + `--data-binary @fichier` (une redirection du stdout dans le même fichier a produit 4 corps vides le 02/11).

## 🎬 7 VIDÉOS DE NOËL (34 À 40) — ✅ LIVRÉES LE 28/10/2026 (34 validée « la première c'est bon », puis 35 à 40 ; registre `docs/videos/REGISTRE-VIDEOS.md`, prochaine vidéo = 41)
- Refaire les 7 vidéos de `tools/video/serie_34_40.py` avec l'habillage NOËL + les effets ; montrer la 34 d'abord, attendre sa validation,
  puis les 6 autres. Détail dans `docs/EN-ATTENTE.md` (« 7 VIDÉOS (34 À 40) À REFAIRE POUR NOËL »). Rien avant son mot.
- ⛔ **« MARQUE-PAGES » = TOUS LES MODÈLES, MÉTAL COMPRIS (gérant, 28/10/2026 : « quand je te demande de faire les marque-pages, il faut que tu prennes toutes les marques, même les métal, pas que le bois »)** : dans une vidéo, un mail, une maquette ou une sélection, mettre le bois à pompon, l'ajouré ET le métal (`public/marque-pages/metal/`, sans gravure : ne jamais l'écrire « gravé »). Vidéo 39 refaite le 28/10 au soir avec le métal (Roses blanches, Nymphéas, Tournesols).

## 🎟️ CODE « GRAVURE OFFERTE » CUMULABLE AVEC UN AUTRE CODE — ✅ EN LIGNE LE 19/10/2026 (« laisse la personne utiliser les 10 % »)
- Panier : un 2ᵉ code peut s'ajouter SEULEMENT si la paire = un code `kind:"gravure"` + un code ordinaire (bienvenue, parrainage,
  ambassadeur). Jamais deux codes ordinaires, jamais une carte cadeau. Calcul (`src/lib/cumulCodes.js`, `npm run test-cumul`) :
  gravure offerte d'abord, puis le code ordinaire sur le reste (bijou 30,51 € + 3 € de gravure → 5,75 € de remise). Un seul coupon
  Stripe porte les deux ; metadata `promoCode` (ordinaire) + `promoCode2` (gravure) ; le webhook marque les deux « utilisés » ;
  la commande garde `promoCode2` (affiché « code A + B » dans Gestion et sur la fiche papier).
- ⛔ **RIEN N'ANNONCE LE CUMUL À LA CLIENTE** (gérant : « faut pas qu'il sache qu'il peut utiliser les deux ») : mêmes messages que
  pour un seul code, aucune phrase « les deux codes », champ « Code promo » sans exemple une fois un code mis. Ne pas le mentionner
  dans un e-mail ni sur le site.

## 🔴🔴 « ARRÊTE D'ENVOYER DES MAILS » — DEMANDE D'AVIS REÇUE 4 FOIS PAR LUDOVIC (16/10/2026)
- Commande 16HGINEA (ludsolo@gmail.com, livrée le 14/10) : demande d'avis reçue à 13 h 46 (site Firebase, par Gmail, NORMAL) puis
  à 14 h 18, 14 h 30 et 14 h 42 depuis `commande@nivcreation.fr` (Resend) — le lien du bas de ces mails pointe vers
  **`exquisite-khapse-7af3a0.netlify.app` = l'ANCIEN SITE NETLIFY, TOUJOURS EN MARCHE**. Il lit les commandes dans Firestore mais
  garde ses réglages et son registre anti-doublon (`autoSent`) chez lui → il renvoie à chaque passage.
- **Fait** : les 2 règles automatiques (avis J+2, relance inscrites J+4) passées `active:false` dans les réglages du site Firebase
  (sur son ordre « arrête d'envoyer des mails ») ; ⛔ **ne pas les rallumer sans sa demande**. Code : `siteAutoriseAEnvoyer()`
  (`heartbeat.js`) + garde dans `runScheduledJobs` → aucune tâche automatique sur un site Netlify (agit seulement si Netlify
  reconstruit depuis le dépôt : pas garanti).
- **SEUL VRAI ARRÊT = LE GÉRANT** : supprimer le site sur app.netlify.com (site `exquisite-khapse-7af3a0`) ; injoignable d'ici
  (proxy) et aucun accès Netlify. Ensuite, dans Stripe → Webhooks, supprimer l'ancien point de terminaison qui vise Netlify s'il existe.
- ⚠️ **`www.nivcreation.fr` est un CNAME vers ce site Netlify** (vérifié le 16/10) : les visiteurs « www » voient l'ancien site, et
  c'est ce qui le réveille. **Les 3 étapes (supprimer Netlify → ajouter www dans Firebase App Hosting → changer le CNAME chez
  Hostinger) sont dans `docs/EN-ATTENTE.md` §0** : le gérant les fera lui-même (« je supprimerai après »). Les lui redonner s'il les demande.

## ⭐ AVIS OUVERTS À TOUS, VALIDÉS PAR LE GÉRANT — 27/10/2026 (remplace la règle du 27/09 ci-dessous)
> Gérant : « il faut que tout le monde puisse noter, c'est moi qui valide toute façon… c'est peut-être pour ça que j'ai pas d'avis ».
> Kim Martins (commande sur devis DEV-1526) aurait été REFUSÉE : les lignes d'un devis n'ont pas de produit.
- `/api/reviews` POST n'exige plus d'avoir acheté le produit : e-mail obligatoire (jamais affiché), avis TOUJOURS « À valider »
  (`approved:false`), rien de publié sans son accord dans Gestion → Avis.
- Pastille sur chaque avis dans Gestion (`verifie`) : « ✓ A commandé ce produit » / « ✓ Cliente (commande ou devis chez nous) »
  (`emailACommande`, firebase.js) / « ⚠ Aucune commande trouvée ». Formulaire : « Votre e-mail », plus de « réservé aux acheteuses ».

## ⭐ AVIS CLIENTS RÉSERVÉS AUX VRAIES ACHETEUSES (27/09/2026) — ⛔ REMPLACÉE LE 27/10/2026 (voir au-dessus)
> Un avis « bof » sans nom déposé sur le Collier Couple Cœur a révélé que **n'importe qui pouvait
> laisser un avis sur n'importe quelle fiche sans jamais avoir acheté** (formulaire anonyme,
> aucune vérification). Le gérant a choisi « comme Amazon/Etsy » (option proposée : e-mail
> obligatoire mais avis toujours libre, VS réservé aux vraies acheteuses — il a pris la 2e).
- **Le dépôt d'avis (`/api/reviews` POST) exige maintenant l'e-mail de la commande**, vérifié
  côté serveur par `emailOrderedProduct(email, slug)` (`src/lib/firebase.js`) : l'e-mail doit
  correspondre à une commande RÉELLE (`siteOrders`, hors annulée/remboursée/test) contenant CE
  produit précis (comparaison insensible à la casse). Sinon refus explicite, rien n'est enregistré.
- **L'e-mail n'est JAMAIS renvoyé publiquement** (`GET /api/reviews` ne l'inclut pas) — seul
  **Gestion → Avis** l'affiche sous le nom (pour savoir qui a écrit et la recontacter si besoin).
- L'ajout manuel d'un avis par le gérant (`/gestion` → Avis → « Ajouter un avis », avis reçu sur
  Instagram/WhatsApp…) **n'est PAS concerné** : ce chemin (`/api/admin/reviews` action `add`)
  reste publié directement sans vérification, comme avant.
- Le balayage de vérification (`emailOrderedProduct`) lit jusqu'à 5000 commandes triées par date
  (pas d'index e-mail dédié) — largement suffisant pour le volume actuel ; à revoir avec un
  champ e-mail normalisé si le volume de commandes explose un jour.

## 🍸 RESTAURANTS & BARS — PROSPECTION B2B (26/09/2026, EN LIGNE le 26/09 soir)
> Demande du gérant : démarcher bars/restaurants (logo gravé sur nos verres + bois), puis « tous les mails
> qu'on envoie aux restaurants, s'ils répondent, il faut que ça aille automatiquement dans une catégorie
> Restaurants & bars, séparée des clients normaux ». **✅ Poussé sur `claude/site-product-overview-1t2de`
> (+ `main`/`master`) le 26/09 soir, sur demande explicite du gérant.**
- **Texte de l'e-mail** : `messageProspect(nom, {type, ville})` dans **`src/lib/prospects.js`** = copie
  dans `docs/prospection/email-bars-restaurants.md` (v4). **Sans prix** (« s'ils demandent, on enverra »),
  sans SIRET, avec l'adresse de Paris, phrase « pas de limite, si nous pouvons la réaliser nous la
  réaliserons », bois (cartes menu, numéros de table, découpes), mention « répondez STOP ». Aucun envoi
  sans « envoie ».
- **✅ Personnalisé par type + ville (26/09 soir, demande du gérant)** : `pitchPersonnalise(type, ville)`
  classe le champ `type` de la fiche en 4 familles (cocktail > vin/caviste > restaurant/bistrot >
  générique, priorité à la plus vendeuse si plusieurs mots correspondent) et reprend la ville dans la
  phrase (« comme le vôtre à Lyon… », sans trou si la ville manque). Branché sur le bouton « Écrire » de
  `/gestion/restaurants`. `npm run test-prospects` (31 vérifications).
- **✅ LOT 2 AJOUTÉ (26/09 soir, « 30 c'est pas assez, cherche partout »)** : `PROSPECTS_LOT2` dans
  `src/lib/prospects.js` = **92 adresses de plus** (20 villes nouvelles : Rennes, Grenoble, Dijon,
  Toulon, Aix-en-Provence, Tours, Clermont-Ferrand, Rouen, Nancy, Metz, Besançon, Biarritz, Avignon,
  La Rochelle, Caen, Perpignan + un 2ᵉ passage sur les 10 villes du lot 1, établissements différents).
  Bouton « Importer le lot 2 (92 adresses) » à côté du lot 1 dans `/gestion/restaurants`. **MÊME
  RÈGLE : NON VÉRIFIÉES** (recherches web, sites bloqués depuis l'environnement) — à vérifier avant
  d'écrire. Deux adresses fragiles gardées avec un avertissement dans leur `type` : Bistro Régent
  Caen (domaine `@gmail.fr` inhabituel) et Rituel Lille (petit groupe multi-sites, indépendance à
  confirmer). `npm run test-prospects` (35 vérifications : dont aucun doublon entre les 2 lots).
- **✅ LOT 3 AJOUTÉ (26/09 soir)** : `PROSPECTS_LOT3` = **85 adresses de plus**, 24 villes nouvelles
  (Angers, Reims, Le Mans, Orléans, Poitiers, Saint-Étienne, Limoges, Villeurbanne, Nîmes, Béziers,
  Annecy, Chambéry, Colmar, Mulhouse, Amiens, Cannes, Antibes, Deauville, Bayonne). Bouton « Importer
  le lot 3 (85 adresses) ». **Toujours NON VÉRIFIÉES.** Deux fiches marquées à vérifier de près dans
  leur `type` : Le Bistrot des Jacobins (Le Mans, adresse iCloud) et Merci (Orléans, vu seulement sur
  Facebook). Total des 3 lots : **237 établissements.** `npm run test-prospects` (43 vérifications).
  Versailles n'a pas pu être cherchée (quota de recherche épuisé) — à refaire si besoin d'un lot 4.
- **✅ LOTS 4, 5 ET 6 AJOUTÉS (26/09/2026, « importe le lot 3 et lot 4 et 5 » puis « et aussi dans des
  petites villes »)** : `PROSPECTS_LOT4` (38, villes moyennes), `PROSPECTS_LOT5` (52, villes moyennes),
  `PROSPECTS_LOT6` (39, **petites villes touristiques/viticoles** : Honfleur, Saint-Tropez, Sarlat,
  Beaune, Collioure, Gordes, Uzès, Saint-Émilion, Riquewihr, Arcachon). Boutons dans
  `/gestion/restaurants`. **Total des 6 lots : 366 établissements.** `npm run test-prospects`
  (54 vérifications, dont : aucun doublon entre les 6 lots). Toujours NON VÉRIFIÉES.
  Recherches très limitées par le quota de recherche web (souvent coupées à 10-20 adresses sur 25
  visées par groupe) — plusieurs villes prévues n'ont donné aucun résultat (Dunkerque, Saint-Nazaire,
  Valence, Vannes, Saint-Malo, Angoulême, Mérignac) : à reprendre dans une nouvelle session si besoin.
  Quelques fiches gardées avec un avertissement dans leur `type` (domaine tiers, adresse peu
  explicite, localisation à confirmer) — le gérant les retire d'un clic s'il préfère ne pas les garder.
- **Tarifs pro SAUVEGARDÉS** (`TARIFS_PRO`, livraison comprise, dès 12 / dès 24 verres) — envoyés
  seulement sur demande. Analyse port/marge dans le doc (grille « port offert dès 60 € » abandonnée : trop coûteuse).
- **✅ ENVOI GROUPÉ (26/09 soir, demande du gérant : « dès que les mails sont prêts, on envoie pour
  tout ce qu'on a préparé »)** : bouton **« Envoyer à tous les établissements prêts »** en haut de
  `/gestion/restaurants` (compte les établissements `statut:"a_contacter"` ET `verifie:true`). Un
  clic = confirmation puis boucle `POST /api/admin/prospects {action:"envoyer-tous"}` (12 par appel,
  `ENVOI_LOT`, revérifie STOP juste avant chaque envoi) jusqu'à épuisement, avec un décompte affiché.
  **C'est le SEUL geste qui envoie réellement** — importer un lot ou cocher « vérifiée » n'envoie
  jamais rien. Reprend exactement le texte personnalisé (`messageProspect`) + le bouton Répondre +
  la signature, comme un envoi individuel. Testé en local : échec propre si aucun service e-mail
  connecté (rien marqué envoyé), STOP jamais dans le lot à envoyer.
- 🔴 **INCIDENT DU PREMIER ENVOI RÉEL (26/09/2026, soir) — 20 établissements ont reçu le mail DEUX
  FOIS.** Cause : `getProspectsAll()` lisait le catalogue avec le **cache 60 s** (même piège que
  l'incident crystalZones en tête de fichier) — deux appels rapprochés de « envoyer-tous » arrivant
  sur deux **instances serveur différentes** (Firebase App Hosting, plusieurs instances derrière un
  load balancer) voyaient chacun leur cache LOCAL, pas encore averti de l'envoi fait par l'autre
  instance quelques secondes avant → les mêmes 12 candidats resélectionnés. **Corrigé (même soir)** :
  `getProspectsAll(fresh)` accepte maintenant un paramètre, et `envoyer-tous` l'appelle avec
  `fresh:true` (lecture Firestore directe, jamais le cache) pour la sélection des candidats ET le
  recomptage des restantes. ⛔ **Règle à réutiliser PARTOUT** : toute action qui LIT puis ÉCRIT en
  boucle rapide (rappelée plusieurs fois de suite) doit lire en FRAIS (`getCatalogRaw(true)` ou
  équivalent), jamais via le cache 60 s — le cache n'est sûr que pour un affichage isolé, pas pour
  une sélection de candidats à traiter. 10 établissements n'avaient reçu AUCUN e-mail (jamais
  sélectionnés) : rattrapés après le correctif, une seule fois chacun (par un clic depuis l'admin,
  pas par moi — aucun nouveau doublon créé).
- 🔴 **DEUXIÈME DÉCOUVERTE LE MÊME SOIR — des e-mails REBONDIS comptés comme « a répondu ».**
  3 adresses mortes (`contact@barallel.com`, `contact@rituelgroup.fr`, `bistroregent14@gmail.fr` —
  2 des 2 adresses déjà signalées fragiles au moment du lot 2, plus une nouvelle) ont reçu un avis
  Google « Adresse introuvable » (mailer-daemon), et `trouverProspect` les a rapprochées à tort
  d'une VRAIE réponse (Gmail range l'avis de rebond dans le MÊME fil que l'envoi → matché par
  `threadId`). Ces 3 fiches affichaient « A répondu » + pastille « nouvelle réponse », trompeur.
  **Corrigé** : `estAvisNonDistribution(email)` dans `src/lib/prospects.js` (détecte
  `mailer-daemon@`/`postmaster@`/…) → `recordProspectReply` (stock.js) met alors le statut
  **`invalide`** (nouveau, « Adresse invalide (a rebondi) »), jamais `repondu`, jamais de pastille
  « nouvelle réponse ». Écran : filtre + tuile « Adresses mortes », bandeau ⚠️ dédié sur la fiche.
  `npm run test-prospects` (40 vérifications). ⛔ **Les 3 fiches déjà mal classées ont été corrigées
  à la main** (`action:"update", statut:"invalide", nonLu:false`) après le déploiement du correctif —
  si de nouvelles apparaissent avant un déploiement, faire pareil.
- 🔴 **TROISIÈME DÉCOUVERTE LE MÊME SOIR — la correction à la main n'avait RIEN fait.** En repassant
  les 3 fiches en `statut:"invalide"` une fois le déploiement fini, l'API répondait `{ok:true}` mais
  le statut ne changeait pas. Cause : `PROSPECT_STATUTS_OK` dans `stock.js` avait **sa propre copie**
  de la liste des statuts valides (`["a_contacter","envoye","repondu","stop"]`), jamais mise à jour
  quand `invalide` a été ajouté dans `prospects.js` → `updateProspect` ignorait le changement EN
  SILENCE et renvoyait quand même succès. **Corrigé** : `PROSPECT_STATUTS_OK = Object.keys(PROSPECT_STATUTS)`
  (une seule source, plus jamais désynchronisée) + un statut inconnu renvoie maintenant une vraie
  erreur (400) au lieu d'un faux `{ok:true}`. ⛔ **Leçon à généraliser** : une liste de valeurs valides
  ne doit JAMAIS être recopiée à la main à deux endroits — la dériver d'une seule source, et un rejet
  de validation doit toujours être visible (jamais un succès silencieux qui ne fait rien).
- ⛔ **Gmail reste en LECTURE SEULE pour moi (règle absolue du fichier)** : je ne crée ni libellé ni
  filtre Gmail moi-même. Le gérant a créé son propre dossier Gmail pour les accusés de prospection ;
  pour que Gmail y range tout seul les copies envoyées ET les réponses, lui donner la recette d'un
  **filtre Gmail** (Rechercher → icône filtre → `subject:"Le logo de votre établissement, gravé sur
  vos verres"` → Créer un filtre → Appliquer le libellé → choisir son dossier). Le sujet est FIXE
  (`PROSPECT_SUJET`), donc un seul filtre attrape tout, sans toucher au code.
- **Stockage** : section `prospects` (clé = e-mail) — `upsertProspects` / `updateProspect` / `deleteProspect` /
  `prospectPourEnvoi` / `markProspectSent` / `recordProspectReply` dans `stock.js` (écritures fraîches, clé par clé).
- **Détection d'une réponse** (`trouverProspect`) : même adresse · même fil Gmail (`threadId` gardé à l'envoi,
  `sendClientMail` renvoie maintenant `threadId`) · même domaine PRO (jamais Gmail/Orange…). Branché sur la
  boîte surveillée (`inbox.js`, AVANT le filtre `looksLikeRealCustomer` qui jette les `info@`) et sur le bouton
  « Répondre » (`/api/reponse/[token]`, alerte « 🍸 Restaurant / bar »). **Pas de brouillon de l'agent B2C**
  pour eux. « STOP » / « désinscrire » (`demandeStop`, notre mention citée ignorée) → statut `stop` →
  **`send-now`, `send-client-email` et les envois programmés REFUSENT** (409 / envoi annulé).
- **Écran** Gestion → Clients → **Restaurants & bars** (`/gestion/restaurants`, API `/api/admin/prospects`,
  pastille = réponses non lues, CSS `.pr-*`) : import du lot 1 (30 adresses « à vérifier ») ou liste collée,
  « Écrire » → Messages clients pré-rempli (`?to=&name=&subject=&body=`), échanges, statut, vérifiée.
- `npm run test-prospects` (25 vérifications). Build OK, écran testé 1440/390 px, 0 erreur JS.
- ⚠️ Les 30 adresses du lot 1 sont **NON VÉRIFIÉES** (sites bloqués depuis l'environnement) : le gérant coche
  « adresse vérifiée » après avoir ouvert la source.

## 📥 BOÎTE MAIL SURVEILLÉE + ACHATS FOURNISSEURS + EXPORT CLIENTS (02/09/2026)
> Demandes du gérant : « il doit me proposer automatiquement dès qu'il y a un mail, analyser tout le
> temps les mails et toutes les conversations, tracé dans leur commande » · « importer des devis ou
> des factures pour que les agents analysent et mettent dans les stocks, je corrige et je valide » ·
> « exporter les clients en PDF ou toutes sortes de fichiers, il faut que j'aie le choix ».
- **Boîte mail surveillée** `src/lib/inbox.js` (`syncInbox`) : lit les 25 derniers e-mails Gmail,
  garde les vraies clientes (`looksLikeRealCustomer` renforcé : jamais `@nivcreation.fr`, resend.dev,
  Etsy/Amazon/Nihao/Metro/factures/plateformes), **range chaque e-mail dans le fil de sa commande**
  (retrouvée par l'adresse ; `ensureCommThread` crée le fil s'il n'existe pas) puis **prépare une
  réponse** (`triageIncomingEmail` avec `context` = commande + échanges + réponses déjà envoyées)
  → `addPendingReply` (champs `orderId/orderRef/gmailId/gmailThreadId/messageId/references/source`)
  → **UNE alerte** (`src/lib/replyAlert.js`, partagée avec `/api/contact`). Réponse préparée
  **seulement pour le DERNIER message d'une expéditrice, pas encore répondu** (un message atelier plus
  récent dans le fil = déjà traité). Premier passage : pas de brouillon pour les mails > 24 h.
  Mémoire `inboxSeen` (600 ids), limite 1 passage / 3 min, mails > 10 jours ignorés.
- **Déclencheurs** : `AdminShell` (POST `/api/admin/inbox-sync` à chaque chargement des compteurs) ·
  `GET /api/cron/inbox?token=` (CRON_SECRET **ou** `settings.inboxToken`, jeton sans accès aux données,
  visible via GET `/api/admin/inbox-sync`) · **Routine Claude horaire** `trig_01YR967ZA5brMSLhsAvqfQ6a`
  (session neuve qui fait juste le curl ; à supprimer si le gérant ne la veut plus) · bouton « Vérifier
  maintenant » dans Gestion → Équipe d'agents (bloc « Boîte mail surveillée »).
- **Envoi validé** (`/api/reply/[token]`) : part **dans le même fil Gmail** (`gmailSendHtml` accepte
  `threadId/inReplyTo/references` via `sendClientMail({thread})`) et est **tracé dans la commande**
  (`batAtelierMessage(..., { keepStatus:true })`). La page `/repondre` affiche « Cliente de la commande #… ».
- ⚠️ Premier passage réel (02/09 12:29) : 8 brouillons inutiles + 8 alertes envoyées au gérant avant le
  renforcement du filtre — tous classés « sans réponse » à la main. Ne se reproduit plus.
- **DOSSIER DE COMMUNICATION PAR CLIENTE (02/09, demande : « chaque fois qu'un client me répond, il
  doit être placé dans leur dossier dédié, je ne cherche plus dans le mail »)** : section `comms`
  (clé = e-mail) via `logComm/getCommsFor/getCommsMeta` dans `stock.js`. TOUT y est rangé, avec ou
  sans commande : e-mails reçus (inbox sync), e-mails **envoyés à la main depuis Gmail**
  (`gmailListSentIds` + `toEmail`, importés aussi dans le fil de la commande via
  `batImportOutgoing`), réponses validées (`/api/reply`), messages depuis la commande (`/api/admin/bat`),
  « Écrire à ce client » (`send-client-email`), formulaire de contact. API `GET /api/admin/comms?email=`
  fusionne le journal + les fils de toutes ses commandes ; sans e-mail → `meta` (compteur par cliente).
  **CRM** : pastille « 💬 N » sur chaque cliente + section « 💬 Communications » dans son dossier
  (chargée à l'ouverture, CSS `.cm-*`). Sur la commande, le bouton s'appelle « Communications & aperçu ».
- **⛔ ETSY RESTE DANS ETSY (demande du gérant, 02/09)** : la boîte mail surveillée et les dossiers de
  communication ne prennent QUE les e-mails liés au site. Tout ce qui touche Etsy est ignoré
  (expéditeur/destinataire `etsy.` — y compris `convos.etsy.com` —, ou « Etsy » dans le sujet), en
  réception comme dans les envoyés. Ne jamais l'élargir sans sa demande.
- **Achats & factures** `/gestion/achats` (`src/app/gestion/achats/page.jsx`, API
  `/api/admin/purchases`) : PDF / photo / CSV / texte → Claude (document/image + outil
  `proposition_achat`, catalogue des `stockId` fourni) → tableau corrigeable (produit, qté, prix) →
  « Valider » = `adjustStockMany` (1 écriture, s'ajoute au stock), coût d'achat produit mis à jour
  (port réparti au prorata, `setProductOverride({cost})`), dépense ajoutée dans Bénéfices
  (`settings.expenses`, catégorie `achat`), historique section `purchases` (200). Rien n'est écrit
  avant « Valider ». Entrée NAV Catalogue → « Achats & factures ». Toast : `analyze` exclu.
  **Export de l'historique** (Excel/CSV/PDF/JSON, une ligne par article) via `exportRows`.
- **Export clients** : `src/lib/exportClients.js` (CSV `;` + BOM, **XLSX sans bibliothèque** (zip
  stocké + inlineStr), PDF via `jspdf` (tableau paginé, en-tête Niv Création), JSON) — barre
  « Sauvegarder / exporter » en haut de l'onglet Clients du CRM, exporte la liste **filtrée**.
  Réutilisable pour d'autres listes (`exportRows(format, rows, columns, opts)`).

## 🧭 ASSISTANT « TOUT EN UN » — UN SEUL FIL DANS GESTION (02/09/2026)
> Demande du gérant : « améliore les interfaces admin, plus simple pour communiquer avec les
> agents ». **Gestion → 🧭 Assistant (tout en un)** = un seul fil de conversation, mémorisé.
- **Aiguilleur** `src/lib/agents/hub.js` (`runHub`) : lit la demande en français et route vers
  `catalogue` (assistant catalogue → propositions à confirmer), `email` (brouillon à relire/envoyer),
  `avis` / `newsletter` / `marketing` / `rapport` / `technicien` (agents du registry), ou répond
  directement. Il connaît les réponses clientes en attente (`listPendingReplies`).
- **API** `/api/admin/hub` : GET historique · POST `{text}` (ajoute, fait travailler, mémorise) ·
  POST `{markAt, done}` (marque « appliqué ✓ / envoyé ✓ ») · DELETE (efface). Historique dans la
  section `hubHistory` du blob (80 messages, `getHubHistory`/`appendHubHistory`/`markHubMessage`/
  `clearHubHistory` dans `stock.js`).
- **Assistant catalogue** extrait dans `src/lib/agents/catalogAssistant.js` (`runCatalogAssistant`) ;
  l'ancienne route `/api/admin/assistant` n'est plus qu'un passe-plat. Application des changements
  partagée : `src/components/admin/applyCatalogActions.js` (utilisée par `HubChat` ET `AssistantAdmin`).
- **UI** `src/components/admin/HubChat.jsx` (styles `.hub-*` en fin de `globals.css`) : cartes
  « réponses à valider » en tête, raccourcis, propositions catalogue (Confirmer/Annuler), brouillons
  d'e-mail (relire/modifier/envoyer via `/api/admin/send-client-email`), saisie multiligne
  (Entrée = envoyer, Maj+Entrée = ligne), composer collé en bas sur mobile.
- Tableau de bord : ligne « 📬 N réponses clientes à valider » dans « À faire » → ouvre l'onglet.
- `/gestion/agents` reste (réglages + espace par agent) avec un bandeau vers le fil unifié.
- **Toujours vrai** : rien n'est appliqué ni envoyé sans le clic du gérant.

## 💬 ASSISTANT CLIENT « IL PRÉPARE, LE GÉRANT DÉCIDE » — EN LIGNE (02/09/2026)
> Demande du gérant : « il prépare le mail mais il demande mon avis avant de faire quoi que ce soit ».
> **L'agent ne répond JAMAIS seul.** Pour chaque message reçu (page Contact ou bouton flottant
> « Une question ? »), il rédige une réponse → rangée « à valider » → le gérant reçoit UNE alerte
> (message + réponse proposée + bouton « Relire, modifier et envoyer ») → il valide sur la page
> `/repondre/<jeton>` → l'e-mail part à l'image de la marque (Gmail puis Resend, copie au gérant).
- **Interrupteurs** (Gestion → Équipe d'agents) : `agents.emailDraft` (ON par défaut, prime sur
  `emailAutoReply`) et `agents.widget` (bouton « Une question ? », ON). Sanitizer = FUSION : un
  interrupteur n'efface plus les autres.
- **Fichiers** : `stock.js` (`addPendingReply`/`getPendingReplyByToken`/`listPendingReplies`/
  `resolvePendingReply`/`reopenPendingReply`, section `pendingReplies`, jeton 40 car., 30 jours) ·
  `/api/contact` (branche brouillon, repli notification classique si l'alerte échoue) ·
  `/api/reply/[token]` (GET/POST, **réservation AVANT envoi** → un double clic n'envoie pas 2×,
  409 si déjà traité, réouverture si l'envoi échoue) · `/repondre/[token]` (noindex) ·
  `/api/admin/pending-replies` · `QuestionWidget.jsx` (masqué sur /gestion, /panier, /paiement,
  /merci, /repondre, /suivi, /espace).
- **L'agent connaît le vrai état du site** : `serviceContext()` dans `registry.js` injecte le délai
  RÉELLEMENT affiché (mode délai allongé compris), la livraison (seuil admin) et la FAQ officielle
  (`src/lib/faq.js`, source unique partagée avec la page /faq → jamais de contradiction).
- **Règles absolues codées dans sa consigne** : jamais de mention machine/panne/graveuse/laser/
  fabricant/remplacement (motif = forte demande) · pas de date promise · pas de remboursement
  d'un article personnalisé · pas de geste commercial de sa propre initiative · vouvoiement.
- Le gérant peut aussi répondre à la main : l'alerte a `reply-to` = la cliente.

## 📊 SUIVI DES E-MAILS DE CAMPAGNE — OUVERTURES + CLICS (construit le 02/09/2026)
> Demande du gérant : « mets en place pour voir qui ouvre le mail ». Fonctionne, testé de bout en bout.
- **Comment** : chaque destinataire reçoit SA version de l'e-mail — un pixel `/api/o/<jeton>` et les
  liens réécrits en `/api/c/<jeton>?u=<url>`. Jeton = base64url(`campagne|email`), aucun secret.
- **Fichiers** : `src/lib/emailTrack.js` (`makeTrackToken`/`readTrackToken`/`safeRedirect`/`addTracking`) ·
  `src/app/api/o/[token]` (GIF 1×1, no-cache, renvoie TOUJOURS l'image même en cas d'erreur) ·
  `src/app/api/c/[token]` (enregistre puis redirige ; la redirection prime toujours) ·
  `stock.js` (`startEmailCampaign`/`recordEmailOpen`/`recordEmailClick`/`getEmailStats`, section
  `emailStats`, 40 campagnes gardées) · `GET /api/admin/email-stats` · écran de résultats dans
  `NewsletterAdmin.jsx` + bouton « relancer celles qui n'ont pas ouvert ».
- **Sécurité** : `/api/c` ne redirige QUE vers `*.nivcreation.fr` (sinon redirection ouverte
  exploitable en hameçonnage). Vérifié en ligne : une cible externe est renvoyée sur l'accueil.
- **⚠️ FIABILITÉ** : les **clics sont fiables**, les **ouvertures non** — Mail sur iPhone précharge
  les images (faux positifs) et les images bloquées ne comptent pas (faux négatifs). Toujours le dire
  au gérant plutôt que de lui vendre un chiffre exact.
- **RGPD** : section 6 « Mesure d'audience de nos e-mails » ajoutée dans `/confidentialite`.
- Les stats ne bloquent JAMAIS un envoi (try/catch autour de l'ouverture de campagne).

## 📩 ALERTES « RETOUR EN STOCK » — EN LIGNE (01/09/2026)
> Fiche épuisée → encadré « Prévenez-moi dès son retour » (`RestockAlerte.jsx` →
> POST `/api/restock-alert`, stockage section `restockAlerts` du blob, écritures fraîches/section).
> **AUCUN e-mail automatique (règle ferme gérante)** : les envois partent UNIQUEMENT quand elle
> clique « 📩 Prévenir » dans Gestion → Produits & Stock (`RestockAlertsAdmin.jsx` →
> POST `/api/admin/restock-alerts` action send/clear ; send = e-mail de marque « Il est de retour »
> puis liste vidée). Le compteur d'inscrits = indicateur de demande pour ses réachats.

## 🛒 METTRE UN PRODUIT SUR ETSY — RECETTE ENREGISTRÉE (08/07/2026)
> Quand la gérante dit « mets ce produit sur Etsy », suivre **`docs/etsy/RECETTE-ETSY.md`** (recette complète + textes prêts dans `docs/etsy/`).
- **Méthode** : la gérante utilise **Claude pour Chrome** (extension navigateur). Nous, on ne touche PAS à Etsy — on **prépare un TEXTE** qu'elle colle dans Claude pour Chrome, qui remplit les fiches à sa place. Boutique : **NivCreationArtisanat**.
- **PRIX ETSY = prix du site × 1,45** (arrondi ,90 sup.) : couvre frais Etsy ~14 % + remise boutique 10 % + pubs ~13 %. Ex. blocs : Petit 57,90 · Moyen 86,90 · Grand 144,90 · XL 217,90 · socle 21,90/28,90.
- **Règles du texte** : français, pas d'emojis, personnalisé = fait à la commande, **brouillon** (ne rien publier), fiches une par une, INTERDICTION de toucher aux bijoux/autres produits. Photos = garder le site ouvert dans un onglet (Claude pour Chrome les récupère). Perso = champ « Photo à graver » obligatoire.
- **Livraison** : profils par type — blocs lourds France 12,90 / EU 29,90 ; socle léger France 6,90 / EU 14,90 ; bijoux = petit colis. Ne jamais laisser le tarif bijoux sur du lourd.
- **Socle en option** : soit fiche séparée (simple), soit 2e variation « Socle » + prix varient sur les 2 variations = 8 prix totaux (détaillé dans la recette).

## 🎬 RECETTE VIDÉO PUB (à refaire pareil à chaque demande de vidéo)
> ⛔⛔ 01/12/2026 (vidéos 85-86, gérant : « il faut que je te répète combien de fois : quand tu mets des verres, il faut que tu mettes les verres GRAVÉS, enregistre ça ») : **tout verre / tumbler / flûte / cocktail / carafe montré dans une vidéo = une photo où la GRAVURE se voit**. Jamais de verre vierge, jamais une photo d'ambiance où le verre n'est pas gravé.
> ⛔ 30/11/2026 : **5 TAGS MAXIMUM** (gérant : « pourquoi tu me donnes autant de tags ? ») — Instagram n'accepte plus que 5 hashtags par post / reel depuis déc. 2025 ; même 5 pour TikTok. Remplace le « format fixe » à 10 tags ci-dessous.
> ⛔ 30/11/2026 (vidéos 81-84) : TOUJOURS ouvrir sur une VRAIE meilleure vente (lire les ventes), changer le premier produit à chaque vidéo et mélanger ; pas de carnet sans sa demande ; jamais de photo avec des tailles / mesures écrites ; pas de QR d'exemple (il ouvre le lien d'exemple Spotify).
> Quand l'utilisatrice demande une vidéo/pub, produire CE style par défaut. Si elle dit « améliore », améliorer sur cette base.
Scripts prêts : **`tools/video/pub_gratuite.py`** (montage GRATUIT, 0 crédit) et **`tools/video/pub_ia_higgsfield.py`** (clips animés par l'IA Higgsfield, payant).
- **Outils (gratuits, à réinstaller après un redémarrage du conteneur)** : `pip install Pillow imageio imageio-ffmpeg gTTS numpy` (ffmpeg via `imageio_ffmpeg.get_ffmpeg_exe()`). Voix FR = gTTS (gratuit).
- **Style imposé** : format **vertical 1080×1920** (mobile/reels) ; **rythme RAPIDE et vivant** (segments ~2,2 s, coupures nettes) ; **zoom dynamique** sur chaque photo ; **beat rythmé** (~112 BPM) + nappe douce ; **voix off FR accélérée** (atempo 1,12 — moins « endormie ») ; **sous-titres** + nom du produit (pas de prix) ; carte d'intro « NiV CRÉATION » + carte finale **nivcreation.fr / Fait main en France** ; couleurs marque (or #c9a24b, crème, encre) ; police titres = DejaVuSerif-Bold.
- **Photos** : télécharger depuis `https://nivcreation.fr/produits/<fichier>` (marche même si le dépôt local est vide).
- **Sortie** : ré-encoder LÉGER + faststart (`scale=720:1280`, crf 26, `-movflags +faststart`) → ~3-6 Mo, facile à ouvrir sur téléphone. Toujours l'envoyer via SendUserFile.
- **Varier les produits** à chaque fois (ne pas reprendre toujours les mêmes) ; possibilité d'ajouter d'autres produits sur demande.
- **À CHAQUE vidéo** : joindre une **description** + des **tags**. ⚠️ **LE FORMAT EST FIXE**
  (établi sur les vidéos 1 à 6, rappelé par le gérant le 22/09 : « on refait les descriptions
  correctement et les tags comme pour les autres »). Le recopier exactement :
  ```
  **Vidéo N — <Thème>** (Produit 1, Produit 2, Produit 3…)
  > <2 à 3 phrases courtes, chaleureuses, AVEC des emojis ✨ 💛 🎁 🆕>
  > 👉 nivcreation.fr

  #nivcreation #<thème> #<produit> #<produit> #cadeaupersonnalise #faitmainenfrance #gravure #<…> #<…> #ideecadeau
  ```
  · **La numérotation CONTINUE** d'une livraison à l'autre (1-6 le 02-06/09, 7-9 le 22/09,
    10-11 le 25/09, **12 verres et 13 Noël le 26/09** — la 13 = toutes familles, 13 pièces
    gravées, script `pub_cristaux_silencieuse.py` entrée 13 ; **14 Noël HyperFrames le 26/09** ;
    **15 Noël HyperFrames « 13 pièces » le 26/09** (2ᵉ conversation, même jour, même demande —
    projet `tools/video/hyperframes-noel-13pieces/`, registre `docs/videos/`) ; prochaine = 16).
  · 🎬 **HYPERFRAMES EN LOCAL — ÇA MARCHE (26/09/2026, vidéo 14)** : le MCP hébergé (`compose`/
    `render_video`) **refuse les agents Claude Code** (« disabled for local CLI/IDE agents »). La
    voie qui marche = les skills locaux (`npx skills add heygen-com/hyperframes`) + le CLI
    `npx hyperframes` (init / check / snapshot / render). Projet modèle commité :
    **`tools/video/hyperframes-noel/`** (README avec la recette complète). Pièges réglés : les CDN
    (jsdelivr, Google Fonts côté navigateur) sont bloqués au rendu → GSAP et polices EN LOCAL ;
    `ffprobe` manque (imageio-ffmpeg n'a que ffmpeg) → `npm i @ffprobe-installer/linux-x64` ;
    Chrome via `npx hyperframes browser ensure` (téléchargement OK). Rendu 32 s ≈ 2 min 30.
    Compléments (autre session, même jour) : GSAP local aussi dans `videos/niv-produits/vendor/`
    ou `npm pack gsap@3.14.2` (registre npm autorisé) ; polices TTF via
    `raw.githubusercontent.com/google/fonts/main/ofl/…` (autorisé) + `@font-face` obligatoire ;
    ffmpeg = lien `~/bin/ffmpeg` → binaire d'imageio-ffmpeg, mais **ffprobe DOIT être le vrai** (`@ffprobe-installer/linux-x64`) : un lien ffprobe→ffmpeg fait échouer le rendu à 100 % (« Unrecognized option print_format ») ; contrat de
    composition dans `.agents/skills/hyperframes-core/SKILL.md` (un `gsap.timeline({paused:true})`
    dans `window.__timelines["main"]`, `fromTo` partout, jamais de `transform` CSS sur un nœud
    tweené) ; `check --json` doit donner 0 finding, `snapshot --at …` fait une planche contact
    à REGARDER avant `render`. Skills installés dans `.agents/skills/` (`skills-lock.json` versionné).
    Photos posées ENTIÈRES dans un cadre doré sur fond flou (hauteur du cadre = ratio de la photo),
    jamais recadrées ; musique = Jingle Bells synthétisée (domaine public).
  · ⚠️ **UNE VIDÉO D'OCCASION DOIT LE DIRE SUR CHAQUE PLAN** (gérant, 26/09, sur la 1re version de
    la 13 : « dans la vidéo on sait pas, c'est pour des cadeaux pour Noël »). Refaite avec un
    habillage Noël : ruban doré « ✦ IDÉE CADEAU DE NOËL ✦ » en haut de CHAQUE plan produit,
    pastille « NOËL 2026 » près du nom, cartes d'intro/fin rouge & or (« Cadeaux de Noël » /
    « Commandez tôt pour Noël »). Mécanique = 5ᵉ élément `True` dans `VIDEOS[n]` → `noel=True`
    dans `overlay`/`card`. Piège : Liberation Sans n'a pas le glyphe ✦ (carrés vides) → `SANSB_U`
    (DejaVu Sans Bold) pour ces textes.
  · Le titre liste **les produits de la vidéo entre parenthèses**.
  · ⚠️ **DEPUIS LE 25/09/2026 : 5 HASHTAGS, PAS 10** (gérant : « les tags les plus importants
    qui fonctionnent bien sur les réseaux sociaux, et n'en mets que cinq »). Sur UNE ligne,
    `#nivcreation` en premier, `#ideecadeau` en dernier, entre les deux les 3 tags à plus forte
    portée pour la vidéo (`#cadeaupersonnalise` quasi toujours, + le produit, + l'occasion).
    Jamais `#faitenfrance`. (Les vidéos 1 à 9 ont 10 tags : ne pas les refaire.)
  · ⚠️ **UNE VIDÉO PAR FAMILLE, AVEC TOUS LES PRODUITS GRAVÉS DE LA FAMILLE** (25/09 : « une
    vidéo où il y a tous les blocs, comme une pub pour les réseaux sociaux » — il a REFUSÉ
    3 vidéos par thème). Vidéo 10 = tous les blocs de cristal 3D (uniquement les BLOCS : ni
    porte-clés, ni pyramide, ni socle, ni USB) · vidéo 11 = toute la déco bois gravée.
    Script : `tools/video/pub_cristaux_silencieuse.py` (10 et 11 ; photos paysage posées ENTIÈRES
    sur fond flou, jamais recadrées ; `cristal-v-bebe.jpg` écarté : 512 px, flou).
  · ⚠️ **Les emojis sont OBLIGATOIRES ici** — la règle « pas d'emojis » du §9 ne vaut que pour
    le CONTENU DU SITE, pas pour les légendes Instagram.
  · Pas de prix, jamais de nombre de produits, ne pas nommer le département de l'atelier.
  · 📁 **REGISTRE DES VIDÉOS = `docs/videos/REGISTRE-VIDEOS.md` (créé le 26/09/2026, demande du
    gérant : « enregistrer ces vidéos et les tailles que tu me donneras avec les descriptions, je te
    demanderai »)**. Chaque vidéo livrée y est consignée le jour même : fichiers dans `docs/videos/`
    (`<n°>-<thème>-<L>x<H>.mp4`, version pleine qualité + version légère), durée, poids, produits,
    description et hashtags **tels que livrés**. Quand il redemande une vidéo ou sa description :
    lire le registre, renvoyer le fichier (`SendUserFile`) et la description à l'identique.
  · **Les vidéos 1 à 13** ne sont PAS dans le dépôt (livrées avant le registre) : elles ne sont que
    dans les transcripts des sessions (`~/.claude/projects/-home-user-Niro/<session>.jsonl`, chercher
    `#nivcreation`) — le dire s'il les redemande, et proposer de les régénérer avec les scripts.
- ⛔ **VIDÉOS : NE PAS REMETTRE TOUJOURS LES MÊMES BIJOUX (gérant, 31/10/2026 : « remets pas les mêmes bijoux, tu mets toujours les mêmes »)** :
  Collier Cœur gravé, Collier Double Cœur, Collier Cœur & plaques, Bracelet à plaque gravée et Bracelet femme gravé sont dans presque toutes les
  vidéos (34, 40, 42, 45 v1…). Avant chaque vidéo : relire les produits des dernières vidéos dans `docs/videos/REGISTRE-VIDEOS.md` et prendre
  d'AUTRES bijoux. Bijoux à photo GRAVÉE encore peu utilisés : Collier Enveloppe (`il_fullxfull.7864685302_iebi.jpg`, `…7864685300_7l25.jpg`),
  Médaillon Cœur ouvrable (`il_fullxfull.8007460526_h2kk.jpg`), Collier 3 Cœurs « Naomi » (`collier-3coeurs-3.jpg`), Bracelet Cœur à graver
  (`bracelet-coeur-ot-dore.jpg`). Les autres photos de bijoux du site sont VIERGES (planche regardée le 31/10).
- ⛔ **VIDÉO SANS THÈME = TOUS LES PRODUITS, ET UN STYLE DIFFÉRENT À CHAQUE FOIS (gérant, 07/11/2026 : « je t'ai pas demandé que du gobelet…
  tu mets tout le temps le même fond, change de style, sois créative » ; puis « fais attention aux photos », « mets plusieurs photos de bijoux,
  pas les mêmes produits »)** : « fais-moi une vidéo » = tous les univers (cristal, bijoux, verres / carafe / gobelet, papeterie, enfants,
  maison & mariage). Ne plus reprendre toujours le fond sombre à lumières floues + paillettes (vidéos 41 à 51). Styles déjà faits : 41
  (nuit, bokeh), 52 « magazine » (fonds clairs par univers, polaroïds, numéros — ✅ il AIME), 53 « stories » (plein écran flou, barres de
  progression, autocollants). Photos : planche regardée EN GRAND avant ; jamais de badge « EXEMPLE », de texte anglais, de logo de marque /
  football, de photo vierge ; bijoux = plusieurs photos et des produits différents de la vidéo précédente (peu de photos de bijoux sont
  gravées : médaillon cœur ouvrable, bracelet femme acier gravé / porté, cordon à plaque, 3 Cœurs, cœur & plaques, Enveloppe, bracelet cœur).
- ✅ **LES EFFETS DE LA VIDÉO 41 PLAISENT AU GÉRANT (29/10/2026 : « j'aime bien ce montage… je veux dire l'effet », à garder en mémoire)** :
  script `tools/video/noel_deco_verres_41.py` = la BOÎTE À EFFETS à réutiliser : fond de nuit avec lumières dorées floues (bokeh) + neige
  qui tombe sur toute la vidéo · titre qui s'écrit lettre par lettre · avant / après au rideau doré (vierge → gravé) · carrousel : le
  même produit change de dessin avec une pastille « Modèle n° X » · cartes photo qui pivotent en entrant puis avancent doucement ·
  écran partagé (deux cartes qui arrivent des deux côtés) · tampons qui rebondissent (arguments de vente) · fin avec le bouton
  nivcreation.fr qui pulse. Photos ENTIÈRES dans des cartes blanches arrondies (jamais recadrées). Pour une nouvelle vidéo : reprendre
  ces effets (on peut changer l'ordre, les couleurs du fond hors Noël, les produits), sans revenir aux effets des vidéos 33 à 40.
- **CRÉDITS Higgsfield = payant** : ne JAMAIS lancer sans confirmer, annoncer le coût (`get_cost:true` preflight, ~7,5 crédits/clip 5 s), et attendre l'accord. Le montage gratuit (`pub_gratuite.py`) est la version par défaut.

---

Ce fichier explique à **tout agent Claude** comment travailler sur ce dépôt,
et surtout **comment ajouter un produit correctement et le publier**.

> Objectif : quand l'utilisatrice donne un produit (photo, description, lien
> Etsy/fournisseur), l'agent recherche les infos, remplit le bon format, vérifie
> que le site compile, puis commit + push. Netlify redéploie automatiquement.

---

## 12. ÉQUIPE D'AGENTS IA (maj 13/06/2026)
> Développé sur la branche `claude/multi-agent-system-unx3q2`, déployé en fast-forward sur la
> branche du site `claude/site-product-overview-1t2de`. Accès : **/gestion → Réglages →
> Équipe d'agents → « Ouvrir le centre des agents »** (page dédiée `/gestion/agents`).

**Moteur réutilisable** : `src/lib/agents/registry.js` (objet `AGENTS` + `runAgent` + `triageIncomingEmail`).
Pour ajouter un agent : une entrée dans `AGENTS` (consigne + outils). Même clé `ANTHROPIC_API_KEY`.
Fichiers liés : `/api/admin/agents` (liste + exécution), `/gestion/agents/page.jsx` (UI : vue
d'ensemble, espace par agent, page récap « Comment ça marche »), `/api/admin/social/publish`
(Instagram), autonomie e-mail branchée dans `/api/contact`, réglages dans `getSettings`
(`agents.emailAutoReply`, `social.igUserId/igToken`).

**Agents actifs** : 🧭 Chef (orchestrateur, délègue) · ✉️ E-mail (AUTONOME : répond seul aux
cas simples, remonte les cas spéciaux « à valider ») · ⭐ Avis · 📣 Newsletter · 🎨 Marketing
(prépare le post + publie sur Instagram si compte connecté) · 🛠️ Technicien/Dev (diagnostic +
fiche ; le vrai code est fait par Claude Code) · 📊 Rapport (sur les vraies commandes).

**Principe** : cas simples en autonomie, cas spéciaux toujours remontés. Rien ne casse le site
(bloc isolé, désactivable). Pour RETIRER les agents : supprimer `src/lib/agents/`,
`src/app/api/admin/agents`, `src/app/api/admin/social`, `src/app/gestion/agents`, l'onglet
« agents » dans `/gestion/page.jsx`, et le bloc autonome dans `/api/contact/route.js`.

### AGENTS AUTOMATIQUES (maj 24/07/2026)
- **Agent e-mail autonome** : déjà codé. S'active via l'interrupteur `agents.emailAutoReply` (Gestion → Équipe d'agents). Quand ON, `/api/contact` appelle `triageIncomingEmail` → répond SEUL aux cas simples (envoi Resend) et remonte les cas spéciaux « à valider ». Laissé OFF par défaut (la gérante teste avant). Réglage « live » (Firestore) — pas modifiable depuis le code.
- **Rapport / Newsletter / Marketing automatiques** : endpoint **`/api/cron/agents?token=CRON_SECRET`** (`src/app/api/cron/agents/route.js`). Lance les agents `rapport`/`newsletter`/`marketing` (ou un seul avec `&task=`) et **envoie le résultat par e-mail à la gérante** (`BRAND.contact`) pour relecture — rien n'est diffusé aux clients/Instagram sans elle. À planifier via **Google Cloud Scheduler** (comme `/api/cron/birthdays`), 1×/semaine. Nécessite `CRON_SECRET` (secret Firebase) + `ANTHROPIC_API_KEY` (déjà là). Post Instagram auto = seulement quand le compte IG Business sera connecté (sinon le brouillon arrive par mail).

### 🛡️ SURVEILLANCE AUTOMATIQUE DU CATALOGUE (maj 31/07/2026)
> Détecte les produits mal configurés (incohérents avec les autres) : **bijou sans emballage**,
> **sans photo**, **sans prix** (important) + **sans fiche détaillée** (mineur). Répond à la demande
> de la gérante « les agents doivent surveiller et détecter tout seuls ».
- **Cœur** : `src/lib/catalogAudit.js` (`auditCatalog()` read-only + `auditSummaryText()` + `importantIssueCount()`).
- **API admin** : `GET /api/admin/catalog-audit` → `{ issueCount, issues:[{slug,name,type,severity,message}], … }`.
- **Automatique (e-mail)** : tâche `sante` dans `/api/cron/agents` — lancée avec « tout » (cron hebdo) ou
  `&task=sante`. **Alerte la gérante par e-mail UNIQUEMENT s'il y a des points importants** (pas pour les
  fiches mineures). Nécessite `CRON_SECRET` (déjà là pour les autres crons).
- **Agent Technicien** : `needsAudit:true` → il connaît l'état du catalogue ; la gérante peut lui demander
  « vérifie le catalogue » à tout moment.
- **Règle liée** : §10 point 4bis — un nouveau bijou DOIT être configuré comme les autres (packaging inclus).
  C'est cette surveillance qui rattrape un oubli.
- **🔧 CORRECTION AUTOMATIQUE (maj 31/07/2026)** : `defaultPackagingFor(product)` dans `src/lib/packaging.js`
  attribue un emballage par défaut à TOUT bijou selon son type (collier / bracelet homme-long /
  bracelet femme-fin / autre), même sans config. Appliqué dans `getCatalog` (affichage) ET reconnu par
  l'audit → **impossible d'oublier le packaging d'un bijou**, la correction est structurelle (pas besoin
  d'un agent qui répare après coup). De plus `getSettings` FUSIONNE la config de départ du code avec les
  réglages enregistrés (`{ ...DEFAULT_PRODUCT_PACKAGING, ...enregistré }`) → un nouveau bijou est couvert
  même si la gérante a déjà enregistré la page Packaging. La visibilité côté client reste pilotée par
  l'interrupteur maître `settings.packagingLive`.

### EN ATTENTE côté utilisatrice (RAPPELER si elle demande « il reste quoi »)
- **Montage / visuel / fichier 3D** : elle DOIT fournir un produit (photo + nom) → Claude le
  génère à la demande avec ses outils (génération image/vidéo/3D). ← promis, à faire quand elle l'envoie.
- **Publication Instagram auto** : connecter un compte Instagram Business + jeton Meta longue
  durée (perms `instagram_basic` + `instagram_content_publish`) dans le panneau « Publier sur
  Instagram ». Tant que non connecté : l'agent prépare le post, elle publie elle-même (bouton Copier).
- **Auto-réponse e-mail** : codée et déployée mais **OFF par défaut**. À activer via l'interrupteur
  dans le centre des agents quand elle est prête (elle teste avant).
- **Agent téléphone** : non construit — nécessite un compte Twilio payant + numéro dédié.
- **Option** : bouton « Générer le 3D » in-app (auto) → nécessiterait une API 3D payante.

### À FAIRE PLUS TARD — 2 branchements optionnels (le site marche très bien sans, RIEN ne casse)
> L'utilisatrice a dit « on fait plus tard, pas de souci si pas fait ». Ne pas la presser. NB : le connecteur de
> son APPLI Claude ≠ le branchement du SITE ; il faut les clés ci-dessous dans Firebase pour le site.

1. **Étude de marché — recherche gratuite (Tavily)** : page `/gestion/etude-marche` déjà en ligne (menu Marketing).
   Pour activer la recherche gratuite, elle doit mettre la clé Tavily dans Firebase :
   `firebase apphosting:secrets:set TAVILY_API_KEY` puis
   `firebase apphosting:secrets:grantaccess TAVILY_API_KEY --backend niv-creation`
   (clé `tvly-…` sur tavily.com → API Keys). PUIS me prévenir → je RÉACTIVE le bloc `TAVILY_API_KEY`
   commenté dans `apphosting.yaml`. Sécurité en place : sans la clé, le bouton refuse de lancer une recherche
   payante (pas de prélèvement surprise). En attendant, le fichier Excel de l'étude est déjà fourni.

2. **Gmail → agents (réponses mails clients, JAMAIS d'envoi auto, validation obligatoire)** : à construire.
   Elle veut le VRAI Gmail branché ET garder le formulaire (les deux). Côté Google (gratuit, une fois) :
   créer projet Google Cloud → activer Gmail API → ID client OAuth (Desktop) → OAuth Playground avec scope
   `https://mail.google.com/` → récupérer **Client ID + Client secret + Refresh token**. Elle me donne les 3
   (ou les met en secrets) → je construis la page admin « Boîte mail (agent) » : l'agent lit les mails, prépare
   un brouillon, elle clique « Envoyer » / « Modifier » — jamais d'envoi automatique.

## 📬 RÉPONSE PAR LE BOUTON « RÉPONDRE » → L'AGENT PRÉPARE UNE RÉPONSE (04/10/2026, EN LIGNE)
> Gérant : « pourquoi l'agent il a pas préparé de réponse… je veux qu'il m'envoie des alertes comme avant ».
- **Cause** : `/api/reponse/[token]` (bouton des e-mails clients) rangeait le message + alerte « 📬 Réponse de… »
  mais n'appelait JAMAIS l'agent ; la boîte mail surveillée ignore nos propres alertes (expéditeur = l'atelier).
  Simon Pascal et Lorenzo Franchi avaient répondu par le bouton → aucun brouillon.
- **Corrigé** (commit `9f46eaf`) : après le rangement, l'agent prépare une réponse (`triageIncomingEmail` avec
  `buildContext`, désormais exportée de `inbox.js`) → `addPendingReply` (source `bouton`) → alerte **« [À valider] »**
  (`sendDraftAlert`, + notification téléphone) avec « Relire, modifier et envoyer ». L'alerte simple « 📬 » ne part
  plus que si le brouillon échoue (repli). Restaurants/bars démarchés : inchangé. Rien ne part au client.
- Testé en ligne le 04/10 avec un lien envoyé à l'atelier lui-même : brouillon créé (`source:"bouton"`), alerte partie.

## 📂 RANGEMENT DES MAILS CHAQUE SOIR — 30/10/2026 (gérant : « un agent qui, tous les soirs, met en ordre et range dans les dossiers tous les mails, même ceux reçus avant la commande »)
- **Rattrapage fait le 30/10** sur les 47 commandes (`GET /api/admin/bat?orderId=…&historique=1`) : tous les mails échangés avec chaque
  cliente (avant ET après la commande, archivés compris, 12 mois) sont dans le fil de sa commande + son dossier ; 2ᵉ passage = 0 à ajouter,
  492 messages au total, aucune commande sans échange.
- **Chaque soir dès 21 h (Paris)** : `runRangementMails` (`src/lib/rangementMails.js`) lancé par le battement (`claimJob("rangementMails", 10 min)`)
  repasse sur toutes les commandes par lots de ~40 s jusqu'à la fin (état du jour dans `jobNotes.rangementMails`). Gmail en LECTURE SEULE, rien
  n'est envoyé, statut et pastille « non lu » inchangés. Compte rendu dans « Activité récente » de l'accueil ; `GET /api/admin/rangement-mails`
  (compte rendu) et `POST` (« ranger maintenant »). Les mails hors commande (devis, formulaire) restent rangés par la boîte surveillée (15 min).

## 🖼️ L'AGENT E-MAIL REGARDE LES IMAGES JOINTES AVANT DE DONNER UN PRIX — 26/10/2026 (préparé, en attente de son « pousse »)
> Gérant, demande de Doriane Ehret (4 verres à vin 36 cl, maquette jointe) : « tu prends tout ça comme une image, c'est pas qu'une image…
> il faut que tu le paramètres pour qu'il analyse l'image avant de donner des prix n'importe comment ». L'agent avait répondu 21,90 € HT
> (prix du 47 cl), livraison dès 45 € (c'est 60 €) et « écrivez-nous » à une cliente qui venait d'écrire.
- ⛔ **UN VISUEL DE CLIENTE = SES ÉLÉMENTS, PAS « UNE IMAGE »** : chaque texte (titre, CHAQUE prénom, chaque date) et chaque symbole en plus du
  premier se comptent ; légendes / mentions ajoutées dans son montage (ex. « Niv Création · Verre à vin 36 cl ») et filets décoratifs non.
- `inbox.js` (`imagesJointes`) passe jusqu'à 3 images JPEG / PNG / GIF / WebP (< 3,6 Mo) de l'e-mail à `triageIncomingEmail({ …, images })` ;
  `runAgent` garde un contenu image + texte ; consigne « RÈGLES DE PRIX » dans l'agent e-mail ; le catalogue donné à l'agent écrit la taille
  dans chaque option (« 36 cl · Lot de 4 »), la règle de gravure (`resumeGravure`) et le seuil de livraison offerte.
- ✅ **RÈGLE TRANCHÉE (gérant, 26/10/2026)** : dans une image de cliente, l'IMAGE est gratuite (photo, dessin, **LOGO**, symboles, cœurs,
  décors) ; seuls les TEXTES (titre, chaque prénom, phrase) et les DATES se paient, au tarif de la fiche. Ne sont jamais des textes : le nom
  écrit dans un logo, les textes de la scène d'une photo (maillot, panneau). Doriane : titre + 4 prénoms + date = 6 textes → 96,90 €.
  ⛔ **CORRIGÉ LE MÊME JOUR (gérant : « on considère comme une image, après y a qu'une date, c'est comme sur le site »)** : le visuel (titre et
  prénoms compris) = UNE image ; seule la DATE compte comme un texte. Doriane = image + date → gravure 18 € → **81,90 €**, livraison offerte.
- 🧪 **Test du 26/10 sur les 13 photos des commandes** : 10 sans texte (rien à facturer), 2 avec des textes NON payés : 0AYWFAHI (étiquette
  de vin « Herrick & Cook / Good French Red / Shiraz / 2023-2024 », 4 verres 47 cl : logo ou textes ? cas douteux) et 1Z17IKQ8 (Rose,
  « JL & R » + « Merci pour tous ces orgasmes. Continue comme ça ! » au fond du verre à whisky : 2 textes, 6 €). Pièges vus : numéros et
  marques de maillots (0VUPEDGJ), écriteaux dans le décor. Projet en attente de son avis : la cliente coche les textes et la date de son
  image, l'agent la lit en direct, un écart s'affiche AVANT le paiement (rien sur le site tant qu'il n'a pas dit « applique »).
  ⛔ Gérant (26/10) : les commandes passées (0AYWFAHI, 1Z17IKQ8) restent comptées comme une image : RIEN à réclamer aux clientes.
- ✉️ **Doriane (26/10, 19 h 05)** : mail envoyé par le site (81,90 €, point relais conseillé). **Devis DEV-1527 (81,90 €, livraison 0 €) CRÉÉ MAIS
  NON ENVOYÉ** (gérant : « si elle demande, on renverra le devis ») : ne l'envoyer que sur sa demande à elle et son « envoie ».
  · **26/10 soir** : elle a répondu avec un 2ᵉ visuel en PDF (écritures en italique, symboles au trait fin, polices INCLUSES dans le PDF : c'est
    un vrai 2ᵉ visuel, pas un PDF abîmé) et demande une maquette avant de payer. **22 h 08 : mail « Votre maquette » parti par le site**
    (maquette = ses DEUX visuels sur le verre 36 cl, image `/api/img/67jJPByXedNMVdPKQ4Cq`, générateur `scratchpad/dor2/maquette.py`) ; **22 h 09 :
    devis DEV-1527 envoyé** (81,90 €, même prix pour les deux versions, livraison standard offerte, Express 14,90 € à sa charge). À sa réponse :
    noter la version choisie (1 = image PNG, 2 = PDF) ; si elle paie sans le dire, la lui demander AVANT de graver.
    ✅ **28/10, 14 h 55 : elle a choisi le VISUEL 1** (l'image PNG, écritures manuscrites). DEV-1527 pas encore réglé (statut « envoyé »).
    15 h 42 : mail « Votre devis DEV-1527 » envoyé par le site (lien du devis, livraison choisie au paiement). ⛔ Gérant : ne jamais écrire
    « livraison offerte » dans un mail de devis, la cliente peut choisir l'Express (payant). L'agent n'a rien su préparer : il ne voit pas les devis.
- **28/10 : fenêtre « −10 % » et boutons « Une question ? » / « La boutique » retirés des pages devis / facture (`/document`) et réponse
  (`/reponse`, `/repondre`)** ; la fenêtre aussi sur suivi, paiement, merci, annule (`WelcomePopup.jsx`, `ShopButton.jsx`, `QuestionWidget.jsx`).
- 🧪 **Maquette « date dans l'image »** (rien en ligne) : https://claude.ai/artifact/XJAzEzKSjsoQYj1fGAFHev · générateur
  `tools/maquettes/photo-textes.py <capture vin.html> <css> public/produits/verre_vin_vierge.jpg <sortie>` (v3 : grande photo comme sur le site, entière dans son cadre, vignettes dessous). Fiche verre à vin : après la photo, « Y a-t-il une date
  écrite dans votre image ? » Non / Oui → lecture de l'image en direct (2–8 s) → vérifié ✓, ou écart montré AVANT le paiement (« C'est bien une
  date » / « Ce n'est pas une date » = l'atelier vérifiera) ; alerte « image à vérifier » + encadré rouge à l'atelier seulement en cas de doute.
  Lot de 4 : sans date 9 €, avec date 18 €. Visuel d'exemple aux prénoms inventés. En attente de son avis.
  ⛔ **v2 (gérant, 26/10) : L'AGENT NE BLOQUE JAMAIS LA COMMANDE.** Case à cocher « Mon image contient une date » ; la lecture démarre dès
  l'envoi de l'image ; « Ajouter au panier » reste TOUJOURS actif (même pendant la lecture, même en cas d'écart). L'agent montre seulement
  ce qu'elle a oublié (« Votre image contient une date : 12.06.2027. Vous avez peut-être oublié de cocher la case » + bouton « Cocher la
  case ») ; si elle commande sans cocher, la commande passe et le gérant reçoit l'alerte « date dans l'image non cochée » (écart affiché,
  message préparé, rien ne part sans lui) + encadré « À regarder avant de graver » à l'atelier.
  v4 (26/10) : l'oubli s'affiche EN ROUGE, bien visible (« Vous avez oublié de cocher la date » + bouton rouge « Cocher la case », case
  entourée de rouge). Prévu pour TOUS les verres à photo (vin 36 et 47 cl, flûte, whisky face/fond, cocktail, Fête des pères) + carafe.
- ✅ **APPLIQUÉ LE 26/10/2026 (« Applique et pousse »)** — `src/components/DateDansImage.jsx` (case + lecture + messages, rouge si oubli,
  bouton « Cocher la case », JAMAIS bloquant), champ `type: "imageDate"` (`dateImage`, `photoKey: "photo"` ; `dateImageFond` pour le fond
  du whisky / cocktail) sur verre à vin, flûte, whisky, cocktail, carafe (Fête des pères : pas de photo, rien). Prix = un texte : `textKeys`
  (vin, flûte) ou `flatExtras` +3 € (whisky, cocktail, carafe), donc la règle des verres s'applique (lot de 4 : 9 € → 18 €). La case se vide
  si la photo est retirée ou si « face + fond » est quitté (jamais payée cachée). Lecture : `src/lib/lectureImage.js` (`lireDateImage`,
  Claude vision, n'accepte QUE `/api/img/<id>`, cache Firestore `imageReadings`, `ecartDate`, `controleDatesCommande`) + `/api/lecture-image`
  (20 lectures / 10 min par IP). Webhook Stripe : relit chaque photo (12 s max, cache), encadré rouge « ⚠️ Date dans l'image » en tête du
  🛎️ + « ⚠️ » dans l'objet, `order.alerteImage` affiché dans la fiche commande, la file de production, la fiche atelier, la page Atelier et la
  fiche papier. `npm run test-date-image` (18 vérifs). ⚠️ Une photo envoyée par Cloudinary (si un jour configuré) n'est pas lue (non vérifiée).
  ✅ **EN LIGNE le 26/10 (commit 7967231e, déploiement réussi)**. Vérifié en ligne sur de vraies photos de commandes : étiquette de vin
  0AYWFAHI → « 2023/2024 » trouvée ; maillots 10 et 8 (0VUPEDGJ) → pas de date ; logo « JL & R » (1Z17IKQ8) → pas de date ; photo de couple → pas de date.
  Navigateur local 390/1280 sur les 6 fiches : bouton jamais grisé, rouge si oubli, « Cocher la case » met à jour le total (vin lot de 4 : 72,90 → 81,90 €).

## 🔑 « CONNECTÉE ? » DANS LE SUIVI DES CODES — ✅ EN LIGNE LE 18/10/2026 (maquette https://claude.ai/artifact/5TjnF1rVa3FDaMuBBrUvNU, « applique »)
- Gestion → Marketing → Offre gravure offerte → « Suivi des codes » : colonne « Connectée ? » (🔑 connectée le … · N fois depuis
  l'e-mail / lien demandé, jamais ouvert / jamais connectée), filtres « Connectées » / « Jamais connectées », KPI « Se sont connectées ».
- Lu dans le journal `logins` (espace client, 90 jours, 12 ouvertures max) : AUCUNE donnée nouvelle. Seules les ouvertures APRÈS l'envoi
  de l'e-mail comptent. `src/lib/suiviConnexion.js` (`connexionDepuis(login, envoyeLe)`, pur) · `suiviDesCodes` dans
  `/api/admin/offre-gravure` (champ `connexion`) · `SuiviCodes` / `Connexion` dans `src/app/gestion/offre-gravure/page.jsx` · CSS `.ogs-chip.cx-*`.
- Une visite sans connexion est invisible : « Jamais connectée » ≠ « jamais venue » (écrit sur l'écran).
