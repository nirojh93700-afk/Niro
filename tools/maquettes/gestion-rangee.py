#!/usr/bin/env python3
"""Maquette « Gestion rangée » (04/12/2026).
Gérant : « l'admin tu regardes tout ce qu'il y a d'A à Z et tu refais une maquette tout bien rangé. Par exemple tout ce qui est
stock il y a plusieurs endroits… cherche sur Internet les applications des grands sites… tout ça dans une maquette »
puis « je veux pas que les stocks, je veux tout l'environnement de tous les grands sites… adapté à mon site dans admin ».
Rien n'est supprimé : chaque écran d'aujourd'hui a sa place. Les rubriques décidées par le gérant restent à part
(Fêtes 28/10, Logiciel de création 13/11, Tests 12/11).
Données = vraies (commandes, stock, matériel, journal du 04/12) : scratchpad/gestion-rangee/maquette-data.json
(fabriqué par data.mjs + data2.mjs). Usage : python3 tools/maquettes/gestion-rangee.py <dossier css> <data.json> <defauts.json> <sortie.html>
"""
import json, sys, os, html as H
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gestion_coquille import css_site, uri, ROOT, logo_uri, I

css_dir, data_path, defauts_path, out = sys.argv[1:5]
D = json.load(open(data_path, encoding="utf-8"))
DEF = json.load(open(defauts_path, encoding="utf-8"))

# ── photos (une par produit / matériel), en petit ─────────────────────────────────────────────────────────────
IMG = {}
def photo(rel):
    if not rel or rel.startswith("http") or rel.startswith("/api/"): return ""
    if rel in IMG: return rel
    p = os.path.join(ROOT, "public", rel.lstrip("/"))
    if not os.path.exists(p): return ""
    try: IMG[rel] = uri(p, 88)
    except Exception: return ""
    return rel

pieces = []
for p in D["pieces"]:
    pieces.append({"id": p["sid"], "nom": p["nom"], "v": " / ".join(v for v in p["vars"] if v and v != p["nom"])[:60], "fam": p["fam"], "img": photo(p["img"]),
                   "dispo": int(p["stock"]), "res": int(p["res"]), "v30": int(p["v30"]), "seuil": 2, "lies": len(p["produitsLies"]), "nv": len(p["vars"])})
for m in D["materiel"]:
    if m["stock"] is None: continue
    pieces.append({"id": "mat-" + m["id"], "nom": m["nom"], "v": m.get("lot") or "", "fam": "Matériel", "img": photo(m["img"]),
                   "dispo": int(m["stock"]), "res": None, "v30": int(m.get("utilise") or 0), "seuil": int(m["seuil"] or 0), "lies": 1, "nv": 1, "cat": m["cat"]})

def quand(ms):
    import datetime
    d = datetime.datetime.fromtimestamp(ms / 1000, datetime.timezone(datetime.timedelta(hours=1)))
    return d.strftime("%d/%m %H:%M")
mouv = []
for x in D["mouv"]:
    mouv.append({"q": quand(x["at"]), "at": x["at"], "l": x["label"], "d": (f'{x["avant"]} → {x["apres"]}' if str(x.get("avant", "")) != "" else str(x["apres"])), "par": x.get("par") or "", "src": {"commandes": "Commande", "stock": "Correction", "achats": "Réception", "recomptage": "Inventaire"}.get(x.get("source"), x.get("source") or "")})
for x in D["rates"]:
    mouv.append({"q": quand(x["at"]), "at": x["at"], "l": f'Raté : {x["name"]}{" · " + x["v"] if x.get("v") else ""} (commande #{x["ref"]})', "d": f'{x["avant"]} → {x["apres"]}', "par": "gérant", "src": "Raté"})
mouv.sort(key=lambda m: -m["at"])

