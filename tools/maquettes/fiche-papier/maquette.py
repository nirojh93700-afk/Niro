# Maquette « fiche imprimée lisible » (03/12/2026, gérant : « le strict nécessaire en grand… trop d'informations
# qui servent à rien, c'est tout petit »). Trois vraies commandes, une page A4 chacune. Rien en ligne.
import json, sys, html
orders = {o["ref"]: o for o in json.load(open(sys.argv[1]))["orders"]}
out = sys.argv[2]
E = lambda t: html.escape(str(t or ""))

FICHES = [
  dict(ref="0M2TGRUX", client="RITO AURELIE", date="jeu. 3 déc. 2026, 20 h 52", envoi="Mondial Relay — point relais", livrer=["RITO AURELIE", "Point relais n° 15642 : LOCKER 24/7 INTERMARCHE SAINT V", "2 rue de Besançon", "25410 SAINT-VIT"],
       prio="🚀 PRIORITAIRE — à déposer avant mar. 8 déc., 19 h", delai=None,
       pieces=[dict(q="2 ×", nom="Flûte à champagne gravée", var="Lot de 2 · face avant",
                    textes=[("C & M", "Great Vibes", "Décor ★ autour")],
                    infos=["Même gravure sur les 2 flûtes", "Date « 07.07.2027 » : dans le dessin"],
                    visuel="https://nivcreation.fr/api/img/LlXYknrQSo9iSxGzyfAz", vlabel="Dessin à graver (envoyé à la cliente le 3/12)")],
       options=[], alerte="Aperçu envoyé le 3/12 à 21 h 05 : attendre son « oui » avant de graver"),
  dict(ref="0X6NL5GZ", client="Corentin Stcherbinine", date="lun. 30 nov. 2026, 21 h 29", envoi="Colissimo — domicile", livrer=["Corentin Stcherbinine", "7q rue de Verdun", "55100 DUGNY-SUR-MEUSE"],
       prio=None, delai="À expédier avant lun. 7 déc.",
       pieces=[dict(q="1 ×", nom="Bracelet Homme Chaîne Acier", var="Argenté · face avant",
                    textes=[("Mattéo", "Allura", "")], infos=["Gravé sur la plaque, face avant"], visuel="https://nivcreation.fr/produits/bracelet_homme_chaine_a_graver_argente.jpg", vlabel="Le bijou commandé : Argenté")],
       options=["Sac cadeau (sac carton beige)"], alerte=None),
  dict(ref="0B7EXJEW", client="Lucas Rual", date="lun. 30 nov. 2026, 17 h 35", envoi="Colissimo — domicile", livrer=["Lucas Rual", "6 allée des Fusains", "56270 PLOEMEUR"],
       prio=None, delai="À expédier avant mar. 8 déc.",
       pieces=[dict(q="1 ×", nom="Cristal photo 3D horizontal", var="Petit 8 × 5 × 5 cm", textes=[], infos=["Photo « ferry » — sans texte"], visuel="https://nivcreation.fr/api/img/uahdvyruSQjFNNRXAjJr"),
               dict(q="1 ×", nom="Cristal photo 3D horizontal", var="Petit 8 × 5 × 5 cm", textes=[], infos=["Photo « momo » — sans texte"], visuel="https://nivcreation.fr/api/img/jAzLcbiC2wDJVTxSbz1m"),
               dict(q="1 ×", nom="Cristal photo 3D horizontal", var="Petit 8 × 5 × 5 cm", textes=[], infos=["Photo « momo titi » — sans texte"], visuel="https://nivcreation.fr/api/img/GAhb2xknZ82yV71j7d2o"),
               dict(q="1 ×", nom="Cristal photo 3D horizontal", var="Moyen 10 × 6 × 5 cm", textes=[], infos=["Photo « maman » — sans texte"], visuel="https://nivcreation.fr/api/img/8P5HT5jjE4Lqxo3rVwjn")],
       options=["4 socles LED multicolores"], alerte=None),
]
FONT = {"Great Vibes": "'Great Vibes',cursive", "Allura": "'Allura',cursive", "Playfair": "'Playfair Display',serif"}

