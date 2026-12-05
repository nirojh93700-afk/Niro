# -*- coding: utf-8 -*-
# VIDÉO 99 « Ses couverts à son prénom » — couverts enfants personnalisés (05/12/2026, gérant : « fais-moi une vidéo pour
# les couverts d'enfants »). Seulement des photos de couverts GRAVÉS (prénom « Ishaan » + animaux), jamais de photo avec
# des mesures, pas de prix. Les animaux du site (Savane, Mer) apparaissent un par un : c'est le choix proposé sur la fiche.
# Sans son (comme 89-98). Usage : python3 tools/video/couverts_99.py <polices> <sortie> [--apercu]
import os, sys, math, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg
FD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe(); W, H, FPS = 1080, 1920, 30
ENCRE = (40, 32, 24); OR = (201, 162, 75); OR_CLAIR = (232, 204, 140); CREME = (250, 245, 236); BLEU = (120, 160, 190)
def police(n, s, w=None):
    f = ImageFont.truetype(os.path.join(FD, n + ".ttf"), s)
    if w:
        try: f.set_variation_by_axes([w])
        except Exception: pass
    return f
PLAY = lambda s, w=700: police("PlayfairDisplay", s, w); INTER = lambda s, w=700: police("Inter", s, w)
def ease(x): x = max(0., min(1., x)); return 1 - (1 - x) ** 3
def back(x): x = max(0., min(1., x)); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def bb(t, f): return ImageDraw.Draw(Image.new("RGB", (1, 1))).textbbox((0, 0), t, font=f)
def texte(im, y, t, f, c, a=255, s=1., ombre=True):
    if a <= 2: return
    b = bb(t, f); w, h = b[2] - b[0], b[3] - b[1]
    assert w <= W - 70, t
    lay = Image.new("RGBA", (w + 80, h + 80), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    if ombre:
        d.text((40 - b[0], 40 - b[1]), t, font=f, fill=(0, 0, 0, 170)); lay = lay.filter(ImageFilter.GaussianBlur(9))
    ImageDraw.Draw(lay).text((40 - b[0], 40 - b[1] - (3 if ombre else 0)), t, font=f, fill=c + (255,))
    if abs(s - 1) > 1e-3: lay = lay.resize((max(1, int(lay.width * s)), max(1, int(lay.height * s))), Image.BILINEAR)
    if a < 255: lay.putalpha(lay.split()[3].point(lambda v: int(v * a / 255)))
    im.paste(lay, (int((W - lay.width) / 2), int(y + (h + 80) * (1 - s) / 2 - 40)), lay)
def pastille(im, y, t, f, fond, encre, s=1., a=255):
    if a <= 2: return
    b = bb(t, f); w, h = b[2] - b[0], b[3] - b[1]
    p = Image.new("RGBA", (w + 70, h + 44), (0, 0, 0, 0)); d = ImageDraw.Draw(p)
    d.rounded_rectangle((0, 0, p.width - 1, p.height - 1), p.height // 2, fill=fond + (255,)); d.text((35 - b[0], 22 - b[1]), t, font=f, fill=encre + (255,))
    if abs(s - 1) > 1e-3: p = p.resize((max(1, int(p.width * s)), max(1, int(p.height * s))), Image.BILINEAR)
    if a < 255: p.putalpha(p.split()[3].point(lambda v: int(v * a / 255)))
    im.paste(p, (int((W - p.width) / 2), int(y - p.height / 2)), p)

P = "public/produits/"
def couvre(f, z=1.0, fx=.5, fy=.5):
    """Photo qui remplit l'écran, zoom z centré sur (fx, fy)."""
    img = Image.open(f).convert("RGB") if isinstance(f, str) else f
    r = max(W / img.width, H / img.height) * z; w, h = img.width * r, img.height * r
    x0 = min(max(fx * w - W / 2, 0), w - W); y0 = min(max(fy * h - H / 2, 0), h - H)
    box = (x0 / r, y0 / r, (x0 + W) / r, (y0 + H) / r)
    return img.crop(tuple(int(v) for v in box)).resize((W, H), Image.BILINEAR)
IMG = {k: Image.open(P + f"couverts_enfants_ex_{k}.jpg").convert("RGB") for k in ("enfant", "prenom", "animaux", "flatlay")}
ANIM = {g: [Image.open(f"public/animaux/{g}/{a}.png").convert("RGBA") for a in L] for g, L in
        (("savane", ["lion", "elephant", "girafe", "zebre", "rhinoceros", "singe"]), ("mer", ["baleine", "dauphin", "requin", "tortue", "hippocampe", "poulpe"]))}
NOMS = {"savane": ["Lion", "Éléphant", "Girafe", "Zèbre", "Rhinocéros", "Singe"], "mer": ["Baleine", "Dauphin", "Requin", "Tortue", "Hippocampe", "Poulpe"]}

BANDE = Image.new("RGBA", (W, H), (0, 0, 0, 0)); _d = ImageDraw.Draw(BANDE)
for _y in range(520): _d.line((0, _y, W, _y), fill=(20, 15, 10, int(190 * (1 - _y / 520) ** 1.4)))
for _y in range(420): _d.line((0, H - _y, W, H - _y), fill=(20, 15, 10, int(170 * (1 - _y / 420) ** 1.4)))

# (début, fin) de chaque plan
T = [(0, 3.4), (3.4, 6.6), (6.6, 10.4), (10.4, 13.4), (13.4, 16.2), (16.2, 20.0)]
TOTAL = T[-1][1]

def plan_photo(k, v, d, z0, z1, f0, f1, l1, l2, sous):
    u = v / d
    z = z0 + (z1 - z0) * (u * u * (3 - 2 * u)); fx = f0[0] + (f1[0] - f0[0]) * u; fy = f0[1] + (f1[1] - f0[1]) * u
    im = couvre(IMG[k], z, fx, fy).convert("RGBA"); im.alpha_composite(BANDE)
    a = ease(v / .35)
    texte(im, 150, l1, PLAY(84), CREME, 255 * a, s=.85 + .15 * back(v / .35))
    if l2: texte(im, 255, l2, PLAY(84, 700), OR_CLAIR, 255 * ease((v - .18) / .35), s=.85 + .15 * back((v - .18) / .35))
    if sous: pastille(im, H - 210, sous, INTER(40, 600), CREME, ENCRE, s=.9 + .1 * back((v - .45) / .3), a=255 * ease((v - .45) / .3))
    return im

def plan_animaux(v):
    im = Image.new("RGBA", (W, H), CREME + (255,)); d = ImageDraw.Draw(im)
    for i in range(0, W, 54):
        for j in range(0, H, 54): d.ellipse((i - 2, j - 2, i + 2, j + 2), fill=(236, 226, 206, 255))
    texte(im, 150, "Un animal au choix", PLAY(82), ENCRE, 255 * ease(v / .35), s=.85 + .15 * back(v / .35), ombre=False)
    texte(im, 250, "pour chaque couvert", PLAY(82), OR, 255 * ease((v - .15) / .35), s=.85 + .15 * back((v - .15) / .35), ombre=False)
    for gi, g in enumerate(("savane", "mer")):
        y0 = 470 + gi * 690
        texte(im, y0, "Savane" if g == "savane" else "Mer", INTER(44, 700), BLEU if g == "mer" else (176, 132, 60), 255 * ease((v - .3 - gi * .9) / .3), ombre=False)
        for i, a in enumerate(ANIM[g]):
            t0 = .45 + gi * .9 + i * .12; u = (v - t0) / .3
            if u <= 0: continue
            cx, cy = 210 + (i % 3) * 330, y0 + 190 + (i // 3) * 270
            s = .5 + .5 * back(u); r = 108
            disc = Image.new("RGBA", (2 * r, 2 * r), (0, 0, 0, 0)); ImageDraw.Draw(disc).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=(255, 255, 255, 255), outline=OR + (255,), width=4)
            ic = a.copy(); ic.thumbnail((140, 140)); disc.paste(ic, (r - ic.width // 2, r - ic.height // 2), ic)
            disc = disc.resize((max(1, int(2 * r * s)), max(1, int(2 * r * s))), Image.BILINEAR)
            if u < 1: disc.putalpha(disc.split()[3].point(lambda x: int(x * min(1, u * 2))))
            im.paste(disc, (int(cx - disc.width / 2), int(cy - disc.height / 2)), disc)
            nm = NOMS[g][i]; f = INTER(30, 600); b = bb(nm, f)
            ImageDraw.Draw(im).text((cx - (b[2] - b[0]) / 2, cy + 118), nm, font=f, fill=ENCRE + (int(255 * min(1, u)),))
    return im

def plan_fin(v):
    im = Image.new("RGBA", (W, H), (34, 27, 21, 255))
    c = IMG["prenom"].copy(); c.thumbnail((640, 760)); m = Image.new("L", c.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, c.width - 1, c.height - 1), 36, fill=255)
    k = .9 + .1 * ease(v / .5); cc = c.resize((int(c.width * k), int(c.height * k))); mm = m.resize(cc.size)
    fr = Image.new("RGBA", (cc.width + 12, cc.height + 12), (0, 0, 0, 0)); fm = Image.new("L", fr.size, 0); ImageDraw.Draw(fm).rounded_rectangle((0, 0, fr.width - 1, fr.height - 1), 40, fill=255)
    fr.paste(OR + (255,), (0, 0), fm); fr.paste(cc, (6, 6), mm)
    if v < .5: fr.putalpha(fr.split()[3].point(lambda x: int(x * ease(v / .4))))
    im.paste(fr, (int(W / 2 - fr.width / 2), 230), fr)
    y = 230 + fr.height + 70
    texte(im, y, "Couverts enfants", PLAY(86), CREME, 255 * ease((v - .4) / .35), s=.85 + .15 * back((v - .4) / .35))
    texte(im, y + 105, "personnalisés", PLAY(86), OR_CLAIR, 255 * ease((v - .55) / .35), s=.85 + .15 * back((v - .55) / .35))
    texte(im, y + 235, "Son prénom + un animal par couvert", INTER(38, 500), CREME, 230 * ease((v - .9) / .35))
    pastille(im, y + 380, "nivcreation.fr", PLAY(66), OR, ENCRE, s=(.85 + .15 * back((v - 1.2) / .4)) * (1 + .03 * math.sin(v * 5)), a=255 * ease((v - 1.2) / .4))
    texte(im, y + 490, "Gravé dans notre atelier, en France", INTER(36, 500), CREME, 220 * ease((v - 1.6) / .4))
    return im

def image(t):
    k = next(i for i, (a, b) in enumerate(T) if t < b or i == len(T) - 1); a, b = T[k]; v = t - a; d = b - a
    if k == 0: im = plan_photo("enfant", v, d, 1.0, 1.14, (.55, .55), (.62, .62), "Ses couverts", "à son prénom", "Couverts enfants gravés")
    elif k == 1: im = plan_photo("prenom", v, d, 1.0, 1.06, (.42, .55), (.72, .5), "Son prénom, gravé", "sur chaque couvert", "Couteau · fourchette · 2 cuillères")
    elif k == 2: im = plan_animaux(v)
    elif k == 3: im = plan_photo("animaux", v, d, 1.15, 1.0, (.5, .3), (.5, .7), "Lion, girafe,", "baleine, dauphin…", "Un jeu à son image")
    elif k == 4: im = plan_photo("flatlay", v, d, 1.12, 1.0, (.5, .55), (.5, .5), "Prêts pour", "le repas", "Inox, gravé au laser")
    else: im = plan_fin(v)
    if k > 0 and v < .25:   # fondu depuis le plan précédent
        pa, pb = T[k - 1]; prev = image(pb - 1e-3).convert("RGBA"); im = Image.blend(prev, im.convert("RGBA"), ease(v / .25))
    return im.convert("RGB")

if __name__ == "__main__":
    base = "99-couverts-a-son-prenom"
    if "--apercu" in sys.argv:
        for x in (1.6, 5.0, 9.6, 12.0, 15.0, 19.5): image(x).save(os.path.join(OUT, f"{base}-{x:04.1f}.jpg"), quality=85)
        print("apercu", TOTAL); sys.exit()
    out = os.path.join(OUT, f"{base}-1080x1920.mp4")
    p = subprocess.Popen([FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for f in range(int(TOTAL * FPS)): p.stdin.write(image(f / FPS).tobytes())
    p.stdin.close(); p.wait(); leger = os.path.join(OUT, f"{base}-720x1280.mp4")
    subprocess.run([FF, "-y", "-i", out, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "26", "-an", "-movflags", "+faststart", leger], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(out, leger, TOTAL)