# ── le nouveau rangement ────────────────────────────────────────────────────────────────────────────────────
# tag : meme (inchangé) · groupe (regroupe plusieurs écrans) · bouge (déplacé) · neuf · mieux (amélioré)
A = D["auj"]
MENU = [
 {"id": "auj", "t": "Aujourd'hui", "ic": "sun", "subs": [
   {"id": "auj", "t": "À faire aujourd'hui", "tag": "mieux", "de": ["Aujourd'hui › Aujourd'hui"], "vue": "auj"},
   {"id": "direct", "t": "Tableau en direct", "tag": "meme", "de": ["Aujourd'hui › Tableau en direct"], "d": "Qui est sur le site en ce moment, les paniers en cours, les ventes du jour."}]},
 {"id": "cmd", "t": "Commandes", "ic": "orders", "badge": A["actives"], "subs": [
   {"id": "fab", "t": "À fabriquer", "tag": "groupe", "de": ["Commandes › File de production", "Commandes › Par produit", "Commandes › Verres à graver"], "vue": "fab"},
   {"id": "atelier", "t": "Atelier", "tag": "groupe", "de": ["Commandes › Atelier · fichiers à graver", "Commandes › SVG à valider"], "d": "Tout ce qui se grave au même endroit : les fichiers de chaque commande, les SVG que je prépare et que tu valides, le dossier de gravure du jour (zip) et le contrôle « avant de graver ».", "plus": ["Un seul écran au lieu de deux pour préparer la gravure."]},
   {"id": "exp", "t": "Expédition", "tag": "groupe", "vue": "exp", "de": ["Commandes › Envois à faire", "Commandes › Étiquettes d'adresse", "Fiche de chaque commande › « Expédier… » (numéro de suivi)"], "d": "Les colis à faire partir, les étiquettes d'adresse La Poste, le numéro de suivi et le mail « colis parti » (tout de suite ou à l'heure choisie).", "plus": ["Le numéro du point relais affiché en gros avec un bouton « copier », pour le retrouver dans Boxtal."]},
   {"id": "retours", "t": "Retours", "tag": "meme", "de": ["Commandes › Retours"], "d": "Les demandes de retour et leur suivi."},
   {"id": "devis", "t": "Devis & factures", "tag": "meme", "de": ["Commandes › Devis & factures"], "d": "Créer, envoyer et suivre les devis ; les factures."},
   {"id": "toutes", "t": "Toutes les commandes", "tag": "meme", "de": ["Commandes › Fiches complètes"], "d": "L'ancienne page « Fiches complètes », avec un nom plus clair : toutes les commandes, même terminées, avec la recherche."}]},
 {"id": "msg", "t": "Messages", "ic": "mail", "subs": [
   {"id": "boite", "t": "Boîte de réception", "tag": "meme", "de": ["Messages › Boîte de réception"], "d": "Les mails des clients lus dans Gmail."},
   {"id": "valider", "t": "Réponses à valider", "tag": "meme", "de": ["Messages › Réponses à valider"], "d": "Les réponses préparées : rien ne part sans toi."},
   {"id": "modeles", "t": "Envois & modèles", "tag": "meme", "de": ["Messages › Envois & modèles"], "d": "Mails programmés, modèles, règles automatiques."}]},
 {"id": "cli", "t": "Clients", "ic": "user", "subs": [
   {"id": "clientes", "t": "Clientes", "tag": "meme", "de": ["Clients › Clientes"], "d": "Le fichier clients, les segments, l'historique de chacun."},
   {"id": "avis", "t": "Avis", "tag": "meme", "de": ["Clients › Avis"], "d": "Les avis à valider et ceux en ligne."},
   {"id": "fid", "t": "Fidélité & cashback", "tag": "meme", "de": ["Clients › Fidélité & cashback"], "d": "Cagnottes, parrainage, cashback."},
   {"id": "fav", "t": "Favoris", "tag": "meme", "de": ["Clients › Favoris"], "d": "Ce que les clientes mettent de côté."},
   {"id": "cnx", "t": "Connexions", "tag": "meme", "de": ["Clients › Connexions"], "d": "Qui s'est connecté à son espace client."},
   {"id": "pros", "t": "Restaurants & bars", "tag": "meme", "de": ["Clients › Restaurants & bars"], "d": "La prospection des professionnels."}]},
 {"id": "cat", "t": "Catalogue", "ic": "tag", "subs": [
   {"id": "produits", "t": "Produits", "tag": "mieux", "de": ["Catalogue › Produits & stock"], "d": "Les fiches : nom, prix, photos, options. Le stock de chaque couleur s'y lit toujours, mais il se change à un seul endroit : la rubrique Stock (un bouton y mène).", "plus": ["Plus de risque de corriger un stock ici et un autre chiffre ailleurs."]},
   {"id": "visib", "t": "Visibilité & ordre", "tag": "groupe", "de": ["Catalogue › Visibilité", "Catalogue › Catégories & ordre"], "d": "Ce qui se voit sur le site et dans quel ordre : masquer une catégorie ou un rayon, ranger les catégories."},
   {"id": "gravure", "t": "Gravure & aperçus", "tag": "groupe", "de": ["Catalogue › Gravure", "Catalogue › Réglage des aperçus"], "d": "Les règles de gravure (polices, prix, zones) et le réglage des aperçus (cristal, couverts, où graver)."},
   {"id": "emb", "t": "Emballages vendus", "tag": "bouge", "de": ["Stock & achats › Emballages vendus"], "d": "Les emballages cadeaux proposés au client et leur prix. C'est une option du catalogue : elle quitte « Stock » pour venir ici. Le nombre de boîtes en réserve, lui, se suit dans Stock."},
   {"id": "tailles", "t": "Tailles & coûts", "tag": "meme", "de": ["Catalogue › Tailles & coûts"], "d": "Le guide des tailles et des coûts conseillés."},
   {"id": "sante", "t": "Santé du catalogue", "tag": "meme", "de": ["Catalogue › Santé du catalogue"], "d": "Les produits mal réglés (sans photo, sans prix, sans emballage)."}]},
 {"id": "stk", "t": "Stock", "ic": "box", "badgeStock": True, "subs": [
   {"id": "tout", "t": "Tout le stock", "tag": "groupe", "de": ["Catalogue › Produits & stock (les chiffres)", "Stock & achats › Matériel", "Finances › Inventaire & compta (l'inventaire)"], "vue": "stk-tout"},
   {"id": "reco", "t": "À recommander", "tag": "mieux", "de": ["Stock & achats › À recommander"], "vue": "stk-reco"},
   {"id": "recep", "t": "Réceptions", "tag": "meme", "de": ["Stock & achats › Achats & factures"], "vue": "stk-recep"},
   {"id": "inv", "t": "Inventaire", "tag": "meme", "de": ["Stock & achats › Stock à recompter"], "vue": "stk-inv"},
   {"id": "mouv", "t": "Mouvements", "tag": "neuf", "de": ["Réglages › Journal d'activité (lignes de stock)", "Matériel › Ratés"], "vue": "stk-mouv"}]},
 {"id": "fetes", "t": "Fêtes", "ic": "tree", "subs": [
   {"id": "fetes", "t": "Fêtes de l'année", "tag": "meme", "de": ["Fêtes › Fêtes de l'année"], "d": "Noël et les autres fêtes : tout allumer ou éteindre d'un geste. Rubrique gardée à part, comme tu l'as validée le 28/10."}]},
 {"id": "mkt", "t": "Marketing", "ic": "mega", "subs": [
   {"id": "news", "t": "Newsletter", "tag": "meme", "de": ["Marketing › Newsletter"], "d": "Les campagnes et les abonnées."},
   {"id": "promo", "t": "Codes promo", "tag": "meme", "de": ["Marketing › Codes promo"], "d": "Créer et suivre les codes."},
   {"id": "offre", "t": "Offre gravure offerte", "tag": "meme", "de": ["Marketing › Offre gravure offerte"], "d": "Allumer ou éteindre l'offre, avec sa période."},
   {"id": "prov", "t": "D'où viennent les ventes", "tag": "meme", "de": ["Marketing › D'où viennent les ventes"], "d": "Google, Instagram, e-mail… pour chaque commande."},
   {"id": "etude", "t": "Étude de marché", "tag": "meme", "de": ["Marketing › Étude de marché"], "d": "Tes produits comparés aux concurrents."}]},
 {"id": "fin", "t": "Finances", "ic": "coin", "subs": [
   {"id": "benef", "t": "Bénéfices", "tag": "meme", "de": ["Finances › Bénéfices"], "d": "Ce qui reste après les coûts d'achat, d'envoi et les ratés."},
   {"id": "ventes", "t": "Ventes", "tag": "groupe", "de": ["Finances › Ventes", "Finances › Inventaire & compta (les chiffres de vente)"], "d": "Le chiffre d'affaires par jour, mois, année, par produit, l'export, et « pose une question sur tes chiffres ». L'ancienne page « Inventaire & compta » donnait les mêmes chiffres une 2e fois : ils sont ici."},
   {"id": "visit", "t": "Visiteurs", "tag": "meme", "de": ["Finances › Visiteurs"], "d": "Visites, paniers, paiements, taux de conversion."},
   {"id": "compta", "t": "Comptabilité", "tag": "meme", "de": ["Finances › Comptabilité"], "d": "Livre des recettes, URSSAF, plafonds, classeur des factures."}]},
 {"id": "reg", "t": "Réglages", "ic": "set", "subs": [
   {"id": "g1", "t": "Boutique", "tag": "groupe", "de": ["Réglages › Boutique", "Réglages › Apparence du site", "Réglages › Livraison", "Réglages › Fabrication prioritaire", "Réglages › Facture électronique"], "d": "Ce que voit le client : infos de la boutique, apparence, tarifs de livraison, option 🚀, facture électronique.", "groupe": True},
   {"id": "g2", "t": "Automatismes", "tag": "groupe", "de": ["Réglages › Équipe d'agents", "Réglages › Programmations", "Réglages › Notifications & résumés"], "d": "Ce qui travaille tout seul : tes agents, les changements programmés, le résumé du matin et les notifications.", "groupe": True},
   {"id": "g3", "t": "Sécurité", "tag": "groupe", "de": ["Réglages › Appareils connectés", "Réglages › Accès de l'assistant", "Réglages › Sauvegardes", "Réglages › Journal d'activité"], "d": "Qui entre et ce qui est gardé : Face ID, mot de passe de l'assistant, sauvegardes, journal (qui a changé quoi, avec « Rétablir »).", "groupe": True},
   {"id": "g4", "t": "Surveillance", "tag": "groupe", "de": ["Réglages › État du système", "Réglages › Gardien du site"], "d": "Les feux vert / orange / rouge et les contrôles du Gardien.", "groupe": True, "plus": ["Le Gardien testerait un vrai envoi d'e-mail (à ta propre adresse) : ce matin il disait « tout va bien » alors que Google refusait les envois."]}]},
 {"id": "log", "t": "Logiciel de création", "ic": "spark", "subs": [
   {"id": "log", "t": "L'atelier (toutes les créations)", "tag": "meme", "de": ["Logiciel de création › L'atelier"], "d": "Rubrique gardée à part, comme tu l'as demandé le 13/11."}]},
 {"id": "tests", "t": "Tests", "ic": "bolt", "subs": [
   {"id": "laser", "t": "Fichiers laser à essayer", "tag": "meme", "de": ["Tests › Fichiers laser à essayer"], "d": "Rubrique gardée à part, comme tu l'as demandé le 12/11."},
   {"id": "retouche", "t": "Retoucher et fabriquer", "tag": "meme", "de": ["Tests › Retoucher et fabriquer"], "d": "Inchangé."}]},
]
AVANT = [("Aujourd'hui", 2), ("Commandes", 10), ("Messages", 3), ("Clients", 6), ("Catalogue", 7), ("Stock & achats", 5), ("Fêtes", 1), ("Marketing", 5), ("Finances", 5), ("Réglages", 14), ("Logiciel de création", 1), ("Tests", 2)]
n_avant = sum(n for _, n in AVANT)
n_apres = sum((len(x["de"]) if x.get("groupe") else 1) for s in MENU for x in s["subs"] if s["id"] != "stk") + 1

INSPI = [
 ("Shopify", "Une colonne courte par métier : Accueil, Commandes, Produits (avec le Stock dedans), Clients, Marketing, Analyses, Réglages. Le stock a 4 chiffres par pièce : en main, réservé, disponible, en arrivage. Chaque correction demande un motif et reste dans un historique.", "https://help.shopify.com/en/manual/inventory-and-locations/fundamentals/inventory-states"),
 ("Amazon Seller Central", "Le Catalogue (les fiches) et le Stock (les quantités) sont deux rubriques séparées. Les commandes et les retours sont ensemble.", "https://sell.amazon.com/tools/seller-central"),
 ("Etsy", "La première page est « les tâches du jour » : ce qu'il faut expédier, les messages à répondre. Les messages ont leur propre rubrique.", "https://help.etsy.com/hc/en-in/articles/360000343908-How-to-Use-Your-Dashboard-to-Manage-Your-Shop"),
 ("PrestaShop", "Le service après-vente (messages, retours) est rangé près des commandes et des clients ; les réglages du back-office sont à part, par groupes.", "https://docs.prestashop-project.org/1.7-documentation/french/guide-utilisateur/decouvrir-zone-administration"),
 ("Logiciels d'atelier (Craftybase, Katana)", "Un atelier suit deux stocks dans la même liste : ce qu'il vend et ce qu'il consomme (cartons, boîtes, matière). Sinon on tombe en panne de matériel sans le voir venir.", "https://craftybase.com/blog/inventory-management-for-makers"),
 ("Règle commune (Vendure, Adobe Commerce)", "Peu de rubriques en haut, des noms courts, et les écrans du même sujet regroupés dessous.", "https://docs.vendure.io/guides/extending-the-dashboard/navigation"),
]

EXP = [dict(x, img=photo(x.get("img") or "")) for x in D.get("exp", [])]
DATA = {"exp": EXP, "menu": MENU, "pieces": pieces, "mouv": mouv[:40], "cmds": D["cmds"], "auj": A, "recompt": D["recompt"], "img": IMG, "avant": AVANT, "nAvant": n_avant, "nApres": n_apres, "defauts": DEF, "inspi": INSPI,
        "ic": {k: I(k) for k in ["sun", "orders", "mail", "user", "tag", "box", "tree", "mega", "coin", "set", "spark", "bolt", "search", "menu", "alert", "check", "pen", "truck", "clock", "x", "flag", "chart", "copy", "undo", "more"]}}

