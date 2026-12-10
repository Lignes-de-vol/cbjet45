// ===== Etat, systèmes avion et modèle de vol =====
const CT = {};                       // registre des commandes : id -> {k:type, p:positions, l:label, i:init}
const sw = id => S.c[id];
const pb = id => !!S.c[id];
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const D2R = Math.PI/180, KT = 0.514444, FT = 0.3048, NM = 1852;
const wrap360 = a => ((a%360)+360)%360;
const angDiff = (a,b) => ((a-b+540)%360)-180;

const S = {c:{}, page:'STAT', pageTxt:'', thr:[0,0], tilt:0, gain:0, stab:0, rud:0, elev:0,
  gpuAv:false, doorOpen:true, gearLever:'DOWN', gearPos:1, flapPos:0, flap1F:true, brakes:false,
  apu:{st:'off',rpm:0,egt:20,t:0}, hyd:[0,0,0], air:{pL:0,pR:0},
  dcp:{qnh:1013,std:false,nd:0,range:20,mda:500,dh:200,minOn:false,navSrc:'FMS',tcas:false,terr:false},
  spd:{v1:0,vr:0,v2:0,v3:0},
  fcp:{hdg:300,alt:5000,crs1:300,crs2:300,spd:200,vs:0,mach:false,lat:'',vert:'',latArm:'',vertArm:'',fd1:false,fd2:false,ap:false,cpl:'R',holdAlt:0,pitchHold:0,togaHdg:0},
  fms:{page:'IDENT',sp:'',flt:'',orig:'LFMT',dest:'',act:false,pend:false,crz:0,zfw:0,tflex:0,n1Sel:'',eoacc:0,mac:null,trim:null,v1:0,vr:0,v2:0,v1s:false,vrs:false,v2s:false,wi:0,res:1000},
  ecl:{mode:'off',sel:0,list:null,idx:0,st:[],done:{},warn:''},
  xpdr:{code:'2000',mode:'STBY',side:1}, rtu:{sel:'COM',com:['125.350','127.675'],nav:['114.45','112.70'],adf:['339.0','354.0'],sq:true},
  ac:{x:0,y:0,hdg:300,pitch:0,bank:0,v:0,gam:0,alt:7,vs:0,gnd:true,alpha:0,iasRate:0,ias:0,elevGnd:7},
  fuel:[2200,2200], fuelUsedApu:0, msgs:[], prevA:new Set(), prevR:new Set(), boxA:new Set(), boxW:new Set(),
  mcOn:false, mwOn:false, toCfgOk:false, toCfgT:0, noToCfgT:0, chrono:{run:false,t:0,shown:false},
  fail:{fireL:false,fireR:false,gen1:false,e2out:false}, fireH:[false,false], btl:[true,true],
  stick:{x:0,y:0}, keys:{}, paused:false, rate:1, simT:0, utc0:Date.now(), lastAP:false, crash:''};
const E = [0,1].map(()=>({n1:0,n2:0,itt:20,ff:0,oilP:0,oilT:15,lit:false,run:false,starter:false,peak:650,used:0,hot:false}));

function reg(id,k,l,p,i){ CT[id]={k,l,p,i}; if(!(id in S.c)) S.c[id]=i; }
function setC(id,v){ S.c[id]=v; }

// ---- Géométrie : origine = point de référence LFMT (VOR FJR), x Est / y Nord en NM ----
const RWY = {thr:{x:0.85,y:-0.45},hdg:300,len:1.4,elev:7};
function off(p,brg,d){ return {x:p.x+d*Math.sin(brg*D2R), y:p.y+d*Math.cos(brg*D2R)}; }
const DER = off(RWY.thr,RWY.hdg,RWY.len);
let ROUTE = (()=>{ const a=off(DER,305,1.5), b=off(a,20,2.0), c=off(b,54,4.1), d=off(c,54,20);
  return [{n:'RW30R',p:RWY.thr,crs:300,d:0},{n:'(420)',p:a,crs:305,d:1.5},{n:'(INTC)',p:b,crs:20,d:2.0},{n:'MT136',p:c,crs:54,d:4.1},{n:'NG',p:d,crs:54,d:20}]; })();

// ---- Atmosphère ----
function atmo(altFt){ const h=altFt*FT, t=1-2.2558e-5*h; return {sig:Math.pow(Math.max(t,.2),4.2559), T:15-1.98*altFt/1000}; }

