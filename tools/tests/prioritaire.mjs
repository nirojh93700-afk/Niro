// npm run test-prioritaire — règles de la Fabrication prioritaire (CGV 5 bis), heure de Paris.
import { jourDepot, jourTexte, fenetreWeekend, optionsDisponibles, instantParis, partsParis, etatPrio, jourApresApercu } from "../../src/lib/prioritaire.js";
let ko = 0;
const t = (s) => Date.parse(s);
const eq = (nom, a, b) => { if (a !== b) { ko++; console.log("✗", nom, "→", a, "attendu", b); } else console.log("✓", nom, "→", a); };
const cas = [
  ["mardi 8 déc. 10 h → jeudi", "semaine", "2026-12-08T10:00:00+01:00", "jeudi 10 déc."],
  ["mardi 8 déc. 17 h 59 → jeudi", "semaine", "2026-12-08T17:59:00+01:00", "jeudi 10 déc."],
  ["mardi 8 déc. 18 h 01 → vendredi", "semaine", "2026-12-08T18:01:00+01:00", "vendredi 11 déc."],
  ["mardi 8 déc. 19 h → vendredi", "semaine", "2026-12-08T19:00:00+01:00", "vendredi 11 déc."],
  ["mercredi 9 déc. 2 h → vendredi", "semaine", "2026-12-09T02:00:00+01:00", "vendredi 11 déc."],
  ["jeudi 10 déc. 10 h → lundi", "semaine", "2026-12-10T10:00:00+01:00", "lundi 14 déc."],
  ["jeudi 10 déc. 19 h → mardi", "semaine", "2026-12-10T19:00:00+01:00", "mardi 15 déc."],
  ["vendredi 11 déc. 9 h → lundi", "semaine", "2026-12-11T09:00:00+01:00", "lundi 14 déc."],
  ["vendredi 11 déc. 23 h 50 → lundi", "semaine", "2026-12-11T23:50:00+01:00", "lundi 14 déc."],
  ["samedi 12 déc. → mercredi", "semaine", "2026-12-12T15:00:00+01:00", "mercredi 16 déc."],
  ["dimanche 13 déc. 19 h → mercredi", "semaine", "2026-12-13T19:00:00+01:00", "mercredi 16 déc."],
  ["week-end samedi 12 déc. → lundi", "weekend", "2026-12-12T11:00:00+01:00", "lundi 14 déc."],
  ["week-end dimanche 13 déc. 17 h → lundi", "weekend", "2026-12-13T17:00:00+01:00", "lundi 14 déc."],
  ["mercredi 23 déc. 10 h (Noël férié) → lundi 28", "semaine", "2026-12-23T10:00:00+01:00", "lundi 28 déc."],
  ["vendredi 25 déc. (férié) → mercredi 30", "semaine", "2026-12-25T10:00:00+01:00", "mercredi 30 déc."],
];
for (const [nom, type, iso, attendu] of cas) {
  eq(nom, jourTexte(jourDepot(type, t(iso))), attendu);
}
eq("Pâques 2027 : samedi 27 mars → mardi 30 mars (lundi 29 férié)", jourTexte(jourDepot("weekend", t("2027-03-27T10:00:00+01:00"))), "mardi 30 mars");
eq("fenêtre week-end vendredi 23 h", fenetreWeekend(t("2026-12-11T23:00:00+01:00")), false);
eq("fenêtre week-end samedi 0 h 30", fenetreWeekend(t("2026-12-12T00:30:00+01:00")), true);
eq("fenêtre week-end dimanche 17 h 59", fenetreWeekend(t("2026-12-13T17:59:00+01:00")), true);
eq("fenêtre week-end dimanche 18 h", fenetreWeekend(t("2026-12-13T18:00:00+01:00")), false);
eq("options samedi, tout allumé", optionsDisponibles({}, t("2026-12-12T10:00:00+01:00")).join(","), "semaine,weekend");
eq("options samedi, week-end éteint", optionsDisponibles({ prioritaire: { weekend: false } }, t("2026-12-12T10:00:00+01:00")).join(","), "semaine");
eq("options mardi, semaine éteinte", optionsDisponibles({ prioritaire: { semaine: false } }, t("2026-12-08T10:00:00+01:00")).join(","), "");
const lim = instantParis(partsParis(t("2026-12-10T12:00:00+01:00")).jour, 18);
eq("18 h Paris en hiver", new Date(lim).toISOString(), "2026-12-10T17:00:00.000Z");
eq("19 h Paris en été", new Date(instantParis(partsParis(t("2027-07-01T12:00:00+02:00")).jour, 19)).toISOString(), "2027-07-01T17:00:00.000Z");
const cmd = { status: "payee", shippingMethod: "Point relais Mondial Relay", prioritaire: { type: "semaine", prix: 9.9, payeLe: "2026-12-08T09:00:00.000Z", jour: jourDepot("semaine", t("2026-12-08T10:00:00+01:00")) } };
eq("Gestion : Mondial Relay → jeudi 19 h", new Date(etatPrio(cmd, t("2026-12-09T12:00:00+01:00")).limite).toISOString(), "2026-12-10T18:00:00.000Z");
eq("Gestion : moins de 3 h → dernier", etatPrio(cmd, t("2026-12-10T17:00:00+01:00")).etat, "dernier");
eq("Gestion : après la fermeture → retard", etatPrio(cmd, t("2026-12-10T19:30:00+01:00")).etat, "retard");
eq("Gestion : La Poste → 18 h", new Date(etatPrio({ ...cmd, shippingMethod: "Colissimo" }, t("2026-12-09T12:00:00+01:00")).limite).toISOString(), "2026-12-10T17:00:00.000Z");
eq("Gestion : aperçu attendu → pause", etatPrio({ ...cmd, prioritaire: { ...cmd.prioritaire, apercu: { attendu: true } } }, t("2026-12-11T12:00:00+01:00")).etat, "apercu");
eq("aperçu week-end validé dimanche → lundi", jourTexte(jourApresApercu("weekend", t("2026-12-13T20:00:00+01:00"))), "lundi 14 déc.");
eq("aperçu week-end validé lundi → mardi", jourTexte(jourApresApercu("weekend", t("2026-12-14T09:00:00+01:00"))), "mardi 15 déc.");
console.log(ko ? `\n${ko} erreur(s)` : "\nTout est bon.");
process.exit(ko ? 1 : 0);
