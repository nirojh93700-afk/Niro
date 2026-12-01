#!/usr/bin/env python3
"""Maquette « Verres à graver » (Gestion › Commandes), 01/12/2026.

Gérant : « dans admin, il faut que je voie combien il y a de commandes par verre ».
Données = VRAIES commandes à préparer / en gravure (export /api/admin/orders), comptées verre par verre
par <scratch>/verres-maq/calc.mjs (lot de 2 / 4 = 2 / 4 verres, devis lus ligne par ligne, devis de rajout payés).

Usage :
  node --import ./tools/alias-register.mjs <scratch>/calc.mjs <orders.json> <verres.json>
  python3 tools/maquettes/verres-a-graver.py <dossier css de Gestion> <verres.json> <sortie.html>
"""
import json, sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gestion_coquille import shell, css_site, uri, P

css_dir, data_path, out = sys.argv[1:4]
L = json.load(open(data_path, encoding="utf-8"))

PHOTO = {
    "whisky": P("verre_a_whisky_grave_ambiance.jpg"),
    "vin": P("verre_vin_geniet.jpg"),
    "tumbler": P("verre_tumbler_37_ex_maries.jpg"),
    "carafe": P("carafe_ambiance.jpg"),
}
def photo_de(t):
    t = t.lower()
    for k in ("carafe", "tumbler", "whisky", "vin"):
        if k in t:
            return uri(PHOTO[k], 160)
    return ""

# Une ligne par commande et par verre (les 3 lignes de Wyckaert = 1 ligne « 3 verres »).
groupes = {}
for l in L:
    g = groupes.setdefault(l["type"], {"type": l["type"], "photo": "", "cmd": {}})
    c = g["cmd"].setdefault(l["ref"], {"ref": l["ref"], "client": re.sub(r"\s+", " ", l["client"]).strip(), "qte": 0,
                                        "statut": l["statut"], "limite": l["limite"], "limiteN": l["limiteN"], "reste": l["reste"], "quoi": []})
    c["qte"] += l["qte"]
    if l["quoi"] and l["quoi"] not in c["quoi"]:
        c["quoi"].append(l["quoi"])
data = []
for g in groupes.values():
    g["photo"] = photo_de(g["type"])
    g["cmd"] = sorted(g["cmd"].values(), key=lambda c: (c["limiteN"], c["ref"]))
    data.append(g)
data.sort(key=lambda g: -sum(c["qte"] for c in g["cmd"]))

