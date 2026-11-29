# Reprise de session (septembre 2026) : règles de départ et chantiers de septembre

> Mémoire rangée le 29/11/2026 (sortie de CLAUDE.md, texte d'origine intact). Sommaire et règles : CLAUDE.md.

# ⛳ REPRISE D'UNE SESSION — À LIRE EN PREMIER (mis à jour 09/09/2026)
> 📋 **`docs/EN-ATTENTE.md` = l'inventaire de tout ce qui est en attente** (messages à envoyer,
> maquettes validées non appliquées, projets en pause, actions du gérant, questions sans réponse).
> **Le lire au démarrage** en même temps que ce fichier, et le tenir à jour à chaque avancée.
> Le gérant reprend souvent le travail depuis une AUTRE conversation : il faut continuer
> **comme si de rien n'était**. Tout ce qu'il faut savoir est dans ce fichier.
- **Branche de travail ET de mise en ligne : `claude/site-product-overview-1t2de`** (branche par
  défaut du dépôt GitHub `nirojh93700-afk/Niro`). Firebase App Hosting déploie à chaque push
  dessus (~4 min). **`main` et `master` sont des MIROIRS** de cette branche : après chaque push,
  faire aussi `git push origin HEAD:main HEAD:master` pour qu'aucun outil ne dise « branche introuvable ».
- Si l'environnement démarre vide ou sur une branche sans commit :
  `git fetch origin claude/site-product-overview-1t2de && git checkout -B claude/site-product-overview-1t2de origin/claude/site-product-overview-1t2de`.
- Outils à réinstaller si besoin : `pip install Pillow imageio imageio-ffmpeg gTTS numpy` (vidéos).
  Le réseau de certains environnements bloque nivcreation.fr et la voix Google : les scripts vidéo
  utilisent alors les photos de `public/produits/` et rendent sans voix (le dire au gérant).
- ⛔ **ENVOI PROGRAMMÉ À UNE CLIENTE = LE SITE LE FAIT DÉJÀ, NE PAS PASSER PAR UNE ROUTINE CLAUDE**
  (incident du 07/09/2026). Utiliser **Gestion → Clients → Messages clients** (formulaire libre :
  adresse, sujet, message, « Envoyer » ou « Programmer » à l'heure voulue) — API `POST /api/admin/scheduled`
  `{to, subject, body, sendAt}`, envoyé par `runScheduledJobs` via `/api/cron/scheduled` ET le heartbeat
  du site. Ça ne dépend d'AUCUN outil extérieur.
  Ce jour-là, deux envois validés (Audrey 8h30, Aurore 9h00) ont été programmés par une routine Claude :
  au déclenchement, `nivcreation.fr` ET l'adresse Firebase étaient **bloquées par la politique réseau**
  de l'environnement (`connect_rejected`), et `list_environments` ne renvoyait plus aucun environnement.
  Rien n'est parti, le gérant a dû envoyer à la main. Une routine Claude ne sert que si elle DOIT
  réfléchir (vérifier une réponse, calculer une liste) — sinon, c'est le site.
- ⛔⛔ **INTERDICTION DÉFINITIVE D'ENVOYER UN MAIL CLIENT PAR GMAIL (09/09/2026, ordre formel après
  récidive).** Aucun outil Gmail (`reply`, `send_message`, brouillon envoyé) ne doit servir à écrire
  à un client, **même en reconstruisant le gabarit de marque, même si le gérant a dit « envoie »**,
  **même si le site est injoignable**. Un « envoie » autorise le CONTENU, jamais le canal Gmail.
  Le SEUL canal = le site : **Gestion → Clients → Messages clients** (ou `/api/admin/send-client-email`,
  `/api/admin/scheduled`, `/api/admin/bat`, `/api/reply/<jeton>`). Si le site est injoignable depuis
  l'environnement : **je ne l'envoie PAS**, je donne le texte au gérant et c'est LUI qui clique.
  Gmail reste autorisé UNIQUEMENT en LECTURE (boîte surveillée). Ne jamais rediscuter cette règle.
  **Confirmé et testé le 09/09/2026 après-midi** (demande du gérant « je veux que ça parte du
  site », test envoyé par `/api/admin/send-client-email` → reçu, validé, gabarit de marque).
  Nuance à connaître : le site envoie par la boîte Gmail qui lui est CONNECTÉE (`via:"gmail"`
  dans la réponse de l'API) — c'est NORMAL et autorisé (gabarit + traçage) ; ce qui est interdit,
  c'est un envoi Gmail rédigé EN DEHORS du site (outils `mcp__Gmail__reply`/`send_message`…).
- ⛔ **TOUT E-MAIL CLIENT ENVOYÉ PAR LE SITE DOIT PORTER LE BOUTON « ✉️ Répondre à ce message »**
  (rappel ferme du gérant, 17/09/2026, après un envoi validé parti sans bouton : « il faut que tu
  mettes pour que les clients répondent directement dans le mail, faut pas que tu recommences »).
  Le bouton est maintenant STRUCTUREL : `boutonRepondre(...)` dans `src/lib/clientMail.js`
  (jeton `addReplyLink`, page `/reponse/<jeton>`, réponse rangée dans le dossier + la commande),
  branché sur les 3 canaux — `send-client-email`, `/api/reply/[token]` (réponses validées) et
  les envois programmés (`runScheduledJobs`). **Tout NOUVEAU canal d'e-mail client devra l'appeler
  aussi.** Jamais bloquant : si le jeton échoue, l'e-mail part sans bouton et la boîte surveillée
  rattrape les réponses classiques.
- ⛔⛔ **RIEN N'EST POUSSÉ SUR LE SITE SANS SON « APPLIQUE » / « POUSSE » (rappel très ferme du
  gérant, 26/09/2026, après incident)** : il a demandé « tu mets les cadeaux de Noël juste avant
  Explorez nos collections » avec une capture → j'ai modifié `page.jsx` et POUSSÉ directement.
  C'était une demande de MAQUETTE, comme toujours (« je t'ai pas dit de pousser, je t'ai dit de
  faire une maquette… tu pousses rien sur le site sans me dire »). Annulé dans la minute (commit
  `b54c164`, code identique à avant). **Une phrase qui décrit un changement du site = une maquette
  à faire, JAMAIS un push.** Le push n'arrive QUE sur un mot explicite : « applique », « pousse »,
  « mets en ligne ». Même quand le changement paraît minuscule ou déjà validé dans son principe.
- 🗂️ **CRAFIA = UNE AUTRE APPLI, INJOIGNABLE D'ICI (constat du 26/09/2026)**. Le gérant : « regarde
  l'application Crafia, t'as accès, on l'a créée, t'as toutes les gravures qu'elle a faite ». Vérifié :
  Crafia (app.crafia.fr, projet Firebase `crafia-app`, gros fichier `crafia_app.html` sur SON Mac
  dans `~/Desktop/Crafia-Deploy/`) n'est PAS dans ce dépôt — seule la branche
  `claude/crafia-email-whitelabel-JBr6R` contient `crafia-email/` (gabarits d'e-mails, rien d'autre).
  Pas de dépôt GitHub accessible (`nirojh93700-afk/crafia*` → introuvable), pas d'identifiants
  Firebase ici, et le réseau bloque app.crafia.fr. **Pour utiliser ses données/photos : il doit les
  exporter et les envoyer ici, ou lancer Claude Code sur son Mac dans le dossier Crafia.**
