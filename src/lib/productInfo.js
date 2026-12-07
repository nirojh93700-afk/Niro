// =============================================================================
// Informations détaillées par produit (issues de tes métachamps Shopify)
// -----------------------------------------------------------------------------
// Pour chaque produit (par slug) :
//   material : Taille & Matériaux
//   usage    : Personnalisation & Entretien
//   returns  : Expédition & Retour (politique de retour spécifique au produit)
// Affiché en sections dépliables sur la fiche produit.
// Texte libre — les retours à la ligne sont conservés à l'affichage.
// =============================================================================

// Fiche commune aux porte-stylos Coupe du Monde (un produit par pays).
const WORLDCUP_PEN_INFO = {
  material: `Taille & Matériaux
- Porte-stylo de bureau, motif spécial Coupe du Monde 2026.
- Bois découpé au laser, aux couleurs de la nation.
- Le stylo n'est pas inclus. Livré à plat (montage simple).`,
  usage: `Utilisation & Entretien
- Assemblage en quelques secondes (pièces à clipser).
- Dépoussiérer avec un chiffon doux et sec ; ne pas immerger.`,
  returns: `Expédition & Retour
- Expédié à plat en lettre suivie, soigneusement protégé.
- Fabriqué à la demande = non remboursable une fois la découpe lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
};

// Fiche commune aux cristaux photo 3D (bloc vertical / horizontal).
const CRISTAL_INFO = {
  material: `Taille & Matériaux
- Cristal optique K9 haute pureté (le cristal des cadeaux haut de gamme).
- 4 tailles : Petit (~0,5 kg), Moyen (~0,8 kg), Grand (~1,4 kg), XL (~2,3 kg).
- Format vertical (portrait) ou horizontal (paysage), selon la version choisie.
- Gravure photo 3D interne (sub-surface) au laser, réalisée dans notre atelier en France.`,
  usage: `Personnalisation & Entretien
- Envoyez une photo nette et bien éclairée, les visages bien visibles. Plus il y a de personnes, plus il faut un grand cristal pour que chaque visage reste net.
- La gravure 3D met en valeur les personnes (ou l'animal / l'objet) de la photo : le décor d'arrière-plan n'est pas reproduit — c'est cette mise en valeur du sujet qui crée le bel effet 3D.
- Texte à graver en option : vous le placez et le redimensionnez vous-même dans l'aperçu.
- Entretien : dépoussiérer avec un chiffon doux et sec (microfibre). Ne pas immerger, éviter les chocs — le cristal est fragile.
- Astuce : près d'une source de lumière (ou sur un socle lumineux), l'effet 3D est sublimé.`,
  returns: `Expédition & Retour
- Expédié en colis suivi, dans un emballage renforcé (le cristal est fragile).
- Produit personnalisé (gravé à votre photo) = non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
};

