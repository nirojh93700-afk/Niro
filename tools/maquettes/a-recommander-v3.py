#!/usr/bin/env python3
"""Maquette « À recommander » v3 : corriger « dans l'atelier » (gérant, 01/12 soir : « tu peux faire en sorte que je peux modifier
dans l'atelier si j'en ai un ou deux en plus, puis ajouter »).
v2 : (Gestion › Stock & achats), 01/12/2026 soir.
Gérant : « tu dois dire combien de bracelets en cours… à préparer, en préparation… tu mets un total, c'est pas expédié… comme ça je peux calculer combien de stock il me reste ».
v1 :
Gérant : « donne-moi les bijoux les mieux vendus pour que je recommande… fais une page pour les produits les mieux vendus,
comme ça je recommande facilement. Dis-moi avant de faire » → « Oui » (maquette).
Données = VRAIES ventes (/api/admin/ventes-produits) + stock par couleur (/api/admin/products), calculées par reco-data.mjs.
Usage : python3 tools/maquettes/a-recommander.py <dossier css de Gestion> <reco.json> <sortie.html>
"""
import json, sys, os, html as H
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gestion_coquille import shell, css_site, uri, ROOT

css_dir, data_path, out = sys.argv[1:4]
L = json.load(open(data_path, encoding="utf-8"))
FAM = {"bijoux": "Bijoux", "verres": "Verres", "cristal": "Cristal"}
fam = lambda c: FAM.get(c, "Autres")
SEUIL = 2

def ligne_couleurs(e):
    """Une ligne par couleur / taille vendue : vendus, stock, alerte."""
    st = {s["t"]: s["s"] for s in e["stock"]}
    out, alerte = [], 0
    suivi = e["cat"] in ("bijoux", "cristal") or e["slug"] in ("carnet-a5-grave", "piece-ronde-laiton")
    for v, n in sorted(e["vars"].items(), key=lambda x: -x[1]):
        cle = next((k for k in st if k == v or k.split(" — ")[0] == v.split(" ·")[0]), None)
        s = st.get(cle) if cle else None
        bas = suivi and s is not None and s <= SEUIL
        alerte += bas
        lab = H.escape(v if len(v) < 46 else v[:44] + "…")
        c = e["enc"].get(v, 0)
        enc = f"<b class='enc'>{c} en cours</b>" if c else "<span class='zero'>0 en cours</span>"
        stock = f"<b class='bad'>{s} en stock</b>" if bas else (f"{s} en stock" if (suivi and s is not None) else "<i>stock non suivi</i>")
        tot = (f"<span class='rc-vt' data-enc='{c}' data-at='{s + c}'><span class='rc-at'><button type='button' class='rc-m' aria-label='Un de moins'>−</button>"
               f"<input class='rc-in' type='number' min='{c}' inputmode='numeric' value='{s + c}' aria-label='Dans l\'atelier'><button type='button' class='rc-p' aria-label='Un de plus'>+</button></span>"
               f"<span class='rc-al'>dans l'atelier</span><span class='rc-save' hidden><span class='rc-hint'></span><button type='button' class='rc-ok'>Enregistrer</button></span></span>") if (suivi and s is not None) else "<span class='rc-vt'></span>"
        out.append(f"<div class='rc-v{' low' if bas else ''}'><span class='rc-vn'>{lab}</span><span class='rc-vq'>{n} vendu{'s' if n > 1 else ''}</span><span class='rc-ve'>{enc}</span><span class='rc-vs'>{stock}</span>{tot}</div>")
    # couleurs jamais vendues mais suivies en stock (pour la commande au fournisseur)
    vendus = set(e["vars"])
    autres = [f"{H.escape(k)} : {s}" for k, s in st.items() if suivi and s is not None and not any(k == v or k.split(' — ')[0] == v.split(' ·')[0] for v in vendus)]
    if autres:
        out.append(f"<div class='rc-autres'>Autres couleurs en stock : {' · '.join(autres)}</div>")
    return "".join(out), alerte

