#!/usr/bin/env python3
"""Maquette « Créez votre médaillon livre » (30/11/2026, gérant : « essaye de faire la même chose [que le gobelet] pour le
collier livre … tu analyses sur le site, tu me dis avant » → proposition en 6 points → « Ok »).
Le créateur REMPLACERAIT les 4 blocs répétés de la fiche `collier-medaillon-livre` :
  · le médaillon en grand, qui suit quand on descend, dans sa finition (argenté / doré / doré et argenté), ouvert sur la page
    choisie (Couverture, Page 1, 2, 3) ; mesures des photos du fournisseur : 18 × 24 mm, fermoir cœur en bas à droite ;
  · une seule page à la fois : son texte, son motif (10 motifs du site) placé en touchant la page (5 places de la fiche :
    haut gauche / haut droite / bas gauche / bas droite / centré en haut), la police pour tout le médaillon ;
  · la main guidée la 1re fois qu'on pose un motif ; le prix en direct (chaque page avec texte +3 €, 1er motif offert, les
    suivants +3 €, comme aujourd'hui) ; la langue de la gravure remise sous la police ; plus d'« aperçu témoin » en double ;
  · « Ce que l'atelier reçoit » : chaque page prête à graver (noir sur blanc, à la taille du médaillon) + chaque morceau seul.
Rien n'est touché dans le site.
Usage : python3 tools/maquettes/medaillon-livre-createur.py <capture.html> <sortie.html>
  capture.html = `curl localhost:<port>/produit/collier-medaillon-livre` d'un `next start` (après `npm run build`)."""
import base64, io, json, os, sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coquille_site import coquille, LOGO_JS  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, "public")
CAPTURE, SORTIE = sys.argv[1], sys.argv[2]

def b64(path):
    ext = path.rsplit(".", 1)[-1].lower()
    mime = {"png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "woff2": "font/woff2", "svg": "image/svg+xml"}[ext]
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()

def jpg(path, w=520, q=84):
    im = Image.open(path).convert("RGB")
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=q, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()

def encre(path, h=240):
    """Motif du site → encre noire sur transparent (le blanc du dessin devient transparent)."""
    im = Image.open(path).convert("RGBA")
    if im.height > h:
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    px = im.load()
    opaque = all(px[x, y][3] > 250 for x in range(0, im.width, 7) for y in range(0, im.height, 7))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); po = out.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            v = (255 - (0.3 * r + 0.59 * g + 0.11 * b)) if opaque else a
            v = 0 if v < 40 else min(255, int(v * 1.25))
            po[x, y] = (0, 0, 0, v)
    bb = out.getbbox()
    if bb: out = out.crop(bb)
    b = io.BytesIO(); out.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

MOTIFS = [("fleur2", "Fleur 1", "produits/catalogue/IMG_7707.jpg"), ("fleur3", "Fleur 2", "produits/catalogue/IMG_7706.jpg"),
          ("fleur4", "Fleur 3", "produits/catalogue/IMG_7705.jpg"), ("fleur5", "Fleur 4", "produits/catalogue/IMG_7705_8e43e2a1-3cba-4e9e-8eaf-c38765e67998.jpg"),
          ("coeur", "Cœur", "motifs/coeur.png"), ("etoile", "Étoile", "motifs/etoile.png"), ("infini", "Infini", "motifs/infini.png"),
          ("lune", "Lune", "motifs/lune.png"), ("soleil", "Soleil", "motifs/soleil.png")]
FINITIONS = [("argente", "Argenté", "collier_medaillon_modele_livre_a_graver_argente.jpg"),
             ("dore", "Doré", "collier_medaillon_modele_livre_a_graver_dore.jpg"),
             ("bicolore", "Doré et Argenté", "collier_medaillon_modele_livre_a_graver_dore_et_argente.jpg")]
POLICES = [("playfair", "Playfair", "Playfair Display"), ("great-vibes", "Great Vibes", "Great Vibes"), ("allura", "Allura", "Allura"),
           ("pacifico", "Pacifico", "Pacifico"), ("cinzel", "Cinzel", "Cinzel"), ("cinzel-deco", "Cinzel Decorative", "Cinzel Decorative"),
           ("montserrat", "Montserrat", "Montserrat"), ("inter", "Inter", "Inter")]
FONTES = {"Playfair Display": "playfair-display-ef05b3.woff2", "Inter": "inter-260c81.woff2", "Cinzel": "cinzel-e7ed1a.woff2",
          "Cinzel Decorative": "cinzel-decorative-281359.woff2", "Montserrat": "montserrat-311d35.woff2",
          "Great Vibes": "great-vibes-51c0e8.woff2", "Allura": "allura-9ff526.woff2", "Pacifico": "pacifico-d150e6.woff2"}
font_css = "".join(f"@font-face{{font-family:'Mlv {fam}';src:url({b64(os.path.join(PUB, 'createurs/polices', f))}) format('woff2');font-display:block}}" for fam, f in FONTES.items())