CSS = r"""
.ash-side svg,.ash-top svg,.ash-tabs svg{width:18px;height:18px;flex:none}
.vg{display:flex;flex-direction:column;gap:16px;min-width:0}
.vg-head h1{font:500 1.7rem/1.15 "Playfair Display",Georgia,serif;margin:0;color:#1a1206}
.vg-head p{margin:4px 0 0;color:#6b5f4d;font-size:.92rem;max-width:64ch}
.vg-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
.vg-kpi{background:#fff;border:1px solid #eadfca;border-left:3px solid #c9a24b;border-radius:12px;padding:12px 14px;min-width:0}
.vg-kpi b{display:block;font:600 1.4rem/1.2 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#1a1206}
.vg-kpi span{font-size:.72rem;letter-spacing:.04em;text-transform:uppercase;color:#7c6120;font-weight:600}
.vg-seg{display:inline-flex;background:#f3e8d3;border-radius:10px;padding:3px;gap:2px;flex-wrap:wrap;align-self:flex-start}
.vg-seg button{border:0;background:none;padding:8px 12px;border-radius:8px;font:600 .82rem system-ui,sans-serif;color:#5d5142;cursor:pointer;min-height:36px}
.vg-seg button.on{background:#fff;color:#1a1206;box-shadow:0 1px 2px rgba(26,18,6,.12)}
.vg-list{display:flex;flex-direction:column;gap:12px}
.vg-type{background:#fff;border:1px solid #eadfca;border-radius:14px;overflow:hidden}
.vg-type>button{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:56px 1fr auto 18px;gap:12px;align-items:center;padding:12px 14px;cursor:pointer}
.vg-type>button:hover{background:#fdf9f0}
.vg-ph{width:56px;height:56px;border-radius:10px;object-fit:cover;background:#f3e8d3}
.vg-tn{min-width:0}
.vg-tn b{display:block;font:600 1rem/1.25 Inter,system-ui,sans-serif;color:#1a1206}
.vg-tn small{color:#6b5f4d;font-size:.8rem}
.vg-n{text-align:right;font:700 1.6rem/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#1a1206}
.vg-n i{display:block;font:600 .68rem system-ui,sans-serif;font-style:normal;letter-spacing:.04em;text-transform:uppercase;color:#7c6120;margin-top:3px}
.vg-chev{color:#9a8a6c;transition:transform .15s}
.vg-type.open .vg-chev{transform:rotate(90deg)}
.vg-rows{display:none;border-top:1px solid #f1e8d6}
.vg-type.open .vg-rows{display:block}
.vg-row{display:grid;grid-template-columns:110px 96px minmax(0,1fr) 64px 110px;gap:10px;align-items:center;padding:10px 14px;border-bottom:1px solid #f6efe1;font:.84rem Inter,system-ui,sans-serif;color:#1a1206}
.vg-row:last-child{border-bottom:0}
.vg-row a{color:#7c6120;font-weight:700;text-decoration:none}
.vg-row a:hover{text-decoration:underline}
.vg-cl{min-width:0}
.vg-cl b{display:block;font-weight:600}
.vg-cl small{display:block;color:#6b5f4d;font-size:.76rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vg-q{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.vg-lim{font-variant-numeric:tabular-nums}
.vg-lim.urg{color:#b3261e;font-weight:700}
.vg-st{justify-self:end;border-radius:999px;padding:3px 9px;font:600 .72rem system-ui,sans-serif;white-space:nowrap}
.vg-st.a_preparer{background:#f3e8d3;color:#5d5142}
.vg-st.en_gravure{background:#e6efe2;color:#2f5a23}
.vg-rowh{background:#faf4e7;font:700 .68rem system-ui,sans-serif;letter-spacing:.03em;text-transform:uppercase;color:#7c6120}
.vg-vide{padding:22px;text-align:center;color:#6b5f4d;background:#fff;border:1px dashed #e3d6bb;border-radius:14px}
.vg-note{font-size:.8rem;color:#6b5f4d}
@media (max-width:720px){
  .vg-row{grid-template-columns:1fr auto;grid-template-areas:"cl q" "ref st" "lim lim";row-gap:4px}
  .vg-rowh{display:none}
  .vg-row .r{grid-area:ref}.vg-row .vg-cl{grid-area:cl}.vg-row .vg-q{grid-area:q}.vg-row .vg-lim{grid-area:lim;font-size:.78rem;color:#6b5f4d}.vg-row .vg-lim.urg{color:#b3261e}.vg-row .vg-st{grid-area:st}
  .vg-type>button{grid-template-columns:48px 1fr auto 14px;gap:10px}
  .vg-ph{width:48px;height:48px}
}
"""

body = """
<div class="vg">
  <div class="vg-head">
    <h1>Verres à graver</h1>
    <p>Combien de verres il faut graver, type par type, dans les commandes à préparer et en gravure. Un lot de 4 compte 4 verres ; les commandes sur devis sont lues ligne par ligne.</p>
  </div>
  <div class="vg-kpis" id="kpis"></div>
  <div class="vg-seg" id="seg">
    <button type="button" class="on" data-s="tout">Tout</button>
    <button type="button" data-s="a_preparer">À préparer</button>
    <button type="button" data-s="en_gravure">En gravure</button>
  </div>
  <div class="vg-list" id="list"></div>
  <p class="vg-note">Les verres déjà expédiés, annulés ou remboursés ne sont pas comptés. Cliquer sur un type pour voir ses commandes, du plus urgent au moins urgent ; cliquer sur la référence ouvre la fiche de la commande.</p>
</div>
"""

