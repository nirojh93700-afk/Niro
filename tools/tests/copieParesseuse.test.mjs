// npm run test-copie — la copie « à la demande » de la base du site (src/lib/copieParesseuse.js) et son
// usage dans src/lib/stock.js, avec une fausse base Firestore en mémoire.
process.env.DATA_BACKEND = "firestore";
const { copieParesseuse } = await import("../../src/lib/copieParesseuse.js");
const { fausse } = await import("./faux-firebase.mjs");
let ok = 0, ko = 0;
const v = (nom, cond, detail = "") => { if (cond) { ok++; console.log("  ✓ " + nom); } else { ko++; console.log("  ✗ " + nom + (detail ? " — " + detail : "")); } };
const J = (x) => JSON.stringify(x);

console.log("1. La copie à la demande se comporte comme une copie complète");
{
  const source = { reglages: { a: 1, liste: [1, 2] }, avis: { x: [{ n: 5 }] }, vide: null, zero: 0, texte: "bonjour" };
  const gel = J(source);
  const c = copieParesseuse(source);
  v("mêmes clés, même ordre", J(Object.keys(c)) === J(Object.keys(source)));
  v("même contenu", J(c) === gel);
  const c2 = copieParesseuse(source);
  c2.reglages.a = 99; c2.reglages.liste.push(3); c2.avis.x[0].n = 0;
  v("modifier la copie ne touche pas la source", J(source) === gel);
  v("la modification reste dans la copie", c2.reglages.a === 99 && c2.reglages.liste.length === 3);
  v("deux lectures de la même section rendent le même objet", c2.reglages === c2.reglages);
  const c3 = copieParesseuse(source);
  c3.nouveau = { n: 1 }; c3.reglages = { remplace: true }; delete c3.avis;
  v("ajouter, remplacer, supprimer une section", c3.nouveau.n === 1 && c3.reglages.remplace === true && !("avis" in c3) && J(source) === gel);
  v("« in », valeurs nulles et zéro", "vide" in c3 && c3.vide === null && c3.zero === 0 && c3.texte === "bonjour");
  const c4 = copieParesseuse(source); c4.absente = c4.absente || {}; c4.absente.k = 1; c4.reglages.b = 2;
  v("étalement { ...copie } et Object.entries", J({ ...c4 }) === J({ ...source, reglages: { a: 1, liste: [1, 2], b: 2 }, absente: { k: 1 } }) && Object.entries(c4).length === 6);
  v("structuredClone de la copie", J(structuredClone(copieParesseuse(source))) === gel);
  v("source vide ou absente", J(copieParesseuse(null)) === "{}" && J(copieParesseuse({})) === "{}");
  let lus = 0; const espion = {}; for (const k of ["a", "b", "c"]) Object.defineProperty(espion, k, { enumerable: true, get() { lus++; return { k }; } });
  const c5 = copieParesseuse(espion); c5.b; c5.b;
  v("seule la section lue est recopiée, une seule fois", lus === 1, "lectures " + lus);
}

