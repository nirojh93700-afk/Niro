# -*- coding: utf-8 -*-
# VIDÉO 98 « Devine ce qu'on a gravé ? » — TOUT LE CATALOGUE (05/12/2026). Même principe que la 97 (zoom sur la gravure,
# puis on recule et le produit apparaît), mais le gérant : « avec des bijoux aussi, marque-pages, plein de produits sauf le carnet,
# gobelets, fais avec le support téléphone… pourquoi tu fais que avec les mêmes produits ». → 10 produits différents, tous GRAVÉS
# et en vente (vérifié sur nivcreation.fr le 05/12) ; ni carnet ni gobelet ; ouvre sur la meilleure vente (verre à vin).
# Pas de prix, pas de mesures, pas de badge « EXEMPLE ». Sans son.
# Usage : python3 tools/video/devine_98.py <polices> <sortie> [--apercu]
import os, sys, math, random, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg
FD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe(); W, H, FPS = 1080, 1920, 30
ENCRE = (34, 26, 18); OR = (201, 162, 75); OR_CLAIR = (232, 204, 140); CREME = (250, 245, 236); FOND = (30, 24, 20)
def police(n, s, w=None):
    f = ImageFont.truetype(os.path.join(FD, n + ".ttf"), s)
    if w:
        try: f.set_variation_by_axes([w])
        except Exception: pass
    return f
