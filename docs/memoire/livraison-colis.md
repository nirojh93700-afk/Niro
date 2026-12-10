# Livraison, Boxtal, étiquettes, suivi des colis

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

## ⚠️ POINT RELAIS CHOISI PAR LE CLIENT ABSENT DE LA PAGE BOXTAL DU GÉRANT — 3e FOIS LE 04/12/2026
- 05WMONLB (Cynthia, 16/11, n° 19964), 1XIZ5BKM (Floret, 04/12, Locker Bellafleur n° 27422), 0IN7ASUF (Gaspard Speed,
  04/12, Carrefour Express Lapeyrouse-Fossat n° 91154).
- Vérifié le 04/12 : l'API Boxtal du site (`parcel-point-by-shipping-offer`, offre `MONR-CpourToi`, type ARRIVAL) donne
  bien 27422 et 91154 (91154 en 1er pour 31180). La page « Choisir le point » du site Boxtal du gérant (capture 04/12)
  montre une AUTRE liste (commence par Locker Leclerc Rouffiac n° 34418, rien à Lapeyrouse) → autre offre Mondial Relay
  ou colis trop gros pour ces points. Demandé au gérant : capture du haut de la page Boxtal (offre, poids, dimensions).
  À faire ensuite : ne proposer au paiement que les points sélectionnables dans Boxtal (même offre / même taille).

## 📮 COLIS LA POSTE SANS ADRESSE DE RETOUR — 18/11/2026 (0FUPET23, Halid Ibouroi, Collier Enveloppe ; gérant : « je mets pas mon adresse pour le retour »)
- Le gérant n'écrit PAS d'expéditeur sur ses lettres suivies. Une lettre non distribuable sans expéditeur part au centre La Poste de Libourne (gardée 3 mois) :
  il faut une réclamation au 3631 (pro 3634) avec le n° de suivi pour la récupérer. ⛔ Ne plus écrire à une cliente que son colis « revient à l'atelier »
  sans l'avoir vérifié (écrit par erreur le 17/11 dans les mails de 0FUPET23).
- 0FUPET23 : lettre suivie 87001511362839S, adresse « Rue des Cédrats, 13014 Marseille » sans numéro. Le gérant doit appeler le 3631. Nouvel envoi proposé à la
  cliente : point relais Locker CC Le Merlan, 4,90 € (devis https://nivcreation.fr/document/cHoZSbQzr6biC7uGTShz). Si le collier n'est pas retrouvé : le regraver.
- Conseillé (pas décidé) : l'adresse de domiciliation 6 rue d'Armaillé 75017 Paris comme expéditeur (option déjà dans la page Étiquettes).

## 📍 N° DU POINT RELAIS DANS CHAQUE COMMANDE — 16/11/2026 (05WMONLB, Cynthia Belkacem : point introuvable dans la liste Boxtal)
- Locker 24/7 U Express Aytré = Mondial Relay n° 19964 (absent de la liste de Boxtal, raison inconnue). Mail envoyé à Cynthia le 16/11 à 16 h 07 :
  point le plus proche proposé (Locker Literie Gamblin Aytré) ; à sa réponse, mettre à jour le point de la commande.
- `/api/checkout` écrit « — n° <code> » à la fin de `relaisPoint` ; Gestion (`BoxtalCopie` › `NumeroRelais`) affiche le n° (anciennes commandes :
  retrouvé par `/api/relais?zip=&city=&carrier=`, la ville est OBLIGATOIRE).

## 🚚 INTÉGRATION BOXTAL (point relais / transporteurs) — CONNEXION RÉSOLUE (03/07/2026)
> API v3 Boxtal. La connexion fonctionne : ne PAS repartir de zéro.
- **Auth = OAuth client_credentials en Basic Auth** sur `POST https://api.boxtal.com/iam/account-app/token` (test : `api.boxtal.build`). Renvoie `{accessToken}` (JWT, ~1h).
- **PIÈGE qui a coûté cher** : le login/mot de passe de l'auth = la **« clé d'accès »** + la **« clé secrète »** de l'app (PAS l'`app-…` ID !). Sur developer.boxtal.com → l'app a 3 valeurs : *ID application* (`app-…`, inutile pour l'auth), *clé d'accès* (login), *clé secrète* (password). Basic = base64(cléAccès:cléSecrète).
- **Clés stockées** dans `settings.boxtal` : `appId` = clé d'accès, `appSecret` = clé secrète (voir `getBoxtalCreds()`/`updateBoxtal()` dans `stock.js`). Saisies dans **Gestion → Réglages** (composant `BoxtalKeys`). Activation + prix dans **Gestion → Livraison** (`ShippingAdmin`).
- **Appels API** : `Authorization: Bearer <accessToken>`. Endpoints v3 utiles : `GET /shipping/v3.1/content-category` · `GET /shipping/v3.2/parcel-point-by-network` (carte points relais) · `POST /shipping/v3.1/shipping-order` (créer expédition) · `GET /shipping/v3.1/shipping-order/{id}/shipping-document` (étiquette PDF) · `GET .../tracking`.
- **Outil de diag** : `/api/admin/boxtal-test` (admin) pour tester la connexion.
- **Reste à construire** : lib client Boxtal (token caché + cotation par poids + points relais), sélecteur transporteur/point relais sur la page panier (Stripe hébergé ne peut pas afficher de carte → choix AVANT paiement), création expédition au webhook, bouton « imprimer l'étiquette » sur la page commande admin. Règle prix : max(4,90 €, coût réel Boxtal + petite marge).

