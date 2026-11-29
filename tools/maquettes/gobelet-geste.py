#!/usr/bin/env python3
"""Maquette « Gobelet : montrer qu'on place au doigt » (29/11/2026 nuit, gérant : « il faut que tu montres que les gens
ils peuvent le toucher pour placer … regarde sur Internet comment tu peux faire et dis-moi avant » → proposition en 5 points
→ « Fais-le »).
Part de la maquette « Créez votre gobelet » v8 (déjà appliquée au site) et ajoute, SANS rien enlever :
  1. une main animée qui fait glisser le premier élément posé (petit aller-retour), avec « Glissez avec le doigt pour placer » ;
  2. elle disparaît dès que la cliente touche un élément, et ne revient plus (sur le site : retenu dans le navigateur) ;
  3. après le premier déplacement : le rond doré pulse une fois avec « Tirez le rond pour agrandir » ;
  4. une poignée ✥ (flèches dans les 4 sens) au coin haut-gauche du cadre de l'élément choisi ;
  5. les boutons haut / milieu / bas restent.
Rien n'est touché dans le site.

Usage : python3 tools/maquettes/gobelet-geste.py <maquette v8.html> <sortie.html>"""
import sys

ENTREE, SORTIE = sys.argv[1], sys.argv[2]
h = open(ENTREE, encoding="utf-8").read()

CSS = """
/* ── Geste guidé (maquette du 29/11/2026 nuit) ── */
.gcr-geste{position:absolute;left:0;top:0;z-index:3;pointer-events:none;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,0);transition:opacity .25s}
.gcr-geste[hidden]{display:none!important}
.gcr-geste .main{font-size:40px;line-height:1;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35));transform-origin:50% 0;animation:gcrAppui 2.6s ease-in-out infinite}
.gcr-geste .txt{margin-top:4px;background:rgba(43,38,32,.86);color:#fff;border-radius:999px;padding:5px 11px;font-size:.78rem;font-weight:600;white-space:nowrap;font-style:italic;letter-spacing:.01em;box-shadow:0 4px 12px rgba(0,0,0,.18)}
@keyframes gcrAppui{0%{transform:scale(1.18);opacity:.6}10%{transform:scale(1);opacity:1}88%{transform:scale(1);opacity:1}100%{transform:scale(1.12);opacity:.7}}
.gcr-pouls{position:absolute;left:0;top:0;z-index:3;pointer-events:none;width:0;height:0}
.gcr-pouls[hidden]{display:none!important}
.gcr-pouls i{position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;border:3px solid #c9a14e;animation:gcrPouls 1.1s ease-out 3}
.gcr-pouls span{position:absolute;right:16px;top:20px;background:rgba(43,38,32,.86);color:#fff;border-radius:999px;padding:5px 11px;font-size:.78rem;font-weight:600;font-style:italic;white-space:nowrap}
@keyframes gcrPouls{0%{transform:scale(.55);opacity:1}100%{transform:scale(1.6);opacity:0}}
.gcr-mq.geste{background:#eef6ef;border-color:#9cc8a4;color:#244b2c}
.gcr-mq.geste button{font:inherit;font-size:.78rem;font-weight:700;border:1.5px solid #2f7a3b;background:#fff;color:#2f7a3b;border-radius:999px;padding:4px 10px;margin-top:6px;cursor:pointer}
@media (max-width:860px){.gcr-geste .main{font-size:34px}.gcr-geste .txt,.gcr-pouls span{font-size:.72rem;padding:4px 9px}}
"""

HTML_SCENE = """<div class="gcr-geste" id="geste" hidden aria-hidden="true"><div class="main">👆</div><div class="txt" id="geste-txt">Glissez avec le doigt pour placer</div></div>
      <div class="gcr-pouls" id="pouls" hidden aria-hidden="true"><i></i><span>Tirez le rond pour agrandir</span></div>
      <canvas id="cv\""""

