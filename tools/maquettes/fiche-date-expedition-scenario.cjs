// Maquette « date d'expédition sur la fiche produit » (01/12/2026 nuit, gérant : « quand les gens viennent sur les produits,
// ils peuvent savoir quand ce sera expédié s'ils commandent maintenant, et en dessous avec l'option, ce jour-là »).
module.exports = async (p) => {
  await p.evaluate(() => {
    const st = document.createElement("style");
    st.textContent = `
.mq-bar{background:#1d1811;color:#f3e8d3;font:600 .8rem/1.45 Inter,system-ui,sans-serif;padding:9px 16px;text-align:center}
.mq-bar b{background:#d6b25a;color:#1d1811;border-radius:6px;padding:2px 8px;font-size:.72rem;letter-spacing:.06em;margin-right:8px}
.mq-dates{position:relative;margin:14px 0 4px;border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:12px 14px;display:grid;gap:8px;font-size:.92rem}
.mq-dates .mq-tag{position:absolute;top:-10px;left:12px;background:#d6b25a;color:#1d1811;font-size:.64rem;font-weight:800;letter-spacing:.06em;padding:2px 9px;border-radius:999px;text-transform:uppercase}
.mq-l{display:flex;gap:10px;align-items:flex-start}
.mq-l .i{font-size:1.15rem;line-height:1.2}
.mq-l b{color:var(--ink,#2b2620)}
.mq-prio{background:#fff3f2;border:1px solid #f0c4bd;border-radius:10px;padding:9px 11px}
.mq-prio b.r{color:#c62828}
.mq-pied{font-size:.8rem;color:var(--ink-soft)}`;
    document.head.appendChild(st);
    const bar = document.createElement("div"); bar.className = "mq-bar";
    bar.innerHTML = "<b>MAQUETTE</b>Date d'expédition sur la fiche produit + option 🚀 — rien n'est en ligne";
    document.body.prepend(bar);
    const btn = [...document.querySelectorAll("button")].find((b) => /Ajouter au panier/.test(b.textContent));
    const box = document.createElement("div"); box.className = "mq-dates";
    box.innerHTML = `<span class="mq-tag">Nouveau</span>
<div class="mq-l"><span class="i">📦</span><span>Commandée maintenant, votre pièce est <b>expédiée entre le <span id="mq-a">…</span> et le <span id="mq-b">…</span></b></span></div>
<div class="mq-l mq-prio"><span class="i">🚀</span><span>Vous êtes pressé ? Avec la <b>Fabrication prioritaire</b> (+9,90 €, à cocher dans le panier) : <b class="r">déposée chez le transporteur au plus tard le <span id="mq-c">…</span></b></span></div>
<div class="mq-pied">Hors week-ends et jours fériés. La livraison dépend ensuite du transporteur choisi, elle ne dépend pas de nous.</div>`;
    const cible = btn ? (btn.closest("div") || btn) : document.querySelector(".pd-perso");
    cible.parentNode.insertBefore(box, cible.nextSibling);
  });
};