DATA = {"motifs": {k: {"nom": n, "src": encre(os.path.join(PUB, p))} for k, n, p in MOTIFS},
        "photos": {k: jpg(os.path.join(PUB, "produits", f)) for k, _, f in FINITIONS},
        "polices": {k: {"nom": n, "fam": f"Mlv {fam}"} for k, n, fam in POLICES},
        "base": 26.01, "barre": 28.90}

sh = coquille(CAPTURE)

coul_html = "".join(f'<button type="button" class="mlv-fin{" on" if k == "argente" else ""}" data-fin="{k}"><img alt="" src="{DATA["photos"][k]}"><b>{n}</b><span>28,90 € → 26,01 €</span></button>' for k, n, _ in FINITIONS)
motifs_html = '<button type="button" class="mlv-mo on" data-mo=""><span class="no">Aucun</span></button>' + "".join(
    f'<button type="button" class="mlv-mo" data-mo="{k}" aria-label="{n}"><img alt="" src="{DATA["motifs"][k]["src"]}"><small>{n}</small></button>' for k, n, _ in MOTIFS)
pol_html = "".join(f'<button type="button" class="mlv-pol{" on" if k == "great-vibes" else ""}" data-pol="{k}" style="font-family:\'Mlv {fam}\'">{n}</button>' for k, n, fam in POLICES)
PLACES = [("hg", "Haut gauche"), ("centre", "Centré en haut"), ("hd", "Haut droite"), ("bg", "Bas gauche"), ("bd", "Bas droite")]
places_html = "".join(f'<button type="button" class="mlv-pl" data-pl="{k}">{n}</button>' for k, n in PLACES)

MAIN = f"""
<main class="mlv"><div class="container">
<nav class="breadcrumb" style="font-size:.82rem;color:var(--ink-soft);padding:14px 0 6px"><a href="#">Accueil</a> › <a href="#">Boutique</a> › <a href="#">Bijoux</a></nav>
<div class="mlv-mq"><b>Maquette — rien n'est changé sur le site.</b> Le créateur du médaillon livre remplacerait les 4 blocs répétés (couverture, page 1, 2, 3). Mesures prises sur les photos du fournisseur : <b>18 × 24 mm</b>, fermoir en cœur en bas à droite de la couverture.</div>
<div class="mlv-layout">
  <div class="mlv-col">
    <div class="mlv-stage">
      <span class="mlv-tag" id="tag">Couverture · 18 × 24 mm</span>
      <div class="mlv-livre" id="livre"><svg id="scene" viewBox="0 0 300 380" role="img" aria-label="Votre médaillon livre"></svg></div>
      <div class="mlv-main" id="main" hidden aria-hidden="true"><span>👆</span><em id="main-txt">Touchez un coin pour placer le motif</em></div>
      <div class="mlv-pages" id="vignettes"></div>
    </div>
    <p class="mlv-aide">Aperçu indicatif : la gravure réelle est plus fine et plus nette que sur l'écran.</p>
  </div>
  <div>
    <p class="mlv-chemin">Boutique / Bijoux</p>
    <h1 class="mlv-titre">Collier médaillon livre à graver</h1>
    <p class="mlv-acc">Un médaillon qui s'ouvre comme un petit livre : une couverture et 3 pages à graver.</p>
    <div class="mlv-prix"><s>28,90 €</s> <b>26,01 €</b> <span>-10%</span></div>

    <div class="mlv-carte">
      <div class="mlv-et"><b>1</b> La finition</div>
      <div class="mlv-fins">{coul_html}</div>

      <div class="mlv-et"><b>2</b> Votre médaillon, page par page <span>touchez une page pour la graver</span></div>
      <div class="mlv-tabs" id="tabs"></div>

      <div class="mlv-ed">
        <label class="mlv-champ"><span id="lab-texte">Texte de la couverture <em>(+3 €)</em></span>
          <input id="texte" maxlength="30" placeholder="Ex. un prénom, une date, « Pour toujours »" autocomplete="off"><small id="cpt">0/30</small></label>
        <div class="mlv-sous">Motif <span id="lab-motif">(le 1er motif du médaillon est offert, les suivants +3 €)</span></div>
        <div class="mlv-mos" id="motifs">{motifs_html}</div>
        <div class="mlv-sous" id="pl-titre" hidden>Où mettre le motif ? <span>(ou touchez la page, à gauche)</span></div>
        <div class="mlv-pls" id="places" hidden>{places_html}</div>
        <button type="button" class="mlv-suiv" id="suivante">Page suivante →</button>
      </div>

      <div class="mlv-et"><b>3</b> L'écriture <span>pour tout le médaillon</span></div>
      <div class="mlv-pols">{pol_html}</div>
      <label class="mlv-champ" style="margin-top:10px"><span>Langue de la gravure</span>
        <select><option>Français (par défaut)</option><option>Une autre langue…</option></select><small>Vos textes sont gravés tels que vous les écrivez.</small></label>

      <div class="mlv-recap"><div class="mlv-et" style="margin-top:4px"><b>✓</b> Votre médaillon</div><ul id="recap"></ul>
        <div class="mlv-total"><span>Total</span><b id="total">26,01 €</b></div></div>
      <button type="button" class="btn btn-gold mlv-pan" id="panier">Ajouter au panier</button>
      <button type="button" class="mlv-vierge" id="vierge">↺ Tout effacer</button>
    </div>
  </div>
</div>

<section class="mlv-atelier" id="atelier" hidden>
  <h2>Ce que l'atelier reçoit <small>(dans Gestion, avec la commande)</small></h2>
  <p>① Chaque page prête à graver, en noir sur blanc, à la taille du médaillon (18 × 24 mm) · ② chaque morceau seul (texte, motif), avec la page, la place et l'écriture.</p>
  <div class="mlv-fics" id="fics"></div>
</section>
</div></main>"""

