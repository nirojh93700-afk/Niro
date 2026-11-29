# Outil « Image en silhouette » : une image (silhouette, coloriage, dessin net) devient une pièce de bois à découper,
# d'un seul morceau, posée sur la barre. Les fonctions de masque, de contour et d'enregistrement sont reprises de
# l'outil de la plaque de porte (public/atelier-outils/plaque-porte.html), pour sortir exactement le même fichier.
# Usage : python3 tools/maquettes/silhouette-outil.py <sortie.html> [exemple.png ...]
import sys, re, base64, os, json

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(os.path.join(RACINE, 'public/atelier-outils/plaque-porte.html'), encoding='utf-8').read()

def fonction(nom):
    m = re.search(r'(async\s+)?function ' + nom + r'\(', src)
    assert m, nom
    i = src.index('{', m.end()); n = 0
    for j in range(i, len(src)):
        if src[j] == '{': n += 1
        elif src[j] == '}':
            n -= 1
            if n == 0: return src[m.start():j + 1]
    raise SystemExit(nom)

MOTEUR = '\n'.join(fonction(n) for n in ['Mk', 'versMasque', 'coller', 'dt', 'inverse', 'dilater', 'morceaux', 'remplirTrous',
                                          'contours', 'dist', 'rdp', 'chemin', 'svgPieces', 'esc', 'enregistrer'])

sortie = sys.argv[1]
exemples = []
for f in sys.argv[2:]:
    nom = os.path.splitext(os.path.basename(f))[0]
    exemples.append({'nom': nom, 'src': 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode()})

