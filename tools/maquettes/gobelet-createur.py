#!/usr/bin/env python3
"""Maquette « Créez votre gobelet » (29/11/2026, gérant : « une maquette pour le gobelet comme la création qu'on a fait pour
les autres trucs … analyse bien la page, les couleurs … je te laisse décider, tu peux tout faire »).
Le créateur REMPLACE le parcours guidé de la fiche du gobelet : un grand gobelet en direct (face / côté gauche / côté droit,
vraies photos vierges), la gravure dorée ou irisée selon la couleur, les mêmes éléments qu'aujourd'hui (74 dessins, cadres +
nom, lettres fleuries + nom, texte, photo), posés et agrandis au doigt avec un aimant haut / milieu / bas, le prix en direct
(1er compris, +3 €, photo en plus +6 €), et à l'ajout au panier l'image de chaque côté, comme l'atelier la recevra.
Rien n'est touché dans le site.

Usage : python3 tools/maquettes/gobelet-createur.py <capture.html> <dossier assets> <sortie.html>
  capture.html = `curl localhost:<port>/produit/gobelet-isotherme-40oz` d'un `next start` (après `npm run build`)
  dossier assets = face-<couleur>.jpg, gauche-<couleur>.jpg, lettre-<A..Z>.png, lettres.json (préparés à part)."""
import base64, io, json, os, sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coquille_site import coquille, LOGO_JS  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CAPTURE, ASSETS, SORTIE = sys.argv[1], sys.argv[2], sys.argv[3]