CSS = r"""
.gx-x{display:grid;grid-template-columns:52px minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.25fr) auto;gap:10px 14px;align-items:center;padding:11px 0;border-top:1px solid #f0e9db}
.gx-x:first-of-type{border-top:0}
.gx-x .ph,.gx-x img{width:52px;height:52px;border-radius:10px;object-fit:cover;background:#f3eee4;display:block}
.gx-x .who{min-width:0}.gx-x .who b{display:block;font-size:.92rem}.gx-x .who small{display:block;color:var(--ash-muted);font-size:.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gx-x .liv{min-width:0;font-size:.82rem;color:#4d4438}.gx-x .liv b{display:block;font-size:.84rem;color:var(--ash-ink)}
.gx-x .num{display:inline-flex;align-items:center;gap:6px;margin-top:3px;font-size:.95rem;font-weight:700;font-variant-numeric:tabular-nums;color:#1d4f91}
.gx-x .num button{border:1px solid var(--ash-line);background:#fff;border-radius:7px;padding:1px 7px;font:inherit;font-size:.74rem;font-weight:600;cursor:pointer;color:var(--ash-ink)}
.gx-x .suivi{min-width:0;display:flex;flex-direction:column;gap:3px}
.gx-x .suivi .l{display:flex;gap:6px}
.gx-x .suivi input{flex:1;min-width:0;border:1.5px solid var(--ash-line);border-radius:9px;padding:8px 10px;font:inherit;font-size:.92rem;font-variant-numeric:tabular-nums;letter-spacing:.02em;background:#fff}
.gx-x .suivi input:focus{outline:none;border-color:var(--ash-gold)}
.gx-x .suivi input.ok{border-color:#3d8b4f}.gx-x .suivi input.warn{border-color:#c98a1b}.gx-x .suivi input.bad{border-color:#c0392b}
.gx-x .suivi .scan{border:1px solid var(--ash-line);background:#fff;border-radius:9px;padding:0 9px;cursor:pointer;font-size:1rem}
.gx-x .suivi small{font-size:.76rem;min-height:1em}.gx-x .suivi small.ok{color:#1f5a2b}.gx-x .suivi small.warn{color:#8a5a00}.gx-x .suivi small.bad{color:#8f1f1f}
.gx-x.fait{background:#f2f9f3;border-radius:12px;padding-left:8px;padding-right:8px}
.gx-x.fait .suivi input{background:#f2f9f3}
.gx-x .val{display:flex;flex-direction:column;gap:4px;align-items:stretch}
.gx-x .val .gx-btn{padding:8px 14px}
.gx-xbar{position:sticky;bottom:0;z-index:5;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;background:#1c160d;color:#fff;border-radius:14px;padding:12px 16px;margin:12px 0}
.gx-xbar select{font:inherit;font-size:.84rem;border-radius:8px;border:0;padding:6px 8px}
.gx-xbar .gx-btn{background:#d9b25c;border-color:#d9b25c;color:#1c160d;font-weight:700;padding:9px 16px}
.gx-xbar .gx-btn[disabled]{opacity:.45;cursor:default}
.gx-xhead{display:grid;grid-template-columns:52px minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.25fr) auto;gap:14px;font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;color:var(--ash-muted);padding:0 0 6px;border-bottom:1px solid var(--ash-line)}
@media (max-width: 760px){
  .gx-xhead{display:none}
  .gx-x{grid-template-columns:44px minmax(0,1fr);gap:6px 10px}
  .gx-x .ph,.gx-x img{width:44px;height:44px}
  .gx-x .liv,.gx-x .suivi,.gx-x .val{grid-column:1 / -1}
  .gx-x .val{flex-direction:row}.gx-x .val .gx-btn{flex:1}
  .gx-xbar{bottom:calc(64px + env(safe-area-inset-bottom, 0px))}
}
.ash-side svg,.ash-tabs svg,.ash-top svg{width:18px;height:18px;flex:none}
.ash-tab svg{width:22px;height:22px}
.ash-item{cursor:pointer}
.gx-mq{margin:0 0 14px;padding:8px 12px;border-radius:10px;background:#1c160d;color:#efe6d4;font-size:.82rem;display:flex;gap:8px 14px;align-items:center;flex-wrap:wrap}
.gx-mq b{color:#e6c877}
.gx-mq button{background:none;border:1px solid #5a4a2e;color:#efe6d4;border-radius:999px;padding:3px 11px;font:inherit;font-size:.8rem;cursor:pointer}
.gx-mq button:hover{border-color:#e6c877;color:#e6c877}
.gx-h1{font-family:'Playfair Display',serif;font-weight:500;font-size:26px;margin:0 0 4px}
.gx-sub{color:var(--ash-muted);margin:0 0 16px;max-width:75ch;font-size:.92rem}
.gx-tag{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700;vertical-align:middle;margin-left:6px;white-space:nowrap}
.gx-tag.meme{background:#eee9df;color:#5c5346}.gx-tag.groupe{background:#e3eefc;color:#1d4f91}.gx-tag.bouge{background:#fdf0d5;color:#8a5a00}.gx-tag.neuf{background:#e2f4e5;color:#1f5a2b}.gx-tag.mieux{background:#efe3fb;color:#5b2a8c}
.gx-card{min-width:0;box-sizing:border-box;background:#fff;border:1px solid var(--ash-line);border-radius:14px;padding:16px 18px;margin:0 0 12px}
.gx-card h3{margin:0 0 6px;font-size:1rem}
.gx-card p{margin:0 0 8px;color:#4d4438;font-size:.92rem;max-width:80ch}
.gx-de{margin:8px 0 0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}
.gx-de li{font-size:.8rem;padding:3px 9px;border-radius:8px;background:#f6f1e7;border:1px solid #ece3d2;color:#5c5346}
.gx-de-t{font-size:.74rem;text-transform:uppercase;letter-spacing:.06em;color:var(--ash-faint);margin-top:10px}
.gx-plus{margin:8px 0 0;padding:8px 11px;border-radius:9px;background:#f4eefb;border:1px solid #dccbef;color:#4b2278;font-size:.86rem}
.gx-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 14px}
.gx-kpi{background:#fff;border:1px solid var(--ash-line);border-radius:14px;padding:12px 14px;text-align:left;font:inherit;cursor:pointer;color:inherit;min-width:0}
.gx-kpi b{display:block;font-size:1.7rem;font-variant-numeric:tabular-nums;line-height:1.1}
.gx-kpi span{display:block;font-size:.84rem;color:var(--ash-muted)}
.gx-kpi small{display:block;font-size:.74rem;color:var(--ash-faint);margin-top:2px}
.gx-kpi.bad{border-color:#e3a1a1;background:#fdf0ee}.gx-kpi.bad b{color:#8f1f1f}
.gx-kpi.warn{border-color:#ecd49a;background:#fdf8ea}.gx-kpi.warn b{color:#8a5a00}
.gx-kpi.ok b{color:#1f5a2b}
.gx-kpi.on{outline:2px solid var(--ash-gold);outline-offset:1px}
.gx-two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:12px}
.gx-row{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid #f0e9db;min-width:0}
.gx-row:first-of-type{border-top:0}
.gx-row .who{flex:1;min-width:0}
.gx-row .who b{display:block;font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gx-row .who small{display:block;color:var(--ash-muted);font-size:.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gx-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700;white-space:nowrap}
.gx-pill.late{background:#fdecec;color:#8f1f1f}.gx-pill.today{background:#fdf0d5;color:#8a5a00}.gx-pill.week{background:#eef3fb;color:#1d4f91}.gx-pill.later,.gx-pill.none{background:#eee9df;color:#5c5346}
.gx-pill.ko{background:#fdecec;color:#8f1f1f}.gx-pill.low{background:#fdf0d5;color:#8a5a00}.gx-pill.ok{background:#e2f4e5;color:#1f5a2b}
.gx-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.gx-chip{border:1px solid var(--ash-line);background:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-size:.84rem;cursor:pointer;color:var(--ash-ink)}
.gx-chip.on{background:#1c160d;color:#fff;border-color:#1c160d}
.gx-chip i{font-style:normal;opacity:.65;margin-left:4px;font-variant-numeric:tabular-nums}
.gx-find{flex:1 1 220px;min-width:0;padding:7px 12px;border:1px solid var(--ash-line);border-radius:999px;font:inherit;font-size:.88rem;background:#fff}
.gx-tbl{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--ash-line);border-radius:14px;overflow:hidden;font-size:.88rem}
.gx-tbl th{text-align:right;font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:var(--ash-faint);font-weight:600;padding:9px 10px;border-bottom:1px solid var(--ash-line);white-space:nowrap}
.gx-tbl th:first-child,.gx-tbl td:first-child{text-align:left}
.gx-tbl td{padding:8px 10px;border-top:1px solid #f3ecdf;text-align:right;font-variant-numeric:tabular-nums;vertical-align:middle}
.gx-tbl tr:first-child td{border-top:0}
.gx-p{display:flex;gap:10px;align-items:center;min-width:0}
.gx-p img,.gx-p .ph{width:40px;height:40px;border-radius:8px;object-fit:cover;background:#f3ecdf;flex:none}
.gx-p b{display:block;font-weight:600;line-height:1.25}
.gx-p small{display:block;color:var(--ash-muted);font-size:.78rem;line-height:1.25}
.gx-p em{font-style:normal;font-size:.72rem;color:#1d4f91;background:#e3eefc;border-radius:6px;padding:0 5px;margin-left:4px}
.gx-big{font-weight:700;font-size:1rem}
.gx-mut{color:var(--ash-faint)}
.gx-btn{border:1px solid var(--ash-line);background:#fff;border-radius:9px;padding:5px 11px;font:inherit;font-size:.82rem;cursor:pointer;color:var(--ash-ink);white-space:nowrap}
.gx-btn.pri{background:#1c160d;color:#fff;border-color:#1c160d}
.gx-btn:hover{border-color:var(--ash-gold)}
.gx-more{display:block;width:100%;margin-top:10px;padding:9px;border:1px dashed var(--ash-line);background:none;border-radius:10px;font:inherit;font-size:.86rem;cursor:pointer;color:var(--ash-muted)}
.gx-legend{display:flex;gap:6px 16px;flex-wrap:wrap;font-size:.8rem;color:var(--ash-muted);margin:0 0 10px}
.gx-legend b{color:var(--ash-ink)}
.gx-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.gx-step{background:#fff;border:1px solid var(--ash-line);border-radius:14px;padding:14px}
.gx-step i{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#1c160d;color:#fff;font-style:normal;font-weight:700;font-size:.82rem;margin-bottom:6px}
.gx-step b{display:block;margin-bottom:3px}
.gx-step span{font-size:.86rem;color:#4d4438}
.gx-drawer{position:fixed;inset:0;z-index:80;display:none}
.gx-drawer.on{display:block}
.gx-drawer .bg{position:absolute;inset:0;background:rgba(18,13,6,.42)}
.gx-drawer .pan{position:absolute;right:0;top:0;bottom:0;width:min(420px,100%);background:#fff;padding:18px;overflow:auto;box-shadow:-10px 0 40px rgba(0,0,0,.25);box-sizing:border-box}
.gx-drawer h3{margin:0 0 2px;font-size:1.05rem}
.gx-f{display:grid;gap:4px;margin:12px 0 0;font-size:.82rem;font-weight:600}
.gx-f input,.gx-f select,.gx-f textarea{font:inherit;font-size:.95rem;padding:9px 10px;border:1px solid var(--ash-line);border-radius:9px;background:#fff;width:100%;box-sizing:border-box}
.gx-calc{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#f6f1e7;font-size:.86rem}
.gx-calc div{display:flex;justify-content:space-between;gap:10px;padding:2px 0}
.gx-toast{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:#1c160d;color:#fff;padding:10px 16px;border-radius:999px;font-size:.88rem;z-index:90;display:none;max-width:90vw;text-align:center}
.gx-toast.on{display:block}
.gx-grp{font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;color:var(--ash-faint);margin:18px 0 8px}
.gx-chg{width:100%;border-collapse:collapse;font-size:.86rem;background:#fff;border:1px solid var(--ash-line);border-radius:14px;overflow:hidden}
.gx-chg td{padding:7px 10px;border-top:1px solid #f3ecdf;vertical-align:top}
.gx-chg tr:first-child td{border-top:0}
.gx-chg td:nth-child(2){color:var(--ash-faint);width:24px;text-align:center}
.gx-def{display:flex;gap:10px;padding:10px 0;border-top:1px solid #f0e9db}
.gx-def:first-of-type{border-top:0}
.gx-def .n{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:.78rem;font-weight:700;background:#fdecec;color:#8f1f1f}
.gx-def.m .n{background:#fdf0d5;color:#8a5a00}
.gx-def b{display:block;font-size:.92rem}
.gx-def span{display:block;font-size:.86rem;color:#4d4438}
.gx-def em{display:block;font-style:normal;font-size:.82rem;color:#1f5a2b;margin-top:2px}
.gx-inspi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.gx-inspi a{font-size:.8rem;color:#1d4f91;word-break:break-all}
.gx-avap{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}
.ash-glabel.mq{color:#e6c877}
@media (max-width:900px){
  .gx-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .gx-two,.gx-steps,.gx-inspi,.gx-avap{grid-template-columns:minmax(0,1fr)}
  .gx-two>*{min-width:0}
  .gx-row{flex-wrap:wrap;gap:6px 8px}
  .gx-row .who,.gx-row .gx-p{flex:1 1 100%!important}
  .gx-h1{font-size:22px}
  .gx-tbl thead{display:none}
  .gx-tbl,.gx-tbl tbody,.gx-tbl tr,.gx-tbl td{display:block;width:100%;box-sizing:border-box}
  .gx-tbl tr{padding:10px 12px;border-top:1px solid #f3ecdf;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 8px}
  .gx-tbl tr:first-child{border-top:0}
  .gx-tbl td{border:0;padding:0;text-align:left}
  .gx-tbl td:first-child{grid-column:1/-1}
  .gx-tbl td[data-l]::before{content:attr(data-l);display:block;font-size:.68rem;text-transform:uppercase;letter-spacing:.04em;color:var(--ash-faint)}
  .gx-tbl td.act{grid-column:1/-1;display:flex;gap:8px;align-items:center;justify-content:space-between}
  .gx-chg td{padding:6px 8px}
}
"""

