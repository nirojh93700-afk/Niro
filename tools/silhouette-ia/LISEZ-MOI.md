# Silhouette par IA, sans compte ni clé (29/11/2026)

Notre version de l'outil Atomm « image-to-silhouette-converter » : un dessin ou une photo d'animal
devient une pièce découpée au style du lion de la plaque de porte.
Tout tourne sur la machine : Stable Diffusion Turbo (`stabilityai/sd-turbo`, libre), sans GPU, ~7 s par image.

Installation (une fois par session) :
  pip install diffusers transformers accelerate safetensors   # installe aussi torch
  export HF_HUB_DISABLE_XET=1                                 # hôtes réseau : huggingface.co, us.aws.cdn.hf.co

Étapes (renard du 29/11, dossier de travail = celui de l'image `source.jpg`) :
1. `python3 masses.py m-215.png 0.5 215 0.3`   → le dessin simplifié en masses noires (entrée du générateur)
2. recoller les yeux / le museau du dessin d'origine dans la zone du visage (voir CLAUDE.md, plaque de porte)
3. générer plusieurs essais (force 0,45 à 0,55, graines 1 à 3, image de 640 px de haut) avec la consigne
   « black and white laser cut wood stencil… woodcut style… white flame shaped fur cut-outs… clear detailed face… »
   (`redessiner.py` pour un essai ; boucle dans l'historique de la conversation)
4. choisir l'essai au plus beau visage, puis `python3 piece.py <essai.png> <sortie.png> 85 0 <y0,y1,x0,x1 du visage> 0.12`
   → une seule pièce, traits ~1,4 mm, yeux et nez gardés, moustaches retirées, posée à plat pour la barre
5. comparer côte à côte avec `docs/maquettes/assets/plaque-porte/sources/lion-bois.png`, montrer au gérant,
   puis seulement `tools/maquettes/plaque-porte-ajouter.py`.
