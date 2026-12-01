module.exports = async (p) => {
  await p.evaluate(() => {
    localStorage.setItem("niv-creation-cart", JSON.stringify([{ key: "mq1", slug: "bracelet-gourmette-plaque", name: "Bracelet Gourmette à plaque gravée", variantId: "bracelet-gourmette-plaque-dore", variantTitle: "Doré", price: 30.81, quantity: 1, image: "/produits/bracelet-gourmette-plaque-dore-ext.jpg", personalization: "Texte à graver : Lucas · Police : Playfair" }]));
  });
  await p.reload({ waitUntil: "load" }); await p.waitForTimeout(2500);
  await p.evaluate(() => {
    const st = document.createElement("style");
    st.textContent = `
.mq-bar{background:#1d1811;color:#f3e8d3;font:600 .8rem/1.45 Inter,system-ui,sans-serif;padding:9px 16px;text-align:center}
.mq-bar b{background:#d6b25a;color:#1d1811;border-radius:6px;padding:2px 8px;font-size:.72rem;letter-spacing:.06em;margin-right:8px}
.mq-prio{position:relative;margin-top:18px;border:1.5px solid var(--gold-dark,#b8860b);background:rgba(184,134,11,.07);border-radius:12px;padding:14px 14px 12px}
.mq-prio .mq-tag{position:absolute;top:-10px;left:12px;background:#d6b25a;color:#1d1811;font-size:.64rem;font-weight:800;letter-spacing:.06em;padding:2px 9px;border-radius:999px;text-transform:uppercase}
.mq-prio label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}
.mq-prio input{margin-top:3px;width:18px;height:18px;accent-color:#b8860b;flex-shrink:0}
.mq-prio .t{font-weight:700}
.mq-prio .p{float:right;font-weight:700;color:var(--gold-dark,#b8860b)}
.mq-prio ul{margin:8px 0 0;padding-left:18px;font-size:.84rem;color:var(--ink-soft);display:grid;gap:3px}
.mq-prio .liv{margin-top:8px;font-size:.82rem;background:#fff;border:1px solid var(--line);border-radius:8px;padding:8px 10px}
.mq-gest{max-width:1100px;margin:30px auto 50px;padding:0 16px;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.mq-box{border:1px solid var(--line);border-radius:14px;background:#fff;padding:14px 16px;font-size:.9rem}
.mq-box h4{margin:0 0 8px;font-size:1rem}
.mq-badge{display:inline-block;background:#b32b2b;color:#fff;font-weight:800;font-size:.72rem;letter-spacing:.05em;border-radius:999px;padding:3px 10px;margin-right:6px}
.mq-card{border:2px solid #b32b2b;border-radius:12px;padding:10px 12px;margin-top:6px;background:#fff8f7}
.mq-card small{display:block;color:var(--ink-soft)}
.mq-mail{border-left:4px solid #b8860b;background:#fbf3e6;border-radius:8px;padding:10px 12px}`;
    document.head.appendChild(st);
    const bar = document.createElement("div"); bar.className = "mq-bar";
    bar.innerHTML = "<b>MAQUETTE</b>Option « Fabrication prioritaire » à 9,90 € — rien n'est en ligne";
    document.body.prepend(bar);
    const sum = document.querySelector(".cart-summary");
    const box = document.createElement("div"); box.className = "mq-prio";
    box.innerHTML = `<span class="mq-tag">Nouveau</span>
<label><input type="checkbox" id="mq-cb" checked><span><span class="p">+9,90 €</span><span class="t">⚡ Fabrication prioritaire</span><br>
<span style="font-size:.88rem">Votre commande passe en tête de l'atelier : elle est <strong>gravée et expédiée sous 24 h ouvrées</strong> (du lundi au vendredi, hors jours fériés).</span></span></label>
<ul><li>La fabrication démarre tout de suite : la commande ne peut plus être modifiée.</li><li>Si nous devons vous envoyer un aperçu à valider, les 24 h partent de votre validation.</li></ul>
<div class="liv">🚚 Le délai de livraison dépend ensuite du transporteur choisi : il ne dépend pas de nous.</div>`;
    const rows = sum.querySelectorAll(".summary-row");
    const totalEl = sum.querySelector(".summary-total");
    const ligne = document.createElement("div"); ligne.className = "summary-row"; ligne.id = "mq-ligne";
    ligne.innerHTML = "<span>Fabrication prioritaire</span><span>9,90 €</span>";
    totalEl.parentNode.insertBefore(ligne, totalEl);
    const tot = totalEl.querySelector("span:last-child"); tot.firstChild.textContent = "40,71 €";
    totalEl.parentNode.insertBefore(box, totalEl.nextSibling);
    const g = document.createElement("div"); g.className = "mq-gest";
    g.innerHTML = `<div class="mq-box"><h4>Dans l'e-mail de confirmation</h4><div class="mq-mail"><strong>⚡ Fabrication prioritaire</strong><br>Votre commande sera gravée et expédiée sous 24 h ouvrées. Le délai de livraison dépend ensuite du transporteur.</div></div>
<div class="mq-box"><h4>Dans Gestion (file de production)</h4><div class="mq-card"><span class="mq-badge">⚡ PRIORITAIRE</span><b>#0XXXXXXX</b> · Bracelet Gourmette doré « Lucas »<small>À expédier au plus tard : demain (24 h ouvrées) · en tête de la file</small></div>
<p style="margin:8px 0 0;font-size:.84rem;color:var(--ink-soft)">Les commandes prioritaires passent toujours en premier, avec leur propre date limite. Le mail d'alerte à l'atelier commence par « ⚡ PRIORITAIRE ».</p></div>`;
    (document.querySelector("main") || document.body).appendChild(g);
  });
};
