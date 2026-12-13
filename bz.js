// ===================== VOL LOCAL BIARRITZ (séance MCC 1 : LFBZ - LFBZ, MT 110 BA) =====================
// Scénario complet, de l'arrivée à l'avion jusqu'au débarquement des passagers.
// Données de terrain d'après les cartes Jeppesen du mémento (10-3E VAVIX 3W, 11-2 ILS Y 27), simplifiées pour l'entraînement.
var VOR1={n:'FJR',p:{x:0,y:0}};
const BZ={cs:'MT 110 BA', flt:'MT110', pax:44, fl:140, atis:'KILO', qnh:1018, qfe:1009, xpdr:'4621', zfw:17700, tof:2400, block:2600, mac:26};
const MPL_RWY=Object.assign({},RWY,{thr:Object.assign({},RWY.thr)}), MPL_DER=Object.assign({},DER);

// ---------- Base de navigation LFBZ ----------
(function(){
  const F=(n,p,t,f)=>NDB.F[n]={n,p,t,f};
  const ARP=LL(43.4683,-1.5311), thr27=off(ARP,89,0.61), thr09=off(ARP,269,0.61), btz=off(thr27,0,0.05);
  F('BTZ',btz,'VOR','114.15'); F('SSN',LL(43.3,-1.79),'VOR','117.90');
  const d26=off(btz,269,2.6), intc=off(d26,360,5);
  F('VAVIX',off(btz,24,30),'WPT'); F('MONOX',off(btz,39,12),'WPT'); F('BIDAC',off(btz,107,16.6),'WPT'); F('UREKU',off(btz,84,6),'WPT');
  F('D052L',off(btz,52,12),'WPT'); F('D065L',off(btz,65,12),'WPT'); F('D078L',off(btz,78,12),'WPT');
  F('CI27',off(thr27,89,11.1),'WPT'); F('FI27',off(thr27,89,7.2),'WPT');
  NDB.AP.LFBZ={n:'LFBZ',p:ARP,elev:245,ta:5000,rwys:{'27':{p:thr27,hdg:269,elev:219},'09':{p:thr09,hdg:89,elev:219}},
    sids:{VAVI3W:{rwy:'27',legs:[['(D2.6)',d26],['(INTC)',intc],['VAVIX',null,{alt:'FL070'}]]}},
    stars:{},
    apps:{ILS27:{rwy:'27',legs:[['MONOX',null,{alt:'4000'}],['D052L',null,{alt:'3500A'}],['D065L',null,{alt:'3000A'}],['D078L',null,{alt:'3000A'}],['CI27',null,{alt:'3000'}],['FI27',null,{alt:'2500'}],['RW27',thr27,{alt:'270'}]]}}};
  F('LFBZ',ARP,'ARPT');
  NDB.CO.BIQBIQ1={orig:'LFBZ',dest:'LFBZ',enr:['MONOX']};
  BZ.arp=ARP; BZ.thr=thr27; BZ.btz=btz; BZ.d26=d26;
  BZ.stand=off(ARP,358,0.2); BZ.hp27=off(thr27,330,0.16);
})();
const BZRWY={thr:BZ.thr,hdg:269,len:1.21,elev:219};
function bzRoute(){ const r=newRte(); Object.assign(r,{co:'BIQBIQ1',orig:'LFBZ',dest:'LFBZ',rwy:'27',sid:'VAVI3W',app:'ILS27',enr:['MONOX']}); rebuild(r); setActive(r); S.fms.rx=null; S.fms.rm=null; S.fms.wi=1; }
const rIdx=n=>ROUTE.findIndex(l=>l.n==n);
const fxp=n=>fix(n).p;
const CL27=d=>off(RWY.thr,(RWY.hdg+180)%360,d);     // point sur l'axe d'approche, à d NM du seuil
const GPa=d=>Math.round(RWY.elev+d*318);             // altitude sur le plan à 3°
const dBTZ=()=>Math.hypot(S.ac.x-BZ.btz.x,S.ac.y-BZ.btz.y);
const brgAB=(a,b)=>wrap360(Math.atan2(b.x-a.x,b.y-a.y)/D2R);

// ---------- Changement de scénario (et de terrain) ----------
VD.scn='mpl';
const VDP_MPL=VDP.slice();
function setAirport(k){
  if(k=='LFBZ'){ Object.assign(RWY,BZRWY,{thr:Object.assign({},BZ.thr)}); Object.assign(DER,off(RWY.thr,RWY.hdg,RWY.len)); VOR1.n='BTZ'; VOR1.p=BZ.btz; }
  else { Object.assign(RWY,MPL_RWY,{thr:Object.assign({},MPL_RWY.thr)}); Object.assign(DER,MPL_DER); VOR1.n='FJR'; VOR1.p={x:0,y:0}; }
}
function setScn(k,o={}){
  if(VD.scn==k) return true;
  if(VD.on && !o.force){ toast('Arrêtez d\'abord l\'exercice en cours'); return false; }
  VD.scn=k; VDP.splice(0,VDP.length,...(k=='bz'?BZP:VDP_MPL)); setAirport(k=='bz'?'LFBZ':'LFMT');
  S.scn=k; VD.finished=false; VD.steps=[];
  if(!o.noPreset){ if(k=='bz') bzPreset('bzcold'); else preset('cold'); }
  try{ localStorage.setItem('cbjScn',k); }catch(e){}
  return true;
}

// ---------- Situations de départ propres à Biarritz ----------
const vdPreset0=vdPreset;
vdPreset=function(k){ if(/^bz/.test(k)) bzPreset(k); else vdPreset0(k); };
function bzCommon(){ S.scn='bz'; S.dcp.qnh=BZ.qnh; S.elev=250; S.fcp.hdg=269; S.fcp.crs1=S.fcp.crs2=269; if(S.pax==null) S.pax=0; S.boarding=0; S.bzTaxi=null;
  const d=new Date(); S.utc0=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),16,30)-(S.simT||0)*1000; }
function atStand(){ Object.assign(S.ac,{x:BZ.stand.x,y:BZ.stand.y,hdg:180,gnd:true,alt:RWY.elev,v:0,pitch:0,bank:0,vs:0}); }
function bzFms(withZfw){ Object.assign(S.fms,{flt:BZ.flt,crz:BZ.fl,tflex:40,n1Sel:'FLX',eoacc:1600,ci:30,resOk:true,mac:BZ.mac}); bzRoute(); S.fms.trim=trimFromMac(BZ.mac);
  if(withZfw){ S.fms.zfw=BZ.zfw; fmsSpeeds(); ['v1','vr','v2'].forEach(v=>{ S.fms[v+'s']=true; S.spd[v]=S.fms[v]; }); }
  else { S.fms.zfw=0; S.fms.v1=S.fms.vr=S.fms.v2=0; ['v1','vr','v2'].forEach(v=>{ S.fms[v+'s']=false; S.spd[v]=0; }); } }
