// ===================== VOL LOCAL BIARRITZ → BIARRITZ (MT 110 BA) =====================
// Même moteur que le vol Biarritz → Bordeaux : départ VAVIX 3W piste 27, montée FL 100, direct BIDAC,
// ILS 27 par la transition BIDAC, remise de gaz en option, retour au poste avec groupe de parc (GPU).
// Données d'entraînement simplifiées : non utilisables pour le vol réel.
var FLT={k:'bd'};
FLT.info=()=>FLT.k=='bb'
  ?{k:'bb',cs:'MT 110 BA',flt:'MT110',route:'LFBZ → LFBZ',title:'Biarritz → Biarritz',long:'Vol local Biarritz → Biarritz',fl:100,dest:'Biarritz',cold:'bbcold'}
  :{k:'bd',cs:'MT 200 DU',flt:'MT200',route:'LFBZ → LFBD',title:'Biarritz → Bordeaux',long:'Vol Biarritz → Bordeaux',fl:140,dest:'Bordeaux',cold:'bdcold'};
ROLEFR.OPS='Opérations';

// ---------- Navigation : BIDAC, point d'interception, ILS 27 par BIDAC ----------
(function(){
  const F=(n,p,t,f)=>NDB.F[n]={n,p,t,f};
  const thr=BZ.thr, IF=off(thr,89,10.5);
  F('IBZ27',IF,'WPT'); F('BIDAC',off(IF,113,6),'WPT');
  NDB.AP.LFBZ.apps.ILS27={rwy:'27',legs:[['BIDAC',null,{alt:'4000'}],['IBZ27',null,{alt:'3000'}],['FI27',null,{alt:'2500'}],['RW27',thr,{alt:'270'}]]};
  NDB.CO.BIQBIQ1={orig:'LFBZ',dest:'LFBZ',enr:['VAVIX']};
  BZ.if27=IF; BZ.mid=off(thr,269,0.62);
  // roulage retour : dégagement à droite à mi-piste, taxiway parallèle, virage sur le poste (nez au sud)
  const taxiN=off(off(thr,269,0.605),358,0.108);
  TX.standBZ={path:[off(BZ.mid,358,0.045),taxiN,off(BZ.stand,120,0.06),off(BZ.stand,40,0.045),BZ.stand],hdg:180,name:'poste de stationnement (GPU disponible)'};
})();
function bbRoute(){ const r=newRte(); Object.assign(r,{co:'BIQBIQ1',orig:'LFBZ',dest:'LFBZ',rwy:'27',sid:'VAVI3W',app:'ILS27',enr:['VAVIX']}); rebuild(r); setActive(r); S.fms.rx=null; S.fms.rm=null; S.fms.wi=1; }
const BIDp=()=>fxp('BIDAC'), RDL36=d=>off(BZ.btz,36,d);

