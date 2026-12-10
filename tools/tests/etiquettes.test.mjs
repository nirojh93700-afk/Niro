// Étiquettes d'adresse (13/10/2026) : géométrie de la planche, choix des cases, contenu, et
// — si Chromium est là — la feuille imprimée réellement : 1 page A4, cases au bon millimètre.
import { FEUILLE, NB_CASES, FORMATS, choisirFormat, positions, modeEnvoi, adresseEtiquette, adresseCollee, travaux, placer, feuilleHtml, feuillePdf, textePdf, MODELES, modeleValide } from "@/lib/etiquettes";
import { jsPDF } from "jspdf";

let ok = 0, ko = 0;
const v = (c, m) => { if (c) ok++; else { ko++; console.log("✗", m); } };

// 1. géométrie : 5 mm entre les cases, la dernière case finit à 8 mm du bord droit et 26 mm du bas
v(FEUILLE.gx === 5 && FEUILLE.gy === 5, "écart de 5 mm entre les cases");
const p = positions();
v(p.length === 20 && NB_CASES === 20, "20 cases");
v(p[0].x === 7 && p[0].y === 26, "case 1 à 7 mm / 26 mm");
v(p[3].x + 45 === 202, "case 4 finit à 202 mm (8 mm du bord droit)");
v(p[19].y + 45 === 271, "case 20 finit à 271 mm (26 mm du bas)");

// 2. mode d'envoi
const dom = { ref: "A1", shippingMethod: "Livraison à domicile", shippingName: "Léa Martin", shippingAddress: { line1: "3 rue X", line2: "Bât. B", postal_code: "75001", city: "Paris", country: "FR" } };
v(modeEnvoi(dom).ok, "domicile → étiquette");
v(modeEnvoi({ ...dom, relaisPoint: "Mondial Relay — X" }).ok, "point relais → étiquette d'adresse aussi (29/10)");
v(modeEnvoi({ ...dom, shippingMethod: "Express Chronopost" }).ok, "express → étiquette d'adresse aussi");
v(modeEnvoi({ ...dom, shippingMethod: "Retrait en main propre" }).ok, "retrait → étiquette d'adresse aussi");
v(!modeEnvoi({ ...dom, shippingAddress: {} }).ok, "sans adresse → rien");

// 3. adresse au format La Poste
const a = adresseEtiquette({ ...dom, shippingAddress: { ...dom.shippingAddress, city: "Moliets-et-Maa", postal_code: "40660" } });
v(a.nom === "Léa Martin" && a.cpVille === "40660 MOLIETS-ET-MAA" && a.pays === "" && a.lignes.length === 2, "nom, 2 lignes, CP + VILLE en majuscules, pas de pays en France");
v(adresseEtiquette({ ...dom, shippingAddress: { ...dom.shippingAddress, country: "BE" } }).pays === "BELGIQUE", "pays hors France écrit en clair");

// 3 bis. adresse collée à la main (Etsy)
const ets = adresseCollee("LOUVAT Laure\n610 route des Sablons\n26740 MARSANNE\nFrance");
v(ets && modeEnvoi(ets).ok, "adresse collée → étiquette");
const ae = adresseEtiquette(ets);
v(ae.nom === "LOUVAT Laure" && ae.lignes.join("|") === "610 route des Sablons" && ae.cpVille === "26740 MARSANNE" && !ae.pays, "adresse collée bien découpée");
v(adresseCollee("une seule ligne") === null, "une seule ligne → rien");

// 4. travaux + placement sur les cases libres
const b = { ...dom, ref: "B2" }, relais = { ...dom, ref: "R3", relaisPoint: "x" };
v(travaux([dom, relais, b], "meme").length === 3, "le point relais a aussi son étiquette (29/10)");
v(travaux([dom, { ...dom, shippingAddress: {} }, b], "meme").length === 2, "une commande sans adresse est ignorée");
v(travaux([dom, b], "apart").length === 4, "expéditeur à part = 2 cases par envoi");
const used = new Array(20).fill(false); used[0] = used[1] = used[2] = true; used[5] = true;
const pl = placer(travaux([dom, b, dom], "meme"), used);
v(pl.places.map((x) => x.case).join(",") === "3,4,6", "cases libres sautent les cases utilisées (4, 5, 7)");
v(pl.libresApres === 13 && pl.manque === 0, "13 cases libres après");
v(placer(travaux([dom, b], "apart"), new Array(20).fill(true).map((x, i) => i < 18)).manque === 2, "manque signalé quand la feuille est pleine");

