# -*- coding: utf-8 -*-
"""MAQUETTE « GOBELET : CE QU'IL FAUT GRAVER, PRÊT ET EN MORCEAUX » — Gestion, fiche commande (30/11/2026, gérant :
« si j'ai une commande pour le gobelet dans admin je veux exactement ce qu'elle veut … que tu prépares … si elle veut un
prénom dedans … tu prépares, tu me le donnes et que moi j'ai accès aussi de mon côté pour télécharger » puis « je veux
… préparer, et [les morceaux] pour que je le fasse moi-même si tu l'as mal fait » → « Oui »). RIEN en ligne.
① ce qui existe déjà : l'image de chaque côté + le fichier assemblé prêt à graver, par côté, + le texte tout autour ;
② NOUVEAU : chaque morceau seul (dessin, cadre / lettre, chaque texte dans son écriture, photo d'origine + photo préparée),
avec le côté, l'endroit, l'écriture, et son bouton « Télécharger ».
Données = la vraie commande d'essai du 29/11 (crème : dessin 48 + « Camille » face, lettre J + « Jade » côté droit,
« Pour toujours » tout autour), images reprises du site. La photo est un exemple.
Usage : python3 tools/maquettes/gobelet-gestion-morceaux.py <dossier css du site> <dossier images de la commande> <sortie.html>"""
import base64, io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gestion_coquille import css_site, shell
from PIL import Image

css_dir, imgs, sortie = sys.argv[1], sys.argv[2], sys.argv[3]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
PUB = os.path.join(ROOT, "public")

