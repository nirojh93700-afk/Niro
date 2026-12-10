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

console.log(`\n${ok} vérifications justes, ${ko} fausse(s)`);
process.exit(ko ? 1 : 0);