// 5. le document imprimé : échappement + positions
const html = feuilleHtml(placer(travaux([{ ...dom, shippingName: "<b>Jo</b>" }], "meme"), used).places, "Niv Création\n6 rue d'Armaillé\n75017 PARIS");
v(html.includes("&lt;b&gt;Jo&lt;/b&gt;") && !html.includes("<b>Jo</b>"), "le nom est échappé");
v(html.includes("left:157mm;top:26mm"), "1re étiquette en case 4 (157 mm ; 26 mm)");
v(html.includes("@page{size:210mm 297mm;margin:0}"), "page A4 sans marge");

// 5 bis. le PDF de l'iPhone (14/10/2026) : A4, une page, texte posé dans la bonne case
v(textePdf("Łukasz Œuvre ’é") === "Lukasz Œuvre ’é", "caractères hors police : accent retiré, le reste gardé");
const dp = feuillePdf(jsPDF, placer(travaux([dom, b], "apart"), used).places, "Niv Création\n6 rue d'Armaillé\n75017 PARIS");
v(dp.getNumberOfPages() === 1, "PDF : 1 page");
v(Math.round(dp.internal.pageSize.getWidth()) === 210 && Math.round(dp.internal.pageSize.getHeight()) === 297, "PDF : format A4");
const src = dp.output();
v(/BT\s*\/F\d+ [\d.]+ Tf\s*[\d.]+ TL\s*[\d.]+ g\s*\(DESTINATAIRE\)/.test(src) || src.includes("(DESTINATAIRE)"), "PDF : étiquette destinataire écrite");
// case 4 (x = 157 mm + 3 mm de marge intérieure = 160 mm = 453,5 pt)
v(/453\.5\d* [\d.]+ Td\s*\(DESTINATAIRE\)/.test(src), "PDF : 1re étiquette en case 4 (160 mm du bord gauche)");
v(/EXP.{1,4}DITEUR/.test(src), "PDF : étiquette expéditeur à part");

