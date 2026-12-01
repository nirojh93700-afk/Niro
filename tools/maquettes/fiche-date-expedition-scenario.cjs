// Maquette « date d'expédition sur la fiche produit » (01/12/2026 nuit, gérant : « quand les gens viennent sur les produits,
// ils peuvent savoir quand ce sera expédié s'ils commandent maintenant, et en dessous avec l'option, ce jour-là »).
module.exports = async (p) => {
  await p.evaluate(() => {
    const st = document.createElement("style");
    st.textContent = `
.mq-bar{background:#1d1811;color:#f3e8d3;font:600 .8rem/1.45 Inter,system-ui,sans-serif;padding:9px 16px;text-align:center}
.mq-bar b{background:#d6b25a;color:#1d1811;border-radius:6px;padding:2px 8px;font-size:.72rem;letter-spacing:.06em;margin-right:8px}
.mq-dates{margin:10px 0 4px;display:grid;gap:3px;font-size:.84rem;color:var(--ink-soft)}
.mq-l{display:flex;gap:7px;align-items:baseline}
.mq-l .i{font-size:.9rem}
.mq-l b{color:var(--ink,#2b2620);font-weight:600}
.mq-prio b.r{color:#a8322d;font-weight:600}`;
    document.head.appendChild(st);
    const bar = document.createElement("div"); bar.className = "mq-bar";
    bar.innerHTML = "<b>MAQUETTE</b>Date d'expédition sur la fiche produit + option 🚀 — rien n'est en ligne";
    document.body.prepend(bar);
    const btn = [...document.querySelectorAll("button")].find((b) => /Ajouter au panier/.test(b.textContent));
    const box = document.createElement("div"); box.className = "mq-dates";
    box.innerHTML = `<div class="mq-l"><span class="i">📦</span><span>Expédiée entre le <b><span id="mq-a">…</span></b> et le <b><span id="mq-b">…</span></b></span></div>
<div class="mq-l mq-prio"><span class="i">🚀</span><span>Pressé ? Avec la Fabrication prioritaire (+9,90 €) : <b class="r">déposée au plus tard le <span id="mq-c">…</span></b></span></div>`;
    const cible = btn ? (btn.closest("div") || btn) : document.querySelector(".pd-perso");
    cible.parentNode.insertBefore(box, cible.nextSibling);
  });
};
