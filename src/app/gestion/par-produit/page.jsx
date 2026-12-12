"use client";

// =============================================================================
// GESTION › COMMANDES › « PAR PRODUIT » — /gestion/par-produit (03/12/2026)
// Maquette validée https://claude.ai/artifact/QQyPMneYseFNY2Cn1GLiww (gérant : « trier par
// produit… quand je commence les verres pour faire tous les verres… » puis « je t'ai dit d'appliquer »).
// Une famille → toutes ses pièces à faire, regroupées par produit, de la plus urgente à la moins urgente.
// 09/12/2026 : « Je commence » (qui passait TOUTE la famille en fabrication) est retiré. Case « Choisir » par commande +
// bandeau du bas : « Mettre en préparation » (en fabrication, sans e-mail), étiquettes d'adresse (?ids=), tout désélectionner,
// sur les SEULES commandes cochées. « Tout cocher » ne fait que cocher.
// Case cochée = pièce faite (piecesFaites, annotate) ; toutes les pièces d'une commande faites →
// la case « Gravée » de sa fiche est cochée. Zip = le même dossier que l'Atelier, pour ces commandes.
// Calcul : src/lib/parProduit.js. CSS .pp-* (fin de globals.css).
// =============================================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import DossierGravureJour from "@/components/admin/DossierGravureJour";
import { sideConfig, sidesOf } from "@/lib/atelierCotes";
import { FAMILLES, piecesAFaire, groupesFamille, nbPieces, nbCommandes } from "@/lib/parProduit";
import { hrefFiche } from "@/lib/fileCommandes";

const STORE = "niv-par-produit";
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PILL = { late: ["#fde8e6", "#a3261b"], today: ["#fff1d6", "#8a5a00"], week: ["#fff7e6", "#7a5a10"] };
const NOM_FAM = { verres: "des verres", bijoux: "des bijoux", cristal: "du cristal", papeterie: "de la papeterie", gobelets: "un gobelet", autres: "du bois / cadeau" };
const extrasCourts = (x) => x.extras.map((e) => e.split(" — ")[0].split(" (")[0]).join(", ");

