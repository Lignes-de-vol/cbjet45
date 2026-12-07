// ===== Module ÉQUIPAGE : rôles CDB / OPL / PF / PM et jeux (source : mémento, chap. 4, 5, 6, 9, 11) =====
G['P:MINI-MANCHE']=G.stick; G['P:POUSSÉE']=G.thr;

const ROLES={
 CDB:{t:"CDB — commandant de bord",s:"Le statut : responsable du vol, quelle que soit sa fonction.",l:["Consulte la HIL (et la MEL), le dossier météo, l'accessibilité des terrains","Fait les do-lists ENERGIZING et SECURING THE AIRCRAFT","Emport carburant, limitation structurale, échanges avec le coordo","Load sheet : annonce ZFW, TOW, PAX, TRIM ; autorise la fermeture des portes","Frein de parc, heure bloc, T/O CONFIG TEST, appelle les C/L pendant le roulage"]},
 OPL:{t:"OPL — officier pilote de ligne",s:"Le statut : copilote, en place droite.",l:["Rentre la ZFW dans le FMS, annonce la GW, sélectionne les bugs vitesse","Annonce « décollage imminent » et « DERNIER VIRAGE » au PA cabine","Selon la répartition des branches, il est PF ou PM","En MCC, chacun tient les deux rôles à tour de rôle"]},
 PF:{t:"PF — Pilot Flying",s:"La fonction : celui qui pilote (« Fly »).",l:["Trajectoire et contrôle de la vitesse","Manettes de puissance","Navigation et configuration de l'avion","Initie les procédures et appelle les check-lists","Sous PA : manipule le FCP, son EFIS, son RTU et le FMS"]},
 PM:{t:"PM — Pilot Monitoring",s:"La fonction : celui qui surveille (« Monitor », « Crosscheck »).",l:["Surveillance du vol et cross-check de tout ce que fait le PF","Lecture des check-lists","Communications (ATC, sol, cabine)","Exécution des actions demandées par le PF (train, volets, réglages en vol manuel)","Tenue de l'OFP et du carton atterrissage"]}
};
const GOLD=[["Règle 1","Un avion moderne se pilote comme n'importe quel avion : pratiquer régulièrement le vol manuel."],["Règle 2","Priorités : piloter, naviguer, communiquer."],["Règle 3","Toujours un pilote aux commandes, un œil dehors. Les grosses modifications FMS : PM, puis cross-check du PF."],["Règle 4","Vérifier le FMS avec les données brutes (DME, radiales)."],["Règle 5","Connaître le FMA à tout instant : modes, cibles, réaction attendue de l'avion."],["Règle 6","Si ça ne se passe pas comme prévu : reprendre la main (FMS → NAV → manuel)."],["Règle 7","Utiliser le niveau d'automatisme adapté à la tâche."],["Règle 8","Respecter le partage des tâches et le contrôle mutuel, surtout en situation dégradée."]];

