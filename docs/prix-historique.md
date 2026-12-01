# 🗂️ HISTORIQUE DES PRIX — POUR POUVOIR REVENIR EN ARRIÈRE

> Demande du gérant le 16/09/2026 : « enregistre les prix d'avant si je veux revenir
> plus tard pour remettre ».
> Ce fichier garde **les prix tels qu'ils étaient AVANT chaque hausse**, avec la
> manière exacte de les remettre. **Il ne se régénère pas tout seul** : à chaque
> changement de prix, ajouter une entrée datée en haut de la section 1.

---

## 1. Les changements, du plus récent au plus ancien

### 01/12/2026 — Verre à vin : lots mis à la règle des lots (taux du whisky 30 cl)
- Gérant : « tu fais ça pour tous les verres, après on verra si on doit modifier ».
- 36 cl lot de 4 : 63,90 → **64,90 €** (`verre-vin-4`). 47 cl lot de 2 : 39,90 → **41,90 €** (`verre-vin-47-2`) ; lot de 4 : 77,90 → **78,90 €** (`verre-vin-47-4`).
- Pour revenir : remettre 63.90 / 39.90 / 77.90 sur ces trois variantes.

### 01/12/2026 — Grand tumbler en cristal 39 cl : 19,90 → 21,90 € à l'unité
- Gérant (après le relevé des prix sur Internet) : « 21,90 ». `verre-tumbler-39-1` dans `src/lib/products.js`.
- Lots du 39 cl (règle du gérant = taux du whisky 30 cl) : lot de 2 37,90 → **41,90 €**, lot de 4 71,90 → **78,90 €**. 37 cl inchangé (19,90 / 37,90 / 71,90 €).
- Pour revenir : `verre-tumbler-39-1` 19.90, `-39-2` 37.90, `-39-4` 71.90.

### 19/11/2026 — Gravure : retour aux règles d'AVANT le 15/11 (sauf le carnet)
- Annulés : « la moins chère offerte » (15/11), « une seule gravure offerte par commande » (bijoux 16/11, verres 18/11), une seule offerte (plaques de
  naissance, numéro de table, coffrets de marque-pages, 16/11), « le moins cher compris » du support (15/11). Carnet : inchangé (16/11).
- Exemples : collier double cœur 1 face 0 € → 3 €, 2 faces 3 € → 6 € · bracelet à une face 0 € → 3 € · marque-page texte seul 9,90 → 12,90 € ·
  support petit + 1 texte 15,90 → 18,90 € · plaque acier photo + texte 8 € → 11 €.