// ---------- Situations de départ ----------
function bbPreset(k){
  const g={bbcold:'bdcold',bbpwr:'bdpwr',bbprepd:'bdprepd',bbready:'bdready',bbeng:'bdeng',bbastart:'bdastart',bbhp:'bdhp',bblineup:'bdlineup',bbclimb:'bdclimb',
    bbcrz:'bdcrz',bbdes:'bdcrz',bbapp:'bdapp',bblanded:'bdlanded',bbparked:'bdparked'}[k]||'bdcold';
  bdPreset(g); setAirport('LFBZ');
  const a=S.ac, early=['bbcold','bbpwr'].includes(k);
  if(!early){ bbRoute(); S.fms.flt='MT110'; S.fms.crz=100; S.fms.tflex=48; }
  S.dcp.qnh=BZ.qnh; S.elev=250; S.fcp.crs1=S.fcp.crs2=269;
  if(k=='bbclimb'){ S.fms.wi=Math.max(1,rIdx('VAVIX')); }
  if(k=='bbcrz'){ const p=RDL36(13); Object.assign(a,{x:p.x,y:p.y,hdg:36,alt:9200,pitch:4,gnd:false}); a.v=250*KT/Math.sqrt(atmo(9200).sig);
    S.fms.wi=rIdx('VAVIX'); S.fcp.lat='NAV'; S.fcp.alt=10000; S.fcp.vert='CLB'; S.fcp.spd=250; S.thr=[.89,.89]; S.thrDet='CLB'; S.dcp.std=true; S.c.seatBelt='ON';
    S.dcp.minOn=true; S.dcp.dh=200; S.ecl.done.DES=0; }
  if(k=='bbdes'){ const b=BIDp(), from=RDL36(18), p=off(b,brgAB(b,from),15); Object.assign(a,{x:p.x,y:p.y,hdg:brgAB(p,b),alt:10000,pitch:2,gnd:false}); a.v=250*KT/Math.sqrt(atmo(10000).sig);
    S.fms.wi=rIdx('BIDAC'); S.fcp.lat='NAV'; S.fcp.alt=6000; S.fcp.vert='ALT'; S.fcp.holdAlt=10000; S.thr=[.5,.5]; S.thrDet='CRZ'; S.dcp.std=true; S.c.seatBelt='OFF'; S.c.lLandL=S.c.lLandR='OFF';
    S.dcp.minOn=true; S.dcp.dh=200; S.ecl.done.DES=0; }
  if(k=='bbapp'){ const b=BIDp(), from=RDL36(18), p=off(b,brgAB(b,from),7); Object.assign(a,{x:p.x,y:p.y,hdg:brgAB(p,b),alt:5000,vs:-800,gnd:false}); a.v=220*KT/Math.sqrt(atmo(5000).sig);
    S.fms.wi=rIdx('BIDAC'); S.fcp.lat='NAV'; S.fcp.alt=4000; S.fcp.vert='VS'; S.fcp.vs=-800; S.fcp.spd=220; S.thr=[.25,.25]; S.thrDet='DES'; S.dcp.std=false; S.dcp.dh=200; S.dcp.minOn=true; S.c.seatBelt='ON'; S.c.lLandL=S.c.lLandR='ON'; }
  if(k=='bblanded'){ Object.assign(a,{x:BZ.mid.x,y:BZ.mid.y,hdg:269,gnd:true,alt:BZRWY.elev,v:8*KT}); }
  if(k=='bbparked'){ Object.assign(a,{x:BZ.stand.x,y:BZ.stand.y,hdg:180,gnd:true,alt:BZRWY.elev,v:0}); }
  S.fltK='bb'; S.gaOpt=!!FLT.ga;
}
const vdPresetBD=vdPreset;
vdPreset=function(k){ if(/^bb/.test(k)){ S.cabinOk=false; bbPreset(k); if(/(hp|lineup)$/.test(k)) S.cabinOk=true; return; } vdPresetBD(k); S.fltK=FLT.k; };

// ---------- Actions ----------
const A_BB0=A;
A=function(spec){
  const m=spec.match(/^([A-Za-z0-9]+)(?:=(.+))?$/), k=m&&m[1], v=m&&m[2];
  const T=(txt,ids,check,doit,btn)=>({spec,txt,ids,check,doit,btn});
  if(k=='gaArm') return T('',[],()=>!!VD.gaArm||!S.scripted,()=>{ VD.gaArm=true; });
  if(k=='scr') return T('',[],()=>!!S.scripted,()=>{ S.scripted=true; VD.gaArm=false; S.ac.ias=S.ac.ias||200; S.ecl.done.APP=S.ecl.done.LDG=0; });
  if(k=='fmsTo') return T('FMS : N1 LIMIT (FLX, TF 48) et TAKEOFF REF (EO ACC 1600)',['MCDU'],()=>!!S.fms.n1Sel&&!!S.fms.eoacc,()=>{ S.fms.n1Sel='FLX'; S.fms.tflex=48; S.fms.eoacc=1600; });
  if(FLT.k=='bb'){
    if(k=='fmsRte') return T('FMS : route BIQBIQ1, départ 27 VAVI3W, arrivée ILS27 (transition BIDAC), ACTIVATE + EXEC',['MCDU'],()=>{ const r=S.fms.ra; return S.fms.act&&!S.fms.rm&&r&&r.orig=='LFBZ'&&r.dest=='LFBZ'&&r.sid=='VAVI3W'; },()=>bbRoute());
    if(k=='fmsFlt') return T('FMS : FLT NO MT110',['MCDU'],()=>(S.fms.flt||'').replace(/\s/g,'')=='MT110',()=>{ S.fms.flt='MT110'; });
    if(k=='fmsPerf') return T('FMS : PERF INIT, CRZ ALT FL100, réserves',['MCDU'],()=>S.fms.crz==100&&S.fms.resOk,()=>{ S.fms.crz=100; S.fms.resOk=true; S.fms.ci=30; });
  }
  return A_BB0(spec);
};
// SECURING THE AIRCRAFT : le GPU est branché au poste
const clRespBB=clResp;
clResp=function(name,r){ const n=(name||'').toUpperCase(); if(n=='EXTERNAL POWER'&&S.gpuAv&&S.c.gpu) return 'ON'; return clRespBB(name,r); };

