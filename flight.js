// ===================== VOL BIARRITZ → BORDEAUX (MT 200 DU) =====================
// Données d'entraînement simplifiées : LFBD d'après l'AIP (seuils, altitude), arrivée et ILS 23 schématisés.
const BD={cs:'MT 200 DU', flt:'MT200', pax:44, fl:140, atis:'ROMEO', qnh:1016, xpdr:'5214', zfw:17700, block:2600};
(function(){
  const F=(n,p,t,f)=>NDB.F[n]={n,p,t,f};
  const thr23=LL(44.8387,-0.7010), thr05=LL(44.8191,-0.7290), thr11=LL(44.8316,-0.7292), thr29=LL(44.8254,-0.6999), ARP=LL(44.8287,-0.7154);
  F('BMC',LL(44.8330,-0.7170),'VOR','115.65');
  F('VAVIX',LL(44.283,-0.643),'WPT');                    // sur le RDL 040 SSN, 33 NM au sud de BMC
  const CL=d=>off(thr23,46,d), side=(p,d)=>off(p,136,d);
  F('BD610',side(CL(2),7),'WPT'); F('BD620',side(CL(13),7),'WPT'); F('CI23',CL(13),'WPT'); F('FI23',CL(9.4),'WPT');
  NDB.AP.LFBD={n:'LFBD',p:ARP,elev:162,ta:5000,rwys:{'23':{p:thr23,hdg:226,elev:151},'05':{p:thr05,hdg:46,elev:160},'11':{p:thr11,hdg:107,elev:153},'29':{p:thr29,hdg:287,elev:160}},
    sids:{}, stars:{VAVI1Z:{legs:[['VAVIX',null,{alt:'FL140'}],['BD610',null,{alt:'5000A'}],['BD620',null,{alt:'4000'}]]}},
    apps:{ILS23:{rwy:'23',legs:[['CI23',null,{alt:'3000'}],['FI23',null,{alt:'3000'}],['RW23',thr23,{alt:'200'}]]}}};
  F('LFBD',ARP,'ARPT');
  NDB.CO.BIQBOD1={orig:'LFBZ',dest:'LFBD',enr:['VAVIX']};
  Object.assign(BD,{thr:thr23,arp:ARP,len:1.674,stand:LL(44.8302,-0.7055),standHdg:315});
  // dégagement de la 23 (côté aérogare, sud-est) puis roulage au poste
  const ex=off(thr23,226,0.95); BD.exitRw=ex; BD.exitTw=off(ex,136,0.08); BD.tw1=off(BD.exitTw,90,0.18); BD.tw2=off(BD.stand,135,0.06);
  // la SID VAVIX 3W de Biarritz rejoint le VAVIX réel
  NDB.F.VAVIX.p=LL(44.283,-0.643);
})();
const BDRWY={thr:BD.thr,hdg:226,len:1.674,elev:151};
const MPL_SETAIRPORT=setAirport;
setAirport=function(k){ if(k=='LFBD'){ Object.assign(RWY,BDRWY,{thr:Object.assign({},BD.thr)}); Object.assign(DER,off(RWY.thr,RWY.hdg,RWY.len)); VOR1.n='BMC'; VOR1.p=NDB.F.BMC.p; } else MPL_SETAIRPORT(k); };

function bdRoute(){ const r=newRte(); Object.assign(r,{co:'BIQBOD1',orig:'LFBZ',dest:'LFBD',rwy:'27',sid:'VAVI3W',star:'VAVI1Z',app:'ILS23',enr:['VAVIX']}); rebuild(r); setActive(r); S.fms.rx=null; S.fms.rm=null; S.fms.wi=1; }
const CL23=d=>off(BD.thr,46,d), GPd=d=>Math.round(BDRWY.elev+50+d*318);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// ---------- Cheminements de roulage (NM, repère local) ----------
const TX={};
(function(){
  const t27=BZ.thr, t09=off(t27,269,1.21), mid={x:(t27.x+t09.x)/2,y:(t27.y+t09.y)/2}, taxiN=off(mid,358,0.108);
  const C=off(t27,330,0.0864), B0=off(t27,300,0.0864), B={x:B0.x+(taxiN.x-B0.x)*.2,y:B0.y+(taxiN.y-B0.y)*.2};
  const rwIn={x:t27.x+(t09.x-t27.x)*.04,y:t27.y+(t09.y-t27.y)*.04};
  TX.hp27={path:[off(BZ.stand,180,0.03),taxiN,B,C,BZ.hp27],hdg:150,name:'point d\'attente piste 27'};
  TX.lineup={path:[rwIn,off(rwIn,269,0.06)],hdg:269,name:'alignement piste 27',kt:8};
  TX.stand={path:[BD.exitTw,BD.tw1,BD.tw2,BD.stand],hdg:BD.standHdg,name:'poste de stationnement'};
})();
function taxiGo(k){ const t=TX[k]; S.tx={k,path:t.path.map(p=>({x:p.x,y:p.y})),i:0,hdg:t.hdg,name:t.name,maxKt:t.kt||0}; S.c.pbrake='OFF'; S.trBrake=false; S.bzTaxi=null; }
function taxiEnd(){ const t=S.tx; if(!t) return; const e=t.path[t.path.length-1]; Object.assign(S.ac,{x:e.x,y:e.y,hdg:t.hdg,v:0}); const k=t.k; S.tx=null; if(k=='lineup'){ S.c.pbrake='OFF'; S.trBrake=true; } else S.c.pbrake='ON'; VD.dirty=true; }
if(S.taxiKt==null) S.taxiKt=15;
function taxiTick(dt){ const t=S.tx, a=S.ac; if(!t||!a.gnd) return;
  const last=t.path.length-1; let g=t.path[t.i], d=dist(a,g);
  if(t.i<last && d<0.014){ t.i++; g=t.path[t.i]; d=dist(a,g); }
  if(t.i==last && d<0.006){ a.hdg=wrap360(a.hdg+clamp(angDiff(t.hdg,a.hdg),-15*dt,15*dt)); a.v=Math.max(0,a.v-2*dt); if(a.v<0.3&&Math.abs(angDiff(t.hdg,a.hdg))<3) taxiEnd(); return; }
  const b=brgAB(a,g); let want=S.taxiKt; if(t.maxKt) want=Math.min(want,t.maxKt);
  const nx=t.path[t.i+1]; if(nx && d<0.05){ const turn=Math.abs(angDiff(brgAB(g,nx),brgAB(a,g))); if(turn>30) want=Math.min(want,10); }
  if(Math.abs(angDiff(b,a.hdg))>35) want=Math.min(want,7);
  if(t.i==last) want=Math.min(want,Math.max(3,d*400));
  const cur=a.v/KT, acc=want>cur?1.5:-3; let nv=cur+acc*dt; if((acc>0&&nv>want)||(acc<0&&nv<want)) nv=want; a.v=Math.max(0,nv)*KT;
  const rate=clamp(6+cur*1.3,6,26); a.hdg=wrap360(a.hdg+clamp(angDiff(b,a.hdg),-rate*dt,rate*dt));
}