PLAY = lambda s, w=700: police("PlayfairDisplay", s, w); INTER = lambda s, w=700: police("Inter", s, w)
def ease(x): x = max(0., min(1., x)); return 1 - (1 - x) ** 3
def inout(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
def back(x): x = max(0., min(1., x)); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def bb(t, f): return ImageDraw.Draw(Image.new("RGB", (1, 1))).textbbox((0, 0), t, font=f)
def texte_ombre(im, y, t, f, c, a=255, s=1.):
    if a <= 2: return
    b = bb(t, f); w, h = b[2] - b[0], b[3] - b[1]
    assert w <= W - 70, t
    lay = Image.new("RGBA", (w + 80, h + 80), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.text((40 - b[0], 40 - b[1]), t, font=f, fill=(0, 0, 0, 190)); lay = lay.filter(ImageFilter.GaussianBlur(10))
    ImageDraw.Draw(lay).text((40 - b[0], 40 - b[1] - 3), t, font=f, fill=c + (255,))
    if abs(s - 1) > 1e-3: lay = lay.resize((max(1, int(lay.width * s)), max(1, int(lay.height * s))), Image.BILINEAR)
    if a < 255: lay.putalpha(lay.split()[3].point(lambda v: int(v * a / 255)))
    im.paste(lay, (int((W - lay.width) / 2), int(y + (h + 80) * (1 - s) / 2 - 40)), lay)
def pastille(im, y, t, f, fond, encre, s=1.):
    b = bb(t, f); w, h = b[2] - b[0], b[3] - b[1]
    p = Image.new("RGBA", (w + 70, h + 44), (0, 0, 0, 0)); d = ImageDraw.Draw(p)
    d.rounded_rectangle((0, 0, p.width - 1, p.height - 1), p.height // 2, fill=fond + (255,)); d.text((35 - b[0], 22 - b[1]), t, font=f, fill=encre + (255,))
    if abs(s - 1) > 1e-3: p = p.resize((max(1, int(p.width * s)), max(1, int(p.height * s))), Image.BILINEAR)
    im.paste(p, (int((W - p.width) / 2), int(y - p.height / 2)), p)

P = "public/produits/"; M = "public/marque-pages/"; X = os.environ.get("VID92", "")
# (photo, point de la gravure en fraction de la photo, question, nom, sous-titre) — 10 produits DIFFÉRENTS, tous gravés et en vente
PLANS = [
  (P + "verre_vin_exemple_dale.jpg", (.375, .50), "Devine ce qu'on a gravé…", "Le verre à vin", "Une initiale, un prénom, une date"),
  (P + "collier-coeur-grave-2.jpg", (.49, .60), "Et ça ?", "Le collier cœur", "Une date, un prénom, un mot doux"),
  (M + "m1/exemple-ex1.jpg", (.40, .62), "Un indice : ça se lit", "Le marque-page en bois", "Un prénom et un dessin"),
  (P + "support-telephone-photo.jpg", (.50, .45), "Et là ?", "Le support de téléphone", "Ta photo gravée dans le bois"),
  (P + "bracelet-femme-acier-grave.jpg", (.50, .62), "Un indice : ça se porte", "Le bracelet", "Un mot rien qu'à elle"),
  (P + "puzzle-photo-famille.jpg", (.50, .45), "Celui-là est facile…", "Le puzzle photo", "Ta photo de famille en puzzle"),
  (P + "porte-cles-rect-demo-chien.jpg", (.42, .50), "Un indice : ça s'allume", "Le porte-clés en cristal", "Ton animal gravé dans le cristal"),
  (P + "musique/exemple-plaque.jpg", (.50, .47), "Un indice : ça se scanne", "La plaque musique", "Votre chanson, à écouter d'un geste"),
  (P + "couverts_enfants_ex_prenom.jpg", (.70, .55), "Pour les petits…", "Les couverts d'enfant", "Le prénom de l'enfant"),
  (P + "cristal-v-couple.jpg", (.53, .40), "Le dernier…", "Le cristal photo 3D", "Votre photo, gravée à l'intérieur"),
]
D, FIN, ZOOM = 2.2, 3.8, 3.6   # durée d'un plan, carte de fin, zoom de départ
T_DEV, T_REC = .85, .55         # temps « devinette » puis recul

def prepare():
    out = []
    for f, foc, q, a, b in PLANS:
        img = Image.open(f).convert("RGB")
        r = max(W / img.width, H / img.height); fo = img.resize((int(img.width * r) + 2, int(img.height * r) + 2))
        fo = fo.crop(((fo.width - W) // 2, (fo.height - H) // 2, (fo.width - W) // 2 + W, (fo.height - H) // 2 + H)).filter(ImageFilter.GaussianBlur(38))
        fo = Image.blend(fo, Image.new("RGB", (W, H), FOND), .5).convert("RGBA")
        k = min(960 / img.width, 1080 / img.height); w, h = img.width * k, img.height * k
        ph = img.resize((int(w), int(h)), Image.LANCZOS)
        m = Image.new("L", ph.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, ph.width - 1, ph.height - 1), 34, fill=255)
        c = Image.new("RGBA", (ph.width + 12, ph.height + 12), (0, 0, 0, 0))
        fr = Image.new("L", c.size, 0); ImageDraw.Draw(fr).rounded_rectangle((0, 0, c.width - 1, c.height - 1), 40, fill=255)
        c.paste(OR + (255,), (0, 0), fr); c.paste(ph, (6, 6), m)
        out.append(dict(img=img, fo=fo, carte=c, w=w, h=h, foc=foc, q=q, a=a, b=b))
    return out

CX, CY = W / 2, 1040   # centre de la photo une fois le recul fini
def vue(it, z):
    """La photo affichée à la taille (w·z, h·z), le point gravé glissant du centre de l'écran (z grand) à sa place (z = 1)."""
    img, w, h, (fx, fy) = it["img"], it["w"], it["h"], it["foc"]
    a = (z - 1) / (ZOOM - 1)
    nat = (CX - w / 2 + fx * w, CY - h / 2 + fy * h)
    px, py = nat[0] + (W / 2 - nat[0]) * a, nat[1] + (H * .52 - nat[1]) * a
    tlx, tly = px - fx * w * z, py - fy * h * z
    k = w * z / img.width
    box = (max(0, -tlx / k), max(0, -tly / k), min(img.width, (W - tlx) / k), min(img.height, (H - tly) / k))
    crop = img.crop(tuple(int(v) for v in box))
    dw, dh = int((box[2] - box[0]) * k), int((box[3] - box[1]) * k)
    if dw < 2 or dh < 2: return None, (0, 0)
    return crop.resize((dw, dh), Image.BILINEAR), (int(tlx + box[0] * k), int(tly + box[1] * k))

BANDEAU = Image.new("RGBA", (W, H), (0, 0, 0, 0))
_bd = ImageDraw.Draw(BANDEAU)
for _y in range(420): _bd.line((0, _y, W, _y), fill=(20, 15, 10, int(200 * (1 - _y / 420) ** 1.3)))
for _y in range(380): _bd.line((0, H - _y, W, H - _y), fill=(20, 15, 10, int(170 * (1 - _y / 380) ** 1.3)))
random.seed(98)
PAIL = [(random.uniform(0, W), random.uniform(-H, H), random.uniform(3, 6), random.uniform(50, 120), random.uniform(0, 6.28)) for _ in range(26)]
def paillettes(im, t, a=120):
    d = ImageDraw.Draw(im, "RGBA")
    for x, y0, r, vit, ph in PAIL:
        y = (y0 + vit * t) % (H + 40) - 20; xx = x + 16 * math.sin(t * 1.2 + ph)
        d.ellipse((xx - r, y - r, xx + r, y + r), fill=(214, 178, 96, a))

def film():
    items = prepare(); n = len(items); total = n * D + FIN
    def plan(im, k, v):
        it = items[k]
        im.alpha_composite(it["fo"]); paillettes(im, v + k)
        # zoom : très près de la gravure, petite dérive, puis recul d'un coup
        if v < T_DEV: z = ZOOM * (1 + .05 * v / T_DEV)
        else: z = 1 + (ZOOM * 1.05 - 1) * (1 - inout((v - T_DEV) / T_REC))
        if z > 1.001:
            ph, pos = vue(it, z)
            if ph is not None: im.paste(ph, pos)
            if v < T_DEV:  # voile + bandeau sombre en haut pour lire la question, même sur une photo claire
                im.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 70)))
                im.alpha_composite(BANDEAU)
        else:
            s = 1 + .025 * (v - T_DEV - T_REC)
            c = it["carte"] if abs(s - 1) < 1e-3 else it["carte"].resize((int(it["carte"].width * s), int(it["carte"].height * s)), Image.BILINEAR)
            sh = Image.new("RGBA", (c.width + 80, c.height + 80), (0, 0, 0, 0)); al = Image.new("L", sh.size, 0)
            al.paste(c.split()[3].point(lambda x: int(x * .5)), (40, 40)); sh.putalpha(al); sh = sh.filter(ImageFilter.GaussianBlur(26))
            im.paste(sh, (int(CX - c.width / 2) - 40, int(CY - c.height / 2) - 14), sh); im.paste(c, (int(CX - c.width / 2), int(CY - c.height / 2)), c)
        # cadre doré qui apparaît à la fin du recul
        d = ImageDraw.Draw(im, "RGBA")
        tt = (k * D + v) / (n * D)
        d.rounded_rectangle((60, 64, W - 60, 72), 4, fill=(255, 255, 255, 70)); d.rounded_rectangle((60, 64, 60 + (W - 120) * min(1, tt), 72), 4, fill=OR + (255,))
        if v < T_DEV + .1:
            u = v / .22; a = 255 * ease(u) * (1 - ease((v - T_DEV + .05) / .12))
            q = it["q"]; f = PLAY(96 if len(q) < 22 else 76)
            texte_ombre(im, 170, q, f, CREME, a, s=.8 + .2 * back(u))
            pul = 1 + .08 * math.sin(v * 12); r = int(78 * pul)
            if a > 2:
                rond = Image.new("RGBA", (2 * r + 4, 2 * r + 4), (0, 0, 0, 0)); dr = ImageDraw.Draw(rond)
                dr.ellipse((2, 2, 2 * r + 2, 2 * r + 2), fill=OR + (int(a),)); f2 = PLAY(int(120 * pul)); b2 = bb("?", f2)
                dr.text((r + 2 - (b2[0] + b2[2]) / 2, r + 2 - (b2[1] + b2[3]) / 2), "?", font=f2, fill=ENCRE + (int(a),))
                im.paste(rond, (int(W / 2 - r - 2), int(1690 - r - 2)), rond)
        else:
            u = (v - T_DEV - T_REC * .55) / .25
            ch = it["carte"].height
            if u > 0: texte_ombre(im, max(150, CY - ch / 2 - 190), it["a"], PLAY(100 if len(it["a"]) < 19 else 82), CREME, 255 * ease(u), s=.75 + .25 * back(u))
            u2 = (v - T_DEV - T_REC * .55 - .2) / .25
            yb = min(1700, CY + ch / 2 + 110)
            if u2 > 0: pastille(im, yb, it["b"], INTER(40, 600), CREME, ENCRE, s=.85 + .15 * back(u2))
            texte_ombre(im, yb + 95, "Gravé dans notre atelier", INTER(32, 600), OR_CLAIR, 220 * ease(u2))
        if k > 0 and v < .1: im.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(200 * (1 - v / .1)))))
    mos = []
    for it in items:
        x = it["carte"].copy(); x.thumbnail((190, 190)); mos.append(x)
    def fin(im, t):
        im.paste(FOND + (255,), (0, 0, W, H)); paillettes(im, t, 150)
        pos = [(140 + 200 * (i % 5), 330 + 250 * (i // 5)) for i in range(10)]
        for i, m in enumerate(mos):
            v = ease((t - .04 * i) / .3)
            if v > 0:
                x = m.resize((max(1, int(m.width * (.6 + .4 * v))), max(1, int(m.height * (.6 + .4 * v)))), Image.BILINEAR)
                im.paste(x, (int(pos[i][0] - x.width / 2), int(pos[i][1] - x.height / 2)), x)
        for i, (txt, col, y) in enumerate([("Et toi,", CREME, 880), ("qu'est-ce qu'on", OR_CLAIR, 990), ("grave ?", OR_CLAIR, 1100)]):
            u = (t - .45 - .18 * i) / .3
            if u > 0: texte_ombre(im, y, txt, PLAY(96), col, 255 * ease(u), s=.8 + .2 * back(u))
        u = (t - 1.2) / .35
        if u > 0: texte_ombre(im, 1260, "Dis-le-nous en commentaire", INTER(36, 500), CREME, 230 * ease(u))
        u = (t - 1.5) / .4
        if u > 0: pastille(im, 1450, "nivcreation.fr", PLAY(66), OR, ENCRE, s=(.85 + .15 * back(u)) * (1 + .03 * math.sin(t * 5)))
        u = (t - 1.9) / .4
        if u > 0: texte_ombre(im, 1610, "Gravé dans notre atelier, en France", INTER(36, 500), CREME, 230 * ease(u))
    def image(t):
        im = Image.new("RGBA", (W, H), FOND + (255,))
        if t < n * D: k = int(t / D); plan(im, k, t - k * D)
        else:
            fin(im, t - n * D)
            if t - n * D < .1: im.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(200 * (1 - (t - n * D) / .1)))))
        return im.convert("RGB")
    return image, total

