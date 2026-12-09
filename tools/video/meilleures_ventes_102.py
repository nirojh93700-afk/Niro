# -*- coding: utf-8 -*-
# VIDÉO « Nos meilleures ventes » — verticale 1080x1920, ~24 s, sans voix, musique synthétisée (aucun droit).
# Recette CLAUDE.md : plans de ~2,2 s, zoom doux, nom du produit à l'écran, pas de prix, pas de nombre de produits,
# carte d'intro « NiV CRÉATION », carte de fin « nivcreation.fr », couleurs or / crème / encre.
# Photos posées ENTIÈRES dans un cadre doré sur un fond flou de la même photo (jamais recadrées).
# Que des pièces DÉJÀ GRAVÉES (planche contact regardée le 09/12/2026) :
#  · tumbler : badge « EXEMPLE » effacé (videos_commun.sans_badge) ;
#  · bijoux ajoutés à la demande du gérant (09/12/2026), intercalés entre verres et cristaux : Collier Cœur recto-verso
#    (« T+S · 07.13.2010 »), Collier Cœur & 2 plaques (« Carolyne », « Marcelyne »), Collier Double Cœur (texte + date au
#    dos), Bracelet cordon à plaque (initiales gravées). Noms = champ name de products.js ;
#  · ÉCARTÉS : bracelet-homme-plaque-* et collier-double-coeur-1/4, collier-coeur-plaques-3/4 (vierges ou gravure
#    invisible), Collier 3 Cœurs (prénoms gravés trop petits à l'écran), Collier Plaque Acier (aucune photo gravée :
#    une gravure simulée est INTERDITE), le carnet (exclu des vidéos).
# Usage : python -I meilleures_ventes_102.py <dossier public> <dossier travail (photos préparées)> <polices> <sortie> <num> [--apercu]
import os, sys, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg

PUB, WORK, FD, OUT, NUM = sys.argv[1:6]
APERCU = "--apercu" in sys.argv
FF = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1080, 1920, 30
OR = (201, 162, 75); OR_CL = (232, 200, 120); CREME = (245, 236, 220); ENCRE = (26, 18, 6)
SEG, INTRO, OUTRO, FONDU = 2.2, 2.0, 2.6, 0.22

def font(n, s, w=None):
    f = ImageFont.truetype(os.path.join(FD, n), s)
    if w:
        try: f.set_variation_by_axes([w])
        except Exception: pass
    return f
PF = lambda s, w=700: font("PlayfairDisplay.ttf", s, w)
IN = lambda s, w=500: font("Inter.ttf", s, w)
SYM = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)  # glyphe ✦

PLANS = [
    (f"{PUB}/produits/cristal-v-couple.jpg", "Cristal Photo 3D — Vertical", "Votre photo, gravée au cœur du cristal"),
    (f"{PUB}/produits/collier-coeur-grave-1.jpg", "Collier Cœur à graver recto-verso", "Vos initiales et votre date, gravées"),
    (f"{PUB}/produits/verre_vin_exemple_dale.jpg", "Verre à vin gravé", "Votre initiale, gravée pour durer"),
    (f"{PUB}/produits/collier-coeur-plaques-1.jpg", "Collier Cœur & 2 plaques à graver", "Les prénoms de ceux qu'elle aime"),
    (f"{WORK}/tumbler-maries.jpg", "Verre tumbler en cristal gravé", "Vos prénoms et votre dessin"),
    (f"{PUB}/produits/collier-double-coeur-3.jpg", "Collier Double Cœur à graver", "Un mot doux, gravé au dos du cœur"),
    (f"{PUB}/produits/verre_a_whisky_exemple_face.jpg", "Verre à whisky gravé", "Sa photo, gravée dans le verre"),
    (f"{PUB}/produits/bracelet-cordon-plaque-4.jpg", "Bracelet cordon à plaque gravée", "Ses initiales, gravées sur la plaque"),
    (f"{PUB}/produits/cristal-h-famille.jpg", "Cristal Photo 3D — Horizontal", "Toute la famille, dans un bloc"),
]