// ---- Puissance électrique ----
function elec(){
  const bat = sw('battery')=='ON';
  const gpu = bat && S.gpuAv && pb('gpu');
  const apuG = bat && S.apu.st=='avail' && sw('apuGen')=='ON';
  const g1 = bat && E[0].run && sw('gen1')=='ON' && !S.fail.gen1;
  const g2 = bat && E[1].run && sw('gen2')=='ON';
  const n = gpu+apuG+g1+g2;
  return {bat, dc:bat, ac:n>0, n, gpu, apuG, g1, g2, shed: n==1 && !S.ac.gnd, v: n>0?27.5:(bat?24.6:0)};
}
let P = elec();

// ---- APU ----
function apuTick(dt){
  const a=S.apu, on = sw('apuPwr')=='ON' && P.dc;
  if(!on && a.st!='off'){ a.st = a.rpm>0?'cool':'off'; }
  if(on && (a.st=='off'||a.st=='cool') && a.rpm<5){ a.st='bite'; a.t=4; }
  if(a.st=='bite'){ a.t-=dt; if(a.t<=0) a.st='ready'; }
  if(a.st=='start'){ a.rpm=Math.min(100,a.rpm+4.2*dt); const tg=a.rpm<45?20+a.rpm*15:470; a.egt+=(tg-a.egt)*dt*.8; if(a.rpm>=100) a.st='avail'; }
  if(a.st=='avail'){ a.egt+=(470-a.egt)*dt*.3; }
  if(a.st=='cool'||a.st=='off'){ a.rpm=Math.max(0,a.rpm-7*dt); a.egt+=(20-a.egt)*dt*.15; if(a.st=='cool'&&a.rpm<=0) a.st='off'; }
  if(a.rpm>20){ S.fuel[0]=Math.max(0,S.fuel[0]-110*dt/3600); S.fuelUsedApu+=110*dt/3600; }
}

// ---- Pneumatique 10TH ----
function airTick(){
  const fL = S.fireH[0], fR = S.fireH[1];
  let pL = (E[0].run && pb('b10L') && !fL)?45:0, pR = (E[1].run && pb('b10R') && !fR)?45:0;
  const apuAir = (S.apu.st=='avail' && pb('apuLcv'))?40:0;
  pL = Math.max(pL,apuAir);
  if(pb('b10Iso')){ const m=Math.max(pL,pR); pL=pR=m; }
  const pkL = sw('packL')!='OFF' && pL>0 && P.ac, pkR = sw('packR')!='OFF' && pR>0 && P.ac;
  S.air = {pL,pR,pkL,pkR, stL:Math.max(0,pL-(pkL?18:0)), stR:Math.max(0,pR-(pkR?18:0))};
}

// ---- Hydraulique ----
function hydTick(dt){
  const fl = sw('flaps')!='0', auto = k => sw(k)=='ON' || (sw(k)=='AUTO' && fl);
  const on = [ (E[0].n2>45 && !S.fireH[0]) || (P.ac && auto('h1B')),
               (E[1].n2>45 && !S.fireH[1]) || (P.ac && auto('h2B')),
               P.ac && (sw('h3A')=='ON' || auto('h3B')) ];
  for(let i=0;i<3;i++) S.hyd[i] += ((on[i]?3000:0)-S.hyd[i])*Math.min(1,dt*(on[i]?1.5:.25));
}

