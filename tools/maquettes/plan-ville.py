#!/usr/bin/env python3
"""Maquette « Créez votre plan de ville en bois » (10/12/2026) — RIEN en ligne.

Gérant : lien du générateur Atomm « Classic Map Generator » puis « fais la maquette ».
Repris d'Atomm (leur outil ouvert dans le navigateur le 10/12) : un plan de ville dans un cadre, qu'on déplace et qu'on
zoome ; QUATRE planches collées (vérifié le 11/12 dans leur vue Export) : ① le fond (l'eau), pleine ; ② la terre, eau découpée à
jour et petites rues gravées ; ③ les grandes routes, découpées en dentelle ; ④ le cadre, avec la bande du bas et les textes
gravés ; plusieurs formes ; le nom de la ville et ses coordonnées en bas.
RIEN n'est copié d'Atomm : les plans viennent des données libres d'OpenStreetMap (tuiles OpenFreeMap), récupérées et
simplifiées par scratchpad/carteMap/tuiles.mjs (un fichier ville-<nom>.json par ville) ; le dessin est fait par la page.
Mention obligatoire : « © les contributeurs d'OpenStreetMap ».

  python3 tools/maquettes/plan-ville.py <capture d'une fiche du site> <dossier css> <dossier des villes> <sortie.html>

Classes de la maquette : « pdv- ». La sortie ne se commite pas.
"""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, "public")
cap, cssdir, villesdir, sortie = sys.argv[1:5]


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

NOMS = [("paris", "Paris"), ("lyon", "Lyon"), ("marseille", "Marseille"), ("bordeaux", "Bordeaux"), ("toulouse", "Toulouse"), ("nantes", "Nantes")]
VILLES = []
for cle, nom in NOMS:
    v = json.load(open(os.path.join(villesdir, f"ville-{cle}.json"), encoding="utf-8"))
    v["id"], v["titre"] = cle, nom
    VILLES.append(v)

DATA = {
    "villes": VILLES,
    # ⚠️ PRIX D'EXEMPLE, de ma main : à fixer par le gérant (temps de découpe et de gravure à mesurer).
    "tailles": [{"id": "p", "nom": "Petit", "w": 140, "h": 190, "d": 140, "prix": 59.9}, {"id": "g", "nom": "Grand", "w": 200, "h": 270, "d": 200, "prix": 89.9}],
    "formes": [["rect", "Rectangle"], ["arrondi", "Arrondi"], ["arche", "Arche"], ["rond", "Rond"], ["coeur", "Cœur"]],
    "fonds": [["#1f3a56", "Bleu nuit"], ["#5d8fb0", "Bleu clair"], ["#1c1a18", "Noir"], ["#5a3a22", "Brun foncé"]],
    "polices": [["montserrat", "Montserrat", "Montserrat,sans-serif", 600], ["playfair", "Playfair Display", "'Playfair Display',Georgia,serif", 700],
                ["cinzel", "Cinzel", "Cinzel,serif", 600], ["inter", "Inter", "Inter,sans-serif", 700],
                ["great-vibes", "Great Vibes", "'Great Vibes',cursive", 400], ["allura", "Allura", "Allura,cursive", 400],
                ["pacifico", "Pacifico", "Pacifico,cursive", 400], ["cinzel-deco", "Cinzel Decorative", "'Cinzel Decorative',serif", 700]],
    "zooms": [["large", "Toute la ville", 6000], ["moyen", "Le centre", 4200], ["pres", "Le quartier", 2600]],
}