def centre(d, y, t, f, fill):
    b = d.textbbox((0, 0), t, font=f); d.text(((W - (b[2] - b[0])) // 2 - b[0], y), t, font=f, fill=fill)

def ajuste(d, t, mk, s0, smin, mw):
    for s in range(s0, smin - 1, -2):
        f = mk(s)
        if d.textlength(t, font=f) <= mw: return f
    return mk(smin)

def halo(base, cx, cy, r, col, a):
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).ellipse((cx - r, cy - r, cx + r, cy + r), fill=int(255 * a))
    m = m.filter(ImageFilter.GaussianBlur(r * 0.45))
    base.paste(Image.new("RGB", (W, H), col), (0, 0), m)

# ---------- plans produits ----------
def fond(im):
    iw, ih = im.size; s = max(W / iw, H / ih) * 1.08
    bg = im.resize((int(iw * s) + 1, int(ih * s) + 1), Image.LANCZOS)
    bx, by = (bg.width - W) // 2, (bg.height - H) // 2
    bg = bg.crop((bx, by, bx + W, by + H)).filter(ImageFilter.GaussianBlur(34))
    return Image.blend(bg, Image.new("RGB", (W, H), ENCRE), 0.50)

def carte(im):
    """Photo entière dans un cadre doré double filet, coins arrondis."""
    iw, ih = im.size; s = min(900 / iw, 1060 / ih)
    ph = im.resize((int(iw * s), int(ih * s)), Image.LANCZOS)
    pad, r = 14, 26
    c = Image.new("RGBA", (ph.width + 2 * pad, ph.height + 2 * pad), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.rounded_rectangle((0, 0, c.width - 1, c.height - 1), r + pad, fill=OR + (255,))
    d.rounded_rectangle((5, 5, c.width - 6, c.height - 6), r + pad - 5, fill=ENCRE + (255,))
    d.rounded_rectangle((8, 8, c.width - 9, c.height - 9), r + pad - 8, fill=OR_CL + (255,))
    m = Image.new("L", ph.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, ph.width, ph.height), r, fill=255)
    c.paste(ph, (pad, pad), m)
    sh = Image.new("RGBA", (c.width + 120, c.height + 120), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((60, 75, c.width + 60, c.height + 75), r + pad, fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(26)); sh.alpha_composite(c, (60, 60))
    return sh

def textes(nom, sous):
    o = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = Image.new("L", (1, H), 0)
    for y in range(H):
        g.putpixel((0, y), int(225 * max(0, (y - 1260) / (H - 1260)) ** 1.1) if y > 1260 else int(170 * max(0, (300 - y) / 300) ** 1.4))
    o.paste(Image.new("RGBA", (W, H), ENCRE + (255,)), (0, 0), g.resize((W, H)))
    d = ImageDraw.Draw(o)
    # ruban du haut
    t = "✦   NOS MEILLEURES VENTES   ✦"; f = SYM(34)
    centre(d, 118, t, f, OR_CL)
    d.line([(W // 2 - 70, 176), (W // 2 + 70, 176)], fill=OR, width=2)
    # nom + accroche
    fn = ajuste(d, nom, lambda s: PF(s, 700), 74, 50, W - 110)
    centre(d, 1585, nom, fn, OR_CL)
    centre(d, 1690, sous, ajuste(d, sous, lambda s: IN(s, 450), 42, 32, W - 120), CREME)
    centre(d, 1800, "nivcreation.fr", IN(30, 600), OR)
    return o

PROD = []
for p, nom, sous in PLANS:
    im = Image.open(p).convert("RGB")
    PROD.append((fond(im), carte(im), textes(nom, sous)))

def plan(i, t):
    bg, c, ov = PROD[i]; x = t / SEG
    z = 1.0 + 0.06 * x  # zoom doux continu
    zb = 1.04 + 0.04 * x
    cw, ch = int(W / zb), int(H / zb)
    f = bg.crop(((W - cw) // 2, (H - ch) // 2, (W - cw) // 2 + cw, (H - ch) // 2 + ch)).resize((W, H), Image.BILINEAR).convert("RGBA")
    cc = c.resize((int(c.width * z * 0.985), int(c.height * z * 0.985)), Image.BILINEAR)
    # petite entrée : la carte monte de 30 px sur les 0,4 premières secondes
    e = 1 - (1 - min(1, t / 0.4)) ** 3
    f.alpha_composite(cc, ((W - cc.width) // 2, int(870 - cc.height / 2 + 30 * (1 - e))))
    f.alpha_composite(ov)
    return f.convert("RGB")

# ---------- cartes ----------
def carte_intro(t):
    im = Image.new("RGB", (W, H), ENCRE); halo(im, W // 2, 860, 520, (92, 70, 28), 0.85)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 12], fill=OR); d.rectangle([0, H - 12, W, H], fill=OR)
    a = min(1, t / 0.5)
    col = lambda c: tuple(int(ENCRE[k] + (c[k] - ENCRE[k]) * a) for k in range(3))
    centre(d, 640, "NiV CRÉATION", IN(40, 600), col(OR))
    d.line([(W // 2 - 90, 710), (W // 2 + 90, 710)], fill=col(OR), width=2)
    centre(d, 770, "Nos meilleures", PF(104, 700), col(OR_CL))
    centre(d, 900, "ventes", PF(104, 700), col(OR_CL))
    centre(d, 1080, "Vos préférés, gravés", IN(46, 450), col(CREME))
    centre(d, 1140, "dans notre atelier en France", IN(46, 450), col(CREME))
    centre(d, 1290, "✦", SYM(46), col(OR))
    return im

def carte_fin(t):
    im = Image.new("RGB", (W, H), ENCRE); halo(im, W // 2, 900, 520, (92, 70, 28), 0.85)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 12], fill=OR); d.rectangle([0, H - 12, W, H], fill=OR)
    centre(d, 640, "NiV CRÉATION", IN(40, 600), OR)
    centre(d, 760, "Le vôtre, gravé", PF(84, 700), CREME)
    centre(d, 870, "à votre façon", PF(84, 700), CREME)
    s = 1 + 0.03 * np.sin(t * 3.2)
    f = PF(int(92 * s), 700); centre(d, 1060, "nivcreation.fr", f, OR_CL)
    d.line([(W // 2 - 120, 1200), (W // 2 + 120, 1200)], fill=OR, width=2)
    centre(d, 1240, "Gravé à la commande en France", IN(40, 500), CREME)
    return im

# ---------- montage ----------
SEGS = [("intro", INTRO)] + [(i, SEG) for i in range(len(PLANS))] + [("fin", OUTRO)]
TOTAL = sum(d for _, d in SEGS)

def rendu(k, t):
    if k == "intro": return carte_intro(t)
    if k == "fin": return carte_fin(t)
    return plan(k, t)

def image(tg):
    acc = 0
    for j, (k, d) in enumerate(SEGS):
        if tg < acc + d or j == len(SEGS) - 1:
            t = tg - acc; fr = rendu(k, t)
            if j > 0 and t < FONDU:  # fondu enchaîné court depuis le plan précédent
                kp, dp = SEGS[j - 1]
                fr = Image.blend(rendu(kp, dp + t), fr, t / FONDU)
            return fr
        acc += d

# ---------- musique synthétisée (aucun droit) ----------
def musique(path, dur, sr=44100):
    n = int(dur * sr); tt = np.arange(n) / sr; y = np.zeros(n)
    bpm = 112; b = 60 / bpm
    def note(f, t0, d, amp, kind="pluck"):
        i0 = int(t0 * sr); i1 = min(n, i0 + int(d * sr))
        if i0 >= n: return
        x = np.arange(i1 - i0) / sr
        if kind == "pluck":
            s = (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x) + 0.12 * np.sin(6 * np.pi * f * x)) * np.exp(-x * 5.5)
        else:
            s = (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 1.003 * x)) * np.minimum(1, x / 0.25) * np.minimum(1, (d - x) / 0.3)
        y[i0:i1] += amp * s
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]  # la m · fa · do · sol
    arp = [0, 1, 2, 1, 2, 0, 2, 1]
    nb = int(dur / b) + 1
    for k in range(nb):
        t0 = k * b; bar = (k // 4) % 4; root, ch = prog[bar]
        if k % 4 == 0:
            for m in ch: note(hz(m), t0, 4 * b, 0.045, "pad")
            note(hz(root - 12), t0, 4 * b, 0.06, "pad")
        for h in range(2):
            m = ch[arp[(2 * k + h) % 8]] + 12
            note(hz(m), t0 + h * b / 2, b * 0.9, 0.07)
        # grosse caisse sur chaque temps, charleston sur les contretemps
        i0 = int(t0 * sr); L = int(0.25 * sr); x = np.arange(L) / sr
        kick = np.sin(2 * np.pi * (55 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 14) * 0.32
        if i0 < n: y[i0:i0 + L] += kick[:max(0, min(L, n - i0))]
        i1 = int((t0 + b / 2) * sr); L2 = int(0.05 * sr)
        if i1 + L2 < n: y[i1:i1 + L2] += np.random.RandomState(k).randn(L2) * np.exp(-np.arange(L2) / sr * 90) * 0.05
    fade = np.minimum(1, tt / 0.6) * np.minimum(1, (dur - tt) / 1.6)
    y = np.clip(y * fade / max(1e-6, np.abs(y).max()) * 0.8, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y * 32767).astype(np.int16).tobytes())

if APERCU:
    ts = [0.9] + [INTRO + SEG * i + 1.2 for i in range(len(PLANS))] + [TOTAL - 0.8]
    for k, t in enumerate(ts):
        image(t).resize((540, 960)).save(os.path.join(OUT, f"apercu-{k}.jpg"), quality=85)
    sys.exit()

os.makedirs(OUT, exist_ok=True)
nom = f"{NUM}-meilleures-ventes"
son = os.path.join(OUT, "musique.wav"); musique(son, TOTAL)
out = os.path.join(OUT, f"{nom}-1080x1920.mp4"); leger = os.path.join(OUT, f"{nom}-720x1280.mp4")
p = subprocess.Popen([FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                      "-i", son, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium",
                      "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for fi in range(int(round(TOTAL * FPS))):
    p.stdin.write(image(fi / FPS).tobytes())
p.stdin.close(); p.wait()
subprocess.run([FF, "-y", "-loglevel", "error", "-i", out, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "26",
                "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", leger], check=True)
print(out, leger, round(TOTAL, 2))