// ---- Moteurs ----
function engTick(dt){
  const sel = sw('engSel');
  for(let i=0;i<2;i++){
    const e=E[i], side=i?S.air.stR:S.air.stL;
    const fuelOpen = sw(i?'fuelLevR':'fuelLevL')=='OPEN' && !S.fireH[i] && S.fuel[i]>0 && !(i==1&&S.fail.e2out);
    const ign = P.dc && (['A','B','A+B'].includes(sel) || sw('manIgn')=='ON');
    if(sel=='OFF' && !e.lit) e.starter=false;
    if(e.starter && e.lit && e.n2>=40) e.starter=false;          // « START OFF »
    const torque = e.starter && side>12 ? 2.1*side/45 : 0;
    if(e.lit){
      if(!fuelOpen){ e.lit=false; e.run=false; }
      else if(!e.run){ e.n2 += (torque*.8 + 1.15)*dt; if(e.n2>=58){ e.n2=58; e.run=true; } }
      else { const tgt = 58 + S.thr[i]*39; e.n2 += (tgt-e.n2)*Math.min(1,dt/2.2); }
    } else {
      e.n2 += (torque - (e.n2>22?.09*(e.n2-22):0) - (torque?0:e.n2*.1))*dt;
      e.n2 = Math.max(0,e.n2);
      if(fuelOpen && e.n2<8 && !e.hot && e.n2>1) e.hot=true;
      if(fuelOpen && ign && e.n2>=8){ e.lit=true; e.peak = e.hot?905:610+Math.random()*60; }
      if(!fuelOpen && e.n2<1) e.hot=false;
    }
    e.n1 = (e.lit&&e.run) ? 22 + (e.n2-58)/39*76 : e.n2*.36;
    const ittT = e.lit ? (e.run ? 470 + (e.n1-22)*4.3 : e.peak*(e.n2<25?1:1-(e.n2-25)/33*.25)) : 20;
    e.itt += (ittT-e.itt)*Math.min(1,dt*(e.lit&&!e.run?.9:.35));
    e.ff = e.lit ? (e.run ? 290 + Math.pow(Math.max(0,(e.n1-22)/76),1.6)*1500 : 180) : 0;
    // pression d'huile : faible pendant l'entraînement par le démarreur, passe dans le vert peu après l'allumage (ITT qui monte), bien avant la coupure du STARTER à 40 % N2
    e.oilP += (Math.min(45, e.lit ? 20+e.n2*.75 : e.n2*.9)-e.oilP)*Math.min(1,dt*1.5);
    e.oilT += ((e.run?72:15)-e.oilT)*dt*.01;
    if(e.ff>0){ const kg=e.ff*dt/3600; S.fuel[i]=Math.max(0,S.fuel[i]-kg); e.used+=kg; }
  }
  if(pb('fuelX')){ const d=(S.fuel[0]-S.fuel[1])*.02*dt; S.fuel[0]-=d; S.fuel[1]+=d; }
}
function thrustN(i,sig){ const e=E[i]; if(!e.lit) return 0; return 41000*Math.pow(Math.max(0,(e.n1-22)/76),1.6)*Math.pow(sig,.75); }

// ---- Volets / train ----
const FLAPDEG = {'0':0,'1':10,'2':20,'3':30,'FULL':45};
function cfgTick(dt){
  const t = FLAPDEG[sw('flaps')], ok = S.hyd[2]>1500||S.hyd[0]>1500;
  if(ok) S.flapPos += clamp(t-S.flapPos,-2*dt,2*dt);
  if(S.gearLever=='UP' && !S.ac.gnd && S.hyd[1]>1500) S.gearPos=Math.max(0,S.gearPos-dt/7);
  if(S.gearLever=='DOWN') S.gearPos=Math.min(1,S.gearPos+dt/(S.hyd[1]>1500?8:20));
}
function flapLabel(){ const l=sw('flaps'); return l=='1'?(S.flap1F?'1+F':'1'):l; }

