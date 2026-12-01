# -*- coding: utf-8 -*-
# VIDÉOS 85, 86, 87 (01/12/2026, gérant : « fais-moi des vidéos ») — même style que 82-84.
# Ouvertures = vraies meilleures ventes lues le 01/12 (tumbler cristal, verre à vin, collier plaque acier) ; le bracelet homme chaîne
# acier (1re vente) n'a qu'une photo avec des mesures écrites → pas mis. 86 = « verres professionnels » (mention ajoutée le 01/12).
# v2 (01/12, gérant : « quand tu mets des verres, il faut que tu mettes les verres GRAVÉS ») : plus aucun verre vierge ni photo
# d'ambiance sans gravure.
# Ancien en-tête : VIDÉOS 82, 83, 84 (30/11/2026) — gérant : « continue, fais encore deux ou trois vidéos » (après la 81 « nouveautés & préférés »).
# Style NEUF « plein cadre » : chaque photo occupe l'écran sur un fond flou fait de la même photo, léger zoom lent, barre de progression
# dorée en haut, nom du produit qui monte dans un bandeau en bas, petite phrase. Touche de Noël discrète (paillettes dorées, ligne
# « Idées cadeaux de Noël » au début, fin « Vos cadeaux de Noël… »), comme la 81 (« mélange »).
#   82 « Pour lui » · 83 « Pour elle » · 84 « Vos souvenirs, gravés » (photos de famille).
# Photos du site regardées en planche le 30/11 : ⛔ aucune photo avec des mesures / tailles écrites, aucun texte anglais, aucune flèche de
# carrousel, aucun QR code d'exemple. ⛔ Aucun prix, aucun nombre.
# Usage : python3 tools/video/series_plein_cadre_85_87.py <polices> <sortie> [85|86|87|tout] [--apercu]   (depuis la racine du dépôt)
import os, sys, math, random, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg
FD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
QUOI = sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].startswith("--") else "tout"
FF = imageio_ffmpeg.get_ffmpeg_exe(); W, H, FPS = 1080, 1920, 30
ENCRE = (34, 26, 18); OR = (184, 142, 58); OR_CLAIR = (226, 196, 126); CREME = (250, 245, 236); ROUGE = (164, 52, 48)
def police(n, s, w=None):
    f = ImageFont.truetype(os.path.join(FD, n + ".ttf"), s)
    if w:
        try: f.set_variation_by_axes([w])
        except Exception: pass
    return f
PLAY = lambda s, w=600: police("PlayfairDisplay", s, w); INTER = lambda s, w=600: police("Inter", s, w)
def ease(x): x = max(0., min(1., x)); return 1 - (1 - x) ** 3
def lg(d, t, f): b = d.textbbox((0, 0), t, font=f); return b[2] - b[0]
def texte(im, y, t, f, c, a=255, x=None):
    d = ImageDraw.Draw(im, "RGBA"); b = d.textbbox((0, 0), t, font=f); w = b[2] - b[0]
    assert w <= W - 60, t
    d.text(((W - w) / 2 - b[0] if x is None else x - b[0], y), t, font=f, fill=c + (int(max(0, min(255, a))),))

