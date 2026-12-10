#!/usr/bin/env python3
"""Maquette « animations du site » (gérant, 10/12/2026, capture TikTok « 10 animations » → « Oui fais une maquette »).
Quatre ajouts sur le VRAI accueil en ligne, rien d'autre ne change :
  1. menu déroulant des rayons sous chaque univers (survol sur ordinateur, petite flèche dans le menu du téléphone) ;
  2. bouton « retour en haut » ;
  3. défilement doux ;
  4. cartes produits qui s'inclinent sous la souris (ordinateur seulement).
Déjà sur le site (non refaits) : apparition au défilement, menu collant, retour au survol.
Écartés : bouton magnétique, halo de souris, curseur personnalisé (invisibles sur téléphone).

Usage : python3 tools/maquettes/animations-site.py <dossier de travail>
Le dossier contient : accueil.html (curl https://nivcreation.fr/), css/*.css (les feuilles de style du site),
u-<univers>.html (curl des pages univers, pour les rayons). Les photos et polices manquantes sont prises sur le site
et gardées dans <dossier>/cache. Pillow nécessaire (venv). Sortie : docs/maquettes/animations-site.html (+ .fragment.html,
non versionné). Rien n'est touché dans le site."""
import base64, hashlib, html, io, json, os, re, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "docs", "maquettes")
WORK = os.path.abspath(sys.argv[1])
CACHE = os.path.join(WORK, "cache"); os.makedirs(CACHE, exist_ok=True)
SITE = "https://nivcreation.fr"

def fichier(p):
    """Chemin local d'un fichier du site : public/ d'abord, sinon téléchargé une fois."""
    p = html.unescape(p).split("?")[0]
    loc = os.path.join(ROOT, "public", p.lstrip("/"))
    if os.path.exists(loc): return loc
    c = os.path.join(CACHE, hashlib.md5(p.encode()).hexdigest() + os.path.splitext(p)[1])
    if not os.path.exists(c) or os.path.getsize(c) == 0:
        subprocess.run(["curl", "-s", "-L", "-A", "Mozilla/5.0", SITE + p, "-o", c], check=False)
    return c if os.path.exists(c) and os.path.getsize(c) > 0 else None

def uri(path, w, q=70):
    im = Image.open(path).convert("RGB")
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=q, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()

def raw(path, mime):
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()

src = open(os.path.join(WORK, "accueil.html"), encoding="utf-8").read()

# 1. scripts retirés, feuilles de style et polices intégrées
src = re.sub(r"<script\b[^>]*>.*?</script>", "", src, flags=re.S)
src = re.sub(r'<link[^>]+rel="(?:preload|modulepreload|preconnect|dns-prefetch)"[^>]*>', "", src)
css = ""
for f in sorted(set(re.findall(r'/_next/static/css/([a-f0-9]+\.css)', src))):
    c = open(os.path.join(WORK, "css", f), encoding="utf-8").read()
    def police(m):
        fp = fichier(m.group(1))
        return "url(" + (raw(fp, "font/woff2") if fp else m.group(1)) + ")"
    css += re.sub(r'url\((/_next/static/media/[^)]+\.woff2)\)', police, c) + "\n"
src = re.sub(r'<link[^>]+/_next/static/css/[^>]+>', "", src)
src = src.replace("</head>", f"<style>{css}</style></head>", 1)

# 2. photos en data URI (logo = le fichier du site, tel quel)
vus, manque = {}, []
def photo(m):
    p = m.group(1)
    if p not in vus:
        fp = fichier(p)
        if not fp: manque.append(p); vus[p] = None
        elif "logo-niv-creation" in p: vus[p] = raw(fp, "image/jpeg")
        elif p.endswith(".png") and "qr" in p: vus[p] = raw(fp, "image/png")
        else:
            try: vus[p] = uri(fp, 900 if "cristal-v-femme" in p else (300 if p.startswith("/vignettes/") else 560))
            except Exception: manque.append(p); vus[p] = None
    return f'src="{vus[p]}"' if vus[p] else m.group(0)