// ---- Directeur de vol / PA ----
function fdLogic(){
  const f=S.fcp, a=S.ac;
  let bank=0, pitch=a.pitch;
  // latéral
  if(f.lat=='HDG') bank = clamp(angDiff(f.hdg,a.hdg)*1.6,-25,25);
  else if(f.lat=='TOGA') bank = clamp(angDiff(f.togaHdg,a.hdg)*1.6,-15,15);
  else if(f.lat=='NAV'){ const g=navGuide(); bank = g?clamp(angDiff(g.trk,a.hdg)*1.8,-25,25):0; }
  else if(f.lat=='ROLL') bank = Math.abs(a.bank)<6?0:a.bank;
  // ILS : capture et tenue du LOC puis du GLIDE (3°) sur la piste en service
  { const c=RWY.hdg, dx=a.x-RWY.thr.x, dy=a.y-RWY.thr.y, cr=c*D2R, along=-(dx*Math.sin(cr)+dy*Math.cos(cr)), xt=dx*Math.cos(cr)-dy*Math.sin(cr);
    S.ils={along,xt,gsAlt:RWY.elev+50+along*318};
    if(f.latArm=='LOC' && along>0.5 && along<30 && Math.abs(angDiff(c,a.hdg))<110){ const lead=0.15+Math.abs(Math.sin(angDiff(c,a.hdg)*D2R))*Math.max(a.gs||a.tas||150,120)/3600*14;
      if(Math.abs(xt)<lead){ f.lat='LOC*'; f.latArm=''; f.locT=0; } }
    if(f.lat=='LOC*'||f.lat=='LOC'){ const trk=wrap360(c-clamp(xt*40,-32,32)); bank=clamp(angDiff(trk,a.hdg)*2.0,-25,25);
      if(f.lat=='LOC*'){ f.locT=(f.locT||0)+.1; if(f.locT>4&&Math.abs(xt)<0.08) f.lat='LOC'; } }
    if(f.vertArm2=='GS' && (f.lat=='LOC'||f.lat=='LOC*') && along>0.3 && a.alt>=S.ils.gsAlt-60 && a.alt<S.ils.gsAlt+400){ f.vert='GS*'; f.vertArm2=''; f.vertArm=''; f.gsT=0; }
    if(f.vert=='GS*'){ f.gsT=(f.gsT||0)+.1; if(f.gsT>4) f.vert='GS'; }
  }
  // armement / capture ALT
  const dAlt = f.alt - a.alt;
  if(['VS','IAS','CLB','DES','TOGA','PITCH'].includes(f.vert)){
    f.vertArm = Math.abs(dAlt)>150 && (dAlt*a.vs>0 || f.vert=='TOGA') ? 'ALT' : '';
    if(f.vertArm && Math.abs(dAlt) < Math.max(120,Math.abs(a.vs)/5) && !a.gnd){ f.vert='ALT*'; f.vertArm=''; }
  }
  if(f.vert=='ALT*' && Math.abs(dAlt)<25 && Math.abs(a.vs)<200){ f.vert='ALT'; f.holdAlt=f.alt; }
  const vsToPitch = vs => Math.asin(clamp(vs*0.00508/Math.max(a.v,30),-.5,.5))/D2R + a.alpha;
  if(f.vert=='ALT') pitch = vsToPitch(clamp(3*(f.holdAlt-a.alt),-900,900));
  else if(f.vert=='ALT*') pitch = vsToPitch(clamp(4*dAlt,-2500,2500));
  else if(f.vert=='VS') pitch = vsToPitch(f.vs);
  else if(['IAS','CLB','DES'].includes(f.vert)){
    const tgt = f.mach ? a.ias*((f.machV||74)/100)/Math.max(a.mach,.2) : f.spd;
    pitch = a.pitch + clamp(.22*(a.ias-tgt) + 1.4*a.iasRate,-3,3);
    if(f.vert=='CLB') pitch=Math.max(pitch,vsToPitch(200));
    if(f.vert=='DES') pitch=Math.min(pitch,vsToPitch(-500));
  }
  else if(f.vert=='GS*'||f.vert=='GS'){ const gsv=-(a.gs||a.tas||140)*5.31; pitch=vsToPitch(clamp(gsv+3.2*((S.ils?S.ils.gsAlt:a.alt)-a.alt),-2200,300)); }
  else if(f.vert=='TOGA') pitch = (a.gnd && a.ias<S.spd.vr-5)? 0 : (S.togaGA?12:15);
  else if(f.vert=='PITCH') pitch = f.pitchHold;
  return {bank:clamp(bank,-30,30), pitch:clamp(pitch,-10,20), on: !!(f.lat||f.vert)};
}
function navGuide(){
  const f=S.fms; if(!f.act || S.dcp.navSrc!='FMS') return null;
  const tgt=(p,n)=>{ const dx=p.x-S.ac.x, dy=p.y-S.ac.y; return {w:{n,p},d:Math.hypot(dx,dy),trk:wrap360(Math.atan2(dx,dy)/D2R)}; };
  if(f.hp && f.hold){ const H=f.hp, g=tgt(H.pts[H.i],f.hold.fix);
    if(g.d<0.9){ if(H.i==3 && f.holdExit){ f.hp=null; f.hold=null; f.holdExit=false; if(f.wi<ROUTE.length-1) f.wi++; return navGuide(); } H.i=(H.i+1)%4; return navGuide(); }
    return g; }
  const w=ROUTE[f.wi]; if(!w || w.disc) return null;
  const g=tgt(w.p,w.n); g.w=w;
  if(g.d<0.9){
    if(f.hold && f.hold.fix==w.n && !f.hp){ const c=f.hold.crs, s=f.hold.dir=='L'?-1:1, Ld=f.hold.dist||f.hold.t*210/60, F=w.p, P1=off(off(F,c,0.6),c+90*s,3);
      f.hp={i:0,pts:[P1,off(P1,c+180,Ld),off(F,c+180,Ld),F]}; return navGuide(); }
    if(f.wi<ROUTE.length-1){ f.wi++; if(ROUTE[f.wi].disc && window.fmMsg) fmMsg('DISCONTINUITY'); return navGuide(); } }
  return g;
}