// ---------- Scénario ----------
const RBB=[['BRIEFING ÉQUIPAGE : VOL MT 200 DU POUR BORDEAUX MÉRIGNAC, 35 MINUTES DE VOL AU NIVEAU 140','BRIEFING ÉQUIPAGE : VOL LOCAL MT 110 BA, DÉPART ET RETOUR À BIARRITZ, 35 MINUTES DE VOL AU NIVEAU 100'],
  ['NOUS PARTONS POUR BORDEAUX MÉRIGNAC. LE TEMPS DE VOL SERA D\'ENVIRON 35 MINUTES, AU NIVEAU 140','NOUS ALLONS FAIRE UN VOL LOCAL AU DÉPART ET À DESTINATION DE BIARRITZ, D\'ENVIRON 35 MINUTES, AU NIVEAU 100'],
  ['DESTINATION BORDEAUX, REQUEST','LOCAL FLIGHT, REQUEST'],['CLEARED TO BORDEAUX MERIGNAC','CLEARED LOCAL FLIGHT'],
  ['MT 200 DU','MT 110 BA'],['MT200','MT110'],['BIQBOD1','BIQBIQ1'],['ARR : VAVI1Z puis ILS23','ARR : ILS27, transition BIDAC'],['CRZ ALT FL140','CRZ ALT FL100'],['LFBZ → LFBD','LFBZ → LFBZ']];
const R2=x=>typeof x=='string'?RBB.reduce((s,[a,b])=>s.split(a).join(b),x):x;
const cl2=s0=>Object.assign({},s0,{s:R2(s0.s),n:R2(s0.n),wt:R2(s0.wt)});
const bdOf=id=>BDP.find(p=>p.id==id);
const fromBD=(id,o)=>{ const P=bdOf(id); return Object.assign({},P,{steps:P.steps.map(cl2),pre:P.pre.replace(/^bd/,'bb')},o); };
const ATIS_BB='BIARRITZ INFORMATION LIMA, RECORDED AT 1700 UTC. RUNWAY IN USE 27, EXPECT ILS APPROACH, TRANSITION BIDAC. WIND 300 DEGREES 10 KNOTS. VISIBILITY 7 KILOMETERS. OVERCAST 3000 FEET. TEMPERATURE 9, DEW POINT 6. QNH 1018. TRANSITION LEVEL 60. ACKNOWLEDGE INFORMATION LIMA ON FIRST CONTACT.';
const APP_BB='APPROACH BRIEFING. ILS RUNWAY 27, TRANSITION BIDAC. LOCALIZER 111.35, FINAL COURSE 269. FROM BIDAC, TRACK 293 AND DESCEND 3000 FEET TO INTERCEPT THE LOCALIZER. FINAL APPROACH FIX D7.2 BZ AT 2500 FEET. DECISION ALTITUDE 419 FEET, 200 FEET ABOVE THE THRESHOLD. MISSED APPROACH: STRAIGHT AHEAD TO D2.6 BTZ, RIGHT TURN TRACK 360, CLIMB 4000 FEET. LANDING ELEVATION 250 FEET. RUNWAY 2250 METERS, VACATE RIGHT. GPU AVAILABLE ON STAND. ANY QUESTION?';
const sTxt=(steps,txt)=>steps.findIndex(x=>x.s===txt);

// finale ILS 27 (du glide actif jusqu'aux minimums), puis atterrissage : tirées du vol local d'origine
const ILS0=BZP.find(p=>p.id=='bz_ils').steps;
function finalToMins(){ const i0=ILS0.findIndex(x=>x.env&&x.env.n=='Glide actif'), iM=ILS0.findIndex((x,i)=>i>i0&&x.r=='PM'&&x.s==='MINIMUMS');
  const s=ILS0.slice(i0,iM+1).map(x=>Object.assign({},x));
  const g=s.findIndex(x=>x.s==='4000 FEET SET'); if(g>=0) s[g]=Object.assign({},s[g],{n:'Altitude de remise de gaz : 4 000 ft (tout droit jusqu\'à D2.6 BTZ, puis virage à droite route 360).'});
  const c=s.findIndex(x=>x.r=='ATC'&&/CLEARED TO LAND/.test(x.s||'')); if(c>=0) s.splice(c,0, st('PM','BIARRITZ TOWER, MT 110 BA, ESTABLISHED ILS 27'));
  const k=s.findIndex(x=>x.s==='1000 FT STABILIZED'); if(k>=0) s.splice(k+1,0, st('PNC','PERSONNEL NAVIGANT, ASSIS POUR L\'ATTERRISSAGE',[],{n:'L\'hôtesse s\'assoit sur son strapontin.'}));
  return s; }
