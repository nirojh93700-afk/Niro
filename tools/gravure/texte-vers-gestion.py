#!/usr/bin/env python3
"""Texte à graver → tracés vectoriels (lettres en contours, plus besoin de la police) au format de
/api/admin/fichiers-gravure (M/L/Z absolus). 04/12/2026, commande 12S1VBFS : « il manque des polices ».
Usage : texte-vers-gestion.py "Corinne 1969" <police.ttf> <graisse|0> <largeur_mm> <sortie.json> [ref]
"""
import sys, json, io
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen

texte, police, graisse, largeur, sortie = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
ref = sys.argv[6] if len(sys.argv) > 6 else None
f = TTFont(police)
if graisse and 'fvar' in f:
    from fontTools.varLib.instancer import instantiateVariableFont
    f = instantiateVariableFont(f, {"wght": graisse})
gs = f.getGlyphSet(); cmap = f.getBestCmap(); hmtx = f['hmtx']
kern = {}
PAS = 12  # segments par courbe

class Plat(BasePen):
    def __init__(s, gs, dx): super().__init__(gs); s.dx = dx; s.d = []; s.p = None
    def _pt(s, x, y): return (x + s.dx, -y)
    def _moveTo(s, p): s.p = p; s.d.append(("M", s._pt(*p)))
    def _lineTo(s, p): s.p = p; s.d.append(("L", s._pt(*p)))
    def _curveToOne(s, a, b, c):
        x0, y0 = s.p
        for i in range(1, PAS + 1):
            t = i / PAS; u = 1 - t
            x = u**3*x0 + 3*u*u*t*a[0] + 3*u*t*t*b[0] + t**3*c[0]
            y = u**3*y0 + 3*u*u*t*a[1] + 3*u*t*t*b[1] + t**3*c[1]
            s.d.append(("L", s._pt(x, y)))
        s.p = c
    def _qCurveToOne(s, a, b):
        x0, y0 = s.p
        for i in range(1, PAS + 1):
            t = i / PAS; u = 1 - t
            s.d.append(("L", s._pt(u*u*x0 + 2*u*t*a[0] + t*t*b[0], u*u*y0 + 2*u*t*a[1] + t*t*b[1])))
        s.p = b
    def _closePath(s): s.d.append(("Z", None))
    _endPath = _closePath

cmds = []; x = 0
for ch in texte:
    g = cmap.get(ord(ch))
    if g is None: raise SystemExit(f"Caractère absent de la police : {ch!r}")
    p = Plat(gs, x); gs[g].draw(p); cmds += p.d; x += hmtx[g][0]
# Contours qui se chevauchent (police variable) fusionnés : sinon un trait non gravé apparaît dans « e », « 9 »…
import pathops
P = pathops.Path(); P.fillType = pathops.FillType.WINDING
for c, q in cmds:
    if c == "M": P.moveTo(*q)
    elif c == "L": P.lineTo(*q)
    else: P.close()
P.simplify(fix_winding=True)
cmds = []
for verbe, pts_ in P:
    if verbe == pathops.PathVerb.MOVE: cmds.append(("M", pts_[0]))
    elif verbe == pathops.PathVerb.LINE: cmds.append(("L", pts_[0]))
    elif verbe == pathops.PathVerb.CLOSE: cmds.append(("Z", None))
    else: raise SystemExit(f"segment inattendu {verbe}")
pts = [c[1] for c in cmds if c[1]]
minx = min(p[0] for p in pts); maxx = max(p[0] for p in pts); miny = min(p[1] for p in pts); maxy = max(p[1] for p in pts)
m = (maxx - minx) * 0.02
w, h = maxx - minx + 2*m, maxy - miny + 2*m
d = "".join(f"{c}{(q[0]-minx+m):.1f} {(q[1]-miny+m):.1f}" if q else "Z" for c, q in cmds)
out = {"action": "valider", "largeurMm": largeur, "cadre": {"w": round(w, 1), "h": round(h, 1)}, "paths": [d]}
if ref: out["ref"] = ref
json.dump(out, open(sortie, "w"))
print(f"{texte!r} : {largeur} mm × {largeur*h/w:.1f} mm, {len(d)} caractères")
