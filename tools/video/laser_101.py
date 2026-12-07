# Vidéo 101 (07/12/2026) — « Gravé pour vous » (gérant : « fais-moi une vidéo moderne, accrocheuse, regarde sur Internet
# comment on fait »). Recherche du jour (formats courts 2026) : accroche écrite dès la 1re image (lecture sans le son),
# coupes rapides (~1,5 s), produit visible tout de suite, montage final en rafale, fin courte avec l'adresse.
# Style : fond encre, chaque pièce apparaît sous un TRAIT LASER doré qui balaie la photo (avant le trait : photo sombre,
# après : photo nette), mot-clé en grand (« Votre photo », « Son prénom »…), nom du produit dessous, flash blanc à chaque coupe.
# Uniquement des pièces gravées (planche contact regardée), photos entières jamais recadrées (fond flou de la même photo).
# Aucun prix, aucun nombre de produits, aucune date. Écartés : tumbler (badge EXEMPLE), décoration de Noël (« 2025 » gravé).
# Usage (racine) : python3 tools/video/laser_101.py <polices> <sortie> [--apercu]
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
sys.path.insert(0, os.path.dirname(__file__))
from videos_commun import (W, H, polices, ease, easeio, lg, encoder, arrondi, OR, OR_CLAIR, CREME)

FD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
APERCU = "--apercu" in sys.argv
PLAY, INTER = polices(FD)
ENCRE = (20, 14, 6)

# (mot-clé, photo, nom du produit)
SCENES = [
  ("Votre photo", "verre_a_whisky_exemple_face.jpg", "Verre à whisky portrait personnalisé"),
  ("Leurs prénoms", "collier-3coeurs-1.jpg", "Collier 3 Cœurs entrelacés"),
  ("Votre famille", "cristal-h-famille.jpg", "Cristal photo 3D"),
  ("Votre initiale", "verre_vin_exemple_dale.jpg", "Verre à vin gravé"),
  ("Son prénom", "bracelet-cordon-plaque-4.jpg", "Bracelet cordon à plaque gravée"),
  ("Vos enfants", "puzzle-photo-enfants.jpg", "Puzzle photo gravé"),
  ("Vos initiales", "collier-coeur-grave-1.jpg", "Collier Cœur à graver"),
  ("Votre logo", "verre_a_cocktail_exemple_logo.jpg", "Verre à cocktail personnalisé"),
  ("Un modèle décoré", "carafe_gravee.jpg", "Carafe à whisky gravée"),
  ("Vous deux", "cristal-v-couple.jpg", "Cristal photo 3D"),
]
SRC = "public/produits/"
T_INTRO, DS, T_RAFALE, T_FIN = 2.2, 1.6, 1.5, 2.8
TOTAL = T_INTRO + len(SCENES) * DS + T_RAFALE + T_FIN

def fond_encre():
    y = np.linspace(0, 1, H)[:, None]; x = np.linspace(-1, 1, W)[None, :]
    d = np.sqrt(x ** 2 + ((y - .42) * 1.6) ** 2)
    k = np.clip(1 - d, 0, 1)[..., None] * .22
    base = np.array(ENCRE, float) * (1 - k) + np.array(OR, float) * k
    return Image.fromarray(base.astype(np.uint8))
FOND = fond_encre()

