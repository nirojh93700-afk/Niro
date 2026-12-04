"use client";
// Mail « votre colis est parti » programmé (04/12/2026) : bandeau sur la carte et la fiche commande,
// avec « Envoyer maintenant », « Changer l'heure » et « Annuler ». Logique serveur : src/lib/avisExpedition.js.
import { useState } from "react";

const heureFr = (ms) => new Date(ms).toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Prochain horodatage pour « HH:MM » (aujourd'hui si l'heure n'est pas passée, sinon demain). */
// Toujours à l'heure de PARIS, quelle que soit l'horloge de l'appareil.
const decalageParis = (ts) => {
  const s = new Date(ts).toLocaleString("sv-SE", { timeZone: "Europe/Paris" }).replace(" ", "T");
  return Date.parse(s + "Z") - Math.floor(ts / 1000) * 1000; // ms à ajouter à l'UTC pour avoir Paris
};
export function prochaineHeure(hhmm, maintenant = new Date()) {
  const [h, m] = String(hhmm || "13:00").split(":").map((x) => Number(x) || 0);
  const now = maintenant.getTime();
  const p = new Date(now + decalageParis(now)); // « horloge de Paris » lue en UTC
  for (let j = 0; j < 3; j++) {
    const base = Date.UTC(p.getUTCFullYear(), p.getUTCMonth(), p.getUTCDate() + j, h, m);
    const ts = base - decalageParis(base);
    if (ts > now + 60000) return ts;
  }
  return now + 864e5;
}
export const libelleHeure = heureFr;

export default function AvisExpeditionProgramme({ o, onChange, petit = false }) {
  const [local, setLocal] = useState(null);
  const a = local || o?.avisExpedition;
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [edit, setEdit] = useState(false);
  const [hh, setHh] = useState(() => (a?.at ? new Date(a.at).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }) : "13:00"));
  if (!a || !["programme", "erreur", "envoye"].includes(a.statut)) return null;
  if (a.statut === "envoye" && petit) return null;
  const agir = async (quoi, extra = {}) => {
    setBusy(true); setMsg("");
    try {
      const key = sessionStorage.getItem("niv-admin-key") || "";
      const r = await fetch("/api/admin/orders", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ id: o.id, action: "avisExpedition", quoi, ...extra }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) throw new Error(d.error || "Échec");
      const suite = quoi === "maintenant" ? { ...a, statut: "envoye", envoyeA: Date.now() } : quoi === "annuler" ? { ...a, statut: "annule" } : { ...a, at: extra.at };
      setLocal(suite); onChange?.(suite);
      setMsg(quoi === "maintenant" ? "Mail envoyé ✓" : quoi === "annuler" ? "Mail annulé" : "Heure changée ✓");
      setEdit(false);
    } catch (e) { setMsg("Échec : " + e.message); } finally { setBusy(false); }
  };
  const style = { margin: "6px 0", padding: petit ? "4px 8px" : "8px 12px", borderRadius: 8, fontSize: petit ? "0.8rem" : "0.9rem",
    background: a.statut === "erreur" ? "#fdecec" : a.statut === "envoye" ? "#e8f3ea" : "#eef3fb",
    border: `1px solid ${a.statut === "erreur" ? "#e3a1a1" : a.statut === "envoye" ? "#9cc7a4" : "#a9c1e6"}`, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" };
  return (
    <div style={style}>
      {a.statut === "programme" ? <span>📧 Mail « colis parti » programmé : <b>{heureFr(a.at)}</b></span> : null}
      {a.statut === "envoye" ? <span>📧 Mail « colis parti » envoyé {a.envoyeA ? `le ${heureFr(a.envoyeA)}` : ""} (programmé)</span> : null}
      {a.statut === "erreur" ? <span>⚠️ Mail « colis parti » NON envoyé : {a.raison || "erreur"}</span> : null}
      {a.statut === "programme" && !edit ? <>
        <button type="button" className="fq-btn sm" disabled={busy} onClick={() => agir("maintenant")}>Envoyer maintenant</button>
        <button type="button" className="fq-btn sm ghost" disabled={busy} onClick={() => setEdit(true)}>Changer l&apos;heure</button>
        <button type="button" className="fq-btn sm ghost" disabled={busy} onClick={() => agir("annuler")}>Annuler le mail</button>
      </> : null}
      {a.statut === "programme" && edit ? <>
        <input type="time" value={hh} onChange={(e) => setHh(e.target.value)} />
        <span className="faint">→ {heureFr(prochaineHeure(hh))}</span>
        <button type="button" className="fq-btn sm" disabled={busy} onClick={() => agir("heure", { at: prochaineHeure(hh) })}>OK</button>
        <button type="button" className="fq-btn sm ghost" onClick={() => setEdit(false)}>Retour</button>
      </> : null}
      {msg ? <span className="faint">{msg}</span> : null}
    </div>
  );
}