def piece(p, compact):
    tx = "".join(f'<div class="tx"><div class="tx-v" style="font-family:{FONT.get(f, "inherit")}">{E(t)}</div><div class="tx-m">Police : <b>{E(f)}</b>{(" · " + E(d)) if d else ""}</div></div>' for t, f, d in p["textes"])
    inf = "".join(f"<li>{E(i)}</li>" for i in p["infos"])
    vis = f'<figure class="vis"><img src="{E(p["visuel"])}" alt=""><figcaption>{E(p.get("vlabel") or "Visuel à graver")}</figcaption></figure>' if p.get("visuel") else ""
    return f'''<section class="pc{" cp" if compact else ""}"><div class="pc-h"><span class="ck">☐</span><b class="q">{E(p["q"])}</b><span class="nm">{E(p["nom"])}</span><span class="var">{E(p["var"])}</span></div>
      <div class="pc-b"><div class="pc-l">{tx}{f"<ul>{inf}</ul>" if inf else ""}</div>{vis}</div></section>'''

pages = []
for f in FICHES:
    compact = len(f["pieces"]) > 2
    top = f'<div class="prio">{E(f["prio"])}</div>' if f["prio"] else f'<div class="dl">⏱ {E(f["delai"])}</div>'
    al = f'<div class="al">⚠️ {E(f["alerte"])}</div>' if f["alerte"] else ""
    op = ("<div class='op'><div class='op-t'>À ne pas oublier dans le colis</div>" + "".join(f"<div class='op-i'><span class='ck'>☐</span>{E(x)}</div>" for x in f["options"]) + "</div>") if f["options"] else ""
    pcs = f'<div class="grid{" g2" if compact else ""}">' + "".join(piece(p, compact) for p in f["pieces"]) + "</div>"
    pages.append(f'''<article class="a4"><header><div class="ref">#{E(f["ref"])}</div>{top}</header>
      <div class="who"><div class="liv"><div class="liv-t">Livrer à</div><div class="liv-n">{E(f["livrer"][0])}</div>{"".join(f"<div class='liv-a'>{E(x)}</div>" for x in f["livrer"][1:])}</div>
      <div class="side"><div class="env">{E(f["envoi"])}</div><div class="dt">Commandée le {E(f["date"])}</div></div></div>{al}
      {pcs}{op}
      <footer><span><span class="ck">☐</span> Gravé</span><span><span class="ck">☐</span> Vérifié (orthographe, police)</span><span><span class="ck">☐</span> Emballé</span><span><span class="ck">☐</span> Étiquette</span></footer></article>''')

