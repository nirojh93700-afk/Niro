#!/usr/bin/env python3
"""Maquette « Créez votre carte de visite en bois » (10/12/2026) — RIEN en ligne.

Gérant : lien du générateur Atomm « Business Card Generator » puis « reprends l'analyse et fais la maquette ».
Repris d'Atomm (leur outil ouvert dans le navigateur le 10/12, hôte business-card-generator.generator.atommapps.com) :
carte au format carte bancaire (85,6 × 54 mm), 12 mises en page, recto seul ou recto verso, titre + lignes de texte
avec icône, séparateur, logo importé ou initiales (classiques / entrelacées), QR code, motifs découpés à jour.
RIEN n'est copié : les 10 modèles, les 6 motifs ajourés, les icônes et le QR code sont DESSINÉS / CALCULÉS par cette page.
Non repris : leur carte « support de téléphone » (principe pas compris, à voir avec le gérant), les cartes en métal et en papier.

  python3 tools/maquettes/carte-visite.py <capture d'une fiche du site> <dossier css> <qrcode.js> <sortie.html>

capture = curl https://nivcreation.fr/produit/puzzle-photo-grave (en-tête, pied de page, cartes de confiance) ;
dossier css = les feuilles /_next/static/css/*.css de cette page ; qrcode.js = node_modules/qrcode-generator/qrcode.js (MIT).
Classes de la maquette : « cdv- ». La sortie ne se commite pas (photos du site intégrées).
"""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, "public")
cap, cssdir, qrpath, sortie = sys.argv[1:5]


def raw_uri(path):
    ext = path.rsplit(".", 1)[-1].lower()
    mime = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "webp": "image/webp", "svg": "image/svg+xml"}[ext]
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()


src = open(cap, encoding="utf-8").read()
src = re.sub(r"<script\b.*?</script>", "", src, flags=re.S)
b0 = src.find(">", src.find("<body")) + 1
i_main, j_main = src.find("<main"), src.find("</main>")
header, main, footer = src[b0:i_main], src[i_main:j_main], src[j_main + 7:src.rfind("</body>")]


def local_src(m):
    p = os.path.join(PUB, m.group(1).lstrip("/"))
    return f'src="{raw_uri(p)}"' if os.path.exists(p) else m.group(0)


def coquille(part):
    part = re.sub(r'src="(/[^"]+)"', local_src, part)
    for pat in (r"<button[^>]*>💬 Une question \?</button>", r'<a[^>]*href="/boutique">🛍️ La boutique</a>'):
        part = re.sub(pat, "", part)
    return re.sub(r'href="/[^"]*"', 'href="#"', part)


header, footer = coquille(header), coquille(footer)
css = "".join(open(os.path.join(cssdir, f), encoding="utf-8").read() + "\n" for f in sorted(os.listdir(cssdir)) if f.endswith(".css"))
css = re.sub(r"@font-face\{[^}]*\}", "", css).replace("</style", "<\\/style")
a = main.find('<div class="trust-cards">')
z = main.find('<div class="pd-perso">', a)
trust = main[a:z] if a >= 0 and z > a else ""
QR = open(qrpath, encoding="utf-8").read().replace("</script", "<\\/script")

DATA = {
    # Prix conseillés par moi après le relevé du marché, acceptés par le gérant le 10/12/2026 (« oui mets ces prix dans la maquette ») :
    # carte gravée 19,90 / 34,90 / 59,90 / 99,90 € · carte ajourée + 20 % (« aj ») · verso + 30 % du lot. À ajuster après chronométrage d'une carte.
    "lots": [{"id": "10", "n": 10, "prix": 19.9, "aj": 23.9}, {"id": "25", "n": 25, "prix": 34.9, "aj": 41.9},
             {"id": "50", "n": 50, "prix": 59.9, "aj": 71.9}, {"id": "100", "n": 100, "prix": 99.9, "aj": 119.9}],
    "versoPct": 0.3,
    "polices": [["playfair", "Playfair Display", "'Playfair Display',Georgia,serif", 700], ["cinzel", "Cinzel", "Cinzel,serif", 600],
                ["montserrat", "Montserrat", "Montserrat,sans-serif", 600], ["inter", "Inter", "Inter,sans-serif", 700],
                ["great-vibes", "Great Vibes", "'Great Vibes',cursive", 400], ["allura", "Allura", "Allura,cursive", 400],
                ["pacifico", "Pacifico", "Pacifico,cursive", 400], ["cinzel-deco", "Cinzel Decorative", "'Cinzel Decorative',serif", 700]],
    "modeles": [
        {"id": "fenetre", "nom": "Fenêtre ajourée", "s": "motif découpé à gauche"},
        {"id": "ruban", "nom": "Ruban", "s": "bande ajourée en haut"},
        {"id": "ecrin", "nom": "Écrin", "s": "deux colonnes ajourées"},
        {"id": "portrait", "nom": "Portrait", "s": "carte verticale ajourée"},
        {"id": "cachet", "nom": "Cachet", "s": "logo dans un double cercle"},
        {"id": "grandlogo", "nom": "Grand logo", "s": "le logo en très grand"},
        {"id": "regle", "nom": "Règle", "s": "graduée en millimètres"},
        {"id": "arcs", "nom": "Arcs", "s": "traits fins gravés"},
        {"id": "colonne", "nom": "Colonne", "s": "carte verticale sobre"},
        {"id": "epure", "nom": "Épuré", "s": "le texte, rien d'autre"},
    ],
    "motifs": [["losanges", "Losanges"], ["alveoles", "Alvéoles"], ["ronds", "Ronds dégradés"], ["triangles", "Triangles"], ["lames", "Lames"], ["carreaux", "Carreaux"]],
    "icones": [["", "Sans icône"], ["tel", "Téléphone"], ["mail", "E-mail"], ["web", "Site"], ["lieu", "Adresse"], ["insta", "Instagram"],
               ["fb", "Facebook"], ["tiktok", "TikTok"], ["yt", "YouTube"], ["in", "LinkedIn"]],
}