CSS_MAQ = r"""
:root{color-scheme:light;--font-display:"Playfair Display",Georgia,serif;--font-body:Inter,system-ui,sans-serif}
body{background:var(--cream);color:var(--ink);font-family:'Inter',system-ui,sans-serif}
.pdv-bandeau{background:#2b2620;color:#f3ece0;font-size:.8rem;line-height:1.45;padding:9px 16px;text-align:center}
.pdv-bandeau b{color:#e2c67e}
.pdv-left{position:sticky;top:calc(var(--pdv-top,0px) + 12px);min-width:0;z-index:1;align-self:start}
.pdv-stage{position:relative;border-radius:var(--radius);border:1px solid var(--line);overflow:hidden;perspective:1000px;
background:radial-gradient(120% 90% at 50% 20%,#f6f1e8 0%,#ece3d4 70%,#e2d6c2 100%);aspect-ratio:1/1.12;display:grid;place-items:center}
.pdv-stage canvas{display:block;max-width:92%;max-height:86%;touch-action:none;cursor:grab;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.pdv-stage canvas:active{cursor:grabbing}
.pdv-stage[data-vue=relief] canvas{transform:rotateX(24deg) rotateY(-22deg) rotateZ(3deg)}
.pdv-tag{position:absolute;left:10px;top:10px;font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;
background:rgba(255,255,255,.86);border:1px solid var(--line);border-radius:999px;padding:4px 10px;color:#7c6120;z-index:2}
.pdv-ex{position:absolute;left:10px;bottom:10px;font-size:.72rem;font-weight:700;background:#2b2620;color:#fff;border-radius:999px;padding:5px 11px;z-index:2;pointer-events:none}
.pdv-tools{position:absolute;right:10px;top:10px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;z-index:2}
.pdv-tools button,.pdv-zoom button{font:inherit;font-size:.78rem;font-weight:600;border:1px solid var(--line);background:rgba(255,255,255,.92);border-radius:999px;padding:6px 12px;cursor:pointer;color:var(--ink)}
.pdv-tools button[aria-pressed=true]{background:#2b2620;color:#fff;border-color:#2b2620}
.pdv-zoom{position:absolute;right:10px;bottom:10px;display:flex;gap:6px;z-index:2}
.pdv-zoom button{width:38px;height:38px;padding:0;font-size:1.1rem}
.pdv-zoom button:disabled{opacity:.4;cursor:default}
.pdv-note{margin-top:10px;font-size:.8rem;color:var(--ink-soft);background:#fff;border:1px solid var(--line);border-radius:12px;padding:9px 12px;line-height:1.45}
.pdv-step{border:1px solid var(--line);border-radius:14px;background:#fff;padding:14px 14px 16px;margin:0 0 12px}
.pdv-step h3{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:1rem;font-family:var(--font-display),Georgia,serif}
.pdv-step h3 small{font:500 .78rem Inter,sans-serif;color:var(--ink-soft)}
.pdv-n{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:#c9a24b;color:#fff;display:grid;place-items:center;font:700 .85rem Inter,sans-serif}
.pdv-sub{font-size:.84rem;color:var(--ink-soft);margin:8px 0 0;line-height:1.5}
.pdv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
.pdv-opt{font:inherit;border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:9px 6px;cursor:pointer;display:flex;
flex-direction:column;align-items:center;gap:5px;font-size:.8rem;font-weight:600;color:var(--ink);text-align:center;min-width:0}
.pdv-opt svg{width:46px;height:46px;display:block}
.pdv-opt small{font-weight:500;color:var(--ink-soft);font-size:.7rem;line-height:1.3}
.pdv-opt[aria-pressed=true]{border-color:#c9a24b;background:#fbf6ea;box-shadow:0 0 0 2px rgba(201,162,75,.25)}
.pdv-seg{display:flex;flex-wrap:wrap;gap:8px}
.pdv-seg button{font:inherit;font-size:.84rem;font-weight:600;border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:8px 14px;cursor:pointer;color:var(--ink);min-height:40px;display:inline-flex;align-items:center;gap:7px}
.pdv-seg button[aria-pressed=true]{border-color:#c9a24b;background:#fbf6ea;box-shadow:0 0 0 2px rgba(201,162,75,.25)}
.pdv-seg button small{font-weight:500;color:var(--ink-soft)}
.pdv-seg i{width:16px;height:16px;border-radius:50%;display:inline-block;border:1px solid rgba(0,0,0,.25)}
.pdv-champ{margin-top:10px}
.pdv-champ label{display:flex;justify-content:space-between;font-size:.82rem;font-weight:600;margin-bottom:4px}
.pdv-champ label small{font-weight:500;color:var(--ink-soft)}
.pdv-champ input,.pdv-champ select{width:100%;box-sizing:border-box;font:inherit;font-size:.9rem;border:1.5px solid var(--line);border-radius:10px;padding:9px 12px;background:#fff;color:var(--ink);min-width:0}
.pdv-champ input:focus{outline:2px solid rgba(201,162,75,.5);border-color:#c9a24b}
.pdv-coche{display:flex;align-items:flex-start;gap:9px;margin-top:12px;font-size:.88rem;font-weight:600;cursor:pointer}
.pdv-coche input{width:20px;height:20px;accent-color:#c9a24b;flex:none;margin:1px 0 0}
.pdv-coche small{display:block;font-weight:500;color:var(--ink-soft)}
.pdv-rech{display:flex;gap:8px;margin-top:10px}
.pdv-rech input{flex:1;min-width:0;font:inherit;font-size:.9rem;border:1.5px dashed var(--line);border-radius:10px;padding:10px 12px;background:#faf7f0;color:var(--ink-soft)}
[hidden]{display:none!important}
.pdv-sum{font-size:.86rem;line-height:1.7;margin:0;padding:0;list-style:none}
.pdv-sum li{display:flex;justify-content:space-between;gap:12px;border-bottom:1px dashed var(--line)}
.pdv-sum li span:last-child{font-weight:600;text-align:right;min-width:0;overflow-wrap:anywhere}
.pdv-tot{display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;font-weight:700}
.pdv-tot b{font-size:1.35rem;color:#a98935}
.pdv-manque{font-size:.8rem;color:#b3261e;margin:8px 0 0}
.pdv-cart{width:100%;margin-top:10px}
.pdv-cart[disabled]{opacity:.45;cursor:not-allowed}
.pdv-osm{font-size:.74rem;color:var(--ink-soft);margin:8px 0 0}
.pdv-atelier{margin:34px auto 0;padding:18px clamp(16px,4vw,40px) 26px;border-top:3px solid #2b2620;background:#faf7f0}
.pdv-atelier h2{font-size:1.15rem;margin:0 0 4px}
.pdv-atelier p{font-size:.86rem;color:var(--ink-soft);margin:0 0 10px;max-width:72ch}
.pdv-fichier{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
.pdv-fichier figure{margin:0;min-width:0;text-align:center}.pdv-fichier small{display:block;font-size:.74rem;color:var(--ink-soft);margin-top:4px;text-align:left}.pdv-fichier figcaption{font-size:.78rem;font-weight:600;margin-bottom:6px;text-align:left}
.pdv-fichier canvas{max-width:100%;height:auto;max-height:420px}
.pdv-faits{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.pdv-faits span{font-size:.78rem;background:#fff;border:1px solid var(--line);border-radius:999px;padding:4px 10px;overflow-wrap:anywhere;max-width:100%}
.pdv-valider{margin-top:14px;font-size:.84rem;background:#fffbe9;border:1px solid #ecd99a;border-radius:12px;padding:10px 14px}
.pdv-valider li{margin:3px 0}
@media (max-width:900px){main>.container.product-layout,.pdv-atelier{padding-left:16px;padding-right:16px;box-sizing:border-box}
.pdv-left{display:contents}.pdv-stage{position:sticky;top:var(--pdv-top,0px);z-index:20;aspect-ratio:auto;height:42vh;margin:0 -16px;border-radius:0 0 var(--radius) var(--radius);border-left:0;border-right:0;box-shadow:0 8px 18px rgba(43,38,32,.12)}
.pdv-stage canvas{max-height:82%}.pdv-note{margin:10px 0 14px}}
"""

