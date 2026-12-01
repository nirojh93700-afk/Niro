// Dates de la maquette (mêmes règles que src/lib/delaiCommande.js) : délai normal = la cliente garde 24 h pour modifier,
// donc départ le lendemain, puis 3 à 5 jours ouvrés ; prioritaire = voir jourDepot. Sans sam./dim./fériés.
(function(){
  var FERIES=["2026-12-25","2027-01-01","2027-03-29","2027-05-01","2027-05-06","2027-05-08","2027-05-17","2027-07-14","2027-08-15","2027-11-01","2027-11-11","2027-12-25"];
  function cle(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function ouvre(d){var j=d.getDay();return j!==0&&j!==6&&FERIES.indexOf(cle(d))<0;}
  function ajouterOuvres(d,nb){var x=new Date(d);x.setHours(12,0,0,0);var n=0;while(n<nb){x.setDate(x.getDate()+1);if(ouvre(x))n++;}return x;}
  function limite48(depart){var d=new Date(depart.getTime()),reste=48*3600e3;while(reste>0){if(!ouvre(d)){d.setHours(24,0,0,0);continue;}var fin=new Date(d);fin.setHours(24,0,0,0);var dispo=fin-d;if(dispo>=reste){d=new Date(d.getTime()+reste);reste=0;}else{reste-=dispo;d=fin;}}return d;}
  // Règle validée par le gérant le 02/12/2026 (« écris bien les règles », pour qu'on ne dise pas qu'on triche) :
  // 48 h ouvrées comptées à partir de la validation de la commande (sans sam./dim./fériés ; le week-end, départ lundi 0 h).
  // Si ces 48 h se terminent après 18 h (fermeture de La Poste), le dépôt a lieu le jour ouvré suivant.
  // Exception du gérant : commande du vendredi (jusqu'à minuit) → déposée le jour ouvré suivant (lundi). Du samedi 0 h au
  // dimanche 18 h, c'est l'option « Prioritaire week-end » (17,90 €, déposée le lundi) qui est proposée (02/12/2026).
  // Renvoie le JOUR du dépôt (0 h). Gestion : ce jour-là avant 18 h (La Poste) ou 19 h (Mondial Relay).
  function jourDepot(depart){ var d;
    if(depart.getDay()===5 && ouvre(depart)){ d=new Date(depart.getTime()); do{ d.setDate(d.getDate()+1); }while(!ouvre(d)); }
    else { d=limite48(depart); var apres=d.getHours()>18 || (d.getHours()===18 && (d.getMinutes()>0 || d.getSeconds()>0));
      if(!ouvre(d) || apres){ do{ d.setDate(d.getDate()+1); }while(!ouvre(d)); } }
    d.setHours(0,0,0,0); return d; }
  var J=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],M=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
  function jour(d){return J[d.getDay()]+" "+d.getDate()+" "+M[d.getMonth()];}
  function heure(d){return jour(d)+" à "+String(d.getHours()).padStart(2,"0")+" h "+String(d.getMinutes()).padStart(2,"0");}
  function maj(){var now=new Date(),dep=new Date(now);dep.setDate(dep.getDate()+1);
    var set=function(id,v){var e=document.getElementById(id);if(e)e.textContent=v;};
    set("mq-a",jour(ajouterOuvres(dep,3)));set("mq-b",jour(ajouterOuvres(dep,5)));set("mq-c",jour(jourDepot(now)));
    // Du samedi 0 h au dimanche 18 h : la fiche annonce les deux options (9,90 € → mercredi, 17,90 € → lundi).
    var h=now.getHours(),j=now.getDay(),we=j===6||(j===0&&h<18),c=document.getElementById("mq-c");
    if(we&&c){var l=new Date(now);do{l.setDate(l.getDate()+1);}while(!ouvre(l));var sp=c.closest(".mq-prio").querySelector("span:not(.i)");
      sp.innerHTML='Vous êtes pressé ? Avec la <b>Fabrication prioritaire</b> (+9,90 €) : <b class="r">déposée au plus tard le <span id="mq-c">'+jour(jourDepot(now))+'</span></b><br>Ou avec la <b>Prioritaire week-end</b> (+17,90 €) : <b class="r">déposée le '+jour(l)+'</b> (à cocher dans le panier)';}}
  maj();setInterval(maj,30000);
})();
