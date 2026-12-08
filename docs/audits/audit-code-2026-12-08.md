# Audit du code, ligne par ligne — 08/12/2026

Demande du gérant : « vérifie tous les problèmes sur mon site, audit complet, ligne par ligne, admin et site ».
Cinq relectures du code (paiement, sécurité des routes publiques, API de Gestion, fiches produit / panier, écrans atelier),
plus l'outil `audit-complet` (166 pages en ligne), les 50 jeux de tests, la surveillance du catalogue (113 produits, 0 défaut),
`verif-commandes` (0 défaut) et la revue des écrans de Gestion au navigateur.

État de chaque point : ✅ corrigé le 08/12 (voir le commit) · 🔧 à corriger · ❓ décision du gérant · 👁 à surveiller.
« Vérifié » = relu par moi dans le code après le relecteur.

## A. Ce que la cliente remplit et paie

| # | Problème | Où | État |
|---|---|---|---|
| A1 | Deux articles de même taille avec deux PHOTOS (ou socle, police, modèle) différents fusionnent en une ligne × 2 : la 2e photo et ses réglages sont perdus. Cristal, puzzle photo, porte-clés cristal, veilleuse, bijou (même texte, autre police). Vérifié. | `CartContext.jsx:50` | ✅ |
| A2 | Champ payant caché qui reste facturé et gravé (porte-clés cuir, pièce laiton : « Texte au dos » après retour de « photo » à « texte »). Vérifié. | `ProductDetail.jsx:464` | ✅ |
| A3 | Verre whisky / cocktail : texte ou photo du FOND gardés après retour sur « Face » → +3 € et gravure affichée à l'atelier. Vérifié. | `ParcoursGuide.jsx:235` | ✅ |
| A4 | Lot « chacun différent » puis « Les N identiques » : ce qui a été saisi pour le verre 1 est effacé. | `ProductDetail.jsx:644-660` | 🔧 |
| A5 | Lot « chacun différent » : seul le verre affiché est contrôlé ; un verre 2 « photo » sans photo part « à préciser », compté vierge. | `ProductDetail.jsx:482,625` | 🔧 |
| A6 | Verre Fête des pères : modèle + lettre fleurie enregistrés ensemble (dernière fiche en `personaTabs`). | `products.js:3663` | 🔧 |
| A7 | Photo : « ✓ Photo reçue » affiché alors que l'envoi a échoué ; ajout au panier possible pendant l'envoi. | `PhotoUpload.jsx:124-142` | 🔧 |
| A8 | Lot en mode photo : le cadre d'envoi montre la photo d'un autre verre ; « Changer de photo » efface la mauvaise. | `PhotoUpload.jsx:63`, `ParcoursGuide.jsx:418` | 🔧 |
| A9 | Marque-pages / carnet : taper « 80 » laisse le dessin n° 8 choisi et facturé (+4 €). | `MarquePagesFiche.jsx:212` | 🔧 |
| A10 | Marque-pages : repasser de plusieurs à 1 perd les gravures composées. | `MarquePagesFiche.jsx:398` | 🔧 |
| A11 | Gobelet (masqué) : seul le 1er élément est contrôlé (texte vide facturé +3 €). | `gobeletParcours.js:166` | 🔧 |
| A12 | Espace client : commande annulée / remboursée affichée « en préparation ». | `espace/page.jsx:63` | ✅ |
| A13 | Ronds de serviette : 600 caractères pour 50 prénoms, ET la liste est coupée à 400 caractères au paiement. Vérifié. | `products.js:607`, `checkout/route.js:40` | ✅ (coupe) |
| A14 | Carte des points relais vide après une recherche sans résultat. | `RelaisPicker.jsx:102` | 🔧 |
| A15 | Cristaux déjà gravés : pas de contrôle de stock sur la page, « dès 39,90 € » écrit en dur. | `CristauxGraves.jsx:188,312` | 🔧 |
| A16 | Le panier garde le prix du jour de l'ajout : total différent de la page Stripe après un changement de prix. | `CartContext.jsx:16`, `panier/page.jsx:264` | 🔧 |