def b64(path, mime=None):
    ext = path.rsplit(".", 1)[-1].lower()
    mime = mime or {"png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "woff2": "font/woff2"}[ext]
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()


def jpg(path, w=720, q=84):
    im = Image.open(path).convert("RGB")
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=q, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


def petit_png(path, h=260):
    im = Image.open(path).convert("RGBA")
    if im.height > h:
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


COULEURS = [("creme", "Crème", "or"), ("blanc", "Blanc", "irise"), ("marine", "Bleu marine", "irise"), ("rose", "Rose", "or")]
DATA = {"vues": {}, "dessins": {}, "cadres": {}, "lettres": {}, "lettresBande": json.load(open(os.path.join(ASSETS, "lettres.json")))}
for c, _, _ in COULEURS:
    DATA["vues"][c] = {"face": jpg(os.path.join(ASSETS, f"face-{c}.jpg")), "cote": jpg(os.path.join(ASSETS, f"gauche-{c}.jpg"))}
for n in range(1, 75):
    DATA["dessins"][n] = petit_png(os.path.join(ROOT, "public/produits/gobelet/dessins", f"{n:02d}.webp"))
CADRES = [88, 89, 90, 91, 92, 93, 94, 96, 98, 100, 101, 102]
for n in CADRES:
    DATA["cadres"][n] = petit_png(os.path.join(ROOT, "docs/maquettes/assets/marque-pages/dessins", f"{n:03d}.png"), 220)
for L in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
    DATA["lettres"][L] = petit_png(os.path.join(ASSETS, f"lettre-{L}.png"), 260)
EXEMPLE_PHOTO = jpg(os.path.join(ROOT, "docs/maquettes/assets/marque-pages/exemples/portraits/enfant-chien.jpg"), 420)
DATA["photoExemple"] = EXEMPLE_PHOTO

FAMILLES = [("1–10", "Fleurs & papillons", 1, 10), ("11–27", "Roses", 11, 27), ("28–36", "Volutes & arabesques", 28, 36),
            ("37–45", "Cœurs & tiges fleuries", 37, 45), ("46–51", "Fées & clé de sol", 46, 51), ("52–55", "Fée & coins fleuris", 52, 55),
            ("56–58", "Cœurs de couple", 56, 58), ("59–64", "Cœur prénom, plumes, colibri", 59, 64), ("65–70", "Animaux & oiseaux", 65, 70),
            ("71–74", "Colibri, fée, musique", 71, 74)]
POLICES = [("great-vibes", "Great Vibes", "Great Vibes"), ("allura", "Allura", "Allura"), ("pacifico", "Pacifico", "Pacifico"),
           ("playfair", "Playfair", "Playfair Display"), ("cinzel", "Cinzel", "Cinzel"), ("cinzel-deco", "Cinzel Decorative", "Cinzel Decorative"),
           ("montserrat", "Montserrat", "Montserrat"), ("inter", "Inter", "Inter")]
FONTES = {"Playfair Display": ["playfair-display-ef05b3.woff2"], "Inter": ["inter-260c81.woff2"], "Cinzel": ["cinzel-e7ed1a.woff2"],
          "Cinzel Decorative": ["cinzel-decorative-281359.woff2"], "Montserrat": ["montserrat-311d35.woff2"],
          "Great Vibes": ["great-vibes-51c0e8.woff2"], "Allura": ["allura-9ff526.woff2"], "Pacifico": ["pacifico-d150e6.woff2"]}
font_css = "".join(
    f"@font-face{{font-family:'Gcr {fam}';src:url({b64(os.path.join(ROOT, 'public/createurs/polices', f))}) format('woff2');font-display:block}}"
    for fam, fs in FONTES.items() for f in fs)

sh = coquille(CAPTURE)

CSS = r"""
.gcr{--or:#b8923c;--or-f:#8a6a22}
.gcr .gcr-layout{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:36px;align-items:start;padding:8px 0 40px}
@media (max-width:860px){.gcr .gcr-layout{grid-template-columns:minmax(0,1fr);gap:18px}}
.gcr .gcr-stage{position:relative;background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:var(--shadow)}
.gcr canvas{display:block;width:100%;height:auto;touch-action:none;cursor:default}
.gcr .gcr-vues{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:10px 10px 12px;border-top:1px solid var(--line);background:var(--paper,#fffdf9)}
.gcr .gcr-vue{display:flex;align-items:center;gap:6px;border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:.82rem;font-weight:600;color:var(--ink);cursor:pointer}
.gcr .gcr-vue svg{width:20px;height:24px}
.gcr .gcr-vue.on{border-color:var(--gold);background:#fbf3df;color:#5a4318}
.gcr .gcr-vue .nb{min-width:18px;height:18px;border-radius:9px;background:var(--gold);color:#fff;font-size:.68rem;display:inline-flex;align-items:center;justify-content:center;padding:0 5px}
.gcr .gcr-tag{position:absolute;left:12px;top:12px;background:rgba(255,253,249,.92);border:1px solid var(--line);border-radius:999px;padding:4px 11px;font-size:.74rem;font-weight:700;color:#5a4318}
.gcr .gcr-aide{position:absolute;right:12px;top:12px;background:rgba(43,38,32,.78);color:#fff;border-radius:10px;padding:6px 10px;font-size:.74rem;max-width:190px;line-height:1.3}
.gcr .gcr-couleurs{display:flex;gap:10px;margin:14px 0 4px;flex-wrap:wrap}
.gcr .gcr-coul{border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:5px;width:74px;text-align:center;font:inherit;font-size:.72rem;color:var(--ink-soft);cursor:pointer}
.gcr .gcr-coul img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block;margin-bottom:3px}
.gcr .gcr-coul.on{border-color:var(--gold);box-shadow:0 0 0 2px rgba(201,161,78,.25);color:var(--ink);font-weight:700}
.gcr .gcr-mq{background:#fdf6e8;border:1px dashed #d9bf7f;border-radius:12px;padding:10px 12px;margin:12px 0 0;font-size:.82rem;color:#5a4a1d;line-height:1.45}
.gcr h1.gcr-titre{font-family:var(--font-display);font-size:clamp(1.5rem,3.2vw,2.05rem);line-height:1.15;margin:4px 0 8px;text-wrap:balance}
.gcr .gcr-prix{font-size:1.45rem;font-weight:700;margin:6px 0 14px}
.gcr .gcr-carte{background:var(--paper,#fffdf9);border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:14px}
.gcr .gcr-carte h2{font-family:var(--font-display);font-size:1.15rem;margin:0 0 4px}
.gcr .gcr-carte p.sous{margin:0 0 12px;color:var(--ink-soft);font-size:.86rem;line-height:1.45}
.gcr .gcr-etape{display:flex;align-items:center;gap:8px;font-weight:700;font-size:.92rem;margin:14px 0 8px}
.gcr .gcr-etape b{width:24px;height:24px;border-radius:50%;background:var(--gold);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:.78rem}
.gcr .gcr-modeles{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.gcr .gcr-modele{flex:0 0 auto;width:96px;border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:5px;font:inherit;font-size:.72rem;cursor:pointer;color:var(--ink)}
.gcr .gcr-modele img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block;margin-bottom:3px}
.gcr .gcr-ajouts{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
@media (max-width:520px){.gcr .gcr-ajouts{grid-template-columns:repeat(3,minmax(0,1fr))}}
.gcr .gcr-aj{border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:8px 4px;font:inherit;font-size:.74rem;font-weight:600;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;line-height:1.2}
.gcr .gcr-aj .ic{width:38px;height:38px;border-radius:10px;background:#fbf3df;display:flex;align-items:center;justify-content:center;font-family:'Gcr Great Vibes',cursive;font-size:1.4rem;color:#8a6a22;overflow:hidden}
.gcr .gcr-aj .ic img{width:32px;height:32px;object-fit:contain}
.gcr .gcr-aj.on{border-color:var(--gold);background:#fbf3df}
.gcr .gcr-panneau{border:1px solid var(--line);border-radius:12px;background:#fff;padding:12px;margin-top:10px}
.gcr .gcr-panneau[hidden]{display:none}
.gcr .gcr-fam{font-size:.74rem;font-weight:700;color:#5a4318;text-transform:uppercase;letter-spacing:.04em;margin:10px 0 6px}
.gcr .gcr-grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}
.gcr .gcr-motif{position:relative;border:1px solid var(--line);border-radius:10px;background:#fff;aspect-ratio:1;padding:6px;cursor:pointer}
.gcr .gcr-motif img{width:100%;height:100%;object-fit:contain}
.gcr .gcr-motif span{position:absolute;top:3px;left:4px;font-size:.62rem;font-weight:700;color:#8a6a22}
.gcr .gcr-motif:hover{border-color:var(--gold)}
.gcr .gcr-dessins{max-height:300px;overflow:auto;padding-right:4px}
.gcr .gcr-champ{display:flex;flex-direction:column;gap:4px;margin:8px 0;font-size:.8rem;font-weight:600;color:var(--ink-soft)}
.gcr .gcr-champ input,.gcr .gcr-champ select{font:inherit;font-size:.95rem;padding:9px 11px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink)}
.gcr .gcr-polices{display:flex;gap:6px;flex-wrap:wrap}
.gcr .gcr-pol{border:1.5px solid var(--line);background:#fff;border-radius:10px;padding:6px 10px;font-size:1.05rem;cursor:pointer;color:var(--ink)}
.gcr .gcr-pol.on{border-color:var(--gold);background:#fbf3df}
.gcr .gcr-az{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:5px}
.gcr .gcr-az button{aspect-ratio:1;border:1px solid var(--line);border-radius:8px;background:#fff;cursor:pointer;padding:3px}
.gcr .gcr-az button img{width:100%;height:100%;object-fit:contain}
.gcr .gcr-az button.on{border-color:var(--gold);box-shadow:0 0 0 2px rgba(201,161,78,.25)}
.gcr .gcr-ok{margin-top:10px;width:100%}
.gcr .gcr-idees{margin:14px 0 4px;border:1px solid var(--line);border-radius:12px;background:#fff;padding:10px 12px}
.gcr .gcr-idees summary{cursor:pointer;font-weight:700;font-size:.88rem;color:#5a4318}
.gcr .gcr-idees summary span{font-weight:500;color:var(--ink-soft);font-size:.78rem}
.gcr .gcr-idees[open] summary{margin-bottom:10px}
.gcr .gcr-edit{flex:1 1 100%;display:flex;flex-direction:column;gap:6px}
.gcr .gcr-edit:empty{display:none}
.gcr .gcr-edit .gcr-champ{margin:0}
.gcr .gcr-edit .ttl{font-size:.8rem;font-weight:700;color:#5a4318}
.gcr .gcr-edit .gcr-polices .gcr-pol{font-size:.95rem;padding:5px 9px}
.gcr .gcr-chg{align-self:flex-start;font:inherit;font-size:.8rem;font-weight:700;border:1.5px solid var(--gold);background:#fffaf0;color:#5a4318;border-radius:999px;padding:6px 12px;cursor:pointer}
.gcr .gcr-vierge{display:block;margin:12px 0 0 auto;font:inherit;font-size:.8rem;font-weight:600;border:1px solid var(--line);background:#fff;color:var(--ink-soft);border-radius:999px;padding:6px 12px;cursor:pointer}
.gcr .gcr-vierge.sur{border-color:#e3a99c;color:#a3341f;background:#fff5f2}
.gcr .gcr-autre{display:block;width:100%;margin:8px 0 2px;font:inherit;font-size:.82rem;font-weight:600;border:1.5px dashed var(--gold);background:#fffaf0;color:#5a4318;border-radius:10px;padding:8px 10px;cursor:pointer}
.gcr .gcr-liste{display:flex;flex-direction:column;gap:6px}
.gcr .gcr-el{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:6px 8px;cursor:pointer}
.gcr .gcr-el.on{border-color:var(--gold);background:#fffaf0}
.gcr .gcr-el .mini{width:44px;height:44px;border-radius:8px;background:#fbf3df;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:'Gcr Great Vibes',cursive;color:#8a6a22;font-size:1.1rem}
.gcr .gcr-el .mini img{max-width:38px;max-height:38px}
.gcr .gcr-el .t{font-size:.84rem;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gcr .gcr-el .o{font-size:.74rem;color:var(--ink-soft)}
.gcr .gcr-el .p{font-size:.78rem;font-weight:700;color:#5a4318;text-align:right}
.gcr .gcr-el .p.c{color:#2f7a3b}
.gcr .gcr-outils{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px;padding:10px;border-radius:12px;background:#fbf7ee;border:1px solid var(--line)}
.gcr .gcr-outils[hidden]{display:none}
.gcr .gcr-outils button{font:inherit;font-size:.78rem;font-weight:600;border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 10px;cursor:pointer;color:var(--ink)}
.gcr .gcr-outils button.on{border-color:var(--gold);background:#fbf3df}
.gcr .gcr-outils .sup{color:#a3341f;border-color:#efc6bd}
.gcr .gcr-outils label{display:flex;align-items:center;gap:6px;font-size:.78rem;font-weight:600;color:var(--ink-soft);flex:1 1 180px}
.gcr .gcr-outils input[type=range]{flex:1;accent-color:var(--gold)}
.gcr .gcr-vide{font-size:.84rem;color:var(--ink-soft);background:#fff;border:1px dashed var(--line);border-radius:12px;padding:12px;text-align:center}
.gcr .gcr-total{display:flex;justify-content:space-between;align-items:baseline;font-weight:700;font-size:1.05rem;padding:12px 2px 4px;border-top:1px solid var(--line);margin-top:12px}
.gcr .gcr-total small{display:block;font-weight:500;font-size:.76rem;color:var(--ink-soft)}
.gcr .gcr-total .v{font-size:1.4rem;color:#5a4318;white-space:nowrap}
.gcr .gcr-panier{width:100%;margin-top:10px;font-size:1rem}
.gcr .gcr-note{font-size:.8rem;color:var(--ink-soft);margin:8px 0 0;line-height:1.45}
.gcr-fond{position:fixed;inset:0;background:rgba(43,38,32,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:1000}
.gcr-fond[hidden]{display:none}
.gcr-modal{background:var(--paper,#fffdf9);border-radius:18px;max-width:880px;width:100%;max-height:92vh;overflow:auto;padding:18px}
.gcr-modal h3{font-family:var(--font-display);margin:0 0 4px;font-size:1.25rem}
.gcr-modal p{margin:0 0 12px;color:var(--ink-soft);font-size:.88rem}
.gcr-modal .imgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.gcr-modal figure{margin:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}
.gcr-modal figure img{width:100%;display:block}
.gcr-modal figcaption{font-size:.78rem;font-weight:700;padding:6px 8px;color:#5a4318}
.gcr-modal ol{font-size:.86rem;padding-left:20px;margin:12px 0}
.gcr-encadre{outline:2px dashed #d39b2a;outline-offset:6px;border-radius:14px;position:relative}
.gcr-pastille{position:absolute;top:-14px;left:-12px;background:#d39b2a;color:#fff;font-weight:700;font-size:.72rem;border-radius:999px;padding:3px 9px;z-index:2}
/* Ordinateur : la colonne du gobelet reste collée sous l'en-tête pendant qu'on descend. */
.gcr .gcr-left{position:sticky;top:calc(var(--gcr-top,0px) + 12px)}
.gcr canvas{max-height:max(300px,calc(100vh - var(--gcr-top,0px) - 270px));width:auto;max-width:100%;margin:0 auto}
.gcr .gcr-vues{flex-wrap:nowrap;gap:5px;padding:8px}
.gcr .gcr-vue{padding:5px 10px;font-size:.78rem}
.gcr .gcr-couleurs{margin:10px 0 0}
.gcr .gcr-coul{width:62px;font-size:.68rem;padding:4px}
/* Téléphone : comme le support de téléphone, le gobelet reste collé en haut de l'écran pendant qu'on choisit. */
@media (max-width:860px){
.gcr .gcr-layout{display:block}
.gcr .gcr-left{display:contents}
.gcr .gcr-stage{position:sticky;top:var(--gcr-top,0px);z-index:20;margin:0 -16px;border-radius:0 0 18px 18px;border-left:0;border-right:0;box-shadow:0 8px 18px rgba(43,38,32,.14)}
.gcr canvas{max-height:36vh}
.gcr .gcr-vues{padding:6px 6px 8px;gap:4px;flex-wrap:nowrap}
.gcr .gcr-vue{padding:5px 8px;font-size:.74rem;gap:4px}
.gcr .gcr-vue .lg{display:none}
.gcr .gcr-vue svg{width:13px;height:17px}
.gcr .gcr-aide{display:none}
.gcr .gcr-tag{font-size:.66rem;padding:3px 8px;top:8px;left:8px}
.gcr .gcr-stage .gcr-pastille{display:none}
.gcr .gcr-layout>div:last-child{margin-top:16px}
}
"""

def svg_gob(cote):
    anse = {"gauche": "M20 25h-6a4 4 0 0 0-4 4v19a4 4 0 0 0 4 4h7.5", "droite": "M44 25h6a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4h-7.5"}.get(cote)
    a = f'<path d="{anse}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' if anse else ""
    return (f'<svg viewBox="0 0 64 76" aria-hidden="true">{a}<rect x="21" y="12" width="22" height="56" rx="4" fill="none" stroke="currentColor" stroke-width="3"/>'
            f'<rect x="19" y="8" width="26" height="6" rx="2" fill="currentColor"/><rect x="24" y="26" width="16" height="22" rx="2" fill="#c9a14e"/></svg>')


fam_html = "".join(
    f'<div class="gcr-fam">{lab} · n° {nums}</div><div class="gcr-grille">' +
    "".join(f'<button type="button" class="gcr-motif" data-dessin="{n}"><span>{n}</span><img alt="Dessin {n}" src="{DATA["dessins"][n]}"></button>' for n in range(a, b + 1)) +
    "</div>" for nums, lab, a, b in FAMILLES)
cadres_html = "".join(f'<button type="button" class="gcr-motif" data-cadre="{n}"><span>{n}</span><img alt="Cadre {n}" src="{DATA["cadres"][n]}"></button>' for n in CADRES)
az_html = "".join(f'<button type="button" data-lettre="{L}" aria-label="Lettre {L}"><img alt="" src="{DATA["lettres"][L]}"></button>' for L in "ABCDEFGHIJKLMNOPQRSTUVWXYZ")
pol_html = lambda grp: "".join(f'<button type="button" class="gcr-pol{" on" if k == "great-vibes" else ""}" data-grp="{grp}" data-police="{k}" style="font-family:\'Gcr {fam}\'">{lab}</button>' for k, lab, fam in POLICES)
couleurs_html = "".join(f'<button type="button" class="gcr-coul{" on" if c == "creme" else ""}" data-coul="{c}"><img alt="" src="{DATA["vues"][c]["face"]}">{lab}</button>' for c, lab, _ in COULEURS)

MAIN = f"""
<main class="gcr"><div class="container">
<nav class="breadcrumb" style="font-size:.82rem;color:var(--ink-soft);padding:14px 0 6px"><a href="#">Accueil</a> › <a href="#">Boutique</a> › <a href="#">Verres &amp; Carafes &amp; Gobelets</a></nav>
<div class="gcr-layout">
  <div class="gcr-left">
    <div class="gcr-stage gcr-encadre"><span class="gcr-pastille">NOUVEAU · le gobelet en direct</span>
      <span class="gcr-tag" id="tag">Face · gravure dorée</span>
      <span class="gcr-aide" id="aide">Touchez un élément pour le déplacer ; tirez le rond doré pour l'agrandir.</span>
      <canvas id="cv" width="720" height="720" aria-label="Votre gobelet gravé"></canvas>
      <div class="gcr-vues">
        <button type="button" class="gcr-vue on" data-vue="face">{svg_gob("face")}Face <span class="nb" data-nb="face">0</span></button>
        <button type="button" class="gcr-vue" data-vue="gauche">{svg_gob("gauche")}<span class="lg">Côté </span>gauche <span class="nb" data-nb="gauche">0</span></button>
        <button type="button" class="gcr-vue" data-vue="droite">{svg_gob("droite")}<span class="lg">Côté </span>droit <span class="nb" data-nb="droite">0</span></button>
        <button type="button" class="gcr-vue" data-vue="tourner">⟳ <span class="lg">Faire </span>tourner</button>
      </div>
    </div>
    <div style="font-size:.86rem;margin-top:12px">Couleur : <b id="coul-nom">Crème</b> — gravure <b id="coul-grav">dorée</b></div>
    <div class="gcr-couleurs">{couleurs_html}</div>
  </div>

  <div>
    <div style="font-size:.8rem;color:var(--ink-soft)">Boutique / Verres &amp; Carafes &amp; Gobelets</div>
    <div class="gcr-encadre" style="padding:4px 6px;margin-top:14px"><span class="gcr-pastille">titre et accroche : « chaud et froid »</span>
    <h1 class="gcr-titre">Gobelet isotherme gravé 40 oz, chaud et froid : prénom, dessin ou photo</h1>
    <p style="margin:0;color:var(--ink-soft);font-size:.95rem;line-height:1.5">Grand gobelet isotherme 40 oz (1,1 L) avec anse et paille, qui garde vos boissons chaudes ou froides pendant des heures — gravé à votre prénom, à votre dessin ou à votre photo. Édition limitée.</p></div>
    <div class="gcr-prix">47,90 €</div>

    <div class="gcr-carte gcr-encadre"><span class="gcr-pastille">remplace « Personnalisez votre gobelet »</span>
      <h2>Créez votre gobelet</h2>
      <p class="sous">Composez-le vous-même et voyez-le gravé tout de suite. Chaque chose gravée compte : le 1er élément est compris, chaque élément en plus +3 € (un dessin, un cadre, le nom dans le cadre, une lettre fleurie, le nom dans la lettre, un texte, un texte tout autour), une photo en plus +6 €.</p>

      <div class="gcr-etape"><b>1</b> Composez votre gobelet : ajoutez sur le côté affiché</div>
      <div class="gcr-ajouts">
        <button type="button" class="gcr-aj" data-aj="dessin"><span class="ic"><img alt="" src="{DATA['dessins'][48]}"></span>Un dessin</button>
        <button type="button" class="gcr-aj" data-aj="cadre"><span class="ic"><img alt="" src="{DATA['cadres'][89]}"></span>Cadre + nom</button>
        <button type="button" class="gcr-aj" data-aj="lettre"><span class="ic"><img alt="" src="{DATA['lettres']['A']}"></span>Lettre fleurie</button>
        <button type="button" class="gcr-aj" data-aj="texte"><span class="ic">Aa</span>Mon texte</button>
        <button type="button" class="gcr-aj" data-aj="photo"><span class="ic">📷</span>Ma photo</button>
        <button type="button" class="gcr-aj" data-aj="tour"><span class="ic" style="font-family:Inter,sans-serif;font-size:1.3rem">⟳</span>Tout autour</button>
      </div>

      <div class="gcr-panneau" data-pan="dessin" hidden><div style="font-size:.84rem;font-weight:600">Touchez un dessin pour l'essayer sur le gobelet ; touchez-en un autre pour le changer.</div>
        <button type="button" class="gcr-autre" data-autre>＋ Garder ce dessin et en ajouter un autre</button><div class="gcr-dessins">{fam_html}</div></div>
      <div class="gcr-panneau" data-pan="cadre" hidden>
        <label class="gcr-champ">Le nom dans le cadre<input id="cadre-nom" maxlength="20" value="Jessica"></label>
        <div class="gcr-polices">{pol_html("cadre")}</div>
        <div class="gcr-fam">Choisissez le cadre (touchez-en un autre pour le changer)</div>
        <button type="button" class="gcr-autre" data-autre>＋ Garder ce cadre et en ajouter un autre</button><div class="gcr-grille">{cadres_html}</div>
        <p class="gcr-note">Maquette : les cadres n° 75 à 87 et 95 sont encore à découper un par un dans leurs planches.</p>
      </div>
      <div class="gcr-panneau" data-pan="lettre" hidden>
        <label class="gcr-champ">Le nom dans la lettre<input id="lettre-nom" maxlength="16" value="Camille"></label>
        <div class="gcr-polices">{pol_html("lettre")}</div>
        <div class="gcr-fam">Touchez l'initiale (touchez-en une autre pour la changer)</div>
        <button type="button" class="gcr-autre" data-autre>＋ Garder cette lettre et en ajouter une autre</button><div class="gcr-az">{az_html}</div>
      </div>
      <div class="gcr-panneau" data-pan="texte" hidden>
        <label class="gcr-champ">Votre texte<input id="texte-val" maxlength="30" value="Super Maman"></label>
        <div class="gcr-polices">{pol_html("texte")}</div>
        <button type="button" class="btn btn-gold gcr-ok" id="texte-ok">Poser ce texte sur le gobelet</button>
      </div>
      <div class="gcr-panneau" data-pan="tour" hidden>
        <label class="gcr-champ">Le texte qui fait le tour du gobelet<input id="tour-val" maxlength="40" value="Joyeux anniversaire Camille ✦ 12.06.2026"></label>
        <div class="gcr-polices">{pol_html("tour")}</div>
        <button type="button" class="btn btn-gold gcr-ok" id="tour-ok">Graver ce texte tout autour</button>
        <p class="gcr-note">Il se lit en tournant le gobelet : en haut ou en bas, sur la face et les deux côtés. Il compte comme un élément.</p>
      </div>
      <div class="gcr-panneau" data-pan="photo" hidden>
        <label class="gcr-champ">Votre photo ou votre logo<input type="file" id="photo-f" accept="image/*"></label>
        <button type="button" class="btn gcr-ok" id="photo-ex" style="border:1px solid var(--line);background:#fff">Essayer avec une photo d'exemple</button>
        <p class="gcr-note">La photo est transformée en gravure (petits points), comme sur le vrai gobelet. Plusieurs photos ou logos ? Nous préparons la mise en page et vous envoyons un aperçu à valider avant la gravure.</p>
      </div>

      <details class="gcr-idees"><summary>Besoin d'idées ? Partir d'un exemple <span>(tout reste modifiable)</span></summary>
        <div class="gcr-modeles" id="modeles"></div>
        <p class="gcr-note">Un exemple n'est qu'un point de départ : touchez ensuite chaque élément pour changer le prénom, le dessin, l'écriture, la place… ou supprimez-le.</p>
      </details>

      <div class="gcr-etape"><b>2</b> Vos éléments <span style="font-weight:500;color:var(--ink-soft);font-size:.8rem">— touchez-en un pour le modifier</span></div>
      <div class="gcr-liste" id="liste"></div>
      <div class="gcr-outils" id="outils" hidden>
        <div class="gcr-edit" id="edit"></div>
        <label>Taille <input type="range" id="taille" min="20" max="320"></label>
        <button type="button" data-o="haut">En haut</button><button type="button" data-o="milieu">Au milieu</button><button type="button" data-o="bas">En bas</button>
        <button type="button" class="cote-b" data-o="face">→ Face</button><button type="button" class="cote-b" data-o="gauche">→ Côté gauche</button><button type="button" class="cote-b" data-o="droite">→ Côté droit</button>
        <button type="button" class="sup" data-o="sup">Supprimer</button>
      </div>

      <button type="button" class="gcr-vierge" id="vierge">↺ Repartir d'un gobelet vierge</button>
      <div class="gcr-total"><span>Total (hors livraison)<small id="detail-prix">Gobelet 47,90 €</small></span><span class="v" id="total">47,90 €</span></div>
      <button type="button" class="btn btn-gold gcr-panier" id="panier">Ajouter au panier</button>
      <p class="gcr-note">À l'ajout au panier, l'image de chaque côté gravé est enregistrée avec la commande : l'atelier grave exactement ce que vous voyez.</p>
    </div>

    <div class="gcr-mq"><b>Maquette.</b> Zone gravable (en pointillés quand on déplace un élément) : <b>seulement la partie droite du gobelet</b>, du haut jusqu'au début du rétrécissement — jamais sur la partie qui se rétrécit en bas.
      La gravure prend la couleur de la bande du haut : dorée sur crème et rose, irisée sur blanc et bleu marine.</div>
    <div class="gcr-carte gcr-encadre" style="margin-top:18px"><span class="gcr-pastille">Idées &amp; conseils · « Verres et carafes gravés »</span>
      <h2 style="font-size:1.05rem">Le gobelet isotherme gravé : chaud ou froid, partout avec vous</h2>
      <p class="sous" style="margin:0">Pour celle ou celui qui emporte sa boisson partout — au bureau, en voiture, à la salle de sport — le grand gobelet isotherme de 1,1 litre garde le café <b>chaud</b> et l'eau <b>fraîche</b> pendant des heures.</p>
      <p class="gcr-note">Le paragraphe du guide dit déjà « chaud » et « fraîche » ; seul son titre change (aujourd'hui : « Le gobelet isotherme gravé »). C'est le seul guide « Idées &amp; conseils » qui parle du gobelet.</p>
    </div>
    <p style="font-size:.86rem;color:var(--ink-soft);line-height:1.5">La suite de la fiche (paiement en plusieurs fois, délai, description, Taille &amp; Matériaux…) reste comme aujourd'hui.</p>
  </div>
</div></div></main>
<div class="gcr-fond" id="fond" hidden><div class="gcr-modal" role="dialog" aria-modal="true">
  <h3>Ce que l'atelier recevra avec la commande</h3>
  <p>Dans le vrai site, ces images sont enregistrées avec la commande et s'affichent dans Gestion (fiche de la commande), avec la liste ci-dessous.</p>
  <div class="imgs" id="recap-imgs"></div><ol id="recap-liste"></ol>
  <h3 style="font-size:1.05rem;margin-top:14px">Dans Gestion : le fichier à graver de chaque côté</h3>
  <p>L'encre seule, en noir sur blanc, cadrée sur la partie gravable, à télécharger pour la machine. (Dans cette maquette, le bouton peut ne pas télécharger : dans Gestion, il téléchargera.)</p>
  <div class="imgs" id="recap-fichiers"></div>
  <button type="button" class="btn btn-gold" id="fermer">Fermer</button>
</div></div>
"""

JS = r"""
const D = __DATA__;
(function sousEntete(){ const f = () => { const h = document.querySelector("header"); let top = 0;
  if (h && /sticky|fixed/.test(getComputedStyle(h).position)) top = h.getBoundingClientRect().height;
  document.documentElement.style.setProperty("--gcr-top", Math.round(top) + "px"); }; f(); addEventListener("resize", f); setTimeout(f, 400); })();
const COUL = {creme:{nom:"Crème",g:"or"},blanc:{nom:"Blanc",g:"irise"},marine:{nom:"Bleu marine",g:"irise"},rose:{nom:"Rose",g:"or"}};
const POL = {"great-vibes":"Gcr Great Vibes","allura":"Gcr Allura","pacifico":"Gcr Pacifico","playfair":"Gcr Playfair Display","cinzel":"Gcr Cinzel","cinzel-deco":"Gcr Cinzel Decorative","montserrat":"Gcr Montserrat","inter":"Gcr Inter"};
const POL_NOM = {"great-vibes":"Great Vibes","allura":"Allura","pacifico":"Pacifico","playfair":"Playfair","cinzel":"Cinzel","cinzel-deco":"Cinzel Decorative","montserrat":"Montserrat","inter":"Inter"};
const COTES = {face:"Face",gauche:"Côté gauche",droite:"Côté droit"};
// Géométrie (photo 720 px) : axe du corps 385 (vue « anse à gauche » et face) ; corps droit de y 160 à 455.
const AXE = {face:385, gauche:385, droite:335}, DEMI = 95, YH = 165, YB = 452;
const AIMANT = {haut:215, milieu:300, bas:398};
const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
const img = (src) => { const i = new Image(); i.src = src; return i; };
const IM = {vues:{}, d:{}, c:{}, l:{}};
for (const k in D.vues) IM.vues[k] = {face: img(D.vues[k].face), cote: img(D.vues[k].cote)};
const imD = (n) => IM.d[n] || (IM.d[n] = img(D.dessins[n]));
const imC = (n) => IM.c[n] || (IM.c[n] = img(D.cadres[n]));
const imL = (L) => IM.l[L] || (IM.l[L] = img(D.lettres[L]));
let st = {coul:"creme", vue:"face", els:[], sel:null, police:{cadre:"great-vibes", lettre:"great-vibes", texte:"great-vibes", tour:"great-vibes"}, glisse:null};
const ANGLE = {face: 0, droite: Math.PI / 2, gauche: -Math.PI / 2}, RAYON = 107;
const estVu = (e, vue) => e.cote === vue || e.cote === "tour";
let uid = 1;

// Chaque chose gravée compte (gérant, 29/11/2026 : « choisir un cadre et le nom, c'est deux choses différentes ») :
// un cadre + son nom = 2 éléments, une lettre fleurie + son nom = 2 éléments. Le 1er élément est compris,
// chaque élément en plus +3 €, une photo en plus +6 €.
function morceaux(e) {
  if (e.k === "cadre") return e.nom && e.nom.trim() ? [["le cadre", 3], ["le nom", 3]] : [["le cadre", 3]];
  if (e.k === "lettre") return e.nom && e.nom.trim() ? [["la lettre", 3], ["le nom", 3]] : [["la lettre", 3]];
  if (e.k === "photo") return [["la photo", 6]];
  return [["", 3]];
}
function prixEls() {
  let premier = true;
  return st.els.map((e) => {
    let s = 0; const det = [];
    for (const [nom, px] of morceaux(e)) { if (premier) { premier = false; det.push(nom ? `${nom} compris` : "compris"); } else { s += px; det.push(nom ? `${nom} +${eur(px)}` : `+${eur(px)}`); } }
    const P = new Number(s); P.det = det; P.n = morceaux(e).length; return P;
  });
}
const nbMorceaux = () => st.els.reduce((a, e) => a + morceaux(e).length, 0);
const eur = (n) => n.toFixed(2).replace(".", ",") + " €";

function quoi(e) {
  if (e.k === "dessin") return `Dessin n° ${e.n}`;
  if (e.k === "cadre") return `Cadre n° ${e.n} avec « ${e.nom} »`;
  if (e.k === "lettre") return `Lettre fleurie ${e.L} avec « ${e.nom} »`;
  if (e.k === "texte") return `« ${e.t} »`;
  if (e.k === "tour") return `« ${e.t} » tout autour`;
  return "Photo / logo";
}
function placeDe(e) { const y = e.y; return y < 258 ? "en haut" : y > 350 ? "en bas" : "au milieu"; }
const ouDe = (e) => e.cote === "tour" ? `Tout autour, ${placeDe(e)}` : `${COTES[e.cote]}, ${placeDe(e)}`;

// ── dessin de l'encre d'un élément sur un canevas « masque » ─────────────────────────────────
function fitTexte(c, t, fam, taille, maxW) {
  let s = taille; c.font = `${s}px '${fam}'`;
  while (s > 8 && c.measureText(t).width > maxW) { s -= 1; c.font = `${s}px '${fam}'`; }
  return s;
}
function encre(c, e, cx) {
  const x = cx + e.dx, y = e.y; let w = 0, h = e.h;
  c.save(); c.fillStyle = "#000"; c.textAlign = "center"; c.textBaseline = "middle";
  if (e.k === "dessin" || e.k === "cadre" || e.k === "lettre") {
    const im = e.k === "dessin" ? imD(e.n) : e.k === "cadre" ? imC(e.n) : imL(e.L);
    if (im.complete && im.naturalWidth) {
      w = h * im.naturalWidth / im.naturalHeight;
      if (w > DEMI * 2) { const r = DEMI * 2 / w; w *= r; h *= r; }
      c.drawImage(im, x - w / 2, y - h / 2, w, h);
      if (e.k === "cadre" && e.nom) { fitTexte(c, e.nom, POL[e.pol], h * 0.42, w * 0.62); c.fillText(e.nom, x, y + h * 0.02); }
      if (e.k === "lettre" && e.nom) {
        const by = y - h / 2 + h * (D.lettresBande[e.L] || 0.5);
        c.globalCompositeOperation = "destination-out"; c.fillRect(x - w * 0.47, by - h * 0.055, w * 0.94, h * 0.11);
        c.globalCompositeOperation = "source-over"; fitTexte(c, e.nom, POL[e.pol], h * 0.11, w * 0.86); c.fillText(e.nom, x, by + 1);
      }
    }
  } else if (e.k === "texte") {
    const s = fitTexte(c, e.t, POL[e.pol], h, DEMI * 2); c.fillText(e.t, x, y); w = c.measureText(e.t).width; h = s * 1.1;
  } else if (e.k === "tour") {
    const C = 2 * Math.PI * RAYON, bande = document.createElement("canvas"); bande.width = Math.ceil(C); bande.height = Math.ceil(e.h * 1.6);
    const b = bande.getContext("2d"); b.textAlign = "center"; b.textBaseline = "middle"; b.fillStyle = "#000";
    fitTexte(b, e.t, POL[e.pol], e.h, C * 0.92); b.fillText(e.t, C / 2, bande.height / 2);
    const a0 = ANGLE[e._vue || "face"];
    for (let px = -RAYON + 1; px < RAYON; px++) {
      const th = Math.asin(px / RAYON) + a0; let u = Math.round(((th / (2 * Math.PI)) * C + C / 2) % C); if (u < 0) u += C;
      c.drawImage(bande, u, 0, 1, bande.height, x + px, y - bande.height / 2, 1, bande.height);
    }
    w = RAYON * 2; h = bande.height * 0.7;
  } else if (e.k === "photo" && e.cnv) {
    w = h * e.cnv.width / e.cnv.height; if (w > DEMI * 2) { const r = DEMI * 2 / w; w *= r; h *= r; }
    c.drawImage(e.cnv, x - w / 2, y - h / 2, w, h);
  }
  c.restore();
  return {x: x - w / 2, y: y - h / 2, w, h};
}

// ── photo → gravure (tramage) : sur un gobelet clair, les zones sombres de la photo sont gravées ──────────
function tramer(src, cb) {
  const i = new Image(); i.onload = () => {
    const H = 260, W = Math.round(i.naturalWidth * H / i.naturalHeight);
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    g.drawImage(i, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), p = d.data;
    const v = new Float32Array(W * H); let mn = 255, mx = 0;
    for (let k = 0; k < W * H; k++) { const l = .3 * p[k*4] + .59 * p[k*4+1] + .11 * p[k*4+2]; v[k] = l; mn = Math.min(mn, l); mx = Math.max(mx, l); }
    const clair = st.coul !== "marine";
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x; let n = (v[k] - mn) / Math.max(1, mx - mn); if (clair) n = 1 - n;
      const r = ((x - W/2) / (W/2)) ** 2 + ((y - H/2) / (H/2)) ** 2; n *= Math.max(0, Math.min(1, (1 - r) / 0.25));
      v[k] = n;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x, on = v[k] > 0.5, err = v[k] - (on ? 1 : 0);
      if (x + 1 < W) v[k+1] += err * 7/16;
      if (y + 1 < H) { if (x > 0) v[k+W-1] += err * 3/16; v[k+W] += err * 5/16; if (x + 1 < W) v[k+W+1] += err * 1/16; }
      p[k*4] = p[k*4+1] = p[k*4+2] = 0; p[k*4+3] = on ? 255 : 0;
    }
    g.putImageData(d, 0, 0); cb(c);
  }; i.src = src;
}

// ── rendu d'une vue ─────────────────────────────────────────────────────────────────────────
const masque = document.createElement("canvas"); masque.width = masque.height = 720; const mc = masque.getContext("2d");
const metal = document.createElement("canvas"); metal.width = metal.height = 720; const tc = metal.getContext("2d");
function peindreMetal(vue) {
  const cx = AXE[vue]; tc.globalCompositeOperation = "source-over"; tc.clearRect(0, 0, 720, 720);
  let gr;
  if (COUL[st.coul].g === "or") {
    gr = tc.createLinearGradient(cx - DEMI, 0, cx + DEMI, 0);
    gr.addColorStop(0, "#9c7a3a"); gr.addColorStop(.35, "#d3ad5c"); gr.addColorStop(.55, "#e7c978"); gr.addColorStop(1, "#a7843f");
  } else {
    const fonce = st.coul === "marine";
    gr = tc.createLinearGradient(cx - DEMI, 160, cx + DEMI, 460);
    const s = fonce ? ["#5ff0cd", "#6ee196", "#50c8eb", "#9b78f0", "#e182d2", "#ebaf8c"] : ["#46dcbe", "#28aac8", "#3c5acd", "#783cb9", "#be5f96", "#cd8c6e"];
    s.forEach((c, i) => gr.addColorStop(i / (s.length - 1), c));
  }
  tc.fillStyle = gr; tc.fillRect(0, 0, 720, 720);
}
function rendre(vue, opts = {}) {
  const out = opts.cible || ctx; const cx = AXE[vue];
  out.clearRect(0, 0, 720, 720);
  const v = IM.vues[st.coul]; const base = vue === "face" ? v.face : v.cote;
  if (vue === "droite") { out.save(); out.translate(720, 0); out.scale(-1, 1); out.drawImage(base, 0, 0, 720, 720); out.restore(); }
  else out.drawImage(base, 0, 0, 720, 720);
  mc.clearRect(0, 0, 720, 720);
  const boites = {};
  for (const e of st.els) if (estVu(e, vue)) { e._vue = vue; boites[e.id] = encre(mc, e, e.cote === "tour" ? cx - e.dx : cx); }
  peindreMetal(vue); tc.globalCompositeOperation = "destination-in"; tc.drawImage(masque, 0, 0);
  out.save(); out.globalAlpha = 0.94; out.drawImage(metal, 0, 0); out.restore();
  if (!opts.cible) {
    // zone gravable + élément choisi
    if (st.glisse || st.sel) {
      out.save(); out.setLineDash([6, 6]); out.strokeStyle = "rgba(160,120,40,.55)"; out.lineWidth = 2;
      out.strokeRect(cx - DEMI, YH, DEMI * 2, YB - YH);
      if (st.glisse) for (const y of Object.values(AIMANT)) { out.strokeStyle = "rgba(160,120,40,.25)"; out.beginPath(); out.moveTo(cx - DEMI, y); out.lineTo(cx + DEMI, y); out.stroke(); }
      out.restore();
    }
    const s = st.els.find((e) => e.id === st.sel && estVu(e, vue));
    if (s && boites[s.id]) {
      const b = boites[s.id]; out.save(); out.strokeStyle = "#b8923c"; out.lineWidth = 2; out.setLineDash([5, 4]);
      out.strokeRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12); out.setLineDash([]);
      out.fillStyle = "#b8923c"; out.beginPath(); out.arc(b.x + b.w + 6, b.y + b.h + 6, 11, 0, 7); out.fill();
      out.fillStyle = "#fff"; out.font = "bold 13px Inter"; out.textAlign = "center"; out.textBaseline = "middle"; out.fillText("⤡", b.x + b.w + 6, b.y + b.h + 7);
      out.restore();
    }
    st.boites = boites;
  }
}
function tout() {
  rendre(st.vue);
  document.querySelectorAll("[data-nb]").forEach((n) => { n.textContent = st.els.filter((e) => e.cote === n.dataset.nb).length; });
  document.getElementById("tag").textContent = `${COTES[st.vue]}${st.vue === "face" ? " (à l'opposé de l'anse)" : st.vue === "gauche" ? " (anse à gauche)" : " (anse à droite)"} · gravure ${COUL[st.coul].g === "or" ? "dorée" : "irisée"}`;
  liste();
}

// ── liste + prix ────────────────────────────────────────────────────────────────────────────
function mini(e) {
  if (e.k === "dessin") return `<img alt="" src="${D.dessins[e.n]}">`;
  if (e.k === "cadre") return `<img alt="" src="${D.cadres[e.n]}">`;
  if (e.k === "lettre") return `<img alt="" src="${D.lettres[e.L]}">`;
  if (e.k === "photo") return "📷";
  return "Aa";
}
function liste() {
  const L = document.getElementById("liste"), P = prixEls();
  if (!st.els.length) L.innerHTML = `<div class="gcr-vide">Rien pour l'instant : partez d'un modèle ou touchez « Un dessin », « Mon texte »… au-dessus.</div>`;
  else L.innerHTML = st.els.map((e, i) => `<div class="gcr-el${e.id === st.sel ? " on" : ""}" data-id="${e.id}"><span class="mini">${mini(e)}</span>
    <span style="min-width:0"><div class="t">${quoi(e)}</div><div class="o">${ouDe(e)}${e.pol && e.k !== "dessin" && e.k !== "photo" ? " · " + POL_NOM[e.pol] : ""}</div></span>
    <span class="p${+P[i] ? "" : " c"}">${+P[i] ? "+" + eur(+P[i]) : "compris"}${P[i].n > 1 ? `<br><span style="font-weight:500;font-size:.7rem;color:var(--ink-soft)">${P[i].det.join(" · ")}</span>` : ""}</span></div>`).join("");
  const sup = P.reduce((a, b) => a + +b, 0);
  document.getElementById("total").textContent = eur(47.9 + sup);
  document.getElementById("detail-prix").textContent = st.els.length ? `Gobelet 47,90 € · ${nbMorceaux()} élément${nbMorceaux() > 1 ? "s" : ""} gravé${nbMorceaux() > 1 ? "s" : ""}${sup ? " · gravure +" + eur(sup) : " · gravure comprise"}` : "Gobelet 47,90 €";
  const o = document.getElementById("outils"), s = st.els.find((e) => e.id === st.sel);
  editeur(s);
  o.hidden = !s; if (s) document.getElementById("taille").value = Math.round(s.h);
  o.querySelectorAll(".cote-b").forEach((b) => b.hidden = !!(s && s.cote === "tour"));
  o.querySelector('[data-o="milieu"]').hidden = !!(s && s.cote === "tour");
  L.querySelectorAll(".gcr-el").forEach((x) => x.onclick = () => { const e = st.els.find((q) => q.id === +x.dataset.id); st.sel = e.id; if (e.cote !== st.vue && e.cote !== "tour") vue(e.cote); else tout(); });
}

// ── modifier l'élément choisi (tout reste modifiable, même parti d'un exemple) ─────────────────────
const POL_KEYS = ["great-vibes", "allura", "pacifico", "playfair", "cinzel", "cinzel-deco", "montserrat", "inter"];
const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
let editPour = null;
function editeur(s) {
  const E = document.getElementById("edit");
  if (!s) { E.innerHTML = ""; editPour = null; return; }
  if (editPour === s.id + ":" + s.k + ":" + (s.n || s.L || "")) return; // garder le curseur pendant la frappe
  editPour = s.id + ":" + s.k + ":" + (s.n || s.L || "");
  const pols = () => `<div class="gcr-polices">${POL_KEYS.map((k) => `<button type="button" class="gcr-pol${s.pol === k ? " on" : ""}" data-edpol="${k}" style="font-family:'${POL[k]}'">${POL_NOM[k]}</button>`).join("")}</div>`;
  let h = `<div class="ttl">Modifier : ${esc(quoi(s))}</div>`;
  if (s.k === "texte" || s.k === "tour") h += `<label class="gcr-champ">Le texte<input data-ed="t" maxlength="${s.k === "tour" ? 40 : 30}" value="${esc(s.t)}"></label>` + pols();
  if (s.k === "cadre") h += `<label class="gcr-champ">Le nom dans le cadre<input data-ed="nom" maxlength="20" value="${esc(s.nom)}"></label>` + pols() + `<button type="button" class="gcr-chg" data-chg="cadre">Changer de cadre</button>`;
  if (s.k === "lettre") h += `<label class="gcr-champ">Le nom dans la lettre<input data-ed="nom" maxlength="16" value="${esc(s.nom)}"></label>` + pols() + `<button type="button" class="gcr-chg" data-chg="lettre">Changer de lettre</button>`;
  if (s.k === "dessin") h += `<button type="button" class="gcr-chg" data-chg="dessin">Changer de dessin</button>`;
  if (s.k === "photo") h += `<button type="button" class="gcr-chg" data-chg="photo">Changer de photo</button>`;
  E.innerHTML = h;
  E.querySelectorAll("[data-ed]").forEach((i) => i.oninput = () => {
    s[i.dataset.ed] = i.value || " "; rendre(st.vue);
    const ligne = document.querySelector(`.gcr-el[data-id="${s.id}"] .t`); if (ligne) ligne.textContent = quoi(s);
  });
  E.querySelectorAll("[data-edpol]").forEach((b) => b.onclick = () => { s.pol = b.dataset.edpol; editPour = null; tout(); });
  E.querySelectorAll("[data-chg]").forEach((b) => b.onclick = () => {
    s.essai = true; const k = b.dataset.chg;
    document.querySelectorAll(".gcr-aj").forEach((x) => x.classList.toggle("on", x.dataset.aj === k));
    document.querySelectorAll(".gcr-panneau").forEach((x) => x.hidden = x.dataset.pan !== k);
    const pan = document.querySelector(`[data-pan="${k}"]`); pan.scrollIntoView({behavior: "smooth", block: "start"});
  });
}

// ── ajout / modification ───────────────────────────────────────────────────────────────────
// Place libre sur le côté : jamais par-dessus un autre élément. Plus de place → on réduit, puis on prévient.
function libre(cote, h) {
  const autres = st.els.filter((e) => e.cote === cote);
  const ok = (y, hh) => y - hh / 2 >= YH - 4 && y + hh / 2 <= YB + 4 && autres.every((e) => Math.abs(e.y - y) >= (e.h + hh) / 2 + 4);
  for (let hh = h; hh >= h * 0.45; hh *= 0.85)
    for (let y = YH + hh / 2; y <= YB - hh / 2; y += 6) if (ok(y, hh) && (!autres.length || true)) {
      // on préfère le milieu, puis le plus près du milieu
      let meilleur = null;
      for (let yy = YH + hh / 2; yy <= YB - hh / 2; yy += 6) if (ok(yy, hh) && (meilleur === null || Math.abs(yy - AIMANT.milieu) < Math.abs(meilleur - AIMANT.milieu))) meilleur = yy;
      return {y: meilleur, h: hh};
    }
  return null;
}
function prevenir(msg) { const a = document.getElementById("aide"); a.textContent = msg; a.hidden = false; a.style.display = "block"; clearTimeout(prevenir.t); prevenir.t = setTimeout(() => { a.hidden = true; }, 4000); }
const TAILLE = {dessin: 165, cadre: 92, lettre: 150, texte: 46, photo: 190, tour: 30};
function ajouter(e) {
  e.id = uid++; e.cote = e.cote || st.vue; e.dx = e.dx || 0; e.h = e.h || TAILLE[e.k];
  if (!e.y) {
    const pl = e.cote === "tour" ? {y: YB - e.h, h: e.h} : libre(e.cote, e.h);
    if (pl) { e.y = pl.y; e.h = pl.h; }
    else {
      // Pas de place libre : on range tout ce côté de haut en bas, chaque élément réduit d'autant, sans chevauchement.
      const meme = st.els.filter((x) => x.cote === e.cote).sort((u, v) => u.y - v.y).concat([e]);
      const dispo = (YB - YH) - 8 * (meme.length + 1), total = meme.reduce((s, x) => s + x.h, 0);
      if (dispo / total < 0.28) { prevenir(`Plus de place sur « ${COTES[e.cote]} » : touchez un autre côté sous le gobelet.`); return; }
      const r = Math.min(1, dispo / total); let y = YH + 8;
      for (const x of meme) { x.h = x.h * r; x.y = y + x.h / 2; x.dx = 0; y += x.h + 8; }
      prevenir("Les éléments de ce côté ont été rangés et réduits pour tenir sans se chevaucher.");
    }
  }
  e.essai = true; st.els.push(e); st.sel = e.id; tout(); setTimeout(tout, 60);
}
// Toucher un autre dessin (cadre, lettre) pendant l'essai = le changer, au même endroit ; « Ajouter un autre » = en mettre un de plus.
function essayer(e) {
  const s = st.els.find((x) => x.id === st.sel && x.essai && x.k === e.k && x.cote === st.vue);
  if (s) { Object.assign(s, e); tout(); setTimeout(tout, 60); return; }
  ajouter(e);
}
function finirEssai() { st.els.forEach((e) => { e.essai = false; }); st.sel = null; tout(); }

document.querySelectorAll(".gcr-aj").forEach((b) => b.onclick = () => {
  const p = b.dataset.aj, deja = b.classList.contains("on");
  document.querySelectorAll(".gcr-aj").forEach((x) => x.classList.remove("on"));
  document.querySelectorAll(".gcr-panneau").forEach((x) => x.hidden = true);
  st.els.forEach((x) => { x.essai = false; }); st.sel = null; editPour = null; tout();
  if (!deja) { b.classList.add("on"); document.querySelector(`[data-pan="${p}"]`).hidden = false; }
});
document.querySelectorAll("[data-dessin]").forEach((b) => b.onclick = () => essayer({k: "dessin", n: +b.dataset.dessin}));
document.querySelectorAll("[data-cadre]").forEach((b) => b.onclick = () => essayer({k: "cadre", n: +b.dataset.cadre, nom: document.getElementById("cadre-nom").value.trim() || "Prénom", pol: st.police.cadre}));
document.querySelectorAll("[data-lettre]").forEach((b) => b.onclick = () => essayer({k: "lettre", L: b.dataset.lettre, nom: document.getElementById("lettre-nom").value.trim(), pol: st.police.lettre}));
document.querySelectorAll("[data-autre]").forEach((b) => b.onclick = () => finirEssai());
document.getElementById("tour-ok").onclick = () => { const t = document.getElementById("tour-val").value.trim(); if (!t) return;
  const bas = !st.els.some((e) => e.cote === "tour" && e.y > 350); ajouter({k: "tour", t, pol: st.police.tour, cote: "tour", y: bas ? YB - 26 : YH + 24}); };
document.getElementById("texte-ok").onclick = () => { const t = document.getElementById("texte-val").value.trim(); if (t) ajouter({k: "texte", t, pol: st.police.texte}); };
document.querySelectorAll(".gcr-pol").forEach((b) => b.onclick = () => {
  const g = b.dataset.grp; st.police[g] = b.dataset.police;
  document.querySelectorAll(`.gcr-pol[data-grp="${g}"]`).forEach((x) => x.classList.toggle("on", x === b));
  const s = st.els.find((e) => e.id === st.sel && e.k === g); if (s) { s.pol = b.dataset.police; tout(); }
});
["cadre-nom", "lettre-nom", "texte-val", "tour-val"].forEach((id) => document.getElementById(id).addEventListener("input", (ev) => {
  const s = st.els.find((e) => e.id === st.sel); if (!s) return; const v = ev.target.value;
  if (id === "cadre-nom" && s.k === "cadre") s.nom = v; if (id === "lettre-nom" && s.k === "lettre") s.nom = v; if (id === "texte-val" && s.k === "texte") s.t = v || " "; if (id === "tour-val" && s.k === "tour") s.t = v || " ";
  tout();
}));
const photoDe = (src) => tramer(src, (c) => {
  const s = st.els.find((x) => x.id === st.sel && x.essai && x.k === "photo");
  if (s) { s.cnv = c; s.src = src; tout(); return; }
  ajouter({k: "photo", cnv: c, src});
});
document.getElementById("photo-f").onchange = (ev) => { const f = ev.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => photoDe(r.result); r.readAsDataURL(f); };
document.getElementById("photo-ex").onclick = () => photoDe(D.photoExemple);

document.getElementById("taille").oninput = (ev) => { const s = st.els.find((e) => e.id === st.sel); if (s) { s.h = +ev.target.value; rendre(st.vue); } };
document.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => {
  const s = st.els.find((e) => e.id === st.sel); if (!s) return; const o = b.dataset.o;
  if (o === "sup") { st.els = st.els.filter((e) => e !== s); st.sel = null; }
  else if (AIMANT[o]) { s.y = AIMANT[o]; s.dx = 0; }
  else { s.cote = o; vue(o); return; }
  tout();
});

// ── doigt / souris sur le gobelet ─────────────────────────────────────────────────────────
function pt(ev) { const r = cv.getBoundingClientRect(); return {x: (ev.clientX - r.left) * 720 / r.width, y: (ev.clientY - r.top) * 720 / r.height}; }
cv.addEventListener("pointerdown", (ev) => {
  const p = pt(ev), B = st.boites || {};
  const s = st.els.find((e) => e.id === st.sel && estVu(e, st.vue));
  if (s && B[s.id]) { const b = B[s.id]; if (Math.hypot(p.x - (b.x + b.w + 6), p.y - (b.y + b.h + 6)) < 26) { st.glisse = {mode: "taille", e: s, y0: p.y, x0: p.x, h0: s.h}; cv.setPointerCapture(ev.pointerId); return; } }
  const vis = st.els.filter((e) => estVu(e, st.vue)).reverse();
  const hit = vis.find((e) => { const b = B[e.id]; return b && p.x >= b.x - 8 && p.x <= b.x + b.w + 8 && p.y >= b.y - 8 && p.y <= b.y + b.h + 8; });
  if (hit) { st.els.forEach((x) => { if (x !== hit) x.essai = false; }); st.sel = hit.id; st.glisse = {mode: "bouge", e: hit, ox: p.x - (AXE[st.vue] + hit.dx), oy: p.y - hit.y}; cv.setPointerCapture(ev.pointerId); document.getElementById("aide").hidden = true; tout(); }
  else { st.sel = null; tout(); }
});
cv.addEventListener("pointermove", (ev) => {
  const g = st.glisse; if (!g) { const p = pt(ev), B = st.boites || {}; cv.style.cursor = st.els.some((e) => estVu(e, st.vue) && B[e.id] && p.x >= B[e.id].x && p.x <= B[e.id].x + B[e.id].w && p.y >= B[e.id].y && p.y <= B[e.id].y + B[e.id].h) ? "grab" : "default"; return; }
  const p = pt(ev), e = g.e;
  if (g.mode === "taille") { e.h = Math.max(18, Math.min(330, g.h0 + ((p.y - g.y0) + (p.x - g.x0)) * 0.9)); }
  else {
    let dx = e.cote === "tour" ? 0 : p.x - g.ox - AXE[st.vue], y = p.y - g.oy;
    const hb = (st.boites[e.id] || {h: e.h}).h / 2, wb = (st.boites[e.id] || {w: 0}).w / 2;
    if (e.cote !== "tour") dx = Math.max(-DEMI + wb, Math.min(DEMI - wb, dx)); y = Math.max(YH + hb, Math.min(YB - hb, y));
    if (Math.abs(dx) < 10) dx = 0;                                       // aimant : centré
    for (const a of Object.values(AIMANT)) if (Math.abs(y - a) < 12) y = a; // aimant : haut / milieu / bas
    e.dx = dx; e.y = y;
  }
  rendre(st.vue);
});
const fin = () => { if (st.glisse) { st.glisse = null; tout(); } };
cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", fin);

// ── vues, couleurs, tourner ────────────────────────────────────────────────────────────────
let tourne = null;
function vue(v) {
  if (tourne) { clearInterval(tourne); tourne = null; }
  st.vue = v; document.querySelectorAll(".gcr-vue").forEach((b) => b.classList.toggle("on", b.dataset.vue === v)); tout();
}
document.querySelectorAll(".gcr-vue").forEach((b) => b.onclick = () => {
  if (b.dataset.vue !== "tourner") return vue(b.dataset.vue);
  if (tourne) return vue(st.vue);
  const ordre = ["face", "droite", "gauche"]; let i = ordre.indexOf(st.vue); st.sel = null;
  b.classList.add("on"); tourne = setInterval(() => { i = (i + 1) % 3; st.vue = ordre[i]; document.querySelectorAll(".gcr-vue").forEach((x) => x.classList.toggle("on", x.dataset.vue === ordre[i] || x === b)); tout(); }, 1300);
});
document.querySelectorAll(".gcr-coul").forEach((b) => b.onclick = () => {
  st.coul = b.dataset.coul; document.querySelectorAll(".gcr-coul").forEach((x) => x.classList.toggle("on", x === b));
  document.getElementById("coul-nom").textContent = COUL[st.coul].nom; document.getElementById("coul-grav").textContent = COUL[st.coul].g === "or" ? "dorée" : "irisée";
  const ph = st.els.filter((e) => e.k === "photo"); let n = ph.length; if (!n) tout();
  ph.forEach((e) => tramer(e.src, (c) => { e.cnv = c; if (--n === 0) tout(); }));
});

// ── modèles prêts ──────────────────────────────────────────────────────────────────────────
const MODELES = [
  {nom: "Papillon · Camille", coul: "creme", els: [{k: "dessin", n: 48, y: 262, h: 170}, {k: "texte", t: "Camille", pol: "great-vibes", y: 392, h: 62}]},
  {nom: "Cheval · PAUL", coul: "marine", els: [{k: "dessin", n: 67, y: 262, h: 180}, {k: "texte", t: "PAUL", pol: "cinzel", y: 398, h: 44}]},
  {nom: "Rose · Léa", coul: "rose", els: [{k: "dessin", n: 22, y: 262, h: 165}, {k: "texte", t: "Léa", pol: "great-vibes", y: 392, h: 66}]},
  {nom: "Colibri · Inès", coul: "blanc", els: [{k: "dessin", n: 71, y: 262, h: 175}, {k: "texte", t: "Inès", pol: "allura", y: 394, h: 66}]},
  {nom: "Lettre · Jade", coul: "rose", els: [{k: "lettre", L: "J", nom: "Jade", pol: "great-vibes", y: 300, h: 190}, {k: "dessin", n: 13, y: 196, h: 40, cote: "gauche"}]},
  {nom: "Tour · Camille", coul: "blanc", els: [{k: "dessin", n: 9, y: 290, h: 160}, {k: "tour", t: "Joyeux anniversaire Camille ✦ 12.06.2026", pol: "great-vibes", y: 424, h: 30, cote: "tour"}]},
  {nom: "Super Papy", coul: "marine", els: [{k: "texte", t: "Super Papy", pol: "great-vibes", y: 262, h: 62}, {k: "texte", t: "DEPUIS 2026", pol: "cinzel", y: 318, h: 24}, {k: "cadre", n: 89, nom: "Papy", pol: "great-vibes", y: 300, h: 80, cote: "droite"}]},
];
document.getElementById("modeles").innerHTML = MODELES.map((m, i) => `<button type="button" class="gcr-modele" data-m="${i}"><canvas width="360" height="360" style="width:100%;aspect-ratio:1;border-radius:8px;display:block;margin-bottom:3px;background:#fff"></canvas>${m.nom}</button>`).join("");
function appliquer(m) {
  st.coul = m.coul; st.els = m.els.map((e) => ({...e, id: uid++, cote: e.cote || "face", dx: 0, essai: false})); st.sel = null; editPour = null;
  document.querySelectorAll(".gcr-coul").forEach((x) => x.classList.toggle("on", x.dataset.coul === st.coul));
  document.getElementById("coul-nom").textContent = COUL[st.coul].nom; document.getElementById("coul-grav").textContent = COUL[st.coul].g === "or" ? "dorée" : "irisée";
  vue("face");
}
document.querySelectorAll(".gcr-modele").forEach((b) => b.onclick = () => appliquer(MODELES[+b.dataset.m]));
function vignettesModeles() {
  const sauve = {coul: st.coul, els: st.els, vue: st.vue, sel: st.sel};
  const tmp = document.createElement("canvas"); tmp.width = tmp.height = 720; const tx = tmp.getContext("2d");
  document.querySelectorAll(".gcr-modele canvas").forEach((c, i) => {
    const m = MODELES[i]; st.coul = m.coul; st.els = m.els.map((e) => ({...e, cote: e.cote || "face", dx: 0})); st.sel = null;
    rendre("face", {cible: tx}); const g = c.getContext("2d"); g.clearRect(0, 0, 360, 360); g.drawImage(tmp, 200, 120, 370, 370, 0, 0, 360, 360);
  });
  Object.assign(st, sauve);
}

// ── ajout au panier : ce que reçoit l'atelier ────────────────────────────────────────────────
document.getElementById("panier").onclick = () => {
  const imgs = document.getElementById("recap-imgs"); imgs.innerHTML = "";
  const tmp = document.createElement("canvas"); tmp.width = tmp.height = 720; const tx = tmp.getContext("2d");
  const tour = st.els.some((e) => e.cote === "tour");
  const cotes = ["face", "gauche", "droite"].filter((c) => tour || st.els.some((e) => e.cote === c));
  const cotesFic = ["face", "gauche", "droite"].filter((c) => st.els.some((e) => e.cote === c));
  if (!cotes.length) { imgs.innerHTML = `<p>Rien à graver pour l'instant : ajoutez au moins un élément.</p>`; }
  for (const c of cotes) { rendre(c, {cible: tx}); imgs.insertAdjacentHTML("beforeend", `<figure><img alt="" src="${tmp.toDataURL("image/jpeg", .85)}"><figcaption>${COTES[c]} · ${COUL[st.coul].nom}</figcaption></figure>`); }
  // Fichier à graver de chaque côté : l'encre seule, en noir sur blanc, cadrée sur la zone gravable (comme dans Gestion).
  const fics = document.getElementById("recap-fichiers"); fics.innerHTML = "";
  const zone = document.createElement("canvas"); zone.width = DEMI * 2 * 3; zone.height = (YB - YH) * 3; const zc = zone.getContext("2d");
  for (const c of cotesFic) {
    mc.clearRect(0, 0, 720, 720); for (const e of st.els) if (e.cote === c) encre(mc, e, AXE[c]);
    zc.fillStyle = "#fff"; zc.fillRect(0, 0, zone.width, zone.height); zc.imageSmoothingQuality = "high";
    zc.drawImage(masque, AXE[c] - DEMI, YH, DEMI * 2, YB - YH, 0, 0, zone.width, zone.height);
    const url = zone.toDataURL("image/png");
    fics.insertAdjacentHTML("beforeend", `<figure><img alt="" src="${url}" style="background:#fff"><figcaption>Fichier à graver — ${COTES[c]}<br><a class="btn btn-gold" style="margin-top:6px;display:inline-block;padding:6px 12px;font-size:.78rem" href="${url}" download="gobelet-${c}.png">Télécharger</a></figcaption></figure>`);
  }
  // Texte tout autour : UN fichier déroulé sur tout le tour (le début à gauche, la fin à droite), pour graver en rotation.
  st.els.filter((e) => e.cote === "tour").forEach((e, i) => {
    const C = 2 * Math.PI * RAYON, k = 3, d = document.createElement("canvas"); d.width = Math.ceil(C * k); d.height = Math.ceil(e.h * 1.7 * k);
    const g = d.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, d.width, d.height); g.fillStyle = "#000"; g.textAlign = "center"; g.textBaseline = "middle";
    fitTexte(g, e.t, POL[e.pol], e.h * k, C * k * 0.92); g.fillText(e.t, d.width / 2, d.height / 2);
    const url = d.toDataURL("image/png");
    fics.insertAdjacentHTML("beforeend", `<figure style="grid-column:1/-1"><img alt="" src="${url}" style="background:#fff"><figcaption>Fichier à graver — texte tout autour, déroulé (${placeDe(e)})<br><a class="btn btn-gold" style="margin-top:6px;display:inline-block;padding:6px 12px;font-size:.78rem" href="${url}" download="gobelet-tout-autour-${i + 1}.png">Télécharger</a></figcaption></figure>`);
  });
  const P = prixEls();
  document.getElementById("recap-liste").innerHTML = st.els.map((e, i) => `<li>${quoi(e)} — ${ouDe(e)}${e.pol && e.k !== "dessin" && e.k !== "photo" ? ", écriture " + POL_NOM[e.pol] : ""} (${P[i].det.join(" · ")})</li>`).join("");
  document.getElementById("fond").hidden = false;
};
document.getElementById("vierge").onclick = (ev) => {
  const b = ev.currentTarget;
  if (!b.classList.contains("sur")) { b.classList.add("sur"); b.textContent = "Tout effacer ? Touchez encore pour confirmer"; setTimeout(() => { b.classList.remove("sur"); b.textContent = "↺ Repartir d'un gobelet vierge"; }, 3500); return; }
  b.classList.remove("sur"); b.textContent = "↺ Repartir d'un gobelet vierge";
  st.els = []; st.sel = null; editPour = null; vue("face");
};
document.getElementById("fermer").onclick = () => { document.getElementById("fond").hidden = true; };
document.getElementById("fond").onclick = (ev) => { if (ev.target.id === "fond") ev.target.hidden = true; };

// ── départ : le modèle papillon, une fois polices et images chargées ───────────────────────────
Promise.allSettled([...Object.values(POL).map((f) => document.fonts.load(`40px '${f}'`)),
  ...[48, 67, 22, 71, 13, 9].map((n) => new Promise((r) => { const i = imD(n); i.complete ? r() : (i.onload = i.onerror = r); })),
  new Promise((r) => { const i = imC(89); i.complete ? r() : (i.onload = i.onerror = r); }),
  new Promise((r) => { const i = imL("J"); i.complete ? r() : (i.onload = i.onerror = r); }),
  ...Object.values(IM.vues).flatMap((v) => [v.face, v.cote]).map((i) => new Promise((r) => { i.complete ? r() : (i.onload = i.onerror = r); }))
]).then(() => { vignettesModeles(); st.els = []; st.sel = null; vue("face"); window.__pret = true; });
"""

page = f"""<title>Créez votre gobelet</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>{sh['css']}</style>
<style>{font_css}{CSS}</style>
<div class="{sh['html_class']}" style="background:var(--cream,#faf6ef)">
{sh['header']}
{MAIN}
{sh['footer']}
</div>
<script>{LOGO_JS}</script>
<script>{JS.replace('__DATA__', json.dumps(DATA))}</script>
"""
open(SORTIE, "w", encoding="utf-8").write(page)
print(SORTIE, round(len(page) / 1e6, 2), "Mo")