### Boxtal — découvertes du 04/07/2026 (à réutiliser)
- **2 apps** : une **API v1** (pour les PRIX/devis) + une **API v3** (relais/commande/étiquette). Chacune a *clé d'accès* + *clé secrète* (l'App ID `app-…` n'est PAS l'auth). Les DEUX s'authentifient sur `/iam/account-app/token`.
- ⚠️ **v3 ne fait PAS de devis/prix** (dit noir sur blanc dans leur doc : « pas possible en v3, évolution future → utiliser l'API v1 »). Donc **prix auto par poids = API v1** (endpoint pas encore trouvé : `envoimoinscher.com/api/v1/cotation` → 405, `api.boxtal.com/api/v1/…` → 403 WAF ; à creuser via la doc v1).
- ⚠️ **Créer une commande exige que le compte Boxtal ait le « paiement différé par prélèvement » activé** (sinon impossible). Créer une vraie commande en prod = **facturé** → tester en env test `api.boxtal.build` avec un compte de test.
- **Codes d'offres** (POST shipping-order, champ `shippingOfferCode`) : Mondial Relay point relais = `MONR-CpourToi` · Mondial domicile = `MONR-DomicileFrance` · Colissimo point retrait = `POFR-ColissimoPickupStation` · Colissimo domicile = `POFR-ColissimoAccess`/`POFR-ColissimoExpert` · Colis Privé relais = `COPR-CoprRelaisRelaisNat` · Chrono Shop2Shop = `CHRP-ChronoShoptoShop` · Relais Colis = `SOGP-RelaisColis` · UPS relais = `UPSE-StandardAccessPoint`.
- **Structure `POST /shipping/v3.1/shipping-order`** (reconstituée par les erreurs 422) : `{ shippingOfferCode, shipment: { fromAddress, toAddress, returnAddress, packages[] } }`. Chaque *address* = `{ type, contact, location }`. Chaque *package* = `{ length, width, height, weight (>0), value }`. Reste à trouver les sous-champs exacts de contact/location/type/value (itérer sur les 400/422). Étiquette = via webhook `DOCUMENT_CREATED` ou `GET /shipping-order/{id}/shipping-document`.
- **Points relais (marche)** : `GET /shipping/v3.2/parcel-point-by-shipping-offer?shippingOfferCode=MONR-CpourToi&type=ARRIVAL&countryIsoCode=FR&zipCode=…&city=…` (ou `parcel-point-by-network` avec `searchNetworks`).

### ÉTAT ACTUEL & REPRISE (décision de la gérante, 04/07)
- **OPTION B active** (choix de la gérante) : au paiement, option « Livraison en point relais — 4,90 € » (fixe, réglable dans Gestion → Livraison). La gérante crée/imprime l'étiquette **elle-même sur boxtal.com** (paiement carte/PayPal). **Rien d'autre à faire, ça marche.**
- **OPTION A « tout depuis mon site » = à construire PLUS TARD** (quand elle aura du volume). Checklist de reprise :
  1. **Elle** : activer sur Boxtal le **« paiement différé par prélèvement »** (Moyen de paiement → mandat SEPA, IBAN+BIC). Sans ça, création d'étiquette impossible.
  2. **Moi** : lib `src/lib/boxtal.js` (token caché via `/iam/account-app/token` en Basic base64(cléAccès:cléSecrète), clés dans `settings.boxtal` via `getBoxtalCreds()`).
  3. **Moi** : sur la **page panier**, sélecteur de point relais (carte) via `parcel-point-by-shipping-offer` (Stripe hébergé ne peut pas → choisir AVANT Stripe), stocker le point relais choisi sur la commande.
  4. **Moi** : bouton **« Imprimer l'étiquette »** sur la fiche commande admin → `POST /shipping/v3.1/shipping-order` (structure ci-dessus, finir de découvrir contact/location/type/value via les erreurs 422/400) → étiquette via webhook `DOCUMENT_CREATED` (souscription) ou `GET /shipping-order/{id}/shipping-document`.
  5. **Tester en env test** `api.boxtal.build` (compte test) pour ne pas créer de vraies étiquettes facturées.
  - **Prix auto par poids (v1)** = OPTIONNEL (la gérante est OK avec le prix fixe). L'app v1 existe (clés sur son compte Boxtal) mais l'endpoint cotation v1 reste à trouver ; non nécessaire pour l'Option A.


### 🗑️ FICHIERS VIDÉO SUPPRIMÉS 2 JOURS APRÈS L'ENVOI, LE REGISTRE GARDÉ (gérant, 05/11/2026 : « tu peux supprimer les vidéos deux jours plus tard… tu le gardes en mémoire avec toutes les vidéos… ça prend énormément d'espace »)
- Une vidéo livrée reste dans `docs/videos/` 2 jours, puis ses fichiers `.mp4` sont SUPPRIMÉS. Le registre `docs/videos/REGISTRE-VIDEOS.md`
  (produits, description, hashtags, durée, script) est GARDÉ pour toujours : une vidéo redemandée se refait avec son script `tools/video/…`.
- Les vidéos ne se commitent plus (`docs/videos/*.mp4` exclu). Au début de chaque session et à chaque nouvelle vidéo : supprimer les fichiers
  vidéo de plus de 2 jours (date dans le registre). ⛔ Ne JAMAIS toucher `public/produits/cristal-video-*.mp4` : le site s'en sert.
- 05/11 : vidéos 14 à 46 supprimées (127 Mo dans le dépôt) ; la 47 est à supprimer le 07/11.

### ⛔ VIDÉO — UNIQUEMENT DES PRODUITS DÉJÀ GRAVÉS (règle ferme du gérant, 22/09/2026)
> « Refais la vidéo avec des produits déjà gravés, je t'ai déjà dit mais mets en mémoire,
> avant de faire un truc fais-le correctement. » Il l'avait déjà dit en conversation et
> ça n'avait JAMAIS été écrit ici — d'où la répétition. C'est écrit maintenant.
- **Toute photo d'une vidéo doit montrer la GRAVURE.** Jamais un produit vierge : on vend la
  personnalisation, un verre nu ne montre rien et ne donne envie de rien.
- 🔴 **LE NOM DE FICHIER MENT — TOUJOURS OUVRIR L'IMAGE.** Pièges avérés dans
  `public/produits/` : **`verre_vin_grave.jpg`** et **`verre_a_whisky_grave_ambiance.jpg`**
  portent « grave » dans leur nom mais sont des **verres VIERGES**. Idem
  `collier-double-coeur-1.jpg` (cœur lisse). Les trois étaient dans la 1re vidéo du 22/09.
- **Méthode obligatoire avant de monter** : fabriquer une **planche contact** des candidates
  (vignettes + nom de fichier, script jetable avec Pillow) et **la regarder**. 5 minutes, et
  c'est la seule façon de ne pas se tromper.
- **Photos GRAVÉES repérées le 22/09 (réutilisables telles quelles)** :
  · carafe — `carafe_gravee.jpg`, `carafe_whiskey_1892.jpg`
  · verre à whisky — `verre_a_whisky_exemple_face.jpg` (photo gravée + MEILLEUR PAPA),
    `verre_a_whisky_exemple_fond.jpg` (gravé au fond), `verre_whisky_papa_monde_moustache.jpg`,
    `verre_whisky_papa_monde_banniere.jpg`, `verre_a_whisky_logo_bourbon.webp`, `verre_a_whisky_card.jpg`
  · verre à vin — `verre_vin_exemple_dale.jpg` (monogramme D DALE), `verre_vin_geniet.jpg`
  · bijoux — `collier-coeur-grave-1.jpg`, `collier-3coeurs-1.jpg`, `collier-coeur-plaques-1à 4.jpg`,
    `collier-double-coeur-3/4/6.jpg`, `bracelet-cordon-plaque-4.jpg`, `bracelet-homme-plaque-1à 5.jpg`
- ⚠️ **AUCUNE photo de flûte à champagne gravée n'existe** (`flute_ambiance/set/vierge` sont
  toutes vierges). Tant qu'il n'en fournit pas une, **la flûte ne peut pas figurer dans une vidéo**.
