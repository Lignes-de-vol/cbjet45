// ===== Entraîneur VOL DÉVELOPPÉ (mémento stagiaire, chapitre 6) =====
// Sièges : PM = place gauche (CDB dans les tableaux CDB/OPL), PF = place droite (OPL).
// Acteurs spéciaux : SOL (mécanicien), AVION (annonces automatiques), ENV (évolution scénarisée de l'avion).

// ---------- Actions attendues ----------
const ALBL={h3A:'pompe hydraulique 3A',fuelPL:'pompe carburant L',fuelPR:'pompe carburant R',lBeacon:'BEACON',packL:'PACK L',packR:'PACK R',engSel:'sélecteur ENG START',
 fuelLevR:'manette carburant 2',fuelLevL:'manette carburant 1',seatBelt:'SEAT BELT',gen1:'GEN 1',gen2:'GEN 2',wshL:'WSHLD L',wshR:'WSHLD R',probL:'PROBES L',probR:'PROBES R',
 steering:'STEERING',lTaxi:'TAXI',pbrake:'frein de parc',lLandL:'L LAND',lLandR:'R LAND',lStrobe:'STROBE',rdMode:'radar',b10R:'BLEED R 10TH',b10L:'BLEED L 10TH',b10Iso:'ISOL 10TH',
 apuLcv:'APU LCV',apuPwr:'APU PWR/FUEL',gpu:'GPU',lNav:'NAV'};
function A(spec){
  const m=spec.match(/^([A-Za-z0-9]+)(?:=(.+))?$/), k=m[1], v=m[2];
  const T=(txt,ids,check,doit)=>({spec,txt,ids,check,doit});
  const thrOk=t=>t<=0.03?(S.thr[0]<=.03&&S.thr[1]<=.03):(t>=.85?(S.thr[0]>=t-.04&&S.thr[1]>=t-.04):(Math.abs(S.thr[0]-t)<=.06&&Math.abs(S.thr[1]-t)<=.06));
  switch(k){
   case 'eng1Start': case 'eng2Start': { const i=k=='eng2Start'?1:0; return T(`appui ENG ${i+1}`,[k],()=>E[i].starter||E[i].lit,()=>{ if(!E[i].starter&&!E[i].lit) PBX[k].act(); }); }
   case 'mc': return T('reset MASTER CAUTION',['mc'],()=>!S.mcOn,()=>PBX.mc.act());
   case 'mw': return T('reset MASTER WARNING',['mw'],()=>!S.mwOn,()=>PBX.mw.act());
   case 'chrono': return T('chronomètre (top)',['chrono'],()=>S.chrono.shown&&S.chrono.run&&S.chrono.t<3,()=>{ S.chrono.shown=true; S.chrono.run=true; S.chrono.t=0; });
   case 'toga': return T('poussoirs TOGA',['toga'],()=>S.fcp.lat=='TOGA',()=>togaBtn());
   case 'ap': return T('AP engagé',['bAP'],()=>S.fcp.ap,()=>{ if(!S.fcp.ap) apBtn(); });
   case 'apoff': return T('AP déconnecté',['bAP'],()=>!S.fcp.ap,()=>apOff(true));
   case 'iasm': return T('mode IAS',['bIAS'],()=>['IAS','CLB'].includes(S.fcp.vert),()=>{ if(!['IAS','CLB'].includes(S.fcp.vert)) iasBtn(); });
   case 'hdgm': return T('mode HDG',['bHDG'],()=>S.fcp.lat=='HDG',()=>{ S.fcp.hdg=Math.round(S.ac.hdg); setLat('HDG'); });
   case 'clbm': return T('mode CLIMB (IAS puis IAS)',['bIAS'],()=>S.fcp.vert=='CLB',()=>{ if(S.fcp.vert!='IAS') setVert('IAS',()=>S.fcp.spd=Math.round(S.ac.ias)); S.fcp.vert='CLB'; });
   case 'vs': return T(`mode VS ${v}`,['bVS','wDn'],()=>S.fcp.vert=='VS'&&Math.abs(S.fcp.vs-(+v))<=200,()=>{ setVert('VS'); S.fcp.vs=+v; });
   case 'app': return T('mode APP',['bAPP'],()=>S.fcp.latArm=='LOC'||/^LOC/.test(S.fcp.lat),()=>appBtn());
   case 'spd': return T(`SPEED ${v}`,['spd'],()=>!S.fcp.mach&&Math.abs(S.fcp.spd-(+v))<=2,()=>{ S.fcp.mach=false; S.fcp.spd=+v; });
   case 'mach': return T('SPEED (appui) → Mach 74',['spd'],()=>S.fcp.mach&&(S.fcp.machV||74)==74,()=>{ S.fcp.mach=true; S.fcp.machV=74; });
   case 'alt': return T(`ALT ${v}`,['alt'],()=>S.fcp.alt==+v,()=>{ S.fcp.alt=+v; });
   case 'std': return T('calage STD (HPA)',['hpa'],()=>S.dcp.std,()=>{ S.dcp.std=true; });
   case 'qnh': return T(`calage QNH ${S.dcp.qnh} (HPA)`,['hpa'],()=>!S.dcp.std,()=>{ S.dcp.std=false; });
   case 'tilt': return T(`TILT ${v}`,['tilt'],()=>Math.abs(S.tilt-(+v))<.6,()=>{ S.tilt=+v; });
   case 'xpdr': return v=='AUTO'?T('transpondeur AUTO',['rATC','rUTIL'],()=>S.xpdr.mode=='AUTO',()=>{ S.xpdr.mode='AUTO'; })
                               :T('transpondeur 2000 STBY',['rATC','rXFR','rUTIL'],()=>S.xpdr.code=='2000'&&S.xpdr.mode=='STBY',()=>{ S.xpdr.code='2000'; S.xpdr.mode='STBY'; });
   case 'thr': { const t=+v; return T(t<=.03?'manettes au ralenti':`manettes → N1 ${(22+t*76).toFixed(0)} %`,['thr'],()=>thrOk(t),()=>{ S.thr=[t,t]; }); }
   case 'stick': { const D={back:[0,1,'vers l\'arrière'],fwd:[0,-1,'vers l\'avant'],left:[-1,0,'à gauche'],right:[1,0,'à droite'],neutral:[0,0,'au neutre']}[v];
     return T('mini-manche '+D[2],['stick'],()=> v=='neutral'?Math.abs(S.stick.x)<.15&&Math.abs(S.stick.y)<.15 : (D[0]?S.stick.x*D[0]>.75:S.stick.y*D[1]>.75),()=>VD.holdStick(D[0],D[1])); }
   case 'pedal': { const d={left:-1,right:1,neutral:0}[v]; return T('palonnier '+(d<0?'à gauche (W)':d>0?'à droite (X)':'au neutre'),['pedal'],()=> d?(S.pedal||0)*d>.75:Math.abs(S.pedal||0)<.15,()=>{ S.botPedal=true; S.pedalT=d; }); }
   case 'cabinOk': return T('cabine prête (OK CABIN)',[],()=>!!S.cabinOk,()=>{ S.cabinOk=true; });
   case 'rotate': return T('rotation (cabrer vers 15°)',['stick'],()=>!S.ac.gnd,()=>{});
   case 'brk': return T('relâcher les freins',[],()=>!S.trBrake,()=>{ S.trBrake=false; });
   case 'terr': return T('TERR ON',['terr'],()=>S.dcp.terr,()=>{ S.dcp.terr=true; });
   case 'toConfig': return T('T/O CONFIG TEST',['toConfig'],()=>S.toCfgT>0,()=>toCfgTest());
   case 'gear': return T(`train ${v}`,['gear'],()=>S.gearLever==v,()=>leverSet('gear',v));
   case 'flaps': return T(`volets ${v}`,['flaps'],()=>sw('flaps')==v,()=>leverSet('flaps',v));
   case 'rev': return T(v=='0'?'désarmer les reverses':'armer les reverses',[],()=>VD.rev==(v!='0'),()=>{ VD.rev=(v!='0'); });
   case 'gpuAv': return T('GPU branché par le sol',[],()=>S.gpuAv,()=>{ S.gpuAv=true; });
   default: { const ct=CT[k]; if(!ct) return T(spec,[],()=>true,()=>{});
     const want = ct.k=='pb' ? v=='1' : v;
     const lbl=(ALBL[k]||ct.l||k)+' → '+(ct.k=='pb'?(v=='1'?(PBX[k].on||'ON'):(PBX[k].off||'OFF')):v);
     return T(lbl,[k],()=> ct.k=='pb' ? pb(k)==want : sw(k)==want,
       ()=>{ if(ct.k=='pb'){ if(pb(k)!=want){ const o=PBX[k]; if(o.act) o.act(); else setC(k,want); } } else { const p=ct.p, f=sw(k); setC(k,want); swChange(k,f,want); } }); }
  }
}

// ---------- Réponses des check-lists ----------
function clResp(name,r){
  const n=name.toUpperCase(), tot=Math.round(S.fuel[0]+S.fuel[1]);
  const M=[['TRIM',()=>(S.stab>=0?'PLUS ':'MINUS ')+Math.abs(Math.round(S.stab))],['TRANSPONDER',()=>S.xpdr.code+', '+S.xpdr.mode],['ALTIMETERS (3)',()=>'QNH '+S.dcp.qnh+', CHECK'],
   ['ALTIMETERS (2)',()=>(S.dcp.std?'STANDARD':'QNH '+S.dcp.qnh)+', CHECK'],['LANDING ELEVATION',()=>S.elev+' FEET'],['FUEL QUANTITY',()=>tot+' KILOS'],['N1',()=>(S.fms.n1Sel||'TO')+' '+(n1Bug()||91.6)],
   ['FLIGHT NUMBER',()=>S.fms.flt||'MT860'],['ENGINE OUT ACCELERATION',()=>String(S.fms.eoacc||1600)],['APU & BLEEDS',()=>S.apu.rpm>50?'APU ON, LIGHTS ON':'APU OFF, LIGHTS OFF'],
   ['MDA/DH',()=>(sw('selMode')=='MDA'?'MDA '+S.dcp.mda:'DH '+S.dcp.dh)+', CHECK'],['MISSED APPROACH ALTITUDE',()=>S.fcp.alt+' FEET'],['PARKING BRAKE',()=>sw('pbrake')=='ON'?'SET':'RELEASED'],
   ['MAN IGNITION',()=>sw('manIgn')],['COWL',()=>'OFF'],['FIRST FLIGHT',()=>'NOT REQUIRED'],['RADAR',()=>r]];
  for(const [k,f] of M) if(n.startsWith(k)) return f();
  return r.replace(/xxx/g,'CHECKED');
}

