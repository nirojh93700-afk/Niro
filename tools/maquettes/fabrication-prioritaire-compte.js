// Compte à rebours de la maquette « Fabrication prioritaire » (heure de Paris) — règle : voir jourDepot.
(function(){
  var FERIES = ["2026-12-25","2027-01-01","2027-03-29","2027-05-01","2027-05-08","2027-05-06","2027-05-17","2027-07-14","2027-08-15","2027-11-01","2027-11-11","2027-12-25"];
  function ouvre(d){ var j=d.getDay(); var k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); return j!==0 && j!==6 && FERIES.indexOf(k)<0; }
  function limite(depart){ var d=new Date(depart.getTime()), reste=48*3600e3;
    while(reste>0){ if(!ouvre(d)){ d.setHours(24,0,0,0); continue; } var fin=new Date(d); fin.setHours(24,0,0,0); var dispo=fin-d; if(dispo>=reste){ d=new Date(d.getTime()+reste); reste=0; } else { reste-=dispo; d=fin; } }
    return d; }
  // Règle validée par le gérant le 02/12/2026 (« écris bien les règles », pour qu'on ne dise pas qu'on triche) :
  // 48 h ouvrées comptées à partir de la validation de la commande (sans sam./dim./fériés ; le week-end, départ lundi 0 h).
  // Si ces 48 h se terminent après 18 h, le dépôt a lieu le jour ouvré suivant (= « heure limite de commande : 18 h », texte client).
  // Exception du gérant : commande du vendredi (jusqu'à minuit) → déposée le jour ouvré suivant (lundi). Du samedi 0 h au
  // dimanche 18 h, c'est l'option « Prioritaire week-end » (17,90 €, déposée le lundi) qui est proposée (02/12/2026).
  // Renvoie le JOUR du dépôt (0 h). Gestion : ce jour-là avant 18 h (La Poste) ou 19 h (Mondial Relay).
  function jourDepot(depart){ var d;
    if(depart.getDay()===5 && ouvre(depart)){ d=new Date(depart.getTime()); do{ d.setDate(d.getDate()+1); }while(!ouvre(d)); }
    else { d=limite(depart); var apres=d.getHours()>18 || (d.getHours()===18 && (d.getMinutes()>0 || d.getSeconds()>0));
      if(!ouvre(d) || apres){ do{ d.setDate(d.getDate()+1); }while(!ouvre(d)); } }
    d.setHours(0,0,0,0); return d; }
  var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
  function txt(d){ return JOURS[d.getDay()]+" "+d.getDate()+" "+MOIS[d.getMonth()]+" à "+String(d.getHours()).padStart(2,"0")+" h "+String(d.getMinutes()).padStart(2,"0"); }
  function court(d){ return JOURS[d.getDay()].slice(0,3)+". "+d.getDate()+" "+MOIS[d.getMonth()]+" "+String(d.getHours()).padStart(2,"0")+" h "+String(d.getMinutes()).padStart(2,"0"); }
  function rebours(ms){ var h=Math.floor(ms/3600e3), m=Math.floor(ms%3600e3/60e3), s=Math.floor(ms%60e3/1e3); return h+" h "+String(m).padStart(2,"0")+" min "+String(s).padStart(2,"0")+" s"; }
  // Gestion (02/12/2026, gérant : « La Poste ferme à 18 h et Mondial Relay à 19 h ») : la cliente a jusqu'à minuit le jour prévu,
  // mais le compte à rebours de Gestion s'arrête à la fermeture du transporteur choisi. Moins de 3 h : « dernier dépôt possible ».
  function reboursGestion(ms){ if(ms<=0) return "⚠ EN RETARD — rembourser les 9,90 €"; return (ms<3*3600e3?"⚠ dernier dépôt possible · ":"")+"reste "+rebours(ms); }
  function fermeture(jour,h){ var x=new Date(jour.getTime()); x.setHours(h,0,0,0); return x; }
  function jourTxt(d){ return JOURS[d.getDay()]+" "+d.getDate()+" "+MOIS[d.getMonth()]; }
  function hTxt(d){ return jourTxt(d)+" à "+d.getHours()+" h"; }
  var ouverture = new Date();
  var exemple = new Date(ouverture.getTime() - 20*3600e3); // commande d'exemple passée il y a 20 h (Gestion, mail)
  function maj(){ var now=new Date(), J1=jourDepot(now), J2=jourDepot(exemple);
    var MR=fermeture(J2,19), LP=fermeture(J2,18), FIN=fermeture(J2,23); FIN.setMinutes(59,59);
    var set=function(id,v){ var e=document.getElementById(id); if(e) e.textContent=v; };
    var all=function(c,v){ document.querySelectorAll("."+c).forEach(function(e){ e.textContent=v; }); };
    set("mq-date", jourTxt(J1));
    all("mq-dmr", hTxt(MR)); all("mq-cdmr", reboursGestion(MR-now));
    all("mq-dlp", hTxt(LP)); all("mq-cdlp", reboursGestion(LP-now));
    // Week-end affiché : celui en cours (samedi, ou dimanche avant 18 h), sinon le prochain samedi à midi.
    var base=new Date(now); if(!(base.getDay()===6 || (base.getDay()===0 && base.getHours()<18))){ do{ base.setDate(base.getDate()+1); }while(base.getDay()!==6); base.setHours(12,0,0,0); }
    var w=new Date(base); do{ w.setDate(w.getDate()+1); }while(!ouvre(w)); all("mq-lundi", jourTxt(w)); all("mq-merc", jourTxt(jourDepot(base)));
    all("mq-dc", jourTxt(J2)); all("mq-cdc", FIN-now>0 ? rebours(FIN-now) : "—"); }
  // Loi (art. L121-17 Code de la consommation) : option payante JAMAIS cochée d'office. La ligne et le total suivent la case.
  var cb=document.getElementById("mq-cb");
  if(cb){ cb.checked=false; var suit=function(){ var l=document.getElementById("mq-ligne"); if(l) l.hidden=!cb.checked;
    var t=document.querySelector(".summary-total span:last-child"); if(t && t.firstChild) t.firstChild.textContent=cb.checked?"40,71 €":"30,81 €"; };
    cb.addEventListener("change", suit); suit(); }
  // Interrupteurs de Gestion (maquette) : éteindre une option la retire du panier / de la fiche.
  var onP=document.getElementById("mq-on-prio"), onW=document.getElementById("mq-on-we");
  var boxP=document.querySelector(".cart-summary .mq-prio"), boxW=(document.querySelector(".mq-lundi")||{closest:function(){return null;}}).closest(".mq-box");
  var bascule=function(){ if(boxP) boxP.hidden=!onP.checked; if(boxW) boxW.hidden=!onW.checked;
    // Les règles de chaque option ne parlent que des options allumées (les CGV, elles, ne bougent pas).
    document.querySelectorAll(".mq-si-we").forEach(function(e){ e.hidden=!onW.checked; });
    document.querySelectorAll(".mq-si-prio").forEach(function(e){ e.hidden=!onP.checked; });
    if(!onP.checked && cb && cb.checked){ cb.checked=false; cb.dispatchEvent(new Event("change")); } };
  if(onP && onW){ onP.addEventListener("change", bascule); onW.addEventListener("change", bascule); }
  maj(); setInterval(maj, 1000);
})();