NOTE = """<div class="gcr-mq geste"><b>Nouveau dans cette maquette : montrer qu'on place au doigt.</b> Posez un dessin ou un texte : une main le fait glisser un peu à gauche et à droite, avec « Glissez avec le doigt pour placer ». Elle part dès que vous touchez l'élément. Après votre premier déplacement, le rond doré pulse avec « Tirez le rond pour agrandir ». La petite poignée ✥ au coin du cadre montre que l'élément se déplace. Sur le site, la main ne reviendra plus une fois le geste fait ; ici, ce bouton la remet pour la revoir :<br><button type="button" id="geste-revoir">Revoir la main</button></div>
    <div class="gcr-mq\""""

JS = r"""
<script>
// ── Geste guidé : la main montre qu'on place au doigt (maquette du 29/11/2026 nuit) ──
(function () {
  const geste = document.getElementById("geste"), pouls = document.getElementById("pouls"), aide = document.getElementById("aide");
  const stage = cv.closest(".gcr-stage");
  // Ordinateur (souris) : on ne parle pas de doigt.
  if (window.matchMedia && matchMedia("(pointer: fine)").matches) document.getElementById("geste-txt").textContent = "Cliquez et faites glisser pour placer";
  // Sur le site : retenu dans le navigateur (localStorage « niv-gobelet-geste »). Dans la maquette : seulement le temps de la page.
  const vu = {placer: false, agrandir: false};
  let anim = null; // {e, dx0, y0, t0, axe, amp}

  function versEcran(x, y) { // coordonnées du dessin (720) → position dans le cadre du gobelet
    const r = cv.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return {x: r.left - s.left + x * r.width / 720, y: r.top - s.top + y * r.height / 720};
  }
  function arreter(remettre = true) {
    if (!anim) return;
    if (remettre && st.els.includes(anim.e)) { anim.e.dx = anim.dx0; anim.e.y = anim.y0; }
    anim = null; geste.hidden = true; if (aide) aide.style.visibility = "";
    rendre(st.vue);
  }
  function demarrer(e) {
    if (vu.placer) return;
    arreter();
    const b = (st.boites || {})[e.id]; if (!b) return;
    const placeX = e.cote === "tour" ? 0 : DEMI - b.w / 2 - Math.abs(e.dx || 0);
    const axe = placeX >= 18 ? "x" : "y";
    const placeY = Math.min(e.y - b.h / 2 - YH, YB - (e.y + b.h / 2));
    const amp = axe === "x" ? Math.min(30, placeX) : Math.max(8, Math.min(22, placeY));
    anim = {e, dx0: e.dx || 0, y0: e.y, t0: performance.now(), axe, amp, tours: 0};
    geste.hidden = false; if (aide) aide.style.visibility = "hidden";
    requestAnimationFrame(image);
  }
  let derniere = 0;
  function image(t) {
    if (!anim) return;
    const a = anim, e = a.e;
    if (!st.els.includes(e)) { anim = null; geste.hidden = true; return; }
    if (!estVu(e, st.vue)) { geste.hidden = true; requestAnimationFrame(image); return; }
    if (t - derniere < 33) { requestAnimationFrame(image); return; } // ~30 images / s
    derniere = t;
    const cycle = 2600, u = ((t - a.t0) % cycle) / cycle;
    a.tours = Math.floor((t - a.t0) / cycle);
    if (a.tours >= 4) { arreter(); return; } // 4 démonstrations, puis la main se retire (elle reviendra au prochain élément posé)
    // 0–12 % : appui ; 12–45 % : vers la droite ; 45–80 % : vers la gauche ; 80–92 % : retour ; 92–100 % : pause
    const lisse = (x) => x * x * (3 - 2 * x);
    let off = 0;
    if (u < 0.12) off = 0;
    else if (u < 0.45) off = lisse((u - 0.12) / 0.33);
    else if (u < 0.80) off = 1 - 2 * lisse((u - 0.45) / 0.35);
    else if (u < 0.92) off = -1 + lisse((u - 0.80) / 0.12);
    off *= a.amp;
    if (a.axe === "x") e.dx = a.dx0 + off; else e.y = a.y0 + off;
    rendre(st.vue);
    const b = st.boites[e.id];
    if (b) { const p = versEcran(b.x + b.w / 2, b.y + b.h * 0.55); geste.style.left = p.x + "px"; geste.style.top = p.y + "px"; geste.hidden = false; }
    requestAnimationFrame(image);
  }

  // Poser un élément = montrer le geste (tant qu'elle ne l'a jamais fait).
  const ajouterAvant = ajouter;
  ajouter = function (e) {
    const avant = st.els.length; ajouterAvant(e);
    if (st.els.length > avant && !vu.placer) setTimeout(() => { if (st.els.includes(e)) demarrer(e); }, 450);
  };

  // La poignée ✥ au coin du cadre de l'élément choisi.
  const rendreAvant = rendre;
  rendre = function (v, opts = {}) {
    rendreAvant(v, opts);
    if (opts.cible) return;
    const s = st.els.find((e) => e.id === st.sel && estVu(e, v)); const b = s && (st.boites || {})[s.id];
    if (!b) return;
    const x = b.x - 6, y = b.y - 6;
    ctx.save(); ctx.fillStyle = "#b8923c"; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6); ctx.stroke();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + dx * 7, py = y + dy * 7; ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px - dx * 3 + dy * 2.6, py - dy * 3 + dx * 2.6); ctx.lineTo(px - dx * 3 - dy * 2.6, py - dy * 3 - dx * 2.6); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };

  // Le doigt touche le gobelet : la main part (avant le geste de la cliente, pour qu'elle reprenne l'élément à sa vraie place).
  cv.addEventListener("pointerdown", () => { if (anim) arreter(); vu.placer = true; pouls.hidden = true; }, true);
  // Premier déplacement fini : le rond doré pulse, une fois.
  cv.addEventListener("pointerup", () => {
    const g = st.glisse; if (!g) return;
    if (g.mode === "taille") { vu.agrandir = true; return; }
    if (vu.agrandir) return;
    vu.agrandir = true;
    setTimeout(() => {
      const s = st.els.find((e) => e.id === st.sel); const b = s && (st.boites || {})[s.id]; if (!b) return;
      const p = versEcran(b.x + b.w + 6, b.y + b.h + 6); pouls.style.left = p.x + "px"; pouls.style.top = p.y + "px";
      pouls.hidden = false; setTimeout(() => { pouls.hidden = true; }, 3600);
    }, 250);
  }, true);

  // Maquette seulement : revoir la main.
  document.getElementById("geste-revoir").onclick = () => {
    vu.placer = false; vu.agrandir = false;
    const e = st.els.filter((x) => estVu(x, st.vue)).pop();
    if (e) { st.sel = e.id; tout(); demarrer(e); cv.scrollIntoView({block: "nearest", behavior: "smooth"}); }
    else { const b = document.querySelector('.gcr-aj[data-aj]'); if (b) b.scrollIntoView({block: "center", behavior: "smooth"}); }
  };
})();
</script>
"""

for a, b in [
    ('<canvas id="cv"', HTML_SCENE),
    ('<div class="gcr-mq">', NOTE),
    ("</style>", CSS + "</style>"),
]:
    assert h.count(a) >= 1, a
    h = h.replace(a, b, 1)
assert h.count("</body>") == 1 or h.rstrip().endswith("</script>")
h = h.replace("</body>", JS + "</body>", 1) if "</body>" in h else h + JS
h = h.replace("<title>Créez votre gobelet", "<title>Gobelet, main guidée", 1)
open(SORTIE, "w", encoding="utf-8").write(h)
print("ok", len(h))