// ---------- Scénario ----------
const st=(r,s,a=[],o={})=>Object.assign({r,s,a},o);
const AGL=()=>S.ac.alt-RWY.elev, Fspd=()=>(S.spd.v2||140)+15, Sspd=()=>(S.spd.v2||140)+35;
const hhmm=()=>{ const d=new Date(S.utc0+S.simT*1000); return pad(d.getUTCHours(),2)+' H '+pad(d.getUTCMinutes(),2); };
const altFF=h=>()=>{ S.ac.alt=Math.max(S.ac.alt,h-150); };
const altFFd=h=>()=>{ S.ac.alt=Math.min(S.ac.alt,h+150); };
const VDP=[
 {id:'bstart',n:'Before start procedure',s:'Procédure et check-list avant mise en route',pre:'ready',mod:()=>{S.doorOpen=false;},steps:[
   st('PF','BEFORE START PROCEDURE'),
   st('PM','BEFORE START PROCEDURE',['h3A=ON']),
   st('PF',null,['fuelPL=ON','fuelPR=ON','lBeacon=ON','packL=OFF','packR=OFF'],{n:'(PARKING BRAKE selon besoin)'}),
   st('PM','BEFORE START PROCEDURE COMPLETE'),
   st('PF','BEFORE START CHECK LIST'),
   {cl:'BSTART',rd:'PM'} ]},
 {id:'start',n:'Démarrage des moteurs',s:'Moteur 2 puis moteur 1, dialogue avec le sol',pre:'ready',mod:()=>{ S.doorOpen=false; ['h3A','fuelPL','fuelPR','lBeacon'].forEach(i=>S.c[i]='ON'); S.c.packL=S.c.packR='OFF'; S.ecl.done.BSTART=1; },steps:[
   st('PF','LE SOL DU POSTE, BONJOUR, LE FREIN DE PARK EST SERRÉ, CONFIRMEZ CALES EN PLACE, PORTES FERMÉES, AVION DÉGAGÉ POUR DÉMARRER LE MOTEUR 2',[],{n:'Autorisation de mise en route reçue du service ATC.'}),
   st('SOL','LE POSTE DU SOL, BONJOUR, CALES EN PLACE, PORTES FERMÉES, AVION DÉGAGÉ, VOUS POUVEZ DÉMARRER LE 2',[],{n:'Réponse du sol (formulation d\'exemple).'}),
   st('PF','READY NUMBER 2 ?'), st('PM','READY'),
   st('PF',()=>'IGNITION '+IGN,['engSel='+IGN],{n:'A les jours impairs, B les jours pairs (vérifier page ENGINE).'}),
   st('PF','TOP',['eng2Start']), st('PM',null,['chrono'],{n:'Prend le top (chronomètre).'}),
   st('PF','ENGINE START'),
   st('PF','N2',[],{w:()=>E[1].n2>3,wt:'Rotation N2'}), st('PF','N1',[],{w:()=>E[1].n1>2,wt:'Rotation N1'}),
   st('PF','FUEL OPEN',['fuelLevR=OPEN'],{w:()=>E[1].n2>=10,wt:'10 % N2 mini, ITT 120 °C maxi'}),
   st('PF','FUEL FLOW',[],{w:()=>E[1].ff>0,wt:'Le débit augmente'}), st('PF','ITT',[],{w:()=>E[1].itt>150,wt:'L\'ITT augmente'}),
   st('PF','OIL PRESSURE',[],{w:()=>E[1].oilP>25,wt:'Pression d\'huile dans le vert'}),
   st('PF','START OFF',[],{w:()=>E[1].n2>=40&&!E[1].starter,wt:'N2 40 % : fermeture vanne STARTER'}),
   st('PM',()=>'CHRONO '+Math.round(S.chrono.t)+' SECONDES',[],{n:'Annonce le chrono.'}),
   st('PF','STABILIZED',[],{w:()=>E[1].run,wt:'N2 58 % : stabilisation'}), st('PF',()=>'PIC ITT '+Math.round(VD.peak[1]),[],{n:'Annonce le pic ITT.'}),
   st('PF','GEN 2 OFF',['mc'],{w:()=>S.msgs.some(m=>m.t=='GEN 2 OFF'),wt:'Message GEN 2 OFF'}),
   st('PF','LE SOL DU POSTE, LE MOTEUR 2 EST STABILISÉ, NOUS SOMMES PRÊTS POUR DÉMARRER LE MOTEUR 1'),
   st('SOL','BIEN REÇU, VOUS POUVEZ DÉMARRER LE 1'),
   // moteur 1 : exactement la même procédure que le moteur 2
   st('PF','READY NUMBER 1 ?'), st('PM','READY'),
   st('PF',()=>'IGNITION '+IGN,['engSel='+IGN],{n:'Même sélection d\'allumage que pour le moteur 2.'}),
   st('PF','TOP',['eng1Start']), st('PM',null,['chrono'],{n:'Prend le top (chronomètre).'}),
   st('PF','ENGINE START'),
   st('PF','N2',[],{w:()=>E[0].n2>3,wt:'Rotation N2'}), st('PF','N1',[],{w:()=>E[0].n1>2,wt:'Rotation N1'}),
   st('PF','FUEL OPEN',['fuelLevL=OPEN'],{w:()=>E[0].n2>=10,wt:'10 % N2 mini, ITT 120 °C maxi'}),
   st('PF','FUEL FLOW',[],{w:()=>E[0].ff>0,wt:'Le débit augmente'}), st('PF','ITT',[],{w:()=>E[0].itt>150,wt:'L\'ITT augmente'}),
   st('PF','OIL PRESSURE',[],{w:()=>E[0].oilP>25,wt:'Pression d\'huile dans le vert'}),
   st('PF','START OFF',[],{w:()=>E[0].n2>=40&&!E[0].starter,wt:'N2 40 % : fermeture vanne STARTER'}),
   st('PM',()=>'CHRONO '+Math.round(S.chrono.t)+' SECONDES',[],{n:'Annonce le chrono.'}),
   st('PF','STABILIZED',[],{w:()=>E[0].run,wt:'N2 58 % : stabilisation'}), st('PF',()=>'PIC ITT '+Math.round(VD.peak[0]),[],{n:'Annonce le pic ITT.'}),
   st('PF','GEN 1 OFF',['mc'],{w:()=>S.msgs.some(m=>m.t=='GEN 1 OFF'),wt:'Message GEN 1 OFF'}),
   st('PF','LE SOL DU POSTE, LE MOTEUR 1 EST STABILISÉ, VOUS POUVEZ QUITTER L\'ÉCOUTE, RETIRER LES CALES ET FAIRE LE SIGNE À DROITE, MERCI ET BONNE JOURNÉE'),
   st('SOL','JE QUITTE L\'ÉCOUTE, SIGNE À DROITE, BONNE JOURNÉE'),
   st('PF','AFTER START PROCEDURE') ]},
 {id:'astart',n:'After start + contrôle des commandes',s:'Procédure, contrôle croisé des commandes de vol, check-list',pre:'engines',mod:()=>{ S.mcOn=false; },steps:[
   st('PF','AFTER START PROCEDURE'), st('PM','AFTER START PROCEDURE',['seatBelt=ON']),
   st('PF',null,['engSel=OFF','gen1=ON','gen2=ON','packL=ON','packR=ON','wshL=ON','wshR=ON','probL=ON','probR=ON'],{n:'(COWL ANTI ICE selon besoin)'}),
   st('PF','READY CONTROL CHECK'),
   st('PM',null,['stick=back']), st('PF','FULL UP'), st('PM',null,['stick=fwd']), st('PF','FULL DOWN'), st('PM',null,['stick=neutral']), st('PF','NEUTRAL'),
   st('PM',null,['stick=left']), st('PF','FULL LEFT'), st('PM',null,['stick=right']), st('PF','FULL RIGHT'), st('PM',null,['stick=neutral']), st('PF','NEUTRAL'),
   st('PM',null,['pedal=left'],{n:'Palonnier à gauche (touche W) : la gouverne de direction bouge sur la page FLT CTRL.'}), st('PF','FULL LEFT'), st('PM',null,['pedal=right'],{n:'Palonnier à droite (touche X).'}), st('PF','FULL RIGHT'), st('PM',null,['pedal=neutral'],{n:'Palonnier au neutre.'}), st('PF','NEUTRAL'),
   st('PM','YOU HAVE CONTROLS'),
   st('PF',null,['stick=back','stick=fwd','stick=neutral'],{seq:1}), st('PF',null,['stick=left','stick=right','stick=neutral'],{seq:1}),
   st('PF','CONTROL CHECK COMPLETE'),
   st('PF',null,['flaps=2','xpdr=AUTO'],{n:'Transpondeur AUTO (si connu).'}), st('PM',null,['steering=ON']),
   st('PM','AFTER START PROCEDURE COMPLETE'), st('PF','AFTER START CHECK LIST'), {cl:'ASTART',rd:'PM'} ]},
 {id:'taxi',n:'Roulage',s:'Heure bloc, essais freins, T/O CONFIG, TAXI check-list (CDB à gauche, OPL à droite)',pre:'astart',mod:()=>{ S.c.lTaxi='OFF'; S.c.pbrake='ON'; S.toCfgOk=false; S.ecl.done.TAXI=0; },steps:[
   st('PM','TU PEUX DEMANDER LE ROULAGE'),
   st('PF','MONTPELLIER SOL, MT 860 AU PARKING C1B, DEMANDONS LE ROULAGE',[],{n:'Demande le roulage (phraséologie d\'exemple).'}),
   st('PM',()=>'BLOC '+hhmm(),[],{n:'Annonce l\'heure bloc ; l\'OPL la note (OFP / DEP).'}),
   st('PM','CLEAR LEFT'), st('PF','CLEAR RIGHT'),
   st('PM','TAXI ON',['lTaxi=ON']), st('PM','PARK BRAKE OFF',['pbrake=OFF']),
   st('PM','BRAKES CHECK'), st('PM','YOU HAVE BRAKES'), st('PF','BRAKES CHECK'), st('PF','YOU HAVE BRAKES'), st('PM','I HAVE BRAKES'),
   st('PF',null,[],{n:'Transmet l\'heure bloc aux Opérations (COM 2).'}),
   st('PM',()=>'HEADING '+pad(S.ac.hdg)+', PITCH ZERO, BANK ZERO'), st('PM','TOP'), st('PF','CHECK'),
   st('PM',null,['toConfig'],{n:'Appuie sur T/O CONFIG TEST quelques secondes.'}),
   st('PM','TAXI CHECK LIST'), {cl:'TAXI',rd:'PF'},
   st('PNC',null,['cabinOk'],{n:'Cabine prête : l\'hôtesse s\'assoit et s\'attache sur son strapontin ; OK CABIN s\'affiche en blanc sur le CAS.'}),
   st('PF','OK CABIN',[],{w:()=>S.cabinOk,wt:'OK CABIN sur le CAS',n:'Par le premier pilote qui s\'en aperçoit.'}), st('PM','NOUS SERONS PRÊTS'),
   st('PF','READY FOR DEPARTURE',[],{n:'À la tour, au premier contact.'}), st('PF','DÉCOLLAGE IMMINENT',[],{n:'Au PASSENGER ADDRESS, une fois autorisé à l\'alignement.'}),
   st('PM','BEFORE TAKE OFF PROCEDURE') ]},
 {id:'bto',n:'Before take-off procedure',s:'Radar, phares et strobes, fuel used, check-list et TERR',pre:'astart',mod:()=>{ S.c.lTaxi='ON'; S.c.pbrake='OFF'; S.toCfgOk=true; S.ecl.done.TAXI=1; S.ecl.done.BTO=0; },steps:[
   st('PM','BEFORE TAKE OFF PROCEDURE'), st('PF','BEFORE TAKE OFF PROCEDURE'),
   st('PM',null,['rdMode=WX','tilt=5']),
   st('PF',null,['lLandL=ON','lLandR=ON','lStrobe=ON'],{n:'(WING ANTI-ICE selon besoin)'}),
   st('PF',()=>'FUEL USED '+Math.round(E[0].used+E[1].used+S.fuelUsedApu)+' KILOS',[],{n:'FUEL TAKE OFF vérifié.'}),
   st('PF','BEFORE TAKE OFF PROCEDURE COMPLETE'), st('PM','BEFORE TAKE OFF CHECK LIST'), {cl:'BTO',rd:'PF',after:{RADAR:[st('PM','TERR ON',['terr'])]}} ]},
 {id:'to',n:'Décollage',s:'De l\'alignement à l\'AFTER TAKE-OFF PROCEDURE (montée vers le FL 80)',pre:'lineup',mod:()=>{ S.trBrake=true; S.fcp.alt=8000; S.xpdr.code='3302'; S.chrono={run:false,t:0,shown:false}; },steps:[
   st('PM','YOU HAVE CONTROLS, I HAVE COMMUNICATIONS'), st('PF','I HAVE CONTROLS, YOU HAVE COMMUNICATIONS'),
   st('PF','READY TAKE-OFF ?'), st('PM','READY'),
   st('PF','TAKE OFF MODE SET',['toga']), st('PM','CHECK'),
   st('PF',null,['thr=0.37'],{n:'Affiche 50 % N1 sur freins, puis retire sa main des manettes.'}),
   st('PF','TOP',['chrono'],{w:()=>E[0].n1>45&&E[1].n1>45,wt:'N1 stabilisés vers 50 %',n:'Le PM déclenche aussi son chronomètre.'}),
   st('PF','SET TAKEOFF THRUST',['brk'],{n:'Relâche les freins.'}),
   st('PM','TAKEOFF THRUST SET',['thr=0.87'],{n:'Le PM affiche la poussée décollage (N1 FLX) avant 60 kt.'}), st('PF','CHECK'),
   st('PM','ONE HUNDRED',[],{w:()=>S.ac.ias>=100,wt:'100 kt (anémomètre de secours)'}), st('PF','CHECK'),
   st('PM','VEE ONE',[],{w:()=>S.ac.ias>=S.spd.v1,wt:'V1',n:'Retire sa main des manettes.'}),
   st('PM','ROTATE',[],{w:()=>S.ac.ias>=S.spd.vr,wt:'VR'}), st('PF',null,['rotate'],{n:'Effectue la rotation vers 15° (barres du FD).'}),
   st('PM','POSITIVE CLIMB',[],{w:()=>!S.ac.gnd&&S.ac.vs>200,wt:'Vario > 0'}), st('PF','GEAR UP'), st('PM','GEAR UP, TAXI OFF',['gear=UP','lTaxi=OFF']),
   st('PM','IAS MODE SET, HDG MODE SET',['iasm','hdgm'],{w:()=>S.ac.ias>=S.spd.v2+10,wt:'V2 + 10',ff:()=>{}}), st('PF','CHECK'),
   st('PF','SET AUTO PILOT',[],{w:()=>AGL()>=600,wt:'600 ft AGL'}), st('PM','AUTO PILOT SET',['ap']), st('PF','CHECK'),
   st('PF','SET CLIMB THRUST',[],{w:()=>AGL()>=1500,wt:'1 500 ft AGL'}), st('PM','CLIMB THRUST SET',['thr=0.89']), st('PF','CHECK'),
   st('PF','CLIMB MODE SET',['clbm'],{w:()=>AGL()>=3000,wt:'3 000 ft AGL',ff:altFF(3000)}), st('PM','CHECK'),
   st('PF','SPEED 250 SET',['spd=250']), st('PM','CHECK'),
   st('PF','FLAPS 1',[],{w:()=>S.ac.ias>=Fspd(),wt:'Repère F'}), st('PM','SPEED CHECK',[],{n:'Vérifie que la vitesse est supérieure à F.'}), st('PM','FLAPS 1',['flaps=1'],{n:'Positionne les volets sur 1 et vérifie la position.'}),
   st('PF','FLAPS 0',[],{w:()=>S.ac.ias>=Sspd(),wt:'Repère S'}), st('PM','SPEED CHECK',[],{n:'Vérifie que la vitesse est supérieure à S.'}), st('PM','FLAPS 0',['flaps=0']),
   st('PM','TRANSITION',[],{w:()=>S.ac.alt>=5000,wt:'Altitude de transition (5 000 ft)',ff:altFF(5000)}), st('PF','SET STANDARD'), st('PM','STANDARD SET',['std']),
   st('PF','AT MY TOP 55... TOP'), st('PM','CHECK'),
   st('PF','AFTER TAKE-OFF PROCEDURE') ]},
 {id:'ato',n:'After take-off + montée au FL 100',s:'Transfert des bleeds, arrêt APU, check-list, CLIMB PROCEDURE',pre:'climb',steps:[
   st('PF','AFTER TAKE OFF PROCEDURE'), st('PM','AFTER TAKE OFF PROCEDURE'),
   st('PM',null,['b10R=1','b10Iso=0','b10L=1','apuLcv=0'],{seq:1,n:'Transfert des bleeds : BLEED R, ISOL fermée, BLEED L, APU LCV fermée.'}),
   st('PM',null,['apuGen=OFF','apuPwr=OFF'],{seq:1,n:'Arrêt APU et APU GEN.'}), st('PM',null,['seatBelt=OFF','seatBelt=ON'],{seq:1,n:'SEAT BELT OFF puis ON : signal à la cabine que le décollage est terminé.'}),
   st('PM','AFTER TAKE OFF PROCEDURE COMPLETE'), st('PF','AFTER TAKE OFF CHECK LIST'), {cl:'ATO',rd:'PM'},
   st('PM','FLIGHT LEVEL ONE HUNDRED',[],{w:()=>S.ac.alt>=10000,wt:'FL 100',ff:altFF(10000)}), st('PF','CLIMB PROCEDURE, SEAT BELT OFF'),
   st('PM','CLIMB PROCEDURE',['seatBelt=OFF','lLandL=OFF','lLandR=OFF','tilt=0'],{n:'Pas de check-list après cette procédure.'}), st('PM','CLIMB PROCEDURE COMPLETE') ]},
 {id:'crz',n:'Montée et mise en croisière',s:'ONE THOUSAND BEFORE, ALT STAR, MACH 74, ALT GREEN, CRUISE THRUST',pre:'fl235',steps:[
   st('PF','ONE THOUSAND BEFORE',[],{w:()=>S.ac.alt>=24000,wt:'Alerte d\'altitude (1 000 ft avant)',ff:altFF(24000)}), st('PM','CHECK'),
   st('PF','ALT STAR',[],{w:()=>S.fcp.vert=='ALT*',wt:'Capture ALT*'}), st('PM','CHECK'),
   st('PF','MACH 74... SET',['mach'],{n:'Appuie sur le bouton SPEED et affiche Mach 74.'}), st('PM','CHECK'),
   st('PF','ALT GREEN',[],{w:()=>S.fcp.vert=='ALT',wt:'ALT vert'}), st('PM','CHECK'),
   st('PF','CRUISE THRUST SET',['thr=0.83'],{w:()=>S.ac.mach>=.72,wt:'Mach 74',ff:()=>{ S.ac.v=0.74*340.3*Math.sqrt((288.15-1.98*S.ac.alt/1000)/288.15); }}), st('PM','CHECK') ]},
 {id:'des',n:'Descente + descent procedure',s:'TOD, VS -2000, vitesses, FL 100, check-list',pre:'cruise',steps:[
   st('PF','DÉBUT DE DESCENTE',[],{n:'Au PASSENGER ADDRESS.'}),
   st('PF','FLIGHT LEVEL 80 SET',['alt=8000']), st('PM','CHECK'),
   st('PF','VS MODE SET, VS MINUS 2000 SET, ALT BLUE',['vs=-2000'],{n:'Vario = GS / 2 × 10.'}), st('PM','CHECK'),
   st('PF',null,['thr=0.3'],{n:'Ajuster la poussée.'}),
   st('PF','SPEED 300 SET',['spd=300'],{n:'Appuie sur le bouton SPEED et affiche 300.'}), st('PM','CHECK'),
   st('PF','SPEED 250 SET',['spd=250'],{w:()=>S.ac.alt<=15000,wt:'FL 150',ff:altFFd(15000)}), st('PM','CHECK'),
   st('PF',null,['thr=0'],{n:'Flight idle ; ajuster le vario pour atteindre 250 kt au FL 100.'}),
   st('PM','FLIGHT LEVEL ONE HUNDRED',[],{w:()=>S.ac.alt<=10000,wt:'FL 100',ff:altFFd(10000)}), st('PF','DESCENT PROCEDURE'),
   st('PM','DESCENT PROCEDURE',['seatBelt=ON','lLandL=ON','lLandR=ON']), st('PM','DESCENT PROCEDURE COMPLETE'),
   st('PF','DESCENT CHECK LIST'), {cl:'DES',rd:'PM'} ]},
 {id:'ils',n:'Approche ILS et atterrissage',s:'QNH, APP mode, sortie des traînées, LANDING C/L, minimums, roulage à 60 kt',pre:'app',steps:[
   st('PF','5500 FEET SET',['alt=5500']), st('PM','CHECK'),
   st('PF','SET QNH',['qnh'],{n:'Chacun affiche le calage QNH à son altimètre.'}), st('PM','QNH SET'),
   st('PF','AT MY TOP 5500... TOP'), st('PM','CHECK'),
   st('PF','APPROACH CHECK LIST'), {cl:'APP',rd:'PM'},
   st('PF','SPEED 200 SET',['spd=200']), st('PM','CHECK'),
   st('ENV',null,[],{env:{d:5,hdg:330,alt:5500,ias:200},n:'Autorisé au cap d\'interception.'}),
   st('PF','APP MODE SET, LOC BLUE, GS BLUE',['app']), st('PM','CHECK'),
   st('ENV',null,[],{env:{d:5,fma:{lat:'LOC*'}}}), st('PF','LOC STAR'), st('PM','CHECK'),
   st('ENV',null,[],{env:{d:5,hdg:300,fma:{lat:'LOC',latArm:''}}}), st('PF','LOC GREEN'), st('PM','CHECK'),
   st('ENV',null,[],{env:{d:4,n:'Glide actif'}}), st('PF','GLIDE ALIVE, FLAPS 1'), st('PM','SPEED CHECK, FLAPS 1',['flaps=1']),
   st('PF','SPEED 180, SET',['spd=180']), st('PM','CHECK'), st('PM','ATTERRISSAGE IMMINENT',[],{n:'Annonce aux passagers (Passenger Address).'}),
   st('PF','FLAPS 2'), st('PM','SPEED CHECK, FLAPS 2',['flaps=2']), st('ENV',null,[],{env:{d:4,ias:180}}),
   st('PF','SPEED 170, SET',['spd=170']), st('PM','CHECK'),
   st('PF','GEAR DOWN'), st('PM','SPEED CHECK, GEAR DOWN',['gear=DOWN']), st('PM','TAXI ON',['lTaxi=ON']),
   st('PF','FLAPS 3'), st('PM','SPEED CHECK, FLAPS 3',['flaps=3']), st('ENV',null,[],{env:{d:4,ias:165}}),
   st('PF','SPEED 160 SET',['spd=160']), st('PM','CHECK'),
   st('ENV',null,[],{env:{d:4,fma:{vert:'GS*',vertArm2:''}}}), st('PF','GLIDE SLOPE STAR'), st('PM','CHECK'),
   st('ENV',null,[],{env:{d:4,fma:{vert:'GS'},vs:-750}}), st('PF','GLIDE SLOPE GREEN'), st('PM','CHECK'),
   st('ENV',null,[],{env:{d:10,alt:1500+RWY.elev,ias:160,vs:-750,n:'1 500 ft AAL'}}),
   st('PF','FLAPS FULL'), st('PM','SPEED CHECK, FLAPS FULL',['flaps=FULL'],{n:'Surveille la sortie des volets.'}), st('ENV',null,[],{env:{d:4,ias:142,vs:-750}}),
   st('PF','SPEED 140 SET',['spd=140']), st('PM','CHECK'),
   st('PF','2500 FEET SET',['alt=2500'],{n:'Altitude de remise de gaz.'}), st('PM','CHECK'),
   st('PF','LANDING CHECK LIST'), {cl:'LDG',rd:'PM'},
   st('ENV',null,[],{env:{d:6,alt:1000+RWY.elev,vs:-750}}),
   st('PM','1000 FT STABILIZED'),
   st('ENV',null,[],{env:{d:4,alt:800+RWY.elev,vs:-750}}), st('PM','GROUND IN SIGHT'), st('PF','CHECK'), st('PM','RUNWAY IN SIGHT'), st('PF','CHECK'),
   st('ENV',null,[],{env:{d:5,alt:500+RWY.elev,vs:-750}}), st('AVION','FIVE HUNDRED'), st('PF','CLEAR TO LAND'), st('PM','CHECK'),
   st('ENV',null,[],{env:{d:5,alt:300+RWY.elev,vs:-750}}), st('AVION','ONE HUNDRED ABOVE'), st('PM','100 ABOVE'),
   st('ENV',null,[],{env:{d:4,alt:200+RWY.elev,vs:-750}}), st('AVION','MINIMUMS'), st('PM','MINIMUMS'),
   st('PF','CONTINUE, AP DISCONNECT',['apoff']),
   st('ENV',null,[],{env:{d:4,alt:100+RWY.elev,vs:-700}}), st('AVION','ONE HUNDRED'),
   st('ENV',null,[],{env:{d:3,alt:50+RWY.elev,vs:-650}}), st('AVION','RETARD'), st('PF',null,['thr=0'],{n:'Réduit complètement la poussée.'}),
   st('AVION','FORTY'), st('AVION','THIRTY'), st('AVION','TWENTY'), st('AVION','TEN'),
   st('ENV',null,[],{env:{d:2,alt:RWY.elev,vs:0,gnd:1,pitch:4}}),
   st('PF',null,['rev=1'],{n:'Arme les reverses (bouton dans la carte).'}), st('PM','REV GREEN'), st('PM','DECEL',[],{n:'Le PM annonce la décélération (ou « NO DECEL »).'}),
   st('ENV',null,[],{env:{d:7,ias:62,pitch:0}}), st('PM','SIXTY'), st('PF',null,['rev=0'],{n:'Désarme les reverses.'}),
   st('PF','YOU HAVE CONTROLS, I HAVE COMMUNICATIONS'), st('PM','I HAVE CONTROLS, YOU HAVE COMMUNICATIONS') ]},
 {id:'ga',n:'Remise de gaz',s:'Aux minimums : TOGA, volets 2, train, PA, poussée montée, volets 0',pre:'mins',steps:[
   st('PF','GO AROUND, FLAPS 2',['toga','apoff'],{n:'Appuie sur TOGA puis sur AP/DISC.'}), st('PM','FLAPS 2',['flaps=2']),
   st('PF','SET GO AROUND THRUST',['thr=0.95'],{n:'Affiche l\'assiette et pousse les manettes vers l\'avant.'}), st('PM','GO AROUND THRUST SET'),
   st('PM','POSITIVE CLIMB',[],{w:()=>S.ac.vs>200,wt:'Vario > 0'}), st('PF','GEAR UP'), st('PM','GEAR UP, TAXI OFF',['gear=UP','lTaxi=OFF']),
   st('PM','IAS MODE SET, HDG MODE SET',['iasm','hdgm'],{w:()=>S.ac.ias>=S.spd.v2+10,wt:'V2 + 10'}), st('PF','CHECK'),
   st('PF','SET AUTO PILOT',[],{w:()=>AGL()>=600,wt:'600 ft AGL'}), st('PM','AUTO PILOT SET',['ap']), st('PF','CHECK'),
   st('PF','SET CLIMB THRUST',[],{w:()=>AGL()>=1500,wt:'1 500 ft AGL'}), st('PM','CLIMB THRUST SET',['thr=0.89']),
   st('PF','SPEED 200... SET',['spd=200']), st('PM','CHECK'),
   st('PF','FLAPS 1',[],{w:()=>S.ac.ias>=Fspd(),wt:'Repère F'}), st('PM','SPEED CHECK'), st('PM','FLAPS 1',['flaps=1']),
   st('PF','FLAPS 0',[],{w:()=>S.ac.ias>=Sspd(),wt:'Repère S'}), st('PM','SPEED CHECK',[],{n:'Vérifie que la vitesse est supérieure à S.'}), st('PM','FLAPS 0',['flaps=0']),
   st('PF','AFTER TAKE OFF C/L') ]},
 {id:'park',n:'After landing + parking',s:'Après atterrissage (avec APU), arrivée au poste, arrêt des moteurs avec GPU',pre:'landed',steps:[
   st('PM','AFTER LANDING PROCEDURE'), st('PF','AFTER LANDING PROCEDURE'),
   st('PM',null,['rdMode=OFF']),
   st('PF',null,['lLandL=OFF','lLandR=OFF','lStrobe=OFF','wshL=OFF','wshR=OFF','probL=OFF','probR=OFF','flaps=0'],{n:'(COWL & WING ANTI-ICE) — FD STBY.'}),
   st('PF','AFTER LANDING PROCEDURE COMPLETE'), st('PM','AFTER LANDING CHECK LIST'), {cl:'ALDG',rd:'PF'},
   st('PM','SET TAXI OFF, TRANSPONDER STBY 2000'), st('PF','TAXI OFF SET',['lTaxi=OFF']),
   st('PF','DERNIER VIRAGE',[],{n:'Au PASSENGER ADDRESS.'}), st('PF','ATC STANDBY 2000 SET',['xpdr=2000']),
   st('PM',()=>'BLOCK '+hhmm(),['pbrake=ON'],{n:'Met le frein de parc ; l\'OPL note l\'heure bloc (OFP / ARR).'}),
   st('PM',null,['gen2=OFF','packR=OFF','b10R=0','fuelLevR=CUTOFF'],{seq:1,n:'Arrêt du moteur 2 (FUEL CUT OFF).'}),
   st('SOL',null,['gpuAv'],{n:'Attente du GPU.'}),
   st('PM',null,['gpu=1','gen1=OFF','packL=OFF','b10L=0','fuelLevL=CUTOFF'],{seq:1,n:'GPU sur ON, GEN 1 OFF, PACK L, BLEED L, arrêt du moteur 1.'}),
   st('PM',null,['fuelPL=OFF','fuelPR=OFF','lBeacon=OFF','seatBelt=OFF','h3A=OFF','steering=OFF']),
   st('PM','WARNING, CAUTION, RESET',['mw','mc'],{w:()=>E[0].oilP<25&&E[1].oilP<25,wt:'Moteurs arrêtés : ENG OIL PRESS (rouge)',ff:()=>{ E[0].oilP=E[1].oilP=0; },n:'Acquitte MASTER WARNING (ENG OIL PRESS) et MASTER CAUTION.'}),
   st('PM','PARKING CHECK LIST'), {cl:'PARK',rd:'PF'} ]}
];