// ---------- Situations de départ (presets) ----------
const vdPresetBZ=vdPreset;
vdPreset=function(k){ S.cabinOk=false; if(/^bd/.test(k)) bdPreset(k); else vdPresetBZ(k); if(/(hp|lineup)$/.test(k)) S.cabinOk=true; };
function bdFms(){ S.fms.flt=BD.flt; bdRoute(); }
function bdPreset(k){
  S.tx=null;
  const mapBZ={bdcold:'bzcold',bdpwr:'bzpwr',bdprepd:'bzprepd',bdready:'bzready',bdeng:'bzeng',bdastart:'bzastart',bdhp:'bzhp',bdlineup:'bzlineup',bdclimb:'bzclimb',bdfl130:'bzfl130',bdcrz:'bzcrz',bddes:'bzcrz',bdapp:'bzapp',bdlanded:'bzlanded',bdparked:'bzparked'};
  setAirport('LFBZ'); bzPreset(mapBZ[k]||'bzcold'); S.scn='bd';
  const a=S.ac, early=['bdcold','bdpwr'].includes(k);
  if(!early) bdFms(); else { ROUTE=[]; S.fms.act=false; S.fms.ra=null; }
  if(k=='bdprepd'){ S.fms.zfw=0; S.fms.v1=S.fms.vr=S.fms.v2=0; ['v1','vr','v2'].forEach(v=>{ S.fms[v+'s']=false; S.spd[v]=0; }); }
  S.pncAboard=!['bdcold'].includes(k); S.mecaHere=k=='bdcold';
  S.thrDet=a.gnd?'IDLE':'CLB';
  if(k=='bdclimb'){ S.fms.wi=Math.max(1,rIdx('VAVIX')); }
  const btz=BZ.btz, vx=fxp('VAVIX'), brgBV=brgAB(btz,vx), L=dist(btz,vx);
  if(k=='bdfl130'){ const p=off(btz,brgBV,24); Object.assign(a,{x:p.x,y:p.y,hdg:brgBV,alt:12600}); a.v=250*KT/Math.sqrt(atmo(12600).sig); S.fms.wi=rIdx('VAVIX'); S.thrDet='CLB'; }
  if(k=='bdcrz'||k=='bddes'){ const p=off(btz,brgBV,k=='bdcrz'?30:L-8); Object.assign(a,{x:p.x,y:p.y,hdg:brgBV,alt:14000,pitch:2}); a.v=250*KT/Math.sqrt(atmo(14000).sig);
    S.fms.wi=rIdx('VAVIX'); S.fcp.lat='NAV'; S.fcp.alt=14000; S.fcp.vert='ALT'; S.fcp.holdAlt=14000; S.thr=[.5,.5]; S.thrDet='CRZ'; S.dcp.minOn=true; S.dcp.dh=200; S.ecl.done.DES=0; }
  if(k=='bddes'){ setAirport('LFBD'); S.c.seatBelt='OFF'; }
  if(k=='bdapp'){ setAirport('LFBD'); const b6=fxp('BD610'), p=off(b6,brgAB(b6,vx),7); Object.assign(a,{x:p.x,y:p.y,hdg:brgAB(p,b6),alt:6000,vs:-1000}); a.v=220*KT/Math.sqrt(atmo(6000).sig);
    S.fms.wi=rIdx('BD610'); S.fcp.lat='NAV'; S.fcp.alt=5000; S.fcp.vert='VS'; S.fcp.vs=-1000; S.fcp.spd=220; S.thr=[.25,.25]; S.thrDet='DES'; S.dcp.qnh=BD.qnh; S.dcp.std=false; S.elev=160; S.fcp.crs1=S.fcp.crs2=226; S.dcp.dh=200; S.dcp.minOn=true; }
  if(k=='bdlanded'){ setAirport('LFBD'); Object.assign(a,{x:BD.exitRw.x,y:BD.exitRw.y,hdg:226,gnd:true,alt:BDRWY.elev,v:8*KT}); S.dcp.qnh=BD.qnh; S.elev=160; S.thrDet='IDLE'; }
  if(k=='bdparked'){ setAirport('LFBD'); Object.assign(a,{x:BD.stand.x,y:BD.stand.y,hdg:BD.standHdg,gnd:true,alt:BDRWY.elev,v:0}); S.thrDet='IDLE'; }
  if(['bdlineup'].includes(k)) S.thrDet='IDLE';
  if(!['bdcold','bdpwr','bdprepd','bdready','bdeng','bdastart','bdhp','bdlineup'].includes(k)){ S.dcp.qnh=BD.qnh; S.elev=160; S.fcp.crs1=S.fcp.crs2=226; }
  const pre0=['bdcold','bdpwr','bdprepd'].includes(k);
  Object.assign(S,{pncTour:k=='bdprepd'?1:pre0?0:1, pncAsk:!pre0, boardOk:!pre0, pncAtDoor:!pre0, pncReady:!pre0});
  if(window.W3D&&W3D.pncReset) W3D.pncReset();
  if(window.W3D&&W3D.snapPax) W3D.snapPax();
}

