"use client";

// =============================================================================
// PAGE ATELIER — VERRES GRAVÉS (réservée à l'admin)
// -----------------------------------------------------------------------------
// Page DÉDIÉE et isolée : regroupe UNIQUEMENT les commandes de verres gravés.
// Pour chaque commande, on voit le visuel EXACT préparé par le client
// (verre + gravure placée), tous ses réglages (taille en cm, position, textes,
// police, motif, emplacement) et on télécharge le fichier prêt à graver
// (PNG / SVG vectoriel / PDF à l'échelle réelle en mm).
// =============================================================================

import { useCallback, useEffect, useState } from "react";
import ImagesOrigine from "@/components/admin/ImagesOrigine";
import DossierGravureJour from "@/components/admin/DossierGravureJour";
import Link from "next/link";
import { getProductBySlug, CATEGORIES, getCategoryLabel } from "@/lib/products";
import { imageDesign } from "@/lib/modeles";
import { TableGravure } from "@/lib/engravingSheet";
import { eclaterParVerre } from "@/lib/orderSpec";
import PageHead from "@/components/admin/PageHead";
import PhotosEmail from "@/components/admin/PhotosEmail";
import MessagesEmail from "@/components/admin/MessagesEmail";
import FicheDevis from "@/components/admin/FicheDevis";
import HistoriqueCommande from "@/components/admin/HistoriqueCommande";
import ImagesEchangees from "@/components/admin/ImagesEchangees";
import { lignesDevis } from "@/lib/devisGravure";
import { optionsArticle, livraisonCommande, optionPourQuantite } from "@/lib/optionsVendues";
import { formatEuro } from "@/lib/format";
import PhotosEmballage from "@/components/admin/PhotosEmballage";
import { PhotosNoel } from "@/components/admin/OptionsVendues";
import { chargerAvecCache } from "@/components/admin/adminCache";
import FenetreConditionnement, { BlocConditionnement } from "@/components/admin/Conditionnement";
import BoutonRate, { RatesCommande } from "@/components/admin/Rates";
import VarBadge from "@/components/admin/VarBadge";
import ApercuClient from "@/components/admin/ApercuClient";
import { GlassPreview } from "@/components/admin/FicheAtelier";
import { lienCorriger, creationDe } from "@/lib/creationOutil";
import PiecesCreation from "@/components/admin/PiecesCreation";
import { aEmplacement, cotesDeLArticle, photosEnvoyees } from "@/lib/apercuCote";
import { nomAffiche } from "@/lib/nomLivraison";
import PieceAUtiliser from "@/components/admin/PieceAUtiliser";
import FichierAGraver from "@/components/admin/FichierAGraver";
import EcranAllume from "@/components/admin/EcranAllume";

// Un article est un « verre gravé » si son produit est dans la catégorie verres
// (ou, à défaut, si son identifiant commence par « verre »).
function isGlass(slug) {
  const p = getProductBySlug(slug);
  if (p) return p.category === "verres";
  return typeof slug === "string" && slug.startsWith("verre");
}

const isUrl = (s) => typeof s === "string" && (s.startsWith("/") || s.startsWith("http") || s.startsWith("data:"));

// Reconstitue l'image du design choisi depuis les réglages enregistrés
// (ex. « Je t'aime papa » → /produits/fp-jetaime-dark.png), même si la capture
// n'a pas eu lieu à la commande.
function designFromSpec(item) {
  if (item.modeleTemplate && item.modele && item.modele.layout) {
    const d = imageDesign(item.modeleTemplate, item.modele.layout);
    if (d) return d.dark;
  }
  return null;
}

// Réglages de gravure (zone réelle en mm) pour un côté donné.
function sideConfig(item, side) {
  const p = getProductBySlug(item.slug);
  if (!p) return null;
  const cfg = side === "fond" ? p.engraveFond : p.engrave;
  if (!cfg || !cfg.box) return null;
  // Design image (Jack Daniel's…) d'une commande d'avant le 05/11/2026 : les images enregistrées montraient
  // le mauvais modèle (0SJAY2KK) → on repart du design choisi, le prénom / la date sont dans le tableau.
  const ancienDesign = side !== "fond" && !item.designCapture && Boolean(designFromSpec(item));
  const rawSrc = ancienDesign ? null : side === "fond" ? item.artworkImageFond : item.artworkImage;
  const rawPrev = ancienDesign ? null : side === "fond" ? item.previewImageFond : item.previewImage;
  // Source pour le fichier à graver : l'artwork enregistré, sinon le design
  // reconstitué, sinon la photo du client (face uniquement).
  const derived = side === "fond" ? null : (designFromSpec(item) || (isUrl(item.photoSrc) ? item.photoSrc : null));
  const src = (isUrl(rawSrc) ? rawSrc : null) || derived;
  const preview = (isUrl(rawPrev) ? rawPrev : null) || src;
  return {
    box: cfg.box,
    widthMm: cfg.widthMm || 60,
    heightMm: cfg.heightMm || cfg.widthMm || 60,
    src: src || null,
    preview: preview || null,
  };
}