CSS_MAQ = r"""
:root{color-scheme:light;--font-display:"Playfair Display",Georgia,serif;--font-body:Inter,system-ui,sans-serif}
body{background:var(--cream);color:var(--ink);font-family:'Inter',system-ui,sans-serif}
.cdv-bandeau{background:#2b2620;color:#f3ece0;font-size:.8rem;line-height:1.45;padding:9px 16px;text-align:center}
.cdv-bandeau b{color:#e2c67e}
.cdv-left{position:sticky;top:calc(var(--cdv-top,0px) + 12px);min-width:0;z-index:1;align-self:start}
.cdv-stage{position:relative;border-radius:var(--radius);border:1px solid var(--line);overflow:hidden;perspective:900px;
background:radial-gradient(120% 90% at 50% 20%,#f6f1e8 0%,#ece3d4 70%,#e2d6c2 100%);aspect-ratio:1/1;display:grid;place-items:center}
.cdv-stage svg{display:block;width:86%;height:78%;transition:transform .6s cubic-bezier(.2,.8,.2,1),filter .6s;filter:drop-shadow(0 5px 7px rgba(60,40,15,.28))}
.cdv-stage[data-vue=relief] svg{transform:rotateX(22deg) rotateY(-26deg) rotateZ(3deg);filter:drop-shadow(12px 16px 9px rgba(60,40,15,.38))}
.cdv-tag{position:absolute;left:10px;top:10px;font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;
background:rgba(255,255,255,.86);border:1px solid var(--line);border-radius:999px;padding:4px 10px;color:#7c6120}
.cdv-ex{position:absolute;left:10px;bottom:10px;font-size:.72rem;font-weight:700;background:#b3261e;color:#fff;border-radius:999px;padding:4px 10px}
.cdv-tools{position:absolute;right:10px;top:10px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.cdv-tools button{font:inherit;font-size:.78rem;font-weight:600;border:1px solid var(--line);background:rgba(255,255,255,.92);border-radius:999px;padding:6px 12px;cursor:pointer;color:var(--ink)}
.cdv-tools button[aria-pressed=true]{background:#2b2620;color:#fff;border-color:#2b2620}
.cdv-note{margin-top:10px;font-size:.8rem;color:var(--ink-soft);background:#fff;border:1px solid var(--line);border-radius:12px;padding:9px 12px;line-height:1.45}
.cdv-step{border:1px solid var(--line);border-radius:14px;background:#fff;padding:14px 14px 16px;margin:0 0 12px}
.cdv-step h3{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:1rem;font-family:var(--font-display),Georgia,serif}
.cdv-step h3 small{font:500 .78rem Inter,sans-serif;color:var(--ink-soft)}
.cdv-n{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:#c9a24b;color:#fff;display:grid;place-items:center;font:700 .85rem Inter,sans-serif}
.cdv-sub{font-size:.84rem;color:var(--ink-soft);margin:8px 0 0;line-height:1.5}
.cdv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
.cdv-opt{font:inherit;border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:8px 6px;cursor:pointer;display:flex;
flex-direction:column;align-items:center;gap:5px;font-size:.8rem;font-weight:600;color:var(--ink);text-align:center;min-width:0}
.cdv-opt svg{width:100%;height:58px;display:block}
.cdv-opt small{font-weight:500;color:var(--ink-soft);font-size:.7rem;line-height:1.3}
.cdv-opt[aria-pressed=true]{border-color:#c9a24b;background:#fbf6ea;box-shadow:0 0 0 2px rgba(201,162,75,.25)}
.cdv-seg{display:flex;flex-wrap:wrap;gap:8px}
.cdv-seg button{font:inherit;font-size:.84rem;font-weight:600;border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:8px 14px;cursor:pointer;color:var(--ink);min-height:40px}
.cdv-seg button[aria-pressed=true]{border-color:#c9a24b;background:#fbf6ea;box-shadow:0 0 0 2px rgba(201,162,75,.25)}
.cdv-seg button small{font-weight:500;color:var(--ink-soft)}
.cdv-champ{margin-top:10px}
.cdv-champ label{display:flex;justify-content:space-between;font-size:.82rem;font-weight:600;margin-bottom:4px}
.cdv-champ label small{font-weight:500;color:var(--ink-soft)}
.cdv-champ input,.cdv-champ select{width:100%;box-sizing:border-box;font:inherit;font-size:.9rem;border:1.5px solid var(--line);border-radius:10px;padding:9px 12px;background:#fff;color:var(--ink);min-width:0}
.cdv-champ input:focus,.cdv-ligne input:focus{outline:2px solid rgba(201,162,75,.5);border-color:#c9a24b}
.cdv-cote{font-weight:700;font-size:.88rem;margin:14px 0 6px;display:flex;align-items:center;gap:8px}
.cdv-cote small{font-weight:500;color:var(--ink-soft)}
.cdv-ligne{display:grid;grid-template-columns:104px minmax(0,1fr) auto;gap:6px;margin-top:6px;align-items:center}
.cdv-ligne select,.cdv-ligne input{box-sizing:border-box;width:100%;min-width:0;font:inherit;font-size:.86rem;border:1.5px solid var(--line);border-radius:10px;padding:8px 9px;background:#fff;color:var(--ink)}
.cdv-ligne .cdv-act{display:flex;gap:3px}
.cdv-ligne .cdv-act button{font:inherit;width:32px;height:36px;border:1px solid var(--line);background:#faf7f0;border-radius:8px;cursor:pointer;color:var(--ink);padding:0}
.cdv-ligne .cdv-act button:disabled{opacity:.35;cursor:default}
.cdv-plus{margin-top:8px;font:inherit;font-size:.84rem;font-weight:600;border:1.5px dashed #c9a24b;background:#fffaf0;border-radius:10px;padding:8px 14px;cursor:pointer;color:var(--ink)}
.cdv-plus:disabled{opacity:.45;cursor:default}
.cdv-up{position:relative;display:inline-flex;align-items:center;gap:8px;margin-top:10px;font-weight:600;font-size:.88rem;border:1.5px dashed #c9a24b;border-radius:12px;padding:10px 14px;cursor:pointer;background:#fffaf0}
.cdv-up input{position:absolute;opacity:0;width:1px;height:1px}
[hidden]{display:none!important}
.cdv-sum{font-size:.86rem;line-height:1.7;margin:0;padding:0;list-style:none}
.cdv-sum li{display:flex;justify-content:space-between;gap:12px;border-bottom:1px dashed var(--line)}
.cdv-sum li span:last-child{font-weight:600;text-align:right;min-width:0;overflow-wrap:anywhere}
.cdv-tot{display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;font-weight:700}
.cdv-tot b{font-size:1.35rem;color:#a98935}
.cdv-manque{font-size:.8rem;color:#b3261e;margin:8px 0 0}
.cdv-cart{width:100%;margin-top:10px}
.cdv-cart[disabled]{opacity:.45;cursor:not-allowed}
.cdv-atelier{margin:34px auto 0;padding:18px clamp(16px,4vw,40px) 26px;border-top:3px solid #2b2620;background:#faf7f0}
.cdv-atelier h2{font-size:1.15rem;margin:0 0 4px}
.cdv-atelier p{font-size:.86rem;color:var(--ink-soft);margin:0 0 10px;max-width:70ch}
.cdv-fichier{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.cdv-fichier figure{margin:0;min-width:0}.cdv-fichier figcaption{font-size:.78rem;font-weight:600;margin-bottom:4px}
.cdv-fichier svg{display:block;width:100%;max-width:420px;height:auto;margin:0 auto}
.cdv-faits{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.cdv-faits span{font-size:.78rem;background:#fff;border:1px solid var(--line);border-radius:999px;padding:4px 10px;overflow-wrap:anywhere;max-width:100%}
.cdv-valider{margin-top:14px;font-size:.84rem;background:#fffbe9;border:1px solid #ecd99a;border-radius:12px;padding:10px 14px}
.cdv-valider li{margin:3px 0}
@media (max-width:900px){main>.container.product-layout,.cdv-atelier{padding-left:16px;padding-right:16px;box-sizing:border-box}
.cdv-left{display:contents}.cdv-stage{position:sticky;top:var(--cdv-top,0px);z-index:20;aspect-ratio:auto;height:34vh;margin:0 -16px;border-radius:0 0 var(--radius) var(--radius);border-left:0;border-right:0;box-shadow:0 8px 18px rgba(43,38,32,.12)}
.cdv-stage svg{height:72%}.cdv-note{margin:10px 0 14px}.cdv-ligne{grid-template-columns:92px minmax(0,1fr) auto}.cdv-ligne .cdv-act button{width:30px}}
@media (max-width:420px){.cdv-ligne{grid-template-columns:minmax(0,1fr) auto}.cdv-ligne select{grid-column:1/-1}}
"""