// ---------- Moteur ----------
var VD={on:false,role:'PF',lvl:'deb',voice:true,assist:true,chain:false,ph:0,i:0,steps:[],t:0,entered:false,latch:[],saidF:false,
  botT:0,botStage:0,speakEnd:0,log:[],hints:0,shown:false,t0:0,peak:[0,0],rev:false,seats:{},stickHold:null,env:null,scripted:false,warn:'',hiShow:false};
// la main du pilote (PM à gauche, PF à droite) va chercher la commande ; en session à deux, le binôme le voit aussi
function pilotReach(r,ids,fromNet){ try{ if(window.W3D&&W3D.reach) W3D.reach(r,ids); if(!fromNet&&window.NET&&NET.conn) NET.send({t:'reach',r,ids}); }catch(e){} }
function seatOf(r){ if(r=='SOL'||r=='AVION'||r=='ENV') return 'bot'; return VD.seats[r]||'bot'; }
function expand(steps){
  const out=[];
  for(const s of steps){
    if(!s.cl){ out.push(s); continue; }
    const L=CL.find(c=>c.id==s.cl), rd=s.rd, other=s.solo?rd:(rd=='PF'?'PM':'PF');
    out.push(st(rd,null,[],{clOpen:L.id,n:'Check-list électronique '+L.n+' ouverte sur l\'ECL.'}));
    L.it.forEach((it,k)=>{
      out.push(st(rd,it[0],[],{cl:1,n:'Lit l\'item.'}));
      out.push(st(other,()=>clResp(it[0],it[1]),[],{cl:1,n:'Répond.'}));
      out.push(st(rd,null,['eclv'],{clItem:[L.id,k],n:'Valide l\'item (VALID).'}));
      if(s.after&&s.after[it[0]]) out.push(...s.after[it[0]]);
    });
    out.push(st(rd,L.n.replace(/ \(DO-LIST\)/,'')+' CHECK LIST COMPLETE'));
  }
  return out.map(s=>Object.assign({},s,{acts:(s.a||[]).map(x=>x=='eclv'?null:A(x)).filter(Boolean)}));
}
function a0(s,k){ const a=s.acts[k]; if(a&&a.ids[0]) focusCtl(a.ids[0]); return true; }
function eclItemOk(s){ const [id,k]=s.clItem; return S.ecl.list&&S.ecl.list.id==id&&S.ecl.st[k]=='ok'; }
function eclOpen(id){ const L=CL.find(c=>c.id==id); S.ecl={mode:'list',sel:CL.indexOf(L),list:L,idx:0,st:L.it.map(()=>''),done:S.ecl.done||{},warn:''}; }
function sayText(s){ return typeof s.s=='function'?s.s():s.s; }

