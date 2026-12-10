// npm run test-apercus — page Gestion « Aperçus à envoyer » (10/12/2026).
import { piecesAvecPhoto, etatFil, classerApercus } from "@/lib/apercus";
let ok = 0, ko = 0;
const t = (nom, c) => { if (c) ok++; else { ko++; console.log("✗", nom); } };
const now = Date.parse("2026-12-10T12:00:00Z");
const cmd = (ref, extra = {}) => ({ id: "id-" + ref, ref, status: "a_preparer", createdAt: "2026-12-09T10:00:00Z", items: [{ name: "Article" }], ...extra });
const photo = { spec: [{ name: "Verre à vin gravé", fields: { mode: "photo", photo: "/api/img/AAAAAAAAAA" }, previewImage: "/api/img/BBBBBBBBBB" }] };
const texte = { spec: [{ name: "Verre à vin gravé", fields: { mode: "texte", texte: "Marie" }, previewImage: "/api/img/CCCCCCCCCC" }] };

t("sans photo exclue (aperçu du site seul)", piecesAvecPhoto(cmd("A", texte)).length === 0);
const p = piecesAvecPhoto(cmd("B", photo))[0];
t("photo de la cliente + aperçu", p.photo === "/api/img/AAAAAAAAAA" && p.apercu === "/api/img/BBBBBBBBBB");
t("carnet encodé (logo dans cn)", piecesAvecPhoto(cmd("C", { spec: [{ name: "Carnet", fields: { cn: JSON.stringify({ v: { face: { milieu: { src: "/api/img/DDDDDDDDDD" } } } }) } }] }))[0].photo === "/api/img/DDDDDDDDDD");
t("devis avec logo", piecesAvecPhoto(cmd("D", { items: [{ name: "Gravure de votre logo sur la plaque" }] })).length === 1);
t("devis : modèle du site exclu", piecesAvecPhoto(cmd("F", { items: [{ name: "Gravure de votre modèle : dessin (fleurs)" }] })).length === 0);
t("devis sans image", piecesAvecPhoto(cmd("E", { items: [{ name: "Bracelet" }] })).length === 0);

const ap = { from: "atelier", text: "Voici l'aperçu", image: "/api/img/x", at: 10 };
t("fil vide → à envoyer", etatFil(null) === "a_envoyer");
t("message sans image → à envoyer", etatFil({ messages: [{ from: "atelier", text: "Bonjour", at: 1 }] }) === "a_envoyer");
t("aperçu sans réponse → attente", etatFil({ messages: [ap] }) === "attente");
t("réponse après aperçu → relire", etatFil({ status: "modif_demandee", messages: [ap, { from: "cliente", text: "Où en est mon colis ?", at: 20 }] }) === "relire");
t("validé → validés", etatFil({ messages: [ap, { from: "cliente", decision: "valide", at: 20 }] }) === "valide");
t("validé puis réponse → relire", etatFil({ messages: [ap, { from: "cliente", decision: "valide", at: 20 }, { from: "cliente", text: "suivi ?", at: 30 }] }) === "relire");
t("validé puis atelier → validés", etatFil({ messages: [ap, { from: "cliente", decision: "valide", at: 20 }, { from: "atelier", text: "Merci", at: 30 }] }) === "valide");
t("réponse puis nouvel aperçu → attente", etatFil({ messages: [ap, { from: "cliente", text: "plus grand", at: 20 }, { ...ap, at: 30 }] }) === "attente");

const g = classerApercus([
  cmd("T1", { ...photo, test: true }),
  cmd("X1", { ...photo, status: "expediee" }),
  cmd("N1", texte),
  cmd("L1", { ...photo, createdAt: "2026-12-02T10:00:00Z" }),
  cmd("E1", { ...photo, shippingMethod: "Express Chronopost — 24/48 h" }),
  cmd("S1", photo),
  cmd("V1", photo), cmd("R1", photo), cmd("W1", photo),
  cmd("Q1", { items: [{ name: "Décoration de Noël — pieds de bébé" }] }),
], { "id-V1": { messages: [ap, { from: "cliente", decision: "valide", at: 20 }] }, "id-R1": { messages: [ap, { from: "cliente", text: "?", at: 20 }] }, "id-W1": { messages: [ap] }, "id-Q1": { messages: [ap] } }, now);
t("test / expédiée / sans photo exclues", ![...g.a_envoyer, ...g.attente].some((x) => ["T1", "X1", "N1"].includes(x.ref)));
t("express en tête", g.a_envoyer[0].ref === "E1");
t("puis la plus ancienne limite", g.a_envoyer[1].ref === "L1");
t("urgence aujourd'hui (limite passée)", g.a_envoyer[1].urgence === "today");
t("groupes", g.valide[0]?.ref === "V1" && g.relire[0]?.ref === "R1" && g.attente.map((x) => x.ref).sort().join() === "Q1,W1");
t("devis sans image mais aperçu parti : gardé", g.attente.some((x) => x.ref === "Q1"));
// Aperçu envoyé par « Écrire à ce client » (dossier `comms`) et grand « APERÇU VALIDÉ » sur la commande (10/12/2026).
const mail = (ref, extra = {}) => ({ from: "nous", subject: `Votre commande ${ref} : l'aperçu`, photos: ["abcdefghij"], at: Date.parse("2026-12-09T15:00:00Z"), ...extra });
const g2 = classerApercus([
  cmd("D1", { ...photo, customerEmail: "d1@x.fr" }),
  cmd("D2", { ...photo, customerEmail: "d2@x.fr" }),
  cmd("D3", { ...photo, customerEmail: "d3@x.fr", apercuValide: { at: 5, par: "gerant" } }),
  cmd("D4", { ...photo, customerEmail: "d4@x.fr" }), cmd("D5", { ...photo, customerEmail: "d4@x.fr" }),
], {}, now, {
  "d1@x.fr": { messages: [mail("D1")] },
  "d2@x.fr": { messages: [mail("D2"), { from: "cliente", text: "C'est parfait", orderRef: "D2", at: Date.parse("2026-12-09T16:00:00Z") }] },
  "d4@x.fr": { messages: [mail("??", { subject: "Bonjour" })] },
});
t("aperçu par e-mail → attente", g2.attente.some((x) => x.ref === "D1"));
t("réponse après aperçu par e-mail → relire", g2.relire.some((x) => x.ref === "D2"));
t("validé sur la commande → validés (même sans fil)", g2.valide.some((x) => x.ref === "D3" && x.apercuValide?.par === "gerant"));
t("mail sans référence + 2 commandes en cours : ne compte pas", g2.a_envoyer.some((x) => x.ref === "D4") && g2.a_envoyer.some((x) => x.ref === "D5"));
t("mail d'avant la commande ignoré", classerApercus([cmd("D6", { ...photo, customerEmail: "d6@x.fr" })], {}, now, { "d6@x.fr": { messages: [mail("D6", { at: 1 })] } }).a_envoyer.length === 1);
console.log(ko ? `${ko} échec(s), ${ok} ok` : `✓ ${ok} vérifications`);
process.exit(ko ? 1 : 0);