// --- Jeu 1 : Qui fait quoi ? (answer: PF | PM | CDB) ---
const QUI=[
 ["Lire les check-lists","PM","Le PF appelle la check-list, le PM la lit, le PF répond, le PM annonce « CHECK-LIST COMPLETE »."],
 ["Appeler « BEFORE START CHECK LIST »","PF","Le PF commande la lecture une fois ses actions faites (au roulage, c'est le CDB qui appelle)."],
 ["Tenir la trajectoire et la vitesse","PF","Rôle n°1 du PF."],
 ["Tenir les manettes de puissance","PF","Pas d'auto-manette : la poussée est au PF."],
 ["Communiquer avec l'ATC","PM","Communication = PM."],
 ["Tenir l'OFP et le carton atterrissage","PM","Tâches de suivi du PM."],
 ["Initier les procédures (« AFTER START PROCEDURE »)","PF","Le PF commande, le PM collationne."],
 ["Régler le FCP quand le pilote automatique est engagé","PF","Sous PA, le PF manipule le FCP, son EFIS, son RTU et le FMS."],
 ["Régler le FCP quand le PF pilote à la main","PM","En vol manuel, le PM manipule les boutons inaccessibles au PF, à sa demande (« SET… » → « …SET » → « CHECK »)."],
 ["BEFORE START : pompe hydraulique 3A ON","PM","Tableau des procédures : HYD PUMP 3A ON côté PM (place gauche)."],
 ["BEFORE START : pompes carburant ON, BEACON ON, packs OFF","PF","Côté PF (place droite) dans le tableau des procédures."],
 ["Démarrage : appuyer sur ENG 2 et annoncer « TOP »","PF","C'est le PF (place droite) qui démarre ; le PM prend le top."],
 ["Démarrage : prendre le top et annoncer le chrono","PM","Le PM chronomètre et surveille."],
 ["Démarrage : ouvrir la manette carburant à 10 % N2","PF","« FUEL OPEN », puis « FUEL FLOW », « ITT », « OIL PRESSURE »."],
 ["AFTER START : GEN 1 & 2 ON, IGNITION OFF, packs ON","PF","Colonne PF du tableau AFTER START."],
 ["AFTER START : SEAT BELT ON et STEERING ON","PM","Colonne PM du tableau AFTER START."],
 ["BEFORE TAKE-OFF : RADAR WX, TILT 5","PM","Le radar est une tâche PM."],
 ["BEFORE TAKE-OFF : phares et strobes ON","PF","Colonne PF."],
 ["Transfert des bleeds et arrêt APU en transition","PM","AFTER TAKE-OFF : actions PM."],
 ["Au FL100 en montée : SEAT BELT OFF, phares OFF, radar TILT 0","PM","CLIMB (FL100) : actions PM."],
 ["AFTER LANDING : phares OFF, FD STBY, FLAPS 0","PF","Colonne PF de l'AFTER LANDING ; le PM coupe le radar."],
 ["Faire la do-list ENERGIZING THE AIRCRAFT","CDB","Les do-lists sont exécutées par le CDB."],
 ["Faire la do-list SECURING THE AIRCRAFT","CDB","Do-list du CDB, avant de quitter le poste."],
 ["Calculer l'emport carburant et la limitation structurale","CDB","Préparation opérationnelle : CDB."],
 ["Prendre l'ATIS et remplir la première partie du carton (au sol)","PF","Préparation : le PF prend l'ATIS ; le PM vérifie la PLTOW."],
 ["Vérifier la PLTOW","PM","Le PM prend connaissance du carton et vérifie les limitations."],
 ["Faire le briefing décollage","PF","Le PF briefe, le PM écoute activement et lève les doutes."],
 ["Autoriser la fermeture des portes","CDB","Après le compte rendu PAX du PNC."],
 ["Faire l'annonce commerciale aux passagers","PF","Annonce bilingue du PF avant la mise en route."],
 ["Appuyer sur T/O CONFIG TEST au roulage","CDB","Aire dégagée : le CDB teste et demande la TAXI C/L."],
 ["Annoncer « TRANSITION » en montée","PM","Le PF répond « SET STANDARD »."],
 ["Annoncer « 1000 before » avant le niveau","PF","Le PF annonce, le PM vérifie."],
 ["Calculer le TOD en croisière","PF","Actions croisière : TOD au PF ; masse atterrissage, attente et ATIS au PM."],
 ["Calculer la masse à l'atterrissage et prendre l'ATIS d'arrivée","PM","Actions croisière du PM."],
 ["Faire le briefing approche","PF","En croisière, après les affichages."],
 ["Annoncer « BANK » quand l'inclinaison dépasse 30°","PM","Le PF répond « CORRECTING »."],
 ["Placer la manette de train sur UP après « GEAR UP »","PM","Le PM manœuvre et annonce « GEAR UP, TAXI OFF »."],
 ["Choisir la vitesse cible après une sortie de volets","PF","« SPEED xxx SET » — le PM répond « CHECK »."],
 ["Déconnexion imprévue du PA : « I HAVE CONTROLS » et AP DISC","PF","Le PM répond « CHECK »."],
 ["Faire une grosse modification du FMS en vol","PM","Golden rule 3 : le PM modifie, le PF contrôle après transfert des commandes."],
 ["Mettre le frein de parc à l'arrivée et annoncer l'heure bloc","CDB","Puis PARKING PROCEDURE."]
];
// --- Jeu 2 : La bonne réplique ---
const REP=[
 ["PF","GEAR UP",["GEAR UP, TAXI OFF","CHECK","SPEED CHECK"],0,"Le PM manœuvre la manette et confirme."],
 ["PF","GEAR DOWN",["GEAR DOWN, TAXI ON","SPEED CHECK","CHECK"],1,"D'abord vérifier < 250 kt : « SPEED CHECK », puis « GEAR DOWN, TAXI ON »."],
 ["PF","FLAPS 1 (sortie)",["FLAPS 1","SPEED CHECK","CORRECTING"],1,"Vérifier la vitesse < NEXT VFE avant de sortir."],
 ["PF","FLAPS 0 (rentrée)",["SPEED CHECK","FLAPS 0","CHECK"],1,"Le PM place la manette, vérifie et annonce « FLAPS 0 »."],
 ["PM","TRANSITION",["SET STANDARD","STANDARD SET","CHECK"],0,"Le PF ordonne le calage standard."],
 ["PF","SET STANDARD",["STANDARD SET","CHECK","SET QNH"],0,"Chacun affiche STD, le PM confirme."],
 ["PM","AT MY TOP 55… TOP",["CHECK","STANDARD SET","CORRECTING"],0,"Le PF compare et répond « CHECK »."],
 ["PM","BANK",["CHECK","CORRECTING","I HAVE CONTROLS"],1,"Écart > 30° : le PF corrige."],
 ["PM","SPEED",["CORRECTING","SPEED CHECK","SPEED 250 SET"],0,"Écart de 5 kt sur le bug."],
 ["PF","BEFORE START PROCEDURE",["BEFORE START PROCEDURE","BEFORE START CHECK-LIST","CHECK"],0,"Le PM collationne l'ordre, fait ses actions puis annonce « …COMPLETE »."],
 ["PF","HEADING 320 SET",["CHECK","HEADING","CORRECTING"],0,"Le PM contrôle l'affichage."],
 ["PF","YOU HAVE CONTROLS",["I HAVE CONTROLS","CHECK","YOU HAVE CONTROLS"],0,"Transfert des commandes sous PA."],
 ["PF","I HAVE CONTROLS (déconnexion imprévue du PA)",["CHECK","YOU HAVE CONTROLS","AP OFF"],0,"Le PF a appuyé sur AP DISC."],
 ["PM","F SPEED (en montée)",["FLAPS 1","FLAPS 0","CHECK"],0,"À F speed, le PF commande la rentrée en volets 1 ; à S speed, « FLAPS 0 »."],
 ["PF","READY NUMBER 2 ?",["READY","TOP","ENGINE START"],0,"Le PM confirme avant que le PF lance le démarrage."],
 ["PF","CLIMB MODE SET",["CHECK","SPEED 250 SET","CORRECTING"],0,"Toute sélection est contrôlée par l'autre pilote."]
];
// --- Jeu 3 : Remets dans l'ordre ---
const SEQ=[
 ["Une procédure normale",["PF : « BEFORE START PROCEDURE »","PM : collationne « BEFORE START PROCEDURE »","PM : « BEFORE START PROCEDURE COMPLETE »","PF : « BEFORE START CHECK-LIST »","PM lit, PF répond","PM : « BEFORE START CHECK-LIST COMPLETE »"]],
 ["Démarrage du moteur 2",["PF : « IGNITION B »","PF : appui ENG 2, « TOP »","PF : « ENGINE START », « N2 », « N1 »","PF : carburant OPEN à 10 % N2","PF : « START OFF » à 40 % N2 · PM : chrono","PF : « STABILIZED » vers 58 %, pic ITT","PF : « GEN 2 OFF », reset MASTER CAUTION"]],
 ["Conditionner l'avion sur APU",["APU LCV ouverte","ISOL ouverte","PACK L sur ON","PACK R sur ON"]],
 ["Transfert sur les bleeds moteurs",["BLEED R ouverte","ISOL fermée","BLEED L ouverte","APU LCV fermée"]],
 ["Calage standard en montée",["PM : « TRANSITION »","PF : « SET STANDARD »","PM : « STANDARD SET »","PM : « AT MY TOP 55… TOP »","PF : « CHECK »"]],
 ["Remise en montée 5000 ft / 170 kt vers le FL250",["FL 250 SET","CLIMB THRUST SET","IAS MODE SET (ne pas laisser accélérer)","CLIMB MODE SET","SPEED 250 SET"]]
];
// --- Jeu 4 : Les seuils d'annonce ---
const SEUIL=[["BANK","30°",["15°","30°","45°"]],["ALTITUDE","100 ft",["50 ft","100 ft","300 ft"]],["SPEED","5 kt",["5 kt","10 kt","15 kt"]],["HEADING","5°",["2°","5°","10°"]],["TRACK (VOR, FMS)","1/2 dot",["1/2 dot","1 dot","2 dots"]],["LOC / GLIDE SLOPE","1/2 dot",["1/4 dot","1/2 dot","1 dot"]],["SINK RATE (approche, RA < 1000 ft)","1 200 ft/min",["800 ft/min","1 000 ft/min","1 200 ft/min"]],["Sortie du train : vitesse maxi","250 kt",["220 kt","250 kt","280 kt"]]];

