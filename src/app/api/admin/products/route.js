import { MP_BOITES } from "@/lib/marquePages";
import { SOCLES } from "@/lib/socles";
import { getStockMap, getImageOverrides, getPromos, isAdmin } from "@/lib/stock";
import { getCatalogAdmin } from "@/lib/catalog";
import { jsonCompresse } from "@/lib/jsonCompresse";

export const dynamic = "force-dynamic";

// Liste tous les produits + variantes + stock + photos + promos (admin).
export async function GET(req) {
  if (!(await isAdmin(req))) {
    return Response.json({ error: "Accès refusé." }, { status: 401 });
  }
  const map = await getStockMap(true);
  const overrides = await getImageOverrides();
  const promos = await getPromos();
  const products = await getCatalogAdmin();
  const rows = [];
  const catalog = [];
  const editable = [];
  for (const p of products) {
    editable.push({
      slug: p.slug,
      name: p.name,
      tagline: p.tagline || "",
      descriptionHtml: p.descriptionHtml || "",
      category: p.category,
      subcategory: p.subcategory || "",
      hidden: Boolean(p.hidden),
      masqueGroupe: p.masqueGroupe || "", // retiré par sa catégorie / son rayon (Visibilité sur le site)
      badge: p.badge || "",
      custom: Boolean(p.custom),
      image: p.images?.[0] || "",
      images: p.images || [],
      overrideImages: overrides[p.slug] || [],
      model3d: p.model3d || "",
      preview: p.preview || null,
      personalizationFields: p.personalizationFields || [],
      engravingPricing: p.engravingPricing || null,
      variants: (p.variants || []).map((v) => ({ id: v.id, title: v.title, price: v.price })),
    });
    catalog.push({
      slug: p.slug,
      name: p.name,
      category: p.category,
      model3d: p.model3d || "",
      baseImages: p.images || [],
      overrideImages: overrides[p.slug] || [],
    });
    for (const v of p.variants) {
      const sk = v.stockId || v.id; // stock partagé par couleur (recto/recto-verso)
      rows.push({
        productSlug: p.slug,
        productName: p.name,
        category: p.category,
        variantId: v.id,
        stockId: sk,
        variantTitle: v.title,
        price: v.price,
        salePrice: typeof promos[v.id] === "number" ? promos[v.id] : null,
        stock: typeof map[sk] === "number" ? map[sk] : null,
      });
    }
  }

  // Options suivies en stock (ex. socle lumineux LED) : ce sont de vrais articles
  // achetés en quantité limitée, mais vendus comme une OPTION et non comme une
  // variante — sans cette ligne, elles n'apparaîtraient nulle part dans le stock.
  const extrasVus = new Set();
  for (const p of products) {
    for (const e of p.engravingPricing?.flatExtras || []) {
      const ids0 = [e.stockId, ...Object.values(e.stockIdByVariant || {})].filter(Boolean);
      // Socles : le modèle suivant (vendu dès que l'ancien est à 0) a sa propre ligne de stock.
      const ids = ids0.flatMap((sid) => [sid, SOCLES[sid]?.suivant].filter(Boolean));
      for (const sid of ids) {
        if (extrasVus.has(sid)) continue; // stock commun à plusieurs produits
        extrasVus.add(sid);
        // Bloc à part (pas mélangé aux cristaux) avec sa propre photo, comme les
        // autres articles du stock.
        const LIBELLES = SOCLES;
        rows.push({
          productSlug: "__options",
          productName: "Options & accessoires",
          category: p.category,
          variantId: sid,
          stockId: sid,
          variantTitle: LIBELLES[sid]?.titre || sid,
          image: LIBELLES[sid]?.image || "",
          price: null,
          salePrice: null,
          stock: typeof map[sid] === "number" ? map[sid] : null,
          isOption: true,
        });
      }
    }
  }
  // Boîtes cadeau des marque-pages (27/10/2026) : stock commun aux trois modèles, vendu avec le format.
  if (products.some((p) => p.marquePages)) {
    for (const b of Object.values(MP_BOITES)) {
      if (extrasVus.has(b.stockId)) continue;
      extrasVus.add(b.stockId);
      rows.push({ productSlug: "__options", productName: "Options & accessoires", category: "cadeaux", variantId: b.stockId, stockId: b.stockId,
        variantTitle: b.titre, image: b.image, price: b.prix, salePrice: null, stock: typeof map[b.stockId] === "number" ? map[b.stockId] : null, isOption: true });
    }
  }
  return jsonCompresse(req, { rows, catalog, editable });
}