VD.start=function(ph,opt={}){
  if(VD.role=='BOTH' && !(window.NET&&NET.conn)) VD.demo=true;
  Object.assign(VD,{rv:null,on:true,ph,i:0,t:0,entered:false,log:[],hints:0,t0:performance.now(),peak:[0,0],rev:false,warn:'',stickHold:null,env:null});
  const P=VDP[ph];
  if(!opt.keep){ vdPreset(P.pre); if(P.mod) P.mod(); }
  VD.steps=expand(P.steps); VD.steps.forEach(s=>{ delete s._said; }); VD.enter(0);
  if(!(window.NET&&NET.conn)) VD.seats=VD.demo?{PF:'bot',PM:'bot'}:{PF:VD.role=='PF'?'me':'bot',PM:VD.role=='PM'?'me':'bot'};
  curLes=null; highlight([]); renderLesBar(); setMode(false); if(!ZONES.includes(curView)) showView('home');
  VD.render(true); if(window.NET&&NET.host) NET.push();
};
VD.stop=function(){ VD.rev=false; VD.rv=null; VD.demo=false; clearTimeout(VD.demoT); VD.on=false; S.botStick=false; S.scripted=false; S.trBrake=false; highlight([]); frameScreen(null); VD.render(true); try{speechSynthesis.cancel();}catch(e){} };
VD.enter=function(i){ VD.i=i; VD.t=0; VD.entered=false; VD.saidF=false; VD.botStage=0; VD.botT=0; VD.hiShow=false; VD.warn='';
  const s=VD.steps[i]; VD.latch=s?s.acts.map(()=>false):[]; VD.dirty=true; };