// Fiche commune aux porte-clés cristal LED (cœur / rectangle).
const CRISTAL_LED_KEYRING_INFO = {
  material: `Taille & Matériaux
- Porte-clés en cristal optique avec LED intégrée (s'illumine d'une simple pression).
- Forme cœur ou rectangle selon la version choisie.
- Gravure photo 3D interne (sub-surface) au laser, réalisée dans notre atelier en France.
- Pile bouton d'origine incluse (remplaçable).`,
  usage: `Personnalisation & Entretien
- Envoyez une photo nette et bien éclairée, le visage bien visible (une personne rend le mieux sur ce petit format).
- Appuyez sur le cristal pour l'allumer : l'effet 3D ressort superbement dans le noir.
- Entretien : chiffon doux et sec. Ne pas immerger (composant électronique), éviter les chocs.`,
  returns: `Expédition & Retour
- Expédié en colis suivi, soigneusement protégé (le cristal est fragile).
- Produit personnalisé (gravé à votre photo) = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
};

export const productInfo = {
  "plaque-de-naissance-coeur": {
    material: `Taille & Matériaux
- Plaque ronde en bois de tilleul, découpée et gravée au laser.
- Motif « mains en cœur » (parent + bébé), déjà gravé.
- Deux fentes pour glisser le bracelet de naissance de la maternité.
- Livrée avec son chevalet.`,
    usage: `Personnalisation & Entretien
- Personnalisée avec le prénom et la date de naissance (Né le… / Née le…).
- Glissez le bracelet de naissance de bébé dans les deux fentes prévues.
- Dépoussiérer avec un chiffon doux et sec ; ne pas immerger.`,
    returns: `Expédition & Retour
- Fabriquée à la commande et personnalisée : ni reprise ni échangée.
- Fabrication 3 à 5 jours ouvrés, puis expédiée en colis suivi (le délai de livraison dépend du transporteur).`,
  },
  "plaque-de-naissance": {
    material: `Taille & Matériaux
- Plaque en bois de tilleul, découpée et gravée au laser.
- Deux modèles au choix : Fille (cadre ovale festonné) ou Garçon (couronne en corde).
- Livrée avec son chevalet pour la poser sur un meuble.`,
    usage: `Personnalisation & Entretien
- Personnalisée avec le prénom, la date de naissance, le poids, l'heure et la taille.
- Option : photo du bébé gravée discrètement sur le bois.
- Dépoussiérer avec un chiffon doux et sec ; ne pas immerger dans l'eau.`,
    returns: `Expédition & Retour
- Fabriquée à la commande et personnalisée : ni repris ni échangé (article personnalisé).
- Fabrication 3 à 5 jours ouvrés, puis expédiée en colis suivi (le délai de livraison dépend du transporteur).`,
  },
  "collier-enveloppe-message-secret": {
    material: `Acier inoxydable 316L

Pourquoi le 316L
- Acier de bijouterie, qui convient généralement aux peaux sensibles.
- Composition enrichie en molybdène : très bonne résistance à la corrosion et à la transpiration.
- Matière de référence des bijoux en acier : garde son éclat avec un entretien simple.

Caractéristiques techniques
- Pendentif : 23 mm × 14 mm, épaisseur 4 mm — léger et discret.
- Chaîne : 40 cm + 5 cm de rallonge réglable.
- Finitions : Argent (acier brossé) ou Or rose (revêtement PVD haute durabilité).
- Plaque intérieure amovible, prête à graver.`,
    usage: `Comment porter et entretenir votre collier locket

Au quotidien
- Mettez parfum, crème et laque avant votre collier.
- Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout la finition or rose.

Ouvrir la pochette
- L'enveloppe s'ouvre via une charnière fluide — soulevez délicatement le rabat.
- Sortez la plaque intérieure pour la gravure ou pour la remplacer plus tard.
- Refermez en clipsant doucement — fermeture sécurisée.

Entretien
- Essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien.
- Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Conditions adaptées au produit personnalisé

Si vous avez fait graver votre message
- Le pendentif est personnalisé → non remboursable après gravure (article L221-28).
- Annulation possible dans les 24 h après la commande, avant le démarrage de la gravure.

Si vous commandez le collier seul (sans gravure)
- Droit de rétractation 14 jours (article L221-18).
- Retour dans l'emballage d'origine, non porté.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "collier-medaillon-coeur-ouvrable": {
    material: `Acier inoxydable 316L

- Acier de bijouterie, qui convient généralement aux peaux sensibles.
- Médaillon cœur ouvrable, 5 faces gravables.
- Chaîne 50 cm.
- Finitions : Argent, Doré ou Bicolore (Or & Argent).
- Livré dans une élégante boîte cadeau noire.`,
    usage: `Personnalisation & entretien

Personnalisation (5 faces)
- Couverture + 3 pages intérieures + dos (15 caractères max par face).
- Sur chaque face : un texte, une photo gravée, ou rien — vous combinez librement.
- Pour une photo gravée : choisissez une image nette, bien éclairée et contrastée.

Entretien
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Conditions adaptées au produit personnalisé

Si vous avez fait graver un texte ou une photo
- Médaillon personnalisé → non remboursable après gravure (article L221-28).
- Annulation possible dans les 24 h après la commande, avant le démarrage de la gravure.

Annulation
- Dans les 24 h : remboursement intégral.
- Au-delà, avant gravure : remboursement moins 10 € de frais (designer affecté).
- Après gravure : non remboursable.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-homme-identite-gourmette": {
    material: `Acier inoxydable 316L

- Chaîne gourmette à gros maillons cubains.
- Plaque rectangulaire lisse, gravable au laser.
- Fermoir mousqueton sécurisé.
- Ne noircit pas, résiste à l'oxydation.`,
    usage: `Personnalisation & entretien

Personnalisation
- Indiquez le texte à graver (prénom, date, initiales, message) et la police souhaitée.
- Réalisé sur commande dans notre atelier français.

Entretien
- Mettez parfum, crème solaire et gel hydroalcoolique avant votre bracelet. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Conditions adaptées

Version AVEC gravure (personnalisée)
- Non remboursable après gravure (article L221-28).
- Annulation possible dans les 24 h, avant le démarrage de la gravure.

Version SANS gravure (standard)
- Droit de rétractation 14 jours (article L221-18), non porté, emballage d'origine.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-homme-acier-silicone": {
    material: `Acier inoxydable + gel de silicone souple

- Plaque argentée ou noire au choix, gravable au laser.
- Bracelet silicone confortable au quotidien.`,
    usage: `Personnalisation & entretien

Personnalisation
- Choisissez la couleur de plaque, indiquez le texte à graver et la police.
- Réalisé sur commande dans notre atelier français.

Entretien
- Le silicone ne craint pas l'eau : après la piscine ou la mer, rincez-le à l'eau claire et séchez-le, plaque comprise.
- Essuyez la plaque avec un chiffon doux et sec ; évitez parfums et produits chimiques agressifs.`,
    returns: `Conditions adaptées

Version AVEC texte (personnalisée)
- Non remboursable après gravure (article L221-28).
- Annulation possible dans les 24 h, avant le démarrage de la gravure.

Version SANS texte (standard)
- Droit de rétractation 14 jours (article L221-18), non porté, emballage d'origine.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-homme-cuir-acier": {
    material: `Cuir véritable noir + acier inoxydable 316L

- Plaque gravable au laser (argentée, dorée ou noire).
- Longueur 19,5 cm, boucle de sécurité acier.
- Ne noircit pas, résiste à l'oxydation.`,
    usage: `Personnalisation & entretien

Personnalisation
- Choisissez la couleur de plaque, indiquez le texte (prénom, date, initiales, coordonnées GPS) et la police.
- Réalisé sur commande dans notre atelier français.

Entretien
- Évitez l'eau : retirez-le pour la douche, la baignade et le sport, et mettez votre parfum avant de le porter.
- Essuyez la plaque avec un chiffon doux et sec. S'il a été mouillé, laissez-le sécher à l'air libre, loin d'un radiateur.`,
    returns: `Conditions adaptées

Version AVEC texte (personnalisée)
- Non remboursable après gravure (article L221-28).
- Annulation possible dans les 24 h, avant le démarrage de la gravure.

Version SANS texte (standard)
- Droit de rétractation 14 jours (article L221-18), non porté, emballage d'origine.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "numero-table-arches-bohemes": {
    material: `Bois + acrylique miroir — le mixed media tendance 2026

Bois
- Bois de haute qualité (peuplier ou chêne selon disponibilité), découpé au laser de précision.
- Épaisseur ~3 mm, suffisamment solide pour ne pas se voiler.

Acrylique
- Acrylique premium effet miroir doré, gravé/découpé au laser.
- Hauteur 15 cm pour une visibilité parfaite sans encombrer.

Stabilité
- Socle ovale assorti inclus.`,
    usage: `Mise en scène sur votre table de mariage

Placement
- Au centre de la table : pose stable grâce au socle ovale assorti inclus.
- Hauteur 15 cm : visible sans masquer les convives en face.

Mise en valeur déco
- Posez-le dans un chemin de table en gaze de coton ivoire.
- Entourez d'eucalyptus, de gypsophile et de quelques bougies chauffe-plat.

Personnalisation
- Indiquez le numéro souhaité (ou « Mariés » pour la table d'honneur) et la couleur de l'acrylique.

Après la réception
- Réutilisables : anniversaires, dîners, décoration permanente.`,
    returns: `Conditions adaptées au mariage (urgence événementielle)

Annulation
- Dans les 24 h après la commande : remboursement intégral.
- Au-delà : remboursement moins 15 € (designer affecté).
- Dès le lancement de la fabrication (découpe) : non remboursable (article L221-28).

Commande de dernière minute
- À moins de 15 jours de l'événement, contactez-nous AVANT de commander pour confirmer la faisabilité.
- Livraison express disponible.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "numero-table-eucalyptus": {
    material: `Bois clair + branche d'eucalyptus en relief

Bois
- Bois clair sélectionné (peuplier ou bouleau), découpe laser haute précision.
- Style arche moderne avec ouverture centrale pour le chiffre.

Branche eucalyptus
- Motif découpé en relief, fixé sur le bas du support.

Dimensions
- Hauteur environ 16-17 cm, légère et stable.
- Stable sur surface plane grâce à la base intégrée.`,
    usage: `Style bohème champêtre par excellence

Placement
- Parfait sur tout type de table (ronde, longue, carrée), avec ou sans chemin de table en gaze ou lin naturel.
- Entourez de vraies branches d'eucalyptus + chandeliers.

Personnalisation
- À la commande, précisez le numéro souhaité et la couleur du chiffre (doré, ivoire, noir).
- La branche d'eucalyptus est le motif standard du modèle.`,
    returns: `Produit personnalisé — urgence événementielle

Annulation
- Dans les 24 h après la commande : remboursement intégral.
- Au-delà : remboursement moins 10 €.
- Dès le lancement de la fabrication (découpe) : non remboursable (article L221-28).

Commande tardive
- Moins de 15 jours avant l'événement : nous contacter pour confirmer la faisabilité.
- Livraison express disponible.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "numero-table-arche-geometrique": {
    material: `Bois découpé au laser + chiffre en relief

Bois
- Bois clair sélectionné, découpe laser haute précision.
- Arche bordée d'un motif géométrique ajouré.
- Chiffre en bois foncé contrastant, fixé en relief (effet 3D).

Dimensions et stabilité
- Hauteur environ 16-17 cm, légère et stable.
- Socle inclus : pose stable sur surface plane.`,
    usage: `Une pièce élégante sur vos tables

Placement
- Parfait sur tout type de table (ronde, longue, carrée), avec ou sans chemin de table.
- S'accorde aux décorations élégantes, bohèmes ou champêtres.

Personnalisation
- À la commande, précisez le numéro (ou le nom de table) et, si vous le souhaitez, l'année à graver.
- Le motif géométrique ajouré est le décor standard du modèle.`,
    returns: `Produit personnalisé — urgence événementielle

Annulation
- Dans les 24 h après la commande : remboursement intégral.
- Au-delà : remboursement moins 10 €.
- Dès le lancement de la fabrication (découpe) : non remboursable (article L221-28).

Commande tardive
- Moins de 15 jours avant l'événement : nous contacter pour confirmer la faisabilité.
- Livraison express disponible.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "numero-table-feuillage": {
    material: `Bois clair découpé au laser

Bois
- Bois clair sélectionné (peuplier ou bouleau), découpe laser haute précision.
- Épaisseur ~3 mm, panneau avec motif de feuillage gravé.

Dimensions et stabilité
- Hauteur environ 16-17 cm, légère et stable.
- Socle inclus : pose stable sur surface plane.`,
    usage: `Élégance naturelle sur vos tables

Placement
- Parfait sur tout type de table (ronde, longue, carrée), avec ou sans chemin de table.
- S'accorde aux décorations champêtres, bohèmes ou élégantes.

Personnalisation
- À la commande, précisez le numéro (ou le nom de table) et la couleur du chiffre (doré, argenté, noir).
- Le feuillage gravé est le motif standard du modèle.`,
    returns: `Produit personnalisé — urgence événementielle

Annulation
- Dans les 24 h après la commande : remboursement intégral.
- Au-delà : remboursement moins 10 €.
- Dès le lancement de la fabrication (découpe) : non remboursable (article L221-28).

Commande tardive
- Moins de 15 jours avant l'événement : nous contacter pour confirmer la faisabilité.
- Livraison express disponible.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "etiquette-serviette-initiales": {
    material: `Bois clair gravé au laser + cordelette naturelle

- Bois clair (peuplier ou bouleau), découpe et gravure laser de précision.
- Forme fleur avec feuillage gravé, environ 5 cm.
- Cordelette naturelle incluse pour nouer autour de la serviette.`,
    usage: `Le détail qui unifie votre table

À indiquer à la commande
- Les initiales à graver (ex. « O & E ») et la police souhaitée.
- Quantité : choisissez la quantité que vous souhaitez.

Mise en place
- Nouez la cordelette autour de la serviette roulée ou pliée.
- S'accorde à toutes les couleurs de serviettes (lin, bordeaux, bleu…).

Après le mariage
- Réutilisable en étiquette cadeau ou marque-place souvenir.`,
    returns: `Personnalisé aux initiales — conditions adaptées

Annulation
- Dans les 24 h après la commande : remboursement intégral.
- Au-delà : remboursement moins 10 €.
- Dès le lancement de la fabrication (découpe) : non remboursable (article L221-28).

Quantité erronée à la livraison
- Échange ou complément immédiat sans frais si la quantité reçue ne correspond pas à la commande.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "ronds-de-serviette-bois": {
    material: `Bois clair de qualité supérieure

- Bois clair (peuplier ou bouleau), poli lisse pour ne pas accrocher au tissu.
- Épaisseur environ 3 mm — solide mais discret.
- Trois formes au choix, gravées au laser de précision.
- Diamètre intérieur environ 4-4,5 cm.

Quantité
- Pour les grandes quantités (50+), contactez-nous pour un devis sur mesure.`,
    usage: `Petit détail qui change tout

À indiquer à la commande
- Forme : hexagone / cercle / double cœur.
- Texte gravé : prénom de l'invité / initiales / date.
- Quantité : choisissez la quantité que vous souhaitez.

Mise en place
- Glissez la serviette pliée dans le rond, posée à gauche de l'assiette.
- Effet uniforme (une seule forme) ou personnalisé (mix de formes).

Après le mariage
- Réutilisables comme marque-place ou souvenir d'invité.`,
    returns: `Personnalisé par invité — conditions adaptées

Annulation
- Dans les 24 h après la commande : remboursement intégral.
- Au-delà : remboursement moins 10 € (designer affecté).
- Dès le lancement de la fabrication (découpe) : non remboursable (article L221-28).

Quantité erronée à la livraison
- Échange ou complément immédiat sans frais si la quantité reçue ne correspond pas à la commande.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "menu-de-mariage-bois-grave": {
    material: `Bois noble + lettrage gravé en relief 3D

Bois
- Bois clair sélectionné, découpe laser haute précision.
- Forme d'arche moderne, finition mate naturelle.

Lettrage relief
- Découpe laser fixée en surépaisseur : vrai effet 3D.
- Couleur au choix : doré, argenté, ivoire, noir mat, rosé.

Dimensions
- Hauteur environ 18 cm × largeur environ 14 cm.
- Socle intégré : pose stable.`,
    usage: `La pièce maîtresse de votre table de réception

Placement
- Pièce centrale de la table d'honneur, ou un menu par table (tout type de table).
- Posé verticalement sur son socle intégré.

Personnalisation
- Indiquez les plats (un par ligne), les prénoms à graver et la couleur du lettrage relief.
- Vérification de la maquette par e-mail avant gravure sur demande.`,
    returns: `Produit ultra-personnalisé — conditions adaptées à l'événement

Annulation
- Dans les 24 h après la commande : remboursement intégral.
- Au-delà (avant gravure) : remboursement moins 15 € (designer affecté à votre maquette).
- Dès le lancement de la fabrication (découpe) : non remboursable (article L221-28).

Commande tardive
- Moins de 21 jours avant l'événement : contactez-nous AVANT de commander (gravure menu + relief = délai un peu plus long).
- Livraison express disponible.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "cristal-deja-grave": {
    material: `Taille & Matériaux
- Cristal optique K9, gravure 3D intérieure au laser, dans notre atelier en France.
- Vertical ou horizontal, au choix : Petit, Moyen, Grand ou XL (mêmes tailles que nos blocs photo).
- Socle lumineux LED multicolore en option.`,
    usage: `Personnalisation & Entretien
- Choisissez un modèle déjà gravé, un dessin ou votre signe du zodiaque, puis le format et la taille.
- Texte gravé en plus : +5 €. Zodiaque : le nom gravé +5 €, ou tout gravé (nom, date et heure de naissance, ville où la personne habite) +8 €.
- Entretien : dépoussiérer avec un chiffon doux et sec (microfibre). Ne pas immerger, éviter les chocs : le cristal est fragile.`,
    returns: `Expédition & Retour
- Expédié en colis suivi, soigneusement protégé.
- Pièce gravée à la commande : non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "marque-page-bois-pompon": {
    material: `Taille & Matériaux
- Marque-page en bois, avec un pompon doré.
- Six couleurs au choix : caramel, blond clair, rouge, cuivré, gris anthracite, gris sable.
- Dessin, photo et texte gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Quatre emplacements (face et dos, en haut et au milieu) : un texte (+3 €), un dessin, un cadre ou votre photo (+4 €), ou rien ; la première gravure est offerte.
- Entretien : un coup de chiffon sec suffit. Ne pas immerger.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé. En boîte cadeau, il part en petit colis.
- Produit gravé à la commande : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "marque-page-bois-oiseau": {
    material: `Taille & Matériaux
- Marque-page en bois, demi-lune ajourée, oiseau bleu et magnolia imprimés.
- Quatre couleurs au choix : blond clair, brun roux, sable, brun foncé.
- Cordon brun avec deux perles de verre.`,
    usage: `Personnalisation & Entretien
- Sur la face : un texte (+3 €) au-dessus de la fenêtre ou à côté, ou votre photo au-dessus de la fenêtre (+4 €).
- Au verso : un texte (+3 €), un dessin, un cadre ou votre photo (+4 €), en haut et au milieu.
- La première gravure de votre marque-page est offerte.
- Entretien : un coup de chiffon sec suffit. Ne pas immerger.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé. En boîte cadeau, il part en petit colis.
- Produit gravé à la commande : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "carnet-a5-grave": {
    material: "Format A5 : 21,2 × 14,5 cm. Couverture rigide aspect cuir, coins arrondis, élastique de fermeture. 100 feuilles (200 pages) lignées, papier crème 80 g, avec une ligne pour la date en haut de page, reliure cousue. Coloris : marron, noir ou gris.",
    usage: "Gravure laser sur la couverture et au dos : prénom, initiales, texte court, logo ou dessin. Sur le marron et le gris, la gravure ressort d'un ton plus sombre ; sur le noir, d'un ton plus clair. Entretien : un coup de chiffon doux et sec suffit.",
    returns: "Pièce personnalisée, gravée à la commande : elle ne peut être ni reprise ni échangée (article L221-28 du Code de la consommation). Expédition suivie à domicile ou en point relais.",
  },
  "marque-page-metal-peinture": {
    material: `Taille & Matériaux
- Marque-page en métal doré (laiton), découpé et émaillé en couleurs d'après un tableau de Van Gogh ou de Monet, livré avec son pompon et sa carte illustrée.
- Format courant : environ 14 × 4 cm ; série « timbres » : environ 7 × 3 cm. Le modèle Papillon est livré dans son propre coffret à fenêtre.`,
    usage: `Personnalisation & Entretien
- Le marque-page n'est pas gravé : il se choisit tel quel, parmi les huit tableaux.
- Entretien : un coup de chiffon doux et sec suffit. Évitez l'eau et les produits abrasifs, qui ternissent la dorure et l'émail.`,
    returns: `Expédition & Retour
- Envoi en lettre suivie. Une boîte cadeau ou un coffret rigide part en petit colis.
- Le marque-page peut être retourné sous 14 jours, dans son emballage d'origine.`,
  },
  "puzzle-photo-grave": {
    material: `Taille & Matériaux
- Plateau en bois clair : 21 × 15 cm.
- 24, 48, 80 ou 100 pièces, découpées au laser.
- Votre photo gravée au laser en noir et blanc, dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Envoyez une photo nette et bien éclairée, les visages bien visibles. Votre photo est vérifiée par notre atelier avant la gravure.
- Attention : ne convient pas aux enfants de moins de 36 mois. Petits éléments, risque d'étouffement.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé à votre photo) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-foret": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 8 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-savane": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 8 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-australie": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 8 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-animaux-amerique": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 8 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-dinosaures": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 8 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-vehicules-secours": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 7 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-camping": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 8 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-jardin-enchante": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 8 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "puzzle-fruits-legumes": {
    material: `Taille & Matériaux
- Plateau en bois clair : 18,5 × 13,5 cm.
- 8 pièces à encastrer, découpées au laser, avec encoche pour les doigts.
- Dessins et prénom gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Le prénom est gravé sur le plateau, compris dans le prix (14 caractères maximum).
- Conseillé à partir de 2 ans. À utiliser sous la surveillance d'un adulte.
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé (gravé au prénom) : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "plaque-de-porte-enfant": {
    material: `Bois clair sélectionné, découpé au laser

Origine et qualité
- Bois clair de qualité supérieure (peuplier ou bouleau), finition lisse et solide.
- Découpe laser haute précision : contours nets, détails fins.

Finitions
- Bois brut : aspect naturel, style scandinave / minimaliste.
- Marron foncé : teinture pénétrante, style cottage / bohème.

Dimensions et sécurité
- Format moyen et léger.
- Bords poncés et arrondis : pas de risque de blessure.`,
    usage: `Personnalisation, fixation, entretien

À indiquer à la commande
1. Le prénom de l'enfant (écriture exacte avec accents).
2. Le style d'écriture souhaité (Fleuri, Celtique, Art déco, Élégant ou Arrondi).
3. Les animaux sélectionnés (4 max).
4. La finition (bois brut ou marron foncé).

Fixation
- Crochet delta, pâte à fixe ou ruban double-face.
- Vérifiez régulièrement la fixation (sécurité enfant).

Entretien
- Dépoussiérez avec un chiffon doux sec ; évitez les nettoyants chimiques.`,
    returns: `Produit personnalisé (gravure prénom unique) — non remboursable après lancement de la fabrication

Annulation
- Dans les 24 h après la commande : remboursement intégral.
- Au-delà (un designer affecté) : remboursement moins 15 € de frais.
- Après validation de l'aperçu : la découpe a démarré, plus de remboursement.

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.

Erreur d'orthographe sur le prénom
- Si la faute vient de notre côté (par rapport à l'aperçu validé) : refonte gratuite.
- Si la faute vient de la commande initiale (validée à l'aperçu) : refonte avec frais réduits, contactez-nous.`,
  },

  "cle-usb-personnalisee": {
    material: `Clé USB design + gravure laser de précision

Spécifications
- Norme USB 2.0 en standard, USB 3.0 en option pour transferts lourds.
- Capacités : 8 / 16 / 32 / 64 GB.
- Connecteur : USB-A (universel) ou USB-C (smartphones récents, MacBook récents).

Matériau et personnalisation
- Corps en métal ou bois selon le modèle.
- Gravure laser fine et durable.`,
    usage: `Personnalisation, usage, conservation

À indiquer à la commande
- Texte à graver (prénom, date, dédicace) OU logo d'entreprise (fichier vectoriel HD).
- Capacité et type de connecteur souhaités.

Usages typiques
- Mariage : film de cérémonie et photos remis aux invités.
- Entreprise : logo gravé en welcome pack.

Conservation
- Sauvegardez toujours vos fichiers en parallèle (disque dur ou cloud).
- Évitez les températures extrêmes ; éjectez correctement la clé.`,
    returns: `Personnalisée après gravure — non remboursable

Annulation
- Dans les 24 h suivant la commande : remboursement intégral.
- Au-delà (commande en préparation) : remboursement moins 10 € de frais.
- Après gravure : non remboursable (personnalisation unique).

Défaut technique ou de gravure
- Photo du défaut sous 14 jours après réception.
- Échange standard sans frais (renvoi du produit défectueux requis).`,
  },

  "verre-a-cocktail-grave": {
    material: `Verre à cocktail, forme haute

- Deux tailles au choix, verrerie professionnelle :
  · 17 cl : hauteur 12,5 cm, diamètre 5,2 cm ;
  · 33 cl : grand verre long drink, hauteur 15,7 cm, diamètre 6,3 cm.
- Surface lisse idéale pour une gravure laser nette et précise, sur la face ou au fond du verre.
- Va au lave-vaisselle (la gravure ne s'efface pas).`,
    usage: `Personnalisation
- Photo, dessin, logo ou texte au choix, dans la police de votre choix.
- Gravure sur la face avant, au fond du verre (vu à travers le verre), ou les deux (+7 €).
- Option dessin / logo : décrivez votre idée pour générer un aperçu, ou envoyez votre propre image.

Entretien
- Lavage à la main recommandé pour préserver la brillance, lave-vaisselle possible.
- Évitez les chocs thermiques (ne pas passer du congélateur à l'eau chaude).`,
    returns: `Produit personnalisé après gravure — non remboursable

Annulation
- Dans les 24 h suivant la commande, avant le démarrage de la gravure : annulation possible.
- Après gravure : non remboursable (personnalisation unique, article L221-28).

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "verre-a-shot-grave": {
    material: `Verre à shot

- Verre à liqueur professionnel de 3,4 cl, fond lourd : diamètre 4,5 cm, hauteur 7 cm.
- Surface lisse idéale pour une gravure laser nette, sur la face du verre.
- Va au lave-vaisselle (la gravure ne s'efface pas).`,
    usage: `Personnalisation
- Un modèle, une lettre fleurie, votre texte, votre photo ou votre logo.
- La première gravure est offerte ; chaque texte en plus +3 €.

Entretien
- Lavage à la main recommandé pour préserver la brillance, lave-vaisselle possible.
- Évitez les chocs thermiques (ne pas passer du congélateur à l'eau chaude).`,
    returns: `Produit personnalisé après gravure — non remboursable

Annulation
- Dans les 24 h suivant la commande, avant le démarrage de la gravure : annulation possible.
- Après gravure : non remboursable (personnalisation unique, article L221-28).

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "verre-tumbler-cristal-grave": {
    material: `Verre tumbler en cristal

- Cristal sans plomb, deux tailles : 37 cl (Ø 8,5 cm, hauteur 10 cm) ou grand 39 cl (Ø 7 cm, hauteur 14,4 cm).
- Paroi lisse idéale pour une gravure laser nette et précise.
- Va au lave-vaisselle (la gravure ne s'efface pas).`,
    usage: `Personnalisation
- Un modèle numéroté, une lettre fleurie, votre texte, votre photo ou votre logo.

Entretien
- Lavage à la main recommandé pour préserver la brillance, lave-vaisselle possible.
- Évitez les chocs thermiques (ne pas passer du congélateur à l'eau chaude).`,
    returns: `Produit personnalisé après gravure — non remboursable

Annulation
- Dans les 24 h suivant la commande, avant le démarrage de la gravure : annulation possible.
- Après gravure : non remboursable (personnalisation unique, article L221-28).`,
  },
  "verre-a-whisky-grave": {
    material: `Verre à whisky à base épaisse

- Deux tailles : 30 cl (Ø 7,9 × H 9,3 cm) ou 20 cl (Ø 7 × H 8,35 cm), verre épais et lourd en main.
- Surface lisse idéale pour une gravure laser nette et précise.
- Va au lave-vaisselle (la gravure ne s'efface pas).`,
    usage: `Personnalisation
- Texte au choix (prénom, date, message) dans la police de votre choix.
- Option dessin / logo : décrivez votre idée pour générer un aperçu, ou envoyez votre propre image.
- La gravure se fait sur une face du verre.

Entretien
- Lavage à la main recommandé pour préserver la brillance, lave-vaisselle possible.
- Évitez les chocs thermiques (ne pas passer du congélateur à l'eau chaude).`,
    returns: `Produit personnalisé après gravure — non remboursable

Annulation
- Dans les 24 h suivant la commande, avant le démarrage de la gravure : annulation possible.
- Après gravure : non remboursable (personnalisation unique, article L221-28).

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "couverts-enfants-personnalises": {
    material: `Taille & Matériaux
- Jeu de 4 pièces : couteau, fourchette, grande et petite cuillère.
- Acier inoxydable 304 (18/10), poli miroir.
- Dimensions : couteau 16,8 cm · fourchette 15 cm · grande cuillère 14,7 cm · petite cuillère 12,5 cm.
- Adapté aux mains des enfants, sans bord coupant.`,
    usage: `Personnalisation & Entretien
- Gravure laser sur le manche : le prénom + un animal par couvert.
- Un animal au choix pour chaque pièce.
- Passe au lave-vaisselle, la gravure ne s'efface pas.`,
    returns: `Produit personnalisé après gravure — non remboursable

Annulation
- Dans les 24 h suivant la commande, avant le démarrage de la gravure : annulation possible.
- Après gravure : non remboursable (personnalisation unique, article L221-28).

Un souci à la réception ?
- Colis abîmé ou erreur de notre part : écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "lampe-led-paris-saint-germain": {
    material: `Taille & Matériaux
- Lampe ronde sur socle bois.
- Contreplaqué de tilleul 3 mm, découpé au laser (motif rétroéclairé).
- Éclairage LED bleu et rouge, aux couleurs du club.
- Dimensions : environ 18 cm de large pour 13,5 cm de haut.`,
    usage: `Utilisation & Entretien
- Fonctionne à pile, allumage par interrupteur situé à l'arrière (sans télécommande).
- Lumière fixe bleue et rouge.
- Dépoussiérer avec un chiffon doux et sec ; ne pas immerger.`,
    returns: `Expédition & Retour
- Objet fragile : expédié soigneusement protégé.
- Retour possible sous 14 jours s'il n'a pas servi, dans son emballage d'origine (frais de retour à votre charge).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "arbre-de-vie-lumineux": {
    material: `Taille & Matériaux
- Panneau carré à coins arrondis, motif Arbre de Vie ajouré.
- Contreplaqué de tilleul 3 mm, découpé au laser.
- Se tient debout (déco à poser).`,
    usage: `Utilisation & Entretien
- Fonctionne à pile, allumage par interrupteur à l'arrière.
- Lumière chaude (couleur unique).
- Dépoussiérer avec un chiffon doux et sec ; ne pas immerger.`,
    returns: `Expédition & Retour
- Objet expédié soigneusement protégé.
- Article non personnalisé : retour possible sous 14 jours s'il n'a pas servi, dans son emballage d'origine (frais de retour à votre charge).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "veilleuse-arbre-de-vie-ronde": {
    material: `Taille & Matériaux
- Disque rond, motif Arbre de Vie celtique ajouré.
- Contreplaqué de tilleul 3 mm, découpé au laser.
- Se tient debout (déco à poser).`,
    usage: `Utilisation & Entretien
- Fonctionne à pile, allumage par interrupteur à l'arrière.
- Lumière chaude (couleur unique).
- Dépoussiérer avec un chiffon doux et sec ; ne pas immerger.`,
    returns: `Expédition & Retour
- Objet expédié soigneusement protégé.
- Article non personnalisé : retour possible sous 14 jours s'il n'a pas servi, dans son emballage d'origine (frais de retour à votre charge).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "bougeoir-mandala-bois": {
    material: `Taille & Matériaux
- Bougeoir « flottant » à étages, motifs mandala ajourés.
- Bois découpé au laser, monté à la main.
- Reçoit une bougie chauffe-plat (non incluse).`,
    usage: `Utilisation & Entretien
- Déposer une bougie chauffe-plat dans l'emplacement prévu.
- Ne jamais laisser une bougie allumée sans surveillance ; tenir loin des matières inflammables.
- Dépoussiérer avec un chiffon doux et sec ; ne pas immerger.`,
    returns: `Expédition & Retour
- Objet expédié soigneusement protégé.
- Article non personnalisé : retour possible sous 14 jours s'il n'a pas servi, dans son emballage d'origine (frais de retour à votre charge).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "bougeoir-fleur-de-lotus": {
    material: `Taille & Matériaux
- Porte-bougie en forme de fleur de lotus.
- Bois découpé au laser.
- Reçoit une bougie chauffe-plat (non incluse).`,
    usage: `Utilisation & Entretien
- Déposer une bougie chauffe-plat au centre.
- Personnalisation facultative : prénom, nom ou date gravé.
- Ne jamais laisser une bougie allumée sans surveillance ; tenir loin des matières inflammables.
- Dépoussiérer avec un chiffon doux et sec ; ne pas immerger.`,
    returns: `Expédition & Retour
- Objet expédié soigneusement protégé.
- Personnalisé = non remboursable une fois la gravure lancée (article L221-28). Sans personnalisation : retour possible sous 14 jours s'il n'a pas servi, dans son emballage d'origine.
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },
  "pyramide-cristal-gravure-3d": {
    material: `Taille & Matériaux
- Cristal optique K9 haute pureté, forme pyramide.
- Base 50 mm — objet compact (~320 g), à poser sur un bureau ou une étagère.
- Gravure TEXTE interne au laser (nom, date, dédicace…), réalisée dans notre atelier en France.
- Socle lumineux LED disponible séparément (sublime l'effet).`,
    usage: `Personnalisation & Entretien
- Indiquez le texte à graver (prénom, date, petit mot). Vous le placez et le dimensionnez dans l'aperçu.
- Placez la pyramide près d'une source de lumière : le texte semble flotter au cœur du cristal.
- Entretien : chiffon doux et sec (microfibre). Ne pas immerger, éviter les chocs — le cristal est fragile.`,
    returns: `Expédition & Retour
- Expédié en colis suivi, dans un emballage renforcé (le cristal est fragile).
- Produit personnalisé (gravé à votre texte) = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "trophee-cristal-vierge-3d": {
    material: `Taille & Matériaux
- Trophée en cristal optique K9 haute pureté, hauteur 14 cm (~600 g).
- Gravure TEXTE interne au laser (nom, événement, date…), réalisée dans notre atelier en France.
- Pièce d'exception pour un hommage, une remise de prix ou un souvenir.
- Socle lumineux LED disponible séparément.`,
    usage: `Personnalisation & Entretien
- Indiquez le texte à graver (nom, événement, date, dédicace). Vous le placez et le dimensionnez dans l'aperçu.
- Posé près d'une lumière ou sur un socle LED, le rendu est spectaculaire.
- Entretien : chiffon doux et sec. Ne pas immerger, éviter les chocs — le cristal est fragile.`,
    returns: `Expédition & Retour
- Expédié en colis suivi, dans un emballage renforcé (le cristal est fragile).
- Produit personnalisé (gravé à votre texte) = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "cle-usb-cristal-3d": {
    material: `Taille & Matériaux
- Clé USB en cristal, capacité 4 Go.
- Votre photo gravée en 3D à l'intérieur du cristal, au laser.
- Un souvenir et un objet utile à la fois (idéal pour offrir des photos ou des vidéos).`,
    usage: `Personnalisation & Entretien
- Envoyez une photo nette et bien éclairée, le visage bien visible.
- Compatible ordinateur (port USB standard). Retirez la clé proprement avant de la débrancher.
- Entretien : chiffon doux et sec. Ne pas immerger, éviter les chocs — le cristal est fragile.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Produit personnalisé (gravé à votre photo) = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "cle-usb-bois-coffret": {
    material: `Taille & Matériaux
- Clé USB en bois véritable, capacité 4 Go, gravée au laser.
- Livrée dans un élégant coffret en bois assorti.
- Idéale pour un mariage (remise des photos) ou un cadeau d'entreprise.`,
    usage: `Utilisation & Entretien
- Gravure d'un prénom, d'une date ou d'un logo au laser.
- Compatible ordinateur (port USB standard). Retirez la clé proprement avant de la débrancher.
- Entretien : chiffon doux et sec ; ne pas immerger (le bois n'aime pas l'eau).`,
    returns: `Expédition & Retour
- Expédié en colis suivi, soigneusement protégé.
- Personnalisé = non remboursable une fois la gravure lancée (article L221-28). Sans gravure : retour possible sous 14 jours, non utilisé, dans son emballage d'origine.
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "piece-ronde-laiton": {
    material: `Taille & Matériaux
- Médaille ronde en laiton doré, à graver.
- Gravure au laser possible au recto et au verso.
- Parfaite en porte-bonheur, souvenir ou breloque à glisser dans un portefeuille.`,
    usage: `Personnalisation & Entretien
- Indiquez le texte (et/ou le motif) souhaité pour chaque face.
- Le laiton peut légèrement patiner avec le temps — c'est naturel ; un chiffon à métaux lui rend son éclat.
- Entretien : essuyez avec un chiffon doux, évitez l'humidité prolongée.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "plaque-musique-a-scanner": {
    material: `Taille & Matériaux
- Plaque : 8 × 9 cm, 11 × 12,3 cm ou 15 × 16,8 cm. Avec votre photo à côté du QR code : 11 × 8,6 cm ou 15 × 11,7 cm.
- Porte-clés : 5 × 4,2 cm, 6 × 5 cm ou 7 × 5,8 cm, mousqueton fourni dans la couleur de votre choix.
- Contreplaqué de 3 mm, QR code et textes gravés au laser dans notre atelier en France.`,
    usage: `Personnalisation & Entretien
- Collez le lien de votre chanson, album ou playlist. Votre QR code est vérifié par notre atelier avant la gravure.
- Si la playlist devient privée ou est supprimée, le QR code ne mène plus à la musique : gardez-la publique.
- Votre photo, si vous en ajoutez une, est gravée sur le bois en nuances de brun (sans couleur).
- Entretien : un coup de chiffon sec suffit.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, bien protégé.
- Produit personnalisé : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.`,
  },
  "porte-cles-cuir-a-graver": {
    material: `Taille & Matériaux
- Porte-clés aspect cuir, gravé au laser.
- Coloris : marron ou noir.
- Anneau métallique solide.`,
    usage: `Personnalisation & Entretien
- Gravure du texte de votre choix : prénom, date, petit mot ou coordonnées GPS d'un lieu qui compte.
- La matière souple aspect cuir vieillit joliment avec le temps.
- Entretien : chiffon doux ; évitez l'eau et l'humidité prolongée.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-homme-cuir-tresse-acier": {
    material: `Taille & Matériaux
- Tressage souple aspect cuir (pas du cuir véritable) + plaque en acier inoxydable gravable.
- Finitions de la plaque : argentée, dorée ou noire.
- Fermoir sécurisé. Bracelet masculin et intemporel.`,
    usage: `Personnalisation & Entretien
- Option « Avec texte » : gravez un prénom, une date ou un message sur la plaque acier.
- Évitez l'eau : retirez-le pour la douche, la baignade et le sport, et mettez votre parfum avant de le porter.
- Entretien : essuyez la plaque avec un chiffon doux et sec. S'il a été mouillé, laissez-le sécher à l'air libre, loin d'un radiateur.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Avec gravure = non remboursable une fois la gravure lancée (article L221-28). Sans gravure : retour possible sous 14 jours, non porté, dans son emballage d'origine.
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-homme-chaine-acier": {
    material: `Taille & Matériaux
- Bracelet homme en acier inoxydable 316L, finition argentée.
- Chaîne solide + plaque gravable au laser.
- Fermoir sécurisé. Style élégant et intemporel.`,
    usage: `Personnalisation & Entretien
- Gravez un prénom, une date ou un message sur la plaque.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-femme-acier": {
    material: `Taille & Matériaux
- Bracelet femme fin en acier inoxydable doré.
- Surface gravable au laser (gravure fine).
- Acier 316L.`,
    usage: `Personnalisation & Entretien
- Gravez un prénom, une date ou un petit mot.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-empreinte-pied-bebe": {
    material: `Taille & Matériaux
- Bracelet en acier inoxydable, orné d'une empreinte de pied de bébé.
- Finition argentée ou dorée.
- Le souvenir d'une naissance, à porter sur soi.`,
    usage: `Personnalisation & Entretien
- Personnalisez avec le prénom et la date de naissance.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-femme-coeur": {
    material: `Taille & Matériaux
- Bracelet femme en acier inoxydable doré, breloque cœur gravable.
- Acier 316L.
- Romantique et délicat.`,
    usage: `Personnalisation & Entretien
- Gravez un prénom, une date ou un message sur le cœur.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "collier-papillon": {
    material: "Taille & Matériaux\n- Modèles argentés : ailes en résine colorée translucide avec paillettes dorées, corps serti de petits zircons.\n- Finition argentée (bleu, rose et turquoise, rouge, noir et transparent) : pendentif et chaîne fine en acier inoxydable.\n- Modèle doré : ailes transparentes aux reflets irisés, serties dans un contour doré, petits zircons au centre ; pendentif en cuivre doré, chaîne en acier inoxydable doré à maillons plats.\n- Fermoir mousqueton.",
    usage: "Personnalisation & Entretien\n- Bijou cadeau prêt à offrir : il ne se grave pas.\n- Les ailes craignent les chocs et les rayures : rangez-le à part, dans sa pochette.\n- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport.\n- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien.",
    returns: "Expédition & Retour\n- Expédié en lettre suivie, soigneusement protégé.\n- Bijou non personnalisé : échange possible sous 14 jours, article non porté.\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.",
  },
  "collier-papillons-scintillants": {
    material: "Taille & Matériaux\n- Collier à deux papillons : un grand papillon pavé de petits zircons et un petit papillon ajouré, sous une bélière sertie de zircons.\n- Chaîne en acier inoxydable doré à maillons plats ; pendentif en cuivre doré serti de zircons.\n- Fermoir mousqueton. Poids : environ 7 g.",
    usage: "Personnalisation & Entretien\n- Ce collier se vend tel quel : il ne se grave pas.\n- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.\n- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié en lettre suivie, soigneusement protégé.\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "collier-papillon-ajoure": {
    material: "Taille & Matériaux\n- Pendentif papillon : ailes du haut ajourées, ailes du bas pavées de zircons et prolongées de deux fines queues.\n- Chaîne en acier inoxydable doré, fermoir mousqueton ; pendentif en cuivre doré serti de zircons.\n- Poids : environ 7 g.",
    usage: "Personnalisation & Entretien\n- Ce collier se vend tel quel : il ne se grave pas.\n- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.\n- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié en lettre suivie, soigneusement protégé.\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "collier-envol-papillons": {
    material: "Taille & Matériaux\n- Collier à papillons : deux petits papillons sertis de strass, un grand papillon ajouré orné d'une pierre en navette, une pampille avec un papillon et une pierre ronde.\n- Chaîne en acier inoxydable doré ; papillons en cuivre doré sertis de strass.\n- Poids : environ 5 g.",
    usage: "Personnalisation & Entretien\n- Ce collier se vend tel quel : il ne se grave pas.\n- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.\n- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié en lettre suivie, soigneusement protégé.\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "collier-noeud-scintillant": {
    material: "Taille & Matériaux\n- Collier à nœud pavé de petits zircons, chaînette tombante terminée par un zircon rond serti, petit nœud doré sur le côté de la chaîne.\n- Chaîne en acier inoxydable doré ; nœud en métal doré serti de zircons.\n- Poids : environ 8 g.",
    usage: "Personnalisation & Entretien\n- Ce collier se vend tel quel : il ne se grave pas.\n- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.\n- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié en lettre suivie, soigneusement protégé.\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "bracelet-plaque-breloque": {
    material: "Taille & Matériaux\n- Bracelet à chaîne fine, petite plaque à graver et breloque (cœur, étoile ajourée ou papillon).\n- Chaîne et plaque en acier inoxydable ; breloque en acier inoxydable.\n- Finitions : doré (cœur ou étoile) ou argenté (cœur, étoile ou papillon).\n- Plaque d'environ 3 cm de long.\n- Tour de poignet : 12,5 cm + chaînette de rallonge de 4 cm. Fermoir mousqueton.",
    usage: "Personnalisation & Entretien\n- Gravez un prénom, des initiales ou une date sur la plaque (une quinzaine de caractères).\n- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.\n- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié en lettre suivie, soigneusement protégé.\n- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "bracelet-homme-trois-rangs": {
    material: "Taille & Matériaux\n- Bracelet trois rangs : un rang plat et deux rangs tressés en simili cuir noir.\n- Plaque et perles ciselées en acier inoxydable doré, argenté ou noir, fermoir en métal.\n- Longueur : 21 cm. Poids : environ 35 g.",
    usage: "Personnalisation & Entretien\n- Gravure de la plaque : un prénom, une date ou un message, offerte.\n- Évitez l'eau : retirez-le pour la douche, la baignade et le sport. S'il a été mouillé, laissez-le sécher à l'air libre, loin d'un radiateur.\n- Entretien : essuyez-le avec un chiffon doux et sec. Rangez-le à part pour que la plaque ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié soigneusement protégé.\n- Article personnalisé : il ne peut être ni repris ni échangé, sauf défaut ou erreur de notre part (art. L221-28 du Code de la consommation).\n- Un souci à la réception ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "bracelet-homme-plaque-longue": {
    material: "Taille & Matériaux\n- Bracelet trois rangs : deux rangs plats et un rang tressé en simili cuir noir.\n- Plaque, perles et fermoir en acier inoxydable argenté ou noir.\n- Longueur : 21 cm. Poids : environ 28 g.",
    usage: "Personnalisation & Entretien\n- Gravure de la plaque : un prénom, une date ou un message, offerte.\n- Évitez l'eau : retirez-le pour la douche, la baignade et le sport. S'il a été mouillé, laissez-le sécher à l'air libre, loin d'un radiateur.\n- Entretien : essuyez-le avec un chiffon doux et sec. Rangez-le à part pour que la plaque ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié soigneusement protégé.\n- Article personnalisé : il ne peut être ni repris ni échangé, sauf défaut ou erreur de notre part (art. L221-28 du Code de la consommation).\n- Un souci à la réception ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "bracelet-homme-deux-rangs": {
    material: "Taille & Matériaux\n- Bracelet à deux rangs : un rang plat et un rang tressé en simili cuir noir.\n- Plaque en acier inoxydable brossé (4,1 × 0,68 cm) avec un bandeau noir, fermoir à clip en acier.\n- Longueur : 21 cm. Poids : environ 12 g.",
    usage: "Personnalisation & Entretien\n- Gravure sur le rang plat en simili cuir, à côté de la plaque : un prénom, une date ou un message, offerte.\n- Évitez l'eau : retirez-le pour la douche, la baignade et le sport. S'il a été mouillé, laissez-le sécher à l'air libre, loin d'un radiateur.\n- Entretien : essuyez-le avec un chiffon doux et sec. Rangez-le à part pour que la plaque ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié soigneusement protégé.\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "bracelet-homme-tresse-bicolore": {
    material: "Taille & Matériaux\n- Bracelet à trois liens : un lien plat et un lien tressé en simili cuir noir, une tresse de couleur (noire, blanche, dorée ou camel).\n- Perle ciselée et anneaux en acier inoxydable, fermoir en métal.\n- Poids : environ 25 g.",
    usage: "Personnalisation & Entretien\n- Ce bracelet se vend tel quel : il ne se grave pas.\n- Évitez l'eau : retirez-le pour la douche, la baignade et le sport. S'il a été mouillé, laissez-le sécher à l'air libre, loin d'un radiateur.\n- Entretien : essuyez-le avec un chiffon doux et sec.",
    returns: "Expédition & Retour\n- Expédié soigneusement protégé.\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "bracelet-homme-maille-venitienne": {
    material: "Taille & Matériaux\n- Maille vénitienne de 2 mm en acier inoxydable, finition dorée ou argentée.\n- Petite plaque rectangulaire au bout de la chaînette de réglage, fermoir mousqueton.\n- Longueur : 19 à 22 cm, réglable. Poids : environ 5 g.",
    usage: "Personnalisation & Entretien\n- Ce bracelet se vend tel quel : il ne se grave pas.\n- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.\n- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.",
    returns: "Expédition & Retour\n- Expédié soigneusement protégé.\n- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "bracelet-homme-perles-tresse": {
    material: "Taille & Matériaux\n- Bracelet à trois rangs : perles noires mates, rang plat en simili cuir noir, tresse en simili cuir noir et brun.\n- Fermoir aimanté noir.\n- Poids : environ 40 g.",
    usage: "Entretien\n- Évitez l'eau : retirez-le pour la douche, la baignade et le sport. S'il a été mouillé, laissez-le sécher à l'air libre, loin d'un radiateur.\n- Entretien : essuyez-le avec un chiffon doux et sec. Gardez-le loin des cartes bancaires et du téléphone (fermoir aimanté).",
    returns: "Expédition & Retour\n- Expédié soigneusement protégé.\n- Article personnalisé : il ne peut être ni repris ni échangé, sauf défaut ou erreur de notre part (art. L221-28 du Code de la consommation).\n- Un souci à la réception ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "ensemble-homme-plaque-noire": {
    material: "Taille & Matériaux\n- Ensemble de trois pièces en acier inoxydable noir.\n- Collier : chaîne maille vénitienne de 60 cm, pendentif plaque.\n- Bracelet torsadé : 21 cm, fermoir mousqueton.\n- Bague lisse : 1,9 cm de diamètre, taille unique.\n- Poids : environ 50 g pour l'ensemble.",
    usage: "Personnalisation & Entretien\n- Gravure du pendentif et de la bague : chaque gravure +3 €.\n- Mettez parfum, crème et laque avant vos bijoux. Retirez-les pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment la finition noire.\n- Entretien : essuyez-les avec un chiffon doux et sec après les avoir portés ; s'ils ont été mouillés, séchez-les bien. Rangez-les à part pour qu'ils ne se rayent pas.",
    returns: "Expédition & Retour\n- Expédié soigneusement protégé.\n- Article personnalisé : il ne peut être ni repris ni échangé, sauf défaut ou erreur de notre part (art. L221-28 du Code de la consommation).\n- Un souci à la réception ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "ensemble-homme-plaque-acier": {
    material: "Taille & Matériaux\n- Ensemble de trois pièces en acier inoxydable, finitions polie et brossée.\n- Collier : chaîne maille vénitienne de 60 cm, plaque rectangulaire de 4 × 1 cm.\n- Jonc : 6 cm de diamètre, s'ouvre pour l'enfiler.\n- Bague : 8 mm de large.",
    usage: "Personnalisation & Entretien\n- Gravure du pendentif et de la bague : chaque gravure +3 €.\n- Mettez parfum, crème et laque avant vos bijoux. Retirez-les pour la douche, la piscine, la mer et le sport.\n- Entretien : essuyez-les avec un chiffon doux et sec après les avoir portés ; s'ils ont été mouillés, séchez-les bien. Rangez-les à part pour qu'ils ne se rayent pas.",
    returns: "Expédition & Retour\n- Expédié soigneusement protégé.\n- Article personnalisé : il ne peut être ni repris ni échangé, sauf défaut ou erreur de notre part (art. L221-28 du Code de la consommation).\n- Un souci à la réception ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.",
  },
  "bracelet-femme-papillon": {
    material: `Taille & Matériaux
- Bracelet femme orné d'un papillon ajouré en acier inoxydable.
- Finitions : argenté, doré, noir ou or rose.
- Acier 316L.`,
    usage: `Personnalisation & Entretien
- Gravez un prénom, une date ou un petit mot.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "collier-couple-coeur-lot2": {
    material: `Taille & Matériaux
- Lot de 2 colliers en acier inoxydable, finition or rose.
- Les deux pendentifs forment un cœur une fois réunis, à graver chacun.
- Acier 316L.`,
    usage: `Personnalisation & Entretien
- Gravez chaque moitié (prénoms, date, petit mot) — le cadeau parfait pour les amoureux.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "collier-plaque-acier": {
    material: `Taille & Matériaux
- Collier livré complet : plaque + chaîne.
- Plaque rectangulaire à coins arrondis : 33,5 × 19,7 mm (environ 3,4 × 2 cm), acier inoxydable 304, surface lisse gravable des deux côtés.
- Chaîne maille vénitienne 3 mm, longueur 60 cm : la plaque tombe au milieu de la poitrine, sous la clavicule.
- Finitions : argenté, doré, noir, acier noir, argenté et noir.
- Style épuré et contemporain.`,
    usage: `Personnalisation & Entretien
- Gravure du texte : +3 € par face (recto ou verso) ; photo gravée (+8 €) en option.
- Pour une photo gravée : choisissez une image nette, bien éclairée et contrastée.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "bracelet-coeur-a-graver-ot": {
    material: `Taille & Matériaux
- Bracelet à médaille en forme de cœur (gravable) sur chaîne à maillons, fermoir T-bar (OT).
- Matière : acier inoxydable, disponible en doré, or rose et argenté.
- Acier inoxydable : supporte la transpiration au quotidien. Longueur ajustable.`,
    usage: `Personnalisation & Entretien
- Gravure en option sur la médaille cœur, au recto et/ou au verso (3 € par face) : prénom, date ou petit message (texte court conseillé).
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "bracelet-maille-trombone": {
    material: `Taille & Matériaux
- Bracelet à gros maillons ovales texturés, acier inoxydable 304 doré.
- Poids ~15 g. Fermoir mousqueton avec chaîne d'extension réglable.
- Acier inoxydable : supporte la transpiration au quotidien.`,
    usage: `Personnalisation & Entretien
- Bijou tendance prêt à porter (non personnalisé), à porter seul ou en accumulation.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Bijou non personnalisé : échange possible sous 14 jours, article non porté.
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "bracelet-ange": {
    material: `Taille & Matériaux
- Bracelet à breloque « ange » sur chaîne fine en acier inoxydable, doré ou argenté.
- Fermoir mousqueton avec chaîne d'extension réglable.
- Acier inoxydable : supporte la transpiration au quotidien.`,
    usage: `Personnalisation & Entretien
- Bijou cadeau prêt à offrir (non personnalisé) — un joli porte-bonheur.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Bijou non personnalisé : échange possible sous 14 jours, article non porté.
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "bracelet-coeur-acier": {
    material: `Taille & Matériaux
- Bracelet à cœur ouvert délicat sur chaîne fine en acier inoxydable 304, couleur argent.
- Poids ~15 g. Fermoir mousqueton avec chaîne d'extension réglable.
- Finition brillante.`,
    usage: `Personnalisation & Entretien
- Bijou cadeau prêt à offrir (non personnalisé).
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Bijou non personnalisé : échange possible sous 14 jours, article non porté.
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-coeur-scintillant": {
    material: `Taille & Matériaux
- Pendentif double cœur serti de zircons + pierre centrale scintillante, sur chaîne fine.
- Matière : acier inoxydable 304 doré (finition PVD). Fermoir mousqueton.
- Acier inoxydable : supporte la transpiration au quotidien. Longueur ajustable.`,
    usage: `Personnalisation & Entretien
- Bijou cadeau prêt à offrir (non personnalisé).
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Bijou non personnalisé : échange possible sous 14 jours, article non porté.
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-perle-solitaire": {
    material: `Taille & Matériaux
- Collier à perle solitaire sur chaîne fine, acier inoxydable 304 doré (finition PVD).
- Perle nacrée. Poids ~8 g. Fermoir mousqueton.
- Acier inoxydable : supporte la transpiration au quotidien. Longueur ajustable.`,
    usage: `Personnalisation & Entretien
- Bijou cadeau prêt à offrir (non personnalisé).
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Bijou non personnalisé : échange possible sous 14 jours, article non porté.
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-coeur-zircon": {
    material: `Taille & Matériaux
- Pendentif cœur ouvert doré entrelacé d'un anneau serti de zircons taille princesse.
- Matière : acier inoxydable 304, doré (finition PVD), zircons.
- Chaîne latérale aplatie (maille plate) à longueur ajustable. Poids ~10 g.
- Finition dorée brillante.`,
    usage: `Personnalisation & Entretien
- Se porte tel quel, ou avec gravure en option : prénom, initiales ou date au laser sur le côté du cœur (texte court conseillé, la surface est fine).
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-double-coeur": {
    material: `Taille & Matériaux
- Pendentif double cœur : un cœur orné d'un petit cœur pavé de zircons, un second cœur pivotant derrière lui.
- Matière : acier inoxydable 304, zircons. Finitions doré, or rose ou argenté (PVD).
- Chaîne maille câble en acier inoxydable 304, fermoir mousqueton. Poids du pendentif ~15 g.
- Acier inoxydable : supporte la transpiration au quotidien.`,
    usage: `Personnalisation & Entretien
- Se porte tel quel, ou gravé : le cœur lisse se grave au recto et/ou au verso, 3 € par face gravée.
- Texte libre (mot tendre, prénom, date) dans l'une de nos huit écritures ; comptez environ 16 caractères par face pour rester lisible.
- Le second cœur pivote pour découvrir la gravure : le message reste caché quand le bijou est porté.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-coeur-plaques": {
    material: `Taille & Matériaux
- Trois pendentifs sur la même chaîne : un petit cœur et deux plaques verticales.
- Matière : acier inoxydable 304, placage électrolytique. Finitions doré, or rose ou argenté.
- Chaîne maille câble en acier inoxydable 304, fermoir mousqueton. Poids du pendentif ~10 g.
- Acier inoxydable : supporte la transpiration au quotidien.`,
    usage: `Personnalisation & Entretien
- Trois surfaces gravables : le cœur (environ 12 caractères) et les deux plaques (environ 14 caractères chacune).
- Chaque zone gravée ajoute 3 € : vous ne payez que ce que vous faites réellement graver, les autres restent lisses.
- Texte libre (prénoms, date, initiales, heure) dans l'une de nos huit écritures.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-3coeurs": {
    material: `Taille & Matériaux
- Trois cœurs ouverts entrelacés sur la même chaîne.
- Matière : acier inoxydable 304, finition dorée.
- Chaîne maille câble en acier inoxydable 304, fermoir mousqueton. Poids du pendentif ~10 g.
- Acier inoxydable : supporte la transpiration au quotidien.`,
    usage: `Personnalisation & Entretien
- Chaque cœur peut recevoir un prénom gravé (environ 12 caractères pour rester lisible).
- Chaque cœur gravé ajoute 3 € : vous ne payez que ce que vous faites réellement graver, les autres restent lisses.
- Prénom, initiale ou date, dans l'une de nos huit écritures.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "bracelet-coeur-chaine": {
    material: `Taille & Matériaux
- Grosse chaîne à maillons avec fermoir T (toggle), grande médaille cœur lisse + petit cœur pavé de strass.
- Matière : acier inoxydable 304, finition dorée (dépôt ionique).
- Poids : environ 18 g.`,
    usage: `Personnalisation & Entretien
- La grande médaille cœur se grave au laser sur ses deux faces : prénom, date ou petit message (20 caractères maximum par face pour rester lisible).
- Chaque face gravée est une option à 3 € (recto, verso, ou les deux) ; sans gravure, le cœur reste lisse et poli.
- Choisissez votre écriture parmi nos huit polices.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "bracelet-cordon-plaque": {
    material: `Taille & Matériaux
- Double cordon tressé avec plaque rectangulaire en acier au titane.
- Taille réglable par nœuds coulissants : convient à tous les poignets, homme comme femme.
- Trois finitions : noir à boucle noire, noir à boucle acier, gris foncé à boucle noire.
- Poids : environ 10 g.`,
    usage: `Personnalisation & Entretien
- La plaque en acier se grave au laser : prénom, initiales, date (15 caractères maximum pour rester lisible).
- La gravure est une option à 3 € ; sans elle, la plaque reste lisse.
- Choisissez votre écriture parmi nos huit polices.
- Retirez-le pour la piscine, la mer et le sport, et mettez votre parfum avant de le porter.
- Entretien : essuyez la plaque avec un chiffon doux et sec. Si le cordon est sale, lavez-le à la main à l'eau tiède avec un peu de savon doux, puis laissez-le sécher à l'air libre.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-medaillon-pivotant": {
    material: `Taille & Matériaux
- Médaillon rond monté sur pivot dans un anneau : il tourne pour découvrir l'une ou l'autre face.
- Matière : acier inoxydable 304, finition dorée (dépôt ionique).
- Chaîne maille câble en acier inoxydable 304, fermoir mousqueton. Poids du pendentif ~12 g.
- Finitions : doré, or rose ou argenté.`,
    usage: `Personnalisation & Entretien
- Deux faces gravables au laser : la face avant et la face arrière (20 caractères maximum chacune pour rester lisible).
- Chaque face gravée ajoute 3 € : vous ne payez que ce que vous faites réellement graver, l'autre reste lisse et polie.
- Prénom, date, initiales ou petit message, dans l'une de nos huit écritures.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "bracelet-homme-plaque-cuir": {
    material: `Taille & Matériaux
- Bracelet souple à l'aspect cuir grainé, large plaque en acier inoxydable 304 poli, fermoir à clip acier.
- Trois coloris : noir chiné, bleu marine chiné, marron.
- Poids : environ 20 g.`,
    usage: `Personnalisation & Entretien
- La plaque acier se grave au laser : prénom, date ou courte phrase (20 caractères maximum pour un rendu net).
- La gravure est une option à 3 € ; sans elle, la plaque reste lisse et polie.
- Choisissez votre écriture parmi nos huit polices.
- Évitez l'eau : retirez-le pour la douche, la baignade et le sport, et mettez votre parfum avant de le porter.
- Entretien : essuyez la plaque avec un chiffon doux et sec. S'il a été mouillé, laissez-le sécher à l'air libre, loin d'un radiateur.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-barre-verticale": {
    material: "Acier inoxydable 304, finition argentée.\nBarre : 31 mm de haut, 4 mm de côté, petite pierre en bas d'une face.\nChaîne maille câble : 50 cm + 5 cm de rallonge.\nPoids : environ 11 g.",
    usage: "Gravure sur 1 à 4 faces, dans la longueur de la barre (15 caractères par face environ). La 1re face gravée est offerte, chaque face en plus +3 €.\n\nMettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment les finitions.\nEntretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.",
    returns: "Bijou gravé à la commande dans notre atelier, puis envoyé en lettre suivie.\nPièce personnalisée : pas de droit de rétractation (art. L221-28 du Code de la consommation). Un défaut de fabrication ou une erreur de notre part est bien sûr pris en charge.",
  },
  "bracelet-gourmette-plaque": {
    material: "Acier inoxydable 304. Doré : finition dorée. Noir : finition noire.\nChaîne gourmette à mailles épaisses, plaque lisse gravable, fermoir mousqueton et chaînette d'extension (doré et noir) pour régler la longueur.\nPoids : environ 15 g.",
    usage: "Gravure sur la plaque (25 caractères environ) : +3 €. Laissez le champ vide pour un bracelet sans gravure.\n\nMettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.\nEntretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.",
    returns: "Bijou gravé à la commande dans notre atelier, puis envoyé en lettre suivie.\nPièce personnalisée : pas de droit de rétractation (art. L221-28 du Code de la consommation). Un défaut de fabrication ou une erreur de notre part est bien sûr pris en charge.",
  },
  "collier-pastille": {
    material: `Taille & Matériaux
- Pastille ronde lisse sur chaîne fine maille câble.
- Pastille : 2,4 cm de diamètre, 1,3 mm d'épaisseur.
- Chaîne : 24 cm de hauteur portée, soit un tour de cou d'environ 48 cm (la pastille tombe juste sous la base du cou).
- Matière : acier inoxydable 304, finition dorée (revêtement PVD).
- Finitions : doré, or rose ou argenté. Poids du bijou ~5 g.
- Acier inoxydable : supporte la transpiration au quotidien.`,
    usage: `Personnalisation & Entretien
- Gravure recto-verso : la pastille se grave au recto, au verso, ou sur les deux faces (18 caractères maximum par face pour rester lisible).
- Chaque face gravée ajoute 3 € : vous ne payez que ce que vous faites réellement graver.
- Prénom, initiale, date ou petit mot, dans l'une de nos huit écritures.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-coeur-grave": {
    material: `Taille & Matériaux
- Pendentif cœur plat et lisse sur chaîne fine maille câble, fermoir mousqueton.
- Matière : acier au titane. Finitions doré, or rose ou argenté.
- Poids : environ 18 g.`,
    usage: `Personnalisation & Entretien
- Gravure recto-verso : le cœur se grave au recto, au verso, ou sur les deux faces (20 caractères maximum par face pour rester lisible).
- Chaque face gravée ajoute 3 € : vous ne payez que ce que vous faites réellement graver.
- Prénom, date, initiales ou courte phrase, dans l'une de nos huit écritures.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "bracelet-perles-pastille": {
    material: `Taille & Matériaux
- Rang de perles d'acier polies, petite pastille ronde à graver, chaîne coulissante à deux billes.
- Taille réglable de 16 à 23 cm : convient à tous les poignets.
- Matière : acier inoxydable 304, finition dorée (revêtement PVD).
- Deux finitions : doré ou argenté. Poids ~12 g.`,
    usage: `Personnalisation & Entretien
- La pastille (environ 1 cm) se grave au laser : prénom court, initiales ou date (12 caractères maximum).
- La gravure est une option à 3 € ; sans elle, la pastille reste lisse et polie.
- Choisissez votre écriture parmi nos huit polices.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Sans gravure : échange possible sous 14 jours, bijou non porté.
- Avec gravure : personnalisé = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouve toujours une solution ensemble.`,
  },

  "collier-medaillon-livre": {
    material: `Taille & Matériaux
- Médaillon en forme de livre qui s'ouvre, en acier inoxydable.
- Gravable sur la couverture et sur 3 pages à l'intérieur.
- Finitions : argenté, doré, doré et argenté.`,
    usage: `Personnalisation & Entretien
- Sur chaque face : un texte, une photo gravée, ou rien — vous combinez librement.
- Pour une photo gravée : choisissez une image nette, bien éclairée et contrastée.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "collier-couple-puzzle": {
    material: `Taille & Matériaux
- Duo de pendentifs « puzzle » géométrique qui s'emboîtent, en acier inoxydable.
- Finitions : argenté ou or rose.
- Symbole d'un lien unique, à partager à deux.`,
    usage: `Personnalisation & Entretien
- Gravez chaque pièce (prénoms, date, petit mot).
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "collier-femme-pendentif-geometrique": {
    material: `Taille & Matériaux
- Collier femme au pendentif géométrique (barre verticale), en acier inoxydable.
- Gravable sur ses 4 faces : prénoms, dates, coordonnées…
- Finitions : argenté, doré, noir, or rose, arc-en-ciel.`,
    usage: `Personnalisation & Entretien
- Répartissez vos textes sur les 4 faces de la barre.
- Mettez parfum, crème et laque avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport : le chlore, le sel et le savon abîment surtout les finitions dorées.
- Entretien : essuyez-le avec un chiffon doux et sec après l'avoir porté ; s'il a été mouillé, séchez-le bien. Rangez-le à part, dans sa pochette, pour qu'il ne se raye pas.`,
    returns: `Expédition & Retour
- Expédié en lettre suivie, soigneusement protégé.
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "verre-a-whisky-fete-des-peres": {
    material: `Taille & Matériaux
- Verre à whisky en verre épais, gravure laser permanente.
- Texte « élu PAPA de l'année » (ou PAPY, TONTON, PARRAIN…), entièrement personnalisable.
- Aperçu en direct : choisissez vos textes, la police de chaque ligne et un motif.`,
    usage: `Personnalisation & Entretien
- Composez vos lignes et choisissez la police et le motif ; l'aperçu s'affiche sur le verre.
- Gravure permanente qui résiste au lave-vaisselle.
- Manipulez comme un verre classique (le verre reste fragile aux chocs).`,
    returns: `Expédition & Retour
- Expédié en colis suivi, soigneusement protégé (verre fragile).
- Personnalisé par gravure = non remboursable une fois la gravure lancée (article L221-28).
- Un souci à la réception (colis abîmé, erreur de notre part) ? Écrivez-nous vite avec une photo, on trouvera toujours une solution ensemble.`,
  },

  "porte-cles-cristal-led-coeur": CRISTAL_LED_KEYRING_INFO,
  "porte-cles-cristal-led-rectangle": CRISTAL_LED_KEYRING_INFO,
  "porte-serviettes-bois-fleur": {
    material:
      "Bois clair découpé au laser dans notre atelier.\nTrois pièces : le panneau décoré devant, un panneau plein derrière, et la base à encoches.\nAucune colle, aucune vis : tout s'emboîte.\nLe veinage varie légèrement d'une pièce à l'autre — chaque porte-serviettes est unique.",
    usage:
      "Il reçoit des serviettes en papier pliées, qui se glissent entre les deux panneaux (serviettes non fournies).\nCe modèle n'est pas personnalisable : le motif est découpé, il n'y a ni gravure ni texte.\nUn chiffon doux suffit pour l'entretien. Évitez de le laisser dans un endroit humide.",
    returns:
      "Expédié à plat en lettre suivie : 6,50 € à domicile, 4,90 € en point relais, offert dès 45 € d'achat.\nRetrait en main propre possible sur rendez-vous (Val-d'Oise et communes voisines).\nDécoupe 3 à 5 jours ouvrés, puis expédition suivie.\nCe modèle n'étant pas personnalisé, il peut être retourné sous 14 jours, frais de retour à votre charge.",
  },
  "verre-a-vin-grave": {
    material:
      "Verre à vin professionnel, qualité restauration. Deux tailles : 36 cl (cristal, coupe tulipe, Ø 8,2 × H 22 cm) ou 47 cl (grand verre à coupe ronde, pour les vins rouges, Ø 9,8 × H 22,1 cm).\nGravure laser permanente : le motif est creusé dans le verre, il ne s'efface pas.\nRendu dépoli, effet givré, sans encre ni peinture.\nVendu à l'unité, par lot de 2 ou par lot de 4, dans chaque taille.",
    usage:
      "Trois façons de personnaliser : un modèle prêt (n° 1 à 20 — couples, monogramme, prénoms et dates, banderoles), une lettre fleurie, ou votre propre texte dans l'une de nos 8 écritures. L'aperçu se met à jour pendant que vous écrivez.\nPour les modèles avec prénoms (n° 14 à 17), le prénom et la date sont gravés dans l'écriture du modèle.\nVa au lave-vaisselle : la gravure ne bouge pas. Évitez les chocs contre l'évier, c'est du cristal.",
    returns:
      "Expédié en colis suivi, soigneusement calé (verre fragile) — à domicile ou en point relais.\nLivraison offerte en point relais dès 70 € d'achat (livraison à domicile payante).\nGravure 3 à 5 jours ouvrés, puis expédition suivie.\nPièce personnalisée : gravée à la commande, elle ne peut être ni reprise ni remboursée (article L221-28 du Code de la consommation). Relisez bien votre texte avant de valider.\nUn verre cassé à la réception ? Écrivez-nous avec une photo, on trouve toujours une solution.",
  },
  "flute-a-champagne-gravee": {
    material:
      "Flûte à champagne, contenance environ 21 cl (Ø 6,3 × H 21,4 cm).\nGravure laser permanente : le motif est creusé dans le verre, il ne s'efface pas.\nRendu dépoli, effet givré, sans encre ni peinture.\nVendue à l'unité, par lot de 2 ou par lot de 4.",
    usage:
      "Trois façons de personnaliser : un modèle prêt (n° 1 à 19 — couples, prénoms et dates, banderoles), une lettre fleurie, ou votre propre texte dans l'une de nos 8 écritures. L'aperçu se met à jour pendant que vous écrivez.\nPour les modèles avec prénoms, le prénom et la date sont gravés dans l'écriture du modèle.\nVa au lave-vaisselle : la gravure ne bouge pas. Manipulez le pied avec précaution, il est fin.",
    returns:
      "Expédiée en colis suivi, soigneusement calée (verre fragile) — à domicile ou en point relais.\nLivraison offerte en point relais dès 70 € d'achat (livraison à domicile payante).\nGravure 3 à 5 jours ouvrés, puis expédition suivie.\nPièce personnalisée : gravée à la commande, elle ne peut être ni reprise ni remboursée (article L221-28 du Code de la consommation). Relisez bien votre texte avant de valider.\nUne flûte cassée à la réception ? Écrivez-nous avec une photo, on trouve toujours une solution.",
  },
  "carafe-a-whisky-gravee": {
    material:
      "Carafe à whisky en verre taillé, bouchon hermétique à facettes et base étoilée.\nGravure laser permanente : le motif est creusé dans le verre, il ne s'efface pas.\nRendu dépoli, effet givré, sans encre ni peinture.\nÉdition limitée — verres assortis disponibles en option, gravés au même modèle.",
    usage:
      "Trois façons de personnaliser : un modèle prêt (n° 1 à 33), une lettre fleurie, ou votre propre texte — prénom, date, message, initiales.\nLavez la carafe à la main, à l'eau tiède, et laissez-la sécher retournée avant de remettre le bouchon.\nLe bouchon est hermétique : il garde l'arôme entre deux dégustations.",
    returns:
      "Expédiée en colis suivi, soigneusement calée (pièce lourde et fragile) — à domicile ou en point relais.\nLivraison offerte en point relais dès 70 € d'achat (livraison à domicile payante).\nGravure 3 à 5 jours ouvrés, puis expédition suivie.\nPièce personnalisée : gravée à la commande, elle ne peut être ni reprise ni remboursée (article L221-28 du Code de la consommation). Relisez bien votre texte avant de valider.\nCarafe cassée à la réception ? Écrivez-nous avec une photo, on trouve toujours une solution.",
  },
  "gobelet-isotherme-40oz": {
    material:
      "Gobelet isotherme 40 oz (1,1 L) en acier inoxydable double paroi.\nLivré avec son couvercle, sa paille réutilisable et un goupillon de nettoyage.\nAnse intégrée, base étudiée pour entrer dans un porte-gobelet de voiture.\nQuatre coloris : Crème, Blanc, Bleu marine, Rose.",
    usage:
      "Gravure laser personnalisée, composée par vous sur la fiche : dessins numérotés, cadre et son prénom, lettre fleurie et son prénom, texte, photo / logo, texte tout autour. La 1re gravure est comprise dans le prix ; chaque élément en plus +3 € (un cadre et son prénom, ou une lettre et son prénom, comptent pour deux), une photo en plus +6 €.\nLa gravure est creusée au laser : elle ne s'efface pas.\nGarde les boissons chaudes ou froides pendant des heures.\nLavez le gobelet à la main : ne le passez pas au lave-vaisselle et ne le mettez ni au micro-ondes ni au congélateur (double paroi isotherme).\nLe couvercle, la paille et le goupillon se lavent séparément.",
    returns:
      "Expédié en colis suivi, à domicile ou en point relais.\nGravure 3 à 5 jours ouvrés, puis expédition suivie.\nPièce personnalisée : gravée à la commande, elle ne peut être ni reprise ni remboursée (article L221-28 du Code de la consommation). Relisez bien votre texte avant de valider.",
  },
  "porte-serviettes-colombes": {
    material:
      "Bois clair découpé au laser dans notre atelier, posé sur une base contrastée qui fait ressortir le motif.\nTrois pièces : les colombes découpées devant, un panneau plein derrière, et la base à encoches.\nAucune colle, aucune vis : tout s'emboîte.\nLe veinage varie légèrement d'une pièce à l'autre — chaque porte-serviettes est unique.",
    usage:
      "Il reçoit des serviettes en papier pliées, qui se glissent entre les deux panneaux (serviettes non fournies).\nCe modèle n'est pas personnalisable : le motif est découpé, il n'y a ni gravure ni texte.\nUn chiffon doux suffit pour l'entretien. Évitez de le laisser dans un endroit humide.",
    returns:
      "Expédié à plat en lettre suivie : 6,50 € à domicile, 4,90 € en point relais, offert dès 45 € d'achat.\nRetrait en main propre possible sur rendez-vous (Val-d'Oise et communes voisines).\nDécoupe 3 à 5 jours ouvrés, puis expédition suivie.\nCe modèle n'étant pas personnalisé, il peut être retourné sous 14 jours, frais de retour à votre charge.",
  },
  "photophore-fee-bois": {
    material:
      "Bois découpé au laser dans notre atelier, en plusieurs épaisseurs superposées qui créent la profondeur du décor.\nLargeur : environ 14 cm.\nBougie LED à piles fournie — flamme électrique, sans cire ni fumée.\nLe veinage varie légèrement d'une pièce à l'autre : chaque photophore est unique.",
    usage:
      "Glissez la bougie LED à la base : la lumière traverse les découpes et anime le décor.\nCe modèle n'est pas personnalisable — le décor est découpé tel quel.\nUn chiffon doux et sec suffit pour l'entretien ; évitez l'humidité.\nSécurité : n'utilisez jamais de bougie à flamme dans ce photophore, le bois et les découpes fines ne sont pas prévus pour.",
    returns:
      "Expédié en colis suivi, à domicile ou en point relais.\nExpédition sous 2 à 3 jours ouvrés.\nCe modèle n'étant pas personnalisé, il peut être retourné sous 14 jours s'il ne vous convient pas, frais de retour à votre charge.",
  },
  "cartes-etapes-bebe-animaux": {
    material:
      "Bois clair découpé au laser dans notre atelier.\nDouze pièces en forme de têtes d'animaux : ours, renard et faon, qui alternent au fil des mois.\nLes chiffres, le mot « mois » et les oreilles sont des pièces noires découpées à part et posées en relief.\nLe veinage varie légèrement d'une pièce à l'autre : chaque lot est unique.",
    usage:
      "Posez la tête du mois à côté de bébé pour la photo souvenir, puis rangez-la — ou accrochez-les en décoration dans la chambre.\nCe lot n'est pas personnalisable : les mois sont découpés d'avance, de 1 à 12.\nUn chiffon doux et sec suffit pour l'entretien. Évitez l'humidité et ne laissez pas bébé les porter à la bouche sans surveillance.",
    returns:
      "Expédié à plat en colis suivi, à domicile ou en point relais.\nExpédition sous 2 à 3 jours ouvrés.\nCe lot n'étant pas personnalisé, il peut être retourné sous 14 jours s'il ne vous convient pas, frais de retour à votre charge.",
  },
  "cartes-etapes-bebe-girafe": {
    material:
      "Bois clair découpé et gravé au laser dans notre atelier.\nDouze disques, un par mois : la girafe est une pièce en relief rapportée sur le côté du disque.\nGravure sans encre ni peinture — le motif est creusé dans le bois.\nLe veinage varie légèrement d'une pièce à l'autre : chaque lot est unique.",
    usage:
      "Posez le disque du mois à côté de bébé pour la photo souvenir, puis rangez-le — ou accrochez-les en décoration dans la chambre.\nCe lot n'est pas personnalisable : les mois sont gravés d'avance, de 1 à 12.\nUn chiffon doux et sec suffit pour l'entretien. Évitez l'humidité et ne mettez pas les disques à la bouche de bébé sans surveillance.",
    returns:
      "Expédié à plat en colis suivi, à domicile ou en point relais.\nExpédition sous 2 à 3 jours ouvrés.\nCe lot n'étant pas personnalisé, il peut être retourné sous 14 jours s'il ne vous convient pas, frais de retour à votre charge.",
  },
  "veilleuse-arbre-de-vie-prenom": {
    material:
      "Bois clair découpé et gravé au laser dans notre atelier, sur un fond acrylique coloré qui diffuse la lumière.\nSocle rond ajouré, emboîté — la veilleuse tient debout toute seule.\nÉclairage LED doux, alimenté par piles.\nLe veinage du bois varie légèrement d'une pièce à l'autre — chaque veilleuse est unique.",
    usage:
      "Le prénom est gravé sous l'arbre, dans l'une de nos 8 écritures — les prénoms des photos sont des exemples.\nLa couleur de la lumière se choisit à la commande : bleu, blanc chaud, blanc, vert, rouge ou jaune.\nUn chiffon doux et sec suffit pour l'entretien. Ne pas mouiller.",
    returns:
      "Expédiée en colis suivi, à domicile ou en point relais.\nGravure et montage 3 à 5 jours ouvrés, puis expédition suivie.\nPièce personnalisée : gravée à la commande, elle ne peut être ni reprise ni remboursée (article L221-28 du Code de la consommation). Relisez bien le prénom avant de valider.",
  },
  "support-telephone-bois-ajoure": {
    material:
      "Bois clair découpé au laser dans notre atelier.\nLe motif — feuilles d'érable, lierre et glands — est ajouré : il traverse le panneau de part en part.\nDeux pièces plates qui s'emboîtent, sans colle ni vis.\nLe veinage varie légèrement d'une pièce à l'autre — chaque support est unique.",
    usage:
      "Le motif est découpé : il n'est pas modifiable et ne peut pas recevoir de photo ni de dessin.\nEn option, un prénom est gravé sur la base, la bande pleine sous le motif. La base étant étroite, un prénom court reste le plus lisible.\nUn chiffon doux suffit pour l'entretien. Évitez les endroits humides.",
    returns:
      "Expédié à plat en lettre suivie : 6,50 € à domicile, 4,90 € en point relais, offert dès 45 € d'achat.\nDécoupe 3 à 5 jours ouvrés, puis expédition suivie.\nAvec un prénom gravé, la pièce est personnalisée : elle ne peut être ni reprise ni remboursée (article L221-28 du Code de la consommation). Sans gravure, le retour reste possible sous 14 jours, frais de retour à votre charge.",
  },
  "decoration-noel-verre-gravee": {
    material:
      "Cristal transparent, disque rond de 10 cm au bord biseauté.\nRuban de satin bleu, prêt à suspendre.\nGravure au laser dans notre atelier : elle ressort en blanc givré dans le cristal.",
    usage:
      "Choisissez ce que vous voulez faire graver : un de nos 27 dessins de Noël, votre texte, ou votre photo / votre logo.\nUn texte est compris (prénom, petit mot), dans la police de votre choix. Avec un dessin de Noël ou votre photo : 21,90 €, texte compris. Une date en plus : +3 €.\nEntretien : un chiffon doux et sec. Le cristal est fragile : manipulez-le avec soin.",
    returns:
      "Expédiée en colis, bien calée.\nPièce personnalisée : gravée à la commande, elle ne peut être ni reprise ni remboursée (article L221-28 du Code de la consommation). Relisez bien votre texte avant de valider.",
  },
  "support-telephone-bois-grave": {
    material:
      "Bois clair de 3 mm, découpé et gravé au laser dans notre atelier.\nTrois tailles : petit 76 × 142 mm, standard 80 × 151 mm, grand 86 × 165 mm (largeur × hauteur du dossier).\nDeux pièces plates qui s'emboîtent : aucun outil, aucune colle.\nUne ouverture en bas du dossier laisse passer le câble de recharge (vous pouvez la retirer).\nLe veinage varie légèrement d'une pièce à l'autre — chaque support est unique.",
    usage:
      "Vous composez votre support vous-même : la forme, la taille, puis ce que vous voulez y graver — un texte dans l'écriture de votre choix, un de nos dessins, votre photo, ou une lettre fleurie avec un nom dans la bande. Chaque élément gravé : + 3 €. Vous placez chaque élément où vous voulez sur le support.\nVous pouvez aussi choisir un motif ajouré, découpé dans le bois (+ 5 €), avec ou sans gravure, ou garder le bois nu. La première gravure est offerte ; le motif ajouré se paie toujours.\nUne photo nette et bien éclairée donne la meilleure gravure ; sur le bois, elle ressort en brun.\nUn chiffon doux suffit pour l'entretien. Évitez de le laisser dans un endroit humide.",
    returns:
      "Expédié à plat en lettre suivie : 6,50 € à domicile, 4,90 € en point relais, offert dès 45 € d'achat.\nFabrication 3 à 5 jours ouvrés, puis expédition suivie.\nPièce personnalisée : découpée et gravée à la commande, elle ne peut être ni reprise ni remboursée (article L221-28 du Code de la consommation). Relisez bien votre texte avant de valider.",
  },
  "porte-stylo-coq-coupe-du-monde": WORLDCUP_PEN_INFO,
  "porte-stylo-portugal-coupe-du-monde": WORLDCUP_PEN_INFO,
  "porte-stylo-argentine-coupe-du-monde": WORLDCUP_PEN_INFO,
  "porte-stylo-espagne-coupe-du-monde": WORLDCUP_PEN_INFO,
  "cristal-photo-3d-vertical": CRISTAL_INFO,
  "cristal-photo-3d-horizontal": CRISTAL_INFO,
};

export function getProductInfo(slug) {
  return productInfo[slug] || null;
}
