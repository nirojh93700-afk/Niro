# Modèles des mails d'aperçu, produit par produit (gérant, 12/12/2026 : « garde les exemples des messages pour chaque produit »)

Règles communes :
- L'image = la photo de l'écran du logiciel, **seulement recadrée** à l'intérieur du cadre (pas de traits, poignées,
  règles, barre du Mac). ⛔ On ne retouche jamais la photo (pas de noir et blanc, pas de contraste, rien d'effacé).
- Envoi par `/api/admin/send-client-email` {to, subject, message, imageUrl} ; image téléversée par `/api/upload`.
- Sujet : « Votre commande <RÉF> : l'aperçu de votre <objet> ».
- Toujours la phrase de l'écran : « Il s'agit d'un aperçu à l'écran : une fois gravé, le rendu réel est plus fin et plus net. »
- Montrer le mail rendu, attendre « Envoie », un seul envoi, vérifier la boîte d'envoi.

## Verre (verre à whisky, vin, flûte, cocktail, carafe — tout objet en VERRE) : ⛔ TOUJOURS DIRE QUE C'EST GIVRÉ
```
Bonjour <Prénom / Madame Nom>,

Merci pour votre commande.

Voici l'aperçu de votre photo, telle qu'elle sera gravée sur la face de votre verre à whisky.[ Votre texte « … » sera gravé en plus, sous la photo.]

Il s'agit d'un aperçu à l'écran : une fois gravé, le rendu réel est plus fin et plus net. Sur le verre, la gravure a un rendu blanc givré.

N'hésitez pas à nous dire si cet aperçu vous convient.

Belle journée à vous.
```
(Si la commande a un texte payé qui n'est pas sur l'écran : le dire au gérant AVANT, et l'écrire dans le mail.)

## Puzzle photo gravé (bois)
```
Bonjour,

Merci pour votre commande.

Voici l'aperçu de votre photo, telle qu'elle sera gravée sur votre puzzle en bois de <N> pièces. Il s'agit d'un aperçu à l'écran : une fois gravé, le rendu réel est plus fin et plus net.

N'hésitez pas à nous dire si cet aperçu vous convient.

Belle journée à vous.
```

## Gobelet isotherme
```
Bonjour <Prénom>,

Merci pour votre commande.

Voici l'aperçu de votre photo, telle qu'elle sera gravée sur la face de votre gobelet isotherme <couleur>. Il s'agit d'un aperçu à l'écran : une fois gravé, le rendu réel est plus fin et plus net.

N'hésitez pas à nous dire si cet aperçu vous convient.

Belle journée à vous.
```

## Cristal photo 3D
```
Bonjour <Prénom>,

Merci pour votre commande.

Voici l'aperçu de la gravure en 3D de votre photo, telle qu'elle sera gravée à l'intérieur de votre <taille> cristal <vertical/horizontal>. Il s'agit d'un aperçu à l'écran : une fois gravé, le rendu réel est plus fin et plus net, et l'on distingue beaucoup mieux les personnes et les détails.

N'hésitez pas à nous dire si cet aperçu vous convient.

Belle journée à vous.
```

Envoyés le 12/12 avec ces modèles : Chapellet 1U2XA78F (gobelet), Cadet 14HFIVPE (verre, SANS la phrase givré), Lesénéchal 159EED6L (verre),
Barbero 1KUYITVI (verre, SANS la phrase de l'écran).