PAGE = r'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Image en silhouette</title>
<style>
:root{--or:#c9a24b;--or-f:#a98935;--creme:#fbf7ee;--sable:#f3e8d3;--encre:#1a1206;--doux:#6b5d48;--ligne:#e4d6b8;--porte:#93afd6}
*{box-sizing:border-box}body{margin:0;background:var(--creme);color:var(--encre);font:15px/1.5 Inter,system-ui,sans-serif}
header{padding:18px 20px 6px;max-width:1180px;margin:auto}h1{font:600 1.6rem/1.2 "Playfair Display",Georgia,serif;margin:0 0 4px}
header p{margin:0;color:var(--doux)}
.grille{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:20px;max-width:1180px;margin:auto;padding:14px 20px 40px}
@media(max-width:900px){.grille{grid-template-columns:1fr}}
.apercu{background:#fff;border:1px solid var(--ligne);border-radius:18px;padding:12px;position:sticky;top:10px;align-self:start}
.apercu canvas{width:100%;height:auto;display:block;border-radius:12px;background:var(--porte)}
.vues{display:flex;gap:6px;margin-bottom:10px}.vues button{flex:1}
.panneau{display:flex;flex-direction:column;gap:12px}
.etape{background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:14px}
.etape h3{margin:0 0 8px;font:600 1.05rem "Playfair Display",Georgia,serif;display:flex;gap:8px;align-items:center}
.etape h3 span{width:24px;height:24px;border-radius:50%;background:var(--encre);color:#fff;font:600 .8rem Inter,sans-serif;display:grid;place-items:center}
button{font:inherit;border:1px solid var(--ligne);background:#fff;border-radius:999px;padding:8px 12px;cursor:pointer;color:var(--encre)}
button.on{background:var(--encre);color:#fff;border-color:var(--encre)}
.or{background:linear-gradient(135deg,var(--or),var(--or-f));color:#fff;border:0;font-weight:600;padding:12px 16px;width:100%}
.reg{display:grid;grid-template-columns:150px 1fr 64px;gap:8px;align-items:center;margin:6px 0;font-size:.9rem}
.reg input{width:100%}.reg b{text-align:right;font-weight:600}
@media(max-width:520px){.reg{grid-template-columns:1fr 64px}.reg label{grid-column:1/-1}}
.ex{display:flex;gap:8px;flex-wrap:wrap}.ex button{padding:4px;border-radius:12px}.ex img{width:64px;height:64px;object-fit:contain;display:block}
.al p{margin:6px 0;padding:8px 11px;border-radius:10px;font-size:.88rem}.ok{background:#e9f5ea;color:#2e7d32}.ko{background:#fdecea;color:#b3261e}.av{background:#fff6e0;color:#7a5a00}
.note{font-size:.84rem;color:var(--doux);margin:4px 0 0}
.depot{border:2px dashed var(--ligne);border-radius:14px;padding:18px;text-align:center;cursor:pointer;color:var(--doux)}
.depot.sur{border-color:var(--or);background:var(--sable)}
.couls{display:flex;gap:8px}.couls button{width:36px;height:36px;border-radius:50%;padding:0;border:2px solid #fff;box-shadow:0 0 0 1px var(--ligne)}.couls button.on{box-shadow:0 0 0 2px var(--or)}
</style></head><body>
<header><h1>Image en silhouette</h1><p>Une image nette devient une pièce de bois à découper, d’un seul morceau, posée sur la barre de la plaque.</p></header>
<div class="grille">
 <div class="apercu">
  <div class="vues"><button data-v="monte" class="on">Sur la porte</button><button data-v="source">L’image</button><button data-v="decoupe">Le fichier</button></div>
  <canvas id="cv" width="800" height="800"></canvas>
  <div class="al" id="alertes"></div>
 </div>
 <div class="panneau">
  <div class="etape"><h3><span>1</span>L’image</h3>
   <label class="depot" id="depot">Déposez une image ici ou touchez pour la choisir<br><small>Silhouette, coloriage ou dessin aux traits nets, sur fond clair</small><input id="fichier" type="file" accept="image/*" hidden></label>
   <p class="note">Ou un exemple :</p><div class="ex" id="exemples"></div></div>
  <div class="etape"><h3><span>2</span>Le noir et blanc</h3>
   <div class="reg"><label>Seuil</label><input id="seuil" type="range" min="40" max="230" value="128"><b id="v-seuil"></b></div>
   <div class="reg"><label>Inverser (sujet clair)</label><input id="inverser" type="checkbox"><b></b></div>
   <p class="note">Le noir de l’image devient le bois. Montez le seuil si des parties manquent, baissez-le si le fond s’en mêle.</p></div>
  <div class="etape"><h3><span>3</span>La taille et la pose</h3>
   <div class="reg"><label>Hauteur</label><input id="haut" type="range" min="40" max="120" value="85"><b id="v-haut"></b></div>
   <div class="reg"><label>Retirer le bas (sol, rocher)</label><input id="coupe" type="range" min="0" max="35" value="0"><b id="v-coupe"></b></div>
   <div class="reg"><label>Prolonger jusqu’à la barre</label><input id="pattes" type="range" min="0" max="12" value="3"><b id="v-pattes"></b></div>
   <p class="note">« Retirer le bas » enlève le sol sous l’animal. Les pattes qui finissent un peu plus haut sont prolongées jusqu’à la barre.</p></div>
  <div class="etape"><h3><span>4</span>Prêt pour la découpe</h3>
   <div class="reg"><label>Renforcer les traits fins</label><input id="epais" type="range" min="0" max="5" value="1"><b id="v-epais"></b></div>
   <div class="reg"><label>Retirer les miettes</label><input id="miettes" type="range" min="0" max="20" value="4"><b id="v-miettes"></b></div>
   <div class="reg"><label>Boucher les petits trous</label><input id="trous" type="range" min="0" max="10" value="1"><b id="v-trous"></b></div>
   <div class="reg"><label>Lisser les bords</label><input id="lisse" type="range" min="0" max="6" value="2"><b id="v-lisse"></b></div>
   <div class="reg"><label>Tout relier</label><input id="relier" type="checkbox" checked><b></b></div>
   <p class="note">Tout ce qui flotte est relié au reste par un petit trait de bois : rien ne tombe à la découpe.</p></div>
  <div class="etape"><h3><span>5</span>La finition</h3>
   <div class="couls" id="couls"></div><p class="note" id="nom-coul"></p></div>
  <button class="or" id="telecharger">Télécharger le fichier (SVG)</button>
 </div>
</div>
<script>
(function(){
"use strict";
__MOTEUR__
var EXEMPLES=__EXEMPLES__,R=10,$=function(i){return document.getElementById(i)};
var COULEURS=[{id:'naturel',nom:'Bois brut (naturel)',c:'#ecd6aa'},{id:'fonce',nom:'Marron foncé (teinté)',c:'#5c3c26'}];
var S={img:null,vue:'monte',coul:'naturel'},dernier=null;
var REG={seuil:[v=>v,''],haut:[v=>v,' mm'],coupe:[v=>v,' %'],pattes:[v=>v,' mm'],epais:[v=>(v*0.1).toFixed(1),' mm'],miettes:[v=>v,' mm²'],trous:[v=>v,' mm²'],lisse:[v=>v,'']};
function val(id){return +$(id).value}
function relier(m,ep){for(var t=0;t<40;t++){var mc=morceaux(m);if(mc.n<=1)return m;var big=0;for(var i=1;i<mc.n;i++)if(mc.t[i]>mc.t[big])big=i;
  var main=Mk(m.w,m.h);for(var k=0;k<m.a.length;k++)main.a[k]=mc.L[k]===big+1?1:0;
  // distance au morceau principal par vagues
  var D=new Int32Array(m.a.length).fill(-1),Q=new Int32Array(m.a.length),qa=0,qb=0,ori=new Int32Array(m.a.length);
  for(k=0;k<m.a.length;k++)if(main.a[k]){D[k]=0;ori[k]=k;Q[qb++]=k}
  var w=m.w;while(qa<qb){var p=Q[qa++],x=p%w,y=(p-x)/w,v=[x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<m.h-1?p+w:-1];for(var j=0;j<4;j++){var q=v[j];if(q>=0&&D[q]<0){D[q]=D[p]+1;ori[q]=ori[p];Q[qb++]=q}}}
  for(var c=1;c<=mc.n;c++){if(c===big+1)continue;var best=-1;for(k=0;k<m.a.length;k++)if(mc.L[k]===c&&(best<0||D[k]<D[best]))best=k;if(best<0)continue;
   var a=best,b=ori[best],x0=a%w,y0=(a-x0)/w,x1=b%w,y1=(b-x1)/w,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))+1,r=Math.max(1,Math.round(ep/2));
   for(var s=0;s<=n;s++){var xx=Math.round(x0+(x1-x0)*s/n),yy=Math.round(y0+(y1-y0)*s/n);for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(dx*dx+dy*dy>r*r)continue;var X=xx+dx,Y=yy+dy;if(X>=0&&Y>=0&&X<w&&Y<m.h)m.a[Y*w+X]=1}}}}
 return m}
function calculer(){
 if(!S.img)return null;var img=S.img,Hmm=val('haut'),coupe=val('coupe')/100;
 // on lit l'image en noir et blanc, à la bonne taille
 var c=document.createElement('canvas');var srcH=Math.round(img.height*(1-coupe));
 var k=Hmm*R/srcH;c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(srcH*k));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
 x.imageSmoothingQuality='high';x.drawImage(img,0,0,img.width,srcH,0,0,c.width,c.height);
 var d=x.getImageData(0,0,c.width,c.height).data,m=Mk(c.width,c.height),seuil=val('seuil'),inv=$('inverser').checked;
 for(var i=0;i<m.a.length;i++){var g=(d[4*i]*.3+d[4*i+1]*.59+d[4*i+2]*.11);if(d[4*i+3]<100)g=255;m.a[i]=(inv?g>seuil:g<seuil)?1:0}
 // lissage
 var L=val('lisse');if(L>0){m=dilater(m,L*0.5);m=inverse(dilater(inverse(m),L*0.5))}
 // traits fins renforcés
 var E=val('epais')*0.1*R;if(E>0)m=dilater(m,E);
 // trous trop petits bouchés, miettes retirées
 var T=val('trous')*R*R,inv2=inverse(m),mt=morceaux(inv2);for(i=0;i<m.a.length;i++){var l=mt.L[i];if(l&&mt.t[l-1]<T)m.a[i]=1}
 var mc=morceaux(m),big=0;for(i=1;i<mc.n;i++)if(mc.t[i]>mc.t[big])big=i;var Mi=val('miettes')*R*R;
 for(i=0;i<m.a.length;i++){var l2=mc.L[i];if(l2&&l2!==big+1&&mc.t[l2-1]<Mi)m.a[i]=0}
 if($('relier').checked)m=relier(m,0.9*R);
 // recadrage
 var x0=m.w,y0=m.h,x1=-1,y1=-1;for(var yy=0;yy<m.h;yy++)for(var xx=0;xx<m.w;xx++)if(m.a[yy*m.w+xx]){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}
 if(x1<0)return {vide:true};var o=Mk(x1-x0+1,y1-y0+1);for(yy=0;yy<o.h;yy++)for(xx=0;xx<o.w;xx++)o.a[yy*o.w+xx]=m.a[(yy+y0)*m.w+xx+x0];m=o;
 // pattes prolongées jusqu'au plus bas
 var P=val('pattes')*R,bas=m.h-1,prol=0;
 for(xx=0;xx<m.w;xx++){var yb=-1;for(yy=m.h-1;yy>=0;yy--)if(m.a[yy*m.w+xx]){yb=yy;break}if(yb>=0&&yb<bas&&bas-yb<=P){for(yy=yb;yy<=bas;yy++)m.a[yy*m.w+xx]=1;prol++}}
 // contrôles
 var D=dt(m),fin=0;for(i=0;i<m.a.length;i++)if(m.a[i]&&D[i]>0){}
 var mc2=morceaux(m),al=[];
 al.push(mc2.n===1?['ok','La pièce sort d’un seul morceau.']:['ko','La pièce sort en '+mc2.n+' morceaux : cochez « Tout relier ».']);
 // traits trop fins pour la découpe : ce qui disparaît quand on ronge de 0,35 mm puis qu'on regonfle
 var ouv=dilater(inverse(dilater(inverse(m),0.35*R)),0.35*R),tot=0,fins=0;for(i=0;i<m.a.length;i++)if(m.a[i]){tot++;if(!ouv.a[i])fins++}
 if(fins/tot>0.06)al.push(['av','Des traits font moins de 0,7 mm ('+Math.round(100*fins/tot)+' % de la pièce) : montez « Renforcer les traits fins ».']);
 al.push(['ok','Taille : '+(m.w/R/10).toFixed(1).replace('.',',')+' × '+(m.h/R/10).toFixed(1).replace('.',',')+' cm (sans la barre).']);
 return {m:m,al:al}}
function peindre(r){var cv=$('cv'),x=cv.getContext('2d');
 if(S.vue==='source'){if(!S.img)return;var k=Math.min(800/S.img.width,800/S.img.height);cv.width=Math.round(S.img.width*k);cv.height=Math.round(S.img.height*k);x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(S.img,0,0,cv.width,cv.height);return}
 if(!r||r.vide){cv.width=800;cv.height=600;x.fillStyle='#93afd6';x.fillRect(0,0,800,600);x.fillStyle='#fff';x.font='20px Inter,sans-serif';x.textAlign='center';x.fillText('Choisissez une image',400,300);return}
 var m=r.m,pad=Math.round(8*R),barH=Math.round(5.5*R),W=m.w+2*pad,H=m.h+barH+2*pad;cv.width=W;cv.height=H;
 var plein=S.vue==='monte',col=plein?COULEURS.filter(function(c){return c.id===S.coul})[0].c:'#ff0000';
 x.fillStyle=plein?'#93afd6':'#fff';x.fillRect(0,0,W,H);
 var c=document.createElement('canvas');c.width=m.w;c.height=m.h+barH-Math.round(R*0.5);var cx=c.getContext('2d'),im=cx.createImageData(c.width,c.height),rgb=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];
 for(var y=0;y<c.height;y++)for(var xx=0;xx<c.width;xx++){var dans=y<m.h?m.a[y*m.w+xx]:(plein&&y>=m.h-Math.round(R*0.5));if(!dans)continue;var o=4*(y*c.width+xx);
  if(plein){im.data[o]=rgb[0];im.data[o+1]=rgb[1];im.data[o+2]=rgb[2];im.data[o+3]=255}else{var bord=y===0||xx===0||y>=m.h-1||xx>=m.w-1||!m.a[(y-1)*m.w+xx]||!m.a[(y+1)*m.w+xx]||!m.a[y*m.w+xx-1]||!m.a[y*m.w+xx+1];if(bord){im.data[o]=255;im.data[o+3]=255}}}
 cx.putImageData(im,0,0);if(plein){x.save();x.shadowColor='rgba(40,60,100,.45)';x.shadowBlur=8;x.shadowOffsetX=5;x.shadowOffsetY=6;x.drawImage(c,pad,pad);x.restore();
  x.fillStyle=col;x.save();x.shadowColor='rgba(40,60,100,.45)';x.shadowBlur=8;x.shadowOffsetX=5;x.shadowOffsetY=6;x.fillRect(pad-R*2,pad+m.h-Math.round(R*0.5),m.w+R*4,barH);x.restore()}
 else x.drawImage(c,pad,pad)}
var minuteur=null;function maj(){REG&&Object.keys(REG).forEach(function(id){$('v-'+id).textContent=REG[id][0](val(id))+REG[id][1]});
 clearTimeout(minuteur);minuteur=setTimeout(function(){var r=calculer();dernier=r;peindre(r);var z=$('alertes');z.innerHTML='';(r&&r.al||[]).forEach(function(a){var p=document.createElement('p');p.className=a[0];p.textContent=a[1];z.appendChild(p)})},60)}
function charger(src){var im=new Image();im.onload=function(){S.img=im;maj()};im.src=src}
Object.keys(REG).forEach(function(id){$(id).oninput=maj});$('inverser').onchange=maj;$('relier').onchange=maj;
[].forEach.call(document.querySelectorAll('.vues button'),function(b){b.onclick=function(){S.vue=b.dataset.v;[].forEach.call(document.querySelectorAll('.vues button'),function(x){x.classList.toggle('on',x===b)});peindre(dernier)}});
COULEURS.forEach(function(k){var b=document.createElement('button');b.style.background=k.c;b.title=k.nom;b.onclick=function(){S.coul=k.id;[].forEach.call($('couls').children,function(x){x.classList.toggle('on',x===b)});$('nom-coul').textContent=k.nom;peindre(dernier)};$('couls').appendChild(b);if(k.id===S.coul){b.classList.add('on');$('nom-coul').textContent=k.nom}});
EXEMPLES.forEach(function(e,i){var b=document.createElement('button');b.innerHTML='<img alt="">';b.firstChild.src=e.src;b.title=e.nom;b.onclick=function(){if(e.reglages)Object.keys(e.reglages).forEach(function(k){$(k).value=e.reglages[k]});charger(e.src)};$('exemples').appendChild(b)});
var dep=$('depot');dep.onclick=function(){$('fichier').click()};$('fichier').onchange=function(){var f=this.files[0];if(f){var r=new FileReader();r.onload=function(){charger(r.result)};r.readAsDataURL(f)}};
dep.ondragover=function(e){e.preventDefault();dep.classList.add('sur')};dep.ondragleave=function(){dep.classList.remove('sur')};dep.ondrop=function(e){e.preventDefault();dep.classList.remove('sur');var f=e.dataTransfer.files[0];if(f){var r=new FileReader();r.onload=function(){charger(r.result)};r.readAsDataURL(f)}};
$('telecharger').onclick=async function(){if(!dernier||!dernier.m)return;await enregistrer('silhouette-'+val('haut')+'mm.svg',svgPieces([{id:'piece-1-animal',m:dernier.m,g:null}],R))};
window.NivSilhouette={S:S,calculer:calculer,charger:charger};
if(EXEMPLES.length){var e0=EXEMPLES[0];if(e0.reglages)Object.keys(e0.reglages).forEach(function(k){$(k).value=e0.reglages[k]});charger(e0.src)}else maj();
})();
</script></body></html>'''

# réglages proposés pour chaque exemple (nom de fichier -> réglages)
REGLAGES = {'lion-silhouette-atomm': {'coupe': 16, 'pattes': 6}}
for e in exemples:
    e['reglages'] = REGLAGES.get(e['nom'], {})
page = PAGE.replace('__MOTEUR__', MOTEUR).replace('__EXEMPLES__', json.dumps(exemples))
os.makedirs(os.path.dirname(os.path.abspath(sortie)), exist_ok=True)
open(sortie, 'w', encoding='utf-8').write(page)
print('ok', sortie, len(page) // 1024, 'Ko')