src = re.sub(r'src="(/[^"]+)"', photo, src)

# 3. rayons de chaque univers, lus sur les pages univers en ligne
def rayons(u):
    s = open(os.path.join(WORK, f"u-{u}.html"), encoding="utf-8").read()
    out = []
    for m in re.finditer(r'<section class="ur[^"]*" id="(r-[^"]+)">(.*?)(?=<section class="ur|</main>)', s, flags=re.S):
        t = re.search(r'<h[23][^>]*>(.*?)</h[23]>', m.group(2), flags=re.S)
        if not t: continue
        txt = html.unescape(re.sub(r"<[^>]+>", " ", t.group(1)))
        n = re.search(r"(\d+)\s+créations?", txt)
        nom = re.sub(r"\s*\d+\s+créations?\s*$", "", re.sub(r"\s+", " ", txt)).strip()
        # petite photo du rayon = la photo de sa première création
        ph = re.search(r'<img class="uc-ph[^"]*" src="([^"]+)"', m.group(2))
        fp = fichier(ph.group(1)) if ph else None
        try: img = uri(fp, 112, 72) if fp else ""
        except Exception: img = ""
        out.append({"id": m.group(1), "nom": nom, "n": int(n.group(1)) if n else 0, "img": img})
    return out
MENUS = {}
for u in ["bijoux", "verres", "enfants", "mariage", "maison", "papeterie", "cadeaux"]:
    r = rayons(u)
    if len(r) >= 2:
        MENUS[f"/boutique/{u}"] = [{"href": f"/boutique/{u}#{x['id']}", "nom": x["nom"], "n": x["n"], "img": x["img"]} for x in r]
cr = rayons("cristal")
if cr:
    cible = {"Blocs photo 3D": "/cristaux", "Cristaux déjà gravés": "/cristaux-graves"}
    MENUS["/cristaux"] = [{"href": cible.get(x["nom"], f"/boutique/cristal#{x['id']}"), "nom": x["nom"], "n": x["n"], "img": x["img"]} for x in cr]

NOTES = '''<div class="mq-bar" role="region" aria-label="Maquette">
  <div class="mq-in"><b>Maquette, rien n’est en ligne</b>
    <button type="button" class="mq-go" id="mqGo">Essayer le défilement doux</button>
    <button type="button" class="mq-more" id="mqMore" aria-expanded="false">Ce qui change</button></div>
  <ul class="mq-notes" id="mqNotes" hidden>
    <li><b>1 · Menu déroulant</b> : sur ordinateur, passez la souris sur Bijoux, Verres, Bébé &amp; Enfant, Mariage, Maison, Papeterie ou Cristal : les rayons s’ouvrent dessous, chacun avec une petite photo d’une de ses créations. Sur téléphone, ouvrez le menu (☰) et touchez la petite flèche à droite d’un univers : un seul s’ouvre à la fois, et le menu défile sous le doigt. Le logo et l’en-tête ne changent pas.</li>
    <li><b>2 · Retour en haut</b> : un bouton rond apparaît en bas à droite dès qu’on est descendu. Sur téléphone, il n’apparaît que lorsqu’on remonte la page, et s’efface seul au bout de 3 secondes.</li>
    <li><b>3 · Défilement doux</b> : la page glisse au lieu de sauter (bouton « retour en haut », liens « Voir les prix » des fiches, rayons du menu). Touchez « Essayer le défilement doux » ci-dessus.</li>
    <li><b>4 · Cartes qui s’inclinent</b> : sur ordinateur, les photos des produits suivent légèrement la souris. Rien sur téléphone.</li>
    <li><b>Déjà sur le site</b> : apparition des blocs en descendant, menu qui reste en haut, cartes et boutons qui réagissent au survol.</li>
    <li>Le reste est l’accueil en ligne tel quel. Dans cette maquette, les liens n’ouvrent pas les pages.</li>
  </ul>
</div>'''