CSS = """
:root{--ink:#1d1813;--soft:#6b5f50;--line:#d9ccb4;--gold:#a8852e;--bg:#efe9df;--paper:#fff;--red:#b3261e;--redbg:#fdecea}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#1b1814}}
:root[data-theme=dark]{--bg:#1b1814}
body{background:var(--bg);margin:0;font-family:Inter,system-ui,sans-serif;color:var(--ink)}
.wrap{padding:24px 16px 60px;display:flex;flex-direction:column;align-items:center;gap:22px}
.intro{max-width:794px;width:100%;color:var(--ink);background:var(--paper);border-radius:14px;padding:16px 20px;font-size:15px;line-height:1.5;box-sizing:border-box}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .intro{background:#2a251f;color:#f3ece0}}
:root[data-theme=dark] .intro{background:#2a251f;color:#f3ece0}
.intro h1{font:700 22px 'Playfair Display',serif;margin:0 0 6px}
.lbl{font:700 13px Inter;letter-spacing:.08em;text-transform:uppercase;color:var(--gold);align-self:flex-start;max-width:794px;width:100%;margin:6px auto 0}
.a4{width:210mm;min-height:297mm;max-width:100%;background:var(--paper);color:#1d1813;box-shadow:0 6px 28px rgba(0,0,0,.18);padding:12mm;box-sizing:border-box;display:flex;flex-direction:column;gap:5mm}
header{display:flex;justify-content:space-between;align-items:center;gap:6mm;border-bottom:1.2mm solid #1d1813;padding-bottom:3mm}
.ref{font:800 34pt/1 Inter;letter-spacing:.02em}
.prio{background:var(--redbg);color:var(--red);border:.6mm solid var(--red);border-radius:3mm;padding:2.5mm 4mm;font:800 15pt/1.2 Inter;max-width:95mm;text-align:right}
.dl{font:700 16pt Inter;color:#1d1813;border:.5mm solid #1d1813;border-radius:3mm;padding:2.5mm 4mm}
.who{display:flex;justify-content:space-between;gap:5mm;align-items:flex-start;flex-wrap:wrap}
.liv{border:.6mm solid #1d1813;border-radius:3mm;padding:3mm 4mm;min-width:0;flex:1}.liv-t{font:800 11pt Inter;text-transform:uppercase;letter-spacing:.06em;color:#6b5f50}.liv-n{font:800 20pt Inter;margin:.5mm 0 1mm}.liv-a{font:600 14pt/1.35 Inter}.side{display:flex;flex-direction:column;gap:2mm;align-items:flex-end;text-align:right}.env{font:800 14pt Inter}.dt{font:600 12pt Inter;color:#4a4035}
.al{background:#fff4d6;border:.5mm solid #c9921c;border-radius:3mm;padding:3mm 4mm;font:700 13pt Inter;color:#6a4a00}
.grid{display:flex;flex-direction:column;gap:4mm;flex:1}.grid.g2{display:grid;grid-template-columns:1fr 1fr;gap:4mm;flex:1}
.pc{border:.5mm solid #1d1813;border-radius:3mm;padding:4mm;display:flex;flex-direction:column;gap:3mm}
.pc-h{display:flex;align-items:baseline;gap:3mm;flex-wrap:wrap}.ck{font-size:1.25em;line-height:1}
.q{font:800 20pt Inter}.nm{font:700 17pt Inter}.var{font:700 13pt Inter;background:#f1e8d6;border-radius:2mm;padding:1mm 3mm}
.pc-b{display:flex;gap:5mm;align-items:flex-start}.pc-l{flex:1;min-width:0}
.tx{margin-bottom:3mm}.tx-v{font-size:42pt;line-height:1.15;border:.4mm dashed #a8852e;border-radius:2mm;padding:2mm 4mm;display:inline-block}
.tx-m{font:600 13pt Inter;margin-top:1.5mm}
ul{margin:0;padding-left:5mm;font:600 13pt/1.5 Inter}
.vis{margin:0;width:85mm;flex:none;text-align:center}.vis img{max-width:100%;max-height:125mm;border:.3mm solid #ccc;border-radius:2mm;object-fit:contain}
.vis figcaption{font:600 10pt Inter;color:#4a4035;margin-top:1mm}
.cp{padding:3mm;gap:2mm}.cp .pc-b{flex-direction:column;align-items:center;gap:2mm}.cp .vis{width:100%}.cp .vis img{max-height:40mm}.cp .nm{font-size:14pt}.cp .q{font-size:16pt}
.op{border:.6mm solid #1d1813;border-radius:3mm;padding:3mm 4mm;background:#f7f2e8}.op-t{font:800 13pt Inter;text-transform:uppercase;letter-spacing:.05em;margin-bottom:1.5mm}.op-i{font:700 15pt Inter;display:flex;gap:3mm}
footer{display:flex;justify-content:space-between;flex-wrap:wrap;gap:3mm;border-top:.5mm solid #1d1813;padding-top:3mm;font:700 13pt Inter;margin-top:auto}
@media (max-width:820px){.a4{width:100%;min-height:0;padding:16px}.ref{font-size:26px}.prio,.dl{font-size:14px}.cl{font-size:22px}.grid.g2{grid-template-columns:1fr}.pc-b{flex-direction:column}.vis{width:100%}.tx-v{font-size:34px}.q{font-size:20px}.nm{font-size:17px}}
"""
doc = f"""<title>Fiche imprimée lisible</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Allura&family=Great+Vibes&family=Inter:wght@400;600;700;800&family=Playfair+Display:wght@700&display=swap">
<style>{CSS}</style>
<div class="wrap">
<div class="intro"><h1>Fiche imprimée — version lisible (maquette v3)</h1>
Une page A4 par commande, en grand : <b>n° de commande, date limite (ou 🚀 prioritaire), LIVRER À (nom, prénom, adresse ou point relais), mode d'envoi, date de commande, chaque pièce avec sa couleur / taille, le texte à graver écrit dans SA police, le visuel à graver, ce qu'il ne faut pas oublier dans le colis</b>, et les cases à cocher.<br>
Pour un <b>bijou</b> : la photo du bijou dans la couleur commandée. <b>Retiré :</b> photo d'ambiance du produit pour les verres et le cristal (on y met l'image à graver), prix, e-mail, téléphone, détail du prix, résumé technique. Tout reste sur l'écran de la commande. Ci-dessous : 3 vraies commandes du 3/12. <b>Rien n'est en ligne.</b></div>
<div class="lbl">Verres — Aurélie (prioritaire)</div>{pages[0]}
<div class="lbl">Bijou — Corentin</div>{pages[1]}
<div class="lbl">Cristal — Lucas (4 blocs)</div>{pages[2]}
</div>"""
open(out, "w").write(doc)
print("ok")
