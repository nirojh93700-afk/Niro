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
.mq-mail{border-left:4px solid #b8860b;background:#fbf3e6;border-radius:8px;padding:10px 12px}
.mq-wide{grid-column:1/-1}
.mq-sub{font-size:.84rem;color:var(--ink-soft);margin:6px 0}
.mq-gmail{background:#202124;color:#e8eaed;border-radius:12px;padding:14px;font-size:.9rem}
.mq-urg{background:#c62828;color:#fff;font-weight:800;font-size:1.05rem;letter-spacing:.02em;border-radius:10px;padding:14px 16px;text-align:center;box-shadow:0 0 0 3px #ff8a80 inset}
.mq-urg span{display:block;font-weight:700;font-size:.92rem;margin-top:4px}
.mq-g-t{opacity:.7;margin:10px 2px}
.mq-imm{border:1px solid #5f5333;background:#2b2618;border-radius:10px;padding:10px 12px}
.mq-cards{display:grid;gap:8px}
.mq-c{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff}
.mq-c small{display:block;color:var(--ink-soft)}
.mq-c-prio{border:2px solid #c62828;background:#fff3f2;box-shadow:inset 6px 0 0 #c62828}
.mq-c-imm{border-color:#e2c67e;background:#fffaf0}
.mq-badge{display:inline-block;background:#c62828;color:#fff;font-weight:800;font-size:.74rem;border-radius:999px;padding:3px 10px;margin-right:6px}
.mq-badge2{display:inline-block;background:#f3e3b5;color:#5c4500;font-weight:700;font-size:.74rem;border-radius:999px;padding:3px 10px;margin-right:6px}
.mq-notif{background:#f2f2f7;border-radius:14px;padding:10px 12px;font-size:.88rem}
.mq-cd{margin-top:10px;background:#1d1811;color:#f3e8d3;border-radius:10px;padding:10px 12px;font-size:.86rem;display:grid;gap:2px}
.mq-cd b{color:#fff;font-size:1rem}
.mq-cd #mq-cd{color:#e2c67e;font-variant-numeric:tabular-nums}
.mq-cd-r{color:#cfc3a8}
#mq-g-cd{font-style:normal;font-variant-numeric:tabular-nums}
.mq-sw{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line);cursor:pointer}
.mq-sw input{position:absolute;opacity:0;pointer-events:none}
.mq-sw-b{flex-shrink:0;width:44px;height:26px;border-radius:999px;background:#cfc6b6;position:relative;transition:background .2s;margin-top:2px}
.mq-sw-b::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .2s;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.mq-sw input:checked+.mq-sw-b{background:#2e7d32}
.mq-sw input:checked+.mq-sw-b::after{left:21px}
.mq-sw small{color:var(--ink-soft)}
.mq-cgv{border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:#fffdf8;font-size:.86rem;line-height:1.55}
.mq-cgv h5{margin:0 0 8px;font-size:.95rem}
.mq-cgv p{margin:0 0 8px}
.mq-det summary{cursor:pointer;font-weight:700;color:var(--gold-dark,#b8860b);margin-top:10px;font-size:.88rem}
.mq-det[open] summary{margin-bottom:4px}`;
    document.head.appendChild(st);
    const bar = document.createElement("div"); bar.className = "mq-bar";
    bar.innerHTML = "<b>MAQUETTE</b>v3 · Option « 🚀 Fabrication prioritaire » à 9,90 €, 48 h ouvrées — rien n'est en ligne";
    document.body.prepend(bar);
    const sum = document.querySelector(".cart-summary");
    const box = document.createElement("div"); box.className = "mq-prio";
    box.innerHTML = `<span class="mq-tag">Nouveau</span>
<label><input type="checkbox" id="mq-cb"><span><span class="p">+9,90 €</span><span class="t">🚀 Fabrication prioritaire</span><br>
<span style="font-size:.88rem">Votre commande passe en tête de l'atelier : elle est <strong>gravée et déposée chez le transporteur sous 48 h ouvrées</strong> (du lundi au vendredi, hors jours fériés).</span></span></label>
<div class="mq-cd"><span class="mq-cd-l">⏱ Si vous commandez maintenant, votre colis sera déposé au plus tard le</span><b id="mq-date">…</b><span class="mq-cd-r">(la date se met à jour toute seule ; le compte à rebours démarre dès le paiement, dans votre espace client et dans Gestion)</span></div>
<details class="mq-det"><summary>Lire les règles et les détails</summary><ul><li>La fabrication démarre tout de suite (la « fabrication immédiate » est cochée pour vous) : la commande ne peut plus être modifiée.</li><li><b>Heure limite de commande : 18 h.</b> Commande validée avant 18 h un jour ouvré : déposée au plus tard 2 jours ouvrés après. Validée après 18 h : on compte à partir du jour ouvré suivant.</li><li>Les samedis, dimanches et jours fériés ne comptent pas. Commande passée le vendredi, jusqu'à minuit : déposée le lundi. <span class="mq-si-we">Du samedi au dimanche 18 h, vous pouvez aussi choisir la « Prioritaire week-end » (17,90 €) pour un dépôt le lundi.</span> Commande passée le dimanche après 18 h : on compte à partir du lundi.</li><li>Exemples : commandée mardi à 10 h → déposée au plus tard jeudi. Mardi à 19 h → vendredi. Vendredi (jusqu'à minuit) → lundi. Samedi → mercredi<span class="mq-si-we"> (ou lundi avec la Prioritaire week-end)</span>. Dimanche après 18 h → mercredi.</li><li>Si nous devons vous envoyer un aperçu à valider, les 48 h commencent à votre accord sur l'aperçu.</li><li>La date exacte vous est donnée avant le paiement, puis rappelée dans votre e-mail de confirmation.</li><li>Vérifiez bien votre texte avant de commander : la gravure reprend exactement ce que vous avez écrit.</li><li><strong>Si nous dépassons ce délai, les 9,90 € vous sont remboursés.</strong></li></ul>
<div class="liv">🚚 Cette option concerne la fabrication et le dépôt du colis. Le délai d'acheminement du transporteur s'ajoute ensuite : il vous est indiqué au choix du mode de livraison. Vos droits en cas de retard de livraison restent entiers.</div></details>`;
    const rows = sum.querySelectorAll(".summary-row");
    const totalEl = sum.querySelector(".summary-total");
    const ligne = document.createElement("div"); ligne.className = "summary-row"; ligne.id = "mq-ligne";
    ligne.innerHTML = "<span>Fabrication prioritaire</span><span>9,90 €</span>";
    totalEl.parentNode.insertBefore(ligne, totalEl);
    const tot = totalEl.querySelector("span:last-child"); tot.firstChild.textContent = "40,71 €";
    totalEl.parentNode.insertBefore(box, totalEl.nextSibling);
    const g = document.createElement("div"); g.className = "mq-gest";
    g.innerHTML = `
<div class="mq-box mq-wide" id="mq-reglages"><h4>⚙️ Dans Gestion › Réglages › « Fabrication prioritaire » : tu allumes ou tu éteins quand tu veux</h4>
<label class="mq-sw"><input type="checkbox" id="mq-on-prio" checked><span class="mq-sw-b"></span><span><b>🚀 Fabrication prioritaire — 9,90 €</b><br><small>Allumée : proposée au panier et annoncée sur les fiches produits.</small></span></label>
<label class="mq-sw"><input type="checkbox" id="mq-on-we" checked><span class="mq-sw-b"></span><span><b>🚀 Prioritaire week-end — 17,90 €</b><br><small>Allumée : proposée du samedi au dimanche 18 h.</small></span></label>
<p class="mq-sub">Essaie : éteins un interrupteur, l'option disparaît de cette maquette, et les règles de l'autre option ne parlent plus d'elle. Les CGV ne changent pas (elles disent déjà « lorsqu'elles sont proposées sur le site »). Éteinte = plus rien sur le site (panier, fiches produits). Les commandes déjà payées avec l'option gardent leur engagement et leur compte à rebours dans Gestion. Chaque changement est noté dans le journal de Gestion.</p>
</div>
<div class="mq-box mq-wide"><h4>📅 Du samedi au dimanche 18 h, le panier propose les DEUX options : le client choisit</h4>
 <div class="mq-prio mq-si-prio" style="margin-top:14px"><label><input type="radio" name="mq-we" disabled><span><span class="p">+9,90 €</span><span class="t">🚀 Fabrication prioritaire</span><br>
 <span style="font-size:.88rem">Gravée et déposée chez le transporteur <strong>au plus tard le <span class="mq-merc">mercredi</span></strong></span></span></label></div>
 <div class="mq-prio" style="margin-top:14px"><span class="mq-tag">Week-end</span>
 <label><input type="radio" name="mq-we" disabled><span><span class="p">+17,90 €</span><span class="t">🚀 Prioritaire week-end</span><br>
 <span style="font-size:.88rem">Commandée ce week-end, votre commande est <strong>gravée et déposée chez le transporteur le <span class="mq-lundi">lundi</span></strong><span class="mq-si-prio">, au lieu du mercredi.</span></span></span></label>
 <details class="mq-det"><summary>Lire les règles et les détails</summary><ul><li><b>Proposée du samedi au dimanche 18 h</b> (heure limite de commande : dimanche 18 h). <span class="mq-si-prio">La Fabrication prioritaire à 9,90 € reste proposée à côté (colis déposé le mercredi) : vous choisissez.</span></li><li class="mq-si-prio">Après dimanche 18 h, seule la Fabrication prioritaire à 9,90 € est proposée (colis déposé le mercredi).</li><li>La fabrication démarre tout de suite : la commande ne peut plus être modifiée.</li><li>Si le lundi est férié, votre colis est déposé le jour ouvré suivant.</li><li>Si un aperçu est nécessaire, nous vous l'envoyons pendant le week-end. Validé le samedi ou le dimanche : colis déposé le lundi. Validé plus tard : déposé le jour ouvré qui suit votre accord.</li><li>Vérifiez bien votre texte avant de commander : la gravure reprend exactement ce que vous avez écrit.</li><li><strong>Si votre colis n'est pas déposé à cette date, les 17,90 € vous sont remboursés.</strong></li></ul>
 <div class="liv">🚚 Cette option concerne la fabrication et le dépôt du colis. Le délai d'acheminement du transporteur s'ajoute ensuite : il vous est indiqué au choix du mode de livraison. Vos droits en cas de retard de livraison restent entiers.</div></details></div>
 <p class="mq-sub">Dans Gestion : la même carte rouge en tête de file, badge « 🚀 PRIORITAIRE WEEK-END · 17,90 € », compte à rebours jusqu'au lundi 18 h (La Poste) ou 19 h (Mondial Relay). En retard : « ⚠ EN RETARD — rembourser les 17,90 € ». Ton mail : objet « 🚀 PRIORITAIRE WEEK-END — Commande … ». Proposée du samedi au dimanche 18 h. Pas de nombre maximum. S'il faut un aperçu : la carte affiche « 🖼 Aperçu à envoyer ce week-end » et ton téléphone te le rappelle ; tant que le client n'a pas validé, le compte à rebours est en pause.</p>
</div>
<div class="mq-box mq-wide"><h4>📩 Le mail « Nouvelle commande » que VOUS recevez</h4>
 <p class="mq-sub">Objet du mail : <b>🚀 PRIORITAIRE — Commande 0XXXXXXX — Audrey Martinez (40,71 €)</b></p>
 <div class="mq-gmail">
  <div class="mq-urg">🚀 COMMANDE PRIORITAIRE — payée 9,90 €<br><span>À DÉPOSER AVANT : <i class="mq-dmr">…</i> — fermeture du point Mondial Relay</span></div>
  <p class="mq-g-t">Produits de la commande…</p>
  <div class="mq-imm">⚡ <b>Fabrication immédiate demandée</b> — la cliente a renoncé au délai de 24 h. Tu peux lancer la fabrication tout de suite (commande verrouillée).</div>
  <p class="mq-g-t">Livraison : Point relais Mondial Relay…</p>
 </div>
 <p class="mq-sub">Le bandeau rouge 🚀 est tout en haut du mail, avant tout le reste. L'encadré ⚡ (gratuit) reste comme aujourd'hui.</p>
</div>
<div class="mq-box mq-wide"><h4>📋 Dans Gestion — file de production (prioritaire, immédiate, normale)</h4>
 <div class="mq-cards">
  <div class="mq-c mq-c-prio"><span class="mq-badge">🚀 PRIORITAIRE · <i class="mq-cdmr">…</i></span><b>#0XXXXXXX</b> · Audrey Martinez<small>Verre tumbler en cristal gravé · 📍 Mondial Relay · à déposer avant <i class="mq-dmr">…</i> (le point relais ferme à 19 h) · toujours en tête de la file</small></div>
  <div class="mq-c mq-c-prio"><span class="mq-badge">🚀 PRIORITAIRE · <i class="mq-cdlp">…</i></span><b>#0WWWWWWW</b> · autre commande prioritaire, envoyée par La Poste<small>📮 La Poste · à déposer avant <i class="mq-dlp">…</i> (La Poste ferme à 18 h)</small></div>
  <div class="mq-c mq-c-imm"><span class="mq-badge2">⚡ Fabrication immédiate</span><b>#0YYYYYYY</b> · cliente qui a renoncé aux 24 h<small>délai normal : 3 à 5 jours ouvrés</small></div>
  <div class="mq-c"><b>#0ZZZZZZZ</b> · commande normale<small>délai normal : 3 à 5 jours ouvrés</small></div>
 </div>
 <p class="mq-sub">🕕 Pour la cliente, le délai court jusqu'à minuit le jour prévu. Dans Gestion, le compte à rebours s'arrête à la <b>fermeture</b> : <b>18 h pour La Poste</b>, <b>19 h pour Mondial Relay</b>, selon ce que la cliente a choisi. Moins de 3 h avant : « ⚠ dernier dépôt possible ». Après la fermeture du jour prévu, le colis ne peut plus partir à temps.</p>
 <p class="mq-sub">Rouge = payé pour aller vite. Doré = simplement pas de délai de modification. Sur l'accueil de Gestion : une case « 🚀 Prioritaires à expédier » avec le compte à rebours. Si l'heure est dépassée : la carte affiche « ⚠ EN RETARD — rembourser les 9,90 € » avec un bouton qui fait le remboursement partiel.</p>
</div>
<div class="mq-box"><h4>📱 Notification sur votre téléphone</h4><div class="mq-notif"><b>🚀 PRIORITAIRE — nouvelle commande</b><br>Audrey Martinez · 40,71 € · Mondial Relay · à déposer avant <i class="mq-dmr">…</i></div></div>
<div class="mq-box"><h4>👤 Dans l'espace client (suivi de la commande)</h4><div class="mq-mail"><strong>🚀 Fabrication prioritaire</strong><br>Votre colis sera déposé chez le transporteur au plus tard le <b class="mq-dc">…</b><br><small>il reste <i class="mq-cdc">…</i></small></div></div>
<div class="mq-box"><h4>✉️ Dans l'e-mail de confirmation de la cliente</h4><div class="mq-mail"><strong>🚀 Fabrication prioritaire</strong><br>Votre commande sera gravée et déposée chez le transporteur sous 48 h ouvrées (sinon, les 9,90 € vous sont remboursés). Le délai d'acheminement du transporteur s'ajoute ensuite.</div></div>`;
    g.insertAdjacentHTML("beforeend", `<div class="mq-box mq-wide"><h4>📜 Ajouté aux CGV (page « Conditions générales de vente ») : article 5 bis</h4>
<div class="mq-cgv"><h5>5 bis. Fabrication prioritaire (options payantes)</h5>
<p><b>Options proposées.</b> Lorsqu'elles sont proposées sur le site (Niv Création peut les proposer ou les retirer à tout moment, sans effet sur les commandes déjà passées), deux options facultatives peuvent être ajoutées à une commande, uniquement si le client coche lui-même la case correspondante dans le panier (aucune case n'est cochée d'office) : la « Fabrication prioritaire » à 9,90 € et la « Prioritaire week-end » à 17,90 €, proposée du samedi 0 h au dimanche 18 h. Prix en euros, TVA non applicable, art. 293 B du CGI.</p>
<p><b>Notre engagement.</b> La commande est gravée et déposée chez le transporteur au plus tard à la date affichée dans le panier avant le paiement, puis rappelée dans l'e-mail de confirmation.</p>
<p><b>Calcul de la date.</b> Les jours ouvrés sont du lundi au vendredi, hors jours fériés. Fabrication prioritaire : commande validée (paiement accepté) avant 18 h un jour ouvré, dépôt au plus tard 2 jours ouvrés après ; validée après 18 h, le calcul part du jour ouvré suivant ; commande du vendredi, jusqu'à minuit, dépôt le lundi ; commande du samedi ou du dimanche, le calcul part du lundi. Prioritaire week-end : commande du samedi 0 h au dimanche 18 h, dépôt le lundi (le jour ouvré suivant si le lundi est férié).</p>
<p><b>Aperçu à valider.</b> Lorsqu'un aperçu de la gravure doit être validé, le délai court à partir de l'accord du client. Pour la Prioritaire week-end, l'aperçu est envoyé pendant le week-end ; validé le samedi ou le dimanche, le colis est déposé le lundi ; validé plus tard, il est déposé le jour ouvré qui suit l'accord.</p>
<p><b>Commande non modifiable.</b> Choisir une option lance la fabrication immédiatement : la commande ne peut plus être modifiée après le paiement. Le client vérifie son texte, sa photo et son adresse avant de payer.</p>
<p><b>Retard de notre part.</b> Si le colis n'est pas déposé à la date annoncée, le prix de l'option (9,90 € ou 17,90 €) est remboursé en totalité, sur le moyen de paiement utilisé, sans démarche du client. Ce remboursement ne s'applique pas lorsque le retard vient d'une information manquante ou erronée fournie par le client, ou d'un cas de force majeure (article 1218 du Code civil).</p>
<p><b>Livraison et droits du client.</b> L'option porte sur la fabrication et le dépôt du colis. Le délai d'acheminement du transporteur s'ajoute ; il est indiqué lors du choix du mode de livraison. Ce remboursement s'ajoute aux droits du client et ne les remplace pas : les règles légales sur la livraison (articles L216-1 et suivants du Code de la consommation) et les garanties légales (article 7) s'appliquent pleinement.</p></div>
<p class="mq-sub">Et à l'article 5 « Délais », une ligne en plus : « Option Fabrication prioritaire : voir l'article 5 bis ».</p>
</div>
`);
    (document.querySelector("main") || document.body).appendChild(g);
  });
};
