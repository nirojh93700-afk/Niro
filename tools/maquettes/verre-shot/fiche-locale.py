"""Ajoute EN LOCAL la fiche verre-a-shot-grave (maquette du 03/12/2026). Rien n'est poussé."""
p = 'src/lib/products.js'; s = open(p).read()
m = "\n// --- Helpers ----------------------------------------------------------------\n"
assert s.count(m) == 1
add = '''
{
  const c = products.find((p) => p.slug === "verre-a-cocktail-grave");
  const ENLEVER = new Set(["emplacement", "note-deux", "photoFond", "dateImageFond", "texteFond"]);
  const E = { box: { top: 0.26, left: 0.32, width: 0.36, height: 0.36 }, widthMm: 30, heightMm: 30, maxWidthFrac: 0.34, minWidthFrac: 0.10, maxHeightFrac: 0.34, minHeightFrac: 0.10, diameterMm: 45, glassHeightMm: 70 };
  products.push({
    ...c,
    slug: "verre-a-shot-grave",
    badge: "Nouveau", hidden: false,
    cardImage: "/produits/zz-maquette-shot-photo.jpg",
    name: "Verre à shot personnalisé",
    title: "Verre à shot gravé — prénom, photo ou logo, 3,4 cl",
    type: "Verre à shot gravé", subcategory: "cocktail",
    tagline: "Un petit verre à shot de 3,4 cl, gravé à votre façon : un prénom, un modèle, votre photo ou le logo de votre bar. Parfait pour un anniversaire, un enterrement de vie de garçon ou de jeune fille, un mariage.",
    weight: 250, freeShipThreshold: 60, perGlassLot: true,
    engraveImage: "/produits/zz-maquette-shot-vierge.jpg",
    engrave: E, fondImage: undefined, engraveFond: undefined, zoneAdmin: false,
    tailles: undefined,
    parcoursGuide: { ...c.parcoursGuide, titre: "Personnalisez votre verre à shot", imagePhoto: "/produits/zz-maquette-shot-photo.jpg", emplacement: undefined },
    images: ["/produits/zz-maquette-shot-photo.jpg", "/produits/zz-maquette-shot-logo.jpg", "/produits/zz-maquette-shot-vierge.jpg"],
    personalizationFields: c.personalizationFields.filter((f) => !ENLEVER.has(f.key)),
    variants: [
      { id: "verre-shot-1", title: "À l'unité", price: 12.90, weight: 250 },
      { id: "verre-shot-2", title: "Lot de 2", price: 24.90, weight: 400 },
      { id: "verre-shot-4", title: "Lot de 4", price: 46.90, weight: 700 },
    ],
    descriptionHtml: `<div class="pd2"><p class="pd2-lead"><strong>Un petit verre à shot gravé à votre façon dans notre atelier.</strong></p><p class="pd2-occ">Pour trinquer à un anniversaire, un enterrement de vie de garçon ou de jeune fille, un mariage, ou aux couleurs de votre bar.</p><h3>Le verre</h3><div class="pd2-sizes"><div class="pd2-size"><b>3,4 cl</b><span>verre à shot à fond lourd, Ø 4,5 cm, hauteur 7 cm.</span></div></div><h3>Quatre façons de le graver</h3><div class="pd2-ways"><div class="pd2-way"><p class="pd2-wt"><i>1</i><b>Un modèle</b></p><span>des modèles numérotés, avec vos prénoms si vous le souhaitez.</span></div><div class="pd2-way"><p class="pd2-wt"><i>2</i><b>Une lettre fleurie</b></p><span>votre initiale, avec un prénom au milieu.</span></div><div class="pd2-way"><p class="pd2-wt"><i>3</i><b>Votre texte</b></p><span>un prénom, une date, un petit message.</span></div><div class="pd2-way"><p class="pd2-wt"><i>4</i><b>Votre photo ou votre logo</b></p><span>une photo, un dessin, le logo de votre bar ou de votre entreprise.</span></div></div><h3>Bon à savoir</h3><table class="pd2-spec"><tbody><tr><th>Formats</th><td>À l’unité, par 2 ou par 4.</td></tr><tr><th>Gravure</th><td>Gravure laser permanente, en blanc mat, d’aspect givré.</td></tr><tr><th>Aperçu</th><td>L’aperçu de votre gravure s’affiche sur le verre avant de commander.</td></tr><tr><th>Emballage</th><td>Emballage protégé, gravé en France dans notre atelier.</td></tr></tbody></table></div>`,
    voletVerres: [["Gravure", "Un modèle, une lettre fleurie, votre texte, ou votre photo ou votre logo. L’aperçu s’affiche sur le verre."], ["Emplacement", "Sur la face du verre."], ["Entretien", "Va au lave-vaisselle. Évitez les chocs thermiques."]],
  });
}

// --- Helpers ----------------------------------------------------------------
'''
open(p, 'w').write(s.replace(m, add))
print("ok")
