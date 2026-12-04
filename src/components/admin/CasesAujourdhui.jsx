"use client";

// Les 4 cases en tête d'« Aujourd'hui » (04/12/2026, maquette « Gestion rangée » https://claude.ai/artifact/8sgxHsP5fFawNHX6VxG3xN,
// « mets en ligne toute la maquette ») : comme la page d'accueil d'Etsy ou de Shopify, d'abord ce qu'il faut faire
// aujourd'hui. Un clic ouvre la bonne liste. Vraies données : commandes (déjà chargées par l'accueil), fichiers rangés
// dans les commandes (contrôle avant gravure), stock (même calcul que Stock › Tout le stock). Lecture seule.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { estActive, etatDelai } from "@/lib/fileCommandes";
import { controleAvantGravure } from "@/lib/controleAvantGravure";
import { toutLeStock, etatPiece } from "@/lib/toutLeStock";

export default function CasesAujourdhui({ orders = [], adminKey }) {
  const [fichiers, setFichiers] = useState(null);
  const [stock, setStock] = useState(null);
  useEffect(() => {
    if (!adminKey) return;
    const h = { headers: { "x-admin-key": adminKey }, cache: "no-store" };
    const lire = (u) => fetch(u, h).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    lire("/api/admin/fichiers-gravure").then((d) => setFichiers(d?.fichiers || {}));
    Promise.all([lire("/api/admin/products"), lire("/api/admin/ventes-produits"), lire("/api/admin/materiel")]).then(([p, v, m]) => {
      if (!p) return;
      const l = toutLeStock(p, v?.ventes || [], v?.devisStock || [], m);
      setStock({ ko: l.filter((x) => etatPiece(x) === "ko").length, low: l.filter((x) => etatPiece(x) === "low").length });
    });
  }, [adminKey]);

  const c = useMemo(() => {
    const act = (orders || []).filter((o) => !o.test && !o.rattacheA && estActive(o));
    const k = act.map((o) => { try { return etatDelai(o).k; } catch { return "none"; } });
    let aRegler = 0;
    if (fichiers) for (const o of act) {
      try { if (controleAvantGravure(o, fichiers[o.id]?.items).pieces.filter((p) => p.devis).some((p) => p.controles.some((x) => !x.ok))) aRegler++; } catch { /* commande illisible */ }
    }
    return { actives: act.length, retard: k.filter((x) => x === "late").length, bientot: k.filter((x) => x === "today").length, aRegler };
  }, [orders, fichiers]);

  return (
    <div className="ca4">
      <Link href="/gestion/commandes" className={`ca4-c ${c.retard ? "bad" : "ok"}`}><b>{c.retard}</b><span>en retard</span><small>date limite dépassée</small></Link>
      <Link href="/gestion/expedition" className="ca4-c warn"><b>{c.bientot}</b><span>à expédier aujourd&apos;hui ou demain</span><small>sur {c.actives} commandes en cours</small></Link>
      <Link href="/gestion/commandes" className={`ca4-c ${c.aRegler ? "bad" : "ok"}`}><b>{fichiers ? c.aRegler : "…"}</b><span>à régler avant de graver</span><small>police ou fichier manquant</small></Link>
      <Link href="/gestion/a-recommander" className={`ca4-c ${stock?.ko ? "bad" : stock?.low ? "warn" : "ok"}`}><b>{stock ? stock.ko + stock.low : "…"}</b><span>pièces à recommander</span><small>{stock ? `${stock.ko} en rupture · ${stock.low} en stock bas` : "calcul du stock…"}</small></Link>
    </div>
  );
}