// ---------- Actions propres au vol ----------
const A_BZ=A;
const detFor=t=>t<=.03?'IDLE':t<.42?'DES':t<.7?'CRZ':t<.88?'T/O':'CLB';
A=function(spec){
  if(VD.scn!='bd') return A_BZ(spec);
  const m=spec.match(/^([A-Za-z0-9]+)(?:=(.+))?$/), k=m[1], v=m[2];
  const T=(txt,ids,check,doit,btn)=>({spec,txt,ids,check,doit,btn});
  switch(k){
   case 'thr': { const n=detFor(+v); return T('manettes sur le cran '+n,['thr'],()=>S.thrDet==n,()=>CK.setThrDetent(n)); }
   case 'taxi': { const t=TX[v]; return T('roulage : '+t.name,[],()=>!!(S.tx&&S.tx.k==v)||dist(S.ac,t.path[t.path.length-1])<.01,()=>taxiGo(v),'Rouler'); }
   case 'fmsRte': return T('FMS : route BIQBOD1, départ 27 VAVI3W, arrivée VAVI1Z, ILS23, ACTIVATE + EXEC',['MCDU'],()=>{ const r=S.fms.ra; return S.fms.act&&!S.fms.rm&&r&&r.orig=='LFBZ'&&r.dest=='LFBD'; },()=>bdRoute());
   case 'fmsFlt': return T('FMS : FLT NO '+BD.flt,['MCDU'],()=>(S.fms.flt||'').replace(/\s/g,'')==BD.flt,()=>{ S.fms.flt=BD.flt; });
   case 'boardOk': return T('accord du CDB pour l\'embarquement',[],()=>!!S.boardOk,()=>{ S.boardOk=true; },'Autoriser l\'embarquement');
   case 'pnc': return T('l\'hôtesse monte à bord',[],()=>!!S.pncAboard,()=>{ S.pncAboard=true; },'Faire monter l\'hôtesse');
   case 'meca': return T('le mécanicien quitte l\'avion',[],()=>!S.mecaHere,()=>{ S.mecaHere=false; },'Libérer le mécanicien');
   case 'apt': return T('',[],()=>RWY.thr.x==NDB.AP[v].rwys[v=='LFBD'?'23':'27'].p.x,()=>setAirport(v));
  }
  return A_BZ(spec);
};

// ---------- Boucle : roulage, FADEC simplifié, terrain courant ----------
const preTickBZ=VD.preTick;
VD.preTick=function(dt){
  if(VD.scn=='bd'){
    taxiTick(dt);
    const a=S.ac;
    if(!a.gnd && ['CRZ','DES'].includes(S.thrDet) && /^(ALT|VS|GS)/.test(S.fcp.vert||'')){
      const lo=S.thrDet=='CRZ'?.3:0, hi=S.thrDet=='CRZ'?.8:.45, e=(S.fcp.spd||250)-a.ias, t=clamp(S.thr[0]+clamp(e*0.004,-.03,.03)*dt*10,lo,hi); S.thr=[t,t]; }
    if(a.gnd && S.thrDet=='DES' && S.thr[0]!=.37 && a.ias<40) S.thr=[.37,.37];
    if(!a.gnd){ const want=(window.FLT&&FLT.k=='bb')?'LFBZ':dist(a,BD.arp)<dist(a,BZ.arp)?'LFBD':'LFBZ'; if((want=='LFBD')!=(RWY.thr.x==BD.thr.x)) setAirport(want); }
  }
  preTickBZ(dt);
};
const tickBDidle=()=>{ if(VD.scn=='bd' && !VD.on && S.tx) taxiTick(.1); };

// ---------- Scénario ----------
VD.scn='bd'; S.scn='bd';
ROLEFR.MECA='Mécanicien'; ROLEFR.NARR='Récit';
const bzPh=id=>BZP.find(p=>p.id==id);
const RPL=[['MT 110 BA','MT 200 DU'],['MT110','MT200'],['BIQBIQ1','BIQBOD1'],['ARR : ILS27','ARR : VAVI1Z puis ILS23'],
  ['NOUS ALLONS FAIRE UN VOL LOCAL AU DÉPART ET À DESTINATION DE BIARRITZ, D\'ENVIRON 45 MINUTES, AU NIVEAU 140','NOUS PARTONS POUR BORDEAUX MÉRIGNAC. LE TEMPS DE VOL SERA D\'ENVIRON 35 MINUTES, AU NIVEAU 140'],
  ['LOCAL FLIGHT, REQUEST','DESTINATION BORDEAUX, REQUEST'],['CLEARED LOCAL FLIGHT','CLEARED TO BORDEAUX MERIGNAC'],['TRIP 900','TRIP 800'],
  ['MCC 1 · LFBZ-LFBZ','LFBZ → LFBD'],['RTE : FLT NO MT110','RTE : FLT NO MT200']];
