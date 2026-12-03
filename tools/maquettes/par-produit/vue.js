// Construit la vue « Par produit » (maquette) à partir des pièces. Exécuté dans la page.
window.__vuePP = function (pieces, famChoisie) {
  const FAMS = [["verres","🥃","Verres & carafes"],["bijoux","💍","Bijoux"],["cristal","💎","Cristal & déco de Noël"],["papeterie","📓","Papeterie"],["gobelets","🥤","Gobelets"],["autres","🪵","Bois & cadeaux"]];
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nb = (f) => pieces.filter((x) => !f || x.fam === f).reduce((s, x) => s + x.qte, 0);
  const cmds = (l) => new Set(l.map((x) => x.ref)).size;
  const L = pieces.filter((x) => x.fam === famChoisie).sort((a, b) => (a.lim - b.lim) || (a.rang - b.rang));
  const groupes = {}; for (const x of L) (groupes[x.produit] = groupes[x.produit] || []).push(x);
  const ordre = Object.entries(groupes).sort((a, b) => b[1].reduce((s, x) => s + x.qte, 0) - a[1].reduce((s, x) => s + x.qte, 0));
  const pl = (n, m) => n + " " + m + (n > 1 ? "s" : "");
  const urg = L[0];
  const pill = (x) => { const c = x.k === "late" ? ["#fde8e6", "#a3261b"] : x.k === "today" ? ["#fff1d6", "#8a5a00"] : x.k === "week" ? ["#fff7e6", "#7a5a10"] : ["#eef5ec", "#2f6b2c"]; return `<span class="pp-pill" style="background:${c[0]};color:${c[1]}">⏱ ${esc(x.delai || "—")}</span>`; };
  const st = (x) => x.statut === "en_gravure" ? `<span class="pp-st pp-fab">En fabrication</span>` : `<span class="pp-st pp-prep">À préparer</span>`;
  const fam = FAMS.find((f) => f[0] === famChoisie);
  let h = `<div class="fq-head"><div><h1>Par produit</h1><div class="sub">Choisissez une famille : toutes les pièces à faire s'affichent ensemble, regroupées par produit, de la plus urgente à la moins urgente. Vous faites tous les verres d'un coup, puis tous les bijoux.</div></div></div>`;
  h += `<div class="pp-fams">` + [["", "📦", "Tout"]].concat(FAMS).filter((f) => !f[0] || nb(f[0])).map((f) => `<button type="button" class="pp-fam${f[0] === famChoisie ? " on" : ""}"><span class="pp-ic">${f[1]}</span><span class="pp-n">${nb(f[0])}</span><span class="pp-l">${f[2]}</span><span class="pp-s">${f[0] ? pl(cmds(pieces.filter((x) => x.fam === f[0])), "commande") : "pièces à faire"}</span></button>`).join("") + `</div>`;
  h += `<div class="pp-bar"><div class="pp-bar-t"><b>${fam[1]} ${esc(fam[2])} : ${nb(famChoisie)} pièces</b> · ${cmds(L)} commandes · la plus urgente : <b>#${esc(urg.ref)}</b> (${esc(urg.delai)})</div>
   <div class="pp-acts"><button type="button" class="fq-btn pp-go">▶ Je commence les ${esc(fam[2].toLowerCase())}</button><button type="button" class="fq-btn">🖨 Imprimer la liste</button><button type="button" class="fq-btn">⬇ Fichiers à graver (zip)</button></div></div>`;
  h += `<div class="pp-note">« Je commence » passe toutes ces pièces en <b>fabrication</b> d'un coup. Ensuite, cochez chaque pièce quand elle est gravée : quand toutes les pièces d'une commande sont faites, la commande passe toute seule dans « Envois à faire ».</div>`;
  for (const [prod, l] of ordre) {
    const q = l.reduce((s, x) => s + x.qte, 0);
    h += `<div class="pp-grp"><div class="pp-gh"><img src="${esc(l[0].photo)}" alt=""><div><b>${esc(prod)}</b><span>${q} pièce${q > 1 ? "s" : ""} · ${cmds(l)} commande${cmds(l) > 1 ? "s" : ""}</span></div><button type="button" class="pp-mini">Tout cocher</button></div>`;
    for (const x of l) h += `<label class="pp-row"><input type="checkbox"><span class="pp-q">${x.qte}×</span><span class="pp-ref">#${esc(x.ref)}</span><span class="pp-cl">${esc(x.client)}</span><span class="pp-gr">${esc(x.gravure || "voir la fiche")}${x.extras.length ? ` <em>+ ${esc(x.extras.map((e) => e.split(" — ")[0].split(" (")[0]).join(", "))}</em>` : ""}</span>${pill(x)}${st(x)}</label>`;
    h += `</div>`;
  }
  return h;
};
window.__stylePP = `
.pp-fams{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:18px 0 14px}
.pp-fam{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border:1px solid #e6dccb;border-radius:14px;background:#fff;cursor:pointer;text-align:left;font:inherit}
.pp-fam.on{border:2px solid #c9a24b;background:#fffaf0;box-shadow:0 2px 10px rgba(169,137,53,.18)}
.pp-ic{font-size:22px}.pp-n{font:700 26px/1.1 'Playfair Display',Georgia,serif;color:#2b2620}.pp-l{font-weight:600;font-size:14px}.pp-s{font-size:12px;color:#8a7d68}
.pp-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:14px;background:#2b2620;color:#f6efe2;margin-bottom:8px}
.pp-bar-t{font-size:14px;min-width:0}.pp-acts{display:flex;flex-wrap:wrap;gap:8px}.pp-acts .fq-btn{background:#fff!important;color:#2b2620!important;opacity:1!important;border:1px solid #e6dccb!important}.pp-go{background:#c9a24b!important;color:#221a12!important;border-color:#c9a24b!important;font-weight:700}
.pp-note{font-size:13px;color:#6f6352;margin:6px 2px 16px}
.pp-grp{border:1px solid #e6dccb;border-radius:14px;background:#fff;margin-bottom:14px;overflow:hidden}
.pp-gh{display:flex;align-items:center;gap:12px;padding:10px 14px;background:#faf6ee;border-bottom:1px solid #eee4d3}.pp-gh img{width:46px;height:46px;object-fit:cover;border-radius:10px;border:1px solid #e6dccb}
.pp-gh div{display:flex;flex-direction:column;flex:1;min-width:0}.pp-gh span{font-size:12px;color:#8a7d68}.pp-mini{border:1px solid #d9ccb4;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:12px;cursor:pointer}
.pp-row{display:grid;grid-template-columns:22px 34px 92px minmax(110px,150px) minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:9px 14px;border-top:1px solid #f1eadd;font-size:13.5px;cursor:pointer}
.pp-row:first-of-type{border-top:0}.pp-q{font-weight:700}.pp-ref{font-weight:700;color:#a98935}.pp-cl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pp-gr{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#3a332b}.pp-gr em{color:#8a7d68;font-style:normal}
.pp-pill,.pp-st{font-size:12px;font-weight:600;padding:4px 9px;border-radius:999px;white-space:nowrap}.pp-prep{background:#f3ecdd;color:#7a6440}.pp-fab{background:#e6eefb;color:#2b4f8a}
@media (max-width:700px){.pp-row{grid-template-columns:22px 30px 1fr auto;grid-template-areas:"c q r p" "c q n n" "c q g g" "c q s s"}.pp-row input{grid-area:c}.pp-q{grid-area:q}.pp-ref{grid-area:r}.pp-pill{grid-area:p;justify-self:end}.pp-cl{grid-area:n}.pp-gr{grid-area:g;white-space:normal}.pp-st{grid-area:s;justify-self:start}.pp-fams{grid-template-columns:repeat(2,1fr)}}
`;