# Pré-calcul de chaque plan : fond flou plein écran + photo entière arrondie (version nette et version sombre).
PLANS = []
for mot, f, nom in SCENES:
    im = Image.open(SRC + f).convert("RGB")
    fl = im.resize((W, int(W * im.height / im.width)) if im.width / im.height < W / H else (int(H * im.width / im.height), H))
    fl = fl.crop(((fl.width - W) // 2, (fl.height - H) // 2, (fl.width - W) // 2 + W, (fl.height - H) // 2 + H))
    fl = ImageEnhance.Brightness(fl.filter(ImageFilter.GaussianBlur(40))).enhance(.38)
    larg = 940; haut = int(larg * im.height / im.width)
    if haut > 1150: haut = 1150; larg = int(haut * im.width / im.height)
    nette = im.resize((larg, haut), Image.LANCZOS)
    sombre = ImageEnhance.Brightness(ImageEnhance.Color(nette).enhance(0)).enhance(.22)
    PLANS.append((mot, nom, fl, nette, sombre))

def texte_c(d, t, f, y, c):
    d.text(((W - lg(d, t, f)) // 2, y), t, font=f, fill=c)

def ajuste(fn, t, largeur, taille, d):
    while taille > 30 and lg(d, t, fn(taille)) > largeur: taille -= 4
    return fn(taille)

def barre(im, p):
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((60, 70, W - 60, 76), 3, fill=(255, 255, 255, 40) if im.mode == "RGBA" else (70, 60, 45))
    d.rounded_rectangle((60, 70, 60 + int((W - 120) * p), 76), 3, fill=OR)

def intro(t):
    im = FOND.copy().convert("RGBA"); d = ImageDraw.Draw(im)
    l1, l2, l3 = "Et si votre cadeau", "n'existait", "qu'une seule fois ?"
    f1 = PLAY(96); f3 = PLAY(112, 800)
    texte_c(d, l1, f1, 700, CREME)  # visible dès la 1re image (lecture sans le son)
    a2 = ease((t - .35) / .3); a3 = ease((t - .8) / .35)
    if a2 > 0: texte_c(d, l2, f1, int(840 + 30 * (1 - a2)), tuple(int(c * a2 + e * (1 - a2)) for c, e in zip(CREME, ENCRE)))
    if a3 > 0: texte_c(d, l3, f3, int(990 + 40 * (1 - a3)), tuple(int(c * a3 + e * (1 - a3)) for c, e in zip(OR_CLAIR, ENCRE)))
    if t > 1.3:
        a = ease((t - 1.3) / .4); fi = INTER(40, 500)
        texte_c(d, "Gravé à la commande dans notre atelier", fi, 1220, tuple(int(c * a + e * (1 - a)) for c, e in zip((200, 185, 160), ENCRE)))
    return im.convert("RGB")

def scene(i, tl, eclair=True):
    mot, nom, fl, nette, sombre = PLANS[i]
    im = fl.copy().convert("RGBA")
    z = 1 + .05 * tl / DS  # léger zoom continu
    n = nette.resize((int(nette.width * z), int(nette.height * z)), Image.LANCZOS)
    s = sombre.resize(n.size, Image.LANCZOS)
    p = easeio((tl - .1) / .55)  # balayage laser du haut vers le bas
    ycut = int(n.height * p)
    comp = s.copy(); comp.paste(n.crop((0, 0, n.width, ycut)), (0, 0))
    carte = arrondi(comp, 28)
    cx, cy = W // 2, 860
    x0, y0 = cx - carte.width // 2, cy - carte.height // 2
    halo = Image.new("RGBA", im.size, (0, 0, 0, 0)); hd = ImageDraw.Draw(halo)
    hd.rounded_rectangle((x0 - 6, y0 - 6, x0 + carte.width + 6, y0 + carte.height + 6), 32, outline=OR + (255,), width=4)
    im.alpha_composite(halo.filter(ImageFilter.GaussianBlur(10))); im.alpha_composite(halo)
    im.alpha_composite(carte, (x0, y0))
    if 0 < p < 1:  # le trait laser
        ly = y0 + ycut
        las = Image.new("RGBA", im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(las)
        ld.rectangle((x0 - 30, ly - 10, x0 + carte.width + 30, ly + 10), fill=OR_CLAIR + (150,))
        im.alpha_composite(las.filter(ImageFilter.GaussianBlur(14)))
        ImageDraw.Draw(im).rectangle((x0 - 10, ly - 2, x0 + carte.width + 10, ly + 2), fill=(255, 246, 220))
        # étincelles
        rd = np.random.default_rng(int(tl * 1000) + i)
        dd = ImageDraw.Draw(im)
        for _ in range(14):
            sx = x0 + rd.uniform(0, carte.width); sy = ly + rd.uniform(-26, 26); r = rd.uniform(2, 5)
            dd.ellipse((sx - r, sy - r, sx + r, sy + r), fill=(255, 230, 170))
    d = ImageDraw.Draw(im)
    a = ease((tl - .45) / .3)
    if a > 0:
        fm = ajuste(lambda s: PLAY(s, 800), mot, W - 120, 120, d)
        texte_c(d, mot, fm, int(y0 + carte.height + 60 + 40 * (1 - a)), tuple(int(c * a + e * (1 - a)) for c, e in zip(OR_CLAIR, (30, 22, 12))))
        fn = ajuste(lambda s: INTER(s, 500), nom, W - 140, 44, d)
        texte_c(d, nom, fn, y0 + carte.height + 215, tuple(int(c * a + e * (1 - a)) for c, e in zip(CREME, (30, 22, 12))))
    barre(im, (i + min(1, tl / DS)) / len(SCENES))
    out = im.convert("RGB")
    if eclair and tl < .07:  # flash blanc à la coupe
        out = Image.blend(out, Image.new("RGB", out.size, (255, 248, 235)), .55 * (1 - tl / .07))
    return out

def rafale(t):
    k = int(t / .15) % len(PLANS)
    _, _, fl, nette, _ = PLANS[k]
    im = fl.copy().convert("RGBA")
    c = arrondi(nette, 28); im.alpha_composite(c, (W // 2 - c.width // 2, 900 - c.height // 2))
    d = ImageDraw.Draw(im)
    texte_c(d, "Gravé pour vous.", PLAY(104, 800), 1650, OR_CLAIR)
    return im.convert("RGB")

def fin(t):
    im = FOND.copy().convert("RGBA"); d = ImageDraw.Draw(im)
    a = ease(t / .4); b = ease((t - .35) / .4); c = ease((t - .8) / .4)
    mix = lambda col, x: tuple(int(v * x + e * (1 - x)) for v, e in zip(col, ENCRE))
    texte_c(d, "Offrez un cadeau", PLAY(92), 640, mix(CREME, a))
    texte_c(d, "unique.", PLAY(120, 800), 760, mix(OR_CLAIR, a))
    if b > 0:
        d.rounded_rectangle((180, 1010, W - 180, 1150), 70, outline=mix(OR, b), width=4)
        texte_c(d, "nivcreation.fr", INTER(64, 700), 1040, mix(CREME, b))
    if c > 0:
        texte_c(d, "Gravé à la commande dans notre atelier en France", INTER(38, 500), 1230, mix((200, 185, 160), c))
    return im.convert("RGB")

def image(t):
    if t < T_INTRO: return intro(t)
    t2 = t - T_INTRO; i = int(t2 // DS)
    if i < len(SCENES): return scene(i, t2 - i * DS)
    t3 = t2 - len(SCENES) * DS
    if t3 < T_RAFALE: return rafale(t3)
    return fin(t3 - T_RAFALE)

if APERCU:
    for k, tt in enumerate([0, 1.5, T_INTRO + .35, T_INTRO + 1.2, T_INTRO + DS * 4 + 1.2, T_INTRO + DS * 8 + .4, T_INTRO + DS * 10 + .5, TOTAL - .5]):
        image(tt).resize((540, 960)).save(os.path.join(OUT, f"apercu-{k}.jpg"), quality=85)
    print("aperçu", round(TOTAL, 1))
else:
    print(encoder(image, TOTAL, OUT, "101-grave-pour-vous"), round(TOTAL, 1), "s")