CSS = '''
.mq-bar{position:relative;z-index:80;background:#1a1206;color:#d9ccb0;font:400 .82rem/1.45 Inter,system-ui,sans-serif}
.mq-in{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;padding:8px 16px;max-width:1300px;margin:0 auto}
.mq-in>b{color:#e2c67e;font-weight:600;margin-right:auto}
.mq-go,.mq-more{padding:7px 14px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(226,198,126,.4);color:#e2c67e;font-weight:600;background:none;border:0;cursor:pointer;font:inherit;min-height:36px}
.mq-go{background:#c9a24b;color:#1a1206;box-shadow:none}
.mq-notes{margin:0 auto;max-width:1300px;padding:4px 16px 14px 34px;display:grid;gap:6px}.mq-notes b{color:#e2c67e}.mq-notes[hidden]{display:none}

/* 3 · défilement doux */
@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
html{scroll-padding-top:150px}

/* 1 · menu déroulant */
.nvd{position:relative;display:inline-flex;align-items:center}
.nvd>a::after{content:"";display:inline-block;width:5px;height:5px;margin-left:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-3px) rotate(45deg);opacity:.55;transition:transform .2s}
.nvd-btn{display:none}
.nvd-panel{position:absolute;top:calc(100% + 11px);left:50%;transform:translate(-50%,6px);min-width:270px;background:#fff;border:1px solid var(--line,#ece3d2);border-radius:14px;box-shadow:0 18px 40px rgba(60,45,15,.16);padding:8px;opacity:0;visibility:hidden;transition:opacity .18s ease,transform .18s ease,visibility .18s;z-index:70;text-align:left}
.nvd-panel::before{content:"";position:absolute;left:0;right:0;top:-13px;height:13px}
.nvd-panel a{display:flex;justify-content:space-between;align-items:baseline;gap:18px;padding:9px 12px;border-radius:9px;font-size:.88rem;font-weight:500;color:var(--ink,#241a0c);white-space:nowrap}
.nvd-panel a small{color:#9a8f7d;font-size:.76rem;font-weight:400}
.nvd-panel a{align-items:center}
.nvd-panel a img{width:42px;height:42px;border-radius:10px;object-fit:cover;flex:none;background:#f3ead8}
.nvd-panel a span{flex:1;min-width:0}
.nvd-panel a.nvd-all{padding-top:11px;padding-bottom:11px}
.nvd-panel a:hover,.nvd-panel a:focus-visible{background:#f6efe0}
.nvd-panel a.nvd-all{border-top:1px solid var(--line,#ece3d2);border-radius:0 0 9px 9px;margin-top:4px;color:#8a6a1f;font-weight:600}
@media (min-width:901px){
  .nvd:hover .nvd-panel,.nvd:focus-within .nvd-panel{opacity:1;visibility:visible;transform:translate(-50%,0)}
  .nvd:hover>a::after,.nvd:focus-within>a::after{transform:translateY(-1px) rotate(225deg)}
}
@media (max-width:900px){
  .nvd{display:grid;grid-template-columns:48px 1fr 48px;align-items:center;width:100%}
  .nvd>a{grid-column:2;text-align:center}
  .nvd>a::after{display:none}
  .nvd-btn{display:inline-flex;align-items:center;justify-content:center;width:48px;height:36px;margin:-8px 0;border:0;grid-column:3;background:none;color:var(--ink,#241a0c);cursor:pointer;border-radius:10px}
  .nvd-btn::before{content:"";width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg);transition:transform .2s}
  .nvd.open .nvd-btn::before{transform:translateY(2px) rotate(225deg)}
  .nvd-panel{position:static;transform:none;opacity:1;visibility:visible;display:none;grid-column:1/-1;min-width:0;border:0;box-shadow:none;background:none;padding:6px 0 0 12px;border-left:2px solid #e2c67e;border-radius:0;margin-top:8px}
  .nvd-panel::before{display:none}
  .nvd.open .nvd-panel{display:block}
  .nvd-panel a{padding:10px 8px;white-space:normal}
  .nav.open{justify-content:flex-start;flex-wrap:nowrap;max-height:calc(100dvh - 110px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:96px}
  .nav.open>*{flex-shrink:0}
}

/* 2 · retour en haut (au-dessus du bouton « La boutique ») */
.btt{position:fixed;right:20px;bottom:78px;z-index:59;width:46px;height:46px;border-radius:50%;border:1px solid var(--gold,#c9a24b);background:#fff;color:var(--ink,#241a0c);box-shadow:0 4px 16px rgba(0,0,0,.18);cursor:pointer;display:flex;align-items:center;justify-content:center;opacity:0;transform:translateY(14px);pointer-events:none;transition:opacity .3s ease,transform .3s ease}
.btt.on{opacity:1;transform:none;pointer-events:auto}
.btt:hover{background:#faf3e2}
.btt svg{width:20px;height:20px}
@media (prefers-reduced-motion:reduce){.btt{transition:none}}

/* 4 · cartes qui s'inclinent (souris seulement) */
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
  .mx .uc-img{transition:transform .22s ease;will-change:transform}
  .mx .uc-img::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.34),transparent 58%);opacity:0;transition:opacity .25s;pointer-events:none}
  .mx .uc:hover .uc-img::after{opacity:1}
}

/* boutons flottants du site (déjà dans la page, classe flot-btn) : sur téléphone ils partent quand la page défile */
html.flot-cache .flot-btn{transform:translateY(140%);opacity:0;pointer-events:none}
'''