export default function ParProduitPage() {
  const [key, setKey] = useState("");
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState("");
  const [fam, setFam] = useState(null);
  const [confirmer, setConfirmer] = useState(false);
  // Sélection des commandes (09/12/2026, gérant : « je sélectionne… c'est juste les trucs que je sélectionne… c'est à moi
  // de sélectionner ») : plus rien ne part « pour toute la famille ». Les actions du bandeau du bas ne touchent QUE les cochées.
  const [sel, setSel] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  const charger = useCallback(async (k) => {
    try {
      const r = await fetch("/api/admin/orders", { headers: { "x-admin-key": k }, cache: "no-store" });
      if (!r.ok) throw new Error(r.status === 401 ? "Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion." : "Commandes illisibles pour le moment.");
      const d = await r.json();
      setOrders((Array.isArray(d?.orders) ? d.orders : []).filter((o) => !o.test));
    } catch (e) { setErr(e.message || "Commandes illisibles pour le moment."); }
  }, []);

  useEffect(() => {
    let k = "";
    try { k = sessionStorage.getItem("niv-admin-key") || ""; } catch { /* navigation privée */ }
    if (!k) { setErr("Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion."); return; }
    setKey(k); charger(k);
    try { const s = JSON.parse(localStorage.getItem(STORE) || "{}"); if (typeof s.fam === "string") setFam(s.fam); } catch { /* ignore */ }
  }, [charger]);

  // Retour depuis une fiche : on revient au même endroit de la liste (position gardée au clic sur la référence).
  useEffect(() => {
    if (!orders) return;
    let y = 0; try { y = Number(sessionStorage.getItem(STORE + "-y")) || 0; sessionStorage.removeItem(STORE + "-y"); } catch { /* ignore */ }
    if (y > 0) requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)));
  }, [orders]);
  const montrer = (t) => { setToast(t); setTimeout(() => setToast(""), 3000); };
  const pieces = useMemo(() => piecesAFaire(orders || []), [orders]);
  const nbFam = (f) => nbPieces(pieces.filter((x) => !f || x.fam === f));
  const presentes = FAMILLES.filter((f) => nbFam(f[0]));
  // Famille choisie : la dernière utilisée si elle a des pièces, sinon la première qui en a.
  const famC = fam !== null && (fam === "" || presentes.some((f) => f[0] === fam)) ? fam : (presentes[0] ? presentes[0][0] : "");
  const choisir = (f) => { setFam(f); setConfirmer(false); setSel(new Set()); try { localStorage.setItem(STORE, JSON.stringify({ fam: f })); } catch { /* ignore */ } };
  const { liste: L, groupes } = useMemo(() => groupesFamille(pieces, famC), [pieces, famC]);
  const infoFam = famC ? FAMILLES.find((f) => f[0] === famC) : ["", "📦", "Tout"];
  const urg = L.find((x) => !x.fait) || L[0];
  const ordersFam = useMemo(() => { const ids = new Set(L.map((x) => x.id)); return (orders || []).filter((o) => ids.has(o.id)); }, [L, orders]);
  const selList = (orders || []).filter((o) => sel.has(o.id));
  const aCommencer = selList.filter((o) => !o.status || o.status === "a_preparer");
  const enFab = selList.filter((o) => o.status === "en_gravure");
  const piecesDe = (id) => pieces.filter((x) => x.id === id).map((x) => x.ligne);
  const nonGravees = selList.filter((o) => piecesDe(o.id).some((l) => !(o.piecesFaites || []).includes(l)));
  const gravees = selList.filter((o) => piecesDe(o.id).some((l) => (o.piecesFaites || []).includes(l)));
  const toutesCochees = ordersFam.length > 0 && ordersFam.every((o) => sel.has(o.id));
  const basculer = (id) => { setConfirmer(false); setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; }); };
  // « Tout cocher » ne fait QUE cocher : rien n'est lancé.
  const toutCocherCommandes = () => { setConfirmer(false); setSel(toutesCochees ? new Set() : new Set(ordersFam.map((o) => o.id))); };
  const etiquettesHref = `/gestion/etiquettes?ids=${selList.map((o) => encodeURIComponent(o.id)).join(",")}`;

  // Plusieurs choix sur les commandes cochées (12/12/2026, gérant : « quand je coche, il faut que j'aie plusieurs choix »).
  // Aucun e-mail ne part d'ici : l'expédition (numéro de suivi, mail au client) reste dans l'onglet Expédition.
  async function changerStatut(liste, statut, libelle) {
    setBusy(true); let ok = 0;
    for (const o of liste) {
      try {
        const r = await fetch("/api/admin/orders", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ id: o.id, status: statut }) });
        if (r.ok) { ok += 1; setOrders((os) => os.map((x) => (x.id === o.id ? { ...x, status: statut } : x))); }
      } catch { /* on continue avec les autres */ }
    }
    setBusy(false); setConfirmer(false); setSel(new Set());
    montrer(ok === liste.length ? `${pl(ok, "commande")} ${libelle}` : `${ok} sur ${liste.length} commandes ${libelle} (réessayez pour les autres)`);
  }
  async function marquerCommandes(liste, fait) {
    setBusy(true);
    for (const o of liste) await marquer(o.id, piecesDe(o.id), fait);
    setBusy(false); setConfirmer(false); setSel(new Set());
    montrer(`${pl(liste.length, "commande")} ${fait ? "marquée(s) « Gravée »" : "remise(s) à graver"}`);
  }
  const ACTIONS = {
    fabrication: { liste: aCommencer, oui: (n) => `✓ Oui, ${pl(n, "commande")} en fabrication`, faire: () => changerStatut(aCommencer, "en_gravure", "en fabrication") },
    preparer: { liste: enFab, oui: (n) => `✓ Oui, remettre ${pl(n, "commande")} « À préparer »`, faire: () => changerStatut(enFab, "a_preparer", "remise(s) « À préparer »") },
    gravee: { liste: nonGravees, oui: (n) => `✓ Oui, ${pl(n, "commande")} gravée(s)`, faire: () => marquerCommandes(nonGravees, true) },
    agraver: { liste: gravees, oui: (n) => `✓ Oui, remettre ${pl(n, "commande")} à graver`, faire: () => marquerCommandes(gravees, false) },
  };
  const action = confirmer ? ACTIONS[confirmer] : null;

  // Cocher / décocher des pièces d'une même commande, puis enregistrer (et la case « Gravée » de la fiche).
  async function marquer(id, lignes, fait) {
    const o = (orders || []).find((x) => x.id === id); if (!o) return;
    const faites = new Set(o.piecesFaites || []);
    for (const l of lignes) (fait ? faites.add(l) : faites.delete(l));
    const toutes = pieces.filter((x) => x.id === id).map((x) => x.ligne);
    const finie = toutes.length > 0 && toutes.every((l) => faites.has(l));
    const ctrl = new Set(o.controles || []);
    if (finie) ctrl.add("gravee"); else if (!fait) ctrl.delete("gravee");
    const patch = { piecesFaites: [...faites].sort((a, b) => a - b), controles: [...ctrl] };
    setOrders((os) => os.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    try {
      const r = await fetch("/api/admin/orders", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ id, action: "annotate", ...patch }) });
      if (!r.ok) throw new Error();
      if (finie && fait) montrer(`#${o.ref || id} : toutes les pièces sont faites, la commande est marquée « Gravée »`);
    } catch {
      setOrders((os) => os.map((x) => (x.id === id ? { ...x, piecesFaites: o.piecesFaites, controles: o.controles } : x)));
      montrer("Échec de l'enregistrement : réessayez");
    }
  }
  function toutCocher(l) {
    const tous = l.every((x) => x.fait);
    const parCmd = {}; for (const x of l) (parCmd[x.id] = parCmd[x.id] || []).push(x.ligne);
    for (const [id, lignes] of Object.entries(parCmd)) marquer(id, lignes, !tous);
  }

  function imprimer() {
    const w = window.open("", "_blank");
    if (!w) { montrer("Fenêtre bloquée : autorisez les fenêtres pour imprimer"); return; }
    const corps = groupes.map(([prod, l]) => `<h2>${esc(prod)} — ${pl(nbPieces(l), "pièce")}</h2><table>${l.map((x) =>
      `<tr><td class="c">☐</td><td><b>${x.qte}×</b></td><td><b>#${esc(x.ref)}</b></td><td>${esc(x.client)}</td><td>${x.variante ? `<b>[${esc(x.variante)}]</b> ` : ""}${esc(x.gravure || "voir la fiche")}${x.extras.length ? ` <i>+ ${esc(extrasCourts(x))}</i>` : ""}${x.nbDansCommande > 1 ? `<br><b>${(x.autresFamilles || []).length ? "⚠️ COMMANDE MIXTE — aussi : " : `📦 ${x.nbDansCommande} produits dans la commande — part avec : `}${esc(((x.autresFamilles || []).length ? x.autresPieces : x.avecAussi).join(" · "))}</b>` : ""}</td><td>${esc((x.envoi?.t || "").replace(/^\S+\s/, ""))}</td><td>${esc(x.delai)}</td></tr>`).join("")}</table>`).join("");
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Par produit — ${esc(infoFam[2])}</title><style>body{font:13px/1.35 system-ui,sans-serif;margin:18px;color:#222}h1{font:700 20px Georgia,serif;margin:0 0 4px}h2{font:700 15px Georgia,serif;margin:16px 0 6px;border-bottom:1px solid #ccc}table{width:100%;border-collapse:collapse}td{padding:4px 6px;border-bottom:1px solid #eee;vertical-align:top}td.c{width:16px;font-size:16px}i{color:#666;font-style:normal}</style></head><body><h1>${esc(infoFam[2])} : ${pl(nbPieces(L), "pièce")} · ${pl(nbCommandes(L), "commande")}</h1>${corps}<script>window.onload=function(){window.print()}<\/script></body></html>`);
    w.document.close();
  }

  if (err) return <div className="fq"><div className="fq-head"><div><h1>Par produit</h1></div></div><div className="notice" style={{ marginTop: 12 }}>{err}</div></div>;
  if (!orders) return <div className="fq"><div className="fq-head"><div><h1>Par produit</h1><div className="sub">Chargement des commandes…</div></div></div></div>;

  return (
    <div className="fq">
      <div className="fq-head"><div><h1>Par produit</h1><div className="sub">Choisissez une famille : toutes les pièces à faire s&apos;affichent ensemble, regroupées par produit, de la plus urgente à la moins urgente. Vous faites tous les verres d&apos;un coup, puis tous les bijoux.</div></div></div>

      <div className="pp-fams">
        {[["", "📦", "Tout"], ...presentes].map((f) => (
          <button key={f[0] || "tout"} type="button" className={`pp-fam${f[0] === famC ? " on" : ""}`} onClick={() => choisir(f[0])}>
            <span className="pp-ic">{f[1]}</span><span className="pp-n">{nbFam(f[0])}</span><span className="pp-l">{f[2]}</span>
            <span className="pp-s">{f[0] ? pl(nbCommandes(pieces.filter((x) => x.fam === f[0])), "commande") : "pièces à faire"}</span>
          </button>
        ))}
      </div>

      {L.length ? (
        <>
          <div className="pp-bar">
            <div className="pp-bar-t"><b>{infoFam[1]} {infoFam[2]} : {pl(nbPieces(L), "pièce")}</b> · {pl(nbCommandes(L), "commande")}{urg ? <> · la plus urgente : <b>#{urg.ref}</b>{urg.delai ? ` (${urg.delai})` : ""}</> : null}</div>
            <div className="pp-acts">
              <button type="button" className="fq-btn pp-go" onClick={toutCocherCommandes}>{toutesCochees ? "☐ Tout décocher" : `☑ Tout cocher (${pl(ordersFam.length, "commande")})`}</button>
              <button type="button" className="fq-btn" onClick={imprimer}>🖨 Imprimer la liste</button>
              <DossierGravureJour orders={ordersFam} sideConfig={sideConfig} sidesOf={sidesOf} adminKey={key} label="⬇ Fichiers à graver (zip)" className="fq-btn" nomZip={`gravure-${famC || "tout"}`} />
            </div>
          </div>
          <div className="pp-note"><b>Choisir</b> (à droite de chaque ligne) : cochez les commandes sur lesquelles vous voulez agir, puis choisissez dans le bandeau du bas : en fabrication, marquer gravées, remettre « À préparer », remettre à graver, étiquettes d&apos;adresse, expédition. Rien ne part sur une commande que vous n&apos;avez pas choisie. La case de gauche, elle, sert à dire qu&apos;une pièce est <b>gravée</b> : quand toutes les pièces d&apos;une commande sont faites, la commande est marquée <b>« Gravée »</b> dans sa fiche.</div>

          {groupes.map(([prod, l]) => {
            const q = nbPieces(l); const nc = nbCommandes(l);
            return (
              <div className="pp-grp" key={prod}>
                <div className="pp-gh">
                  {l[0].photo ? <img src={l[0].photo} alt="" /> : <span className="pp-noimg" />}
                  <div><b>{prod}</b><span>{pl(q, "pièce")} · {pl(nc, "commande")}</span></div>
                  <button type="button" className="pp-mini" onClick={() => toutCocher(l)}>{l.every((x) => x.fait) ? "Tout démarquer" : "✓ Tout marquer gravé"}</button>
                </div>
                {l.map((x) => {
                  const c = PILL[x.k] || ["#eef5ec", "#2f6b2c"];
                  return (
                    // 05/12/2026 (gérant : « je rentre dans un produit, ça se coche automatiquement… j'ai même pas commencé ») :
                    // la ligne n'est PLUS une étiquette de la case. Seule la case (zone de 40 px autour) coche la pièce.
                    <div className={`pp-row${x.fait ? " fait" : ""}${sel.has(x.id) ? " sel" : ""}`} key={`${x.id}-${x.ligne}`}>
                      <label className="pp-chk" title="Cocher quand la pièce est gravée"><input type="checkbox" checked={x.fait} aria-label={`Pièce #${x.ref} gravée`} onChange={(e) => marquer(x.id, [x.ligne], e.target.checked)} /></label>
                      <span className="pp-q">{x.qte}×</span>
                      <Link className="pp-ref" href={`${hrefFiche({ id: x.id, ref: x.ref })}?depuis=par-produit`} onClick={(e) => { e.stopPropagation(); try { sessionStorage.setItem(STORE + "-y", String(window.scrollY || document.scrollingElement?.scrollTop || 0)); } catch { /* ignore */ } }}>#{x.ref}</Link>
                      <span className="pp-cl"><span className="pp-cln">{x.client}</span><span className={`pp-env pp-env-${x.envoi?.k || "inconnu"}`} title={x.envoi?.detail || ""}>{x.envoi?.t || "❓ Livraison non indiquée"}</span></span>
                      <span className="pp-gr">{x.variante ? <b className="pp-var">{x.variante}</b> : null}{x.gravure || (x.extras.length ? "" : "voir la fiche")}{x.extras.length ? <> <em>+ {extrasCourts(x)}</em></> : null}
                        {x.nbDansCommande > 1 && (x.autresFamilles || []).length ? <span className="pp-multi pp-mixte">⚠️ Commande MIXTE : il y a aussi {x.autresFamilles.map((f) => NOM_FAM[f] || f).join(" + ")} — {x.autresPieces.join(" · ")}. Ne pas expédier sans.</span>
                          : x.nbDansCommande > 1 ? <span className="pp-multi" title={x.avecAussi.join(" · ")}>📦 Commande à {x.nbDansCommande} produits ({x.rangDansCommande}/{x.nbDansCommande}) — part avec : {x.avecAussi.join(" · ")}</span> : null}</span>
                      <span className="pp-pill" style={{ background: c[0], color: c[1] }}>⏱ {x.delai || "—"}</span>
                      {x.statut === "en_gravure" ? <span className="pp-st pp-fab">En fabrication</span> : <span className="pp-st pp-prep">À préparer</span>}
                      <label className={`pp-sel${sel.has(x.id) ? " on" : ""}`} title={`Choisir la commande #${x.ref} (toutes ses lignes)`}><input type="checkbox" checked={sel.has(x.id)} onChange={() => basculer(x.id)} aria-label={`Choisir la commande #${x.ref}`} />{sel.has(x.id) ? "Choisie" : "Choisir"}</label>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </>
      ) : <div className="fq-empty" style={{ marginTop: 14 }}>Rien à faire ici : tout est traité ✓</div>}
      {sel.size ? (
        <div className="pp-selbar" role="region" aria-label="Actions sur les commandes choisies">
          <span className="pp-selbar-n"><b>{sel.size}</b> commande{sel.size > 1 ? "s" : ""} sélectionnée{sel.size > 1 ? "s" : ""}<small>{selList.map((o) => `#${o.ref || o.id}`).join(" · ")}{aCommencer.length < sel.size ? ` — dont ${sel.size - aCommencer.length} déjà en fabrication` : ""}</small></span>
          {action ? (
            <>
              <button type="button" className="fq-btn pp-go" disabled={busy} onClick={action.faire}>{busy ? "En cours…" : action.oui(action.liste.length)}</button>
              <button type="button" className="fq-btn" onClick={() => setConfirmer(false)}>Annuler</button>
            </>
          ) : (
            <>
              <button type="button" className="fq-btn pp-go" disabled={!aCommencer.length} title={aCommencer.length ? "" : "Déjà en fabrication"} onClick={() => setConfirmer("fabrication")}>▶ En fabrication{aCommencer.length && aCommencer.length < sel.size ? ` (${aCommencer.length})` : ""}</button>
              <button type="button" className="fq-btn" disabled={!nonGravees.length} title={nonGravees.length ? "" : "Déjà gravées"} onClick={() => setConfirmer("gravee")}>✓ Marquer gravées{nonGravees.length && nonGravees.length < sel.size ? ` (${nonGravees.length})` : ""}</button>
              <button type="button" className="fq-btn" disabled={!enFab.length} title={enFab.length ? "" : "Aucune n'est en fabrication"} onClick={() => setConfirmer("preparer")}>↩ Remettre « À préparer »{enFab.length && enFab.length < sel.size ? ` (${enFab.length})` : ""}</button>
              <button type="button" className="fq-btn" disabled={!gravees.length} title={gravees.length ? "" : "Aucune pièce gravée"} onClick={() => setConfirmer("agraver")}>↺ Remettre à graver{gravees.length && gravees.length < sel.size ? ` (${gravees.length})` : ""}</button>
              <Link className="fq-btn" href={etiquettesHref}>🏷 Étiquettes d&apos;adresse</Link>
              <Link className="fq-btn" href="/gestion/expedition">🚚 Aller à l&apos;expédition</Link>
              <button type="button" className="fq-btn" onClick={() => { setSel(new Set()); setConfirmer(false); }}>✕ Tout désélectionner</button>
            </>
          )}
        </div>
      ) : null}
      {toast ? <div className="pp-toast" role="status">{toast}</div> : null}
    </div>
  );
}
