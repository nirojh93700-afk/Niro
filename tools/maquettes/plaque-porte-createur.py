#!/usr/bin/env python3
"""Maquette : la fiche « Plaque de porte enfant » du site devient un atelier de création.

Usage :
  python3 tools/maquettes/plaque-porte-createur.py <capture.html> <dossier css> <dossier animaux> <dossier polices> <sortie>

  capture.html   = curl https://nivcreation.fr/produit/plaque-de-porte-enfant
  dossier css    = les feuilles /_next/static/css/*.css de cette page
  dossier animaux= la bibliothèque tirée des photos (bibliotheque.json + <id>-sil/grav/trous-d/trous-g/vignette.png)
  dossier polices= DancingScript.ttf, UncialAntiqua.ttf, Limelight.ttf, Cinzel.ttf, VarelaRound.ttf
  sortie         = dossier : index.html + fichiers à publier à côté (artifact)

Le calcul (découpe, gravure, prénom, fichier SVG) est celui de l'outil de L'atelier
(public/atelier-outils/plaque-porte.html) : il est relu dans ce fichier, jamais recopié à la main.
Rien du site n'est modifié.
"""
import os, re, sys, shutil, json, html
from PIL import Image

cap, dcss, dani, dpol, out = sys.argv[1:6]
CFG = json.load(open(sys.argv[6], encoding='utf-8')) if len(sys.argv) > 6 else {}
# « ensemble » : plusieurs thèmes (animaux, dinosaures, monuments…) dans la même page, un onglet chacun
ENSEMBLE = []
for e in CFG.get('ensemble', []):
    c = json.load(open(e['cfg'], encoding='utf-8'))
    c['dossier'] = e['dossier']; c['onglet'] = e['onglet']
    ENSEMBLE.append(c)
DOSSIERS = [e['dossier'] for e in ENSEMBLE] or [dani]
if ENSEMBLE:
    for k, v in ENSEMBLE[0].items():
        if k not in ('galerie', 'titre', 'accroche', 'description', 'sans_avis', 'dossier'):
            CFG.setdefault(k, v)
RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUTIL = os.path.join(RACINE, 'public/atelier-outils/plaque-porte.html')
os.makedirs(out, exist_ok=True)

s = open(cap, encoding='utf-8').read()
outil = open(OUTIL, encoding='utf-8').read()

# ---------- le moteur de l'outil ----------
a = outil.index('/* ---------------- masques ---------------- */')
b = outil.index('/* ---------------- interface ---------------- */')
moteur = outil[a:b]
i = outil.index('function svgPieces(')
j = outil.index('\n', outil.index('</svg>', i))
moteur += '\n' + outil[i:j] + '\n'
# couleurs de la finition choisie, et une cible de dessin au choix
moteur = moteur.replace("var cv=$('cv')", "var cv=CIBLE||$('cv')")
moteur = moteur.replace("couche(r.bois,r.grav,pad,pad,[236,214,170]);couche(r.barre,null,pad,pad+r.H+Math.round(S.vide*R),[236,214,170]);",
                        "couche(r.bois,r.grav,pad,pad,FIN().bois);couche(r.barre,null,pad,pad+r.H+Math.round(S.vide*R),FIN().bois);")
moteur = moteur.replace(",[240,220,178])}", ",FIN().nom)}")
moteur = moteur.replace("im.data[o]=g?128:coul[0];im.data[o+1]=g?82:coul[1];im.data[o+2]=g?45:coul[2]",
                        "var gc=coul===FIN().nom?FIN().gravNom:FIN().grav;im.data[o]=g?gc[0]:coul[0];im.data[o+1]=g?gc[1]:coul[1];im.data[o+2]=g?gc[2]:coul[2]")