cartes, n_alerte, n_prod = [], 0, 0
for i, e in enumerate(L):
    if not e["img"]: continue
    p = os.path.join(ROOT, "public", e["img"].lstrip("/"))
    if not os.path.exists(p): continue
    n_prod += 1
    lignes, a = ligne_couleurs(e)
    n_alerte += 1 if a else 0
    n_enc = sum(e["enc"].values())
    badge = "<span class='rc-alert'>À recommander</span>" if a else ""
    cartes.append(f"""<article class='rc-card' data-fam='{fam(e["cat"])}' data-alerte='{1 if a else 0}' data-enc='{1 if n_enc else 0}'>
  <div class='rc-rank'>{n_prod}</div><img class='rc-ph' src='{uri(p, 220)}' alt=''>
  <div class='rc-body'><div class='rc-h'><b>{H.escape(e["name"])}</b>{badge}</div>
    <div class='rc-k'><span><b>{e["total"]}</b> vendus</span><span><b>{e["d30"]}</b> sur 30 jours</span>{f"<span class='rc-encp'><b>{n_enc}</b> en cours</span>" if n_enc else ""}<span class='rc-f'>{fam(e["cat"])}</span></div>
    <div class='rc-vars'>{lignes}</div></div></article>""")

CSS = """
.ash-side svg,.ash-tabs svg,.ash-top svg{width:18px;height:18px;flex:none}
.ash-tab svg{width:22px;height:22px}
.rc{max-width:1060px;margin:0 auto;padding:22px 16px 60px}
.rc-head h1{font-family:'Playfair Display',serif;font-weight:500;margin:0 0 4px;font-size:28px}
.rc-head p{margin:0 0 16px;color:#6b6258;max-width:70ch}
.rc-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.rc-kpi{background:#fff;border:1px solid #ece3d2;border-radius:14px;padding:12px 14px}
.rc-kpi span{display:block;font-size:12px;color:#7a7268;text-transform:uppercase;letter-spacing:.04em}
.rc-kpi b{font-size:26px;font-variant-numeric:tabular-nums}
.rc-kpi.bad b{color:#b32b2b}
.rc-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}
.rc-seg{display:flex;gap:6px;flex-wrap:wrap}
.rc-seg button,.rc-only{border:1px solid #e0d3b8;background:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-size:14px;cursor:pointer}
.rc-seg button.on,.rc-only.on{background:#2b2620;color:#fff;border-color:#2b2620}
.rc-only.on{background:#b32b2b;border-color:#b32b2b}
.rc-enc.on{background:#1f5fa8;border-color:#1f5fa8}
.rc-list{display:grid;gap:10px}
.rc-card{display:grid;grid-template-columns:34px 96px minmax(0,1fr);gap:12px;align-items:start;background:#fff;border:1px solid #ece3d2;border-radius:16px;padding:12px}
.rc-card[data-alerte='1']{border-color:#e6b4b4;box-shadow:0 0 0 1px #f3d6d6 inset}
.rc-rank{font-family:'Playfair Display',serif;font-size:22px;color:#a98935;text-align:center;padding-top:4px}
.rc-ph{width:96px;height:96px;object-fit:cover;border-radius:12px;border:1px solid #eee}
.rc-h{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:17px}
.rc-alert{background:#fdecec;color:#b32b2b;border:1px solid #f0bcbc;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700}
.rc-k{display:flex;flex-wrap:wrap;gap:14px;margin:4px 0 8px;color:#6b6258;font-size:14px}
.rc-k b{color:#2b2620}
.rc-f{color:#a98935}
.rc-vars{display:grid;gap:4px}
.rc-v{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,.7fr) minmax(0,.8fr) minmax(0,.8fr) minmax(0,.9fr);align-items:baseline;gap:8px;font-size:14px;padding:6px 10px;border-radius:9px;background:#faf6ee}
.rc-v.low{background:#fdecec}
.rc-vn{overflow-wrap:anywhere}
.rc-vq{font-variant-numeric:tabular-nums}
.rc-vs{color:#6b6258}
.rc-ve .enc{color:#1f5fa8}.rc-ve .zero{color:#b5ab9c}
.rc-vt{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:4px 6px;color:#2b2620;font-weight:600}
.rc-at{display:inline-flex;align-items:center;border:1px solid #d9cbb0;border-radius:999px;background:#fff;overflow:hidden}
.rc-at button{border:0;background:transparent;width:28px;height:28px;font:inherit;font-size:17px;cursor:pointer;color:#2b2620}
.rc-at button:hover{background:#f3ecde}
.rc-in{width:42px;border:0;text-align:center;font:inherit;font-weight:700;font-variant-numeric:tabular-nums;background:transparent;-moz-appearance:textfield;appearance:textfield}
.rc-in::-webkit-inner-spin-button,.rc-in::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
.rc-al{font-weight:500;font-size:13px;color:#6b6258}
.rc-save{flex-basis:100%;display:flex;justify-content:flex-end;align-items:center;gap:8px;font-weight:400;font-size:12.5px;color:#1f5fa8}
.rc-ok{border:0;background:#2b2620;color:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer}
.rc-v.edit{background:#eef4fc}
.rc-save[hidden]{display:none}
.rc-hint{white-space:nowrap}
.rc-v.edit .rc-vt{grid-column:1/-1}
.rc-v.done .rc-save{color:#2e7d4f}
.rc-encp{color:#1f5fa8}.rc-encp b{color:#1f5fa8}
.rc-kpi.enc b{color:#1f5fa8}
.rc-legend{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;color:#6b6258;background:#f4f8fd;border:1px solid #d6e4f5;border-radius:12px;padding:10px 12px;margin-bottom:14px}
.rc-legend b{color:#2b2620}
.rc-vs .bad{color:#b32b2b}
.rc-autres{font-size:13px;color:#7a7268;padding:2px 10px}
.rc-note{color:#7a7268;font-size:13px;margin-top:14px}
@media (max-width:640px){.rc-card{grid-template-columns:72px minmax(0,1fr)}.rc-rank{display:none}.rc-ph{width:72px;height:72px}
 .rc-v{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.rc-vn{grid-column:1/-1;font-weight:600}.rc-vt{grid-column:1/-1;justify-content:flex-start}.rc-save{justify-content:flex-start}.rc-hint{white-space:normal}.rc-kpi b{font-size:22px}.rc-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
"""
body = f"""<div class='rc'>
<div class='rc-head'><h1>À recommander</h1><p>Vos produits les plus vendus, du plus vendu au moins vendu, avec chaque couleur et son stock. Une couleur qui se vend et qui n'a plus que {SEUIL} pièces ou moins passe en rouge.</p></div>
<div class='rc-kpis'><div class='rc-kpi'><span>Produits</span><b>{n_prod}</b></div><div class='rc-kpi bad'><span>À recommander</span><b>{n_alerte}</b></div><div class='rc-kpi enc'><span>En cours</span><b>{sum(sum(e['enc'].values()) for e in L)}</b></div><div class='rc-kpi'><span>Ventes</span><b>{sum(e['total'] for e in L)}</b></div></div>
<div class='rc-legend'><span><b>En cours</b> = payé, pas encore expédié (à préparer + en gravure)</span><span><b>En stock</b> = ce qui reste à vendre (les commandes en cours sont déjà retirées au paiement)</span><span><b>Dans l'atelier</b> = en stock + en cours, les pièces que vous avez encore chez vous. Vous en comptez plus ou moins ? Changez le chiffre avec − / + puis « Enregistrer » : le stock est corrigé tout seul.</span></div>
<div class='rc-bar'><div class='rc-seg'>{''.join(f"<button type='button' data-f='{f}' class='{'on' if f=='Tout' else ''}'>{f}</button>" for f in ['Tout','Bijoux','Verres','Cristal','Autres'])}</div>
<button type='button' class='rc-only'>Seulement à recommander</button><button type='button' class='rc-only rc-enc'>Seulement en cours</button></div>
<div class='rc-list'>{''.join(cartes)}</div>
<p class='rc-note'>Ventes lues dans les commandes payées (devis compris quand le produit est connu). Le stock est celui de Gestion › Stock : il est juste si les quantités y sont à jour. Les verres n'ont pas de stock suivi sur le site.</p>
</div>"""
JS = """
function lit(v){const at=+v.dataset.at,enc=+v.dataset.enc,inp=v.querySelector('.rc-in');let n=Math.max(enc,parseInt(inp.value||'0',10)||0);return {at,enc,inp,n};}
function etat(v){const {at,enc,n}=lit(v);const row=v.closest('.rc-v'),sv=v.querySelector('.rc-save'),h=v.querySelector('.rc-hint');const ch=n!==at;row.classList.toggle('edit',ch);row.classList.remove('done');sv.hidden=!ch;if(ch){const d=n-at;h.textContent=(d>0?'+'+d:d)+' → le stock passera à '+(n-enc);}}
document.querySelectorAll('.rc-vt[data-at]').forEach(v=>{const inp=v.querySelector('.rc-in');
 v.querySelector('.rc-m').onclick=()=>{const {enc,n}=lit(v);inp.value=Math.max(enc,n-1);etat(v);};
 v.querySelector('.rc-p').onclick=()=>{const {n}=lit(v);inp.value=n+1;etat(v);};
 inp.oninput=()=>etat(v);
 v.querySelector('.rc-ok').onclick=()=>{const {enc,n}=lit(v);v.dataset.at=n;inp.value=n;const row=v.closest('.rc-v');const st=row.querySelector('.rc-vs');st.textContent=(n-enc)+' en stock';row.classList.remove('edit');row.classList.add('done');v.querySelector('.rc-hint').textContent='✓ Enregistré (maquette : rien n’est changé pour de vrai)';v.querySelector('.rc-ok').hidden=true;setTimeout(()=>{v.querySelector('.rc-save').hidden=true;v.querySelector('.rc-ok').hidden=false;row.classList.remove('done');},2500);};
});

let f='Tout', only=false, enc=false;
function maj(){document.querySelectorAll('.rc-card').forEach(c=>{c.style.display=((f==='Tout'||c.dataset.fam===f)&&(!only||c.dataset.alerte==='1')&&(!enc||c.dataset.enc==='1'))?'':'none';});}
document.querySelectorAll('.rc-seg button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.rc-seg button').forEach(x=>x.classList.remove('on'));b.classList.add('on');f=b.dataset.f;maj();});
document.querySelector('.rc-only:not(.rc-enc)').onclick=e=>{only=!only;e.currentTarget.classList.toggle('on',only);maj();};
document.querySelector('.rc-enc').onclick=e=>{enc=!enc;e.currentTarget.classList.toggle('on',enc);maj();};
"""
page = shell(title="À recommander", crumb="À recommander", subtab="", css_site_txt=css_site(css_dir), css=CSS, body=body, js=JS)
page = page.replace('<span class="ash-crumb-g">Commandes</span>', '<span class="ash-crumb-g">Stock &amp; achats</span>', 1)
import re
page = re.sub(r'<nav class="ash-subs">.*?</nav>', '<nav class="ash-subs"><a class="ash-subtab" href="#">Stock</a><a class="ash-subtab" href="#">Achats</a><a class="ash-subtab on" href="#">À recommander</a></nav>', page, count=1, flags=re.S)
page = page.replace('<a class="ash-item on" href="#">', '<a class="ash-item" href="#">', 1)
k = page.index('<span class="ash-txt">Stock & achats</span>'); a = page.rindex('<a class="ash-item" href="#">', 0, k)
page = page[:a] + '<a class="ash-item on" href="#">' + page[a + len('<a class="ash-item" href="#">'):]
open(out, "w", encoding="utf-8").write(page)
print(out, n_prod, "produits,", n_alerte, "à recommander", round(len(page)/1024), "Ko")