VD.cur=()=>VD.steps[VD.i];
// ---------- Réviser les procédures : on voit le déclencheur, puis on fait la procédure seule ----------
const REVP=[
 {k:'BEFORE START PROCEDURE',st:/^BEFORE START PROCEDURE$/,en:/^BEFORE START CHECK LIST COMPLETE$/,trig:"Les portes sont fermées et le PM a demandé la clairance de mise en route. Le PF appelle « BEFORE START PROCEDURE »."},
 {k:'AFTER START PROCEDURE',st:/^AFTER START PROCEDURE$/,en:/^AFTER START CHECK LIST COMPLETE$/,trig:"Le moteur 1 est stabilisé, le PF a libéré le mécanicien (« … faire le signe à droite, merci et bonne journée ») et le sol a répondu. Le PF appelle « AFTER START PROCEDURE »."},
 {k:'BEFORE TAKE OFF PROCEDURE',st:/^BEFORE TAKE OFF PROCEDURE$/,en:/^BEFORE TAKE OFF CHECK LIST COMPLETE$/,trig:"Autorisé à l'alignement, le PF a fait l'annonce passagers « DÉCOLLAGE IMMINENT ». Le CDB (PM) appelle « BEFORE TAKE OFF PROCEDURE »."},
 {k:'AFTER TAKE OFF PROCEDURE',st:/^AFTER TAKE ?-?OFF PROCEDURE$/,en:/^AFTER TAKE OFF CHECK LIST COMPLETE$/,trig:"Volets rentrés, calage standard affiché (« STANDARD SET »), top de l'OFP (« AT MY TOP … TOP »). Le PF appelle « AFTER TAKE OFF PROCEDURE »."},
 {k:'CLIMB PROCEDURE',st:/^FLIGHT LEVEL ONE HUNDRED$/,en:/^CLIMB PROCEDURE COMPLETE$/,trig:"Passage du niveau 100 en montée : le PM annonce « FLIGHT LEVEL ONE HUNDRED », le PF appelle « CLIMB PROCEDURE, SEAT BELT OFF »."},
 {k:'DESCENT PROCEDURE',st:/^FLIGHT LEVEL ONE HUNDRED$/,en:/^DESCENT CHECK LIST COMPLETE$/,trig:"Passage du niveau 100 en descente : le PM annonce « FLIGHT LEVEL ONE HUNDRED », le PF appelle « DESCENT PROCEDURE »."},
 {k:'AFTER LANDING PROCEDURE',st:/^AFTER LANDING PROCEDURE/,en:/^AFTER LANDING CHECK LIST COMPLETE$/,trig:"La piste est dégagée. Le CDB (PM) appelle « AFTER LANDING PROCEDURE »."},
 {k:'PARKING PROCEDURE',st:/^SET TAXI OFF/,en:/^PARKING CHECK LIST COMPLETE$/,trig:"Arrivée au parking de Bordeaux. Le CDB (PM) annonce « SET TAXI OFF, TRANSPONDER STBY 2000 »."}];
VD.revList=function(){ if(VD._revL) return VD._revL; const out=[]; let ph=0, i0=0;
  const txt=s=>{ try{ return s.s?String(sayText(s)).trim().toUpperCase():''; }catch(e){ return ''; } };
  for(const R of REVP){ let found=null;
    for(let p=ph;p<VDP.length&&!found;p++){ const L=expand(VDP[p].steps);
      for(let i=(p==ph?i0:0);i<L.length;i++){ if(R.st.test(txt(L[i]))){ let e=-1; for(let j=i+1;j<L.length;j++) if(R.en.test(txt(L[j]))){ e=j; break; } if(e<0) continue; /* la procédure continue à l'étape suivante : on la prend là */ found={...R,ph:p,i,e}; break; } } }
    if(found){ out.push(found); ph=found.ph; i0=found.e+1; } }
  return VD._revL=out; };
VD.revStart=function(n,role){ const R=VD.revList()[n]; if(!R) return; VD.demo=false; VD.role=role; VD.start(R.ph);
  for(let j=0;j<R.i;j++){ const s=VD.steps[j]; if(s.clOpen) try{ eclOpen(s.clOpen); }catch(e){} (s.acts||[]).forEach(a=>{ try{ a.doit(); }catch(e){} }); }
  if(S.ecl) S.ecl.mode='menu';
  VD.enter(R.i); VD.rv={n,k:R.k,start:R.i,end:R.e,errs:0}; VD.render(true); };
function revEnd(stopped){ const R=VD.rv; if(!R) return; const upto=stopped?VD.i:R.end+1;
  const list=VD.steps.slice(R.start,R.end+1).map((s,k)=>{ let t=''; try{ t=s.s?String(sayText(s)):''; }catch(e){}
    return {r:s.r,t,a:(s.acts||[]).map(a=>a.txt).filter(Boolean).concat(s.clItem?['VALID sur l\'ECL']:[]),me:seatOf(s.r)=='me',done:R.start+k<upto,env:s.r=='ENV'}; }).filter(x=>!x.env&&(x.t||x.a.length));
  VD.rv=null; VD.on=false; VD.finished=true; S.botStick=false; highlight([]); frameScreen(null); VD.render(true);
  if(window.revDone) revDone(R,{list,stopped:!!stopped}); }
VD.revFinish=()=>{ if(VD.rv) revEnd(true); };
VD.next=function(){ if(VD.rv&&VD.i>=VD.rv.end){ const s=VD.cur(); if(s) VD.log.push({r:s.r,s:s.s?sayText(s):'',a:s.acts.map(a=>a.txt),me:seatOf(s.r)}); revEnd(); return; } const s=VD.cur(); if(s){ VD.log.push({r:s.r,s:s.s?sayText(s):'',a:s.acts.map(a=>a.txt),me:seatOf(s.r)}); if(VD.log.length>40) VD.log.shift(); }
  if(VD.i+1>=VD.steps.length){ VD.finish(); return; } VD.enter(VD.i+1); };
VD.finish=function(){ const P=VDP[VD.ph], sec=Math.round((performance.now()-VD.t0)/1000);
  PROG.vd=PROG.vd||{}; const k=P.id+'_'+VD.role+'_'+VD.lvl, prev=PROG.vd[k];
  if(!prev||VD.hints<prev.h||(VD.hints==prev.h&&sec<prev.s)) PROG.vd[k]={h:VD.hints,s:sec};
  saveProg(); VD.doneMsg=`Phase terminée, ${VD.hints} aide${VD.hints>1?'s':''}.`;
  if(VD.demo && VD.demoOne){ VD.demo=false; VD.demoOne=false; }
  else if(VD.demo && VD.ph+1<VDP.length){ VD.doneMsg='Phase suivante : '+VDP[VD.ph+1].n+'…'; VD.on=false; VD.finished=true; VD.render(true); const nx=VD.ph+1; VD.demoT=setTimeout(()=>{ if(VD.demo) VD.start(nx); },3500); return; }
  if(VD.demo){ VD.demo=false; VD.doneMsg='Vol complet terminé ✓'; }
  VD.on=false; VD.finished=true; S.botStick=false; highlight([]); frameScreen(null); VD.render(true); toast('Phase terminée ✓'); };
VD.say=function(fromRemote){ const s=VD.cur(); if(!s||!VD.on) return;
  if(window.NET&&NET.guest&&!fromRemote){ NET.send({t:'said'}); return; }
  if(s.s && (seatOf(s.r)=='me' || (seatOf(s.r)=='partner'&&fromRemote))) { VD.saidF=true; VD.dirty=true; } };
VD.markSaid=function(){ const s=VD.cur(); if(s&&s.s&&seatOf(s.r)=='me'){ VD.saidF=true; VD.dirty=true; } };
VD.hint=function(){ VD.hiShow=true; VD.hints++; VD.dirty=true; };
VD.onUser=function(id){ VD.dirty=true; };
// commandes attendues de MOI à l'étape en cours (dans l'ordre si l'étape est séquentielle) ; null = pas mon tour / pas de scénario
// commandes attendues de moi : l'étape en cours et, par anticipation, ma prochaine étape d'action
// (on peut agir pendant que l'autre pilote parle ou avant d'avoir cliqué « J'ai annoncé »)
function myNext(){ const out=[]; const s=VD.cur(); if(!s||!VD.on||VD.demo) return out; const L=VD.latch||[];
  for(let j=VD.i;j<VD.steps.length&&j<VD.i+30;j++){ const t=VD.steps[j]; if(t.r=='ENV'&&j>VD.i) break; if(seatOf(t.r)!=='me') continue;
    const ids=[], acts=t.acts||[]; for(let k=0;k<acts.length;k++){ if(j==VD.i&&L[k]) continue; ids.push(...acts[k].ids); if(t.seq) break; }
    if(t.clItem||(t.cl&&j==VD.i)) ids.push('kVALID'); out.push({j,ids}); if(acts.length||t.clItem) break; }
  return out; }
VD.expectIds=function(){ const s=VD.cur(); if(!s||!VD.on||VD.demo) return null; const M=myNext(), ids=[].concat(...M.map(m=>m.ids));
  return ids.length||seatOf(s.r)=='me'?ids:null; };
// une commande d'une étape suivante a été faite : mes annonces intermédiaires sont considérées comme faites
VD.anticipate=function(id){ const b=String(id).replace(/R$/,''); const M=myNext(); const m=M.find(x=>x.ids.includes(id)||x.ids.includes(b)); if(!m) return;
  for(let j=VD.i;j<m.j;j++){ const t=VD.steps[j]; if(seatOf(t.r)=='me'&&!(t.acts&&t.acts.length)&&!t.clItem) t._said=true; } if(m.j>VD.i) VD.dirty=true; };
VD.holdStick=function(x,y){ VD.stickHold={x,y,t:1.1}; };
VD.scriptedNow=()=>S.scripted;

