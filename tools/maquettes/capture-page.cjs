// Copie FIGÉE d'une vraie page du site, pour une maquette (29/11/2026 nuit, « main guidée » des verres et du cristal).
// Ouvre la page en ligne, joue un petit scénario (ex. : choisir « Mon propre texte » et taper un prénom), puis écrit une
// page HTML autonome : feuilles de style du site recopiées (polices et images intégrées), images intégrées, AUCUN script
// du site (la maquette ajoute ensuite son propre petit script). Rien n'est touché dans le site.
//   node tools/maquettes/capture-page.cjs <url> <scenario.cjs> <sortie.html> [m]
//   scenario.cjs exporte async (page) => {} ; « m » = téléphone (390 px), sinon ordinateur (1280 px).
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  const [url, scen, sortie, mode] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: mode === "m" ? { width: 390, height: 844 } : { width: 1280, height: 900 } });
  await p.goto(url, { waitUntil: "load" });
  await p.waitForTimeout(3000);
  await require(path.resolve(scen))(p);
  await p.waitForTimeout(800);

  const enData = async (u) => {
    try {
      const r = await p.request.get(new URL(u, url).href);
      if (!r.ok()) return null;
      const t = r.headers()["content-type"] || "application/octet-stream";
      return `data:${t.split(";")[0]};base64,` + (await r.body()).toString("base64");
    } catch { return null; }
  };

  // Feuilles de style du site, dans l'ordre, avec leurs url(...) intégrées.
  const feuilles = await p.evaluate(() => [...document.querySelectorAll('link[rel="stylesheet"], style')].map((e) => (e.tagName === "LINK" ? { href: e.href } : { css: e.textContent })));
  let css = "";
  for (const f of feuilles) {
    let t = f.css;
    if (f.href) { const r = await p.request.get(f.href); t = await r.text(); }
    const base = f.href || url;
    const urls = [...new Set([...t.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map((m) => m[2]).filter((u) => !u.startsWith("data:") && !u.startsWith("#")))];
    for (const u of urls) { const d = await enData(new URL(u, base).href); if (d) t = t.split(u).join(d); }
    css += t + "\n";
  }

  // Le corps de la page, sans scripts ni fenêtres qui gênent ; images intégrées.
  const imgs = await p.evaluate(() => [...new Set([...document.querySelectorAll("img")].map((i) => i.currentSrc || i.src).filter((s) => s && !s.startsWith("data:")))]);
  const table = {};
  for (const s of imgs) table[s] = await enData(s);
  const corps = await p.evaluate((table) => {
    const c = document.body.cloneNode(true);
    c.querySelectorAll("script, noscript, next-route-announcer, iframe").forEach((e) => e.remove());
    c.querySelectorAll("img").forEach((i, k) => {
      const vrai = document.querySelectorAll("img")[k];
      const s = vrai ? vrai.currentSrc || vrai.src : i.src;
      i.removeAttribute("srcset"); i.removeAttribute("sizes"); i.removeAttribute("loading");
      if (table[s]) i.setAttribute("src", table[s]);
    });
    c.querySelectorAll("input, textarea").forEach((e, k) => { const v = document.querySelectorAll("body input, body textarea")[k]; if (v && v.value) e.setAttribute("value", v.value); });
    return c.innerHTML;
  }, table);
  const titre = await p.title();
  const cls = await p.evaluate(() => ({ h: document.documentElement.className, b: document.body.className }));
  // Les polices du site sont rattachées aux classes de <html> / <body> : on les remet sur la page de la maquette.
  const remet = `<script>document.documentElement.className=${JSON.stringify(cls.h)};document.body.className=${JSON.stringify(cls.b)};</script>`;
  fs.writeFileSync(sortie, `<meta charset="utf-8">\n<title>${titre}</title>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>${css}</style>\n${remet}\n${corps}\n`);
  console.log("ok", sortie, Math.round(fs.statSync(sortie).size / 1024), "ko");
  await b.close();
})();