- **Scripts** : `tools/video/pub_graves_silencieuse.py` (10 produits gravés, sans son) et
  `pub_verres_bijoux_silencieuse.py`. Le titre s'ajuste tout seul à la largeur (4 noms sur 9
  débordaient à 74 px). Photos lues en **local** dans `public/produits/` quand le site est
  injoignable.

## 🏷️ ÉTIQUETTES D'ADRESSE LA POSTE — ✅ EN LIGNE LE 13/10/2026 (« pour une fois t'as bien fait, tu peux pousser »)
> Gérant : « quand j'envoie par La Poste, j'ai pas envie d'écrire l'adresse, je veux l'imprimer… planches A4 de 20 étiquettes
> 45 × 45 mm (4 × 5), marges haut 26, bas 26, gauche 7, droite 8 mm… je dois pouvoir choisir où imprimer si je réutilise la
> feuille ». Maquette https://claude.ai/artifact/9K8iyXdh5NZPTi4xMdwmyZ validée.
- **Page** Gestion → Commandes → **Étiquettes d'adresse** (`/gestion/etiquettes`) + bouton **« 🏷️ Étiquette »** sur chaque
  commande (fiche complète et file de production, `?id=` pré-coche la commande). ① commandes à expédier (cochables ; point
  relais / express Chronopost / retrait grisés : étiquette Boxtal ou rien) · ② expéditeur : en bas de l'étiquette / sur une
  étiquette à part / aucun, adresse modifiable (défaut « Niv Création, 6 rue d'Armaillé, 75017 PARIS ») · ③ la feuille à
  l'échelle : toucher une case = déjà utilisée ; les étiquettes vont sur les cases libres suivantes ; « Feuille neuve »,
  « Décaler d'une case ». La feuille, le mode et l'expéditeur sont retenus SUR CET ORDINATEUR (localStorage `niv-etiquettes`).
- **Impression — CORRIGÉE LE 14/10/2026** (gérant, captures iPhone : « j'imprime comment là ? … y a même pas de bouton
  de retour ») : la 1re version ouvrait une NOUVELLE FENÊTRE ; sur son iPhone (site posé sur l'écran d'accueil) elle
  n'avait ni retour ni impression → il restait bloqué. ⛔ **Plus jamais de `window.open` pour imprimer dans l'admin.**
  · **iPhone / iPad** : `feuillePdf(jsPDF, places, exp)` fabrique un PDF A4 aux mêmes millimètres (préparé D'AVANCE
    dès que la feuille change, car `navigator.share` doit partir dans le geste du doigt) → menu Partager → Imprimer.
  · **Ordinateur** : la feuille (`feuilleHtml`, `@page` marge 0) est écrite dans un CADRE CACHÉ de la page puis
    imprimée ; bouton « Enregistrer le PDF » en plus.
  · Bouton « ‹ Retour aux commandes » en haut de la page et dans le bandeau « Les étiquettes sont bien sorties ? ».
  · PDF : Helvetica (caractères d'Europe de l'Ouest ; « Ł » → « L », `textePdf`), coupure après les traits d'union.
  · **Logo en petit (14/10/2026, « sur les tickets, tu peux mettre le logo en petit »)** : en bas à droite de chaque
    étiquette (cadre 12 × 6,7 mm, à côté de l'expéditeur ou du n° de commande). C'est le fichier d'ORIGINE du site
    (`IMG_6758.jpg`), servi tel quel par `/api/logo` (même adresse que le site, sinon le navigateur ne peut pas le mettre
    dans le PDF) — aucune copie, aucune retouche. S'il ne charge pas, l'étiquette sort sans logo.
  · **N° de commande retiré par défaut (14/10/2026, « une case sans le numéro de commande, que l'adresse et avec le
    logo », le n° seulement « quand j'ai besoin »)** : case à cocher « Ajouter le numéro de commande » (section 2,
    retenue sur l'appareil, `travaux(orders, mode, avecRef)`). Décochée = adresse + logo (+ l'expéditeur si choisi).
  · Vérifié : test 29/29 + navigateur iPhone 13 et 1440 px (partage d'un PDF dans le geste, cadre caché, aucune
    nouvelle page, 0 erreur). À conseiller : taille réelle 100 %, essai sur papier blanc contre la planche.
- **Fichiers** : `src/lib/etiquettes.js` (pur : `FEUILLE`, `positions`, `modeEnvoi`, `adresseEtiquette` — nom via
  `nomLivraison`, CP + VILLE en majuscules, pays hors France —, `travaux`, `placer`, `feuilleHtml`) ·
  `src/app/gestion/etiquettes/page.jsx` · NAV `AdminShell` · CSS `.etq-*` fin de `globals.css`.
- `npm run test-etiquettes` : 23 vérifications dont le rendu Chromium réel (20 étiquettes = 1 page, case 20 à 157 / 226 mm,
  45 mm, aucune adresse qui déborde).

## 🏷️ ÉTIQUETTES — 4 STYLES AU CHOIX (14/10/2026, « garde tout ce que tu m'as fait dans cette maquette… je changerai
## quand j'ai envie… tu gardes l'autre version actuelle aussi »)
- Maquette https://claude.ai/artifact/Djpa5zALNmWwYzpum1YQE1 intégrée dans `/gestion/etiquettes`, encadré « ✦ Le style de
  l'étiquette » : **Simple** (la version d'avant, inchangée) · **Écrin** (double filet doré, losange + logo centré en bas) ·
  **Bandeau** (pied crème : logo + « Gravé pour vous dans notre atelier » + NIVCREATION.FR) · **Sobre** (coin doré,
  « Merci pour votre commande », logo à droite). Choix retenu sur l'appareil (`niv-etiquettes.modele`).
- Adresse toujours en noir, CP + VILLE gras majuscules ; or seulement autour ; logo d'origine en bas.
- Code : `MODELES` / `modeleValide` / `contenuStyle` / `cssModeles()` (un seul CSS, unité `--u` = `var(--mm)` à l'écran,
  1mm à l'impression) / `resserrerEtiquettes` (adresse longue : le texte se resserre, recopié dans la feuille imprimée) /
  `dessinerStyle` (PDF iPhone, mêmes mesures) dans `src/lib/etiquettes.js`. `npm run test-etiquettes` : 53 vérifs.

## 🏷️ ÉTIQUETTES : ADRESSE TROP PETITE À L'IMPRESSION — 17/10/2026 (préparé, en attente de son « pousse »)
> Gérant : « quand j'imprime les adresses la taille est trop petite, t'as respecté la taille que je t'ai donnée ? »
- La planche était juste (45 × 45 mm, 4 × 5, marges 26/26/7/8, 5 mm entre les cases) : c'est le TEXTE qui était trop petit (8 à 10 pt).
- `AGRANDI = 1.4` dans `src/lib/etiquettes.js` : nom, lignes et CP + VILLE 1,4 fois plus grands dans les 4 styles, sur la feuille
  imprimée (ordinateur), le PDF (iPhone) et l'aperçu (`globals.css .etq-cell` / `.etq-modele .vue`). Une adresse trop longue se
  resserre toute seule (plancher 0,36 au lieu de 0,5) ; le style Simple se resserre aussi maintenant (avant, une adresse longue
  était COUPÉE en bas). Les mentions décoratives (DESTINATAIRE, « Gravé pour vous… », « Merci… ») gardent leur taille (`T0`).
- Avant / après : `docs/maquettes/etiquettes-taille-avant-apres.png`. Rappel à lui donner : imprimer à 100 % (« taille réelle »), jamais « ajuster à la page ».

## 🏷️ ÉTIQUETTES : FORMAT « TIMBRE POSTAL » 24 PAR FEUILLE — ✅ EN LIGNE LE 10/12/2026 (« Oui fais-le et mets en ligne »)
- Gestion → Étiquettes d'adresse → « Le format de la feuille » : **Étiquettes actuelles (20 par feuille, 4,5 × 4,5 cm)** = format d'avant, INCHANGÉ (défaut, sortie identique octet pour octet) · **Format timbre postal (24 par feuille, 6,3 × 3,4 cm)** = 3 × 8, étiquettes 63,5 × 33,9 mm (Avery L7159 / La Poste « Mon timbre en ligne »), marges haut/bas 12,9 · gauche 7,2 · droite 7,3 mm, 2,5 mm entre colonnes, 0 entre lignes (valeurs Word L7159, non confirmées par une source officielle : essai sur papier blanc).
- Code : `FORMATS` / `choisirFormat` / `formatValide` / `logoDuFormat` dans `src/lib/etiquettes.js` (FEUILLE et NB_CASES suivent le format) ; le format timbre n'a PAS de logo (pas la place) ; les 4 styles, l'aperçu, la feuille imprimée et le PDF iPhone suivent le format. Choix + cases déjà utilisées gardés PAR FORMAT sur l'appareil (`niv-etiquettes` : `format`, `usedPar`, `used` = format actuel).
- `npm run test-etiquettes` : 82 vérifications (rendu Chromium réel des 2 formats, 1 page A4, aucune adresse qui déborde). Quand il aura ses planches habituelles : il repasse sur « Étiquettes actuelles ».

## 📮 SUIVI DES COLIS LA POSTE DANS GESTION — 14/10/2026 (« je veux suivre aussi les colis que j'envoie à La Poste… un lien comme pour Boxtal »)
- `src/lib/suiviColis.js` (`lienSuivi(numero)`, `estNumeroLaPoste`) : un numéro La Poste (13 caractères « chiffre + lettre +
  11 chiffres » = lettre suivie / Colissimo, ou format international « 2 lettres + 9 chiffres + 2 lettres » = Chronopost,
  international) ouvre `laposte.fr/outils/suivre-vos-envois?code=<n°>` ; tout autre numéro garde le lien Boxtal d'avant.
- Branché : fiche commande (`/gestion`, « suivre sur La Poste / Boxtal »), file de production (la pastille 📦 du numéro devient
  un lien), CRM (« 📍 Suivi La Poste / Boxtal »). Le n° se saisit comme avant (« Expédier » → numéro de suivi).
- **Corrigé le même jour** (capture 0ZH3LP9M : « suivre sur Boxtal » sur un n° La Poste `87001500427259Z`) : format
  « 14 chiffres + 1 lettre » reconnu La Poste ; et tout numéro NON reconnu affiche Boxtal **+ un lien La Poste à côté**.
- `npm run test-suivi` (10 vérifs). L'e-mail « expédiée » de la cliente garde son lien parcelsapp (inchangé).
- ✅ **MONDIAL RELAY RECONNU — EN LIGNE LE 26/10/2026 (commande 15HSMV8X, Edwige Calaltayut : « le numéro de suivi ne m'indique rien »,
  et Gestion affichait « suivre sur La Poste » pour un colis en point relais ; gérant : « corrige-moi tout, je veux plus d'erreurs comme ça »)** :
  un numéro de **8 chiffres** (étiquette Boxtal Mondial Relay, ex. 74550444), ou 10–12 chiffres sur une commande « Mondial Relay », ouvre
  `mondialrelay.fr/suivi-de-colis/?numeroExpedition=<n°>&codePostal=<CP de la cliente>` (CP lu dans `shippingAddress`, sinon dans le libellé
  du point relais). `lienSuivi(numero, order)` prend maintenant LA COMMANDE (les 3 écrans de Gestion la passent) ; `lienSuiviClient(numero, order)`
  = le lien pour la cliente (La Poste / Mondial Relay, sinon parcelsapp, jamais Boxtal) → e-mail « expédiée » (`shippedEmail`, bouton
  « Suivre mon colis (Mondial Relay) » + ligne « Point de retrait : … ») et espace client. Un numéro vraiment inconnu garde Boxtal + La Poste
  à côté. ⛔ Tout nouvel endroit qui affiche un suivi passe par `lienSuivi` / `lienSuiviClient` AVEC la commande. `test-suivi` : 25 vérifs.
  Le lien Mondial Relay n'a pas pu être ouvert d'ici (site bloqué par le réseau) : format pris sur leur page de suivi publique.

## 📦📦 PLUSIEURS NUMÉROS DE SUIVI POUR UNE COMMANDE — 07/11/2026 (gérant : « 2 ou 3 cartons… je pourrai pas mettre les deux numéros de suivi ») — ✅ EN LIGNE LE 07/11/2026 (« Mets en ligne », e836cb16)
- Formulaire d'expédition (`FormExpedition`, file de production ET fiche commande) : un champ par colis + « + Ajouter un autre colis » + ✕,
  transporteur reconnu par colis. Ancienne fiche (`/gestion`) : numéros séparés par une virgule dans la fenêtre.
- Rangé dans le MÊME champ `tracking` (« n1, n2 ») : rien à migrer. Lecture / écriture UNIQUEMENT par `numerosSuivi` / `joindreSuivis`
  (`suiviColis.js`). Affichés un par un : carte (`LiensSuivi`), fiche commande, ancienne fiche, CRM, fiche papier, espace client
  (« Suivre le colis 1 / 2 »), e-mail « expédiée » (« expédiée en 2 colis » + un bouton par colis), contexte de l'agent. `npm run test-suivi` (34).

## 🚚 LIVRAISON OFFERTE COMPTÉE APRÈS LE CODE PROMO — 28/10/2026 (préparé en local, en attente de son « pousse »)
- Gérant : « il faut qu'elle atteigne 45 € sans les −10 % », pour TOUS les codes promo (bienvenue, parrainage, ambassadeur,
  gravure offerte, cumul). Les seuils (45 € bijoux, 60 € verres / carafe, 45 € couverts) se comparent au montant APRÈS la remise.
  Carte cadeau et cagnotte NON comptées (argent déjà payé / pas un code). Les produits « toujours offerts » restent offerts.
- `remisePourPort(sousTotal, codes)` (`src/lib/cumulCodes.js`) · `optionsPort(e, { remise })` (`panierPort.js`) · `/api/checkout`
  (`remisePort`) · barre du panier (`FreeShippingBar remise=`). Ex. : bijou 45 € + −10 % = 40,50 € → livraison 4,90 € ;
  50 € + −10 % = 45 € → offerte. Verres lot 63,90 € + −10 % = 57,51 € → livraison payante.