console.log("2. Dans le site (stock.js) avec une fausse base");
{
  const doc = (v) => ({ json: JSON.stringify(v), updatedAt: "" });
  const lire = (section) => JSON.parse(fausse.docs["siteConfig/catalog__" + section].json);
  fausse.docs["siteConfig/catalog__favoris"] = doc({ "a@test.fr": { slugs: ["collier"], at: 1 } });
  fausse.docs["siteConfig/catalog__settings"] = doc({ color: "or" });
  fausse.docs["siteConfig/catalog__promoCodes"] = doc({ NOEL: { type: "percent", value: 10 } });
  fausse.docs["siteConfig/catalog__images"] = doc({ collier: ["/produits/a.jpg"] });
  fausse.docs["siteConfig/catalog__gros"] = doc({ t: "x".repeat(200000) });
  fausse.docs["siteConfig/autre"] = doc({ ignore: true });
  const S = await import("../../src/lib/stock.js");

  // Lectures ordinaires (mémoire de 60 s) : getImageOverrides, getPromoCodes, getSettings.
  fausse.delaiMs = 40; fausse.lectures = 0;
  const r = await Promise.all(Array.from({ length: 12 }, () => S.getImageOverrides()));
  v("12 lectures en même temps = 1 seule lecture de la base", fausse.lectures === 1, "lectures " + fausse.lectures);
  v("chacune reçoit le bon contenu", r.every((x) => J(x) === J({ collier: ["/produits/a.jpg"] })), J(r[0]));
  await S.getImageOverrides(); await S.getSettings(); await S.getPromoCodes();
  v("lectures suivantes servies par la mémoire", fausse.lectures === 1, "lectures " + fausse.lectures);
  fausse.delaiMs = 0;

  const p1 = await S.getPromoCodes(); p1.NOEL.value = 99; p1.PIRATE = { type: "percent", value: 100 };
  const p2 = await S.getPromoCodes();
  v("modifier ce qu'on a lu ne change pas la mémoire du site", p2.NOEL.value === 10 && !p2.PIRATE, J(p2));
  v("la base n'a pas bougé non plus", lire("promoCodes").NOEL.value === 10);

  // Lecture « fraîche » puis écriture d'une section (favoris).
  const avantGros = fausse.docs["siteConfig/catalog__gros"].json, avantReglages = fausse.docs["siteConfig/catalog__settings"].json;
  const t = await S.toggleFavori("a@test.fr", "verre");
  v("écriture : le favori est ajouté", t.ok && J(t.slugs) === J(["collier", "verre"]), J(t));
  v("écriture : visible à la lecture suivante", J(await S.getFavoris("a@test.fr")) === J(["collier", "verre"]));
  v("écriture : seule la section modifiée est écrite", fausse.docs["siteConfig/catalog__gros"].json === avantGros && fausse.docs["siteConfig/catalog__settings"].json === avantReglages);
  v("écriture : la base contient le favori", lire("favoris")["a@test.fr"].slugs.length === 2);
  v("après une écriture, les autres sections en mémoire sont intactes", (await S.getPromoCodes()).NOEL.value === 10 && J(await S.getImageOverrides()) === J({ collier: ["/produits/a.jpg"] }));

  // Une autre instance du site écrit dans la base : la mémoire ne le sait pas, une écriture le voit.
  fausse.docs["siteConfig/catalog__favoris"] = doc({ "a@test.fr": { slugs: ["collier", "verre", "carafe"], at: 2 } });
  fausse.docs["siteConfig/catalog__promoCodes"] = doc({ NOEL: { type: "percent", value: 15 } });
  v("mémoire (60 s) : pas encore au courant du changement fait ailleurs", (await S.getPromoCodes()).NOEL.value === 10);
  const t2 = await S.toggleFavori("a@test.fr", "cristal");
  v("écriture après une autre instance : rien n'est perdu", J(t2.slugs) === J(["collier", "verre", "carafe", "cristal"]), J(t2.slugs));
  v("la relecture de l'écriture a rafraîchi la mémoire", (await S.getPromoCodes()).NOEL.value === 15);
  v("le changement fait ailleurs n'a pas été réécrit par-dessus", lire("promoCodes").NOEL.value === 15);

  // Réglages : écriture sans liste de sections (comparaison avec la mémoire).
  const e0 = fausse.ecritures; const avantFav = fausse.docs["siteConfig/catalog__favoris"].json;
  await S.setSettings({ color: "encre" });
  v("réglages : enregistrés", lire("settings").color === "encre" && (await S.getSettings()).color === "encre");
  v("réglages : aucune autre section réécrite", fausse.docs["siteConfig/catalog__favoris"].json === avantFav && fausse.docs["siteConfig/catalog__gros"].json === avantGros && fausse.ecritures === e0 + 1);

  // Deux écritures en même temps sur deux sections différentes : aucune n'efface l'autre.
  await Promise.all([S.toggleFavori("b@test.fr", "puzzle"), S.setSettings({ color: "creme" })]);
  v("deux écritures en même temps : les deux sont gardées", J(await S.getFavoris("b@test.fr")) === J(["puzzle"]) && (await S.getSettings()).color === "creme" && lire("favoris")["a@test.fr"].slugs.length === 4);

  // Une lecture ordinaire en cours ne doit pas servir de réponse à une lecture fraîche.
  const S2 = S; fausse.delaiMs = 60;
  const expire = Date.now; const t0 = Date.now(); Date.now = () => expire() + 61000; // mémoire périmée
  const ordinaire = S2.getPromoCodes();
  Date.now = expire;
  await new Promise((r) => setTimeout(r, 15));
  fausse.docs["siteConfig/catalog__favoris"] = doc({ "c@test.fr": { slugs: ["marque-page"], at: 3 } });
  const fraiche = await S2.getFavoris("c@test.fr"); await ordinaire; fausse.delaiMs = 0;
  v("une lecture fraîche ne reprend pas une relecture déjà partie", J(fraiche) === J(["marque-page"]), J(fraiche));
}

console.log("3. Temps de calcul (base de 6 Mo, 38 lectures = une fiche produit)");
{
  const base = { settings: { a: 1 }, images: {}, promos: {}, overrides: {}, visibilite: {}, reviews: {} };
  for (let i = 0; i < 300; i++) base.images["p" + i] = ["/produits/x" + i + ".jpg"];
  for (const k of ["bat", "comms", "emailStats", "logins", "prospects", "hub"]) { base[k] = {}; for (let i = 0; i < 2500; i++) base[k]["c" + i] = { at: i, texte: "message client ".repeat(25), liste: [i, i + 1] }; }
  const mo = (J(base).length / 1e6).toFixed(1);
  let t0 = performance.now(); for (let i = 0; i < 38; i++) { const c = structuredClone(base); c.settings; c.images; c.promos; }
  const avant = performance.now() - t0;
  t0 = performance.now(); for (let i = 0; i < 38; i++) { const c = copieParesseuse(base); c.settings; c.images; c.promos; }
  const apres = performance.now() - t0;
  console.log(`  base ${mo} Mo · avant : ${avant.toFixed(0)} ms · après : ${apres.toFixed(1)} ms`);
  v("au moins 20 fois plus rapide", avant / apres > 20, (avant / apres).toFixed(0) + " fois");
}

console.log(`\n${ok} vérifications justes, ${ko} fausse(s)`);
process.exit(ko ? 1 : 0);