const R=x=>typeof x=='string'?RPL.reduce((s,[a,b])=>s.split(a).join(b),x):x;
const cloneSt=st0=>Object.assign({},st0,{s:R(st0.s),n:R(st0.n)},st0.env?{env:Object.assign({},st0.env,{n:R(st0.env.n)})}:{});
const fromBZ=(id,o)=>{ const P=bzPh(id); return Object.assign({},P,{steps:P.steps.map(cloneSt)},o); };
const ATIS_BD=`BORDEAUX MERIGNAC INFORMATION ${BD.atis}, RECORDED AT 1700 UTC. RUNWAY IN USE 23, EXPECT ILS APPROACH. WIND 250 DEGREES 8 KNOTS. VISIBILITY 10 KILOMETERS. BROKEN 2500 FEET. TEMPERATURE 11, DEW POINT 7. QNH ${BD.qnh}. TRANSITION LEVEL 60. ACKNOWLEDGE INFORMATION ${BD.atis} ON FIRST CONTACT.`;
const APP_BD='APPROACH BRIEFING. VAVIX 1 ZULU ARRIVAL, THEN ILS RUNWAY 23. LOCALIZER 109.7, FINAL COURSE 226. INTERCEPT AT 3000 FEET, GLIDE INTERCEPTION AROUND 9 MILES. DECISION ALTITUDE 360 FEET, 200 FEET ABOVE THE THRESHOLD. MISSED APPROACH: STRAIGHT AHEAD, CLIMB 3000 FEET. LANDING ELEVATION 160 FEET. RUNWAY 3100 METERS, DRY. VACATE TO THE LEFT. ANY QUESTION ?';
const ffTo=(p,alt,hdg)=>()=>{ const P=typeof p=='function'?p():p; Object.assign(S.ac,{x:P.x,y:P.y}); if(alt!=null) S.ac.alt=alt; if(hdg!=null) S.ac.hdg=hdg; };
const onRoute=(n,d)=>()=>{ const w=fxp(n), prv=ROUTE[Math.max(0,rIdx(n)-1)], from=prv&&prv.p?prv.p:S.ac; return off(w,brgAB(w,from),d); };