DESC = """<div class="product-desc"><p><strong>Le plan de votre ville, découpé et gravé dans le bois : la ville où vous vous êtes rencontrés, où vous vous êtes mariés, où vous avez grandi.</strong></p>
<p>Choisissez le lieu, placez-le dans le cadre, écrivez un nom et une date : le plan se dessine sous vos yeux. Les fleuves et la mer sont découpés à jour, les rues sont gravées une à une.</p>
<h3>Comment il est fait</h3>
<ul><li>Quatre épaisseurs de bois : le fond de couleur, la terre, les grandes routes et le cadre.</li>
<li>L'eau est découpée : on voit le fond à travers. Les grandes routes sont découpées et posées par-dessus, en relief.</li>
<li>Les grandes avenues et les petites rues sont gravées au laser.</li></ul>
<h3>Dimensions</h3>
<ul><li>Petit : 14 × 19 cm. Grand : 20 × 27 cm (rond et cœur : 14 ou 20 cm de large).</li></ul></div>
<div class="info-accordion"><details><summary>📏 Taille &amp; Matériaux</summary><div class="info-body">Taille &amp; Matériaux
- Petit : 14 × 19 cm. Grand : 20 × 27 cm. Rond et cœur : 14 ou 20 cm de large.
- Quatre épaisseurs de bois collées, découpées et gravées au laser dans notre atelier en France.</div></details>
<details><summary>✨ Personnalisation &amp; Entretien</summary><div class="info-body">Personnalisation &amp; Entretien
- Le lieu, le cadrage, la forme, le texte, l'écriture et la couleur du fond sont à votre choix.
- Le plan est celui que vous voyez sur l'aperçu, vérifié par notre atelier avant la gravure.
- Entretien : un coup de chiffon sec suffit. Ne pas mouiller.</div></details>
<details><summary>🚚 Expédition &amp; Retour</summary><div class="info-body">Expédition &amp; Retour
- Expédié en colis suivi, bien protégé.
- Produit personnalisé : non remboursable une fois la gravure lancée (droit de rétractation exclu, article L221-28).
- Un souci à la réception ? Écrivez-nous avec une photo, nous trouverons une solution ensemble.</div></details></div>"""

FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;700&family=Cinzel:wght@600&family=Cinzel+Decorative:wght@700&family=Montserrat:wght@600&family=Great+Vibes&family=Allura&family=Pacifico&display=swap"