P = "public/"
# v2 (30/11/2026, gérant : « pas les mêmes produits tout le temps en premier, mélange un peu, et on met pas le carnet ; le meilleur
# vente tu mets quoi, j'ai vendu un truc gobelet et tu mets ça en premier ») : chaque vidéo s'ouvre sur une VRAIE meilleure vente (ventes
# lues le 30/11), un premier produit différent à chaque vidéo, plus aucun carnet, le gobelet une seule fois et jamais en tête.
VIDEOS = {
    85: dict(slug="nos-meilleures-ventes", titre=("Vos préférés", "nos meilleures ventes"), fond=(46, 40, 34), accent=OR_CLAIR,
             fin=("Vos cadeaux de Noël,", "gravés à votre nom"), items=[
        ("produits/verre_tumbler_37_ex_fee.jpg", "Tumbler en cristal", "Le préféré de nos clients"),
        ("produits/verre_whisky_papa_monde_moustache.jpg", "Verre à whisky gravé", "Le cadeau des papas"),
        ("produits/collier_plaque_a_graver_dore.jpg", "Collier plaque acier", "Un prénom, une date"),
        ("produits/cristal-h-famille.jpg", "Cristal photo 3D", "Toute la famille réunie"),
        ("produits/bracelet-cordon-plaque-2.jpg", "Bracelet cordon", "Une plaque à son prénom"),
        ("produits/verre_tumbler_39_ex_photo.jpg", "Grand tumbler en cristal", "Votre photo gravée"),
        ("produits/collier-coeur-grave-1.jpg", "Collier cœur", "Vos initiales, votre date"),
        ("produits/nihao/bracelet-plaque-breloque-porte-dore-1.jpg", "Bracelet prénom", "Avec sa breloque cœur")]),
    86: dict(slug="verres-professionnels", titre=("Verres pros", "gravés à votre nom"), fond=(36, 42, 46), accent=OR_CLAIR,
             fin=("Verres de restaurant,", "gravés pour vous"), items=[
        ("produits/verre_vin_exemple_dale.jpg", "Verre à vin gravé", "Le verre des restaurants"),
        ("produits/verre_a_whisky_exemple_face.jpg", "Verre à whisky gravé", "Votre photo, gravée"),
        ("produits/flute-grav-01.jpg", "Flûte à champagne", "Pour trinquer à deux"),
        ("produits/verre_tumbler_37_ex_photo.jpg", "Tumbler en cristal", "Une photo d'enfance"),
        ("produits/verre_a_cocktail_ex_texte.jpg", "Verre à cocktail", "Votre mot, gravé"),
        ("produits/verre_a_whisky_card.jpg", "Verre à whisky", "Épais, avec un fond lourd"),
        ("produits/verre_tumbler_37_ex_maries.jpg", "Tumbler en cristal", "Pour un mariage"),
        ("produits/verre_a_cocktail_ex_colombes.jpg", "Verre à cocktail", "Vos prénoms, gravés")]),
    87: dict(slug="bijoux-a-graver", titre=("Bijoux gravés", "à son prénom"), fond=(70, 50, 52), accent=(244, 206, 196),
             fin=("Un bijou à son nom,", "pour Noël"), items=[
        ("produits/collier_plaque_a_graver_acier_noir.jpg", "Collier plaque acier", "Ses initiales, gravées"),
        ("produits/nihao/bracelet-plaque-breloque-porte-argente.jpg", "Bracelet prénom", "Discret, tous les jours"),
        ("produits/collier-medaillon-pivotant-1.jpg", "Médaillon pivotant", "Deux faces à graver"),
        ("produits/bracelet-gourmette-plaque-2.jpg", "Bracelet gourmette", "Pour lui, à son nom"),
        ("produits/bracelet-coeur-acier-2.jpg", "Bracelet cœur", "Un cœur à son poignet"),
        ("produits/collier-coeur-grave-3.jpg", "Collier cœur", "Un mot doux, gravé"),
        ("produits/nihao/bracelet-homme-plaque-longue-noir.jpg", "Bracelet cuir", "Une plaque longue à graver"),
        ("produits/nihao/collier-papillon-bleu.jpg", "Collier Papillon", "Pour briller à Noël")]),
}
PAS, INTRO, FIN = 2.3, 1.7, 3.6