- Règles absolues (détaillées plus bas) : rien n'est envoyé à une cliente sans « envoie » explicite ;
  rien de visible sur le site sans validation (l'admin peut être modifié) ; ne JAMAIS parler de la
  machine / panne / laser aux clientes ; clé admin uniquement dans les commandes shell, jamais dans
  un fichier ; Etsy reste hors de la boîte mail surveillée.
- ⛔ **NE PLUS PROMETTRE D'« APERÇU AVANT GRAVURE » DANS LES MESSAGES CLIENTS** (demande ferme
  du gérant, 15/09/2026 : « pas d'aperçu avant le gravure »). Dans tout futur e-mail client, ne pas
  proposer ni promettre d'aperçu/BAT avant de graver — l'atelier grave directement à partir de la
  commande. (Le fil Aperçu/BAT reste disponible dans Gestion si LUI décide d'envoyer un aperçu,
  mais on ne le promet plus à la cliente.) ⚠️ Une promesse d'aperçu a DÉJÀ été faite à Rose
  Catarino (#1Z17IKQ8, les 14 et 15/09) — celle-là est au choix du gérant : la tenir ou graver.
  ⚠️ **Exception décidée par le gérant le 26/11/2026** : Frédéric (frederic.floret0275@orange.fr, devis **DEV-1564**, verre à whisky 30 cl, castor amusant dessiné par l'atelier + « Castor », 22,90 €) : « on envoie un aperçu pour qu'il valide avant la gravure » → promis dans le mail. À sa commande : aperçu du dessin AVANT de graver.
  ⚠️ **Exception décidée par le gérant le 26/11/2026** : Hussein (alharakehhussein0@gmail.com, demande du 26/11 via le formulaire, cristal + molécule chimique en 3D + socle LED, soutenance « Dr. Ali Ghaddar » le 16/12/2026) : « il faut dire qu'on enverra un aperçu » → aperçu promis dans la réponse ; à sa commande, envoyer l'aperçu AVANT de graver.
  ⚠️ **Exception décidée par le gérant le 23/11/2026** : Lucas Rual (rual.lucas@gmail.com, 06 19 28 53 92, demande du 23/11, cristaux photo 3D pour Noël avec 6 photos) : mail du 23/11 (16 h 41) = « avant de graver, nous vous envoyons un aperçu de chaque cristal, pour que vous le validiez » + « si vous prenez 6 cristaux, nous pouvons vous faire un prix » (remise à fixer par le gérant). À sa commande : aperçu de chaque cristal AVANT de graver.
  ⚠️ **Exception décidée par le gérant le 21/11/2026** : Harmonie Dubois (harmonie4dubois@gmail.com, 2 verres à vin, dessins corbeau / lune et crâne / roses, très détaillés) : mail du 21/11 (15 h 1x) = rendu blanc givré expliqué, **aperçu promis après la commande ; s'il ne convient pas, aperçu adapté ; sinon remboursement**. Prix donné : 6 € de gravure PAR VERRE (dessins détaillés), lot de 2 36 cl 45,90 € / 47 cl 51,90 €. Devis à faire quand elle choisit la taille.
  ⚠️ **Exception décidée par le gérant le 14/11/2026** : Dorian Fagot (dorianfagot83220@gmail.com, commande **0HJ7N3LV**, cristal horizontal Moyen + socle) : réclamation, gravure à l'envers
  (papa en haut, maman en bas). Mail du 14/11 à 15 h 55 (par la réponse « à valider ») : « problème d'indication… erreur de notre part », cristal REFAIT GRATUITEMENT avec une autre technique
  (pas la 3D à 360°), aperçu avant gravure proposé. Il a REFUSÉ (15 h 22, garantie de conformité L217-3) → **le gérant a accepté le REMBOURSEMENT INTÉGRAL** : mail du 14/11 à 16 h 36 (« retournez le cristal et le socle dans leurs boîtes d'origine, nous vous envoyons une étiquette de retour, remboursement dès réception »). Étiquette Mondial Relay (n° 76222925, 1,15 kg, arrivée Retoucherie Jo à Sarcelles) ENVOYÉE dans le mail du 14/11 à 18 h 40 (image dans le mail, « en bon état, comme reçus »). Reste : rembourser 78,32 € dans les 14 jours suivant la réception du colis. Plus de cristal à refaire. **27/11/2026 (gérant : le colis est expédié, « je vais récupérer, je vais rembourser »)** : retour déclaré dans Gestion (bloc « Demande de retour » : Accepté · en attente du colis, motif gravure fausse, montant vide tant que rien n'est rendu). À la réception : passer le retour en « Colis reçu », rembourser 78,32 € (de préférence par le bouton « Rembourser » de Gestion ; fait dans Stripe, la lecture horaire le reprend), puis « Remboursé ». Au 27/11 21 h 20, Stripe n'a aucun remboursement pour 0HJ7N3LV ni pour 0W2UWAED (carnet d'Elise).
  ⚠️ **Exception décidée par le gérant le 13/11/2026** : Mohammad Abu Jamous (m.abujamous94@hotmail.com, commande **06W69SNX**, cristal vertical Petit + socle, cadeau pour Dayana) : photo tirée d'une
  capture de vidéo, symboles du bas effacés par le gérant → aperçu envoyé le 13/11 à 19 h 08 « pour qu'il valide l'image pour graver ». Ne pas graver avant son accord.
  Envoyé SANS la clé de Gestion, par la réponse « à valider » restée ouverte (`POST /api/reply/<jeton>` `{action:"send", subject, text, image:"/api/img/<id>"}`, jeton lu dans l'alerte
  « [À valider] » de Gmail, image déposée par `/api/upload`) : canal du site autorisé, une seule image, à réutiliser quand la clé manque et qu'une réponse est encore ouverte.
  ⚠️ **Exception décidée par le gérant le 07/11/2026** : Cynthia Belkacem (cynthiabelkacem17@gmail.com, commande **05WMONLB**, cristal
  horizontal Moyen + socle LED, photo montage avec inscription arabe, arche et mosquée) : « on enverra un visuel avant la gravure » → promis
  dans le mail du 07/11 (11 h 35). Elle ne veut PAS l'inscription arabe. Envoyer l'aperçu (couple seul) par le fil Aperçu / BAT AVANT de graver.
  ⚠️ **Exception décidée par le gérant le 04/11/2026** : Agathe Barreau (agathebarreau61@gmail.com, devis **DEV-1541**, cristal horizontal Moyen,
  image « M ♥ A » + 2 lignes de texte, 64,90 € = 59,90 + texte 5 €) : « on lui enverra un aperçu avant la gravure » → promis dans le mail du 04/11.
  À sa commande : envoyer l'aperçu par le fil Aperçu / BAT AVANT de graver.
  · 04/11 16 h : elle veut l'écriture CENTRÉE et la vague TOUT EN BAS À GAUCHE du cristal (son image n'est pas modifiée, seulement le placement)
    + le socle lumineux → **DEV-1542 (84,80 € = 59,90 + texte 5 + socle 19,90) envoyé, DEV-1541 annulé**. Aperçu final à lui envoyer après paiement
    (`docs/clients/agathe-barreau/apercu-v2-*.jpg` = placement demandé, pas encore envoyé).
  ⚠️ **Exception décidée par le gérant le 19/10/2026** : Aurélie (aurelie.persoo@hotmail.com, verre à cocktail, photo en couleur
  demandée → impossible, gravé blanc givré) : « on lui donnera un aperçu avant les gravures » → mail parti le 19/10 13 h 59 lui
  demandant sa photo et promettant l'aperçu. À sa commande : envoyer l'aperçu par le fil Aperçu / BAT AVANT de graver.
- ⛔ **AUCUNE PROMESSE DE TEMPO DANS UN MESSAGE CLIENT** (rappel ferme du gérant, 21/09/2026 :
  « je t'ai déjà dit de pas avancer aussitôt »). Interdits : « aussitôt », « au plus vite », « dès le
  règlement », « part dans la journée », « très rapidement », toute date. On décrit ce qui sera fait,
  jamais quand. (Complète « pas de date promise » et le délai allongé du mode vacances.)
- ⛔ **COLIS REVENU (non retiré au relais, adresse erronée…) = RÉEXPÉDITION PAYÉE PAR LE CLIENT**
  (règle ferme du gérant, 21/09/2026, dossier Enes Varol / bracelet « Hend » #1S9IOON5 : « c'est le
  client qui doit payer »). On ne renvoie JAMAIS gratuitement un produit revenu : devis « nouvelle
  expédition » (relais 4,90 € / lettre au poids, 4,90 € jusqu'à 100 g / colis 6,90 €) à régler en ligne, envoi après règlement.
  Idem si le client veut une pièce en plus : prix de la fiche + port. Aucun geste de notre initiative.
- 📦 **PORT BIJOUX = AU POIDS RÉEL, GRILLE LA POSTE (23/09/2026, demande du gérant : « il faut que ça
  augmente par rapport à ce que les clients mettent »)**. `letterPriceByWeight` dans `src/lib/shipping.js` :
  lettre suivie ≤ 100 g **4,90 €** (réglage admin `bijouxHome`, passé de 3,90 à 4,90 le 23/09) · ≤ 250 g
  6,50 · ≤ 500 g 8,90 · ≤ 1 kg 10,90 · ≤ 2 kg 12,90. Coût La Poste « Lettre Services Plus » relevé le
  23/09 : 4,45 · 5,77 · 8,04 · 10,23 · 11,95. Le poids inclut l'emballage, **pesé par le gérant le 23/09** :
  sac 28 g · boîte carrée 59 g · boîte allongée 80 g · microfibre 15 g (non pesée) · pack collier 102 g ·
  pack bracelet 123 g (réglages en ligne `settings.packaging` + `packagingSeed.js`). Bijou en **boîte** = colis, jamais moins cher que le même panier en
  lettre (`bijouxOnly`). Offert dès 45 € inchangé. Relais inchangé (4,90 €). Envoi conseillé :
  lettre = La Poste (moins cher que Boxtal) ; boîte = colis Boxtal (Mondial Domicile ≈ 5,10 € HT).
  **Poids déclaré d'un bijou (23/09, consigne du gérant : « minimum 100 g, prends le prix pour
  100 g » — il met souvent le bijou dans une boîte même sans la demande)** : `weight: 72` sur TOUS
  les bijoux `letter:true`, sans exception. 72 + sac 28 = **100 g pile → 4,90 €** (prix de la
  tranche 100 g). 2 bijoux + sac = 200 g → 6,50 € · 3 à 5 bijoux + sac → 8,90 €. Un nouveau bijou
  prend aussi `weight: 72`. (Remplace le réglage à 50 g du même jour.)
  ✅ **« Appliquer, corrige tout » (23/09)** : plus aucun « 3,90 € » sur le site — 4 fiches bois à plat
  (porte-serviettes ×2, supports téléphone ×2, 160-220 g) → « 6,50 € à domicile, 4,90 € en point
  relais » · e-mail d'exemple → 4,90 € · `BIJOUX_HOME` du code = 4,9 (« Rétablir » ne ramène plus
  3,90) · flux Google + données structurées des fiches = prix au poids (jamais moins que le réel) ·
  Gestion → Livraison affiche la grille complète par poids.
- ⛔ **PRIX DE PORT CITÉ À UN CLIENT = LE PRIX DU SITE, VÉRIFIÉ AVANT D'ÉCRIRE** (erreur du 21/09/2026,
  dossier Enes Varol : j'ai cité 3,90 € pour un bracelet EN BOÎTE → colis 6,90 €, le gérant paie
  6,12 € à Boxtal ; « à cause de toi je vais perdre de l'argent »). Grille bijou : sac/microfibre =
  lettre suivie au poids (4,90 € jusqu'à 100 g, 6,50 € jusqu'à 250 g) · **boîte cadeau = colis 6,90 €** · Mondial Relay 4,90 € (jusqu'à 1 kg).
  Toujours regarder l'emballage de la commande (`items[].packaging` / « Boîte cadeau ») avant de
  citer un montant, et **ne jamais annoncer un prix inférieur à ce qu'un e-mail précédent a déjà dit**.
- ⛔ **AVANT D'ÉCRIRE UN MAIL CLIENT : LIRE TOUT LE FIL, NE RIEN INVENTER** (règle ferme du gérant,
  22/09/2026, après un brouillon pour TRAN qui disait « comme vous étiez pressée » alors que son
  message demandait « un modèle avec des suggestions » : « je t'ai déjà dit que tu regardes le mail
  des clients avant d'en écrire… tu dois suivre les mails, tu dois pas inventer »). Avant CHAQUE
  brouillon : 1) `GET /api/admin/comms?email=` (dossier du site) ET la recherche Gmail
  `from:<adresse>` / le fil envoyé ; 2) relire ce que LA CLIENTE a écrit, mot pour mot, et ce que
  NOUS lui avons déjà répondu (dates, promesses, prix, images envoyées) ; 3) le brouillon reprend
  ces faits-là, jamais une supposition sur son motif ou son urgence. Un dossier vide sur le site
  ne veut pas dire « pas d'échange » : vérifier aussi Gmail.
