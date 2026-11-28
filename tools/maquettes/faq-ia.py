"""Maquette « questions-réponses » des pages Cristal et Verres (28/11/2026).

Gérant : « oui » à la proposition de pages de questions-réponses pour être cité par les IA
(Google, ChatGPT). Rien en ligne : la maquette part des VRAIES pages /boutique/cristal et
/boutique/verres (HTML + 3 feuilles de style capturés sur nivcreation.fr) et ajoute un bloc
« Vos questions » juste avant la fin de <main>. Chaque réponse est tirée des fiches en ligne
(prix lus par tools/prix-fiche.mjs le 28/11, textes de productInfo.js, règles de CLAUDE.md).

Usage : python3 tools/maquettes/faq-ia.py <dossier capture> <sortie.html>
  le dossier contient cristal.html, verres.html et les 3 fichiers .css de la page.
"""
import base64, html, io, json, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, "public")
CAP, OUT = sys.argv[1], sys.argv[2]


def img_uri(src):
    p = os.path.join(PUB, src.lstrip("/").split("?")[0])
    if not os.path.isfile(p):
        return None
    if src.startswith("/logo"):  # logo d'origine, octets intacts
        return "data:image/jpeg;base64," + base64.b64encode(open(p, "rb").read()).decode()
    im = Image.open(p).convert("RGB")
    if im.width > 480:
        im = im.resize((480, round(im.height * 480 / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=74, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


CSS = ""
for f in sorted(os.listdir(CAP)):
    if f.endswith(".css"):
        CSS += open(os.path.join(CAP, f), encoding="utf-8").read() + "\n"
CSS = re.sub(r"@font-face\{[^}]*\}", "", CSS)


# ---------------------------------------------------------------- contenus
CRISTAL = {
    "titre": "Cristal photo 3D : <em>vos questions</em>",
    "intro": "Tout ce qu'on nous demande avant de commander un cristal gravé, en quelques lignes.",
    "qa": [
        ("Quelle taille de cristal choisir pour ma photo ?",
         "<p>Tout dépend du nombre de personnes sur la photo : plus il y a de visages, plus le cristal doit être grand pour que chacun reste net.</p>"
         "<div class='fqa-tab'><table><thead><tr><th>Taille</th><th>Dimensions</th><th>Pour</th><th>Prix</th></tr></thead><tbody>"
         "<tr><td>Petit</td><td>5 × 5 × 8 cm</td><td>1 ou 2 personnes</td><td>39,90 €</td></tr>"
         "<tr><td>Moyen</td><td>5 × 6 × 10 cm</td><td>2 ou 3 personnes</td><td>59,90 €</td></tr>"
         "<tr><td>Grand</td><td>6 × 8 × 12 cm</td><td>une famille de 2 à 4</td><td>99,90 €</td></tr>"
         "<tr><td>XL</td><td>6 × 10 × 15 cm</td><td>un groupe de 5 ou 6</td><td>149,90 €</td></tr>"
         "</tbody></table></div><p>Chaque taille existe en format vertical (portrait) ou horizontal (paysage), au même prix.</p>"),
        ("Quelle photo faut-il envoyer ?",
         "<p>Une photo nette et bien éclairée, où les visages se voient bien. Une photo prise de près donne plus de détails qu'une photo de groupe prise de loin. Vous l'envoyez directement sur la fiche du cristal, avec le bouton « Choisir une photo ».</p>"),
        ("Le décor de la photo est-il gravé ?",
         "<p>Non. La gravure 3D met en valeur les personnes, l'animal ou l'objet de la photo ; le décor d'arrière-plan n'est pas reproduit. C'est cette mise en valeur du sujet qui donne le relief à l'intérieur du cristal.</p>"),
        ("De quelle couleur est la gravure ?",
         "<p>Elle apparaît en blanc, à l'intérieur du bloc : le laser crée de minuscules points dans la matière, sans encre ni peinture. Le cristal reste transparent autour de la gravure.</p>"),
        ("À quoi sert le socle lumineux ?",
         "<p>Posé sur un socle LED, le cristal est éclairé par en dessous et la gravure ressort beaucoup plus. Le petit socle (14,90 €) va avec le cristal vertical Petit et fonctionne avec des piles. Le grand socle (19,90 €) va avec toutes les autres tailles et fonctionne avec des piles ou sur une prise électrique.</p>"),
        ("Peut-on ajouter un texte ?",
         "<p>Oui : un prénom, une date ou un message gravé dans le cristal avec la photo, pour 5 €. Vous le placez et le redimensionnez vous-même dans l'aperçu de la fiche.</p>"),
        ("Combien de temps pour recevoir mon cristal ?",
         "<p>Il est gravé à la commande dans notre atelier en France, en 3 à 5 jours ouvrés, puis il part en colis suivi, dans un emballage renforcé.</p>"),
        ("Comment entretenir un cristal gravé ?",
         "<p>Un chiffon doux et sec (microfibre) suffit. Ne le plongez pas dans l'eau et évitez les chocs : le cristal est fragile.</p>"),
    ],
}

VERRES = {
    "titre": "Verres gravés : <em>vos questions</em>",
    "intro": "Rendu, entretien, prix de la gravure : les réponses aux questions qu'on nous pose le plus.",
    "qa": [
        ("À quoi ressemble la gravure sur un verre ?",
         "<p>Le laser grave la surface du verre : la gravure ressort en blanc mat, d'aspect givré. Elle n'a pas de couleur : le noir d'un dessin ou d'une photo devient blanc. Les détails fins restent nets, et les ombres d'une photo sont rendues par une trame de points.</p>"),
        ("Le verre gravé va-t-il au lave-vaisselle ?",
         "<p>Oui. Le motif est creusé dans le verre, sans encre ni peinture : il ne s'efface pas au lavage. Pour le verre à whisky, le lavage à la main garde le verre brillant plus longtemps.</p>"),
        ("Combien coûte la gravure ?",
         "<p>Sur le premier verre, une gravure est offerte : votre image, votre logo, un de nos modèles, ou votre premier texte. Chaque texte en plus coûte 3 €. Sur les verres suivants, un seul élément gravé coûte 3 €, deux éléments ou plus 5 €. Le total s'affiche sur la fiche avant l'ajout au panier.</p>"),
        ("Peut-on graver une photo ou un logo ?",
         "<p>Oui, sur tous nos verres et sur la carafe. Envoyez votre image sur la fiche avec le bouton « Choisir une photo », ou cliquez sur « Faire une demande particulière » pour décrire votre idée.</p>"),
        ("Quels verres pouvez-vous graver ?",
         "<div class='fqa-tab'><table><thead><tr><th>Verre</th><th>Contenance</th><th>À l'unité</th></tr></thead><tbody>"
         "<tr><td>Verre à vin</td><td>36 cl ou 47 cl</td><td>dès 17,90 €</td></tr>"
         "<tr><td>Flûte à champagne</td><td>21 cl</td><td>17,90 €</td></tr>"
         "<tr><td>Verre à whisky</td><td>20 cl ou 30 cl</td><td>dès 17,90 €</td></tr>"
         "<tr><td>Verre à cocktail</td><td>17 cl ou 33 cl</td><td>dès 17,90 €</td></tr>"
         "<tr><td>Verre tumbler en cristal</td><td>37 cl ou 39 cl</td><td>19,90 €</td></tr>"
         "<tr><td>Carafe à whisky</td><td></td><td>54,90 €</td></tr>"
         "</tbody></table></div><p>Les verres existent aussi en lot de 2 et en lot de 4, à prix réduit.</p>"),
        ("Peut-on graver le fond du verre ?",
         "<p>Oui, sur les verres à whisky et à cocktail : la gravure va sur la face, au fond (on la voit à travers le verre), ou aux deux endroits pour 7 € de plus.</p>"),
        ("Comment sont livrés les verres ?",
         "<p>En colis suivi, bien calés, à domicile ou en point relais. La livraison est offerte dès 60 € d'achat.</p>"),
    ],
}


def bloc(d):
    items = "".join(
        f"<details class='fqa-item'{' open' if i == 0 else ''}><summary><span>{html.escape(q)}</span><i aria-hidden='true'></i></summary><div class='fqa-a'>{a}</div></details>"
        for i, (q, a) in enumerate(d["qa"]))
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", a)).strip()}}
        for q, a in d["qa"]]}
    return (f"<section class='fqa' aria-labelledby='fqa-t'><div class='fqa-in'>"
            f"<span class='fqa-new'>Bloc ajouté · maquette</span>"
            f"<h2 class='fqa-h'>{d['titre']}</h2><p class='fqa-lead'>{d['intro']}</p>"
            f"<div class='fqa-list'>{items}</div>"
            f"<p class='fqa-more'>Une autre question ? <a href='#'>Écrivez-nous</a>, nous répondons à chaque message.</p>"
            f"</div></section><script type='application/ld+json'>{json.dumps(ld, ensure_ascii=False)}</script>")


def page(nom, d):
    s = open(os.path.join(CAP, nom), encoding="utf-8").read()
    s = re.sub(r"<script\b.*?</script>", "", s, flags=re.S)
    body = s[s.find(">", s.find("<body")) + 1:s.rfind("</body>")]
    def rep(m):
        u = img_uri(m.group(2))
        return f'{m.group(1)}"{u}"' if u else m.group(0)
    body = re.sub(r'(src=)"(/[^"]+)"', rep, body)
    body = re.sub(r'\ssrcSet="[^"]*"|\ssrcset="[^"]*"', "", body)
    body = re.sub(r'href="/[^"]*"', 'href="#"', body)
    i = body.rfind("</main>")
    return body[:i] + bloc(d) + body[i:]


EXTRA = r"""
:root{--font-display:"Playfair Display",Georgia,serif!important;--font-body:"Inter",system-ui,sans-serif!important}
body{background:#fbf7ee}
.mq-bar{position:sticky;top:0;z-index:999;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:10px 16px;background:#1a1206;color:#f3e8d3;font:500 13px/1.3 Inter,system-ui,sans-serif}
.mq-bar b{color:#e2c67e;font-weight:600;margin-right:6px}
.mq-bar button{font:inherit;padding:8px 14px;border-radius:999px;border:1px solid #c9a24b;background:transparent;color:#f3e8d3;cursor:pointer;min-height:36px}
.mq-bar button[aria-pressed=true]{background:#c9a24b;color:#1a1206}
.mq-v[hidden]{display:none!important}
.fqa{scroll-margin-top:230px;padding:56px 16px 64px;background:#f3e8d3;border-top:2px dashed #c9a24b;border-bottom:2px dashed #c9a24b;margin-top:40px}
.fqa-in{max-width:780px;margin:0 auto}
.fqa-new{display:inline-block;font:600 11px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7c6120;border:1px solid #c9a24b;border-radius:999px;padding:6px 10px;margin-bottom:14px}
.fqa-h{font:500 clamp(1.6rem,4vw,2.2rem)/1.15 "Playfair Display",Georgia,serif;color:#1a1206;margin:0 0 10px;text-wrap:balance}
.fqa-h em{color:#a98935}
.fqa-lead{font:400 1rem/1.6 Inter,system-ui,sans-serif;color:#4a3d29;margin:0 0 26px;max-width:62ch}
.fqa-list{display:flex;flex-direction:column;gap:10px}
.fqa-item{background:#fff;border-radius:16px;box-shadow:0 1px 2px rgba(26,18,6,.06),0 6px 20px rgba(26,18,6,.05);overflow:hidden}
.fqa-item summary{list-style:none;display:flex;gap:14px;align-items:center;justify-content:space-between;padding:18px 20px;cursor:pointer;font:600 1rem/1.4 Inter,system-ui,sans-serif;color:#1a1206;min-height:44px}
.fqa-item summary::-webkit-details-marker{display:none}
.fqa-item summary i{flex:none;width:28px;height:28px;border-radius:50%;border:1px solid #c9a24b;position:relative}
.fqa-item summary i::before,.fqa-item summary i::after{content:"";position:absolute;left:50%;top:50%;width:11px;height:1.5px;background:#a98935;transform:translate(-50%,-50%)}
.fqa-item summary i::after{transform:translate(-50%,-50%) rotate(90deg);transition:transform .2s}
.fqa-item[open] summary i::after{transform:translate(-50%,-50%) rotate(0)}
.fqa-a{padding:0 20px 18px;font:400 .97rem/1.65 Inter,system-ui,sans-serif;color:#3a2f1e;min-width:0}
.fqa-a p{margin:0 0 10px;max-width:65ch}.fqa-a p:last-child{margin:0}
.fqa-tab{overflow-x:auto;margin:6px 0 12px}
.fqa-tab table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
.fqa-tab th{text-align:left;font:600 .78rem/1.3 Inter,system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#7c6120;padding:8px 10px;border-bottom:1px solid #e6d6b4}
.fqa-tab td{padding:9px 8px;border-bottom:1px solid #f0e6d0}
.fqa-tab td:last-child{white-space:nowrap;font-weight:600}
.fqa-more{margin:22px 0 0;font:400 .95rem/1.5 Inter,system-ui,sans-serif;color:#4a3d29}
.fqa-more a{color:#7c6120;text-decoration:underline;text-decoration-color:#c9a24b}
@media (max-width:560px){.fqa-tab th,.fqa-tab td{padding:8px 5px;font-size:.88rem}.fqa{scroll-margin-top:130px}}
.mq-note{max-width:780px;margin:0 auto;padding:22px 16px 40px;font:400 .92rem/1.6 Inter,system-ui,sans-serif;color:#3a2f1e}
.mq-note h3{font:600 1rem/1.3 Inter,system-ui,sans-serif;margin:0 0 8px;color:#1a1206}
.mq-note ul{margin:0;padding-left:18px}
"""

NOTE = """<aside class='mq-note'><h3>Ce que fait ce bloc (maquette, rien n'est en ligne)</h3><ul>
<li>Il s'ajoute en bas de la page, après les produits : rien d'autre ne change.</li>
<li>Chaque réponse est courte et se suffit à elle-même : c'est ce que Google, ChatGPT ou Perplexity reprennent quand on leur pose la question.</li>
<li>Les mêmes questions sont écrites dans la page sous une forme que Google lit (« FAQ »), invisible pour la cliente.</li>
<li>Prix, tailles et entretien sont lus sur les fiches en ligne le 28/11 : au moment de l'appliquer, ils seront lus dans le catalogue, donc toujours à jour.</li>
</ul></aside>"""

out = f"""<title>Questions-réponses cristal et verres</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,500&display=swap">
<style>{CSS}{EXTRA}</style>
<div class="mq-bar"><b>Maquette</b><button type="button" data-v="c" aria-pressed="true">Page Cristal</button><button type="button" data-v="v" aria-pressed="false">Page Verres</button></div>
<div class="mq-v" id="v-c">{page('cristal.html', CRISTAL)}{NOTE}</div>
<div class="mq-v" id="v-v" hidden>{page('verres.html', VERRES)}{NOTE}</div>
<script>
document.querySelectorAll('.mq-bar button').forEach(b=>b.addEventListener('click',()=>{{
 document.querySelectorAll('.mq-bar button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 document.getElementById('v-c').hidden=b.dataset.v!=='c';document.getElementById('v-v').hidden=b.dataset.v!=='v';
 const s=document.querySelector('#v-'+b.dataset.v+' .fqa');if(s)s.scrollIntoView({{block:'start'}});
}}));
document.querySelectorAll('a[href="#"]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));
</script>
"""
open(OUT, "w", encoding="utf-8").write(out)
print(OUT, round(len(out) / 1024), "Ko")