// appelé à chaque pas de simulation (hôte uniquement)
VD.preTick=function(dt){
  // pic ITT au démarrage
  for(const i of [0,1]) if(E[i].lit&&!E[i].run) VD.peak[i]=Math.max(VD.peak[i],E[i].itt);
  // pilotage par l'ordinateur (PF ordinateur, ou pilotage assisté)
  const pfBot = seatOf('PF')=='bot' || (VD.assist && seatOf('PF')=='me');
  if(VD.stickHold){ S.botStick=true; S.stick.x=VD.stickHold.x; S.stick.y=VD.stickHold.y; VD.stickHold.t-=dt; if(VD.stickHold.t<=0){ VD.stickHold=null; S.stick.x=S.stick.y=0; } }
  else if(pfBot && !S.fcp.ap && !S.scripted && S.fd && (S.fcp.lat||S.fcp.vert) && !(S.ac.gnd&&S.ac.ias<20)){
    S.botStick=true;
    let y=clamp((S.fd.pitch-S.ac.pitch)*.35,-1,1), x=S.ac.gnd?0:clamp((S.fd.bank-S.ac.bank)*.06,-1,1);
    if(S.ac.gnd && S.ac.ias<(S.spd.vr||130)-3) y=0;
    S.stick.x=x; S.stick.y=y;
  } else if(S.botStick && !VD.stickHold){ S.botStick=false; S.stick.x=S.stick.y=0; }
  VD.step(dt);
};
VD.step=function(dt){
  const s=VD.cur(); if(!s||!VD.on) return;
  if(s.w && !VD.entered && !s.w()){ VD.waiting=true; return; }   // condition de déclenchement : vérifiée jusqu'à l'entrée dans l'étape
  VD.waiting=false;
  if(!VD.entered){ VD.entered=true; VD.dirty=true;
    if(s.clOpen) eclOpen(s.clOpen);
    if(s.env) VD.envStart(s.env);
    if(VD.demo){ const ids=[...new Set(s.acts.flatMap(a=>a.ids))]; highlight(ids); if(ids[0]) focusCtl(ids[0]); }
    else if(seatOf(s.r)!='bot' && VD.lvl=='deb'){ const ids=[...new Set(s.acts.flatMap(a=>a.ids).concat(s.clItem?['kVALID']:[]))]; highlight(ids); if(ids[0] && seatOf(s.r)=='me') sessFocus(ids[0]); }
    else highlight([]);
  }
  VD.t+=dt;
  s.acts.forEach((a,k)=>{ if(!VD.latch[k]){ if(s.seq && VD.latch.slice(0,k).some(x=>!x)) return; if(a.check()) { VD.latch[k]=true; VD.dirty=true; } } });
  const who=seatOf(s.r);
  if(s.r=='ENV'){ if(!VD.env || VD.env.done){ VD.next(); } return; }
  if(who=='bot'){
    if(VD.botStage==0 && VD.t>0.6){ VD.botStage=1; const txt=s.s?sayText(s):null; if(txt){ VD.speakEnd=performance.now()+speakDur(txt); speak(txt,s.r); } VD.botT=0; VD.dirty=true; }
    if(VD.botStage==1){ VD.botT+=dt;
      const k=VD.latch.indexOf(false);
      if(k>=0 && VD.demo && !VD.shown && a0(s,k)){ VD.shown=true; }
      if(k>=0 && VD.botT>(VD.demo?0.8:1.1) && performance.now()>VD.speakEnd-350){ const a=s.acts[k]; if(VD.demo&&a.ids[0]) focusCtl(a.ids[0]); pilotReach(s.r,a.ids); a.doit(); flashIds(a.ids); VD.botT=0; VD.shown=false; if(a.check()) VD.latch[k]=true; }
      if(s.clItem && VD.botT>0.8 && performance.now()>VD.speakEnd-350){ if(!eclItemOk(s)){ const [id,k2]=s.clItem; if(!S.ecl.list||S.ecl.list.id!=id) eclOpen(id); S.ecl.idx=k2; S.ecl.mode='list'; eclKey('VALID'); flashIds(['kVALID']); VD.botT=-1.2;
            if(!eclItemOk(s)){ VD.warn='Item non conforme : corrigez la configuration de l\'avion, l\'ordinateur revalidera.'; VD.dirty=true; } } }
      const actsOk=VD.latch.every(Boolean) && (!s.clItem||eclItemOk(s));
      if(actsOk && performance.now()>VD.speakEnd+250) VD.next();
    }
    return;
  }
  // humain (moi ou partenaire)
  if(s._said && !(s.acts&&s.acts.length) && !s.clItem && VD.t>0.15){ VD.next(); return; }
  if(s.cl && !s.clItem && !(s.acts&&s.acts.length)){
    const nx=VD.steps.slice(VD.i+1).find(x=>x.clItem);
    if(nx && eclItemOk(nx) && VD.t>0.15){ VD.next(); return; }                    // item déjà validé : on passe à l'item suivant
    const txt=s.s?sayText(s):''; if(!VD.rv && VD.t>(txt?speakDur(txt)/1000:0)+0.5){ VD.next(); return; }   // le temps de le dire, puis on enchaîne (en révision : à votre rythme)
    if(VD.rv && VD.saidF){ VD.next(); return; }
    return; }
  // vérification visuelle (N2, N1, FUEL FLOW, ITT, OIL PRESSURE, LOC STAR, POSITIVE CLIMB…) : pas d'action, on regarde l'instrument.
  // La condition est remplie (sinon on attend plus haut) : on laisse le temps de l'annoncer puis on enchaîne seul.
  if(s.w && s.s && !(s.acts&&s.acts.length) && !s.clItem){ const txt=sayText(s); if(VD.saidF || VD.t>(txt?speakDur(txt)/1000:0)+0.6) VD.next(); return; }
  const actsOk=VD.latch.every(Boolean) && (!s.clItem||eclItemOk(s));
  // à distance : dès que l'action attendue est faite (commande, check-list), on passe tout seul à l'étape suivante
  // dès que l'action attendue est faite (commande, check-list), on passe tout seul à l'étape suivante (seul ou à distance)
  const remoteAuto=!!((s.acts&&s.acts.length)||s.clItem);
  const sayOk=!s.s || VD.saidF || remoteAuto;
  if(actsOk && sayOk && VD.t>(remoteAuto&&!VD.saidF?0.8:0.25)) VD.next();
};

// ---------- Évolution scénarisée (approche) ----------
VD.envStart=function(e0){
  const e={}; for(const k in e0) e[k]=(typeof e0[k]=='function'&&k!='p')?e0[k]():e0[k];
  const a=S.ac; VD.env={d:e.d||4,t:0,from:{alt:a.alt,ias:a.ias,hdg:a.hdg,pitch:a.pitch,x:a.x,y:a.y},to:e,done:false};
  if(e.p){ const p=typeof e.p=='function'?e.p():e.p; VD.env.p=p; VD.env.brg=wrap360(Math.atan2(p.x-a.x,p.y-a.y)/D2R);
    // l'avion a déjà dépassé ce point (annonces plus longues que prévu) : on ne revient pas en arrière
    if(!a.gnd && !e.gnd && /^LOC/.test(S.fcp.lat||'') && RWY&&RWY.thr && Math.hypot(p.x-RWY.thr.x,p.y-RWY.thr.y)>Math.hypot(a.x-RWY.thr.x,a.y-RWY.thr.y)+0.03 && Math.abs(angDiff(VD.env.brg,a.hdg))>100){ VD.env.p=null; VD.env.behind=true; if(/^GS/.test(S.fcp.vert||'')) e.alt=null; e.hdg=null; } }
  if(e.fma) Object.assign(S.fcp,e.fma);
  if(e.gnd){ }
};
VD.envTick=function(dt){
  const e=VD.env, a=S.ac; if(!e||e.done||e.behind){ if(e&&!e.done&&e.behind){ e.t+=dt; const f=Math.min(1,e.t/e.d); if(e.to.ias!=null){ const ni=e.from.ias+(e.to.ias-e.from.ias)*f; a.iasRate=(ni-a.ias)/dt; a.ias=ni; } if(f>=1) e.done=true; } const k=finalPace(); moveAc(dt*k); glideHold(dt*k); return; }
  e.t+=dt; const f=Math.min(1,e.t/e.d), L=(k)=> e.to[k]!=null ? e.from[k]+(e.to[k]-e.from[k])*f : null;
  if(e.to.alt!=null){ const na=L('alt'); a.vs=(na-a.alt)/dt*60; a.alt=na; } else if(e.to.vs!=null){ a.vs=e.to.vs; a.alt=Math.max(RWY.elev,a.alt+a.vs*dt/60); } else a.vs=0;
  if(e.to.ias!=null){ const ni=L('ias'); a.iasRate=(ni-a.ias)/dt; a.ias=ni; } else a.iasRate=0;
  if(e.to.hdg!=null) a.hdg=wrap360(e.from.hdg+angDiff(e.to.hdg,e.from.hdg)*f);
  else if(e.p && Math.hypot(e.p.x-e.from.x,e.p.y-e.from.y)>0.05){ const k=Math.min(1,e.t/Math.min(2.5,e.d*.4)); a.hdg=wrap360(e.from.hdg+angDiff(e.brg,e.from.hdg)*k); }
  if(e.to.pitch!=null) a.pitch=L('pitch'); else a.pitch=a.gnd?0:clamp(2.5+a.vs/1000,-4,8);
  a.bank=0;
  if(e.p){ const sig=atmo(a.alt).sig; a.tas=a.ias/Math.sqrt(sig); a.v=a.tas*KT; a.gs=a.tas; a.mach=a.v/340; a.x=e.from.x+(e.p.x-e.from.x)*f; a.y=e.from.y+(e.p.y-e.from.y)*f; } else moveAc(dt);
  if(f>=1){ e.done=true; if(e.to.gnd){ a.gnd=true; a.vs=0; } }
};
// en finale, entre deux segments scriptés : l'avion ralentit sa progression avant le point suivant pour laisser le temps aux annonces
function finalPace(){ const a=S.ac; if(a.gnd||!S.scripted||!/^LOC/.test(S.fcp.lat||'')||!RWY||!RWY.thr) return 1;
  const nx=VD.steps.slice(VD.i+1).find(s=>s.env&&s.env.p); if(!nx) return 1;
  let p=nx.env.p; try{ p=typeof p=='function'?p():p; }catch(e){ return 1; } if(!p) return 1;
  const T=RWY.thr, rem=Math.hypot(a.x-T.x,a.y-T.y)-Math.hypot(p.x-T.x,p.y-T.y); return clamp(rem/0.6,0.06,1); }
// entre deux segments scriptés, sur le glide : l'avion reste sur le plan à 3° au lieu de voler en palier
function glideHold(dt){ const a=S.ac; if(a.gnd||!/^GS/.test(S.fcp.vert||'')||!RWY||!RWY.thr) return;
  const d=Math.hypot(a.x-RWY.thr.x,a.y-RWY.thr.y), want=RWY.elev+50+d*318; if(want<a.alt){ const na=Math.max(want,a.alt-1500*dt/60*Math.max(1,(a.gs||140)/140)); a.vs=(na-a.alt)/dt*60; a.alt=na; } }
function moveAc(dt){ const a=S.ac, sig=atmo(a.alt).sig; a.tas=a.ias/Math.sqrt(sig); a.v=a.tas*KT; a.gs=a.tas; a.alpha=4;
  a.x+=a.gs*KT*Math.sin(a.hdg*D2R)*dt/NM; a.y+=a.gs*KT*Math.cos(a.hdg*D2R)*dt/NM; a.mach=a.v/340; }