JS = r'''
(function(){var d=document,w=window,MENUS=__MENUS__;
var tactile=matchMedia('(max-width: 1100px), (pointer: coarse)');
var souris=matchMedia('(hover:hover) and (pointer:fine)').matches;
var calme=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* déjà sur le site : apparition au défilement */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv').forEach(function(x){io.observe(x)});

/* menu du téléphone (comme sur le site) */
var nav=d.querySelector('.nav'),tg=d.querySelector('.menu-toggle');
var hdr=d.querySelector('.header');
function hauteurMenu(){if(nav&&hdr&&nav.classList.contains('open'))nav.style.maxHeight=Math.max(200,w.innerHeight-Math.max(0,hdr.getBoundingClientRect().bottom))+'px'}
if(tg&&nav)tg.addEventListener('click',function(){nav.classList.toggle('open');hauteurMenu()});
w.addEventListener('resize',hauteurMenu);w.addEventListener('scroll',hauteurMenu,{passive:true});

/* 1 · menu déroulant */
if(nav)[].slice.call(nav.querySelectorAll('a')).forEach(function(a){
  var m=MENUS[a.getAttribute('href')];if(!m)return;
  var s=d.createElement('span');s.className='nvd';a.parentNode.insertBefore(s,a);s.appendChild(a);
  var b=d.createElement('button');b.type='button';b.className='nvd-btn';b.setAttribute('aria-expanded','false');
  b.setAttribute('aria-label','Voir les rayons : '+a.textContent.trim());s.appendChild(b);
  var p=d.createElement('div');p.className='nvd-panel';
  p.innerHTML=m.map(function(r){return '<a href="'+r.href+'">'+(r.img?'<img src="'+r.img+'" alt="" loading="lazy">':'')+'<span>'+r.nom+'</span><small>'+r.n+'</small></a>'}).join('')+
    '<a class="nvd-all" href="'+a.getAttribute('href')+'"><span>Tout voir</span><small>→</small></a>';
  s.appendChild(p);
  b.addEventListener('click',function(){var o=!s.classList.contains('open');
    nav.querySelectorAll('.nvd.open').forEach(function(x){x.classList.remove('open');x.querySelector('.nvd-btn').setAttribute('aria-expanded','false')});
    if(o){s.classList.add('open');b.setAttribute('aria-expanded','true');
      setTimeout(function(){var r=s.getBoundingClientRect(),n=nav.getBoundingClientRect();if(r.bottom>n.bottom-90||r.top<n.top)nav.scrollTop+=r.top-n.top-10},30)}});
});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.activeElement&&d.activeElement.closest('.nvd'))d.activeElement.blur()});

/* 2 · retour en haut */
var btt=d.createElement('button');btt.type='button';btt.className='btt';btt.setAttribute('aria-label','Revenir en haut de la page');
btt.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';
d.body.appendChild(btt);
var yAvant=w.scrollY,tb=null;
function voir(){var y=w.scrollY,monte=y<yAvant-4,descend=y>yAvant+4;
  if(y<700){btt.classList.remove('on')}
  else if(!tactile.matches){btt.classList.add('on')}
  else if(monte){btt.classList.add('on');clearTimeout(tb);tb=setTimeout(function(){btt.classList.remove('on')},3000)}
  else if(descend){btt.classList.remove('on')}
  yAvant=y}
w.addEventListener('scroll',voir,{passive:true});
btt.addEventListener('click',function(){w.scrollTo({top:0,behavior:calme?'auto':'smooth'})});

/* 4 · cartes qui s'inclinent */
if(souris&&!calme)d.querySelectorAll('.mx .uc').forEach(function(c){var im=c.querySelector('.uc-img');if(!im)return;
  c.addEventListener('pointermove',function(e){var r=im.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    x=Math.max(-.5,Math.min(.5,x));y=Math.max(-.5,Math.min(.5,y));
    im.style.transform='perspective(700px) rotateX('+(-y*7).toFixed(2)+'deg) rotateY('+(x*9).toFixed(2)+'deg) scale(1.02)';
    im.style.setProperty('--gx',(x*100+50).toFixed(0)+'%');im.style.setProperty('--gy',(y*100+50).toFixed(0)+'%')});
  c.addEventListener('pointerleave',function(){im.style.transform=''})});

/* boutons flottants du site : sur téléphone ils partent quand la page défile (comme en ligne) */
var tf=null,y0=w.scrollY;
function montrer(){clearTimeout(tf);y0=w.scrollY;d.documentElement.classList.remove('flot-cache');if(tactile.matches)tf=setTimeout(function(){d.documentElement.classList.add('flot-cache')},3000)}
w.addEventListener('scroll',function(){if(tactile.matches&&Math.abs(w.scrollY-y0)>40){clearTimeout(tf);d.documentElement.classList.add('flot-cache')}},{passive:true});
d.addEventListener('pointerup',function(e){if(!e.target.closest('.btt'))montrer()});
montrer();

/* la maquette */
d.getElementById('mqMore').addEventListener('click',function(){var n=d.getElementById('mqNotes');n.hidden=!n.hidden;this.setAttribute('aria-expanded',!n.hidden)});
d.getElementById('mqGo').addEventListener('click',function(){var c=d.getElementById('univers')||d.getElementById('wall');if(c)c.scrollIntoView({behavior:calme?'auto':'smooth',block:'start'})});
d.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.getAttribute('href')&&a.getAttribute('href')[0]!=='#')e.preventDefault()});
})();
'''.replace("__MENUS__", json.dumps(MENUS, ensure_ascii=False))

page = src.replace("</head>", f"<style>{CSS}</style></head>", 1)
page = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + NOTES, page, count=1)
page = page.replace("</body>", f"<script>{JS}</script></body>", 1)
page = re.sub(r"<title>.*?</title>", "<title>Animations du site</title>", page, count=1, flags=re.S)
open(os.path.join(OUT, "animations-site.html"), "w", encoding="utf-8").write(page)
head = re.search(r"<head>(.*?)</head>", page, flags=re.S).group(1)
head = re.sub(r"<meta[^>]+>", "", head); head = re.sub(r"<link[^>]+>", "", head)
body = re.search(r"<body[^>]*>(.*)</body>", page, flags=re.S).group(1)
cls = re.search(r'<html[^>]*class="([^"]*)"', page)
frag = head + f'<script>document.documentElement.className+=" {cls.group(1) if cls else ""}"</script>' + body
open(os.path.join(OUT, "animations-site.fragment.html"), "w", encoding="utf-8").write(frag)
print("ok", len(page) // 1024, "Ko ·", len(vus), "photos ·", len(manque), "manquantes", manque[:5])
print("menus :", {k: [r["nom"] for r in v] for k, v in MENUS.items()})