function bzPreset(k){
  const base={bzcold:'cold',bzpwr:'apu',bzprepd:'ready',bzready:'ready',bzeng:'engines',bzastart:'astart',bzhp:'astart',bzlineup:'lineup',bzclimb:'climb',bzfl130:'fl235',bzcrz:'cruise',bzapp:'app',bzlanded:'landed',bzparked:'landed'}[k]||'cold';
  if(['climb','fl235','cruise','app','landed'].includes(base)) vdPreset0(base); else preset(base);
  bzCommon(); S.fuel=[BZ.block/2,BZ.block/2];
  const a=S.ac;
  if(['bzcold','bzpwr','bzprepd','bzready','bzeng','bzastart'].includes(k)) atStand();
  if(k=='bzcold'){ S.pax=0; S.doorOpen=true; S.fms.flt=''; ROUTE=[]; S.fms.act=false; S.fms.ra=null; }
  if(k=='bzpwr'){ S.pax=0; S.doorOpen=true; S.ecl.done.ENRG=1; S.c.seatBelt='ON'; ROUTE=[]; S.fms.act=false; S.fms.ra=null; }
  if(k=='bzprepd'){ bzFms(false); S.pax=0; S.doorOpen=true; S.c.seatBelt='ON'; S.fcp.alt=7000; S.stab=0; S.ecl.done.CKPT=1; }
  if(k=='bzhp'){ bzFms(true); S.pax=BZ.pax; S.doorOpen=false; S.fcp.alt=7000; S.stab=S.fms.trim; S.xpdr.code=BZ.xpdr; Object.assign(a,{x:BZ.hp27.x,y:BZ.hp27.y,hdg:220,gnd:true,alt:RWY.elev,v:0}); }
  if(['bzready','bzeng','bzastart'].includes(k)){ bzFms(true); S.pax=BZ.pax; S.doorOpen=false; S.fcp.alt=7000; S.stab=S.fms.trim; S.xpdr.code=BZ.xpdr; }
  if(k=='bzready') S.c.seatBelt='ON';
  if(k=='bzlineup'){ bzFms(true); S.pax=BZ.pax; S.stab=S.fms.trim; S.fcp.alt=7000; Object.assign(a,{x:RWY.thr.x,y:RWY.thr.y,hdg:RWY.hdg}); S.xpdr.code=BZ.xpdr; }
  if(k=='bzclimb'){ bzFms(true); S.pax=BZ.pax; const p=off(BZ.d26,360,3.4);
    Object.assign(a,{x:p.x,y:p.y,hdg:10}); S.fms.wi=Math.max(1,rIdx('VAVIX')); S.fcp.alt=7000; S.fcp.hdg=360; S.fms.crz=BZ.fl; S.xpdr={code:BZ.xpdr,mode:'AUTO',side:1}; S.fuel=[1150,1150]; }
  if(k=='bzfl130'){ bzFms(true); S.pax=BZ.pax; const v=fxp('VAVIX'), p=off(v,204,9); Object.assign(a,{x:p.x,y:p.y,hdg:24,alt:12600}); a.v=250*KT/Math.sqrt(atmo(12600).sig);
    S.fms.wi=rIdx('VAVIX'); S.fcp.lat='NAV'; S.fcp.alt=14000; S.fcp.vert='CLB'; S.fcp.spd=250; S.xpdr={code:BZ.xpdr,mode:'AUTO',side:1}; S.c.lLandL=S.c.lLandR='OFF'; S.fuel=[1080,1080]; }
  if(k=='bzcrz'){ bzFms(true); S.pax=BZ.pax; const m=fxp('MONOX'), p=off(m,22,30); Object.assign(a,{x:p.x,y:p.y,hdg:brgAB(p,m),alt:14000,pitch:2}); a.v=250*KT/Math.sqrt(atmo(14000).sig);
    S.fms.wi=rIdx('MONOX'); S.fcp.lat='NAV'; S.fcp.alt=8000; S.fcp.vert='ALT'; S.fcp.holdAlt=14000; S.fcp.mach=false; S.fcp.spd=250; S.thr=[.45,.45]; S.dcp.std=true; S.c.seatBelt='OFF'; S.c.lLandL=S.c.lLandR='OFF';
    S.dcp.minOn=true; S.dcp.dh=200; S.ecl.done.DES=0; S.xpdr={code:BZ.xpdr,mode:'AUTO',side:1}; S.fuel=[1000,1000]; }
  if(k=='bzapp'){ bzFms(true); S.pax=BZ.pax; const m=fxp('MONOX'), p=off(m,22,9); Object.assign(a,{x:p.x,y:p.y,hdg:brgAB(p,m),alt:6000,ias:220,vs:-1200});
    S.fms.wi=rIdx('MONOX'); S.fcp.lat='NAV'; S.fcp.alt=4000; S.fcp.vert='VS'; S.fcp.vs=-1200; S.fcp.spd=220; S.dcp.std=true; S.dcp.qnh=BZ.qnh; S.dcp.dh=200; S.elev=250; S.fcp.crs1=S.fcp.crs2=269;
    S.xpdr={code:BZ.xpdr,mode:'AUTO',side:1}; S.fuel=[900,900]; S.spd.v2=S.fms.v2||135; }
  if(k=='bzlanded'||k=='bzparked'){ bzFms(true); S.pax=BZ.pax; const p=off(RWY.thr,269,1.0); Object.assign(a,{x:p.x,y:p.y,hdg:360,gnd:true,alt:RWY.elev,v:6*KT}); S.fms.flt=BZ.flt; S.fuel=[850,850]; S.xpdr={code:BZ.xpdr,mode:'AUTO',side:1}; }
  if(k=='bzparked'){ atStand(); S.doorOpen=false;
    E.forEach(e=>Object.assign(e,{n1:0,n2:0,itt:180,ff:0,oilP:0,lit:false,run:false,starter:false}));
    S.c.fuelLevL=S.c.fuelLevR='CUTOFF'; S.c.gen1=S.c.gen2='OFF'; S.gpuAv=true; S.c.gpu=true; ['fuelPL','fuelPR','lBeacon','seatBelt','h3A','steering','lTaxi','lLandL','lLandR','lStrobe','packL','packR'].forEach(i=>S.c[i]='OFF');
    S.c.b10L=S.c.b10R=false; S.c.pbrake='ON'; S.c.flaps='0'; S.flapPos=0; S.c.rdMode='OFF'; S.xpdr={code:'2000',mode:'STBY',side:1}; S.ecl.done.PARK=1; S.thr=[0,0]; a.v=0;
    P=elec(); }
  S.c.bFD1=S.fcp.fd1; S.c.bFD2=S.fcp.fd2;
}

