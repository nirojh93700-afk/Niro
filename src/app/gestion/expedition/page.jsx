"use client";

// Gestion → Commandes → Expédition → « N° de suivi » (04/12/2026, maquette « Gestion rangée » v2,
// https://claude.ai/artifact/8sgxHsP5fFawNHX6VxG3xN — gérant : « quand j'ai beaucoup de commandes… une page où il y a
// toutes les commandes avec les numéros de commande… où je peux taper les numéros de suivi… et valider comme ça le
// client il reçoit », puis « mets en ligne toute la maquette » ; choix : TOUTES les commandes pas encore expédiées,
// mail « tout de suite » (1 min pour annuler) OU à l'heure choisie).
// « Valider » = exactement le bouton « Expédier… » de la fiche : matériel du colis décompté s'il ne l'est pas encore,
// statut « expédiée » + suivi, mail « colis parti » (shippedEmail) avec le bon lien. « Tout de suite » = mail programmé
// 75 s plus tard (avisExpedition) et envoyé par cette page au bout d'1 min ; « Annuler » pendant ce temps remet tout
// comme avant (statut, mail, matériel). CSS .xr-* (fin de globals.css).
// 09/12/2026 (gérant : « c'est juste les trucs que je sélectionne ») : une case par commande + « Fichier pour Boxtal (N) »
// qui ne prend QUE les commandes cochées (format du fichier Boxtal encore à connaître : la maquette annonce seulement).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { estActive, etatDelai, texteDelaiCourt, modeDe, refDe, hrefFiche } from "@/lib/fileCommandes";
import { nomAffiche } from "@/lib/nomLivraison";
import { lignesProduction, estLigneEnvoi } from "@/lib/piecesCommande";
import { photoCommandee } from "@/lib/detailProduit";
import { numerosSuivi, joindreSuivis, estNumeroLaPoste, estNumeroMondialRelay, estEnvoiMondialRelay, nettoyerNumero } from "@/lib/suiviColis";
import { prochaineHeure } from "@/components/admin/AvisExpeditionProgramme";
import { materielConseille } from "@/components/admin/Conditionnement";

const RANG = { late: 0, today: 1, week: 2, later: 3, done: 4, none: 5 };
const KL = { late: "En retard", today: "Aujourd'hui / demain", week: "Cette semaine", later: "Plus tard", none: "" };
const DELAI_ANNULER = 60000; // « tout de suite » : 1 minute pour annuler
const cle = () => { try { return sessionStorage.getItem("niv-admin-key") || ""; } catch { return ""; } };
const poster = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": cle() }, body: JSON.stringify(body) })
  .then(async (r) => { const d = await r.json().catch(() => ({})); if (!r.ok || d.ok === false) throw new Error(d.error || "Échec"); return d; });

function photoDe(o) {
  for (const it of lignesProduction(o).filter((x) => !estLigneEnvoi(x))) {
    let im = "";
    try { im = photoCommandee(o, it.slug, it.variantTitle).image; } catch { /* ligne de devis */ }
    if (im || it.image) return im || it.image;
  }
  return "";
}

/** Le numéro tapé colle-t-il avec la commande ? { cls: ok | warn | bad, txt }. */
function controleNumero(c, saisies, liste) {
  const nums = numerosSuivi(saisies[c.id] || "");
  if (!nums.length) return { cls: "", txt: "" };
  for (const n of nums) {
    const v = nettoyerNumero(n);
    const dbl = liste.find((y) => y.id !== c.id && numerosSuivi(saisies[y.id] || "").some((m) => nettoyerNumero(m) === v));
    if (dbl) return { cls: "bad", txt: `⚠ Même numéro que la commande #${dbl.ref}` };
  }
  const n = nums[0];
  const mr = estEnvoiMondialRelay(c.o);
  if (estNumeroLaPoste(n)) return mr ? { cls: "warn", txt: "Numéro La Poste, mais la commande est en point relais Mondial Relay : vérifie" } : { cls: "ok", txt: `✓ La Poste${nums.length > 1 ? ` · ${nums.length} colis` : ""} · lien de suivi prêt pour le client` };
  if (estNumeroMondialRelay(n, c.o)) return mr ? { cls: "ok", txt: `✓ Mondial Relay${nums.length > 1 ? ` · ${nums.length} colis` : ""} · lien de suivi prêt pour le client` } : { cls: "warn", txt: "Numéro Mondial Relay, mais la commande n'est pas en point relais Mondial Relay : vérifie" };
  return { cls: "warn", txt: "Numéro pas reconnu : vérifie-le (le client aura le suivi « tous transporteurs »)" };
}

