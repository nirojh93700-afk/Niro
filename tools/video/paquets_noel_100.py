# Vidéo 100 (07/12/2026) — « Cette année, on ouvre quoi ? » (gérant : « fais-moi une vidéo » → « Cadeaux de Noël »).
# Style NEUF « paquets qui s'ouvrent » : chaque plan commence sur un paquet cadeau rouge au ruban or, le couvercle se
# soulève et s'envole, le paquet glisse vers le bas et dévoile la pièce GRAVÉE dans un cadre doré (photo entière, jamais
# recadrée, sur fond flou). Neige qui tombe tout du long, ruban « ✦ IDÉE CADEAU DE NOËL ✦ » en haut de chaque plan,
# « Pour … » au-dessus de la photo, nom du produit + « Gravé à la commande en France » dessous.
# Uniquement des pièces gravées, aucun coloris en rupture (stock lu le 07/12), aucun prix, aucun nombre, aucune date limite.
# Écartés : carafe et décoration « Merry Christmas » (textes en anglais), médaillon pivotant (photo non gravée).
# Usage (racine) : python3 tools/video/paquets_noel_100.py <polices> <sortie> [--apercu]
import os, sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from videos_commun import (W, H, polices, ease, easeio, lg, sans_badge, encoder, OR, OR_CLAIR, CREME)

FD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
APERCU = "--apercu" in sys.argv
PLAY, INTER = polices(FD)
SCRIPT = lambda s: ImageFont.truetype(os.path.join(FD, "GreatVibes.ttf"), s)
SYMB = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)  # ✦ absent d'Inter
random.seed(100); np.random.seed(100)

ROUGE, ROUGE_F = (176, 30, 36), (112, 14, 20)
FOND_H, FOND_B = (92, 12, 18), (34, 6, 8)

# (pour qui, photo, badge EXEMPLE à effacer, nom du produit)
SCENES = [
  ("Pour Camille", "public/produits/deco-noel-cristal-ex-1.jpg", True, "Décoration de Noël en cristal"),
  ("Pour elle", "public/produits/collier-coeur-grave-1.jpg", False, "Collier cœur gravé"),
  ("Pour Papa", "public/produits/verre_whisky_papa_monde_banniere.jpg", False, "Verre à whisky gravé"),
  ("Pour vous deux", "public/produits/cristal-v-couple.jpg", False, "Cristal photo 3D"),
  ("Pour Maman", "public/produits/collier-3coeurs-3.jpg", False, "Collier 3 Cœurs gravé"),
  ("Pour les amateurs de vin", "public/produits/verre_vin_exemple_dale.jpg", False, "Verre à vin gravé"),
  ("Pour lui", "public/produits/bracelet-cordon-plaque-4.jpg", False, "Bracelet cordon à plaque gravée"),
  ("Pour Mamie", "public/produits/verre_tumbler_37_ex_photo.jpg", True, "Verre tumbler en cristal gravé"),
  ("Pour votre premier Noël", "public/produits/deco-noel-cristal-ex-2.jpg", True, "Décoration de Noël en cristal"),
]
T_INTRO, DS, T_FIN = 2.6, 3.0, 3.4
TOTAL = T_INTRO + len(SCENES) * DS + T_FIN

# --- fond rouge profond (dégradé vertical) + neige
FOND = Image.new("RGB", (W, H))
_g = np.linspace(0, 1, H)[:, None, None]
FOND = Image.fromarray((np.array(FOND_H) * (1 - _g) + np.array(FOND_B) * _g).repeat(W, axis=1).astype(np.uint8))
FLOCONS = [(random.uniform(0, W), random.uniform(0, H), random.uniform(2, 6), random.uniform(60, 160), random.uniform(0, 6.28)) for _ in range(140)]

def neige(im, t):
    d = ImageDraw.Draw(im)
    for x, y, r, v, ph in FLOCONS:
        yy = (y + v * t) % (H + 20) - 10
        xx = x + 18 * math.sin(t * .8 + ph)
        d.ellipse((xx - r, yy - r, xx + r, yy + r), fill=(255, 255, 255, int(110 + 25 * r)))

