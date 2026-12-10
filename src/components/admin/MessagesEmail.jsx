"use client";

// =============================================================================
// CE QUE LA CLIENTE A ÉCRIT PAR E-MAIL — sur la fiche atelier.
// -----------------------------------------------------------------------------
// Une consigne de gravure arrive souvent PAR E-MAIL, après la commande ou
// pendant le devis (« sur la pièce de puzzle gauche comme sur la photo »,
// commande 09SZ9VYH). Ce bloc lit ces e-mails dans la boîte Gmail connectée au
// site (lecture seule) et les montre sur la fiche, sans rien à faire
// (gérant, 19/10/2026 : « il faut que ça soit automatique »).
// On garde les e-mails écrits depuis 30 jours avant la commande.
// =============================================================================

import { useEffect, useRef, useState } from "react";
import MailBody from "@/components/admin/MailBody";

// 🔴 Rapidité (10/12/2026, gérant : « admin est au ralenti ») : la page Atelier affiche ce bloc pour CHAQUE commande
// → plus de 70 lectures de la boîte Gmail lancées d'un coup à chaque ouverture (30 s de réseau, et le serveur, qui
// n'a que 2 machines, ne répondait plus au reste). Maintenant :
//  · le bloc ne lit la boîte que lorsqu'il arrive à l'écran (ou tout de suite pour une fiche à imprimer) ;
//  · 2 lectures à la fois au plus, les autres attendent leur tour ;
//  · une adresse déjà lue depuis moins de 10 minutes n'est pas relue (même cliente sur plusieurs commandes).
const MEMOIRE = new Map(); // email → { at, messages }
const DUREE_MEMOIRE = 10 * 60 * 1000;
const EN_COURS = new Map(); // email → promesse
const FILE = [];
let actifs = 0;
function suivant() {
  while (actifs < 2 && FILE.length) {
    const tache = FILE.shift();
    actifs += 1;
    tache().finally(() => { actifs -= 1; suivant(); });
  }
}
// urgent (fiche à imprimer) : la lecture part tout de suite, sans attendre son tour — l'impression n'attend que 8 s.
function lireBoite(email, key, urgent = false) {
  const m = MEMOIRE.get(email);
  if (m && Date.now() - m.at < DUREE_MEMOIRE) return Promise.resolve(m.messages);
  if (EN_COURS.has(email)) return EN_COURS.get(email);
  const p = new Promise((resolve, reject) => {
    const tache = async () => {
      try {
        const r = await fetch(`/api/admin/gmail?action=messages&email=${encodeURIComponent(email)}`, { headers: { "x-admin-key": key } });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Lecture impossible");
        const messages = d.messages || [];
        MEMOIRE.set(email, { at: Date.now(), messages });
        resolve(messages);
      } catch (e) { reject(e); }
    };
    if (urgent) tache(); else { FILE.push(tache); suivant(); }
  }).finally(() => { EN_COURS.delete(email); });
  EN_COURS.set(email, p);
  return p;
}

const AVANT_COMMANDE = 30 * 24 * 3600 * 1000;

function adminKeyFrom(k) {
  if (k) return k;
  try { return sessionStorage.getItem("niv-admin-key") || ""; } catch { return ""; }
}

const dateFr = (t) => new Date(t).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default function MessagesEmail({ email, depuis, adminKey, print = false }) {
  const [etat, setEtat] = useState("chargement"); // chargement | ok | vide | erreur
  const [messages, setMessages] = useState([]);

  // À l'écran seulement : le bloc attend d'être proche de la partie visible (fiche à imprimer : tout de suite).
  const ancre = useRef(null);
  const [visible, setVisible] = useState(Boolean(print));
  useEffect(() => {
    if (visible) return undefined;
    const el = ancre.current;
    if (!el || typeof IntersectionObserver === "undefined") { setVisible(true); return undefined; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setVisible(true); io.disconnect(); } }, { rootMargin: "500px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => {
    const key = adminKeyFrom(adminKey);
    if (!email || !key) { setEtat("vide"); return undefined; }
    if (!visible) return undefined;
    let annule = false;
    lireBoite(String(email).trim().toLowerCase(), key, Boolean(print)).then((tous) => {
      if (annule) return;
      const limite = (Date.parse(depuis) || 0) - AVANT_COMMANDE;
      const liste = tous.filter((m) => !limite || (m.at || 0) >= limite);
      setMessages(liste);
      setEtat(liste.length ? "ok" : "vide");
    }).catch(() => { if (!annule) setEtat("erreur"); });
    return () => { annule = true; };
  }, [email, depuis, adminKey, visible]);

  const titre = "✉️ Ce que la cliente a écrit par e-mail — à lire avant de graver";
  // Pas encore à l'écran : un repère invisible, sans le marqueur d'attente de l'impression.
  if (etat === "chargement" && !visible) return <span ref={ancre} aria-hidden style={{ display: "block", height: 1 }} />;
  if (etat === "chargement") return <p data-photos-chargement="1" style={{ fontSize: "0.85rem", color: "#888", margin: "8px 0" }}>{titre} — recherche dans la boîte mail…</p>;
  if (etat === "vide") return null;
  if (etat === "erreur") return print ? null : <p style={{ fontSize: "0.85rem", color: "#b4452f", margin: "8px 0" }}>{titre} — boîte mail injoignable, ouvrez les e-mails de la cliente dans Gmail.</p>;

  const montres = print ? messages.slice(0, 3) : messages.slice(0, 8);
  return (
    <div className={print ? "fp-encadre" : undefined} style={print ? undefined : { margin: "8px 0", padding: "8px 10px", background: "#fff8e6", border: "1px solid #ecd9a6", borderRadius: 8 }}>
      <div style={{ fontWeight: 700, fontSize: "0.88rem", marginBottom: 4 }}>{titre}</div>
      {montres.map((m, i) => (
        <div key={m.messageId} data-fp-niveau={print && i > 0 ? "2" : undefined} style={{ padding: "6px 0", borderTop: "1px dashed #e3d3a5" }}>
          <div style={{ fontSize: "0.78rem", color: "#7a6a3e", marginBottom: 2 }}>
            {dateFr(m.at)}{m.photos ? ` · ${m.photos} photo${m.photos > 1 ? "s" : ""} jointe${m.photos > 1 ? "s" : ""}` : ""}
          </div>
          {print
            ? <div style={{ fontSize: "0.85rem", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{(() => { const t = m.text.replace(/\n\s*\n+/g, "\n").trim(); return t.length > 400 ? `${t.slice(0, 400)}…` : t; })()}</div>
            : <MailBody text={m.text} />}
        </div>
      ))}
      {messages.length > montres.length ? <div style={{ fontSize: "0.78rem", color: "#7a6a3e" }}>… et {messages.length - montres.length} autre(s) dans Gmail.</div> : null}
    </div>
  );
}