function landing(){ const iM=ILS0.findIndex(x=>x.r=='PM'&&x.s==='MINIMUMS'), s=ILS0.slice(iM+1).map(x=>Object.assign({},x));
  const r=s.findIndex(x=>x.env&&x.env.ias==62); if(r>=0) s[r]=E2({d:8,p:()=>BZ.mid,ias:15,pitch:0,n:'Décélération, sortie à droite à mi-piste'});
  return s; }
function goAround(){ return [
  st('NARR',null,['gaArm=1']),
  st('PF','GO AROUND, FLAPS 2',['toga','apoff'],{n:'Décision de remise de gaz : appuie sur TOGA puis sur AP/DISC.'}), st('PM','FLAPS 2',['flaps=2']),
  st('PF','SET GO AROUND THRUST',['thr=0.87'],{n:'Affiche l\'assiette (12°) et pousse les manettes sur le cran T/O.'}), st('PM','GO AROUND THRUST SET'),
  st('PM','POSITIVE CLIMB',[],{w:()=>S.ac.vs>200,wt:'Vario > 0'}), st('PF','GEAR UP'), st('PM','GEAR UP, TAXI OFF',['gear=UP','lTaxi=OFF']),
  st('PM','BIARRITZ TOWER, MT 110 BA, GOING AROUND'),
  st('ATC','MT 110 BA, ROGER, FOLLOW THE MISSED APPROACH PROCEDURE, CLIMB 4000 FEET'), st('PM','MISSED APPROACH, CLIMBING 4000 FEET, MT 110 BA'),
  st('PM','IAS MODE SET, HDG MODE SET',['iasm','hdgm'],{w:()=>S.ac.ias>=(S.spd.v2||135)+10,wt:'V2 + 10'}), st('PF','CHECK'),
  st('PF','SET AUTO PILOT',[],{w:()=>AGL()>=600,wt:'600 ft AGL'}), st('PM','AUTO PILOT SET',['ap']), st('PF','CHECK'),
  st('PF','SET CLIMB THRUST',[],{w:()=>AGL()>=1500,wt:'1 500 ft AGL'}), st('PM','CLIMB THRUST SET',['thr=0.89']),
  st('PF','SPEED 200 SET',['spd=200']), st('PM','CHECK'),
  st('PF','HEADING 360 SET',['hdg=360'],{w:()=>dBTZ()>=2.6,wt:'D2.6 BTZ : virage à droite, route 360',ff:()=>{ const p=off(BZ.btz,269,2.7); S.ac.x=p.x; S.ac.y=p.y; }}), st('PM','CHECK'),
  st('PF','FLAPS 1',[],{w:()=>S.ac.ias>=Fspd(),wt:'Repère F'}), st('PM','SPEED CHECK'), st('PM','FLAPS 1',['flaps=1']),
  st('PF','FLAPS 0',[],{w:()=>S.ac.ias>=Sspd(),wt:'Repère S'}), st('PM','SPEED CHECK'), st('PM','FLAPS 0',['flaps=0']),
  st('PF','ALT STAR',['thr=0.5'],{w:()=>/^ALT/.test(S.fcp.vert||''),wt:'Capture de 4 000 ft',ff:()=>{ S.ac.alt=Math.max(S.ac.alt,3800); },n:'Manettes sur CRZ : la régulation tient la vitesse affichée (200 kt).'}), st('PM','CHECK'),
  st('PF','AFTER TAKE OFF CHECK LIST'), st('PM','AFTER TAKE OFF CHECK LIST COMPLETE',[],{n:'Après une remise de gaz : train rentré, volets 0, APU non concerné.'}),
  st('PF','MESDAMES ET MESSIEURS, ICI LE POSTE DE PILOTAGE. NOUS AVONS INTERROMPU NOTRE APPROCHE ET REMIS LES GAZ : C\'EST UNE MANŒUVRE NORMALE. NOUS ALLONS NOUS PRÉSENTER À NOUVEAU, ATTERRISSAGE DANS UNE DIZAINE DE MINUTES.',[],{n:'Annonce aux passagers (PASSENGER ADDRESS).'}),
  st('PNC','COMMANDANT, LA CABINE EST CALME, LES PASSAGERS SONT ATTACHÉS.',[],{n:'Appel de l\'hôtesse à l\'interphone.'}), st('PM','MERCI, ON SE REPRÉSENTE DANS DIX MINUTES.'),
  st('ATC','MT 110 BA, CONTACT BIARRITZ APPROACH 125.6'), st('PM','125.6, MT 110 BA'),
  st('PM','BIARRITZ APPROACH, MT 110 BA, MISSED APPROACH, CLIMBING 4000 FEET'),
  st('ATC','MT 110 BA, RADAR CONTACT. TURN RIGHT HEADING 090, MAINTAIN 4000 FEET, VECTORS FOR A NEW ILS APPROACH RUNWAY 27'),
  st('PM','RIGHT HEADING 090, MAINTAINING 4000 FEET, MT 110 BA'),
  st('PF','HEADING 090 SET',['hdg=90']), st('PM','CHECK'),
  st('NARR',null,['scr=1']),
  E2({d:14,p:()=>off(CL27(1),0,4.5),alt:4000,ias:200,n:'Vent arrière main droite, au nord du terrain'}),
  st('PF','APPROACH CHECK LIST'), {cl:'APP',rd:'PM'},
  E2({d:14,p:()=>off(CL27(9),0,4.5),alt:4000,ias:200,n:'Vent arrière'}),
  st('ATC','MT 110 BA, TURN RIGHT HEADING 180, DESCEND 3000 FEET QNH 1018'), st('PM','RIGHT HEADING 180, DESCENDING 3000 FEET, MT 110 BA'),
  st('PF','HEADING 180, 3000 FEET SET',['hdg=180','alt=3000']), st('PM','CHECK'),
  E2({d:9,p:()=>off(CL27(12.5),0,2.2),alt:3000,n:'Étape de base'}),
  st('ATC','MT 110 BA, TURN RIGHT HEADING 240, CLEARED ILS APPROACH RUNWAY 27'), st('PM','RIGHT HEADING 240, CLEARED ILS 27, MT 110 BA'),
  st('PF','HEADING 240 SET',['hdg=240']), st('PF','APP MODE SET, LOC BLUE, GS BLUE',['app']), st('PM','CHECK'),
  E2({d:5,p:()=>CL27(10.4),hdg:250,fma:{lat:'LOC*'},n:'Interception du LOC 269'}), st('PF','LOC STAR'), st('PM','CHECK'),
  E2({d:3,p:()=>CL27(9.9),hdg:269,fma:{lat:'LOC',latArm:''}}), st('PF','LOC GREEN'), st('PM','CHECK') ]; }
