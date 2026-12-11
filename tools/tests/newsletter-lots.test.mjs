// npm run test-newsletter-lots — campagne envoyée par lots : aucun doublon, un seul récapitulatif à la fin,
// anciennes clientes acceptées, gabarit « Noël » (mot du haut + encadré). Rien ne part : faux envoi, fausse base.
process.env.DATA_BACKEND = "firestore"; process.env.ADMIN_PASSWORD = "mot-de-passe-de-test-gerant";
const { fausse } = await import("./faux-firebase.mjs");
const { boite } = await import("./faux-mail.mjs");
let ok = 0, ko = 0;
const v = (nom, cond, detail = "") => { if (cond) { ok++; console.log("  ✓ " + nom); } else { ko++; console.log("  ✗ " + nom + (detail ? " — " + detail : "")); } };
const doc = (x) => ({ json: JSON.stringify(x), updatedAt: "" });
const inscrites = Array.from({ length: 10 }, (_, i) => ({ email: `i${i}@test.fr`, date: "2026-11-01" }));
fausse.docs["siteConfig/catalog__subscribers"] = doc(inscrites);
// Commandes (collection siteOrders) : une ancienne cliente non inscrite, une cliente annulée.
fausse.docs["siteOrders/a"] = { customerEmail: "ancienne@test.fr", status: "livree", createdAt: 1 };
fausse.docs["siteOrders/b"] = { customerEmail: "annulee@test.fr", status: "annulee", createdAt: 2 };
const { POST } = await import("../../src/app/api/admin/newsletter/route.js");
const { BRAND } = await import("../../src/lib/email.js");
const appel = async (corps) => { const r = await POST(new Request("http://local/api/admin/newsletter", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": process.env.ADMIN_PASSWORD }, body: JSON.stringify(corps) })); return { statut: r.status, ...(await r.json()) }; };
const base = { subject: "Noël : il est encore temps", heading: "Il est encore temps pour Noël", intro: "Texte", productSlugs: ["collier-3coeurs"], eyebrow: "Noël", encadre: { titre: "Choisissez votre livraison", lignes: [{ fort: "Livraison suivie", texte: "à domicile ou en point relais" }], lien: { label: "Offrir une carte cadeau", url: "/carte-cadeau" } }, campagneCle: "noel-test", sansRecap: true, clientesAussi: true };
const clients = () => boite.envois.filter((m) => m.to !== BRAND.contact).map((m) => m.to);
const recaps = () => boite.envois.filter((m) => m.to === BRAND.contact);

console.log("1. Premier lot");
let r = await appel({ ...base, recipients: ["i0@test.fr", "i1@test.fr", "i2@test.fr", "I2@test.fr ", "ancienne@test.fr", "annulee@test.fr", "inconnue@test.fr"] });
v("accepté", r.statut === 200 && r.ok, JSON.stringify(r));
v("inscrites + ancienne cliente servies, une fois chacune", JSON.stringify(clients().sort()) === JSON.stringify(["ancienne@test.fr", "i0@test.fr", "i1@test.fr", "i2@test.fr"]), clients().join(","));
v("cliente annulée et adresse inconnue écartées", !clients().includes("annulee@test.fr") && !clients().includes("inconnue@test.fr"));
v("aucun récapitulatif pendant les lots", recaps().length === 0);
const html = boite.envois[0].html;
v("gabarit : « Noël » au-dessus du titre, encadré et lien carte cadeau", /✦ Noël ✦/.test(html) && html.includes("Choisissez votre livraison") && html.includes("carte-cadeau") && !/✦ Nouveautés ✦/.test(html));
const camp = r.campaignId;

console.log("2. Le même lot relancé (double clic, lot rejoué)");
r = await appel({ ...base, campaignId: camp, recipients: ["i0@test.fr", "i1@test.fr", "i2@test.fr", "ancienne@test.fr"] });
v("rien ne repart", clients().length === 4 && r.sent === 0 && r.dejaServies === 4, JSON.stringify(r));

console.log("3. Lot coupé en route, puis relancé");
boite.couperApres = boite.envois.length + 2; // le « serveur » tombe après 2 envois
r = await appel({ ...base, campaignId: camp, recipients: ["i3@test.fr", "i4@test.fr", "i5@test.fr", "i6@test.fr"] });
v("2 partis, 2 en échec", r.sent === 2 && r.failed === 2, JSON.stringify(r));
boite.couperApres = 0;
r = await appel({ ...base, campaignId: camp, recipients: ["i3@test.fr", "i4@test.fr", "i5@test.fr", "i6@test.fr"] });
v("la relance ne sert que les 2 manquantes", r.sent === 2 && r.dejaServies === 2 && clients().length === 8, JSON.stringify(r));
v("aucune adresse servie deux fois", new Set(clients()).size === clients().length);

console.log("4. Dernier lot : une adresse en échec, un seul récapitulatif");
boite.echouer.add("i8@test.fr");
r = await appel({ ...base, campaignId: camp, recipients: ["i7@test.fr", "i8@test.fr", "i9@test.fr"], recapFinal: { total: 11 } });
v("2 partis, 1 échec", r.sent === 2 && r.failed === 1 && r.echecs[0] === "i8@test.fr", JSON.stringify(r));
v("UN seul récapitulatif à l'atelier", recaps().length === 1, String(recaps().length));
v("le récapitulatif dit 10 sur 11 et nomme l'adresse en échec", /10\/11/.test(recaps()[0]?.subject || "") && (recaps()[0]?.html || "").includes("i8@test.fr"), recaps()[0]?.subject);
v("une seule campagne pour les statistiques, avec toutes les adresses", (() => { const s = JSON.parse(fausse.docs["siteConfig/catalog__emailStats"].json); return Object.keys(s).length === 1 && s[camp].recipients.length === 11; })());
v("au total : 10 clientes servies, aucune deux fois", clients().length === 10 && new Set(clients()).size === 10);

console.log("5. L'envoi habituel (sans lots) ne change pas");
boite.echouer.clear();
const n = boite.envois.length;
r = await appel({ subject: "Nouveautés", intro: "x", productSlugs: ["collier-3coeurs"] });
v("part à toutes les inscrites, avec son récapitulatif", r.sent === 10 && boite.envois.length === n + 11 && /✦ Nouveautés ✦/.test(boite.envois[n].html), JSON.stringify(r));
r = await appel({ subject: "Sélection", intro: "x", productSlugs: ["collier-3coeurs"], recipients: ["ancienne@test.fr", "i0@test.fr"] });
v("sans « clientesAussi », une non-inscrite n'est pas servie", r.total === 1 && r.sent === 1, JSON.stringify(r));

console.log("6. Lettre programmée : les lots acceptés attendent l'heure, puis partent tout seuls");
{
  const S = await import("../../src/lib/stock.js");
  const { runLettresProgrammees } = await import("../../src/lib/lettreEnvoi.js");
  fausse.docs["siteConfig/catalog__subscribers"] = doc(Array.from({ length: 9 }, (_, i) => ({ email: `p${i}@test.fr`, date: "" })));
  const vraiMaintenant = Date.now; let decalage = 0; Date.now = () => vraiMaintenant() + decalage;
  const heure = Date.now() + 3600e3; // dans une heure
  await S.setSettings({ lettreProgrammee: { cle: "noel-prog", at: heure } });
  boite.envois.length = 0;
  const prog = { ...base, campagneCle: "noel-prog", campaignId: "cprog1" };
  const lots = [["p0@test.fr", "p1@test.fr", "p2@test.fr"], ["p3@test.fr", "p4@test.fr", "p5@test.fr"], ["p6@test.fr", "p7@test.fr", "p8@test.fr"]];
  let r1 = await appel({ ...prog, recipients: lots[0] }); await appel({ ...prog, recipients: lots[1] });
  await appel({ ...prog, recipients: lots[1] }); // le même lot accepté deux fois
  await appel({ ...prog, recipients: lots[2], recapFinal: { total: 9 } });
  v("lots acceptés avant l'heure : rangés, rien ne part", r1.programme === true && boite.envois.length === 0, JSON.stringify(r1));
  v("le même lot rangé deux fois ne compte qu'une fois", (await S.lireLettresProgrammees())["noel-prog"].lots.length === 3);
  await runLettresProgrammees();
  v("avant l'heure, la tâche n'envoie rien", boite.envois.length === 0);
  decalage = 2 * 3600e3; // l'heure est passée
  await Promise.all([runLettresProgrammees({ budgetMs: 1 }), runLettresProgrammees({ budgetMs: 1 })]); // deux serveurs en même temps
  v("deux passages en même temps : aucune adresse servie deux fois", new Set(clients()).size === clients().length && clients().length >= 3, clients().join(","));
  for (let i = 0; i < 6; i++) await runLettresProgrammees({ budgetMs: 1 });
  v("tous les lots sont partis, une fois par adresse", clients().length === 9 && new Set(clients()).size === 9, String(clients().length));
  v("UN seul récapitulatif, 9 sur 9", recaps().length === 1 && /9\/9/.test(recaps()[0].subject), recaps().map((m) => m.subject).join(" | "));
  await runLettresProgrammees(); await runLettresProgrammees();
  v("les passages suivants n'envoient plus rien", clients().length === 9 && recaps().length === 1);
  // Annulation : réglage effacé avant l'heure → rien ne part, même l'heure passée.
  decalage = 0; boite.envois.length = 0;
  await S.setSettings({ lettreProgrammee: { cle: "noel-annule", at: Date.now() + 3600e3 } });
  await appel({ ...base, campagneCle: "noel-annule", recipients: ["p0@test.fr", "p1@test.fr"] });
  await S.setSettings({ lettreProgrammee: { cle: "", at: 0 } });
  decalage = 2 * 3600e3; await runLettresProgrammees();
  v("réglage effacé : la lettre rangée ne part pas", boite.envois.length === 0, String(boite.envois.length));
  // Lot accepté APRÈS l'heure : il part tout de suite (comportement habituel).
  await S.setSettings({ lettreProgrammee: { cle: "noel-tard", at: Date.now() - 1000 } });
  const r2 = await appel({ ...base, campagneCle: "noel-tard", recipients: ["p0@test.fr"] });
  v("lot accepté après l'heure : envoyé tout de suite", r2.sent === 1 && !r2.programme, JSON.stringify(r2));
  // Texte corrigé après acceptation : appliqué à l'envoi, le reste intact.
  decalage = 0; boite.envois.length = 0;
  const avecTexte = { ...base, encadre: { titre: "Choisissez votre livraison", lignes: [{ fort: "Fabrication prioritaire", texte: "à cocher dans le panier : la date de dépôt s'affiche avant de payer" }] } };
  await S.setSettings({ lettreProgrammee: { cle: "noel-texte", at: Date.now() + 3600e3 } });
  await appel({ ...avecTexte, campagneCle: "noel-texte", recipients: ["p0@test.fr", "p1@test.fr"] });
  await S.setSettings({ lettreProgrammee: { cle: "noel-texte", at: Date.now() + 3600e3, remplacements: [{ de: "la date de dépôt", par: "la date d'envoi" }] } });
  decalage = 2 * 3600e3; await runLettresProgrammees({ budgetMs: 1 }); await runLettresProgrammees({ budgetMs: 1 });
  const h = boite.envois.filter((m) => m.to !== BRAND.contact).map((m) => m.html);
  v("texte corrigé à l'envoi : « date d'envoi », plus de « date de dépôt »", h.length === 2 && h.every((x) => x.includes("la date d&#39;envoi") || x.includes("la date d'envoi")) && h.every((x) => !x.includes("date de dépôt")), String(h.length));
  Date.now = vraiMaintenant;
}

console.log(`\n${ok} vérifications justes, ${ko} fausse(s)`);
process.exit(ko ? 1 : 0);