const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
let GM=null; // jeu en cours
function best(k){ return (PROG.games&&PROG.games[k])||0; }
function setBest(k,v){ PROG.games=PROG.games||{}; if(v>best(k)){ PROG.games[k]=v; saveProg(); return true; } return false; }

function renderCrew(){
  const B=$('#v-crew');
  if(GM){ renderGame(); return; }
  B.innerHTML=`
  <div class="card" style="border-top-color:#7c3aed"><h3>Le poste à deux <span class="pill p-b">Cliquez sur un siège</span></h3>
   <p class="note" style="font-size:14px;margin-top:0">Deux façons de nommer chaque pilote : le <b>statut</b> (CDB, OPL : qui est responsable) et la <b>fonction</b> (PF, PM : qui pilote, qui surveille). Dans les tableaux du mémento, le PM est en place gauche et le PF en place droite ; en MCC, les rôles tournent d'une branche à l'autre.</p>
   <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start" class="crewTop">
    <svg viewBox="0 0 520 330" style="width:100%;height:auto;background:#f4f6f9;border-radius:12px" id="seats">
     <path d="M60 300 L120 40 L400 40 L460 300Z" fill="#e2e8f0"/><path d="M130 50 L390 50 L380 95 L140 95Z" fill="#4a5057"/><text x="260" y="78" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="13" fill="#fff">PLANCHE · FCP · ÉCRANS</text>
     <rect x="225" y="110" width="70" height="150" rx="8" fill="#4a5057"/><text x="260" y="190" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="11" fill="#fff" transform="rotate(-90 260 186)">PUPITRE</text>
     ${[['L',90,'CDB','PM'],['R',330,'OPL','PF']].map(([s,x,st,fn])=>`<g class="crew-seat" data-seat="${s}"><rect class="s" x="${x}" y="130" width="100" height="120" rx="20" fill="#fff" stroke="#94a3b8" stroke-width="2"/><rect x="${x+10}" y="235" width="80" height="40" rx="10" fill="#cbd5e1"/><text x="${x+50}" y="170" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="22" fill="#0f1b2d">${st}</text><text x="${x+50}" y="205" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="22" fill="${fn=='PF'?'#2f6fdb':'#1d7a3e'}">${fn}</text><text x="${x+50}" y="226" text-anchor="middle" font-family="Manrope" font-size="11" fill="#5b6778">place ${s=='L'?'gauche':'droite'}</text></g>`).join('')}
     <text x="260" y="318" text-anchor="middle" font-family="Manrope" font-size="12" fill="#5b6778">Exemple : CDB en PM à gauche, OPL en PF à droite</text>
    </svg>
    <div id="roleCard"></div>
   </div>
   <div class="roleBox" style="margin-top:14px">${['PF','PM','CDB','OPL'].map(k=>`<button class="rule" data-role="${k}" style="cursor:pointer;text-align:left"><b>${k}</b>${esc(ROLES[k].s)}</button>`).join('')}</div>
  </div>
  <h3 style="font:800 15px Manrope;letter-spacing:.04em;text-transform:uppercase;margin:6px 0 10px">Jeux</h3>
  <div class="games">
   <button class="gc" data-game="qui"><b>Qui fait quoi ?</b><span>Une action s'affiche : PF, PM ou CDB ? Défi de 60 secondes.</span><em>Record : ${best('qui')} pts →</em></button>
   <button class="gc" data-game="rep"><b>La bonne réplique</b><span>Un pilote annonce, trouvez la réponse de l'autre.</span><em>Record : ${best('rep')}/${REP.length} →</em></button>
   <button class="gc" data-game="seq"><b>Remets dans l'ordre</b><span>Reconstituez les enchaînements : procédure, démarrage, bleeds, calage.</span><em>Record : ${best('seq')}/${SEQ.length} →</em></button>
   <button class="gc" data-game="seuil"><b>Les seuils d'annonce</b><span>À partir de quel écart le PM annonce-t-il « BANK », « SPEED »… ?</span><em>Record : ${best('seuil')}/${SEUIL.length} →</em></button>
  </div>
  <div class="card" style="border-top-color:#7c3aed;margin-top:16px"><h3>Les 8 Golden Rules</h3><div class="roleBox">${GOLD.map(([a,b])=>`<div class="rule"><b>${a}</b>${esc(b)}</div>`).join('')}</div><p style="font-weight:800;margin:12px 0 0">Quelle que soit la situation : toujours s'assurer qu'un pilote contrôle la trajectoire de l'avion.</p></div>`;
  const role=k=>{ const r=ROLES[k]; $('#roleCard').innerHTML=`<div class="eyebrow">${k=='PF'||k=='PM'?'Fonction':'Statut'}</div><div class="gT">${esc(r.t)}</div><p class="note" style="font-size:14px">${esc(r.s)}</p><ul style="margin:6px 0 0;padding-left:18px">${r.l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`; };
  role('PF');
  B.querySelectorAll('[data-seat]').forEach(g=>g.onclick=()=>{ const s=g.dataset.seat; role(s=='L'?'PM':'PF'); });
  B.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>role(b.dataset.role));
  B.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>startGame(b.dataset.game));
  if(innerWidth<700) B.querySelector('.crewTop').style.gridTemplateColumns='minmax(0,1fr)';
}
function startGame(k){
  if(k=='qui') GM={k,deck:shuf(QUI),i:0,score:0,streak:0,t:60,done:false};
  if(k=='rep') GM={k,deck:shuf(REP),i:0,score:0};
  if(k=='seq') GM={k,deck:shuf(SEQ),i:0,score:0,pick:[]};
  if(k=='seuil') GM={k,deck:shuf(SEUIL),i:0,score:0};
  if(k=='qui'){ clearInterval(window._qt); window._qt=setInterval(()=>{ if(!GM||GM.k!='qui'||GM.done){clearInterval(window._qt);return;} GM.t--; const el=$('#qt'); if(el) el.textContent=GM.t+' s'; if(GM.t<=0){ GM.done=true; renderGame(); } },1000); }
  renderGame(); $('#mid').scrollTop=0;
}
function endGame(){ GM=null; clearInterval(window._qt); renderCrew(); }
function renderGame(){
  const B=$('#v-crew'), g=GM, head=(t,extra='')=>`<button class="back" id="gBack">← Équipage</button><div class="play"><div class="sc"><span>${t}</span><span>Score <b>${g.score}</b></span>${extra}</div>`;
  const over=(max,label)=>{ const rec=setBest(g.k,g.score); return `<div class="qcard">${label}</div><p>Score : <b>${g.score}${max?' / '+max:''}</b>${rec?' — nouveau record !':' — record : '+best(g.k)}</p><button class="ibtn pri" id="gAgain">Rejouer</button><button class="ibtn" id="gOut">Retour</button>`; };
  let h='';
  if(g.k=='qui'){
    if(g.done||g.i>=g.deck.length){ h=head('Qui fait quoi ?')+over(0,'Temps écoulé !')+'</div>'; }
    else { const [a,ans,ex]=g.deck[g.i];
      h=head('Qui fait quoi ?',`<span>Série <b>${g.streak}</b></span><span>⏱ <b id="qt">${g.t} s</b></span>`)+`<div class="qcard">${esc(a)}</div><div class="ans">${['PF','PM','CDB'].map(r=>`<button data-a="${r}">${r}<small>${{PF:'Pilot Flying',PM:'Pilot Monitoring',CDB:'commandant de bord'}[r]}</small></button>`).join('')}</div><div id="fb"></div></div>`; }
  }
  if(g.k=='rep'){
    if(g.i>=g.deck.length) h=head('La bonne réplique')+over(g.deck.length,'Terminé !')+'</div>';
    else { const [who,call,opts]=g.deck[g.i]; const other=who=='PF'?'PM':'PF';
      h=head('La bonne réplique',`<span>${g.i+1}/${g.deck.length}</span>`)+`<div class="qcard"><span class="who">${who}</span>« ${esc(call)} »<br><span class="note" style="font-weight:600">Que répond le ${other} ?</span></div><div class="ans">${opts.map((o,i)=>`<button data-a="${i}">« ${esc(o)} »</button>`).join('')}</div><div id="fb"></div></div>`; }
  }
  if(g.k=='seuil'){
    if(g.i>=g.deck.length) h=head("Les seuils d'annonce")+over(g.deck.length,'Terminé !')+'</div>';
    else { const [c,ans,opts]=g.deck[g.i];
      h=head("Les seuils d'annonce",`<span>${g.i+1}/${g.deck.length}</span>`)+`<div class="qcard">Le PM annonce « ${esc(c.split(' (')[0])} »${c.includes('(')?' '+esc(c.slice(c.indexOf('('))):''} à partir de…</div><div class="ans">${opts.map(o=>`<button data-a="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="fb"></div></div>`; }
  }
  if(g.k=='seq'){
    if(g.i>=g.deck.length) h=head("Remets dans l'ordre")+over(g.deck.length,'Terminé !')+'</div>';
    else { const [t,items]=g.deck[g.i]; if(!g.pool) g.pool=shuf(items.map((x,i)=>i));
      h=head("Remets dans l'ordre",`<span>${g.i+1}/${g.deck.length}</span>`)+`<div class="qcard">${esc(t)}<br><span class="note" style="font-weight:600">Touchez les étapes dans l'ordre.</span></div>
       <div class="seqd">${g.pick.map(i=>`<div>${esc(items[i])}</div>`).join('')}</div>
       <div class="chips">${g.pool.filter(i=>!g.pick.includes(i)).map(i=>`<button class="chip" data-c="${i}">${esc(items[i])}</button>`).join('')}</div>
       <div id="fb"></div>${g.pick.length?'<button class="ibtn" id="sUndo">Annuler la dernière</button>':''}</div>`; }
  }
  B.innerHTML=h;
  $('#gBack').onclick=endGame; $('#gOut')&&($('#gOut').onclick=endGame); $('#gAgain')&&($('#gAgain').onclick=()=>startGame(g.k));
  const fb=(ok,txt)=>{ $('#fb').innerHTML=`<div class="fb ${ok?'ok':'ko'}">${ok?'✓ ':'✗ '}${esc(txt)}</div><button class="ibtn pri" id="gNext" style="margin-top:8px">Suivant →</button>`; $('#gNext').onclick=()=>{ g.i++; g.pool=null; g.pick=[]; renderGame(); }; $('#gNext').focus(); };
  B.querySelectorAll('.ans [data-a]').forEach(b=>b.onclick=()=>{
    if(B.querySelector('.ans .ok,.ans .ko')) return; const a=b.dataset.a;
    if(g.k=='qui'){ const [,ans,ex]=g.deck[g.i], ok=a==ans; b.classList.add(ok?'ok':'ko'); if(!ok) B.querySelector(`[data-a="${ans}"]`).classList.add('ok');
      if(ok){ g.streak++; g.score+=10+Math.min(g.streak,5)*2; } else g.streak=0;
      $('#fb').innerHTML=`<div class="fb ${ok?'ok':'ko'}">${ok?'✓':'✗ C\'est le '+ans+'.'} ${esc(ex)}</div>`; setTimeout(()=>{ if(GM===g&&!g.done){ g.i++; renderGame(); } }, ok?900:2200); return; }
    if(g.k=='rep'){ const [,,opts,ci,ex]=g.deck[g.i], ok=+a==ci; b.classList.add(ok?'ok':'ko'); if(!ok) B.querySelector(`[data-a="${ci}"]`).classList.add('ok'); if(ok) g.score++; fb(ok,(ok?'':'Réponse : « '+opts[ci]+' ». ')+ex); }
    if(g.k=='seuil'){ const [c,ans]=g.deck[g.i], ok=a==ans; b.classList.add(ok?'ok':'ko'); if(!ok) [...B.querySelectorAll('.ans button')].find(x=>x.dataset.a==ans).classList.add('ok'); if(ok) g.score++; fb(ok,`« ${c.split(' (')[0]} » : ${ans}. Le pilote concerné répond « CORRECTING ».`); }
  });
  B.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ if($('#fb').innerHTML) return; g.pick.push(+b.dataset.c); const items=g.deck[g.i][1];
    if(g.pick.length===items.length){ const ok=g.pick.every((v,i)=>v===i); if(ok) g.score++; renderGame(); fb(ok, ok?'Ordre parfait.':'Ordre attendu : '+items.join(' → ')); } else renderGame(); });
  $('#sUndo')&&($('#sUndo').onclick=()=>{ g.pick.pop(); renderGame(); });
}