def prepare(cfg):
    out = []
    for f, nom, phrase in cfg["items"]:
        img = Image.open(P + f).convert("RGB")
        # fond : la photo agrandie, floutée, assombrie
        r = max(W / img.width, H / img.height); fo = img.resize((int(img.width * r) + 2, int(img.height * r) + 2))
        fo = fo.crop(((fo.width - W) // 2, (fo.height - H) // 2, (fo.width - W) // 2 + W, (fo.height - H) // 2 + H)).filter(ImageFilter.GaussianBlur(40))
        fo = Image.blend(fo, Image.new("RGB", (W, H), cfg["fond"]), .55)
        # photo entière (jamais recadrée), 940 px de large au plus, 1150 de haut au plus
        k = min(940 / img.width, 1150 / img.height); ph = img.resize((int(img.width * k), int(img.height * k)), Image.LANCZOS)
        m = Image.new("L", ph.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, ph.width - 1, ph.height - 1), 36, fill=255)
        c = Image.new("RGBA", (ph.width + 16, ph.height + 16), (0, 0, 0, 0))
        fr = Image.new("L", c.size, 0); ImageDraw.Draw(fr).rounded_rectangle((0, 0, c.width - 1, c.height - 1), 42, fill=255)
        c.paste(cfg["accent"] + (255,), (0, 0), fr); c.paste(ph, (8, 8), m)
        out.append((fo, c, nom, phrase))
    return out

random.seed(84)
PAIL = [(random.uniform(0, W), random.uniform(-H, H), random.uniform(3, 6), random.uniform(50, 120), random.uniform(0, 6.28)) for _ in range(30)]
def paillettes(im, t, a=150):
    d = ImageDraw.Draw(im, "RGBA")
    for x, y0, r, vit, ph in PAIL:
        y = (y0 + vit * t) % (H + 40) - 20; xx = x + 16 * math.sin(t * 1.2 + ph)
        d.ellipse((xx - r, y - r, xx + r, y + r), fill=(214, 178, 96, a))
def coller(im, c, cx, cy, s=1., a=1.):
    if s <= .02 or a <= .01: return
    x = c if abs(s - 1) < 1e-3 else c.resize((max(1, int(c.width * s)), max(1, int(c.height * s))), Image.BILINEAR)
    if a < 1: al = x.split()[3].point(lambda v: int(v * a)); x = x.copy(); x.putalpha(al)
    P_ = 40; sh = Image.new("RGBA", (x.width + 2 * P_, x.height + 2 * P_), (0, 0, 0, 0))
    al = Image.new("L", sh.size, 0); al.paste(x.split()[3].point(lambda v: int(v * .45)), (P_, P_)); sh.putalpha(al)
    sh = sh.filter(ImageFilter.GaussianBlur(24)); im.paste(sh, (int(cx - x.width / 2) - P_, int(cy - x.height / 2) - P_ + 24), sh)
    im.paste(x, (int(cx - x.width / 2), int(cy - x.height / 2)), x)

def film(cfg):
    items = prepare(cfg); n = len(items); total = INTRO + n * PAS + FIN
    fond = cfg["fond"]; acc = cfg["accent"]
    def intro(im, t):
        im.paste(fond + (255,), (0, 0, W, H)); paillettes(im, t)
        texte(im, 600, "·  Idées cadeaux de Noël  ·", INTER(40, 600), acc, 255 * ease(t / .4))
        for i, (m, f) in enumerate([(cfg["titre"][0], PLAY(140)), (cfg["titre"][1], PLAY(62, 500))]):
            u = (t - .2 - .25 * i) / .45
            if u > 0: texte(im, 720 + i * 200 + (1 - ease(u)) * 90, m, f, CREME if i == 0 else acc, 255 * ease(u))
        e = ease((t - .8) / .4); ImageDraw.Draw(im).rectangle((W / 2 - 200 * e, 1060, W / 2 + 200 * e, 1066), fill=acc)
        texte(im, 1110, "Gravés dans notre atelier, en France", INTER(38, 500), CREME, 220 * ease((t - 1.0) / .4))
    def produit(im, t):
        k = min(n - 1, int(t / PAS)); v = t - k * PAS; fo, c, nom, phrase = items[k]
        im.paste(fo, (0, 0))
        if k > 0 and v < .35:  # fondu depuis le plan précédent
            prev = items[k - 1][0].copy(); prev.putalpha(int(255 * (1 - ease(v / .35)))); im.paste(prev, (0, 0), prev)
        paillettes(im, t, 110)
        e = ease(v / .45); s = (.92 + .08 * e) * (1 + .025 * v)
        a = e if v < PAS - .2 else 1 - ease((v - (PAS - .2)) / .2)
        coller(im, c, W / 2, 140 + 1150 / 2 + (1 - e) * 80, s=s, a=a)
        d = ImageDraw.Draw(im, "RGBA")
        # barre de progression en haut
        prog = (k + min(1, v / PAS)) / n; d.rounded_rectangle((60, 70, W - 60, 78), 4, fill=(255, 255, 255, 70))
        d.rounded_rectangle((60, 70, 60 + (W - 120) * prog, 78), 4, fill=acc + (255,))
        # bandeau du nom
        u = ease((v - .3) / .4) * (1 if v < PAS - .2 else 1 - ease((v - (PAS - .2)) / .2))
        if u > 0:
            y0 = 1440 + (1 - u) * 60; d.rounded_rectangle((90, y0, W - 90, y0 + 250), 40, fill=fond + (int(215 * u),))
            texte(im, y0 + 40, nom, PLAY(70), CREME, 255 * u)
            texte(im, y0 + 150, phrase, INTER(40, 500), acc, 255 * ease((v - .55) / .35) * (u if v >= PAS - .2 else 1))
    mos = []
    for _, c, _, _ in items:
        x = c.copy(); x.thumbnail((230, 230)); mos.append(x)
    def fin(im, t):
        im.paste(fond + (255,), (0, 0, W, H)); paillettes(im, t)
        for i, m in enumerate(mos):
            r, cc = divmod(i, 4); v = ease((t - .05 * i) / .4)
            if v > 0: coller(im, m, 165 + cc * 250, 330 + r * 270, s=.6 + .4 * v, a=v)
        texte(im, 1000, cfg["fin"][0], PLAY(76), CREME, 255 * ease((t - .8) / .5))
        texte(im, 1100, cfg["fin"][1], PLAY(76, 500), acc, 255 * ease((t - 1.0) / .5))
        texte(im, 1230, "Vos cadeaux de Noël, gravés en France", INTER(38, 500), CREME, 220 * ease((t - 1.2) / .5))
        if t > 1.5:
            f = PLAY(62); s = min(1, ease((t - 1.5) / .5)) * (1 + .03 * math.sin((t - 1.5) * 5))
            w = lg(ImageDraw.Draw(Image.new("RGB", (1, 1))), "nivcreation.fr", f); p = Image.new("RGBA", (w + 90, 116), (0, 0, 0, 0)); pd = ImageDraw.Draw(p)
            pd.rounded_rectangle((0, 0, w + 89, 115), 58, fill=acc + (255,)); b = pd.textbbox((0, 0), "nivcreation.fr", font=f)
            pd.text((45 - b[0], (116 - (b[3] - b[1])) / 2 - b[1]), "nivcreation.fr", font=f, fill=ENCRE + (255,)); coller(im, p, W / 2, 1420, s=s)
        texte(im, 1600, "NiV CRÉATION · Gravé en France", INTER(32, 500), CREME, 230 * ease((t - 1.9) / .5))
    def image(t):
        im = Image.new("RGBA", (W, H))
        if t < INTRO: intro(im, t)
        elif t < INTRO + n * PAS: produit(im, t - INTRO)
        else: fin(im, t - INTRO - n * PAS)
        return im.convert("RGB")
    return image, total

def rendre(num, apercu):
    cfg = VIDEOS[num]; image, total = film(cfg); base = f"{num}-{cfg['slug']}"
    if apercu:
        ts = [x * .8 for x in range(int(total / .8) + 1)]; ims = [image(x).resize((216, 384)) for x in ts]; cols = 10
        pl = Image.new("RGB", (cols * 216, math.ceil(len(ims) / cols) * 384))
        for i, x in enumerate(ims): pl.paste(x, ((i % cols) * 216, (i // cols) * 384))
        pl.save(os.path.join(OUT, f"{base}-planche.jpg"), quality=82)
        for x in (1.4, INTRO + 1.2, INTRO + 3 * PAS + 1.2, total - .3): image(x).save(os.path.join(OUT, f"{base}-{x:04.1f}.jpg"), quality=85)
        print("apercu", num, f"{total:.1f} s"); return
    out = os.path.join(OUT, f"{base}-1080x1920.mp4")
    p = subprocess.Popen([FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for f in range(int(total * FPS)): p.stdin.write(image(f / FPS).tobytes())
    p.stdin.close(); p.wait(); leger = os.path.join(OUT, f"{base}-720x1280.mp4")
    subprocess.run([FF, "-y", "-i", out, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "26", "-an", "-movflags", "+faststart", leger], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(out, leger, f"{total:.1f} s")

if __name__ == "__main__":
    for num in (VIDEOS if QUOI == "tout" else [int(QUOI)]): rendre(num, "--apercu" in sys.argv)