function approach1(){ return [
  st('PF','APPROACH CHECK LIST'), {cl:'APP',rd:'PM'},
  st('PF','SPEED 200 SET',['spd=200']), st('PM','CHECK'),
  E2({d:10,p:BIDp,alt:4000,ias:200,n:'Vers BIDAC (IAF), 4 000 ft'}),
  st('PM','BIDAC'), st('PF','3000 FEET SET',['alt=3000'],{n:'Transition BIDAC : route 293, descente vers 3 000 ft pour intercepter le LOC.'}), st('PM','CHECK'),
  E2({d:9,p:()=>off(BZ.if27,113,1.4),alt:3000,n:'Route 293 vers l\'axe'}),
  st('PF','APP MODE SET, LOC BLUE, GS BLUE',['app']), st('PM','CHECK'),
  E2({d:4,p:()=>CL27(10.3),fma:{lat:'LOC*'},n:'Interception du LOC 269'}), st('PF','LOC STAR'), st('PM','CHECK'),
  E2({d:3,p:()=>CL27(9.8),hdg:269,fma:{lat:'LOC',latArm:''}}), st('PF','LOC GREEN'), st('PM','CHECK') ]; }

const BBP=[
 fromBD('bd_meet'), fromBD('bd_arr'), fromBD('bd_prep'), fromBD('bd_board'),
 fromBD('bd_bstart'), fromBD('bd_start'), fromBD('bd_astart'), fromBD('bd_taxi'), fromBD('bd_bto'), fromBD('bd_to'),
 (()=>{ const P=fromBD('bd_ato',{id:'bb_ato',n:'After take-off et montée vers le FL 100',s:'Contact départ, FL 100, transfert des bleeds, arrêt APU, check-list, mise en palier, CLIMB PROCEDURE',pre:'bbclimb'}), s=P.steps;
   s.splice(0,4, st('ATC','MT 110 BA, IDENTIFIED, CLIMB FLIGHT LEVEL 100'), st('PM','CLIMB FLIGHT LEVEL 100, MT 110 BA'), st('PF','FLIGHT LEVEL 100 SET',['alt=10000']), st('PM','CHECK'));
   const i=sTxt(s,'FLIGHT LEVEL ONE HUNDRED');
   if(i>=0){ s[i]=Object.assign({},s[i],{w:()=>S.fcp.vert=='ALT'||S.ac.alt>=9950,wt:'Palier au FL 100',ff:altFF(9950)});
     s.splice(i,0, st('PF','ONE THOUSAND BEFORE',[],{w:()=>S.ac.alt>=9000,wt:'Alerte d\'altitude (1 000 ft avant le FL 100)',ff:altFF(9000)}), st('PM','CHECK'),
       st('PF','ALT STAR',['thr=0.5'],{w:()=>S.fcp.vert=='ALT*'||S.fcp.vert=='ALT',wt:'Capture ALT*',n:'Manettes sur CRZ : la régulation maintient la vitesse affichée.'}), st('PM','CHECK'),
       st('PF','ALT GREEN',[],{w:()=>S.fcp.vert=='ALT',wt:'ALT vert'}), st('PM','CHECK')); }
   s.push(st('PF','CRUISE THRUST SET'), st('PM','CHECK'));
   return P; })(),
 {id:'bb_crz',n:'Palier FL 100, ATIS et direct BIDAC',s:'Annonce, ATIS Lima, carton atterrissage, autorisation direct BIDAC et descente',pre:'bbcrz',steps:[
   st('PF','MESDAMES ET MESSIEURS, NOUS VOLONS AU NIVEAU 100 AU-DESSUS DE L\'OCÉAN. NOUS ALLONS FAIRE DEMI-TOUR VERS BIARRITZ, ATTERRISSAGE DANS UNE QUINZAINE DE MINUTES.',[],{n:'Annonce PA (exemple).'}),
   st('PNC','COMMANDANT, LA CABINE EST TRANQUILLE.',[],{n:'Appel de l\'hôtesse à l\'interphone.'}), st('PM','MERCI !'),
   st('PF','JE PRENDS L\'ATIS',[],{n:'ATIS Biarritz 128.230 (COM 2).'}),
   st('ATIS',ATIS_BB),
   st('PF','ATIS LIMA : PISTE 27, VENT 300 POUR 10 NŒUDS, 7 KILOMÈTRES, COUVERT 3000 PIEDS, 9 SUR 6, QNH 1018'),
   st('PM','CHECK'),
   PGATE('ldg','Fiche de Biarritz (ILS 27, transition BIDAC) et carton atterrissage',null),
   st('ATC','MT 110 BA, TURN RIGHT DIRECT BIDAC, DESCEND FLIGHT LEVEL 60, EXPECT ILS RUNWAY 27 VIA BIDAC',[],{w:()=>dBTZ()>=17,wt:'Montée en NAV sur le radial 036 BTZ',ff:()=>{ const p=RDL36(17.2); S.ac.x=p.x; S.ac.y=p.y; S.ac.alt=Math.max(S.ac.alt,9950); }}),
   st('PM','RIGHT DIRECT BIDAC, DESCENDING FLIGHT LEVEL 60, EXPECT ILS 27, MT 110 BA'),
   st('PF','DIRECT BIDAC',['dirto=BIDAC'],{n:'CDU : LEGS, BIDAC en 1L, EXEC. Le mode NAV fait virer l\'avion.'}), st('PM','CHECK') ]},
 {id:'bb_des',n:'Descente et briefing approche',s:'FL 60, VS, briefing ILS 27 par BIDAC, DESCENT PROCEDURE et C/L, autorisation 4000 ft',pre:'bbdes',steps:[
   st('PF','DÉBUT DE DESCENTE',[],{n:'Au PASSENGER ADDRESS : prévient la cabine.'}),
   st('PF','FLIGHT LEVEL 60 SET',['alt=6000']), st('PM','CHECK'),
   st('PF','VS MODE SET, VS MINUS 2000 SET, ALT BLUE',['vs=-2000'],{n:'Vario = GS / 2 × 10.'}), st('PM','CHECK'),
   st('PF',null,['thr=0.2'],{n:'Manettes sur DES : la régulation tient la vitesse (250 kt).'}),
   st('PNC','CABINE PRÊTE POUR LA DESCENTE',[],{n:'L\'hôtesse range la cabine.'}),
   st('PF',APP_BB,['elev=250'],{n:'Briefing approche par le PF (ILS 27, transition BIDAC). DH 200.'}),
   st('PM','NO QUESTION'),
   st('PF','DESCENT PROCEDURE'),
   st('PM','DESCENT PROCEDURE',['seatBelt=ON','lLandL=ON','lLandR=ON']), st('PM','DESCENT PROCEDURE COMPLETE'),
   st('PF','DESCENT CHECK LIST'), {cl:'DES',rd:'PM'},
   st('ATC','MT 110 BA, DESCEND 4000 FEET QNH 1018, CLEARED ILS APPROACH RUNWAY 27 VIA BIDAC'),
   st('PM','DESCENDING 4000 FEET QNH 1018, CLEARED ILS 27 VIA BIDAC, MT 110 BA'),
   st('PF','4000 FEET SET',['alt=4000']), st('PM','CHECK'),
   st('PM','TRANSITION LEVEL',[],{w:()=>S.ac.alt<=7000,wt:'Niveau de transition (FL 60)',ff:()=>{ S.ac.alt=Math.min(S.ac.alt,7000); }}),
   st('PF','SET QNH',['qnhv=1018']), st('PM','QNH SET'),
   st('PM','APPROCHE DE BIDAC',[],{w:()=>dist(S.ac,BIDp())<7,wt:'Descente en NAV vers BIDAC',ff:ffTo(()=>{ const b=BIDp(); return off(b,brgAB(b,S.ac),6.5); },5000)}) ]},
 (()=>{ const P={id:'bb_ils',n:'ILS 27 par BIDAC et atterrissage',s:'Transition BIDAC, LOC / GS, sortie des traînées, minimums 419 ft, atterrissage (remise de gaz en option)',pre:'bbapp',mod:()=>{ S.scripted=true; S.ac.ias=S.ac.ias||220; VD.gaArm=false; }};
   Object.defineProperty(P,'steps',{enumerable:true,get(){ const ga=!!(FLT.ga||S.gaOpt); return [].concat(approach1(),finalToMins(),ga?goAround().concat(finalToMins(),landing()):landing()); }});
   return P; })(),
 (()=>{ const P=Object.assign({},bdOf('bd_park'),{id:'bb_park',n:'Dégagement, roulage au poste et arrêt des moteurs sur GPU',s:'Dégagement à droite, AFTER LANDING, roulage au poste, GPU, arrêt moteurs, PARKING C/L',pre:'bblanded',
     mod:()=>{ S.scripted=false; S.ac.v=Math.max(S.ac.v,6*KT); }}), s=bdOf('bd_park').steps.map(cl2);
   s.splice(0,5, st('ATC','MT 110 BA, VACATE RIGHT, CONTACT GROUND 121.95'), st('PF','VACATING RIGHT, GROUND 121.95, MT 110 BA'),
     st('PF','BIARRITZ GROUND, MT 110 BA, RUNWAY 27 VACATED'), st('ATC','MT 110 BA, TAXI TO YOUR STAND'), st('PF','TAXI TO THE STAND, MT 110 BA'));
   s.forEach((x,i)=>{ if(x.a&&x.a.includes('taxi=stand')) s[i]=Object.assign({},x,{a:['taxi=standBZ'],n:'Le CDB roule jusqu\'au poste : choisissez la vitesse dans le bandeau ROULAGE.'}); });
   P.steps=s; return P; })(),
 (()=>{ const P=Object.assign({},bdOf('bd_deb'),{id:'bb_deb',pre:'bbparked'}), s=bdOf('bd_deb').steps.map(cl2);
   s[0]=Object.assign({},s[0],{s:'MESDAMES ET MESSIEURS, BIENVENUE À BIARRITZ. IL EST 18 HEURES 10, LA TEMPÉRATURE EST DE 9 DEGRÉS. MERCI D\'AVOIR VOLÉ AVEC NOUS ET BONNE SOIRÉE.'});
   const f=s.findIndex(x=>x.r=='NARR'); if(f>=0) s[f]=Object.assign({},s[f],{s:'L\'ÉQUIPAGE QUITTE L\'AVION PAR LA PASSERELLE. FIN DU VOL LOCAL BIARRITZ BIARRITZ.'});
   P.steps=s; return P; })()
];
// roulage au poste de Biarritz
const A_BB1=A; A=function(spec){ if(spec=='taxi=standBZ'){ const t=TX.standBZ; return {spec,txt:'roulage : '+t.name,ids:[],check:()=>!!(S.tx&&S.tx.k=='standBZ')||dist(S.ac,t.path[t.path.length-1])<.01,doit:()=>taxiGo('standBZ'),btn:'Rouler'}; } return A_BB1(spec); };