// ---- Modèle de vol ----
function flight(dt){
  const a=S.ac, at=atmo(a.alt), rho=1.225*at.sig, m=(S.fms.zfw||15800)+S.fuel[0]+S.fuel[1], W=m*9.81, Sw=54;
  const f=S.flapPos, cl0=.15+f*.019, clmax=1.35+f*.0145, alStall=(clmax-cl0)/.1;
  const T = (thrustN(0,at.sig)+thrustN(1,at.sig)) * (1-((sw('pbrake')=='ON'||S.trBrake)&&a.gnd?1:0));
  const q=.5*rho*a.v*a.v, cd0=.022+f*.0009+S.gearPos*.018;
  const ias0=a.ias;
  // commandes
  const fd = S.fd = fdLogic();
  let pr, br;
  const sx=S.stick.x, sy=S.stick.y;
  if(S.fcp.ap && (Math.abs(sx)>.5||Math.abs(sy)>.5)) apOff(true);
  if(S.fcp.ap){ pr=clamp((fd.pitch-a.pitch)*.8,-3,3); br=clamp((fd.bank-a.bank)*.7,-6,6); }
  else { pr = sy*4; br = sx*15; if(Math.abs(sx)<.05 && Math.abs(a.bank)>33) br=-Math.sign(a.bank)*5; }
  if(a.gnd){
    pr *= clamp((a.ias-70)/45,0,1);
    a.pitch = clamp(a.pitch+pr*dt,0,16); a.bank=0;
    a.alpha=a.pitch; const L=q*Sw*(cl0+.1*a.pitch), Dg=q*Sw*(cd0+.045*Math.pow(cl0+.1*a.pitch,2));
    const hold = sw('pbrake')=='ON'||S.trBrake, mu = hold?0:(S.brakes?.35:.02);
    let acc = (T-Dg-mu*Math.max(0,W-L))/m;
    if(hold){ a.v=0; } else a.v=Math.max(0,a.v+acc*dt);
    if(sw('steering')=='ON' && a.ias<40) a.hdg=wrap360(a.hdg+(S.keys.q?-12:0)*dt+(S.keys.e?12:0)*dt);
    { const pd=S.pedal||0; if(pd&&(a.gs||a.ias||0)>1) a.hdg=wrap360(a.hdg+pd*(sw('steering')=='ON'&&a.ias<40?10:4*clamp(a.ias/100,0,1))*dt); }
    if(L>W*1.01 && a.ias>80){ a.gnd=false; a.gam=.01; }
    a.gam=0; a.vs=0;
  } else {
    a.pitch = clamp(a.pitch+pr*dt,-15,30);
    if(S.pedal&&!S.fcp.ap) a.hdg=wrap360(a.hdg+S.pedal*2.5*dt); // palonnier en vol : lacet
    a.bank = clamp(a.bank+br*dt,-67,67);
    a.alpha = a.pitch - a.gam/D2R;
    let cl = cl0+.1*a.alpha; if(a.alpha>alStall) cl = clmax-(a.alpha-alStall)*.05;
    const L=q*Sw*cl, Dr=q*Sw*(cd0+.045*cl*cl);
    a.gam += ((L*Math.cos(a.bank*D2R)-W*Math.cos(a.gam))/(m*Math.max(a.v,30)))*dt;
    a.v = Math.max(20, a.v + ((T-Dr)/m - 9.81*Math.sin(a.gam))*dt);
    a.alt += a.v*Math.sin(a.gam)*dt/FT;
    a.vs = a.v*Math.sin(a.gam)/FT*60;
    a.hdg = wrap360(a.hdg + (9.81*Math.tan(a.bank*D2R)/Math.max(a.v,30))/D2R*dt);
    a.stall = a.alpha > alStall-1.5;
    if(a.alt<=RWY.elev){ a.alt=RWY.elev;
      if(S.gearPos<.99) S.crash='Contact avec le sol train non sorti';
      else if(a.vs<-900) S.crash='Atterrissage dur ('+Math.round(a.vs)+' ft/min)';
      a.gnd=true; a.gam=0; a.vs=0; a.bank=0; S.flap1F=true; }
  }
  const gs=a.v*Math.cos(a.gam);
  a.x += gs*Math.sin(a.hdg*D2R)*dt/NM; a.y += gs*Math.cos(a.hdg*D2R)*dt/NM;
  a.tas=a.v/KT; a.ias=a.tas*Math.sqrt(at.sig); a.gs=gs/KT;
  a.iasRate = a.iasRate*.9 + ((a.ias-ias0)/dt)*.1;
  a.mach = a.v/(340.3*Math.sqrt((288.15-1.98*a.alt/1000)/288.15));
  a.vls = Math.sqrt(2*W/(1.225*Sw*clmax))/KT*1.23;
  a.vmax = vmax();
}
function vmax(){ const l=sw('flaps'); let v = 340; if(S.ac.alt>24000) v=Math.min(v,0.85*661*Math.sqrt(atmo(S.ac.alt).sig)*1.05);
  const vfe={'1':S.flap1F?220:230,'2':210,'3':180,'FULL':170}[l]; if(vfe) v=Math.min(v,vfe); if(S.gearPos>0.01) v=Math.min(v,S.gearPos>.99?280:250); return v; }