// ---------- Situations propres au vol développé ----------
function vdPreset(k){
  const base={climb:'fl100',fl235:'fl100',cruise:'fl100',app:'fl100',mins:'fl100',landed:'parked'}[k]||k;
  preset(base);
  const a=S.ac;
  if(k=='climb'){ Object.assign(a,{alt:5600,gnd:false,hdg:54,pitch:6}); a.v=230*KT; S.dcp.std=true; S.fcp.alt=25000; S.fcp.vert='CLB'; S.fcp.spd=250; S.fcp.lat='NAV'; S.fms.wi=4;
    S.c.apuPwr='ON'; S.apu={st:'avail',rpm:100,egt:470,t:0}; S.c.apuLcv=true; S.c.b10Iso=true; S.c.b10L=false; S.c.b10R=false; S.c.seatBelt='ON'; S.c.lLandL=S.c.lLandR='ON'; S.thr=[.89,.89]; S.ecl.done.ATO=0; }
  if(k=='fl235'){ Object.assign(a,{alt:23200,hdg:54,pitch:4}); a.v=250*KT/Math.sqrt(atmo(23200).sig); S.fcp.alt=25000; S.fcp.vert='CLB'; S.fcp.spd=250; S.fcp.mach=false; S.thr=[.89,.89]; S.dcp.std=true; S.c.seatBelt='OFF'; }
  if(k=='cruise'){ Object.assign(a,{alt:25000,hdg:54,pitch:2}); a.v=0.74*340.3*Math.sqrt((288.15-1.98*25)/288.15); S.fcp.alt=25000; S.fcp.vert='ALT'; S.fcp.holdAlt=25000; S.fcp.mach=true; S.fcp.machV=74; S.thr=[.83,.83]; S.dcp.std=true; S.c.seatBelt='OFF';
    S.dcp.minOn=true; S.dcp.dh=200; S.elev=500; S.ecl.done.DES=0; }
  if(k=='app'||k=='mins'){ S.scripted=true; S.dcp.minOn=true; S.dcp.dh=200; S.dcp.std=true; S.dcp.qnh=1010; S.c.seatBelt='ON'; S.c.lLandL=S.c.lLandR='ON';
    const p=off(RWY.thr,120,16); Object.assign(a,{x:p.x,y:p.y,alt:8000,hdg:300,pitch:2,ias:220,vs:0,gnd:false}); S.fcp.alt=8000; S.fcp.vert='ALT'; S.fcp.holdAlt=8000; S.fcp.lat='HDG'; S.fcp.hdg=300; S.fcp.mach=false; S.fcp.spd=220; S.thr=[.6,.6]; S.c.flaps='0'; S.flapPos=0; S.gearLever='UP'; S.gearPos=0; S.dcp.nd=1;
    S.spd.v2=140; S.elev=RWY.elev; S.ecl.done.APP=S.ecl.done.LDG=0; }
  if(k=='mins'){ const p=off(RWY.thr,120,0.8); Object.assign(a,{x:p.x,y:p.y,alt:200+RWY.elev,ias:140,vs:-700,hdg:300}); a.v=140*KT; S.c.flaps='FULL'; S.flapPos=45; S.gearLever='DOWN'; S.gearPos=1; S.c.lTaxi='ON';
    S.dcp.std=false; S.fcp.lat='LOC'; S.fcp.vert='GS'; S.fcp.latArm=''; S.fcp.vertArm2=''; S.fcp.alt=2500; S.fcp.spd=140; S.thr=[.5,.5]; S.ecl.done.LDG=1;
    // la remise de gaz se fait avec le modèle de vol : on rend la main à la physique au TOGA
    VD.gaArm=true; }
  if(k=='landed'){ Object.assign(a,{x:RWY.thr.x-0.5,y:RWY.thr.y+0.4,hdg:120,gnd:true,v:8*KT}); S.c.apuPwr='ON'; S.apu={st:'avail',rpm:100,egt:470,t:0}; S.c.apuGen='ON'; S.c.lTaxi='ON'; S.c.lLandL=S.c.lLandR=S.c.lStrobe='ON';
    S.c.flaps='2'; S.flapPos=20; S.c.rdMode='WX'; S.c.wshL=S.c.wshR=S.c.probL=S.c.probR='ON'; S.c.pbrake='OFF'; S.ecl.done.ALDG=S.ecl.done.PARK=0; }
  S.c.bFD1=S.fcp.fd1; S.c.bFD2=S.fcp.fd2;
}
// TOGA en remise de gaz : retour au modèle de vol
const _toga=togaBtn; togaBtn=function(){ _toga(); if(S.scripted && VD.gaArm){ S.scripted=false; VD.gaArm=false; S.ac.v=S.ac.ias*KT; S.ac.gam=-0.02; } };
ACT.toga=()=>togaBtn();

// ---------- Voix de synthèse ----------
const TTS={ok:'speechSynthesis' in window};
function isFr(t){ return /[ÉÈÀÇÊÔÛÎéèàçêôûî]|^(LE |NOUS |TU |BIEN |JE |BLOC |CHRONO |PIC |DÉ|DERNIER|MONTPELLIER SOL|BIARRITZ SOL|ON )|ATTERRISSAGE|\b(LA|LES|DES|EST|SONT|NOUS|VOUS|BONJOUR|BONSOIR|MESDAMES|MESSIEURS|PASSAGERS|PORTES|POUR|AVEC|MERCI|CABINE|PISTE|NIVEAU|PARKING|CARBURANT|ATTENTE|COMMANDANT|VOICI|PNC)\b/.test(t); }
function speakDur(t){ return VD.voice&&TTS.ok ? 700+t.length*62 : 900+t.length*25; }
function voiceFor(fr){ const v=speechSynthesis.getVoices(); return fr ? (v.find(x=>/fr[-_]FR/i.test(x.lang))||v.find(x=>/^fr/i.test(x.lang))) : (v.find(x=>/en[-_]GB/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))); }
function speak(txt,who){
  window.VOXBUSY=performance.now()+speakDur(txt)+600;
  if(window.NET&&NET.host&&NET.conn) NET.send({t:'speak',txt,who});
  if(!VD.voice||!TTS.ok) return;
  try{ const fr=isFr(txt), u=new SpeechSynthesisUtterance(txt.replace(/\s*\([^)]*\)/g,'').replace(/\bON\b(?=\s*(?:$|[,.;:!?)]))/g,fr?'aune':'ON').replace(/\.\.\./g,', ').toLowerCase()); const v=voiceFor(fr); if(v) u.voice=v; u.lang=fr?'fr-FR':'en-GB';
    u.rate=who=='AVION'?1.1:1.05; u.pitch=who=='AVION'?0.6:(who=='SOL'?0.9:1.05); speechSynthesis.speak(u); }catch(e){}
}
function flashIds(ids){ ids.forEach(id=>$$(`.ctl[data-id="${id}"],[data-tg="${id}"]`).forEach(el=>{ el.classList.remove('botfx'); void el.offsetWidth; el.classList.add('botfx'); })); }

// ---------- Interface ----------
const ROLEFR={PF:'PF',PM:'PM',SOL:'Sol',AVION:'Avion',ENV:'',ATC:'Contrôle',ATIS:'ATIS',PNC:'PNC (cabine)',AGENT:'Agent de piste'};
function vdCard(){
  const c=$('#vdCard'); if(!c) return;
  if(!VD.on && !VD.finished){ c.style.display='none'; return; }
  c.style.display='block';
  const P=VDP[VD.ph];
  if(!VD.on){ c.innerHTML=`<div class="lh">Vol développé · ${esc(P.n)}</div><p><b>Terminé ✓</b> ${esc(VD.doneMsg||'')}</p><div><button class="ibtn pri" data-vd="again">Recommencer</button>${VD.ph+1<VDP.length?'<button class="ibtn" data-vd="nextph">Phase suivante</button>':''}<button class="ibtn" data-vd="close">Fermer</button></div>`; return; }
  const s=VD.cur(), n=VD.steps.length, who=s?seatOf(s.r):'', mine=who=='me', deb=VD.lvl=='deb';
  const logH=VD.log.slice(-4).map(l=>`<div class="vl ${l.me=='me'?'me':''}"><b>${ROLEFR[l.r]||l.r}</b> ${l.s?'« '+esc(l.s)+' »':''}${l.a.length?' <i>'+esc(l.a.join(' · '))+'</i>':''}</div>`).join('');
  let body='';
  if(!s){ body=''; }
  else if(VD.waiting){ body=`<div class="vwait">⏳ En attente : <b>${esc(s.wt||'condition')}</b>${s.ff?' <button class="ibtn" data-vd="ff">⏩ Avancer</button>':''}</div>`; }
  else if(s.r=='ENV'){ body=`<div class="vwait">✈ ${esc((s.env&&s.env.n)||s.n||'L\'avion évolue…')}</div>`; }
  else if(who=='bot'){ const txt=s.s?sayText(s):''; body=`<div class="vbot"><b>${ROLEFR[s.r]} (ordinateur)</b>${txt?' 🔊 « '+esc(txt)+' »':''}${s.acts.length?'<br><i>'+esc(s.acts.map(a=>a.txt).join(' · '))+'</i>':''}${s.n?'<br><small>'+esc(s.n)+'</small>':''}</div>`; }
  else if(who=='partner'){ const txt=s.s?sayText(s):''; body=`<div class="vbot"><b>${s.r} (votre binôme)</b> ${deb&&txt?'doit annoncer « '+esc(txt)+' »':'à son tour…'}${deb&&s.acts.length?'<br><i>'+esc(s.acts.map(a=>a.txt).join(' · '))+'</i>':''}</div>`; }
  else {
    const txt=s.s?sayText(s):null, show=deb||VD.hiShow;
    body=`<div class="vme"><div class="vrole">À vous · ${s.r}${s.wt?' · '+esc(s.wt):''}</div>
      ${txt?(show?`<div class="vcall">« ${esc(txt)} »</div>`:'<div class="vcall hid">Annonce à faire…</div>'):''}
      ${s.acts.length?`<ul class="vacts">${s.acts.map((a,k)=>`<li class="${VD.latch[k]?'ok':''}">${VD.latch[k]?'✓':'○'} ${show?esc(a.txt):'action à faire'}</li>`).join('')}</ul>`:''}
      ${s.clItem?`<ul class="vacts"><li class="${eclItemOk(s)?'ok':''}">${eclItemOk(s)?'✓':'○'} ${show?'VALID sur l\'ECL (pupitre)':'action à faire'}</li></ul>`:''}
      ${s.n&&show?`<small>${esc(s.n)}</small>`:''}
      <div class="vbtns">${txt&&!VD.saidF?'<button class="ibtn pri" data-vd="said">J\'ai annoncé ✓ <kbd>Espace</kbd></button>':''}${VD.rv?'<button class="ibtn" data-vd="revfin">Terminer · voir la solution</button>':''}${!deb&&!VD.hiShow?'<button class="ibtn" data-vd="hint">? Aide</button>':''}
       ${s.acts.some(a=>a.spec=='brk')&&!S.trBrake?'':s.acts.some(a=>a.spec=='brk')?'<button class="ibtn" data-vd="brk">Relâcher les freins</button>':''}
       ${s.acts.some(a=>/^rev/.test(a.spec))?'<button class="ibtn" data-vd="rev">'+(VD.rev?'Désarmer':'Armer')+' les reverses</button>':''}
       ${s.acts.map((a,k)=>a.btn&&!VD.latch[k]?`<button class="ibtn" data-vd="act${k}">${esc(a.btn)}</button>`:'').join('')}
       ${deb&&s.acts.length?'<button class="ibtn" data-vd="show">Montrer</button>':''}</div></div>`;
  }
  c.innerHTML=`<div class="lh"><span>▶ ${VD.demo?'Démonstration':'Vol développé'} · ${esc(P.n)}</span><span class="lhr">${VD.demo?'PF (voix féminine) et PM (voix masculine) joués par l\'ordinateur':'vous êtes <b>'+VD.role+'</b> · '+(VD.lvl=='deb'?'débutant':'confirmé')} · ${VD.i}/${n}</span><progress max="${n}" value="${VD.i}"></progress><button data-vd="min">${VD.min?'▴':'▾'}</button></div>
   ${VD.min?'':`<div class="vrow"><div class="vlog">${logH||'<div class="vl">Début de la phase…</div>'}</div><div class="vmain">${body}${VD.warn?`<div class="vwarn">${esc(VD.warn)}</div>`:''}</div><div class="vside"><button class="ibtn" data-vd="pause">${S.paused?'▶ Reprendre':'❚❚ Pause'}</button><button class="ibtn" data-vd="again">↺ Recommencer</button><button class="ibtn" data-vd="stop">■ Arrêter</button></div></div>`}`;
}
document.addEventListener('click',e=>{ const b=e.target.closest('[data-vd]'); if(!b) return; const k=b.dataset.vd;
  if(window.NET&&NET.guest&&(['said','hint','brk','rev','ff','again','stop','nextph'].includes(k)||/^act\d/.test(k))){ NET.send({t:'vd',k}); if(k=='hint'){VD.hiShow=true;vdCard();} return; }
  vdCmd(k); });
