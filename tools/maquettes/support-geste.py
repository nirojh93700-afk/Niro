#!/usr/bin/env python3
"""Maquette « Support, main guidée » (29/11/2026 nuit, gérant : « OK pouce, fais la même chose aussi pour les autres trucs »
→ inventaire → « Fais pour le téléphone »).
Part de la maquette enregistrée du créateur « support de téléphone » (artifact ARNf7BxbQxsTvkpJxgQKD7, celle d'où vient
public/createurs/support/outil.js) et ajoute, sans rien enlever, la même main que sur le gobelet :
  1. une main 👆 qui fait glisser le 1er élément posé (petit aller-retour, 4 fois au plus), avec « Glissez avec le doigt
     pour placer » (ordinateur : « Cliquez et faites glisser pour placer ») ;
  2. elle part dès que la cliente touche le support et ne revient plus (sur le site : retenu dans le navigateur) ;
  3. une poignée ✥ au coin haut-gauche du cadre de l'élément choisi.
La bulle « Touchez un texte… faites-le glisser » du support reste ; elle se cache seulement pendant que la main montre le geste.
Pas de rond doré ici : la taille se règle déjà par les boutons sous l'aperçu.
Rien n'est touché dans le site.

Usage : python3 tools/maquettes/support-geste.py <maquette index.html> <sortie.html>"""
import sys

ENTREE, SORTIE = sys.argv[1], sys.argv[2]
h = open(ENTREE, encoding="utf-8").read()

CSS = """
/* ── Main guidée (maquette du 29/11/2026 nuit) ── */
.sc-main{position:absolute;left:0;top:0;z-index:4;pointer-events:none;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,0)}
.sc-main[hidden]{display:none!important}
.sc-main .m{font-size:40px;line-height:1;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35));transform-origin:50% 0;animation:scAppui 2.6s ease-in-out infinite}
.sc-main .t{margin-top:4px;background:rgba(43,38,32,.86);color:#fff;border-radius:999px;padding:5px 11px;font-size:.78rem;font-weight:600;white-space:nowrap;font-style:italic;box-shadow:0 4px 12px rgba(0,0,0,.18)}
@keyframes scAppui{0%{transform:scale(1.18);opacity:.6}10%{transform:scale(1);opacity:1}88%{transform:scale(1);opacity:1}100%{transform:scale(1.12);opacity:.7}}
.sc-mq-geste{background:#eef6ef;border:1px dashed #9cc8a4;color:#244b2c;border-radius:12px;padding:10px 12px;margin:10px 0 0;font-size:.82rem;line-height:1.45}
.sc-mq-geste button{font:inherit;font-size:.78rem;font-weight:700;border:1.5px solid #2f7a3b;background:#fff;color:#2f7a3b;border-radius:999px;padding:4px 10px;margin-top:6px;cursor:pointer}
@media (max-width:900px){.sc-main .m{font-size:34px}.sc-main .t{font-size:.72rem;padding:4px 9px}}
"""

NOTE = """<div class="sc-mq-geste"><b>Maquette : la main guidée.</b> Posez un texte, un dessin ou une photo : une main le fait glisser un peu à gauche et à droite, avec « Glissez avec le doigt pour placer ». Elle part dès que vous touchez le support. La petite poignée ✥ au coin du cadre montre que l'élément se déplace. Sur le site, la main ne reviendra plus une fois le geste fait ; ici, ce bouton la remet pour la revoir :<br><button type="button" id="mainRevoir">Revoir la main</button></div>
  <p class="sc-aide" id="aide\""""