# --- cadre photo : photo ENTIÈRE dans un cadre doré à double filet, posée sur son propre fond flou
CW, CH = 900, 1040
CY = 980
def cadre(src, badge):
    im = Image.open(src).convert("RGB")
    if badge: im = sans_badge(im)
    fond = ImageOps.fit(im, (CW, CH), Image.LANCZOS).filter(ImageFilter.GaussianBlur(34))
    fond = Image.blend(fond, Image.new("RGB", fond.size, (30, 18, 12)), .35)
    e = ImageOps.contain(im, (CW - 40, CH - 40), Image.LANCZOS)
    fond.paste(e, ((CW - e.width) // 2, (CH - e.height) // 2))
    c = Image.new("RGBA", (CW + 36, CH + 36), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.rounded_rectangle((0, 0, CW + 35, CH + 35), 22, fill=OR + (255,))
    d.rounded_rectangle((7, 7, CW + 28, CH + 28), 18, fill=(60, 40, 20, 255))
    d.rounded_rectangle((11, 11, CW + 24, CH + 24), 16, fill=OR_CLAIR + (255,))
    c.paste(fond, (18, 18))
    return c
CADRES = [cadre(s[1], s[2]) for s in SCENES]

# --- le paquet cadeau (boîte + couvercle), dessiné une fois
BW, BH, LH = 640, 520, 150
def boite():
    b = Image.new("RGBA", (BW, BH), (0, 0, 0, 0)); d = ImageDraw.Draw(b)
    d.rounded_rectangle((0, 0, BW - 1, BH - 1), 18, fill=ROUGE + (255,))
    for i in range(0, BW, 46): d.line((i, 0, i - 120, BH), fill=ROUGE_F + (90,), width=10)   # rayures discrètes
    d.rectangle((BW // 2 - 38, 0, BW // 2 + 38, BH), fill=OR + (255,))
    d.rectangle((BW // 2 - 38, 0, BW // 2 - 30, BH), fill=OR_CLAIR + (255,))
    return b
def couvercle():
    c = Image.new("RGBA", (BW + 60, LH + 150), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    y0 = 150
    d.rounded_rectangle((0, y0, BW + 59, y0 + LH - 1), 18, fill=(196, 38, 44, 255))
    d.rectangle((0, y0 + LH - 22, BW + 59, y0 + LH - 1), fill=ROUGE_F + (255,))
    d.rectangle(((BW + 60) // 2 - 38, y0, (BW + 60) // 2 + 38, y0 + LH), fill=OR + (255,))
    cx = (BW + 60) // 2   # nœud
    for s in (-1, 1):
        d.ellipse((cx + s * 20 - (130 if s < 0 else 0), y0 - 120, cx + s * 20 + (0 if s < 0 else 130), y0 + 10), fill=OR + (255,), outline=(150, 110, 30, 255), width=6)
        d.ellipse((cx + s * 20 - (90 if s < 0 else 0) + (0 if s < 0 else 40), y0 - 85, cx + s * 20 + (0 if s < 0 else 90) - (40 if s < 0 else 0), y0 - 25), fill=(150, 110, 30, 255))
    d.ellipse((cx - 36, y0 - 46, cx + 36, y0 + 26), fill=OR_CLAIR + (255,), outline=(150, 110, 30, 255), width=6)
    return c
BOITE, COUV = boite(), couvercle()

def texte_c(im, t, f, y, c):
    if c[3] <= 0: return
    d = ImageDraw.Draw(im); x = (W - lg(d, t, f)) / 2
    d.text((x + 3, y + 3), t, font=f, fill=(0, 0, 0, int(c[3] * .45))); d.text((x, y), t, font=f, fill=c)

def ajuste(f_fn, t, largeur, taille):
    d = ImageDraw.Draw(Image.new("L", (1, 1))); f = f_fn(taille)
    while lg(d, t, f) > largeur and taille > 24: taille -= 2; f = f_fn(taille)
    return f

def coller_a(base, img, cx, cy, a=1.0, sc=1.0, ang=0):
    if sc != 1: img = img.resize((max(1, int(img.width * sc)), max(1, int(img.height * sc))), Image.BILINEAR)
    if ang: img = img.rotate(ang, resample=Image.BICUBIC, expand=True)
    if a < 1: img = img.copy(); img.putalpha(img.getchannel("A").point(lambda v: int(v * a)))
    base.alpha_composite(img, (int(cx - img.width / 2), int(cy - img.height / 2)))

def ruban_haut(im, a):
    if a <= 0: return
    d = ImageDraw.Draw(im)
    d.rectangle((0, 70, W, 150), fill=OR + (int(235 * a),))
    t = "✦  IDÉE CADEAU DE NOËL  ✦"; f = SYMB(40)
    d.text(((W - lg(d, t, f)) / 2, 88), t, font=f, fill=(70, 10, 14, int(255 * a)))

def scene(i, tl):
    pour, _, _, nom = SCENES[i]
    im = FOND.convert("RGBA"); neige(im, T_INTRO + i * DS + tl)
    ruban_haut(im, 1.0)
    # 0 → .45 s : le paquet arrive · .45 → 1.05 : le couvercle s'envole · .7 → 1.3 : la boîte descend, le cadre monte
    a_in = ease(tl / .4)
    p_lid = ease((tl - .45) / .6)
    p_box = ease((tl - .7) / .6)
    p_cad = ease((tl - .75) / .7)
    # cadre (derrière le paquet)
    if p_cad > 0:
        coller_a(im, CADRES[i], W / 2, CY + 160 * (1 - p_cad), a=min(1, p_cad * 1.4), sc=.82 + .18 * p_cad)
    # boîte
    by = 1180 + (1 - a_in) * 500 + p_box * 900
    coller_a(im, BOITE, W / 2, by, a=a_in * (1 - ease((tl - 1.0) / .3)), sc=1 + .04 * math.sin(tl * 9) * (1 - p_lid) * (tl > .3))
    # couvercle
    ly = by - BH / 2 - LH / 2 - 40 - p_lid * 1100
    coller_a(im, COUV, W / 2 + p_lid * 220, ly, a=a_in * (1 - ease((tl - .9) / .3)), ang=-25 * p_lid)
    # « Pour … » + nom du produit
    a_t = ease((tl - 1.0) / .45) * (1 - ease((tl - DS + .35) / .3))
    texte_c(im, pour, ajuste(SCRIPT, pour, W - 120, 118), 236, OR_CLAIR + (int(255 * a_t),))
    a_n = ease((tl - 1.3) / .45) * (1 - ease((tl - DS + .35) / .3))
    texte_c(im, nom, ajuste(lambda s: PLAY(s, 700), nom, W - 110, 58), 1560, CREME + (int(255 * a_n),))
    texte_c(im, "Gravé à la commande en France", INTER(34, 500), 1650, (235, 205, 150, int(230 * a_n)))
    # sortie : fondu vers le rouge
    out = im.convert("RGB")
    a_out = ease((tl - DS + .3) / .3)
    return Image.blend(out, FOND, a_out * .85) if a_out > 0 else out

def intro(t):
    im = FOND.convert("RGBA"); neige(im, t)
    a = ease((t - .15) / .6) * (1 - ease((t - T_INTRO + .35) / .3))
    texte_c(im, "Cette année,", PLAY(96, 700), 690, CREME + (int(255 * a),))
    texte_c(im, "on ouvre quoi ?", SCRIPT(150), 800, OR_CLAIR + (int(255 * a),))
    a2 = ease((t - .9) / .5) * (1 - ease((t - T_INTRO + .35) / .3))
    texte_c(im, "Des cadeaux gravés à leur prénom", INTER(40, 600), 1060, (240, 220, 180, int(240 * a2)))
    coller_a(im, BOITE, W / 2, 1450 + 40 * math.sin(t * 3), a=a2, sc=.55)
    coller_a(im, COUV, W / 2, 1450 - BH * .55 / 2 - LH * .55 / 2 - 22 + 40 * math.sin(t * 3), a=a2, sc=.55)
    return im.convert("RGB")

LOGO = Image.open("public/logo-niv-creation.jpg").convert("RGB")
LOGO = ImageOps.contain(LOGO, (560, 320), Image.LANCZOS)
def fin(t):
    im = FOND.convert("RGBA"); neige(im, T_INTRO + len(SCENES) * DS + t)
    a = ease(t / .5)
    lg_ = LOGO.convert("RGBA")
    m = Image.new("L", lg_.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, lg_.width, lg_.height), 24, fill=int(255 * a)); lg_.putalpha(m)
    im.alpha_composite(lg_, ((W - lg_.width) // 2, 520))
    texte_c(im, "Un cadeau qu'ils", PLAY(76, 700), 930, CREME + (int(255 * a),))
    texte_c(im, "ne trouveront nulle part ailleurs", SCRIPT(84), 1030, OR_CLAIR + (int(255 * a),))
    a2 = ease((t - .5) / .5)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((W / 2 - 300, 1250, W / 2 + 300, 1350), 50, fill=OR + (int(255 * a2),))
    texte_c(im, "nivcreation.fr", PLAY(56, 700), 1262, (60, 10, 14, int(255 * a2)))
    texte_c(im, "Gravé en France, dans notre atelier", INTER(38, 500), 1410, (240, 220, 180, int(230 * a2)))
    return im.convert("RGB")

def image(t):
    if t < T_INTRO: return intro(t)
    t2 = t - T_INTRO
    i = int(t2 // DS)
    if i < len(SCENES): return scene(i, t2 - i * DS)
    return fin(t2 - len(SCENES) * DS)

if APERCU:
    for k, tt in enumerate([1.2, T_INTRO + .3, T_INTRO + .8, T_INTRO + 1.1, T_INTRO + 2.0, T_INTRO + DS * 3 + 2.0, T_INTRO + DS * 6 + 2.0, TOTAL - 1.0]):
        image(tt).resize((540, 960)).save(os.path.join(OUT, f"apercu-{k}.jpg"), quality=85)
    print("aperçu", TOTAL)
else:
    print(encoder(image, TOTAL, OUT, "100-paquets-noel"), round(TOTAL, 1), "s")
