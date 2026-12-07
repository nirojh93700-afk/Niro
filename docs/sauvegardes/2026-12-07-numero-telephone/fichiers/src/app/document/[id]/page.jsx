import { notFound } from "next/navigation";
import { getQuote } from "@/lib/firebase";
import DocumentActions from "@/components/DocumentActions";
import { livraisonActive } from "@/lib/portDevis";
import { indexVariantes } from "@/lib/indexVariantes";
import { configQuantite } from "@/lib/devisQuantite";
import DevisInteractif from "@/components/DevisInteractif";
import { LOGO_FICHIER } from "@/lib/photosLocales";
import DevisPanier from "@/components/DevisPanier";
import { getCatalog } from "@/lib/catalog";
import { donneesPanier } from "@/lib/devisPanier";
import { optionsDisponibles } from "@/lib/devisOptions";
import { estRajout, estPortSeul } from "@/lib/devisRajout";
import DevisOptions, { DevisLignesOptions, DevisTotalOptions } from "@/components/DevisOptions";

export const dynamic = "force-dynamic";

function euro(n) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n || 0);
}
function fmtDate(iso) {
  try { return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }); }
  catch { return ""; }
}

export const metadata = { robots: { index: false } };


export default async function DocumentPage({ params }) {
  const q = await getQuote(params.id);
  if (!q) notFound();
  // Devis annulé (02/12/2026) : plus de paiement, plus de panier, un message à la place.
  if (q.status === "annule" && q.type !== "facture") {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 720 }}>
          <div className="notice" style={{ marginTop: 24 }}>
            Le devis {q.number || ""} a été annulé : il ne peut plus être réglé. Utilisez le dernier lien que nous vous avons envoyé, ou écrivez-nous depuis la page Contact.
          </div>
        </div>
      </section>
    );
  }
  const isFacture = q.type === "facture";
  const titre = isFacture ? "Facture" : "Devis";
  // Devis dont chaque ligne a un poids : le client choisit sa livraison sur cette page.
  const index = await indexVariantes();
  // Devis de rajout (27/11/2026) : ni choix de livraison, ni code promo, ni emballage, ni options.
  const rajout = estRajout(q);
  // Frais de livraison seuls d'une commande déjà payée (02/12/2026) : seulement le choix de livraison et le paiement.
  const portSeul = estPortSeul(q);
  const avecChoix = !rajout && !isFacture && q.status !== "paye" && livraisonActive(q.items, index);
  // Devis dont la cliente choisit le nombre de pièces (01/11/2026) : page interactive.
  const cfg = !rajout && !portSeul && !isFacture && q.status !== "paye" ? configQuantite(q, index) : null;
  const panier = rajout || portSeul ? null : donneesPanier(q, index, await getCatalog().catch(() => []));
  // Options à cocher (socle, texte) sur un devis de cristal à nombre fixe (06/11/2026).
  const opts = cfg || rajout || portSeul ? null : optionsDisponibles(q, index);
  const actions = <DocumentActions id={q.id} type={q.type} status={q.status} clientEmail={q.client?.email || ""} totalArticles={q.total} livraison={avecChoix} options={Boolean(opts)} rajout={rajout} sansCode={q.sansCodePromo === true} />;

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        {cfg ? (
          <DevisInteractif
            q={{ id: q.id, type: q.type, status: q.status, client: q.client, items: q.items, total: q.total }}
            cfg={cfg}
            livraison={avecChoix}
            panier={panier}
            avant={<>
          {/* En-tête */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO_FICHIER} alt="Niv Création" style={{ height: 64, borderRadius: 8 }} />
              <div style={{ fontSize: "0.82rem", color: "var(--ink-soft)", marginTop: 8, lineHeight: 1.5 }}>
                Niv Création — Atelier de personnalisation<br />
                6 rue d'Armaillé, 75017 Paris<br />
                contact.nivcreation@gmail.com · 07 66 15 31 02
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <h1 style={{ margin: 0, color: "var(--gold-dark)", fontSize: "1.6rem" }}>{titre}</h1>
              <div style={{ fontWeight: 700 }}>{q.number}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>{fmtDate(q.createdAt)}</div>
            </div>
          </div>

          {/* Client */}
          <div style={{ marginTop: 24, fontSize: "0.92rem" }}>
            <strong>Adressé à :</strong><br />
            {q.client?.name || "—"}<br />
            {q.client?.email ? <>{q.client.email}<br /></> : null}
            {q.client?.address ? <span style={{ whiteSpace: "pre-line" }}>{q.client.address}</span> : null}
          </div>

            </>}
            apres={<>
          {q.note ? (
            <p style={{ marginTop: 20, fontSize: "0.88rem", color: "var(--ink-soft)", whiteSpace: "pre-line", background: "var(--cream)", padding: 12, borderRadius: 8 }}>{q.note}</p>
          ) : null}

          {!isFacture && !portSeul && (
            <p style={{ marginTop: 16, fontSize: "0.82rem", color: "var(--ink-soft)" }}>
              Devis valable 30 jours. La fabrication démarre après acceptation et paiement.
            </p>
          )}
            </>}
          />
        ) : (
          <>
        <div className="doc-sheet" style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 14, padding: "32px 28px", boxShadow: "var(--shadow)" }}>
          {/* En-tête */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO_FICHIER} alt="Niv Création" style={{ height: 64, borderRadius: 8 }} />
              <div style={{ fontSize: "0.82rem", color: "var(--ink-soft)", marginTop: 8, lineHeight: 1.5 }}>
                Niv Création — Atelier de personnalisation<br />
                6 rue d'Armaillé, 75017 Paris<br />
                contact.nivcreation@gmail.com · 07 66 15 31 02
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <h1 style={{ margin: 0, color: "var(--gold-dark)", fontSize: "1.6rem" }}>{titre}</h1>
              <div style={{ fontWeight: 700 }}>{q.number}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>{fmtDate(q.createdAt)}</div>
            </div>
          </div>

          {/* Client */}
          <div style={{ marginTop: 24, fontSize: "0.92rem" }}>
            <strong>Adressé à :</strong><br />
            {q.client?.name || "—"}<br />
            {q.client?.email ? <>{q.client.email}<br /></> : null}
            {q.client?.address ? <span style={{ whiteSpace: "pre-line" }}>{q.client.address}</span> : null}
          </div>

          {/* Lignes */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 24, fontSize: "0.92rem" }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--ink-soft)", borderBottom: "2px solid var(--line)" }}>
                <th style={{ padding: "8px 6px" }}>Désignation</th>
                <th style={{ padding: "8px 6px", textAlign: "center" }}>Qté</th>
                <th style={{ padding: "8px 6px", textAlign: "right" }}>P.U.</th>
                <th style={{ padding: "8px 6px", textAlign: "right" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {(q.items || []).map((it, i) => (
                <tr key={i} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: "8px 6px" }}>{it.desc}</td>
                  <td style={{ padding: "8px 6px", textAlign: "center" }}>{it.qty}</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{euro(it.price)}</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{euro(it.qty * it.price)}</td>
                </tr>
              ))}
              <DevisLignesOptions opts={opts} />
            </tbody>
          </table>

          <div style={{ textAlign: "right", marginTop: 16, fontSize: "1.2rem" }}>
            <strong>{avecChoix ? "Total des articles" : "Total"} : {opts ? <DevisTotalOptions base={q.total} /> : euro(q.total)}</strong>
          </div>
          <div style={{ textAlign: "right", fontSize: "0.78rem", color: "var(--ink-soft)" }}>
            TVA non applicable, art. 293 B du CGI
          </div>

          {portSeul ? (
            <p style={{ marginTop: 20, fontSize: "0.9rem", background: "#fbf4e6", border: "1px solid #e7d3a1", padding: "10px 12px", borderRadius: 8 }}>
              Votre commande n° <strong>{q.commandeLiee}</strong> est déjà réglée : ce lien sert seulement à régler sa livraison. Choisissez ci-dessous votre mode de livraison.
            </p>
          ) : null}

          {rajout ? (
            <p style={{ marginTop: 20, fontSize: "0.9rem", background: "#fbf4e6", border: "1px solid #e7d3a1", padding: "10px 12px", borderRadius: 8 }}>
              Ce devis complète votre commande n° <strong>{q.commandeLiee}</strong> : ces articles partent dans le même colis.
            </p>
          ) : null}

          {q.note ? (
            <p style={{ marginTop: 20, fontSize: "0.88rem", color: "var(--ink-soft)", whiteSpace: "pre-line", background: "var(--cream)", padding: 12, borderRadius: 8 }}>{q.note}</p>
          ) : null}

          {!isFacture && !portSeul && (
            <p style={{ marginTop: 16, fontSize: "0.82rem", color: "var(--ink-soft)" }}>
              Devis valable 30 jours. La fabrication démarre après acceptation et paiement.
            </p>
          )}
        </div>

        {opts ? <DevisOptions opts={opts} /> : null}

        {panier ? <DevisPanier {...panier} totalDevis={q.total} options={Boolean(opts)}>{actions}</DevisPanier> : actions}
          </>
        )}
      </div>
    </section>
  );
}
