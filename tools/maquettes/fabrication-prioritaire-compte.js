// Compte à rebours de la maquette « Fabrication prioritaire » : 48 h OUVRÉES à partir de maintenant (heure de Paris),
// sans samedi, dimanche ni jours fériés français ; commande le week-end → le délai démarre lundi 0 h.
(function(){
  var FERIES = ["2026-12-25","2027-01-01","2027-03-29","2027-05-01","2027-05-08","2027-05-06","2027-05-17","2027-07-14","2027-08-15","2027-11-01","2027-11-11","2027-12-25"];
  function ouvre(d){ var j=d.getDay(); var k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); return j!==0 && j!==6 && FERIES.indexOf(k)<0; }
  function limite(depart){ var d=new Date(depart.getTime()), reste=48*3600e3;
    while(reste>0){ if(!ouvre(d)){ d.setHours(24,0,0,0); continue; } var fin=new Date(d); fin.setHours(24,0,0,0); var dispo=fin-d; if(dispo>=reste){ d=new Date(d.getTime()+reste); reste=0; } else { reste-=dispo; d=fin; } }
    return d; }
  // Règle du gérant (01/12/2026) : « les commandes passées jusqu'à vendredi minuit, ça sera expédié lundi » → toute commande
  // du vendredi (0 h à minuit) est déposée le jour ouvré suivant, au plus tard à la fin de ce jour (23 h 59).
  function limiteRegle(depart){ if(depart.getDay()===5 && ouvre(depart)){ var d=new Date(depart.getTime()); do{ d.setDate(d.getDate()+1); }while(!ouvre(d)); d.setHours(23,59,0,0); return d; } var r=limite(depart); if(r.getHours()===0&&r.getMinutes()===0) r=new Date(r.getTime()-60e3); return r; }
  var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
  function txt(d){ return JOURS[d.getDay()]+" "+d.getDate()+" "+MOIS[d.getMonth()]+" à "+String(d.getHours()).padStart(2,"0")+" h "+String(d.getMinutes()).padStart(2,"0"); }
  function court(d){ return JOURS[d.getDay()].slice(0,3)+". "+d.getDate()+" "+MOIS[d.getMonth()]+" "+String(d.getHours()).padStart(2,"0")+" h "+String(d.getMinutes()).padStart(2,"0"); }
  function jourClient(d){ var x=new Date(d.getTime()); if(x.getHours()<8){ do{ x.setDate(x.getDate()-1); }while(!ouvre(x)); } return x; }
  // Heure limite qui tombe la nuit (avant 8 h) = le colis doit partir la veille ouvrée : limite ramenée à 23 h 59 ce jour-là.
  function effectif(d){ if(d.getHours()>=8) return d; var x=jourClient(d); x.setHours(23,59,0,0); return x; }
  function rebours(ms){ var h=Math.floor(ms/3600e3), m=Math.floor(ms%3600e3/60e3), s=Math.floor(ms%60e3/1e3); return h+" h "+String(m).padStart(2,"0")+" min "+String(s).padStart(2,"0")+" s"; }
  // Gestion (02/12/2026, gérant : « La Poste ferme à 18 h et Mondial Relay à 19 h ») : la cliente a jusqu'à minuit le jour prévu,
  // mais le compte à rebours de Gestion s'arrête à la fermeture du transporteur choisi. Moins de 3 h : « dernier dépôt possible ».
  function reboursGestion(ms){ if(ms<=0) return "⚠ EN RETARD — rembourser les 9,90 €"; return (ms<3*3600e3?"⚠ dernier dépôt possible · ":"")+"reste "+rebours(ms); }
  function fermeture(jour,h){ var x=new Date(jour.getTime()); x.setHours(h,0,0,0); return x; }
  function jourTxt(d){ return JOURS[d.getDay()]+" "+d.getDate()+" "+MOIS[d.getMonth()]; }
  function hTxt(d){ return jourTxt(d)+" à "+d.getHours()+" h"; }
  var ouverture = new Date();
  var exemple = new Date(ouverture.getTime() - 20*3600e3); // commande d'exemple passée il y a 20 h (Gestion, mail)
  function maj(){ var now=new Date(), J1=jourClient(limiteRegle(now)), J2=jourClient(limiteRegle(exemple));
    var MR=fermeture(J2,19), LP=fermeture(J2,18), FIN=fermeture(J2,23); FIN.setMinutes(59,59);
    var set=function(id,v){ var e=document.getElementById(id); if(e) e.textContent=v; };
    var all=function(c,v){ document.querySelectorAll("."+c).forEach(function(e){ e.textContent=v; }); };
    set("mq-date", jourTxt(J1));
    all("mq-dmr", hTxt(MR)); all("mq-cdmr", reboursGestion(MR-now));
    all("mq-dlp", hTxt(LP)); all("mq-cdlp", reboursGestion(LP-now));
    all("mq-dc", jourTxt(J2)); all("mq-cdc", FIN-now>0 ? rebours(FIN-now) : "—"); }
  maj(); setInterval(maj, 1000);
})();
