# Sauvegarde — le site AVEC le numéro de téléphone (07/12/2026)

Le gérant a demandé de retirer le numéro 07 66 15 31 02 du site (« il faut mettre le contact par mail »)
et de garder la version d'avant « si je reviens en arrière ».

- Version d'avant = commit `7c7db936` (branche `claude/site-product-overview-1t2de`).
- `fichiers/` = les 5 fichiers tels qu'ils étaient (page Contact, formulaire de contact, bas de page,
  « Faire une demande particulière », devis et factures).
- `captures/` = la page Contact, le bas de page et la demande particulière sur téléphone, avec le numéro.
- Maquette avant / après : https://claude.ai/artifact/KytuEP8nu4LcxBrAfqEX6T

## Revenir en arrière
`git revert <commit « Contact par e-mail : numéro de téléphone retiré »>` puis `npm run build` et pousser sur
`claude/site-product-overview-1t2de` + `main` + `master`. Ou recopier les fichiers de `fichiers/` à leur place.

Le numéro reste dans les Mentions légales et les CGV (texte, sans bouton d'appel) : il n'a jamais été retiré de là.
