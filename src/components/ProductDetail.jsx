"use client";

import { texteAvecDecor } from "@/lib/decorTexte";
import { langueActive, langueDe, resumeLangue, manqueLangue, cleSource, aTexteEnLangue } from "@/lib/traductionGravure";
import LangueGravure, { valeurChampTexte, patchChampTexte } from "./LangueGravure";
import { classeLangue } from "@/lib/policeLangueClient";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "./CartContext";
import { formatEuro, roundTo90 } from "@/lib/format";
import { getCategoryLabel, GUIDE_CRISTAL_TEXTE } from "@/lib/products";
import { getProductInfo } from "@/lib/productInfo";
import CrystalSizeGuide from "@/components/CrystalSizeGuide";
import VacationNotice from "@/components/VacationNotice";
import DelaiFabrication from "@/components/DelaiFabrication";
import RestockAlerte from "@/components/RestockAlerte";
import { engravingExtra, facesOffertes } from "@/lib/engravingPrice";
import { aEmplacement, lignesDuCote } from "@/lib/apercuCote";
import { prixGravureVerres, estRegleVerres, detailEnTexte, texteOffertVerre1 } from "@/lib/prixVerres";
import GrillePrixVerres from "./GrillePrixVerres";
import { packagingExtra } from "@/lib/packaging";
import { packagingNoelExtra, emballagesNoelDispo, categorieEmballage } from "@/lib/fetes";
import { BIJOUX_HOME, BIJOUX_FREE_THRESHOLD } from "@/lib/shipping";
import PayInfoModal from "@/components/PayInfo";
import { track, trackOnce } from "@/lib/track";
import { FONTS, getFontClass, getFontLabel } from "@/lib/fonts";
import PhotoUpload, { CLOUDINARY_READY, GUIDE_PHOTO_GRAVURE } from "./PhotoUpload";
import DateDansImage from "./DateDansImage";
import Engrave3D from "./Engrave3D";
import EngraveHeart3D from "./EngraveHeart3D";
import EngraveBook3D from "./EngraveBook3D";
import EngraveEnvelope3D from "./EngraveEnvelope3D";
import EngravePlate3D from "./EngravePlate3D";
import EngraveGourmette3D from "./EngraveGourmette3D";
import { lignesPourChamps } from "@/lib/apercuLignes";
import Model3D from "./Model3D";
import MotifPicker from "./MotifPicker";
import LetteringPicker from "./LetteringPicker";
import LettreFleuriePicker from "./LettreFleuriePicker";
import CrystalTextDrag from "./CrystalTextDrag";
import { lienCategorie } from "@/lib/lienCategorie";
import { POSITIONS_TEXTE, regionTexte } from "@/lib/cristalTexte";
import DesignAssistant from "./DesignAssistant";
import BadgeDesigner from "./BadgeDesigner";
import ModeleDesigner from "./ModeleDesigner";
import CouvertsDesigner from "./CouvertsDesigner";
import CustomRequestBox from "./CustomRequestBox";
import ModeleEngraveLayer from "./ModeleEngraveLayer";
import MotifEngraveLayer from "./MotifEngraveLayer";
import { Motif } from "./Motif";
import { MODELES, defaultModele, layoutLabel, imageDesign } from "@/lib/modeles";
import { MOTIF_LIST } from "./Motif";
import PhotoEngraveLayer from "./PhotoEngraveLayer";
import MiniGlassPreview from "./MiniGlassPreview";
import ParcoursGuide from "./ParcoursGuide";
import { parcoursEtat } from "@/lib/parcoursGuide";
import MotifTextZone from "./MotifTextZone";
import StyleScroller from "./StyleScroller";
import TextEngraveLayer from "./TextEngraveLayer";
import Glass3D from "./Glass3D";
import ZoomThumb from "./ZoomThumb";
import TrustSection from "./TrustSection";
import WishlistButton from "@/components/WishlistButton";
import DatesExpedition from "@/components/DatesExpedition";
import AlertePrix from "@/components/AlertePrix";
import GobeletComposer from "./GobeletComposer";
import GobeletPreview from "./GobeletPreview";
import { useGobeletCreateur, GobeletScene, GobeletPanneau } from "./gobelet/GobeletCreateur";
import { gobeletEtat, gobeletResume } from "@/lib/gobeletParcours";

// Couleur d'aperçu de la gravure (foncé, pour la lisibilité à l'écran). Le rendu
// réel dépoli/givré est montré au client via une vraie photo d'exemple.
const ENGRAVE_PREVIEW = "#3a2f1d";

// Pièces rangées en « déco » mais ACHETÉES puis gravées (pas fabriquées à
// l'atelier) : elles n'ont pas droit à l'argument « fait main ».
const PIECES_ACHETEES = ["couverts-enfants-personnalises", "decoration-noel-verre-gravee"];