HTML = r"""<title>Plan de ville en bois</title>
<link rel="stylesheet" href="__FONTS__">
<style>__CSS__</style><style>__CSSMAQ__</style>
<div class="pdv-bandeau"><b>Maquette — rien n'est en ligne.</b> « Créez votre plan de ville en bois », sur le modèle du générateur de plans d'Atomm. Six villes d'exemple.</div>
__HEADER__
<main>
<nav class="container" style="padding-top:14px;font-size:.84rem;color:var(--ink-soft)"><a href="#">Boutique</a> / <a href="#">Maison &amp; Déco</a></nav>
<div class="container product-layout">
  <div class="pdv-left">
    <div class="pdv-stage" id="stage" data-vue="face">
      <span class="pdv-tag">Votre plan</span>
      <div class="pdv-tools"><button type="button" id="bRelief" aria-pressed="false">En relief</button></div>
      <canvas id="cv" aria-label="Aperçu de votre plan de ville : faites glisser pour choisir l'endroit"></canvas>
      <span class="pdv-ex" id="exTag">👆 Glissez le plan pour choisir l'endroit</span>
      <div class="pdv-zoom"><button type="button" id="zMoins" aria-label="Voir plus large">−</button><button type="button" id="zPlus" aria-label="Voir de plus près">+</button></div>
    </div>
    <div class="pdv-note">L'eau est <b>découpée à jour</b> : on voit le fond de couleur à travers. Les grandes routes sont <b>découpées</b> et posées en relief, les petites rues sont <b>gravées</b>.</div>
  </div>
  <div class="product-info">
    <h1>Plan de ville en bois, découpé et gravé : créez le vôtre</h1>
    <p style="color:var(--ink-soft);margin-top:0">La ville de votre rencontre, de votre mariage ou de votre enfance, avec vos prénoms et une date.</p>
    <div class="price-lead" id="prixLead"></div>

    <section class="pdv-step"><h3><span class="pdv-n">1</span>Le lieu</h3>
      <div class="pdv-seg" id="villes"></div>
      <div class="pdv-rech"><input disabled value="Sur le site : cherchez n'importe quelle ville ou adresse" aria-label="Recherche d'une ville (sur le site)"></div>
      <div class="pdv-cote" style="font-weight:700;font-size:.88rem;margin:14px 0 6px">Ce qu'on voit sur le plan</div>
      <div class="pdv-seg" id="zooms"></div>
      <p class="pdv-sub">Faites glisser le plan sur l'aperçu pour placer l'endroit qui compte au milieu.</p>
      <label class="pdv-coche"><input type="checkbox" id="coeur"><span>Graver un petit cœur au milieu du plan<small>Pour marquer l'endroit exact : votre maison, le lieu de votre rencontre…</small></span></label>
    </section>

    <section class="pdv-step"><h3><span class="pdv-n">2</span>La forme</h3>
      <div class="pdv-grid" id="formes"></div>
    </section>

    <section class="pdv-step"><h3><span class="pdv-n">3</span>La taille</h3>
      <div class="pdv-seg" id="tailles"></div>
    </section>

    <section class="pdv-step"><h3><span class="pdv-n">4</span>Vos textes <small>facultatifs</small></h3>
      <div class="pdv-champ" style="margin-top:0"><label for="titre">En grand <small id="cTitre"></small></label><input id="titre" maxlength="22" autocomplete="off" placeholder="Le nom de la ville, vos prénoms…"></div>
      <div class="pdv-champ"><label for="sous">En petit <small id="cSous"></small></label><input id="sous" maxlength="34" autocomplete="off" placeholder="Une date, les coordonnées du lieu…"></div>
      <div class="pdv-seg" style="margin-top:8px"><button type="button" id="bCoord">Mettre les coordonnées du lieu</button></div>
      <div class="pdv-champ"><label for="police">Écriture de gravure</label><select id="police"></select></div>
    </section>

    <section class="pdv-step"><h3><span class="pdv-n">5</span>La couleur du fond</h3>
      <div class="pdv-seg" id="fonds"></div>
      <p class="pdv-sub">C'est la couleur de l'eau : elle apparaît partout où le bois est découpé.</p>
    </section>

    <section class="pdv-step" id="etRes"><h3><span class="pdv-n">6</span>Résumé de votre plan</h3>
      <ul class="pdv-sum" id="resume"></ul>
      <div class="pdv-tot"><span>Total <small style="font-weight:500;color:var(--ink-soft)">hors livraison</small></span><b id="total"></b></div>
      <p class="pdv-manque" id="manque"></p>
      <button type="button" class="btn btn-gold pdv-cart" id="panier">Ajouter au panier</button>
      <p class="pdv-osm">Plan : © les contributeurs d'OpenStreetMap.</p>
    </section>
    __TRUST__
    __DESC__
  </div>
</div>

<section class="pdv-atelier">
  <h2>Pour l'atelier : les quatre planches à fabriquer</h2>
  <p>Ce que Gestion fabriquerait à partir de cette commande : <b style="color:#c62828">rouge</b> = contour à découper, <b style="color:#1565c0">bleu</b> = eau à découper à jour (toute la zone bleue tombe), <b>noir</b> = à graver. Les quatre planches se collent l'une sur l'autre dans cet ordre, de la 1 (dessous) à la 4 (dessus) : trois collages.</p>
  <div class="pdv-fichier"><figure><figcaption>Planche 1 — le fond (l'eau)</figcaption><canvas id="fp1"></canvas><small>Pleine, dans la couleur choisie. Tout en dessous.</small></figure><figure><figcaption>Planche 2 — la terre</figcaption><canvas id="fp2"></canvas><small>L'eau est découpée, les petites rues sont gravées.</small></figure><figure><figcaption>Planche 3 — les grandes routes</figcaption><canvas id="fp3"></canvas><small>Découpées en dentelle, tenues par le tour.</small></figure><figure><figcaption>Planche 4 — le cadre</figcaption><canvas id="fp4"></canvas><small>Le tour, la bande du bas et les textes gravés. Tout au-dessus.</small></figure></div>
  <div class="pdv-faits" id="faits"></div>
  <div class="pdv-valider"><b>À valider par vous avant de construire :</b><ul>
    <li><b>Les prix</b> : Petit 59,90 €, Grand 89,90 € (validés le 11/12, au niveau du marché). Les deux lignes de texte sont comprises dans ce prix : à confirmer, ou à passer en supplément.</li>
    <li><b>La fabrication</b> : quatre planches collées, comme l'outil d'Atomm (fond, terre, grandes routes, cadre). Quel bois, quelle épaisseur, et le fond : peint, teinté ou acrylique ?</li>
    <li><b>Les grandes routes</b> : une route qui ne touche ni le tour ni une autre route tombe à la découpe. L'outil de Gestion devra la retirer ou la relier.</li>
    <li><b>Les tailles</b> : 14 × 19 cm et 20 × 27 cm, choisies pour tenir dans vos planches A4. À confirmer.</li>
    <li><b>Les petits morceaux</b> : une île ou un bout de quai trop petit doit être retiré ou relié avant la découpe (Atomm le fait tout seul). À prévoir dans l'outil de Gestion.</li>
    <li><b>Sur le site</b>, la cliente cherchera n'importe quelle ville ou adresse ; la maquette n'a que six villes d'exemple. La mention « © les contributeurs d'OpenStreetMap » est obligatoire sur la fiche.</li>
  </ul></div>
</section>
</main>
__FOOTER__
<script>
(function(){
const D=__DATA__, $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const eur=n=>n.toFixed(2).replace(".",",")+" €";
const BOIS="#edd5a9", BOIS2="#e0c391", TERRE="#d9bb88", TERRE2="#ccab75", ENC="#4a2a14", ENC2="#7a5230", RT=1.5; // RT : largeur des grandes routes découpées, en mm
const S={ville:"paris",cx:0,cy:0,zoom:"moyen",forme:"rect",taille:"p",titre:"PARIS",sous:"",police:"montserrat",fond:"#1f3a56",coeur:false,vue:"face",touche:false,sousAuto:true};

/* ---------- données : chemins prêts à dessiner, en « pas » de 3 m, origine au centre de la ville ---------- */
const CH={};
function chemins(v){
  if(CH[v.id])return CH[v.id];
  const lire=(s,ferme)=>{const p=new Path2D();if(!s)return p;for(const l of s.split(";")){const n=l.split(",");let x=0,y=0;for(let i=0;i<n.length;i+=2){x+=+n[i];y+=+n[i+1];i?p.lineTo(x,y):p.moveTo(x,y);}if(ferme)p.closePath();}return p;};
  const eau=new Path2D();for(const f of v.eau){eau.addPath(lire(f,true));}
  return CH[v.id]={r:v.routes.map(s=>lire(s,false)),eau};
}
const ville=()=>D.villes.find(v=>v.id===S.ville), taille=()=>D.tailles.find(t=>t.id===S.taille), police=()=>D.polices.find(p=>p[0]===S.police);
const largeurVue=()=>D.zooms.find(z=>z[0]===S.zoom)[2];

/* ---------- géométrie de la plaque, en millimètres ---------- */
function geo(){
  const t=taille(),f=S.forme,rond=f==="rond",co=f==="coeur",W=rond||co?t.d:t.w,H=rond?t.d:co?t.d*0.94:t.h,c=W*0.043;
  const g={W,H,c,f};
  if(rond){g.win={x:c,y:c,w:W-2*c,h:H-2*c};g.ligne=H*0.775;g.ty=H*0.845;g.sy=H*0.905;g.T=W*0.062;g.Sz=W*0.03;g.tw=W*0.56;g.sw=W*0.46;}
  else if(co){g.win={x:c,y:c,w:W-2*c,h:H-2*c*1.25};g.ligne=H*0.6;g.ty=H*0.68;g.sy=H*0.74;g.T=W*0.056;g.Sz=W*0.028;g.tw=W*0.56;g.sw=W*0.44;}
  else{const b=H*0.135;g.win={x:c,y:c,w:W-2*c,h:H-c-b};g.ligne=null;g.ty=H-b*0.56;g.sy=H-b*0.24;g.T=b*0.36;g.Sz=b*0.15;g.tw=W*0.86;g.sw=W*0.86;}
  return g;
}
function forme(ctx,f,x,y,w,h,r){
  ctx.beginPath();
  if(f==="rond"){ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);}
  else if(f==="coeur"){ctx.moveTo(x+w/2,y+h*0.27);ctx.bezierCurveTo(x+w/2,y+h*0.04,x,y+h*0.0,x,y+h*0.31);ctx.bezierCurveTo(x,y+h*0.6,x+w*0.3,y+h*0.79,x+w/2,y+h);ctx.bezierCurveTo(x+w*0.7,y+h*0.79,x+w,y+h*0.6,x+w,y+h*0.31);ctx.bezierCurveTo(x+w,y+h*0.0,x+w/2,y+h*0.04,x+w/2,y+h*0.27);ctx.closePath();}
  else if(f==="arche"){const a=w/2;ctx.moveTo(x,y+h);ctx.lineTo(x,y+a);ctx.arc(x+a,y+a,a,Math.PI,0);ctx.lineTo(x+w,y+h);ctx.closePath();}
  else{const k=f==="arrondi"?r:Math.min(r,1.2);ctx.roundRect(x,y,w,h,k);}
}
/* ---------- dessin ---------- */
const tmp=document.createElement("canvas");
function texteCentre(ctx,t,x,y,px,fam,poids,esp,max){
  ctx.font=`${poids} ${px}px ${fam}`;let w=0;const ws=[...t].map(c=>ctx.measureText(c).width);w=ws.reduce((a,b)=>a+b,0)+esp*(ws.length-1);
  if(w>max){const k=max/w;px*=k;esp*=k;ctx.font=`${poids} ${px}px ${fam}`;return texteCentre(ctx,t,x,y,px,fam,poids,esp,1e9);}
  let cx=x-w/2;ctx.textAlign="left";ctx.textBaseline="alphabetic";[...t].forEach((c,i)=>{ctx.fillText(c,cx,y);cx+=ws[i]+esp;});
}
function dessiner(cv,mode,pxMax){ // mode : apercu · p1 fond (eau) · p2 terre · p3 grandes routes · p4 cadre
  const g=geo(),v=ville(),P=chemins(v),ap=mode==="apercu",M=ap?5:3,dpr=Math.min(window.devicePixelRatio||1,2);
  const k=Math.min(pxMax/(g.W+2*M),pxMax*1.25/(g.H+2*M))*dpr; // px par mm
  cv.width=Math.round((g.W+2*M)*k);cv.height=Math.round((g.H+2*M)*k);cv.style.width=cv.width/dpr+"px";cv.style.height=cv.height/dpr+"px";
  const ctx=cv.getContext("2d"),base=c=>{c.setTransform(k,0,0,k,M*k,M*k);};
  const w=g.win,s=w.w/(largeurVue()/v.pas),L=x=>x/s; // s : mm par pas · L : largeur en mm → en pas
  const hVis=(g.ligne?g.ligne-w.y:w.h),mx=w.x+w.w/2,my=w.y+hVis/2;
  const ext=c=>forme(c,g.f,0,0,g.W,g.H,g.c*1.6);
  const zone=c=>{forme(c,g.f,w.x,w.y,w.w,w.h,g.c);c.clip();if(g.ligne){c.beginPath();c.rect(-M,-M,g.W+2*M,g.ligne+M);c.clip();}}; // la fenêtre du plan
  const carte=c=>{c.translate(mx,my);c.scale(s,s);c.translate(-S.cx,-S.cy);c.lineCap="round";c.lineJoin="round";};
  const neuf=t=>{t.width=cv.width;t.height=cv.height;const o=t.getContext("2d");o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,t.width,t.height);base(o);return o;};
  const plein=(o,a,b2,veines)=>{ext(o);if(b2){const gr=o.createLinearGradient(0,0,g.W,g.H);gr.addColorStop(0,a);gr.addColorStop(1,b2);o.fillStyle=gr;}else o.fillStyle=a;o.fill();
    if(veines){o.save();o.clip();o.globalAlpha=.07;o.strokeStyle="#6b4423";o.lineWidth=.35;for(let y=1.5;y<g.H;y+=2.3){o.beginPath();o.moveTo(0,y);o.bezierCurveTo(g.W*.3,y+1.2*Math.sin(y),g.W*.7,y-1.1*Math.cos(y*.7),g.W,y+.6);o.stroke();}o.restore();}};
  const vider=o=>{o.save();zone(o);o.globalCompositeOperation="destination-out";o.fillStyle="#000";o.fillRect(-M,-M,g.W+2*M,g.H+2*M);o.restore();}; // retire la fenêtre : il reste l'anneau
  /* ② la terre : planche pleine, petites rues gravées, eau découpée à jour */
  const terre=(o,fi)=>{
    if(fi){ext(o);o.fillStyle="#fff";o.fill();}else plein(o,TERRE,TERRE2,true);
    o.save();zone(o);carte(o);
    o.strokeStyle=fi?"#111":ENC2;o.lineWidth=L(0.22);o.stroke(P.r[2]);o.strokeStyle=fi?"#111":ENC;o.lineWidth=L(0.42);o.stroke(P.r[1]);
    if(fi){o.fillStyle=o.strokeStyle="#9cc3ee";o.lineWidth=2;o.fill(P.eau,"nonzero");o.stroke(P.eau);}
    else{o.globalCompositeOperation="destination-out";o.lineWidth=2;o.fill(P.eau,"nonzero");o.stroke(P.eau);}
    o.restore();
    if(S.coeur){const t=Math.max(5,g.W*0.045);o.save();o.translate(mx-t/2,my-t*0.55);forme(o,"coeur",0,0,t,t*0.94,0);o.fillStyle=fi?"#111":"#8c1f1f";o.fill();o.restore();}
    if(fi){ext(o);o.strokeStyle="#c62828";o.lineWidth=.5;o.stroke();}
  };
  /* ③ les grandes routes : découpées en dentelle, tenues par un anneau caché sous le cadre */
  const routes=(o,c1,c2)=>{plein(o,c1,c2,false);vider(o);o.save();zone(o);carte(o);o.strokeStyle=c1;o.lineWidth=L(RT);o.stroke(P.r[0]);o.restore();};
  /* ④ le cadre : l'anneau du tour, la bande du bas et les textes gravés */
  const anneau=(o,c1,c2)=>{plein(o,c1,c2,!!c2);vider(o);};
  const textes=(o,fi)=>{const [,,fam,poids]=police();o.fillStyle=fi?"#111":ENC;
    const script=/vibes|allura|pacifico/i.test(fam),ti=S.titre.trim(),so=S.sous.trim();
    if(ti)texteCentre(o,ti,g.W/2,g.ty+(so?0:g.T*0.3),g.T*(script?1.25:1),fam,poids,script?0:g.T*0.16,g.tw);
    if(so)texteCentre(o,so,g.W/2,g.sy,g.Sz,"Inter,sans-serif",600,g.Sz*0.12,g.sw);};
  /* une pièce de l'atelier : la silhouette en rouge (le contour à découper), puis la même en clair par-dessus */
  const piece=fn=>{const d=Math.max(1,.3*k);ctx.setTransform(1,0,0,1,0,0);
    fn(neuf(tmp),"#c62828");for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.drawImage(tmp,Math.cos(a)*d,Math.sin(a)*d);}
    fn(neuf(tmp),"#fbf3e4");ctx.drawImage(tmp,0,0);base(ctx);};
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  if(!ap){ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height);base(ctx);
    if(mode==="p1"){ext(ctx);ctx.fillStyle=S.fond;ctx.globalAlpha=.25;ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle="#c62828";ctx.lineWidth=.5;ctx.stroke();}
    else if(mode==="p2")terre(ctx,true);
    else if(mode==="p3")piece((o,c)=>routes(o,c,null));
    else{piece((o,c)=>anneau(o,c,null));textes(ctx,true);}
    return g;}
  // aperçu : les quatre planches empilées, chacune avec son ombre (le relief)
  base(ctx);
  ctx.save();ctx.shadowColor="rgba(50,32,10,.38)";ctx.shadowBlur=3*k;ctx.shadowOffsetY=1.6*k;forme(ctx,g.f,0.2,0.2,g.W-0.4,g.H-0.4,g.c*1.6);ctx.fillStyle=S.fond;ctx.fill();ctx.restore();
  const poser=(fn,fl,dx,dy,al)=>{fn(neuf(tmp));ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.shadowColor=`rgba(0,0,0,${al})`;ctx.shadowBlur=fl*k;ctx.shadowOffsetX=dx*k;ctx.shadowOffsetY=dy*k;ctx.drawImage(tmp,0,0);ctx.restore();};
  poser(o=>terre(o,false),1.1,.35,.55,.55);
  poser(o=>routes(o,BOIS,BOIS2),.7,.3,.5,.6);
  poser(o=>{anneau(o,BOIS,BOIS2);textes(o,false);},1.4,.45,.75,.55);
  return g;
}
function borner(){const v=ville(),g=geo(),s=g.win.w/(largeurVue()/v.pas),dx=g.win.w/2/s,dy=g.win.h/2/s,mx=Math.max(0,v.lim-dx),my=Math.max(0,v.lim-dy);S.cx=Math.max(-mx,Math.min(mx,S.cx));S.cy=Math.max(-my,Math.min(my,S.cy));}
function coord(){const v=ville(),la=v.lat-S.cy*v.pas/111320,lo=v.lon+S.cx*v.pas/(111320*Math.cos(v.lat*Math.PI/180));const n=x=>Math.abs(x).toFixed(4).replace(".",",");return `${n(la)}° ${la>=0?"N":"S"} · ${n(lo)}° ${lo>=0?"E":"O"}`;}
let attenteDessin=false;
function apercu(){if(attenteDessin)return;attenteDessin=true;requestAnimationFrame(()=>{attenteDessin=false;const st=$("stage");dessiner($("cv"),"apercu",Math.min(st.clientWidth*0.9,st.clientHeight*0.72));});}
function tout(){
  borner();if(S.sousAuto){S.sous=coord();$("sous").value=S.sous;}
  apercu();
  $("stage").dataset.vue=S.vue;$("bRelief").setAttribute("aria-pressed",S.vue==="relief");$("exTag").hidden=S.touche;
  const zi=D.zooms.findIndex(z=>z[0]===S.zoom);$("zMoins").disabled=zi===0;$("zPlus").disabled=zi===D.zooms.length-1;
  $("cTitre").textContent=S.titre.length+" / 22";$("cSous").textContent=S.sous.length+" / 34";
  const g=geo(),t=taille(),v=ville(),cm=x=>(x/10).toFixed(1).replace(".0","").replace(".",",");
  $("prixLead").textContent="dès "+eur(D.tailles[0].prix);
  const L=[["Lieu",v.titre+" · "+D.zooms.find(z=>z[0]===S.zoom)[1].toLowerCase()],["Forme",D.formes.find(f=>f[0]===S.forme)[1]],["Taille",t.nom+" · "+cm(g.W)+" × "+cm(g.H)+" cm"],
    ["En grand",S.titre.trim()||"aucun texte"],["En petit",S.sous.trim()||"aucun texte"],["Écriture",police()[1]],["Fond",D.fonds.find(f=>f[0]===S.fond)[1]]];
  if(S.coeur)L.push(["Cœur gravé","au milieu du plan"]);
  $("resume").innerHTML=L.map(([a,b])=>`<li><span>${a}</span><span>${esc(b)}</span></li>`).join("");
  $("total").textContent=eur(t.prix);$("manque").textContent="";
  clearTimeout(tout.t);tout.t=setTimeout(()=>{["p1","p2","p3","p4"].forEach(m=>dessiner($("f"+m),m,250));
    $("faits").innerHTML=[`Plaque ${cm(g.W)} × ${cm(g.H)} cm`,`${Math.round(largeurVue()/100)/10} km de ville sur ${cm(g.win.w)} cm`.replace(".",","),`centre : ${coord()}`,"4 planches à coller (3 collages)"].map(x=>`<span>${x}</span>`).join("");},250);
}
function seg(id,items,cle,fn,rendu){
  $(id).innerHTML=items.map(o=>`<button type="button" data-v="${o[0]}" aria-pressed="${S[cle]===o[0]}">${rendu?rendu(o):o[1]}</button>`).join("");
  $(id).querySelectorAll("button").forEach(b=>b.onclick=()=>{S[cle]=b.dataset.v;S.touche=true;$(id).querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));if(fn)fn();tout();});
}
seg("villes",D.villes.map(v=>[v.id,v.titre]),"ville",()=>{const v=ville();S.cx=0;S.cy=0;if(D.villes.some(x=>x.titre.toUpperCase()===S.titre.trim().toUpperCase())||!S.titre.trim()){S.titre=v.titre.toUpperCase();$("titre").value=S.titre;}});
seg("zooms",D.zooms,"zoom");
seg("tailles",D.tailles.map(t=>[t.id,t.nom,t]),"taille",null,o=>`${o[1]} <small>${eur(o[2].prix)}</small>`);
seg("fonds",D.fonds,"fond",null,o=>`<i style="background:${o[0]}"></i>${o[1]}`);
function icone(f){const c=document.createElement("canvas");c.width=92;c.height=92;const x=c.getContext("2d");x.scale(2,2);const w=f==="rond"||f==="coeur"?34:28,h=f==="rond"?34:f==="coeur"?32:38;x.translate((46-w)/2,(46-h)/2);forme(x,f,0,0,w,h,5);x.fillStyle=BOIS;x.fill();x.strokeStyle="#9c6b3f";x.lineWidth=1.4;x.stroke();return c.toDataURL();}
$("formes").innerHTML=D.formes.map(f=>`<button type="button" class="pdv-opt" data-v="${f[0]}" aria-pressed="${S.forme===f[0]}"><img src="${icone(f[0])}" width="46" height="46" alt=""><span>${f[1]}</span></button>`).join("");
$("formes").querySelectorAll("button").forEach(b=>b.onclick=()=>{S.forme=b.dataset.v;S.touche=true;$("formes").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));tout();});
$("titre").value=S.titre;$("titre").oninput=e=>{S.titre=e.target.value;tout();};
$("sous").oninput=e=>{S.sous=e.target.value;S.sousAuto=false;tout();};
$("bCoord").onclick=()=>{S.sousAuto=true;tout();};
$("coeur").onchange=e=>{S.coeur=e.target.checked;S.touche=true;tout();};
$("police").innerHTML=D.polices.map(p=>`<option value="${p[0]}" style="font-family:${esc(p[2])}">${p[1]}</option>`).join("");
$("police").onchange=e=>{S.police=e.target.value;const p=police();(document.fonts?document.fonts.load(`${p[3]} 20px ${p[2]}`):Promise.resolve()).then(tout,tout);};
$("bRelief").onclick=()=>{S.vue=S.vue==="relief"?"face":"relief";tout();};
const zoomer=d=>{const i=D.zooms.findIndex(z=>z[0]===S.zoom)+d;if(i<0||i>=D.zooms.length)return;S.zoom=D.zooms[i][0];S.touche=true;$("zooms").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===S.zoom));tout();};
$("zMoins").onclick=()=>zoomer(-1);$("zPlus").onclick=()=>zoomer(1);
// glisser le plan
(function(){const cv=$("cv");let d=null;
  cv.addEventListener("pointerdown",e=>{if(S.vue==="relief")return;d={x:e.clientX,y:e.clientY,cx:S.cx,cy:S.cy};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener("pointermove",e=>{if(!d)return;const g=geo(),v=ville(),r=cv.getBoundingClientRect(),mmPx=(g.W+10)/r.width,s=g.win.w/(largeurVue()/v.pas);
    S.cx=d.cx-(e.clientX-d.x)*mmPx/s;S.cy=d.cy-(e.clientY-d.y)*mmPx/s;S.touche=true;borner();if(S.sousAuto){S.sous=coord();$("sous").value=S.sous;}$("exTag").hidden=true;apercu();});
  const fin=()=>{if(d){d=null;tout();}};cv.addEventListener("pointerup",fin);cv.addEventListener("pointercancel",fin);
})();
function sousEntete(){const h=document.querySelector("header");let t=0;if(h&&/sticky|fixed/.test(getComputedStyle(h).position))t=h.offsetHeight;document.documentElement.style.setProperty("--pdv-top",t+"px");}
sousEntete();window.addEventListener("resize",()=>{sousEntete();tout();});
let attente=false;function decoller(){attente=false;const st=$("stage"),e=$("etRes");let d=0;if(matchMedia("(max-width:900px)").matches){const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pdv-top"))||0;d=Math.min(0,e.getBoundingClientRect().top-(top+st.offsetHeight+8));d=Math.max(d,-(top+st.offsetHeight+30));}st.style.transform=d?"translateY("+Math.round(d)+"px)":"";st.style.pointerEvents=d<-40?"none":"";}
window.addEventListener("scroll",()=>{if(!attente){attente=true;requestAnimationFrame(decoller);}},{passive:true});
tout();if(document.fonts)document.fonts.ready.then(tout);
window.__pdv={S,tout,geo,coord};
})();
</script>
"""

HTML = (HTML.replace("__FONTS__", FONTS).replace("__CSS__", css).replace("__CSSMAQ__", CSS_MAQ).replace("__HEADER__", header)
        .replace("__TRUST__", coquille(trust)).replace("__DESC__", DESC).replace("__FOOTER__", footer)
        .replace("__DATA__", json.dumps(DATA, ensure_ascii=False, separators=(",", ":"))))
open(sortie, "w", encoding="utf-8").write(HTML)
print(sortie, round(len(HTML) / 1e6, 2), "Mo")