- Marque-pages (même jour, « le premier offert ») : la 1re gravure est offerte, une seule par ligne (coffret compris) ; marque-page texte seul 9,90 € (inchangé par rapport à aujourd'hui).
- Support (même jour, « une gravure offerte, après facturer ») : 1er élément gravé offert, motif ajouré toujours +5 € (petit + 1 texte 15,90 € ; motif seul 20,90 €).
- Carnet (même jour, « pareil, juste une gravure offerte ») : la 1re gravure offerte (avant : la moins chère). Ex. photo (4 €) puis texte : +3 € au lieu de +4 €.
- Verres (même jour, « un élément gravé trois euros, deux éléments cinq euros ») : verre 1 inchangé (un élément offert) ; chaque autre verre logo seul OU texte seul +3 €, deux éléments (logo + texte, ou texte + date) +5 € (avant : texte + date sans logo = +3 €). Whisky lot de 2 texte + date 43,90 → 45,90 €.
- Pour revenir à « la moins chère » : réappliquer 083f2a6a, c0855cb6, 8bf137e4, be4762ca (partie gravure), 2eba74a4.

### 18/10/2026 (après-midi) — 5 bijoux de plus : nouveaux prix donnés par le gérant (barré en ,90)
| Bijou | **AVANT (code → barré → payé)** | Après (code → barré → payé) |
|---|---|---|
| Bracelet homme cuir à plaque (`bracelet-homme-plaque-cuir`) | **37,90 → 33,90 → 30,51** | 23,90 → 21,90 → 19,71 |
| Bracelet perles à pastille (`bracelet-perles-pastille`) | **37,90 / 36,90 argenté → 33,90 / 32,90 → 30,51 / 29,61** | 27,90 → 24,90 → 22,41 |
| Bracelet cœur grosse chaîne (`bracelet-coeur-chaine`) | **37,90 → 33,90 → 30,51** | 29,90 → 26,90 → 24,21 |
| Collier double cœur (`collier-double-coeur`) | **37,90 / 36,90 → 33,90 / 32,90 → 30,51 / 29,61** | 29,90 → 26,90 → 24,21 |
| Collier médaillon livre (`collier-medaillon-livre`) | **40,90 / 41,90 bicolore → 36,90 / 37,90 → 33,21 / 34,11** | 31,90 → 28,90 → 26,01 |

### 18/10/2026 — 6 colliers : nouveaux prix donnés par le gérant (barré en ,90, payé = barré − 10 %)
Règle du gérant : « le prix que je te donne = à peu près ce que la cliente paie ; le prix barré finit toujours par ,90 ».
Prix du code = celui d'où la remise bijoux calcule le barré (`roundTo90(code × 0,9)`).

| Collier | **AVANT (code → barré → payé)** | Après (code → barré → payé) |
|---|---|---|
| Cœur plat (`collier-coeur-grave`) | **37,90 / 36,90 argenté → 33,90 / 32,90 → 30,51 / 29,61** | 27,90 → 24,90 → 22,41 |
| Pastille ronde (`collier-pastille`) | **33,90 / 32,90 argenté → 30,90 / 29,90 → 27,81 / 26,91** | 23,90 → 21,90 → 19,71 |
| Cœur et deux plaques (`collier-coeur-plaques`) | **37,90 / 36,90 argenté → 33,90 / 32,90 → 30,51 / 29,61** | 30,90 → 27,90 → 25,11 |
| Trois cœurs (`collier-3coeurs`) | **37,90 → 33,90 → 30,51** | 30,90 → 27,90 → 25,11 |
| Médaillon pivotant (`collier-medaillon-pivotant`) | **37,90 / 36,90 argenté → 33,90 / 32,90 → 30,51 / 29,61** | 29,90 → 26,90 → 24,21 |
| Médaillon cœur ouvrable (`collier-medaillon-coeur-ouvrable`) | code 38,90 / bicolore 44,90, mais **en ligne réglé dans Gestion : barré 31,90 → payé 28,71 (bicolore 33,90 → 30,51)** | 31,90 → 28,90 → 26,01 (les 3 couleurs) |

### 18/10/2026 — Bijoux : chaque texte gravé à +3 €, plus aucune gravure offerte
Demande du gérant : « Tu mets tout à trois euros, les gravures, y a pas offert le premier ». Prix des bijoux
inchangés ; seul le supplément de gravure change. Les photos gravées (+8 €) et les motifs (1er offert) ne bougent pas.

| Bijou | **AVANT (à remettre)** | Après |
|---|---|---|
| Collier Couple Puzzle | pendentifs 1 et 2 **compris** | +3 € par pendentif |
| Collier Couple Cœur (lot de 2) | pendentifs 1 et 2 **compris** | +3 € par pendentif |
| Collier Enveloppe | recto **compris**, verso par l'option « Recto-Verso » (**29,90 €** au code au lieu de 27,90) | +3 € par face, 3 options de couleur (ids `env-recto-*` gardés, `env-rv-*` retirés) |
| Collier Plaque Acier | recto **compris**, verso **+5 €** | +3 € par face |
| Médaillon Cœur ouvrable | couverture **comprise**, pages et dos **+5 €** | +3 € par face |
| Médaillon Livre | couverture **comprise**, pages **+5 €** | +3 € par face |
| Pendentif géométrique | face avant **comprise** | +3 € par face |
| Bracelet empreinte bébé | texte **compris** (obligatoire) | +3 €, facultatif |
| Bracelet gourmette homme | **+4,50 €** | +3 € |
| Bracelet acier & silicone | **+5,40 €** | +3 € |
| Collier Cœur & Zircon | **+2,70 €** | +3 € |

Pour revenir : `git show <commit>^:src/lib/products.js` (le commit de ce changement) et recopier les `engravingPricing`,
libellés et variantes de ces 11 fiches.

### 11/10/2026 — Puzzles en bois à encastrer (les 9) : 29,90 € → 19,90 €
Demande du gérant : « Mets le puzzle enfants à 19,90 € ». Prénom gravé toujours compris. Le puzzle photo gravé
(24 à 120 pièces, 29,90 à 37,90 €) n'est PAS concerné. Pour revenir : `price: 29.9` sur les 9 variantes
`puzzle-<thème>-unite` dans `src/lib/products.js`.

### 16/09/2026 — Hausse de 3 produits après relevé du marché
Raison : relevé de marché (`docs/prix-marche.md`). Accord du gérant : « OK applique les
prix augmentent ». Commits : **`1268fde`** (verre à vin) et **`9c19697`** (flûte +
ronds de serviette). État juste avant : commit **`858d131`**.

| Produit | Option | **AVANT (à remettre)** | Après |
|---|---|---|---|
| **Verre à vin gravé** (`verre-a-vin-grave`) | À l'unité | **12,90 €** | 15,90 € |
| | Lot de 2 | **24,90 €** | 29,90 € |
| | Lot de 4 | **49,90 €** | 57,90 € |
| **Flûte à champagne gravée** (`flute-a-champagne-gravee`) | À l'unité | **12,90 €** | 17,90 € |
| | Lot de 2 | **24,90 €** | 33,90 € |
| | Lot de 4 | **49,90 €** | 64,90 € |
| **Ronds de serviette** (`ronds-de-serviette-bois`) | À l'unité | **4,50 €** | 5,90 € |
| | Lot de 20 | 70,00 € | *inchangé* |
| | Lot de 50 | 145,00 € | *inchangé* |

**⚠️ Deux TEXTES ont changé en même temps — les remettre aussi, sinon la fiche mentira :**
1. `flute-a-champagne-gravee` → titre du variant du lot de 4 :
   `"Lot de 4 — livraison offerte"` → remettre **`"Lot de 4"`**
   (à 49,90 € le lot ne franchit plus le seuil de 60 €, donc la livraison n'est plus offerte).
2. `ronds-de-serviette-bois` → champ `note` : « Tarif dégressif : **5,90 €** à l'unité… »
   → remettre **« Tarif dégressif : 4,50 € à l'unité, 3,50 €/pièce dès 20, 2,90 €/pièce dès 50. »**

**Comment remettre (le plus simple)** — éditer `src/lib/products.js` à la main avec le
tableau ci-dessus, puis `npm run build` et pousser. Ou voir les diffs exacts :
```
git show 1268fde -- src/lib/products.js
git show 9c19697 -- src/lib/products.js
```
⚠️ **NE PAS faire `git revert`** sur ces deux commits : ils contiennent aussi le devis
de Ludovic NOEL et le relevé de marché, qu'on ne veut pas perdre.

**⚠️ ET SURTOUT — L'ADMIN PRIME SUR LE CODE.** Si un prix a été modifié depuis
Gestion → Produits & Stock, l'override admin recouvre le code : remettre le prix dans
le code ne changera **rien** sur la fiche. Dans ce cas, le remettre **dans Gestion**.

---

## 2. Photo complète de TOUS les prix au 15/09/2026 (avant la première hausse)

> Généré depuis le commit `858d131`. C'est le filet de sécurité : même si un prix est
> changé plus tard sans être noté en section 1, on retrouve ici ce qu'il valait.
> Les bijoux : prix du CODE (le prix payé par la cliente est ce prix × 0,9 × 0,9,
> remise bijoux −10 % — le détail est dans `docs/etat-bijoux.md`).

| Produit | slug | Catégorie | Option | Prix |
|---|---|---|---|---|
| Collier Enveloppe Message Secret | `collier-enveloppe-message-secret` | bijoux | Recto uniquement / Doré | **27,90 €** |
|  |  |  | Recto uniquement / Argent | **27,90 €** |
|  |  |  | Recto uniquement / Or Rose | **27,90 €** |
|  |  |  | Recto-Verso / Doré | **29,90 €** |
|  |  |  | Recto-Verso / Argent | **29,90 €** |
|  |  |  | Recto-Verso / Or Rose | **29,90 €** |
| Collier Médaillon Cœur ouvrable | `collier-medaillon-coeur-ouvrable` | bijoux | Argent | **38,90 €** |
|  |  |  | Doré | **38,90 €** |
|  |  |  | Bicolore (Or & Argent) | **44,90 €** |
| Bracelet Homme Identité (Gourmette) | `bracelet-homme-identite-gourmette` | bijoux | Acier inoxydable | **30,90 €** |
| Bracelet Homme Acier & Silicone | `bracelet-homme-acier-silicone` | bijoux | Plaque argentée | **26,90 €** |
|  |  |  | Plaque noire | **26,90 €** |
| Numéro de table Arches Bohèmes | `numero-table-arches-bohemes` | mariage | À l'unité (1-9) | **18,90 €** |
|  |  |  | Lot de 10+ (prix unitaire) | **16,90 €** |
| Numéro de table Eucalyptus | `numero-table-eucalyptus` | mariage | À l'unité (1-9) | **14,90 €** |
|  |  |  | Lot de 10+ (prix unitaire) | **12,90 €** |
| Numéro de table Feuillage | `numero-table-feuillage` | mariage | À l'unité (1-9) | **14,90 €** |
|  |  |  | Lot de 10+ (prix unitaire) | **12,90 €** |
| Étiquette de serviette Initiales | `etiquette-serviette-initiales` | mariage | À la pièce | **5,90 €** |
| Numéro de table Arche géométrique | `numero-table-arche-geometrique` | mariage | À l'unité (1-9) | **14,90 €** |
|  |  |  | Lot de 10+ (prix unitaire) | **12,90 €** |
| Ronds de serviette personnalisés | `ronds-de-serviette-bois` | mariage | À l'unité | **4,50 €** |
|  |  |  | Lot de 20 (3,50 €/pièce) | **70,00 €** |
|  |  |  | Lot de 50 (2,90 €/pièce) | **145,00 €** |
| Menu de mariage en bois gravé | `menu-de-mariage-bois-grave` | mariage | À l'unité (1-9) | **34,90 €** |
|  |  |  | Lot de 10+ (prix unitaire) | **31,90 €** |
| Plaque de porte enfant | `plaque-de-porte-enfant` | deco | Plaque personnalisée | **29,99 €** |
| Clé USB personnalisée | `cle-usb-personnalisee` | cadeaux | Clé USB gravée | **14,99 €** |
| Pyramide cristal — Gravure 3D [MASQUÉ] | `pyramide-cristal-gravure-3d` | cristal | 50 mm | **39,90 €** |
| Bracelet Homme Tressé & Acier | `bracelet-homme-cuir-tresse-acier` | bijoux | Argenté / Sans texte | **24,90 €** |
|  |  |  | Argenté / Avec texte | **28,90 €** |
|  |  |  | Doré / Sans texte | **24,90 €** |
|  |  |  | Doré / Avec texte | **28,90 €** |
|  |  |  | Noir / Sans texte | **24,90 €** |
|  |  |  | Noir / Avec texte | **28,90 €** |
| Porte-clés aspect cuir à graver | `porte-cles-cuir-a-graver` | cadeaux | Marron | **7,90 €** |
|  |  |  | Noir | **7,90 €** |
| Trophée cristal — Gravure 3D [MASQUÉ] | `trophee-cristal-vierge-3d` | cristal | 14 cm | **69,90 €** |
| Cristal Photo 3D — Vertical | `cristal-photo-3d-vertical` | cristal | Petit — 5×5×8 cm · Couple (1-2) | **39,90 €** |
|  |  |  | Moyen — 5×6×10 cm · 2-3 personnes | **59,90 €** |
|  |  |  | Grand — 6×8×12 cm · Famille (2-4) | **99,90 €** |
|  |  |  | XL — 6×10×15 cm · Grand groupe (5-6) | **149,90 €** |
| Cristal Photo 3D — Horizontal | `cristal-photo-3d-horizontal` | cristal | Petit — 8×5×5 cm · Couple (1-2) | **39,90 €** |
|  |  |  | Moyen — 10×6×5 cm · 2-3 personnes | **59,90 €** |
|  |  |  | Grand — 12×8×6 cm · Famille (2-4) | **99,90 €** |
|  |  |  | XL — 15×10×6 cm · Grand groupe (5-6) | **149,90 €** |
| Bracelet Homme Chaîne Acier | `bracelet-homme-chaine-acier` | bijoux | Argenté | **27,90 €** |
| Bracelet Femme Acier | `bracelet-femme-acier` | bijoux | Doré | **27,90 €** |
| Bracelet Empreinte Pied de Bébé | `bracelet-empreinte-pied-bebe` | bijoux | Argenté | **19,90 €** |
|  |  |  | Doré | **19,90 €** |
| Bracelet Femme Cœur | `bracelet-femme-coeur` | bijoux | Doré | **27,90 €** |
|  |  |  | Or rose | **27,90 €** |
|  |  |  | Argenté | **26,90 €** |
|  |  |  | Multicolore | **27,90 €** |
| Bracelet Femme Papillon ajouré | `bracelet-femme-papillon` | bijoux | Argenté | **27,90 €** |
|  |  |  | Doré | **27,90 €** |
|  |  |  | Noir | **24,90 €** |
|  |  |  | Or Rose | **29,90 €** |
| Bracelet Cœur argenté | `bracelet-coeur-acier` | bijoux | Argenté | **18,90 €** |
| Bracelet Maille Trombone doré | `bracelet-maille-trombone` | bijoux | Doré | **21,90 €** |
| Bracelet Ange | `bracelet-ange` | bijoux | Doré | **18,90 €** |
|  |  |  | Argenté | **18,90 €** |
| Bracelet Cœur à graver | `bracelet-coeur-a-graver-ot` | bijoux | Doré | **27,90 €** |
|  |  |  | Or Rose | **27,90 €** |
|  |  |  | Argenté | **27,90 €** |
| Collier Couple Cœur (lot de 2) | `collier-couple-coeur-lot2` | bijoux | Or Rose | **27,90 €** |
| Collier Plaque Acier | `collier-plaque-acier` | bijoux | Acier Noir | **32,90 €** |
|  |  |  | Argenté | **29,90 €** |
|  |  |  | Argenté et Noir | **33,90 €** |
|  |  |  | Doré | **33,90 €** |
|  |  |  | Noir | **30,90 €** |
| Collier Cœur scintillant doré | `collier-coeur-scintillant` | bijoux | Doré | **27,90 €** |
| Collier Perle solitaire | `collier-perle-solitaire` | bijoux | Doré | **21,90 €** |
| Collier Cœur & Zircon doré | `collier-coeur-zircon` | bijoux | Doré | **27,90 €** |
| Collier Double Cœur à graver | `collier-double-coeur` | bijoux | Doré | **37,90 €** |
|  |  |  | Or rose | **37,90 €** |
|  |  |  | Argenté | **36,90 €** |
| Collier Cœur & 2 plaques à graver | `collier-coeur-plaques` | bijoux | Doré | **37,90 €** |
|  |  |  | Or rose | **37,90 €** |
|  |  |  | Argenté | **36,90 €** |
| Collier 3 Cœurs entrelacés à graver | `collier-3coeurs` | bijoux | Doré | **37,90 €** |
| Bracelet Cœur grosse chaîne à graver | `bracelet-coeur-chaine` | bijoux | Doré | **37,90 €** |
| Bracelet cordon à plaque gravée | `bracelet-cordon-plaque` | bijoux | Noir / boucle noire | **21,90 €** |
|  |  |  | Noir / boucle acier | **21,90 €** |
|  |  |  | Gris foncé / boucle noire | **21,90 €** |
| Collier Médaillon pivotant à graver | `collier-medaillon-pivotant` | bijoux | Doré | **37,90 €** |
|  |  |  | Or rose | **37,90 €** |
|  |  |  | Argenté | **36,90 €** |
| Bracelet homme cuir & plaque à graver | `bracelet-homme-plaque-cuir` | bijoux | Noir chiné | **37,90 €** |
|  |  |  | Bleu marine chiné | **37,90 €** |
|  |  |  | Marron | **37,90 €** |
| Collier Pastille à graver recto-verso | `collier-pastille` | bijoux | Doré | **33,90 €** |
|  |  |  | Or rose | **33,90 €** |
|  |  |  | Argenté | **32,90 €** |
| Collier Cœur à graver recto-verso | `collier-coeur-grave` | bijoux | Doré | **37,90 €** |
|  |  |  | Or rose | **37,90 €** |
|  |  |  | Argenté | **36,90 €** |
| Bracelet perles à pastille gravée | `bracelet-perles-pastille` | bijoux | Doré | **37,90 €** |
|  |  |  | Argenté | **36,90 €** |
| Collier Médaillon Livre | `collier-medaillon-livre` | bijoux | Argenté | **40,90 €** |
|  |  |  | Doré | **40,90 €** |
|  |  |  | Doré et Argenté | **41,90 €** |
| Collier Couple Puzzle géométrique | `collier-couple-puzzle` | bijoux | Argenté | **19,90 €** |
|  |  |  | Or Rose | **22,90 €** |
| Collier Femme Pendentif géométrique | `collier-femme-pendentif-geometrique` | bijoux | Argenté | **26,90 €** |
|  |  |  | Arc en Ciel | **30,90 €** |
|  |  |  | Doré | **29,90 €** |
|  |  |  | Noir | **29,90 €** |
|  |  |  | Or Rose | **29,90 €** |
| Clé USB Cristal — Gravure 3D | `cle-usb-cristal-3d` | cristal | 4 Go | **17,90 €** |
| Clé USB Bois — Coffret | `cle-usb-bois-coffret` | cadeaux | 4 Go | **24,90 €** |
| Porte-clés Cristal LED Cœur — Gravure 3D | `porte-cles-cristal-led-coeur` | cristal | Cœur | **24,90 €** |
| Porte-clés Cristal LED Rectangle — Gravure 3D | `porte-cles-cristal-led-rectangle` | cristal | Rectangle | **22,90 €** |
| Pièce ronde laiton à graver | `piece-ronde-laiton` | cadeaux | Laiton | **14,90 €** |
| Verre à whisky portrait personnalisé | `verre-a-whisky-grave` | verres | À l'unité | **19,90 €** |
|  |  |  | Lot de 2 | **37,90 €** |
|  |  |  | Lot de 4 — livraison offerte | **71,90 €** |
| Verre à whisky à personnaliser | `verre-a-whisky-fete-des-peres` | verres | Verre à whisky à personnaliser | **19,90 €** |
| Verre à vin gravé | `verre-a-vin-grave` | verres | À l'unité | **12,90 €** |
|  |  |  | Lot de 2 | **24,90 €** |
|  |  |  | Lot de 4 | **49,90 €** |
| Flûte à champagne gravée | `flute-a-champagne-gravee` | verres | À l'unité | **12,90 €** |
|  |  |  | Lot de 2 | **24,90 €** |
|  |  |  | Lot de 4 | **49,90 €** |
| Carafe à whisky gravée | `carafe-a-whisky-gravee` | verres | Carafe gravée | **54,90 €** |
| Couverts enfants personnalisés | `couverts-enfants-personnalises` | deco | Jeu de 4 — couteau, fourchette, grande et petite cuillère | **34,90 €** |
| Lampe LED PSG | `lampe-led-paris-saint-germain` | deco | Lampe LED PSG | **29,90 €** |
| Lampe Arbre de Vie | `arbre-de-vie-lumineux` | deco | Lampe Arbre de Vie | **29,90 €** |
| Veilleuse Arbre de Vie Ronde | `veilleuse-arbre-de-vie-ronde` | deco | Veilleuse Arbre de Vie Ronde | **29,90 €** |
| Veilleuse Arbre de Vie au prénom | `veilleuse-arbre-de-vie-prenom` | deco | Veilleuse Arbre de Vie au prénom | **34,90 €** |
| Bougeoir Flottant | `bougeoir-mandala-bois` | deco | Bougeoir Flottant | **22,90 €** |
| Photophore fée en bois | `photophore-fee-bois` | deco | Photophore fée — bougie LED incluse | **27,90 €** |
| Bougeoir Fleur de Lotus | `bougeoir-fleur-de-lotus` | deco | Bois naturel | **16,90 €** |
| Support téléphone en bois gravé | `support-telephone-bois-grave` | deco | Texte seul | **12,90 €** |
|  |  |  | Dessin au choix | **14,90 €** |
|  |  |  | Lettre fleurie | **14,90 €** |
|  |  |  | Photo gravée | **19,90 €** |
| Support téléphone en bois ajouré | `support-telephone-bois-ajoure` | deco | Bois naturel | **12,90 €** |
| Porte-serviettes en bois — fleur | `porte-serviettes-bois-fleur` | mariage | Modèle fleur | **11,90 €** |
| Porte-serviettes colombes | `porte-serviettes-colombes` | mariage | Modèle colombes | **14,90 €** |
| Porte-stylo France | `porte-stylo-coq-coupe-du-monde` | deco | Porte-stylo France | **14,90 €** |
| Porte-stylo Portugal | `porte-stylo-portugal-coupe-du-monde` | deco | Porte-stylo Portugal | **14,90 €** |
| Porte-stylo Argentine | `porte-stylo-argentine-coupe-du-monde` | deco | Porte-stylo Argentine | **14,90 €** |
| Porte-stylo Espagne | `porte-stylo-espagne-coupe-du-monde` | deco | Porte-stylo Espagne | **14,90 €** |
| Gobelet isotherme 40 oz [MASQUÉ] | `gobelet-isotherme-40oz` | cadeaux | Crème | **39,90 €** |
|  |  |  | Blanc | **39,90 €** |
|  |  |  | Bleu marine | **39,90 €** |
|  |  |  | Rose | **39,90 €** |
| Cartes étapes bébé — têtes d'animaux | `cartes-etapes-bebe-animaux` | naissance | Lot de 12 cartes (1 à 12 mois) | **15,90 €** |
| Cartes étapes bébé — lot de 12 | `cartes-etapes-bebe-girafe` | naissance | Lot de 12 cartes (1 à 12 mois) | **29,90 €** |
| Plaque de naissance | `plaque-de-naissance` | naissance | Modèle Garçon (rond) | **14,90 €** |
|  |  |  | Modèle Fille (ovale) | **14,90 €** |
| Plaque de naissance cœur — porte-bracelet | `plaque-de-naissance-coeur` | naissance | Plaque ronde — mains en cœur | **11,90 €** |


## 25/09/2026 — Verre à vin : ajout du GRAND VERRE 47 cl (nouvelles variantes, rien de changé sur le 36 cl)
- 36 cl (inchangé) : 15,90 / 29,90 / 57,90 € — coût 3,05 €/verre.
- **47 cl (nouveau)** : **19,90 / 36,90 / 71,90 €** — coût **6,54 €/verre port compris**
  (carton de 6 à 29,23 € TTC + 10 € de port, chiffres du gérant). Même marge en € que le 36 cl
  (12,85 € l'unité · 23,80 € le lot de 2 · 45,70 € le lot de 4), arrondi à ,90.
- Repères : prix validé le 16/09 pour le devis Ludovic Noël = 18,90 / 34,90 € (calculé avec un
  port de 3,20 €) ; artisan le plus proche (Verre Créations, 46 cl cristal) = 19,90 €.
- Identifiants : `verre-vin-47-1 / -2 / -4` (stock à part ; non suivi = illimité tant que le
  gérant n'a pas saisi 100 dans Gestion → Produits & stock).

## 13/10/2026 — Verre à vin : +2 € par verre (gérant : « Deux euros »)
Question du gérant « on peut augmenter de combien les verres de vin ? » → proposition +2 €/verre
(reste sous Verre Créations : 18,90 € le 36 cl identique, 19,90 € le 46 cl), retenue.
| Variante | AVANT | APRÈS |
|---|---|---|
| 36 cl à l'unité (`verre-vin-1`) | 15,90 € | **17,90 €** |
| 36 cl lot de 2 (`verre-vin-2`) | 29,90 € | **33,90 €** |
| 36 cl lot de 4 (`verre-vin-4`) | 57,90 € | **63,90 €** (passe au-dessus des 60 € → livraison offerte) |
| 47 cl à l'unité (`verre-vin-47-1`) | 19,90 € | **21,90 €** |
| 47 cl lot de 2 (`verre-vin-47-2`) | 36,90 € | **39,90 €** |
| 47 cl lot de 4 (`verre-vin-47-4`) | 71,90 € | **77,90 €** |
Coûts inchangés (3,24 € / 5,18 € port compris). Pour revenir en arrière : remettre les prix AVANT dans
`src/lib/products.js` (le prix peut aussi être recouvert par un réglage Gestion → Produits : vérifier la fiche en ligne).

## 16/10/2026 — Gravure : les textes deviennent payants (verres + carafe)
Prix des verres et de la carafe INCHANGÉS ; seule la gravure change.
- **Verre à vin, flûte** : texte principal et prénom passent de gratuit à **+3 €** (avant : seuls date et initiale +3 €).
  Règle des verres (`regleVerres`, `src/lib/prixVerres.js`) : verre différent +5 € tout compris, frais des identiques 0 / 2 / 5 €.
- **Carafe** (`carafe-a-whisky-gravee`) : prénom, initiale(s), rôle et texte passent de gratuit à **+3 € chacun** (date déjà +3 €).
Pour revenir en arrière : retirer `regleVerres` des 5 verres, remettre `textKeys: ["date", "initiale"]` (vin, flûte) et retirer les
4 lignes `prenom / initiale / role / texte` des `flatExtras` de la carafe.

## 19/10/2026 — Verres : nouvelle règle de gravure
Avant (16/10) : verre 1 logo offert + texte 3 € ; verres identiques : texte une fois, frais 0 / +2 / +5 € selon le nombre ; verre différent +5 € tout compris.
Après : verre 1 inchangé ; chaque autre verre +5 € (logo + texte) ou +3 € (logo seul ou texte seul) ; plus de frais « identiques ».
Ex. whisky : 2 logo + texte 40,90 → 45,90 € · 2 logo seul 37,90 → 40,90 € · 6 logo + texte 117,80 → 137,80 € · 6 logo seul 114,80 → 124,80 €.


## 21/10/2026 — Verres : verre 1, logo OU un texte offert
Avant (19/10) : verre 1 = logo offert, chaque texte +3 € (un verre à whisky avec un seul texte : 22,90 €).
Après : verre 1 = une gravure offerte, logo/image/modèle ou, sans logo, le premier texte (whisky texte seul : 19,90 €). Textes en plus +3 €.
Autres verres inchangés (+5 € logo et texte, +3 € logo seul ou texte seul, +7 € face + fond). Pour revenir : retirer `remise1` dans `src/lib/prixVerres.js`.

## 29/10/2026 — Emballages de Noël des bijoux (maquette Fêtes, rien en ligne)
Avant (28/10) : pochette à languette dorée 2,90 € · sac de Noël à anses 2,90 € · pack de Noël 5,90 € barré 6,80 €.
Après (gérant, 29/10) : pochette 3,90 € · sac 4,90 € · pack 7,90 € barré 8,80 € (avant ce jour : 5,90 € barré 6,80 €) (= boîte 3,90 + sac 4,90). Générateur `tools/maquettes/fetes-noel.py` (`EMB_NOEL`).

## 03/11/2026 — Livraison à l'étranger (domicile) : grille La Poste 2026 + marge
Avant (3 zones) — lettre bijoux : EU1 ≤250 g 6,90 · ≤500 g 9,90 · ≤2 kg 12,90 ; EU2 7,90 / 10,90 / 14,90 ; CH 8,90 / 12,90 / 17,90.
Colis : EU1 ≤1 kg 16,90 · 2 kg 22,90 · 5 kg 32,90 · 10 kg 46,90 · + 74,90 ; EU2 18,90 / 24,90 / 36,90 / 52,90 / 84,90 ;
CH 22,90 / 29,90 / 44,90 / 64,90 / 99,90.
Après (même grille pour tous les pays) : lettre ≤100 g 8,90 · ≤250 g 15,90 · puis Colissimo ≤500 g 16,90 · 1 kg 20,90 ·
2 kg 23,90 · 5 kg 30,90 · 10 kg 48,90 · 15 kg 69,90 · 30 kg 89,90. Points relais Europe inchangés.

## 05/11/2026 — Livraison à domicile des cristaux (gérant : « tu mets 14,90 € pour toutes les tailles »)
- Avant : un colis avec un bloc de cristal ne payait jamais moins de **9,90 €** à domicile (03/11/2026), puis la grille au poids
  (≤ 2 kg 8,90 → ramené à 9,90 ; ≤ 5 kg 14,90). Étiquette réelle payée le 05/11 pour un horizontal Moyen + socle : plus de 11 €.
- Maintenant : **14,90 € minimum** pour toutes les tailles (`portDomicileMini: 14.9`). Point relais et Express inchangés.
- Pour revenir en arrière : remettre `portDomicileMini: 9.9` sur les 5 produits cristal de `src/lib/products.js`.

## 07/11/2026 — Carnet A5 gravé (gérant : « 15,90 € », réponse « Carnet seul à 15,90 € »)
- Avant : carnet seul **12,90 €** (les 3 couleurs), couverture gravée +7 € → 19,90 €, les deux faces 26,90 €.
- Maintenant : carnet seul **15,90 €**, gravure inchangée (+7 € par face) → 22,90 € / 29,90 €.
- Pour revenir en arrière : remettre `price: 12.9` sur `carnet-marron`, `carnet-noir`, `carnet-gris` dans `src/lib/products.js`.

## 13/11/2026 — Maquettes maisonnette et fleur à prénom (gérant : « le premier prix tu commences à 24,90 €, tu augmentes après pour les autres modèles, pour les fleurs 19,90 € plus quatre euros pour la peinture »)
- Rien n'est en vente : ce sont les prix écrits dans les maquettes.
- Maisonnette, avant (proposés par moi) : petite **19,90 €** · moyenne **24,90 €** · grande **29,90 €**. Maintenant : **24,90 €** (donné par lui) · 29,90 € · 34,90 € (mes choix, + 5 € chacun, à confirmer).
- Fleur à prénom, avant (proposé par moi) : **16,90 €** en bois naturel, fond peint + 4 €. Maintenant : **19,90 €**, fond peint + 4 € (donnés par lui).
- Pour revenir en arrière : `TAILLES` dans `tools/maquettes/maison-createur.py`, `"prix"` dans `tools/maquettes/fleur-createur.py`, les deux lignes « fleur » de `tools/maquettes/creez-le-votre.py`.

## 13/11/2026 — Maquette « Lettre de naissance » côté cliente (gérant : « pour la boîte, ça va ensemble de toute façon, pour les deux 54,90 € »)
- Rien n'est en vente : c'est le prix écrit dans la maquette.
- Avant (proposés par moi) : la lettre décorée seule **34,90 €**, avec sa boîte **+ 15 €** (49,90 €), la cliente choisissait.
- Maintenant : **54,90 €** la lettre et sa boîte, toujours ensemble (donné par lui).
- Pour revenir en arrière : `PRIX` et l'étape 5 de `tools/maquettes/lettre-client.py` (commit `76c2996d` = la version avec le choix).

## 14/11/2026 — Maquette « décoration à suspendre » (nouvelle, RFk8koRobSLSjN9BkdHXxh) : dessins compris (gérant : « tout ce qui est gravé directement sur le bois, c'est gratuit… y a que le nom qui est payant »)
- Rien n'est en vente : c'est le prix écrit dans la maquette.
- Avant : chaque dessin (flocon, renne, sapin…) **+ 1 €** (prix du 12/11).
- Maintenant : les dessins sont **compris** ; le nom + 3 € (acrylique + 2 €), la photo + 3 €.
- Pour revenir en arrière : `"dessin": 1` dans `D.prix` de `tools/maquettes/decoration-createur.py`, puis refaire les modèles (`decoration-modeles.cjs`).

## Support de téléphone en bois gravé (créateur) — avant le 15/11/2026
- Petit 12,90 € · Standard 15,90 € · Grand 18,90 € ; chaque élément gravé + 3 € ; motif ajouré + 3 € ; rien de compris.
- Après (gérant, 15/11/2026) : Petit 15,90 € · Standard 18,90 € · Grand 21,90 € ; élément gravé + 3 € ; motif ajouré + 5 € ; le moins cher de la création compris.

## 15/11/2026 — « Le moins cher est compris » sur tout le site (gérant : « tu offres que le moins cher, on va faire ça pour tout le site »)
Avant ce jour :
- **Bijoux** (32 fiches) : chaque texte gravé +3 €, aucun offert (règle du 18/10/2026) ; photo +8 € ; motifs : le 1er offert, les suivants +3 € ; Collier Quatre Mots : 1re face offerte.
  Ex. bracelet femme cœur gravé 25,41 € (aujourd'hui 22,41 €) ; double cœur recto + verso 30,21 € (aujourd'hui 27,21 €).
- **Bougeoir Fleur de Lotus** : gravure +5 € (21,90 € gravé). **Support ajouré feuilles et lierre** : prénom +3 €. **Clé USB cristal** : texte +5 € même sans photo.
- **Carafe** en « Mon propre texte » : le texte +3 € (57,90 €) ; avec un modèle, une lettre ou une photo : inchangé.
- **Gobelet** : le 1er élément compris quel qu'il soit (photo comprise), chaque élément en plus +3 €, photo en plus +6 € (photo + texte = 3 €, aujourd'hui 6 €).
- **Marque-pages** : chaque gravure payante (texte 3 €, dessin / cadre / photo 4 €), aucune comprise.
- **Carnet A5** : couverture gravée +7 €, dos +7 € (aujourd'hui : une face comprise, la 2e +7 €).
Pour revenir en arrière : retirer `moinsCherCompris` des fiches (products.js), et rétablir `gobeletElements` (1er compris), `mpPrixGravure`, `cnPrixGravure`.

## 16/11/2026 — Collier Papillon (maquette, pas en ligne)
- Avant : 19,90 € net (maquette v4 du 15/11). Maintenant : 17,90 € net (gérant : « collier papillon mettre 17,90 € », maquette v5).

## 16/11/2026 — Bracelet Homme Trois Rangs (maquette, pas en ligne)
- Avant : 27,90 € net (maquette v2 du 15/11). Maintenant : 21,90 € net (gérant : « 27,90 c'est trop », maquette v3). Repères en ligne : cuir & plaque 19,71 · acier & silicone 21,51 · chaîne acier 22,41.

## 16/11/2026 — −10 % remis sur les 13 maquettes de bijoux du 15/11 (pas en ligne)
- Avant (net, sans remise) : colliers femme et Plaque & Breloque 19,90 (Collier Papillon 17,90) · Trois Rangs 21,90 (27,90 le 15/11) · Plaque Longue 24,90 · Deux Rangs 22,90 · Tressé Bicolore 22,90 · Maille 12,90 · Ensembles 34,90.
- Après : femme barré 19,90 → 17,91 · Trois Rangs / Plaque Longue 23,90 → 21,51 · Deux Rangs 22,90 → 20,61 · Tressé 21,90 → 19,71 · Maille 13,90 → 12,51 · Ensembles 38,90 → 35,01.

## 16/11/2026 — 5 bijoux femme des maquettes du 15/11 : barré 19,90 → 17,90 € (gérant)
- Collier Papillons scintillants, Collier Papillon Ajouré, Collier Envol de Papillons, Collier Nœud scintillant, Bracelet Plaque & Breloque.
- AVANT : barré 19,90 € → payé 17,91 €. APRÈS : barré 17,90 € → payé 16,11 € (code 19,90 au « applique »).
- Collier Papillon (5 couleurs) inchangé : barré 19,90 → 17,91 €.
- Même jour (« baisse encore… 15,90 € ») : AVANT barré 17,90 → 16,11 €. APRÈS barré 15,90 → payé 14,31 € (code 17,90 au « applique »).
- Même jour, prix différenciés (« pas tous le même prix ») : Nœud scintillant 15,90 → 14,31 · Papillon Ajouré 16,90 → 15,21 · Papillons scintillants 17,90 → 16,11 · Envol de Papillons 18,90 → 17,01 · Bracelet Plaque & Breloque REMIS à 19,90 → 17,91 (avant : 15,90 → 14,31 pour les cinq).
- Même jour : Bracelet Plaque & Breloque monté à barré 20,90 → payé 18,81 € (« plus cher encore » ; avant 19,90 → 17,91).

## 16/11/2026 — Bracelet maille trombone → « Bracelet Maillons Dorés » (gérant : « baisse le prix… change le nom trombone, j'aime pas »)
- AVANT : code 21,90 → barré 19,90 → payé 17,91 €. APRÈS : code 18,90 → barré 16,90 → payé 15,21 €. Adresse (slug) inchangée.
- Même jour : nom « Bracelet Chaîne Dorée à Gros Maillons » (titre « Bracelet chaîne dorée femme à gros maillons — acier inoxydable, idée cadeau »). Prix inchangé 16,90 → 15,21.
- Même jour, maquette Bracelet Plaque & Breloque : barré 24,90 → payé 22,41 € (« encore moins cher, tu le mets à 24,90 € » ; avant 20,90 → 18,81).

## 16/11/2026 — Carnet A5 gravé : gravure au prix par élément
- Avant (07/11 → 16/11) : +7 € par face gravée quel que soit le nombre d'emplacements ; du 15/11 au 16/11, une face entière offerte (la 2e +7 €).
- Après : chaque texte +3 €, chaque dessin / cadre / logo / photo +4 €, l'élément le moins cher de tout le carnet offert. Carnet nu 15,90 € inchangé.

## 16/11/2026 — Une seule gravure offerte (règle du 15/11 appliquée jusqu'au bout)
- Plaque de naissance (garçon / fille) et plaque cœur : avant prénom ET date compris ; après prénom compris, date +3 €.
- Numéro de table arche géométrique : avant numéro ET année compris ; après numéro compris, année +3 €.
- Marque-pages en coffret : avant la gravure la moins chère offerte sur CHAQUE marque-page ; après une seule pour tout le coffret.
- Bijoux : avant, chaque exemplaire et chaque bijou gravé avait sa gravure la moins chère offerte ; après (16/11/2026), une seule gravure offerte pour toute la commande.


## Verres — gravure (changé le 18/11/2026)
Avant : verre 1 image ou 1er texte offert, chaque texte +3 € ; chaque AUTRE verre : logo + texte +5 €, logo seul ou texte seul +3 € (règle du 19/10/2026).
Après : une seule gravure offerte par commande (la moins chère), chaque logo / image / modèle +3 €, chaque texte +3 €, sur chaque verre.

## 20/11/2026 — Socle LED des cristaux verticaux Moyen et Grand
- Avant : petit socle carré à 14,90 € pour le vertical Petit, Moyen et Grand (règle du 30/10/2026).
- Après : grand socle à **19,90 €** pour le vertical Moyen et Grand (gérant, réclamation 0RPVCMNW : le petit socle est trop petit pour le Moyen). Le Petit garde le petit socle à 14,90 €. Fiches « Cristal Photo 3D — Vertical » et « Cristaux déjà gravés ».