function apOff(warn){ if(!S.fcp.ap) return; S.fcp.ap=false; if(warn){ S.apDiscT=3; sound('apoff'); } }

// ---- Configuration décollage ----
function trimOk(){ const t=S.fms.trim; return t!=null ? Math.abs(S.stab-t)<=.3 : (S.stab>=2.6&&S.stab<=6.2); }
// cas de configuration interdisant le décollage (messages rouges CONFIG …)
function toConfigFaults(){ const r=[], fl=sw('flaps');
  if(!((fl=='1'||fl=='2') && S.flapPos>=9)) r.push('CONFIG FLAPS');
  if(sw('splr')=='EXTENDED'||pb('spDisarm')) r.push('CONFIG SPOILERS');
  if(!trimOk()) r.push('CONFIG STAB TRIM');
  if(Math.abs(S.rud||0)>2) r.push('CONFIG RUDDR TRIM');
  if(S.fcp.ap) r.push('CONFIG AP');
  if(sw('pbrake')=='ON') r.push('CONFIG PARK BRAKE');
  return r; }
function toConfigCheck(){ return toConfigFaults().filter(m=>m!='CONFIG PARK BRAKE').length==0; }

// ---- Messages CAS ----
function casTick(dt){
  const M=[], add=(t,c)=>M.push({t,c});
  if(!P.dc){ S.msgs=[]; S.mcOn=S.mwOn=false; return; }
  for(let i=0;i<2;i++){ if(S.fail[i?'fireR':'fireL'] && S.btlUsed!==i) add((i?'R':'L')+' ENG FIRE','r'); }
  if(S.ac.ias>S.ac.vmax+4 && !S.ac.gnd) add('OVERSPEED','r');
  if(S.ac.stall && !S.ac.gnd) add('STALL','r');
  // listes reproduites d'après les vidéos du simulateur MAT-FC (ordre et couleurs de l'EICAS)
  const ac=P.ac, hydOk=S.hyd[0]>1500||S.hyd[1]>1500||S.hyd[2]>1500, engRun=E[0].run||E[1].run;
  { const thrTO=S.ac.gnd && (S.thr[0]>.7||S.thr[1]>.7) && S.ac.ias<60;
    if(S.noToCfgT>0||thrTO){ const f=toConfigFaults().filter(m=>thrTO||m!='CONFIG PARK BRAKE'); f.forEach(m=>add(m,'r')); } }
  if(S.doorOpen) add('PASSENGER DOOR','r');
  if(E[0].oilP<25) add('L ENG OIL PRESS','r');
  if(E[1].oilP<25) add('R ENG OIL PRESS','r');
  if(S.apu.st=='avail' && sw('apuGen')=='OFF') add('APU GEN OFF','a');
  if(E[0].run && sw('gen1')=='OFF') add('GEN 1 OFF','a');
  if(E[1].run && sw('gen2')=='OFF') add('GEN 2 OFF','a');
  if(S.fail.gen1 && E[0].run) add('GEN 1 FAIL','a');
  if(S.doorOpen) { add('CARGO DOOR','a'); add('SERVICE DOOR','a'); }
  if(!ac){ add('EFIS COMP MON','a'); add('TCAS FAIL','a'); add('RA FAIL','a'); add('STALL FAIL','a'); add('STAB TRIM','a'); add('RUDDER TRIM','a'); }
  if(!hydOk){ add('SPLRS FAIL','a'); add('FLAPS FAIL','a'); }
  if(!ac){ add('FAC 2 FAIL','a'); add('FAC 1 FAIL','a'); add('ELAC 2 FAIL','a'); add('ELAC 1 FAIL','a'); add('DIRECT LAW','a'); }
  if(S.hyd[1]<1500) add('OB BRAKE PRESS','a');
  if(S.hyd[1]<1500) add('HYD 2 LO PRESS','a');
  if(S.hyd[2]<1500) add('IB BRAKE PRESS','a');
  if(S.hyd[2]<1500) add('HYD 3 LO PRESS','a');
  if(S.hyd[0]<1500) add('HYD 1 LO PRESS','a');
  if(E[0].hot||E[1].hot) add((E[0].hot?'L':'R')+' ENG HOT START','a');
  if(Math.abs(S.fuel[0]-S.fuel[1])>250) add('FUEL IMBALANCE','a');
  if(S.fail.e2out && !E[1].lit && !S.ac.gnd) add('R ENG FLAME OUT','a');
  // STAT (blanc ; vert pour les états normaux)
  if(sw('pbrake')=='ON') add('PARKING BRAKE ON','g');
  if(sw('steering')!='ON') add('STEERING OFF','g');
  if((sw('fuelPL')=='ON')) add('L FUEL PUMP ON','g');
  if((sw('fuelPR')=='ON')) add('R FUEL PUMP ON','g');
  if(S.ac.gnd && E[1].run && S.thr[1]<.05) add('R REV ARMED','g');
  if(S.ac.gnd && E[0].run && S.thr[0]<.05) add('L REV ARMED','g');
  if(S.toCfgT>0) add('T/O CONFIG OK','g');
  if(sw('apr')=='ARM') add('APR ARMED','g');
  if(pb('b10Iso')&&P.ac) add('10TH ISOL OPEN','w');
  if(pb('apuLcv')&&S.apu.st=='avail') add('APU LCV OPEN','w');
  if(S.apu.st=='bite') add('APU IN BITE','w');
  if(S.apu.st=='start') add('APU START','w');
  if(sw('emerLt')=='ON') add('EMER LTS ON','w');
  if(!ac){ add('FD 2 FAIL','w'); add('FD 1 FAIL','w'); add('GPWS FAIL','w'); }
  if(!(E[1].run&&pb('b14R'))) add('R 14TH SOV CLSD','w');
  if(!(E[0].run&&pb('b14L'))) add('L 14TH SOV CLSD','w');
  if(!S.air.pkR) add('R PACK OFF','w');
  if(!S.air.pkL) add('L PACK OFF','w');
  if(!(E[1].run&&pb('b10R'))) add('R 10TH SOV CLSD','w');
  if(!(E[0].run&&pb('b10L'))) add('L 10TH SOV CLSD','w');
  if(!ac){ add('BTMS FAIL','w'); add('FUEL CH2 FAIL','w'); }
  if(!ac || P.shed) { add('AC UTIL 2 OFF','w'); add('AC UTIL 1 OFF','w'); }
  if(!ac){ add('MFC 1 INOP','w'); add('FDR FAIL','w'); }
  if(sw('seatBelt')=='ON') add('SEAT BELT','w');
  if(S.cabinOk) add('OK CABIN','w');
  if(sw('noSmk')=='ON') add('NO SMOKING','w');
  S.msgs=M;
  const A=new Set(M.filter(m=>m.c=='a').map(m=>m.t)), R=new Set(M.filter(m=>m.c=='r').map(m=>m.t));
  if(!S.suppress){
    for(const t of A) if(!S.prevA.has(t)){ S.mcOn=true; S.boxA.delete(t); sound('mc'); }
    for(const t of R) if(!S.prevR.has(t)){ S.mwOn=true; sound('mw'); }
  }
  if(R.size==0) S.mwOn=false;
  S.prevA=A; S.prevR=R; S.suppress=false;
}