DESC = """<div class="product-desc"><p><strong>Une carte de visite qu'on ne jette pas : en bois, gravée et découpée dans notre atelier.</strong></p>
<p>Choisissez un modèle, écrivez vos coordonnées, ajoutez votre logo ou vos initiales et un QR code vers votre site : la carte se dessine sous vos yeux, au format d'une carte bancaire. Idéale pour les artisans, créateurs, restaurants, salons et indépendants.</p>
<h3>Ce que vous pouvez choisir</h3>
<ul><li>Le modèle : motif ajouré, cachet, règle graduée, carte verticale…</li>
<li>Vos lignes de texte, avec une petite icône (téléphone, e-mail, site, réseaux).</li>
<li>Votre logo ou vos initiales, et un QR code à scanner.</li>
<li>Recto seul ou recto verso.</li></ul>
<h3>Dimensions</h3>
<ul><li>85,6 × 54 mm, le format d'une carte bancaire : elle tient dans un portefeuille.</li><li>Bois clair, coins arrondis.</li></ul></div>
<div class="info-accordion"><details><summary>📏 Taille &amp; Matériaux</summary><div class="info-body">Taille &amp; Matériaux
- 85,6 × 54 mm (format carte bancaire), coins arrondis.
- Bois clair, gravé et découpé au laser dans notre atelier en France.
- Vendues par lot.</div></details>
<details><summary>✨ Personnalisation &amp; Entretien</summary><div class="info-body">Personnalisation &amp; Entretien
- Texte, logo, QR code et motif ajouré au choix. Votre logo et votre QR code sont vérifiés par notre atelier avant la gravure.
- Chaque carte est en bois : le veinage et la teinte varient légèrement d'une carte à l'autre.
- Entretien : un coup de chiffon sec suffit.</div></details>
<details><summary>🚚 Expédition &amp; Retour</summary><div class="info-body">Expédition &amp; Retour
- Expédié en envoi suivi, bien protégé.
- Produit personnalisé : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.</div></details></div>"""

FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;700&family=Cinzel:wght@600&family=Cinzel+Decorative:wght@700&family=Montserrat:wght@600&family=Great+Vibes&family=Allura&family=Pacifico&display=swap"

