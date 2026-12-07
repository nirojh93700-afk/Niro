import { MEDIATEUR_HTML } from "@/lib/mediateur";
export const metadata = {
  alternates: { canonical: "/cgv" },
  title: "Conditions Générales de Vente",
  description:
    "Conditions Générales de Vente de Niv Création : commande, prix, paiement, personnalisation, délais, droit de rétractation et garanties.",
};

const html = `
<p><em>Dernière mise à jour : 2 décembre 2026</em></p>

<h3>1. Identification du vendeur</h3>
<p>Niv Création — Atelier de personnalisation<br>Entreprise individuelle (micro-entrepreneur) — Niv Création<br>E-mail : <a href="mailto:contact.nivcreation@gmail.com">contact.nivcreation@gmail.com</a><br>Téléphone : <a href="tel:+33766153102">07 66 15 31 02</a><br>SIRET : 105 914 774 00010<br>Siège social : 6 rue d'Armaillé, 75017 Paris</p>

<h3>2. Objet</h3>
<p>Les présentes CGV régissent les ventes de produits personnalisés réalisés par Niv Création auprès de consommateurs particuliers ou professionnels.</p>

<h3>3. Prix et paiement</h3>
<p>Les prix sont indiqués en euros. « TVA non applicable, art. 293 B du CGI » (Niv Création bénéficie de la franchise en base de TVA en tant que micro-entreprise). Le paiement s'effectue intégralement à la commande, par carte bancaire ou par les autres moyens proposés sur la page de paiement sécurisée de notre prestataire Stripe (paiement en plusieurs fois PayPal ou Klarna, selon disponibilité). La commande n'est validée qu'après réception complète du paiement.</p>

<h3>4. Commande et personnalisation</h3>
<p>Pour une commande personnalisée, le client transmet par e-mail sa photo / son texte à graver. La fabrication démarre dès réception des éléments nécessaires à la personnalisation.</p>

<h3>5. Délais</h3>
<ul>
<li>Fabrication : 3 à 5 jours ouvrés selon le produit</li>
<li>Vous disposez de 24 h pour modifier votre commande avant le lancement de la fabrication (ou choisissez « fabrication immédiate » au paiement pour un démarrage direct)</li>
<li>Une fois prête, la commande est expédiée en colis suivi ; le délai de livraison dépend ensuite du transporteur</li>
<li>Option Fabrication prioritaire : voir l&apos;article 5 bis</li>
</ul>
<p>Les frais de livraison dépendent du mode choisi (domicile, point relais, Express) et du poids du colis. Ils sont affichés dans le panier avant le paiement. Livraison offerte dès 45 € pour les bijoux et dès 70 € en point relais pour les verres et carafes (livraison à domicile payante).</p>

<h3>5 bis. Fabrication prioritaire (options payantes)</h3>
<p><b>Options proposées.</b> Lorsqu&apos;elles sont proposées sur le site (Niv Création peut les proposer ou les retirer à tout moment, sans effet sur les commandes déjà passées), deux options facultatives peuvent être ajoutées à une commande, uniquement si le client coche lui-même la case correspondante dans le panier (aucune case n&apos;est cochée d&apos;office) : la « Fabrication prioritaire » à 9,90 € et la « Prioritaire week-end » à 17,90 €, proposée du samedi 0 h au dimanche 18 h. Prix en euros, TVA non applicable, art. 293 B du CGI.</p>
<p><b>Notre engagement.</b> La commande est gravée et déposée chez le transporteur au plus tard à la date affichée dans le panier avant le paiement, puis rappelée dans l&apos;e-mail de confirmation.</p>
<p><b>Calcul de la date.</b> Les jours ouvrés sont du lundi au vendredi, hors jours fériés. Fabrication prioritaire : commande validée (paiement accepté) avant 18 h un jour ouvré, dépôt au plus tard 2 jours ouvrés après ; validée après 18 h, le calcul part du jour ouvré suivant ; commande du vendredi, jusqu&apos;à minuit, dépôt le lundi ; commande du samedi ou du dimanche, le calcul part du lundi. Prioritaire week-end : commande du samedi 0 h au dimanche 18 h, dépôt le lundi (le jour ouvré suivant si le lundi est férié).</p>
<p><b>Aperçu à valider.</b> Lorsqu&apos;un aperçu de la gravure doit être validé, le délai court à partir de l&apos;accord du client. Pour la Prioritaire week-end, l&apos;aperçu est envoyé pendant le week-end ; validé le samedi ou le dimanche, le colis est déposé le lundi ; validé plus tard, il est déposé le jour ouvré qui suit l&apos;accord.</p>
<p><b>Commande non modifiable.</b> Choisir une option lance la fabrication immédiatement : la commande ne peut plus être modifiée après le paiement. Le client vérifie son texte, sa photo et son adresse avant de payer.</p>
<p><b>Retard de notre part.</b> Si le colis n&apos;est pas déposé à la date annoncée, le prix de l&apos;option (9,90 € ou 17,90 €) est remboursé en totalité, sur le moyen de paiement utilisé, sans démarche du client. Ce remboursement ne s&apos;applique pas lorsque le retard vient d&apos;une information manquante ou erronée fournie par le client, ou d&apos;un cas de force majeure (article 1218 du Code civil).</p>
<p><b>Livraison et droits du client.</b> L&apos;option porte sur la fabrication et le dépôt du colis. Le délai d&apos;acheminement du transporteur s&apos;ajoute ; il est indiqué lors du choix du mode de livraison. Ce remboursement s&apos;ajoute aux droits du client et ne les remplace pas : les règles légales sur la livraison (articles L216-1 et suivants du Code de la consommation) et les garanties légales (article 7) s&apos;appliquent pleinement.</p>

<h3>6. Droit de rétractation</h3>
<p><strong>Articles personnalisés :</strong> conformément à l'article L221-28 du Code de la consommation, le droit de rétractation ne s'applique pas aux produits personnalisés ou confectionnés selon les spécifications du consommateur (articles gravés ou découpés sur mesure, photo ou texte fournis par le client).</p>
<p><strong>Articles non personnalisés :</strong> pour les articles vendus sans personnalisation (option « sans gravure » / « sans texte », modèle vierge), le client dispose d'un délai de rétractation de <strong>14 jours</strong> à compter de la réception pour retourner l'article, neuf, non utilisé et dans son état et emballage d'origine. Les frais de retour sont à la charge du client. Le remboursement intervient sous 14 jours après réception de l'article retourné.</p>
<p>Voir notre <a href="/retours">politique de retour</a> pour le détail des conditions d'annulation et de défaut.</p>

<h3>7. Garanties légales</h3>
<p>Les produits bénéficient de la garantie légale de conformité (articles L217-3 et suivants du Code de la consommation) et de la garantie contre les vices cachés (articles 1641 et suivants du Code civil).</p>

<h3>8. Données personnelles</h3>
<p>Vos données sont traitées conformément à notre <a href="/confidentialite">politique de confidentialité</a>.</p>

<h3>9. Litiges et médiation</h3>
<p>En cas de litige, le client peut recourir gratuitement à un médiateur de la consommation en vue d'un règlement amiable, conformément aux articles L611-1 et suivants du Code de la consommation.</p>
${MEDIATEUR_HTML}
<p>À défaut d'accord amiable, les tribunaux français sont seuls compétents.</p>

<h3>10. Acceptation</h3>
<p>Toute commande vaut acceptation pleine et entière des présentes CGV.</p>
`;