CSS = r"""
.mlv{--or:#b8923c;padding-bottom:30px}
.mlv .mlv-mq{background:#fdf6e8;border:1px dashed #d9bf7f;border-radius:12px;padding:10px 12px;margin:6px 0 14px;font-size:.84rem;color:#5a4a1d;line-height:1.45}
.mlv .mlv-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:36px;align-items:start}
.mlv .mlv-col{position:sticky;top:calc(var(--mlv-top,0px) + 12px);align-self:start}
.mlv .mlv-stage{position:relative;background:radial-gradient(120% 90% at 50% 30%,#fff 0%,#f4efe6 100%);border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:var(--shadow)}
.mlv .mlv-livre{perspective:1200px;padding:34px 0 4px}
.mlv svg#scene{display:block;width:100%;max-height:min(520px,calc(100vh - var(--mlv-top,0px) - 240px));margin:0 auto;transform-origin:16% 50%;touch-action:manipulation}
.mlv svg#scene.tourne{animation:mlvTourne .38s ease}
@keyframes mlvTourne{0%{transform:rotateY(0)}45%{transform:rotateY(-78deg)}55%{transform:rotateY(-78deg)}100%{transform:rotateY(0)}}
.mlv .mlv-tag{position:absolute;left:12px;top:12px;background:rgba(255,253,249,.92);border:1px solid var(--line);border-radius:999px;padding:4px 11px;font-size:.74rem;font-weight:700;color:#5a4318;z-index:2}
.mlv .mlv-pages{display:flex;gap:8px;justify-content:center;padding:8px 10px 12px;border-top:1px solid var(--line);background:#fffdf9}
.mlv .mlv-pages button{border:1.5px solid var(--line);background:#fff;border-radius:10px;padding:4px 4px 3px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;font-size:.68rem;font-weight:600;color:var(--ink);position:relative}
.mlv .mlv-pages button svg{width:42px;height:54px;display:block}
.mlv .mlv-pages button.on{border-color:var(--or);background:#fbf3df}
.mlv .mlv-pages button i{position:absolute;right:-5px;top:-5px;width:16px;height:16px;border-radius:50%;background:#2f7a3b;color:#fff;font-size:.6rem;font-style:normal;display:flex;align-items:center;justify-content:center}
.mlv .mlv-aide{font-size:.76rem;color:var(--ink-soft);font-style:italic;text-align:center;margin:8px 0 0}
.mlv .mlv-main{position:absolute;z-index:3;pointer-events:none;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-10%);transition:left .55s ease,top .55s ease}
.mlv .mlv-main[hidden]{display:none!important}
.mlv .mlv-main span{font-size:36px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35));animation:mlvAppui 1.1s ease-in-out infinite}
.mlv .mlv-main em{margin-top:3px;background:rgba(43,38,32,.86);color:#fff;border-radius:999px;padding:4px 10px;font-size:.74rem;font-weight:600;white-space:nowrap}
@keyframes mlvAppui{0%,100%{transform:scale(1)}50%{transform:scale(.86) translateY(3px)}}
.mlv .mlv-chemin{font-size:.8rem;color:var(--ink-soft);margin:0}
.mlv .mlv-titre{font-family:var(--font-display);font-size:clamp(1.5rem,3vw,2rem);line-height:1.15;margin:4px 0 6px;text-wrap:balance}
.mlv .mlv-acc{color:var(--ink-soft);margin:0 0 8px;line-height:1.45}
.mlv .mlv-prix{font-size:1.4rem;margin:4px 0 14px}.mlv .mlv-prix s{color:var(--ink-soft);font-size:1.05rem}.mlv .mlv-prix b{color:#b0412e}
.mlv .mlv-prix span{background:#b0412e;color:#fff;border-radius:999px;padding:2px 8px;font-size:.72rem;font-weight:700;vertical-align:middle}
.mlv .mlv-carte{background:var(--paper,#fffdf9);border:1px solid var(--line);border-radius:16px;padding:16px}
.mlv .mlv-et{display:flex;align-items:center;gap:8px;font-weight:700;font-size:.92rem;margin:14px 0 8px;flex-wrap:wrap}
.mlv .mlv-et:first-child{margin-top:0}
.mlv .mlv-et b{width:24px;height:24px;border-radius:50%;background:var(--or);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:.78rem}
.mlv .mlv-et span{font-weight:500;color:var(--ink-soft);font-size:.8rem}
.mlv .mlv-fins{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.mlv .mlv-fin{border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:5px;cursor:pointer;font:inherit;font-size:.74rem;display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--ink)}
.mlv .mlv-fin img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}
.mlv .mlv-fin span{font-size:.66rem;color:var(--ink-soft)}
.mlv .mlv-fin.on{border-color:var(--or);background:#fbf3df;box-shadow:0 0 0 2px rgba(201,161,78,.22)}
.mlv .mlv-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.mlv .mlv-tab{border:1.5px solid var(--line);background:#fff;border-radius:10px;padding:7px 4px;cursor:pointer;font:inherit;font-size:.78rem;font-weight:700;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0}
.mlv .mlv-tab small{font-weight:500;font-size:.66rem;color:var(--ink-soft);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mlv .mlv-tab.on{border-color:var(--or);background:#fbf3df}
.mlv .mlv-tab.fait small{color:#2f7a3b}
.mlv .mlv-ed{border:1px solid var(--line);border-radius:12px;background:#fff;padding:12px;margin-top:10px}
.mlv .mlv-champ{display:flex;flex-direction:column;gap:4px;font-size:.82rem;font-weight:600;color:var(--ink-soft)}
.mlv .mlv-champ em{font-style:normal;font-weight:500}
.mlv .mlv-champ input,.mlv .mlv-champ select{font:inherit;font-size:16px;padding:9px 11px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink)}
.mlv .mlv-champ small{font-weight:500;color:var(--ink-soft);font-size:.72rem;text-align:right}
.mlv .mlv-sous{font-size:.8rem;font-weight:700;color:#5a4318;margin:10px 0 6px}
.mlv .mlv-sous span{font-weight:500;color:var(--ink-soft)}
.mlv .mlv-mos{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:6px}
.mlv .mlv-mo{border:1.5px solid var(--line);border-radius:10px;background:#fff;aspect-ratio:1;cursor:pointer;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:inherit}
.mlv .mlv-mo img{max-width:70%;max-height:64%;object-fit:contain}
.mlv .mlv-mo small{font-size:.58rem;color:var(--ink-soft)}
.mlv .mlv-mo .no{font-size:.72rem;color:var(--ink-soft)}
.mlv .mlv-mo.on{border-color:var(--or);background:#fbf3df}
.mlv .mlv-pls{display:flex;gap:6px;flex-wrap:wrap}
.mlv .mlv-pl{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:5px 10px;font:inherit;font-size:.76rem;font-weight:600;cursor:pointer;color:var(--ink)}
.mlv .mlv-pl.on{border-color:var(--or);background:#fbf3df}
.mlv .mlv-suiv{margin-top:12px;width:100%;font:inherit;font-size:.84rem;font-weight:700;border:1.5px dashed var(--or);background:#fffaf0;color:#5a4318;border-radius:10px;padding:9px;cursor:pointer}
.mlv .mlv-pols{display:flex;gap:6px;flex-wrap:wrap}
.mlv .mlv-pol{border:1.5px solid var(--line);background:#fff;border-radius:10px;padding:6px 10px;font-size:1.02rem;cursor:pointer;color:var(--ink)}
.mlv .mlv-pol.on{border-color:var(--or);background:#fbf3df}
.mlv .mlv-recap{margin-top:14px;border-top:1px solid var(--line);padding-top:6px}
.mlv .mlv-recap ul{margin:0;padding-left:18px;font-size:.84rem;line-height:1.6}
.mlv .mlv-recap li.vide{list-style:none;margin-left:-18px;color:var(--ink-soft)}
.mlv .mlv-total{display:flex;justify-content:space-between;font-weight:700;margin-top:8px;font-size:1rem}
.mlv .mlv-pan{width:100%;margin-top:12px}
.mlv .mlv-vierge{display:block;margin:10px 0 0 auto;font:inherit;font-size:.78rem;border:1px solid var(--line);background:#fff;color:var(--ink-soft);border-radius:999px;padding:5px 12px;cursor:pointer}
.mlv .mlv-atelier{margin-top:26px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px}
.mlv .mlv-atelier h2{font-family:var(--font-display);font-size:1.25rem;margin:0 0 4px}.mlv .mlv-atelier h2 small{font-family:var(--font-body);font-size:.8rem;color:var(--ink-soft);font-weight:500}
.mlv .mlv-atelier p{font-size:.84rem;color:var(--ink-soft);margin:0 0 10px}
.mlv .mlv-fics{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.mlv .mlv-fics figure{margin:0;border:1px solid var(--line);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:5px;font-size:.74rem;min-width:0}
.mlv .mlv-fics figure img{width:100%;height:120px;object-fit:contain;background:#fff;border:1px solid #f0e8d8;border-radius:6px}
.mlv .mlv-fics figure b{font-size:.8rem}
.mlv .mlv-fics h3{grid-column:1/-1;font-size:.86rem;margin:6px 0 0}
@media (max-width:860px){
  .mlv .mlv-layout{grid-template-columns:minmax(0,1fr);gap:16px}
  .mlv .mlv-col{display:contents}
  .mlv .mlv-stage{position:sticky;top:var(--mlv-top,0px);z-index:20;margin:0 -16px;border-radius:0 0 18px 18px;border-left:0;border-right:0;box-shadow:0 8px 18px rgba(43,38,32,.14)}
  .mlv .mlv-livre{padding:26px 0 0}
  .mlv svg#scene{max-height:30vh}
  .mlv .mlv-pages{padding:5px 6px 7px;gap:5px}
  .mlv .mlv-pages button svg{width:28px;height:36px}
  .mlv .mlv-aide{display:none}
  .mlv .mlv-tag{font-size:.66rem;top:8px;left:8px;padding:3px 8px}
}
"""