// ---------- Retour au poste avec GPU : annonces (les deux vols) ----------
function gpuAnnounce(s,where,cs){
  const e2=s.findIndex(x=>x.a&&x.a.includes('fuelLevR=CUTOFF')); if(e2>=0) s[e2]=Object.assign({},s[e2],{s:'ON COUPE LE 2'});
  const sol=s.findIndex(x=>x.r=='SOL'&&x.a&&x.a.includes('gpuAv'));
  if(sol>=0) s.splice(sol,1, st('PM','MÉCANO DU POSTE, FREIN DE PARC SERRÉ, LE 2 EST COUPÉ, VOUS POUVEZ BRANCHER LE GROUPE',[],{n:'Le CDB au casque avec le mécanicien.'}),
    st('MECA','JE BRANCHE LE GROUPE DE PARC... GROUPE BRANCHÉ, VOUS POUVEZ PASSER DESSUS.',['gpuAv'],{n:'Le mécanicien branche le GPU : AVAIL s\'allume sur le bouton GPU.'}));
  const g=s.findIndex(x=>x.a&&x.a.includes('gpu=1')); if(g>=0) s[g]=Object.assign({},s[g],{s:'GPU ON, GEN 1 OFF, ON COUPE LE 1'});
  const f=s.findIndex(x=>x.a&&x.a.includes('fuelPL=OFF')); if(f>=0) s.splice(f+1,0, st('PM','MOTEURS ARRÊTÉS, AVION SUR LE GROUPE DE PARC'), st('MECA','BIEN REÇU, JE DÉBRANCHE LE CASQUE. À TOUT DE SUITE.'));
  const b=s.findIndex(x=>typeof x.s=='function'&&/BLOCK/.test(String(x.s)));
  if(b>=0) s.splice(b,0, st('PF',`OPÉRATIONS ${where}, ${cs} POSÉ, NOUS ARRIVONS AU POSTE, CONFIRMEZ LE GROUPE DE PARC`,[],{n:'Message aux opérations (COM 2).'}),
    st('OPS','BIEN REÇU, LE GROUPE DE PARC EST DISPONIBLE AU POSTE, LE MÉCANICIEN VOUS ATTEND.'));
  return s; }