// ---- Boucle principale ----
let lastT=performance.now(), acc10=0;
function tick(){
  const now=performance.now(); let dt=Math.min(.1,(now-lastT)/1000)*S.rate; lastT=now;
  try{ paxSignWatch(); }catch(e){}
  if(window.NET && NET.guest){ readKeys(); P=elec(); airTick(); if(S.mwOn) mwBeep(dt); }
  else if(!S.paused && !S.crash){
    S.simT+=dt; try{ cabinWatch(dt); }catch(e){}
    readKeys(); if(window.NET&&NET.host) NET.mergeInput();
    if(window.VD&&VD.on) VD.preTick(dt);
    if(window.RP&&RP.on) RP.tick(dt);
    const n=Math.ceil(dt/.02), h=dt/n;
    for(let k=0;k<n;k++){ P=elec(); apuTick(h); airTick(); hydTick(h); engTick(h); cfgTick(h); if(S.scripted){ S.fd=fdLogic(); } else flight(h); }
    if(S.scripted && window.VD) VD.envTick(dt);
    if(S.toCfgT>0) S.toCfgT-=dt; if(S.noToCfgT>0) S.noToCfgT-=dt; if(S.apDiscT>0) S.apDiscT-=dt;
    if(S.chrono.run) S.chrono.t+=dt; if(S.chronoR&&S.chronoR.run) S.chronoR.t+=dt;
    // alarme configuration à la mise de poussée
    if(S.ac.gnd && (E[0].n1>70||E[1].n1>70) && !toConfigCheck() && S.noToCfgT<=0) S.noToCfgT=4;
    casTick(dt);
    if(S.mwOn) mwBeep(dt);
    if(window.auralTick) auralTick(dt);
  }
  acc10+=dt;
  draw(acc10>.1 || S.paused); if(acc10>.1){ acc10=0; if(window.VD) VD.render(); if(window.mirrorHome) mirrorHome(); if(window.simLayoutTick) simLayoutTick(); if(window.tkoFrame) tkoFrame(); if(window.NET&&NET.tick) NET.tick(); }
  requestAnimationFrame(tick);
}
function readKeys(){
  const k=S.keys;
  if(!S.stickDrag && !S.botStick){
    // flèche haut : l'avion cabre, flèche bas : il pique ; gauche/droite : ailerons
    let y=(k.ArrowUp?1:0)-(k.ArrowDown?1:0), x=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0);
    S.stick.x += (x-S.stick.x)*.25; S.stick.y += (y-S.stick.y)*.25;
    if(!x && Math.abs(S.stick.x)<.03) S.stick.x=0; if(!y && Math.abs(S.stick.y)<.03) S.stick.y=0;
  }
  // palonnier : W à gauche, X à droite (retour au neutre au relâchement)
  if(S.botPedal){ if(k.x||k.w) S.botPedal=false; else { S.pedal=(S.pedal||0)+((S.pedalT||0)-(S.pedal||0))*.12; if(!S.pedalT&&Math.abs(S.pedal)<.02){ S.pedal=0; S.botPedal=false; } } }
  if(!S.botPedal){ const p=(k.x?1:0)-(k.w?1:0); S.pedal=(S.pedal||0)+(p-(S.pedal||0))*.25; if(!p&&Math.abs(S.pedal)<.03) S.pedal=0; }
  S.brakes=!!k.b;
  // au sol, la page FLIGHT CONTROLS s'affiche dès qu'on bouge le manche ou le palonnier
  if(S.ac.gnd&&(Math.abs(S.stick.x)>.12||Math.abs(S.stick.y)>.12||Math.abs(S.pedal||0)>.12)&&S.page!='FCTL'&&P.dc) S.page='FCTL';
}