function vdCmd(k){ const s=VD.cur();
  if(k=='said') VD.markSaid();
  if(k=='revfin'){ VD.revFinish(); return; }
  if(/^act\d/.test(k)&&s){ const a=s.acts[+k.slice(3)]; if(a){ a.doit(); } }
  if(k=='hint') VD.hint(); if(k=='brk') S.trBrake=false; if(k=='rev') VD.rev=!VD.rev;
  if(k=='ff'&&s&&s.ff) s.ff(); if(k=='show'&&s){ const ids=s.acts.flatMap(a=>a.ids); if(ids[0]) focusCtl(ids[0]); }
  if(k=='pause') togglePause(); if(k=='again') VD.start(VD.ph); if(k=='stop'){ VD.stop(); VD.finished=false; }
  if(k=='close'){ VD.finished=false; } if(k=='nextph') VD.start(VD.ph+1); if(k=='min'){ VD.min=!VD.min; }
  VD.dirty=true; vdCard(); }
VD.render=function(force){ if(force||VD.dirty){ VD.dirty=false; vdCard(); } };

function renderVD(){
  const B=$('#v-vd'), best=k=>PROG.vd&&PROG.vd[k];
  B.innerHTML=`<div class="card" style="border-top-color:#c026a8"><h3>Réglages <span class="pill p-b">Mémento chapitre 6</span></h3>
   <div class="vset">
    <div><b>Votre rôle</b><div class="seg2" data-set="role"><button data-v="PF" class="${VD.role=='PF'?'on':''}">PF · place droite</button><button data-v="PM" class="${VD.role=='PM'?'on':''}">PM · place gauche</button><button data-v="BOTH" class="${VD.role=='BOTH'?'on':''}" title="L'ordinateur joue le PF et le PM : vous regardez et écoutez">Les deux · je regarde</button></div></div>
    <div><b>Niveau</b><div class="seg2" data-set="lvl"><button data-v="deb" class="${VD.lvl=='deb'?'on':''}">Débutant</button><button data-v="conf" class="${VD.lvl=='conf'?'on':''}">Confirmé</button></div></div>
    <div><b>Options</b><label class="chk"><input type="checkbox" data-opt="voice" ${VD.voice?'checked':''}> Voix de l'ordinateur</label><label class="chk"><input type="checkbox" data-opt="assist" ${VD.assist?'checked':''}> Trajectoire tenue par l'ordinateur quand je suis PF</label></div>
   </div>
   <p class="note" style="font-size:14px">Débutant : votre annonce s'affiche dans un cartouche vert, à lire à voix haute, et les commandes à actionner clignotent. Confirmé : vous annoncez seul ; le bouton « ? Aide » montre l'annonce et les actions (compté dans le score). L'ordinateur joue l'autre pilote : il annonce à voix haute et agit en cabine (contour bleu). <kbd>Espace</kbd> = « j'ai annoncé ».</p></div>
   <div class="card" style="border-top-color:#1f8a5a"><h3>▶ Démonstration : vol complet commenté</h3>
     <p style="font-size:14.5px">L'ordinateur joue les deux pilotes, du before start au parking : <b>voix féminine pour le PF</b>, <b>voix masculine pour le PM</b>. Chaque action est montrée sur la bonne page du cockpit avant d'être faite, et chaque annonce est dite et affichée. Idéal pour voir et entendre le vol développé avant de le pratiquer.</p>
     <div class="vset"><div><b>Voix PF (femme)</b><select id="vVoiceF" class="vsel"></select> <button class="ibtn" data-vt="PF">▶ Tester</button></div>
      <div><b>Voix PM (homme)</b><select id="vVoiceM" class="vsel"></select> <button class="ibtn" data-vt="PM">▶ Tester</button></div>
      <div><b>Débit</b><input type="range" id="vRate" min="0.8" max="1.2" step="0.05" value="${VD.rate||1}" style="width:100%"><small>Plus lent ↔ plus rapide</small></div></div>
     <p class="note" style="font-size:13px">Voix les plus naturelles : <b>Microsoft Edge</b> (voix « Natural » : Ava, Jenny, Sonia / Andrew, Guy, Ryan), ou <b>Safari sur Mac / iPad</b> après avoir téléchargé une voix « Premium » ou « Améliorée » (Réglages > Accessibilité > Contenu énoncé > Voix). Les phrases en français (sol, PA) utilisent une voix française.</p>
     <button class="ibtn pri" id="vDemo">▶ Lancer le vol complet</button> <button class="ibtn" id="vDemoTo">▶ Exemple : le décollage</button> <button class="ibtn" id="vDemoPh">▶ Démontrer seulement une phase…</button></div>
   <div class="lgrid">${VDP.map((p,i)=>{ const b=best(p.id+'_'+VD.role+'_'+VD.lvl); return `<button class="les ${b?'done':''}" data-ph="${i}"><b>${i+1}. ${esc(p.n)}${b?' ✓':''}</b><span>${esc(p.s)}${b?` · record ${b.h} aide${b.h>1?'s':''}, ${Math.floor(b.s/60)}'${pad(b.s%60,2)}`:''}</span></button>`; }).join('')}</div>
   <p class="note">Les annonces et la répartition PF/PM suivent les tableaux du mémento (PM en place gauche, PF en place droite ; CDB à gauche et OPL à droite au roulage et au parking). Les réponses du sol et la phraséologie ATC sont des exemples. L'approche ILS est scénarisée (l'avion suit la trajectoire tout seul) ; la remise de gaz repasse sur le modèle de vol au TOGA.</p>`;
  B.querySelectorAll('[data-set] button').forEach(b=>b.onclick=()=>{ VD[b.parentElement.dataset.set]=b.dataset.v; try{localStorage.setItem('cbjVD',JSON.stringify({role:VD.role,lvl:VD.lvl,voice:VD.voice,assist:VD.assist}));}catch(e){} renderVD(); });
  B.querySelectorAll('[data-opt]').forEach(i=>i.onchange=()=>{ VD[i.dataset.opt]=i.checked; try{localStorage.setItem('cbjVD',JSON.stringify({role:VD.role,lvl:VD.lvl,voice:VD.voice,assist:VD.assist}));}catch(e){} });
  fillVoices();
  const sv=()=>{ try{localStorage.setItem('cbjVD',JSON.stringify({role:VD.role,lvl:VD.lvl,voice:VD.voice,assist:VD.assist,voiceF:VD.voiceF,voiceM:VD.voiceM,rate:VD.rate}));}catch(e){} };
  $('#vVoiceF').onchange=e=>{ VD.voiceF=e.target.value; sv(); }; $('#vVoiceM').onchange=e=>{ VD.voiceM=e.target.value; sv(); }; $('#vRate').oninput=e=>{ VD.rate=+e.target.value; sv(); };
  B.querySelectorAll('[data-vt]').forEach(b=>b.onclick=()=>{ VD.voice=true; speechSynthesis.cancel(); speak(b.dataset.vt=='PF'?'Set takeoff thrust. Gear up. Flaps one.':'Takeoff thrust set. Positive climb. V one.',b.dataset.vt); });
  $('#vDemo').onclick=()=>{ audioInit(); VD.voice=true; VD.demo=true; VD.demoOne=false; VD.start(0); };
  $('#vDemoTo').onclick=()=>{ const i=VDP.findIndex(p=>/^(bz_)?to$/.test(p.id)); if(i<0) return; audioInit(); VD.voice=true; VD.demo=true; VD.start(i); VD.demoOne=true; };
  $('#vDemoPh').onclick=()=>{ VD.pickDemo=!VD.pickDemo; toast(VD.pickDemo?'Cliquez maintenant sur la phase à démontrer':'Choix annulé'); };
  B.querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>{ if(VD.role=='BOTH'){ audioInit(); VD.voice=true; VD.demo=true; VD.start(+b.dataset.ph); VD.demoOne=true; return; } if(VD.pickDemo){ VD.pickDemo=false; audioInit(); VD.voice=true; VD.demo=true; VD.start(+b.dataset.ph); VD.demoOne=true; return; } VD.demo=false; audioInit(); if(TTS.ok){ try{ speechSynthesis.speak(new SpeechSynthesisUtterance('')); }catch(e){} } VD.start(+b.dataset.ph); });
}
try{ Object.assign(VD,JSON.parse(localStorage.getItem('cbjVD')||'{}')); }catch(e){}
function fillVoices(){ const V=(()=>{ try{ return speechSynthesis.getVoices(); }catch(e){ return []; } })().filter(x=>/^en/i.test(x.lang)); const F=$('#vVoiceF'), M=$('#vVoiceM'); if(!F||!M) return;
  const opt=(sel,kind)=>{ const cur=(window.pickVoice&&pickVoice(kind))||{}; sel.innerHTML=V.length?V.map(x=>`<option value="${esc(x.name)}" ${x.name==cur.name?'selected':''}>${esc(x.name)} (${x.lang})</option>`).join(''):'<option>Aucune voix anglaise trouvée</option>'; };
  opt(F,'F'); opt(M,'M'); }
if(TTS.ok) speechSynthesis.onvoiceschanged=()=>{ if(curView=='vd') fillVoices(); };