// 5 quater. n° de commande : absent par défaut, présent seulement si demandé (14/10/2026)
const sansRef = feuilleHtml(placer(travaux([dom], "non"), used).places, "Niv");
v(!sansRef.includes("Commande #"), "par défaut : pas de n° de commande, seulement l'adresse");
v(feuilleHtml(placer(travaux([dom], "non", true), used).places, "Niv").includes("Commande #A1"), "case cochée : n° de commande en bas");
v(feuilleHtml(placer(travaux([dom], "meme", true), used).places, "Niv").match(/Exp\. :.*Commande #A1/s), "avec expéditeur ET n° : les deux en bas");
v(!feuillePdf(jsPDF, placer(travaux([dom], "non"), used).places, "Niv").output().includes("Commande"), "PDF par défaut : pas de n° de commande");
v(feuillePdf(jsPDF, placer(travaux([dom], "non", true), used).places, "Niv").output().includes("(Commande #A1)"), "PDF case cochée : n° de commande");

// 5 ter. le logo en petit (14/10/2026) : présent dans la page et dans le PDF, 1 seule fois dans le fichier
import fs from "node:fs";
const logoJpg = "data:image/jpeg;base64," + fs.readFileSync(new URL("../../docs/maquettes/assets/logo-source.jpg", import.meta.url)).toString("base64");
const logo = { data: logoJpg, w: 1376, h: 768 };
v(feuilleHtml(placer(travaux([dom], "meme"), used).places, "Niv", logoJpg).includes('class="logo"'), "HTML : logo posé sur l'étiquette");
const dl = feuillePdf(jsPDF, placer(travaux([dom, b, dom, b], "meme"), used).places, "Niv Création\n6 rue d'Armaillé\n75017 PARIS", logo);
const srcL = dl.output();
v((srcL.match(/\/Subtype \/Image/g) || []).length === 1, "PDF : le logo n'est rangé qu'une fois dans le fichier");
v((srcL.match(/\/I\d+ Do/g) || []).length === 4, "PDF : logo dessiné sur les 4 étiquettes");
v(dl.getNumberOfPages() === 1, "PDF avec logo : 1 page");

// 5 quinquies. les styles d'étiquette (14/10/2026) : la version simple reste, 3 modèles en plus
v(MODELES.map((m) => m.id).join(",") === "actuel,ecrin,bandeau,sobre" && modeleValide("x") === "actuel", "4 styles, inconnu → simple");
const longue = { ...dom, ref: "L9", shippingName: "Jean-Baptiste Lefèvre-Dupont", shippingAddress: { line1: "Résidence Les Coteaux, appartement 214", line2: "4 allée du Château-d'Eau", postal_code: "78270", city: "Bonnières-sur-Seine", country: "BE" } };
for (const m of ["ecrin", "bandeau", "sobre"]) {
  const h = feuilleHtml(placer(travaux([dom], "meme", true), used).places, "Niv", logoJpg, m);
  v(h.includes(`mz-${m}`) && h.includes("Commande #A1") && h.includes('class="logo"'), `HTML ${m} : modèle, n° et logo`);
  const d = feuillePdf(jsPDF, placer(travaux([dom, longue], "apart", true), used).places, "Niv Création\n6 rue d'Armaillé\n75017 PARIS", logo, m);
  const o = d.output();
  v(d.getNumberOfPages() === 1 && o.includes("(78270 BONNI") && o.includes("(Commande #L9)") && (o.match(/\/I\d+ Do/g) || []).length === 4, `PDF ${m} : 1 page, adresse, n°, logo sur les 4 étiquettes`);
}
v(feuillePdf(jsPDF, placer(travaux([dom], "non"), used).places, "Niv", logo, "bandeau").output().includes("NIVCREATION.FR"), "PDF bandeau : nivcreation.fr");
v(feuillePdf(jsPDF, placer(travaux([dom], "non"), used).places, "Niv", logo, "sobre").output().includes("Merci pour votre commande"), "PDF sobre : merci");

// 6. rendu réel : Chromium imprime 1 page, et la 1re étiquette tombe à sa place
let pw = null;
try { pw = await import("playwright-core"); } catch { console.log("(Playwright absent : rendu réel non testé)"); }
if (pw) {
  const b2 = await pw.chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" })
    .catch(() => pw.chromium.launch()).catch(() => pw.chromium.launch({ executablePath: "/opt/pw-browsers/chromium" })).catch(() => null);
  if (b2) {
    const page = await b2.newPage();
    const tout = feuilleHtml(placer(travaux(new Array(20).fill(dom), "meme"), new Array(20).fill(false)).places, "Niv Création\n6 rue d'Armaillé\n75017 PARIS", logoJpg);
    await page.setContent(tout);
    await page.emulateMedia({ media: "print" });
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    v(pages === 1, `20 étiquettes = 1 seule page A4 (trouvé ${pages})`);
    const r = await page.evaluate(() => { const mm = 96 / 25.4; const e = [...document.querySelectorAll(".etq")]; return { n: e.length, x: e[19].getBoundingClientRect().left / mm, y: e[19].getBoundingClientRect().top / mm, w: e[0].getBoundingClientRect().width / mm, deb: e.some((x) => x.scrollHeight > x.clientHeight + 1) }; });
    v(r.n === 20 && Math.abs(r.x - 157) < 0.2 && Math.abs(r.y - 226) < 0.2 && Math.abs(r.w - 45) < 0.1, `case 20 à 157 / 226 mm, 45 mm de large (trouvé ${r.x.toFixed(1)} / ${r.y.toFixed(1)} / ${r.w.toFixed(1)})`);
    v(!r.deb, "aucune adresse ne déborde de son étiquette");
    for (const m of ["ecrin", "bandeau", "sobre"]) {
      const jobs = travaux([longue, dom, { ...longue, shippingAddress: { ...longue.shippingAddress, line2: "Escalier C, porte gauche, au fond de la cour" } }], "meme", true);
      await page.setContent(feuilleHtml(placer(jobs, new Array(20).fill(false)).places, "Niv Création\n6 rue d'Armaillé\n75017 PARIS", logoJpg, m));
      await page.waitForTimeout(50);
      const deb = await page.evaluate(() => [...document.querySelectorAll(".mz")].map((e) => { const c = e.querySelector(".main") || e; return c.scrollHeight > c.clientHeight + 1; }));
      v(deb.length === 3 && !deb.some(Boolean), `${m} : les adresses longues tiennent (resserrées)`);
      const pdfM = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      v((pdfM.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length === 1, `${m} : 1 page A4`);
    }
    await b2.close();
  }
}
// 7. FORMAT TIMBRE POSTAL (10/12/2026) : planches de 24 étiquettes 63,5 × 33,9 mm (Avery L7159).
v(Object.keys(FORMATS).join(",") === "actuel,timbre", "2 formats : actuelles + timbre postal");
choisirFormat("timbre");
v(NB_CASES === 24 && FEUILLE.cols === 3 && FEUILLE.rows === 8, "timbre : 24 cases (3 × 8)");
v(Math.abs(FEUILLE.gx - 2.5) < 0.001 && Math.abs(FEUILLE.gy) < 0.001, `timbre : 2,5 mm entre colonnes, 0 entre lignes (trouvé ${FEUILLE.gx} / ${FEUILLE.gy})`);
const pt = positions();
v(pt.length === 24 && pt[0].x === 7.2 && pt[0].y === 12.9, "timbre : case 1 à 7,2 / 12,9 mm");
v(Math.abs(pt[23].x + 63.5 - 202.7) < 0.01 && Math.abs(pt[23].y + 33.9 - 284.1) < 0.01, "timbre : case 24 finit à 202,7 / 284,1 mm");
const u24 = new Array(24).fill(false); u24[0] = true;
const p24 = placer(travaux(new Array(30).fill(dom), "non"), u24);
v(p24.places.length === 23 && p24.manque === 7 && p24.places[0].case === 1, "timbre : 23 cases libres, 7 qui manquent");
v(!feuilleHtml(placer(travaux([dom], "meme"), new Array(24).fill(false)).places, "Niv", logoJpg).includes('class="logo"'), "timbre : sans logo (pas la place)");
v(feuilleHtml(placer(travaux([dom], "meme"), new Array(24).fill(false)).places, "Niv").includes("width:63.5mm;height:33.9mm"), "timbre : étiquette 63,5 × 33,9 mm");
for (const m of ["actuel", "ecrin", "bandeau", "sobre"]) {
  const d = feuillePdf(jsPDF, placer(travaux(new Array(24).fill(longue), "meme", true), new Array(24).fill(false)).places, "Niv Création\n6 rue d'Armaillé\n75017 PARIS", logo, m);
  const o = d.output();
  v(d.getNumberOfPages() === 1 && o.includes("(78270 BONNI") && !(o.match(/\/I\d+ Do/g) || []).length, `PDF timbre ${m} : 1 page, adresse, sans logo`);
}
if (pw) {
  const b3 = await pw.chromium.launch().catch(() => pw.chromium.launch({ executablePath: "/opt/pw-browsers/chromium" })).catch(() => null);
  if (b3) {
    const page = await b3.newPage();
    await page.emulateMedia({ media: "print" });
    for (const m of ["actuel", "ecrin", "bandeau", "sobre"]) {
      const jobs = travaux([...new Array(20).fill(dom), longue, longue, { ...longue, shippingAddress: { ...longue.shippingAddress, line2: "Escalier C, porte gauche, au fond de la cour" } }, dom], "meme", true);
      await page.setContent(feuilleHtml(placer(jobs, new Array(24).fill(false)).places, "Niv Création\n6 rue d'Armaillé\n75017 PARIS", logoJpg, m));
      await page.waitForTimeout(60);
      const r = await page.evaluate(() => { const mm = 96 / 25.4; const e = [...document.querySelectorAll(".etq")]; const der = e[23].getBoundingClientRect();
        const deb = e.map((x) => { const c = x.querySelector(".mz .main") || x.querySelector(".mz") || x; return c.scrollHeight > c.clientHeight + 1; });
        return { n: e.length, x: der.left / mm, y: der.top / mm, w: der.width / mm, h: der.height / mm, deb: deb.some(Boolean) }; });
      v(r.n === 24 && Math.abs(r.x - 139.2) < 0.2 && Math.abs(r.y - 250.2) < 0.2 && Math.abs(r.w - 63.5) < 0.1 && Math.abs(r.h - 33.9) < 0.1, `timbre ${m} : case 24 à 139,2 / 250,2 mm, 63,5 × 33,9 (trouvé ${r.x.toFixed(1)} / ${r.y.toFixed(1)} / ${r.w.toFixed(1)} × ${r.h.toFixed(1)})`);
      v(!r.deb, `timbre ${m} : aucune adresse ne déborde`);
      const pdfT = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      v((pdfT.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length === 1, `timbre ${m} : 24 étiquettes = 1 page A4`);
      if (process.env.ETQ_GARDER) fs.writeFileSync(`${process.env.ETQ_GARDER}/timbre-${m}.pdf`, pdfT);
    }
    await b3.close();
  }
}
choisirFormat("actuel");
v(NB_CASES === 20 && FEUILLE.w === 45 && FEUILLE.gx === 5 && FEUILLE.gy === 5, "retour au format actuel : 20 cases 45 mm, 5 mm entre les cases");

console.log(`${ok}/${ok + ko} vérifications au vert`);
if (ko) process.exit(1);
