// Dates de la maquette (mêmes règles que src/lib/delaiCommande.js) : délai normal = la cliente garde 24 h pour modifier,
// donc départ le lendemain, puis 3 à 5 jours ouvrés ; prioritaire = 48 h ouvrées dès maintenant. Sans sam./dim./fériés.
(function(){
  var FERIES=["2026-12-25","2027-01-01","2027-03-29","2027-05-01","2027-05-06","2027-05-08","2027-05-17","2027-07-14","2027-08-15","2027-11-01","2027-11-11","2027-12-25"];
  function cle(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function ouvre(d){var j=d.getDay();return j!==0&&j!==6&&FERIES.indexOf(cle(d))<0;}
  function ajouterOuvres(d,nb){var x=new Date(d);x.setHours(12,0,0,0);var n=0;while(n<nb){x.setDate(x.getDate()+1);if(ouvre(x))n++;}return x;}
  function limite48(depart){var d=new Date(depart.getTime()),reste=48*3600e3;while(reste>0){if(!ouvre(d)){d.setHours(24,0,0,0);continue;}var fin=new Date(d);fin.setHours(24,0,0,0);var dispo=fin-d;if(dispo>=reste){d=new Date(d.getTime()+reste);reste=0;}else{reste-=dispo;d=fin;}}return d;}
  // Règle du gérant (01/12/2026) : « les commandes passées jusqu'à vendredi minuit, ça sera expédié lundi » → toute commande
  // du vendredi (0 h à minuit) est déposée le jour ouvré suivant, au plus tard à la fin de ce jour (23 h 59).
  function limiteRegle(depart){ if(depart.getDay()===5 && ouvre(depart)){ var d=new Date(depart.getTime()); do{ d.setDate(d.getDate()+1); }while(!ouvre(d)); d.setHours(23,59,0,0); return d; } var r=limite48(depart); if(r.getHours()===0&&r.getMinutes()===0) r=new Date(r.getTime()-60e3); return r; }
  var J=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],M=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
  function jour(d){return J[d.getDay()]+" "+d.getDate()+" "+M[d.getMonth()];}
  function heure(d){return jour(d)+" à "+String(d.getHours()).padStart(2,"0")+" h "+String(d.getMinutes()).padStart(2,"0");}
  function jourClient(d){ var x=new Date(d.getTime()); if(x.getHours()<8){ do{ x.setDate(x.getDate()-1); }while(!ouvre(x)); } return x; }
  function maj(){var now=new Date(),dep=new Date(now);dep.setDate(dep.getDate()+1);
    var set=function(id,v){var e=document.getElementById(id);if(e)e.textContent=v;};
    set("mq-a",jour(ajouterOuvres(dep,3)));set("mq-b",jour(ajouterOuvres(dep,5)));set("mq-c",jour(jourClient(limiteRegle(now))));}
  maj();setInterval(maj,30000);
})();
