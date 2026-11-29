#!/usr/bin/env python3
"""Images préparées pour la maquette « Créez votre gobelet » (29/11/2026) → <dossier> :
face-<couleur>.jpg (anse effacée : la moitié droite du corps recopiée en miroir), gauche-<couleur>.jpg (photo vierge, anse à
gauche), lettre-<A..Z>.png (alphabet fleuri découpé, encre = alpha) et lettres.json (hauteur de la bande où s'écrit le nom).
Usage : python3 -I tools/maquettes/gobelet-createur-assets.py <dossier>"""
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S = sys.argv[1]; os.makedirs(S, exist_ok=True)
for c in ["creme", "blanc", "marine", "rose"]:
    im = Image.open(f"{ROOT}/docs/maquettes/assets/gobelet/vierges/{c}.jpg").convert("RGB"); im.save(f"{S}/gauche-{c}.jpg", quality=88)
    a = np.asarray(im).copy(); r = a[330].astype(int); fond = r[700]
    xs = np.where(np.abs(r - fond).sum(1) > 18)[0]; xs = xs[xs > 260]
    cx = int(round((xs.min() + xs.max()) / 2))
    for x in range(120, cx):
        xm = 2 * cx - x; a[:, x] = a[:, xm] if xm < 720 else fond
    Image.fromarray(a).save(f"{S}/face-{c}.jpg", quality=88)
al = Image.open(f"{ROOT}/public/produits/alphabet-fleuri.jpg").convert("L")
B = {"A": (30, 25, 310, 305), "B": (320, 15, 415, 92), "C": (425, 15, 520, 92), "D": (530, 15, 623, 92), "E": (635, 15, 727, 92),
     "F": (320, 135, 415, 220), "G": (425, 135, 520, 220), "H": (530, 135, 623, 220), "I": (635, 135, 727, 220),
     "J": (320, 250, 415, 342), "K": (425, 250, 520, 342), "L": (530, 250, 623, 342), "M": (635, 250, 732, 342),
     "N": (30, 372, 125, 455), "O": (130, 355, 223, 455), "P": (233, 355, 327, 455), "Q": (333, 355, 425, 460), "R": (435, 355, 528, 455),
     "S": (535, 355, 630, 455), "T": (638, 355, 730, 455), "U": (30, 465, 125, 565), "V": (150, 465, 245, 565), "W": (260, 465, 375, 565),
     "X": (390, 465, 480, 565), "Y": (510, 465, 605, 565), "Z": (630, 465, 723, 565)}  # le « N » est le « Ñ » de la planche, sans tilde
meta = {}
for k, b in B.items():
    ink = np.clip((200 - np.asarray(al.crop(b)).astype(float)) / 140, 0, 1)
    ys, xs = np.where(ink > 0.3); ink = ink[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h = ink.shape[0]; lo, hi = int(h * .4), int(h * .85)
    meta[k] = round((lo + int(np.argmin(np.convolve(ink.mean(1)[lo:hi], np.ones(5) / 5, mode="same")))) / h, 3)
    m = Image.fromarray((ink * 255).astype("uint8")); rgba = Image.new("RGBA", m.size, (0, 0, 0, 0)); rgba.putalpha(m)
    rgba.save(f"{S}/lettre-{k}.png")
json.dump(meta, open(f"{S}/lettres.json", "w"))
print("ok", S)