## B. Paiement, port, codes

| # | Problème | Où | État |
|---|---|---|---|
| B1 | Commande payée jamais enregistrée si une erreur survient entre la réservation et l'enregistrement (e-mail Resend en panne…) : Stripe reçoit 200, pas de commande dans Gestion. Vérifié dans le code ; aucun cas trouvé dans les 203 commandes. | `webhooks/stripe/route.js:305→851→957` | ✅ (filet de secours) |
| B2 | Carte cadeau, cagnotte, code à usage unique utilisables deux fois avec deux paiements ouverts en même temps. | `checkout/route.js:567-674` | 🔧 |
| B3 | Achat d'une carte cadeau : si la création du code échoue, paiement encaissé sans code ni alerte ; « envoyée » annoncé même si le mail n'est pas parti. | `webhooks/stripe/route.js:236-296` | 🔧 |
| B4 | Express Chronopost MOINS cher que le domicile dès 3 verres (14,90 € contre 16,90 €). | `shipping.js:24,185,304` | ❓ |
| B5 | Un « Lot de 4 » compte pour 1 verre dans le port (11,90 € au lieu de 16,90 €). | `panierPort.js:60` | ❓ |
| B6 | Commande de plus de 10 lignes : les lignes suivantes manquent (Stripe n'en rend que 10). | `webhooks/stripe/route.js:374` | 🔧 |
| B7 | Panier repris par le lien de relance : la fiche atelier est perdue. | `checkout/route.js:729`, `webhooks:481` | 🔧 |
| B8 | Le prix se calcule sur `fields`, l'atelier lit `spec` : une requête modifiée à la main peut payer le prix nu. | `checkout/route.js:404,806` | 🔧 |
| B9 | Codes promo et utilisations écrits depuis le cache de 60 s. | `stock.js:2306-2457` | 🔧 |
| B10 | Relance « panier abandonné » envoyée même si la cliente a commandé entre-temps. | `webhooks/stripe/route.js:161` | ✅ |
| B11 | `payment_status` jamais contrôlé (sans effet tant qu'aucun paiement différé n'est activé dans Stripe). | `webhooks/stripe/route.js:221` | 👁 |
| B12 | Un devis peut être payé deux fois (deux sessions ouvertes) ou après annulation. | `quote-pay/route.js:224` | 🔧 |
| B13 | Rupture contournable : stock lu dans le cache, rien de réservé pendant la session. | `checkout/route.js:520` | 👁 |
| B14 | Remboursement PARTIEL rendu deux fois sur un double clic. Vérifié. | `admin/refund/route.js:55` | ✅ |
| B15 | Carte cadeau non rendue quand une commande est remboursée ; stock / cagnotte incohérents après « Rétablir ». | `refund`, `journal.js:66`, `orders/route.js:388` | 🔧 |

## C. Sécurité

| # | Problème | Où | État |
|---|---|---|---|
| C1 | Image SVG téléversée par un visiteur : son script s'exécutait sur le domaine du site quand on l'ouvre. Vérifié. | `upload/route.js`, `img/[id]/route.js` | ✅ |
| C2 | `/api/heartbeat` renvoyait à tout visiteur le compte rendu des tâches (noms, e-mails, références). Vérifié. | `heartbeat/route.js` | ✅ |
| C3 | La session de l'espace client est signée avec le mot de passe de Gestion (clé de repli écrite en dur) : un mot de passe faible se casse hors ligne. Vérifié. | `customerAuth.js:5` | ❓ (clé à part = toutes les clientes déconnectées une fois) |
| C4 | Jetons (lien de connexion, `/repondre`, `/suivi`) fabriqués avec `Math.random`. | `stock.js:400,1508,2767` | 🔧 |
| C5 | `/api/contact` sans limite : appel Claude payant, alertes en boucle, et peut faire tronquer les dossiers clientes. | `contact/route.js` | ✅ |
| C6 | Limites de `/api/traduire` et `/api/lecture-image` contournables (en-tête fourni par l'appelant). | `traduire`, `lecture-image` | 🔧 |
| C7 | E-mails vers n'importe quelle adresse sans limite (lien de connexion, inscription newsletter sans confirmation). | `espace/login`, `newsletter` | ✅ |
| C8 | Code anniversaire −15 % : nom fixe, sans adresse ni expiration, déclenchable par n'importe qui. | `newsletter:17`, `jobs.js:174` | 🔧 |
| C9 | `/api/relais` : test du mot de passe de Gestion sans limite, et jusqu'à 20 appels Boxtal par requête. | `relais/route.js:110` | ✅ |
| C10 | Les pages à jeton (`/repondre`, `/reponse`, `/suivi`) chargent Google Analytics / Meta avec le jeton dans l'adresse. | `layout.jsx:227` | ✅ |
| C11 | `/api/bat/[token]` : texte et nombre de messages illimités. | `bat/[token]/route.js` | 🔧 |
| C12 | Suivi des e-mails : jetons non signés (statistiques falsifiables). | `emailTrack.js` | 👁 |
| C13 | `/api/sur-mesure` : pas de limite, adresse de photo placée telle quelle dans un e-mail. | `sur-mesure/route.js` | 🔧 |
| C14 | Mineurs : code d'accès du site testable sans limite ; jeton des tâches planifiées dans l'adresse ; `/api/track` accepte un montant libre ; `/api/gestion-faceid` peut bloquer l'entrée par Face ID ; `/api/stock` public. | divers | 👁 |
| C15 | Pas de Content-Security-Policy sur le site. | `next.config.js` | 👁 |
| C16 | L'enregistrement des réglages renvoyait les clés secrètes (Gmail, Boxtal), y compris au mot de passe « assistant ». Vérifié. | `settings/route.js:469` | ✅ |

## D. Gestion et données

| # | Problème | Où | État |
|---|---|---|---|
| D1 | Promotions par produit et ordre / ajout des photos produit : la route répond « enregistré » mais n'écrit rien en base. Vérifié dans le code. | `stock.js:1340-1409` | ✅ |
| D2 | Supprimer une règle d'envoi automatique la RALLUME (elle revient du code, active). Vérifié. | `stock.js:2923` | ✅ |
| D3 | Une lecture de la base qui échoue peut faire remplacer une section entière (cagnottes, inscrites, réglages) par une section presque vide. | `stock.js:1318` | 🔧 |
| D4 | Deux passages simultanés d'une tâche : mêmes e-mails en double (offre gravure à l'activation, boîte mail, envois programmés). | `heartbeat.js`, `jobs.js`, `stock.js:3039` | 🔧 |
| D5 | Relance newsletter envoyée aussi aux désinscrites. | `admin/newsletter/route.js:48` | ✅ |
| D6 | Aucun garde contre le double POST sur les envois manuels (expédiée, livrée, aperçu, mail client). | `orders`, `bat`, `send-client-email` | ✅ |
| D7 | Une vingtaine de fonctions lisent le cache de 60 s puis réécrivent une section entière. | `stock.js` | 🔧 |
| D8 | Une écriture qui échoue renvoie quand même « ok » (`persistCatalog`, stock, achats, remboursement). | `stock.js:3193` | 🔧 |
| D9 | Sections proches de 1 Mo : le journal garde des copies entières ; les fils les plus anciens sont supprimés quand ça déborde. | `journal.js:39`, `tailleSection.js:58` | 👁 |
| D10 | Réglages encore remplacés en bloc : notes et étiquettes CRM, dépenses, emballages par produit, règles, modèles de messages. | `settings/route.js:159-420` | 🔧 |
| D11 | L'assistant peut enregistrer une règle d'envoi automatique active sans feu vert. | `droitsAssistant.js:58` | 🔧 |
| D12 | E-mails automatiques marqués « envoyés » même si l'envoi a échoué ; date du jour en heure UTC. | `jobs.js:93,165` | ✅ |
| D13 | Gestion › Commandes ne lit que les 300 dernières commandes (203 aujourd'hui) : au-delà, les plus anciennes disparaîtront de l'écran. Vérifié. | `admin/orders/route.js` | ✅ |

## E. Ce que l'atelier voit

| # | Problème | Où | État |
|---|---|---|---|
| E1 | Commande « devis + article du site » : la ligne du devis prend la gravure de l'article, l'article n'a plus rien. | `orderSpec.js:47` | ✅ |
| E2 | Lot « chacun différent » Fête des pères : tous les verres montrent le modèle du verre actif. | `orderSpec.js:85` | ✅ |
| E3 | Fiche papier d'un lot « chacun différent » : police, emplacement et aperçu du verre actif sur toutes les cartes. | `fichePapier.js:74,90` | ✅ |
| E4 | Bijou avec photo à graver : la photo n'était pas sur le papier. | `fichePapier.js:128` | ✅ |
| E5 | La face qui reçoit la photo est affichée « Rien à graver : laisser vierge » (médaillon, plaque acier). | `consignesGravure.js:267,365` | ✅ |
| E6 | Couverts enfants : ni le thème ni l'animal de chaque couvert sur le papier. | `gravureTexte.js:46` | ✅ |
| E7 | Verre Fête des pères : les textes du modèle absents du papier. | `fichePapier.js:111` | ✅ |
| E8 | Texte / photo du fond abandonnés affichés comme à graver (voir A3, corrigé à la source). | — | ✅ |
| E9 | Deux lignes du même produit : quantité et contrôle pris sur la première ligne (page Atelier, contrôle avant gravure). | `atelier/page.jsx:294`, `controleAvantGravure.js:83` | 🔧 |
| E10 | « Emplacement : Face avant » affiché alors que la cliente a choisi face + fond. | `FicheAtelier.jsx:197` | ✅ |
| E11 | La page Atelier liste aussi les commandes annulées, remboursées, livrées et de test. | `atelier/page.jsx:121` | ❓ |
| E12 | Porte-clés cuir / pièce laiton : texte au dos imprimé dans la mauvaise écriture (mode photo). | `fichePapier.js:77` | ✅ |
| E13 | Socle LED : ni le modèle (carré / rectangle) ni sa photo. | `optionsVendues.js:107` | 🔧 |
| E14 | Vue « Par produit » : gravure coupée à 120 caractères. | `parProduit.js:61` | 🔧 |

## F. Site en ligne (outil `audit-complet`)

- Pages, photos, services : tout répond. Deux faux positifs corrigés dans l'outil (guide clé USB masqué exprès).
- ❌ Légal : pas de fonction de rétractation en ligne (art. L221-21, 19/06/2026, articles non personnalisés) — à faire valider.
- ❓ Google Analytics sans demande d'accord ; 52 fiches bijoux avec un prix barré en permanence (règle Omnibus).
- 👁 28 titres de plus de 70 caractères ; contraste de couleur sur 35 éléments ; accueil 4,8 Mo sur téléphone.

## G. Écrans de Gestion ouverts au navigateur (68 écrans × ordinateur et téléphone, lecture seule)

- Aucune erreur JavaScript, aucun écran vide, aucun écran qui plante.
- Téléphone : `/gestion/messages` dépassait de 86 px (rangée « Programmer ») ✅ ; `/gestion/agents` dépasse de 189 px 🔧.
- 14 écrans sans titre principal (h1) : apparence, assistant, avis, catégories, devis, direct, fiches, gravure, livraison, newsletter, paramètres, produits, promotions, ventes 👁.
- Les refus « 401 » sur Accès assistant et Sauvegardes viennent du mot de passe « assistant » utilisé pour la revue : normal.

## Ce qui n'a PAS été relu ligne par ligne

47 routes de Gestion sur 78 (seul le contrôle du mot de passe y a été vérifié), les bibliothèques des tâches automatiques
(`batSync`, `rangementMails`, `programmations`, `gestionnaireStock`, `sauvegarde`, `historiqueMails`), les créateurs
(géométrie de musique / support / carnet), `src/components/univers/*`, les pages de Gestion hors Commandes / Atelier
(elles ont été ouvertes au navigateur, pas relues).