if __name__ == "__main__":
    image, total = film(); base = "98-devine-tout-le-catalogue"
    if "--apercu" in sys.argv:
        ts = [x * .4 for x in range(int(total / .4) + 1)]; ims = [image(x).resize((216, 384)) for x in ts]; cols = 10
        pl = Image.new("RGB", (cols * 216, math.ceil(len(ims) / cols) * 384))
        for i, x in enumerate(ims): pl.paste(x, ((i % cols) * 216, (i // cols) * 384))
        pl.save(os.path.join(OUT, f"{base}-planche.jpg"), quality=82)
        for x in tuple(k * D + .3 for k in range(len(PLANS))) + tuple(k * D + 1.8 for k in range(len(PLANS))) + (total - .3,): image(x).save(os.path.join(OUT, f"{base}-{x:04.1f}.jpg"), quality=85)
        print("apercu", f"{total:.1f} s"); sys.exit()
    out = os.path.join(OUT, f"{base}-1080x1920.mp4")
    p = subprocess.Popen([FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for f in range(int(total * FPS)): p.stdin.write(image(f / FPS).tobytes())
    p.stdin.close(); p.wait(); leger = os.path.join(OUT, f"{base}-720x1280.mp4")
    subprocess.run([FF, "-y", "-i", out, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "26", "-an", "-movflags", "+faststart", leger], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(out, leger, f"{total:.1f} s")