def data(path, mime=None):
    mime = mime or {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp", "woff2": "font/woff2"}[path.rsplit(".", 1)[-1]]
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()

def noir(path):
    """Un dessin du site (doré sur transparent) en encre noire sur blanc, comme un fichier à graver."""
    im = Image.open(path).convert("RGBA")
    a = im.split()[3]
    out = Image.new("L", im.size, 255)
    out.paste(0, mask=a)
    b = io.BytesIO(); out.save(b, "PNG")
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

def photo_trame(path):
    """Photo d'exemple préparée en points (noir / blanc tramé), comme le gobelet la grave."""
    im = Image.open(path).convert("L")
    im.thumbnail((420, 420))
    im = im.convert("1")  # tramage Floyd-Steinberg
    b = io.BytesIO(); im.convert("L").save(b, "PNG")
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

I = lambda n: os.path.join(imgs, n)
FACE, GAUCHE, DROITE = data(I("face.jpg")), data(I("gauche.jpg")), data(I("droite.jpg"))
F_FACE, F_DROITE, F_TOUR = data(I("ffichier.png")), data(I("dfichier.png")), data(I("tour.png"))
D48 = noir(os.path.join(PUB, "produits/gobelet/dessins/48.webp"))
LJ = noir(os.path.join(PUB, "produits/gobelet/lettres/J.png"))
PH = os.path.join(PUB, "createurs/musique/photo-exemple.jpg")
PH_ORIG, PH_TRAME = data(PH), photo_trame(PH)
GV = data(os.path.join(PUB, "createurs/polices/great-vibes-51c0e8.woff2"))

def bouton(nom):
    return f'<button type="button" class="gm-dl" data-nom="{nom}">⬇ Télécharger</button>'

def morceau(img, titre, details, nom, txt=None):
    vis = f'<img src="{img}" alt="">' if img else f'<canvas class="gm-txt" data-texte="{txt}" width="600" height="200"></canvas>'
    return f"""<div class="gm-m"><div class="gm-vis">{vis}</div><div class="gm-mt">{titre}</div>
<div class="gm-md">{details}</div>{bouton(nom)}</div>"""

ligne = lambda cote, endroit, extra="": f"<span><b>Côté :</b> {cote}</span><span><b>Endroit :</b> {endroit}</span>{extra}"
ecr = '<span><b>Écriture :</b> Great Vibes</span>'

MORCEAUX = "".join([
    morceau(D48, "Dessin n° 48 (papillon)", ligne("Face", "au milieu"), "gobelet-dessin-48.png"),
    morceau(None, "Texte « Camille »", ligne("Face", "en haut", ecr), "gobelet-texte-camille.png", "Camille"),
    morceau(LJ, "Lettre fleurie J", ligne("Côté droit", "au milieu"), "gobelet-lettre-J.png"),
    morceau(None, "Prénom « Jade » (posé sur la lettre J)", ligne("Côté droit", "au milieu, sur la lettre", ecr), "gobelet-prenom-jade.png", "Jade"),
    morceau(None, "Texte tout autour « Pour toujours »", ligne("Tout autour", "en bas", ecr), "gobelet-tour-pour-toujours.png", "Pour toujours"),
])

BODY = f"""
<div class="gm">
  <div class="gm-mq"><b>Maquette — rien n'est changé sur le site.</b> La fiche d'une commande de gobelet dans Gestion. ① existe déjà ; ② est nouveau. Dans la maquette, les boutons « Télécharger » ne téléchargent pas.</div>
  <div class="gm-carte">
    <div class="gm-tete"><img src="{FACE}" alt=""><div><div class="gm-prod">Gobelet isotherme gravé 40 oz — Crème</div><div class="gm-sous">Commande d'essai · 4 gravures · 59,90 €</div></div></div>

    <h3 class="gm-h">① Prêt à graver <span>(tout assemblé et placé, comme la cliente l'a créé)</span></h3>
    <div class="gm-cotes">
      <div class="gm-cote"><div class="gm-cl">Face</div><img src="{FACE}" alt=""><img class="gm-f" src="{F_FACE}" alt="">{bouton("gobelet-face.png")}</div>
      <div class="gm-cote"><div class="gm-cl">Côté gauche</div><img src="{GAUCHE}" alt=""><div class="gm-rien">Rien à graver de ce côté</div></div>
      <div class="gm-cote"><div class="gm-cl">Côté droit</div><img src="{DROITE}" alt=""><img class="gm-f" src="{F_DROITE}" alt="">{bouton("gobelet-cote-droit.png")}</div>
    </div>
    <div class="gm-tour"><div class="gm-cl">Tout autour, en bas : « Pour toujours » (déroulé sur tout le tour)</div><img src="{F_TOUR}" alt="">{bouton("gobelet-tout-autour.png")}</div>

    <h3 class="gm-h">② Les morceaux séparés <span>— pour le refaire vous-même si le fichier assemblé ne va pas</span></h3>
    <div class="gm-ms">{MORCEAUX}</div>
    <button type="button" class="gm-tout">⬇ Tout télécharger (les fichiers prêts + tous les morceaux, dans un seul dossier)</button>

    <h3 class="gm-h">Si la cliente a mis une photo <span>(exemple)</span></h3>
    <div class="gm-ms">
      {morceau(PH_ORIG, "Photo de la cliente, d'origine", ligne("Face", "au milieu"), "gobelet-photo-origine.jpg")}
      {morceau(PH_TRAME, "La même photo préparée pour graver (en points)", ligne("Face", "au milieu"), "gobelet-photo-preparee.png")}
    </div>
  </div>
</div>"""

CSS = f"""
/* la coquille de 04/11 : icônes et police à leur taille d'aujourd'hui */
body,.ash{{font-family:Inter,system-ui,-apple-system,sans-serif}}
.ash-side svg,.ash-top svg,.ash-tabs svg,.ash-sfind svg{{width:18px;height:18px;flex:none}}
.ash-sfind{{min-height:0}}
@font-face{{font-family:'Gm Great Vibes';src:url({GV}) format('woff2');font-display:block}}
.gm{{max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:14px}}
.gm-mq{{background:#fdf6e8;border:1px dashed #d9bf7f;border-radius:12px;padding:10px 12px;font-size:.84rem;color:#5a4a1d;line-height:1.45}}
.gm-carte{{background:#fff;border:1px solid #eadfca;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px}}
.gm-tete{{display:flex;gap:12px;align-items:center}}
.gm-tete img{{width:56px;height:56px;object-fit:cover;border-radius:10px;border:1px solid #eadfca}}
.gm-prod{{font-weight:700;font-size:1rem}}
.gm-sous{{font-size:.8rem;color:#7a6f5c}}
.gm-h{{font-size:.95rem;margin:10px 0 0;color:#3b2f1a}}
.gm-h span{{font-weight:500;color:#7a6f5c;font-size:.82rem}}
.gm-cotes{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}}
.gm-cote{{display:flex;flex-direction:column;gap:6px;min-width:0}}
.gm-cote img{{width:100%;display:block;border-radius:10px;border:1px solid #eadfca;background:#fff}}
.gm-cote img.gm-f{{max-height:170px;object-fit:contain}}
.gm-cl{{font-size:.74rem;font-weight:700;color:#5a4d2c}}
.gm-rien{{font-size:.76rem;color:#9a8f7b;border:1px dashed #e2d6bd;border-radius:10px;padding:10px;text-align:center}}
.gm-tour{{display:flex;flex-direction:column;gap:6px}}
.gm-tour img{{width:100%;max-width:560px;border:1px solid #eadfca;background:#fff;border-radius:6px}}
.gm-ms{{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}}
.gm-m{{border:1px solid #eadfca;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;min-width:0}}
.gm-vis{{background:#fff;border:1px solid #f0e8d8;border-radius:8px;height:130px;display:flex;align-items:center;justify-content:center;overflow:hidden}}
.gm-vis img,.gm-vis canvas{{max-width:92%;max-height:118px;object-fit:contain}}
.gm-mt{{font-size:.84rem;font-weight:700}}
.gm-md{{display:flex;flex-direction:column;gap:2px;font-size:.76rem;color:#5d5444}}
.gm-dl{{align-self:flex-start;font:inherit;font-size:.78rem;font-weight:700;border:1.5px solid #b8923c;background:#fffaf0;color:#5a4318;border-radius:999px;padding:5px 12px;cursor:pointer}}
.gm-tout{{font:inherit;font-size:.86rem;font-weight:700;border:0;background:#2b2620;color:#fff;border-radius:12px;padding:11px 14px;cursor:pointer;align-self:flex-start}}
.gm-ok{{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);background:#2b2620;color:#fff;border-radius:999px;padding:8px 14px;font-size:.82rem;z-index:50}}
@media (max-width:700px){{.gm-cotes{{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}}.gm-ms{{grid-template-columns:repeat(2,minmax(0,1fr))}}.gm-carte{{padding:12px}}}}
"""

JS = """
(async function(){
  try { await document.fonts.load("80px 'Gm Great Vibes'"); } catch (e) {}
  document.querySelectorAll('canvas.gm-txt').forEach(function(c){
    var t=c.getAttribute('data-texte'), x=c.getContext('2d');
    x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
    var px=120; x.font=px+"px 'Gm Great Vibes'"; while(x.measureText(t).width>c.width*0.92&&px>20){px-=4;x.font=px+"px 'Gm Great Vibes'";}
    x.fillStyle='#000'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(t,c.width/2,c.height/2+4);
  });
  document.addEventListener('click',function(e){var b=e.target.closest('.gm-dl,.gm-tout');if(!b)return;
    var n=b.getAttribute('data-nom')||'tout le dossier';var o=document.createElement('div');o.className='gm-ok';
    o.textContent='Sur le site : téléchargerait « '+n+' »';document.body.appendChild(o);setTimeout(function(){o.remove()},2200);});
})();
"""

html = shell(title="Gobelet, fichiers à graver", crumb="Commande d'essai · Gobelet", subtab="Production",
             css_site_txt=css_site(css_dir), css=CSS, body=BODY, js=JS, back="Retour à la file")
open(sortie, "w", encoding="utf-8").write(html)
print("ok", round(len(html) / 1024), "ko")