HTML = r"""<title>Carte de visite en bois</title>
<link rel="stylesheet" href="__FONTS__">
<style>__CSS__</style><style>__CSSMAQ__</style>
<div class="cdv-bandeau"><b>Maquette — rien n'est en ligne.</b> « Créez votre carte de visite en bois », sur le modèle du générateur de cartes d'Atomm.</div>
__HEADER__
<main>
<nav class="container" style="padding-top:14px;font-size:.84rem;color:var(--ink-soft)"><a href="#">Boutique</a> / <a href="#">Papeterie &amp; Bureau</a></nav>
<div class="container product-layout">
  <div class="cdv-left">
    <div class="cdv-stage" id="stage" data-vue="face">
      <span class="cdv-tag">Votre carte</span>
      <div class="cdv-tools"><button type="button" id="bRecto" aria-pressed="true">Recto</button><button type="button" id="bVerso" aria-pressed="false" hidden>Verso</button><button type="button" id="bRelief" aria-pressed="false">En relief</button></div>
      <svg id="svg" aria-label="Aperçu de votre carte de visite"></svg>
      <span class="cdv-ex" id="exTag">Exemple : écrivez vos coordonnées</span>
    </div>
    <div class="cdv-note">Les parties sombres du motif sont <b>découpées à jour</b> : on voit à travers la carte. Le texte, le logo et le QR code sont <b>gravés</b> dans le bois.</div>
  </div>
  <div class="product-info">
    <h1>Cartes de visite en bois gravées, à créer vous-même</h1>
    <p style="color:var(--ink-soft);margin-top:0">Vos coordonnées, votre logo et un QR code, gravés et découpés dans le bois. Au format d'une carte bancaire.</p>
    <div class="price-lead" id="prixLead"></div>

    <section class="cdv-step"><h3><span class="cdv-n">1</span>Choisissez un modèle</h3>
      <div class="cdv-grid" id="modeles"></div>
      <p class="cdv-sub">Les quatre premiers modèles sont <b>ajourés</b> : leur motif est découpé dans le bois (+ 20 %).</p>
    </section>

    <section class="cdv-step"><h3><span class="cdv-n">2</span>Vos coordonnées</h3>
      <div class="cdv-champ" style="margin-top:0"><label for="titre">Le nom en grand <small id="cTitre"></small></label><input id="titre" maxlength="32" placeholder="Votre nom ou celui de votre entreprise" autocomplete="off"></div>
      <div class="cdv-cote">Au recto <small>jusqu'à 6 lignes</small></div>
      <div id="lignesR"></div><button type="button" class="cdv-plus" id="plusR">+ Ajouter une ligne</button>
      <div class="cdv-cote" style="margin-top:18px">Recto seul ou recto verso ?</div>
      <div class="cdv-seg" id="faces"></div>
      <p class="cdv-sub">Le recto est compris dans le prix. La gravure du verso est en supplément.</p>
      <div id="blocVerso" hidden>
        <div class="cdv-cote">Au verso <small>le nom en grand y est repris</small></div>
        <div id="lignesV"></div><button type="button" class="cdv-plus" id="plusV">+ Ajouter une ligne</button>
      </div>
    </section>

    <section class="cdv-step"><h3><span class="cdv-n">3</span>Votre logo <small>facultatif</small></h3>
      <div class="cdv-seg" id="logoType"></div>
      <div id="logoInit">
        <div class="cdv-champ"><label for="init">Vos initiales <small>1 à 3 lettres</small></label><input id="init" maxlength="3" autocomplete="off" style="max-width:140px;text-transform:uppercase"></div>
        <div class="cdv-seg" id="initStyle" style="margin-top:10px"></div>
      </div>
      <div id="logoImg" hidden>
        <label class="cdv-up"><input type="file" id="logoFile" accept="image/*">📎 <span id="logoNom">Choisir mon logo</span></label>
        <p class="cdv-sub">Un logo noir sur fond blanc (ou transparent) donne la plus belle gravure. Notre atelier le vérifie avant de graver.</p>
      </div>
    </section>

    <section class="cdv-step"><h3><span class="cdv-n">4</span>Un QR code <small>facultatif</small></h3>
      <div class="cdv-champ" style="margin-top:0"><label for="qr">Le lien à ouvrir quand on scanne la carte</label><input id="qr" inputmode="url" placeholder="https://votre-site.fr" autocomplete="off"></div>
      <p class="cdv-sub" id="qrMsg"></p>
      <div class="cdv-seg" id="qrCote" style="margin-top:10px" hidden></div>
    </section>

    <section class="cdv-step"><h3><span class="cdv-n">5</span>L'écriture</h3>
      <div class="cdv-champ" style="margin-top:0"><label for="police">Écriture de gravure</label><select id="police"></select></div>
      <div class="cdv-cote">Alignement du texte</div>
      <div class="cdv-seg" id="align"></div>
    </section>

    <section class="cdv-step" id="etMotif"><h3><span class="cdv-n">6</span>Le motif ajouré</h3>
      <div class="cdv-grid" id="motifs"></div>
      <p class="cdv-sub">Le motif est découpé dans le bois. Autour du logo, le bois reste plein.</p>
    </section>

    <section class="cdv-step"><h3><span class="cdv-n" id="nQte">7</span>La quantité</h3>
      <div class="cdv-seg" id="lots"></div>
    </section>

    <section class="cdv-step" id="etRes"><h3><span class="cdv-n" id="nRes">8</span>Résumé de votre commande</h3>
      <ul class="cdv-sum" id="resume"></ul>
      <div class="cdv-tot"><span>Total <small style="font-weight:500;color:var(--ink-soft)">hors livraison</small></span><b id="total"></b></div>
      <p class="cdv-manque" id="manque"></p>
      <button type="button" class="btn btn-gold cdv-cart" id="panier">Ajouter au panier</button>
    </section>
    __TRUST__
    __DESC__
  </div>
</div>

<section class="cdv-atelier">
  <h2>Pour l'atelier : le fichier de la machine</h2>
  <p>Ce que Gestion fabriquerait à partir de cette commande : <b style="color:#c62828">rouge</b> = contour à découper en dernier, <b style="color:#1565c0">bleu</b> = motif à découper à jour, <b>noir</b> = à graver. Une carte ; la planche répète la carte autant de fois que le lot.</p>
  <div class="cdv-fichier" id="fichier"></div>
  <div class="cdv-faits" id="faits"></div>
  <div class="cdv-valider"><b>À valider par vous avant de construire :</b><ul>
    <li><b>Les prix</b> (retenus le 10/12) : carte gravée 19,90 € les 10, 34,90 € les 25, 59,90 € les 50, 99,90 € les 100 ; carte ajourée + 20 % ; verso + 30 %. À ajuster quand une carte gravée et une carte ajourée auront été chronométrées.</li>
    <li><b>Le bois et son épaisseur</b> : une carte de visite demande un bois fin (1 à 2 mm). Lequel avez-vous, ou lequel acheter ?</li>
    <li><b>Les 10 modèles et les 6 motifs</b> : dessinés pour cette maquette, à garder, renommer ou retirer.</li>
    <li><b>La carte « support de téléphone » d'Atomm</b> n'est pas reprise (je n'ai pas compris comment elle tient le téléphone) ; les cartes en métal noir et en papier non plus.</li>
    <li><b>Aperçu à valider</b> avant de graver tout un lot (logo, QR code) : oui ou non ?</li>
  </ul></div>
</section>
</main>
__FOOTER__
<script>__QRLIB__</script>
<script>
(function(){
const D=__DATA__, $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const eur=n=>n.toFixed(2).replace(".",",")+" €";
const f=n=>(Math.round(n*100)/100).toString();
const BOIS="#e7cd9d", BOIS2="#dcbd86", ENC="#5a3317", BRULE="#8a5a2b", TROU="#33241a";
const S={modele:"fenetre",cote:"recto",vue:"face",faces:"recto",titre:"Atelier des Pins",
  R:[{ic:"",t:"Camille Morel"},{ic:"",t:"Céramiste"},{ic:"tel",t:"06 00 00 00 00"},{ic:"mail",t:"bonjour@votre-site.fr"}],
  V:[{ic:"web",t:"votre-site.fr"},{ic:"insta",t:"@votre.compte"},{ic:"lieu",t:"12 rue des Pins, 75000 Paris"}],
  qr:"https://votre-site.fr",qrCote:"recto",logo:"init",init:"AP",initStyle:"entrelace",img:null,police:"playfair",align:"auto",motif:"losanges",lot:"25",touche:false};
const police=()=>D.polices.find(p=>p[0]===S.police);
const cx=document.createElement("canvas").getContext("2d");
function larg(t,fam,poids,mm){cx.font=poids+" 100px "+fam;return cx.measureText(t).width/100*mm;}

/* ---------- icônes (dessinées pour la maquette, boîte de 24) ---------- */
const IC={
 tel:'<path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/>',
 mail:'<path fill-rule="evenodd" d="M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2zm0 3.3v1.9l8 4.6 8-4.6V7.8l-8 4.6-8-4.6z"/>',
 web:'<g fill="none" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M4.6 7.4h14.8M4.6 16.6h14.8"/></g>',
 lieu:'<path fill-rule="evenodd" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"/>',
 insta:'<g fill="none" stroke-width="2"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/></g><circle cx="17.2" cy="6.8" r="1.3"/>',
 fb:'<path d="M13.6 21.5v-7.6h2.5l.4-3.1h-2.9V9c0-.9.3-1.5 1.6-1.5h1.5V4.7c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.3v3.1h2.5v7.6h2.8z"/>',
 tiktok:'<path d="M16 3c.3 2.2 1.6 3.6 3.8 3.8v2.8c-1.4.1-2.6-.3-3.8-1.1v6.1c0 5.6-6.6 7.3-9.2 3.3-1.7-2.6-.7-7.1 4.7-7.3v3c-.4.1-.9.2-1.3.3-1.2.4-1.9 1.2-1.7 2.5.4 2.6 5.1 3.4 4.7-1.7V3H16z"/>',
 yt:'<path fill-rule="evenodd" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.2V8.8l5.4 3.2-5.4 3.2z"/>',
 in:'<path d="M6.9 8.8H4V20h2.9V8.8zM5.45 4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM20 13.4c0-3-1.6-4.8-4.1-4.8-1.4 0-2.4.7-2.9 1.5V8.8h-2.8V20H13v-6c0-1.5.7-2.5 2-2.5 1.2 0 1.9.8 1.9 2.5v6H20v-6.6z"/>'};
function icone(k,x,y,t,coul){return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(t/24)})" fill="${coul}" stroke="${coul}" stroke-width="0">${IC[k]}</g>`;}

/* ---------- modèles : toutes les mesures en millimètres ---------- */
function geo(id,cote){
  const P=id==="portrait"||id==="colonne", W=P?54:85.6, H=P?85.6:54;
  let g;
  if(id==="fenetre") g={zones:[{x:3,y:3,w:31,h:48}],logo:{cx:18.5,cy:27,r:9.3,disque:1},bloc:{x:38,y:6,w:43.6,h:42,al:"g"},T:5,qr:12.5};
  else if(id==="ruban") g={zones:[{x:3,y:3,w:79.6,h:11.5}],logo:{cx:14.5,cy:34,r:8.6},bloc:{x:28,y:18,w:53.6,h:32,al:"g"},T:5,qr:11};
  else if(id==="ecrin") g={zones:[{x:3,y:3,w:9.6,h:48},{x:73,y:3,w:9.6,h:48}],logo:{cx:42.8,cy:11.5,r:6},bloc:{x:15.5,y:19.5,w:54.6,h:30.5,al:"c"},T:4.6,qr:10.5};
  else if(id==="portrait") g={zones:[{x:3,y:3,w:48,h:30}],logo:{cx:27,cy:18,r:9.6,disque:1},bloc:{x:5,y:36.5,w:44,h:45,al:"c"},T:5,qr:14};
  else if(id==="cachet") g={zones:[],logo:{cx:20.5,cy:27,r:14.5,anneaux:1},bloc:{x:40,y:6,w:41.6,h:42,al:"c"},T:5,qr:12};
  else if(id==="grandlogo") g={zones:[],logo:{cx:21,cy:27,r:17.5},bloc:{x:43,y:6,w:38.6,h:42,al:"d"},T:5,qr:12};
  else if(id==="regle") g={zones:[],logo:{cx:11,cy:11.5,r:6.2},bloc:{x:21,y:4,w:60.6,h:37,al:"g"},T:5,qr:11,regle:1};
  else if(id==="arcs") g={zones:[],logo:{cx:10.5,cy:10.5,r:5.8},bloc:{x:5,y:19,w:50,h:31,al:"g"},T:4.8,qr:11,arcs:1};
  else if(id==="colonne") g={zones:[],logo:{cx:17,cy:13,r:6.5},bloc:{x:10.5,y:23,w:39,h:57.5,al:"g"},T:6,qr:15,trait:1};
  else g={zones:[],logo:{cx:10.5,cy:10.5,r:5.8},bloc:{x:5,y:19,w:75.6,h:31,al:"g"},T:5.2,qr:11.5};
  g.W=W;g.H=H;g.P=P;
  if(cote==="verso"&&!P&&id!=="ecrin"){ // au verso, la carte est retournée : gauche et droite s'échangent
    const m=o=>Object.assign({},o,{x:W-o.x-o.w});
    g.zones=g.zones.map(m);g.logo=Object.assign({},g.logo,{cx:W-g.logo.cx});g.bloc=m(g.bloc);g.bloc.al=g.bloc.al==="g"?"d":g.bloc.al==="d"?"g":"c";g.miroir=1;
  }
  if(S.align!=="auto") g.bloc.al=S.align;
  return g;
}

/* ---------- motifs ajourés : seulement des trous ENTIERS, loin du logo ---------- */
function trous(z,lg,type){
  const out=[], pont=0.7;
  const ok=(x,y,e)=>x-e>=z.x+0.9&&x+e<=z.x+z.w-0.9&&y-e>=z.y+0.9&&y+e<=z.y+z.h-0.9&&(!lg||Math.hypot(x-lg.cx,y-lg.cy)>lg.r+1.6+e);
  const P=(d)=>out.push(d);
  if(type==="losanges"){const s=5.2,e=s/2-pont/2;for(let j=0,y=z.y+s/2;y<z.y+z.h;y+=s/2,j++)for(let x=z.x+s/2+(j%2?s/2:0);x<z.x+z.w;x+=s)if(ok(x,y,e*0.98))P(`M${f(x)} ${f(y-e)}L${f(x+e)} ${f(y)}L${f(x)} ${f(y+e)}L${f(x-e)} ${f(y)}z`);}
  else if(type==="alveoles"){const r=2.25,dx=r*1.732+pont,dy=r*1.5+pont*0.87;for(let j=0,y=z.y+r;y<z.y+z.h;y+=dy,j++)for(let x=z.x+r+(j%2?dx/2:0);x<z.x+z.w;x+=dx)if(ok(x,y,r)){let d="";for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3;d+=(k?"L":"M")+f(x+r*Math.cos(a))+" "+f(y+r*Math.sin(a));}P(d+"z");}}
  else if(type==="ronds"){const s=4.5;for(let j=0,y=z.y+s/2;y<z.y+z.h;y+=s*0.87,j++)for(let x=z.x+s/2+(j%2?s/2:0);x<z.x+z.w;x+=s){const t=(x-z.x)/z.w,r=0.65+1.25*Math.abs(Math.sin(t*Math.PI));if(ok(x,y,r))P(`M${f(x-r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2*r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2*r)} 0z`);}}
  else if(type==="triangles"){const c=4.6,h=c*0.866,pas=c/2+pont*0.6;for(let j=0,y=z.y+h/2+0.4;y<z.y+z.h;y+=h+pont,j++)for(let i=0,x=z.x+c/2;x<z.x+z.w;x+=pas,i++){const up=(i+j)%2===0;if(ok(x,y,c/2*0.92)){const a=y+(up?h/2:-h/2),b=y+(up?-h/2:h/2);P(`M${f(x-c/2+pont/2)} ${f(a)}L${f(x+c/2-pont/2)} ${f(a)}L${f(x)} ${f(b+(up?pont*0.6:-pont*0.6))}z`);}}}
  else if(type==="lames"){const l=1.7,ht=6.4,pen=1.6,dx=l+pont+0.5;for(let j=0,y=z.y+ht/2+0.6;y<z.y+z.h;y+=ht+pont+0.4,j++)for(let x=z.x+2+(j%2?dx/2:0);x<z.x+z.w;x+=dx)if(ok(x,y,ht/2+0.2))P(`M${f(x-l/2+pen/2)} ${f(y-ht/2)}L${f(x+l/2+pen/2)} ${f(y-ht/2)}L${f(x+l/2-pen/2)} ${f(y+ht/2)}L${f(x-l/2-pen/2)} ${f(y+ht/2)}z`);}
  else {const c=3.5,s=c+pont+0.1,r=0.6;for(let y=z.y+s/2+0.2;y<z.y+z.h;y+=s)for(let x=z.x+s/2+0.2;x<z.x+z.w;x+=s)if(ok(x,y,c/2))P(`M${f(x-c/2+r)} ${f(y-c/2)}h${f(c-2*r)}q${f(r)} 0 ${f(r)} ${f(r)}v${f(c-2*r)}q0 ${f(r)} ${f(-r)} ${f(r)}h${f(-(c-2*r))}q${f(-r)} 0 ${f(-r)} ${f(-r)}v${f(-(c-2*r))}q0 ${f(-r)} ${f(r)} ${f(-r)}z`);}
  return out.join("");
}

/* ---------- QR code calculé par la page ---------- */
let QRC={k:"",m:null};
function qrModules(t){if(QRC.k===t)return QRC.m;let m=null;try{const q=qrcode(0,"M");q.addData(t);q.make();const n=q.getModuleCount();m=[];for(let r=0;r<n;r++){m.push([]);for(let c=0;c<n;c++)m[r].push(q.isDark(r,c));}}catch(e){m=null;}QRC={k:t,m};return m;}
function lienQR(){const t=(S.qr||"").trim();if(!t)return "";return /^https?:\/\//i.test(t)?t:(/^[^\s@]+\.[a-z]{2,}(\/\S*)?$/i.test(t)?"https://"+t:"");}
function dessinQR(x,y,t,coul,mini){
  const m=mini?null:qrModules(lienQR());
  if(!m){ // vignette : trois repères, sans le détail
    const c=t/7,rep=(a,b)=>`<path fill-rule="evenodd" d="M${f(a)} ${f(b)}h${f(c*3)}v${f(c*3)}h${f(-c*3)}zM${f(a+c*.75)} ${f(b+c*.75)}v${f(c*1.5)}h${f(c*1.5)}v${f(-c*1.5)}z"/>`;
    return `<g fill="${coul}">${rep(x,y)}${rep(x+c*4,y)}${rep(x,y+c*4)}<rect x="${f(x+c*4)}" y="${f(y+c*4)}" width="${f(c*1.2)}" height="${f(c*1.2)}"/><rect x="${f(x+c*5.8)}" y="${f(y+c*5.8)}" width="${f(c*1.2)}" height="${f(c*1.2)}"/><rect x="${f(x+c*4)}" y="${f(y+c*6)}" width="${f(c*1.2)}" height="${f(c)}"/></g>`;
  }
  const n=m.length,c=t/n;let d="";
  for(let r=0;r<n;r++){let c0=-1;for(let k=0;k<=n;k++){const on=k<n&&m[r][k];if(on&&c0<0)c0=k;if(!on&&c0>=0){d+=`M${f(x+c0*c)} ${f(y+r*c)}h${f((k-c0)*c)}v${f(c)}h${f(-(k-c0)*c)}z`;c0=-1;}}}
  return `<path d="${d}" fill="${coul}"/>`;
}

/* ---------- bloc de texte ---------- */
function coupe(t,fam,poids,mm,w){ // le nom en grand tient sur 1 ou 2 lignes
  const mots=t.trim().split(/\s+/);if(larg(t,fam,poids,mm)<=w||mots.length<2)return [t.trim()];
  let best=null;for(let i=1;i<mots.length;i++){const a=mots.slice(0,i).join(" "),b=mots.slice(i).join(" "),m=Math.max(larg(a,fam,poids,mm),larg(b,fam,poids,mm));if(!best||m<best.m)best={m,l:[a,b]};}
  return best.l;
}
function bloc(g,cote,coul,mini){
  const B=g.bloc,[,,fam,poids]=police(),fam2="Inter,sans-serif";
  const lignes=(cote==="verso"?S.V:S.R).filter(l=>l.t.trim());
  const qrIci=lienQR()&&(S.faces==="recto"?cote==="recto":S.qrCote===cote);
  const titre=S.titre.trim();
  let T=g.T,L=2.75,it=[];
  if(titre){const ls=coupe(titre,fam,poids,T,B.w);const m=Math.max(...ls.map(x=>larg(x,fam,poids,T)));if(m>B.w)T=T*B.w/m;ls.forEach((x,i)=>it.push({k:"t",t:x,h:T*1.16,s:T}));it.push({k:"sep",h:2.6});}
  lignes.forEach(l=>{const ic=l.ic?L*1.02+0.9:0;let s=L;const w=larg(l.t,fam2,500,L)+ic;if(w>B.w)s=L*B.w/w;it.push({k:"l",t:l.t,ic:l.ic,h:L*1.42,s});});
  if(qrIci)it.push({k:"qr",h:g.qr+2.2,s:g.qr});
  if(it.length&&it[it.length-1].k==="sep")it.pop();
  let Ht=it.reduce((a,b)=>a+b.h,0),k=Ht>B.h?B.h/Ht:1;
  let y=B.y+(B.h-Ht*k)/2,o="";
  const anc=B.al==="g"?"start":B.al==="c"?"middle":"end",ax=B.al==="g"?B.x:B.al==="c"?B.x+B.w/2:B.x+B.w;
  for(const e of it){const h=e.h*k;
    if(e.k==="t"){const s=e.s*k;o+=`<text x="${f(ax)}" y="${f(y+s*0.9)}" font-family="${esc(fam)}" font-weight="${poids}" font-size="${f(s)}" text-anchor="${anc}" fill="${coul}">${esc(e.t)}</text>`;}
    else if(e.k==="sep"){const w=Math.min(20,B.w*0.45),x0=B.al==="g"?B.x:B.al==="c"?B.x+B.w/2-w/2:B.x+B.w-w;o+=`<rect x="${f(x0)}" y="${f(y+h/2-0.15)}" width="${f(w)}" height="0.3" fill="${coul}"/>`;}
    else if(e.k==="l"){const s=e.s*k,ic=e.ic?s*1.02:0,gap=e.ic?s*0.34:0,wt=larg(e.t,fam2,500,s),tot=wt+ic+gap;
      const x0=B.al==="g"?B.x:B.al==="c"?B.x+B.w/2-tot/2:B.x+B.w-tot;
      if(e.ic)o+=icone(e.ic,x0,y+h/2-ic/2,ic,coul);
      o+=`<text x="${f(x0+ic+gap)}" y="${f(y+h/2+s*0.36)}" font-family="${fam2}" font-weight="500" font-size="${f(s)}" fill="${coul}">${esc(e.t)}</text>`;}
    else {const s=e.s*k,x0=B.al==="g"?B.x:B.al==="c"?B.x+B.w/2-s/2:B.x+B.w-s;o+=dessinQR(x0,y+h-s,s,coul,mini);}
    y+=h;}
  return o;
}

/* ---------- logo ---------- */
function logo(g,coul,fichier){
  const l=g.logo;let o="";
  if(S.logo==="aucun")return "";
  if(l.disque&&!fichier)o+=`<circle cx="${f(l.cx)}" cy="${f(l.cy)}" r="${f(l.r+1.4)}" fill="${BOIS}"/>`;
  if(l.anneaux)o+=`<circle cx="${f(l.cx)}" cy="${f(l.cy)}" r="${f(l.r)}" fill="none" stroke="${coul}" stroke-width="0.55"/><circle cx="${f(l.cx)}" cy="${f(l.cy)}" r="${f(l.r-1.5)}" fill="none" stroke="${coul}" stroke-width="0.25"/>`;
  const r=l.anneaux?l.r-3.2:l.r;
  if(S.logo==="image"){if(S.img)o+=`<image href="${S.img}" x="${f(l.cx-r)}" y="${f(l.cy-r)}" width="${f(2*r)}" height="${f(2*r)}" preserveAspectRatio="xMidYMid meet"/>`;
    else o+=`<circle cx="${f(l.cx)}" cy="${f(l.cy)}" r="${f(r)}" fill="none" stroke="${coul}" stroke-width="0.3" stroke-dasharray="1.2 1"/><text x="${f(l.cx)}" y="${f(l.cy+r*0.12)}" font-family="Inter,sans-serif" font-weight="600" font-size="${f(r*0.36)}" text-anchor="middle" fill="${coul}">votre logo</text>`;return o;}
  const t=(S.init||"").trim().toUpperCase().slice(0,3);if(!t)return o;
  const fam="'Playfair Display',Georgia,serif";
  if(S.initStyle==="entrelace"&&t.length===2){
    let s=r*1.55;const w1=larg(t[0],fam,700,s),w2=larg(t[1],fam,700,s),tot=w1*0.62+w2;if(tot>r*1.9)s*=r*1.9/tot;
    const a=larg(t[0],fam,700,s),b=larg(t[1],fam,700,s),x0=l.cx-(a*0.62+b)/2;
    o+=`<text x="${f(x0)}" y="${f(l.cy+s*0.22)}" font-family="${fam}" font-weight="700" font-size="${f(s)}" fill="${coul}">${esc(t[0])}</text>`;
    o+=`<text x="${f(x0+a*0.62)}" y="${f(l.cy+s*0.46)}" font-family="${fam}" font-weight="700" font-size="${f(s)}" fill="${coul}" stroke="${fichier?"#fff":BOIS}" stroke-width="${f(s*0.09)}" paint-order="stroke" stroke-linejoin="round">${esc(t[1])}</text>`;
  }else{let s=r*(t.length===1?1.75:t.length===2?1.3:0.98);const w=larg(t,fam,700,s);if(w>r*1.85)s*=r*1.85/w;
    o+=`<text x="${f(l.cx)}" y="${f(l.cy+s*0.35)}" font-family="${fam}" font-weight="700" font-size="${f(s)}" text-anchor="middle" fill="${coul}">${esc(t)}</text>`;}
  return o;
}

/* ---------- la carte ---------- */
let NID=0;
function carte(id,cote,opt){
  opt=opt||{};const g=geo(id,cote),W=g.W,H=g.H,fi=!!opt.fichier,coul=fi?"#111":ENC,u="c"+(++NID);
  let o=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fi?-2:-1.5} ${fi?-2:-1.5} ${f(W+(fi?4:3))} ${f(H+(fi?4:3))}" ${opt.attrs||""}>`;
  o+=`<defs><clipPath id="${u}"><rect width="${W}" height="${H}" rx="3"/></clipPath>`;
  if(!fi)o+=`<linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BOIS}"/><stop offset="1" stop-color="${BOIS2}"/></linearGradient><filter id="${u}f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${g.P?"0.9 0.03":"0.03 0.9"}" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .27  0 0 0 0 .12  0 0 0 .22 0"/></filter>`;
  o+=`</defs>`;
  if(fi)o+=`<rect width="${W}" height="${H}" rx="3" fill="#fff" stroke="#c62828" stroke-width="0.25"/>`;
  else o+=`<rect width="${W}" height="${H}" rx="3" fill="url(#${u}g)"/>`+(opt.mini?"":`<rect width="${W}" height="${H}" rx="3" filter="url(#${u}f)"/>`);
  const avecLogo=S.logo!=="aucun";
  for(const z of g.zones){const d=trous(z,avecLogo&&g.logo.disque?g.logo:null,S.motif);
    o+=fi?`<path d="${d}" fill="none" stroke="#1565c0" stroke-width="0.2"/>`:`<path d="${d}" fill="${TROU}" stroke="${BRULE}" stroke-width="0.18"/>`;}
  o+=`<g clip-path="url(#${u})">`;
  if(g.regle){let d="";for(let i=0;i<=80;i++){const x=2.8+i,h=i%10===0?4.2:i%5===0?3:1.9;d+=`M${f(x)} ${f(H)}v${f(-h)}`;}
    o+=`<path d="${d}" stroke="${coul}" stroke-width="0.22" fill="none"/>`;for(let i=0;i<=80;i+=10)o+=`<text x="${f(2.8+i+(i===0?0.6:0))}" y="${f(H-5)}" font-family="Inter,sans-serif" font-size="1.9" font-weight="600" text-anchor="${i===0?"start":"middle"}" fill="${coul}">${i/10}</text>`;
    o+=`<text x="${f(W-1.6)}" y="${f(H-7.6)}" font-family="Inter,sans-serif" font-size="1.5" text-anchor="end" fill="${coul}">cm</text>`;}
  if(g.arcs){const sx=g.miroir?-1:1,ox=g.miroir?0:W;o+=`<g fill="none" stroke="${coul}" stroke-width="0.3"><circle cx="${f(ox+sx*6)}" cy="30" r="27"/><circle cx="${f(ox+sx*10)}" cy="42" r="36"/><path d="M${f(ox-sx*34)} ${f(H+2)}L${f(ox-sx*8)} -2"/></g>`;}
  if(g.trait)o+=`<path d="M6 5.5V${f(H-5.5)}" stroke="${coul}" stroke-width="0.35" fill="none"/>`;
  o+=logo(g,coul,fi)+bloc(g,cote,coul,opt.mini)+`</g>`;
  if(!fi)o+=`<rect width="${W}" height="${H}" rx="3" fill="none" stroke="${BRULE}" stroke-width="0.3"/>`;
  return o+`</svg>`;
}

/* ---------- affichage ---------- */
const ajoure=()=>geo(S.modele,"recto").zones.length>0;
const base=l=>ajoure()?l.aj:l.prix;
function prix(){const l=D.lots.find(x=>x.id===S.lot);return Math.round(base(l)*(S.faces==="rv"?1+D.versoPct:1)*10)/10;}
function dessiner(){
  if(S.faces==="recto")S.cote="recto";
  $("svg").outerHTML=carte(S.modele,S.cote,{attrs:'id="svg" aria-label="Aperçu de votre carte de visite"'});
  $("bRecto").setAttribute("aria-pressed",S.cote==="recto");$("bVerso").setAttribute("aria-pressed",S.cote==="verso");$("bVerso").hidden=S.faces!=="rv";
  $("bRelief").setAttribute("aria-pressed",S.vue==="relief");$("stage").dataset.vue=S.vue;
  $("exTag").hidden=S.touche;
  // vignettes des modèles avec VOS textes
  $("modeles").querySelectorAll("button").forEach(b=>{b.querySelector("i").innerHTML=carte(b.dataset.v,"recto",{mini:1});b.setAttribute("aria-pressed",b.dataset.v===S.modele);});
  const g=geo(S.modele,"recto"),aj=g.zones.length>0;
  $("etMotif").hidden=!aj;$("nQte").textContent=aj?"7":"6";$("nRes").textContent=aj?"8":"7";
  $("blocVerso").hidden=S.faces!=="rv";$("qrCote").hidden=!(S.faces==="rv"&&lienQR());
  const l=lienQR();$("qrMsg").textContent=!S.qr.trim()?"Laissez vide pour une carte sans QR code.":l?"✓ Le QR code est sur l'aperçu : scannez-le avec votre téléphone pour l'essayer.":"Ce lien n'est pas reconnu. Exemple : https://votre-site.fr";
  $("qrMsg").style.color=S.qr.trim()&&!l?"#b3261e":"";
  // résumé
  const mod=D.modeles.find(m=>m.id===S.modele),lot=D.lots.find(x=>x.id===S.lot),px=prix(),sup=Math.round((Math.round(base(lot)*(1+D.versoPct)*10)/10-base(lot))*100)/100;
  $("lots").querySelectorAll("button").forEach(b=>{const l=D.lots.find(x=>x.id===b.dataset.v);b.querySelector("small").textContent=eur(base(l));});
  const pv=$("faces").querySelector('[data-v="rv"] small');if(pv)pv.textContent="+ "+eur(sup);
  $("prixLead").textContent="dès "+eur(D.lots[0].prix)+" les "+D.lots[0].n+" cartes";
  const L=[["Modèle",mod.nom+(g.P?" (carte verticale)":"")],["Format","85,6 × 54 mm, bois clair"],["Nom en grand",S.titre.trim()||"à écrire"],
    ["Faces",S.faces==="rv"?"recto verso":"recto seul"],...(S.faces==="rv"?[["Gravure du verso","+ "+eur(sup)]]:[]),["Logo",S.logo==="aucun"?"aucun":S.logo==="image"?(S.img?"votre logo":"logo à choisir"):"initiales "+(S.init||"").toUpperCase()],
    ["QR code",l?"oui":"non"],["Écriture",police()[1]]];
  if(aj)L.push(["Motif ajouré",D.motifs.find(m=>m[0]===S.motif)[1]+" (+ "+eur(Math.round((lot.aj-lot.prix)*100)/100)+")"]);
  L.push(["Quantité",lot.n+" cartes"]);
  $("resume").innerHTML=L.map(([a,b])=>`<li><span>${a}</span><span>${esc(b)}</span></li>`).join("");
  $("total").textContent=eur(px);
  const manque=[];if(!S.titre.trim())manque.push("le nom en grand (étape 2)");if(S.logo==="image"&&!S.img)manque.push("votre logo (étape 3)");if(S.qr.trim()&&!l)manque.push("un lien valide pour le QR code (étape 4)");
  $("panier").disabled=manque.length>0;$("manque").textContent=manque.length?"Il manque "+manque.join(" et ")+".":"";
  // fichier de la machine
  $("fichier").innerHTML=`<figure><figcaption>Recto</figcaption>${carte(S.modele,"recto",{fichier:1})}</figure>`+(S.faces==="rv"?`<figure><figcaption>Verso (carte retournée)</figcaption>${carte(S.modele,"verso",{fichier:1})}</figure>`:"");
  const nT=g.zones.reduce((a,z)=>a+(trous(z,S.logo!=="aucun"&&g.logo.disque?g.logo:null,S.motif).match(/M/g)||[]).length,0);
  $("faits").innerHTML=[`Carte ${f(g.W).replace(".",",")} × ${f(g.H).replace(".",",")} mm, coins de 3 mm`,aj?`${nT} découpes à jour, ponts de 0,7 mm`:"aucune découpe à jour",l?"QR code calculé depuis le lien":"sans QR code",`${lot.n} cartes à fabriquer`].map(t=>`<span>${t}</span>`).join("");
}
function seg(id,items,cle,fn){
  $(id).innerHTML=items.map(o=>`<button type="button" data-v="${o[0]}" aria-pressed="${S[cle]===o[0]}">${o[1]}${o[2]?` <small>${o[2]}</small>`:""}</button>`).join("");
  $(id).querySelectorAll("button").forEach(b=>b.onclick=()=>{S[cle]=b.dataset.v;S.touche=true;$(id).querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));if(fn)fn();dessiner();});
}
function lignes(id,cle){
  const L=S[cle];
  $(id).innerHTML=L.map((l,i)=>`<div class="cdv-ligne"><select aria-label="Icône de la ligne ${i+1}" data-i="${i}">${D.icones.map(o=>`<option value="${o[0]}"${o[0]===l.ic?" selected":""}>${o[1]}</option>`).join("")}</select><input aria-label="Texte de la ligne ${i+1}" data-i="${i}" maxlength="44" value="${esc(l.t)}" autocomplete="off"><span class="cdv-act"><button type="button" data-a="h" data-i="${i}" aria-label="Monter la ligne ${i+1}"${i===0?" disabled":""}>↑</button><button type="button" data-a="b" data-i="${i}" aria-label="Descendre la ligne ${i+1}"${i===L.length-1?" disabled":""}>↓</button><button type="button" data-a="x" data-i="${i}" aria-label="Retirer la ligne ${i+1}">✕</button></span></div>`).join("");
  $(id).querySelectorAll("select").forEach(s=>s.onchange=()=>{L[+s.dataset.i].ic=s.value;S.touche=true;dessiner();});
  $(id).querySelectorAll("input").forEach(s=>s.oninput=()=>{L[+s.dataset.i].t=s.value;S.touche=true;dessiner();});
  $(id).querySelectorAll("button").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,a=b.dataset.a;if(a==="x")L.splice(i,1);else{const j=a==="h"?i-1:i+1;[L[i],L[j]]=[L[j],L[i]];}S.touche=true;lignes(id,cle);dessiner();});
  $(cle==="R"?"plusR":"plusV").disabled=L.length>=6;
}
$("plusR").onclick=()=>{S.R.push({ic:"",t:""});lignes("lignesR","R");dessiner();const i=$("lignesR").querySelectorAll("input");i[i.length-1].focus();};
$("plusV").onclick=()=>{S.V.push({ic:"",t:""});lignes("lignesV","V");dessiner();const i=$("lignesV").querySelectorAll("input");i[i.length-1].focus();};
$("titre").value=S.titre;$("titre").oninput=e=>{S.titre=e.target.value;S.touche=true;$("cTitre").textContent=S.titre.length+" / 32";dessiner();};$("cTitre").textContent=S.titre.length+" / 32";
$("init").value=S.init;$("init").oninput=e=>{S.init=e.target.value;S.touche=true;dessiner();};
$("qr").value=S.qr;$("qr").oninput=e=>{S.qr=e.target.value;S.touche=true;dessiner();};
$("police").innerHTML=D.polices.map(p=>`<option value="${p[0]}" style="font-family:${esc(p[2])}">${p[1]}</option>`).join("");$("police").onchange=e=>{S.police=e.target.value;S.touche=true;dessiner();};
$("modeles").innerHTML=D.modeles.map(m=>`<button type="button" class="cdv-opt" data-v="${m.id}"><i style="display:block;width:100%"></i><span>${m.nom}</span><small>${m.s}</small></button>`).join("");
$("modeles").querySelectorAll("button").forEach(b=>b.onclick=()=>{S.modele=b.dataset.v;S.touche=true;dessiner();});
function motifs(){$("motifs").innerHTML=D.motifs.map(m=>`<button type="button" class="cdv-opt" data-v="${m[0]}" aria-pressed="${S.motif===m[0]}"><svg viewBox="0 0 40 22"><rect width="40" height="22" rx="2" fill="${BOIS}"/><path d="${trous({x:0.2,y:0.2,w:39.6,h:21.6},null,m[0])}" fill="${TROU}"/></svg><span>${m[1]}</span></button>`).join("");
  $("motifs").querySelectorAll("button").forEach(b=>b.onclick=()=>{S.motif=b.dataset.v;S.touche=true;motifs();dessiner();});}
motifs();
seg("faces",[["recto","Recto seul"],["rv","Recto verso","+ "+Math.round(D.versoPct*100)+" %"]],"faces",()=>{if(S.faces==="rv")S.cote="verso";});
seg("logoType",[["init","Mes initiales"],["image","Mon logo"],["aucun","Pas de logo"]],"logo",()=>{$("logoInit").hidden=S.logo!=="init";$("logoImg").hidden=S.logo!=="image";});
seg("initStyle",[["entrelace","Entrelacées"],["classique","Classiques"]],"initStyle");
seg("qrCote",[["recto","QR code au recto"],["verso","QR code au verso"]],"qrCote");
seg("align",[["auto","Celui du modèle"],["g","À gauche"],["c","Centré"],["d","À droite"]],"align");
seg("lots",D.lots.map(l=>[l.id,l.n+" cartes",eur(l.prix)]),"lot");
lignes("lignesR","R");lignes("lignesV","V");
$("bRecto").onclick=()=>{S.cote="recto";S.vue="face";dessiner();};
$("bVerso").onclick=()=>{S.cote="verso";S.vue="face";dessiner();};
$("bRelief").onclick=()=>{S.vue=S.vue==="relief"?"face":"relief";dessiner();};
// logo importé : passé en « gravé » (brun, le blanc devient transparent)
function traiter(src){return new Promise(res=>{const im=new Image();im.onload=()=>{const k=Math.min(1,420/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext("2d");x.drawImage(im,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const lum=(0.299*p[i]+0.587*p[i+1]+0.114*p[i+2])/255;p[i+3]=Math.round((1-lum)*p[i+3]);p[i]=90;p[i+1]=51;p[i+2]=23;}x.putImageData(d,0,0);res(c.toDataURL("image/png"));};im.onerror=()=>res(null);im.src=src;});}
$("logoFile").onchange=e=>{const fl=e.target.files&&e.target.files[0];if(!fl)return;const r=new FileReader();r.onload=async()=>{const t=await traiter(r.result);if(t){S.img=t;S.touche=true;$("logoNom").textContent="✓ "+fl.name;dessiner();}};r.readAsDataURL(fl);};
function sousEntete(){const h=document.querySelector("header");let t=0;if(h&&/sticky|fixed/.test(getComputedStyle(h).position))t=h.offsetHeight;document.documentElement.style.setProperty("--cdv-top",t+"px");}
sousEntete();window.addEventListener("resize",sousEntete);
// téléphone : l'aperçu reste collé sous l'en-tête pendant les étapes, puis se décolle au résumé
let attente=false;function decoller(){attente=false;const st=$("stage"),e=$("etRes");let d=0;if(matchMedia("(max-width:900px)").matches){const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--cdv-top"))||0;d=Math.min(0,e.getBoundingClientRect().top-(top+st.offsetHeight+8));d=Math.max(d,-(top+st.offsetHeight+30));}st.style.transform=d?"translateY("+Math.round(d)+"px)":"";st.style.pointerEvents=d<-40?"none":"";}
window.addEventListener("scroll",()=>{if(!attente){attente=true;requestAnimationFrame(decoller);}},{passive:true});window.addEventListener("resize",decoller);
dessiner();if(document.fonts)document.fonts.ready.then(dessiner);
window.__cdv={S,dessiner,geo,trous};
})();
</script>
"""

HTML = (HTML.replace("__FONTS__", FONTS).replace("__CSS__", css).replace("__CSSMAQ__", CSS_MAQ).replace("__HEADER__", header)
        .replace("__TRUST__", coquille(trust)).replace("__DESC__", DESC).replace("__FOOTER__", footer).replace("__QRLIB__", QR)
        .replace("__DATA__", json.dumps(DATA, ensure_ascii=False)))
open(sortie, "w", encoding="utf-8").write(HTML)
print(sortie, round(len(HTML) / 1e6, 2), "Mo")