JS = r"""
const D = __DATA__;
const NOMS = ["Couverture", "Page 1", "Page 2", "Page 3"];
const PLN = {hg: "haut gauche", hd: "haut droite", bg: "bas gauche", bd: "bas droite", centre: "centré en haut"};
const st = {fin: "argente", face: 0, pol: "great-vibes", faces: [0, 1, 2, 3].map(() => ({t: "", m: "", pl: "hd"})), mainVue: false, mainFaite: false};
const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const eur = (n) => n.toFixed(2).replace(".", ",") + " €";
(function sousEntete(){ const f = () => { const h = document.querySelector("header"); const t = h && getComputedStyle(h).position === "sticky" ? h.getBoundingClientRect().height : 0; document.documentElement.style.setProperty("--mlv-top", t + "px"); }; f(); addEventListener("resize", f); })();

// Métal : argenté, doré ; « doré et argenté » = couverture argentée, pages dorées (comme la photo du fournisseur).
const METAL = {argente: ["#fbfbfc", "#d9dade", "#b9bbc1", "#eceef1"], dore: ["#fff1c4", "#e9c35e", "#c99a2e", "#f6dc8c"]};
const metalDe = (i) => st.fin === "bicolore" ? (i === 0 ? "argente" : "dore") : st.fin;
const ENCRE = {argente: "#2a2622", dore: "#3d2a07"};

// Page = 18 × 24 mm → 180 × 240 dans le dessin ; zone gravable avec une marge, fermoir cœur en bas à droite de la couverture.
const PX = 60, PY = 80, PW = 180, PH = 240;
const ZONE = (i) => ({x: PX + 16, y: PY + 16, w: PW - 32, h: PH - 32});
const PLACE = (i, pl, s) => {
  const z = ZONE(i);
  return {hg: [z.x, z.y], hd: [z.x + z.w - s, z.y], bg: [z.x, z.y + z.h - s - (i === 0 ? 0 : 0)], bd: [z.x + z.w - s - (i === 0 ? 26 : 0), z.y + z.h - s - (i === 0 ? 30 : 0)], centre: [z.x + (z.w - s) / 2, z.y]}[pl];
};
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

function defs(svg, id) {
  const d = el("defs", {}, svg);
  for (const k of ["argente", "dore"]) {
    const g = el("linearGradient", {id: `${id}-${k}`, x1: "0", y1: "0", x2: "1", y2: "1"}, d);
    METAL[k].forEach((c, j) => el("stop", {offset: [0, .45, .8, 1][j], "stop-color": c}, g));
  }
  const f = el("filter", {id: `${id}-ombre`, x: "-20%", y: "-20%", width: "140%", height: "140%"}, d);
  el("feDropShadow", {dx: "0", dy: "6", stdDeviation: "7", "flood-color": "#5a4318", "flood-opacity": ".25"}, f);
}

// Le texte : une, deux ou trois lignes, la plus grande taille qui tient dans la zone.
function lignes(svg, t, fam, maxW, maxH) {
  const mots = t.split(/\s+/).filter(Boolean); if (!mots.length) return {l: [], fs: 0};
  const mes = el("text", {"font-family": fam, "font-size": 40, x: -999, y: -999}, svg);
  const larg = (s) => { mes.textContent = s; return mes.getComputedTextLength(); };
  let best = {l: [t], fs: 6};
  for (let n = 1; n <= 3; n++) {
    if (n > mots.length) break;
    const cible = larg(t) / n; const ls = []; let cur = "";
    for (const m of mots) { const e = cur ? cur + " " + m : m; if (cur && larg(e) > cible * 1.15 && ls.length < n - 1) { ls.push(cur); cur = m; } else cur = e; }
    ls.push(cur);
    const w = Math.max(...ls.map(larg)) / 40; const fs = Math.min(maxW / Math.max(w, .01), maxH / (ls.length * 1.25), 46);
    if (fs > best.fs + 1) best = {l: ls, fs};
  }
  mes.remove();
  return best;
}

function dessinerFace(svg, i, id, opts = {}) {
  const f = st.faces[i], k = metalDe(i), ink = opts.fichier ? "#000" : ENCRE[k];
  const g = el("g", {}, svg);
  if (!opts.fichier) {
    // charnière (dos du livre) à gauche, petits anneaux dorés comme sur la photo
    for (let r = 0; r < 6; r++) el("rect", {x: PX - 22, y: PY + 6 + r * 38, width: 22, height: 34, rx: 6, fill: `url(#${id}-dore)`, stroke: "#a77d22", "stroke-width": 1}, g);
    el("rect", {x: PX, y: PY, width: PW, height: PH, rx: 12, fill: `url(#${id}-${k})`, stroke: k === "dore" ? "#b48a2b" : "#a9abb2", "stroke-width": 1.5, filter: `url(#${id}-ombre)`}, g);
    el("rect", {x: PX + 6, y: PY + 6, width: PW - 12, height: PH - 12, rx: 9, fill: "none", stroke: "rgba(255,255,255,.55)", "stroke-width": 1}, g);
    if (i === 0) { // fermoir cœur en bas à droite
      el("path", {d: `M${PX + PW - 30} ${PY + PH - 26} c-8 -6 -12 -10 -12 -15 a6 6 0 0 1 12 -2 a6 6 0 0 1 12 2 c0 5 -4 9 -12 15z`, fill: `url(#${id}-${k === "dore" ? "argente" : "dore"})`, stroke: "#8f7330", "stroke-width": .8}, g);
      el("circle", {cx: PX + PW - 12, cy: PY + PH - 40, r: 5, fill: "none", stroke: "#8f7330", "stroke-width": 2}, g);
    } else el("text", {x: PX + PW - 10, y: PY + PH - 9, "text-anchor": "end", "font-size": 9, fill: "rgba(0,0,0,.25)", "font-family": "Inter, sans-serif"}, g).textContent = NOMS[i];
  }
  const z = ZONE(i);
  const s = 46; let haut = z.y, bas = z.y + z.h;
  if (f.m) {
    const [x, y] = PLACE(i, f.pl, s);
    el("image", {href: D.motifs[f.m].src, x, y, width: s, height: s, preserveAspectRatio: "xMidYMid meet", opacity: opts.fichier ? 1 : .86, style: opts.fichier ? "" : "mix-blend-mode:multiply"}, g);
    if (f.pl === "centre" || f.pl === "hg" || f.pl === "hd") haut = z.y + s + 6;
    if (f.pl === "bg" || f.pl === "bd") bas = z.y + z.h - s - 6;
  }
  if (i === 0) bas = Math.min(bas, PY + PH - 46);
  if (f.t) {
    const fam = `'${D.polices[st.pol].fam}'`;
    const L = lignes(svg, f.t, fam, z.w, bas - haut);
    const lh = L.fs * 1.18, y0 = (haut + bas) / 2 - (L.l.length - 1) * lh / 2;
    L.l.forEach((ln, j) => { el("text", {x: z.x + z.w / 2, y: y0 + j * lh, "text-anchor": "middle", "dominant-baseline": "middle", "font-family": fam, "font-size": L.fs, fill: ink, opacity: opts.fichier ? 1 : .9}, g).textContent = ln; });
  } else if (!f.m && !opts.fichier && !opts.mini) {
    el("text", {x: z.x + z.w / 2, y: z.y + z.h / 2, "text-anchor": "middle", "font-size": 12, fill: "rgba(0,0,0,.35)", "font-family": "Inter, sans-serif"}, g).textContent = "Rien de gravé ici";
  }
  // places du motif (pointillés) : on touche la page pour y mettre le motif
  if (opts.places && f.m) for (const pl of ["hg", "centre", "hd", "bg", "bd"]) {
    const [x, y] = PLACE(i, pl, s);
    const c = el("rect", {x: x - 3, y: y - 3, width: s + 6, height: s + 6, rx: 10, fill: pl === f.pl ? "rgba(184,146,60,.10)" : "rgba(255,255,255,.01)", stroke: pl === f.pl ? "#b8923c" : "rgba(120,95,40,.45)", "stroke-width": pl === f.pl ? 2 : 1.2, "stroke-dasharray": "5 4", style: "cursor:pointer", "data-pl": pl}, g);
    c.addEventListener("click", () => { f.pl = pl; st.mainFaite = true; $("main").hidden = true; tout(); });
  }
}

function scene() {
  const svg = $("scene"); svg.innerHTML = ""; defs(svg, "s");
  dessinerFace(svg, st.face, "s", {places: true});
  $("tag").textContent = `${NOMS[st.face]} · 18 × 24 mm · ${st.fin === "argente" ? "argenté" : st.fin === "dore" ? "doré" : (st.face === 0 ? "couverture argentée" : "page dorée")}`;
}
function vignettes() {
  $("vignettes").innerHTML = "";
  NOMS.forEach((n, i) => {
    const b = document.createElement("button"); b.type = "button"; if (i === st.face) b.className = "on";
    const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "30 70 220 260");
    b.appendChild(s); $("vignettes").appendChild(b); // dans la page AVANT de dessiner : sinon le texte ne se mesure pas
    defs(s, "v" + i); dessinerFace(s, i, "v" + i, {mini: true});
    b.insertAdjacentHTML("beforeend", `<span>${n}</span>${st.faces[i].t || st.faces[i].m ? "<i>✓</i>" : ""}`);
    b.onclick = () => choisirFace(i);
  });
}
function prix() {
  const textes = st.faces.filter((f) => f.t.trim()).length;
  const motifs = st.faces.filter((f) => f.m).length;
  return {textes, motifs, gravure: textes * 3 + Math.max(0, motifs - 1) * 3};
}
function tabs() {
  $("tabs").innerHTML = "";
  let mOrdre = 0;
  NOMS.forEach((n, i) => {
    const f = st.faces[i]; const b = document.createElement("button"); b.type = "button";
    b.className = "mlv-tab" + (i === st.face ? " on" : "") + (f.t || f.m ? " fait" : "");
    let p = 0; if (f.t.trim()) p += 3; if (f.m) { if (mOrdre > 0) p += 3; mOrdre++; }
    b.innerHTML = `${n}<small>${f.t || f.m ? (f.t ? "« " + f.t + " »" : D.motifs[f.m].nom) + (p ? " · +" + p + " €" : " · offert") : "vide"}</small>`;
    b.onclick = () => choisirFace(i); $("tabs").appendChild(b);
  });
}
function recap() {
  const P = prix(); let mOrdre = 0; const li = [];
  st.faces.forEach((f, i) => {
    if (!f.t.trim() && !f.m) return;
    const bouts = [];
    if (f.t.trim()) bouts.push(`« ${f.t.trim()} » (+3 €)`);
    if (f.m) { bouts.push(`motif ${D.motifs[f.m].nom.toLowerCase()} ${PLN[f.pl]} (${mOrdre ? "+3 €" : "offert"})`); mOrdre++; }
    li.push(`<li><b>${NOMS[i]}</b> : ${bouts.join(" + ")}</li>`);
  });
  $("recap").innerHTML = li.length ? li.join("") + `<li>Écriture : ${D.polices[st.pol].nom}</li>` : '<li class="vide">Rien de gravé pour l\'instant : le médaillon peut aussi s\'offrir sans gravure.</li>';
  $("total").textContent = eur(D.base + P.gravure);
}
function editeur() {
  const f = st.faces[st.face];
  $("lab-texte").innerHTML = `Texte ${st.face === 0 ? "de la couverture" : "de la " + NOMS[st.face].toLowerCase()} <em>(+3 €)</em>`;
  if ($("texte").value !== f.t) $("texte").value = f.t;
  $("cpt").textContent = `${f.t.length}/30`;
  document.querySelectorAll(".mlv-mo").forEach((b) => b.classList.toggle("on", b.dataset.mo === f.m));
  $("places").hidden = $("pl-titre").hidden = !f.m;
  document.querySelectorAll(".mlv-pl").forEach((b) => b.classList.toggle("on", b.dataset.pl === f.pl));
  $("suivante").textContent = st.face < 3 ? `${NOMS[st.face + 1]} →` : "C'est fini : voir le récapitulatif ↓";
}
function tout() { scene(); vignettes(); tabs(); editeur(); recap(); }
function choisirFace(i) {
  if (i === st.face) return;
  st.face = i; const s = $("scene"); s.classList.remove("tourne"); void s.getBoundingClientRect(); s.classList.add("tourne");
  setTimeout(tout, 170); vignettes(); tabs(); editeur();
}
// La main : la 1re fois qu'un motif est posé, elle va de place en place sur la page.
function main() {
  if (st.mainFaite || st.mainVue) return; st.mainVue = true;
  const m = $("main"), svg = $("scene"); const ordre = ["hg", "hd", "bd", "bg", "centre"]; let k = 0;
  const aller = () => {
    if (st.mainFaite) { m.hidden = true; return; }
    const c = svg.querySelector(`[data-pl="${ordre[k % ordre.length]}"]`); if (!c) { m.hidden = true; return; }
    const r = c.getBoundingClientRect(), s = m.parentElement.getBoundingClientRect();
    m.style.left = (r.left - s.left + r.width / 2) + "px"; m.style.top = (r.top - s.top + r.height / 2) + "px"; m.hidden = false;
    k++; if (k < 11) setTimeout(aller, 900); else m.hidden = true;
  };
  setTimeout(aller, 350);
}
$("scene").addEventListener("pointerdown", () => { st.mainFaite = true; $("main").hidden = true; });
if (window.matchMedia && matchMedia("(pointer: fine)").matches) $("main-txt").textContent = "Cliquez un coin pour placer le motif";

$("texte").addEventListener("input", (e) => { st.faces[st.face].t = e.target.value; scene(); vignettes(); tabs(); recap(); $("cpt").textContent = `${e.target.value.length}/30`; });
$("texte").addEventListener("focus", () => { if (innerWidth <= 860) $("scene").scrollIntoView({block: "nearest"}); });
document.querySelectorAll(".mlv-mo").forEach((b) => b.onclick = () => { const f = st.faces[st.face]; f.m = b.dataset.mo; tout(); if (f.m) main(); });
document.querySelectorAll(".mlv-pl").forEach((b) => b.onclick = () => { st.faces[st.face].pl = b.dataset.pl; st.mainFaite = true; $("main").hidden = true; tout(); });
document.querySelectorAll(".mlv-pol").forEach((b) => b.onclick = () => { st.pol = b.dataset.pol; document.querySelectorAll(".mlv-pol").forEach((x) => x.classList.toggle("on", x === b)); tout(); });
document.querySelectorAll(".mlv-fin").forEach((b) => b.onclick = () => { st.fin = b.dataset.fin; document.querySelectorAll(".mlv-fin").forEach((x) => x.classList.toggle("on", x === b)); tout(); });
$("suivante").onclick = () => { if (st.face < 3) choisirFace(st.face + 1); else $("recap").scrollIntoView({block: "center", behavior: "smooth"}); };
$("vierge").onclick = (ev) => { const b = ev.currentTarget; if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = "Tout effacer ? Touchez encore"; setTimeout(() => { delete b.dataset.sur; b.textContent = "↺ Tout effacer"; }, 3000); return; }
  delete b.dataset.sur; b.textContent = "↺ Tout effacer"; st.faces.forEach((f) => { f.t = ""; f.m = ""; f.pl = "hd"; }); st.face = 0; tout(); };

// « Ajouter au panier » (maquette) : montre ce que l'atelier recevra dans Gestion.
async function png(svgEl, w, h) {
  const xml = new XMLSerializer().serializeToString(svgEl).replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg"`);
  const fonts = [...document.querySelectorAll("style")].map((s) => s.textContent).join("").match(/@font-face\{font-family:'Mlv [^}]*\}/g) || [];
  const avec = xml.replace(/(<svg[^>]*>)/, `$1<style>${fonts.join("")}</style>`);
  const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(avec);
  await img.decode().catch(() => {});
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
  return c.toDataURL("image/png");
}
$("panier").onclick = async () => {
  const fics = $("fics"); fics.innerHTML = "<h3>① Prêt à graver, page par page (noir sur blanc, 18 × 24 mm)</h3>"; let n = 0;
  for (let i = 0; i < 4; i++) {
    const f = st.faces[i]; if (!f.t.trim() && !f.m) continue; n++;
    const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", `${PX} ${PY} ${PW} ${PH}`); s.setAttribute("width", 360); s.setAttribute("height", 480);
    document.body.appendChild(s); dessinerFace(s, i, "f" + i, {fichier: true}); const u = await png(s, 360, 480); s.remove();
    fics.insertAdjacentHTML("beforeend", `<figure><img alt="" src="${u}"><b>${NOMS[i]}</b><span>Fichier à graver · ⬇ Télécharger</span></figure>`);
  }
  if (!n) { fics.insertAdjacentHTML("beforeend", "<p>Rien à graver : le médaillon part sans gravure.</p>"); }
  else {
    fics.insertAdjacentHTML("beforeend", "<h3>② Chaque morceau seul</h3>");
    let mOrdre = 0;
    st.faces.forEach((f, i) => {
      if (f.t.trim()) fics.insertAdjacentHTML("beforeend", `<figure><div style="height:120px;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid #f0e8d8;border-radius:6px;font-family:'${D.polices[st.pol].fam}';font-size:26px;text-align:center;padding:4px;overflow:hidden">${f.t.replace(/</g, "&lt;")}</div><b>Texte « ${f.t.replace(/</g, "&lt;")} »</b><span>${NOMS[i]} · écriture ${D.polices[st.pol].nom} · ⬇ Télécharger</span></figure>`);
      if (f.m) { fics.insertAdjacentHTML("beforeend", `<figure><img alt="" src="${D.motifs[f.m].src}"><b>Motif ${D.motifs[f.m].nom}</b><span>${NOMS[i]}, ${PLN[f.pl]} · ${mOrdre ? "+3 €" : "offert"} · ⬇ Télécharger</span></figure>`); mOrdre++; }
    });
  }
  $("atelier").hidden = false; $("atelier").scrollIntoView({behavior: "smooth", block: "start"});
};

Promise.allSettled(Object.values(D.polices).map((p) => document.fonts.load(`40px '${p.fam}'`))).then(() => { tout(); window.__pret = true; });
"""

page = f"""<title>Médaillon livre, créateur</title>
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