// ---------- Actions supplémentaires ----------
const A_0=A;
A=function(spec){
  const m=spec.match(/^([A-Za-z0-9]+)(?:=(.+))?$/), k=m[1], v=m[2];
  const T=(txt,ids,check,doit,btn)=>({spec,txt,ids,check,doit,btn});
  switch(k){
   case 'apuStart': return T('APU START',['apuStart'],()=>['start','avail'].includes(S.apu.st),()=>{ if(S.apu.st=='ready') PBX.apuStart.act(); });
   case 'qnhv': return T(`calage QNH ${v} (HPA)`,['hpa'],()=>!S.dcp.std&&S.dcp.qnh==+v,()=>{ S.dcp.qnh=+v; S.dcp.std=false; });
   case 'hdg': return T(`HDG ${v}`,['hdg'],()=>Math.round(S.fcp.hdg)==+v,()=>{ S.fcp.hdg=+v; });
   case 'navm': return T('mode NAV',['bNAV'],()=>S.fcp.lat=='NAV',()=>{ bzSkipSid(); navBtn(); });
   case 'xcode': return T(`transpondeur ${v}`,['rATC'],()=>S.xpdr.code==v,()=>{ S.xpdr.code=v; });
   case 'elev': return T(`LANDING ELEVATION ${v} ft`,['elevInc','elevDec'],()=>Math.abs(S.elev-(+v))<=10,()=>{ S.elev=+v; });
   case 'door': return T(v=='0'?'fermeture des portes (autorisée par le CDB)':'ouverture de la porte',[],()=>S.doorOpen==(v=='1'),()=>{ S.doorOpen=(v=='1'); },v=='0'?'Autoriser la fermeture des portes':'Ouvrir la porte passagers');
   case 'board': return T(v=='1'?'lancer l\'embarquement des passagers':'lancer le débarquement',[],()=>S.boarding==(v=='1'?1:-1)||(v=='1'?S.pax>=BZ.pax:S.pax<=0),()=>{ S.boarding=v=='1'?1:-1; },v=='1'?'Lancer l\'embarquement':'Lancer le débarquement');
   case 'taxi': { const tg=v=='stand'?BZ.stand:BZ.hp27; return T(v=='stand'?'rouler jusqu\'au parking':'rouler jusqu\'au point d\'attente 27',[],()=>!!S.bzTaxi||Math.hypot(S.ac.x-tg.x,S.ac.y-tg.y)<.03,()=>{ S.bzTaxi={x:tg.x,y:tg.y,hdg:v=='stand'?180:RWY.hdg}; S.c.pbrake='OFF'; },'Rouler'); }
   case 'fmsRte': return T('FMS : route BIQBIQ1, départ 27 VAVI3W, arrivée ILS27, ACTIVATE + EXEC',['MCDU'],()=>{ const r=S.fms.ra; return S.fms.act&&!S.fms.rm&&r&&r.orig=='LFBZ'&&r.dest=='LFBZ'&&r.sid=='VAVI3W'&&r.app=='ILS27'; },()=>bzRoute());
   case 'fmsFlt': return T('FMS : FLT NO '+BZ.flt,['MCDU'],()=>(S.fms.flt||'').replace(/\s/g,'')==BZ.flt,()=>{ S.fms.flt=BZ.flt; });
   case 'fmsPerf': return T('FMS : PERF INIT, CRZ ALT FL'+BZ.fl+', réserves',['MCDU'],()=>S.fms.crz==BZ.fl&&S.fms.resOk,()=>{ S.fms.crz=BZ.fl; S.fms.resOk=true; S.fms.ci=30; });
   case 'fmsTo': return T('FMS : N1 LIMIT (FLX) et TAKEOFF REF (EO ACC 1600)',['MCDU'],()=>!!S.fms.n1Sel&&!!S.fms.eoacc,()=>{ S.fms.n1Sel='FLX'; S.fms.tflex=40; S.fms.eoacc=1600; });
   case 'fmsZfw': return T('FMS : ZFW '+BZ.zfw+' puis V1, VR, V2 sélectionnées',['MCDU'],()=>Math.abs((S.fms.zfw||0)-BZ.zfw)<=100&&S.fms.v2s,()=>{ S.fms.zfw=BZ.zfw; fmsSpeeds(); ['v1','vr','v2'].forEach(x=>{ S.fms[x+'s']=true; S.spd[x]=S.fms[x]; }); });
   case 'trimTo': return T('trim de profondeur au trim décollage',['tUp','tDn'],()=>trimOk(),()=>{ S.stab=S.fms.trim; });
   case 'dirto': return T('FMS : DIRECT '+v+' (LEGS, '+v+' en 1L, EXEC) puis NAV',['MCDU','bNAV'],()=>{ const w=ROUTE[S.fms.wi]; return w&&w.n==v&&S.fms.act&&!S.fms.rm&&S.fcp.lat=='NAV'; },()=>{ const i=rIdx(v); if(i>=0){ S.fms.wi=i; S.fms.rm=null; } S.fcp.lat='NAV'; S.fcp.latArm=''; });
  }
  return A_0(spec);
};
// les points de départ (D2.6, INTC) déjà dépassés sont séquencés automatiquement
function bzSkipSid(){ const f=S.fms; if(!f.act||S.ac.gnd) return;
  for(let n=0;n<3;n++){ const w=ROUTE[f.wi]; if(!w||w.disc||!/^\(/.test(w.n)) return;
    const behind=Math.abs(angDiff(brgAB(S.ac,w.p),S.ac.hdg))>95 || Math.hypot(w.p.x-S.ac.x,w.p.y-S.ac.y)<0.9; if(!behind) return; f.wi++; } }

// ---------- Réponses de check-lists propres au vol ----------
const clResp0=clResp;
clResp=function(name,r){ if(VD.scn=='bz'||VD.scn=='bd'){ const n=name.toUpperCase();
    const R={'SAFETY ITEMS':'CHECKED','DOCUMENTATION':'ON BOARD, CHECKED','HOLD ITEM LIST':'CHECKED, NO ITEM','FLAPS':()=>sw('flaps')=='0'?'ZERO':sw('flaps'),'GEN (3)':'CHECKED',
      'EXTERNAL POWER':'NOT AVAILABLE','APU & GEN':'ON, ON','AIR CONDITIONING':'ON APU','CAS':'CHECKED','EXTERIOR INSPECTION':'COMPLETE','GEAR PINS (3)':'REMOVED, ON BOARD','FLIGHT PLAN':()=>VD.scn=='bd'?'BIQBOD1, CHECKED':'BIQBIQ1, CHECKED','BRIEFING':'COMPLETE',
      'PARKING BRAKE':()=>sw('pbrake')=='ON'?'SET':'RELEASED','EXTERNAL LIGHTS':'OFF, NAV ON','COCKPIT LIGHTING':'OFF','BATTERY':()=>sw('battery')=='ON'?'ON':'OFF'};
    for(const k in R) if(n==k||(n.startsWith(k)&&k.length>6)){ const x=R[k]; return typeof x=='function'?x():x; } }
  return clResp0(name,r); };

// ---------- Mouvements au sol, embarquement ----------
const bzPre0=VD.preTick;
VD.preTick=function(dt){
  if(VD.scn=='bz'||VD.scn=='bd'){
    if(S.boarding==1){ S._bt=(S._bt||0)+dt; if(S._bt>0.45){ S._bt=0; VD.dirty=true; S.pax=Math.min(BZ.pax,(S.pax||0)+1); if(S.pax>=BZ.pax) S.boarding=0; } }
    if(S.boarding==-1){ S._bt=(S._bt||0)+dt; if(S._bt>0.25){ S._bt=0; VD.dirty=true; S.pax=Math.max(0,(S.pax||0)-1); if(S.pax<=0) S.boarding=0; } }
    const t=S.bzTaxi, a=S.ac;
    if(t && a.gnd){ const d=Math.hypot(t.x-a.x,t.y-a.y), sp=18;
      if(d<0.02){ a.x=t.x; a.y=t.y; a.hdg=t.hdg; a.v=0; S.bzTaxi=null; S.c.pbrake='ON'; }
      else { const b=brgAB(a,t); a.hdg=wrap360(a.hdg+clamp(angDiff(b,a.hdg),-40*dt,40*dt)); const st=Math.min(d,sp*dt/3600); a.x+=st*Math.sin(b*D2R); a.y+=st*Math.cos(b*D2R); a.v=sp*KT*0.2; } }
    if(!a.gnd && S.fcp.lat=='NAV') bzSkipSid();
  }
  bzPre0(dt);
};

// ---------- Scénario ----------
const E2=(o)=>st('ENV',null,[],{env:o});
const phOf=id=>VDP_MPL.find(p=>p.id==id);
const clonePh=(id,o)=>Object.assign({},phOf(id),{steps:phOf(id).steps.slice()},o);
const sIdx=(steps,txt,from=0)=>steps.findIndex((s,i)=>i>=from&&s.s===txt);
const ATIS_TXT=`BIARRITZ INFORMATION ${BZ.atis}, RECORDED AT 1600 UTC. RUNWAY IN USE 27, EXPECT ILS Y APPROACH. WIND 300 DEGREES 10 KNOTS. VISIBILITY 7 KILOMETERS. OVERCAST 3000 FEET. TEMPERATURE 9, DEW POINT 6. QNH ${BZ.qnh}, QFE ${BZ.qfe}. TRANSITION LEVEL 60. ACKNOWLEDGE INFORMATION ${BZ.atis} ON FIRST CONTACT.`;
const TO_BRIEF='TAKE-OFF BRIEFING. RUNWAY 27, FLAPS 2, FLEX TAKE-OFF. VAVIX 3 WHISKY DEPARTURE: STRAIGHT AHEAD TO D2.6 BTZ, RIGHT TURN TRACK 360, THEN VAVIX. INITIAL CLIMB FLIGHT LEVEL 70. SAFETY ALTITUDE 2300 FEET NORTH, 4300 FEET SOUTH. ENGINE OUT ACCELERATION 1600. IN CASE OF FAILURE BEFORE V1, I CALL STOP; AFTER V1 WE CONTINUE, WE FLY THE ENGINE OUT PROCEDURE AND COME BACK FOR THE ILS 27. ANY QUESTION?';
const APP_BRIEF='APPROACH BRIEFING. ILS Y RUNWAY 27 VIA MONOX AND THE 12 DME ARC. LOCALIZER 111.35, FINAL COURSE 269. FINAL APPROACH FIX D7.2 BZ AT 2500 FEET. DECISION ALTITUDE 419 FEET, 200 FEET ABOVE THE THRESHOLD. MISSED APPROACH: STRAIGHT AHEAD TO D2.6 BTZ, RIGHT TURN, CLIMB 4000 FEET TO MONOX. LANDING ELEVATION 250 FEET. RUNWAY 2250 METERS, EXIT RIGHT. ANY QUESTION?';

const BZP=[
 {id:'bz_arr',n:'Arrivée à l\'avion et ENERGIZING',s:'HIL, tour avion, mise sous tension sur APU (do-list du CDB, l\'OPL surveille)',pre:'bzcold',steps:[
   st('PM','BONJOUR ! TOUR AVION EFFECTUÉ, LES DOCUMENTS SONT À BORD, LA HIL EST CONSULTÉE : PAS D\'ITEM EN COURS',[],{n:'Le CDB consulte la HIL (Hold Item List) et la MEL si nécessaire. Avion froid au parking de Biarritz, porte passagers ouverte.'}),
   st('PF','BIEN REÇU, JE SURVEILLE LA MISE SOUS TENSION',[],{n:'Le CDB effectue la do-list ENERGIZING THE AIRCRAFT, l\'OPL surveille (monitor).'}),
   st('PM','BATTERY ON',['battery=ON'],{n:'Batterie ON : tension > 22 V (page ELEC DC).'}),
   st('PM','WARNING, CAUTION, RESET',['mw','mc'],{n:'À la mise sous tension, l\'EICAS affiche les alarmes de l\'avion froid (PASSENGER DOOR, ENG OIL PRESS en rouge) : on acquitte.'}),
   st('PM','NAV LIGHTS ON, STAT PAGE DISPLAYED',['lNav=ON'],{n:'Vérifier les feux de navigation et la page STAT.'}),
   st('PM','PAS DE GROUPE DE PARC : ON DÉMARRE L\'APU',[],{n:'Sans GPU disponible, démarrer l\'APU.'}),
   st('PM','PWR FUEL ON',['apuPwr=ON']),
   st('PM','APU IN BITE',[],{w:()=>['bite','ready'].includes(S.apu.st),wt:'Message STAT APU IN BITE'}),
   st('PM','APU START',['apuStart'],{w:()=>S.apu.st=='ready',wt:'Fin du test BITE (quelques secondes)'}),
   st('PM','APU GEN OFF',[],{w:()=>S.apu.st=='avail',wt:'APU AVAIL (régime 100 %)',ff:()=>{ S.apu.rpm=99.5; }}),
   st('PM','APU GEN ON',['apuGen=ON','mc'],{n:'APU GEN ON, puis acquittement de la MASTER CAUTION (APU GEN OFF).'}),
   st('PM','SERV OFF',['serv=OFF'],{n:'Après APU GEN ON, penser à SERV OFF (et LOGO ON de nuit).'}),
   st('PM',null,['apuLcv=1','b10Iso=1','packL=ON','packR=ON'],{seq:1,n:'Conditionnement de l\'avion sur APU : APU LCV, ISOL 10TH, PACKS.'}),
   st('PM',null,['noSmk=ON','seatBelt=ON','emerLt=ARM'],{n:'NO SMOKING et SEAT BELTS ON, éclairage de secours ARM.'}),
   st('PM','ENERGIZING THE AIRCRAFT DO-LIST'),
   {cl:'ENRG',rd:'PM',solo:1},
   st('PF','MISE SOUS TENSION TERMINÉE, CHECK') ]},
 {id:'bz_prep',n:'Préparation : carburant, ATIS, FMS, briefing',s:'Plan de vol, ATIS 128.230, carton, FMS 737 (route BIQBIQ1), affichages, COCKPIT PREPARATION C/L',pre:'bzpwr',steps:[
   st('PM',`CARBURANT : BLOCK ${BZ.block}, TRIP 900, TAXI 200. LIMITATION STRUCTURALE : MTOW 23000`,[],{n:'Le CDB complète le plan de vol (carburant) et calcule la limitation structurale, qu\'il communique au PF.'}),
   st('PF','JE PRENDS L\'ATIS',[],{n:'ATIS de Biarritz sur 128.230.'}),
   st('ATIS',ATIS_TXT,[],{n:'Le PF note l\'ATIS et remplit le carton (première partie).'}),
   st('PF',`ATIS ${BZ.atis} : PISTE 27, VENT 300 POUR 10 NŒUDS, VISIBILITÉ 7 KILOMÈTRES, COUVERT 3000 PIEDS, 9 SUR 6, QNH ${BZ.qnh}`,[`qnhv=${BZ.qnh}`],{n:'Le PF affiche le QNH (bouton HPA) ; le PM vérifie la PLTOW.'}),
   st('PM','PLTOW CHECKED, MTOW 22600'),
   st('PF','JE PRÉPARE LE FMS',['fmsRte'],{n:'FMS 737 : INIT REF → IDENT, RTE → CO ROUTE BIQBIQ1, ACTIVATE + EXEC ; DEP ARR → DEP : 27 puis VAVI3W ; ARR : ILS27 ; EXEC. Vérifier LEGS (pas de discontinuité).'}),
   st('PF',null,['fmsFlt','fmsPerf'],{n:'RTE : FLT NO MT110. PERF INIT : CRZ ALT FL140, réserves (la ZFW sera entrée au load sheet).'}),
   st('PF',null,['fmsTo'],{n:'N1 LIMIT : FLX (TF 40). TAKEOFF REF : EO ACC 1600.'}),
   st('PF',null,['alt=7000','hdg=269','elev=250'],{n:'Affichages du départ : altitude FL070 (montée initiale), cap 269 (axe de piste), LANDING ELEVATION 250 ft.'}),
   st('PF','AFFICHAGES DU DÉPART CHECKÉS : FL 70, CAP 269, VOR BTZ 114.15'),
   st('PM','CHECK'),
   st('PF',TO_BRIEF,[],{n:'Briefing décollage par le PF (exemple).'}),
   st('PM','NO QUESTION'),
   st('PF','COCKPIT PREPARATION CHECK LIST'), {cl:'CKPT',rd:'PM'} ]},
 {id:'bz_board',n:'Passagers et load sheet',s:'Embarquement de 44 PAX, load sheet, ZFW et vitesses, fermeture des portes, annonce, mise en route',pre:'bzprepd',steps:[
   st('PM','ON PEUT FAIRE EMBARQUER LES PASSAGERS',['board=1'],{n:'L\'agent de piste lance l\'embarquement (suivez le compteur PAX).'}),
   st('PNC','CABINE : EMBARQUEMENT EN COURS',[],{w:()=>S.pax>=20,wt:'Embarquement des passagers',ff:()=>{ S.pax=BZ.pax; S.boarding=0; }}),
   st('AGENT',`VOICI LE LOAD SHEET DU MT 110 BA : ${BZ.pax} PASSAGERS, ZÉRO FUEL ${BZ.zfw}, DÉCOLLAGE 20100`,[],{n:'Arrivée du load sheet (voir le dossier du vol).'}),
   st('PM',`LOAD SHEET : ZFW ${BZ.zfw}, TOW 20100, MTOW 22600, ${BZ.pax} PAX, TRIM ${trimFromMac(BZ.mac)}`,[],{n:'Le CDB annonce ZFW, TOW, MTOW, PAX et TRIM.'}),
   st('PF',null,['fmsZfw','trimTo'],{n:'L\'OPL entre la ZFW dans le FMS en kg sur 5 chiffres (PERF INIT, 17700) et sélectionne V1, VR, V2 (TAKEOFF REF) ; trim affiché.'}),
   st('PF',()=>'V1 '+S.fms.v1+', VR '+S.fms.vr+', V2 '+S.fms.v2+', SET'),
   st('PM','CHECK',[],{n:'Le CDB complète le carton (seconde partie).'}),
   st('PNC',`COMMANDANT, ${BZ.pax} PASSAGERS À BORD, BAGAGES RANGÉS, CABINE PRÊTE`,[],{w:()=>S.pax>=BZ.pax,wt:'Fin de l\'embarquement',ff:()=>{ S.pax=BZ.pax; S.boarding=0; }}),
   st('PM','PAX CHECKED, VOUS POUVEZ FERMER LES PORTES',['door=0'],{n:'Le CDB vérifie le nombre de PAX et autorise la fermeture des portes (message PASSENGER DOOR effacé).'}),
   st('PF','MESDAMES ET MESSIEURS, BONSOIR ET BIENVENUE À BORD DE CE VOL MT 110 BA. NOUS ALLONS FAIRE UN VOL LOCAL AU DÉPART ET À DESTINATION DE BIARRITZ, D\'ENVIRON 45 MINUTES, AU NIVEAU 140. MERCI D\'ATTACHER VOS CEINTURES. BON VOL.',[],{n:'Annonce commerciale par le PF (PASSENGER ADDRESS).'}),
   st('PM','TU PEUX DEMANDER LA MISE EN ROUTE'),
   st('PF',`BIARRITZ GROUND, GOOD EVENING, MT 110 BA AT THE STAND, INFORMATION ${BZ.atis}, LOCAL FLIGHT, REQUEST START-UP`,[],{n:'Biarritz Ground 121.950 : les échanges avec le contrôle se font en anglais.'}),
   st('ATC',`MT 110 BA, GOOD EVENING, START-UP APPROVED. CLEARED LOCAL FLIGHT, VAVIX 3 WHISKY DEPARTURE, RUNWAY 27, CLIMB FLIGHT LEVEL 70, SQUAWK ${BZ.xpdr}`),
   st('PF',`START-UP APPROVED, CLEARED LOCAL FLIGHT, VAVIX 3 WHISKY RUNWAY 27, FLIGHT LEVEL 70, SQUAWK ${BZ.xpdr}, MT 110 BA`,[`xcode=${BZ.xpdr}`],{n:'Collationnement et affichage du code transpondeur (RTU, page ATC).'}),
   st('ATC','MT 110 BA, READBACK CORRECT') ]},
 clonePh('bstart',{id:'bz_bstart',pre:'bzready'}),
 clonePh('start',{id:'bz_start',pre:'bzready'}),
 clonePh('astart',{id:'bz_astart',pre:'bzeng'}),
 {id:'bz_taxi',n:'Roulage vers la piste 27',s:'Heure bloc, essais freins, T/O CONFIG, TAXI C/L, point d\'attente 27',pre:'bzastart',mod:()=>{ S.c.lTaxi='OFF'; S.c.pbrake='ON'; S.toCfgOk=false; S.ecl.done.TAXI=0; },steps:[
   st('PM','TU PEUX DEMANDER LE ROULAGE'),
   st('PF','BIARRITZ GROUND, MT 110 BA, READY TO TAXI',[],{n:'Demande de roulage (en anglais).'}),
   st('ATC',`MT 110 BA, TAXI TO HOLDING POINT RUNWAY 27, QNH ${BZ.qnh}`),
   st('PF',`TAXI TO HOLDING POINT RUNWAY 27, QNH ${BZ.qnh}, MT 110 BA`),
   st('PM',()=>'BLOC '+hhmm(),[],{n:'Annonce l\'heure bloc ; l\'OPL la note (OFP / DEP).'}),
   st('PM','CLEAR LEFT'), st('PF','CLEAR RIGHT'),
   st('PM','TAXI ON',['lTaxi=ON']), st('PM','PARK BRAKE OFF',['pbrake=OFF']),
   st('PM',null,['taxi=hp27'],{n:'Le CDB roule (bouton « Rouler » si vous êtes CDB).'}),
   st('PM','BRAKES CHECK'), st('PM','YOU HAVE BRAKES'), st('PF','BRAKES CHECK'), st('PF','YOU HAVE BRAKES'), st('PM','I HAVE BRAKES'),
   st('PF',null,[],{n:'Transmet l\'heure bloc aux Opérations (COM 2).'}),
   st('PM',()=>'HEADING '+pad(S.ac.hdg)+', PITCH ZERO, BANK ZERO'), st('PM','TOP'), st('PF','CHECK'),
   st('PM',null,['toConfig'],{n:'Appuie sur T/O CONFIG TEST quelques secondes.'}),
   st('PM','TAXI CHECK LIST'), {cl:'TAXI',rd:'PF'},
   st('PNC',null,['cabinOk'],{n:'Cabine prête : l\'hôtesse s\'assoit et s\'attache sur son strapontin ; OK CABIN s\'affiche en blanc sur le CAS.'}),
   st('PF','OK CABIN',[],{w:()=>S.cabinOk,wt:'OK CABIN sur le CAS',n:'Par le premier pilote qui s\'en aperçoit (appel du PNC).'}), st('PM','NOUS SERONS PRÊTS'),
   st('PM','POINT D\'ATTENTE 27',[],{w:()=>!S.bzTaxi,wt:'Arrivée au point d\'attente 27',ff:()=>{ const t=S.bzTaxi; if(t){ S.ac.x=t.x; S.ac.y=t.y; S.ac.hdg=t.hdg; S.bzTaxi=null; } }}),
   st('PF','BIARRITZ TOWER, MT 110 BA, HOLDING POINT RUNWAY 27, READY FOR DEPARTURE',[],{n:'Tour 118.7, au premier contact.'}),
   st('ATC','MT 110 BA, LINE UP AND WAIT RUNWAY 27'),
   st('PF','LINE UP AND WAIT RUNWAY 27, MT 110 BA'),
   st('PF','DÉCOLLAGE IMMINENT',[],{n:'Au PASSENGER ADDRESS, une fois autorisé à l\'alignement.'}),
   st('PM','BEFORE TAKE OFF PROCEDURE') ]},
 clonePh('bto',{id:'bz_bto',pre:'bzhp'}),
 (()=>{ const P=clonePh('to',{id:'bz_to',n:'Décollage piste 27, départ VAVIX 3W',s:'Autorisation, décollage, virage à droite au 360 à D2.6 BTZ, montée initiale FL070',pre:'bzlineup',
     mod:()=>{ S.trBrake=true; S.fcp.alt=7000; S.xpdr.code=BZ.xpdr; S.xpdr.mode='AUTO'; S.chrono={run:false,t:0,shown:false}; }}), s=P.steps;
   s.unshift(st('ATC','MT 110 BA, WIND 300 DEGREES 10 KNOTS, RUNWAY 27, CLEARED FOR TAKE-OFF'), st('PM','CLEARED FOR TAKE-OFF RUNWAY 27, MT 110 BA'));
   let i=sIdx(s,'IAS MODE SET, HDG MODE SET'); if(i>=0){ s.splice(i+2,0, st('PF','HEADING 360 SET',['hdg=360'],{w:()=>dBTZ()>=2.6,wt:'D2.6 BTZ : virage à droite, route 360'}), st('PM','CHECK')); }
   i=sIdx(s,'CLIMB MODE SET'); if(i>=0){ s.splice(i+2,0, st('PF','NAV MODE SET',['navm'],{n:'Rejoindre VAVIX en NAV (route FMS).'}), st('PM','CHECK')); }
   return P; })(),
 (()=>{ const P=clonePh('ato',{id:'bz_ato',n:'After take-off et montée vers le FL 140',s:'Contact départ, FL 140, transfert des bleeds, arrêt APU, check-list, CLIMB PROCEDURE au FL 100',pre:'bzclimb'}), s=P.steps;
   s.unshift(st('ATC','MT 110 BA, IDENTIFIED, CLIMB FLIGHT LEVEL 140'), st('PM','CLIMB FLIGHT LEVEL 140, MT 110 BA'), st('PF','FLIGHT LEVEL 140 SET',['alt=14000']), st('PM','CHECK'));
   return P; })(),
 {id:'bz_crz',n:'Mise en palier FL 140 et demi-tour',s:'ONE THOUSAND BEFORE, ALT STAR, ALT GREEN, annonce PA, direct MONOX et descente',pre:'bzfl130',steps:[
   st('PF','ONE THOUSAND BEFORE',[],{w:()=>S.ac.alt>=13000,wt:'Alerte d\'altitude (1 000 ft avant)',ff:()=>{ S.ac.alt=Math.max(S.ac.alt,12900); }}), st('PM','CHECK'),
   st('PF','ALT STAR',['thr=0.5'],{w:()=>S.fcp.vert=='ALT*',wt:'Capture ALT*',n:'Réduit la poussée pour ne pas accélérer en palier.'}), st('PM','CHECK'),
   st('PF','ALT GREEN',[],{w:()=>S.fcp.vert=='ALT',wt:'ALT vert'}), st('PM','CHECK'),
   st('PF','CRUISE THRUST SET',['thr=0.45'],{n:'Poussée de croisière pour tenir 250 kt au FL 140.'}), st('PM','CHECK'),
   st('PF','MESDAMES ET MESSIEURS, NOUS VOLONS AU NIVEAU 140 AU-DESSUS DES LANDES. NOUS ALLONS FAIRE DEMI-TOUR VERS BIARRITZ, ATTERRISSAGE DANS UNE VINGTAINE DE MINUTES.',[],{n:'Annonce PA (exemple).'}),
   st('ATC','MT 110 BA, TURN RIGHT DIRECT MONOX, DESCEND FLIGHT LEVEL 80'),
   st('PM','RIGHT DIRECT MONOX, DESCENDING FLIGHT LEVEL 80, MT 110 BA'),
   st('PF','DIRECT MONOX',['dirto=MONOX'],{n:'CDU : LEGS, tapez MONOX et placez-le en 1L, EXEC. Le mode NAV fait virer l\'avion.'}), st('PM','CHECK') ]},
 {id:'bz_des',n:'Descente et briefing approche',s:'TOD, FL 80, VS -2000, FL 100 : DESCENT PROCEDURE, briefing ILS Y 27, DESCENT C/L, autorisation d\'approche',pre:'bzcrz',steps:[
   st('PF','DÉBUT DE DESCENTE',[],{n:'Au PASSENGER ADDRESS.'}),
   st('PF','FLIGHT LEVEL 80 SET',['alt=8000']), st('PM','CHECK'),
   st('PF','VS MODE SET, VS MINUS 2000 SET, ALT BLUE',['vs=-2000'],{n:'Vario = GS / 2 × 10.'}), st('PM','CHECK'),
   st('PF',null,['thr=0'],{n:'Flight idle : 250 kt à -2 000 ft/min.'}),
   st('PM','FLIGHT LEVEL ONE HUNDRED',[],{w:()=>S.ac.alt<=10000,wt:'FL 100',ff:()=>{ S.ac.alt=Math.min(S.ac.alt,10100); }}), st('PF','DESCENT PROCEDURE'),
   st('PM','DESCENT PROCEDURE',['seatBelt=ON','lLandL=ON','lLandR=ON']), st('PM','DESCENT PROCEDURE COMPLETE'),
   st('PF',APP_BRIEF,['elev=250'],{n:'Briefing approche par le PF (carte 11-2 ILS Y 27). DH 200 sur le sélecteur MDA/DH.'}),
   st('PM','NO QUESTION'),
   st('PF','DESCENT CHECK LIST'), {cl:'DES',rd:'PM'},
   st('ATC','MT 110 BA, DESCEND 4000 FEET QNH 1018, CLEARED ILS Y APPROACH RUNWAY 27 VIA MONOX, 12 DME ARC'),
   st('PM','DESCENDING 4000 FEET QNH 1018, CLEARED ILS Y 27 VIA MONOX ARC, MT 110 BA') ]},
 {id:'bz_ils',n:'Approche ILS Y 27 et atterrissage',s:'QNH, arc 12 DME depuis MONOX, LOC / GS, sortie des traînées, minimums 419 ft, atterrissage',pre:'bzapp',steps:[
   st('PF','4000 FEET SET',['alt=4000']), st('PM','CHECK'),
   st('PM','TRANSITION LEVEL'), st('PF','SET QNH',[`qnhv=${BZ.qnh}`],{n:'Chacun affiche le QNH 1018.'}), st('PM','QNH SET'),
   st('PF','APPROACH CHECK LIST'), {cl:'APP',rd:'PM'},
   st('PF','SPEED 200 SET',['spd=200']), st('PM','CHECK'),
   E2({d:8,p:()=>fxp('MONOX'),alt:4000,ias:200,n:'Vers MONOX (IAF), descente vers 4 000 ft'}),
   st('PM','MONOX, STARTING THE ARC'), st('PF','3000 FEET SET',['alt=3000'],{n:'Arc 12 DME (vitesse MAX 210 kt), 3 000 ft avant l\'axe.'}), st('PM','CHECK'),
   E2({d:5,p:()=>fxp('D052L'),alt:3500,n:'Arc 12 DME BTZ'}), E2({d:5,p:()=>fxp('D065L'),alt:3000,n:'Arc 12 DME BTZ'}),
   st('PF','APP MODE SET, LOC BLUE, GS BLUE',['app']), st('PM','CHECK'),
   E2({d:4,p:()=>fxp('D078L'),n:'Fin de l\'arc'}), E2({d:3,p:()=>CL27(11.1),fma:{lat:'LOC*'},n:'Interception du LOC 269'}),
   st('PF','LOC STAR'), st('PM','CHECK'),
   E2({d:3,p:()=>CL27(10.2),hdg:269,fma:{lat:'LOC',latArm:''}}), st('PF','LOC GREEN'), st('PM','CHECK'),
   E2({d:3,p:()=>CL27(9.4),n:'Glide actif'}), st('PF','GLIDE ALIVE, FLAPS 1'), st('PM','SPEED CHECK, FLAPS 1',['flaps=1']),
   st('PF','SPEED 180, SET',['spd=180']), st('PM','CHECK'), st('PM','ATTERRISSAGE IMMINENT',[],{n:'Annonce aux passagers (Passenger Address).'}),
   st('PF','FLAPS 2'), st('PM','SPEED CHECK, FLAPS 2',['flaps=2']), E2({d:3,p:()=>CL27(8.6),alt:2500,ias:180}),
   st('PF','SPEED 170, SET',['spd=170']), st('PM','CHECK'),
   st('PF','GEAR DOWN'), st('PM','SPEED CHECK, GEAR DOWN',['gear=DOWN']), st('PM','TAXI ON',['lTaxi=ON']),
   st('PF','FLAPS 3'), st('PM','SPEED CHECK, FLAPS 3',['flaps=3']), E2({d:3,p:()=>CL27(7.7),ias:165}),
   st('PF','SPEED 160 SET',['spd=160']), st('PM','CHECK'),
   E2({d:2,p:()=>CL27(7.4),fma:{vert:'GS*',vertArm2:''}}), st('PF','GLIDE SLOPE STAR'), st('PM','CHECK'),
   E2({d:2,p:()=>CL27(7.2),fma:{vert:'GS'}}), st('PF','GLIDE SLOPE GREEN'), st('PM','CHECK'),
   st('PM','D7.2 BZ, 2500 FEET, CHECKED'), st('PF','CHECK'),
   E2({d:9,p:()=>CL27(4.7),alt:()=>GPa(4.7),ias:160,n:'1 500 ft au-dessus du seuil'}),
   st('PF','FLAPS FULL'), st('PM','SPEED CHECK, FLAPS FULL',['flaps=FULL'],{n:'Surveille la sortie des volets.'}), E2({d:4,p:()=>CL27(4.1),alt:()=>GPa(4.1),ias:142}),
   st('PF','SPEED 140 SET',['spd=140']), st('PM','CHECK'),
   st('PF','4000 FEET SET',['alt=4000'],{n:'Altitude de remise de gaz (4 000 ft vers MONOX).'}), st('PM','CHECK'),
   st('PF','LANDING CHECK LIST'), {cl:'LDG',rd:'PM'},
   st('ATC','MT 110 BA, WIND 300 DEGREES 10 KNOTS, RUNWAY 27, CLEARED TO LAND'), st('PM','CLEARED TO LAND RUNWAY 27, MT 110 BA'),
   E2({d:6,p:()=>CL27(3.15),alt:()=>GPa(3.15)}),
   st('PM','1000 FT STABILIZED'),
   E2({d:4,p:()=>CL27(2.5),alt:()=>GPa(2.5)}), st('PM','GROUND IN SIGHT'), st('PF','CHECK'), st('PM','RUNWAY IN SIGHT'), st('PF','CHECK'),
   E2({d:5,p:()=>CL27(1.57),alt:()=>GPa(1.57)}), st('AVION','FIVE HUNDRED'), st('PF','CLEAR TO LAND'), st('PM','CHECK'),
   E2({d:5,p:()=>CL27(0.94),alt:()=>GPa(0.94)}), st('AVION','ONE HUNDRED ABOVE'), st('PM','100 ABOVE'),
   E2({d:3,p:()=>CL27(0.63),alt:()=>GPa(0.63)}), st('AVION','MINIMUMS'), st('PM','MINIMUMS'),
   st('PF','CONTINUE, AP DISCONNECT',['apoff']),
   E2({d:3,p:()=>CL27(0.31),alt:()=>GPa(0.31)}), st('AVION','ONE HUNDRED'),
   E2({d:2,p:()=>CL27(0.16),alt:()=>GPa(0.16)}), st('AVION','RETARD'), st('PF',null,['thr=0'],{n:'Réduit complètement la poussée.'}),
   st('AVION','FORTY'), st('AVION','THIRTY'), st('AVION','TWENTY'), st('AVION','TEN'),
   E2({d:2,p:()=>CL27(-0.25),alt:()=>RWY.elev,vs:0,gnd:1,pitch:4}),
   st('PF',null,['rev=1'],{n:'Arme les reverses (bouton dans la carte).'}), st('PM','REV GREEN'), st('PM','DECEL',[],{n:'Le PM annonce la décélération (ou « NO DECEL »).'}),
   E2({d:7,p:()=>CL27(-0.95),ias:62,pitch:0}), st('PM','SIXTY'), st('PF',null,['rev=0'],{n:'Désarme les reverses.'}),
   st('PF','YOU HAVE CONTROLS, I HAVE COMMUNICATIONS'), st('PM','I HAVE CONTROLS, YOU HAVE COMMUNICATIONS') ]},
 (()=>{ const P=clonePh('park',{id:'bz_park',n:'After landing, roulage retour et arrêt des moteurs',s:'Dégagement, AFTER LANDING, roulage au parking, arrêt moteurs sur GPU, PARKING C/L',pre:'bzlanded'}), s=P.steps;
   s.unshift(st('ATC','MT 110 BA, DÉGAGEZ À DROITE, CONTACTEZ BIARRITZ SOL 121.95'), st('PF','DÉGAGEONS À DROITE, SOL 121.95, MT 110 BA'),
     st('PF','BIARRITZ GROUND, MT 110 BA, RUNWAY VACATED'), st('ATC','MT 110 BA, TAXI TO THE STAND'), st('PF','TAXI TO THE STAND, MT 110 BA'));
   const i=s.findIndex(x=>typeof x.s=='function'&&/BLOCK/.test(x.s()));
   if(i>=0) s.splice(i,0, st('PM',null,['taxi=stand'],{n:'Le CDB roule jusqu\'au parking.'}),
     st('PM','PARKING EN VUE, LE PLACEUR EST LÀ',[],{w:()=>!S.bzTaxi,wt:'Arrivée au parking',ff:()=>{ const t=S.bzTaxi; if(t){ S.ac.x=t.x; S.ac.y=t.y; S.ac.hdg=t.hdg; S.bzTaxi=null; } }}));
   return P; })(),
 {id:'bz_deb',n:'Débarquement et mise en sécurité',s:'Annonce d\'arrivée, ouverture de la porte, débarquement des 44 PAX, SECURING THE AIRCRAFT',pre:'bzparked',steps:[
   st('PF','MESDAMES ET MESSIEURS, BIENVENUE À BIARRITZ. IL EST '+'17 HEURES 30'+'. MERCI D\'AVOIR VOLÉ AVEC NOUS, ET BONNE SOIRÉE.',[],{n:'Annonce d\'arrivée (PASSENGER ADDRESS).'}),
   st('PM','PNC, VOUS POUVEZ OUVRIR LA PORTE',['door=1'],{n:'Moteurs arrêtés, BEACON OFF : le CDB autorise l\'ouverture de la porte.'}),
   st('PM','WARNING RESET',['mw','mc'],{n:'PASSENGER DOOR (rouge) : porte ouverte, on acquitte.'}),
   st('PNC','PORTE OUVERTE, DÉBARQUEMENT EN COURS',['board=0']),
   st('PNC','COMMANDANT, TOUS LES PASSAGERS ONT DÉBARQUÉ, CABINE VIDE',[],{w:()=>S.pax<=0,wt:'Débarquement des passagers',ff:()=>{ S.pax=0; S.boarding=0; }}),
   st('PM','MERCI. SECURING THE AIRCRAFT',[],{n:'Le CDB effectue la do-list SECURING THE AIRCRAFT.'}),
   st('PM',null,['seatBelt=ON','emerLt=OFF'],{n:'NO SMOKING et SEAT BELTS ON (do-list), éclairage de secours OFF.'}),
   st('PM','SECURING THE AIRCRAFT DO-LIST'),
   {cl:'SECU',rd:'PM',solo:1},
   st('PM','VOL TERMINÉ. BEAU TRAVAIL, ON PASSE AU DÉBRIEFING !') ]}
];
// Le roulage du CDB : dans les phases clonées, la place gauche reste le PM (CDB)

// ---------- Bandeau cabine et dossier du vol dans la carte ----------
const vdCard0=vdCard;
vdCard=function(){ vdCard0(); const c=$('#vdCard'); if(!c||!(VD.scn=='bz'||VD.scn=='bd')||c.style.display=='none') return;
  const lh=c.querySelector('.lh span, .lh'); if(lh) lh.innerHTML=lh.innerHTML.replace('Vol développé ·','Vol local Biarritz ·'); if(VD.min) return;
  const pax=S.pax||0, door=S.doorOpen, mv=S.boarding==1?' · embarquement…':S.boarding==-1?' · débarquement…':'', tx=S.bzTaxi?' · roulage en cours':'';
  const h=`<div class="bzCab"><span class="bzT">MCC 1 · LFBZ-LFBZ · ${BZ.cs}</span><span class="${door?'bzA':'bzG'}">🚪 Porte ${door?'OUVERTE':'fermée'}</span><span>👥 PAX <b>${pax}</b>/${BZ.pax}${mv}</span><span class="bzBar"><i style="width:${Math.round(pax/BZ.pax*100)}%"></i></span><span>${tx}</span><button class="ibtn" data-bzdoc="1">📁 Dossier du vol</button></div>`;
  c.insertAdjacentHTML('beforeend',h); };
document.addEventListener('keydown',e=>{ if(e.key=='Escape'&&$('#bzDoc')){ e.stopImmediatePropagation(); bzDoc(false); } },true);
document.addEventListener('click',e=>{ if(e.target.id=='bzDoc') bzDoc(false); if(e.target.closest('[data-bzdoc]')) bzDoc(true); if(e.target.closest('[data-bzx]')) bzDoc(false); });
function bzDoc(show){ let d=$('#bzDoc'); if(!show){ if(d) d.remove(); return; } if(d){ d.remove(); return; }
  const v=S.fms.v2?`V1 ${S.fms.v1} · VR ${S.fms.vr} · V2 ${S.fms.v2}`:'(après le load sheet)';
  document.body.insertAdjacentHTML('beforeend',`<div id="bzDoc" class="bzDoc"><div class="bzDi"><div class="bzDh"><h3>Dossier du vol · MCC 1 · ${BZ.cs} · LFBZ - LFBZ</h3><button class="ibtn" data-bzx="1">Fermer ✕ <kbd>Échap</kbd></button></div>
   <div class="bzG2">
    <div><h4>Programme</h4><table><tr><td>Avion</td><td>CBJET 45 F-GPKN</td></tr><tr><td>Heure</td><td>17:30 locale (16:30 UTC)</td></tr><tr><td>Passagers</td><td>${BZ.pax} PAX</td></tr><tr><td>Croisière</td><td>FL ${BZ.fl}</td></tr><tr><td>Route FMS</td><td>BIQBIQ1 : 27 VAVI3W VAVIX, MONOX, ILS27</td></tr></table></div>
    <div><h4>ATIS ${BZ.atis} · 128.230</h4><table><tr><td>Piste</td><td>27 décollage et atterrissage, ILS Y 27</td></tr><tr><td>Vent</td><td>300° / 10 kt</td></tr><tr><td>Visibilité</td><td>7 000 m</td></tr><tr><td>Nuages</td><td>couvert 3 000 ft</td></tr><tr><td>T / Td</td><td>9 / 6</td></tr><tr><td>QNH / QFE</td><td>${BZ.qnh} / ${BZ.qfe}</td></tr></table></div>
    <div><h4>Fréquences</h4><table><tr><td>ATIS</td><td>128.230</td></tr><tr><td>Sol</td><td>121.950</td></tr><tr><td>Tour</td><td>118.700</td></tr><tr><td>Approche</td><td>125.600</td></tr><tr><td>VOR DME BTZ</td><td>114.15</td></tr><tr><td>LOC BZ 27</td><td>111.35 · 269°</td></tr></table></div>
    <div><h4>Load sheet (simplifié)</h4><table><tr><td>DOW</td><td>14 000</td></tr><tr><td>PAX</td><td>${BZ.pax} × 84 kg</td></tr><tr><td>ZFW</td><td>${BZ.zfw} (max 19 000)</td></tr><tr><td>Take-off fuel</td><td>${BZ.tof} (block ${BZ.block}, taxi 200)</td></tr><tr><td>TOW</td><td>20 100 (MTOW 22 600)</td></tr><tr><td>MAC / TRIM</td><td>${BZ.mac} % / ${trimFromMac(BZ.mac)}</td></tr><tr><td>Vitesses</td><td>${v}</td></tr></table></div>
    <div><h4>Départ VAVIX 3W (RWY 27)</h4><p>Tout droit jusqu'à D2.6 BTZ, virage à droite route 360°, interception du radial 040 SSN vers VAVIX. Montée initiale FL 070. Pente mini 6 % jusqu'à 2 000 ft. Altitude de transition 5 000 ft. EO ACC 1 600 ft.</p></div>
    <div><h4>ILS Y 27</h4><p>IAF MONOX, arc 12 DME BTZ (MAX 210 kt), LOC 269° à D11.1 à 3 000 ft, FAF D7.2 BZ à 2 500 ft, plan 3°. DA 419 ft (200 ft). Remise de gaz : tout droit jusqu'à D2.6 BTZ, virage à droite (MAX 220 kt) route 360°, puis R-320 et arc 12 DME vers MONOX, montée 4 000 ft. Terrain 245 ft, seuil 27 à 219 ft.</p></div>
   </div><p class="note">Données d'entraînement simplifiées d'après les cartes Jeppesen du mémento (12 APR 24) : non utilisables pour le vol réel.</p></div></div>`); }

// ---------- Choix du scénario dans la page Vol développé ----------
const renderVD0=renderVD;
renderVD=function(){ renderVD0(); const B=$('#v-vd'); if(!B) return;
  B.insertAdjacentHTML('afterbegin',`<div class="card bzPick" style="border-top-color:#0b6e8a"><h3>Scénario</h3><div class="bzOpts">
    <button class="bzOpt ${VD.scn=='mpl'?'on':''}" data-scn="mpl"><b>Vol développé du mémento</b><span>Montpellier → Strasbourg (MT 860), phase par phase, du before start au parking.</span></button>
    <button class="bzOpt ${VD.scn=='bz'?'on':''}" data-scn="bz"><b>✈ Vol local Biarritz · MCC 1</b><span>LFBZ → LFBZ (MT 110 BA, 44 PAX, FL 140) : de l'arrivée à l'avion jusqu'au débarquement des passagers, en ${BZP.length} étapes.</span></button></div>
    <div class="bzDemo"><button class="ibtn pri" data-bzdemo="all">▶ Regarder tout le vol : l'ordinateur joue le PF et le PM</button><button class="ibtn" data-bzdemo="to">▶ Exemple : le décollage (PF + PM)</button></div>
    ${VD.scn=='bz'?'<p class="note" style="margin:8px 0 0">Enchaînez les étapes dans l\'ordre ou reprenez n\'importe laquelle : chacune repart d\'une situation propre. « Lancer le vol complet » joue tout le vol, du cockpit froid à la mise en sécurité. <button class="ibtn" data-bzdoc="1">📁 Dossier du vol</button></p>':''}</div>`);
  if(VD.scn=='bz') B.querySelectorAll('p').forEach(p=>{ if(/du before start au parking/.test(p.innerHTML)) p.innerHTML=p.innerHTML.replace('du before start au parking','du cockpit froid au débarquement des passagers, avec le contrôle, le PNC et l\'agent de piste'); });
  B.querySelectorAll('[data-bzdemo]').forEach(b=>b.onclick=()=>{ audioInit(); VD.voice=true; VD.demo=true; if(b.dataset.bzdemo=='all'){ VD.demoOne=false; VD.start(0); } else { const i=VDP.findIndex(p=>/^(bz_)?to$/.test(p.id)); VD.start(i); VD.demoOne=true; } });
  B.querySelectorAll('[data-scn]').forEach(b=>b.onclick=()=>{ if(setScn(b.dataset.scn)){ renderVD(); toast(VD.scn=='bz'?'Avion au parking de Biarritz, cockpit froid':'Retour à Montpellier'); } });
};
// les leçons et le rejeu du décollage se font à Montpellier
const startLesson0=startLesson; startLesson=function(i){ if(VD.scn=='bz') setScn('mpl',{force:true,noPreset:true}); startLesson0(i); };
if(window.RP){ const rr=RP.reset; RP.reset=function(){ if(VD.scn=='bz') setScn('mpl',{force:true,noPreset:true}); rr.apply(RP,arguments); }; }

// ---------- Session à deux : le scénario suit l'hôte ----------
if(window.NET){
  const ap0=NET.applySnap; NET.applySnap=function(m){ if(m.S&&m.S.scn&&m.S.scn!=VD.scn){ setScn(m.S.scn,{force:true,noPreset:true}); } return ap0(m); };
  const od0=NET.onData; NET.onData=function(m){ if(m&&m.t=='vdstart'&&m.scn&&NET.host) setScn(m.scn,{force:true,noPreset:true}); return od0(m); };
  const vs0=VD.start; VD.start=function(ph,opt){ if(NET.guest){ NET.send({t:'vdstart',ph,scn:VD.scn}); return; } return vs0(ph,opt); };
}

// ---------- Entrée de menu ----------
(function(){ const nb=document.querySelector('.nv[data-v="vd"]'); if(nb && !document.querySelector('#navBZ')){
  nb.insertAdjacentHTML('afterend','<button class="nv" id="navBZ" data-v="vd"><i style="background:#0b6e8a">⌂</i><span>Vol local Biarritz</span><em>MCC 1</em></button>');
  $('#navBZ').onclick=()=>{ if(VD.scn!='bz') setScn('bz'); };
  nb.addEventListener('click',()=>{},true); } })();