moteur = moteur.replace("x.fillStyle='#93afd6';x.fillRect(0,0,cv.width,cv.height);", "porte(x,cv.width,cv.height);")
moteur = moteur.replace("function composer(R){", "function composer(R){PLACES=[];", 1)
moteur = moteur.replace("var x0=Math.round(xs[i]+dec+(d.c.dx||0)*R),y0=SOL-d.m.h;", "var x0=Math.round(xs[i]+dec+(d.c.dx||0)*R),y0=SOL-d.m.h;PLACES.push({c:d.c,x0:x0,y0:y0,m:d.m,R:R});", 1)
moteur = moteur.replace("g=dilater(g,0.45*R);", "g=dilater(g,(EPAIS[S.police]||0.45)*R);")
# oiseaux accrochés à la barre : "bas" = part de la hauteur sous les griffes (queue qui passe devant la barre et dépasse en dessous)
moteur = moteur.replace("SRC[d.id]={sil:r[0],grav:r[1],td:r[2],tg:r[3],w:d.w,h:d.h,nom:d.nom}", "SRC[d.id]={sil:r[0],grav:r[1],td:r[2],tg:r[3],w:d.w,h:d.h,nom:d.nom,bas:d.bas||0}")
moteur = moteur.replace("tg:redim(s.tg,w,h),w:w,h:h}}", "tg:redim(s.tg,w,h),w:w,h:h,bas:Math.round((s.bas||0)*h)}}")
moteur = moteur.replace("var p=profils(d.m.sil),x=0;", "var p=profils(d.m.sil),x=0;if(d.m.bas){var o=d.m.bas,L2=new Int32Array(p.L.length).fill(-1),R2=new Int32Array(p.R.length).fill(-1);for(var q=o;q<p.L.length;q++){L2[q-o]=p.L[q];R2[q-o]=p.R[q]}p={L:L2,R:R2}}")
moteur = moteur.replace("var bois=Mk(W,H),grav=Mk(W,H),deborde=false;", "var BAS=ds.reduce(function(a,d){return Math.max(a,d.m.bas||0)},0),H2=H+Math.max(0,BAS-(H-SOL));var bois=Mk(W,H2),grav=Mk(W,H2),deborde=false;")
moteur = moteur.replace("y0=SOL-d.m.h;PLACES.push(", "y0=SOL-d.m.h+(d.m.bas||0);PLACES.push(")
moteur = moteur.replace("var yy=y+y0;if(yy<0||yy>=H)continue;", "var yy=y+y0;if(yy<0||yy>=H2)continue;")
moteur = moteur.replace("TOT=r.H+Math.round(S.vide*R)+r.barre.h;", "TOT=Math.max(r.H+Math.round(S.vide*R)+r.barre.h,r.bois.h);")
moteur = moteur.replace("couche(r.nom.m,r.ng,pad+Math.round((r.W-r.nom.m.w)/2),Math.round(yn),FIN().nom)}", "couche(r.nom.m,r.ng,pad+Math.round((r.W-r.nom.m.w)/2),Math.round(yn),FIN().nom)}if(r.bois.h>r.H)couche(r.bois,r.grav,pad,pad,FIN().bois);")
moteur = moteur.replace("c2.width=r.W;c2.height=r.H;var c2x=c2.getContext('2d'),im=c2x.createImageData(r.W,r.H);", "c2.width=r.W;c2.height=r.bois.h;var c2x=c2.getContext('2d'),im=c2x.createImageData(r.W,r.bois.h);")
moteur = moteur.replace("pieces.push({id:'piece-1-dessins-et-barre',m:r.bois,g:r.grav,x:M,y:y});y+=r.H+Math.round(4*R);", "pieces.push({id:'piece-1-dessins-et-barre',m:r.bois,g:r.grav,x:M,y:y});y+=r.bois.h+Math.round(4*R);")
# pièces tirées d'une photo : l'image est gravée en niveaux de gris (pas de trame en points perdue en réduisant)
moteur = moteur.replace("SRC[d.id]={sil:r[0],grav:r[1],td:r[2],tg:r[3],w:d.w,h:d.h,nom:d.nom,bas:d.bas||0}", "SRC[d.id]={sil:r[0],grav:r[1],td:r[2],tg:r[3],w:d.w,h:d.h,nom:d.nom,bas:d.bas||0};if(d.photo){try{var bl=await (await fetch(DOS+d.id+'-photo.png')).blob();SRC[d.id].photoUrl=await new Promise(function(ok,ko){var fr=new FileReader();fr.onload=function(){ok(fr.result)};fr.onerror=ko;fr.readAsDataURL(bl)});SRC[d.id].photo=await image(SRC[d.id].photoUrl)}catch(e){SRC[d.id].photo=null;SRC[d.id].photoSeule=false}}")
moteur = moteur.replace("grav.a[q]=(S.mode==='grave'&&d.m.grav.a[k])?1:0", "grav.a[q]=(S.mode==='grave'&&d.m.grav.a[k]&&!SRC[d.c.id].photoSeule)?1:0")
moteur = moteur.replace("bas:d.bas||0};if(d.photo){", "bas:d.bas||0,photoSeule:!!d.photoSeule};if(d.photo){")
# chargement thème par thème (avant : tous les dessins de tous les onglets au démarrage → page bloquée sur téléphone)
moteur = moteur.replace("for(var t of BIB.themes)for(var d of t.dessins){", "for(var t of BIB.themes)for(var d of t.dessins){if(BIB.themes.indexOf(t)!==CHARGER||SRC[d.id])continue;")
moteur = moteur.replace("return {R:R,W:W,H:H,HAUT:HAUT,", "return {pl:PLACES.slice(),R:R,W:W,H:H,HAUT:HAUT,")
moteur = moteur.replace("if(r.bois.h>r.H)couche(r.bois,r.grav,pad,pad,FIN().bois);", "if(r.bois.h>r.H)couche(r.bois,r.grav,pad,pad,FIN().bois);photos(x,r,pad);")
moteur = moteur.replace("{id:'piece-1-dessins-et-barre',m:r.bois,g:r.grav", "{id:'piece-1-dessins-et-barre',pl:r.pl,m:r.bois,g:r.grav")
moteur = moteur.replace("ps.forEach(function(p){if(p.g){", "ps.forEach(function(p){if(p.pl)p.pl.forEach(function(P){var s=SRC[P.c.id];if(s&&s.photoUrl&&S.mode==='grave')o.push('<image id=\"'+P.c.id+'-photo-gravure\" x=\"'+((p.x+P.x0)/R).toFixed(2)+'\" y=\"'+((p.y+P.y0)/R).toFixed(2)+'\" width=\"'+(P.m.w/R).toFixed(2)+'\" height=\"'+(P.m.h/R).toFixed(2)+'\" preserveAspectRatio=\"none\" href=\"'+s.photoUrl+'\"/>')});if(p.g){")
moteur += """
var TEINTES={};
function teinte(id,img,w,h){var F=FIN(),k=id+w+'x'+h+F.bois+F.grav;if(TEINTES[k])return TEINTES[k];var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,0,0,w,h);var im=x.getImageData(0,0,w,h),d=im.data,b=F.bois,g=F.grav;
 for(var i=0;i<d.length;i+=4){var v=d[i]/255;d[i]=b[0]*v+g[0]*(1-v);d[i+1]=b[1]*v+g[1]*(1-v);d[i+2]=b[2]*v+g[2]*(1-v)}x.putImageData(im,0,0);return TEINTES[k]=c}
function photos(x,r,pad){if(S.mode!=='grave'||!r.pl)return;r.pl.forEach(function(P){var s=SRC[P.c.id];if(s&&s.photo)x.drawImage(teinte(P.c.id,s.photo,P.m.w,P.m.h),pad+P.x0,pad+P.y0)})}
"""
# ---------- vitesse (30/11/2026, gérant : « vrai problème de ralentissement ») ----------
# chargement : tous les dessins de l'onglet en même temps ; la photo gravée = une petite copie pour l'aperçu,
# la photo en pleine définition n'est lue qu'au téléchargement du fichier SVG
_a = moteur.index('async function chargerBib(){')
_b = moteur.index('\n for(var p of POLICES)', _a)
moteur = moteur[:_a] + """async function chargerBib(){
 BIB=await (await fetch(DOS+'bibliotheque.json')).json();var T=BIB.themes[CHARGER];
 await Promise.all((T?T.dessins:[]).filter(function(d){return !SRC[d.id]}).map(async function(d){
  var r=await Promise.all(['sil','grav','trous-d','trous-g'].map(function(s){return image(DOS+d.id+'-'+s+'.png')}));
  var o={sil:r[0],grav:r[1],td:r[2],tg:r[3],w:d.w,h:d.h,nom:d.nom,bas:d.bas||0,photoSeule:!!d.photoSeule};
  if(d.photo){try{o.photo=await image(DOS+d.id+'-apercu.png');o.photoHD=DOS+d.id+'-photo.png'}catch(e){o.photo=null;o.photoSeule=false}}
  SRC[d.id]=o}));""" + moteur[_b:]