JS = r"""
const D = JSON.parse(document.getElementById('gx-data').textContent);
const $ = (s, r) => (r || document).querySelector(s);
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TAG = { meme: 'Inchangé', groupe: 'Regroupé', bouge: 'Déplacé', neuf: 'Nouveau', mieux: 'Amélioré' };
const etat = (p) => p.dispo <= 0 ? 'ko' : (p.dispo <= p.seuil ? 'low' : 'ok');
const ETAT = { ko: 'Rupture', low: 'Stock bas', ok: 'OK' };
const atelier = (p) => p.dispo + (p.res || 0);
const img = (p) => p.img && D.img[p.img] ? `<img src="${D.img[p.img]}" alt="">` : '<span class="ph"></span>';
let cur = { sec: 'auj', sub: 'auj' }, F = { fam: 'Tout', et: 'tous', q: '', n: 30 }, fabVue = 'cmd';
const nb = { ko: 0, low: 0 };
function compte() { nb.ko = D.pieces.filter((p) => etat(p) === 'ko').length; nb.low = D.pieces.filter((p) => etat(p) === 'low').length; }
function toast(t) { const e = $('#gx-toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }

function menu() {
  compte();
  $('#gx-nav').innerHTML = D.menu.map((s) => `<a class="ash-item${s.id === cur.sec ? ' on' : ''}" data-sec="${s.id}">${D.ic[s.ic]}<span class="ash-txt">${esc(s.t)}</span>${s.badge ? `<span class="ash-badge">${s.badge}</span>` : ''}${s.badgeStock && nb.ko ? `<span class="ash-badge red">${nb.ko}</span>` : ''}</a>`).join('')
    + `<div class="ash-glabel mq">La maquette</div>`
    + [['chg', 'flag', 'Ce qui change'], ['def', 'alert', 'Défauts trouvés'], ['ins', 'chart', 'Inspiré des grands sites']].map(([id, ic, t]) => `<a class="ash-item${id === cur.sec ? ' on' : ''}" data-sec="${id}">${D.ic[ic]}<span class="ash-txt">${t}</span></a>`).join('');
  const s = D.menu.find((x) => x.id === cur.sec);
  $('#gx-subs').innerHTML = s && s.subs.length > 1 ? s.subs.map((x) => `<a class="ash-subtab${x.id === cur.sub ? ' on' : ''}" data-sub="${x.id}">${esc(x.t)}${s.id === 'stk' && x.id === 'reco' && (nb.ko + nb.low) ? `<span class="ash-badge">${nb.ko + nb.low}</span>` : ''}</a>`).join('') : '';
  $('#gx-subs').style.display = s && s.subs.length > 1 ? '' : 'none';
  $('#gx-crumb-g').textContent = s ? s.t : 'La maquette';
  const x = s ? s.subs.find((y) => y.id === cur.sub) : null;
  $('#gx-crumb-t').textContent = x ? x.t : ({ chg: 'Ce qui change', def: 'Défauts trouvés', ins: 'Inspiré des grands sites' }[cur.sec] || '');
  document.querySelectorAll('.ash-tab').forEach((t) => t.classList.toggle('on', t.dataset.sec === cur.sec));
}
function go(sec, sub) {
  const s = D.menu.find((x) => x.id === sec);
  cur = { sec, sub: sub || (s ? s.subs[0].id : '') };
  document.querySelector('.ash').classList.remove('open');
  menu(); rendu(); window.scrollTo(0, 0);
}
const bandeau = () => `<div class="gx-mq"><span><b>MAQUETTE</b> · rien n'est en ligne · tes vrais chiffres du 4 décembre</span><button data-go="chg">Ce qui change</button><button data-go="def">Défauts trouvés</button></div>`;
const entete = (x, extra) => `<h1 class="gx-h1">${esc(x.t)}<span class="gx-tag ${x.tag}">${TAG[x.tag]}</span></h1>${extra || ''}`;
const deListe = (x) => `<div class="gx-de-t">Ce que cet écran contient d'aujourd'hui</div><ul class="gx-de">${x.de.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`;

function vueGenerique(s, x) {
  let h = entete(x) + `<div class="gx-card"><p>${esc(x.d || '')}</p>${(x.plus || []).map((p) => `<div class="gx-plus">✚ ${esc(p)}</div>`).join('')}${deListe(x)}</div>`;
  if (x.groupe) h += `<div class="gx-card"><h3>Les écrans de ce groupe</h3>${x.de.map((d) => `<div class="gx-row"><div class="who"><b>${esc(d.split(' › ')[1])}</b><small>Écran d'aujourd'hui, inchangé</small></div><span class="gx-tag meme">Inchangé</span></div>`).join('')}</div>`;
  else if (x.tag === 'meme') h += `<p class="gx-sub">Cet écran existe déjà et garde tout ce qu'il fait. Il n'est pas redessiné dans la maquette.</p>`;
  return h;
}
function vueAuj(x) {
  const a = D.auj, urg = D.cmds.filter((c) => c.k === 'late' || c.k === 'today').slice(0, 7);
  const bas = D.pieces.filter((p) => etat(p) !== 'ok' && p.fam !== 'Matériel').sort((p, q) => (q.res || 0) - (p.res || 0) || q.v30 - p.v30).slice(0, 5);
  return entete(x, `<p class="gx-sub">Comme la page d'accueil d'Etsy ou de Shopify : d'abord ce qu'il faut faire aujourd'hui, dans l'ordre. Un clic sur une case ouvre la bonne liste.</p>`)
  + `<div class="gx-kpis">
    <button class="gx-kpi ${a.retard ? 'bad' : 'ok'}" data-go="cmd"><b>${a.retard}</b><span>en retard</span><small>date limite dépassée</small></button>
    <button class="gx-kpi warn" data-go="cmd:exp"><b>${a.aujourdhui}</b><span>à expédier aujourd'hui ou demain</span><small>sur ${a.actives} commandes en cours</small></button>
    <button class="gx-kpi ${a.aRegler ? 'bad' : 'ok'}" data-go="cmd"><b>${a.aRegler}</b><span>à régler avant de graver</span><small>police ou fichier manquant</small></button>
    <button class="gx-kpi ${nb.ko ? 'bad' : (nb.low ? 'warn' : 'ok')}" data-go="stk:reco"><b>${nb.ko + nb.low}</b><span>pièces à recommander</span><small>${nb.ko} en rupture · ${nb.low} en stock bas</small></button>
  </div>
  <div class="gx-two">
    <div class="gx-card"><h3>Les plus urgentes</h3>${urg.map(ligneCmd).join('')}<button class="gx-more" data-go="cmd">Voir les ${a.actives} commandes en cours</button></div>
    <div>
      <div class="gx-card"><h3>Stock à surveiller</h3>${bas.map((p) => `<div class="gx-row"><div class="gx-p" style="flex:1">${img(p)}<div style="min-width:0"><b>${esc(p.nom)}</b><small>${esc(p.v)}</small></div></div><span class="gx-pill ${etat(p)}">${p.dispo} dispo${p.res ? ` · ${p.res} réservé${p.res > 1 ? 's' : ''}` : ''}</span></div>`).join('')}<button class="gx-more" data-go="stk:reco">Tout ce qu'il faut recommander</button></div>
      <div class="gx-card"><h3>Tes agents</h3>
        <div class="gx-row"><div class="who"><b>Gestionnaire de stock</b><small>Dernier passage ce matin : aucune vente oubliée</small></div><span class="gx-pill ok">OK</span></div>
        <div class="gx-row"><div class="who"><b>Gardien du site</b><small>9 h 00 : un e-mail programmé refusé par Google, reparti à 9 h 34</small></div><span class="gx-pill low">À voir</span></div>
        <div class="gx-row"><div class="who"><b>Agent e-mail</b><small>En panne depuis le 28/11 : il ne prépare plus les réponses</small></div><span class="gx-pill ko">En panne</span></div>
      </div>
    </div>
  </div>` + `<div class="gx-card">${deListe(x)}<div class="gx-plus">✚ Les 4 cases du haut sont nouvelles : retard, à expédier, à régler avant de graver, stock. Le reste de la page d'aujourd'hui (ventes du jour, raccourcis, rapports des agents) reste en dessous.</div></div>`;
}
const STL = { a_preparer: 'À préparer', en_gravure: 'En fabrication' };
const KL = { late: 'En retard', today: 'Aujourd\'hui / demain', week: 'Cette semaine', later: 'Plus tard', none: '—' };
function ligneCmd(c) {
  return `<div class="gx-row"><div class="who"><b>#${esc(c.ref)} · ${esc(c.nom)}</b><small>${esc(c.prod.join(' + '))}${c.n > 3 ? ` + ${c.n - 3} autre(s)` : ''} · ${STL[c.st] || c.st} · ${esc(c.mode)}</small></div>${c.ar ? `<span class="gx-pill ko">⛔ ${c.ar} à régler</span>` : ''}${c.n > 1 ? `<span class="gx-pill week">📦 ${c.n} produits</span>` : ''}<span class="gx-pill ${c.k}">${KL[c.k]}</span></div>`;
}
function vueFab(x) {
  const notes = { cmd: 'Une ligne par commande, la plus urgente en haut (c\'est la « File de production » d\'aujourd\'hui).', prod: 'Les mêmes commandes, rangées par produit à fabriquer (c\'est l\'écran « Par produit » d\'aujourd\'hui, avec ses badges bleu et orange).', verres: 'Seulement les verres, comptés par modèle et par taille (c\'est l\'écran « Verres à graver » d\'aujourd\'hui).' };
  const l = fabVue === 'verres' ? D.cmds.filter((c) => /verre|flûte|carafe|tumbler/i.test(c.prod.join(' '))) : D.cmds;
  return entete(x, `<p class="gx-sub">Aujourd'hui il y a 3 écrans pour la même chose. Ici : une seule liste, et 3 façons de la regarder.</p>`)
  + `<div class="gx-chips">${[['cmd', 'Par commande'], ['prod', 'Par produit'], ['verres', 'Verres seulement']].map(([k, t]) => `<button class="gx-chip${fabVue === k ? ' on' : ''}" data-fab="${k}">${t}</button>`).join('')}</div>
  <p class="gx-sub" style="margin-bottom:10px">${notes[fabVue]}</p>
  <div class="gx-card">${l.slice(0, 14).map(ligneCmd).join('')}${l.length > 14 ? `<p class="gx-sub" style="margin:10px 0 0">… et ${l.length - 14} autres commandes.</p>` : ''}</div>
  <div class="gx-card">${deListe(x)}</div>`;
}
// ── Expédition rapide ───────────────────────────────────────────────────────────────────────────────
// Mêmes règles que src/lib/suiviColis.js (La Poste 13 caractères ou 2 lettres + 9 chiffres + 2 lettres ou 14 chiffres + 1 lettre ; Mondial Relay 8 chiffres).
const XS = {}; let expVue = 'pretes', expMail = 'now';
const net = (n) => String(n || '').replace(/[\s.-]+/g, '').toUpperCase();
function transp(n, c) {
  const x = net(n); if (!x) return null;
  if (/^[0-9][A-Z][0-9]{11}$/.test(x) || /^[A-Z]{2}[0-9]{9}[A-Z]{2}$/.test(x) || /^[0-9]{14}[A-Z]$/.test(x)) return { nom: 'La Poste', ok: !c.mr };
  if (/^[0-9]{8}$/.test(x) || (/^[0-9]{10,12}$/.test(x) && c.mr)) return { nom: 'Mondial Relay', ok: c.mr };
  return null;
}
function etatNum(c) {
  const v = net((XS[c.ref] || {}).n); if (!v) return { cls: '', txt: '' };
  const dbl = D.exp.find((y) => y.ref !== c.ref && net((XS[y.ref] || {}).n) === v);
  if (dbl) return { cls: 'bad', txt: `⚠ Même numéro que la commande #${dbl.ref}` };
  const t = transp(v, c);
  if (!t) return { cls: 'warn', txt: 'Numéro pas reconnu : vérifie-le (il partira avec le suivi « tous transporteurs »)' };
  if (!t.ok) return { cls: 'warn', txt: `${t.nom} reconnu, mais la commande est en ${c.mr ? 'point relais Mondial Relay' : (c.modeLib || 'livraison').toLowerCase()} : vérifie` };
  return { cls: 'ok', txt: `✓ ${t.nom} · lien de suivi prêt pour le client` };
}
const heureMail = () => expMail === 'now' ? 'tout de suite' : 'à ' + expMail;
function ligneExp(c) {
  const st = XS[c.ref] || {}, e = etatNum(c), fait = !!st.fait;
  const liv = c.mode === 'relais' ? `<b>${c.mr ? 'Mondial Relay' : 'Point relais'}</b>${esc(c.relais || '')}${c.relaisNum ? `<div class="num">n° ${esc(c.relaisNum)} <button data-copie="${esc(c.relaisNum)}">copier</button></div>` : ''}`
    : `<b>${esc(c.modeLib || 'Domicile')}</b>${esc(c.cp)} ${esc(c.ville)}${c.pays && c.pays !== 'FR' ? ' · ' + esc(c.pays) : ''}`;
  return `<div class="gx-x${fait ? ' fait' : ''}" data-ref="${esc(c.ref)}">
    ${c.img && D.img[c.img] ? `<img src="${D.img[c.img]}" alt="">` : '<span class="ph"></span>'}
    <div class="who"><b>#${esc(c.ref)} · ${esc(c.nom)}</b><small>${esc(c.prod.join(' + '))}${c.n > 2 ? ` + ${c.n - 2}` : ''}</small>
      <div style="margin-top:4px;display:flex;gap:5px;flex-wrap:wrap">${c.prete ? '<span class="gx-pill ok">✓ Gravée, prête</span>' : '<span class="gx-pill low">Pas encore gravée</span>'}<span class="gx-pill ${c.k}">${KL[c.k]}</span></div></div>
    <div class="liv">${liv}</div>
    <div class="suivi"><div class="l"><input data-num="${esc(c.ref)}" value="${esc(st.n || '')}" placeholder="N° de suivi" autocomplete="off" inputmode="text" class="${fait ? 'ok' : e.cls}"${fait ? ' readonly' : ''}><button class="scan" data-scan="${esc(c.ref)}" title="Scanner le code-barres de l'étiquette">▥</button></div><small class="${fait ? 'ok' : e.cls}" data-msg="${esc(c.ref)}">${fait ? `✓ Expédiée · mail « colis parti » ${esc(st.quand)}` : e.txt}</small></div>
    <div class="val">${fait ? `<button class="gx-btn" data-annul="${esc(c.ref)}">Annuler</button>` : `<button class="gx-btn pri" data-valx="${esc(c.ref)}">Valider</button>`}</div>
  </div>`;
}
function listeExp() { return expVue === 'pretes' ? D.exp.filter((c) => c.prete) : D.exp; }
function barreExp() {
  const prets = listeExp().filter((c) => !(XS[c.ref] || {}).fait && net((XS[c.ref] || {}).n) && etatNum(c).cls !== 'bad').length;
  const faits = D.exp.filter((c) => (XS[c.ref] || {}).fait).length;
  return `<div><b>${prets}</b> numéro${prets > 1 ? 's' : ''} prêt${prets > 1 ? 's' : ''} à valider${faits ? ` · <b>${faits}</b> déjà validée${faits > 1 ? 's' : ''}` : ''}</div>
    <label style="display:flex;gap:6px;align-items:center;font-size:.84rem">Mail au client <select id="gx-xmail">${[['now', 'tout de suite'], ['18:00', 'à 18 h 00'], ['19:00', 'à 19 h 00'], ['20:00', 'à 20 h 00']].map(([v, t]) => `<option value="${v}"${expMail === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <button class="gx-btn" id="gx-xtout"${prets ? '' : ' disabled'}>Tout valider (${prets})</button>`;
}
function vueExp(x) {
  const n1 = D.exp.filter((c) => c.prete).length, n2 = D.exp.length, l = listeExp();
  return entete(x, `<p class="gx-sub">Une seule page pour faire partir les colis : tu tapes (ou scannes) le numéro de suivi à côté de chaque commande, tu valides, et le client reçoit le mail « colis parti » avec son lien de suivi. Plus besoin d'ouvrir les commandes une par une.</p>`)
  + `<div class="gx-chips"><button class="gx-chip${expVue === 'pretes' ? ' on' : ''}" data-xv="pretes">Gravées, prêtes à partir<i>${n1}</i></button><button class="gx-chip${expVue === 'toutes' ? ' on' : ''}" data-xv="toutes">Toutes pas encore expédiées<i>${n2}</i></button></div>
  <div class="gx-card"><div class="gx-xhead"><span></span><span>Commande</span><span>Livraison</span><span>N° de suivi</span><span></span></div>${l.map(ligneExp).join('') || '<p class="gx-sub">Aucune commande.</p>'}</div>
  <div class="gx-xbar" id="gx-xbar">${barreExp()}</div>
  <div class="gx-card"><h3>Ce qui se passe quand tu valides</h3>
    <div class="gx-plus">✚ La commande passe en « Expédiée », avec le numéro de suivi rangé dedans (comme le bouton « Expédier… » de la fiche aujourd'hui).</div>
    <div class="gx-plus">✚ Le client reçoit le mail « colis parti » d'aujourd'hui, avec le bon lien : Mondial Relay, La Poste, ou le suivi tous transporteurs.</div>
    <div class="gx-plus">✚ « Annuler » pendant 1 minute : le mail attend cette minute avant de partir (comme « Annuler l'envoi » de Gmail).</div>
    <div class="gx-plus">✚ Le transporteur est reconnu tout seul ; une case orange si le numéro ne colle pas avec le mode de livraison, rouge si le même numéro est tapé deux fois.</div>
    <div class="gx-plus">✚ ▥ = scanner le code-barres de l'étiquette avec l'appareil photo du téléphone (ou une douchette USB sur l'ordinateur) : la case se remplit et passe à la commande suivante.</div>
    <div class="gx-plus">✚ Plusieurs colis pour une commande : tape les numéros séparés par une virgule, comme aujourd'hui.</div>
    ${deListe(x)}<p class="gx-sub" style="margin:10px 0 0">Inspiré de Shopify (« expédier en lot »), Etsy (« marquer comme expédiées » plusieurs commandes) et ShipStation (scanner pour expédier). Dans la maquette, rien ne part : les boutons montrent seulement ce qui se passerait.</p></div>`;
}
function majLigneExp(ref) {
  const c = D.exp.find((y) => y.ref === ref); if (!c) return;
  const e = etatNum(c), inp = document.querySelector(`[data-num="${ref}"]`), m = document.querySelector(`[data-msg="${ref}"]`);
  if (inp) inp.className = e.cls; if (m) { m.className = e.cls; m.textContent = e.txt; }
}
function valider(ref, silencieux) {
  const c = D.exp.find((y) => y.ref === ref), st = XS[ref] || {};
  if (!net(st.n)) { if (!silencieux) toast('Tape d\'abord le numéro de suivi de #' + ref); return false; }
  if (etatNum(c).cls === 'bad') { if (!silencieux) toast('Ce numéro est déjà tapé sur une autre commande'); return false; }
  const d = new Date();
  st.fait = true; st.quand = expMail === 'now' ? 'part dans 1 min (annulable)' : heureMail(); XS[ref] = st;
  return true;
}
function filtrees() {
  const q = F.q.trim().toLowerCase();
  return D.pieces.filter((p) => (F.fam === 'Tout' || p.fam === F.fam) && (F.et === 'tous' || etat(p) === F.et) && (!q || (p.nom + ' ' + p.v).toLowerCase().includes(q)))
    .sort((a, b) => ({ ko: 0, low: 1, ok: 2 }[etat(a)] - { ko: 0, low: 1, ok: 2 }[etat(b)]) || (b.res || 0) - (a.res || 0) || b.v30 - a.v30);
}
function ligneStock(p) {
  const e = etat(p), partage = p.lies > 1 ? `<em>sert à ${p.lies} produits</em>` : (p.nv > 1 ? `<em>${p.nv} options, 1 stock</em>` : '');
  return `<tr><td><div class="gx-p">${img(p)}<div style="min-width:0"><b>${esc(p.nom)}${partage}</b><small>${esc(p.v)}</small></div></div></td>
    <td data-l="Dans l'atelier" class="gx-big">${atelier(p)}</td>
    <td data-l="Réservé">${p.res == null ? '<span class="gx-mut">—</span>' : (p.res || '<span class="gx-mut">0</span>')}</td>
    <td data-l="Disponible"><b>${p.dispo}</b></td>
    <td data-l="${p.fam === 'Matériel' ? 'Utilisé' : 'Vendu 30 j'}">${p.v30 || '<span class="gx-mut">0</span>'}</td>
    <td class="act"><span class="gx-pill ${e}">${ETAT[e]}</span> <button class="gx-btn" data-corr="${esc(p.id)}">Corriger</button></td></tr>`;
}
function vueStockTout(x) {
  const fams = ['Tout', 'Bijoux', 'Verres', 'Cristal', 'Papeterie', 'Bois & cadeaux', 'Matériel'];
  const l = filtrees(), res = D.pieces.reduce((t, p) => t + (p.res || 0), 0);
  return entete(x, `<p class="gx-sub">Un seul endroit pour tous les chiffres de stock : ce que tu vends et ce que tu consommes (cartons, boîtes…). C'est le modèle de Shopify : une ligne par pièce, et le même chiffre partout dans Gestion.</p>`)
  + `<div class="gx-kpis">
    <button class="gx-kpi${F.et === 'tous' ? ' on' : ''}" data-et="tous"><b>${D.pieces.length}</b><span>pièces suivies</span><small>produits + matériel</small></button>
    <button class="gx-kpi bad${F.et === 'ko' ? ' on' : ''}" data-et="ko"><b>${nb.ko}</b><span>en rupture</span><small>0 disponible</small></button>
    <button class="gx-kpi warn${F.et === 'low' ? ' on' : ''}" data-et="low"><b>${nb.low}</b><span>en stock bas</span><small>au seuil ou en dessous</small></button>
    <div class="gx-kpi" style="cursor:default"><b>${res}</b><span>réservées</span><small>payées, pas encore parties</small></div>
  </div>
  <div class="gx-legend"><span><b>Dans l'atelier</b> = ce que tu peux compter sur l'étagère</span><span><b>Réservé</b> = déjà payé par un client, pas encore expédié</span><span><b>Disponible</b> = ce que le site peut encore vendre</span></div>
  <div class="gx-chips">${fams.map((f) => `<button class="gx-chip${F.fam === f ? ' on' : ''}" data-fam="${f}">${f}<i>${f === 'Tout' ? D.pieces.length : D.pieces.filter((p) => p.fam === f).length}</i></button>`).join('')}<input class="gx-find" id="gx-q" placeholder="Chercher une pièce, une couleur…" value="${esc(F.q)}"></div>
  <table class="gx-tbl"><thead><tr><th>Pièce</th><th>Dans l'atelier</th><th>Réservé</th><th>Disponible</th><th>Vendu 30 j</th><th>État</th></tr></thead><tbody id="gx-tb">${l.slice(0, F.n).map(ligneStock).join('') || '<tr><td colspan="6">Aucune pièce.</td></tr>'}</tbody></table>
  ${l.length > F.n ? `<button class="gx-more" id="gx-plus">Afficher les ${l.length - F.n} pièces suivantes</button>` : ''}
  <div class="gx-card" style="margin-top:14px">${deListe(x)}<div class="gx-plus">✚ Aujourd'hui un stock se corrige à 5 endroits (Produits & stock, À recommander, Stock à recompter, Inventaire & compta, Matériel). Ici : un seul bouton « Corriger », avec un motif, et tout le reste de Gestion lit ce chiffre.</div></div>`;
}
function vueStockReco(x) {
  const l = D.pieces.filter((p) => etat(p) !== 'ok').sort((a, b) => (b.res || 0) - (a.res || 0) || b.v30 - a.v30 || a.dispo - b.dispo);
  const prod = l.filter((p) => p.fam !== 'Matériel'), mat = l.filter((p) => p.fam === 'Matériel');
  const sugg = (p) => Math.max(p.v30 + (p.res || 0) - atelier(p), 0);
  const carte = (p) => `<div class="gx-row"><div class="gx-p" style="flex:1">${img(p)}<div style="min-width:0"><b>${esc(p.nom)}</b><small>${esc(p.v)} · ${atelier(p)} dans l'atelier${p.res ? `, dont ${p.res} réservé${p.res > 1 ? 's' : ''}` : ''} · ${p.v30} ${p.fam === 'Matériel' ? 'utilisé(s)' : 'vendu(s) en 30 j'}</small></div></div><span class="gx-pill ${etat(p)}">${ETAT[etat(p)]}</span>${sugg(p) > 0 ? `<span class="gx-pill week" title="ventes des 30 derniers jours + réservé − atelier">pour tenir 30 j : ${sugg(p)}</span>` : ''}</div>`;
  return entete(x, `<p class="gx-sub">Tout ce qui est en rupture ou en stock bas, le plus pressé en haut : d'abord ce qui est déjà réservé par un client, puis ce qui se vend le plus.</p>`)
  + `<div class="gx-card"><h3>Produits à recommander (${prod.length})</h3>${prod.map(carte).join('') || '<p>Rien à recommander.</p>'}</div>
  <div class="gx-card"><h3>Matériel à racheter (${mat.length})</h3>${mat.map(carte).join('') || '<p>Rien à racheter : tout est au-dessus du seuil.</p>'}</div>
  <div class="gx-card"><button class="gx-btn pri" data-toast="Liste copiée (dans la maquette, rien n'est copié)">Copier la liste pour le fournisseur</button>${deListe(x)}<div class="gx-plus">✚ Le matériel à racheter arrive dans la même liste. « Pour tenir 30 j » est une suggestion calculée : ventes des 30 derniers jours + réservé − ce qu'il y a dans l'atelier. Le classement des meilleures ventes de l'écran d'aujourd'hui reste en dessous.</div></div>`;
}
function vueStockRecep(x) {
  return entete(x, `<p class="gx-sub">Quand une commande fournisseur arrive. C'est l'écran « Achats & factures » d'aujourd'hui, avec un nom qui dit ce qu'on y fait.</p>`)
  + `<div class="gx-steps"><div class="gx-step"><i>1</i><b>Tu déposes la facture</b><span>PDF, photo ou texte collé. Elle est aussi rangée dans le classeur des factures (Finances › Comptabilité).</span></div><div class="gx-step"><i>2</i><b>L'agent lit les lignes</b><span>Il propose « quel produit, combien ». Tu corriges si besoin.</span></div><div class="gx-step"><i>3</i><b>Tu valides : le stock monte</b><span>Chaque ligne s'ajoute au bon stock et s'écrit dans « Mouvements » avec le motif « Reçu du fournisseur ».</span></div></div>
  <div class="gx-card" style="margin-top:12px"><h3>Reçu sans facture ?</h3><p>Ouvre « Tout le stock », clique « Corriger » sur la pièce et choisis le motif « Reçu du fournisseur ».</p><button class="gx-btn" data-go="stk:tout">Aller à « Tout le stock »</button>${deListe(x)}</div>`;
}
function vueStockInv(x) {
  return entete(x, `<p class="gx-sub">Compter ce qu'il y a vraiment sur l'étagère et écrire le bon chiffre. C'est l'écran « Stock à recompter » d'aujourd'hui.</p>`)
  + `<table class="gx-tbl"><thead><tr><th>Pièce (les plus vendues d'abord)</th><th>Vendu depuis le début</th><th>Stock écrit</th><th>Compté</th></tr></thead><tbody>${D.recompt.map((l) => `<tr><td><b>${esc(l.nom)}</b></td><td data-l="Vendu">${l.vendus}</td><td data-l="Stock écrit">${l.stock == null ? '—' : l.stock}</td><td class="act"><input style="width:74px;padding:6px 8px;border:1px solid var(--ash-line);border-radius:8px;font:inherit" inputmode="numeric" placeholder="${l.stock == null ? '' : l.stock}"> <button class="gx-btn" data-toast="Dans la vraie page : le chiffre est enregistré avec le motif « Inventaire »">Valider</button></td></tr>`).join('')}</tbody></table>
  <div class="gx-card" style="margin-top:12px">${deListe(x)}<div class="gx-plus">✚ Chaque chiffre validé s'écrit dans « Mouvements » avec le motif « Inventaire », pour savoir quand une pièce a été comptée pour la dernière fois.</div></div>`;
}
function vueStockMouv(x) {
  return entete(x, `<p class="gx-sub">Tout ce qui a fait bouger un stock, du plus récent au plus ancien : vente, réception, raté, remise en stock, correction. Comme l'« historique des ajustements » de Shopify. Ce sont tes vraies lignes.</p>`)
  + `<table class="gx-tbl"><thead><tr><th>Quoi</th><th>Quand</th><th>Stock</th><th>Motif</th><th>Par</th></tr></thead><tbody>${D.mouv.map((m) => `<tr><td><b>${esc(m.l)}</b></td><td data-l="Quand">${esc(m.q)}</td><td data-l="Stock">${esc(m.d)}</td><td data-l="Motif">${esc(m.src)}</td><td data-l="Par">${esc(m.par)}</td></tr>`).join('')}</tbody></table>
  <div class="gx-card" style="margin-top:12px">${deListe(x)}<div class="gx-plus">✚ Ces lignes existent déjà, mais mélangées au reste dans le Journal d'activité (Réglages). Ici elles sont seules, et on pourra les filtrer par pièce.</div></div>`;
}
function vueChg() {
  const lignes = [];
  for (const s of D.menu) for (const x of s.subs) for (const d of x.de) lignes.push([d, s.t + (s.subs.length > 1 ? ' › ' + x.t : ''), x.tag]);
  const parAvant = {};
  for (const l of lignes) { const g = l[0].split(' › ')[0]; (parAvant[g] = parAvant[g] || []).push(l); }
  return `<h1 class="gx-h1">Ce qui change</h1><p class="gx-sub">Les 12 rubriques du menu restent (c'est déjà le rangement des grands sites). Le désordre est à l'intérieur : des écrans en double ou éparpillés. Rien n'est supprimé, chaque écran d'aujourd'hui a sa place.</p>
  <div class="gx-avap"><div class="gx-kpi" style="cursor:default"><b>${D.nAvant} → ${D.nApres}</b><span>écrans dans le menu</span><small>aucun supprimé : regroupés</small></div><div class="gx-kpi" style="cursor:default"><b>5 → 1</b><span>endroit pour corriger un stock</span><small>avec un motif à chaque fois</small></div><div class="gx-kpi" style="cursor:default"><b>10 → 6</b><span>écrans dans Commandes</span><small>À fabriquer · Atelier · Expédition…</small></div></div>
  ${Object.entries(parAvant).map(([g, ls]) => `<div class="gx-grp">${esc(g)} (aujourd'hui)</div><table class="gx-chg"><tbody>${ls.map((l) => `<tr><td>${esc(l[0].split(' › ').slice(1).join(' › '))}</td><td>→</td><td><b>${esc(l[1])}</b><span class="gx-tag ${l[2]}">${TAG[l[2]]}</span></td></tr>`).join('')}</tbody></table>`).join('')}
  <div class="gx-card" style="margin-top:14px"><h3>Sur le téléphone</h3><p>La barre du bas garde Aujourd'hui, Commandes, Messages, et « Produits » devient « Stock » (c'est ce qu'on ouvre le plus dans l'atelier). Le reste est derrière « Plus », comme aujourd'hui.</p></div>`;
}
function vueDef() {
  const bloc = (t, l) => `<div class="gx-card"><h3>${t} (${l.length})</h3>${l.map((d, i) => `<div class="gx-def${d.g === 'm' ? ' m' : ''}"><span class="n">${i + 1}</span><div><b>${esc(d.t)}</b><span>${esc(d.d)}</span>${d.s ? `<em>→ ${esc(d.s)}</em>` : ''}</div></div>`).join('')}</div>`;
  return `<h1 class="gx-h1">Défauts trouvés</h1><p class="gx-sub">Ce que j'ai relevé en regardant tout, le 4 décembre. Rouge = à corriger, orange = à surveiller. Je n'ai rien touché.</p>` + bloc('Dans Gestion', D.defauts.admin) + bloc('Sur le site', D.defauts.site);
}
function vueIns() {
  return `<h1 class="gx-h1">Inspiré des grands sites</h1><p class="gx-sub">Ce que j'ai regardé, et ce que j'en ai gardé pour ton atelier.</p><div class="gx-inspi">${D.inspi.map(([n, d, u]) => `<div class="gx-card"><h3>${esc(n)}</h3><p>${esc(d)}</p><a href="${u}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, '').slice(0, 60))}</a></div>`).join('')}</div>`;
}
function rendu() {
  compte();
  const s = D.menu.find((x) => x.id === cur.sec), x = s ? s.subs.find((y) => y.id === cur.sub) : null;
  let h = '';
  if (cur.sec === 'chg') h = vueChg(); else if (cur.sec === 'def') h = vueDef(); else if (cur.sec === 'ins') h = vueIns();
  else if (x.vue === 'exp') h = vueExp(x); else if (x.vue === 'auj') h = vueAuj(x); else if (x.vue === 'fab') h = vueFab(x);
  else if (x.vue === 'stk-tout') h = vueStockTout(x); else if (x.vue === 'stk-reco') h = vueStockReco(x); else if (x.vue === 'stk-recep') h = vueStockRecep(x);
  else if (x.vue === 'stk-inv') h = vueStockInv(x); else if (x.vue === 'stk-mouv') h = vueStockMouv(x); else h = vueGenerique(s, x);
  $('#gx-c').innerHTML = bandeau() + h;
}
let corr = null;
function ouvrirCorr(id) {
  corr = D.pieces.find((p) => p.id === id); if (!corr) return;
  $('#gx-dn').textContent = corr.nom; $('#gx-dv').textContent = corr.v || '';
  $('#gx-di').value = atelier(corr); $('#gx-dm').value = 'Recomptage'; $('#gx-dt').value = '';
  calc(); $('#gx-drawer').classList.add('on'); $('#gx-di').focus();
}
function calc() {
  const n = Math.max(0, parseInt($('#gx-di').value, 10) || 0), r = corr.res || 0;
  $('#gx-dc').innerHTML = `<div><span>Compté dans l'atelier</span><b>${n}</b></div><div><span>− réservé pour des commandes payées</span><b>${r}</b></div><div><span>= disponible à la vente sur le site</span><b>${Math.max(0, n - r)}</b></div>`;
}
function enregistrer() {
  const n = Math.max(0, parseInt($('#gx-di').value, 10) || 0), av = corr.dispo, ap = Math.max(0, n - (corr.res || 0));
  corr.dispo = ap;
  const d = new Date(), q = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  D.mouv.unshift({ q, l: corr.nom + (corr.v ? ' · ' + corr.v : ''), d: av + ' → ' + ap, src: $('#gx-dm').value + ($('#gx-dt').value ? ' — ' + $('#gx-dt').value : ''), par: 'toi (maquette)' });
  $('#gx-drawer').classList.remove('on'); menu(); rendu(); toast('Stock corrigé : ' + av + ' → ' + ap + ' disponible · écrit dans « Mouvements »');
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-xv],[data-copie],[data-scan],[data-valx],[data-annul],#gx-xtout,[data-sec],[data-sub],[data-go],[data-fam],[data-et],[data-corr],[data-fab],[data-toast],[data-plus],#gx-plus,#gx-burger,#gx-scrim,#gx-dx,#gx-dok,#gx-dbg');
  if (!t) return;
  if (t.dataset.xv) { expVue = t.dataset.xv; return rendu(); }
  if (t.dataset.copie) { try { navigator.clipboard.writeText(t.dataset.copie).catch(() => {}); } catch {} return toast('N° de point relais ' + t.dataset.copie + ' copié : colle-le dans Boxtal'); }
  if (t.dataset.scan) return toast('Sur le téléphone, l\'appareil photo s\'ouvre : vise le code-barres de l\'étiquette, la case se remplit toute seule.');
  if (t.dataset.valx) { if (valider(t.dataset.valx)) { rendu(); toast('#' + t.dataset.valx + ' expédiée · mail « colis parti » ' + (expMail === 'now' ? 'dans 1 min (Annuler possible)' : heureMail()) + ' — maquette : rien ne part'); } return; }
  if (t.dataset.annul) { const st = XS[t.dataset.annul]; if (st) st.fait = false; rendu(); return toast('Annulé : la commande #' + t.dataset.annul + ' reste « à expédier », aucun mail ne part'); }
  if (t.id === 'gx-xtout') { let k = 0; listeExp().forEach((c) => { if (!(XS[c.ref] || {}).fait && valider(c.ref, true)) k++; }); rendu(); return toast(k + ' commande' + (k > 1 ? 's expédiées' : ' expédiée') + ' · ' + k + ' mail' + (k > 1 ? 's' : '') + ' « colis parti » ' + (expMail === 'now' ? 'dans 1 min (Annuler possible)' : heureMail()) + ' — maquette : rien ne part'); }
  if (t.dataset.sec) return go(t.dataset.sec);
  if (t.dataset.sub) return go(cur.sec, t.dataset.sub);
  if (t.dataset.go) { const [a, b] = t.dataset.go.split(':'); return go(a, b); }
  if (t.dataset.fam) { F.fam = t.dataset.fam; F.n = 30; return rendu(); }
  if (t.dataset.et) { F.et = t.dataset.et; F.n = 30; return rendu(); }
  if (t.dataset.fab) { fabVue = t.dataset.fab; return rendu(); }
  if (t.dataset.corr) return ouvrirCorr(t.dataset.corr);
  if (t.dataset.toast) return toast(t.dataset.toast);
  if (t.id === 'gx-plus') { F.n += 40; return rendu(); }
  if (t.id === "gx-burger" || t.dataset.plus) return document.querySelector('.ash').classList.add('open');
  if (t.id === 'gx-scrim') return document.querySelector('.ash').classList.remove('open');
  if (t.id === 'gx-dx' || t.id === 'gx-dbg') return $('#gx-drawer').classList.remove('on');
  if (t.id === 'gx-dok') return enregistrer();
});
document.addEventListener('change', (e) => { if (e.target.id === 'gx-xmail') { expMail = e.target.value; $('#gx-xbar').innerHTML = barreExp(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.num) { const ins = [...document.querySelectorAll('[data-num]:not([readonly])')]; const i = ins.indexOf(e.target); if (ins[i + 1]) ins[i + 1].focus(); } });
document.addEventListener('input', (e) => {
  if (e.target.id === 'gx-q') { F.q = e.target.value; F.n = 30; const l = filtrees(); $('#gx-tb').innerHTML = l.slice(0, F.n).map(ligneStock).join('') || '<tr><td colspan="6">Aucune pièce.</td></tr>'; }
  if (e.target.id === 'gx-di') calc();
  if (e.target.dataset && e.target.dataset.num) { const r = e.target.dataset.num; XS[r] = Object.assign(XS[r] || {}, { n: e.target.value }); D.exp.forEach((c) => majLigneExp(c.ref)); $('#gx-xbar').innerHTML = barreExp(); }
});
menu(); rendu();
"""