const PGATE=(k,wt,txt)=>st('NARR',txt,[],{w:()=>!window.PREP||PREP.gate(k),wt,ff:()=>{ if(window.PREP) PREP.autofill(k); },n:'Fenêtre « Préparation du vol » : remplissez puis vérifiez. ⏩ remplit à votre place.'});
const BDP=[
 {id:'bd_meet',n:'Préparation au bureau des opérations, puis arrivée à l\'avion',s:'Dossier du vol (météo, NOTAM, accessibilité), puis rencontre du mécanicien et de l\'hôtesse, briefing équipage',pre:'bdcold',steps:[
   PGATE('dos','Dossier du vol : météo, NOTAM, accessibilité (CDB)','DOSSIER DU VOL ÉTUDIÉ : LES TERRAINS SONT ACCESSIBLES. ON VA À L\'AVION.'),
   st('NARR','VOUS ARRIVEZ À L\'AVION SUR LE PARKING DE BIARRITZ. LE MÉCANICIEN VOUS ATTEND AU PIED DE LA PASSERELLE.',[],{n:'Avion froid, porte passagers ouverte.'}),
   st('MECA','BONJOUR MESSIEURS ! L\'AVION EST PRÊT. LE PLEIN EST FAIT À 2600 KILOS, J\'AI LE BON CARBURANT À VOUS FAIRE SIGNER. RIEN À SIGNALER SUR LE TOUR AVION, LES GOUPILLES DE TRAIN SONT DANS LE COCKPIT.'),
   st('PM','MERCI, JE SIGNE LE BON. ON VÉRIFIE LE COMPTE RENDU MATÉRIEL : PAS D\'ITEM OUVERT.',[],{n:'Le CDB (PM, place gauche) signe le bon de carburant et consulte le compte rendu matériel.'}),
   st('MECA','PARFAIT. JE RESTE AU CASQUE POUR LA MISE EN ROUTE, JE VOUS RETIRERAI LE GROUPE ET LES CALES.'),
   st('PF','TRÈS BIEN, JE FAIS LE TOUR AVION DE MON CÔTÉ.',[],{n:'L\'OPL fait sa visite extérieure.'}),
   st('PNC','BONJOUR À TOUS LES DEUX ! JE SUIS VOTRE HÔTESSE SUR CE VOL. JE M\'INSTALLE ET JE FAIS LES VÉRIFICATIONS DE SÉCURITÉ EN CABINE.',['pnc=1'],{n:'L\'hôtesse monte à bord (vue cabine : touche 6).'}),
   st('PM','BRIEFING ÉQUIPAGE : VOL MT 200 DU POUR BORDEAUX MÉRIGNAC, 35 MINUTES DE VOL AU NIVEAU 140. 44 PASSAGERS, PAS DE PASSAGER À MOBILITÉ RÉDUITE. TURBULENCES FAIBLES EN MONTÉE. EN CAS D\'ÉVACUATION, LE SIGNAL SERA : ÉVACUEZ, ÉVACUEZ.',[],{n:'Briefing commun : PNC et pilotes.'}),
   st('PNC','BIEN NOTÉ. LA CABINE EST PRÊTE POUR L\'EMBARQUEMENT DÈS QUE VOUS ME LE DITES.'),
   st('PM','MERCI. ON SE MET EN PLACE.') ]},
 fromBZ('bz_arr',{id:'bd_arr',pre:'bdcold',mod:()=>{ S.pncAboard=true; S.mecaHere=true; }}),
 (()=>{ const P=fromBZ('bz_prep',{id:'bd_prep',pre:'bdpwr'}), s=P.steps;
   s[0]=Object.assign({},s[0],{s:'CARBURANT : BLOCK 2600, TRIP 800, TAXI 200. LIMITATION STRUCTURALE : 21400'});
   s.unshift(PGATE('cdb','Plan de vol carburant et limitation structurale (CDB)',null));
   const a=s.findIndex(x=>x.r=='ATIS'); if(a>=0) s.splice(a+1,0,PGATE('to1','Table de limitation et carton décollage, 1re partie (PF)',null));
   const p=s.findIndex(x=>typeof x.s=='string'&&/PLTOW CHECKED/.test(x.s)); if(p>=0) s[p]=Object.assign({},s[p],{s:'PLTOW CHECKED, MTOW 21400'});
   s.forEach((x,i)=>{ if(typeof x.n=='string'&&/TF 40/.test(x.n)) s[i]=Object.assign({},x,{n:x.n.replace('TF 40','TF 48, OAT 9')}); });
   return P; })(),
 (()=>{ const P=fromBZ('bz_board',{id:'bd_board',pre:'bdprepd'}), s=P.steps, PN=()=>!!(window.PNC2D);
   const i=s.findIndex(x=>x.a&&x.a.includes('board=1'));
   if(i>=0) s.splice(i,1,
     st('PM','SEAT BELTS OFF',['seatBelt=OFF'],{n:'Le CDB éteint le signal SEAT BELTS : l\'hôtesse termine sa ronde et vient au poste demander l\'autorisation d\'embarquer.'}),
     st('PNC',"COMMANDANT, LES VÉRIFICATIONS DE LA CABINE SONT TERMINÉES. M'AUTORISEZ-VOUS À COMMENCER L'EMBARQUEMENT ?",[],{w:()=>!!S.pncAsk||!PN(),wt:'L\'hôtesse vient à la porte du poste',ff:()=>{ S.pncAsk=true; }}),
     st('PM','OUI, VOUS POUVEZ EMBARQUER LES PASSAGERS',['boardOk'],{n:'Accord du commandant (bouton « Autoriser l\'embarquement »).'}),
     st('PNC',"TRÈS BIEN, JE LANCE L'EMBARQUEMENT.",[],{w:()=>!!S.pncAtDoor||!PN(),wt:'L\'hôtesse rejoint la porte passagers',ff:()=>{ S.pncAtDoor=true; }}),
     st('PNC',null,['board=1'],{n:'L\'agent de piste envoie les passagers ; l\'hôtesse les accueille à la porte.'}));
   const j=s.findIndex(x=>x.r=='PNC'&&typeof x.s=='string'&&/CABINE PRÊTE/.test(x.s));
   if(j>=0) s[j]=Object.assign({},s[j],{w:()=>S.pax>=BZ.pax&&(S.pncReady||!PN()),wt:'Fin de l\'embarquement et contrôle final de l\'hôtesse',ff:()=>{ S.pax=BZ.pax; S.boarding=0; S.pncReady=true; }});
   const ag=s.findIndex(x=>x.r=='AGENT'); if(ag>=0) s[ag]=Object.assign({},s[ag],{w:()=>!!S.cordoHere||!(window.W3D&&W3D.packOk),wt:'Le coordinateur monte au poste avec le devis de masse et centrage',ff:()=>{ S.cordoHere=true; }});
   const k2=s.findIndex(x=>x.a&&x.a.includes('door=0')); if(k2>=0) s.splice(k2+1,0,st('PM','SEAT BELTS ON',['seatBelt=ON']));
   s.forEach((x,i)=>{ if(typeof x.s=='string'&&/MTOW 22600/.test(x.s)) s[i]=Object.assign({},x,{s:x.s.replace('MTOW 22600','MTOW 21400')}); });
   const v=s.findIndex(x=>typeof x.s=='function'&&/V1/.test(String(x.s))); if(v>=0) s.splice(v+1,0,PGATE('to2','Carton décollage, 2e partie : TOW, TRIM, V1 VR V2',null));
   return P; })(),
 fromBZ('bz_bstart',{id:'bd_bstart',pre:'bdready'}),
 fromBZ('bz_start',{id:'bd_start',pre:'bdready',mod:()=>{ S.mecaHere=true; }}),
 fromBZ('bz_astart',{id:'bd_astart',pre:'bdeng',mod:()=>{ S.mecaHere=false; }}),
 (()=>{ const P=fromBZ('bz_taxi',{id:'bd_taxi',pre:'bdastart',n:'Roulage vers la piste 27',s:'Roulage réel (vitesse réglable), essais freins, T/O CONFIG, TAXI C/L, point d\'attente 27'}), s=P.steps;
   const i=s.findIndex(x=>x.a&&x.a.includes('taxi=hp27')); if(i>=0) s[i]=Object.assign({},s[i],{n:'Le CDB roule vers le point d\'attente 27 : choisissez la vitesse de roulage dans le bandeau ROULAGE.'});
   const j=s.findIndex(x=>x.wt=='Arrivée au point d\'attente 27'); if(j>=0) s[j]=Object.assign({},s[j],{w:()=>!S.tx,wt:'Roulage jusqu\'au point d\'attente 27',ff:taxiEnd});
   return P; })(),
 (()=>{ const P=fromBZ('bz_bto',{id:'bd_bto',pre:'bdhp'}); P.steps.push(
     st('PM',null,['taxi=lineup'],{n:'Le CDB aligne l\'avion sur la piste 27.'}),
     st('PM','ALIGNÉS PISTE 27',[],{w:()=>!S.tx,wt:'Alignement sur la piste 27',ff:taxiEnd}), st('PF','CHECK')); return P; })(),
 (()=>{ const P=fromBZ('bz_to',{id:'bd_to',pre:'bdlineup'}), s=P.steps;
   const i=s.findIndex(x=>x.a&&x.a.includes('thr=0.87')); if(i>=0) s[i]=Object.assign({},s[i],{n:'Déclencheur : la manette passe sur le cran T/O (pupitre, MANETTES).'});
   const j=s.findIndex(x=>x.a&&x.a.includes('thr=0.37')); if(j>=0) s[j]=Object.assign({},s[j],{n:'Manettes sur le cran DES : 50 % N1 sur freins.'});
   return P; })(),
 fromBZ('bz_ato',{id:'bd_ato',pre:'bdclimb'}),
 {id:'bd_crz',n:'Croisière FL 140 et préparation de l\'arrivée',s:'Mise en palier, annonce, ATIS de Mérignac, contact Bordeaux Approche, VAVIX',pre:'bdfl130',steps:[
   st('PF','ONE THOUSAND BEFORE',[],{w:()=>S.ac.alt>=13000,wt:'Alerte d\'altitude (1 000 ft avant le FL 140)',ff:altFF(13000)}), st('PM','CHECK'),
   st('PF','ALT STAR',['thr=0.5'],{w:()=>S.fcp.vert=='ALT*',wt:'Capture ALT*',n:'Manettes sur CRZ : la régulation maintient la vitesse affichée.'}), st('PM','CHECK'),
   st('PF','ALT GREEN',[],{w:()=>S.fcp.vert=='ALT',wt:'ALT vert'}), st('PM','CHECK'),
   st('PF','CRUISE THRUST SET'), st('PM','CHECK'),
   st('PF','MESDAMES ET MESSIEURS, NOUS VOLONS AU NIVEAU 140 AU-DESSUS DES LANDES. ARRIVÉE PRÉVUE À BORDEAUX DANS UNE VINGTAINE DE MINUTES. LA TEMPÉRATURE À BORDEAUX EST DE 11 DEGRÉS.',[],{n:'Annonce PA (exemple).'}),
   st('PNC','COMMANDANT, LA CABINE EST TRANQUILLE, LE SERVICE EST TERMINÉ. VOUS VOULEZ UN CAFÉ ?',[],{n:'Appel de l\'hôtesse à l\'interphone.'}),
   st('PM','AVEC PLAISIR, MERCI !'),
   st('PF','JE PRENDS L\'ATIS DE MÉRIGNAC',[],{n:'ATIS Mérignac 131.150 (COM 2).'}),
   st('ATIS',ATIS_BD),
   st('PF',`ATIS ${BD.atis} : PISTE 23, VENT 250 POUR 8 NŒUDS, 10 KILOMÈTRES, FRAGMENTÉS 2500 PIEDS, 11 SUR 7, QNH ${BD.qnh}`),
   st('PM','CHECK'),
   PGATE('ldg','Fiche de Bordeaux et carton atterrissage',null),
   st('PM','PROCHE DE VAVIX, ON PASSE AVEC BORDEAUX',[],{w:()=>dist(S.ac,fxp('VAVIX'))<14,wt:'Croisière en NAV vers VAVIX',ff:ffTo(onRoute('VAVIX',13.5),14000)}),
   st('ATC','MT 200 DU, CONTACT BORDEAUX APPROACH 121.2, GOOD DAY'), st('PM','121.2, MT 200 DU, GOOD DAY'),
   st('PM',`BORDEAUX APPROACH, MT 200 DU, FLIGHT LEVEL 140, INFORMATION ${BD.atis}`),
   st('ATC','MT 200 DU, BORDEAUX APPROACH, IDENTIFIED. DESCEND FLIGHT LEVEL 100, VAVIX 1 ZULU ARRIVAL, EXPECT ILS RUNWAY 23'),
   st('PM','DESCENDING FLIGHT LEVEL 100, VAVIX 1 ZULU, EXPECT ILS 23, MT 200 DU') ]},
 {id:'bd_des',n:'Descente vers Bordeaux',s:'FL 100, VS, DESCENT PROCEDURE, briefing ILS 23, DESCENT C/L, autorisation 5000 ft',pre:'bddes',steps:[
   st('PF','DÉBUT DE DESCENTE',[],{n:'Au PASSENGER ADDRESS : prévient la cabine.'}),
   st('PF','FLIGHT LEVEL 100 SET',['alt=10000']), st('PM','CHECK'),
   st('PF','VS MODE SET, VS MINUS 2000 SET, ALT BLUE',['vs=-2000'],{n:'Vario = GS / 2 × 10.'}), st('PM','CHECK'),
   st('PF',null,['thr=0.2'],{n:'Manettes sur DES : la régulation tient la vitesse (250 kt).'}),
   st('PNC','CABINE PRÊTE POUR LA DESCENTE',[],{n:'L\'hôtesse range la cabine.'}),
   st('PF',APP_BD,['elev=160'],{n:'Briefing approche par le PF. DH 200.'}),
   st('PM','NO QUESTION'),
   st('PM','FLIGHT LEVEL ONE HUNDRED',[],{w:()=>S.ac.alt<=10600,wt:'Descente vers le FL 100',ff:()=>{ S.ac.alt=Math.min(S.ac.alt,10700); }}),
   st('ATC','MT 200 DU, DESCEND 5000 FEET QNH 1016, CONTINUE VAVIX 1 ZULU'),
   st('PM','DESCENDING 5000 FEET QNH 1016, MT 200 DU'),
   st('PF','5000 FEET SET',['alt=5000']), st('PM','CHECK'),
   st('PF','DESCENT PROCEDURE'),
   st('PM','DESCENT PROCEDURE',['seatBelt=ON','lLandL=ON','lLandR=ON']), st('PM','DESCENT PROCEDURE COMPLETE'),
   st('PF','DESCENT CHECK LIST'), {cl:'DES',rd:'PM'},
   st('PM','TRANSITION LEVEL',[],{w:()=>S.ac.alt<=7000,wt:'Niveau de transition (FL 60)',ff:()=>{ S.ac.alt=Math.min(S.ac.alt,7000); }}),
   st('PF','SET QNH',[`qnhv=${BD.qnh}`]), st('PM','QNH SET'),
   st('PM','APPROCHE DE BD610',[],{w:()=>dist(S.ac,fxp('BD610'))<7,wt:'Suivi de l\'arrivée VAVIX 1Z en NAV',ff:ffTo(onRoute('BD610',6.5),6000)}) ]},
 {id:'bd_ils',n:'Approche ILS 23 et atterrissage à Mérignac',s:'Vent arrière, base, LOC / GS, sortie des traînées, minimums, atterrissage 23',pre:'bdapp',mod:()=>{ S.scripted=true; S.ac.ias=S.ac.ias||220; },steps:[
   st('PF','APPROACH CHECK LIST'), {cl:'APP',rd:'PM'},
   st('PF','SPEED 200 SET',['spd=200']), st('PM','CHECK'),
   E2({d:10,p:()=>fxp('BD610'),alt:5000,ias:200,n:'BD610 : début de la vent arrière main gauche'}),
   st('ATC','MT 200 DU, DESCEND 3000 FEET, CLEARED ILS RUNWAY 23'), st('PM','DESCENDING 3000 FEET, CLEARED ILS 23, MT 200 DU'),
   st('PF','3000 FEET SET',['alt=3000']), st('PM','CHECK'),
   E2({d:18,p:()=>fxp('BD620'),alt:3500,n:'Vent arrière, parallèle à la piste 23'}),
   st('PF','APP MODE SET, LOC BLUE, GS BLUE',['app']), st('PM','CHECK'),
   E2({d:10,p:()=>off(CL23(13),136,2.5),alt:3000,hdg:316,n:'Virage en étape de base'}),
   E2({d:6,p:()=>CL23(12.3),hdg:226,fma:{lat:'LOC*'},n:'Interception du LOC 226'}),
   st('PF','LOC STAR'), st('PM','CHECK'),
   E2({d:4,p:()=>CL23(11.6),hdg:226,fma:{lat:'LOC',latArm:''}}), st('PF','LOC GREEN'), st('PM','CHECK'),
   E2({d:3,p:()=>CL23(11),n:'Glide actif'}), st('PF','GLIDE ALIVE, FLAPS 1'), st('PM','SPEED CHECK, FLAPS 1',['flaps=1']),
   st('PF','SPEED 180, SET',['spd=180']), st('PM','CHECK'), st('PM','ATTERRISSAGE IMMINENT',[],{n:'Annonce aux passagers (Passenger Address).'}),
   st('PF','FLAPS 2'), st('PM','SPEED CHECK, FLAPS 2',['flaps=2']), E2({d:3,p:()=>CL23(10.4),alt:3000,ias:180}),
   st('PF','SPEED 170, SET',['spd=170']), st('PM','CHECK'),
   st('PF','GEAR DOWN'), st('PM','SPEED CHECK, GEAR DOWN',['gear=DOWN']), st('PM','TAXI ON',['lTaxi=ON']),
   st('PF','FLAPS 3'), st('PM','SPEED CHECK, FLAPS 3',['flaps=3']), E2({d:3,p:()=>CL23(9.8),ias:165}),
   st('PF','SPEED 160 SET',['spd=160']), st('PM','CHECK'),
   E2({d:2,p:()=>CL23(9.5),fma:{vert:'GS*',vertArm2:''}}), st('PF','GLIDE SLOPE STAR'), st('PM','CHECK'),
   E2({d:2,p:()=>CL23(9.3),fma:{vert:'GS'}}), st('PF','GLIDE SLOPE GREEN'), st('PM','CHECK'),
   E2({d:10,p:()=>CL23(4.7),alt:()=>GPd(4.7),ias:160,n:'1 500 ft au-dessus du seuil'}),
   st('PF','FLAPS FULL'), st('PM','SPEED CHECK, FLAPS FULL',['flaps=FULL']), E2({d:4,p:()=>CL23(4.1),alt:()=>GPd(4.1),ias:142}),
   st('PF','SPEED 140 SET',['spd=140']), st('PM','CHECK'),
   st('PF','LANDING CHECK LIST'), {cl:'LDG',rd:'PM'},
   st('PM','BORDEAUX TOWER, MT 200 DU, ESTABLISHED ILS 23'),
   st('ATC','MT 200 DU, BORDEAUX TOWER, WIND 250 DEGREES 8 KNOTS, RUNWAY 23, CLEARED TO LAND'), st('PM','CLEARED TO LAND RUNWAY 23, MT 200 DU'),
   E2({d:6,p:()=>CL23(3.15),alt:()=>GPd(3.15)}),
   st('PM','1000 FT STABILIZED'),
   st('PNC','PERSONNEL NAVIGANT, ASSIS POUR L\'ATTERRISSAGE',[],{n:'L\'hôtesse s\'assoit sur son strapontin.'}),
   E2({d:4,p:()=>CL23(2.5),alt:()=>GPd(2.5)}), st('PM','RUNWAY IN SIGHT'), st('PF','CHECK'),
   E2({d:5,p:()=>CL23(1.57),alt:()=>GPd(1.57)}), st('AVION','FIVE HUNDRED'), st('PF','CLEAR TO LAND'), st('PM','CHECK'),
   E2({d:5,p:()=>CL23(0.94),alt:()=>GPd(0.94)}), st('AVION','ONE HUNDRED ABOVE'), st('PM','100 ABOVE'),
   E2({d:3,p:()=>CL23(0.63),alt:()=>GPd(0.63)}), st('AVION','MINIMUMS'), st('PM','MINIMUMS'),
   st('PF','CONTINUE, AP DISCONNECT',['apoff']),
   E2({d:3,p:()=>CL23(0.31),alt:()=>GPd(0.31)}), st('AVION','ONE HUNDRED'),
   E2({d:2,p:()=>CL23(0.16),alt:()=>GPd(0.16)-20,pitch:3}), st('AVION','RETARD'), st('PF',null,['thr=0'],{n:'Manettes sur IDLE.'}),
   st('AVION','FORTY'), st('AVION','THIRTY'), st('AVION','TWENTY'), st('AVION','TEN'),
   E2({d:2,p:()=>CL23(-0.25),alt:()=>BDRWY.elev,vs:0,gnd:1,pitch:4,n:'Toucher des roues'}),
   st('PF',null,['rev=1'],{n:'Arme les reverses (bouton dans la carte).'}), st('PM','REV GREEN'), st('PM','DECEL',[],{n:'Le PM annonce la décélération (ou « NO DECEL »).'}),
   E2({d:8,p:()=>BD.exitRw,ias:20,pitch:0}), st('PM','SIXTY'), st('PF',null,['rev=0'],{n:'Désarme les reverses.'}),
   st('PF','YOU HAVE CONTROLS, I HAVE COMMUNICATIONS'), st('PM','I HAVE CONTROLS, YOU HAVE COMMUNICATIONS') ]},
 (()=>{ const P=Object.assign({},phOf('park'),{id:'bd_park',n:'Dégagement, roulage au poste et arrêt des moteurs',s:'Dégagement à gauche, AFTER LANDING, roulage au poste (vitesse réglable), arrêt moteurs, PARKING C/L',pre:'bdlanded',mod:()=>{ S.scripted=false; S.ac.v=Math.max(S.ac.v,6*KT); },steps:phOf('park').steps.map(cloneSt)}), s=P.steps;
   s.unshift(st('ATC','MT 200 DU, VACATE LEFT, CONTACT GROUND 121.9'), st('PF','VACATING LEFT, GROUND 121.9, MT 200 DU'),
     st('PF','BORDEAUX GROUND, MT 200 DU, RUNWAY 23 VACATED'), st('ATC','MT 200 DU, TAXI TO STAND VIA THE PARALLEL TAXIWAY'), st('PF','TAXI TO STAND, MT 200 DU'));
   const i=s.findIndex(x=>typeof x.s=='function'&&/BLOCK/.test(x.s()));
   if(i>=0) s.splice(i,0, st('PM',null,['taxi=stand'],{n:'Le CDB roule jusqu\'au poste : choisissez la vitesse dans le bandeau ROULAGE.'}),
     st('PM','LE PLACEUR EST LÀ, ON S\'ARRÊTE',[],{w:()=>!S.tx,wt:'Roulage jusqu\'au poste',ff:taxiEnd}));
   const g=s.findIndex(x=>x.r=='SOL'); if(g>=0) s.splice(g,0, st('MECA','BONSOIR COMMANDANT, LES CALES SONT EN PLACE. JE BRANCHE LE GROUPE DE PARC.',[],{n:'Le mécanicien de Bordeaux au casque.'}));
   return P; })(),
 {id:'bd_deb',n:'Débarquement et sortie de l\'avion',s:'Annonce d\'arrivée, porte, débarquement des 44 PAX, SECURING THE AIRCRAFT, l\'équipage quitte l\'avion',pre:'bdparked',steps:[
   st('PF','MESDAMES ET MESSIEURS, BIENVENUE À BORDEAUX MÉRIGNAC. IL EST 18 HEURES 15, LA TEMPÉRATURE EST DE 11 DEGRÉS. MERCI D\'AVOIR VOYAGÉ AVEC NOUS ET À BIENTÔT.',[],{n:'Annonce d\'arrivée (PASSENGER ADDRESS).'}),
   st('PM','PNC, VOUS POUVEZ OUVRIR LA PORTE',['door=1'],{n:'Moteurs arrêtés, BEACON OFF : le CDB autorise l\'ouverture de la porte.'}),
   st('PM','WARNING RESET',['mw','mc'],{n:'PASSENGER DOOR (rouge) : porte ouverte, on acquitte.'}),
   st('PNC','PORTE OUVERTE, DÉBARQUEMENT EN COURS',['board=0']),
   st('PNC','COMMANDANT, TOUS LES PASSAGERS ONT DÉBARQUÉ, CABINE VIDE. RIEN OUBLIÉ À BORD.',[],{w:()=>S.pax<=0,wt:'Débarquement des passagers',ff:()=>{ S.pax=0; S.boarding=0; }}),
   st('PM','MERCI. SECURING THE AIRCRAFT',[],{n:'Le CDB effectue la do-list SECURING THE AIRCRAFT.'}),
   st('PM',null,['seatBelt=ON','emerLt=OFF']),
   st('PM','SECURING THE AIRCRAFT DO-LIST'),
   {cl:'SECU',rd:'PM',solo:1},
   st('PM','RIEN À SIGNALER SUR LE COMPTE RENDU MATÉRIEL. JE LE SIGNE.',[],{n:'Le CDB remplit et signe le compte rendu matériel.'}),
   st('MECA','MERCI COMMANDANT, BONNE SOIRÉE !'),
   st('PNC','MERCI POUR CE VOL, À LA PROCHAINE !',['pnc0=1']),
   st('NARR','L\'ÉQUIPAGE QUITTE L\'AVION PAR LA PASSERELLE. FIN DU VOL BIARRITZ BORDEAUX.'),
   st('PM','BEAU VOL. ON PASSE AU DÉBRIEFING !') ]}
];
// actions supplémentaires (A n'est appelé qu'au lancement de la phase)
const A_BD=A; A=function(spec){ if(spec=='pnc0=1') return {spec,txt:'l\'hôtesse quitte l\'avion',ids:[],check:()=>!S.pncAboard,doit:()=>{ S.pncAboard=false; }}; return A_BD(spec); };

