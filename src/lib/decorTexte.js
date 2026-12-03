// Décor choisi autour du texte (« Décor autour du texte ? » : ♥ ★ ✿ ◆ •), 05/11/2026.
// Commande 1K8QTJYM : la cliente avait choisi « Cœurs » sur le verre à whisky, l'aperçu
// montrait « ♥ Super Papy d'Eloann ♥ » mais l'atelier écrivait le texte SANS les cœurs.
// Même règle que l'aperçu (apercuCote.js) : le décor entoure le texte principal (clé « texte »).
// 07/11/2026 (« Où mettre le décor ? ») : autour du texte (défaut), de la DATE, ou des deux
// (champ decorPlace). Clés de date : « date » (vin, flûte, carafe…), « texte2 » (whisky, cocktail).
const CLES_DATE = ["date", "texte2"];
export function texteAvecDecor(cle, valeur, champs) {
  const v = String(valeur ?? "").trim();
  const d = String(champs?.decor ?? "").trim();
  if (!v || !d) return v;
  const p = String(champs?.decorPlace || "texte");
  const surTexte = p !== "date";
  const surDate = p === "date" || p === "deux";
  if ((cle === "texte" && surTexte) || (CLES_DATE.includes(cle) && surDate)) return `${d} ${v} ${d}`;
  return v;
}

// Décor choisi mais AUCUN texte à entourer (03/12/2026, commande 019LYMBG : « Étoiles ★ texte ★ »
// resté coché sans texte → le gérant a cru qu'il y avait un texte à graver). Dans ce cas le décor
// ne se grave pas : on ne l'affiche nulle part dans Gestion.
export function decorSansTexte(champs) {
  const d = String(champs?.decor ?? "").trim();
  if (!d) return false;
  const p = String(champs?.decorPlace || "texte");
  const cles = p === "date" ? CLES_DATE : p === "deux" ? ["texte", ...CLES_DATE] : ["texte"];
  return !cles.some((k) => String(champs?.[k] ?? "").trim());
}
/** Clé d'un champ de décor (décor lui-même ou « où mettre le décor »). */
export const estChampDecor = (cle) => /^decor/i.test(String(cle || ""));