export default function ExpeditionRapide() {
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState("");
  const [vue, setVue] = useState("toutes");
  const [saisies, setSaisies] = useState({});      // id → texte tapé
  const [faits, setFaits] = useState({});          // id → { quand, at, avant, materiel, envoye, erreur }
  const [occupe, setOccupe] = useState({});
  const [quand, setQuand] = useState(() => { try { return localStorage.getItem("niv-xr-quand") || "maintenant"; } catch { return "maintenant"; } });
  const [heure, setHeure] = useState(() => { try { return localStorage.getItem("niv-avis-heure") || "18:00"; } catch { return "18:00"; } });
  const [toast, setToast] = useState("");
  const [coches, setCoches] = useState(() => new Set());   // commandes choisies pour le fichier Boxtal
  const [, tic] = useState(0);
  const minuteurs = useRef({});

  const montrer = (t) => { setToast(t); clearTimeout(montrer.t); montrer.t = setTimeout(() => setToast(""), 4000); };
  useEffect(() => { try { localStorage.setItem("niv-xr-quand", quand); localStorage.setItem("niv-avis-heure", heure); } catch { /* ignore */ } }, [quand, heure]);

  const charger = useCallback(() => {
    if (!cle()) { setErr("Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion."); return; }
    fetch("/api/admin/orders", { headers: { "x-admin-key": cle() }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status === 401 ? "Mot de passe de Gestion demandé : ouvrez d'abord l'accueil de Gestion." : "Commandes illisibles pour le moment."))))
      .then((d) => setOrders(Array.isArray(d?.orders) ? d.orders : []))
      .catch((e) => setErr(e.message || "Commandes illisibles pour le moment."));
  }, []);
  useEffect(() => { charger(); }, [charger]);
  // Compte à rebours « annulable » affiché à la seconde.
  useEffect(() => { const t = setInterval(() => tic((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  // En quittant la page : les mails « tout de suite » encore en attente partiront quand même (le battement du site
  // les envoie dès leur heure, 75 s après « Valider »). On coupe seulement les minuteurs de cette page.
  useEffect(() => () => { Object.values(minuteurs.current).forEach(clearTimeout); }, []);

  const liste = useMemo(() => {
    if (!orders) return [];
    return orders
      .filter((o) => !o.test && !o.rattacheA && (estActive(o) || faits[o.id]))
      .map((o) => {
        const e = etatDelai(o);
        const items = lignesProduction(o).filter((it) => !estLigneEnvoi(it));
        const rp = String(o.relaisPoint || "");
        return {
          id: o.id, o, ref: refDe(o), nom: nomAffiche(o) || "—", k: e.k, delai: texteDelaiCourt(e),
          prod: items.map((it) => `${Number(it.quantity) > 1 ? it.quantity + "× " : ""}${String(it.name || "").split(" — ")[0].split(",")[0].slice(0, 60)}`),
          img: photoDe(o), mode: modeDe(o), mr: estEnvoiMondialRelay(o),
          relais: rp ? rp.split(" — ").slice(1, 2).join("") : "", relaisNum: (rp.match(/n°\s*([0-9A-Z]+)/i) || [])[1] || "",
          cp: o.shippingAddress?.postal_code || "", ville: o.shippingAddress?.city || "", pays: o.shippingAddress?.country || "FR",
          prete: (o.controles || []).includes("gravee"), email: Boolean(o.customerEmail),
        };
      })
      .sort((a, b) => (b.prete - a.prete) || (RANG[a.k] ?? 9) - (RANG[b.k] ?? 9) || Date.parse(a.o.createdAt || 0) - Date.parse(b.o.createdAt || 0));
  }, [orders, faits]);
  const visibles = vue === "pretes" ? liste.filter((c) => c.prete || faits[c.id]) : liste;
  const aColis = (c) => c.mode.k !== "retrait";
  const pret = (c) => aColis(c) && !faits[c.id] && numerosSuivi(saisies[c.id] || "").length && controleNumero(c, saisies, liste).cls !== "bad";
  const nPrets = visibles.filter(pret).length;
  const nFaits = Object.keys(faits).length;
  const cochables = visibles.filter(aColis);
  const nCoches = cochables.filter((c) => coches.has(c.id)).length;
  const toutesCochees = cochables.length > 0 && nCoches === cochables.length;
  const cocher = (id) => setCoches((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toutCocher = () => setCoches(toutesCochees ? new Set() : new Set(cochables.map((c) => c.id)));
  // Fichier d'import Boxtal (modèle docs/boxtal/modele-import-envois.csv), seulement les commandes cochées.
  async function fichierBoxtal() {
    const l = cochables.filter((c) => coches.has(c.id));
    if (!l.length) return;
    try {
      const d = await poster("/api/admin/boxtal-fichier", { ids: l.map((c) => c.id) });
      const blob = new Blob([d.csv], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = d.nom || "boxtal.csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      montrer(`Fichier pour Boxtal téléchargé (${d.n} commande${d.n > 1 ? "s" : ""})${d.avertissements?.length ? " — ⚠️ " + d.avertissements.join(" · ") : " : à déposer dans Boxtal → Envoi en masse par import de fichier"}`);
    } catch (e) {
      montrer(`Fichier pour Boxtal impossible : ${e.message}`);
    }
  }

  async function valider(c, silencieux) {
    if (!pret(c) || occupe[c.id]) return false;
    const tracking = joindreSuivis(numerosSuivi(saisies[c.id]));
    setOccupe((x) => ({ ...x, [c.id]: true }));
    let materiel = false;
    try {
      // Matériel du colis : comme « Expédier… », seulement s'il n'est pas déjà validé pour cette commande.
      try {
        const d = await fetch(`/api/admin/materiel?orderId=${encodeURIComponent(c.id)}`, { headers: { "x-admin-key": cle() } }).then((r) => (r.ok ? r.json() : null));
        if (d && !d.usage) {
          const items = (d.items || []).filter((i) => !i.archive);
          const ids = materielConseille(c.o, items);
          const lignes = items.filter((i) => ids.has(i.id) && !(typeof i.stock === "number" && i.stock <= 0));
          if (lignes.length) {
            await poster("/api/admin/materiel", { action: "valider", orderId: c.id, lines: Object.fromEntries(lignes.map((l) => [l.id, 1])), etiquette: Number(d.estimation?.etiquette) || 0 });
            materiel = true;
          }
        }
      } catch { /* l'expédition passe quand même : le matériel se valide ensuite dans « Conditionnement » */ }
      const prevenir = c.email;
      const at = quand === "maintenant" ? Date.now() + DELAI_ANNULER + 15000 : prochaineHeure(heure);
      const d = await poster("/api/admin/orders", { id: c.id, status: "expediee", tracking, notifyCustomer: prevenir, ...(prevenir ? { notifyAt: at } : {}) });
      const fait = { avant: c.o.status || "a_preparer", materiel, tracking, mail: prevenir ? (quand === "maintenant" ? "bientot" : "heure") : "aucun", at: d.avisProgramme || at, depuis: Date.now() };
      setFaits((f) => ({ ...f, [c.id]: fait }));
      if (prevenir && quand === "maintenant") {
        minuteurs.current[c.id] = setTimeout(async () => {
          try { await poster("/api/admin/orders", { id: c.id, action: "avisExpedition", quoi: "maintenant" }); setFaits((f) => (f[c.id] ? { ...f, [c.id]: { ...f[c.id], mail: "parti" } } : f)); }
          catch (e) { setFaits((f) => (f[c.id] ? { ...f, [c.id]: { ...f[c.id], mail: "erreur", erreur: e.message } } : f)); }
        }, DELAI_ANNULER);
      }
      if (!silencieux) montrer(`#${c.ref} expédiée${prevenir ? (quand === "maintenant" ? " · mail « colis parti » dans 1 min (Annuler possible)" : ` · mail « colis parti » à ${heure.replace(":", " h ")}`) : " · pas d'e-mail sur cette commande"}`);
      return true;
    } catch (e) {
      if (materiel) poster("/api/admin/materiel", { action: "annuler", orderId: c.id }).catch(() => {});
      montrer(`#${c.ref} : ${e.message}`);
      return false;
    } finally { setOccupe((x) => ({ ...x, [c.id]: false })); }
  }

  async function annuler(c) {
    const f = faits[c.id];
    if (!f || occupe[c.id]) return;
    if (f.mail === "parti") { montrer(`#${c.ref} : le mail est déjà parti, on ne peut plus annuler ici (ouvre la fiche de la commande).`); return; }
    setOccupe((x) => ({ ...x, [c.id]: true }));
    clearTimeout(minuteurs.current[c.id]);
    try {
      if (f.mail === "bientot" || f.mail === "heure") await poster("/api/admin/orders", { id: c.id, action: "avisExpedition", quoi: "annuler" }).catch(() => {});
      await poster("/api/admin/orders", { id: c.id, status: f.avant });
      if (f.materiel) await poster("/api/admin/materiel", { action: "annuler", orderId: c.id }).catch(() => {});
      setFaits((x) => { const n = { ...x }; delete n[c.id]; return n; });
      setOrders((os) => os.map((o) => (o.id === c.id ? { ...o, status: f.avant } : o)));
      montrer(`Annulé : #${c.ref} reste « à expédier », aucun mail ne part.`);
    } catch (e) { montrer(`#${c.ref} : ${e.message}`); }
    finally { setOccupe((x) => ({ ...x, [c.id]: false })); }
  }

  async function toutValider() {
    const l = visibles.filter(pret);
    let k = 0;
    for (const c of l) if (await valider(c, true)) k++;
    montrer(`${k} commande${k > 1 ? "s expédiées" : " expédiée"}${quand === "maintenant" ? " · mails « colis parti » dans 1 min (Annuler possible)" : ` · mails « colis parti » à ${heure.replace(":", " h ")}`}`);
  }

  function entree(e, c) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const champs = [...document.querySelectorAll(".xr-num input:not([readonly])")];
    const i = champs.indexOf(e.target);
    if (champs[i + 1]) champs[i + 1].focus();
  }

  const etatMail = (f) => {
    if (f.mail === "aucun") return "✓ Expédiée · pas d'e-mail sur cette commande";
    if (f.mail === "parti") return "✓ Expédiée · mail « colis parti » envoyé";
    if (f.mail === "erreur") return `Expédiée · le mail n'est pas parti (${f.erreur || "erreur"}) : il repartira tout seul, sinon ouvre la fiche`;
    if (f.mail === "heure") return `✓ Expédiée · mail « colis parti » programmé à ${new Date(f.at).toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit" })}`;
    const reste = Math.max(0, Math.ceil((f.depuis + DELAI_ANNULER - Date.now()) / 1000));
    return `✓ Expédiée · mail « colis parti » dans ${reste} s (tu peux encore annuler)`;
  };

  if (err) return <div className="xr"><p className="xr-err">{err}</p></div>;
  if (!orders) return <div className="xr"><p className="xr-sub">Chargement des commandes…</p></div>;
  const n1 = liste.filter((c) => c.prete).length;
  return (
    <div className="xr">
      <h1>Expédition · numéros de suivi</h1>
      <p className="xr-sub">Toutes les commandes pas encore expédiées sur une seule page : tape (ou scanne) le numéro de suivi, puis « Valider ». La commande passe en « expédiée » et le client reçoit le mail « colis parti » avec son lien de suivi. Entrée = case suivante. Plusieurs colis : sépare les numéros par une virgule.</p>
      <div className="xr-chips">
        <button type="button" className={vue === "toutes" ? "on" : ""} onClick={() => setVue("toutes")}>Toutes pas encore expédiées <i>{liste.filter((c) => !faits[c.id]).length}</i></button>
        <button type="button" className={vue === "pretes" ? "on" : ""} onClick={() => setVue("pretes")}>Gravées, prêtes à partir <i>{n1}</i></button>
        <button type="button" className="xr-tout" onClick={toutCocher}>{toutesCochees ? "☐ Tout décocher" : `☑ Tout cocher (${cochables.length})`}</button>
      </div>
      <div className="xr-card">
        <div className="xr-head"><label className="xr-chk" title="Tout cocher / tout décocher"><input type="checkbox" checked={toutesCochees} onChange={toutCocher} aria-label="Tout cocher" /></label><span /><span>Commande</span><span>Livraison</span><span>N° de suivi</span><span /></div>
        {visibles.length ? visibles.map((c) => {
          const f = faits[c.id];
          const e = f ? { cls: "ok", txt: etatMail(f) } : controleNumero(c, saisies, liste);
          return (
            <div key={c.id} className={`xr-l${f ? " fait" : ""}${coches.has(c.id) ? " coche" : ""}`}>
              {aColis(c) ? <label className="xr-chk" title={`Choisir la commande #${c.ref}`}><input type="checkbox" checked={coches.has(c.id)} onChange={() => cocher(c.id)} aria-label={`Choisir la commande #${c.ref}`} /></label> : <span className="xr-chk" />}
              {c.img ? <img src={c.img} alt="" loading="lazy" /> : <span className="xr-ph" />}
              <div className="xr-who">
                <Link href={hrefFiche(c.o)}><b>#{c.ref} · {c.nom}</b></Link>
                <small title={c.prod.join(" + ")}>{c.prod.slice(0, 2).join(" + ")}{c.prod.length > 2 ? ` + ${c.prod.length - 2}` : ""}</small>
                <div className="xr-pills">
                  {c.prete ? <span className="xr-pill ok">✓ Gravée, prête</span> : <span className="xr-pill low">Pas encore gravée</span>}
                  {KL[c.k] ? <span className={`xr-pill ${c.k}`} title={c.delai}>{KL[c.k]}</span> : null}
                </div>
              </div>
              <div className="xr-liv">
                {c.mode.k === "relais" ? (
                  <>
                    <b>{c.mr ? "Mondial Relay" : "Point relais"}</b>{c.relais}
                    {c.relaisNum ? <div className="xr-relais">n° {c.relaisNum} <button type="button" onClick={() => { try { navigator.clipboard.writeText(c.relaisNum).catch(() => {}); } catch { /* ignore */ } montrer(`N° de point relais ${c.relaisNum} copié : colle-le dans Boxtal`); }}>copier</button></div> : null}
                  </>
                ) : <><b>{c.mode.lib}</b>{c.cp} {c.ville}{c.pays && c.pays !== "FR" ? ` · ${c.pays}` : ""}</>}
              </div>
              <div className="xr-num">
                {aColis(c) ? (
                  <>
                    <input value={f ? f.tracking : (saisies[c.id] || "")} readOnly={Boolean(f)} className={e.cls} placeholder="N° de suivi" autoComplete="off" spellCheck={false}
                      onChange={(ev) => setSaisies((s) => ({ ...s, [c.id]: ev.target.value }))} onKeyDown={(ev) => entree(ev, c)} aria-label={`Numéro de suivi de la commande ${c.ref}`} />
                    <small className={e.cls}>{e.txt}</small>
                  </>
                ) : <small>Retrait à l'atelier : pas de colis (« Remise en main propre » dans la fiche).</small>}
              </div>
              <div className="xr-val">
                {f ? (f.mail === "parti" || f.mail === "aucun" ? <span className="xr-pill ok">Fait</span> : <button type="button" className="xr-btn" disabled={occupe[c.id]} onClick={() => annuler(c)}>Annuler</button>)
                  : aColis(c) ? <button type="button" className="xr-btn pri" disabled={!pret(c) || occupe[c.id]} onClick={() => valider(c)}>{occupe[c.id] ? "…" : "Valider"}</button> : null}
              </div>
            </div>
          );
        }) : <p className="xr-sub" style={{ margin: 0 }}>Aucune commande à expédier.</p>}
      </div>
      <div className={`xr-bar${nPrets || nCoches ? " on" : ""}${nCoches && !nPrets ? " seul" : ""}`}>
        {nCoches ? (
          <div className="xr-boxtal">
            <span><b>{nCoches}</b> cochée{nCoches > 1 ? "s" : ""}</span>
            <button type="button" className="xr-btn gold" onClick={fichierBoxtal}>📄 Fichier pour Boxtal ({nCoches})</button>
            <button type="button" className="xr-btn ghost" onClick={() => setCoches(new Set())}>Tout désélectionner</button>
          </div>
        ) : null}
        <div><b>{nPrets}</b> numéro{nPrets > 1 ? "s" : ""} prêt{nPrets > 1 ? "s" : ""} à valider{nFaits ? <> · <b>{nFaits}</b> expédiée{nFaits > 1 ? "s" : ""} ici</> : null}</div>
        <label><span className="xr-bar-l">Mail au client</span>
          <select value={quand} onChange={(e) => setQuand(e.target.value)}>
            <option value="maintenant">tout de suite (1 min pour annuler)</option>
            <option value="heure">à l'heure choisie</option>
          </select>
          {quand === "heure" ? <input type="time" value={heure} onChange={(e) => setHeure(e.target.value || "18:00")} /> : null}
        </label>
        <button type="button" className="xr-btn gold" disabled={!nPrets} onClick={toutValider}>Tout valider ({nPrets})</button>
      </div>
      {toast ? <div className="xr-toast" role="status">{toast}</div> : null}
    </div>
  );
}
