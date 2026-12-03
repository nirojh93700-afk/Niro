# -*- coding: utf-8 -*-
# VIDÉO 92 « Nouveautés gravées » (03/12/2026, gérant : « une vidéo avec les produits qu'on a achetés récemment ») — copie du script 89-91.
# (ex-) VIDÉOS 89-91 « Fabrication prioritaire » (02/12/2026 soir, gérant : « fais-moi des vidéos avec la livraison qu'on a mis en place ce matin »).
# Même style que la 88 (accroche écrite dès 0,1 s, coupes rapides, flash, barre de progression). Textes = CGV article 5 bis, rien de plus.
# Ce qui a été appliqué (recherche du 01/12 : opus.pro, nestscale, tlinky, capcut, creatify, TikTok ads « short video best practice ») :
#  · le produit GRAVÉ dès la 1re image (pas de carte d'intro), en mouvement (zoom « coup de poing ») ;
#  · une phrase d'accroche écrite en gros dès 0,1 s (on regarde souvent sans le son), qui ouvre une curiosité ;
#  · des coupes rapides (~1,6 s) avec un flash à chaque coupe = « rupture » qui relance l'attention ;
#  · une barre de progression en haut ; une question à la fin pour faire commenter ; nivcreation.fr à la fin.
# ⛔ Règles : TOUT produit montré est GRAVÉ (pas le bracelet homme ni le bracelet prénom : plaque vierge sur la photo) ; verres = TOUJOURS gravés ; ouvre sur une vraie meilleure vente (verre à whisky portrait) ; pas de prix, pas de nombre,
# pas de photo avec mesures / texte anglais / « EXEMPLE » / flèches ; pas de carnet.
# Usage : python3 tools/video/prioritaire_89_91.py <polices> <sortie> 89|90|91 [--apercu]
import os, sys, math, random, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg
FD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe(); W, H, FPS = 1080, 1920, 30
ENCRE = (34, 26, 18); OR = (201, 162, 75); OR_CLAIR = (232, 204, 140); CREME = (250, 245, 236)
def police(n, s, w=None):
    f = ImageFont.truetype(os.path.join(FD, n + ".ttf"), s)
    if w:
        try: f.set_variation_by_axes([w])
        except Exception: pass
    return f
PLAY = lambda s, w=700: police("PlayfairDisplay", s, w); INTER = lambda s, w=700: police("Inter", s, w)
def ease(x): x = max(0., min(1., x)); return 1 - (1 - x) ** 3
def back(x):  # léger dépassement (effet « pop »)
    x = max(0., min(1., x)); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def bb(t, f): d = ImageDraw.Draw(Image.new("RGB", (1, 1))); b = d.textbbox((0, 0), t, font=f); return b