// Lecture des réglages à chaque affichage (la ligne délais suit le mode en cours).
export const dynamic = "force-dynamic";

export default async function CGVPage() {
  // Mode « délai allongé » actif → la ligne délais des CGV suit le bandeau
  // (cohérence avec l'affichage du site, 01/09/2026).
  let htmlFinal = html;
  try {
    const { getSettings } = await import("@/lib/stock");
    const { vacationActive } = await import("@/lib/vacation");
    if (vacationActive((await getSettings())?.vacation)) {
      htmlFinal = html.replace(
        "<li>Fabrication : 3 à 5 jours ouvrés selon le produit</li>",
        "<li>Fabrication : en période de forte demande, le délai de confection annoncé sur le site au moment de la commande s'applique (actuellement 3 à 4 semaines minimum, commandes traitées dans leur ordre d'arrivée)</li>"
      );
    }
  } catch { /* repli : texte habituel */ }
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 780 }}>
        <div className="section-head" style={{ marginBottom: 28 }}>
          <span className="eyebrow">Informations</span>
          <h1>Conditions Générales de Vente</h1>
        </div>
        <div
          className="product-desc"
          style={{ borderTop: "none", paddingTop: 0 }}
          dangerouslySetInnerHTML={{ __html: htmlFinal }}
        />
      </div>
    </section>
  );
}