JS = r"""
/* ---- main guidée : montrer qu'on place au doigt (maquette du 29/11/2026 nuit) ---- */
var MG={vu:false,anim:null,der:0};
var mainEl=document.createElement('div');mainEl.className='sc-main';mainEl.hidden=true;mainEl.setAttribute('aria-hidden','true');
mainEl.innerHTML='<span class="m">👆</span><span class="t">'+((window.matchMedia&&matchMedia('(pointer: fine)').matches)?'Cliquez et faites glisser pour placer':'Glissez avec le doigt pour placer')+'</span>';
$('stage').appendChild(mainEl);
function mainNoeud(id){return svg.querySelector('.sc-el[data-id="'+id+'"]')}
function mainDecale(id,dx,dy){var g=mainNoeud(id);if(g){if(g.getAttribute('data-base')===null)g.setAttribute('data-base',g.getAttribute('transform')||'');
 g.setAttribute('transform',(dx||dy?'translate('+dx+' '+dy+') ':'')+g.getAttribute('data-base'))}
 poignee.setAttribute('transform',dx||dy?'translate('+dx+' '+dy+')':'')}
function mainStop(){if(!MG.anim)return;mainDecale(MG.anim.id,0,0);MG.anim=null;mainEl.hidden=true;$('astuce').style.visibility=''}
function mainGo(id){if(MG.vu)return;mainStop();var g=mainNoeud(id);if(!g)return;
 MG.anim={id:id,t0:performance.now()};$('astuce').style.visibility='hidden';requestAnimationFrame(mainImage)}
function mainImage(t){var a=MG.anim;if(!a)return;
 if(!trouver(a.id)||G.vue!=='creation'||V3.actif){mainStop();return}
 if(t-MG.der<33){requestAnimationFrame(mainImage);return}MG.der=t;
 var cycle=2600,u=((t-a.t0)%cycle)/cycle;if(Math.floor((t-a.t0)/cycle)>=4){mainStop();return}
 var l=function(x){return x*x*(3-2*x)},off=0;
 if(u<.12)off=0;else if(u<.45)off=l((u-.12)/.33);else if(u<.80)off=1-2*l((u-.45)/.35);else if(u<.92)off=-1+l((u-.80)/.12);
 mainDecale(a.id,off*16,0);
 var g=mainNoeud(a.id);if(g){var r=g.getBoundingClientRect(),s=$('stage').getBoundingClientRect();
  mainEl.style.left=(r.left-s.left+r.width/2)+'px';mainEl.style.top=(r.top-s.top+r.height*.55)+'px';mainEl.hidden=false}
 requestAnimationFrame(mainImage)}
svg.addEventListener('pointerdown',function(){if(MG.anim)mainStop();MG.vu=true},true);
var ajouterAvant=ajouter;ajouter=function(o){ajouterAvant(o);if(!MG.vu)setTimeout(function(){if(trouver(o.id))mainGo(o.id)},450)};
/* la poignée ✥ au coin du cadre de l'élément choisi */
var dessinerAvant=dessiner;dessiner=function(){dessinerAvant();
 var c=poignee.querySelector('rect');if(!c)return;var x=+c.getAttribute('x'),y=+c.getAttribute('y');
 var q=el('g',{'pointer-events':'none'},poignee);el('circle',{cx:x,cy:y,r:7.5,fill:'#a98935'},q);
 el('path',{d:'M'+(x-4.2)+' '+y+'H'+(x+4.2)+'M'+x+' '+(y-4.2)+'V'+(y+4.2),stroke:'#fff','stroke-width':1.2,'stroke-linecap':'round',fill:'none'},q);
 [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var px=x+d[0]*5,py=y+d[1]*5;
  el('path',{d:'M'+px+' '+py+'L'+(px-d[0]*2.2+d[1]*1.9)+' '+(py-d[1]*2.2+d[0]*1.9)+'L'+(px-d[0]*2.2-d[1]*1.9)+' '+(py-d[1]*2.2-d[0]*1.9)+'Z',fill:'#fff'},q)})};
/* maquette seulement : revoir la main */
document.getElementById('mainRevoir').addEventListener('click',function(){MG.vu=false;
 var e=S.els[S.els.length-1];if(e){S.sel=e.id;voirCreation();dessiner();mainGo(e.id);$('stage').scrollIntoView({block:'nearest',behavior:'smooth'})}
 else{var m=document.querySelector('#modes');if(m)m.scrollIntoView({block:'center',behavior:'smooth'})}});

/* ---- étapes 1 et 3 : forme, taille, motif, densité, inclinaison ---- */"""

for a, b in [
    ('<p class="sc-aide" id="aide"', NOTE),
    ("/* ---- étapes 1 et 3 : forme, taille, motif, densité, inclinaison ---- */", JS),
]:
    assert h.count(a) == 1, (a, h.count(a))
    h = h.replace(a, b, 1)
i = h.rfind("</style>", 0, h.find("<script"))  # la dernière feuille de style avant le script de la page
h = h[:i] + CSS + h[i:]
h = h.replace("<title>Créateur support téléphone", "<title>Support, main guidée", 1)
open(SORTIE, "w", encoding="utf-8").write(h)
print("ok", len(h))