- ⛔ **SIGNATURE DES MESSAGES CLIENTS = « Niv Création », JAMAIS LE NOM DU GÉRANT** (rappel ferme du
  08/09/2026 : « il faut jamais mettre mon nom, c'est le nom du site »). Aucun nom de personne dans
  un e-mail, un devis ou un message client : on écrit « nous » (l'atelier), on signe **Niv Création**
  + `nivcreation.fr`. Vaut aussi pour les messages que je lui propose de copier-coller ailleurs.
- En cours au 02/09 : newsletter programmée ven. 04/09 10 h + relance mar. 08/09 10 h, relance Aurore
  lun. 07/09 ; Sophie Berardo (#0C1CGL2Q) attend, cadeau promis dans le colis ; boîte mail surveillée
  toutes les heures (routine Claude `trig_01YR967ZA5brMSLhsAvqfQ6a`) ; 6 vidéos livrées (2 sans voix).

### 📌 ÉTAT AU 09/09/2026 — REPRENDRE ICI
- **Accès au site RÉTABLI** : le gérant a mis l'environnement cloud « Default » en *Accès réseau →
  Personnalisé* avec `nivcreation.fr`, `*.nivcreation.fr`,
  `niv-creation--niv-creation.europe-west4.hosted.app`. **VÉRIFIER au démarrage**
  (`curl -s -o /dev/null -w '%{http_code}' https://nivcreation.fr/api/shipping-config` → 200).
  Si 000/403, l'accès est retombé : le dire tout de suite, ne rien envoyer par un autre chemin.
- **Gregory Perez** (`cseidm@pm.me`, secrétaire du C.S.E. IDM, ceidm.fr) — **SITUATION CHANGÉE
  le 09/09 après-midi** : l'envoi Gmail du matin (8h06) contenait déjà tout le texte validé
  (les 2 options + questions quantité/taille/date), et **il a RÉPONDU à 8h56** : c'est bien
  **l'objet moulé** qu'il veut reproduire à l'identique → travail de verrier, pas de la gravure,
  l'atelier ne sait pas le faire. **L'ancien texte validé est OBSOLÈTE — ne pas l'envoyer.**
  ✅ **CLASSÉ SANS SUITE le 17/09/2026** (décision du gérant : « tu peux oublier ») — le
  brouillon `docs/messages/perez-coeur-verre.md` est abandonné, aucune réponse à envoyer,
  ne plus le rappeler.
- ~~Simon Zuccarelli~~ (`zucsim58@gmail.com`, partenariat dropshipping) : ✅ **CLASSÉ SANS SUITE
  le 17/09/2026** (décision du gérant : « tu peux oublier ») — pas de réponse, classer son
  brouillon « à valider » sans réponse s'il traîne encore, ne plus le rappeler.
- **Relance newsletter du 08/09 NON ENVOYÉE** (site injoignable ce jour-là). À refaire par
  Gestion → Marketing → Newsletter → résultats de la campagne du 04/09 → « relancer celles qui n'ont
  pas ouvert », objet : « ✦ Un prénom, une date — et le bijou devient le sien ». Vérifier d'abord que
  l'envoi du 04/09 est bien parti ; sinon, ne rien relancer et prévenir.
- Audrey Duquennec (`dreyduquennec@mailo.com`) : répondu le 07/09 (dimensions du Collier Plaque
  Acier ajoutées sur la fiche : plaque 33,5 × 19,7 mm, chaîne 60 cm, livré complet). Rien en attente.
- **Aurore Corcy** (`aurorecorcy@gmail.com`) : relance mariage (carafe + 2 verres assortis) préparée
  le 07/09 et **jamais envoyée** — texte dans `docs/messages/aurore-relance.md`. Vérifier d'abord
  qu'elle n'a pas répondu, puis **redemander l'accord** du gérant avant tout envoi.
- **Ticket xTool #1222642** (France / Technical support / F Series) : xTool relance et **ferme le
  dossier sans réponse sous 24 h**. Le gérant veut le garder ouvert en annonçant qu'il versera
  « l'acompte / dépôt 40 » la semaine prochaine. ⚠️ Ce fil est dans sa messagerie **Outlook**, pas
  dans le Gmail surveillé : impossible de lire ce que xTool demande exactement. Message anglais
  proposé le 09/09 (garder le dossier ouvert + acompte la semaine prochaine + confirmation de
  paiement à suivre) — **c'est LUI qui l'envoie depuis Outlook**, et il doit remplacer « the deposit
  (40) » par la formulation exacte de xTool.
- **Boîte mail surveillée : plus aucun outil extérieur** (commit `991e7e0`) — `syncInbox` est lancée
  par le **heartbeat du site** (`src/lib/heartbeat.js`, verrou `claimJob("inbox", 15 min)`), en plus
  du chargement de l'admin et du cron. La routine Claude horaire n'est plus nécessaire.
- **Diagnostic réseau à connaître** : quand le site est injoignable, la cause est la politique réseau
  de l'environnement cloud, pas le site. `curl -sS "$HTTPS_PROXY/__agentproxy/status"` le confirme
  (`connect_rejected`, « gateway answered 403 to CONNECT »). La seule correction est le réglage
  *Accès réseau → Personnalisé* décrit plus haut, et il ne s'applique qu'aux **nouvelles sessions**.
  ⛔ Ne JAMAIS bricoler un relais (workflow GitHub, service tiers) pour contourner ce blocage.

### 🎁 CADEAU DANS CHAQUE COLIS — CONSTRUIT LE 20/09/2026, ÉTEINT (« prépare, j'activerai plus tard »)
> Demande : « garder les messages pour les cadeaux quand j'aurai arrêté le mode vacances — plus de
> délai 3 à 4 semaines non plus ». Maquette validée `docs/maquettes/cadeau-colis.html`
> (artifact https://claude.ai/artifact/DfjUmv4hQt9SXAiaLFcNb2).
- **Réglage** `settings.cadeauColis = { enabled:false, text, until }` (sanitizé), écran **Gestion →
  Apparence → « 🎁 Cadeau dans chaque colis »** (case + phrase + « Jusqu'au » facultatif, vide = en
  permanence). **C'est LUI qui coche**, au moment d'éteindre le mode vacances (~23/09).
- **Une seule fonction décide** : `cadeauColisActif(settings)` dans `src/lib/vacation.js` →
  `{ text, viaVacances }` si le mode vacances est allumé (comportement d'avant, inchangé) OU si la
  case est cochée ; `null` sinon = plus rien nulle part.
- **Branché sur** : `/api/shipping-config` (champ `cadeau`) · `CadeauChoix.jsx` (hors vacances : pas
  de paragraphe de délai, titre « Un cadeau dans votre colis — offert ») · `/api/checkout`
  (`cadeauChoix` enregistré si cadeau actif) · webhook Stripe (confirmation cliente : ligne cadeau
  seule hors vacances) · `runOffreGravureJob` (la ligne « un cadeau vous attend » n'est écrite que si
  `cadeauColisActif`) · `serviceContext` des agents. Gestion / e-mail d'alerte / règle « ≥ 80 € →
  deux cadeaux » inchangés. 11 vérifications de logique au vert.
- ~~ORDRE À RESPECTER : cocher « Cadeau dans chaque colis » AVANT de décocher le mode vacances~~
  **ANNULÉ le 22/09** : le mode vacances a été éteint SANS cocher le cadeau, décision du gérant
  (voir « FIN DU MODE VACANCES »). La question « jusqu'au 20/10 ou en permanence » est sans objet.

### 🔚 FIN DU MODE VACANCES — DÉCISION DU GÉRANT, 22/09/2026
> « Tu peux annuler le mode vacances… quand tu désactives le mode vacances y a plus de cadeaux, tu
> parles plus de cadeaux, mais tout ce qu'il y a eu comme commande je mettrai un cadeau… tu peux
> activer livraison express. »
- **UN SEUL CLIC** : Gestion → Apparence → Bandeau & pop-ups → **décocher « 🏖️ Mode vacances »**,
  Enregistrer. **Ne PAS cocher « 🎁 Cadeau dans chaque colis »** — il la veut décochée.
  ⚠️ Ceci ANNULE la consigne d'ordre écrite le 20/09 (« cocher le cadeau AVANT d'éteindre les
  vacances ») : il a tranché, il n'y a plus de cadeau sur les nouvelles commandes.
- **CE QUI DISPARAÎT** (tout seul, rien d'autre à faire) : bandeau « 3 à 4 semaines » en haut du
  site · encart des fiches et du panier · paragraphe de délai dans l'e-mail de confirmation ·
  **case « Votre cadeau » au paiement** · ligne cadeau de l'e-mail de confirmation · **ligne
  « un cadeau vous attend » des e-mails de l'offre gravure encore à partir** (`cadeauColisActif(s)`
  dans `runOffreGravureJob` → faux ⇒ la phrase n'est plus écrite). Rien à corriger à la main.
- **LES CADEAUX DÉJÀ PROMIS** : les 49 e-mails de l'offre gravure partis le 20/09 annoncent un
  cadeau. Le gérant les couvre **physiquement** : il glisse un cadeau dans les commandes déjà
  reçues. **Les NOUVELLES commandes n'ont plus de cadeau** — ne plus jamais en parler à une cliente.
- ⛔ **CONSÉQUENCES POUR TOUT MESSAGE CLIENT** (l'autre conversation aussi) : ne plus annoncer
  « délai de confection 3 à 4 semaines », ne plus annoncer de cadeau dans le colis. Le délai
  redevient celui des fiches (pièce personnalisée). La règle « aucune promesse de tempo » du
  21/09 reste entière.
- ✅ **LIVRAISON EXPRESS CHRONOPOST : AUTORISÉE par le gérant le 22/09** et **s'allume toute seule**
  avec l'extinction des vacances — `EXPRESS_START` (24/09/2026) est passé et `settings.shipping
  .expressOff` n'a jamais été mis. Rien à activer. Option au paiement, France + Monaco, domicile
  seulement : ≤ 2 kg 14,90 € · ≤ 5 kg 19,90 € · au-delà 29,90 €.
  ⚠️ **Une commande express est à graver EN PRIORITÉ** (engagement 24/48 h après confection).
  Pour l'éteindre sans toucher au reste : `settings.shipping.expressOff = true`.
- ✅ **ÉTEINT LE 22/09/2026 à 8 h 50 (heure française)** sur ordre du gérant (« il faut que ça vienne
  comme avant »), par `POST /api/admin/settings` avec l'objet `vacation` COMPLET (texte, dates, cadeau
  conservés, seul `enabled:false`). Vérifié : `/api/shipping-config` → `vacation: null` et
  `cadeau: null`, bandeau absent de l'accueil et des fiches, `cadeauColis` décoché, offre gravure
  toujours active. L'option Express au paiement n'a pas été testée (pas de session Stripe créée).
- 🎁 **CADEAU ENCORE DÛ** : toute commande arrivant avec un code `GRAVURE-…` (les 49 e-mails du 20/09)
  = **un cadeau surprise à glisser** (le site ne demande plus le choix). Les commandes d'avant le
  22/09 gardent le choix noté (`cadeauChoix`).
- ✅ **DÉTECTION AUTOMATIQUE — CONSTRUITE LE 22/09/2026** (« tu dois identifier les gens à qui j'ai dit
  je donnerai un cadeau, il faut que tu me l'indiques quand il commande, automatiquement ») :
  `cadeauPromisPour({email, promoCode})` dans **`src/lib/cadeauPromis.js`** lit la section
  `offreGravure` (adresse servie, ou adresse du code nominatif `kind:"gravure"` utilisé) et ne
  retient que les e-mails envoyés **avant `OFFRE_CADEAU_JUSQUAU` (22/09 9 h Paris)** — après, la
  phrase du cadeau n'est plus dans l'e-mail (`cadeauColisActif` faux), donc rien n'est dû.
  Au webhook Stripe, si la commande n'a pas de `cadeauChoix` et que la promesse existe :
  `cadeauChoix = "surprise"` + `cadeauPromis = <motif>` + `flags:["cadeau"]` sur la commande →
  encadré doré **« 🎁 CADEAU PROMIS à cette cliente »** avec le motif dans l'e-mail d'alerte
  🛎️ ET dans Gestion → Commandes, pastille « 🎁 surprise · promis » dans la file de production,
  contexte de l'assistant (`inbox.js`). Règle « ≥ 80 € → deux cadeaux » inchangée. Jamais
  bloquant (erreur de lecture → pas de marque). Rien n'est écrit à la cliente. 12 vérifications
  au vert. Le passage du 22/09 à 9 h 12 (1 e-mail) est bien APRÈS la coupure : pas de cadeau dû.

### 🛍️ AUDIT COMPARATIF — 5 AMÉLIORATIONS APPLIQUÉES LE 19/09/2026
> Audit contre Amikado/Merci Maman/CadeauGravure (maquette `docs/maquettes/audit-9-ameliorations.html`,
> artifact https://claude.ai/artifact/Kscni7tb6QUEAatAHLj9Ji). Le gérant a validé « pour les autres
> je valide, tu peux appliquer » : blocs 1, 5, 6, 8 appliqués (+ 7 déjà existant). **Blocs 2 (date
> de livraison estimée), 3 (message cadeau) et 4 (stock bas) : SAUVEGARDÉS, à faire quand il dira.**
> Bloc 9 (express) : ✅ **APPLIQUÉ le 19/09** (« mets en place pour que ça fonctionne à partir
> de mercredi prochain ») — voir ⑨ ci-dessous.
- **① CARTE CADEAU** (`/carte-cadeau`) : montants 20/30/50/75/100 €, petit mot (180 car.),
  destinataire, envoi immédiat ou à une date (matin ~9 h Paris). Paiement = session Stripe DÉDIÉE
  (`/api/carte-cadeau`, metadata `giftcard:"1"`) — PAS une commande (le webhook la traite AVANT
  `claimSiteOrder`, anti-doublon `hasAutoSent("carteCadeau", sessionId)`). Au webhook : code
  `CADEAU-XXXXX` créé AVANT tout envoi (`setPromoCode` kind:"cadeau", `value` = SOLDE restant,
  `email` = verrou destinataire, `reusable:true`, 365 j) → e-mail destinataire (bouton Répondre,
  ou envoi programmé du site si date choisie) + confirmation acheteuse + info gérant.
  **Utilisation** : `/api/promo-validate` (solde affiché, 0 = refusé) et `/api/checkout`
  (déduction = min(solde, sous-total), metadata `giftUsed`) ; le webhook DÉBITE le solde
  (`setPromoCode` value=reste). En plusieurs fois jusqu'à épuisement. Fichiers :
  `src/lib/carteCadeau.js` · `/api/carte-cadeau` · `/carte-cadeau` (+ `/merci`) ·
  `CarteCadeauForm.jsx` · webhook Stripe · CSS `.gc-*`. Lien : pied de page + tuile sur /offrir.
- **⑨ LIVRAISON EXPRESS Chronopost — s'allume TOUTE SEULE le mercredi 24/09/2026** (minuit,
  Paris ; `EXPRESS_START` dans `src/lib/shipping.js`). Option « Express Chronopost — 24/48 h
  après confection » ajoutée à côté du domicile (page Stripe), France + Monaco seulement.
  Prix au poids (`EXPRESS_TIERS`) : ≤2 kg 14,90 · ≤5 kg 19,90 · au-delà 29,90 € (coût réel
  Chronopost/Boxtal + marge). **Trois coupe-circuits** dans `/api/checkout` : la date, le mode
  « délai allongé » ALLUMÉ = express coupé (on ne vend pas du 24/48 h avec des semaines de
  confection), et `settings.shipping.expressOff: true` (sanitizé) pour l'éteindre à la main.
  Pas d'express en point relais / retrait / Europe. L'étiquette Chronopost se crée sur
  boxtal.com comme aujourd'hui. ⚠️ Une commande express = à graver EN PRIORITÉ (engagement
  client). 10 vérifications de logique au vert le 19/09.
- **⑤ PAGE « OFFRIR » PAR OCCASION** (`/offrir` + `/offrir/<occasion>`) : 6 occasions (mariage,
  naissance, amour, pour-lui, pour-elle, famille) définies dans `src/lib/occasions.js` (règles de
  correspondance sur le CATALOGUE EN DIRECT, comme les guides — jamais de produit en dur, 12 max).
  Menu du haut « Offrir », pied de page, sitemap. CSS `.occ-*`.
- **⑥ TRI + BUDGET boutique** : `?tri=` (prix-croissant/décroissant/nouveautés via PRODUCT_DATES)
  et `?budget=` (moins20 / 20-40 / plus40 sur `priceFrom`), combinés aux filtres/recherche.
  `TriBoutique.jsx` (client) + `appliquerTri` dans `src/app/boutique/page.jsx`. CSS `.tri-*`.
- **⑦ AVIS AVEC PHOTO : EXISTAIT DÉJÀ** (formulaire + affichage + stockage) — compté manquant à
  tort dans l'audit, rien touché.
- **⑧ ALERTE BAISSE DE PRIX sur un favori** : cloche sur `/favoris` (connectée seulement).
  Section `priceWatch` = `{email: {slug: {base, at}}}` — `base` relevé CÔTÉ SERVEUR à l'activation
  (`/api/favoris` action "watch"). Job quotidien `runPriceWatchJob` (heartbeat,
  `claimJob("priceWatch")`) : prix du catalogue < base → UN e-mail groupé (bouton Répondre, tracé
  logComm) puis base recalée au nouveau prix (jamais 2 e-mails pour la même baisse) ; prix monté →
  base suit vers le haut. Fonctions stock.js : `togglePriceWatch/getPriceWatch/getPriceWatchAll/
  rebasePriceWatch`. C'est le SEUL envoi automatique — validé explicitement par le gérant le 19/09.

### 🔑 CONNEXIONS CLIENTES — APPLIQUÉ LE 19/09/2026
> Demande du gérant (« tu peux savoir les gens qui se connectent ? » → maquette
> `docs/maquettes/connexions-clientes.html` validée « applique »). Journal des connexions à
> l'espace client, LECTURE SEULE (aucun envoi possible, même règle que les Favoris).
- **Stockage** : section `logins` du blob = `{ [email]: { lien, at, n, hist } }` — `lien` =
  dernière demande de lien magique, `at` = dernière ouverture réelle, `hist` = 12 dernières
  ouvertures. **Conservation 90 jours** (purge au fil de l'eau), garde anti-rafale 6 h
  (mémoire + blob) car `/api/espace/me` est appelée souvent. Fonctions `recordEspaceLogin` /
  `getLoginsAll` dans `stock.js`. **Jamais bloquant** : un échec d'écriture ne gêne pas la connexion.
- **Branché sur 3 routes** : `/api/espace/login` (kind "lien"), `/api/espace/verify` (kind
  "ouvert"), `/api/espace/me` (retours, garde 6 h intégrée).
- **Écran** : Gestion → Clients → ⚿ Connexions (`/gestion/connexions`, API `/api/admin/logins`,
  CSS `.cx-*` fin de `globals.css`). KPI : aujourd'hui / 7 jours / distinctes 30 j / « lien
  demandé sans suite » (lien plus récent que la dernière ouverture = cliente qui hésite).
  Lignes enrichies avec les commandes (`getSiteOrders`) : nom + nombre + dernière réf.
  « Dossier → » ouvre `/gestion/crm?q=<email>` (le CRM lit maintenant `?q=` au chargement).
- **CRM** : pastille `🔑 <date>` à côté de `💬 N` sur chaque cliente (fetch `/api/admin/logins`).
- **RGPD** : section « 6 bis. Espace client » ajoutée dans `/confidentialite` (e-mail + horaires,
  90 jours, jamais publicitaire). Le journal démarre vide : il se remplit à partir du déploiement.

### 💗 FAVORIS RANGÉS DANS LE COMPTE CLIENT — APPLIQUÉ LE 15/09/2026
> Demande du gérant : « sur les autres sites les clients mettent en favoris et ça va directement
> dans leur compte, est-ce qu'on peut faire la même chose ? » → maquette
> `docs/maquettes/favoris-compte.html` validée (« applique »), puis construit.
- **Deux endroits, volontairement.** Le ♡ écrit dans le **navigateur** (`localStorage`, clé
  `niv-wishlist`) — ça marche sans compte et l'affichage est instantané — **et**, si la cliente est
  connectée, dans son **compte** (`POST /api/favoris {action:"toggle"}`, « tiré et oublié » : si
  l'appel échoue, le cœur fonctionne quand même).
- **LA FUSION EST LE CŒUR DU SYSTÈME** : personne ne se connecte AVANT de mettre un cœur. Quand la
  page `/favoris` détecte une session, elle envoie les favoris du navigateur
  (`POST {action:"merge"}`) → `mergeFavoris` **n'ajoute que ce qui manque, ne supprime jamais rien**
  → message vert « N favoris ont été ajoutés à votre compte ». Puis le navigateur est réaligné sur
  le compte pour que le ♡ reste allumé partout. **Ne jamais retirer cette fusion** : sans elle, une
  visiteuse qui met 3 cœurs puis se connecte perd tout.
- **Stockage** : section `favoris` du blob catalogue = `{ [email]: { slugs:[...], at } }`, plafond
  **200 par cliente**. Fonctions dans `stock.js` : `getFavoris` / `toggleFavori` / `mergeFavoris` /
  `getFavorisAll`. Écriture ciblée (`persistCatalog(data, ["favoris"])`).
- **L'e-mail vient TOUJOURS de la session signée** (`readSession`, cookie `niv_espace`), jamais du
  corps de la requête → impossible de lire ou modifier les favoris de quelqu'un d'autre. Pas
  connectée = `{ loggedIn:false }` **sans erreur** (le site continue de marcher).
- **Prix et noms relus dans le catalogue en direct** (`getCatalog`) à chaque affichage : un prix
  changé dans Gestion se met à jour tout seul, un produit masqué/supprimé disparaît des favoris.
  Jamais de vieux prix ni de lien mort (même principe que les guides « Idées & conseils »).
- **Gestion → Clients → ♥ Favoris des clientes** (`/gestion/favoris`, API `/api/admin/favoris`) :
  chiffres clés, classement des créations les plus mises de côté, clientes par création (dépliable),
  export Excel/CSV/PDF via `exportRows`. **LECTURE SEULE — aucun e-mail ne part d'ici**, même règle
  que les alertes « retour en stock » : les envois passent par Clients → Messages clients.
- ⚠️ Un favori n'apparaît dans Gestion que si la cliente était **connectée** : ceux gardés dans un
  navigateur anonyme restent invisibles jusqu'à sa connexion. C'est dit sur l'écran.
- **♡ PARTOUT — APPLIQUÉ LE 15/09/2026** (« je clique à l'intérieur, la cliente elle peut pas
  mettre j'aime… faut que ça soit partout ») : le cœur n'était QUE sur les vignettes
  (`ProductCard`), donc absent de l'endroit qui décide — **la fiche produit**. Un seul composant,
  **quatre formes** (prop `variant`) :
  · `vignette` — pastille sur la photo (boutique, accueil, /offres, style-1/2/3, « Vous aimerez
    aussi », **les 2 bandeaux de l'accueil**) ;
  · `titre` — pastille à droite du **H1 de la fiche** (`.pd-titrerow`) ;
  · `ligne` — lien discret **« ♡ Garder pour plus tard »** sous « Ajouter au panier » ;
  · `mur` — petite pastille sur les tuiles du **mur de l'atelier**, visible quand la rangée s'arrête.
  ⚠️ **PAS sur la grande photo de la fiche** : la barre de l'aperçu de gravure (`.ee-toolbar`,
  verres/cristaux/modèles) occupe déjà les coins haut ET bas de `.gallery-main` — le cœur aurait été
  recouvert. D'où la place à côté du titre.
  **Tous les cœurs de la page s'allument ensemble** : chaque bouton écoute l'événement
  `niv-wishlist-change` (avant, il ne lisait `localStorage` qu'au montage).
- **GRILLES DES GUIDES « Idées & conseils »** : elles sont rendues en **un seul bloc HTML côté
  serveur** (piège documenté : y mettre un composant React cassait l'hydratation des 9 pages).
  Donc `grilleHtml` écrit un `<button data-fav-slug/-name/-image/-price>` et
  **`src/components/FavorisHydrate.jsx`** (n'affiche rien) le branche sur la même mécanique.
  **Ne pas y remettre de composant React.**
- **Fichiers** : `src/lib/stock.js` (section favoris) · `src/app/api/favoris/route.js` ·
  `src/app/api/admin/favoris/route.js` · `src/app/favoris/page.jsx` ·
  `src/components/WishlistButton.jsx` (4 formes) · `src/components/FavorisHydrate.jsx` ·
  `src/components/ProductCard.jsx` · `src/components/ProductDetail.jsx` (titre + ligne) ·
  `src/components/home/BandeauAccueil.jsx` (+ `prixBandeau().valeur`) ·
  `src/components/home/MurAtelier.jsx` (+ `prixValeur` dans `src/app/page.jsx`) ·
  `src/lib/guideHtml.js` · `src/app/idees/[slug]/page.jsx` · `src/app/gestion/favoris/page.jsx` ·
  NAV d'`AdminShell` · CSS `.fav-*` et `.fv-*` en fin de `globals.css`.
- **Pas encore fait, à proposer plus tard** : « prévenez-moi si le prix baisse » sur un favori
  (c'est là qu'est l'argent, mais il faut son accord — aucun e-mail automatique aujourd'hui).

### 💍 GRAVURE DES BIJOUX — TRANCHÉ ET APPLIQUÉ LE 14/09/2026 (À LIRE AVANT DE TOUCHER UN BIJOU)
> 📄 **`docs/etat-bijoux.md` = l'état exact des 32 bijoux** : prix du code, prix barré, prix payé,
> chaque champ de gravure avec son supplément, emballages, poids/livraison, et les points à
> surveiller. **FICHIER GÉNÉRÉ** : le régénérer avec **`npm run etat-bijoux`** après toute
> modification de `src/lib/products.js`. Ne jamais l'éditer à la main.
- ⛔ **L'ADMIN PRIME TOUJOURS SUR LE CODE** (`applyOverride` dans `catalog.js`) : prix, options
  (`variants`), champs de gravure (`personalizationFields`), photos, masquage. **Donc le code ne dit
  pas ce que la cliente voit.** Avant d'affirmer quoi que ce soit sur une fiche : regarder la fiche
  en ligne (ou demander une capture), pas seulement `products.js`. Si une correction de code ne se
  voit pas en ligne, c'est qu'un réglage admin la recouvre → le corriger dans Gestion.
- 🔴 **INCIDENT À NE PAS REPRODUIRE (Bracelet Homme Tressé)** : ses champs de gravure n'apparaissaient
  que si le nom de l'option contenait « Avec » (`variantContains`). Les options ayant été renommées
  en simples couleurs depuis l'admin, **la fiche « à graver » n'avait plus AUCUN champ** — titre
  « Personnalisation — gravure » vide, bracelet achetable sans texte. **Ne plus jamais faire dépendre
  une gravure du NOM d'une option.**
- ⛔ **AUCUN CHAMP PAYANT MASQUABLE** : un champ facturé derrière `showIfField` (case « Sans / Avec
  gravure ») garde sa valeur quand il se cache → un texte saisi puis caché restait **facturé 3 € sans
  rien afficher**. Les champs de gravure payants doivent être **facultatifs et toujours visibles**.
- ✅ **LE GABARIT À COPIER** (appliqué aux 3 bijoux à cœur le 14/09) : pas de variante « Sans / Avec
  gravure », une option par finition (couleur), puis
  `engravingPricing: { textKeys: ["recto", "verso"], textExtra: 3 }` + deux champs `optional: true`
  toujours visibles, libellés **« Texte au recto (+3 €) » / « Texte au verso (+3 €) »**, une `note`
  qui dit « laissez vide pour un bijou sans gravure », et le champ `police`.
  Le supplément est chiffré **APRÈS** la remise bijoux (+3 € pile) : le passer en variante le ferait
  dériver à +2,70 / +3,60 € à cause du −10 %.
  ⚠️ En retirant des variantes, **GARDER LES IDENTIFIANTS EXISTANTS** (même s'ils finissent par
  `-sans`) : les changer casse les paniers en cours et l'historique des commandes.
- **Corrigé le 14/09** : Collier Double Cœur (les faux « Ligne 1/2/3 » → recto/verso) · Bracelet Cœur
  T-bar · Bracelet Cœur grosse chaîne → tous en recto/verso à 3 € la face. Bracelet Homme Tressé :
  gravure toujours affichée. Bracelet cordon à plaque : **prix baissé à 17,91 €** (code 21,90 →
  barré 19,90). Prix des 3 bijoux à cœur : nu 22,41 / 30,51 € · 1 face +3 € · 2 faces +6 €.
- **Ce que font les autres (recherche 14/09)** : chez les boutiques de personnalisation en ligne
  (Petits Trésors, Aismée, Mon Espiègle Tribu, CadeauGravure, Merci Maman), la **1re gravure est
  comprise dans le prix** et seule la 2e face est payante (Petite Gravure : verso +7 €). Idem verres
  (Zephyr Paris « aucun coût supplémentaire »), cristaux (photo incluse, socle payant), porte-clés.
  Seules les **bijouteries classiques** (Histoire d'Or, Cleor, Marc Orian, Carador) facturent la
  gravure 8-16 € la face — ce n'est pas notre modèle.
- ⛔ **5 BIJOUX NE SE GRAVENT PAS DU TOUT** (rappel ferme du gérant, 15/09/2026, captures à
  l'appui) : Bracelet Cœur argenté · Bracelet Maille Trombone doré · Bracelet Ange · Collier Cœur
  scintillant doré · Collier Perle solitaire. Aucun champ de personnalisation, ils se vendent tels
  quels. **Ne JAMAIS leur ajouter de gravure** et ne jamais les compter comme « gravure incluse » —
  c'était une erreur de mon inventaire, corrigée : la colonne « Gravure » de `docs/etat-bijoux.md`
  distingue maintenant **payante / comprise dans le prix / pas de gravure**.
- ✅ **TRANCHÉ LE 18/10/2026 (gérant : « Tu mets tout à trois euros, les gravures, y a pas offert le premier »)** :
  sur TOUS les bijoux, chaque texte gravé (face, page, pendentif) coûte **+3 €**, aucune première gravure offerte,
  tous les champs de texte facultatifs avec « (+3 €) » dans le libellé (`textKeys` + `textExtra: 3`). Photos gravées
  (+8 €) et motifs (1er offert) inchangés. 11 fiches corrigées, anciens prix dans `docs/prix-historique.md`.
  Collier Enveloppe : l'option « Recto / Recto-Verso » est retirée (ids `env-recto-*` gardés, couleurs seules).
  La question ci-dessous est donc RÉGLÉE.
- (historique) ❓ **QUESTION OUVERTE, NE PAS TRANCHER SEUL** : sur les 32 bijoux — **19 font payer la gravure,
  8 la comprennent dans le prix, 5 ne se gravent pas** (liste exacte dans `docs/etat-bijoux.md`,
  colonne « Gravure »). Le gérant a dit le 13/09 « y a que le premier gravure gratuit après c'est
  payant », mais la règle plus ancienne du §10 4bis dit « GRAVURE = TOUJOURS PAYANTE, JAMAIS
  INCLUSE ». **Les deux ne peuvent pas être vraies : lui demander laquelle est la bonne** avant
  d'aligner quoi que ce soit. Il a demandé le 14/09 de ne corriger **que** les fiches qu'il désigne.
- **Restent au vieux système** (« Sans / Avec gravure » ou case +3 €), à ne toucher que sur sa
  demande : Bracelet Homme Identité (Gourmette) · Bracelet Homme Acier & Silicone · Collier Cœur &
  Zircon doré · Bracelet cordon à plaque · Bracelet homme cuir & plaque · Bracelet perles à pastille
  (+ hors bijoux : Bougeoir Fleur de Lotus, Support téléphone ajouré).
- 🏷️ **NOUVEAUX NOMS DES 32 BIJOUX — PRÊTS, PAS APPLIQUÉS (15/09/2026)** : il a demandé des noms
  « amour romantique » inspirés des grandes boutiques, puis **« enregistre ces noms, quand je te
  dirai tu les changeras »**. Les 32 noms sont dans **`docs/noms-bijoux-proposition.md`** (tableau
  + liste slug → nouveau nom, prête à appliquer). Ex. Collier Double Cœur → **Collier Cœur à Cœur**,
  Collier Couple Cœur → **Collier Toi & Moi**, Bracelet Papillon → **Bracelet Envolée**, gourmette
  homme → **Bracelet Le Serment**.
  ⛔ **À l'application : changer UNIQUEMENT le champ `name`.** Ne toucher ni au `slug` (l'adresse
  de la fiche : la changer casse les liens partagés, le référencement acquis et le flux Google
  Merchant Center), ni au `title` (le titre Google porte les mots-clés). Garder le mot
  « Collier »/« Bracelet » devant le nom poétique : le `name` s'affiche aussi dans le panier, les
  e-mails de commande et Gestion. Puis `npm run build` + `npm run etat-bijoux`.
- 🧊 **APERÇU 3D DES BIJOUX (chantier ouvert le 14/09/2026)** : le site dessine déjà lui-même des
  aperçus 3D (`Engrave3D`, `EngraveHeart3D`, `EngravePlate3D`, `EngraveGourmette3D`, `EngraveBook3D`,
  `EngraveEnvelope3D` — 9 bijoux les ont). 18 bijoux gravables n'en ont pas. Il a demandé **une
  maquette par produit**, en commençant par le cœur : **9 maquettes livrées**
  (`docs/maquettes/apercu3d-<slug>.html`, générateur `tools/maquettes/coeur3d.mjs` + gabarit),
  **en attente de son retour — RIEN d'appliqué au site**. Le gabarit du fichier : three.js intégré
  (bundle construit depuis `node_modules`, sans import), photos intégrées, prix/champs lus dans
  `products.js`. Suite prévue quand il le dira : pastille ronde, plaques de bracelet, puzzle.
  Consigne du 14/09 : « tu publies rien » → maquettes seulement, pas d'artifact, pas de fiche modifiée.


### 💍 11 BIJOUX AJOUTÉS LE 01/09/2026 — RÈGLES À RÉUTILISER
> Produits Nihaojewelry ajoutés depuis ses photos : `collier-double-coeur`, `collier-coeur-plaques`,
> `collier-3coeurs`, `bracelet-coeur-chaine`, `bracelet-cordon-plaque`, `collier-medaillon-pivotant`,
> `bracelet-homme-plaque-cuir`, `collier-pastille`, `collier-coeur-grave`, `bracelet-perles-pastille`.
- **LA PHOTO DOIT CHANGER QUAND ON CHOISIT UNE COULEUR** (demande ferme : « si t'as pas de photo tu
  fais rien »). Mettre `image:` sur CHAQUE variante de couleur, et **cette URL doit aussi figurer dans
  `product.images`**, sinon la bascule ne se fait pas. À vérifier sur tout nouveau produit à couleurs.
- **Prix bijou** : le prix affiché se calcule `roundTo90(prixCode × 0,9) × 0,9` (remise bijoux −10 %
  dans `catalog.js`), avec `roundTo90(n) = Math.round(n − 0,9) + 0,9`. Ex. 37,90 → 30,51 · 33,90 → 27,81.
  Toujours **chercher les prix du marché** avant de fixer un prix (« regarde sur Internet »).
- **Gravure = supplément payant**, jamais incluse (cf. §10 4bis) : `engravingPricing` avec
  `textKeys`+`textExtra` par zone, ou `flatExtras:[{key:"gravure",value:"oui",amount:3}]` + champ
  `select` piloté par `showIfField`/`showIfValue`.

### 💰 CAGNOTTE — ANNULATION ET REMBOURSEMENT (corrigé le 01/09/2026)
`reverseCagnotteForOrder(order)` dans `stock.js` : quand une commande passe en **annulée** ou est
**remboursée**, le cashback gagné est retiré ET la cagnotte dépensée est rendue. Appelé par
`/api/admin/refund` et `/api/admin/orders` (statut `annulee`). Idempotent (clé `${ref}:annulation`),
ne descend jamais sous zéro.

### 📣 NEWSLETTER — RÈGLES DU GÉRANT
- **NE JAMAIS écrire le nombre de nouveautés** dans le texte (« nos 8 nouveautés ») : règle ferme.
- Toujours **montrer la maquette d'abord**, puis lui envoyer **à lui seul** pour contrôle, et
  n'envoyer à la liste qu'après son accord explicite.
- Relance = **uniquement les non-ouvreuses qui n'ont pas commandé**, avec un **objet différent**,
  via l'écran de résultats de campagne (`NewsletterAdmin`). Rappeler que les **clics sont fiables**
  mais que les **ouvertures ne sont qu'un ordre de grandeur**.

### ✦ OFFRE « GRAVURE OFFERTE » — CONSTRUITE ET ÉTEINTE (11/09/2026)
> Demande du gérant : « dans admin tu mets cette option, comme pour le mode vacances, quand j'ai
> besoin j'active ; pour un mois ; que pour les gens qui ont pas commandé et qui sont inscrits ;
> adapte les mails par rapport à la date d'inscription ».
- **Écran** : Gestion → Marketing → ✦ Offre gravure offerte (`/gestion/offre-gravure`) — case
  Activer, début, fin, code, montant, « inscrites depuis au moins X jours » (3 par défaut), rappel
  du cadeau, bouton **« Ouvrir pour un mois »** et bouton **« Envoyer maintenant »**. Chiffres clés :
  à servir / en attente / déjà reçu.
- **Réglage** `settings.gravureOfferte` (enabled:false par défaut, sanitizé dans `/api/admin/settings`).
  **ÉTEINTE = rien ne part jamais.** Ne JAMAIS l'activer sans sa demande.
- **⛔ RIEN SUR LE SITE** (sa demande) : ni bandeau, ni encart de fiche. **L'offre n'existe que dans
  l'e-mail**, donc un client qui a déjà acheté ne peut pas tomber dessus.
- **Qui la reçoit** : inscrites à la newsletter **sans AUCUNE commande** (toute adresse présente
  dans les commandes est exclue), **sans DEVIS ni facture reçus** (règle du gérant 20/09/2026 :
  « il faut pas envoyer aux gens à qui on a envoyé un devis » — exclusion via `listQuotes` dans
  `runOffreGravureJob`), **inscrites depuis plus de 3 jours** (les nouvelles viennent de
  recevoir BIENVENUE10). Celles qui atteignent les 3 jours **pendant** l'offre sont servies au fil
  de l'eau. **Une seule fois par personne** (section `offreGravure` = {email: ts}).
- **Le texte s'adapte à l'ancienneté** (`ouverturePhrase` dans `src/lib/offreGravure.js`) :
  < 14 j « il y a quelques jours » · < 30 j « quelques semaines » · < 90 j « depuis un moment » ·
  ≥ 90 j « cela fait un moment que vous nous suivez de loin » · date inconnue « nos abonnées ».
- **Fichiers** : `src/lib/offreGravure.js` (offreActive / ouverturePhrase / joursDepuis /
  offreGravureEmail) · `runOffreGravureJob({dryRun})` dans `src/lib/jobs.js` · appelée par le
  **heartbeat du site** (1×/jour, verrou `claimJob("offreGravure")`) · API `/api/admin/offre-gravure`
  (GET état + comptes, POST `{action:"send"}`) · page `/gestion/offre-gravure` · CSS `.og-*`.
- ✅ **UN CODE PAR CLIENTE, UNE SEULE UTILISATION — APPLIQUÉ LE 17/09/2026** (demande du gérant :
  « il faut que les clients utilisent qu'une fois le code », puis « on fait un code par client »).
  **Avant, c'était un trou** : un seul code commun créé en `reusable: true` → illimité et
  **partageable** (une inscrite pouvait le donner à qui elle voulait). Maintenant chaque cliente
  reçoit **SON** code (`GRAVURE-A7K2`, `GRAVURE-M4P9`…) avec **trois verrous**, tous vérifiés
  **côté serveur** (`/api/promo-validate` ET `/api/checkout`) donc incontournables :
  1. **`email`** (nouveau champ de `setPromoCode`) — le code ne marche QUE pour l'adresse à
     laquelle il a été envoyé. Autre adresse → `wrongEmail`, message cliente « Ce code est réservé
     à l'adresse e-mail à laquelle il a été envoyé ». **Adresse vide = bloqué** (pas de remise par
     défaut). Un code sans `email` reste OUVERT (ambassadeurs inchangés).
  2. **`reusable: false`** — une seule utilisation, mémorisée sur l'e-mail (`recordCodeUsage` au
     webhook Stripe, + l'e-mail saisi au panier, pour qu'en changer au paiement ne serve à rien).
  3. **`days`** calculé sur la **date de fin de l'offre** → le code MEURT avec l'offre, même s'il fuite.
  · Codes générés dans `runOffreGravureJob` (`src/lib/jobs.js`) : préfixe réglable (`o.code`) +
    5 caractères tirés d'un alphabet **sans 0/O/1/I/L** (recopiable à la main), unicité vérifiée
    contre les codes existants, et **le code est créé AVANT l'envoi** (jamais de promesse creuse ;
    si la génération échoue, la cliente est simplement sautée).
  · Le code est gardé **à côté de l'adresse** (`markOffreGravureSent` accepte `{email, code}`,
    section `offreGravure` = `{email: {at, code}}`, ancien format `{email: ts}` toujours lu) → on
    retrouve son code si elle écrit « mon code ne marche pas ».
  · L'écran Promotions ne passe PAS `email` à `setPromoCode` → ré-enregistrer un code nominatif à
    la main **conserve** son verrou (pas de déverrouillage accidentel).
  · ⚠️ **Conséquence à connaître** : la liste de Promotions va se remplir d'un code par cliente
    servie. C'est normal. Un nettoyage des codes expirés reste à faire si ça gêne.
  · 17 vérifications de logique passées au vert (unicité sur 500 codes, majuscules/espaces
    normalisés, mauvaise adresse refusée au panier ET au paiement, expiration calée sur la fin).
- **Le code promo est créé pour de vrai** avant l'envoi (règle : aucune promesse qui ne marche pas
  au paiement) et **un code déjà réglé à la main n'est jamais écrasé**.
- **⚠️ LE SUPPLÉMENT DE GRAVURE N'EST PAS TOUJOURS DE 3 € (remarque du gérant, 11/09/2026)** —
  relevé dans `products.js` : `collier-plaque-acier` recto **inclus** + verso **+5 €** + photo
  **+8 €** (`perExtraPage`/`photoSurcharge`) · `collier-medaillon-livre` **3 pages × 5 €** (15 €) ·
  `collier-coeur-plaques` **3 zones × 3 €** · recto-verso divers **2 × 3 €** · cristaux **texte
  +5 €** (la photo 3D est incluse, le socle LED 19,90 € n'est PAS de la gravure) · verre à whisky
  face+fond **+7 €**. Un code à −3 € n'offre donc PAS « la gravure » partout.
  **Il ne veut PAS offrir toutes les pages.**
- ✅ **RÈGLE TRANCHÉE PAR LE GÉRANT LE 11/09/2026** (maquette `docs/maquettes/regle-gravure-offerte.html`,
  artifact https://claude.ai/code/artifact/f97064b3-4f31-4e45-850c-e3644b0b1590, version 2) :
  · le code offre **UNE gravure, une seule, à son PRIX RÉEL** (3 € ou 5 € selon la pièce) —
    **AUCUN plafond fixe** : « ça dépend des produits de toute façon » ;
  · sur les **bijoux, les cristaux ET les cadeaux gravés** (porte-clés, pièce laiton — il a dit oui) ;
  · **verres, flûte, carafe HORS OFFRE** (leur port coûte déjà cher) ;
  · **un seul cadeau par commande**, même avec plusieurs bijoux au panier ;
  · **restent payants** : les pages/zones suivantes, la photo gravée (+8 €), le socle LED (19,90 €) ;
  · **pas de minimum d'achat** (un seuil à 25 € reste possible s'il change d'avis) ;
  · phrase cliente : **« Gravure offerte sur les bijoux et le cristal. »**
- ✅ **LA RÈGLE EST CODÉE — 17/09/2026** (le gérant a repris le sujet : « en fait c'est une gravure
  offerte pour n'importe quel produit »). **Changement par rapport au 11/09 : les VERRES ne sont plus
  exclus** — n'importe quel produit. Mécanique :
  · `prixPremiereGravure(product, fields, variantId)` dans `src/lib/engravingPrice.js` = le prix
    d'UNE gravure sur cette pièce (textExtra / pageText / perExtraPage / modeleSubExtra / flatExtra
    de gravure), **0 si rien de payant**. Exclus : la **photo** (`photoSurcharge`), les **motifs
    suivants**, et tout flatExtra **physique** (avec `stockId` ou `weight` : socle LED, coffret).
    Vérifié sur les 38 produits gravables : **jamais plus que le supplément réellement facturé**.
  · Un code porte `kind: "gravure"` (nouveau champ de `setPromoCode`). Au paiement
    (`/api/checkout`), la remise n'est PAS `value` mais **le prix de la première gravure payante
    trouvée dans le panier** (ordre du panier), coupon Stripe « Gravure offerte (CODE) ». Sans
    gravure payante → aucune remise. Au panier (`/api/promo-validate` reçoit maintenant `items`),
    on annonce la vraie remise ; sans gravure → `noEngraving`, message « ajoutez un texte à graver ».
  · `o.montant` de l'écran n'est plus qu'un **montant de secours** (libellé changé).
- ✅ **E-MAIL ADAPTÉ À CHAQUE CLIENTE (17/09/2026)** : ancienneté (5 phrases) + **son code** + **ses
  favoris** (`getFavoris(email)`, nom/photo/prix lus dans `getCatalog()` à l'envoi ; photos rendues
  absolues) — sinon 3 idées (`IDEES` dans `jobs.js` : plaque acier, cristal vertical, porte-clés cuir,
  verre à vin). Formulation « sur votre première pièce gravée — quelle qu'elle soit » + phrase
  « votre code est personnel ». Pas de prénom : les inscrites n'ont qu'un e-mail et une date.
- ✅ **NETTOYAGE DES CODES (17/09/2026)** : `purgeExpiredPromoCodes()` supprime les codes
  **nominatifs** (avec `email`) **expirés ou déjà utilisés** — jamais un code ouvert (BIENVENUE10,
  ambassadeurs, codes à la main : ils portent stats et commissions). Lancé à chaque passage réel de
  `runOffreGravureJob` + bouton « Nettoyer les codes expirés » + KPI « Codes personnels actifs »
  (`POST /api/admin/offre-gravure {action:"purge"}`).
- 🚀 **LANCÉE LE 20/09/2026 — 49 E-MAILS PARTIS ENTRE 9 H 25 ET 9 H 27 (heure française), 0 échec.**
  Réglage : `enabled:true`, `start: 2026-09-20`, `end: 2026-10-20`, préfixe `GRAVURE`, cadeau coché.
  Ciblage vérifié : buyers + devis + vrais échanges exclus (Ludovic, Aurore, Audrey absents).
  1 inscrite « en attente » (< 3 jours) et les prochaines partent seules via le battement, jusqu'au 20/10.
  **Idées de l'e-mail** (sans favoris) : plaque acier · cristal vertical · **Bracelet Femme Cœur**
  (le porte-clés a été retiré à la demande du gérant le 20/09, « un bijou femme à graver »).
  · 🔴 **INCIDENT DU PASSAGE DE 9 H 00** : le battement a créé les 49 codes puis **aucun e-mail n'est
    parti** (0 trace, erreur Gmail avalée par `sendClientMail`). Constaté via la boîte d'envoi de
    l'atelier (vide) et le compteur « déjà servies » à 0. Corrigé dans la foulée (commits `b4cfc42`,
    `10ae652`) : `sendClientMail` garde l'erreur Gmail · `gmailAccessToken` **met le jeton en cache**
    (avant : une demande de jeton à Google PAR e-mail — cause la plus probable en série) ·
    `runOffreGravureJob` note échecs + erreurs (section `jobNotes`, visible dans
    `GET /api/admin/offre-gravure → dernierPassage`), **réutilise un code nominatif encore valide**
    (pas de doublon), **mémorise chaque envoi réussi aussitôt** (un passage coupé ne ressert jamais
    personne), et accepte `POST {action:"test", to}` (un seul envoi, rien mémorisé — le gérant
    reçoit les tests dans la boîte de l'atelier, ne pas en abuser).
  · Battement : verrou pris **seulement si l'offre est ouverte** (clé `offreGravureJob`, commit
    `05a35b6`) → une ouverture à heure fixe marche. Pour détecter un déploiement sans envoyer de
    test : `curl -s https://nivcreation.fr/ | grep -o 'buildId\\":\\"[A-Za-z0-9_-]*'`
    (les déploiements poussés à la suite sortent l'un après l'autre, ~4 min chacun).
  · Maquette validée des 2 e-mails : `docs/maquettes/offre-gravure-emails.html`. **Pour arrêter** :
    décocher Activer.
- ⏸️ **MISE EN PAUSE LE 25/09/2026** (« tu peux arrêter là, on va attendre, je te relancerai ») :
  `enabled:false` posé par `POST /api/admin/settings` (dates 20/09→20/10 conservées). Les 53 codes
  déjà donnés RESTENT valables (ils ne dépendent pas de ce réglage). Dernier envoi : 25/09 9 h 15.
  **REPRISE = LUI** : Gestion → Marketing → Offre gravure → cocher « Activer » → Enregistrer →
  les inscrites en attente sont servies **dans la foulée** (appel `send` automatique à l'activation),
  puis le battement continue chaque jour. Une date de fin déjà passée est effacée à l'activation
  (fin vide = envois tant que c'est coché). Ne jamais réactiver sans sa demande.
- ✅ **UN MOIS PAR CLIENTE (25/09/2026)** : avant, tout le monde avait la fin commune `o.end` → une
  inscrite servie le 25/09 n'avait que 25 jours. Maintenant **30 jours à compter de SON e-mail**
  (`OFFRE_GRAVURE_JOURS` dans `offreGravure.js`) : date écrite dans l'e-mail (`finPerso`) et code
  (`days: 31`, pour couvrir toute la journée annoncée). Les 3 servies les 22, 24 et 25/09 gardent
  le 20/10 (question « les allonger ? » posée, pas tranchée).
- ⛔ **LANCEMENT = UNIQUEMENT SUR DEMANDE EXPLICITE DU GÉRANT**, par l'autre conversation, en suivant
  **`docs/messages/offre-gravure-lancement.md`** (5 étapes ; décocher « cadeau » si le mode délai
  allongé est éteint ; annoncer le nombre d'envois AVANT de cliquer). L'offre est **éteinte**.
- **Ce que font les autres (recherche 11/09/2026)** : le modèle du marché FR est **la 1re gravure
  incluse, les faces suivantes payantes** (Atelier Aismée : recto offert, verso payant — c'est déjà
  le modèle du collier plaque acier). Nomination : gravure offerte **1 par client**, avec **minimum
  d'achat** (£39 / $59), hors articles soldés, non cumulable. Plusieurs boutiques (Emotion Gravure,
  Atelier de Famille) annoncent « gravure offerte » comme argument permanent, pas comme promo.
  → Une gravure par commande est la norme ; un minimum d'achat est courant et reste à trancher.
- **Maquette des 3 e-mails de la séquence** : `docs/maquettes/emails-relance-inscrites.html`
  (artifact https://claude.ai/code/artifact/1bb3b4e1-13b5-440f-9c55-9d92d0bcfe70). Les e-mails 2 et 3
  ne parlent QUE des bijoux, du cristal et des cadeaux gravés — **jamais des verres ni de la carafe**
  (leur port coûte trop cher pour être offert). Le cadeau surprise du colis est annoncé, avec le
  choix au paiement (surprise / plutôt femme / plutôt homme).