moteur = moteur.replace("function redim(src,w,h){", """var REDIM=new Map();
function petite(src,w){var k=Math.floor(src.width/(2*w));if(k<2)return src;var c=REDIM.get(src);if(!c){c={};REDIM.set(src,c)}if(c['p'+k])return c['p'+k];var d=document.createElement('canvas');d.width=Math.max(1,Math.round(src.width/k));d.height=Math.max(1,Math.round(src.height/k));var x=d.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(src,0,0,d.width,d.height);return c['p'+k]=d}
function redim(src,w,h){var c=REDIM.get(src);if(!c){c={};REDIM.set(src,c)}var k=w+'x'+h;if(!c[k])c[k]=redim0(petite(src,w),w,h);return c[k]}
function redim0(src,w,h){""", 1)
assert 'function redim0(' in moteur and 'Promise.all((T?T.dessins' in moteur
# le prénom, sa gravure et les petites silhouettes : calculés une fois pour les mêmes réglages
moteur = moteur.replace("function nomMasque(R){", "var NOMS={};function nomMasque(R){var k=[S.police,S.prenom,S.hn,S.larg,R].join('|');if(!(k in NOMS))NOMS[k]=nomMasque0(R);return NOMS[k]}\nfunction nomMasque0(R){", 1)
moteur = moteur.replace("function silhouetteNoire(c){", "var SILN=new Map();function silhouetteNoire(c){if(!SILN.has(c))SILN.set(c,silhouetteNoire0(c));return SILN.get(c)}\nfunction silhouetteNoire0(c){", 1)
moteur = moteur.replace("ng=S.motif==='aucun'?Mk(nom.m.w,nom.m.h):motif(nom,R,hasard(S.graine),petits)}", "var kg=[S.police,S.prenom,S.hn,S.larg,R,S.motif,S.graine,S.motif==='dessins'?L.map(function(c){return c.id}).join(','):''].join('|');if(!GRAVNOM[kg])GRAVNOM[kg]=S.motif==='aucun'?Mk(nom.m.w,nom.m.h):motif(nom,R,hasard(S.graine),petits);ng=GRAVNOM[kg]}", 1)
moteur = "var GRAVNOM={};\n" + moteur
# fichier SVG d'une seule planche : la gravure en niveaux de gris des pièces tirées d'une photo y manquait
_v = "P.pieces.forEach(function(p){if(p.g){var g=chemin(p.g,p.x,p.y,R);if(g)out.push("
assert moteur.count(_v) == 1, _v
moteur = moteur.replace(_v, "P.pieces.forEach(function(p){if(p.pl)p.pl.forEach(function(Q){var s=SRC[Q.c.id];if(s&&s.photoUrl&&S.mode==='grave')out.push('<image id=\"'+Q.c.id+'-photo-gravure\" x=\"'+((p.x+Q.x0)/R).toFixed(2)+'\" y=\"'+((p.y+Q.y0)/R).toFixed(2)+'\" width=\"'+(Q.m.w/R).toFixed(2)+'\" height=\"'+(Q.m.h/R).toFixed(2)+'\" preserveAspectRatio=\"none\" href=\"'+s.photoUrl+'\"/>')});if(p.g){var g=chemin(p.g,p.x,p.y,R);if(g)out.push(", 1)
assert 'function nomMasque0(' in moteur and 'function silhouetteNoire0(' in moteur and 'GRAVNOM[kg]=' in moteur
for cle in ("&&!SRC[d.c.id].photoSeule","pl:PLACES.slice()","photos(x,r,pad);","pl:r.pl,m:r.bois","p.pl.forEach"):
    assert cle in moteur, cle
for cle in ("bas:d.bas||0","bas:Math.round","L2=new","H2=H+","+(d.m.bas||0)","yy>=H2","r.bois.h);","if(r.bois.h>r.H)","c2.height=r.bois.h","y+=r.bois.h"):
    assert cle in moteur, cle
for cle in ("PLACES.push(", "composer(R){PLACES=[];", "CIBLE||$('cv')", "EPAIS[S.police]", "FIN().bois", "FIN().nom)}", "gc=coul===FIN()", "porte(x,cv.width"):
    assert cle in moteur, cle

