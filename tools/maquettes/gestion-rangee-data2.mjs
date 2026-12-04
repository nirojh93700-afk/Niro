import fs from "node:fs";
import { etatDelai, texteDelaiCourt, estActive, modeDe, refDe } from "@/lib/fileCommandes";
import { controleAvantGravure } from "@/lib/controleAvantGravure";
import { lignesProduction, estLigneEnvoi } from "@/lib/piecesCommande";
import { nomAffiche } from "@/lib/nomLivraison";
const D = process.argv[2];
const orders = JSON.parse(fs.readFileSync(`${D}/orders.json`, "utf8")).orders.filter((o) => !o.test);
const fg = JSON.parse(fs.readFileSync(`${D}/fg.json`, "utf8")).fichiers || {};
const act = orders.filter(estActive);
const R = { late: 0, today: 1, week: 2, later: 3, done: 4, none: 5 };
const cmds = act.map((o) => {
  const e = etatDelai(o);
  let ar = 0; try { ar = controleAvantGravure(o, fg[o.id]?.items).pieces.filter((p) => p.devis).reduce((n, p) => n + p.controles.filter((c) => !c.ok).length, 0); } catch {}
  const items = lignesProduction(o).filter((it) => !estLigneEnvoi(it));
  let mode = {}; try { mode = modeDe(o); } catch {}
  return { ref: refDe(o), nom: nomAffiche(o) || "—", st: o.status || "a_preparer", k: e.k, delai: texteDelaiCourt(e), prod: items.map((it) => `${Number(it.quantity) > 1 ? it.quantity + "× " : ""}${String(it.name).split(" — ")[0].split(",")[0].slice(0, 48)}`).slice(0, 3), n: items.length, ar, mode: mode.lib || "", prio: Boolean(o.prioritaire), total: Number(o.total) || 0 };
}).sort((a, b) => R[a.k] - R[b.k]);
const auj = { actives: act.length, aPreparer: act.filter((o) => (o.status || "a_preparer") === "a_preparer").length, enFab: act.filter((o) => o.status === "en_gravure").length, retard: cmds.filter((c) => c.k === "late").length, aujourdhui: cmds.filter((c) => c.k === "today").length, aRegler: cmds.filter((c) => c.ar).length,
  expediees: orders.filter((o) => o.status === "expediee").length, total: orders.length };
const d = JSON.parse(fs.readFileSync(`${D}/maquette-data.json`, "utf8"));
d.cmds = cmds; d.auj = auj;
const rec = JSON.parse(fs.readFileSync(`${D}/recomptage.json`, "utf8"));
d.recompt = (rec.lignes || []).slice(0, 12).map((l) => ({ nom: l.nom, vendus: l.vendus, stock: l.stock }));
fs.writeFileSync(`${D}/maquette-data.json`, JSON.stringify(d));
console.error(JSON.stringify(auj)); console.error(JSON.stringify(cmds.slice(0, 4)));