const FLT_CS=()=>FLT.info().cs;
(function(){ const p=BDP.find(x=>x.id=='bd_park'); p.steps=gpuAnnounce(p.steps.slice(),'MÉRIGNAC','MT 200 DU');
  const q=BBP.find(x=>x.id=='bb_park'); const s=q.steps; const m=s.findIndex(x=>x.r=='MECA'&&/BORDEAUX|BONSOIR/.test(x.s||''));
  if(m>=0) s[m]=Object.assign({},s[m],{s:'BONSOIR COMMANDANT, CONTENT DE VOUS REVOIR. LES CALES SONT EN PLACE.',n:'Le mécanicien de Biarritz au casque.'});
  q.steps=gpuAnnounce(s,'BIARRITZ','MT 110 BA'); })();
(function(){ const p=BDP.find(x=>x.id=='bd_park'), m=p.steps.findIndex(x=>x.r=='MECA'&&/GROUPE DE PARC/.test(x.s||'')&&!(x.a||[]).length);
  if(m>=0) p.steps[m]=Object.assign({},p.steps[m],{s:'BONSOIR COMMANDANT, LES CALES SONT EN PLACE.'}); })();

// ---------- Choix du vol ----------
function setFlight(k,o={}){
  if(VD.on&&!o.force){ try{ VD.stop(); }catch(e){} }
  FLT.k=k=='bb'?'bb':'bd'; S.fltK=FLT.k; VD.scn='bd'; S.scn='bd';
  VDP.splice(0,VDP.length,...(FLT.k=='bb'?BBP:BDP)); setAirport('LFBZ'); VD.finished=false; VD.steps=[];
  if(!o.noPreset) vdPreset(FLT.info().cold);
  try{ localStorage.setItem('mchachaFlt',FLT.k); }catch(e){}
  try{ if(window.PREP&&PREP.reload) PREP.reload(); }catch(e){}
  try{ if(window.HUD&&HUD.fltChanged) HUD.fltChanged(); }catch(e){}
}
window.setFlight=setFlight;
const setScnFL=setScn;
setScn=function(k,o={}){ const r=setScnFL(k,o); if(k=='bd'&&FLT.k=='bb'){ VDP.splice(0,VDP.length,...BBP); if(!o.noPreset) vdPreset('bbcold'); } S.fltK=FLT.k; return r; };
try{ const k=localStorage.getItem('mchachaFlt'); if(k=='bb') FLT.k='bb'; }catch(e){}
if(FLT.k=='bb') VDP.splice(0,VDP.length,...BBP);

// ---------- Session à deux : le vol suit l'hôte ----------
if(window.NET){ const ap=NET.applySnap; NET.applySnap=function(m){ try{ if(m.S&&m.S.fltK&&m.S.fltK!=FLT.k) setFlight(m.S.fltK,{force:true,noPreset:true}); if(m.S) FLT.ga=!!m.S.gaOpt; }catch(e){} return ap.apply(NET,arguments); }; }