# ---------- fichiers publiés à côté ----------
os.makedirs(os.path.join(out, 'plaque'), exist_ok=True)
for dd in DOSSIERS:
    for f in os.listdir(dd):
        if f == 'bibliotheque.json':
            continue
        src, dst = os.path.join(dd, f), os.path.join(out, 'plaque', f)
        if f.endswith('-vignette.png'):
            # une pièce tirée d'une photo prend sa petite copie d'aperçu comme vignette (l'artifact tient 511 fichiers au plus)
            if os.path.exists(src[:-len('-vignette.png')] + '-photo.png'):
                continue
            im = Image.open(src); im.thumbnail((240, 240), Image.LANCZOS); im.save(dst, optimize=True)
        else:
            shutil.copy(src, dst)
        if f.endswith('-photo.png'):
            im = Image.open(src).convert('LA'); im = im.resize((max(1, im.width // 3), max(1, im.height // 3)), Image.LANCZOS)  # aperçu ≈ 6,7 points/mm
            im.save(dst[:-len('-photo.png')] + '-apercu.png', optimize=True)
bibs = [json.load(open(os.path.join(dd, 'bibliotheque.json'), encoding='utf-8')) for dd in DOSSIERS]
bib = {'themes': [t for b in bibs for t in b['themes']]}
# vignettes de la grille : une planche par onglet, dessin COMPLET (la petite copie d'aperçu a les trous découpés en transparent :
# gérant, 01/12/2026 : « il manque des morceaux sur les dessins »)
VH = 192
for ti, T in enumerate(bib['themes']):
    cases = []
    for d in T['dessins']:
        src = next((os.path.join(dd, d['id'] + '-vignette.png') for dd in DOSSIERS if os.path.exists(os.path.join(dd, d['id'] + '-vignette.png'))), None)
        if not src:
            continue
        im = Image.open(src).convert('RGBA'); bb = im.getbbox()
        if bb: im = im.crop(bb)
        w = max(1, round(im.width * VH / im.height))
        if w > 2 * VH: w = 2 * VH
        im.thumbnail((w, VH), Image.LANCZOS); cases.append((d, im))
    if not cases:
        continue
    pl = Image.new('RGBA', (sum(im.width for _, im in cases) + 2 * len(cases), VH), (0, 0, 0, 0)); x = 0
    for d, im in cases:
        pl.paste(im, (x, (VH - im.height) // 2)); d['v'] = [x, im.width, VH]; x += im.width + 2
    T['planche'] = 'vig-%d.webp' % ti; T['planchew'] = pl.width
    pl.save(os.path.join(out, 'plaque', T['planche']), 'WEBP', quality=88, method=6)
json.dump(bib, open(os.path.join(out, 'plaque', 'bibliotheque.json'), 'w', encoding='utf-8'), ensure_ascii=False)
os.makedirs(os.path.join(out, 'plaque/polices'), exist_ok=True)
for f in os.listdir(dpol):
    shutil.copy(os.path.join(dpol, f), os.path.join(out, 'plaque/polices', f))
for rel in re.findall(r'(?:src|href)="/((?:produits|lettering)/[^"?]+\.(?:png|jpe?g|webp))"', s) + ['logo-niv-creation.jpg']:
    src = os.path.join(RACINE, 'public', rel)
    if os.path.exists(src):
        os.makedirs(os.path.dirname(os.path.join(out, rel)), exist_ok=True)
        shutil.copy(src, os.path.join(out, rel))

# ---------- la page ----------
s = re.sub(r'<script\b.*?</script>', '', s, flags=re.S)
s = re.sub(r'<link[^>]+(?:preload|modulepreload|stylesheet)[^>]*>', '', s)
s = re.sub(r'<noscript>.*?</noscript>', '', s, flags=re.S)
s = re.sub(r'(src|href)="/((?:produits|lettering)/)', r'\1="\2', s)
s = s.replace('src="/logo-niv-creation.jpg"', 'src="logo-niv-creation.jpg"')
s = re.sub(r'srcSet="[^"]*"', '', s)

# textes propres au thème (titre, accroche, description)
if CFG.get('titre'):
    s = re.sub(r'<h1>.*?</h1>', '<h1>' + html.escape(CFG['titre']) + '</h1>', s, count=1)
    s = re.sub(r'<title>.*?</title>', '', s, count=1)
if CFG.get('sans_avis'):
    s = re.sub(r'<button type="button" class="pd-rating".*?</button>', '', s, count=1)
if CFG.get('accroche'):
    s = s.replace('Le prénom de votre enfant, entouré de ses animaux préférés.', html.escape(CFG['accroche']), 1)
if CFG.get('description'):
    d0 = s.index('class="product-desc">') + len('class="product-desc">')
    d1 = s.index('<div class="pd-fait-main"', d0) if '<div class="pd-fait-main"' in s[d0:d0+6000] else s.index('</div>', d0)
    s = s[:d0] + CFG['description'] + s[d1:]
if CFG.get('galerie'):
    os.makedirs(os.path.join(out, 'galerie'), exist_ok=True)
    noms = []
    for g in CFG['galerie']:
        shutil.copy(os.path.join(RACINE, g), os.path.join(out, 'galerie', os.path.basename(g))); noms.append('galerie/' + os.path.basename(g))
    t0 = s.index('<div class="gallery-thumbs">') + len('<div class="gallery-thumbs">'); t1 = s.index('</div>', t0)
    vigs = ''.join('<button class="" aria-label="Voir l’exemple %d"><img src="%s" alt=""/></button>' % (i + 1, n) for i, n in enumerate(noms))
    s = (s[:t1] + vigs + s[t1:]) if CFG.get('galerie_en_plus') else (s[:t0] + vigs + s[t1:])

# galerie : la plaque de la cliente en premier
gm = s.index('<div class="gallery-main">')
fin_img = s.index('/>', gm) + 2
s = s[:gm] + ('<div class="gallery-main crp-galerie"><canvas id="cv" aria-label="Aperçu de votre plaque"></canvas>'
              '<img id="crp-photo" alt="" hidden class="gallery-bg">'
              '<span class="crp-badge">Votre plaque · 17,6 cm</span>') + s[fin_img:]
gt = s.index('<div class="gallery-thumbs">') + len('<div class="gallery-thumbs">')
s = s[:gt] + '<button class="active crp-moi" aria-label="Voir votre plaque"><canvas id="cv-vig"></canvas></button>' + s[gt:]

# bloc de personnalisation remplacé par l'atelier de création
debut = s.index('<div style="margin-bottom:6px"><p style="font-size:0.85rem;font-weight:600;margin-bottom:12px">Personnalisation — gravure</p>')
fin = s.index('<div class="pd-totbox">')
CREATEUR = '''
<div class="crp" id="crp">
 <div class="crp-onglets" id="onglets"></div>
 <div class="crp-etape"><h3><span>1</span><b id="titre-etape1">__ETAPE1__</b> <small id="max-etape1">jusqu’à __MAX__</small></h3>
  <div class="crp-animaux" id="animaux"></div>
  <p class="crp-note" id="note-animaux"></p></div>
 <div class="crp-etape"><h3><span>2</span>Le prénom</h3>
  <div class="field" style="margin:0"><input id="prenom" type="text" maxlength="20" value="Lina" autocomplete="off" placeholder="Ex : Lina"><span class="char-count" id="nb">4/20</span></div></div>
 <div class="crp-etape"><h3><span>3</span>Le style d’écriture <small>lettres découpées</small></h3>
  <div class="crp-styles" id="styles"></div></div>
 <div class="crp-etape"><h3><span>4</span>Le motif gravé dans les lettres</h3>
  <div class="crp-puces" id="motifs"></div></div>
 <div class="crp-etape"><h3><span>5</span>La finition</h3>
  <p class="crp-coul-l"><span id="des-maj">__DES__</span> et les barres : <b id="nomCoulDes"></b></p><div class="crp-couls" id="coulDes"></div>
  <p class="crp-coul-l">Le prénom : <b id="nomCoulNom"></b></p><div class="crp-couls" id="coulNom"></div></div>
 <div class="crp-resume" id="resume"></div>
</div>
'''
CREATEUR = CREATEUR.replace('__DES__', CFG.get('des','animaux').capitalize()).replace('__ETAPE1__', CFG.get('etape1', 'Les animaux')).replace('__MAX__', str(CFG.get('max', 4))).replace('value="Lina"', 'value="%s"' % CFG.get('prenom', 'Lina'))
s = s[:debut] + CREATEUR + s[fin:]

# la partie atelier, sous la fiche
ATELIER = '''
<section class="container crp-atelier" aria-label="Ce que reçoit l'atelier">
 <p class="crp-sur">Maquette · ce que voit l’atelier à la commande</p>
 <h2>Le fichier pour la machine</h2>
 <p>Trois pièces en contreplaqué : les animaux sur leur barre, la barre du bas, le prénom. Rouge = découpe, noir = gravure, taille réelle en mm. Le cadre pointillé est la zone de la machine (180 × 180 mm).</p>
 <div class="crp-planche"><canvas id="cv-planche"></canvas></div>
 <p class="crp-mesures" id="mesures"></p>
 <div id="alertes"></div>
 <button type="button" class="btn btn-gold" id="telecharger">Télécharger le fichier (SVG)</button>
</section>
'''
k = s.index('<div class="info-accordion">') if '<div class="info-accordion">' in s else s.index('</main>')
fin_layout = s.index('</div></div>', s.index('class="product-layout"'))
s = s.replace('</main>', ATELIER + '</main>', 1)

css = ''
for f in sorted(os.listdir(dcss)):
    if f.endswith('.css'):
        css += open(os.path.join(dcss, f), encoding='utf-8').read() + '\n'
css = re.sub(r'url\((?:/_next/static/media|/createurs/polices)/[^)]+\)', 'url(data:,)', css)

CSS = '''
.crp{display:flex;flex-direction:column;gap:18px;margin:6px 0 16px}
.crp-etape h3{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:.95rem;font-weight:600}
.crp-etape h3 span{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--ink,#1a1206);color:#fff;font-size:.75rem}
.crp-etape h3 small{font-weight:400;color:var(--ink-soft,#6b5d48)}
.crp-animaux{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
@media (max-width:520px){.crp-animaux{grid-template-columns:repeat(3,1fr)}}
.crp-ani{position:relative;border:1.5px solid var(--line,#e4d6b8);background:#f3e8d3;border-radius:12px;padding:6px 6px 8px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;font:inherit;font-size:.78rem;color:inherit;min-height:44px}
.crp-ani img{width:100%;height:64px;object-fit:contain}.crp-ani .vig{display:block;margin:auto;flex:0 0 auto;background-repeat:no-repeat}.crp-ani .vig-box{height:64px;display:flex;align-items:center}
.crp-ani.on{border-color:var(--gold,#c9a24b);background:#fff8e6;box-shadow:0 0 0 2px rgba(201,162,75,.25)}
.crp-ani .ord{position:absolute;top:5px;right:5px;width:20px;height:20px;border-radius:50%;background:var(--gold,#c9a24b);color:#fff;font-size:.72rem;font-weight:700;display:none;place-items:center}
.crp-ani.on .ord{display:grid}
.crp-ani.large{grid-column:span 2}
.crp-ani[disabled]{opacity:.4;cursor:default}
.crp-note{font-size:.8rem;color:var(--ink-soft,#6b5d48);margin:8px 0 0}
.crp-styles{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
@media (max-width:520px){.crp-styles{grid-template-columns:repeat(3,1fr)}}
.crp-sty{border:1.5px solid var(--line,#e4d6b8);border-radius:10px;overflow:hidden;background:#fff;padding:0;cursor:pointer;font:inherit;font-size:.75rem;color:inherit}
.crp-sty img{display:block;width:100%;height:46px;object-fit:cover}
.crp-sty span{display:block;padding:4px 2px}
.crp-sty.on{border-color:var(--gold,#c9a24b);box-shadow:0 0 0 2px rgba(201,162,75,.25)}
.crp-puces{display:flex;flex-wrap:wrap;gap:6px}
.crp-puce{border:1.5px solid var(--line,#e4d6b8);background:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-size:.85rem;cursor:pointer;min-height:40px;color:inherit}
.crp-puce.on{background:var(--ink,#1a1206);border-color:var(--ink,#1a1206);color:#fff}
.crp-fins{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.crp-onglets{display:flex;gap:6px;margin:0 0 14px;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:2px}.crp-onglets::-webkit-scrollbar{display:none}.crp-onglets:empty{display:none}
.crp-onglet{flex:0 0 auto;white-space:nowrap;border:1px solid var(--line,#e4d6b8);background:#fff;border-radius:999px;padding:9px 10px;font:inherit;font-size:.88rem;font-weight:600;cursor:pointer;color:var(--ink,#1a1206)}
.crp-onglet.on{background:var(--ink,#1a1206);color:#fff;border-color:var(--ink,#1a1206)}
.crp-coul-l{font-size:.85rem;margin:4px 0 6px;color:var(--ink-soft,#6b5d48)}.crp-coul-l b{color:var(--ink,#1a1206);font-weight:600}
.crp-couls{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.crp-coul{width:38px;height:38px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--line,#e4d6b8);cursor:pointer;padding:0}
.crp-coul.on{box-shadow:0 0 0 2px var(--gold,#c9a24b)}
#crp-photo[hidden]{display:none!important}
.crp-galerie canvas{touch-action:pan-y}
.crp-galerie canvas.prise{cursor:grabbing}
.crp-glisse{font-size:.8rem;color:var(--ink-soft,#6b5d48);margin:6px 0 0}
.crp-replacer{background:none;border:0;padding:0;color:var(--gold-dark,#a98935);text-decoration:underline;font:inherit;font-size:.8rem;cursor:pointer;margin-left:6px}
.crp-fin{display:flex;align-items:center;gap:10px;border:1.5px solid var(--line,#e4d6b8);border-radius:12px;background:#fff;padding:10px;font:inherit;font-size:.88rem;cursor:pointer;color:inherit;text-align:left}
.crp-fin i{width:30px;height:30px;border-radius:8px;flex:none;border:1px solid rgba(0,0,0,.1)}
.crp-fin.on{border-color:var(--gold,#c9a24b);box-shadow:0 0 0 2px rgba(201,162,75,.25)}
.crp-resume{background:#fbf7ee;border:1px solid var(--line,#e4d6b8);border-radius:12px;padding:12px 14px;font-size:.86rem;line-height:1.55}
.crp-resume b{font-weight:600}
.crp-galerie{position:relative;background:#93afd6}
.crp-galerie canvas{display:block;width:100%;height:100%;object-fit:contain}
.crp-galerie img.gallery-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.crp-badge{position:absolute;left:12px;bottom:12px;background:rgba(255,255,255,.9);border-radius:999px;padding:5px 12px;font-size:.78rem;font-weight:600}
.crp-moi canvas{width:100%;height:100%;display:block;object-fit:cover;background:#93afd6}
.crp-atelier{margin:30px auto;padding:22px;border:1px dashed var(--line,#e4d6b8);border-radius:16px;background:#fff}
.crp-atelier h2{margin:4px 0 6px}
.crp-sur{font-size:.75rem;text-transform:uppercase;letter-spacing:.08em;color:var(--gold-dark,#a98935);margin:0}
.crp-planche{background:#fff;border:1px solid var(--line,#e4d6b8);border-radius:10px;overflow:auto;margin:12px 0}
.crp-planche canvas{display:block;width:100%;max-width:720px;height:auto;margin:0 auto}
.crp-mesures{font-size:.85rem;color:var(--ink-soft,#6b5d48)}
.crp-al{border-radius:10px;padding:8px 11px;font-size:.84rem;margin:6px 0}
.crp-al.ok{background:#e9f5ea;color:#2e7d32}.crp-al.ko{background:#fdecea;color:#b3261e}.crp-al.av{background:#fff6e0;color:#7a5a00}
.crp-cache{position:absolute;inset:0;display:none;place-items:center;background:rgba(255,255,255,.45);font-weight:600}
.crp-cache.on{display:grid}
'''

UI = r'''
var DOS='plaque/';
var POLICES=[
 {id:'fleuri',nom:'Fleuri',f:'DancingScript.ttf',ser:0.03,img:'lettering/fleuri.jpeg'},
 {id:'celtique',nom:'Celtique',f:'UncialAntiqua.ttf',ser:0.04,img:'lettering/celtique.jpeg'},
 {id:'artdeco',nom:'Art déco',f:'Limelight.ttf',ser:0.04,img:'lettering/art-deco.jpeg'},
 {id:'elegant',nom:'Élégant',f:'Cinzel.ttf',ser:0.04,img:'lettering/elegant.jpeg'},
 {id:'arrondi',nom:'Arrondi',f:'VarelaRound.ttf',ser:0.04,img:'lettering/arrondi.jpeg'}];
var COULEURS=[{id:'naturel',nom:'Bois brut (naturel)',c:[236,214,170],g:[128,82,45]},{id:'fonce',nom:'Marron foncé (teinté)',c:[92,60,38],g:[52,32,18]}]; // les deux finitions du site
function coul(id){return COULEURS.filter(function(k){return k.id===id})[0]||COULEURS[0]}
function FIN(){var d=coul(S.cDes),n=coul(S.cNom);return {bois:d.c,nom:n.c,grav:d.g,gravNom:n.g}}
var PLACES=[];
var MOTIFS=__MOTIFS__;
var EPAIS={fleuri:0.55,celtique:0.5,artdeco:0.5,elegant:0.8,arrondi:1.1}; // épaisseur ajoutée autour des lettres (mm) pour un prénom bien plein
var MACH={zw:180,zh:180};var BIB=null,SRC={},CIBLE=null,CHARGER=0;
var S={theme:__THEME__,choix:{},mode:'grave',gap:__GAP__,prenom:__PRENOM__,police:'arrondi',hn:30,motif:__MOTIF__,graine:7,larg:176,ep:5.5,vide:20,vue:'monte',cDes:'naturel',cNom:'naturel',sel:__SEL__,photo:null};
var $=function(id){return document.getElementById(id)};
var POIDS=__POIDS__,MAX=__MAX__,UN='__UN__',DES='__DES__',THEMES=__THEMES__,TI=0,GARDE={};
function THEME(){return BIB.themes[TI]}
function changerTheme(i){GARDE[TI]={sel:S.sel.slice(),choix:S.choix[S.theme],motif:S.motif};var T=THEMES[i];TI=i;
 POIDS=T.poids;MAX=T.max;UN=T.un;DES=T.des;MOTIFS=T.motifs;S.theme=BIB.themes[i].id;S.gap=T.gap;
 var g=GARDE[i];S.sel=g?g.sel:T.sel.slice();S.motif=g?g.motif:T.motif;if(g&&g.choix)S.choix[S.theme]=g.choix;else{majChoix();ajusterLargeur()}
 $('titre-etape1').textContent=T.etape1;$('max-etape1').textContent='jusqu’à '+T.max;$('des-maj').textContent=T.des.charAt(0).toUpperCase()+T.des.slice(1);ui()}
function porte(x,w,h){var g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9db7dc');g.addColorStop(1,'#88a6d0');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=Math.max(2,w/300);var m=w*0.035;x.strokeRect(m,m,w-2*m,h-2*m);x.strokeStyle='rgba(40,60,100,.10)';x.strokeRect(m+3,m+3,w-2*m,h-2*m)}
'''

UI2 = r'''
function nbAnimaux(){return S.sel.reduce(function(a,id){return a+(POIDS[id]||1)},0)}
function majChoix(){var L=THEME().dessins;S.sel=S.sel.filter(function(id){return L.some(function(x){return x.id===id})});S.choix[S.theme]=S.sel.map(function(id){var d=L.filter(function(x){return x.id===id})[0];return {id:id,on:true,h:d.h,dx:0}})}
function ajusterLargeur(){var L=liste();if(!L.length)return;for(var e=0;e<30;e++){var r=composer(3),W=r.W,mn=W,mx=0;
  for(var y=0;y<r.H-r.barre.h;y++)for(var x=0;x<W;x++)if(r.bois.a[y*W+x]){if(x<mn)mn=x;if(x>mx)mx=x}
  if(mn>=Math.round(2*r.R)&&mx<=W-Math.round(2*r.R))break;L.forEach(function(c){c.h*=0.96})}}
function vignette(d){var T=THEME();if(!d.v||!T.planche)return '<img alt="" loading="lazy" src="'+DOS+d.id+'-vignette.png">';var k=Math.min(64/d.v[2],96/d.v[1]),w=d.v[1]*k,h=d.v[2]*k;
 return '<span class="vig-box"><span class="vig" role="img" style="width:'+w.toFixed(1)+'px;height:'+h.toFixed(1)+'px;background-image:url('+DOS+T.planche+');background-size:'+(T.planchew*k).toFixed(1)+'px '+h.toFixed(1)+'px;background-position:-'+(d.v[0]*k).toFixed(1)+'px 0"></span></span>'}
function ui(){
 var zo=$('onglets');zo.innerHTML='';if(THEMES.length>1)THEMES.forEach(function(T,i){var b=document.createElement('button');b.type='button';b.className='crp-onglet'+(i===TI?' on':'');b.textContent=T.onglet;b.onclick=async function(){if(i===TI)return;CHARGER=i;b.disabled=true;var t0=b.textContent;b.textContent='Chargement…';try{await chargerBib();changerTheme(i)}catch(e){console.error(e);b.disabled=false;b.textContent=t0}};zo.appendChild(b)});
 var za=$('animaux');za.innerHTML='';
 THEME().dessins.forEach(function(d){var b=document.createElement('button');b.type='button';var on=S.sel.indexOf(d.id)>=0;
  b.className='crp-ani'+(on?' on':'')+(POIDS[d.id]?' large':'');b.setAttribute('aria-pressed',on);
  var plein=nbAnimaux()+(POIDS[d.id]||1)>MAX;if(!on&&plein)b.disabled=true;
  b.innerHTML='<span class="ord">'+(on?S.sel.indexOf(d.id)+1:'')+'</span>'+vignette(d)+'<span></span>';b.lastChild.textContent=d.nom;
  b.onclick=function(){var i=S.sel.indexOf(d.id);if(i>=0)S.sel.splice(i,1);else S.sel.push(d.id);majChoix();ajusterLargeur();ui()};za.appendChild(b)});
 var n=nbAnimaux();$('note-animaux').textContent=n?(n+' '+(n>1?DES:UN)+' sur '+MAX+'. Touchez-les dans l’ordre où vous les voulez, puis faites-les glisser sur l’aperçu pour les placer.'):'Choisissez au moins un '+UN+'.';
 var bouge=liste().some(function(c){return c.dx});if(bouge){var rb=document.createElement('button');rb.type='button';rb.className='crp-replacer';rb.textContent='Remettre en place';rb.onclick=function(){liste().forEach(function(c){c.dx=0});ui()};$('note-animaux').appendChild(rb)}
 var zs=$('styles');zs.innerHTML='';POLICES.forEach(function(p){var b=document.createElement('button');b.type='button';b.className='crp-sty'+(S.police===p.id?' on':'');b.innerHTML='<img alt="" src="'+p.img+'"><span></span>';b.lastChild.textContent=p.nom;b.onclick=function(){S.police=p.id;ui()};zs.appendChild(b)});
 var zm=$('motifs');zm.innerHTML='';MOTIFS.forEach(function(m){var b=document.createElement('button');b.type='button';b.className='crp-puce'+(S.motif===m.id?' on':'');b.textContent=m.nom;b.onclick=function(){S.motif=m.id;ui()};zm.appendChild(b)});
 ['Des','Nom'].forEach(function(q){var z=$('coul'+q);z.innerHTML='';COULEURS.forEach(function(k){var b=document.createElement('button');b.type='button';b.className='crp-coul'+(S['c'+q]===k.id?' on':'');b.title=k.nom;b.setAttribute('aria-label',k.nom);b.style.background='rgb('+k.c.join(',')+')';b.onclick=function(){S['c'+q]=k.id;ui()};z.appendChild(b)});$('nomCoul'+q).textContent=coul(S['c'+q]).nom});
 var noms=S.sel.map(function(id){return THEME().dessins.filter(function(d){return d.id===id})[0].nom});
 $('resume').innerHTML='';[[DES.charAt(0).toUpperCase()+DES.slice(1),noms.join(', ')||'aucun'],['Prénom',S.prenom||'—'],['Écriture',POLICES.filter(function(p){return p.id===S.police})[0].nom],['Motif',MOTIFS.filter(function(m){return m.id===S.motif})[0].nom],['Finition',S.cDes===S.cNom?coul(S.cDes).nom:coul(S.cDes).nom+' · prénom '+coul(S.cNom).nom.charAt(0).toLowerCase()+coul(S.cNom).nom.slice(1)],['Taille','17,6 cm de large']].forEach(function(l){var p=document.createElement('div');p.innerHTML='<b></b> : <span></span>';p.firstChild.textContent=l[0];p.lastChild.textContent=l[1];$('resume').appendChild(p)});
 var bt=document.querySelector('.qty-row .btn-gold');if(bt){var ok=S.sel.length&&(S.prenom||'').trim();bt.disabled=!ok;bt.style.opacity=ok?'':'.5';bt.textContent=ok?'Ajouter au panier':(S.sel.length?'Écrivez le prénom':'Choisissez un '+UN)}
 planifier()}
var minuteur=null;
function planifier(){clearTimeout(minuteur);minuteur=setTimeout(function(){try{
  var r=composer(5);dernier=r;CIBLE=$('cv');S.vue='monte';peindre(r);
  var v=$('cv-vig');v.width=200;v.height=200;var vx=v.getContext('2d');vx.fillStyle='#93afd6';vx.fillRect(0,0,200,200);var cv=$('cv'),k=Math.min(200/cv.width,200/cv.height);vx.drawImage(cv,(200-cv.width*k)/2,(200-cv.height*k)/2,cv.width*k,cv.height*k);
  CIBLE=$('cv-planche');S.vue='planche';peindre(r);CIBLE=null;S.vue='monte';
  var P=planche(r),Wm=P.W/r.R,Hm=P.H/r.R;
  $('mesures').textContent='Plaque montée : 176 × '+Math.round(r.HAUT+S.vide+S.ep)+' mm · planche : '+Math.round(Wm)+' × '+Math.round(Hm)+' mm'+(r.nom?' · prénom : '+Math.round(r.nom.m.w/r.R)+' × '+Math.round(r.nom.m.h/r.R)+' mm':'');
  var al=r.al.slice();if(Wm>MACH.zw||Hm>MACH.zh)al.push(['av','La planche dépasse la zone de la machine : le fichier sort en deux planches (animaux / barre et prénom).']);
  var z=$('alertes');z.innerHTML='';al.forEach(function(a){var p=document.createElement('p');p.className='crp-al '+a[0];p.textContent=a[1];z.appendChild(p)});
 }catch(e){console.error(e)}},140)}
async function photosHD(){await Promise.all(liste().map(async function(c){var o=SRC[c.id];if(!o||!o.photoHD||o.photoUrl)return;var bl=await (await fetch(o.photoHD)).blob();o.photoUrl=await new Promise(function(ok,ko){var fr=new FileReader();fr.onload=function(){ok(fr.result)};fr.onerror=ko;fr.readAsDataURL(bl)})}))}
async function telecharger(){var b=$('telecharger');b.disabled=true;b.textContent='Fabrication du fichier…';await new Promise(function(r){setTimeout(r,30)});
 try{await photosHD();var r=composer(20),base='plaque-porte-'+(S.prenom||'sans-prenom').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-');var f=svg(r);
  if(f.W>MACH.zw||f.H>MACH.zh){await enregistrer(base+'-planche-1.svg',svgPieces([{id:'piece-1-animaux-et-barre',m:r.bois,g:r.grav}],r.R));await enregistrer(base+'-planche-2.svg',svgPieces([{id:'piece-2-barre-du-bas',m:r.barre,g:null}].concat(r.nom?[{id:'piece-3-prenom',m:r.nom.m,g:r.ng}]:[]),r.R))}
  else await enregistrer(base+'.svg',f.texte)}catch(e){console.error(e)}
 b.disabled=false;b.textContent='Télécharger le fichier (SVG)'}
function glisser(){window.nivPlaces=function(){return PLACES};var cv=$('cv'),prise=null,x0=0,dx0=0,ech=1,anim=0;
 function point(e){var r=cv.getBoundingClientRect(),k=Math.min(r.width/cv.width,r.height/cv.height),ox=(r.width-cv.width*k)/2,oy=(r.height-cv.height*k)/2,pad=Math.round(10*5);return {x:(e.clientX-r.left-ox)/k-pad,y:(e.clientY-r.top-oy)/k-pad,k:k}}
 cv.addEventListener('pointerdown',function(e){var p=point(e);for(var i=PLACES.length-1;i>=0;i--){var P=PLACES[i],lx=Math.round(p.x-P.x0),ly=Math.round(p.y-P.y0);
   if(lx>=0&&ly>=0&&lx<P.m.w&&ly<P.m.h&&P.m.sil.a[ly*P.m.w+lx]){prise=P.c;x0=e.clientX;dx0=prise.dx||0;ech=p.k;cv.setPointerCapture(e.pointerId);cv.classList.add('prise');e.preventDefault();return}}});
 cv.addEventListener('pointermove',function(e){if(!prise)return;prise.dx=dx0+(e.clientX-x0)/ech/5;if(anim)return;anim=requestAnimationFrame(function(){anim=0;try{var r=composer(5);dernier=r;CIBLE=cv;S.vue='monte';peindre(r);CIBLE=null}catch(er){}})});
 function lacher(){if(!prise)return;prise=null;cv.classList.remove('prise');ui()}
 cv.addEventListener('pointerup',lacher);cv.addEventListener('pointercancel',lacher);
 cv.addEventListener('mousemove',function(e){if(prise)return;var p=point(e),sur=PLACES.some(function(P){var lx=Math.round(p.x-P.x0),ly=Math.round(p.y-P.y0);return lx>=0&&ly>=0&&lx<P.m.w&&ly<P.m.h&&P.m.sil.a[ly*P.m.w+lx]});cv.style.cursor=sur?'grab':''})}
async function demarrer(){
 await chargerBib();majChoix();ajusterLargeur();
 $('prenom').oninput=function(){S.prenom=this.value;$('nb').textContent=this.value.length+'/20';ui()};
 $('telecharger').onclick=telecharger;glisser();
 // galerie : les photos du site restent visibles, « Votre plaque » revient à l'aperçu
 var vigs=[].slice.call(document.querySelectorAll('.gallery-thumbs button'));
 vigs.forEach(function(b,i){b.onclick=function(){vigs.forEach(function(x){x.classList.toggle('active',x===b)});var im=b.querySelector('img');
   if(!im){$('crp-photo').hidden=true;$('cv').style.visibility='';document.querySelector('.crp-badge').hidden=false}else{$('crp-photo').src=im.getAttribute('src');$('crp-photo').hidden=false;$('cv').style.visibility='hidden';document.querySelector('.crp-badge').hidden=true}}});
 [].forEach.call(document.querySelectorAll('.gallery-arrow'),function(a){a.onclick=function(){var i=vigs.findIndex(function(x){return x.classList.contains('active')}),j=(i+(a.classList.contains('gallery-arrow-next')?1:-1)+vigs.length)%vigs.length;vigs[j].onclick()}});
 ui();
 window.NivPlaquePorte={S:S,composer:composer,svg:svg,ui:ui};
}
demarrer();
'''

# chargerBib de l'outil lit polices/<f> : mêmes chemins
UI = (UI.replace('__POIDS__', json.dumps(CFG.get('poids', {'savane-groupe': 4})))
        .replace('__MAX__', str(CFG.get('max', 4))).replace('__UN__', CFG.get('un', 'animal')).replace('__DES__', CFG.get('des', 'animaux'))
        .replace('__THEMES__', json.dumps([{'onglet':e['onglet'],'etape1':e.get('etape1','Les animaux'),'max':e.get('max',4),'un':e.get('un','animal'),'des':e.get('des','animaux'),'poids':e.get('poids',{}),'sel':e.get('sel',[]),'gap':e.get('gap',1.5),'motif':e.get('motif','taches'),
          'motifs':e.get('motifs',[{'id':'taches','nom':'Léopard'},{'id':'fleurs','nom':'Fleurs'},{'id':'aucun','nom':'Sans motif'}])} for e in ENSEMBLE], ensure_ascii=False))
        .replace('__THEME__', json.dumps(bib['themes'][0]['id'])).replace('__GAP__', str(CFG.get('gap', 1.5)))
        .replace('__PRENOM__', json.dumps(CFG.get('prenom', 'Lina'))).replace('__MOTIF__', json.dumps(CFG.get('motif', 'taches')))
        .replace('__MOTIFS__', json.dumps(CFG.get('motifs', [{'id':'taches','nom':'Léopard'},{'id':'fleurs','nom':'Fleurs'},{'id':'aucun','nom':'Sans motif'}]), ensure_ascii=False)).replace('__SEL__', json.dumps(CFG.get('sel', ['zebre', 'girafe', 'singe']))))
script = '<script>\n(function(){\n"use strict";\n' + UI + moteur + UI2 + '})();\n</script>'
head_add = ('<meta charset="utf-8"><title>Plaque de porte</title>'
            '<link rel="preconnect" href="https://fonts.googleapis.com">'
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@500;600&display=swap">'
            '<style>' + css + CSS + ':root{--font-display:"Playfair Display",Georgia,serif;--font-body:Inter,system-ui,sans-serif}body{font-family:var(--font-body);background:#fbf7ee}</style>')
corps = s[s.index('<body'):]
corps = corps[corps.index('>') + 1:]
corps = corps.replace('</body>', '').replace('</html>', '')
page = head_add + corps + script
page = page.replace("getContext('2d')", "getContext('2d',{willReadFrequently:true})")
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
print('ok', os.path.join(out, 'index.html'), round(len(page) / 1024), 'Ko')