DATA_JSON = json.dumps(DATA, ensure_ascii=False).replace("</", "<\\/")
page = f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Gestion rangée</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;1,400&family=Inter:wght@400;600;700&display=swap">
<style>{css_site(css_dir)}</style>
<style>{CSS}</style>
</head><body>
<main style="display:contents">
<div class="ash">
  <aside class="ash-side">
    <div class="ash-brand"><img class="ash-logo" src="{logo_uri()}" alt="Niv Création"><div class="ash-brand-txt"><div class="ash-brand-t">Gestion</div><div class="ash-brand-s">nivcreation.fr</div></div></div>
    <div class="ash-glabel">Boutique</div>
    <nav class="ash-nav" id="gx-nav"></nav>
  </aside>
  <button type="button" class="ash-scrim" id="gx-scrim" aria-label="Fermer le menu"></button>
  <div class="ash-main">
    <header class="ash-top">
      <button type="button" class="ash-burger" id="gx-burger" aria-label="Menu">{I('menu')}</button>
      <div class="ash-crumb"><span class="ash-crumb-g" id="gx-crumb-g"></span><span class="ash-crumb-sep">›</span><span class="ash-crumb-t" id="gx-crumb-t"></span></div>
      <button type="button" class="ash-search ash-search-btn"><span>{I('search')} Rechercher une commande, une cliente, un produit…</span><kbd>Ctrl K</kbd></button>
    </header>
    <nav class="ash-subs" id="gx-subs"></nav>
    <main class="ash-content" id="gx-c"></main>
    <nav class="ash-tabs"><a class="ash-tab" data-sec="auj">{I('sun')}<span>Aujourd'hui</span></a><a class="ash-tab" data-sec="cmd">{I('orders')}<span>Commandes</span><b>{A['actives']}</b></a><a class="ash-tab" data-sec="msg">{I('mail')}<span>Messages</span></a><a class="ash-tab" data-sec="stk">{I('box')}<span>Stock</span></a><a class="ash-tab" data-plus="1">{I('menu')}<span>Plus</span></a></nav>
  </div>
