"use client";
// Fichiers SVG validés par le gérant pour cette commande (21/11/2026), dans la fiche atelier : télécharger pour xTool.
import { useEffect, useState } from "react";

// Nom lisible du fichier (04/12/2026, 1XIZ5BKM : deux verres, deux fichiers « 55 mm » / « 33 mm » sans dire lequel est lequel).
// L'id d'un fichier préparé par l'atelier porte son nom (« husky-Martin-whisky-33-0mm ») ; un id d'image brut n'en a pas.
function nomFichier(id, ref) {
  const t = String(id || "");
  if (!/[-_]/.test(t)) return "";
  return t.replace(new RegExp(`^${String(ref || "").replace(/[^A-Z0-9]/gi, "")}-?`, "i"), "").replace(/-\d+(-\d+)?mm$/i, "").replace(/[-_]+/g, " ").trim();
}

export default function SvgValides({ order, adminKey, print = false }) {
  const [items, setItems] = useState([]);
  const [version, setVersion] = useState(0);
  // Fichier rangé depuis le contrôle avant gravure : la liste se recharge (04/12/2026).
  useEffect(() => { const f = () => setVersion((v) => v + 1); window.addEventListener("niv-fichiers-gravure", f); return () => window.removeEventListener("niv-fichiers-gravure", f); }, []);
  useEffect(() => {
    const k = adminKey || (typeof window !== "undefined" ? sessionStorage.getItem("niv-admin-key") : "");
    if (!order?.id || !k) return;
    let vivant = true;
    fetch(`/api/admin/fichiers-gravure?orderId=${encodeURIComponent(order.id)}`, { headers: { "x-admin-key": k } })
      .then((r) => r.json()).then((j) => {
        const c = j?.fichiers?.[order.id];
        if (vivant && c?.items) setItems(Object.entries(c.items).filter(([, v]) => v.statut === "valide").map(([id, v]) => ({ id, ...v })));
      }).catch(() => {});
    return () => { vivant = false; };
  }, [order?.id, adminKey, version]);
  if (!items.length) return null;
  return (
    <div className="svgv">
      <div className="svgv-t">✂️ Fichier{items.length > 1 ? "s" : ""} SVG à graver — validé{items.length > 1 ? "s" : ""}</div>
      <div className="svgv-l">
        {items.map((f, i) => (
          <div key={f.id} className="svgv-c">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/img/${f.svgId}`} alt="" />
            {nomFichier(f.id, order.ref) ? <b className="svgv-n">{nomFichier(f.id, order.ref)}</b> : null}
            <span>{f.largeurMm} mm de large</span>
            {!print ? <a className="btn btn-gold" href={`/api/img/${f.svgId}?dl=gravure-${order.ref || "commande"}${items.length > 1 ? "-" + (i + 1) : ""}`}>⬇ Télécharger le SVG</a> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
