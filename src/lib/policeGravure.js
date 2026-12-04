// Écritures des langues de gravure (07/11/2026) : tamoul, arabe, hébreu, chinois (Noto, licence OFL).
// Serveur seulement : on demande à Google Fonts SEULEMENT les lettres du texte (sous-ensemble, quelques Ko,
// même le chinois), sans que le navigateur de la cliente ne parle à Google. Mémoire du serveur : 300 polices.
export const FAMILLES = {
  ta: "Noto Serif Tamil",
  ar: "Noto Naskh Arabic",
  he: "Noto Serif Hebrew",
  zh: "Noto Serif SC",
  latin: "Noto Serif",
  symboles: "Noto Sans Symbols 2",
};
const GRAISSE = { symboles: 400 };
const memoire = new Map();

/** Police (TTF) contenant les lettres de `texte` → Buffer, ou null. */
export async function sousEnsemble(cle, texte) {
  const fam = FAMILLES[cle];
  const lettres = [...new Set([...String(texte || "")])].sort().join("").slice(0, 400);
  if (!fam || !lettres.trim()) return null;
  const k = `${cle}|${lettres}`;
  if (memoire.has(k)) return memoire.get(k);
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam).replace(/%20/g, "+")}:wght@${GRAISSE[cle] || 500}&text=${encodeURIComponent(lettres)}`,
      { headers: { "User-Agent": "Mozilla/4.0" }, cache: "no-store" }).then((r) => (r.ok ? r.text() : ""));
    const url = (css.match(/src:\s*url\(([^)]+)\)/) || [])[1];
    if (!url) return null;
    const buf = Buffer.from(await fetch(url, { cache: "no-store" }).then((r) => r.arrayBuffer()));
    if (buf.length < 100) return null;
    if (memoire.size > 300) memoire.delete(memoire.keys().next().value);
    memoire.set(k, buf);
    return buf;
  } catch (e) {
    console.error("Police de gravure:", e.message);
    return null;
  }
}

// Polices de gravure du site (src/lib/fonts.js) → famille Google Fonts et épaisseurs possibles (04/12/2026,
// commande 12S1VBFS : « c'est quoi la police… il manque des polices » → le texte devient un fichier à graver).
export const POLICES_SITE = {
  playfair: { famille: "Playfair Display", graisses: [400, 500, 600, 700, 800, 900] },
  cinzel: { famille: "Cinzel", graisses: [400, 500, 600, 700, 800, 900] },
  "cinzel-deco": { famille: "Cinzel Decorative", graisses: [400, 700, 900] },
  montserrat: { famille: "Montserrat", graisses: [300, 400, 500, 600, 700, 800] },
  inter: { famille: "Inter", graisses: [300, 400, 500, 600, 700, 800] },
  "great-vibes": { famille: "Great Vibes", graisses: [400] },
  allura: { famille: "Allura", graisses: [400] },
  pacifico: { famille: "Pacifico", graisses: [400] },
};
export const NOM_GRAISSE = { 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black" };

/** Police du site (clé de fonts.js) à l'épaisseur voulue, réduite aux lettres de `texte` → Buffer TTF, ou null. */
export async function policeSite(cle, graisse, texte) {
  const p = POLICES_SITE[cle];
  if (!p) return null;
  const g = p.graisses.includes(Number(graisse)) ? Number(graisse) : p.graisses.includes(400) ? 400 : p.graisses[0];
  const lettres = [...new Set([...String(texte || "")])].sort().join("").slice(0, 400);
  if (!lettres.trim()) return null;
  const k = `site|${cle}|${g}|${lettres}`;
  if (memoire.has(k)) return memoire.get(k);
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(p.famille).replace(/%20/g, "+")}:wght@${g}&text=${encodeURIComponent(lettres)}`,
      { headers: { "User-Agent": "Mozilla/4.0" }, cache: "no-store" }).then((r) => (r.ok ? r.text() : ""));
    const url = (css.match(/src:\s*url\(([^)]+)\)/) || [])[1];
    if (!url) return null;
    const buf = Buffer.from(await fetch(url, { cache: "no-store" }).then((r) => r.arrayBuffer()));
    if (buf.length < 100) return null;
    if (memoire.size > 300) memoire.delete(memoire.keys().next().value);
    memoire.set(k, buf);
    return buf;
  } catch (e) {
    console.error("Police du site:", e.message);
    return null;
  }
}