</div>
<div class="gx-drawer" id="gx-drawer"><div class="bg" id="gx-dbg"></div><div class="pan">
  <button class="gx-btn" id="gx-dx" style="float:right">Fermer</button>
  <h3 id="gx-dn"></h3><div class="gx-mut" id="gx-dv" style="font-size:.86rem"></div>
  <label class="gx-f">Combien tu en comptes dans l'atelier ?<input id="gx-di" inputmode="numeric"></label>
  <div class="gx-calc" id="gx-dc"></div>
  <label class="gx-f">Pourquoi ce changement ?<select id="gx-dm"><option>Recomptage</option><option>Reçu du fournisseur</option><option>Cassé ou raté</option><option>Retour d'un client</option><option>Autre</option></select></label>
  <label class="gx-f">Une note (facultatif)<input id="gx-dt" placeholder="ex. colis Nihao du 4 décembre"></label>
  <p class="gx-mut" style="font-size:.82rem;margin:12px 0">Tu écris ce que tu vois sur l'étagère. Le site calcule tout seul ce qu'il peut encore vendre, sans toucher aux pièces déjà réservées.</p>
  <button class="gx-btn pri" id="gx-dok" style="width:100%;padding:11px">Enregistrer</button>
</div></div>
<div class="gx-toast" id="gx-toast"></div>
</main>
<script type="application/json" id="gx-data">{DATA_JSON}</script>
<script>{JS}</script>
</body></html>"""
open(out, "w", encoding="utf-8").write(page)
print(f"{out} : {len(page) // 1024} Ko · {len(pieces)} pièces · {len(IMG)} photos · menu {n_avant} → {n_apres}")