// ---------- Changement de scénario ----------
const setScnBZ=setScn;
setScn=function(k,o={}){ if(k=='bd'){ VD.scn='bd'; S.scn='bd'; VDP.splice(0,VDP.length,...BDP); setAirport('LFBZ'); VD.finished=false; VD.steps=[]; if(!o.noPreset) bdPreset('bdcold'); return true; } return setScnBZ(k,o); };
VDP.splice(0,VDP.length,...BDP);

// enchaînement continu des phases (l'avion n'est pas repositionné)
const finishBZ=VD.finish;
VD.finish=function(){ if(VD.scn!='bd') return finishBZ();
  const P=VDP[VD.ph], nx=VD.ph+1;
  VD.log.push({r:'NARR',s:'',a:['— fin de la phase « '+P.n+' » —'],me:'bot'});
  if(nx>=VDP.length || VD.onePhase){ VD.on=false; VD.finished=true; VD.doneMsg=nx>=VDP.length?((window.FLT?FLT.info().long:'Vol')+' terminé ✓'):'Phase terminée ✓'; VD.demo=false; S.botStick=false; highlight([]); VD.render(true); toast(VD.doneMsg); return; }
  VD.on=false; VD.finished=true; VD.doneMsg='Phase suivante : '+VDP[nx].n+'…'; VD.render(true);
  const demo=VD.demo; clearTimeout(VD.chT);
  VD.chT=setTimeout(()=>{ VD.demo=demo; if(VDP[nx].mod) VDP[nx].mod(); VD.start(nx,{keep:true}); }, 2200);
};