// ---- Sons (WebAudio, déclenchés après un premier clic) ----
let AC=null, mwT=0;
function audioInit(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } }
function tone(f,d,t0=0,g=.07){ if(!AC) return; const o=AC.createOscillator(), v=AC.createGain(); o.frequency.value=f; o.type='sine'; v.gain.setValueAtTime(g,AC.currentTime+t0); v.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t0+d); o.connect(v).connect(AC.destination); o.start(AC.currentTime+t0); o.stop(AC.currentTime+t0+d+.02); }
// carillon des consignes passagers (SEAT BELT / NO SMKG) : le « ding » simple et feutré des avions de ligne,
// joué à chaque allumage ET à chaque extinction (cloche : fondamentale + partiels inharmoniques, attaque nette, longue décroissance)
function paxChime(){ if(!AC||S.mute) return; const t=AC.currentTime+.01, m=AC.createGain(); m.gain.value=.22;
  const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=4200; m.connect(lp).connect(AC.destination);
  [[1,1,1.9],[2.01,.32,1.1],[2.76,.14,.7],[4.07,.06,.4],[.5,.12,1.4]].forEach(([r,g,d])=>{ const o=AC.createOscillator(), v=AC.createGain(); o.type='sine'; o.frequency.value=698*r;
    v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+.006); v.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(v).connect(m); o.start(t); o.stop(t+d+.05); }); }
function cabinWatch(dt){ const a=S.ac; if(!a) return;
  if(S.cabinOk&&!a.gnd&&sw('seatBelt')=='OFF') S.cabinOk=false;
  if(!S.cabinOk&&!a.gnd&&sw('seatBelt')=='ON'&&(a.vs||0)<-200&&a.alt<11000){ S.cabLdgT=(S.cabLdgT||0)+dt; if(S.cabLdgT>40){ S.cabinOk=true; S.cabLdgT=0; } } else if(S.cabinOk||a.gnd) S.cabLdgT=0;
  if(S.cabinOk&&a.gnd&&(a.v||0)<0.5&&sw('seatBelt')=='OFF') S.cabinOk=false; }
function paxSignWatch(){ const k=(S.c.seatBelt||'')+'|'+(S.c.noSmk||''), p=!!(P&&P.dc);
  if(S._paxK!==undefined && k!==S._paxK && p && !(window.PAXQ&&performance.now()<PAXQ)) paxChime(); S._paxK=k; }
function sound(k){ if(!AC||S.mute) return;
  if(k=='mc') tone(880,.6);
  if(k=='mw'){ tone(950,.15); tone(720,.15,.17); }
  if(k=='apoff'){ [523,659,784,659,523,659,784].forEach((f,i)=>tone(f,.13,i*.14,.05)); }
  if(k=='click') tone(1600,.02,0,.02); }
function mwBeep(dt){ mwT-=dt; if(mwT<=0){ sound('mw'); mwT=1.2; } }
