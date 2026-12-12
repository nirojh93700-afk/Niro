## 🔁 « TOUT VÉRIFIER / METTRE EN ORDRE LES COMMANDES » = AUTOMATIQUE, ACTIVES + PARTIES DEPUIS 14 JOURS — 03/12/2026
- Gérant (03/12, après les erreurs trouvées dans « Par produit » : lots comptés 1, couleur absente, taille 36/47 perdue) : « quand je t'ai dit de tout vérifier, tout mettre en ordre pour les commandes, c'est à toi de vérifier automatiquement… les erreurs que t'as trouvées, c'est déjà gravé ou pas ? Vérifie aussi sur les trucs gravés envoyés jusqu'à deux semaines ».
- À CHAQUE vérification des commandes (et chaque soir, rapport du soir étape 2 bis) : `NIV_ADMIN_KEY=… npm run verif-commandes` (tools/verif-commandes.mjs, lecture seule) sur les commandes actives ET expédiées / livrées depuis 14 jours : ① couleur / modèle enregistré, ② taille du verre, ③ lot de N = N verres réglés, ④ ligne de devis de verre sans taille, ⑤ tri « Par produit », ⑥ fichier à graver RANGÉ DANS LA COMMANDE (SVG du dépôt non rangé, ou commande sur devis avec image de la cliente sans fichier → le préparer avec `tools/gravure/vectoriser.py` puis le ranger ; photo / cristal → « pas besoin » par l'action `refuser`), ⑦ choix de la cliente non montré à l'atelier (oubliesAtelier). Pour chaque problème : dire si la pièce est DÉJÀ PARTIE ou encore à faire, et CORRIGER ce qui peut l'être (gérant 04/12 : « il faut que ce soit comme ça à chaque fois que je dis vérifie, mets tout en ordre »).
- 04/12 0 h 05 : 1er passage complet → SVG préparés et rangés : 0VSLDGHL (flûte, 26 mm, depuis l'aperçu du gérant), 12YMYJTK (Sema-péro, 45), 0GYPMQMG (Ingrid moto, 45), 0AFFVZK6 (« Jessie 40 ans », 40 mm, REDESSINÉ en Great Vibes + Playfair car on n'avait qu'une photo de verre) ; cristaux 1OW5K3HB et 0B7EXJEW → « pas besoin » ; 12S1VBFS : note « 4 verres = 30 cl » ajoutée dans la commande. Résultat : aucun problème.
- Quand je construis un écran qui compte ou range des commandes : le tester sur les vraies commandes, famille par famille, AVANT de le dire fini (couleurs, tailles, lots, lignes de devis).

## ⛔⛔ CORRIGER UNE COMMANDE = VÉRIFIER TOUTE LA COMMANDE, JAMAIS « À MOITIÉ » — 04/12/2026 (gérant, 1XIZ5BKM : « pourquoi tu fais des trucs à moitié, sur le paiement c'est marqué 27,80 € » → « je veux plus d'erreur comme ça, note quelque part »)
- J'avais corrigé les pièces (2e verre ajouté) mais pas le bloc Paiement, l'en-tête ni la carte de la file : 27,80 € affiché au lieu de 52,30 € (2 paiements).
- Règle : quand je corrige ou change quoi que ce soit sur une commande (ou sur un écran de commande), je relis TOUTE la fiche avec ses vraies données AVANT de dire « c'est corrigé » : en-tête (total, livraison), Produits de la commande, À graver, Fiche atelier (Vendu en plus, pièces à fabriquer), fichiers SVG, Paiement (sous-total, livraison, compléments, total), Emballage & envoi, fiche imprimée, carte de la file de production, Par produit. Chaque chiffre doit être juste (total = somme de ce que la cliente a réellement payé, compléments compris ; rien compté deux fois).
- Je teste sur la commande montrée ET sur 2-3 autres commandes du même genre (devis, complément, lot, site), et je dis ce que j'ai vérifié.

## 📥 DEVIS PAYÉ = JE RANGE MOI-MÊME LE FICHIER À GRAVER DANS LA COMMANDE — 06/12/2026
- Gérant (fiche 1NONF9FI de Sabine, « il manque 2 choses ») : « je connais même pas… y a rien dans la commande, c'est toi qui demandes ». Une commande née d'un devis que J'AI préparé n'a ni texte ni image : dès qu'il est payé, je range le fichier (aperçu validé tracé, textes « contient » ou fichier texte dans sa police) + une note de commande, et je vérifie que le cadre passe à « tout est là ». Ne jamais lui laisser découvrir le cadre rouge.

## ⛔ CONTRÔLE AVANT GRAVURE : CHAQUE TEXTE = UN FICHIER DANS SA POLICE, CHAQUE IMAGE = UN FICHIER — 04/12/2026
Commande 12S1VBFS (David Sjoberg) : le gérant ne savait pas quelle police utiliser pour « Corinne 1969 » sous l'image
(« tu fais rien correctement… il manque des détails, des fichiers, des images, des polices… regarde les autres »).
Ce que font les meilleurs (preflight des imprimeurs / Adobe, Zakeke, Customily, boutiques de gravure) : avant de produire,
tout est vérifié ; le texte est livré DÉJÀ DESSINÉ (lettres en tracés, à la taille en mm), la police n'est plus une question.
Règles :
1. Toute commande sur devis : chaque texte entre « » doit exister en FICHIER rangé dans la commande (fabriqué dans la
   bonne police, ou noté « déjà dessiné dans le fichier X »). Chaque image : un fichier rangé (ou « pas besoin »).
2. La police d'un texte = celle de l'aperçu que le client a vu (relire le script de l'aperçu, avec l'ÉPAISSEUR :
   12S1VBFS = Playfair Display SemiBold 600 sur verre et carafe, Regular 400 sur la boîte). Si aucun aperçu ne la dit :
   la demander au gérant, ne jamais la choisir seul.
3. Outil : fiche commande › « À graver » › cadre « Contrôle avant gravure » (vert = tout est là, rouge = ce qui manque,
   bouton « Fabriquer le fichier » : police + épaisseur + largeur → voir → ranger). En ligne de commande :
   `tools/gravure/texte-vers-gestion.py "texte" <police.ttf> <graisse> <largeur_mm> <sortie.json> [ref]`.
4. `npm run verif-commandes` le vérifie aussi (⑧). Liste des commandes : badge rouge « ⛔ N choses à régler avant de graver ».
5. « Dossier de gravure du jour » (Atelier, Par produit) : les commandes SUR DEVIS y entrent enfin (avant le 04/12, les
   12 commandes sur devis n'y étaient pas du tout) avec leurs fichiers rangés (SVG à la bonne largeur), l'aperçu envoyé
   au client, ses images, un consignes.txt (chaque texte → son fichier et sa police) et le LISEZ-MOI liste en tête
   « ⛔ AVANT DE GRAVER » tout ce qui manque. CSV : une ligne par texte de devis avec sa police.
6. Rappel orange (pas un manque) quand aucun aperçu n'a été envoyé au client sur une commande sur devis.
Constat du 04/12 (52 commandes à faire) : textes déjà dessinés dans les fichiers de 0LMVYQYP, 0AV6PBQA, 1IAXCKHL,
0VSLDGHL, 12YMYJTK, 0GYPMQMG, 0AFFVZK6 (vu fichier par fichier) ; police inconnue pour « Canelle&Caramel » (1OW5K3HB),
les textes des 5 décorations cristal de Laura Beaumier (0DUSNNUT) et les prénoms des cristaux de Lucas Rual (0B7EXJEW).

## 📥 FICHIER À GRAVER PRÉPARÉ = RANGÉ DANS LA COMMANDE DE GESTION, PAS SEULEMENT DANS LE DÉPÔT — 03/12/2026
- Gérant (0LMVYQYP, Marie-Agnès Berthet) : « Pourquoi tu l'as pas mis dans la commande ? » Les SVG étaient seulement dans `docs/commandes/<RÉF>/`, invisibles pour lui dans Gestion.
- Règle : tout SVG à graver que je prépare se range AUSSI dans la commande : POST `/api/admin/fichiers-gravure` `{action:"valider", orderId, ref, imageId, src, largeurMm, cadre:{w,h}, paths}` (tracés absolus M/L/Z seulement ; un SVG potrace se convertit avec `tools/potrace-vers-gestion.mjs <svg> <sortie.json>` : courbes aplaties, 10 unités/mm). Il apparaît dans la fiche commande « ✂️ Fichiers SVG à graver — validés » avec « ⬇ Télécharger le SVG ».
- Fichier lourd (> ~650 Ko) refusé par la base : `DEC=1 PAS=1.5 node tools/potrace-vers-gestion.mjs …` (courbes découpées tous les 0,15 mm), qualité vérifiée en grand.
- 03/12 vers 23 h 30 (« vas-y ») : rangés aussi dans 019LYMBG (fond MARC 45 mm), 0AV6PBQA (55), 0TPVFSUY (45), 12S1VBFS (55 verres / 70 carafe / 150 boîte), 1EQWKW6R (texte 37 mm dans un cadre de 55), 1IAXCKHL (40), 1XIZ5BKM (castor 55 + husky « Martin » 33 ; brouillons husky-assis / husky-trait laissés de côté).
- 0LMVYQYP fait le 03/12 à 23 h : face 61 mm (`/api/img/SJOY2LxJ4fOQuDKIORkG`) + fond 40 mm (`/api/img/mQZsSYwxbSYbuACZCsgf`).

## 💬 NE REMERCIER QUE POUR CE QUE LE CLIENT A DIT DANS CE MESSAGE — 03/12/2026
- Gérant (Sylvianie Le Roux, simple question « avez-vous reçu ma validation ? ») : « T'as pas besoin de dire merci… c'est gentil pour votre message, elle dit rien, elle nous félicite pas ». Pas de « merci pour votre gentil message » si le message n'a rien de gentil : répondre à la question.

# Règles détaillées (texte complet, avec leur histoire)

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## ⛔⛔⛔ DEVIS SANS FRAIS DE PORT = MA FAUTE, PLUS JAMAIS — 02/12/2026 (gérant, très en colère : « tu recommences plus, je veux plus d'erreur, tu enregistres c'est la dernière fois »)
- DEV-1583 (Julia Chanca, flûte) : ma ligne « Gravure de votre modèle » n'avait ni `variantId` ni `weight` → le site n'a pas calculé de livraison → payé 26,90 € SANS port (commande 0VSLDGHL). L'atelier a payé le port.
- **Avant de créer un devis** : chaque ligne a un `variantId` OU un `weight` (≥ 1 g ; ligne de gravure/option = `weight: 1`, comme DEV-1575/1576/1579).
- **Après l'avoir créé, AVANT de le montrer ou de l'envoyer** : ouvrir la page `/document/<id>` et vérifier que « Mode de livraison » + un prix à domicile apparaissent. Sans ça, on ne l'envoie pas.
- Vérifié le 02/12 : aucun autre devis ouvert dans ce cas.

## ⛔⛔ UN « ENVOIE » = UN SEUL MAIL — 01/12/2026 (gérant, très fâché : « pourquoi t'as envoyé les trois ? je t'ai juste dit on voit pour le verre »)
- J'avais préparé 3 mails (Patrick Vasseur, Sarah Malfondet, Oh!drey) et écrit « écris envoie pour qu'ils partent tous les trois » ; il a répondu « Envoie » en pensant au verre (et au cristal) → la pièce d'Oh!drey est partie sans son accord.
- Désormais : un seul mail à la fois. Plusieurs brouillons → lui demander lequel ; n'envoyer QUE celui qu'il nomme ou celui dont on vient de parler. Ne pas lui répéter « écris envoie » à la fin de chaque message.
- Le verrou d'envoi ne vérifie que « envoie » seul, pas QUEL mail : c'est à moi de ne pas grouper.

## 📍 CHAQUE COMMANDE DOIT MONTRER OÙ GRAVER DANS GESTION — RÈGLE DU 29/11/2026 (« je t'ai demandé pour toutes les commandes, il faut que ça soit correctement fait »)
- Pour CHAQUE produit gravable, la fiche de Gestion montre l'endroit exact de la gravure (3D, aperçu redessiné, image enregistrée, ou photo avec l'endroit entouré + gravure à plat). Jamais un texte posé au hasard sur la photo.
- Nouveau produit ou nouvelle photo de couleur : relever sa zone dans `src/lib/ouGraver.js` et lancer `npm run test-ou-graver` (il échoue sinon). Endroit inconnu : le DEMANDER au gérant, ne pas l'inventer.

## ⚖️ MÉDIATEUR DE LA CONSOMMATION = CM2C, ADHÉSION DU 10/11/2026 (valable jusqu'au 10/11/2029) — ⛔ NE PLUS JAMAIS DIRE QU'IL N'Y A PAS DE MÉDIATEUR (gérant, 26/11/2026 : « vérifie avant de dire des conneries… j'ai pris un abonnement »)
- CM2C, 49 rue de Ponthieu 75008 Paris, 01 89 47 00 14, litiges@cm2c.net. Texte unique `src/lib/mediateur.js` (CGV, mentions légales, Retours), en ligne depuis le 10/11 (423d6e8e).
- Avant d'affirmer quoi que ce soit sur le légal du site : lire le CODE (`src/lib/mediateur.js`, pages CGV / mentions), pas une vieille ligne de mémoire.

## 🗂️ À CHAQUE VÉRIFICATION : COMMANDES RANGÉES ET FICHIERS À GRAVER PRÊTS — 21/11/2026 (gérant : « tu dois vérifier c'est quoi les commandes qu'il y a eu… tout doit être bien rangé, bien préparé… tu prépares tout, enregistre »)
- À chaque passage de la surveillance horaire (et dès qu'une nouvelle commande ou un nouveau message arrive) : lire /api/admin/orders, et pour chaque commande « à préparer » / « en fabrication » :
  ① chaque image de la cliente (formulaire, e-mail, devis) est rangée dans SA commande (`imagesEchangees`) ; sinon la ranger par `/api/admin/bat` mode `import` (aucun e-mail), après son « envoie » (verrou) ;
  ② tout visuel à graver qui est un dessin, un logo ou un texte mis en page → fichier SVG : `python3 tools/gravure/vectoriser.py <image> docs/commandes/<RÉF>/gravure-<RÉF>-<produit>-<largeur>mm.svg <largeur>`, rendu vérifié en capture, envoyé au gérant, gardé dans `docs/commandes/<RÉF>/` (avec `visuel-client.jpg`). Pas de SVG pour une photo (gravure en photo), un cristal, un support fait avec le créateur (Gestion fabrique ses fichiers).
- Fait le 21/11 : 0PMYKFOH (soleil + pentacle + « A », 55 mm) et 1PFLWNIC (« Artun, bicyclette, salade ! J'ai rosé ! », 45 mm), images rangées dans les commandes (mode import).
- La routine horaire `trig_01MAmZ49Sv3UXTYS869BNCUC` porte cette étape (3 bis).
- ✅ **AGENT DU SITE « SVG À VALIDER » (21/11/2026, gérant : « l'agent doit tout préparer, il me demande si c'est bon, je valide, et ça va dans la commande »)** : Gestion › Commandes › **SVG à valider** (`/gestion/fichiers-gravure`). À l'ouverture, l'agent passe sur les commandes à préparer / en fabrication, prend chaque image (images échangées + `fields` / `photoSrc` / `artworkImage` du spec, jamais les aperçus), dit si c'est un DESSIN (`estDessin` : ≥ 86 % de pixels noirs ou blancs) et le trace en SVG dans le navigateur (`src/lib/traceurGravure.js`, même méthode que `fabrique.js`). Le gérant règle la largeur (conseillée : whisky 55, vin / flûte / cocktail 45, carafe 70, bijou 20 mm) puis « C'est bon » → `/api/admin/fichiers-gravure` (le SERVEUR refait le SVG à partir des tracés vérifiés, `D_VALIDE`, le range dans `siteUploads` et note la décision dans la section `fichiersGravure`) → bloc « ✂️ Fichier SVG à graver — validé » + « Télécharger le SVG » dans la fiche atelier de la commande (`SvgValides.jsx`). « Pas besoin » / « Retirer » / « Revenir ». Les photos ne sont jamais tracées. ⚠️ Les pièces jointes Gmail non rangées dans la commande ne sont pas lues : les ranger d'abord (mode import).
- **Image d'origine téléchargeable dans la commande (21/11/2026, gérant : « l'image du client sans rien changer, pour télécharger »)** : `ImagesEchangees.jsx` (fiche atelier, fiche commande) = bouton « ⬇ Télécharger l'image d'origine » sous la grande image et « ⬇ Télécharger » sous chaque vignette (`/api/img/<id>?dl=image-<RÉF>-cliente-N` : mêmes octets que le fichier reçu, vérifié md5).

## ⛔ VERRE À VIN : JAMAIS LE 47 cl DANS UN MAIL OU UN DEVIS SANS SA DEMANDE — 21/11/2026 (gérant, devis d'Harmonie Dubois : « la prochaine fois tu me mets pas 47 tant que je te demande pas »)
- Une demande de verre à vin = la taille 36 cl seulement (prix, devis, mail). Le 47 cl n'apparaît que si le gérant ou la cliente le demande. Plus largement : ne rien ajouter qu'il n'a pas demandé.

## ⛔⛔ AVANT D'ÉCRIRE À UN CLIENT : TOUT VÉRIFIER, NE RIEN INVENTER — RAPPEL TRÈS FERME DU 27/11/2026 (gérant, mail du verre au husky de Frédéric Floret, phrase « plus lumineux » écrite pour un verre : « tu dois toujours vérifier avant d'écrire pour un client, tu dois être sûr, tu peux pas inventer des trucs, enregistre quelque part »)
- Chaque phrase d'un mail client (rendu, matière, couleur, taille, prix, délai, fonctionnement d'un produit) se vérifie AVANT de montrer le brouillon : à la source (fiche en ligne, commande, échanges) ou sur Internet (fabricants, graveurs, guides). Si je ne suis pas sûr d'une phrase : je la retire, ou je pose la question au gérant. Jamais une phrase « de tête », jamais une formule recopiée d'un autre produit sans vérifier qu'elle est vraie pour CELUI-CI.
- Une phrase type d'un produit ne se recopie pas sur un autre : « plus lumineux » vaut pour le CRISTAL, pas pour un verre (verre = « blanc mat », « dépoli », « aspect givré », vérifié le 27/11).
- Quand je montre un brouillon, je dis ce que j'ai vérifié et où.

## 🌐 AVANT D'AFFIRMER QUOI QUE CE SOIT SUR LE RENDU D'UNE GRAVURE : VÉRIFIER SUR INTERNET — 21/11/2026 (gérant, mail d'Harmonie Dubois, 2 verres à vin avec dessins détaillés : « avant de dire des conneries, il faut que tu vérifies toujours sur Internet pour dire la vérité »)
- Toute phrase à une cliente sur ce que donnera une gravure (couleurs, détails, ombres, matière) se vérifie d'abord sur des sources (fabricants de lasers, guides techniques), jamais de tête.
- Vérifié le 21/11 : sur verre = blanc givré seulement (micro-fissures), aucune couleur, le noir du dessin devient blanc ; détails fins nets ; ombres / dégradés rendus par une trame de points.

## 🔎 PHOTO D'UN CLIENT = COMPTER CHAQUE ÉLÉMENT AVANT TOUT PRIX — 21/11/2026 (gérant, verres de Jorge Costa : « je t'ai déjà dit, analyse la photo avant de proposer un prix… y a combien de noms, combien de titres ») — REMPLACE la correction du 26/10 (« le visuel = une image »)
- Avant de donner un prix sur une photo / un visuel de client : la REGARDER et écrire la liste, verre par verre : images (gratuites, 1re gravure), titres, prénoms, phrases, dates. Chaque titre, chaque prénom, chaque phrase, chaque date = un texte payant au tarif de la fiche.
- Les deux mains / un dessin fait de plusieurs morceaux = UNE image (gérant, 21/11).
- **VERRE SUIVANT TRÈS CHARGÉ = 8 € (gérant, 21/11 : « tous ces éléments, c'est huit euros au deuxième verre ; quand il y a trop d'éléments c'est plus cher »)** :
  autres verres : 1 élément +3 €, 2 éléments +5 €, beaucoup d'éléments (ex. image + titre + 2 prénoms + phrase) **+8 €**. Seuil exact (à partir de combien) : à lui faire préciser.
  Pour l'instant dans les DEVIS / mails seulement ; le calcul du site (`prixVerres.js`) n'est PAS changé tant qu'il ne le demande pas.
  ✅ **Seuil précisé le 28/11/2026 (gérant, verres de Domitille Mironneau : balance + initiales + année)** : TROIS éléments sur un verre suivant = **+8 €** (« Huit euros »).
- Jorge Costa (costa.cmj@outlook.fr, 21/11) : par verre 1 image (poings) + 1 titre + 2 prénoms + 1 phrase = 4 textes → lot de 2 whisky 30 cl 37,90 + 12 (verre 1) + 8 (verre 2) = **57,90 €**.

## 🔴 MAUVAIS MAIL ENVOYÉ À LÉONIE DAVID-CRUZ (0KZ5D4AO) — 20/11/2026, 16 h 01
- À son « envoie », le message a été envoyé depuis un fichier `leonie.json` resté du 17/11 : la commande qui devait le réécrire avait été bloquée par le verrou d'envoi, et l'ancien fichier est parti tel quel (le texte du 17/11, Universal Pare-Brise). ⛔ **Avant tout envoi : un fichier de message NEUF (nom daté), écrit et RELU dans la même commande que l'envoi ; jamais un fichier qui existait déjà.**

## 📦 DANS UNE BOÎTE, TOUT EST COUCHÉ : VERRES ET CARAFE — RÈGLE DU GÉRANT, 27/11/2026 (« je vais pas mettre debout… tout est couché, enregistre »)
- Pour calculer si des pièces rentrent dans une boîte ou un carton : verres ET carafe sont TOUJOURS couchés, jamais debout. Ne plus proposer de rangement debout.
- Mesures données par lui : **carafe à whisky = 29 cm de haut, 9 cm de large** (couchée : 29 × 9 au sol, 9 de haut). Verre à whisky 30 cl couché : 9,3 × 7,9 au sol, 7,9 de haut.
- Carafe + 4 verres à whisky couchés (verres en 2 × 2 : 18,6 × 15,8 cm) = environ 29 × 25 cm au sol, 9 cm de haut → rentre dans la boîte en bois Amazon 40 × 30 × 14 cm (cotes intérieures à lire sur la fiche) ; la 30 × 20 × 14 est trop petite.

## 🖼️ TOUT MAIL AVEC UN APERÇU DIT QUE C'EST UN APERÇU, ET QUE LA GRAVURE RÉELLE REND MIEUX — 17/11/2026 (gérant, après l'aperçu du cristal 0RPVCMNW : « il faut toujours dire que c'est un aperçu, en vrai après la gravure c'est mieux »)
- Chaque fois qu'on envoie un aperçu / visuel à valider à une cliente (cristal, verre, bijou…), ajouter une phrase du type :
  « Il s'agit d'un aperçu à l'écran : une fois gravé, le rendu réel est plus fin et plus lumineux. »
- Ne jamais présenter l'aperçu comme le résultat exact.
- ⛔ **« LUMINEUX » = CRISTAL SEULEMENT, JAMAIS POUR UN VERRE (gérant, 27/11/2026, aperçu du verre au husky de Frédéric Floret : « ça sera pas lumineux, regarde sur Internet comment ils disent »)**. Sur un VERRE gravé, les graveurs écrivent : « blanc dépoli », « blanc mat », « aspect givré », « satiné » (polyfab3d, Graphelio, Neo Gravure, ABC Etiq, Epilog, relevés le 27/11). Phrase pour un aperçu de verre : « Voici l'aperçu. Sur le verre, la gravure ressort en blanc mat, d'aspect givré. »
- ⛔ **UN APERÇU DE VERRE PRÉPARÉ PAR L'ATELIER N'EST PAS « UN APERÇU À L'ÉCRAN » (gérant, 27/11/2026, même mail : « c'est toi qui as préparé le fichier, pourquoi tu dis que c'est un aperçu de l'écran »)**. L'image est un montage du fichier à graver sur la photo d'un verre vierge : ne pas écrire « aperçu à l'écran » ni « le rendu réel est plus fin » (phrases du cristal, non vérifiées pour un verre). Écrire seulement ce qui est vrai et vérifié.
- ⛔⛔ **VERRE : JAMAIS « LE RENDU SERA ENCORE PLUS BEAU / PLUS FIN / REND MIEUX » (gérant, 02/12/2026, mail de Linda Minier, tumbler bateau : « je t'ai pas dit de mettre ça sera encore plus beau… tu mets pas des trucs comme ça sur le verre »)**. Pour un aperçu de verre, SEULEMENT : « Voici l'aperçu de votre gravure. Sur le verre, la gravure ressort en blanc mat, d'aspect givré. » La phrase « la gravure réelle rend mieux » = CRISTAL seulement.
- ⛔ **Cette phrase SEULEMENT quand l'image est DANS le mail (gérant, 26/11/2026, mail d'Hussein : « on n'envoie pas d'image, alors t'as pas besoin d'écrire ça »)**. Un mail qui PROMET un aperçu pour plus tard dit seulement « nous vous enverrons un aperçu avant la gravure », sans la phrase « aperçu à l'écran… ».

## ⛔ PRIX DE GRAVURE DANS UN MAIL CLIENT : « LA MOINS CHÈRE EST OFFERTE », JAMAIS « COMPRIS » — 16/11/2026 (⚠️ ANNULÉE le 19/11 : retour aux prix d'avant le 15/11, voir en tête ; seul le carnet garde « le moins cher offert » ; le mot « compris » reste interdit dans les mails) (gérant, mail d'Alicia, collier plaque + photo : « recommence plus, note quelque part ces règles »)
- Règle du site (`moinsCherCompris`) : parmi les gravures choisies, la MOINS CHÈRE est OFFERTE, les autres se paient. Photo seule = photo offerte ; photo + texte = le TEXTE (3 €) est offert et la PHOTO se paie (8 €).
- Dans un mail ou un devis : écrire « la gravure la moins chère est offerte » puis dire laquelle l'est DANS CE CAS. Ne jamais écrire « la photo est offerte » tout court si un texte peut s'ajouter, ni « texte +8 € » (c'est la photo qui passe à 8 €).
- Mot interdit : « compris » / « comprise » (règle du 15/11 : toujours « offert »). Avant de montrer un brouillon : chercher « compris » et le remplacer.
- Toujours calculer le total avec `engravingExtra` (ou `node tools/prix-fiche.mjs`) pour CHAQUE combinaison citée, et écrire le total.

## 🚫 JAMAIS UN MOT SUR LA LIVRAISON DANS UN MAIL CLIENT AVEC UN PRIX OU UN DEVIS — 16/11/2026 (gérant, mail de Farouk / DEV-1555 : « je t'ai déjà dit, ne parle pas de livraison, tu laisses décider le client » → « enregistre quelque part »)
- Dans un mail qui donne un prix ou envoie un devis : AUCUNE phrase sur la livraison. Pas de prix de port, pas de « livraison en plus », pas de « à choisir sur le site », pas de « choisir votre livraison », pas de « livraison offerte ». Le client choisit seul en payant.
- Le total écrit = articles + gravure seulement (« soit 20,91 € au total. »), et « vous pouvez le régler directement depuis ce lien. » (rien après).
- Avant de montrer un brouillon : chercher « livraison », « port », « envoi », « expédition » dans le texte et les retirer. Seule exception : la cliente pose elle-même une question sur la livraison.

## ⛔ JAMAIS LE NOMBRE DE PIÈCES CÔTÉ CLIENTE — 13/11/2026 soir (gérant : « sur la maquette de la maison et tout, tu mets le nombre de pièces ; les clients n'ont pas ça, je vais coller avant d'envoyer ; le nombre de pièces c'est juste pour moi »)
- Dans un créateur, la partie que voit la cliente ne dit JAMAIS combien de pièces, de couches ou de morceaux composent l'objet, et ne montre pas de vue « Pièces » : l'atelier colle avant d'envoyer.
  On écrit « montée et collée dans notre atelier », « en relief sur son fond », l'épaisseur si utile. Le nombre de pièces, les planches et le montage restent dans la partie de l'atelier (« De votre côté »).
- Retiré le 13/11 soir (générateurs + pages) : maisonnette **v3** (bouton « Pièces » masqué, « Matière : contreplaqué de 3 mm, montée et collée dans notre atelier », alerte « le bois serait trop fragile ») ·
  suspension **v3** (« Matière : contreplaqué de 3 mm ») · fleur **v4** (« en relief sur son fond », « 6 mm d'épaisseur ») · support **v13** (« le support monté ») · L'atelier **v5**.
  Non touchés : décoration à suspendre (le mot « pièce » y explique à la cliente ce qu'elle place, sans nombre), décoration à prénom et arbre (rien côté cliente).

## 🔍🔍 « FAIS UN AUDIT » = L'AUDIT COMPLET, TOUJOURS TOUT (gérant, 05/11/2026 : « tu fais tout, tu enregistres tous ces paramètres quand je t'ai dit fais une audit »)
> Avant, « vérifie mon site » ne lançait que `audit-site` + `audit-photos` (le site marche-t-il ?) : l'audit externe du 04/11 a trouvé des
> problèmes de prix, de textes légaux, d'allégations, de vitesse et de sécurité que ces deux outils ne regardaient pas.
- **Commande** : `npm run audit-complet` (`tools/audit-complet.mjs`, lecture seule, ~8 min ; `--rapide` sans navigateur). Il lance aussi
  `audit-site` et `audit-photos`, lit TOUTES les pages du plan du site et écrit `docs/audits/audit-AAAA-MM-JJ.md`.
- **Ce qu'il contrôle (9 parties)** : ① pages, photos, paiement, catalogue · ② sécurité : https, www, certificat, 5 en-têtes, CSP, contenu http,
  API de Gestion fermée, Gestion en noindex · ③ légal : mentions (SIRET, adresse, e-mail, téléphone, hébergeur, directeur de la publication),
  CGV (293 B, paiement, frais, 14 jours, L221-28, garantie de conformité, vices cachés, médiateur), retours, confidentialité (RGPD, CNIL,
  cookies, conservation), Google Analytics déclaré et consentement, liens légaux du pied de page · ④ prix : « -0 % », promo ≥ barré, prix
  donné à Google = prix de la fiche, prix barré permanent (Omnibus L112-1-1), fausse urgence, prix HT · ⑤ allégations : sans nickel, plaqué
  or, cuir véritable, fait main en France, ne ternit pas, garanti à vie, livraison 24 h, textes techniques, Netlify, étanche, hypoallergénique,
  acier chirurgical, « fait main » sur un bijou / verre / cristal · ⑥ Google : titres, descriptions, H1, canonique, noindex, langue, alt des
  images, données produit, liens internes cassés, robots.txt, plan du site, flux Shopping · ⑦ vitesse (Mo, images, préchargées, LCP, CLS) ·
  ⑧ téléphone : débordement, zones à toucher, erreurs JS, accessibilité axe-core · ⑨ Analytics et Search Console présents.
- **Après l'outil, TOUJOURS** : relire chaque ⚠️ à la main (un outil se trompe : le 05/11, un « É » dans l'en-tête de l'outil faisait répondre
  500 par Google, et la fiche cristal déjà gravé qui renvoie vers une autre page était comptée comme fiche), puis **chercher sur Internet si
  une règle a changé** (CNIL, Omnibus, médiation, accessibilité, Google Merchant) et ajouter un contrôle à l'outil s'il manque quelque chose.
- ⛔ L'audit ne corrige RIEN : il rapporte. Chaque correction suit la règle « montre-moi avant de pousser ». Ne jamais dire « tout va bien »
  sans dire ce qui a été vérifié. Les points juridiques restent à faire valider par un professionnel.
- ⛔ En-têtes HTTP envoyés par un outil = caractères ASCII seulement (un accent fait répondre 500 par Google Frontend).

## 🎄 TANT QUE NOËL EST ALLUMÉ : TOUS LES EMBALLAGES DE NOËL PARTOUT POUR LES BIJOUX (gérant, 02/11/2026 : « à chaque fois maintenant jusqu'à que je désactive le bouton Noël, tout ce qu'on ajoute, il faut l'emballage Noël, tous les emballages Noël »)
- Tout ce qui concerne un bijou propose les 6 emballages de Noël (sachet 0,90 · pochette 3,90 · sac à anses 4,90 · boîte à ruban 3,90 · boîte
  rouge 3,90 · **Pack de Noël 7,90 € barré 8,80**) : fiche (nouveau bijou compris, automatique par `emballagesNoelPourProduit`, catégorie
  bijoux), page du devis (`DevisPanier`), et **chaque mail client qui parle d'un bijou, d'un devis de bijou ou d'un emballage : citer le Pack
  de Noël et les autres emballages de Noël** (oublié dans le mail de Manuel le 02/11). Prix à relire en ligne avant d'écrire.
- ⛔ **EXCEPTION (gérant, 06/11/2026, Yolande demandait la longueur d'un bracelet : « parle pas d'emballage et tout »)** : une réponse à une
  simple question (mesure, matière…) répond à la question SEULEMENT, sans emballage ni Pack de Noël. Dans le doute, lui demander.
- Vérifié le 02/11 : les 34 bijoux en ligne ont les 6 emballages. Après tout ajout de bijou : relire sa fiche en ligne (« Pack de Noël » présent).
- S'arrête QUAND le gérant éteint Noël dans Gestion → Fêtes (alors plus un mot de Noël nulle part).
- ⛔ **EMBALLAGES DE NOËL = BIJOUX SEULEMENT (gérant, 02/11/2026, rappel ferme : « Noël c'est que pour les bijoux, je t'ai déjà dit »)** :
  jamais sur un verre, une carafe, un cristal, un marque-page ni aucun autre produit, ni sur leur fiche, ni sur un devis, ni dans un mail.
  Un devis de verres ou de cristal = aucun emballage de Noël proposé. (Les DESSINS de Noël à graver sont une autre chose : verres, carafe, cristal.)

## 🎨 IMAGES VRAIMENT PERSONNALISÉES — À REDIRE AUX CLIENTES (gérant, 28/10/2026 : « beaucoup de gens demandent des images personnalisées… il faut leur redire »)
- Beaucoup de clientes demandent une image personnalisée. **Réponse à donner (mail, devis, agent e-mail, réseaux) : OUI, l'atelier peut
  faire une image vraiment personnalisée et la graver** partout où il y a de la gravure : **verres** (vin, flûte, whisky, cocktail, tumbler,
  carafe), **cristal**, **support téléphone**, et les autres produits gravés. Ne jamais répondre qu'il faut choisir parmi nos modèles.
- Rappeler le chemin : sur la fiche, « Ma photo ou mon logo » (elle envoie son image) ou le bouton « Faire une demande particulière »
  (elle décrit son idée → devis). L'image est comprise ; seuls les textes et dates se paient, au tarif de la fiche (règle du 26/10).
- ❓ **À DEMANDER AU GÉRANT avant de chiffrer** : si l'atelier DESSINE l'image (création d'après une idée, pas une image fournie), y a-t-il un
  prix de création en plus ? Tant qu'il n'a pas répondu, ne pas annoncer de prix de création.
- ✅ Gérant « OK, vas-y » (28/10) : règle « IMAGE PERSONNALISÉE » dans la consigne de l'agent e-mail (`registry.js` ; image à dessiner = aucun prix de création, validation du gérant), question « Pouvez-vous graver une image vraiment personnalisée ? » dans la FAQ (`faq.js`), et phrase « ✦ Une image vraiment personnalisée ? C'est possible… » dans la case « Une demande particulière » des fiches (`CustomRequestBox.jsx`, verres / mariage / cadeaux / déco). ✅ EN LIGNE le 28/10 (« pousse »).

## ⛔⛔ TOUT TEXTE GRAVÉ EST PAYANT — SUR TOUT PRODUIT, MÊME DANS UN VISUEL FOURNI PAR LE CLIENT (12/10/2026, rappel du gérant : « je t'ai déjà dit, quand y a des textes… tu te fais tout le temps avoir »)
- Un dessin / une photo / un logo = la gravure comprise dans le prix de la fiche. **Chaque texte en plus (phrase, prénoms, date) se compte au tarif
  de la fiche** (verre à whisky : +3 € par texte ; cristal : +5 € ; gobelet : 1 élément compris puis +3 € ; bijoux : +3 € par face).
- Ça vaut AUSSI quand le client envoie « une maquette complète » avec les textes dedans : on compte les textes comme s'ils étaient saisis
  sur la fiche. Jamais « le visuel complet est compris ». Déjà raté le 10/10 (cristal) et le 12/10 (Evan, verre à whisky) : ne plus le refaire.
- Dans un devis ou une réponse sur mesure : écrire le détail (verre + dessin X € · N textes × Y € · port) pour que le gérant voie le compte.

## ⛔⛔ VÉRIFIER AVANT DE DONNER QUOI QUE CE SOIT AU GÉRANT (15/10/2026 : « il faut que tu vérifies toujours avant que tu me donnes un truc »)
- Après une erreur de jour (« demain, jeudi 16 octobre » alors que le 16 était un vendredi), le gérant exige que tout ce que je lui
  donne soit vérifié AVANT. Une date se vérifie par la commande : `TZ=Europe/Paris date` et le jour de la semaine calculé
  (`python3 -c "import datetime; print(datetime.date(A,M,J).weekday())"`, 0 = lundi). Jamais un jour de la semaine de tête.
- Même chose pour un prix (relire la fiche en ligne), un nom, une adresse, une référence de commande, un délai, un numéro :
  le relire à la source (commande, fiche, mail) avant de l'écrire dans un message ou une réponse.
- ⛔ **UN PRIX QUI CHANGE = L'ANCIEN EST SUPPRIMÉ DE CE FICHIER, DE `docs/EN-ATTENTE.md` ET DE `docs/AMELIORATIONS.md` LE JOUR MÊME (gérant, 25/10/2026 :
  « qu'on change le prix, tu supprimes les anciens prix »)**. Les anciens prix ne restent QUE dans `docs/prix-historique.md` (pour revenir en arrière), jamais
  ailleurs ; ce fichier ne note pas de prix du jour : il renvoie à `node tools/prix-fiche.mjs`.
- ⛔ **PRIX DANS UN MAIL CLIENT OU UN DEVIS = `node tools/prix-fiche.mjs <slug>` JUSTE AVANT D'ÉCRIRE (25/10/2026, gérant : « je veux plus
  d'erreur comme ça »)**. Le script lit la fiche EN LIGNE (réglages de Gestion compris) : options, prix, suppléments de gravure. JAMAIS un prix
  de mémoire ni recopié de ce fichier : les prix notés ici datent du jour où ils ont été écrits (le 25/10, Nicky a reçu des prix du verre à vin
  d'avant la hausse du 13/10, lus ici). Dans le message, écrire le détail (verre X € · gravure Y € ·
  port) et compter TOUS les textes, y compris face + fond (+7 €). Audit des devis verres du 25/10 : DEV-0003 (Sophie, whisky photo face +
  texte au fond : face + fond et texte oubliés, −7 €), DEV-1519 (Julien, prénom + phrase + date : un texte oublié, −3 €), Nicky (−2 €) ;
  DEV-1526 (Kim, flûtes) juste ; DEV-1506 (Ludovic, 47 cl sur mesure) fait avant que le 47 cl soit en boutique.

## 💬 MAIL CLIENT : NI TROP COURT NI TROP DÉTAILLÉ — 28/11/2026 (gérant, mail à Sébastien Berger, cristal photo femme + chat : « dis pas autant de trucs… tu dis que vous enverrez un aperçu » puis « il faut pas que les messages soient courts comme ça sinon les gens ils font pas confiance » puis « parle pas de net et détaillé »)
- Un mail client a un ton chaleureux et rassurant, avec plusieurs phrases (remerciement, ce qu'on fera, la suite, « n'hésitez pas à nous répondre »). Jamais trois lignes sèches.
- Mais il n'entre pas dans les détails techniques : sur une photo de cristal, ne pas juger la photo (« nette », « détaillée ») ni expliquer le fond. On dit qu'on enverra un aperçu avant la gravure.
- ⚠️ Exception à « pas d'aperçu » décidée par le gérant le 28/11 : Sébastien Berger (sebastien.berger@gmx.fr, cristal photo 3D) : aperçu promis avant la gravure.

## ❓ CRISTAL : FOND (ARRIÈRE-PLAN) GRAVÉ OU NON = LE DEMANDER AU GÉRANT AVANT D'ÉCRIRE À LA CLIENTE (23/11/2026, Lucas Rual : « la prochaine fois tu me demandes si on peut graver le fond ou pas l'arrière-plan »)
- Avant tout mail ou devis qui parle du fond d'une photo de cristal, DEMANDER au gérant (fond retiré ou fond gravé). Ne jamais trancher seul avec la règle du 07/11 ci-dessous.
- Par défaut le fond est retiré, mais il peut se graver si la cliente y tient, avec un aperçu envoyé avant la gravure (gérant, 23/11).

## 💎 CRISTAL PHOTO 3D : SEULES LES PERSONNES SONT GRAVÉES, LE FOND EST TOUJOURS SUPPRIMÉ (gérant, 07/11/2026, rappel ferme : « je t'ai déjà dit… dans le cristal c'est juste les personnes, y a pas de fond, on supprime le fond »)
- Dans un cristal photo, le fond est supprimé AUTOMATIQUEMENT (ce n'est pas l'atelier qui le retire : ne jamais écrire « nous supprimons le fond ») ;
  seules les personnes (ou l'animal / le sujet) sont gravées, le décor n'est pas gravé. Un fond chargé (sapin, guirlandes,
  décor) n'a donc aucune importance : la cliente n'a PAS à changer de photo pour ça. Ne jamais lui conseiller un fond neutre, ne jamais dire
  que les lumières ou le décor seront gravés. Réponse type à « faut-il un fond neutre ? » : le fond est supprimé automatiquement dans le cristal, le décor n'est pas gravé, seules les personnes le sont.
- Sylvia (sylvia.leclercq@icloud.com, 07/11, cristal vertical, deux enfants devant un sapin) a posé cette question ; l'agent e-mail avait répondu à tort.

## ⛔⛔⛔ JE NE FAIS RIEN SANS LUI DEMANDER — JAMAIS JE NE DÉCIDE À SA PLACE (gérant, 04/11/2026, très en colère)
- 30/11/2026 nuit : il a écrit « il me faut les deux comme le client demande que tu prépares et moi je choisirai après » ; j'ai supposé « les maquettes verre + cristal » et je les ai commencées → « Mais qu'est-ce que tu fais … la prochaine fois si t'as des doutes tu me demandes ». Phrase pas claire = JE DEMANDE AVANT, même si une lecture semble probable.
- Incident : il demandait que le site soit « en règle » ; j'ai lu « pas besoin de bandeau » comme un ordre de RETIRER Google Analytics et
  je l'ai retiré du code (pas mis en ligne, annulé aussitôt). Il ne l'avait jamais demandé.
- Règle : je ne supprime, ne retire, ne désactive RIEN (Google Analytics, Search Console, flux Google, balises, produits, réglages)
  sans qu'il l'ait demandé mot pour mot. Quand une phrase peut se lire de deux façons : je DEMANDE, je ne choisis pas.
- Google Analytics (G-RMBERKLVN9), la vérification Search Console, le sitemap et le flux Google Shopping RESTENT EN PLACE. Toute
  nouvelle fiche / page produit doit envoyer la vue produit À LA FOIS au compteur du site (`trackOnce view_item`) ET à Google
  (`gtag view_item`), comme `ProductDetail.jsx`, `MarquePagesFiche.jsx`, `CristauxGraves.jsx`.

## ⛔⛔ RÈGLE N° 1 — « NE FAIS PAS » = INTERDIT TOUT DE SUITE, PARTOUT, SANS DÉTOUR (04/10/2026)
> Gérant, après l'incident du logo (on lui avait dit de ne pas prendre de copie du logo, et on en a pris trois
> à la suite : sa capture, un e-mail, l'icône du site) : « quand je te dis de pas faire, tu le fais pas,
> recommence pas pour la prochaine fois sur un autre truc ».
- ⛔ **JAMAIS UNE QUANTITÉ DE STOCK MONTRÉE AUX CLIENTES, ET RIEN D'AJOUTÉ QU'IL N'A PAS DEMANDÉ (27/10/2026, très ferme)** : j'avais écrit
  « Cinq exemplaires de chaque tableau seulement » sur la fiche des marque-pages métal (retiré le jour même). Gérant : « tu fais que les trucs
  je te demande, tu peux me demander un conseil, mais tu fais pas des trucs comme ça ». Aucun nombre d'exemplaires, « plus que N », « série de N »
  sur le site, dans un mail ou une vidéo. Plus largement : je ne fais QUE ce qu'il demande ; une idée en plus = je la PROPOSE, je ne la mets pas.
- Dès qu'il dit de NE PAS faire quelque chose, c'est interdit sur-le-champ, pour toute la suite et pour TOUS les sujets.
- Il est interdit de chercher une **autre façon** d'obtenir le même résultat (autre fichier, autre copie, autre
  chemin, autre outil). Si la seule façon autorisée est impossible : on s'arrête, on le dit en une phrase, on
  attend sa décision.
- En cas de doute sur ce qui est permis : demander AVANT d'agir, jamais après.
- Écrire chaque interdiction dans ce fichier le jour même, pour que toutes les conversations la respectent.
- ⛔ **« MONTRE-MOI LE MAIL » = MONTRER, PUIS ATTENDRE UN « ENVOIE » SEUL (04/10/2026, incident Simon Pascal)** : une phrase qui
  mêle « envoie » et « montre-moi » a été lue comme un ordre d'envoi → le mail est parti avant d'être montré. Si le gérant
  demande de montrer un mail, **RIEN NE PART** tant qu'il n'a pas écrit « envoie » dans un message qui ne demande pas
  aussi de le montrer. En cas de doute : montrer, ne pas envoyer.

- ⛔⛔ **UNE PHRASE QUI DÉCRIT UN MAIL N'EST PAS UN « ENVOIE » (05/11/2026, Coline Goossens, devis DEV-1544 envoyé sans son accord ; gérant :
  « je t'ai pas demandé d'envoyer »)**. « Tu envoies un mail en disant… et tu mets le devis » = il DÉCRIT le contenu → je prépare, je MONTRE,
  et j'attends un « envoie » seul. Ça vaut aussi pour le bouton « Envoyer » d'un devis dans Gestion (`action:"send"`) : jamais sans son « envoie ».
- ⛔ **« ENVOIE AVEC LE DEVIS » = LES DEUX ENSEMBLE, OU RIEN (19/10/2026, Kim Martins)** : le gérant a dit « envoie avec le devis et la
  nouvelle image » ; je ne pouvais pas créer le devis (clé admin refusée) et j'ai quand même envoyé le mail qui annonce « nous vous
  envoyons votre devis ». Si une partie de ce qu'il demande est impossible : NE RIEN ENVOYER, le dire en une phrase, attendre.
  **Et « avec le devis » = DANS LE MÊME E-MAIL (26/10/2026, Doriane : maquette et devis partis en deux e-mails, « il fallait être dans le même
  message »).** Jamais deux e-mails séparés pour ce qu'il demande d'envoyer ensemble ; si l'outil ne sait pas le faire en un seul : le dire AVANT, ne rien envoyer.
  ⛔ **Rappel très ferme du gérant (26/10/2026, même soir) : « quand je t'ai dit, on voit tout en même temps, t'envoies tout en même temps,
  tu recommences plus ».** Ce qu'il demande d'envoyer ENSEMBLE part dans UN SEUL e-mail, au même moment, après qu'il a vu le tout. Aucun renvoi
  pour « réparer » sans son ordre (le soir même : « t'envoies plus rien », la maquette et le devis étant déjà partis séparément).

- ⛔ **UN SEUL MAIL : PHOTO / APERÇU / MAQUETTE INTÉGRÉS DANS LE MAIL, JAMAIS UN MAIL À PART (gérant, 30/10/2026, aperçu
  d'Alissia : « il faut que ça soit la règle, il faut pas envoyer plusieurs mails si c'est possible pour intégrer »)**. Toute image destinée à
  une cliente part DANS le même e-mail que le texte : `/api/upload {dataUrl}` → `ref`, puis `/api/admin/send-client-email` avec
  `imageUrl: "https://nivcreation.fr/api/img/<ref>"` (l'image s'affiche en haut du mail, avant le texte). Avant l'envoi : montrer au gérant le
  RENDU du mail complet (gabarit `emailLayout` + image + bouton Répondre + signature), puis attendre « envoie ». Le site ajoute déjà
  « Cordialement, Niv Création, nivcreation.fr » : ne jamais la retaper dans le texte. Une image qu'il ne veut pas voir copiée porte le
  filigrane « NiV CRÉATION · APERÇU » (doré, diagonale, serré, + grand « NiV CRÉATION » au centre). Si l'outil ne permet pas d'intégrer :
  le dire AVANT, ne rien envoyer.
- ⛔ **DANS UN MAIL CLIENT, AUCUNE PHRASE INVENTÉE OU BIZARRE (gérant, 24/10/2026, mail à Alexandre sur la plaque seule : « t'as vérifié sur
  Internet pour des phrases comme ça ? … fais plus d'erreurs comme ça »)** : j'avais écrit « Nous vous souhaitons une belle réparation de votre bracelet ».
  Un mail client n'utilise QUE des formules d'usage du service client français (« Bonjour », « Merci pour votre message », « Bien cordialement »),
  plus les faits de la commande ou de la question. Pas de vœu ou de tournure de ma propre invention. En cas de doute sur une phrase : la retirer.

- ⛔ **DANS UN MAIL CLIENT, NE PAS PROPOSER D'ALTERNATIVES NON DEMANDÉES (gérant, 10/10/2026, dossier Jankowski 1P5XZKRP : « enlève cette phrase,
  ne propose pas des trucs comme ça »)** : pas de « si vous préférez, envoyez une autre photo », pas de « rien à faire de votre côté », pas de choix
  ni de porte de sortie ajoutés de ma propre initiative. Le mail dit ce qui sera fait et ce qui est impossible ; la seule proposition permise est
  celle que le gérant demande lui-même (ex. le socle LED).

- ⛔ **TOUT MAIL CLIENT EST PERSONNALISÉ PAR RAPPORT À SA COMMANDE — OBLIGATOIRE (gérant, 07/10/2026 : « tu gardes en
  mémoire, je dois toujours personnaliser les mails par rapport à la commande »)**. Jamais de mail type collé à tout le monde :
  avant d'écrire, relire la commande (produits, gravure, livraison), le suivi du colis et le fil d'échanges ; le mail reprend
  ce qui concerne CETTE cliente (produit commandé, occasion qu'elle a donnée, ce qu'elle a déjà dit). Ne pas citer une gravure
  intime ou sensible. Vaut aussi pour les demandes d'avis et les mails de contrôle de réception.
- ⛔ **DEMANDE D'AVIS / « AVEZ-VOUS REÇU ? » : VÉRIFIER LA LIVRAISON AVANT (07/10/2026)** : ne demander un avis qu'à une cliente dont
  le colis est arrivé. Les mails « expédiée » partent parfois AVANT la remise au transporteur (étiquette imprimée plusieurs
  jours avant le dépôt) : ne pas déduire une livraison de la date « Expédiée ». Dans un mail « avez-vous reçu ? », ne pas écrire
  « dites-le-nous s'il y a un problème », ne pas parler du transporteur ni de nous contacter pour la livraison, ne donner aucune
  date de passage du transporteur qu'on ne lit pas dans le suivi (la date où NOUS avons prévenu l'est toujours).

- ⛔ **« ÉCHEC DE L'ENVOI » NE VEUT PAS DIRE « RIEN N'EST PARTI » (07/10/2026, incident Faustine Dominguez)** : `/api/admin/send-client-email`
  a répondu « Gmail non connecté et Resend indisponible » alors que le mail était **bien parti** (boîte d'envoi : 21 h 33). J'avais dit au gérant
  « pas parti » et programmé un doublon. **Après toute erreur d'envoi : chercher le mail dans la boîte d'envoi de l'atelier (Gmail, lecture seule :
  `to:<adresse> newer_than:1d in:anywhere`) AVANT de dire qu'il n'est pas parti, de réessayer ou de programmer.** Même vérification avant tout nouvel
  envoi à la même cliente.

- ⛔ **APRÈS UN ENVOI : CHERCHER AUSSI LE REBOND, PAS SEULEMENT LA BOÎTE D'ENVOI (02/11/2026, Manuel moreiramanuel@diocese-paris.net :
  2 mails « partis » d'après l'API et la boîte d'envoi, en fait REFUSÉS « 550 Invalid Recipient » ; gérant : « c'est faux »)**. Avant de dire
  « envoyé », relire le fil Gmail du message (`get_thread`) : un « Delivery Status Notification (Failure) » de mailer-daemon arrive dans le
  MÊME fil quelques secondes après. Adresse refusée = ne pas renvoyer (ça rebondira encore), ne jamais deviner une autre adresse : le dire au gérant. ⚠️ Le rebond peut arriver 10 s à 1 min APRÈS l'envoi (02/11 : vérifié trop tôt, annoncé « pas de rebond » à tort) : relire le fil ET chercher `from:mailer-daemon newer_than:1h` au moins une minute après.

- ⛔ **« BONJOUR » OU « BONSOIR » SELON L'HEURE D'ENVOI (gérant, 04/11/2026 : « je t'ai déjà dit, il est l'après-midi, on dit pas bonjour »)** :
  avant d'écrire un mail client, regarder l'heure de Paris (`TZ=Europe/Paris date`) : à partir de 18 h → « Bonsoir », avant → « Bonjour ».
  Si le mail est programmé, c'est l'heure d'ENVOI qui compte.
- ⛔ **DEMANDE DE RENSEIGNEMENTS SANS PRÉCISION = DEMANDER CE QU'ELLE VEUT SAVOIR, SANS PRIX NI CATALOGUE (gérant, 04/11/2026, Agathe Barreau,
  « des renseignements pour une création en cristal » : « pourquoi tu mets des prix… il faut demander qu'est-ce qu'elle veut savoir, avec plaisir, sois poli »)**.
  Réponse courte et polie : « Avec plaisir », puis lui demander ce qu'elle souhaite savoir / son projet. Aucun prix, aucune liste de produits tant qu'elle n'a rien précisé.
- ⛔⛔ **TOUJOURS LE PRIX DU SITE, SANS DEMANDER (gérant, 04/11/2026, très ferme : « je t'ai déjà dit, faut toujours garder le prix du
  site… j'ai pas à répéter 10 000 fois »)**. Devis, mail, « meilleur tarif » demandé par une cliente : on donne le prix de la fiche en ligne
  (`node tools/prix-fiche.mjs`), jamais de remise ni de geste proposé, et on NE LUI DEMANDE PLUS s'il veut faire un geste. Un geste
  n'existe que s'il le décide lui-même, de sa propre initiative.
  **Et dans un mail de devis : JAMAIS les prix de livraison** (gérant, 04/11 : « je t'ai déjà dit, livraison tu laisses choisir le client sur
  le site ») : on donne le prix de l'article et de la gravure, la livraison se choisit sur le site au paiement, sans montant dans le mail.
- ⛔ **DEVIS : TESTER QUE LA LIVRAISON SE CHOISIT AVANT DE LE MONTRER (04/11/2026, DEV-1537 de Stéphanie : la ligne « Préparation des
  fichiers » sans poids bloquait le choix de la livraison, comme DEV-1531 ; gérant : « quand tu fais un truc, il faut que ça soit fonctionnel »)**.
  Toute ligne de devis sans produit (`variantId`) porte un poids (`weight`, 1 g pour une ligne de service : gravure, préparation…), puis
  `POST /api/quote-shipping {id}` doit répondre `actif:true` avant de montrer le devis ou le mail.
- ⛔ **ADRESSE D'UN MAIL CLIENT = RELUE SUR LE SITE, JAMAIS RECOPIÉE DE L'AFFICHAGE GMAIL (04/11/2026, hôtel Villa Marquis : 3 mails
  envoyés à « chloefaussone@melia.com » au lieu de « chloe.faussone@melia.com », refusés, j'ai accusé à tort le serveur de l'hôtel ;
  gérant : « fais plus d'erreurs comme ça »)**. L'outil Gmail AFFICHE les adresses SANS LES POINTS (destinataires des mails envoyés) :
  ne jamais en copier une. L'adresse se prend dans la commande (`customerEmail`), le dossier (`/api/admin/comms`) ou la demande reçue
  (`pending-replies` → `email`). Un rebond « 550 5.4.1 Recipient address rejected » = d'abord vérifier l'adresse tapée, pas le serveur.
- ⛔ **ENTRETIEN : JAMAIS DE « LAVE-VAISSELLE » SUR LES BIJOUX NI SUR LE BOIS (gérant, 09/10/2026 soir : « depuis quand les gens
  mettent du bois dans le lave-vaisselle… pour les bijoux et les bois y a pas de lave-vaisselle »)**. Le lave-vaisselle ne se
  mentionne QUE pour ce qui peut y aller (verres gravés, couverts inox). Bois = « un coup de chiffon sec suffit ». Avant
  d'écrire un texte d'entretien, se demander si la phrase a un sens pour CETTE matière. Audit du 09/10 : seuls les 9 puzzles
  avaient la phrase (écrite par moi le jour même) ; « étanche » sur 8 bijoux et « plongée / baignade » sur le collier Enveloppe
  sont aussi à corriger (sur son mot).
  ✅ **CORRIGÉ ET EN LIGNE LE 09/10/2026 SOIR (« Corrige », après recherche sur les grands sites : Swatch, Hermès, Chanel,
  Fossil, Olivia Burton pour l'acier ; guides plaqué or ; Longines / Suunto pour le cuir et le silicone ; guides bois)**.
  Textes TYPES à réutiliser pour tout nouveau produit :
  · **bijou acier / doré / plaqué** : « Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine,
    la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées. » + « Entretien : essuyez-le avec un
    chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il
    ne se raye pas. » ⛔ Jamais « étanche », jamais « ne ternit pas » sur un bijou doré ou plaqué, jamais « douche / baignade
    compatibles » ;
  · **cuir / aspect cuir** : « Évitez l'eau : retirez-le pour la douche, la baignade et le sport… s'il a été mouillé, laissez-le
    sécher à l'air libre, loin d'un radiateur » ; **cordon textile** : lavable à la main, eau tiède + savon doux ; **silicone** :
    ne craint pas l'eau, rincer après piscine / mer ;
  · **bois** (puzzles, déco) : « un coup de chiffon sec suffit » / « ne pas immerger » ; **verres** et **couverts inox** : seuls
    à pouvoir citer le lave-vaisselle.
  Corrigé partout : fiches (`productInfo.js`), descriptions (`products.js`), encadré « Conseils d'entretien » des bijoux
  (`ProductDetail.jsx`), FAQ, guide « cadeaux homme » (régénéré).

## ⛔⛔ INCIDENT GRAVE — RÉGLAGES DE GRAVURE QUI S'EFFAÇAIENT TOUT SEULS (26/09/2026, RÉSOLU)
> En ajoutant le verre à cocktail puis le verre à whisky à la page **Gestion → Réglages produits →
> « Réglage cristaux, verres & carafe »** (`/gestion/cristal-reglage`), le gérant a dû **tout
> réenregistrer un par un** — les cadres des cristaux (blocs 3D, porte-clés, pyramide, trophée)
> bougeaient encore APRÈS un ré-enregistrement. Colère justifiée, à ne plus jamais reproduire.
- **Cause réelle trouvée et corrigée** : `/api/admin/settings` **remplaçait ENTIÈREMENT**
  `crystalZones`/`motifTextZones` par ce que la page envoyait à cet instant (`patch.crystalZones =
  out`, sans fusion avec l'existant). Cette page envoie TOUJOURS l'état complet de TOUS les
  produits réglables (chargé une fois à l'ouverture) — si cet état n'était plus à jour (onglet
  resté ouvert, page rechargée entre deux réglages, deux réglages coup sur coup…), enregistrer
  UN SEUL produit **effaçait silencieusement** les réglages des AUTRES faits juste avant.
- **✅ Corrigé (commit `b0653c8`)** : le serveur **fusionne** maintenant avec les réglages déjà
  en base, produit par produit (`{ ...existant, ...ce qui est envoyé }`), au lieu de remplacer en
  bloc. Un enregistrement ne peut plus jamais écraser un autre produit, même avec une page pas à
  jour. **Cette règle doit être appliquée à TOUT nouveau réglage « par produit/par clé » dans
  `/api/admin/settings`** (sur le modèle de `crystalZones`/`motifTextZones`) : ne JAMAIS faire
  `patch.xxx = out` à partir du seul contenu envoyé par le client — toujours partir de
  `{ ...((await getSettings())?.xxx || {}) }` et fusionner dedans.
- ⛔ **Ne plus jamais ajouter un produit à une page de réglage partagée (cristal-reglage,
  packaging, taxonomie…) sans vérifier que le mécanisme de sauvegarde est bien un PATCH par clé,
  jamais un remplacement en bloc.** Si ce n'est pas le cas : corriger le serveur AVANT d'ajouter
  le produit, pas après.

## 💡 ALERTER LE GÉRANT DE TOUTE NOUVEAUTÉ POSSIBLE (règle du 29/09/2026)
> « C'est des nouveautés que tu peux faire, tu me le dis pour qu'on fasse pour tout le site… il faut que
> tu me mettes une alerte si t'as des nouveaux trucs, nouveau système pour améliorer le site. »
- Dès qu'un travail fait apparaître un nouveau système, une incohérence ou une amélioration possible
  (sur la fiche touchée OU ailleurs sur le site), **l'écrire dans `docs/AMELIORATIONS.md`** et
  **l'annoncer en fin de message** sous la forme « 💡 Nouveauté possible : … » (1-2 lignes chacune).
- Un système validé sur UNE fiche (ex. parcours guidé carafe) doit être **proposé pour tout le site**
  (les fiches du même genre), jamais laissé sur une seule fiche sans le lui dire.
- Toujours proposer, jamais construire : il choisit → maquette → « applique ».
- **Quand il demande « il reste quoi à faire ? »** (29/09 : « tu gardes la mémoire, tu me diras après
  quand je te demanderai ») : répondre par UNE liste numérotée, courte, tirée de `docs/EN-ATTENTE.md`
  (en attente / à valider / côté gérant) + `docs/AMELIORATIONS.md` (nouveautés possibles), sans rien
  omettre ni inventer. Tenir ces deux fichiers à jour à chaque avancée, dans TOUTES les conversations.

## ⛔ AUCUNE CASE LIBRE DE GRAVURE À LA PAGE DE PAIEMENT (24/09/2026, rappel du gérant)
> « Je t'ai déjà dit d'enlever cette case. » Demandé le 25/08 (« Message ou date à graver »),
> la case était revenue sous le libellé **« Précisions de personnalisation (gravure) »**
> (`custom_fields` de `/api/checkout`). Rose Catarino #1Z17IKQ8 y a tapé « Belle rencontre » :
> un texte hors fiche, non payé, affiché dans Gestion comme « Texte demandé (à graver) ».
- **Retirée le 24/09.** Tout texte à graver se saisit sur la FICHE (champs payants). Ne jamais
  remettre de case libre de gravure au paiement, **sous aucun libellé**. Seul reste le choix
  « Lancement de la fabrication » (omis en mode vacances → `custom_fields: undefined`).
- **« Tu supprimes partout » (même jour)** : plus rien n'est lu ni affiché nulle part — le webhook
  n'enregistre plus `demandeGravure`/`messageGraver` et ignore ces clés dans les e-mails (alerte +
  confirmation), et l'encadré « ✍️ Texte demandé par la cliente (à graver) » est retiré de la fiche
  commande (`/gestion`), de la file de production (`/gestion/commandes`) et de la fiche papier
  (`FichePapier`). Les anciennes valeurs restent en base mais ne s'affichent plus.

## ⛔ NE JAMAIS PARLER DE LA MACHINE AUX CLIENTES (02/09/2026, demande ferme)
> La graveuse a un problème et une nouvelle machine arrive. **Le gérant ne veut PAS que les clientes
> le sachent.** Interdit dans tout message client : « machine », « panne », « graveuse », « laser »,
> « fabricant », « remplacement », « problème technique ».
- Le motif annoncé est TOUJOURS celui du site : **forte demande, délai de confection allongé**.
- Modèle validé (message à Sophie Berardo, commande 0C1CGL2Q) : annonce du délai → **remboursement
  intégral immédiat sans condition** proposé EN PREMIER → **ou attendre avec un cadeau dans le colis**
  → elle reste libre de changer d'avis à tout moment. Envoyé par le fil **Aperçu/BAT** (`/api/admin/bat`),
  pas par Gmail : sa réponse revient dans la commande.

## 👤 LE PROPRIÉTAIRE DE LA BOUTIQUE EST UN HOMME (précisé par lui le 01/09/2026)
> Nirojh Kamalanathan est **un homme** — utiliser le masculin (« le gérant », « absent », « prêt »)
> dans tous les messages le concernant. Les mentions « la gérante » plus bas dans ce fichier sont
> un historique d'écriture : les consignes restent valables, mais la personne est un homme.
> (Ses clientes à ELLES restent souvent des femmes — le féminin des e-mails clients type
> « chère cliente » suit le contexte client, pas lui.)

## ⛔ RÈGLE ABSOLUE — AUCUN ENVOI À UN CLIENT SANS VALIDATION EXPLICITE (25/08/2026, incident)
> Incident : deux e-mails envoyés à un client (commande gourmette) depuis Gmail brut, dont un APRÈS
> que la gérante a interrompu l'envoi. Elle l'a très mal pris, à juste titre.
- **INTERDIT d'envoyer quoi que ce soit à un client** (e-mail, message, réponse) tant que la gérante
  n'a pas VU le texte final et écrit « envoie ». « Prépare un message » = préparer et MONTRER, jamais envoyer.
- Si elle interrompt ou dit « on envoie rien » : tout s'arrête, on ne réessaie PAS l'envoi qui a échoué.
- **Les e-mails clients partent par le SITE** (Resend, à l'image de la marque, logo or/crème) — pas par
  Gmail brut, sauf si elle demande explicitement Gmail.
- **AVANT TOUTE ACTION (envoi, réponse client, nouvel outil) : VÉRIFIER CE QUI EXISTE DÉJÀ SUR LE SITE.**
  Ex. le fil « Aperçu / BAT » (`/api/admin/bat` + page `/suivi/[token]` : e-mail de marque + boutons
  « Je valide / Demander une modification », réponse visible dans la commande) existait déjà et devait
  servir pour la question au client de la commande 1YPJVC5R — au lieu de ça, envoi Gmail à la main.
  Réutiliser l'existant, ne jamais réinventer (rappel du gabarit du 20/08, valable pour TOUT).
- Cette règle complète « RIEN SUR LE SITE SANS VALIDATION » : même principe pour toute action
  tournée vers l'extérieur (client, fournisseur, réseau social).

## 🚫 RÈGLE D'OR — NE JAMAIS TOUCHER AUX APPLIS / SITES EN LIGNE SANS DEMANDE EXPLICITE (enregistré 13/08/2026)
> **Demande ferme de la gérante, valable pour TOUTES les conversations et TOUS ses projets.**
- **INTERDIT** de modifier, déployer, republier, reconfigurer ou supprimer quoi que ce soit sur un **site, une application ou un projet EN LIGNE** de la gérante (boutique Niv Création `nivcreation.fr`, projets Firebase `niv-creation`/`crafia-app`/`niv-social`, Stripe, réglages, agents, etc.) **sans qu'elle le demande explicitement**.
- Cela vaut pour **tous ses projets**, pas seulement la boutique : ne toucher à AUCUN de ses services en ligne de sa propre initiative.
- **Préparer / proposer / montrer une maquette = OK.** **Appliquer / mettre en ligne / déployer = SEULEMENT sur sa demande explicite.** En cas de doute : **demander d'abord**, ne jamais déduire un accord.
- Un nouveau projet **isolé** (ex. app voyage sur un projet Firebase neuf) ne compte pas comme « toucher » à ses projets existants — mais le déploiement final reste **à sa main / sur sa demande**.

## 🔍 « VÉRIFIE MON SITE » — AUDIT COMPLET AUTOMATIQUE (créé le 13/08/2026)
> **Quand la gérante dit « vérifie mon site », « est-ce que tout va bien », « fais un audit »** →
> lancer **`node tools/audit-site.mjs`** et lui rendre le résultat en français, court et clair.
> Ne PAS improviser une vérification à la main : l'outil existe pour que rien ne soit oublié.

```
node tools/audit-site.mjs              # audit complet (~1 min avec la compilation)
node tools/audit-site.mjs --rapide     # sans compiler le code (~20 s)
node tools/audit-site.mjs --paiement   # teste EN PLUS le paiement Stripe (aucun prélèvement)
node tools/audit-site.mjs --site https://autre-adresse
```
**Ce qu'il contrôle (lecture seule, ne modifie rien)** : 1) les 21 pages du site (+ vitesse) ·
2) TOUTES les fiches produits du plan Google · 3) TOUTES les photos produits (~360, détecte une
photo cassée) · 4) les services : frais de livraison, promos, avis, stock, **points relais Boxtal**,
**paiement Stripe** · 5) la cohérence du catalogue (doublons d'identifiants = panier cassé, prix
manquant, produit sans photo, fiche détaillée manquante, produits masqués) · 6) la compilation du code.
- **Photos** : une photo en échec est **re-testée une seconde fois, plus lentement** avant d'être
  signalée (les hébergeurs bloquent parfois les requêtes rapprochées → faux positifs).
- **Sortie** : ✅ tout va bien · ⚠️ points à surveiller · ❌ problèmes à corriger (+ code de sortie 1).
- **Piège connu** : Next.js insère le texte « Page introuvable » dans TOUTES les pages (composant
  404 embarqué) → ne jamais détecter une erreur avec ce texte, se fier au **code HTTP**.
- **Dernier audit (13/08/2026)** : ✅ tout fonctionne, aucun problème (83-85 vérifications).
- **Correctif issu de cet audit (13/08/2026)** : `src/app/sitemap.js` était **figé à la compilation**
  → un produit masqué depuis l'admin (`bougeoir-mandala-bois`) restait annoncé à Google (erreur 404)
  et un nouveau produit n'y apparaissait qu'au déploiement suivant. Corrigé par
  `export const dynamic = "force-dynamic"` (même méthode que `flux-google.xml`, déjà dynamique).
  ⚠️ `export const revalidate = …` n'est PAS pris en compte sur `sitemap.js` (reste ○ Static au
  build) — utiliser `force-dynamic`. Vérifié en ligne : 74 → 73 adresses, le produit masqué a disparu.

## ✅ RÈGLE — TOUTE PROMESSE FAITE À LA CLIENTE DOIT MARCHER POUR DE VRAI (14/08/2026)
> Suite à la découverte que **le code BIENVENUE10 promis par e-mail était refusé au paiement**
> (il n'existait que comme TEXTE d'affichage). Avant d'annoncer quoi que ce soit à une cliente
> (code promo, livraison offerte, cadeau…), **vérifier que le mécanisme existe côté serveur** —
> et le tester en ligne (`/api/promo-validate`, panier réel), pas seulement lire le code.
- **Codes promo automatiques** : `ensureWelcomeCode()` / `ensureReferralCode()` (`src/lib/stock.js`)
  créent le vrai code promo à partir des réglages (`settings.welcome` / `settings.referral`), en
  déduisant la remise du texte (« −10 % » → percent 10 ; « −5 € » → fixed 5). Appelés depuis
  `/api/newsletter` (inscription), `/api/promo-validate` (saisie au panier) et le webhook Stripe
  (code de parrainage dans l'e-mail de commande). **Ne JAMAIS écraser un code déjà réglé à la main**
  dans Promotions : si le code existe, on n'y touche pas. Vérifié en ligne le 14/08 → `valid:true, −10 %`.
- **LIVRAISON OFFERTE = les DEUX modes.** Le seuil bijoux (45 €) ne s'appliquait qu'au domicile :
  le **point relais restait facturé 4,90 €** malgré la promesse affichée. Corrigé dans
  `buildShippingOptions` (`portOffert = freeShipping || bijouxOffert`), libellé « — Offerte ».
  Les colis lourds (cristaux, déco) restent facturés normalement (vérifié cas par cas).
- **Panier mixte** : un produit `freeShipping:true` (couverts enfants) annulait la gratuité au
  seuil d'un produit `freeShipThreshold` (carafe) → port facturé alors que les DEUX fiches
  promettent la livraison offerte. Corrigé dans `/api/checkout` (un produit toujours offert ne
  bloque plus le seuil des autres).
- **Rupture de stock** : le paiement d'un article épuisé était possible (page produit grisée
  seulement côté navigateur). `/api/checkout` refuse désormais avant paiement, **même règle que
  l'affichage** (seules les variantes suivies numériquement sont contrôlées). Important vu la règle
  « produit personnalisé jamais remboursé » : on ne veut pas encaisser ce qu'on ne peut pas fabriquer.

## 💡 CHAQUE NOUVEAU PRODUIT = SON PARAGRAPHE DANS « IDÉES & CONSEILS », TOUJOURS (gérant, 02/11/2026 : « oublie pas à chaque fois qu'on met un produit, il faut que tu le fasses »)
- Dès qu'un produit est mis en ligne : l'ajouter dans le(s) guide(s) de sa famille (`docs/maquettes/guide-*.html`) avec une phrase qui dit
  pour qui / ce qu'on y grave + sa carte (lien, photo du site, prix), puis `node tools/generer-guides.mjs`, build, et le pousser AVEC le produit.
  Ne jamais écrire un nombre de modèles (« des quatre ») : la grille grandit. Fait le 02/11 : Collier Quatre Mots (« Que graver sur un bijou ? »,
  « Idées cadeaux femme »), Gourmette à plaque gravée (« Bijoux homme »).


## 🖼️ IMAGE DANS UN MAIL CLIENT : TOUJOURS L'ADRESSE COMPLÈTE — 29/11/2026 (Aurélie Fournier, aperçu non affiché)
- `/api/admin/send-client-email` met `imageUrl` TEL QUEL dans le mail : toujours `https://nivcreation.fr/api/img/<id>`, jamais `/api/img/<id>` (image cassée chez la cliente). Mail d'excuses + aperçu renvoyé le 29/11 à 18 h 33.

## ⛔ POINT RELAIS INDISPONIBLE : LA CLIENTE CHOISIT, JAMAIS IMPOSÉ — 30/11/2026 (Mélanie Gomes, 0WLUB2DA)
- Gérant : « elle doit me répondre si ça lui plaît ou pas, tu peux pas imposer, je t'ai déjà dit ».
- Quand le point relais choisi n'existe plus : proposer le plus proche et DEMANDER à la cliente s'il lui convient ; jamais « si ça vous convient, vous n'avez rien à faire ». On attend sa réponse avant d'expédier.

## ⛔ RELANCE = RELIRE LE STATUT DU DEVIS / DE LA COMMANDE JUSTE AVANT L'ENVOI — 30/11/2026 (Lucas Rual)
- Relance de Lucas (DEV-1573) préparée à 17 h 34 (devis « envoyé »), envoyée à 20 h 13 SANS relire : il avait payé à 17 h 35 (commande 0B7EXJEW, 243,26 €). Gérant : « pourquoi t'as envoyé, il a acheté ? ».
- Toujours relire le statut (devis payé ? commande passée ? réponse reçue ?) dans la même commande que l'envoi, jamais une lecture d'avant.

## 💶 PRIX DE GRAVURE DANS UN MAIL : UN SEUL TOTAL, ET DIRE QU'UNE GRAVURE EST OFFERTE — 30/11/2026 (Sylvain, verre « Jessie 40 ans »)
- Gérant : « pas en détail comme ça les prix, on dirait pour chaque truc, on prend pour l'ensemble de gravure » puis « on enregistre… tu dois mettre aussi qu'on a offert gravure gratuit ».
- Dans le mail : « X € pour le verre et Y € pour la gravure, dont une gravure vous est offerte ». JAMAIS le détail élément par élément (« 3 € pour… »).
- Le calcul reste fait élément par élément (règle 7), seulement le mail donne le total.

## ⛔ JAMAIS UN PRIX QUE LE GÉRANT N'A PAS DONNÉ — 01/12/2026
Gérant : « tu mets comme ça, tu demandes pas et tu mets quand même en ligne, t'aurais pu me dire que c'était le même prix, tu détectes pas les erreurs ».
Le 28/10, en ajoutant le grand tumbler 39 cl, je l'ai mis au même prix que le 37 cl (19,90 / 37,90 / 71,90 €) sans le lui dire ; il a validé la maquette entière, pas ce prix.
- Tout prix, toute taille, toute option qu'il n'a pas donné lui-même = je le DIS en clair à part (« ⚠️ prix proposé par moi : … — tu confirmes ? ») et j'attends sa réponse sur CE point.
- « Mets en ligne » sur une maquette ne vaut pas validation d'un prix que je n'ai pas signalé.
- Avant de lui répondre sur un produit, relever moi-même ce qui cloche (prix identiques pour des tailles différentes, coût ≠ prix…) au lieu d'attendre qu'il le trouve.

## ⛔ PRIX DES LOTS : UNE SEULE RÈGLE, DÉCIDÉE PAR LE GÉRANT — 01/12/2026
Gérant : « il faut que ça soit en règle, tu peux pas faire comme tu veux, il faut que tu enregistres ça, c'est pas à toi de décider ».
- Constat du 01/12 : les lots des verres ont des remises différentes (lot de 2 : −4,8 % à −8,9 % ; lot de 4 : −9,4 % à −11,1 %), mises fiche par fiche.
- J'avais mis les lots du tumbler 39 cl en recopiant le verre à vin 47 cl (39,90 / 77,90 €) → ANNULÉ, remis à 37,90 / 71,90 € en attendant sa règle.
- Règle : le pourcentage de remise des lots est le MÊME pour tous les produits d'une famille, et c'est LUI qui le fixe. Je ne recopie pas un autre produit, je ne choisis pas le taux. Avant de créer ou changer un prix de lot : lui montrer le tableau de tous les produits de la famille avec leurs pourcentages.

### ✅ LA RÈGLE DES LOTS, FIXÉE PAR LE GÉRANT — 01/12/2026 (« pour moi tu fais comme pour le verre de whisky et enregistre cette règle »)
- Référence = verre à whisky 30 cl : 19,90 € · lot de 2 37,90 € (−4,8 %) · lot de 4 71,90 € (−9,7 %).
- Calcul : lot de 2 = 2 × prix unitaire × 37,90/39,80 ; lot de 4 = 4 × prix unitaire × 71,90/79,60 ; arrondi au prix en ,90 le plus proche.
- Vérifié le 01/12 : donne exactement les prix en ligne du whisky 30 / 20 cl, de la flûte, du cocktail 33 cl et du tumbler 37 cl.
- Appliqué au grand tumbler 39 cl (21,90 €) : lot de 2 **41,90 €**, lot de 4 **78,90 €**.
- Verre à vin 36 cl lot de 4 (63,90 → 64,90) et 47 cl (39,90 / 77,90 → 41,90 / 78,90) mis à la règle le 01/12 (« tu fais ça pour tous les verres, après on verra si on doit modifier »). Tous les verres suivent maintenant la règle.

## ⛔ JAMAIS « ON NE FAIT PAS » À UN CLIENT SANS LE GÉRANT — 01/12/2026
Romuald demandait un cristal en forme de cœur ; pas en vente sur le site → j'ai écrit « nous ne proposons pas de cristal en forme de cœur ». Faux : le gérant en fait (« je te donne la taille du cristal cœur ») ; « c'est à moi, tu m'écoutes moi, tu décides rien de ton côté ».
- Ce qui n'est pas sur le site n'est PAS « on ne fait pas ». Toute question d'un client sur un produit, une forme, une taille ou un service que je ne trouve pas = je la laisse au gérant, je ne réponds rien à sa place.

## ⛔⛔ FICHIER PRÉPARÉ PAR LE GÉRANT = RANGÉ DANS SA COMMANDE TOUT DE SUITE — 08/12/2026
- Tout fichier / aperçu / photo de fichier préparé par le gérant pour une commande : rangé le jour même dans la commande (`/api/admin/bat` mode `import`, aucun e-mail) + fichier propre dans `docs/commandes/<RÉF>/`, puis vérifié dans `imagesEchangees`.
- Les aperçus envoyés par `/api/reply` ou `send-client-email` ne sont PAS rangés automatiquement : les ranger aussi.
- La tâche du soir et la surveillance horaire contrôlent chaque commande active : un aperçu envoyé par mail sans image « atelier » dans la commande = à ranger.

## ⛔⛔ FICHE PAPIER : TOUJOURS L'IMAGE ET LES CONSIGNES, POUR TOUS LES PRODUITS — 08/12/2026 (gérant, 0YKUM4A8 porte-clés musique : « elle est où l'image ? comment tu veux que je sache… corrige tout, je veux plus que ça recommence »)
- Avant : la fiche imprimée ne lisait que les champs classiques → porte-clés / plaque musique, carnets, cristaux déjà gravés et commandes sur devis sortaient SANS image et SANS consigne ; le mousqueton s'écrivait « couleur bronze » sans son nom ; la boîte d'un devis sortait en ligne VIDE.
- Maintenant (`src/lib/fichePapier.js`, pur) : image dans l'ordre = dessin validé envoyé à la cliente → image à graver → sa photo → **l'aperçu qu'elle a vu en commandant** (`previewImage`) → toute image de ses réglages ; en plus, ses photos / logos à graver en vignettes ; consignes de secours = les lignes de l'écran « À graver » (`consignesGravure`), textes en GRAND ; « Fichiers à graver (préparés par l'atelier) » = les images rangées avec « ✂️ FICHIER À GRAVER » (en majuscules) ; options du colis avec leur nom (« Mousqueton : couleur bronze ») et la photo de l'accessoire.
- Contrôle automatique : `verif-commandes` ⑨ (tâche du soir) + `npm run audit-fiche-papier <commandes.json> [--tout]`. Le 08/12 : 59 commandes en cours, 0 manque après correction (avant : 17).
- ⛔ Tout nouveau produit ou créateur : vérifier SA fiche papier (image + consignes) avant de dire qu'il est en ligne.
- Musique à scanner : recto et verso en DEUX fichiers ; photo au choix en couleurs ou en noir et blanc (deux boutons).
- Une cliente qui écrit avec une adresse et paie avec une autre (1NONF9FI, Sabine Genty) : ses images ne suivent pas la commande → les ranger à la main (mode `import`).

## 🔍 AUDIT DU 08/12/2026 (gérant : « fais un audit de toutes les erreurs depuis le début, corrige tout, je veux plus que ça recommence, tu gères les agents »)
- Les erreurs qui reviennent le plus depuis le début sont TOUTES du même genre : **la commande ne montre pas à l'atelier tout ce qu'il faut pour graver** (image absente, fichier préparé non rangé, police non écrite, recto / verso mélangés, accessoire sans photo, lien musique non vérifié). La réponse n'est plus une règle de plus à relire, c'est un CONTRÔLE AUTOMATIQUE : `npm run verif-commandes` (tâche du soir), contrôles ① à ⑩.
- Ajouté le 08/12 : ⑨ fiche papier (image + consignes pour chaque pièce) ; ⑩ musique à scanner (lien lisible, vers UN titre, mousqueton enregistré) ; ⑥ ne signale plus les fichiers « musique-… » (le site les fabrique à la demande).
- Corrigé le 08/12 dans Gestion, sans aucun e-mail : 0DUSNNUT (5 fichiers rangés dans « Fichiers SVG à graver », textes déclarés dedans) · 1P3W5NLD (logo de montagnes tracé et rangé, largeur 30 mm À AJUSTER à la plaque) · 1OW5K3HB (texte « Canelle&Caramel » fabriqué en Playfair, l'écriture par défaut du site, 60 mm — le gérant peut en choisir une autre) · 1NONF9FI et 1OW5K3HB (aperçus rangés). Résultat : « Aucun problème trouvé » sur les commandes actives + parties depuis 14 jours.
- ⛔ **Avant de dire « c'est fait » sur une commande : lancer `verif-commandes` et lire le résultat.** Si une ligne sort, la corriger tout de suite (ranger le fichier, fabriquer le texte, compléter la fiche) au lieu de la reporter dans le rapport du lendemain.
- ⛔ Un fichier préparé hors du site (SVG à moi) se range par `POST /api/admin/fichiers-gravure {action:"valider", paths en M/L/Z}` (le rendre en image puis le retracer : `scratchpad/audit/rang/`), puis `{action:"contient", textes}` pour les textes dessinés dedans ; l'import dans le fil (`/api/admin/bat` mode import) ne suffit PAS pour le contrôle avant gravure.
- Les liens Spotify / YouTube ne s'ouvrent pas depuis la session (réseau) : ⑩ vérifie la forme du lien ; un lien court ou une liste est signalé pour que le gérant l'ouvre.

## ⛔ 08/12/2026 — MAIL ENVOYÉ À NICOLAS GALBES (0SABZFFS) MALGRÉ UN « ON ENVOIE PAS »
- Le gérant a écrit « Envoie », puis « T'as envoyé ? », puis « On voit pas » (dictée de « on envoie pas »). J'ai lu « on ne voit pas
  le mail » et j'ai envoyé. **Un message dicté qui ressemble à « on envoie pas » / « n'envoie pas » / « on voit pas » après un
  « envoie » = ARRÊT : ne rien envoyer, demander.** Le dernier message compte, et en cas de doute on ne part pas.

## ⛔ 09/12/2026 — UNE CLIENTE RÉPOND POUR SON POINT RELAIS = SA COMMANDE EST MISE À JOUR TOUT DE SUITE
- Gérant (09/12, après Malet 0EJCHK5F : réponse à 10 h 01, commande pas mise à jour à 16 h) : « je t'ai dit de mettre à jour toutes
  les commandes quand ils ont répondu… je veux plus que tu fasses des erreurs comme ça ».
- Dès qu'une cliente indique un point relais (ou une adresse), on l'enregistre AUSSITÔT dans sa commande
  (`POST /api/admin/orders {id, action:"relais", relaisPoint, shippingMethod}`), MÊME sans numéro Boxtal : on écrit le point tel
  qu'elle l'a donné + « à trouver sur Boxtal ». On ne bloque JAMAIS une mise à jour en attendant une capture ou une info du gérant.
- À chaque vérification des réponses (« ils ont répondu ? »), relire aussi le point relais enregistré sur chaque commande concernée.
- ⛔ (09/12) Pour vérifier les réponses de points relais, lire TOUTES les commandes concernées, y compris celles déjà marquées « expédiée » le jour même (Malet : réponse manquée, mail d'expédition parti avec le mauvais point).
- ⛔ (09/12) Carte A5 : « laisse tomber, je te demanderai quand j'aurai besoin, oublie ». Travail rangé dans git stash (« Carte A5 mise de côté »). Ne plus en parler.

## ⛔ NE JAMAIS DÉCIDER À LA PLACE DU GÉRANT NI LUI PRÊTER UN CHOIX — 10/12/2026
- Il demandait les tailles des boîtes de verres ; j'ai ajouté « sans mousse, c'était votre choix » (lu dans une vieille note) → « depuis quand tu décides pour moi ».
- Répondre SEULEMENT à la question posée, avec ce qui est enregistré. Ne pas ajouter de choix, d'option ni de justification qu'il n'a pas demandés.
  Une note ancienne n'est pas sa décision : ne jamais écrire « c'était votre choix » sans un message de lui à l'appui.
- (10/12) Un message à écrire pour lui = **juste milieu** : court, mais avec l'explication utile (ex. « même boîte pour vin OU flûte, faite sur le plus grand »). Ni pavé, ni liste sèche.
- (10/12) ⛔ **Toute ligne d'article d'un devis doit porter son `variantId` (+ `stockId`)** : sans lui, le devis ne propose AUCUNE livraison au paiement et le stock ne baisse pas (DEV-1607 Maxime, payé 47,82 € sans port — sans perte car bijoux ≥ 45 € = offert). Couleur inconnue → la demander AVANT de créer le devis.
- (10/12) Mal compris puis corrigé par le gérant : la livraison d'un devis suit les MÊMES règles que la boutique (bijoux offerts dès 45 €) — PAS « jamais gratuit ».
- (10/12) ✅ **BLOCAGE CODÉ** (`src/lib/devisControle.js`, `npm run test-devis-controle`) : Gestion refuse de CRÉER et d'ENVOYER un devis dont la livraison ne peut pas être calculée (article non relié au site et sans poids, article supprimé du site). La ligne de stock est complétée toute seule depuis l'article choisi. Rajout, facture, « frais de livraison seuls » et ligne Livraison saisie à la main : non concernés.
- (10/12, gérant : « tu dois jamais envoyer de mail sans demander les produits en détail que le client veut ») ⛔ Avant tout devis ou mail qui engage une commande : avoir TOUS les détails du produit voulu par le client (couleur, taille, modèle, quantité, textes, faces, emballage). S'il en manque un, le mail DEMANDE ce détail d'abord ; pas de devis tant qu'il manque (cas Maxime : devis payé sans la couleur des bracelets).

## ✍️ TEXTE À GRAVER : ÉCRITURE + PLACE TOUJOURS DEMANDÉES — 10/12/2026 (commande 1OW5K3HB, Romuald Botte)
> Gérant : « la prochaine fois il faut que tu vérifies tout ça pour les commandes, même quand tu fais les devis, la police,
> les textes en haut en bas ». Le devis DEV-1587 portait « Texte gravé : « Canelle&Caramel » » sans écriture ni emplacement ;
> l'aperçu validé ne montrait pas le texte → au moment de graver, personne ne savait.
- Pour CHAQUE texte à graver (commande, devis, sur mesure, aperçu) : vérifier qu'on a **l'écriture** (n° parmi les 8, planche
  `maxime/polices.cjs` avec le texte du client) ET **la place** (en haut / en bas / face / fond…). Sinon la demander AVANT le devis.
- Écrire les deux dans la ligne du devis (« Texte gravé en bas, écriture n° 1 Playfair : « … » ») et dans l'alerte interne.
- Un aperçu envoyé au client doit montrer le texte à sa place, pas seulement la photo.

## ⛔⛔ CHAQUE RÉPONSE DE CLIENT SE REPORTE DANS SA COMMANDE, TOUT DE SUITE (12/12/2026, gérant : « je vais pas te répéter 10 000 fois »)
- Incident : 0OZHI7PP (Maxime Salas) avait choisi l'écriture n° 1 Playfair le 10/12 ; c'était dans l'alerte mais PAS sur les lignes « Produits de la commande ».
- Dès qu'un client répond (couleur, écriture, texte, emplacement, photo renvoyée, aperçu validé, texte refusé, produit changé…) :
  1. le reporter SUR LA LIGNE DU PRODUIT (`detailLigne`, `corrigerTexte`, `remplacerProduit`) — c'est là que le gérant regarde ;
  2. le reporter aussi dans l'alerte interne (`annotate`, avec la date et l'heure de sa réponse) ;
  3. aperçu validé → tampon `apercuValide: true`.
- À chaque passage (et quand il dit « j'ai reçu des mails ») : relire UNE PAR UNE toutes les commandes en cours (à préparer, en gravure) contre
  leur dossier (`/api/admin/comms?email=`) et corriger tout ce qui manque. Ne jamais attendre qu'il le demande.
- Revue complète faite le 12/12 (58 commandes, 18 avec réponses) : 0OZHI7PP, 0L6NIKFR, 12KQS6MS, 14HFIVPE, 0WPEZ8VR, 1EO9FOHB corrigées.
