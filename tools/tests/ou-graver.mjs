// OÙ GRAVER (29/11/2026, gérant : « il faut que je vois où graver … tu dois regarder si c'est fait comme ça pour les
// produits »). Chaque produit gravable doit avoir, dans Gestion, un visuel qui montre l'endroit de la gravure :
// 3D, carnet / marque-pages / gobelet redessinés, créateur (image enregistrée), cristal, verre face / fond, zone de
// gravure de la fiche (image composée à la commande), ou ApercuBijou (photo avec l'endroit entouré + gravure à plat).
// Et pour ApercuBijou, chaque photo de couleur doit avoir sa zone relevée, sauf la liste FERMÉE ci-dessous.
import assert from "node:assert/strict";
import { products } from "../../src/lib/products.js";
import { aEmplacement } from "../../src/lib/apercuCote.js";
import { photoCommandee } from "../../src/lib/detailProduit.js";
import { aApercuBijou, zonesDe, champsTexte, sansChamp, aZoneEngrave, PIECES } from "../../src/lib/ouGraver.js";

const a3D = (p) => Boolean(p && !p.model3d && (p.engrave3d || p.engraveHeart3d || p.engraveBook3d || p.engraveEnvelope3d
  || p.engravePlate3d || p.engraveGourmette3d || p.engraveSilicone3d || p.engraveLeather3d || p.engraveBar3d));

// Produits dont la photo n'a PAS de zone relevée (l'intitulé du champ dit l'endroit). N'en ajouter qu'en le disant
// au gérant ; quand une zone est relevée, retirer le produit d'ici.
const SANS_ZONE = [
  "bracelet-empreinte-pied-bebe", // endroit à demander au gérant (29/11)
  "bracelet-homme-perles-tresse", "cle-usb-bois-coffret",
  "numero-table-arches-bohemes", "numero-table-eucalyptus", "numero-table-feuillage", "numero-table-arche-geometrique",
  "etiquette-serviette-initiales", "ronds-de-serviette-bois", "menu-de-mariage-bois-grave",
  "puzzle-foret", "puzzle-savane", "puzzle-australie", "puzzle-animaux-amerique", "puzzle-dinosaures", "puzzle-vehicules-secours",
  "puzzle-camping", "puzzle-jardin-enchante", "puzzle-fruits-legumes",
  "plaque-de-porte-enfant", "cristal-deja-grave", "couverts-enfants-personnalises",
  "arbre-de-vie-lumineux", "veilleuse-arbre-de-vie-ronde", "veilleuse-arbre-de-vie-prenom", "bougeoir-fleur-de-lotus",
  "support-telephone-bois-ajoure", "plaque-de-naissance", "plaque-de-naissance-coeur",
];

let n = 0;
const sansVisuel = [], sansZone = [];
for (const p of products) {
  if (sansChamp(p) && !PIECES[p.slug]) { n++; continue; } // rien à graver : ApercuBijou le dit (ou rien à montrer)
  const ok = p.carnet || p.marquePages || p.gobeletParcours || p.createur || a3D(p) || p.crystal3d || aEmplacement(p) || aZoneEngrave(p) || aApercuBijou(p);
  if (!ok) sansVisuel.push(p.slug);
  n++;
  if (!aApercuBijou(p) || a3D(p) || !champsTexte(p).length || SANS_ZONE.includes(p.slug) || PIECES[p.slug]?.inconnu) continue;
  const titres = (p.variants || []).length ? p.variants.map((v) => v.title) : [""];
  for (const t of titres) {
    const img = photoCommandee(null, p.slug, t)?.image || p.images?.[0];
    if (!zonesDe(img).length) sansZone.push(`${p.slug} · ${t} (${String(img).split("/").pop()})`);
    n++;
  }
}
assert.deepEqual(sansVisuel, [], `Produits gravables sans visuel « où graver » dans Gestion : ${sansVisuel.join(", ")}`);
assert.deepEqual(sansZone, [], `Photos sans zone de gravure relevée (src/lib/ouGraver.js, ZONES) :\n  ${sansZone.join("\n  ")}`);
for (const s of SANS_ZONE) assert.ok(products.some((p) => p.slug === s), `SANS_ZONE : ${s} n'existe plus, le retirer`);
console.log(`ou-graver : ${n} vérifications OK (${SANS_ZONE.length} produits sans zone, endroit dit par l'intitulé)`);