JS = r"""
const D = __DATA__;
const st = { s: "tout", open: new Set([D[0] && D[0].type]) };
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const lib = { a_preparer: "À préparer", en_gravure: "En gravure" };
function rendre() {
  const groupes = D.map((g) => ({ ...g, cmd: g.cmd.filter((c) => st.s === "tout" || c.statut === st.s) })).filter((g) => g.cmd.length);
  const verres = groupes.reduce((a, g) => a + g.cmd.reduce((b, c) => b + c.qte, 0), 0);
  const refs = new Set(groupes.flatMap((g) => g.cmd.map((c) => c.ref)));
  const toutes = groupes.flatMap((g) => g.cmd).sort((a, b) => a.limiteN - b.limiteN);
  const proche = toutes[0];
  document.getElementById("kpis").innerHTML =
    `<div class="vg-kpi"><span>Pièces à graver</span><b>${verres}</b></div>` +
    `<div class="vg-kpi"><span>Commandes</span><b>${refs.size}</b></div>` +
    `<div class="vg-kpi"><span>Types de verre</span><b>${groupes.length}</b></div>` +
    `<div class="vg-kpi"><span>Le plus urgent</span><b>${proche ? esc(proche.limite) : "—"}</b></div>`;
  document.getElementById("list").innerHTML = groupes.length ? groupes.map((g) => {
    const n = g.cmd.reduce((a, c) => a + c.qte, 0);
    const open = st.open.has(g.type) ? " open" : "";
    return `<section class="vg-type${open}" data-t="${esc(g.type)}">
      <button type="button" aria-expanded="${!!open}">
        ${g.photo ? `<img class="vg-ph" src="${g.photo}" alt="">` : `<span class="vg-ph"></span>`}
        <span class="vg-tn"><b>${esc(g.type)}</b><small>${g.cmd.length} commande${g.cmd.length > 1 ? "s" : ""}</small></span>
        <span class="vg-n">${n}<i>${n > 1 ? "verres" : g.type.startsWith("Carafe") ? "carafe" : "verre"}</i></span>
        <svg class="vg-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
      </button>
      <div class="vg-rows">
        <div class="vg-row vg-rowh"><span>À expédier le</span><span>Commande</span><span>Client · ce qu'il faut graver</span><span style="text-align:right">Verres</span><span style="text-align:right">Statut</span></div>
        ${g.cmd.map((c) => `<div class="vg-row">
          <span class="vg-lim${c.reste !== null && c.reste <= 2 ? " urg" : ""}">${esc(c.limite)}${c.reste !== null && c.reste <= 2 ? " · encore " + c.reste + " j" : ""}</span>
          <a class="r" href="#" onclick="return false">#${esc(c.ref)}</a>
          <span class="vg-cl"><b>${esc(c.client)}</b><small>${esc(c.quoi.join(" · "))}</small></span>
          <span class="vg-q">× ${c.qte}</span>
          <span class="vg-st ${c.statut}">${lib[c.statut] || esc(c.statut)}</span>
        </div>`).join("")}
      </div>
    </section>`;
  }).join("") : `<div class="vg-vide">Aucun verre à graver pour ce choix.</div>`;
}
document.getElementById("seg").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  st.s = b.dataset.s; document.querySelectorAll("#seg button").forEach((x) => x.classList.toggle("on", x === b)); rendre();
});
document.getElementById("list").addEventListener("click", (e) => {
  const b = e.target.closest(".vg-type>button"); if (!b) return;
  const t = b.parentElement.dataset.t; st.open.has(t) ? st.open.delete(t) : st.open.add(t); rendre();
});
rendre();
"""

html = shell(title="Verres à graver", crumb="Verres à graver", subtab="Verres à graver", css_site_txt=css_site(css_dir), css=CSS,
             body=body, js=JS.replace("__DATA__", json.dumps(data, ensure_ascii=False)))
# Sous-onglet « Verres à graver » ajouté après « Atelier » dans Commandes.
html = html.replace('<a class="ash-subtab" href="#">Étiquettes</a>',
                    '<a class="ash-subtab on" href="#">Verres à graver</a><a class="ash-subtab" href="#">Étiquettes</a>', 1)
open(out, "w", encoding="utf-8").write(html)
print("ok", out, sum(sum(c["qte"] for c in g["cmd"]) for g in data), "verres")