// Quels côtés montrer pour un article (face / fond).
function sidesOf(item) {
  // Verre face / fond / les deux (whisky, cocktail) : les côtés CHOISIS par la cliente.
  if (aEmplacement(getProductBySlug(item.slug)) && !item.modele) return cotesDeLArticle(item);
  const s = [];
  if (item.previewImage || item.artworkImage || item.emplacement !== "fond") s.push("face");
  if (item.previewImageFond || item.artworkImageFond || item.emplacement === "fond" || item.deuxEmplacement) {
    if (!s.includes("fond")) s.push("fond");
  }
  return s.length ? s : ["face"];
}

function loadImg(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.crossOrigin = "anonymous"; // évite le canvas "contaminé" sur iPhone (CDN)
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

// Convertit l'image (design/photo choisi) en dataURL autonome (pour l'embarquer
// dans le SVG/PDF sans dépendre d'une URL externe).
async function toDataUrl(src) {
  const im = await loadImg(src);
  const w = im.naturalWidth || 1000, h = im.naturalHeight || 1000;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  c.getContext("2d").drawImage(im, 0, 0, w, h);
  return c.toDataURL("image/png");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement("a");
  a.href = dataUrl; a.download = filename; a.click();
}

// Pastille de statut, identique sur toutes les cartes de la page.
const STATUTS = {
  a_preparer: ["À préparer", "#fbf3e6", "#8a6d1f"],
  en_gravure: ["En gravure", "#efe6f7", "#5b4b8a"],
  expediee: ["Expédiée", "#e6f2e8", "#256b34"],
  livree: ["Livrée", "#ececec", "#666"],
  remise_main_propre: ["Remise en main propre", "#e6f2e8", "#256b34"],
};

export default function AtelierPage() {
  const [key, setKey] = useState("");
  const [authed, setAuthed] = useState(false);
  const [orders, setOrders] = useState([]);
  const [devis, setDevis] = useState([]); // commandes sur devis encore à graver
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  // Conditionnement (matériel, comme dans la file de production) + pièces ratées (12/10/2026).
  const [mat, setMat] = useState(null);
  const [condOrder, setCondOrder] = useState(null);
  const loadMat = useCallback(async (adminKey) => {
    try {
      const r = await fetch("/api/admin/materiel", { headers: { "x-admin-key": adminKey } });
      if (r.ok) setMat(await r.json());
    } catch { /* le reste de la page marche sans */ }
  }, []);

  const load = useCallback(async (adminKey) => {
    setLoading(true); setError("");
    try {
      // Mémoire partagée (02/10/2026) : les commandes déjà vues s'affichent aussitôt.
      const r = await chargerAvecCache("/api/admin/orders", adminKey, (data) => {
        setAuthed(true);
        // TOUTES les commandes à graver (bijoux, cristaux, verres…), les plus récentes
        // d'abord — plus seulement les verres.
        setOrders((data.orders || []).filter((o) => Array.isArray(o.spec) && o.spec.length));
        // Commandes sur devis : pas de réglages enregistrés, la photo arrive par
        // e-mail → section à part, avec la demande du devis et la photo reçue.
        // Un devis payé AVEC d'autres articles (02/11/2026) apparaît aussi ici pour sa partie sur mesure.
        setDevis((data.orders || []).filter((o) => o.surMesure && !o.test && ["a_preparer", "en_gravure"].includes(o.status)));
      });
      if (r.status === 401) { setError("Mot de passe incorrect."); setAuthed(false); setLoading(false); return; }
      if (!r.ok && !r.data) { setError("Erreur de chargement."); setLoading(false); return; }
      sessionStorage.setItem("niv-admin-key", adminKey);
      loadMat(adminKey);
    } catch {
      setError("Erreur de chargement.");
    }
    setLoading(false);
  }, [loadMat]);

  useEffect(() => {
    const saved = sessionStorage.getItem("niv-admin-key");
    if (saved) { setKey(saved); load(saved); }
  }, [load]);

  async function makeFile(item, side, kind) {
    const cfg = sideConfig(item, side);
    if (!cfg || !cfg.src) { alert("Fichier à graver indisponible pour cette commande (gravure non capturée)."); return; }
    const tag = `gravure-${item.slug}${item.verre ? `-verre${item.verre}` : ""}-${side}`;
    setBusy(`${item.slug}-${item.verre || 0}-${side}-${kind}`);
    try {
      const art = await toDataUrl(cfg.src);
      const W = cfg.widthMm, H = cfg.heightMm;
      if (kind === "png") {
        downloadDataUrl(art, `${tag}.png`);
      } else if (kind === "svg") {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><image x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" href="${art}"/></svg>`;
        downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${tag}.svg`);
      } else if (kind === "pdf") {
        const { jsPDF } = await import("jspdf");
        const doc = new jsPDF({ unit: "mm", format: [W, H] });
        doc.addImage(art, "PNG", 0, 0, W, H);
        // Page de détails (réglages exacts) pour l'atelier.
        doc.addPage("a4", "portrait");
        doc.setFontSize(13);
        doc.text(`Fiche de gravure — ${item.name || "Verre"} (${side === "fond" ? "fond" : "face"})`, 14, 18);
        doc.setFontSize(10);
        doc.text(doc.splitTextToSize(`Zone gravable : ${W} × ${H} mm`, 180), 14, 28);
        doc.text(doc.splitTextToSize((item.personalization || "").replace(/ · /g, "\n"), 180), 14, 38);
        doc.save(`${tag}.pdf`);
      }
    } catch (e) {
      alert("Génération impossible : " + (e?.message || e));
    }
    setBusy("");
  }

  if (!authed) {
    return (
      <div className="container" style={{ maxWidth: 420, padding: "60px 16px" }}>
        <h1 style={{ fontFamily: "Georgia,serif", color: "var(--gold-dark)" }}>Atelier — à graver</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem" }}>Accès réservé.</p>
        <input type="password" placeholder="Mot de passe" value={key} onChange={(e) => setKey(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load(key)}
          style={{ width: "100%", padding: 10, margin: "10px 0", border: "1px solid var(--line)", borderRadius: 8 }} />
        <button className="btn btn-gold" onClick={() => load(key)} disabled={loading} style={{ width: "100%" }}>
          {loading ? "Connexion…" : "Entrer"}
        </button>
        {error && <p style={{ color: "#b4452f", marginTop: 10 }}>{error}</p>}
        <p style={{ marginTop: 20 }}><Link href="/gestion" style={{ color: "var(--gold-dark)" }}>← Retour à la gestion</Link></p>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "30px 16px 80px" }}>
      <EcranAllume />
      <PageHead eyebrow="Commandes" title="Atelier — fichiers à graver" subtitle="Pour chaque commande : le visuel exact, les réglages, et le fichier prêt à graver (PNG, SVG, PDF à l'échelle)."
        actions={<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {/* Dossier de gravure du jour (08/11/2026) : un zip par jour, un dossier par commande + gravure-du-jour.csv. */}
          <DossierGravureJour orders={orders} sideConfig={sideConfig} sidesOf={sidesOf} adminKey={key} />
          <Link href="/gestion/commandes" className="btn btn-outline">🗂️ File de production</Link>
        </div>} />
      <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem" }}>
        {orders.length} commande{orders.length > 1 ? "s" : ""} à graver — tous les produits (bijoux, cristaux, verres…). Tableau « quel texte sur quelle face », visuel du client, et fichier prêt à graver pour les verres (PNG / SVG / PDF à l'échelle réelle).
      </p>

      {loading && <p>Chargement…</p>}
      {devis.length > 0 && (
        <section style={{ marginBottom: 34 }}>
          <h2 style={{ fontFamily: "Georgia,serif", color: "var(--gold-dark)", borderBottom: "2px solid #e7d9bd", paddingBottom: 6, margin: "26px 0 4px" }}>
            Sur mesure (devis) <span style={{ fontSize: "0.85rem", color: "var(--ink-soft)", fontWeight: 400 }}>· {devis.length} commande{devis.length > 1 ? "s" : ""}</span>
          </h2>
          {devis.map((o) => (
            <div key={o.id} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 16, margin: "14px 0", background: "#fff" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                <strong style={{ fontSize: "1.02rem" }}>{lignesDevis(o).map((l) => l.court).join(" + ") || "Commande sur mesure"}</strong>
                <span style={{ fontSize: "0.82rem", color: "var(--ink-soft)" }}>
                  Commande <strong>#{o.ref || o.id?.slice(-8)?.toUpperCase()}</strong> · {nomAffiche(o)}{o.quoteNumber ? ` · devis ${o.quoteNumber}` : ""}{o.createdAt ? ` · ${new Date(o.createdAt).toLocaleDateString("fr-FR")}` : ""}
                  {STATUTS[o.status] ? <span style={{ marginLeft: 8, padding: "2px 10px", borderRadius: 20, background: STATUTS[o.status][1], color: STATUTS[o.status][2], fontWeight: 600 }}>{STATUTS[o.status][0]}</span> : null}
                </span>
              </div>
              {o.demande ? (
                <p style={{ margin: "0 0 8px", padding: "8px 10px", background: "#eef4fb", border: "1px solid #c9dcef", borderRadius: 8, fontSize: "0.88rem" }}>
                  <strong>📋 Ce que la cliente a demandé :</strong><br />{o.demande}
                </p>
              ) : null}
              {o.adminNote ? <p style={{ margin: "0 0 8px", fontSize: "0.85rem", color: "#6b5a2e" }}>📝 {o.adminNote}</p> : null}
              <ImagesEchangees order={o} compact />
              <FicheDevis order={o} />
              <HistoriqueCommande order={o} sansNote />
              <MessagesEmail email={o.customerEmail} depuis={o.createdAt} adminKey={key} />
              <PhotosEmail email={o.customerEmail} adminKey={key} />
              {/* Pièce ratée / conditionnement : comme pour les autres commandes (22/10/2026). */}
              <RatesCommande o={o} mat={mat} adminKey={key} onSaved={() => loadMat(key)} />
              <BlocConditionnement o={o} mat={mat} onOpen={() => setCondOrder(o)} />
            </div>
          ))}
        </section>
      )}

      {!loading && !orders.length && <p style={{ color: "var(--ink-soft)" }}>Aucune commande à graver pour l'instant.</p>}

      {(() => {
        // ---- REGROUPEMENT PAR TYPE DE PRODUIT (demande de la gérante) ----
        // Une section par catégorie (Bijoux, Cristal Photo 3D, Verres…), avec un
        // titre clair — les produits ne sont plus mélangés commande par commande.
        // Chaque article garde sa commande d'origine (réf, cliente, date, statut).
        const travaux = [];
        for (const o of orders) {
          for (const spec of (o.spec || []).filter(Boolean)) {
            const cat = getProductBySlug(spec.slug)?.category || "autres";
            // Lot « chacun différent » : UNE carte PAR VERRE (sa photo, ses textes,
            // son fichier à graver) — incident #1LTYHZ6D, 4 gravures pour 1 carte.
            for (const item of eclaterParVerre(spec)) travaux.push({ o, item, cat });
          }
        }
        const ordre = [...CATEGORIES.map((c) => c.slug), "autres"];
        const groupes = ordre
          .map((slug) => ({
            slug,
            label: slug === "autres" ? "Autres" : getCategoryLabel(slug),
            travaux: travaux.filter((t) => t.cat === slug),
          }))
          .filter((g) => g.travaux.length);

        return groupes.map((g) => (
          <section key={g.slug} style={{ marginBottom: 34 }}>
            <h2 style={{ fontFamily: "Georgia,serif", color: "var(--gold-dark)", borderBottom: "2px solid #e7d9bd", paddingBottom: 6, margin: "26px 0 4px" }}>
              {g.label} <span style={{ fontSize: "0.85rem", color: "var(--ink-soft)", fontWeight: 400 }}>· {g.travaux.length} gravure{g.travaux.length > 1 ? "s" : ""}</span>
            </h2>

            {g.travaux.map(({ o, item }, idx) => {
              const date = o.createdAt ? new Date(o.createdAt).toLocaleDateString("fr-FR") : "";
              const [stLbl, stBg, stFg] = STATUTS[o.status] || [o.status || "", "#eee", "#666"];
              return (
                <div key={`${o.id}-${idx}`} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 16, margin: "14px 0", background: "#fff" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                    <strong style={{ fontSize: "1.02rem" }}>
                      {item.name}<VarBadge texte={item.variantDetail || item.variantTitle} grand />
                      {item.verre ? <span style={{ marginLeft: 8, padding: "2px 10px", borderRadius: 20, background: "#fbf3e6", border: "1px solid #c9a24b", color: "#8a6d1f", fontSize: "0.85rem" }}>Verre {item.verre} / {item.verres}</span> : null}
                    </strong>
                    <span style={{ fontSize: "0.82rem", color: "var(--ink-soft)" }}>
                      Commande <strong>#{o.ref || o.id?.slice(-8)?.toUpperCase()}</strong> · {nomAffiche(o)}{date ? ` · ${date}` : ""}
                      {stLbl ? <span style={{ marginLeft: 8, padding: "2px 10px", borderRadius: 20, background: stBg, color: stFg, fontWeight: 600 }}>{stLbl}</span> : null}
                    </span>
                  </div>

                  {/* Date écrite dans l'image non cochée / non lue (26/10/2026) : rappel, jamais un blocage. */}
                  {Array.isArray(o.alerteImage) && o.alerteImage.length && g.travaux.findIndex((t) => t.o.id === o.id) === idx ? (
                    <div style={{ background: "#fdecec", border: "2px solid #d64545", borderRadius: 8, padding: "8px 12px", margin: "0 0 10px", fontSize: "0.88rem" }}>
                      <strong style={{ color: "#b32b2b" }}>⚠️ Date dans l&apos;image — à regarder avant de graver</strong>
                      {o.alerteImage.map((l, i) => <div key={i}>{l}</div>)}
                    </div>
                  ) : null}
                  {/* Tableau professionnel « quel texte sur quelle face ». */}
                  {/* Le verre à prendre et le fichier à graver à la taille réelle (14/11/2026). */}
                  <PieceAUtiliser item={item} quantite={Number((o.items || []).find((x) => x.slug === item.slug)?.quantity) || 1} />
                  <FichierAGraver item={item} refCommande={o.ref || o.id?.slice(-8)} />
                  <TableGravure item={item} titre={false} />
                  {/* Produit créé avec un outil (support, arbre, décoration) : ouvrir la création de la cliente pour la corriger (12/11/2026). */}
                  {creationDe(item) ? <PiecesCreation id={creationDe(item).id} /> : null}
                  {lienCorriger(item, o) ? <a className="fq-btn sm primary" href={lienCorriger(item, o)} style={{ display: "inline-flex", margin: "6px 0" }}>✎ Corriger dans l&apos;outil</a> : null}
                  {lienCorriger(item, o) ? <a className="fq-btn sm" href={`${lienCorriger(item, o)}&fichiers=1`} style={{ display: "inline-flex", margin: "6px 0 6px 6px" }}>⬇ Fichiers pour la machine</a> : null}
                  {/* Consignes envoyées par e-mail (une fois par commande). */}
                  {g.travaux.findIndex((t) => t.o.id === o.id) === idx
                    ? <MessagesEmail email={o.customerEmail} depuis={o.createdAt} adminKey={key} /> : null}
                  {/* Vendu en plus avec cet article (emballage, coffret, socle, date…) + livraison. */}
                  {(() => {
                    const opts = optionsArticle(item);
                    const liv = livraisonCommande(o);
                    const qte = Number((o.items || []).find((x) => x.slug === item.slug)?.quantity) || 1;
                    return (
                      <div className="ov ov-compact">
                        <div className="ov-titre">🧾 Vendu en plus{qte > 1 ? <span className="ov-qte">⚠️ {qte} exemplaires</span> : null}</div>
                        {opts.length ? (
                          <ul className="ov-liste">
                            {opts.map((op, j) => (
                              <li key={j} className={op.physique ? "ov-phys" : ""}>
                                <span className="ov-puce">{op.physique ? "📦" : "✒️"}</span>
                                {qte > 1 ? (() => {
                                  const q = optionPourQuantite(op, qte, item.name, item.variantDetail || item.variantTitle);
                                  return <><b>{op.libelle}</b>{" : "}{q.avant}{q.fort ? <b className="ov-fort">{q.fort}</b> : null}{q.apres}{q.montant ? <span className="ov-montant">{q.montant}</span> : null}</>;
                                })() : <>
                                  <b>{op.libelle}</b>{op.detail ? ` : ${op.detail}` : ""}
                                  {op.montant > 0 ? <span className="ov-montant">+{formatEuro(op.montant)}</span> : null}
                                </>}
                                {op.libelle === "Emballage" ? <PhotosEmballage detail={op.detail} petit /> : null}
                                {op.noel ? <PhotosNoel texte={op.noel} petit /> : null}
                              </li>
                            ))}
                          </ul>
                        ) : <div className="ov-rien">Rien en plus — pièce seule.</div>}
                        {liv.texte ? <div className={`ov-livr${liv.express ? " express" : ""}`}>🚚 {liv.texte}{liv.express ? " — ⚡ EXPRESS : en priorité" : ""}</div> : null}
                      </div>
                    );
                  })()}

                  <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
                    {/* Tous les autres produits (bijoux, cristal, carnet, marque-pages, gobelet…) : l'aperçu tel que la cliente l'a vu (09/11/2026). */}
                    {!isGlass(item.slug) ? <div style={{ maxWidth: "100%" }}><div style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Aperçu vu par la cliente</div><GlassPreview item={item} /></div> : null}
                    {isGlass(item.slug) && sidesOf(item).map((side) => {
                      const cfg = sideConfig(item, side);
                      const preview = cfg?.preview;
                      const canFile = Boolean(cfg?.src);
                      const k = (kind) => busy === `${item.slug}-${item.verre || 0}-${side}-${kind}`;
                      return (
                        <div key={side} style={{ width: 240, maxWidth: "100%" }}>
                          <div style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>
                            {side === "fond" ? "Fond du verre" : "Face avant"} {cfg ? `· zone ${cfg.widthMm}×${cfg.heightMm} mm` : ""}
                          </div>
                          {aEmplacement(getProductBySlug(item.slug)) && !item.modele ? (
                            <ApercuClient item={item} side={side} titre={false} />
                          ) : preview ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={preview} alt={`Gravure ${side} placée par le client`} style={{ width: "100%", borderRadius: 8, border: "1px solid #ddd", background: "#111" }} />
                          ) : (
                            <div style={{ width: "100%", aspectRatio: "1", borderRadius: 8, border: "1px dashed #ccc", display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa", fontSize: "0.8rem", textAlign: "center", padding: 8 }}>
                              Visuel non capturé<br />(commande antérieure)
                            </div>
                          )}
                          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                            <button className="btn btn-outline" style={{ padding: "4px 10px", fontSize: "0.8rem" }} disabled={!canFile || Boolean(busy)} onClick={() => makeFile(item, side, "png")}>{k("png") ? "…" : "PNG"}</button>
                            <button className="btn btn-outline" style={{ padding: "4px 10px", fontSize: "0.8rem" }} disabled={!canFile || Boolean(busy)} onClick={() => makeFile(item, side, "svg")}>{k("svg") ? "…" : "SVG"}</button>
                            <button className="btn btn-gold" style={{ padding: "4px 10px", fontSize: "0.8rem" }} disabled={!canFile || Boolean(busy)} onClick={() => makeFile(item, side, "pdf")}>{k("pdf") ? "…" : "PDF"}</button>
                          </div>
                          {!canFile && <p style={{ fontSize: "0.72rem", color: "#aaa", margin: "4px 0 0" }}>Fichier à graver dispo dès la prochaine commande.</p>}
                        </div>
                      );
                    })}
                    {photosEnvoyees(item).map((ph) => (
                      <div key={ph.src} style={{ width: 160 }}>
                        <div style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>{ph.titre}{item.verre ? ` — verre ${item.verre}` : ""}</div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={ph.src} alt={ph.titre} style={{ width: "100%", borderRadius: 8, border: "1px solid #ddd" }} />
                        <a href={ph.src} download style={{ fontSize: "0.78rem", color: "var(--gold-dark)" }}>Télécharger</a>
                      </div>
                    ))}
                  </div>

                  <ImagesOrigine item={item} compact />
                  {/* Pièce ratée : la quantité sort du stock du produit (Rates.jsx). */}
                  <BoutonRate o={o} item={item} mat={mat} adminKey={key} onSaved={() => loadMat(key)} />
                  {/* Conditionnement de la commande, comme dans la file de production. */}
                  {!["annulee", "remboursee"].includes(o.status) ? <BlocConditionnement o={o} mat={mat} onOpen={() => setCondOrder(o)} /> : null}
                </div>
              );
            })}
          </section>
        ));
      })()}
      {condOrder ? <FenetreConditionnement o={condOrder} adminKey={key} mat={mat} onClose={() => setCondOrder(null)} onSaved={() => loadMat(key)} /> : null}
    </div>
  );
}