def texte_ombre(im, y, t, f, c, a=255, s=1.):
    if a <= 2: return
    b = bb(t, f); w, h = b[2] - b[0], b[3] - b[1]
    assert w <= W - 70, t
    lay = Image.new("RGBA", (w + 80, h + 80), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.text((40 - b[0], 40 - b[1]), t, font=f, fill=(0, 0, 0, 170)); lay = lay.filter(ImageFilter.GaussianBlur(10))
    ImageDraw.Draw(lay).text((40 - b[0], 40 - b[1] - 3), t, font=f, fill=c + (255,))
    if abs(s - 1) > 1e-3: lay = lay.resize((max(1, int(lay.width * s)), max(1, int(lay.height * s))), Image.BILINEAR)
    if a < 255: al = lay.split()[3].point(lambda v: int(v * a / 255)); lay.putalpha(al)
    im.paste(lay, (int((W - lay.width) / 2), int(y + (h + 80) * (1 - s) / 2 - 40)), lay)

P = "public/produits/"; F = "docs/flyers/img/"; X = os.environ.get("VID92", "")
VIDEOS = {
  "92": dict(base="92-nouveautes-gravees", saison="Nouveau à l'atelier",
    accroche=[("Nouveau", "CREME"), ("à l'atelier :", "OR_CLAIR"), ("on grave tout.", "OR_CLAIR")], pastille0="Nos nouveautés gravées",
    plans=[(P + "verre_a_whisky_exemple_face.jpg", None, None),
           (P + "verre_a_shot_exemple_photo.jpg", "Le verre à shot", "Votre photo gravée dessus"),
           (P + "verre_a_shot_exemple_logo.jpg", "Pour votre bar", "Votre logo, sur chaque verre"),
           (X + "verre_tumbler_39_ex_photo-sans-badge.jpg", "Le grand tumbler", "En cristal, votre photo gravée"),
           (X + "verre_tumbler_39_ex_colombes-sans-badge.jpg", "Pour un mariage", "Vos prénoms, un dessin")],
    fin=[("Découvre", "CREME"), ("nos nouveautés", "OR_CLAIR")], fin2="Verres gravés à votre façon"),
  "93": dict(base="93-verre-a-shot", saison="Nouveau à l'atelier",
    accroche=[("Ton prénom", "CREME"), ("sur un", "OR_CLAIR"), ("verre à shot ?", "OR_CLAIR")], pastille0="Le nouveau verre à shot gravé",
    plans=[(P + "verre_vin_exemple_dale.jpg", None, None),
           (P + "verre_a_shot_exemple_photo.jpg", "Le verre à shot", "Ta photo gravée dessus"),
           (P + "verre_a_shot_exemple_logo.jpg", "Pour ton bar", "Ton logo, sur chaque verre"),
           (X + "verre_tumbler_39_ex_texte-sans-badge.jpg", "Un message", "Gravé sur le grand tumbler"),
           (X + "verre_tumbler_37_ex_fee-sans-badge.jpg", "Un dessin", "Et un prénom, sur le tumbler")],
    fin=[("Un shot", "CREME"), ("à ton nom", "OR_CLAIR")], fin2="Verres gravés à votre façon"),
  "94": dict(base="94-mariage-verres", saison="Idée cadeau de mariage",
    accroche=[("Un mariage", "CREME"), ("à fêter ?", "OR_CLAIR"), ("Grave-le.", "OR_CLAIR")], pastille0="Verres et cristal gravés",
    plans=[(P + "cristal-v-couple.jpg", None, None),
           (X + "verre_tumbler_39_ex_maries-sans-badge.jpg", "Vos prénoms", "Sur le grand tumbler en cristal"),
           (P + "flute-grav-01.jpg", "Pour trinquer", "Des flûtes gravées"),
           (P + "verre_a_shot_exemple_photo.jpg", "Pour l'EVJF", "Un shot gravé pour chacun"),
           (X + "verre_tumbler_37_ex_maries-sans-badge.jpg", "Un souvenir", "Pour les mariés")],
    fin=[("Votre mariage,", "CREME"), ("gravé pour toujours", "OR_CLAIR")], fin2="Gravé à votre façon"),
  "95": dict(base="95-tumbler-cristal", saison="Nouveau à l'atelier",
    accroche=[("Du vrai", "CREME"), ("cristal,", "OR_CLAIR"), ("gravé pour toi.", "OR_CLAIR")], pastille0="Le tumbler en cristal gravé",
    plans=[(P + "cristal-h-famille.jpg", None, None),
           (F + "tumbler-sans-badge.jpg", "Le tumbler", "En cristal, gravé à ta façon"),
           (X + "verre_tumbler_39_ex_photo-sans-badge.jpg", "Le grand tumbler", "Ta photo gravée"),
           (X + "verre_tumbler_37_ex_fee-sans-badge.jpg", "Un dessin", "Et le prénom de ton choix"),
           (P + "carafe_gravee.jpg", "Et la carafe", "Pour aller avec")],
    fin=[("Du cristal", "CREME"), ("à ton nom", "OR_CLAIR")], fin2="Verres gravés à votre façon"),
  "96": dict(base="96-verre-a-shot-et-verres", saison="Nouveau à l'atelier",
    accroche=[("Le verre à shot", "CREME"), ("gravé à ton nom", "OR_CLAIR"), ("est arrivé !", "OR_CLAIR")], pastille0="Ton logo, ton prénom, ton texte",
    plans=[(P + "verre_a_shot_exemple_logo.jpg", None, None),
           (P + "verre_a_whisky_logo_bourbon.webp", "Le verre à whisky", "Ton logo gravé"),
           (P + "verre_vin_exemple_dale.jpg", "Le verre à vin", "Ton initiale et ton nom"),
           (P + "verre_a_cocktail_exemple_logo.jpg", "Le verre à cocktail", "Le logo de ton bar"),
           (P + "flute-grav-03.webp", "Les flûtes", "Vos prénoms gravés"),
           (X + "verre_tumbler_37_ex_fee-sans-badge.jpg", "Le tumbler", "Un dessin et un prénom")],
    fin=[("Et le shot", "CREME"), ("à ton nom", "OR_CLAIR")], fin2="Le nouveau verre à shot gravé"),
}
V = VIDEOS[sys.argv[3]]
PLANS = V["plans"]
D0, D = 2.8, 1.8
FIN = 4.0
FOND = (30, 24, 20)
COUL = {"CREME": CREME, "OR_CLAIR": OR_CLAIR}

def prepare():
    out = []
    for f, a, b in PLANS:
        img = Image.open(f).convert("RGB")
        r = max(W / img.width, H / img.height); fo = img.resize((int(img.width * r) + 2, int(img.height * r) + 2))
        fo = fo.crop(((fo.width - W) // 2, (fo.height - H) // 2, (fo.width - W) // 2 + W, (fo.height - H) // 2 + H)).filter(ImageFilter.GaussianBlur(38))
        fo = Image.blend(fo, Image.new("RGB", (W, H), FOND), .5)
        k = min(960 / img.width, 1080 / img.height); ph = img.resize((int(img.width * k), int(img.height * k)), Image.LANCZOS)
        m = Image.new("L", ph.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, ph.width - 1, ph.height - 1), 34, fill=255)
        c = Image.new("RGBA", (ph.width + 12, ph.height + 12), (0, 0, 0, 0))
        fr = Image.new("L", c.size, 0); ImageDraw.Draw(fr).rounded_rectangle((0, 0, c.width - 1, c.height - 1), 40, fill=255)
        c.paste(OR + (255,), (0, 0), fr); c.paste(ph, (6, 6), m)
        out.append((fo, c, a, b))
    return out

random.seed(int(sys.argv[3]))
PAIL = [(random.uniform(0, W), random.uniform(-H, H), random.uniform(3, 6), random.uniform(50, 120), random.uniform(0, 6.28)) for _ in range(26)]
def paillettes(im, t, a=120):
    d = ImageDraw.Draw(im, "RGBA")
    for x, y0, r, vit, ph in PAIL:
        y = (y0 + vit * t) % (H + 40) - 20; xx = x + 16 * math.sin(t * 1.2 + ph)
        d.ellipse((xx - r, y - r, xx + r, y + r), fill=(214, 178, 96, a))
def coller(im, c, cx, cy, s=1.):
    x = c if abs(s - 1) < 1e-3 else c.resize((max(1, int(c.width * s)), max(1, int(c.height * s))), Image.BILINEAR)
    P_ = 40; sh = Image.new("RGBA", (x.width + 2 * P_, x.height + 2 * P_), (0, 0, 0, 0))
    al = Image.new("L", sh.size, 0); al.paste(x.split()[3].point(lambda v: int(v * .5)), (P_, P_)); sh.putalpha(al)
    sh = sh.filter(ImageFilter.GaussianBlur(26)); im.paste(sh, (int(cx - x.width / 2) - P_, int(cy - x.height / 2) - P_ + 26), sh)
    im.paste(x, (int(cx - x.width / 2), int(cy - x.height / 2)), x)
def pastille(im, y, t, f, fond, encre, s=1.):
    b = bb(t, f); w, h = b[2] - b[0], b[3] - b[1]
    p = Image.new("RGBA", (w + 70, h + 44), (0, 0, 0, 0)); d = ImageDraw.Draw(p)
    d.rounded_rectangle((0, 0, p.width - 1, p.height - 1), p.height // 2, fill=fond + (255,)); d.text((35 - b[0], 22 - b[1]), t, font=f, fill=encre + (255,))
    if abs(s - 1) > 1e-3: p = p.resize((max(1, int(p.width * s)), max(1, int(p.height * s))), Image.BILINEAR)
    im.paste(p, (int((W - p.width) / 2), int(y - p.height / 2)), p)

def film():
    items = prepare(); n = len(items); total = D0 + (n - 1) * D + FIN
    def plan(im, k, v, dur):
        fo, c, a, b = items[k]; im.paste(fo, (0, 0)); paillettes(im, v + k)
        # zoom « coup de poing » à l'entrée puis lente poussée
        s = 1.12 - .12 * ease(v / .28) + .03 * v / dur
        coller(im, c, W / 2, 1060, s=s)
        d = ImageDraw.Draw(im, "RGBA")
        # barre de progression
        tt = (D0 + (k - 1) * D + v if k else v) / (D0 + (n - 1) * D)
        d.rounded_rectangle((60, 64, W - 60, 72), 4, fill=(255, 255, 255, 70)); d.rounded_rectangle((60, 64, 60 + (W - 120) * min(1, tt), 72), 4, fill=OR + (255,))
        if k == 0:
            # ACCROCHE : écrite tout de suite, mot à mot
            for i, (m, col) in enumerate(V["accroche"]):
                u = (v - .05 - .22 * i) / .25
                if u > 0: texte_ombre(im, 150 + 130 * i, m, PLAY(104), COUL[col], 255 * ease(u), s=.8 + .2 * back(u))
            u = (v - 1.3) / .3
            if u > 0: pastille(im, 1700, V["pastille0"], INTER(40, 600), CREME, ENCRE, s=.85 + .15 * back(u))
        else:
            u = v / .22
            texte_ombre(im, 200, a, PLAY(104), CREME, 255 * ease(u), s=.75 + .25 * back(u))
            u2 = (v - .25) / .25
            if u2 > 0: pastille(im, 1700, b, INTER(38, 600), CREME, ENCRE, s=.85 + .15 * back(u2))
        # petit rappel de saison en bas
        texte_ombre(im, 1800, V["saison"], INTER(32, 600), OR_CLAIR, 230)
        # flash blanc à chaque coupe
        if k > 0 and v < .1:
            fl = Image.new("RGBA", (W, H), (255, 255, 255, int(200 * (1 - v / .1)))); im.alpha_composite(fl)
    mos = []
    for _, c, _, _ in items:
        x = c.copy(); x.thumbnail((250, 250)); mos.append(x)
    def fin(im, t):
        im.paste(FOND + (255,), (0, 0, W, H)); paillettes(im, t, 150)
        for i, m in enumerate(mos):
            r, cc = divmod(i, 3); v = ease((t - .05 * i) / .35)
            if v > 0: coller(im, m, 230 + cc * 310, 330 + r * 300, s=.6 + .4 * v)
        u = (t - .5) / .3
        if u > 0: texte_ombre(im, 830, V["fin"][0][0], PLAY(92), COUL[V["fin"][0][1]], 255 * ease(u), s=.8 + .2 * back(u))
        u = (t - .7) / .3
        if u > 0: texte_ombre(im, 950, V["fin"][1][0], PLAY(92), COUL[V["fin"][1][1]], 255 * ease(u), s=.8 + .2 * back(u))
        u = (t - 1.0) / .35
        if u > 0: texte_ombre(im, 1130, V["fin2"], INTER(34, 500), CREME, 230 * ease(u))
        u = (t - 1.4) / .4
        if u > 0: pastille(im, 1400, "nivcreation.fr", PLAY(66), OR, ENCRE, s=(.85 + .15 * back(u)) * (1 + .03 * math.sin(t * 5)))
        u = (t - 1.8) / .4
        if u > 0: texte_ombre(im, 1560, "Gravé dans notre atelier, en France", INTER(36, 500), CREME, 230 * ease(u))
    def image(t):
        im = Image.new("RGBA", (W, H))
        if t < D0: plan(im, 0, t, D0)
        elif t < D0 + (n - 1) * D:
            k = 1 + int((t - D0) / D); plan(im, k, t - D0 - (k - 1) * D, D)
        else:
            fin(im, t - D0 - (n - 1) * D)
            if t - D0 - (n - 1) * D < .1: im.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(200 * (1 - (t - D0 - (n - 1) * D) / .1)))))
        return im.convert("RGB")
    return image, total

if __name__ == "__main__":
    image, total = film(); base = V["base"]
    if "--apercu" in sys.argv:
        ts = [x * .5 for x in range(int(total / .5) + 1)]; ims = [image(x).resize((216, 384)) for x in ts]; cols = 10
        pl = Image.new("RGB", (cols * 216, math.ceil(len(ims) / cols) * 384))
        for i, x in enumerate(ims): pl.paste(x, ((i % cols) * 216, (i // cols) * 384))
        pl.save(os.path.join(OUT, f"{base}-planche.jpg"), quality=82)
        for x in (.2, 1.0, 2.2, D0 + .9, total - .3): image(x).save(os.path.join(OUT, f"{base}-{x:04.1f}.jpg"), quality=85)
        print("apercu", f"{total:.1f} s"); sys.exit()
    out = os.path.join(OUT, f"{base}-1080x1920.mp4")
    p = subprocess.Popen([FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for f in range(int(total * FPS)): p.stdin.write(image(f / FPS).tobytes())
    p.stdin.close(); p.wait(); leger = os.path.join(OUT, f"{base}-720x1280.mp4")
    subprocess.run([FF, "-y", "-i", out, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "26", "-an", "-movflags", "+faststart", leger], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(out, leger, f"{total:.1f} s")
