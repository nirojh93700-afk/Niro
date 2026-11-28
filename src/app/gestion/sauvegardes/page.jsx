"use client";
// =============================================================================
// GESTION → RÉGLAGES → SAUVEGARDES (28/11/2026, gérant : « est-ce que c'est possible qu'un jour tout soit
// effacé… il y a un secours ? » → « fais les deux, est-ce que c'est possible de sauvegarder aussi sur mon Mac »).
// Une copie complète chaque nuit dans Firebase Storage (30 gardées), téléchargeable ici ; le Mac la récupère
// tout seul chaque soir (script public/outils/sauvegarde-mac.sh). Réservé au gérant.
// =============================================================================
import { useEffect, useState } from "react";
import PageHead from "@/components/admin/PageHead";

const key = () => (typeof window !== "undefined" ? sessionStorage.getItem("niv-admin-key") || "" : "");
const COMMANDE_MAC = "curl -fsSL https://nivcreation.fr/outils/sauvegarde-mac.sh | bash";

const taille = (o) => (o >= 1048576 ? (o / 1048576).toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.round(o / 1024)) + " Ko");
const jourFr = (j) => {
  try { return new Date(j + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); } catch { return j; }
};

export default function SauvegardesPage() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [copie, setCopie] = useState(false);

  const charger = async () => {
    setErr("");
    try {
      const r = await fetch("/api/admin/sauvegarde", { headers: { "x-admin-key": key() }, cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || "Lecture impossible.");
      setD(j);
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { charger(); }, []);

  const maintenant = async () => {
    setEnCours(true); setErr("");
    try {
      const r = await fetch("/api/admin/sauvegarde", { method: "POST", headers: { "x-admin-key": key(), "content-type": "application/json" }, body: JSON.stringify({ action: "maintenant" }) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || "Sauvegarde impossible.");
      await charger();
    } catch (e) { setErr(e.message); }
    setEnCours(false);
  };

  const telecharger = async (fichier) => {
    setErr("");
    try {
      const r = await fetch("/api/admin/sauvegarde?fichier=" + encodeURIComponent(fichier), { headers: { "x-admin-key": key() } });
      if (!r.ok) throw new Error("Téléchargement impossible.");
      const b = await r.blob();
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u; a.download = "niv-creation-sauvegarde-" + fichier;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000);
    } catch (e) { setErr(e.message); }
  };

  const copier = async () => {
    try { await navigator.clipboard.writeText(COMMANDE_MAC); setCopie(true); setTimeout(() => setCopie(false), 2500); } catch { /* sélection manuelle */ }
  };

  const liste = d?.liste || [];
  const derniere = liste[0];
  const note = d?.derniere;
  const nb = derniere?.nombres || note?.nombres || null;

  return (
    <div className="fq">
      <PageHead eyebrow="Réglages" title="Sauvegardes"
        subtitle="Chaque nuit, le site fait une copie complète de Gestion : commandes, devis, clientes, stock, réglages. Les 30 dernières nuits sont gardées, et votre Mac peut en récupérer une copie chaque soir."
        kpis={[
          { label: "Dernière sauvegarde", value: derniere ? new Date(derniere.jour + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "aucune", sub: derniere ? taille(derniere.taille) : "la 1re se fait cette nuit", tone: derniere ? "good" : "warn" },
          { label: "Commandes copiées", value: nb ? String(nb.siteOrders ?? "—") : "—", sub: nb ? `${nb.siteQuotes ?? 0} devis` : "" },
          { label: "Nuits gardées", value: String(liste.length), sub: `sur ${d?.garder || 30}` },
        ]}
        actions={<button className="fq-btn" onClick={maintenant} disabled={enCours}>{enCours ? "Sauvegarde en cours…" : "Sauvegarder maintenant"}</button>} />

      {err ? <p className="cp-sub" style={{ color: "#b3261e" }}>{err}</p> : null}
      {note?.erreur ? <p className="cp-sub" style={{ color: "#b3261e" }}>Dernier essai en échec : {note.erreur}</p> : null}

      <section className="cp-box" style={{ marginTop: 14 }}>
        <h3>Sur votre Mac, chaque soir</h3>
        <p className="cp-sub">À faire une seule fois : ouvrez l&apos;app <b>Terminal</b> (Launchpad › Autres › Terminal), collez cette ligne, appuyez sur Entrée, puis tapez votre mot de passe de Gestion.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", margin: "8px 0" }}>
          <code style={{ flex: "1 1 280px", minWidth: 0, overflowX: "auto", whiteSpace: "nowrap", padding: "10px 12px", background: "#faf6ee", border: "1px solid #ece3d2", borderRadius: 8, userSelect: "all" }}>{COMMANDE_MAC}</code>
          <button className="fq-btn sm" onClick={copier}>{copie ? "Copié ✓" : "Copier"}</button>
        </div>
        <ul className="cp-ech">
          <li><b>Où</b><span>Dans Documents › « Niv Création — sauvegardes », un fichier par soir (les 60 derniers gardés).</span></li>
          <li><b>Quand</b><span>Chaque soir à 20 h, ou au réveil du Mac s&apos;il était éteint.</span></li>
          <li><b>Mot de passe</b><span>Gardé dans le Trousseau du Mac, jamais écrit en clair. Si vous le changez dans Gestion, relancez la ligne ci-dessus.</span></li>
        </ul>
      </section>

      <section className="cp-box" style={{ marginTop: 14 }}>
        <h3>Les sauvegardes sur le site</h3>
        {!d && !err ? <p className="cp-sub">Chargement…</p> : null}
        {d && !liste.length ? <p className="cp-sub">Aucune sauvegarde encore : la première se fait cette nuit, ou tout de suite avec « Sauvegarder maintenant ».</p> : null}
        {liste.length ? (
          <ul className="cp-ech">
            {liste.map((s) => (
              <li key={s.fichier}>
                <b style={{ textTransform: "capitalize" }}>{jourFr(s.jour)}</b>
                <span>{taille(s.taille)}{s.nombres ? ` · ${s.nombres.siteOrders ?? 0} commandes, ${s.nombres.siteQuotes ?? 0} devis` : ""}</span>
                <button className="fq-btn sm ghost" onClick={() => telecharger(s.fichier)}>Télécharger</button>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="cp-sub" style={{ marginTop: 8 }}>
          Les photos des clientes sont aussi recopiées une par une à côté des sauvegardes{note?.photos ? ` (${note.photos.total - note.photos.restent} sur ${note.photos.total})` : ""}.
          Les mots de passe et les accès (Gmail, Boxtal, Face ID) ne sont jamais dans la copie.
        </p>
      </section>
    </div>
  );
}
