// Point relais offert dès 70 € sur les verres & la carafe, domicile toujours payant (07/12/2026, gérant).
import { products } from "@/lib/products";
import { nouvelEtatPort, ajouterLignePort, optionsPort } from "@/lib/panierPort";

const P = (slug) => products.find((p) => p.slug === slug);
const settings = { boxtal: { enabled: true, pointRelaisPrice: 4.9 } };
let ok = 0, ko = 0;
function prix(lignes, { methode = "relais", remise = 0, country = "FR" } = {}) {
  const e = nouvelEtatPort();
  for (const [slug, prixU, qte = 1, g = 600] of lignes) ajouterLignePort(e, { product: P(slug), unitGrams: g, unitPrice: prixU, quantity: qte });
  const opts = optionsPort(e, { settings, deliveryMethod: methode, relaisCarrier: "MONR", relaisLabel: "Tabac", country, remise });
  return opts.map((o) => o.shipping_rate_data.fixed_amount.amount / 100);
}
function vrai(nom, cond) { if (cond) ok++; else { ko++; console.log("✗", nom); } }

const VERRES = ["verre-a-whisky-grave", "verre-a-whisky-fete-des-peres", "verre-a-cocktail-grave", "verre-a-vin-grave", "flute-a-champagne-gravee", "carafe-a-whisky-gravee", "verre-tumbler-cristal-grave", "verre-a-shot-grave"];
for (const s of VERRES) {
  vrai(`${s} existe`, !!P(s));
  vrai(`${s} porte relaisOffertDes 70`, Number(P(s)?.relaisOffertDes) === 70 && !P(s)?.freeShipThreshold);
  vrai(`${s} relais offert à 71,90 €`, prix([[s, 71.9, 1, 2000]])[0] === 0);
  vrai(`${s} relais payant à 64,90 €`, prix([[s, 64.9, 1, 1800]])[0] > 0);
  vrai(`${s} domicile payant à 150 €`, prix([[s, 150, 1, 2000]], { methode: "domicile" }).every((x) => x > 0));
}
vrai("70,00 € pile → relais offert", prix([["verre-a-vin-grave", 70]])[0] === 0);
vrai("code promo qui fait passer sous 70 € → relais payant", prix([["verre-a-vin-grave", 75]], { remise: 8 })[0] > 0);
vrai("verres + bijou (lettre) ≥ 70 € → relais offert", prix([["verre-a-vin-grave", 60], ["collier-coeur-grave", 20, 1, 72]])[0] === 0);
vrai("verres + bloc cristal → relais payant", prix([["verre-a-vin-grave", 60], ["cristal-photo-3d-vertical", 59.9, 1, 1100]])[0] > 0);
vrai("couverts enfants seuls ≥ 45 € → toujours offerts (domicile aussi)", prix([["couverts-enfants-personnalises", 50]], { methode: "domicile" })[0] === 0 || !P("couverts-enfants-personnalises"));
vrai("Europe → pas de relais offert", prix([["verre-a-vin-grave", 90]], { country: "BE" })[0] > 0);
console.log(`${ok} vérifications au vert, ${ko} en échec`);
if (ko) process.exit(1);