export default function ProductDetail({ product, realisations = [] }) {
  const { addItem } = useCart();
  const [activeImg, setActiveImg] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const [personalization, setPersonalization] = useState("");
  const [fieldValues, setFieldValues] = useState({});
  const [personaTab, setPersonaTab] = useState(null); // onglet de perso actif (produits avec personaTabs)
  // Personnalisation PAR VERRE (lots vin/flûte) : chaque verre peut être gravé différemment.
  const [perGlass, setPerGlass] = useState(false);
  const [activeGlass, setActiveGlass] = useState(0);
  const [glassConfigs, setGlassConfigs] = useState([]);
  const [showGlassMini, setShowGlassMini] = useState(true); // mini-aperçu flottant du verre (vraie photo)
  const [quantity, setQuantity] = useState(1);
  const [pkgSel, setPkgSel] = useState([]); // emballages payants choisis (ids)
  const [pkgNoel, setPkgNoel] = useState({ id: "", couleur: "vert" }); // 🎄 emballage de Noël choisi (bijoux)
  const [pkgNoelOpen, setPkgNoelOpen] = useState(false);
  const [composition, setComposition] = useState(null); // configurateur gobelet (côté + motifs)
  const [added, setAdded] = useState(false);
  const [preparing, setPreparing] = useState(false); // capture du visuel en cours
  const [error, setError] = useState("");
  const [photoLayout, setPhotoLayout] = useState(null); // taille/position du logo gravé (face)
  const [textLayout, setTextLayout] = useState(null); // taille/position du texte gravé (face)
  const [crystalTextPos, setCrystalTextPos] = useState(null);
  // Menu « Où placer le texte ? » → déplace le texte dans l'aperçu cristal (n = déclencheur).
  const [textePosCmd, setTextePosCmd] = useState(null);
  const [crystalZone, setCrystalZone] = useState(null); // zone de gravure réglée dans l'admin
  const [motifZone, setMotifZone] = useState(product.motifZone || null); // zone de gravure verres/carafe (repli code, sinon réglage admin)
  const [motifAspect, setMotifAspect] = useState(1); // hauteur/largeur du motif posé (cadre fixe)
  const [adminZones, setAdminZones] = useState({ face: null, fond: null }); // cadres photo (face/fond) réglés dans l'admin (produits zoneAdmin)
  const [adminTextZones, setAdminTextZones] = useState(null); // points Nom/Date réglés dans l'admin
  const [crystalPreviewActive, setCrystalPreviewActive] = useState(true); // affiche l'aperçu OU les photos produit // placement du texte sur l'aperçu cristal
  const [photoLayoutFond, setPhotoLayoutFond] = useState(null); // idem côté fond (mode "les deux")
  const [textLayoutFond, setTextLayoutFond] = useState(null);
  const [activeSide, setActiveSide] = useState("face"); // côté en cours de réglage (mode "les deux")
  const [motifLayoutFond, setMotifLayoutFond] = useState(null); // placement du dessin au fond
  const [modeleLayout, setModeleLayout] = useState(null); // taille/position d'un modèle de gravure
  const [show3d, setShow3d] = useState(false); // aperçu 3D du verre (rotatif)

  const [stockMap, setStockMap] = useState({});
  // Galerie initiale : si le produit a des galeries par modèle (genderPick),
  // on part de celle du 1er modèle (sinon toutes les photos mélangées).
  const [images, setImages] = useState(
    product.tailles?.options?.[0]?.gallery?.length
      ? product.tailles.options[0].gallery
      : product.genderPick && product.variants?.[0]?.gallery?.length
        ? product.variants[0].gallery
        : product.images
  );
  // TAILLE (verre à vin 36 / 47 cl) : choix SOUS la photo, qui remplace toute la
  // galerie et filtre les options de droite (À l'unité / Lot de 2 / Lot de 4).
  const [tailleId, setTailleId] = useState(product.tailles?.options?.[0]?.id || null);
  const [promos, setPromos] = useState({});
  const [isWide, setIsWide] = useState(true); // ordinateur vs mobile (pour la place du 3D)
  const [showMini, setShowMini] = useState(false); // mini 3D flottant (mobile)
  const photoRef = useRef(null);
  const big3dRef = useRef(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 901px)");
    const upd = () => setIsWide(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);
  // Statistiques « produit vu » : compteur intégré (1 fois/produit par session,
  // frugal) + Google Analytics (si un ID GA est réglé).
  useEffect(() => {
    trackOnce("vi-" + product.slug, "view_item", { slug: product.slug });
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "view_item", {
        currency: "EUR",
        value: product.variants?.[0]?.price || 0,
        items: [{ item_id: product.slug, item_name: product.name, item_category: product.category }],
      });
    }
  }, [product.slug]);
  // Mobile : le mini 3D flottant apparaît quand la photo est sortie de l'écran
  // et que le grand 3D (en bas) n'est pas encore visible.
  useEffect(() => {
    if (isWide || !(product.engrave3d || product.engraveHeart3d || product.engraveBook3d || product.engraveEnvelope3d || product.engravePlate3d || product.engraveGourmette3d || product.engraveSilicone3d || product.engraveLeather3d || product.engraveBar3d || product.crystal3d)) { setShowMini(false); return; }
    // Méthode fiable : on calcule les positions à chaque défilement.
    // Le mini 3D ne s'affiche QUE tant qu'on n'a pas atteint le grand 3D
    // (il est encore plus bas). Dès qu'on l'a vu/dépassé, plus de mini —
    // donc rien sur la description ni le pied de page.
    const compute = () => {
      const photo = photoRef.current;
      const big = big3dRef.current;
      if (!photo || !big) { setShowMini(false); return; }
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const pr = photo.getBoundingClientRect();
      const br = big.getBoundingClientRect();
      const photoVisible = pr.bottom > 0 && pr.top < vh;
      const bigStillBelow = br.top > vh * 0.6; // le grand 3D est encore plus bas
      setShowMini(!photoVisible && bigStillBelow);
    };
    compute();
    window.addEventListener("scroll", compute, { passive: true });
    window.addEventListener("resize", compute);
    return () => {
      window.removeEventListener("scroll", compute);
      window.removeEventListener("resize", compute);
    };
  }, [isWide, product.engrave3d, product.engraveHeart3d, product.engraveBook3d, product.engraveEnvelope3d, product.engravePlate3d, product.engraveGourmette3d, product.engraveSilicone3d, product.engraveLeather3d, product.engraveBar3d, product.crystal3d]);
  useEffect(() => {
    fetch("/api/stock")
      .then((r) => r.json())
      .then((d) => setStockMap(d.stock || {}))
      .catch(() => {});
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((d) => {
        const ov = d.images?.[product.slug];
        if (ov && ov.length && !product.lockImages && !product.genderPick) setImages(ov);
        setPromos(d.promos || {});
      })
      .catch(() => {});
  }, [product.slug]);
  // Zone de gravure du cristal réglée dans l'admin (/gestion/cristal-reglage).
  useEffect(() => {
    if (!product.crystal3d) return;
    fetch("/api/crystal-zones")
      .then((r) => r.json())
      .then((d) => { const z = d.zones?.[product.slug]; if (z && z.img) setCrystalZone(z); })
      .catch(() => {});
  }, [product.slug, product.crystal3d]);
  // Zone de gravure des VERRES/CARAFE (cadre incliné placé dans l'admin) : le
  // motif choisi s'y pose à l'angle exact. Repli : placement libre si non réglé.
  useEffect(() => {
    if (!product.styleImages) return;
    fetch("/api/crystal-zones")
      .then((r) => r.json())
      .then((d) => {
        const z = d.zones?.[product.slug]; if (z && z.on) setMotifZone(z); else if (product.motifZone) setMotifZone(product.motifZone);
        const tz = d.textZones?.[product.slug]; if (tz && Object.keys(tz).length) setAdminTextZones(tz);
      })
      .catch(() => {});
  }, [product.slug, product.styleImages]);

  // Cadres PHOTO (face + fond) réglés dans l'admin pour les produits `zoneAdmin`
  // (verre à cocktail) : un cadre activé remplace `engrave` / `engraveFond` du
  // code, et la photo du client est bornée en largeur ET en hauteur au cadre.
  useEffect(() => {
    if (!product.zoneAdmin) return;
    const toCfg = (z, base) => {
      if (!z || !z.on) return null;
      const w = Math.max(0.04, Math.min(1, Number(z.width) / 100));
      const h = Math.max(0.04, Math.min(1, Number(z.height) / 100));
      const mmPerFrac = base && base.widthMm && base.maxWidthFrac ? base.widthMm / base.maxWidthFrac : 0;
      return {
        ...(base || {}),
        box: { left: Number(z.left) / 100, top: Number(z.top) / 100, width: w, height: h },
        maxWidthFrac: w,
        minWidthFrac: Math.max(0.03, w * 0.3),
        maxHeightFrac: h,
        minHeightFrac: Math.max(0.03, h * 0.3),
        widthMm: mmPerFrac ? Math.round(mmPerFrac * w * 10) / 10 : (base?.widthMm || 0),
        fromAdmin: true,
      };
    };
    fetch("/api/crystal-zones")
      .then((r) => r.json())
      .then((d) => {
        const zs = d.zones || {};
        setAdminZones({
          face: toCfg(zs[product.slug], product.engrave),
          fond: toCfg(zs[`${product.slug}#fond`], product.engraveFond || product.engrave),
        });
      })
      .catch(() => {});
  }, [product.slug, product.zoneAdmin, product.engrave, product.engraveFond]);

  // Valeurs par défaut des champs (ex. texte + date pré-remplis et actifs).
  useEffect(() => {
    const defaults = {};
    (product.personalizationFields || []).forEach((f) => {
      if (f.default !== undefined) defaults[f.key] = f.default;
    });
    if (Object.keys(defaults).length) setFieldValues((prev) => ({ ...defaults, ...prev }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.slug]);

  const variant = product.variants[variantIndex];
  // Créez votre gobelet (29/11/2026) : le gobelet en direct remplace le parcours guidé.
  const gob = useGobeletCreateur({ product, couleurTitre: variant?.title, fieldValues, setFieldValues, actif: Boolean(product.gobeletParcours) });
  const [gobPhoto, setGobPhoto] = useState(null); // une photo de la galerie à la place du gobelet en direct
  // Gérant 29/11 : dès qu'on choisit une couleur, le gobelet en direct revient à l'écran dans cette couleur.
  useEffect(() => { setGobPhoto(null); }, [variantIndex]);
  const taille = product.tailles?.options?.find((o) => o.id === tailleId) || null;
  // Options visibles à droite : celles de la taille choisie (index GLOBAL gardé
  // pour selectVariant). Sans tailles : toutes, comme avant.
  const variantsVisibles = product.variants
    .map((v, i) => ({ v, i }))
    .filter(({ v }) => !product.tailles || v.taille === tailleId);
  // APERÇU DE GRAVURE PAR TAILLE (verre à vin 36 / 47 cl, 25/09/2026) : la
  // variante, sinon la taille, sinon le produit, peuvent porter SA photo vierge
  // et SA zone (`engraveImage`, `engrave`). Deux verres de formes différentes ne
  // peuvent pas partager le même aperçu — la gravure se poserait sur la mauvaise
  // silhouette. ⚠️ Dans ce composant, toujours passer par ces deux constantes,
  // jamais par product.engraveImage / product.engrave.
  const engraveImage = variant?.engraveImage || taille?.engraveImage || product.engraveImage;
  const engraveCfg = adminZones.face || variant?.engrave || taille?.engrave || product.engrave;

  // Changer de taille : mêmes photos que cette taille, même format (unité / lot)
  // que celui déjà choisi, et l'aperçu re-saute sur la bonne photo vierge.
  function selectTaille(id) {
    const opt = product.tailles?.options?.find((o) => o.id === id);
    if (!opt) return;
    setTailleId(id);
    if (opt.gallery?.length) { setImages(opt.gallery); setActiveImg(0); }
    const memeFormat = product.variants.findIndex((v) => v.taille === id && v.title === variant?.title);
    const premier = product.variants.findIndex((v) => v.taille === id);
    const idx = memeFormat >= 0 ? memeFormat : premier;
    if (idx >= 0) setVariantIndex(idx);
    // Taille limitée à certaines gravures (verre à vin 47 cl : textes seulement, gérant 09/12/2026) :
    // un choix qui n'existe plus pour cette taille est retiré.
    if (opt.modes && fieldValues.mode && !opt.modes.includes(fieldValues.mode)) {
      setFieldValues((prev) => ({ ...(prev.coffret ? { coffret: prev.coffret } : {}) }));
    }
  }
  // Lot de N verres (vin/flûte) : on lit le nombre dans le titre de la variante.
  const glassQty = (() => { const m = /lot de\s*(\d+)/i.exec(variant?.title || ""); return m ? parseInt(m[1], 10) : 1; })();
  // Verres (règle de prix du 16/10/2026) : « Chacun différent » dès 2 verres, y compris
  // « À l'unité » × 2 ou plus (cas 0E3Y9OBX : un logo et une photo pour 2 verres à l'unité).
  const RV = estRegleVerres(product);
  const pgCount = RV && glassQty === 1 ? quantity : glassQty;
  const supportsPerGlass = (Boolean(product.styleImages) || Boolean(product.perGlassLot) || RV) && pgCount > 1;
  // Coloris avec galerie propre (ex. gobelet) : pastilles SOUS la grande photo,
  // et on masque le sélecteur d'option de droite. Cliquer change la grande photo.
  const colorGallery = product.variants?.length > 1 && !product.genderPick &&
    product.variants.some((v) => Array.isArray(v.gallery) && v.gallery.length);
  const hasImages = images.length > 0;
  const hasVariantImages = product.variants.some((v) => v.image);

  // Sélectionne une variante et, si elle a une photo, l'affiche dans la galerie.
  // Quand le client choisit l'emplacement, on bascule sur la bonne photo repère.
  useEffect(() => {
    if (!engraveCfg) return;
    const emp = fieldValues["emplacement"];
    const eff = emp === "deux" ? activeSide : emp; // mode "les deux" : on suit le côté en cours
    let target = -1;
    if (eff === "fond" && product.fondImage) target = images.indexOf(product.fondImage);
    else if (eff === "face" && engraveImage) target = images.indexOf(engraveImage);
    if (target >= 0) setActiveImg(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldValues["emplacement"], activeSide]);

  function selectVariant(i) {
    setVariantIndex(i);
    // Changement de lot : on repart d'une perso unique (évite un état par-verre incohérent).
    if (perGlass) { setPerGlass(false); setActiveGlass(0); setGlassConfigs([]); }
    const v = product.variants[i];
    // OUBLIE les choix liés à une AUTRE option (demande de la gérante, 21/08/2026) :
    // un dessin choisi sous « Dessin au choix » ne doit pas rester en mémoire
    // (ni sur l'aperçu, ni dans la commande) quand on passe à « Texte seul ».
    // On ne garde une valeur que si un champ portant la même clé reste visible
    // avec la nouvelle option.
    if (product.personalizationFields?.some((f) => f.variantContains)) {
      const titre = v?.title || "";
      const gardees = new Set(
        product.personalizationFields
          .filter((f) => !f.variantContains || titre.includes(f.variantContains))
          .map((f) => f.key)
      );
      setFieldValues((prev) => {
        const nv = { ...prev };
        for (const f of product.personalizationFields) {
          if (f.variantContains && !gardees.has(f.key)) delete nv[f.key];
        }
        return nv;
      });
    }
    // Modèle avec sa propre galerie (genderPick) : on remplace la galerie entière
    // par les photos de ce modèle → Garçon = photos garçon, Fille = photos fille.
    if (v?.gallery?.length) {
      setImages(v.gallery);
      setActiveImg(0);
      return;
    }
    const img = v?.image;
    if (img) {
      const idx = images.indexOf(img);
      if (idx >= 0) setActiveImg(idx);
    }
  }
  const info = getProductInfo(product.slug);
  // Conseils photo (16/10/2026) : sur toute fiche qui demande une photo à graver, l'image des
  // bonnes / mauvaises photos s'ouvre quand la cliente touche « Choisir une photo ».
  const guideNote = (product.personalizationFields || []).find((f) => f.type === "note" && /guide-photo/.test(f.image || ""));
  const aUnePhoto = (product.personalizationFields || []).some((f) => f.type === "photo");
  const guidePhoto = guideNote ? { image: guideNote.image, texte: guideNote.text || (product.crystal3d ? GUIDE_CRISTAL_TEXTE : GUIDE_PHOTO_GRAVURE.texte) }
    : (aUnePhoto && (RV || product.parcoursGuide)) ? (product.parcoursGuide?.guidePhoto || GUIDE_PHOTO_GRAVURE) : null;
  const variantStock = stockMap[variant.stockId || variant.id];
  const soldOut = typeof variantStock === "number" && variantStock <= 0;
  const salePrice = promos[variant.id];
  // Même garde que la vignette : au moins 1 % de remise, jamais un badge « -0 % ».
  const hasPromo = typeof salePrice === "number" && salePrice < variant.price
    && Math.round((1 - salePrice / variant.price) * 100) >= 1;
  // Supplément de gravure (pages de texte en plus de la couverture).
  const engrave = engravingExtra(product, fieldValues, variant.id);
  // Supplément d'emballage (écrin / pochette choisis) — le sachet offert est inclus d'office.
  const pkg = packagingExtra(product, pkgSel);
  // 🎄 Emballage de Noël : seulement s'il rentre avec l'emballage habituel choisi (sinon il ne compte pas).
  const pkgN = packagingNoelExtra(product, pkgNoel, pkgSel);
  // Emballage habituel changé pour un où le choix de Noël ne rentre plus : le choix de Noël se retire.
  useEffect(() => {
    if (pkgNoel.id && !emballagesNoelDispo(product, pkgSel).some((o) => o.id === pkgNoel.id)) setPkgNoel((p) => ({ ...p, id: "" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pkgSel]);
  // Prix « si acheté séparément » = somme des emballages individuels (hors pack, hors offert).
  // Sert à afficher l'économie du pack (prix barré → prix pack).
  const pkgSinglesSum = Math.round((product.packaging?.options || [])
    .filter((x) => !/pack/i.test(x.name) && !x.free)
    .reduce((s, x) => s + (Number(x.price) || 0), 0) * 100) / 100;
  const basePrice = hasPromo ? salePrice : variant.price;
  // Verres : la gravure est comptée pour TOUTE la ligne (verre 1, verres différents, frais des
  // identiques) — même calcul que le paiement (src/lib/prixVerres.js).
  const gravVerres = RV ? prixGravureVerres(product, variant, quantity, fieldValues, perGlass ? syncedGlassConfigs() : null) : null;
  const unitPrice = gravVerres
    ? basePrice + pkg.amount + pkgN.amount + (composition?.extraAmount || 0) + gravVerres.total / quantity
    : basePrice + engrave.amount + pkg.amount + pkgN.amount + (composition?.extraAmount || 0);
  // Prix conseillé (comparaison « moins cher qu'ailleurs »), sauf si vraie promo en cours.
  const refMarkup = Number(product.refMarkup) || 0;
  const refPrice = !hasPromo && refMarkup > 0
    ? Math.round((variant.price * (1 + refMarkup / 100) + engrave.amount) * 100) / 100
    : 0;
  // Prix barré "permanent" défini sur la variante (deux prix ronds : barré + prix de vente).
  const hasCompare = !hasPromo && typeof variant.compareAt === "number" && variant.compareAt > variant.price;
  const comparePrice = hasCompare ? Math.round((variant.compareAt + engrave.amount) * 100) / 100 : 0;
  const comparePct = hasCompare ? Math.round((1 - variant.price / variant.compareAt) * 100) : 0;
  // Prix barré arrondi en ,90 — uniquement pour les bijoux.
  const old90 = (x) => (product.category === "bijoux" ? roundTo90(x) : x);
  // "Fabriqué" pour ce qu'elle fabrique (bois/mariage), "Gravé" pour les pièces
  // sourcées qu'elle personnalise par gravure (bijoux, cristaux, etc.).
  const madeHere = product.category === "mariage" || product.slug === "plaque-de-porte-enfant";
  const originLabel = madeHere ? "Fabriqué en France" : "Personnalisé en France";

  // Champs de gravure visibles : selon la variante, et selon un champ requis
  // (ex. « sur quelle page ? » n'apparaît que si une photo a été ajoutée).
  const visibleFields = (product.personalizationFields || []).filter(
    (f) =>
      (!f.variantContains || variant.title.includes(f.variantContains)) &&
      (!f.requiresField || (fieldValues[f.requiresField] || "").toString().trim()) &&
      (!f.showIfEmplacement || fieldValues["emplacement"] === f.showIfEmplacement) &&
      (!f.showIfField || fieldValues[f.showIfField] === f.showIfValue)
  );
  // Langue de la gravure sur TOUS les produits à texte (09/11/2026, gérant : « les langues… pour tout,
  // même les bijoux, partout il y a du texte à graver ») : une langue pour la pièce, appliquée à chacun
  // de ses textes libres (pas aux dates, initiales, numéros). Le parcours des verres a son propre bloc.
  const NON_TRADUIT = /date|ann[ée]e|initiale|num[ée]ro|heure|chiffre/i;
  const champsLangue = (product.parcoursGuide || product.gobeletParcours) ? [] : visibleFields
    .filter((f) => (!f.type || f.type === "text" || f.type === "textarea") && !NON_TRADUIT.test(f.key) && !/^\s*(date|ann[ée]e|initiales?|num[ée]ro|heure|chiffre)\b/i.test(f.label || ""))
    .filter((f, i, a) => a.findIndex((x) => x.key === f.key) === i)
    .map((f) => ({ key: f.key, label: String(f.label || "").replace(/\s*\([^)]*\)/g, "").trim() }));
  const clesLangueFiche = champsLangue.map((c) => c.key);
  const dernierChampLangue = clesLangueFiche[clesLangueFiche.length - 1] || null;
  const langueManque = champsLangue.length ? manqueLangue({ ...fieldValues, langueCles: clesLangueFiche.join(",") }) : null;
  // Date de l'image du fond (26/10/2026) : la case disparaît sans « face + fond » → elle se vide (jamais payée cachée).
  useEffect(() => {
    if (fieldValues.dateImageFond && fieldValues.emplacement !== "deux") setFieldValues((prev) => ({ ...prev, dateImageFond: "" }));
  }, [fieldValues.dateImageFond, fieldValues.emplacement]);
  // Verres (21/10/2026) : sur le verre 1 sans logo, le premier texte est offert → son étiquette dit
  // « (offert) » à la place de « (+3 €) ». Même fonction que le prix (texteOffertVerre1).
  const cleTexteOffert = RV && (!perGlass || activeGlass === 0)
    ? texteOffertVerre1(product, fieldValues, variant?.id, visibleFields.map((f) => f.key)) : null;
  // Faces offertes (Collier Quatre Mots, 02/11/2026) : la 1re face remplie « (offerte) », les autres « (+3 €) ».
  const faceOff = product.engravingPricing?.textesOfferts ? facesOffertes(product, fieldValues) : null;
  const etiquetteChamp = (f) => {
    if (faceOff && (product.engravingPricing.textKeys || []).includes(f.key)) {
      const prix = String(product.engravingPricing.textExtra || 0).replace(".", ",");
      const txt = faceOff.cles.includes(f.key) ? (faceOff.aucune ? "(1re face remplie offerte)" : "(offerte)") : `(+${prix} €)`;
      return <>{f.label} <span style={{ color: faceOff.cles.includes(f.key) ? "#1c6b3a" : "#7c6120", fontWeight: 600 }}>{txt}</span></>;
    }
    return cleTexteOffert === f.key ? String(f.label || "").replace(/\(\+\s*[\d,.]+\s*€\)/, "(offert)") : f.label;
  };

  // Menu de personnalisation par onglets (opt-in via product.personaTabs).
  // Chaque onglet = { key, label, sub, fields:[...clés] }. Les champs non listés
  // vont dans le PREMIER onglet (par défaut). N'affecte que les produits qui le déclarent.
  const personaTabs = product.personaTabs || null;
  // Onglet d'un champ : celui qui le liste ; sinon l'onglet "catchAll" ; sinon
  // "*" = champ commun toujours visible (sous les onglets, comme les maquettes).
  const tabOf = (key) => {
    if (!personaTabs) return null;
    const inTab = personaTabs.find((t) => (t.fields || []).includes(key));
    if (inTab) return inTab.key;
    const catchAll = personaTabs.find((t) => t.catchAll);
    return catchAll ? catchAll.key : "*";
  };
  const curPersonaTab = personaTab || (personaTabs ? personaTabs[0].key : null);

  function setField(key, value) {
    // Audit du 08/12/2026 : un champ caché par un autre choix (« Texte au dos » quand on repasse de « photo » à
    // « texte ») gardait sa valeur → facturé et gravé sans être affiché. On le vide quand il se cache.
    setFieldValues((prev) => {
      const next = { ...prev, [key]: value };
      for (const f of product.personalizationFields || []) if (f.showIfField === key && f.showIfValue !== value && next[f.key]) next[f.key] = "";
      return next;
    });
  }
  // Menu ↔ aperçu cristal : un choix du menu déplace le texte, sauf s'il est déjà de ce côté.
  const textePosMenu = fieldValues["textePos"];
  useEffect(() => {
    const cible = POSITIONS_TEXTE[textePosMenu];
    if (!cible) return;
    if (crystalTextPos && regionTexte(crystalTextPos.x, crystalTextPos.y) === textePosMenu) return;
    setTextePosCmd({ ...cible, n: Date.now() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textePosMenu]);
  // Texte glissé à la main → le menu suit (le côté le plus proche ; au milieu, on le laisse).
  function menuSuitLeTexte(p) {
    const r = regionTexte(p.x, p.y);
    if (r && r !== fieldValues["textePos"]) setField("textePos", r);
  }
  // Parcours guidé (carafe…) : la gravure doit être COMPLÈTE pour ajouter au panier.
  const parcours = product.parcoursGuide ? parcoursEtat(product, fieldValues) : product.gobeletParcours ? gobeletEtat(fieldValues) : null;
  const parcoursBloque = Boolean(parcours) && !parcours.ok;
  const ajoutBloque = parcoursBloque || Boolean(langueManque);

  // Libellé lisible d'une valeur (police, couleur, liste déroulante).
  function valueLabel(field, value) {
    if (!value) return "";
    if (field.type === "font") return getFontLabel(value);
    if (field.options) return field.options.find((o) => o.value === value)?.label || value;
    return value;
  }

  // Construit le texte de personnalisation.
  //  - forClient = true  : version courte et propre pour la cliente (panier/checkout),
  //                        SANS les détails techniques (taille, position, emplacement…).
  //  - forClient = false : version COMPLÈTE pour l'atelier (admin / e-mail / fiche).
  function buildPersonalization(forClient = false) {
    if (product.personalizationFields) {
      const aDuTexte = visibleFields.some((f) => (!f.type || f.type === "text" || f.type === "textarea") && (fieldValues[f.key] || "").toString().trim());
      const parts = visibleFields
        .filter((f) => f.type !== "note" && f.type !== "modele" && f.type !== "couverts")
        // La police n'a de sens que s'il y a un texte à graver.
        .filter((f) => f.type !== "font" || aDuTexte)
        // Côté cliente : on ne garde que les textes saisis (pas emplacement, police, etc.).
        .filter((f) => !forClient || f.type === "text" || f.type === "textarea" || !f.type)
        .map((f) => {
          const raw = (fieldValues[f.key] || "").toString().trim();
          if (!raw) return null;
          // Décor choisi (♥ ★…) écrit AUTOUR du texte, comme sur l'aperçu (05/11/2026, commande 1K8QTJYM).
          const val = texteAvecDecor(f.key, valueLabel(f, raw), fieldValues);
          return forClient ? val : `${f.label} : ${val}`;
        })
        .filter(Boolean);
      // Modèle de gravure.
      const mField = visibleFields.find((f) => f.type === "modele");
      if (mField) {
        const tpl = MODELES[mField.template];
        const mv = fieldValues[mField.key];
        if (tpl && mv && mv.text) {
          const mLayout = mv.layout || tpl.layout || tpl.style || "stack";
          const styleLabel = layoutLabel(tpl, mLayout);
          if (forClient) {
            // Version cliente : juste les textes gravés (ou le nom du visuel choisi).
            const clTexts = tpl.lines
              .filter((l) => !l.below || mv.addText !== false)
              .map((l) => (mv.text[l.key] || "").trim())
              .filter(Boolean);
            parts.push(`Gravure : ${clTexts.length ? clTexts.join(" / ") : styleLabel}`);
          } else {
            const lines = tpl.lines
              .filter((l) => !l.below || mv.addText !== false)
              .map((l) => {
                const t = (mv.text[l.key] || "").trim();
                // Police enregistrée comme classe (« fnt-pacifico ») : on la lit sans le préfixe, sinon
                // la commande écrivait « Robson () » sans la police (0SJAY2KK, 05/11/2026).
                const fk = String((mv.fonts || {})[l.key] || l.font || "").replace(/^fnt-/, "");
                return t ? `${t} (${getFontLabel(fk) || fk})` : null;
              })
              .filter(Boolean);
            if (lines.length) parts.push(`Modèle « ${tpl.label} »${styleLabel ? ` (${styleLabel})` : ""} : ${lines.join(" / ")}`);
            else parts.push(`Modèle « ${tpl.label} » (${styleLabel})`);
            if (mLayout === "badge") parts.push(`Fond du badge : ${mv.bg === "plein" ? "plein" : "sans fond (au trait)"}`);
            // Un design image (Jack Daniel's…) n'a pas de motif : ne pas écrire « Motif : Ancre » (motif par défaut, jamais vu).
            if (mv.motif && mv.motif !== "aucun" && !imageDesign(tpl, mLayout)) {
              parts.push(`Motif : ${(MOTIF_LIST.find((x) => x.id === mv.motif) || {}).label || mv.motif}`);
            }
            if (modeleLayout?.label) parts.push(modeleLayout.label.charAt(0).toUpperCase() + modeleLayout.label.slice(1));
          }
        }
      }
      // Couverts enfants : thème + un animal par couvert.
      const cField = visibleFields.find((f) => f.type === "couverts");
      if (cField) {
        const cv = fieldValues[cField.key];
        if (cv && cv.animals) {
          const th = (cField.themes || []).find((t) => t.key === cv.theme);
          const lines = (cField.pieces || [])
            .map((p) => {
              const ak = cv.animals[p.key];
              const al = ak ? ((th?.animals || []).find((a) => a.key === ak) || {}).label : null;
              return al ? `${p.label} : ${al}` : null;
            })
            .filter(Boolean);
          if (lines.length) {
            parts.push(forClient
              ? `Animaux (${th?.label || cv.theme}) — ${lines.join(", ")}`
              : `Thème ${th?.label || cv.theme} · ${lines.join(" · ")}`);
          }
        }
      }
      // Côté cliente : on s'arrête là (pas de mesures ni de positions).
      if (forClient) {
        if (photoSrc) parts.push("Photo personnalisée");
        return parts.join(" · ");
      }
      // Taille + position du logo / texte gravé (éditeur interactif), pour l'atelier.
      if (engraveCfg && photoSrc && photoLayout?.label) {
        parts.push(`Gravure FACE — logo/photo : ${photoLayout.label}`);
      }
      if (engraveCfg && previewLines.length > 0 && textLayout?.label) {
        parts.push(`Gravure FACE — ${textLayout.label}`);
      }
      // Mode "les deux" : placement du fond.
      if (dualMode && photoSrcFond && photoLayoutFond?.label) {
        parts.push(`Gravure FOND — photo : ${photoLayoutFond.label}`);
      }
      if (dualMode && (fieldValues["texteFond"] || "").trim() && textLayoutFond?.label) {
        parts.push(`Gravure FOND — ${textLayoutFond.label}`);
      }
      if (dualMode && fieldValues["fondType"] === "dessin" && fieldValues["motifFond"] && fieldValues["motifFond"] !== "aucun" && motifLayoutFond?.label) {
        parts.push(`Gravure FOND — dessin « ${fieldValues["motifFond"]} » : ${motifLayoutFond.label}`);
      }
      // Cristal : placement du texte choisi par le client (glisser-déposer).
      if (product.crystal3d && previewLines.length > 0 && crystalTextPos?.label) {
        parts.push(`Texte gravé placé : ${crystalTextPos.label}`);
      }
      // Texte dans une autre langue (07/11/2026) : la langue, le texte tapé et la relecture.
      if (aTexteEnLangue(fieldValues)) {
        const r = resumeLangue(fieldValues);
        parts.push(forClient ? `en ${langueDe(fieldValues.langue).nom.toLowerCase()}` : `Langue : ${r}`);
      }
      return parts.join(" · ");
    }
    return personalization.trim();
  }

  // --- Personnalisation PAR VERRE (lots vin/flûte) ---
  // Résumé court d'un verre (modèle + prénom + date + police) pour la commande.
  function glassSummary(fv, forClient = false) {
    const p = [];
    if ((fv.numstyle || "").trim()) p.push(`modèle n°${fv.numstyle.trim()}`);
    if ((fv.gravureExemple || "").trim()) p.push(`style « ${fv.gravureExemple.trim()} »`);
    if ((fv.noelModele || "").trim()) p.push(`modèle de Noël n°${fv.noelModele.trim()}`);
    if ((fv.lettreFleurie || "").trim()) p.push(`lettre fleurie « ${fv.lettreFleurie.trim()} »`);
    if (fv.photo) p.push("photo/logo fourni");
    if ((fv.prenom || "").trim()) p.push(`« ${fv.prenom.trim()} »`);
    if ((fv.texte || "").trim()) p.push(`« ${texteAvecDecor("texte", fv.texte, fv)} »`);
    if (aTexteEnLangue(fv)) p.push(forClient ? `en ${langueDe(fv.langue).nom.toLowerCase()}` : `langue : ${resumeLangue(fv)}`);
    if ((fv.initiale || "").trim()) p.push(`initiale ${fv.initiale.trim()}`);
    if ((fv.date || "").trim()) p.push(`date ${texteAvecDecor("date", fv.date, fv)}`);
    if ((fv.texte2 || "").trim()) p.push(`date ${texteAvecDecor("texte2", fv.texte2, fv)}`);
    if (!forClient && fv.emplacement && fv.emplacement !== "face") p.push(`emplacement : ${fv.emplacement}`);
    if (!forClient && (fv.police || "").trim()) p.push(`police ${getFontLabel(fv.police)}`);
    return p.join(" · ") || "à préciser";
  }
  function syncedGlassConfigs() {
    const a = [...glassConfigs];
    a[activeGlass] = { ...fieldValues };
    for (let i = 0; i < pgCount; i++) if (!a[i]) a[i] = {};
    return a.slice(0, pgCount);
  }
  function perGlassText(forClient) {
    return syncedGlassConfigs().map((fv, i) => `Verre ${i + 1} : ${glassSummary(fv, forClient)}`).join(forClient ? "  |  " : "  |  ");
  }
  function switchGlass(i) {
    const a = [...glassConfigs];
    a[activeGlass] = { ...fieldValues };
    if (!a[i]) a[i] = {};
    setGlassConfigs(a);
    setFieldValues(a[i]);
    setActiveGlass(i);
  }
  function enablePerGlass(on) {
    if (on) {
      const a = Array.from({ length: pgCount }, (_, i) => (i === 0 ? { ...fieldValues } : {}));
      setGlassConfigs(a); setActiveGlass(0); setPerGlass(true);
    } else {
      setFieldValues(glassConfigs[0] || fieldValues);
      setPerGlass(false); setActiveGlass(0);
    }
  }

  // À l'unité : changer la quantité change le nombre de verres « chacun différent ».
  useEffect(() => {
    if (!perGlass) return;
    if (pgCount < 2) { enablePerGlass(false); return; }
    if (activeGlass >= pgCount) switchGlass(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pgCount]);
  function ouvrirPrixVerres() {
    const g = document.getElementById("prix-gravure-verres");
    if (!g) return;
    const d = g.closest("details"); if (d) d.open = true;
    g.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Police et couleur sélectionnées (pour l'aperçu en direct).
  const fontField = visibleFields.find((f) => f.type === "font");
  // La police proposée (Playfair) est ENREGISTRÉE dès que le champ s'affiche :
  // la cliente voit ce qu'elle a sélectionné, l'atelier sait quoi graver
  // (commande 0ZH3LP9M du 11/10/2026 arrivée sans police). Le parcours guidé
  // gère sa police lui-même (un modèle décoré n'en a pas).
  const policesVides = (product.parcoursGuide || product.gobeletParcours) ? "" : visibleFields
    .filter((f) => f.type === "font" && !fieldValues[f.key]).map((f) => f.key).join(",");
  useEffect(() => {
    if (!policesVides) return;
    setFieldValues((prev) => {
      const next = { ...prev };
      for (const k of policesVides.split(",")) if (!next[k]) next[k] = "playfair";
      return next;
    });
  }, [policesVides]);
  const colorField = visibleFields.find((f) => f.type === "color");
  const photoField = visibleFields.find((f) => f.type === "photo");
  const photoUrl = photoField ? fieldValues[photoField.key] : "";
  // Modèle emblème (badge prêt à personnaliser) : génère une image (data URL)
  // qui passe par le même pipeline d'aperçu que la photo/logo.
  const badgeField = visibleFields.find((f) => f.type === "badge");
  const badgeUrl = badgeField ? fieldValues[badgeField.key] : "";
  // Affichable si c'est une vraie image : URL externe (http), data:, ou chemin
  // interne (/api/img/... renvoyé par le téléversement). Le badge a priorité s'il est rempli.
  const photoCandidate = badgeUrl || photoUrl;
  const photoSrc = photoCandidate && (photoCandidate.startsWith("http") || photoCandidate.startsWith("data:") || photoCandidate.startsWith("/")) ? photoCandidate : "";
  // Quand la cliente charge/change sa photo, on réaffiche l'aperçu cristal.
  useEffect(() => { if (photoSrc) setCrystalPreviewActive(true); }, [photoSrc]);
  // Modèle de gravure (page dédiée propulsée par le moteur partagé).
  const modeleField = visibleFields.find((f) => f.type === "modele");
  const modeleTemplate = modeleField?.template;
  const modeleVal = modeleField ? (fieldValues[modeleField.key] && fieldValues[modeleField.key].text ? fieldValues[modeleField.key] : defaultModele(modeleTemplate)) : null;
  // Emplacement de la gravure : face avant, ou fond (vue de dessus, zone ronde).
  // Sur une page "modèle", on part sur la face par défaut pour montrer l'aperçu d'emblée.
  const emplacement = fieldValues["emplacement"] || (modeleField ? "face" : undefined);
  const dualMode = emplacement === "deux"; // graver les DEUX côtés (face + fond)
  const side = dualMode ? activeSide : (emplacement === "fond" ? "fond" : "face"); // côté affiché
  const isFond = side === "fond";
  const fondCfg = adminZones.fond || product.engraveFond || null;
  const editCfg = isFond && fondCfg ? fondCfg : engraveCfg;
  const mainSrc = images[activeImg];
  // Vidéo produit (mp4) : ajoutée EN PREMIER dans la galerie si le produit en a une.
  // Pour les produits sans vidéo, galleryMedia === images (aucun changement).
  const galleryMedia = product.video ? [product.video, ...images] : images;
  const activeMedia = galleryMedia[activeImg] ?? mainSrc;
  const activeIsVideo = /\.(mp4|webm|ogv|mov)$/i.test(String(activeMedia || ""));
  const onFaceImg = images[activeImg] === engraveImage;
  const onFondImg = images[activeImg] === product.fondImage;
  const showEditor = Boolean(engraveCfg) && ((side === "face" && onFaceImg) || (side === "fond" && onFondImg));
  // Photo dédiée au fond (mode "les deux")
  const photoUrlFond = fieldValues["photoFond"] || "";
  const photoSrcFond = photoUrlFond && (photoUrlFond.startsWith("http") || photoUrlFond.startsWith("data:") || photoUrlFond.startsWith("/")) ? photoUrlFond : "";
  // Matière de l'échantillon témoin (aperçu) selon le type de produit.
  const material =
    product.crystal3d ? "crystal" : product.category === "mariage" ? "wood" : "metal";
  // Texte gravé dans une autre langue (07/11/2026) : son écriture Noto (tamoul, arabe, hébreu, chinois).
  const previewFontClass = (langueActive(fieldValues) && classeLangue(fieldValues.langue)) || getFontClass(fieldValues[fontField?.key] || "playfair");
  const [, setPoliceLangueVersion] = useState(0);
  useEffect(() => {
    const f = () => setPoliceLangueVersion((n) => n + 1);
    window.addEventListener("niv-police-langue", f);
    return () => window.removeEventListener("niv-police-langue", f);
  }, []);
  const previewColor = (colorField && fieldValues[colorField.key]) || ENGRAVE_PREVIEW;

  // Lignes de texte à montrer dans l'aperçu (champs texte non vides).
  // (Le texte du FOND n'en fait pas partie : il ne s'affiche que côté fond, mode « les deux ».)
  const previewLines = visibleFields
    .filter((f) => (f.type === "text" || f.type === "textarea" || !f.type) && !f.noPreview && f.key !== "texteFond")
    // Option « décor autour du texte » (★ ♥ ✿ ◆ •) : autour du texte, de la date ou des deux (07/11/2026),
    // la MÊME règle que l'atelier (texteAvecDecor).
    .flatMap((f) => (fieldValues[f.key] || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l, i) => (i === 0 ? texteAvecDecor(f.key, l, fieldValues) : l)));
  // Verres SANS champ « emplacement » (vin, flûte, carafe) : dès que le client écrit
  // son premier texte, on bascule la galerie sur la photo du verre vierge pour montrer
  // la gravure en direct (même expérience que le verre à whisky). Une seule fois — le
  // client reste libre de naviguer dans les photos ensuite.
  // Motif du STYLE choisi (n°) : image posée sur le verre (si le produit a une
  // bibliothèque styleImages { "1": "/produits/…", … }). Se pose comme la photo.
  const styleNum = (fieldValues["numstyle"] || "").trim();
  // 🎄 Modèle de Noël (Gestion → Fêtes) : son image se pose sur la photo comme un modèle numéroté.
  const noelSrc = fieldValues.mode === "noel" ? ((product.noel?.images || []).find((m) => String(m.n) === String(fieldValues.noelModele || ""))) : null;
  const noelSrcImg = noelSrc ? (noelSrc.trace || noelSrc.src || "") : "";
  const styleMotifSrc = noelSrcImg || (product.styleImages && product.styleImages[styleNum]) || "";
  // Modèles qui contiennent DÉJÀ le texte (prénoms/cadres/banderoles) : le prénom
  // du client est gravé DANS le style du modèle, au milieu — on ne l'affiche donc
  // PAS en plus sur le verre (mais on le garde pour l'atelier / la commande).
  const styleTextInMotif = (product.styleTextInMotif || []).map(String).includes(styleNum);
  // Zone d'écriture du modèle choisi (banderole/cadre) : le texte y est verrouillé,
  // centré, et la police s'auto-réduit pour toujours tenir dedans.
  // Points Nom/Date : priorité aux réglages admin (même page que le cadre), repli sur le code.
  const styleZone = (adminTextZones && adminTextZones[styleNum]) || (product.styleTextZone && product.styleTextZone[styleNum]) || null;
  const hadPreviewTextRef = useRef(false);
  const lastEngraveImageRef = useRef(null);
  useEffect(() => {
    if (!engraveCfg || !engraveImage) return;
    if ((product.personalizationFields || []).some((f) => f.key === "emplacement")) return;
    // La PHOTO téléversée compte comme contenu : sans ça, l'aperçu restait sur
    // la photo d'exemple et la cliente ne voyait jamais sa photo sur le produit.
    const hasContent = previewLines.length > 0 || Boolean(styleMotifSrc) || Boolean(photoSrc);
    // Nouveau contenu, OU changement de taille (engraveImage change) pendant
    // qu'un contenu est affiché : on saute sur la photo vierge de la taille choisie.
    if (hasContent && (!hadPreviewTextRef.current || engraveImage !== lastEngraveImageRef.current)) {
      const idx = images.indexOf(engraveImage);
      if (idx >= 0) setActiveImg(idx);
    }
    hadPreviewTextRef.current = hasContent;
    lastEngraveImageRef.current = engraveImage;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewLines.length, styleMotifSrc, photoSrc, engraveImage]);
  // Mode "les deux" : la photo et le texte affichés dépendent du côté en cours (face / fond).
  const editPhotoSrc = (dualMode && side === "fond") ? photoSrcFond : photoSrc;
  let editLines;
  if (dualMode && side === "fond") {
    editLines = (fieldValues["texteFond"] || "").split("\n").map((l) => l.trim()).filter(Boolean);
  } else {
    // Face (y compris en mode « les deux ») : tous les textes de la face — texte, date, et les
    // prénoms d'un modèle ou d'une lettre fleurie (verre à cocktail, 28/10/2026).
    editLines = (styleTextInMotif || (styleZone && styleMotifSrc)) ? [] : previewLines;
  }
  // Mini-aperçu d'un modèle à zones (banderole, cadre) : le nom et la date s'écrivent À LEUR
  // ENDROIT (points t / d du modèle), jamais empilés au milieu du dessin (28/10/2026, gérant :
  // « fais attention que les textes soient pas superposés »).
  const miniZoneTexts = (() => {
    if (styleTextInMotif || !styleZone || !styleMotifSrc || editPhotoSrc || !previewLines.length) return null;
    const dateTxt = (fieldValues["date"] || "").trim();
    const nom = previewLines.filter((l) => l !== dateTxt).join(" ");
    const ml = motifZone
      ? { cx: (motifZone.left + motifZone.width / 2) / 100, cy: (motifZone.top + motifZone.height / 2) / 100, size: Math.min(motifZone.width / 100, (motifZone.height / 100) / (motifAspect || 1)), aspect: motifAspect || 1 }
      : { ...photoLayout, aspect: photoLayout?.aspect || motifAspect || 1 };
    const size = ml.size ?? 0.2, aspect = ml.aspect ?? 1;
    const pt = (p) => ({ x: (ml.cx ?? 0.5) + ((p?.x ?? 0.5) - 0.5) * size, y: (ml.cy ?? 0.3) + ((p?.y ?? 0.5) - 0.5) * size * aspect });
    // Taille : jamais plus large que ~60 % du modèle (≈ 0,55 em par caractère).
    const taille = (txt, base) => Math.min(base, (size * 0.5) / Math.max(1, txt.length * 0.55));
    const t = nom && styleZone.t ? pt(styleZone.t) : null;
    const d = dateTxt && styleZone.d ? pt(styleZone.d) : null;
    // Nom et date sur la même ligne du modèle (banderole) : une seule ligne, sinon ils se chevauchent.
    if (t && d && Math.abs(t.y - d.y) < size * aspect * 0.08) {
      const txt = `${nom} · ${dateTxt}`;
      const tt = taille(txt, size * 0.065);
      // Trop long pour rester lisible dans la petite fenêtre (150 px) : les prénoms seuls ;
      // la date reste écrite dans la légende sous la grande photo.
      if (tt * 150 < 4.2) return [{ text: nom, ...t, x: (t.x + d.x) / 2, size: taille(nom, size * 0.065) }];
      return [{ text: txt, x: (t.x + d.x) / 2, y: (t.y + d.y) / 2, size: tt }];
    }
    const out = [];
    if (t) out.push({ text: nom, ...t, size: taille(nom, size * 0.09) });
    if (d) out.push({ text: dateTxt, ...d, size: taille(dateTxt, size * 0.07) });
    return out;
  })();
  const setPhotoLayoutSide = (dualMode && side === "fond") ? setPhotoLayoutFond : setPhotoLayout;
  const setTextLayoutSide = (dualMode && side === "fond") ? setTextLayoutFond : setTextLayout;
  const hasTextFields = visibleFields.some(
    (f) => f.type === "text" || f.type === "textarea" || !f.type
  );

  // Aperçu 3D (bijoux à forme simple, ex. collier barre) : textes des faces + finition.
  const faceTexts = visibleFields
    .filter((f) => f.type === "text" || f.type === "textarea" || !f.type)
    .map((f) => fieldValues[f.key] || "");
  const FINISH_MAP = {
    "argenté": "silver", "argente": "silver", "doré": "gold", "dore": "gold",
    "noir": "black", "or rose": "rose", "arc en ciel": "rainbow",
  };
  const finish3d = FINISH_MAP[(variant.title || "").toLowerCase()] || "silver";
  const motifVals = [1, 2, 3, 4].map((i) => fieldValues["motif" + i] || "");
  const motifPositions = [1, 2, 3, 4].map((i) => (fieldValues["motifPos" + i] === "below" ? "below" : "above"));
  const direction3d = fieldValues["sens"] === "down" ? "down" : "up";

  // Aperçu 3D cœur ouvrable (médaillon) : 4 faces + finition (argent / bicolore) + photo.
  // Aperçu 3D automatique (gravure) — utilisé seulement s'il n'y a PAS de fichier 3D fourni.
  const any3d = (product.engrave3d || product.engraveHeart3d || product.engraveBook3d || product.engraveEnvelope3d || product.engravePlate3d || product.engraveGourmette3d || product.engraveSilicone3d || product.engraveLeather3d || product.engraveBar3d) && !product.model3d;
  // Bracelet à plaque (gourmette / silicone / cuir / barre fine) : texte gravé sur la plaque.
  const gourmetteText = fieldValues["texte"] || "";
  const _bt = (variant.title || "").toLowerCase();
  const braceletFinish = _bt.includes("rose")
    ? "rose"
    : _bt.includes("dor")
      ? "gold"
      : _bt.includes("noir")
        ? "black"
        : "silver";
  const braceletBand = product.engraveLeather3d ? "leather" : product.engraveSilicone3d ? "silicone" : product.engraveBar3d ? "finechain" : "chain";
  const braceletFin = product.engraveGourmette3d ? "silver" : braceletFinish;
  const braceletSlim = Boolean(product.engraveBar3d);
  // Plaque acier : recto / verso, texte + photo (sur la face choisie).
  const plateFaces = [fieldValues["recto"] || "", fieldValues["verso"] || ""];
  const plateTitle = (variant.title || "").toLowerCase();
  const plateFinish = plateTitle.includes("dor")
    ? "gold"
    : (plateTitle.includes("noir") && !plateTitle.includes("argent"))
      ? "black"
      : "silver";
  // Collier enveloppe : la plaque sort et montre recto / verso.
  const envFaces = [fieldValues["recto"] || "", fieldValues["verso"] || ""];
  const envTitle = (variant.title || "").toLowerCase();
  const envFinish = envTitle.includes("rose")
    ? "rose"
    : envTitle.includes("argent")
      ? "silver"
      : "gold";
  // Le verso se montre dès qu'un texte y est saisi (l'option « Recto-Verso » n'existe plus
  // depuis le 18/10/2026 : chaque face est payée à part).
  const envTwoSided = Boolean(envFaces[1].trim()) || (variant.title || "").includes("Recto-Verso");
  // Médaillon livre : couverture + 3 pages intérieures (texte + motif + position).
  const bookFaces = [
    fieldValues["couverture"] || "",
    fieldValues["page1"] || "",
    fieldValues["page2"] || "",
    fieldValues["page3"] || "",
  ];
  const bookMotifs = [1, 2, 3, 4].map((i) => fieldValues["motif" + i] || "");
  const bookMotifPositions = [1, 2, 3, 4].map((i) => fieldValues["motifPos" + i] || "hd");
  const bookTitle = (variant.title || "").toLowerCase();
  const bookFinish = bookTitle.includes("argent") && bookTitle.includes("dor")
    ? "bicolore"
    : bookTitle.includes("dor")
      ? "gold"
      : "silver";
  // Médaillon livre : 5 faces (couverture, 3 pages, dos).
  const heartFaces = [
    fieldValues["cover"] || "",
    fieldValues["page1"] || "",
    fieldValues["page2"] || "",
    fieldValues["page3"] || "",
    fieldValues["backcover"] || "",
  ];
  const finishHeart = (() => {
    const t = (variant.title || "").toLowerCase();
    if (t.includes("bicolore")) return "bicolore";
    if (t.includes("doré") || t.includes("dore")) return "gold"; // médaillon doré → aperçu 3D or
    return "silver";
  })();
  const heartPhoto = photoSrc; // photo réelle uniquement (url/data)
  // Page choisie pour la photo (la cliente la place où elle veut).
  const HEART_PAGE_INDEX = { cover: 0, page1: 1, page2: 2, page3: 3, backcover: 4 };
  const heartPhotoIndex = HEART_PAGE_INDEX[fieldValues["photoPage"]] ?? 1;

  function loadImg(src) {
    return new Promise((res, rej) => {
      // window.Image : le VRAI constructeur du navigateur. « new Image() » nu
      // prenait le composant next/image importé en haut du fichier (même nom)
      // → « not a constructor » → TOUTES les compositions d'aperçu échouaient
      // en silence (repli photo brute). Découvert le 21/08/2026.
      const im = new window.Image();
      im.crossOrigin = "anonymous"; // évite le canvas "contaminé" sur iOS (CDN)
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = src;
    });
  }
  // Compose le visuel EXACT : la photo du verre + l'image/photo choisie, posée
  // dans la zone gravable. 100 % fiable (canvas + fichiers même origine), contrairement
  // à une capture d'écran du DOM (qui n'arrivait pas à inclure l'image Next.js).
  // Aperçu EXACT du montage de la cliente : la photo vierge + le motif/la photo
  // à l'endroit et à la taille qu'elle a choisis (glisser/curseur), + son texte
  // dans sa police. Joint à la commande (admin + e-mail) pour graver à l'identique.
  // `cote` (verres face / fond / les deux, 16/10/2026) : le contenu d'UN côté, comme dans l'éditeur
  // (sa photo, sa place, SES lignes). Le cadre est carré, photo du verre recadrée comme la galerie,
  // pour que le visuel enregistré soit celui que la cliente a vu.
  async function composeEditorScene(glassUrl, box, cote = null) {
    const g = await loadImg(glassUrl);
    const gw = g.naturalWidth || 800, gh = g.naturalHeight || 800;
    const W = cote ? Math.min(1200, Math.max(gw, gh)) : gw, H = cote ? W : gh;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    if (cote) {
      const k = Math.max(W / gw, H / gh);
      ctx.drawImage(g, (W - gw * k) / 2, (H - gh * k) / 2, gw * k, gh * k);
    } else {
      ctx.drawImage(g, 0, 0, W, H);
    }
    const art = cote ? cote.photo : (photoSrc || styleMotifSrc);
    const linesC = cote ? cote.lines : previewLines;
    if (art) {
      const a = await loadImg(art);
      const ar = (a.naturalWidth || 1) / (a.naturalHeight || 1);
      const lay = cote ? cote.photoLayout : photoLayout;
      let dw, dh, ccx, ccy;
      if (lay && lay.size) {
        dw = lay.size * W; dh = dw / ar;
        ccx = (lay.cx ?? 0.5) * W; ccy = (lay.cy ?? 0.5) * H;
      } else {
        dw = box.width * W * 0.75; dh = dw / ar;
        if (dh > box.height * H) { dh = box.height * H * 0.75; dw = dh * ar; }
        ccx = (box.left + box.width / 2) * W; ccy = (box.top + box.height / 2) * H;
      }
      if (cote) { ctx.filter = "grayscale(1) contrast(1.5) brightness(1.08)"; ctx.globalAlpha = 0.85; ctx.globalCompositeOperation = "multiply"; }
      else if (!photoSrc) { ctx.filter = "grayscale(1) contrast(1.15)"; ctx.globalAlpha = 0.92; }
      ctx.drawImage(a, ccx - dw / 2, ccy - dh / 2, dw, dh);
      ctx.filter = "none"; ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    if (linesC.length > 0) {
      const lay = cote ? cote.textLayout : textLayout;
      const fam = fontFamilyFor(getFontClass(fieldValues[fontField?.key] || "playfair"));
      const fs = Math.max(10, (lay?.fitScale || lay?.scale || 0.05) * W);
      ctx.fillStyle = ENGRAVE_PREVIEW;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `${fs}px ${fam}`;
      const tcx = (lay?.cx ?? (box.left + box.width / 2)) * W;
      const tcy = (lay?.cy ?? (box.top + box.height * 0.85)) * H;
      const lh = fs * 1.15;
      const y0 = tcy - ((linesC.length - 1) * lh) / 2;
      linesC.forEach((l, i) => ctx.fillText(l, tcx, y0 + i * lh));
    }
    return c.toDataURL("image/jpeg", 0.9);
  }
  async function composeOnGlass(glassUrl, artUrl, box) {
    const [g, a] = await Promise.all([loadImg(glassUrl), loadImg(artUrl)]);
    const W = g.naturalWidth || 800, H = g.naturalHeight || 800;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.drawImage(g, 0, 0, W, H);
    const zx = box.left * W, zy = box.top * H, zw = box.width * W, zh = box.height * H;
    const ar = (a.naturalWidth || 1) / (a.naturalHeight || 1);
    let dw = zw, dh = zw / ar;
    if (dh > zh) { dh = zh; dw = zh * ar; }
    ctx.drawImage(a, zx + (zw - dw) / 2, zy + (zh - dh) / 2, dw, dh);
    return c.toDataURL("image/jpeg", 0.9);
  }
  // Résout la vraie font-family d'une classe (.fnt-cinzel…) au moment du rendu.
  const _famCache = {};
  function fontFamilyFor(cls) {
    const key = cls || "fnt-playfair";
    if (_famCache[key]) return _famCache[key];
    const s = document.createElement("span");
    s.className = key; s.style.cssText = "position:absolute;visibility:hidden"; s.textContent = "Ag";
    document.body.appendChild(s);
    const fam = getComputedStyle(s).fontFamily || "serif";
    document.body.removeChild(s);
    return (_famCache[key] = fam);
  }
  // Motif (ancre, étoile…) teinté à la couleur de gravure, en canvas.
  // IMPORTANT : on charge le PNG (pas le SVG) — sur iOS, dessiner un SVG sur un
  // canvas le « contamine » et fait échouer toDataURL (verre vide). Le PNG, non.
  async function tintedMotif(id, color, sizePx) {
    try {
      const im = await loadImg(`/motifs/${id}.png`);
      const s = Math.max(2, Math.round(sizePx));
      const c = document.createElement("canvas"); c.width = s; c.height = s;
      const ctx = c.getContext("2d");
      ctx.drawImage(im, 0, 0, s, s);
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = color; ctx.fillRect(0, 0, s, s);
      return c;
    } catch { return null; }
  }
  // Dessine un modèle (texte + motif) à la main sur le verre (ou sur fond
  // transparent pour le fichier à graver). 100 % fiable : vraies polices via canvas.
  async function renderModele(mv, template, color, { glassUrl, box }) {
    const tpl = MODELES[template];
    let cw, ch, rx, ry, rw, rh, g = null;
    if (glassUrl) {
      g = await loadImg(glassUrl);
      cw = g.naturalWidth || 800; ch = g.naturalHeight || 800;
      rx = box.left * cw; ry = box.top * ch; rw = box.width * cw; rh = box.height * ch;
    } else {
      rw = Math.round(box.width * 1000); rh = Math.round(box.height * 1000);
      cw = rw; ch = rh; rx = 0; ry = 0;
    }
    const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
    const ctx = cv.getContext("2d");
    if (g) ctx.drawImage(g, 0, 0, cw, ch);
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch { /* ignore */ } }
    if (tpl) {
      const text = mv?.text || {}, fonts = mv?.fonts || {};
      const layout = mv?.layout || tpl.layout || "stack";
      const cx = rx + rw / 2;
      const get = (k) => { const l = tpl.lines.find((x) => x.key === k); if (!l) return null; const txt = (text[k] || "").trim() || l.placeholder || ""; return txt ? { txt, cls: fonts[k] || l.font, em: l.em || 1, bold: l.bold, mid: k === "mid" } : null; };
      const subLine = tpl.lines.find((l) => l.below);
      const subTxt = subLine && mv?.addText !== false ? ((text[subLine.key] || "").trim() || subLine.placeholder || "") : "";
      const rows = [];
      const dsgR = imageDesign(tpl, layout);
      if (dsgR) {
        // Design « image » (Jack Daniel's, Papa poule…) : l'image fixe, puis le prénom / la date dessous,
        // exactement comme ModeleArt l'affiche sur la fiche (05/11/2026, commande 0SJAY2KK).
        rows.push({ k: "img", src: (color || "").toLowerCase() === "#3a2f1d" ? dsgR.dark : dsgR.light, em: 4.6 });
      } else if (layout === "classic") {
        const t = get("top"), m = get("mid"), b = get("bot");
        if (t) rows.push({ k: "text", ...t });
        rows.push({ k: "flourish" });
        if (m) rows.push({ k: "text", ...m });
        rows.push({ k: "flourish" });
        if (b) rows.push({ k: "text", ...b });
        if (mv?.motif && mv.motif !== "aucun") rows.push({ k: "motif", id: mv.motif, em: 0.95 });
      } else {
        tpl.lines.filter((l) => !l.below).forEach((l) => { const r = get(l.key); if (r) rows.push({ k: "text", ...r }); });
        if (mv?.motif && mv.motif !== "aucun") rows.push({ k: "motif", id: mv.motif, em: 1.15 });
      }
      if (subTxt && subLine) rows.push({ k: "text", txt: subTxt, cls: fonts[subLine.key] || subLine.font, em: subLine.em || 0.5 });

      let base = Math.min(rw * 0.2, rh * 0.2);
      const gap = () => base * 0.14;
      const measure = () => {
        let totalH = 0, maxW = 0;
        for (const r of rows) {
          const fs = base * (r.em || 1);
          if (r.k === "flourish") { totalH += base * 0.5; maxW = Math.max(maxW, base * 3.6); }
          else if (r.k === "img") { totalH += fs; maxW = Math.max(maxW, fs); }
          else if (r.k === "motif") { totalH += fs; maxW = Math.max(maxW, fs); }
          else { ctx.font = `${r.bold ? "700 " : ""}${fs}px ${fontFamilyFor(r.cls)}`; const w = ctx.measureText(r.txt).width * (r.mid ? 1.7 : 1); totalH += fs * 1.1; maxW = Math.max(maxW, w); }
          totalH += gap();
        }
        return { totalH, maxW };
      };
      let { totalH, maxW } = measure();
      const fit = Math.min(rw / (maxW || 1), rh / (totalH || 1), 1);
      if (fit < 1) { base *= fit; ({ totalH, maxW } = measure()); }

      ctx.fillStyle = color; ctx.strokeStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      let y = ry + (rh - totalH) / 2;
      for (const r of rows) {
        const fs = base * (r.em || 1);
        if (r.k === "flourish") {
          const fy = y + base * 0.25, half = base * 1.7;
          ctx.lineWidth = Math.max(1, base * 0.04);
          ctx.beginPath(); ctx.moveTo(cx - half, fy); ctx.lineTo(cx + half, fy); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx - half, fy, base * 0.07, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + half, fy, base * 0.07, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.moveTo(cx, fy - base * 0.13); ctx.lineTo(cx + base * 0.1, fy); ctx.lineTo(cx, fy + base * 0.13); ctx.lineTo(cx - base * 0.1, fy); ctx.closePath(); ctx.fill();
          y += base * 0.5 + gap();
        } else if (r.k === "img") {
          const im = await loadImg(r.src).catch(() => null);
          if (im) ctx.drawImage(im, cx - fs / 2, y, fs, fs);
          y += fs + gap();
        } else if (r.k === "motif") {
          const m = await tintedMotif(r.id, color, fs);
          if (m) ctx.drawImage(m, cx - fs / 2, y, fs, fs);
          y += fs + gap();
        } else {
          ctx.font = `${r.bold ? "700 " : ""}${fs}px ${fontFamilyFor(r.cls)}`;
          const ty = y + fs * 0.55;
          if (r.mid) {
            const tw = ctx.measureText(r.txt).width, sx = tw / 2 + fs * 0.45, ss = fs * 0.5;
            const star = await tintedMotif("etoile", color, ss);
            if (star) { ctx.drawImage(star, cx - sx - ss / 2, ty - ss / 2, ss, ss); ctx.drawImage(star, cx + sx - ss / 2, ty - ss / 2, ss, ss); }
          }
          ctx.fillText(r.txt, cx, ty);
          y += fs * 1.1 + gap();
        }
      }
    }
    return cv.toDataURL(glassUrl ? "image/jpeg" : "image/png", 0.92);
  }
  async function uploadDataUrl(dataUrl) {
    if (!dataUrl) return null;
    try {
      const res = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl, productSlug: product.slug }) });
      const data = await res.json();
      if (res.ok && data.ref) return "/api/img/" + data.ref;
    } catch { /* ignore */ }
    return null;
  }

  async function handleAdd() {
    if (soldOut || preparing) return;
    if (parcoursBloque) { setError(parcours.manque || "Merci de choisir votre gravure."); return; }
    if (langueManque) { setError(langueManque); return; }
    // Vérifie les champs de gravure obligatoires (selon l'option choisie).
    if (product.personalizationFields) {
      const missing = visibleFields.find(
        (f) => f.type !== "note" && f.type !== "modele" && f.type !== "couverts" && !f.optional && !(fieldValues[f.key] || fieldValues[cleSource(f.key)] || "").toString().trim()
      );
      // Modèle de gravure : au moins un texte requis (sauf si le champ est facultatif).
      if (modeleField && !modeleField.optional) {
        const mv = fieldValues[modeleField.key];
        const hasText = mv && mv.text && Object.values(mv.text).some((t) => (t || "").trim());
        if (!hasText) {
          setError("Merci d'indiquer le texte à graver.");
          return;
        }
      }
      if (missing) {
        setError(`Merci d'indiquer : ${missing.label}.`);
        return;
      }
    }
    setError("");

    // Visuel EXACT préparé par le client (verre + image/photo posée) + source du
    // fichier à graver, composés de façon fiable (canvas). Pour l'aperçu panier,
    // l'e-mail et la page atelier.
    let previewImage = null, previewImageFond = null, artworkImage = null, artworkImageFond = null;
    if (engraveCfg && hasImages) {
      setPreparing(true);
      try {
        const dsg = (modeleField && modeleVal && modeleVal.layout) ? imageDesign(modeleTemplate, modeleVal.layout) : null;
        // Base stable pour composer : le verre gravable propre (jamais une photo d'exemple).
        const glass = engraveImage || images[0];
        const faceBox = (engraveCfg && engraveCfg.box) || { left: 0.2, top: 0.2, width: 0.6, height: 0.6 };
        const fondBox = (fondCfg && fondCfg.box) || { left: 0.3, top: 0.3, width: 0.4, height: 0.4 };
        // FACE : photo envoyée, sinon design image choisi (Fête des pères) — version foncée.
        // Un design avec le prénom / la date dessous passe par renderModele (image + texte), sinon le
        // texte ajouté disparaissait de l'aperçu et du fichier à graver.
        const subDsg = dsg && modeleVal?.addText !== false && Object.values(modeleVal?.text || {}).some((t) => String(t || "").trim());
        const faceArt = photoSrc || (dsg && !subDsg ? dsg.dark : null);
        // Montage libre (motif n° / photo + texte placés par la cliente) : aperçu
        // composé À L'IDENTIQUE de ce qu'elle voit (position + taille + police).
        if (!modeleField && aEmplacement(product) && emplacement) {
          // Verre face / fond / les deux : CHAQUE côté avec SA photo et SON texte (16/10/2026,
          // commande 10OPUHMO : le texte du fond s'affichait sur la face, le fond n'avait pas son texte).
          const cote = (s) => {
            const deux = emplacement === "deux";
            const fondSeul = !deux && emplacement === "fond";
            const surFond = s === "fond";
            return {
              photo: deux && surFond ? (photoSrcFond || null) : (photoSrc || null),
              photoLayout: deux && surFond ? photoLayoutFond : photoLayout,
              textLayout: deux && surFond ? textLayoutFond : textLayout,
              lines: lignesDuCote(fieldValues, fondSeul ? "fond" : s, deux),
            };
          };
          const compose = async (s) => {
            const ct = cote(s);
            if (!ct.photo && !ct.lines.length) return null;
            const surFond = s === "fond";
            const composed = await composeEditorScene(surFond ? (product.fondImage || glass) : glass, surFond ? fondBox : faceBox, ct);
            return (await uploadDataUrl(composed)) || composed;
          };
          if (emplacement === "fond") {
            artworkImageFond = photoSrc || null;
            previewImageFond = await compose("fond").catch(() => null);
            previewImage = previewImageFond || photoSrc || null;
          } else {
            artworkImage = photoSrc || null;
            previewImage = (await compose("face").catch(() => null)) || photoSrc || null;
            if (dualMode) {
              artworkImageFond = photoSrcFond || null;
              previewImageFond = (await compose("fond").catch(() => null)) || photoSrcFond || null;
            }
          }
        } else if (!modeleField && (photoSrc || styleMotifSrc || previewLines.length > 0)) {
          artworkImage = photoSrc || styleMotifSrc || null;
          if (photoSrc) previewImage = photoSrc; // repli garanti si le canvas échoue
          try {
            const composed = await composeEditorScene(glass, faceBox);
            if (composed) previewImage = (await uploadDataUrl(composed)) || previewImage || composed;
          } catch { /* on garde le repli */ }
        } else if (faceArt) {
          // GARANTI : on montre au moins l'image/design choisi (même si le canvas
          // échoue sur certains tel.). Puis on tente la jolie compo sur le verre.
          artworkImage = faceArt;
          previewImage = faceArt;
          try {
            const composed = await composeOnGlass(glass, faceArt, faceBox);
            const up = await uploadDataUrl(composed);
            // On garde une URL/chemin (jamais un data: qui serait retiré à la
            // sauvegarde de la commande). Si l'envoi échoue, on garde le design.
            previewImage = up || faceArt;
          } catch { /* on garde faceArt */ }
        } else if (modeleField) {
          // Cas texte/motif (ex. Classique) : on dessine le modèle sur le verre (canvas).
          const composed = await renderModele(modeleVal, modeleTemplate, ENGRAVE_PREVIEW, { glassUrl: glass, box: faceBox });
          previewImage = (await uploadDataUrl(composed)) || composed;
          const art = await renderModele(modeleVal, modeleTemplate, "#3a2f1d", { glassUrl: null, box: faceBox });
          artworkImage = (await uploadDataUrl(art)) || art;
        }
        // FOND (mode « les deux ») : photo du fond si fournie (texte/motif : pas d'image fixe).
        if (dualMode && !previewImageFond && !(!modeleField && aEmplacement(product))) {
          const fondArt = photoSrcFond || null;
          if (fondArt) {
            artworkImageFond = fondArt;
            const composedF = await composeOnGlass(product.fondImage || glass, fondArt, fondBox);
            previewImageFond = (await uploadDataUrl(composedF)) || composedF;
          }
        }
      } catch { /* ignore */ }
      setPreparing(false);
    }

    // Bijou à aperçu 3D : on garde l'IMAGE EXACTE de l'aperçu tel que la cliente le voit au moment
    // d'ajouter au panier (même angle, même texte, même finition) — 05/11/2026, gérant : « il me faut
    // exactement le visuel ». Jamais bloquant : si la capture échoue, la commande part sans elle.
    let apercu3dImage = null;
    if (any3d && Object.values(fieldValues).some((v) => typeof v === "string" && v.trim())) {
      try {
        const cvs = [...document.querySelectorAll("canvas[data-apercu3d]")].filter((c) => c.getClientRects().length && c.width > 0 && c.height > 0);
        cvs.sort((a, b) => b.width * b.height - a.width * a.height);
        const src = cvs[0];
        if (src) {
          setPreparing(true);
          const out = document.createElement("canvas");
          out.width = src.width; out.height = src.height;
          const ctx = out.getContext("2d");
          ctx.fillStyle = "#f7f3ea";
          ctx.fillRect(0, 0, out.width, out.height);
          ctx.drawImage(src, 0, 0);
          apercu3dImage = await uploadDataUrl(out.toDataURL("image/jpeg", 0.9));
          setPreparing(false);
        }
      } catch { apercu3dImage = null; setPreparing(false); }
    }

    // Gobelet : l'image de chaque côté gravé + le fichier à graver de chaque côté (Gestion les montre et les télécharge).
    let gobCapture = null;
    if (product.gobeletParcours) {
      setPreparing(true);
      gobCapture = await gob.capturer().catch(() => null);
      setPreparing(false);
      if (gobCapture && !previewImage) previewImage = gobCapture.apercus.face || Object.values(gobCapture.apercus).find(Boolean) || null;
    }

    // Fiche atelier : tous les réglages choisis (emplacement, taille, position,
    // textes, polices, motif, fond, options, photo…) pour graver à l'identique.
    const itemSpec = {
      slug: product.slug,
      name: product.name,
      variantTitle: variant.title,
      emplacement: emplacement || "face",
      deuxEmplacement: fieldValues["deuxEmplacement"] === "oui",
      modeleTemplate: modeleTemplate || null,
      modele: modeleField ? modeleVal : null,
      photoSrc: photoSrc || null,
      previewImage, previewImageFond, artworkImage, artworkImageFond,
      // Capture refaite le 05/11/2026 : un design image (Jack Daniel's…) est bien dessiné dans les images
      // ci-dessus. Sans cette marque (anciennes commandes), l'atelier ne s'y fie pas pour un design image.
      ...(modeleField && modeleVal && imageDesign(modeleTemplate, modeleVal.layout) ? { designCapture: 2 } : {}),
      apercu3dImage,
      layout: { photo: photoLayout || null, text: textLayout || null, modele: modeleLayout || null, photoFond: photoLayoutFond || null, textFond: textLayoutFond || null, motifFond: motifLayoutFond || null, crystalText: crystalTextPos || null },
      // on évite de stocker deux fois le modèle (déjà dans "modele")
      fields: (() => { const { modele, ...rest } = fieldValues; return rest; })(),
      // Lignes du texte telles que l'aperçu 3D les a montrées (« Axandre / Maxim ») : l'atelier grave pareil.
      apercuLignes: any3d ? lignesPourChamps(fieldValues) : null,
      perGlass: perGlass ? syncedGlassConfigs() : null, // détail par verre (lot personnalisé)
      personalization: perGlass ? perGlassText(false) : product.gobeletParcours ? gobeletResume(fieldValues, product.gobeletParcours) : [composition?.summary, buildPersonalization()].filter(Boolean).join(" · "),
      composition: composition || null, // configurateur gobelet (côté + motifs) pour l'atelier
      gobelet: gobCapture, // créateur du gobelet : images de chaque côté, fichiers à graver, disposition
      packaging: pkg.labels.length ? pkg.labels.join(", ") : null, // emballage pour la fiche atelier
      packagingNoel: pkgN.id ? pkgN.label.replace(/^Emballage de Noël : /, "").replace(/ \(\+[^)]*\)/, "").replace(/ · étiquette.*$/, "") : null,
    };
    addItem({
      productSlug: product.slug,
      variantId: variant.id,
      name: product.name,
      variantTitle: variant.title,
      price: unitPrice,
      // Vignette panier = le visuel composé ; sinon l'image/design choisi ; sinon photo produit.
      image: previewImage || photoSrc || artworkImage || images[0] || null,
      // Côté cliente : récap court (les détails techniques restent pour l'atelier).
      personalization: [perGlass ? perGlassText(true) : product.gobeletParcours ? gobeletResume(fieldValues, product.gobeletParcours) : [composition?.summary, buildPersonalization(true)].filter(Boolean).join(" · "), gravVerres && gravVerres.lignes.length ? `Gravure : ${detailEnTexte(gravVerres)}` : ""].filter(Boolean).join(" · "),
      fields: (product.engravingPricing || product.motifComposer || product.gobeletParcours) ? { ...fieldValues, ...(product.motifComposer ? { motifCount: composition?.count || 0 } : {}) } : undefined,
      packaging: pkg.chosen, // emballages choisis (ids) → recalcul serveur au paiement
      packagingNoel: pkgN.id ? { id: pkgN.id, couleur: pkgN.couleur } : undefined, // 🎄 recalcul serveur au paiement
      perGlass: perGlass ? syncedGlassConfigs() : null, // lot personnalisé : options comptées PAR verre au paiement
      verresFixe: RV ? true : undefined, // verres : quantité fixée sur la fiche (prix de gravure de la ligne)
      spec: itemSpec,
      pickup: Boolean(product.pickup),
      relaisDes: Number(product.relaisOffertDes) || undefined, // verres & carafe : point relais offert dès ce montant (affichage panier ; le paiement recalcule)
      weight: (Number(variant.weight) || Number(product.weight) || 200) + (engrave.weight || 0) + (pkg.weight || 0) + (pkgN.weight || 0), // poids (g) réel par taille + options (socle, emballage) — port & retrait corrects
      quantity,
    });
    // Statistiques « ajout au panier » : compteur intégré + Google Analytics.
    track("add_to_cart", { slug: product.slug, value: Number((unitPrice * quantity).toFixed(2)) });
    trackOnce("panier", "cart_open"); // une personne qui remplit un panier (1 fois par visite)
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "add_to_cart", {
        currency: "EUR",
        value: Number((unitPrice * quantity).toFixed(2)),
        items: [{ item_id: variant.id, item_name: product.name, item_variant: variant.title, price: unitPrice, quantity }],
      });
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  // Cristal : l'aperçu se pose TOUJOURS sur un cristal VIERGE (le bloc), jamais sur
  // une image déjà gravée (sinon on voit 2 photos). On force le bloc vierge du produit.
  const crystalBase = (product.images || []).find((i) => /bloc/.test(i)) || crystalZone?.img;

  return (
    <div className="container">
      {/* Mini-aperçu flottant (bas à droite) : le verre + la gravure en petit,
          reste visible quand le client descend composer. */}
      {engraveCfg && engraveImage && showEditor && showGlassMini &&
        (editPhotoSrc || styleMotifSrc || previewLines.length > 0) && (
        <MiniGlassPreview
          glassSrc={engraveImage}
          contain={Boolean(product.photoContain)}
          artSrc={editPhotoSrc || styleMotifSrc}
          artLayout={motifZone && styleMotifSrc && !editPhotoSrc ? { cx: (motifZone.left + motifZone.width / 2) / 100, cy: (motifZone.top + motifZone.height / 2) / 100, size: motifZone.width / 100 } : photoLayout}
          lines={styleTextInMotif || miniZoneTexts ? [] : previewLines}
          zoneTexts={miniZoneTexts || []}
          textLayout={textLayout}
          fontClass={previewFontClass}
          color={previewColor}
          onClose={() => setShowGlassMini(false)}
        />
      )}
      <div className="product-layout">
        {/* Galerie */}
        <div className={product.gobeletParcours ? "gcr-col" : undefined}>
          {product.gobeletParcours && <GobeletScene ctrl={gob} photo={gobPhoto} />}
          <div style={product.gobeletParcours ? { display: "none" } : undefined} className={`gallery-main${modeleField ? " toolbar-bottom" : ""}${product.crystal3d || product.photoContain ? " gallery-contain" : ""}`} ref={photoRef}>
            {activeIsVideo ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video
                className="gallery-bg gallery-video"
                src={activeMedia}
                poster={product.videoPoster || images[0]}
                autoPlay
                loop
                muted
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            ) : hasImages ? (
              <Image
                className="gallery-bg"
                src={activeMedia}
                alt={`${product.name} — visuel ${activeImg + 1}`}
                width={800}
                height={800}
                priority
              />
            ) : (
              <div
                className="placeholder"
                style={{ width: "100%", height: "100%", fontSize: "3rem" }}
              >
                Niv Création
              </div>
            )}
            {/* Cristal 3D : dès que le client charge SA photo, elle s'affiche
                ici en GRAND dans un cristal (comme la maquette test). */}
            {product.crystal3d && photoSrc && crystalPreviewActive && (
              crystalZone ? (
                /* Aperçu RÉEL : la photo du client s'incruste dans la vraie photo du cristal,
                   à la zone réglée dans l'admin (/gestion/cristal-reglage). */
                <div className="crystal-hero crystal-real">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="cr-bg" src={crystalBase} alt="" />
                  <div
                    className="cr-overlay"
                    style={{ left: crystalZone.left + "%", top: crystalZone.top + "%", width: crystalZone.width + "%", height: crystalZone.height + "%", transform: `perspective(900px) rotateX(${crystalZone.rx || 0}deg) rotateY(${crystalZone.ry || 0}deg) rotate(${crystalZone.rotation || 0}deg)` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="cr-photo"
                      src={photoSrc}
                      alt="Votre photo dans le cristal"
                      style={{ opacity: crystalZone.opacity ?? 0.72, mixBlendMode: crystalZone.blend || "screen", filter: (crystalZone.bw ? "grayscale(1) " : "") + "contrast(1.12) brightness(1.08)" }}
                    />
                  </div>
                  <span className="ch-badge">✓ Votre aperçu</span>
                </div>
              ) : (
              <div className="crystal-hero">
                <div className="ch-wrap">
                  <div className={`ch-block${product.crystalShape ? " ch-" + product.crystalShape : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="ch-photo" src={photoSrc} alt="Votre photo dans le cristal" />
                    {previewLines.length > 0 && (
                      <div className="ch-text" style={{ left: (crystalTextPos?.x ?? 50) + "%", top: (crystalTextPos?.y ?? 78) + "%", fontSize: `calc(clamp(1.1rem, 4vw, 1.9rem) * ${crystalTextPos?.scale ?? 1})` }}>
                        {previewLines.map((l, i) => (
                          <span key={i} className={previewFontClass}>{l}</span>
                        ))}
                      </div>
                    )}
                    <span className="ch-shine" aria-hidden="true" />
                  </div>
                </div>
                <span className="ch-badge">✓ Votre aperçu</span>
              </div>
              )
            )}
            {/* (L'aperçu de la photo se fait aussi dans la case « cristal » dédiée
                plus bas — pas de superposition sur la photo produit réelle,
                qui serait mal alignée.) */}
            {/* Logo / photo envoyé par le client, superposé sur la photo du
                produit (hors cristal), dans la zone de gravure réglée. */}
            {/* Éditeur interactif (glisser + redimensionner + mesure cm) si activé */}
            {hasImages && showEditor && editPhotoSrc && !modeleField && (
              <PhotoEngraveLayer key={`photo-${side}`} photoSrc={editPhotoSrc} cfg={editCfg} light={isFond} onChange={setPhotoLayoutSide} />
            )}
            {/* Motif du style choisi (n°) posé sur le verre. Si la gérante a réglé un
                CADRE incliné (motifZone) : le motif s'y pose à l'angle exact (fixe).
                Sinon : placement libre (le client glisse / redimensionne). */}
            {hasImages && showEditor && !editPhotoSrc && styleMotifSrc && !modeleField && motifZone && (
              <div className="engrave-editor" style={{ pointerEvents: "none" }}>
                <div className="mz-fixed" style={{ left: motifZone.left + "%", top: motifZone.top + "%", width: motifZone.width + "%", height: motifZone.height + "%", transform: `perspective(900px) rotateX(${motifZone.rx || 0}deg) rotateY(${motifZone.ry || 0}deg) rotate(${motifZone.rotation || 0}deg)` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={styleMotifSrc} alt="" onLoad={(e) => setMotifAspect((e.target.naturalHeight / e.target.naturalWidth) || 1)} style={{ width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "multiply", filter: "grayscale(1) contrast(1.15) brightness(1.02)", opacity: 0.92 }} />
                </div>
              </div>
            )}
            {hasImages && showEditor && !editPhotoSrc && styleMotifSrc && !modeleField && !motifZone && !(dualMode && isFond) && (
              <PhotoEngraveLayer key={`style-${styleNum}${noelSrcImg}`} photoSrc={styleMotifSrc} cfg={editCfg} light={isFond} onChange={setPhotoLayout} />
            )}
            {/* Texte gravé DANS le modèle, aux emplacements exacts : nom au point "t",
                date au point "d". La police se réduit pour tenir dans le modèle. */}
            {hasImages && showEditor && !editPhotoSrc && styleMotifSrc && styleZone && previewLines.length > 0 && !(dualMode && isFond) && (
              <MotifTextZone
                key={`zone-${styleNum}`}
                hasName={previewLines.filter((l) => l !== (fieldValues["date"] || "").trim()).length > 0}
                hasDate={Boolean((fieldValues["date"] || "").trim())}
                zone={styleZone}
                motifLayout={motifZone
                  ? { cx: (motifZone.left + motifZone.width / 2) / 100, cy: (motifZone.top + motifZone.height / 2) / 100, size: Math.min(motifZone.width / 100, (motifZone.height / 100) / (motifAspect || 1)), aspect: motifAspect || 1 }
                  : photoLayout}
              />
            )}
            {/* Bascule Face / Fond quand on grave les deux côtés */}
            {hasImages && dualMode && showEditor && (
              <div className="side-toggle">
                <button type="button" className={side === "face" ? "on" : ""} onClick={() => setActiveSide("face")}>Face</button>
                <button type="button" className={side === "fond" ? "on" : ""} onClick={() => setActiveSide("fond")}>Fond</button>
              </div>
            )}
            {/* Calque MODÈLE de gravure — sur la face (pas sur le fond en mode "les deux") */}
            {hasImages && showEditor && modeleField && !(dualMode && side === "fond") && (
              <ModeleEngraveLayer
                key={isFond ? "modele-fond" : "modele-face"}
                template={modeleTemplate}
                value={modeleVal}
                color={ENGRAVE_PREVIEW}
                cfg={editCfg}
                onChange={setModeleLayout}
              />
            )}
            {/* Fête des pères, côté FOND (mode "les deux") : un DESSIN au choix */}
            {hasImages && showEditor && modeleField && dualMode && side === "fond" && fieldValues["fondType"] === "dessin" && fieldValues["motifFond"] && fieldValues["motifFond"] !== "aucun" && (
              <MotifEngraveLayer key="motif-fond" motifId={fieldValues["motifFond"]} color={ENGRAVE_PREVIEW} cfg={editCfg} onChange={setMotifLayoutFond} />
            )}
            {/* Sinon : simple superposition du logo (zone fixe) */}
            {hasImages && !engraveCfg && !product.crystal3d && (product.previewPhoto || product.preview) && photoSrc && (
              <div className="engrave-overlay engrave-overlay-photo" style={product.previewPhoto || product.preview}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="eo-photo" src={photoSrc} alt="Aperçu du logo / de la photo gravé" />
              </div>
            )}
            {/* Gravure écrite directement sur la photo du produit. Ne s'affiche
                QUE si la zone de gravure a été réglée dans l'admin (product.preview),
                pour éviter un texte mal placé sur les photos non réglées. */}
            {/* Texte : éditeur interactif (déplaçable + taille) si activé */}
            {hasImages && showEditor && editLines.length > 0 && (!modeleField || (dualMode && side === "fond" && fieldValues["fondType"] === "texte")) && (
              <TextEngraveLayer
                key={`text-${side}-${styleNum}`}
                lines={editLines}
                fontClass={previewFontClass}
                color={previewColor}
                cfg={editCfg}
                {...((styleMotifSrc || editPhotoSrc) && !styleZone
                  ? (() => {
                      // Modèle-image ou PHOTO envoyée, sans zone d'écriture : on protège
                      // le visuel — le texte se pose SOUS l'image par défaut et ne peut
                      // pas remonter dessus (demande de la gérante, 21/08/2026).
                      const box = editCfg?.box || { top: 0.17, height: 0.24 };
                      const lay = (dualMode && side === "fond") ? photoLayoutFond : photoLayout;
                      const mb = lay
                        ? (lay.cy ?? 0.29) + (lay.size ?? 0.28) * (lay.aspect ?? 1) / 2
                        : box.top + box.height;
                      return { initCy: Math.max(0.3, Math.min(0.9, mb + 0.05)), yMin: Math.min(0.9, mb + 0.02), yMax: 0.95 };
                    })()
                  : {})}
                onChange={setTextLayoutSide}
              />
            )}
            {/* Sinon : texte centré sur la zone fixe */}
            {hasImages && !engraveCfg && previewLines.length > 0 && product.preview && (
              <div className="engrave-overlay" style={product.preview}>
                {previewLines.map((line, i) => (
                  <span key={i} className={`eo-line ${previewFontClass}`} style={{ color: previewColor }}>
                    {line}
                  </span>
                ))}
              </div>
            )}
            {/* Flèches précédent / suivant pour parcourir les photos */}
            {galleryMedia.length > 1 && (
              <>
                <button type="button" className="gallery-arrow gallery-arrow-prev" aria-label="Photo précédente"
                  onClick={() => { setActiveImg((activeImg - 1 + galleryMedia.length) % galleryMedia.length); setCrystalPreviewActive(false); }}>‹</button>
                <button type="button" className="gallery-arrow gallery-arrow-next" aria-label="Photo suivante"
                  onClick={() => { setActiveImg((activeImg + 1) % galleryMedia.length); setCrystalPreviewActive(false); }}>›</button>
              </>
            )}
          </div>
          {engraveCfg && (
            <p style={{ fontSize: "0.8rem", color: "var(--ink-soft)", fontStyle: "italic", margin: "10px 2px 0", lineHeight: 1.4 }}>
              {product.engraveNote
                ? product.engraveNote
                : <>Aperçu affiché en foncé pour la lisibilité. <strong>Le rendu réel sera dépoli (effet givré sur le verre)</strong>, à peu près comme la photo d&apos;exemple.</>}
            </p>
          )}
          {product.crystal3d && photoSrc && (
            <p style={{ fontSize: "0.8rem", color: "var(--ink-soft)", fontStyle: "italic", margin: "10px 2px 0", lineHeight: 1.4 }}>
              Aperçu <strong>indicatif</strong> : votre photo est simplement posée sur une image du cristal pour vous donner une idée. Le rendu réel est une <strong>gravure 3D au laser à l'intérieur du cristal</strong>, retravaillée par notre atelier pour un résultat optimal.
            </p>
          )}
          {/* Petite main : explique qu'on peut tout déplacer sur la photo. */}
          {showEditor && (editPhotoSrc || styleMotifSrc || editLines.length > 0 || previewLines.length > 0) && (
            <div className="drag-hint">
              <span className="dh-hand" aria-hidden="true">👆</span>
              <span>Touchez et <b>glissez</b> le dessin, le texte et les chiffres pour les placer <b>où vous voulez</b> sur la photo — le curseur règle la taille.</span>
            </div>
          )}
          {/* Légende sous la photo (jamais coupée) : rappelle OÙ le nom et la date
              seront gravés sur le modèle choisi, avec le texte saisi par le client. */}
          {showEditor && styleMotifSrc && styleZone && previewLines.length > 0 && (
            <div className="grav-legend">
              <p className="gl-title">Sur ce modèle, voici ce qui sera gravé :</p>
              {previewLines.filter((l) => l !== (fieldValues["date"] || "").trim()).length > 0 && (
                <p className="gl-row">
                  <span className="gl-key gl-key-t">Nom / texte</span>
                  <span className="gl-val">{previewLines.filter((l) => l !== (fieldValues["date"] || "").trim()).join(" ")}</span>
                </p>
              )}
              {(fieldValues["date"] || "").trim() && (
                <p className="gl-row">
                  <span className="gl-key gl-key-d">Date</span>
                  <span className="gl-val">{(fieldValues["date"] || "").trim()}</span>
                </p>
              )}
              <p className="gl-note">Les pastilles bleue (nom) et orange (date) sur la photo montrent l'endroit exact de la gravure.</p>
            </div>
          )}
          {(galleryMedia.length > 1 || (product.crystal3d && photoSrc)) && (
            <div className="gallery-thumbs">
              {product.gobeletParcours && (
                <button type="button" className={!gobPhoto ? "active" : ""} onClick={() => setGobPhoto(null)} aria-label="Voir votre création" title="Votre création"
                  style={{ fontSize: ".62rem", fontWeight: 700, color: "#7c6120", background: "#fbf3df", lineHeight: 1.15 }}>Votre création</button>
              )}
              {product.crystal3d && photoSrc && (
                <button
                  className={crystalPreviewActive ? "active" : ""}
                  onClick={() => setCrystalPreviewActive(true)}
                  aria-label="Voir votre aperçu"
                  title="Votre aperçu"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoSrc} alt="" />
                </button>
              )}
              {galleryMedia.map((m, i) => {
                const isVid = /\.(mp4|webm|ogv|mov)$/i.test(String(m));
                return (
                  <button
                    key={m}
                    className={`${!crystalPreviewActive && (product.gobeletParcours ? gobPhoto === m : i === activeImg) ? "active" : ""}${isVid ? " thumb-video" : ""}`}
                    onClick={() => { setActiveImg(i); setCrystalPreviewActive(false); if (product.gobeletParcours) setGobPhoto(m); }}
                    aria-label={isVid ? "Voir la vidéo" : `Voir le visuel ${i + 1}`}
                  >
                    {isVid ? (
                      // eslint-disable-next-line jsx-a11y/media-has-caption
                      <video src={m} muted playsInline preload="metadata" poster={product.videoPoster || images[0]} />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m} alt="" />
                    )}
                  </button>
                );
              })}
            </div>
          )}


          {/* Pastilles couleur APRÈS les vignettes (produits à galerie par coloris). */}
          {colorGallery && (
            <div className="color-swatches">
              <div className="cs-label">Couleur : <strong>{variant.title}</strong></div>
              <div className="cs-row">
                {product.variants.map((v, i) => {
                  const vStock = stockMap[v.stockId || v.id];
                  const vOut = typeof vStock === "number" && vStock <= 0;
                  return (
                    <button key={v.id} type="button"
                      className={`cs-btn${i === variantIndex ? " active" : ""}${vOut ? " sold-out" : ""}`}
                      onClick={() => selectVariant(i)} aria-pressed={i === variantIndex} title={v.title}>
                      {v.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={v.image} alt={v.title} />
                      )}
                      <span className="cs-name">{v.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Aperçu 3D rotatif (verre) — prototype (côté avant uniquement) */}
          {engraveCfg && (emplacement === "face" || emplacement === "deux") && !modeleField && (
            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShow3d((v) => !v)}
                style={{ width: "100%", padding: "10px 16px" }}
              >
                {show3d ? "Masquer l'aperçu 3D" : "↻ Voir le verre en 3D (le faire tourner)"}
              </button>
              {show3d && (
                <div style={{ marginTop: 10, border: "1px solid var(--line)", borderRadius: 14, overflow: "hidden", background: "#f3efe7" }}>
                  <Glass3D photoSrc={photoSrc} lines={previewLines} fontKey={fieldValues[fontField?.key] || "playfair"} photoLayout={photoLayout} textLayout={textLayout} cfg={engraveCfg} />
                </div>
              )}
            </div>
          )}

          {!product.noCustomCta && (product.category === "mariage" || product.category === "cadeaux" || product.category === "verres" || product.category === "deco") && (
            <CustomRequestBox product={product} />
          )}

          {product.model3d && (
            <div style={{ marginTop: 14, border: "1px solid var(--line)", borderRadius: 14, overflow: "hidden", background: "#faf7f1" }}>
              <Model3D src={product.model3d} />
            </div>
          )}

          {any3d && isWide && (
            <>
              <div className="engrave3d-sticky">
                {(product.engraveGourmette3d || product.engraveSilicone3d || product.engraveLeather3d || product.engraveBar3d) ? (
                  <EngraveGourmette3D text={gourmetteText} fontKey={fieldValues[fontField?.key] || "playfair"} finish={braceletFin} band={braceletBand} slim={braceletSlim} decor={product.decor3d || ""} />
                ) : product.engravePlate3d ? (
                  <EngravePlate3D faces={plateFaces} motifPos={fieldValues["textPos"]} photo={photoSrc} photoFace={fieldValues["photoFace"] || "recto"} finish={plateFinish} fontKey={fieldValues[fontField?.key] || "playfair"} />
                ) : product.engraveEnvelope3d ? (
                  <EngraveEnvelope3D faces={envFaces} finish={envFinish} twoSided={envTwoSided} fontKey={fieldValues[fontField?.key] || "playfair"} />
                ) : product.engraveBook3d ? (
                  <EngraveBook3D faces={bookFaces} motifs={bookMotifs} motifPositions={bookMotifPositions} finish={bookFinish} fontKey={fieldValues[fontField?.key] || "playfair"} />
                ) : product.engraveHeart3d ? (
                  <EngraveHeart3D key={finishHeart} faces={heartFaces} finish={finishHeart} fontKey={fieldValues[fontField?.key] || "playfair"} photo={heartPhoto} photoIndex={heartPhotoIndex} />
                ) : (
                  <Engrave3D faces={faceTexts} finish={finish3d} fontKey={fieldValues[fontField?.key] || "playfair"} motifs={motifVals} direction={direction3d} motifPositions={motifPositions} />
                )}
              </div>
              <div className="engrave3d-spacer" aria-hidden="true" />
            </>
          )}

          {product.motifComposer && isWide && (
            <>
              <div className="engrave3d-sticky">
                <GobeletPreview image={variant?.image || images[activeImg]} composition={composition} />
              </div>
              <div className="engrave3d-spacer" aria-hidden="true" />
            </>
          )}
        </div>

        {/* Infos & achat */}
        <div className="product-info">
          <div className="breadcrumb">
            <Link href="/boutique">Boutique</Link>
            {" / "}
            <Link href={lienCategorie(product.categorieAffichee || product.category)}>
              {getCategoryLabel(product.categorieAffichee || product.category)}
            </Link>
          </div>
          <div className="pd-titrerow">
            <h1>{product.heading || product.title}</h1>
            {/* ♡ favoris : le même bouton que sur les vignettes, pour qu'on
                puisse garder la création SANS quitter la fiche. */}
            <WishlistButton
              slug={product.slug}
              name={product.name}
              image={images[0]}
              price={hasPromo ? salePrice : variant.price}
              variant="titre"
            />
          </div>
          <p style={{ color: "var(--ink-soft)", marginTop: 0 }}>{product.tagline}</p>
          {product.rating?.count > 0 && (
            <button
              type="button"
              className="pd-rating"
              title="Voir les avis"
              onClick={() => document.getElementById("avis")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              <span className="pd-stars" aria-hidden="true">
                {"★★★★★".slice(0, Math.round(product.rating.avg))}
                <span className="pd-stars-empty">{"★★★★★".slice(Math.round(product.rating.avg))}</span>
              </span>
              <strong>{product.rating.avg.toFixed(1).replace(".", ",")}/5</strong>
              <span className="pd-rating-count">· {product.rating.count} avis</span>
            </button>
          )}
          <div className="price-lead">
            {hasPromo ? (
              <>
                <span className="price-old">{formatEuro(old90(variant.price))}</span>{" "}
                <span className="price-sale">{formatEuro(unitPrice)}</span>{" "}
                <span className="promo-badge" style={{ position: "static" }}>
                  -{Math.round((1 - salePrice / variant.price) * 100)}%
                </span>
              </>
            ) : hasCompare ? (
              <>
                <span className="price-old">{formatEuro(old90(comparePrice))}</span>{" "}
                <span className="price-sale">{formatEuro(unitPrice)}</span>{" "}
                <span className="promo-badge" style={{ position: "static" }}>-{comparePct}%</span>
              </>
            ) : refPrice ? (
              <>
                <span className="price-ref-label">Prix conseillé</span>{" "}
                <span className="price-old">{formatEuro(old90(refPrice))}</span>{" "}
                <span className="price-sale">{formatEuro(unitPrice)}</span>
              </>
            ) : (
              formatEuro(unitPrice)
            )}
          </div>
          {engrave.amount > 0 && (
            <p style={{ margin: "-12px 0 16px", fontSize: "0.85rem", color: "var(--ink-soft)" }}>
              dont <strong>{formatEuro(engrave.amount)}</strong> en plus
              {engrave.pages > 0 && ` · ${engrave.pages} page${engrave.pages > 1 ? "s" : ""} de texte`}
              {engrave.photo && " · photo gravée"}
            </p>
          )}

          {product.variants.length > 1 && product.genderPick && (
            <div className="field">
              <div className="step-label">1. Choisissez le modèle</div>
              <div className="gender-pick">
                {product.variants.map((v, i) => {
                  const g = /fille/i.test(v.title) ? "f" : "g";
                  return (
                    <button
                      key={v.id}
                      type="button"
                      className={`gp-btn ${g}${i === variantIndex ? " active" : ""}`}
                      onClick={() => selectVariant(i)}
                      aria-pressed={i === variantIndex}
                    >
                      <span className="gp-dot" /> {g === "f" ? "Fille" : "Garçon"}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAILLE du verre (verre à vin 36 / 47 cl) : à DROITE, juste au-dessus de « À l'unité / Lot de 2 / Lot de 4 »,
              mêmes boutons (gérant, 13/10/2026 : « c'est avec ça que ça doit aller, pas avec les photos »).
              Choisir une taille change aussi la galerie et les prix des lots. */}
          {product.tailles && (
            <div className="field">
              <label>{product.tailles.label || "Taille"}</label>
              <div className="variant-swatches">
                {product.tailles.options.map((o) => (
                  <button key={o.id} type="button"
                    className={`variant-swatch${o.id === tailleId ? " active" : ""}`}
                    onClick={() => selectTaille(o.id)} aria-pressed={o.id === tailleId}>
                    <span className="vs-title">{o.title}</span>
                    {o.sub ? <span className="vs-sub">{o.sub}</span> : null}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.variants.length > 1 && !product.genderPick && !colorGallery && (
            <div className="field">
              <label>{hasVariantImages ? "Choisissez votre modèle" : "Choisissez votre option"}</label>
              <div className={`variant-swatches${product.crystal3d ? " crystal-sizes" : ""}`}>
                {variantsVisibles.map(({ v, i }) => {
                  // Cristal : on scinde « Nom — dimensions (personnes) » comme la maquette.
                  const cm = product.crystal3d ? v.title.split(/\s+—\s+/) : null;
                  const vName = cm ? cm[0] : v.title;
                  const vSub = cm && cm[1] ? cm[1] : "";
                  // Stock de CETTE option : si à 0, on marque l'option « Épuisé ».
                  const vStock = stockMap[v.stockId || v.id];
                  const vOut = typeof vStock === "number" && vStock <= 0;
                  return (
                  <button
                    key={v.id}
                    type="button"
                    className={`variant-swatch${i === variantIndex ? " active" : ""}${v.image ? " has-img" : ""}${vOut ? " sold-out" : ""}`}
                    onClick={() => selectVariant(i)}
                    aria-pressed={i === variantIndex}
                  >
                    {vOut && <span className="vs-out">Épuisé</span>}
                    {v.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={v.image} alt={`${product.name} — ${vName}`} />
                    )}
                    <span className="vs-title">{vName}</span>
                    {vSub && <span className="vs-sub">{vSub}</span>}
                    <span className="vs-price">
                      {typeof v.compareAt === "number" && v.compareAt > v.price && (
                        <span className="vs-old">{formatEuro(old90(v.compareAt))}</span>
                      )}
                      <span className="vs-now">{formatEuro(v.price)}</span>
                    </span>
                  </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Parcours guidé en 4 étapes (carafe) : remplace onglets + champs + aperçu témoin. */}
          {product.gobeletParcours ? (
            // Un clic dans les choix (ajouter, modifier, côté…) remet aussi le gobelet en direct à la place d'une photo.
            <div style={{ display: "contents" }} onClickCapture={() => setGobPhoto(null)}>
              <GobeletPanneau
                ctrl={gob}
                choisirCouleur={(titre) => { const i = product.variants.findIndex((v) => v.title === titre); if (i >= 0) { selectVariant(i); setGobPhoto(null); } }}
                onComposition={setComposition}
              />
            </div>
          ) : product.parcoursGuide ? (
            <>
            {/* Lot de N verres : chaque verre identique ou personnalisé différemment (inchangé) */}
            {supportsPerGlass && (
              <div className="perglass">
                <div className="pg-choice">
                  <button type="button" className={`pg-opt${!perGlass ? " on" : ""}`} onClick={() => enablePerGlass(false)}>Les {pgCount} identiques</button>
                  <button type="button" className={`pg-opt${perGlass ? " on" : ""}`} onClick={() => enablePerGlass(true)}>Chacun différent</button>
                </div>
                {perGlass && (
                  <>
                    <div className="pg-tabs">
                      {Array.from({ length: pgCount }, (_, i) => (
                        <button type="button" key={i} className={`pg-tab${activeGlass === i ? " on" : ""}`} onClick={() => switchGlass(i)}>Verre {i + 1}</button>
                      ))}
                    </div>
                    {RV ? <p className="pg-hint">Vous gravez le <b>Verre {activeGlass + 1}</b>. Verre 1 : logo, image ou un texte <strong>offert</strong>, chaque texte en plus +3 €. Chaque autre verre : <strong>+3 €</strong> pour un seul élément gravé (logo ou texte), <strong>+5 €</strong> pour deux éléments. <button type="button" className="pv-lien" onClick={ouvrirPrixVerres}>Voir les prix</button></p> : <p className="pg-hint">Vous configurez le <b>Verre {activeGlass + 1}</b> — passez d&apos;un verre à l&apos;autre avec les onglets. Chaque verre garde sa gravure.</p>}
                  </>
                )}
              </div>
            )}
            {RV && !perGlass && <p className="pg-hint">{taille?.modes?.length === 1 && taille.modes[0] === "texte" ? <>Verre 1 : votre texte est <strong>offert</strong>.</> : <>Verre 1 : votre logo, votre image, votre modèle — ou un texte — est <strong>offert</strong>.</>} Chaque texte en plus : <strong>+3 €</strong>. <button type="button" className="pv-lien" onClick={ouvrirPrixVerres}>Voir les prix</button></p>}
            <ParcoursGuide
              product={taille?.modes && product.parcoursGuide ? { ...product, parcoursGuide: { ...product.parcoursGuide, modes: taille.modes } } : product}
              fieldValues={fieldValues}
              setFieldValues={setFieldValues}
              unitPrice={unitPrice * quantity}
              verre1={!perGlass || activeGlass === 0}
            />
            </>
          ) : product.personalizationFields ? (
            <div style={{ marginBottom: 6 }}>
              {product.genderPick ? (
                <div className="step-label">2. Personnalisez la gravure</div>
              ) : (
                <p style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 12 }}>
                  Personnalisation — gravure
                </p>
              )}
              {RV && !perGlass && <p className="pg-hint">{taille?.modes?.length === 1 && taille.modes[0] === "texte" ? <>Verre 1 : votre texte est <strong>offert</strong>.</> : <>Verre 1 : votre logo, votre image, votre modèle — ou un texte — est <strong>offert</strong>.</>} Chaque texte en plus : <strong>+3 €</strong>. <button type="button" className="pv-lien" onClick={ouvrirPrixVerres}>Voir les prix</button></p>}
              {/* Lot de N verres : chaque verre identique ou personnalisé différemment */}
              {supportsPerGlass && (
                <div className="perglass">
                  <div className="pg-choice">
                    <button type="button" className={`pg-opt${!perGlass ? " on" : ""}`} onClick={() => enablePerGlass(false)}>Les {pgCount} identiques</button>
                    <button type="button" className={`pg-opt${perGlass ? " on" : ""}`} onClick={() => enablePerGlass(true)}>Chacun différent</button>
                  </div>
                  {perGlass && (
                    <>
                      <div className="pg-tabs">
                        {Array.from({ length: pgCount }, (_, i) => (
                          <button type="button" key={i} className={`pg-tab${activeGlass === i ? " on" : ""}`} onClick={() => switchGlass(i)}>Verre {i + 1}</button>
                        ))}
                      </div>
                      {RV ? <p className="pg-hint">Vous gravez le <b>Verre {activeGlass + 1}</b>. Verre 1 : logo, image ou un texte <strong>offert</strong>, chaque texte en plus +3 €. Chaque autre verre : <strong>+3 €</strong> pour un seul élément gravé (logo ou texte), <strong>+5 €</strong> pour deux éléments. <button type="button" className="pv-lien" onClick={ouvrirPrixVerres}>Voir les prix</button></p> : <p className="pg-hint">Vous configurez le <b>Verre {activeGlass + 1}</b> — passez d&apos;un verre à l&apos;autre avec les onglets. Chaque verre garde son motif, son prénom et sa date.</p>}
                    </>
                  )}
                </div>
              )}
              {personaTabs && (
                <div className="persona-tabs">
                  {personaTabs.map((t) => (
                    <button
                      type="button"
                      key={t.key}
                      className={`persona-tab${curPersonaTab === t.key ? " on" : ""}`}
                      onClick={() => setPersonaTab(t.key)}
                    >
                      {t.label}
                      {t.sub && <span className="pt-sub">{t.sub}</span>}
                    </button>
                  ))}
                </div>
              )}
              {visibleFields.map((f) => {
                if (personaTabs && tabOf(f.key) !== "*" && tabOf(f.key) !== curPersonaTab) return null;
                if (f.type === "stylepicker") {
                  return (
                    <div className="field" key={f.key}>
                      <label>{etiquetteChamp(f)}{f.optional && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>}</label>
                      <StyleScroller
                        images={product.styleImages || {}}
                        groups={f.groups || []}
                        value={fieldValues[f.key] || ""}
                        onChange={(v) => setField(f.key, v)}
                      />
                    </div>
                  );
                }
                if (f.type === "note" && guideNote && f.key === guideNote.key) return null; // affichée au choix de la photo
                if (f.type === "note") {
                  // La photo peut changer selon la taille choisie (ex. socle : petit → carré, autres → rectangle).
                  const noteImg = (f.imageByVariant && f.imageByVariant[variant.id]) || f.image;
                  const noteTxt = (f.textByVariant && f.textByVariant[variant.id]) || f.text;
                  return (
                    <div key={f.key}>
                      {noteTxt && <p className="perso-hint">{noteTxt}</p>}
                      {noteImg && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={noteImg} alt={f.imageAlt || "Conseils pour réussir votre photo"} className="perso-hint-img" />
                      )}
                    </div>
                  );
                }
                if (f.type === "photo") {
                  return (
                    <div className="field" key={f.key}>
                      <label>{etiquetteChamp(f)}{f.optional && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>}</label>
                      <PhotoUpload value={fieldValues[f.key] || ""} onChange={(url) => setField(f.key, url)} productSlug={product.slug} guide={guidePhoto} />
                      {f.text && <p className="perso-hint" style={{ marginTop: 8 }}>{f.text}</p>}
                      <p className="photo-check-note">
                        Votre photo est vérifiée par notre atelier avant la gravure. Si elle est trop floue, trop sombre ou de qualité insuffisante pour un beau rendu, nous vous recontactons pour la confirmer ou en choisir une autre — afin que votre souvenir soit parfait.
                      </p>
                    </div>
                  );
                }
                if (f.type === "imageDate") {
                  // Date écrite dans l'image de la cliente (26/10/2026) : case + lecture en direct, jamais bloquant.
                  const pxDate = engravingExtra(product, { [f.key]: "oui" }, variant?.id).amount || 0;
                  return (
                    <DateDansImage key={f.key} photoUrl={fieldValues[f.photoKey] || ""} value={fieldValues[f.key] || ""}
                      onChange={(v) => setField(f.key, v)} prix={`+${String(pxDate).replace(".", ",")} €`} />
                  );
                }
                if (f.type === "badge") {
                  return (
                    <div className="field" key={f.key}>
                      <label>{etiquetteChamp(f)}{f.optional && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>}</label>
                      <BadgeDesigner value={fieldValues[f.key] || ""} onChange={(u) => setField(f.key, u)} />
                      {f.text && <p className="perso-hint" style={{ marginTop: 8 }}>{f.text}</p>}
                    </div>
                  );
                }
                if (f.type === "modele") {
                  return (
                    <div className="field" key={f.key}>
                      {f.label && <label>{etiquetteChamp(f)}</label>}
                      <ModeleDesigner template={f.template} value={fieldValues[f.key]} onChange={(val) => setField(f.key, val)} />
                      {f.text && <p className="perso-hint" style={{ marginTop: 8 }}>{f.text}</p>}
                    </div>
                  );
                }
                if (f.type === "couverts") {
                  return (
                    <CouvertsDesigner
                      key={f.key}
                      field={f}
                      value={fieldValues[f.key]}
                      onChange={(val) => setField(f.key, val)}
                      prenom={fieldValues["prenom"] || ""}
                      fontKey={fieldValues["police"] || ""}
                    />
                  );
                }
                if (f.type === "motifniv") {
                  return (
                    <div className="field" key={f.key}>
                      <label>{etiquetteChamp(f)}{f.optional && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>}</label>
                      <div className="modele-motifs">
                        {MOTIF_LIST.map((m) => (
                          <button type="button" key={m.id} className={`modele-motif-cell${(fieldValues[f.key] || "") === m.id ? " on" : ""}`} onClick={() => setField(f.key, m.id)} aria-label={m.label}>
                            {m.id === "aucun" ? <span className="modele-motif-none">Aucun</span> : <Motif id={m.id} color="#3a2f1d" size={38} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                }
                if (f.type === "motif") {
                  return (
                    <div className="field" key={f.key}>
                      <label>{etiquetteChamp(f)}{f.optional && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>}</label>
                      <MotifPicker value={fieldValues[f.key] || ""} onChange={(v) => setField(f.key, v)} />
                    </div>
                  );
                }
                if (f.type === "lettering") {
                  return (
                    <div className="field" key={f.key}>
                      <label>{etiquetteChamp(f)}{f.optional && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>}</label>
                      <LetteringPicker value={fieldValues[f.key] || ""} onChange={(v) => {
                        setField(f.key, v);
                        // Clic sur un style-exemple : la grande photo affiche directement cette photo.
                        const opt = (f.options || []).find((o) => o.value === v);
                        if (opt?.image) { const idx = galleryMedia.indexOf(opt.image); if (idx >= 0) { setActiveImg(idx); setCrystalPreviewActive(false); } }
                      }} options={f.options || []} />
                    </div>
                  );
                }
                if (f.type === "design") {
                  return (
                    <div className="field" key={f.key}>
                      <label>{etiquetteChamp(f)}{f.optional && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>}</label>
                      <DesignAssistant prompt={fieldValues[f.promptKey] || ""} value={fieldValues[f.key] || ""} onChange={(u) => setField(f.key, u)} />
                      {f.text && <p className="perso-hint" style={{ marginTop: 8 }}>{f.text}</p>}
                    </div>
                  );
                }
                if (f.type === "lettreFleurie") {
                  return (
                    <div className="field" key={f.key}>
                      <label>{etiquetteChamp(f)}{f.optional && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>}</label>
                      <LettreFleuriePicker value={fieldValues[f.key] || ""} onChange={(v) => setField(f.key, v)} image={f.image} />
                      {f.text && <p className="perso-hint" style={{ marginTop: 8 }}>{f.text}</p>}
                    </div>
                  );
                }
                const labelEl = (
                  <label htmlFor={`pf-${f.key}`}>
                    {etiquetteChamp(f)}
                    {f.optional && (
                      <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> (facultatif)</span>
                    )}
                  </label>
                );
                if (f.type === "select" && f.asChecks) {
                  const emp = fieldValues[f.key] || f.default || "";
                  const faceOn = emp === "face" || emp === "deux";
                  const fondOn = emp === "fond" || emp === "deux";
                  const setSides = (nf, nd) => {
                    let v = nf && nd ? "deux" : nf ? "face" : nd ? "fond" : "face";
                    setField(f.key, v);
                  };
                  return (
                    <div className="field" key={f.key}>
                      <label className="modele-check"><input type="checkbox" checked={faceOn} onChange={(e) => setSides(e.target.checked, fondOn)} /><span>Graver sur la face avant</span></label>
                      <label className="modele-check"><input type="checkbox" checked={fondOn} onChange={(e) => setSides(faceOn, e.target.checked)} /><span>Graver au fond du verre</span></label>
                      {faceOn && fondOn && <p className="char-count" style={{ textAlign: "left", color: "var(--gold-dark)" }}>Les deux côtés : +7 €</p>}
                    </div>
                  );
                }
                if (f.type === "font" || f.type === "select" || f.type === "color") {
                  const opts = f.type === "font" ? FONTS.map((x) => ({ value: x.key, label: x.label })) : f.options || [];
                  // Option "à prix" (ex. socle) : le prix affiché dépend de la taille choisie.
                  const priceForOpt = (optValue) => {
                    if (!f.priced) return null;
                    const fe = (product.engravingPricing?.flatExtras || []).find((e) => e.key === f.key && e.value === optValue);
                    if (!fe) return null;
                    const amt = (fe.amountByVariant && fe.amountByVariant[variant.id] != null) ? fe.amountByVariant[variant.id] : (fe.amount || 0);
                    return amt > 0 ? amt : null;
                  };
                  return (
                    <div className="field" key={f.key}>
                      {labelEl}
                      <select
                        id={`pf-${f.key}`}
                        value={fieldValues[f.key] || (f.type === "font" ? "playfair" : "")}
                        onChange={(e) => setField(f.key, e.target.value)}
                      >
                        {/* Police : Playfair est DÉJÀ choisie (c'est elle que montre l'aperçu) — pas de « — Choisir — » vide. */}
                        {f.type !== "font" && <option value="">— Choisir —</option>}
                        {opts.map((o) => {
                          const amt = priceForOpt(o.value);
                          const label = amt ? `${o.label} — +${amt.toFixed(2).replace(".", ",")} €` : o.label;
                          return <option key={o.value} value={o.value}>{label}</option>;
                        })}
                      </select>
                    </div>
                  );
                }
                const max = f.maxLength || 80;
                const enLangue = clesLangueFiche.includes(f.key);
                const val = enLangue ? valeurChampTexte(fieldValues, f.key) : fieldValues[f.key] || "";
                const ecrire = (v) => (enLangue ? setFieldValues((prev) => ({ ...prev, ...patchChampTexte(prev, v, f.key) })) : setField(f.key, v));
                const dirSaisie = enLangue && fieldValues.direct === "oui" && langueDe(fieldValues.langue)?.dir === "rtl" ? "rtl" : undefined;
                return (
                  <div key={f.key}>
                  <div className="field">
                    {labelEl}
                    {f.type === "textarea" ? (
                      <textarea
                        id={`pf-${f.key}`}
                        placeholder={f.placeholder || ""}
                        value={val}
                        maxLength={max}
                        dir={dirSaisie}
                        onChange={(e) => ecrire(e.target.value)}
                      />
                    ) : (
                      <input
                        id={`pf-${f.key}`}
                        type="text"
                        placeholder={f.placeholder || ""}
                        value={val}
                        maxLength={max}
                        dir={dirSaisie}
                        onChange={(e) => ecrire(e.target.value)}
                      />
                    )}
                    <span className="char-count">{val.length}/{max}</span>
                  </div>
                  {f.key === dernierChampLangue && (
                    <LangueGravure fv={fieldValues} setFieldValues={setFieldValues} cles={champsLangue} latin={Boolean(product.engrave3d)} />
                  )}
                  </div>
                );
              })}

              {any3d && !isWide && (
                <div ref={big3dRef}>
                  {(product.engraveGourmette3d || product.engraveSilicone3d || product.engraveLeather3d || product.engraveBar3d) ? (
                    <EngraveGourmette3D text={gourmetteText} fontKey={fieldValues[fontField?.key] || "playfair"} finish={braceletFin} band={braceletBand} slim={braceletSlim} decor={product.decor3d || ""} />
                  ) : product.engravePlate3d ? (
                    <EngravePlate3D faces={plateFaces} motifPos={fieldValues["textPos"]} photo={photoSrc} photoFace={fieldValues["photoFace"] || "recto"} finish={plateFinish} fontKey={fieldValues[fontField?.key] || "playfair"} />
                  ) : product.engraveEnvelope3d ? (
                    <EngraveEnvelope3D faces={envFaces} finish={envFinish} twoSided={envTwoSided} fontKey={fieldValues[fontField?.key] || "playfair"} />
                  ) : product.engraveBook3d ? (
                    <EngraveBook3D faces={bookFaces} motifs={bookMotifs} motifPositions={bookMotifPositions} finish={bookFinish} fontKey={fieldValues[fontField?.key] || "playfair"} />
                  ) : product.engraveHeart3d ? (
                    <EngraveHeart3D key={finishHeart} faces={heartFaces} finish={finishHeart} fontKey={fieldValues[fontField?.key] || "playfair"} photo={heartPhoto} photoIndex={heartPhotoIndex} />
                  ) : (
                    <Engrave3D faces={faceTexts} finish={finish3d} fontKey={fieldValues[fontField?.key] || "playfair"} motifs={motifVals} direction={direction3d} motifPositions={motifPositions} />
                  )}
                </div>
              )}

              {(hasTextFields || photoField) && !product.noEngravePreview && (
                <>
                <div className="engrave-preview" ref={product.crystal3d ? big3dRef : null}>
                  <span className="ep-label">
                    Aperçu témoin de la gravure
                    {fontField && fieldValues[fontField.key] ? ` — ${getFontLabel(fieldValues[fontField.key])}` : ""}
                  </span>
                  <div className={`ep-plate ${material}`}>
                    {photoSrc && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="ep-crystal-photo" src={photoSrc} alt="" />
                    )}
                    {material === "crystal" && <span className="ep-shine" aria-hidden="true" />}
                    {previewLines.length ? (
                      material === "crystal" ? (
                        <CrystalTextDrag lines={previewLines} fontClass={previewFontClass} onChange={setCrystalTextPos} forcePos={textePosCmd} onUserMove={menuSuitLeTexte} />
                      ) : (
                        previewLines.map((line, i) => (
                          <span key={i} className={`ep-line ${previewFontClass}`} style={{ color: previewColor }}>
                            {line}
                          </span>
                        ))
                      )
                    ) : (
                      !photoSrc && (
                        <span className="ep-empty">
                          {material === "crystal"
                            ? "Votre photo apparaîtra ici, dans le cristal…"
                            : "Votre texte gravé apparaîtra ici…"}
                        </span>
                      )
                    )}
                  </div>
                  {material === "crystal" && previewLines.length > 0 && (
                    <span className="char-count" style={{ textAlign: "left", color: "var(--ink-soft)" }}>
                      ✋ Glissez le texte pour le placer, et la poignée dorée pour changer sa taille.
                    </span>
                  )}
                </div>
                </>
              )}
            </div>
          ) : (
            product.personalizable && (
              <div className="field">
                <label htmlFor="perso">
                  {product.personalizationLabel || "Votre personnalisation"}
                  <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>
                    {" "}
                    (facultatif ici, à confirmer après commande)
                  </span>
                </label>
                <textarea
                  id="perso"
                  placeholder="Ex : Prénom, date, message à graver…"
                  value={personalization}
                  onChange={(e) => setPersonalization(e.target.value)}
                  maxLength={300}
                />
              </div>
            )
          )}

          {product.motifComposer && (
            <div style={{ margin: "6px 0 16px" }}>
              <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 6 }}>Composez votre gravure</div>
              <GobeletComposer
                included={product.motifComposer.included || 4}
                extra={product.motifComposer.extra || 2.9}
                maxNum={product.motifComposer.maxNum || 79}
                planches={product.motifComposer.planches || []}
                onChange={setComposition}
              />
            </div>
          )}

          {product.packaging?.on && product.packaging.options?.length > 0 && (
            <div style={{ margin: "6px 0 18px" }}>
              <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 3 }}>Votre emballage</div>
              <p style={{ margin: "0 0 10px", color: "var(--ink-soft)", fontSize: "0.83rem" }}>
                Choisissez votre présentation cadeau. Touchez à nouveau l&apos;emballage choisi pour le retirer.
              </p>
              <div style={{ display: "grid", gap: 9 }}>
                {/* Plus de ligne « Sans emballage cadeau » (gérant, 07/11/2026) : rien de choisi = pas d'emballage ; toucher l'emballage choisi le retire. */}
                {product.packaging.options.map((o) => {
                  const on = pkgSel[0] === o.id;
                  const isPack = /pack/i.test(o.name);
                  // Côté client, les packs s'affichent tous « Pack boîte cadeau »
                  // (dans l'admin ils gardent Pack Collier / Pack Bracelet).
                  const clientName = isPack ? "Pack boîte cadeau" : o.name;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setPkgSel(on ? [] : [o.id])}
                      style={{ display: "flex", alignItems: "center", gap: 11, textAlign: "left", cursor: "pointer", font: "inherit", border: on ? "1.5px solid var(--gold)" : "1.5px solid var(--line)", background: on ? "#fffaf0" : (isPack ? "linear-gradient(180deg,#fffaf0,#fff)" : "var(--paper)"), borderRadius: 12, padding: "11px 13px", boxShadow: on ? "0 0 0 2px rgba(194,161,78,.22)" : "none" }}
                    >
                      {o.photo ? <ZoomThumb photo={o.photo} label={clientName} size={40} inButton /> : <span style={{ fontSize: "1.3rem" }}>{isPack ? "✨" : "🎁"}</span>}
                      <span style={{ minWidth: 0 }}>
                        <strong style={{ display: "block", fontSize: "0.9rem" }}>{on ? "✓ " : ""}{clientName}{isPack && <span style={{ display: "inline-block", whiteSpace: "nowrap", background: "var(--gold)", color: "#1a1206", fontSize: "0.6rem", fontWeight: 800, letterSpacing: ".2px", borderRadius: 20, padding: "2px 8px", marginLeft: 6, verticalAlign: "middle" }}>MEILLEUR CHOIX</span>}</strong>
                        {o.desc && <span style={{ color: "var(--ink-soft)", fontSize: "0.78rem" }}>{o.desc}</span>}
                      </span>
                      <span style={{ marginLeft: "auto", fontWeight: 700, fontSize: "0.85rem", whiteSpace: "nowrap" }}>
                        {isPack && pkgSinglesSum > o.price && (
                          <span style={{ color: "var(--ink-soft)", textDecoration: "line-through", fontWeight: 400, fontSize: "0.78rem", marginRight: 5 }}>{formatEuro(pkgSinglesSum)}</span>
                        )}
                        {o.price > 0 ? "+" + formatEuro(o.price) : "Offert"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 🎄 Emballage de Noël (Gestion → Fêtes allumée) : une ligne repliée, seulement ce qui rentre (maquette v3-v7). */}
          {product.packagingNoel && product.packaging?.on && (() => {
            const dispo = emballagesNoelDispo(product, pkgSel);
            const coulDe = (o) => (o.couleurs ? (product.packagingNoel.couleurs.find((c) => c.id === pkgNoel.couleur) || product.packagingNoel.couleurs[0]) : null);
            const thumb = (o) => (coulDe(o) && o.id === "ruban" ? coulDe(o).photo : o.photo);
            const choisi = dispo.find((o) => o.id === pkgNoel.id) || null;
            const port = (o) => (o?.colis || /boite|pack/i.test(String(pkgSel[0] || ""))
              ? <>votre bijou part en petit colis — <b>10,90 €</b> à domicile ou <b>4,90 €</b> en point relais, offerte dès {BIJOUX_FREE_THRESHOLD} € de bijoux.</>
              : <>votre bijou reste en lettre suivie — <b>{formatEuro(BIJOUX_HOME)}</b>, offerte dès {BIJOUX_FREE_THRESHOLD} € de bijoux.</>);
            if (!dispo.length) {
              return categorieEmballage(pkgSel) !== "seul" ? <p className="xn-no">🎄 Pas d&apos;emballage de Noël avec cette présentation : elle n&apos;y rentre pas.</p> : null;
            }
            const mini = Math.min(...dispo.map((o) => Number(o.prix) || 0));
            if (!pkgNoelOpen) {
              return choisi ? (
                <button type="button" className="xn-tog on" onClick={() => setPkgNoelOpen(true)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="th" src={thumb(choisi)} alt="" />
                  <span style={{ minWidth: 0 }}><strong>🎄 Emballage de Noël : {choisi.nom}{coulDe(choisi) ? ` · ${coulDe(choisi).nom.toLowerCase()}` : ""}</strong>
                    <span className="d">étiquette « Merry Christmas » offerte · {choisi.colis || /boite|pack/i.test(String(pkgSel[0] || "")) ? "part en colis" : "lettre suivie"}</span></span>
                  <span className="px">+{formatEuro(choisi.prix)}<i>Modifier</i></span>
                </button>
              ) : (
                <button type="button" className="xn-tog" onClick={() => setPkgNoelOpen(true)}>
                  <span className="ico">🎄</span>
                  <span style={{ minWidth: 0 }}><strong>Ajouter un emballage de Noël</strong><span className="d">facultatif · dès {formatEuro(mini)} · {dispo.length} choix</span></span>
                  <span className="px"><i>Voir ▾</i></span>
                </button>
              );
            }
            const opt = (o, on, onClick, rupture) => (
              <button type="button" key={o.id || "none"} className={on ? "on" : ""} onClick={onClick} disabled={rupture} style={rupture ? { opacity: 0.45 } : undefined}>
                {o.photo ? <ZoomThumb photo={thumb(o)} label={o.nom} size={40} inButton /> : <span className="ico">✖️</span>}
                <span style={{ minWidth: 0 }}><strong>{on ? "✓ " : ""}{o.nom}{o.meil ? <span className="meil noel">🎄 NOËL</span> : null}</strong>
                  <span className="d">{o.d}{o.id ? (o.colis ? " · part en colis" : " · reste en lettre suivie") : ""}{rupture ? " · épuisé" : ""}</span></span>
                <span className="px">{o.barre ? <span className="barre">{formatEuro(o.barre)}</span> : null}{o.prix ? `+${formatEuro(o.prix)}` : "0 €"}</span>
              </button>
            );
            const epuise = (o) => (o.stock || []).some((sid) => typeof stockMap[sid] === "number" && stockMap[sid] <= 0);
            return (
              <div className="ft-embc xn">
                <div className="t">🎄 Votre emballage de Noël <button type="button" className="xn-close" onClick={() => setPkgNoelOpen(false)}>Fermer ▴</button></div>
                <p className="s">{categorieEmballage(pkgSel) === "seul" ? "Le bijou est glissé dedans, prêt à offrir." : "Votre emballage choisi ci-dessus est glissé dedans, prêt à offrir."}</p>
                <div className="opts">
                  {/* Pas de ligne « Sans emballage de Noël » (gérant, 29/10) : toucher l'emballage choisi le retire. */}
                  {dispo.map((o) => opt(o, choisi?.id === o.id, () => setPkgNoel((p) => ({ ...p, id: p.id === o.id ? "" : o.id })), epuise(o)))}
                  {choisi ? <p className="xn-retirer">Touchez à nouveau l&apos;emballage choisi pour le retirer.</p> : null}
                  {choisi?.couleurs && (
                    <div className="couleur">
                      <div className="couleur-t">Couleur de la boîte <small>— choisissez</small></div>
                      <div className="couleur-g">
                        {product.packagingNoel.couleurs.map((c) => {
                          const on = (coulDe(choisi)?.id) === c.id;
                          return (
                            <button type="button" key={c.id} className={on ? "on" : ""} style={{ "--c": c.hex }} onClick={() => setPkgNoel((p) => ({ ...p, couleur: c.id }))}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <span className="couleur-ph"><img src={c.photo} alt="" />{on ? <span className="couleur-ok">✓</span> : null}</span>
                              <span className="couleur-n"><i></i>{c.nom}{on ? " · choisi" : ""}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <p className="etqoff"><img src={product.packagingNoel.etiquette.photo} alt="" />Avec chaque emballage de Noël, l&apos;étiquette « Merry Christmas » et sa ficelle sont offertes.</p>
                  <p className="xn-port">{choisi?.colis || /boite|pack/i.test(String(pkgSel[0] || "")) ? "📦" : "✉️"} Livraison{choisi ? ` avec ${choisi.nom.toLowerCase()}` : ""} : {port(choisi)}</p>
                </div>
              </div>
            );
          })()}

          {error && <div className="notice">{error}</div>}

          {/* Verres : le détail de la gravure, replié (le total reste juste en dessous). */}
          {!soldOut && gravVerres && gravVerres.lignes.length > 0 && (
            <details className="pv-detail">
              <summary><span>Le détail de votre prix</span><em>Voir</em></summary>
              <div className="pv-row"><span>{gravVerres.nbVerres} verre{gravVerres.nbVerres > 1 ? "s" : ""} · {variant.title}{quantity > 1 ? ` × ${quantity}` : ""}</span><b>{formatEuro((basePrice + pkg.amount) * quantity)}</b></div>
              {gravVerres.lignes.map((l, i) => (
                <div className="pv-row" key={i}><span>{l.libelle}</span><b>{l.montant ? `+ ${formatEuro(l.montant)}` : "offert"}</b></div>
              ))}
              <div className="pv-row pv-tot"><span>Total</span><b>{formatEuro(unitPrice * quantity)}</b></div>
            </details>
          )}
          {/* Total « tout compris » (option + gravure + emballage) dans un encadré doré. */}
          {!soldOut && (
            <div className="pd-totbox">
              <span className="lab">Total tout compris</span>
              <span className="val">{formatEuro(unitPrice * quantity)}</span>
            </div>
          )}
          {/* Paiement en plusieurs fois — juste après le total, avant le bouton */}
          <p className="pd-nfois">
            💳 <strong>Payez en plusieurs fois sans frais</strong> — 4× avec PayPal (dès 30 €) ou 3× avec Klarna (dès 50 €). <PayInfoModal label="En savoir plus" className="pd-nfois-link" />
          </p>
          {/* 🏖️ Mode vacances : n'affiche rien tant qu'il n'est pas activé. */}
          <VacationNotice compact />
          <div className="qty-row">
            <div className="qty-stepper">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Moins">
                −
              </button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} aria-label="Plus">
                +
              </button>
            </div>
            <button className={`btn btn-gold${ajoutBloque ? " prc-off" : ""}`} style={{ flex: 1 }} onClick={handleAdd} disabled={soldOut || preparing || ajoutBloque}>
              {soldOut ? "Épuisé" : preparing ? "Préparation du visuel…" : added ? "Ajouté au panier ✓" : "Ajouter au panier"}
            </button>
          </div>
          {ajoutBloque && !soldOut && (
            <p className="prc-addhint">{parcoursBloque ? parcours.manque : langueManque}</p>
          )}
          {/* 📦 / 🚀 Dates d'expédition (02/12/2026) : deux petites lignes, rien si épuisé ou en mode vacances. */}
          {!soldOut ? <DatesExpedition /> : null}
          {/* Pour celle qui hésite : garder la création sans l'acheter tout de suite. */}
          <WishlistButton
            slug={product.slug}
            name={product.name}
            image={images[0]}
            price={hasPromo ? salePrice : variant.price}
            variant="ligne"
          />
          <AlertePrix slug={product.slug} />
          {/* Stock masqué pour les clientes : on n'affiche QUE l'alerte « épuisé »
             (le compteur exact reste visible dans la gestion). */}
          {soldOut && (
            <>
              <p style={{ marginTop: 8, fontSize: "0.85rem", color: "#b4452f" }}>
                Cette option est momentanément épuisée.
              </p>
              {/* Alerte retour en stock : inscription seulement, AUCUN envoi auto
                  (la gérante déclenche depuis Gestion). */}
              <RestockAlerte slug={product.slug} />
            </>
          )}

          {product.pickup && (
            <div style={{ marginTop: 12, background: "#fbf4e6", border: "1px solid #e7d3a1", borderRadius: 12, padding: "12px 14px", fontSize: "0.88rem" }}>
              <strong>📍 Retrait en main propre possible</strong> — atelier dans le <strong>Val-d'Oise (95)</strong> et alentours, gratuit, sur rendez-vous (choisissez l'option au paiement).
              <br /><span style={{ color: "#7a6f5c" }}>Proposé uniquement pour les articles de mariage.</span>
              <br />C'est vous qui venez récupérer votre commande à l'atelier, sous <strong>14 jours</strong> après notre message « commande prête ». Passé ce délai, la commande ne pourra plus être ni retirée, ni expédiée.
              <br />Vous habitez plus loin et souhaitez quand même venir récupérer ? Écrivez-nous <strong>avant de commander</strong> : <a href="mailto:contact.nivcreation@gmail.com">contact.nivcreation@gmail.com</a>.
            </div>
          )}

          <div className="trust-cards">
            <div className="tcard fr"><span className="ti">🇫🇷</span><span><b>{originLabel}</b><small>Dans notre atelier</small></span></div>
            <div className="tcard pay"><span className="ti">🔒</span><span><b>Paiement sécurisé</b><small>Carte &amp; PayPal</small></span></div>
            {/* « Fait main » UNIQUEMENT sur ce qu'elle fabrique vraiment (bois,
                mariage, déco). Sur les pièces qu'elle personnalise par gravure
                (cristaux, bijoux, verres), on annonce la gravure — on ne dit pas
                qu'on a fabriqué l'objet à la main. */}
            <div className="tcard hand">
              <span className="ti">{madeHere ? "✋" : "✦"}</span>
              <span>
                <b>{madeHere ? "Fait main" : "Gravé à la commande"}</b>
                <small>Pièce unique</small>
              </span>
            </div>
            <div className="tcard ship"><span className="ti">🚚</span><span><b>Livraison suivie</b><small>Colis &amp; point relais</small></span></div>
          </div>
          <div className="pd-perso">
            <b>✦ Pièce personnalisée</b>
            {/* Pendant le mode « délai allongé », la phrase 3-5 jours est masquée
                (le VacationNotice au-dessus annonce le vrai délai). */}
            <DelaiFabrication>
              <p>🕒 Personnalisé à la commande : fabrication 3 à 5 jours ouvrés, puis expédiée en colis suivi (le délai de livraison dépend du transporteur).</p>
            </DelaiFabrication>
          </div>

          <div
            className="product-desc"
            dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
          />

          {product.crystal3d && product.variants.length > 1 && (
            <CrystalSizeGuide horizontal={product.slug.includes("horizontal")} />
          )}

          {/* Argument « fait main » sur la déco & le mariage (vend le savoir-faire).
              ATTENTION : uniquement sur ce qui est VRAIMENT découpé et monté à
              l'atelier (le bois). Les pièces achetées puis gravées (couverts en
              acier…) en sont exclues — on ne dit pas qu'on les a fabriquées. */}
          {(product.category === "mariage" || product.category === "deco") &&
            !PIECES_ACHETEES.includes(product.slug) && (
            <div style={{ background: "linear-gradient(135deg,#fbf4e6,#fffdf9)", border: "1px solid #e7d3a1", borderRadius: 14, padding: "16px 18px", margin: "18px 0 4px" }}>
              <strong style={{ color: "var(--gold-dark)", display: "block", marginBottom: 6 }}>✦ Fait main dans notre atelier français</strong>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--ink-soft)", lineHeight: 1.55 }}>
                Chaque pièce est <strong>découpée et finie à la main chez nous</strong> — pas de production de masse, pas de fabrication en chaîne. La découpe laser permet des détails impossibles en grande série. Vous recevez une <strong>création unique</strong>, en matières naturelles, pensée pour durer et pour offrir.
              </p>
            </div>
          )}

          {info && (
            <div className="info-accordion">
              {info.material && (
                <details>
                  <summary>📏 Taille & Matériaux</summary>
                  <div className="info-body">{info.material}</div>
                </details>
              )}
              {(info.usage || RV) && (
                <details>
                  <summary>✨ Personnalisation & Entretien</summary>
                  <div className="info-body">
                    {RV && <GrillePrixVerres id="prix-gravure-verres" faceFond={Boolean((product.engravingPricing?.flatExtras || []).some((e) => e.key === "emplacement"))} />}
                    {product.voletVerres ? (
                      <table className="pd2-spec pd2-vol"><tbody>
                        {product.voletVerres.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
                      </tbody></table>
                    ) : info.usage}
                  </div>
                </details>
              )}
              {info.returns && (
                <details>
                  <summary>🚚 Expédition & Retour</summary>
                  <div className="info-body">{info.returns}</div>
                </details>
              )}
            </div>
          )}

          {product.category === "bijoux" && (
            <div className="info-accordion" style={{ marginTop: 14 }}>
              <details>
                <summary>✨ Qualité &amp; soin</summary>
                <div className="info-body">Acier inoxydable de qualité, contrôlé avant l'envoi. Gravure laser durable. Personnalisé en France, avec soin.</div>
              </details>
              <details>
                <summary>🧼 Conseils d'entretien</summary>
                <div className="info-body">Mettez parfum et crème avant votre bijou. Retirez-le pour la douche, la piscine, la mer et le sport. Essuyez-le avec un chiffon doux et sec, et rangez-le à part dans sa pochette, à l'abri de l'humidité.</div>
              </details>
            </div>
          )}
        </div>
      </div>

      <TrustSection realisations={realisations} />

      {(any3d || product.crystal3d) && !isWide && showMini && (photoSrc || previewLines.length > 0 || !product.crystal3d) && (
        <div className={`engrave3d-mini${product.crystal3d ? (crystalZone ? " crystal crystal-real" : " crystal") : ""}`}>
          {product.crystal3d && crystalZone ? (
            <div className="cm-real">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="cr-bg" src={crystalBase} alt="" />
              <div
                className="cr-overlay"
                style={{ left: crystalZone.left + "%", top: crystalZone.top + "%", width: crystalZone.width + "%", height: crystalZone.height + "%", transform: `perspective(900px) rotateX(${crystalZone.rx || 0}deg) rotateY(${crystalZone.ry || 0}deg) rotate(${crystalZone.rotation || 0}deg)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="cr-photo" src={photoSrc} alt="" style={{ opacity: crystalZone.opacity ?? 0.72, mixBlendMode: crystalZone.blend || "screen", filter: (crystalZone.bw ? "grayscale(1) " : "") + "contrast(1.12) brightness(1.08)" }} />
              </div>
            </div>
          ) : product.crystal3d ? (
            <div className={`cm-block${product.crystalShape ? " cm-" + product.crystalShape : ""}`}>
              {photoSrc && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="cm-photo" src={photoSrc} alt="" />
              )}
              <span className="cm-shine" />
              {previewLines.length > 0 && (
                <div className="cm-text" style={{ left: (crystalTextPos?.x ?? 50) + "%", top: (crystalTextPos?.y ?? 78) + "%" }}>
                  {previewLines.map((l, i) => (
                    <span key={i} className={previewFontClass}>{l}</span>
                  ))}
                </div>
              )}
            </div>
          ) : (product.engraveGourmette3d || product.engraveSilicone3d || product.engraveLeather3d || product.engraveBar3d) ? (
            <EngraveGourmette3D text={gourmetteText} fontKey={fieldValues[fontField?.key] || "playfair"} finish={braceletFin} band={braceletBand} slim={braceletSlim} decor={product.decor3d || ""} height={200} showHint={false} />
          ) : product.engravePlate3d ? (
            <EngravePlate3D faces={plateFaces} motifPos={fieldValues["textPos"]} photo={photoSrc} photoFace={fieldValues["photoFace"] || "recto"} finish={plateFinish} fontKey={fieldValues[fontField?.key] || "playfair"} height={200} showHint={false} />
          ) : product.engraveEnvelope3d ? (
            <EngraveEnvelope3D faces={envFaces} finish={envFinish} twoSided={envTwoSided} fontKey={fieldValues[fontField?.key] || "playfair"} height={200} showHint={false} />
          ) : product.engraveBook3d ? (
            <EngraveBook3D faces={bookFaces} motifs={bookMotifs} motifPositions={bookMotifPositions} finish={bookFinish} fontKey={fieldValues[fontField?.key] || "playfair"} height={200} showHint={false} />
          ) : product.engraveHeart3d ? (
            <EngraveHeart3D key={finishHeart} faces={heartFaces} finish={finishHeart} fontKey={fieldValues[fontField?.key] || "playfair"} photo={heartPhoto} photoIndex={heartPhotoIndex} height={200} showHint={false} />
          ) : (
            <Engrave3D faces={faceTexts} finish={finish3d} fontKey={fieldValues[fontField?.key] || "playfair"} motifs={motifVals} direction={direction3d} motifPositions={motifPositions} height={200} showHint={false} />
          )}
        </div>
      )}

      {product.motifComposer && !isWide && composition?.motifs?.length > 0 && (
        <div className="engrave3d-mini gp-mini-wrap">
          <GobeletPreview image={variant?.image || images[activeImg]} composition={composition} mini />
        </div>
      )}
    </div>
  );
}
