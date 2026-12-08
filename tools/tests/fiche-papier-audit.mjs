// Audit de la FICHE PAPIER sur de vraies commandes (08/12/2026, gérant, 0YKUM4A8 : « elle est où l'image ? »).
// Usage : node --import ./tools/alias-register.mjs tools/tests/fiche-papier-audit.mjs <commandes.json> [--tout]
// Signale : pièce gravée sans image, pièce sans aucune consigne, option du colis mal écrite (« oui », sans nom).
import fs from "fs";
import { piecesDe } from "@/lib/fichePapier";
const d = JSON.parse(fs.readFileSync(process.argv[2], "utf8")); const L = d.orders || d;
const tout = process.argv.includes("--tout");
let n = 0, pb = 0; const parType = {};
for (const o of L) {
  if (o.test) continue;
  if (!tout && !["a_preparer", "en_gravure"].includes(o.status)) continue;
  n++;
  let r; try { r = piecesDe(o); } catch (e) { console.log(`✗ ${o.ref} : la fiche plante (${e.message})`); pb++; continue; }
  const lignes = [];
  r.pieces.forEach((p) => {
    const vide = !p.textes.length && !p.infos.length;
    if (!p.textes.length && !p.visuel && !(p.photos || []).length && !r.fichiers.length && !(o.imagesEchangees || []).length) lignes.push(`pas d'image : ${p.nom}${p.chip ? ` (${p.chip})` : ""}`);
    if (vide) lignes.push(`aucune consigne : ${p.nom}${p.chip ? ` (${p.chip})` : ""}`);
  });
  r.options.forEach((x) => { const t = x?.t; if (!t || /^(\d+ × )?(oui|non)$/i.test(t) || /^(\d+ × )?couleur /i.test(t)) lignes.push(`option mal écrite : « ${t} »`); });
  if (lignes.length) { pb++; console.log(`• ${o.ref} (${o.status})`); lignes.forEach((l) => { console.log("    " + l); const k = l.split(" : ")[0]; parType[k] = (parType[k] || 0) + 1; }); }
}
console.log(`\n${n} commandes passées, ${pb} avec un manque`, JSON.stringify(parType));
