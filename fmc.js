// ===================== FMC façon Boeing 737 (CDU) =====================
// Base de navigation d'ENTRAÎNEMENT (simplifiée, non opérationnelle). Coordonnées locales en NM, origine = VOR FJR.
const LAT0=43.58, LON0=3.86;
const LL=(lat,lon)=>({x:(lon-LON0)*60*Math.cos(LAT0*D2R), y:(lat-LAT0)*60});
const xyToLL=p=>({lat:LAT0+p.y/60, lon:LON0+p.x/(60*Math.cos(LAT0*D2R))});
const fmtLL=p=>{ const g=xyToLL(p), d=(v,h,w)=>{ const a=Math.abs(v), dd=Math.floor(a), mm=(a-dd)*60; return h+String(dd).padStart(w,'0')+'°'+mm.toFixed(1).padStart(4,'0'); }; return d(g.lat,g.lat>=0?'N':'S',2)+' '+d(g.lon,g.lon>=0?'E':'W',3); };

const NDB=(()=>{
  const F={}, add=(n,p,t,f)=>F[n]={n,p,t,f};
  // terrain de départ LFMT : géométrie du simulateur (piste 30R/12L)
  const thr30=RWY.thr, der30=DER, thr12=der30;
  add('FJR',{x:0,y:0},'VOR','114.45'); add('NG',off(off(off(off(der30,305,1.5),20,2.0),54,4.1),54,20),'NDB','343');
  add('SE',off({x:0,y:0},235,13),'NDB','316'); add('MTL',LL(44.56,4.78),'VOR','113.65'); add('MEN',LL(44.60,3.16),'VOR','114.60');
  add('NIM',LL(43.86,4.41),'VOR','113.70'); add('AVN',LL(43.99,4.89),'VOR','112.30'); add('LSA',LL(45.73,5.08),'VOR','114.75');
  add('DJL',LL(47.27,5.10),'VOR','111.25'); add('LUL',LL(47.69,6.36),'VOR','117.10'); add('STR',LL(48.50,7.57),'VOR','115.60');
  // points RNAV des procédures (entraînement)
  const a420=off(der30,305,1.5), intc=off(a420,20,2.0);
  add('MT136',off(intc,54,4.1),'WPT'); add('MT112',off(off(thr12,120,1.5),75,6),'WPT');
  add('FI30R',off(thr30,120,5.5),'WPT'); add('CI30R',off(thr30,120,10),'WPT'); add('MT500',off(thr30,120,18),'WPT'); add('MT560',off(off(thr30,120,18),40,16),'WPT');
  const st=LL(48.538,7.628), thr05=off(st,230,0.8), thr23=off(st,50,0.8);
  add('FI05',off(thr05,230,5.5),'WPT'); add('CI05',off(thr05,230,10),'WPT'); add('ST520',off(thr05,230,20),'WPT'); add('ST540',off(thr05,230,38),'WPT');
  add('FI23',off(thr23,50,5.5),'WPT'); add('CI23',off(thr23,50,10),'WPT'); add('ST620',off(thr23,50,20),'WPT'); add('ST640',off(off(thr23,50,20),160,22),'WPT');
  const AP={
   LFMT:{n:'LFMT',p:{x:thr30.x-.5,y:thr30.y+.3},elev:7,ta:5000,rwys:{'30R':{p:thr30,hdg:300,elev:7},'12L':{p:thr12,hdg:120,elev:7}},
     sids:{NG6R:{rwy:'30R',legs:[['(420)',a420,{alt:'420A'}],['(INTC)',intc],['MT136',null,{alt:'3000A'}],['NG',null,{alt:'5000'}]]},
           MTL6R:{rwy:'30R',legs:[['(420)',a420,{alt:'420A'}],['MT136',null,{alt:'3000A'}],['MTL',null,{alt:'FL070A'}]]},
           NG6L:{rwy:'12L',legs:[['(440)',off(thr12,120,1.5+1.4),{alt:'440A'}],['MT112',null,{alt:'3000A'}],['NG',null,{alt:'5000'}]]}},
     stars:{NG6W:{legs:[['NG'],['MT500',null,{alt:'4000',spd:'210'}]]},MTL6W:{legs:[['MTL',null,{alt:'FL100B'}],['MT560',null,{alt:'6000'}],['MT500',null,{alt:'4000',spd:'210'}]]}},
     apps:{ILS30R:{rwy:'30R',legs:[['MT500',null,{alt:'4000'}],['CI30R',null,{alt:'3000'}],['FI30R',null,{alt:'2000'}],['RW30R',thr30,{alt:'57'}]]}}},
   LFST:{n:'LFST',p:st,elev:505,ta:5000,rwys:{'05':{p:thr05,hdg:50,elev:505},'23':{p:thr23,hdg:230,elev:505}},sids:{},
     stars:{LUL5A:{legs:[['LUL',null,{alt:'FL120B'}],['ST540',null,{alt:'FL080',spd:'250'}],['ST520',null,{alt:'4000',spd:'210'}]]},
            LUL5B:{legs:[['LUL',null,{alt:'FL120B'}],['ST640',null,{alt:'FL080',spd:'250'}],['ST620',null,{alt:'4000',spd:'210'}]]}},
     apps:{ILS05:{rwy:'05',legs:[['ST520',null,{alt:'4000'}],['CI05',null,{alt:'3500'}],['FI05',null,{alt:'2500'}],['RW05',thr05,{alt:'555'}]]},
           ILS23:{rwy:'23',legs:[['ST620',null,{alt:'4000'}],['CI23',null,{alt:'3500'}],['FI23',null,{alt:'2500'}],['RW23',thr23,{alt:'555'}]]}}}};
  for(const a of Object.values(AP)) add(a.n,a.p,'ARPT');
  const CO={MPLSXB1:{orig:'LFMT',dest:'LFST',enr:['NG','MTL','LSA','DJL','LUL']}, MPLMPL1:{orig:'LFMT',dest:'LFMT',enr:['NG','MTL']}};
  return {F,AP,CO};
})();
const fix=n=>NDB.F[n];

// ---------- Contraintes « 250/FL100 », « 5000A », « /FL080 » ----------
function altFt(a){ if(!a) return null; const m=String(a).match(/^(FL)?(\d+)/); if(!m) return null; return m[1]?+m[2]*100:+m[2]; }
function altTxt(a){ return a; }
function parseCstr(v){ const m=v.match(/^(\d{3})?(?:\/((?:FL)?\d{3,5}[AB]?))?$/)||v.match(/^\/?((?:FL)?\d{3,5}[AB]?)$/); if(!m) return null;
  if(m.length==2) return {alt:m[1]}; const o={}; if(m[1]) o.spd=m[1]; if(m[2]) o.alt=m[2]; return Object.keys(o).length?o:null; }

// ---------- Modèle de route ----------
const newRte=()=>({orig:'LFMT',dest:'',rwy:'',sid:'',star:'',app:'',co:'',enr:[],legs:[]});
const cloneRte=r=>JSON.parse(JSON.stringify(r));
const mkLeg=(n,p,o={})=>Object.assign({n,p:p||(fix(n)&&fix(n).p)},o);
function procLegs(list){ return list.map(([n,p,o])=>mkLeg(n,p,o?{...o}:{})); }
function rebuild(r){
  const A=NDB.AP[r.orig], D=NDB.AP[r.dest], L=[];
  const push=l=>{ const last=L[L.length-1]; if(last&&!last.disc&&last.n==l.n){ Object.assign(last,{alt:l.alt||last.alt,spd:l.spd||last.spd}); return; } L.push(l); };
  if(A&&r.rwy&&A.rwys[r.rwy]) push(mkLeg('RW'+r.rwy,A.rwys[r.rwy].p,{rw:1}));
  if(A&&r.sid&&A.sids[r.sid]) procLegs(A.sids[r.sid].legs).forEach(l=>push(Object.assign(l,{src:'SID'})));
  r.enr.forEach(e=>{ if(fix(e)) push(mkLeg(e,null,{src:'ENR'})); });
  const arr=[]; if(D&&r.star&&D.stars[r.star]) arr.push(...procLegs(D.stars[r.star].legs).map(l=>Object.assign(l,{src:'STAR'})));
  if(D&&r.app&&D.apps[r.app]){ const ap=procLegs(D.apps[r.app].legs).map(l=>Object.assign(l,{src:'APP'})); if(arr.length&&arr[arr.length-1].n==ap[0].n) arr.pop(); arr.push(...ap); }
  if(arr.length){ const last=L[L.length-1]; if(last && last.n!=arr[0].n) L.push({disc:1}); arr.forEach(push); }
  if(D && !(r.app)){ L.push({disc:1}); push(mkLeg(D.n,D.p,{src:'DEST'})); }
  r.legs=L; return r;
}
function legGeo(L){ let prev=null; return L.map(l=>{ if(l.disc){ prev=null; return Object.assign({},l); } const o=Object.assign({},l); if(prev){ o.crs=Math.round(wrap360(Math.atan2(l.p.x-prev.x,l.p.y-prev.y)/D2R)); o.d=Math.hypot(l.p.x-prev.x,l.p.y-prev.y); } else { o.crs=null; o.d=0; } prev=l.p; return o; }); }
// point centré par MAP CTR STEP (page LEGS ↔ ND en FMS PLAN) : même liste de points que la page LEGS
window.fmsCtrPt=function(){ const f=S.fms; if(f.ctr==null) return null; const r=f.rm||f.ra||(typeof curRte=='function'&&curRte()); if(!r||!r.legs) return null; const l=legGeo(r.legs)[f.ctr]; return l&&!l.disc&&l.p?l:null; };
function setActive(r){ S.fms.ra=r; S.fms.act=true; S.fms.dest=r.dest; S.fms.orig=r.orig; ROUTE=legGeo(r.legs); }
function curRte(){ return S.fms.rm||S.fms.ra||S.fms.rx; }        // affichée : modifiée > active > en cours de saisie
function editRte(){ const f=S.fms; if(f.ra){ if(!f.rm){ f.rm=cloneRte(f.ra); f.mwi=f.wi; } f.pend=true; return f.rm; } if(!f.rx) f.rx=newRte(); return f.rx; }
function exec(){ const f=S.fms; if(!f.rm) return; const old=ROUTE[f.wi], nm=old&&old.n; const r=f.rm; f.rm=null; f.pend=false; setActive(r);
  if(f.dirIdx!=null){ f.wi=f.dirIdx; f.dirIdx=null; } else { const k=nm?ROUTE.findIndex((l,i)=>i>=Math.min(f.mwi||0,f.wi)-1&&l.n==nm):-1; f.wi=k>=0?k:Math.min(f.mwi||1,ROUTE.length-1); }
  if(S.ac.gnd){ f.wi=Math.min(1,ROUTE.length-1); } f.hold=f.holdM||f.hold; f.holdM=null; fmMsg(''); }
function erase(){ const f=S.fms; f.rm=null; f.pend=false; f.holdM=null; f.dirIdx=null; }
function fmMsg(t){ S.fms.msg=t; }
const bad=t=>{ fmMsg(t||'INVALID ENTRY'); return 'bad'; };
function defaultRoute(){ const r=newRte(); Object.assign(r,{co:'MPLSXB1',orig:'LFMT',dest:'LFST',rwy:'30R',sid:'NG6R',star:'LUL5A',app:'ILS05',enr:[...NDB.CO.MPLSXB1.enr]}); rebuild(r); setActive(r); S.fms.rx=null; S.fms.wi=1; }

// ---------- Profil vertical simplifié (prédictions, T/C, T/D) ----------
function profile(){ const f=S.fms, R=ROUTE; if(!R.length) return null; const cum=[]; let s=0; R.forEach((l,i)=>{ if(!l.disc&&l.d) s+=l.d; cum.push(s); });
  const tot=s, crz=(f.crz||250)*100, oe=(NDB.AP[f.ra&&f.ra.orig]||{elev:0}).elev, de=(NDB.AP[f.ra&&f.ra.dest]||{elev:0}).elev;
  const tc=(crz-oe)/1000*3.1, td=tot-(crz-de)/1000*3.2;
  const alt=d=>Math.round(Math.min(crz, oe+d/3.1*1000, de+Math.max(0,tot-d)/3.2*1000));
  return {cum,tot,tc,td,alt,crz}; }
function alongPos(dist){ let s=0; for(let i=1;i<ROUTE.length;i++){ const l=ROUTE[i], p=ROUTE[i-1]; if(l.disc||p.disc||!l.d) continue; if(s+l.d>=dist){ const k=(dist-s)/l.d; return {x:p.p.x+(l.p.x-p.p.x)*k,y:p.p.y+(l.p.y-p.p.y)*k}; } s+=l.d; } return null; }
function distToGo(){ const g=navGuide(); if(!g) return null; let d=g.d; for(let i=S.fms.wi+1;i<ROUTE.length;i++){ if(ROUTE[i].disc) break; d+=ROUTE[i].d||0; } return d; }
function etaStr(dist){ const gs=Math.max(S.ac.gs||0,S.ac.gnd?250:120); const t=new Date(S.utc0+S.simT*1000+dist/gs*3600000); return pad(t.getUTCHours(),2)+pad(t.getUTCMinutes(),2)+'z'; }
function fuelAt(dist){ const gs=Math.max(S.ac.gs||0,250), ff=Math.max(E[0].ff+E[1].ff,900); return Math.max(0,Math.round((S.fuel[0]+S.fuel[1]-ff*dist/gs)/10)*10); }

// ---------- Performances (inchangé) ----------
const V2TAB=[[15000,118],[16000,122],[17000,126],[18000,129],[19000,133],[20000,136],[21000,140],[22000,143],[23000,146]];
function interp(t,x){ if(x<=t[0][0]) return t[0][1]; for(let i=1;i<t.length;i++) if(x<=t[i][0]){ const [a,b]=t[i-1],[c,d]=t[i]; return b+(d-b)*(x-a)/(c-a);} return t[t.length-1][1]; }
function tow(){ return S.fms.zfw ? S.fms.zfw+S.fuel[0]+S.fuel[1]-200 : 0; }
function fmsSpeeds(){ const w=tow(); if(!w){ S.fms.v1=S.fms.vr=S.fms.v2=0; return; } const v2=Math.round(interp(V2TAB,w)+3); Object.assign(S.fms,{v2,vr:v2-7,v1:v2-12}); }
function trimFromMac(m){ return Math.round(6.2-(m-16)*.2); } // trim décollage arrondi à l'entier
function n1Tab(){ const oat=window.PREPOAT?PREPOAT():9, to=91.6, flx=S.fms.tflex?Math.round((to-(S.fms.tflex-oat)*.1)*10)/10:null; return {TO:to,FLX:flx,CLB:89.7,MCT:92.7,CRZ:85.4,GA:93.4}; }
function n1Bug(){ const s=S.fms.n1Sel; if(!s) return null; return n1Tab()[s]; }
function vref(){ const gw=(S.fms.zfw||15800)+S.fuel[0]+S.fuel[1]; return Math.round(interp(V2TAB,gw)-6); }

// ---------- Pages ----------
// Chaque page : {t:titre, pg:[n,N], L:[[label,data,cls]...6], R:[...6], C:{ligne:texte centré}, k:{L1:fn(sp)...}}
const BOX=n=>'□'.repeat(n), DASH=n=>'-'.repeat(n);
const ACTX=()=>S.fms.rm?'MOD ':(S.fms.ra?'ACT ':'');
const fl=a=>a>=( (NDB.AP[(S.fms.ra||{}).dest]||{ta:5000}).ta+1000 )?'FL'+pad(Math.round(a/100),3):String(Math.round(a/10)*10);
const P737={
 IDENT:()=>({t:'IDENT',L:[['MODEL','CBJET-45'],['NAV DATA','MATFC2612'],['',''],['OP PROGRAM','549849-002'],['',''],['------------------------','<INDEX']],
   R:[['ENG RATING','CF34-3A1'],['ACTIVE','27NOV24DEC/26'],['','24DEC21JAN/27'],['SUPP DATA','TRAINING'],['',''],['','POS INIT>']],
   k:{L6:()=>go('INDEX'),R6:()=>go('POS')}}),
 POS:()=>{ const rk=((S.fms.ra||curRte()||{}).orig)||(S.ac.y>40?'LFBD':'LFBZ'), A=NDB.AP[rk]||NDB.AP.LFMT; return {t:'POS INIT',pg:[1,3],L:[['',''],['REF AIRPORT',rk],['GATE','-----'],['',''],['UTC (GPS)',utcStr().slice(0,5).replace(':','')+'.0z'],['------------------------','<INDEX']],
   R:[['LAST POS',fmtLL(S.ac)],['',fmtLL(A.p)],['',''],['GPS POS',fmtLL(S.ac)],['SET IRS POS','□□□°□□.□ □□□□°□□.□'],['','ROUTE>']],k:{L6:()=>go('INDEX'),R6:()=>go('RTE')}}; },
 INDEX:()=>({t:'INIT/REF INDEX',L:[['','<IDENT'],['','<POS'],['','<PERF'],['','<TAKEOFF'],['','<APPROACH'],['','<OFFSET']],R:[['','NAV DATA>'],['',''],['',''],['',''],['',''],['','']],
   k:{L1:()=>go('IDENT'),L2:()=>go('POS'),L3:()=>go('PERF'),L4:()=>go('TAKEOFF'),L5:()=>go('APPROACH'),L6:()=>bad('NOT AVAILABLE'),R1:()=>go('NAVDATA')}}),
 NAVDATA:()=>{ const f=S.fms, w=f.ndq&&fix(f.ndq); return {t:'REF NAV DATA',L:[['WPT IDENT',f.ndq||BOX(5)],['LATITUDE',w?fmtLL(w.p).split(' ')[0]:''],['',''],['TYPE',w?w.t:''],['',''],['------------------------','<INDEX']],
   R:[['FREQ',w&&w.f?w.f:''],['LONGITUDE',w?fmtLL(w.p).split(' ')[1]:''],['',''],['',''],['',''],['','FLT PLNS>']],
   k:{L1:v=>{ if(!fix(v)) return bad('NOT IN DATA BASE'); f.ndq=v; },L6:()=>go('INDEX'),R6:()=>go('FLTPLN')}}; },
 FLTPLN:()=>{ const co=Object.entries(NDB.CO); return {t:'FLIGHT PLANS',L:co.map(([n,c])=>[c.orig+'-'+c.dest,'<'+n]).concat(Array(6-co.length-1).fill(['','']),[['------------------------','<INDEX']]),R:Array(6).fill(['','']),
   k:Object.fromEntries(co.map(([n],i)=>['L'+(i+1),()=>{ const r=editRte(); loadCo(r,n); go('RTE'); }]).concat([['L6',()=>go('INDEX')]])) }; },
 RTE:()=>{ const f=S.fms, r=curRte()||{}, pg=f.sub||1, act=!!f.ra;
   if(pg==1) return {t:ACTX()+'RTE',pg:[1,2],L:[['ORIGIN',r.orig||BOX(4)],['RUNWAY',r.rwy?'RW'+r.rwy:DASH(5)],['CO ROUTE',r.co||DASH(10)],['',''],['',''],['',f.rm?'<ERASE':'<RTE 2']],
     R:[['DEST',r.dest||BOX(4),r.dest?'':''],['FLT NO',f.flt||DASH(8)],['',''],['',''],['',''],['',act&&!f.rm?'PERF INIT>':'ACTIVATE>']],
     k:{L1:v=>{ if(!NDB.AP[v]) return bad('NOT IN DATA BASE'); const x=editRte(); x.orig=v; x.rwy=''; x.sid=''; rebuild(x); },
        R1:v=>{ if(!/^[A-Z]{4}$/.test(v)) return bad(); if(!NDB.AP[v]) return bad('NOT IN DATA BASE'); const x=editRte(); x.dest=v; x.star=x.app=''; rebuild(x); },
        L2:v=>{ const x=editRte(), A=NDB.AP[x.orig], k=v.replace(/^RW/,''); if(!A||!A.rwys[k]) return bad('NOT IN DATA BASE'); x.rwy=k; if(x.sid&&A.sids[x.sid].rwy!=k) x.sid=''; rebuild(x); },
        L3:v=>{ if(!NDB.CO[v]) return bad('NOT IN DATA BASE'); loadCo(editRte(),v); },
        R2:v=>{ if(!/^[A-Z0-9]{2,8}$/.test(v)) return bad(); f.flt=v; },
        L6:()=>{ if(f.rm) return erase(); f.sub=2; },
        R6:()=>{ if(f.ra&&!f.rm) return go('PERF'); const x=f.rm||f.rx; if(!x||!x.dest||!x.orig) return bad('ENTER DEST');
           if(!f.ra){ f.rm=x; f.rx=null; f.mwi=1; } f.pend=true; fmMsg(''); }}};
   // page 2 : VIA / TO
   const rows=[]; if(r.sid) rows.push([r.sid,(NDB.AP[r.orig].sids[r.sid].legs.slice(-1)[0]||[])[0]]); (r.enr||[]).forEach(e=>rows.push(['DIRECT',e])); if(r.star) rows.push([r.star,NDB.AP[r.dest].stars[r.star].legs.slice(-1)[0][0]]);
   const L=[],R=[]; for(let i=0;i<5;i++){ const w=rows[i]; L.push([i?'':'VIA',w?w[0]:(i==rows.length?DASH(5):'')]); R.push([i?'':'TO',w?w[1]:(i==rows.length?BOX(5):'')]); }
   L.push(['',f.rm?'<ERASE':'<RTE 1']); R.push(['',act&&!f.rm?'':'ACTIVATE>']);
   const enrOff=r.sid?1:0;
   const kk={L6:()=>{ if(f.rm) return erase(); f.sub=1; },R6:()=>{ f.sub=1; P737.RTE().k.R6(); }};
   for(let i=0;i<5;i++) kk['R'+(i+1)]=v=>{ const x=editRte(); if(v=='DELETE'){ const j=i-enrOff; if(j<0||j>=x.enr.length) return bad('INVALID DELETE'); x.enr.splice(j,1); rebuild(x); return; }
       if(!fix(v)) return bad('NOT IN DATA BASE'); const j=Math.max(0,i-enrOff); x.enr.splice(Math.min(j,x.enr.length),0,v); rebuild(x); };
   for(let i=0;i<5;i++) kk['L'+(i+1)]=v=>{ if(v=='DIRECT') return; return bad('NOT IN DATA BASE'); };
   return {t:ACTX()+'RTE',pg:[2,2],L,R,k:kk}; },
 DEPARR:()=>{ const r=curRte()||{}; return {t:'DEP/ARR INDEX',L:[['',`<DEP`],['',''],['',''],['',''],['',''],['','']],C:{1:'   '+(r.orig||'----'),3:'   '+(r.dest||'----')},
   R:[['','ARR>'],['','ARR>'],['',''],['',''],['',''],['','']],k:{L1:()=>{ if(!r.orig) return bad(); S.fms.dapt='O'; go('DEP'); },R1:()=>{ if(!r.orig) return bad(); S.fms.dapt='O'; go('ARR'); },R2:()=>{ if(!r.dest) return bad('ENTER DEST'); S.fms.dapt='D'; go('ARR'); }}}; },
 DEP:()=>{ const r=curRte(); const A=r&&NDB.AP[r.orig]; if(!A) return P737.DEPARR();
   const sids=Object.entries(A.sids).filter(([n,s])=>!r.rwy||s.rwy==r.rwy), rw=Object.keys(A.rwys); const st=(s,cur)=>s==cur?(S.fms.rm?' <SEL>':' <ACT>'):'';
   const L=[],R=[]; for(let i=0;i<5;i++){ L.push([i?'':'SIDS',sids[i]?sids[i][0]+st(sids[i][0],r.sid):'']); R.push([i?'':'RUNWAYS',rw[i]?st(rw[i],r.rwy)+rw[i]:'']); }
   L.push(['------------------------',S.fms.rm?'<ERASE':'<INDEX']); R.push(['','ROUTE>']);
   const k={L6:()=>S.fms.rm?erase():go('DEPARR'),R6:()=>go('RTE')}; for(let i=0;i<5;i++){ k['L'+(i+1)]=()=>{ if(!sids[i]) return; const x=editRte(); x.sid=sids[i][0]; x.rwy=sids[i][1].rwy; rebuild(x); };
     k['R'+(i+1)]=()=>{ if(!rw[i]) return; const x=editRte(); x.rwy=rw[i]; if(x.sid&&A.sids[x.sid].rwy!=rw[i]) x.sid=''; rebuild(x); }; }
   return {t:A.n+' DEPARTURES',pg:[1,1],L,R,k}; },
 ARR:()=>{ const r=curRte(); const A=r&&NDB.AP[S.fms.dapt=='O'?r.orig:r.dest]; if(!A) return P737.DEPARR();
   const stars=Object.keys(A.stars), apps=Object.keys(A.apps), st=(s,cur)=>s==cur?(S.fms.rm?' <SEL>':' <ACT>'):'';
   const L=[],R=[]; for(let i=0;i<5;i++){ L.push([i?'':'STARS',stars[i]?stars[i]+st(stars[i],r.star):'']); R.push([i?'':'APPROACHES',apps[i]?st(apps[i],r.app)+apps[i]:'']); }
   L.push(['------------------------',S.fms.rm?'<ERASE':'<INDEX']); R.push(['','ROUTE>']);
   const k={L6:()=>S.fms.rm?erase():go('DEPARR'),R6:()=>go('RTE')};
   for(let i=0;i<5;i++){ k['L'+(i+1)]=()=>{ if(!stars[i]) return; const x=editRte(); if(x.dest!=A.n){ x.dest=A.n; } x.star=stars[i]; rebuild(x); };
     k['R'+(i+1)]=()=>{ if(!apps[i]) return; const x=editRte(); if(x.dest!=A.n) x.dest=A.n; x.app=apps[i]; rebuild(x); }; }
   return {t:A.n+' ARRIVALS',pg:[1,1],L,R,k}; },
 LEGS:()=>legsPage(),
 HOLDAT:()=>({t:ACTX()+'RTE LEGS',L:[['',''],['',''],['',''],['',''],['',''],['HOLD AT',BOX(5)]],R:[['',''],['',''],['',''],['',''],['',''],['HOLD AT','PPOS>']],C:{4:'POINT D\'ATTENTE :',5:'BLOC-NOTES PUIS 6L'},
   k:{L6:v=>{ const i=ROUTE.findIndex((l,j)=>j>=S.fms.wi&&l.n==v); if(i<0) return bad('NOT IN ROUTE'); setHold(v,ROUTE[i].crs??S.ac.hdg); },R6:()=>{ const n='PPOS'; NDB.F[n]={n,p:{x:S.ac.x,y:S.ac.y},t:'WPT'}; setHold(n,Math.round(S.ac.hdg),true); }}}),
 HOLD:()=>{ const f=S.fms, h=f.holdM||f.hold; if(!h) return P737.HOLDAT(); const lt=h.dist?DASH(3):h.t.toFixed(1); return {t:(f.holdM?'MOD ':'ACT ')+'RTE 1 HOLD',
   L:[['FIX',h.fix],['QUAD/RADIAL',quad(h.crs)+'/'+pad(wrap360(h.crs+180),3)+'°'],['INBD CRS/DIR',pad(h.crs,3)+'°/'+h.dir+' TURN'],['LEG TIME',lt+' MIN'],['LEG DIST',h.dist?h.dist.toFixed(1)+' NM':DASH(4)],['------------------------',f.holdM?'<ERASE':'<NEXT HOLD']],
   R:[['SPD/TGT ALT',(h.spd||210)+'/'+fl(S.fcp.alt)],['FIX ETA',etaStr(0)],['EFC TIME',DASH(4)+'z'],['HOLD AVAIL',Math.max(0,Math.round((S.fuel[0]+S.fuel[1]-1100)/1400*60))+' MIN'],['BEST SPEED','210KT'],['',f.hold&&!f.holdM?(f.holdExit?'EXIT ARMED':'EXIT HOLD>'):'']],
   k:{L3:v=>{ const m=v.match(/^(\d{1,3})?(?:\/([LR]))?$/); if(!m) return bad(); const H=holdEdit(); if(m[1]) H.crs=+m[1]%360; if(m[2]) H.dir=m[2]; },
      L4:v=>{ const n=+v; if(!(n>=0.5&&n<=3)) return bad(); const H=holdEdit(); H.t=n; H.dist=0; },
      L5:v=>{ const n=+v; if(!(n>=2&&n<=20)) return bad(); const H=holdEdit(); H.dist=n; },
      L6:()=>{ if(f.holdM){ f.holdM=null; if(!f.rm) f.pend=false; } },
      R6:()=>{ if(f.hold&&!f.holdM){ f.holdExit=true; fmMsg(''); } }}}; },
 PERF:()=>{ const f=S.fms, gw=f.zfw?f.zfw+S.fuel[0]+S.fuel[1]:0; return {t:'PERF INIT',pg:[1,1],
   L:[['GW/CRZ CG',gw?Math.round(gw)+'/'+(f.mac||24).toFixed(1)+'%':DASH(5)],['PLAN/FUEL',String(Math.round(S.fuel[0]+S.fuel[1]))],['ZFW',f.zfw?String(Math.round(f.zfw)):BOX(5)],['RESERVES',f.resOk?String(Math.round(f.res)):BOX(4)],['COST INDEX',f.ci!=null?String(f.ci):BOX(3)],['------------------------','<INDEX']],
   R:[['CRZ ALT',f.crz?'FL'+pad(f.crz,3):BOX(5)],['CRZ WIND','---°/---'],['ISA DEV','+0°C'],['T/C OAT',f.crz?Math.round(15-1.98*f.crz/10)+'°C':'---'],['TRANS ALT',String(f.ta||5000)],['','N1 LIMIT>']],
   k:{L3:v=>{ const n=+v; if(!/^\d{5}$/.test(String(v).trim())||n<10000||n>19000) return bad('ZFW EN KG (5 CHIFFRES)'); f.zfw=n; fmsSpeeds(); f.v1s=f.vrs=f.v2s=false; },
      L4:v=>{ const n=+v; if(!/^\d{3,4}$/.test(String(v).trim())||!(n>=300&&n<=3000)) return bad('RESERVES EN KG'); f.res=n; f.resOk=true; },
      L5:v=>{ const n=+v; if(!(n>=0&&n<=500)) return bad(); f.ci=n; },
      R1:v=>{ let n=+String(v).replace('FL',''); if(n>450) n=n/100; if(!n||n>370) return bad(); f.crz=Math.round(n); },
      R5:v=>{ const n=+v; if(!(n>=1000&&n<=18000)) return bad(); f.ta=n; },
      L6:()=>go('INDEX'),R6:()=>go('N1')}}; },
 N1:()=>{ const t=n1Tab(), s=S.fms.n1Sel, m=k=>(s==k?'<SEL> ':'')+(t[k]==null?'--.-':t[k].toFixed(1));
   return {t:'N1 LIMIT',pg:[1,1],L:[['SEL TEMP',S.fms.tflex?S.fms.tflex+'°C':'--°C'],['OAT',(window.PREPOAT?PREPOAT():9)+'°C'],['',''],['',''],['',''],['------------------------','<TAKEOFF']],
   R:[['TO',m('TO')],['FLX',m('FLX')],['CLB',m('CLB')],['MCT',m('MCT')],['CRZ',m('CRZ')],['GA',m('GA')]],
   k:{L1:v=>{ const n=+v, oat=window.PREPOAT?PREPOAT():9; if(!(n>oat&&n<=60)) return bad(); S.fms.tflex=n; },L6:()=>go('TAKEOFF'),
      R1:()=>S.fms.n1Sel='TO',R2:()=>{ if(!S.fms.tflex) return bad('ENTER SEL TEMP'); S.fms.n1Sel='FLX'; },R3:()=>S.fms.n1Sel='CLB',R4:()=>S.fms.n1Sel='MCT',R5:()=>S.fms.n1Sel='CRZ',R6:()=>S.fms.n1Sel='GA'}}; },
 TAKEOFF:()=>{ const f=S.fms, r=f.ra||curRte()||{}; if((f.sub||1)==2) return {t:'TAKEOFF REF',pg:[2,2],
     L:[['RW WIND','000°/0'],['RW SLOPE/HDG','U0.0/'+(r.rwy?pad(r.rwy==27?269:226,3):'---')],['OAT','15°C'],['',''],['',''],['------------------------','<INDEX']],
     R:[['RW COND',f.rwCond||'DRY'],['ANTI-ICE',f.ai||'NO'],['',''],['',''],['',''],['','']],
     k:{R1:()=>f.rwCond=(f.rwCond=='WET'?'DRY':'WET'),R2:()=>f.ai=({NO:'ENG',ENG:'ENG+WING','ENG+WING':'NO'})[f.ai||'NO'],L6:()=>go('INDEX')}};
   const w=tow(), sv=(v,s)=>v?(s?String(v):String(v)+' SEL>'):'---', ok=f.v1s&&f.vrs&&f.v2s&&f.trim!=null&&f.eoacc;
   return {t:'TAKEOFF REF',pg:[1,2],L:[['FLAPS / RWY','2 / '+(r.rwy?'RW'+r.rwy:'----')],['RWY COND',f.rwCond||'DRY'],['ANTI ICE',f.ai||'NO'],['EO ACC',f.eoacc?String(f.eoacc):BOX(4)],['TRIM',f.trim!=null?'+'+String(Math.round(f.trim)):'---'],['------------------------','<INDEX']],
   R:[['V1',sv(f.v1,f.v1s),f.v1s?'c-g':''],['VR',sv(f.vr,f.vrs),f.vrs?'c-g':''],['V2',sv(f.v2,f.v2s),f.v2s?'c-g':''],['MAC TOW',f.mac!=null?f.mac+'%':'□□.□'],['TOW',w?String(Math.round(w)):DASH(5)],['PRE-FLT',ok?'COMPLETE':'INCOMPLETE',ok?'':'c-a']],
   k:{L4:v=>{ const n=+v; if(!(n>=400&&n<=5000)) return bad(); f.eoacc=n; },L6:()=>go('INDEX'),
      R4:v=>{ const n=+v; if(!(n>=16&&n<=34)) return bad(); f.mac=n; f.trim=trimFromMac(n); },
      R1:()=>selV('v1'),R2:()=>selV('vr'),R3:()=>selV('v2')}}; },
 APPROACH:()=>{ const gw=(S.fms.zfw||15800)+S.fuel[0]+S.fuel[1], v=vref(), r=S.fms.ra||{}, A=NDB.AP[r.dest], rw=r.app&&A?A.apps[r.app].rwy:'';
   return {t:'APPROACH REF',pg:[1,1],L:[['GROSS WT',String(Math.round(gw))],['',''],['',''],[r.dest||'',rw?'RW'+rw:''],['ILS - CRS',rw?'109.75/'+pad(A.rwys[rw].hdg,3)+'°':''],['------------------------','<INDEX']],
   R:[['FLAPS    VREF','45°  '+v+'KT'],['','30°  '+(v+6)+'KT'],['','20°  '+(v+14)+'KT'],['FLAP/SPD',S.fms.vrefSel?'45/'+v:'--/---'],['',''],['','']],
   k:{R1:()=>{ S.fms.sp='45/'+v; },R4:vv=>{ if(!/^45\/\d{3}$/.test(vv)) return bad(); S.fms.vrefSel=true; S.spd.vref=v; },L6:()=>go('INDEX')}}; },
 CLB:()=>{ const f=S.fms, pr=profile(), dg=pr&&f.ra?Math.max(0,pr.tc-(pr.cum[f.wi]-(navGuide()?navGuide().d:0))):null, nx=ROUTE.slice(f.wi).find(l=>l.alt&&!l.disc);
   return {t:(f.ra?'ACT ':'')+'ECON CLB',pg:[1,1],L:[['CRZ ALT',f.crz?'FL'+pad(f.crz,3):BOX(5)],['TGT SPD','280/.740'],['SPD REST','250/'+fl(10000)],['',''],['',''],['------------------------','<ECON']],
   R:[['AT '+(nx?nx.n:''),nx?nx.alt:''],['TO T/C',dg!=null?etaStr(dg)+' / '+Math.round(dg)+'NM':'----'],['',''],['CLB N1',n1Tab().CLB.toFixed(1)+'%'],['',''],['','ENG OUT>']],
   k:{L1:v=>P737.PERF().k.R1(v),R6:()=>bad('NOT AVAILABLE')}}; },
 CRZ:()=>{ const f=S.fms, pr=profile(), g=navGuide(), done=pr&&f.ra?pr.cum[f.wi]-(g?g.d:0):0, tdd=pr?pr.td-done:null, dest=f.ra&&f.ra.dest;
   return {t:(f.ra?'ACT ':'')+'ECON CRZ',pg:[1,1],L:[['CRZ ALT',f.crz?'FL'+pad(f.crz,3):BOX(5)],['TGT SPD','.740'],['TURB N1','82.0%'],['FUEL AT '+(dest||'----'),pr?fuelAt(pr.tot-done)+'':'-----'],['',''],['------------------------','<ECON']],
   R:[['STEP TO','NONE'],['TO T/D',tdd!=null?etaStr(Math.max(0,tdd))+' / '+Math.max(0,Math.round(tdd))+'NM':'----'],['ACTUAL WIND','000°/0'],['OPT     MAX','FL290 FL370'],['',''],['','LRC>']],
   k:{L1:v=>P737.PERF().k.R1(v)}}; },
 DES:()=>{ const f=S.fms, pr=profile(), g=navGuide(), done=pr&&f.ra?pr.cum[f.wi]-(g?g.d:0):0, tdd=pr?pr.td-done:null, ed=f.ra&&[...ROUTE].reverse().find(l=>l.src=='APP'&&l.alt&&!l.disc&&!/^RW/.test(l.n));
   return {t:(f.ra?'ACT ':'')+'ECON DES',pg:[1,1],L:[['E/D ALT',ed?ed.alt:DASH(5)],['TGT SPD','.740/290'],['SPD REST','250/'+fl(10000)],['',''],['',''],['------------------------','<FORECAST']],
   R:[['AT '+(ed?ed.n:''),ed?ed.alt:''],['TO T/D',tdd!=null?(tdd>0?etaStr(tdd)+' / '+Math.round(tdd)+'NM':'PASSED'):'----'],['FPA  V/B  V/S','3.0  3.0  '+Math.round((S.ac.gs||250)*5.3)],['',''],['',''],['','DES NOW>']],
   k:{L6:()=>bad('NOT AVAILABLE'),R6:()=>{ fmMsg('DES NOW : AFFICHER ALT ET VS AU FCP'); }}}; },
 PROG:()=>{ const f=S.fms, sub=f.sub||1, g=navGuide();
   if(sub==2){ const xtk=xtkErr(); return {t:'PROGRESS',pg:[2,3],L:[['WIND','000°/  0'],['',''],['XTK ERROR',xtk==null?DASH(4):(xtk<0?'L':'R')+Math.abs(xtk).toFixed(2)+'NM'],['',''],['TAS',String(Math.round(S.ac.tas||0))+'KT'],['FUEL USED',String(Math.round(E[0].used))+'  '+String(Math.round(E[1].used))]],
      R:[['H/WIND    X/WIND','0     0'],['SAT/ISA DEV',Math.round(atmo(S.ac.alt).T)+'°C/+0°C'],['VERT DEV',DASH(4)],['',''],['GS',String(Math.round(S.ac.gs||0))+'KT'],['TOTAL',String(Math.round(E[0].used+E[1].used+S.fuelUsedApu))]],k:{}}; }
   if(sub==3) return {t:'RNP PROGRESS',pg:[3,3],L:[['RNP/ACTUAL','1.00/0.05NM'],['',''],['XTK ERROR',DASH(4)],['',''],['',''],['','']],R:[['',''],['GPS','2 SAT OK'],['',''],['',''],['',''],['','']],k:{}};
   const dtg=distToGo(), lw=ROUTE[Math.max(0,f.wi-1)], nw=ROUTE[f.wi+1]&&!ROUTE[f.wi+1].disc?ROUTE[f.wi+1]:null, nd=g&&nw?g.d+(nw.d||0):null;
   return {t:(f.ra?'ACT ':'')+'PROGRESS',pg:[1,3],L:[['LAST',lw&&!lw.disc?lw.n:''],['TO',g?g.w.n:DASH(5),'c-m'],['NEXT',nw?nw.n:''],['DEST',f.ra?f.ra.dest:''],['TO T/D',''],['FUEL QTY',String(Math.round(S.fuel[0]+S.fuel[1]))]],
     R:[['ALT   ATA  FUEL',''],['DTG   ETA  FUEL',g?Math.round(g.d)+'  '+etaStr(g.d)+'  '+fuelAt(g.d):''],['',nd!=null?Math.round(nd)+'  '+etaStr(nd)+'  '+fuelAt(nd):''],['',dtg!=null?Math.round(dtg)+'  '+etaStr(dtg)+'  '+fuelAt(dtg):''],['',''],['','']],k:{}}; },
 FIX:()=>{ const f=S.fms, x=f.fix, w=x&&fix(x.n); const bd=w?{b:Math.round(wrap360(Math.atan2(S.ac.x-w.p.x,S.ac.y-w.p.y)/D2R)),d:Math.hypot(S.ac.x-w.p.x,S.ac.y-w.p.y)}:null;
   return {t:'FIX INFO',pg:[1,1],L:[['FIX',x?x.n:BOX(5)],['RAD/DIS',x&&x.rad!=null?pad(x.rad,3)+'/'+DASH(3):'---/---'],['RAD/DIS',x&&x.dis?'---/'+x.dis.toFixed(1):'---/---'],['ABEAM','<ABEAM'],['',''],['','<ERASE FIX']],
   R:[['RAD/DIS FR',bd?pad(bd.b,3)+'/'+bd.d.toFixed(1):''],['DTG',''],['',''],['',''],['',''],['','']],
   k:{L1:v=>{ if(!fix(v)) return bad('NOT IN DATA BASE'); f.fix={n:v}; },L2:v=>{ if(!f.fix) return bad(); const n=+v; if(!(n>=0&&n<=360)) return bad(); f.fix.rad=n%360; },
      L3:v=>{ if(!f.fix) return bad(); const n=+String(v).replace('/',''); if(!(n>0&&n<=300)) return bad(); f.fix.dis=n; },L4:()=>bad('NOT AVAILABLE'),L6:()=>{ f.fix=null; }}}; },
 MENU:()=>({t:'MENU',L:[['','<FMC'],['',''],['','<GPWS INHIBIT'],['',''],['',''],['','']],R:[['','ND MENU>'],['',''],['',S.gpwsInh?'INHIBITED':'NORMAL'],['',''],['',''],['','']],
   k:{L1:()=>go('IDENT'),R1:()=>go('NDMENU'),L3:()=>{ S.gpwsInh=!S.gpwsInh; }}}),
 NDMENU:()=>{ const o=S.fms.nd, t=k=>o[k]?'<ON>':'<OFF>'; return {t:'ND MENU',pg:[1,1],L:[['CSTR',t('cstr')],['WPT',t('wpt')],['VOR',t('vor')],['NDB',t('ndb')],['ARPT',t('arpt')],['','<MENU']],R:Array(6).fill(['','']),
   k:{L1:()=>o.cstr=!o.cstr,L2:()=>o.wpt=!o.wpt,L3:()=>o.vor=!o.vor,L4:()=>o.ndb=!o.ndb,L5:()=>o.arpt=!o.arpt,L6:()=>go('MENU')}}; }
};
function quad(c){ const r=wrap360(c+180); return ['N','NE','E','SE','S','SW','W','NW'][Math.round(r/45)%8]; }
function selV(k){ const f=S.fms; if(!f[k]) return bad('ENTER ZFW (PERF INIT)'); f[k+'s']=true; S.spd[k]=f[k]; }
function loadCo(x,n){ const c=NDB.CO[n]; Object.assign(x,{co:n,orig:c.orig,dest:c.dest,enr:[...c.enr],rwy:'',sid:'',star:'',app:''}); rebuild(x); }
function setHold(n,crs,ppos){ const f=S.fms; f.holdM={fix:n,crs:Math.round(crs),dir:'R',t:1.0,dist:0,spd:210,ppos:!!ppos}; f.pend=true; go('HOLD'); }
function holdEdit(){ const f=S.fms; if(!f.holdM){ f.holdM={...f.hold}; } f.pend=true; return f.holdM; }
function xtkErr(){ const f=S.fms, w=ROUTE[f.wi], p=ROUTE[f.wi-1]; if(!f.ra||!w||!p||w.disc||p.disc) return null; const dx=w.p.x-p.p.x, dy=w.p.y-p.p.y, L=Math.hypot(dx,dy)||1; return ((S.ac.x-p.p.x)*dy-(S.ac.y-p.p.y)*dx)/L; }

// ---------- Page LEGS ----------
function legsPage(){
  const f=S.fms, r=curRte(); if(!r) return {t:'RTE LEGS',L:Array(6).fill(['','']),R:Array(6).fill(['','']),C:{2:'PAS DE ROUTE',3:'RTE : CO ROUTE / DEST'},k:{}};
  const L0=legGeo(r.legs), start=f.rm?(f.mwi||0):(f.ra?f.wi:1), list=L0.slice(Math.max(0,start)), per=5, np=Math.max(1,Math.ceil(list.length/per)), pg=Math.min(f.sub||1,np), off0=(pg-1)*per;
  const pr=f.ra?profile():null, Lr=[],Rr=[],C={};
  for(let i=0;i<per;i++){ const l=list[off0+i], gi=start+off0+i;
    if(!l){ Lr.push(['','']); Rr.push(['','']); continue; }
    if(l.disc){ Lr.push(['',BOX(5)]); Rr.push(['','']); C[i*2]='- ROUTE DISCONTINUITY -'; continue; }
    const crs=l.crs!=null&&!l.dir?pad(l.crs,3)+'°':'', dst=l.d&&!l.dir?(l.d<10?l.d.toFixed(1):Math.round(l.d))+'NM':'';
    const isAct=!f.rm&&f.ra&&gi==f.wi, ctr=f.ctr===gi?' <CTR>':'';
    let spd=l.spd||'', alt=l.alt||'', cls='';
    if(!l.spd||!l.alt){ const pa=pr?pr.alt(pr.cum[gi]||0):null; if(!spd) spd=pa!=null&&pa>10500?(pa>26000?'.740':'280'):'250'; if(!alt&&pa!=null) alt=fl(pa); cls='c-s'; }
    Lr.push([crs+'  '+dst+(l.hold||((f.holdM||f.hold)&&(f.holdM||f.hold).fix==l.n)?'  HOLD':''),l.n+ctr,isAct?'c-m':'']);
    Rr.push(['',(spd||'---')+'/'+(alt||'-----'),l.spd&&l.alt?'':cls]); }
  Lr.push(['------------------------',f.rm?'<ERASE':'<RTE 2 LEGS']); Rr.push(['',S.dcp.nd==3?'MAP CTR STEP>':'RTE DATA>']);
  const k={L6:()=>{ if(f.rm) erase(); },R6:()=>{ if(S.dcp.nd!=3) return bad('SELECT FMS PLAN ON ND'); const L=legGeo((f.rm||f.ra||r).legs); let i=(f.ctr??start-1)+1; while(i<L.length&&L[i].disc) i++; if(i>=L.length) i=start; f.ctr=i; f.sub=Math.floor(Math.max(0,i-start)/per)+1; }};
  for(let i=0;i<per;i++){ const li=off0+i, gi=start+li;
    k['L'+(i+1)]=v=>legLsk(gi,i==0&&pg==1,v);
    k['R'+(i+1)]=v=>{ const x=editRteFrom(); const l=x.legs[gi]; if(!l||l.disc) return bad(); if(v=='DELETE'){ delete l.spd; delete l.alt; return; } const c=parseCstr(v); if(!c) return bad(); Object.assign(l,c); }; }
  return {t:ACTX()+'RTE LEGS',pg:[pg,np],L:Lr,R:Rr,C,k};
}
function editRteFrom(){ return editRte(); }
function legLsk(gi,first,v){
  const f=S.fms, cur=curRte(); const cl=cur.legs[gi];
  if(!v){ if(cl&&!cl.disc){ f.sp=cl.n; } return 'keep'; }
  const x=editRte(), L=x.legs, l=L[gi];
  if(v=='DELETE'){ if(!l) return bad('INVALID DELETE'); if(l.rw||(gi===0)) return bad('INVALID DELETE'); L.splice(gi,1); clean(L); return; }
  const w=fix(v); if(!w) return bad('NOT IN DATA BASE');
  const down=L.findIndex((q,j)=>j>=gi&&!q.disc&&q.n==v);
  if(first&&f.ra){ // DIRECT TO (ligne 1L = point actif)
    const tail= down>=0 ? L.slice(down) : [mkLeg(v,w.p),{disc:1},...L.slice(gi)];
    const pre=L.slice(0,gi).concat([mkLeg('(DIR)',{x:S.ac.x,y:S.ac.y},{dir:1})]);
    x.legs=pre.concat(tail); clean(x.legs); f.dirIdx=gi+1; return; }
  if(down>=0){ L.splice(gi,down-gi); clean(L); return; }            // rejoint un point plus loin : supprime l'intervalle
  if(l&&l.disc){ L.splice(gi,0,mkLeg(v,w.p)); clean(L); return; }  // dans une discontinuité : insère avant les cases
  L.splice(gi,0,mkLeg(v,w.p),{disc:1}); clean(L);
}
function clean(L){ for(let i=L.length-1;i>0;i--){ if(L[i].disc&&L[i-1].disc) L.splice(i,1); } if(L.length&&L[L.length-1].disc&&L.length>1&&false) L.pop(); }

// ---------- Clavier ----------
function go(p){ S.fms.page=p; S.fms.sub=1; }
const KEYPAGE={'INIT REF':'INDEX','RTE':'RTE','CLB':'CLB','CRZ':'CRZ','DES':'DES','MENU':'MENU','LEGS':'LEGS','DEP ARR':'DEPARR','HOLD':()=>S.fms.hold||S.fms.holdM?'HOLD':'HOLDAT','PROG':'PROG','N1 LIMIT':'N1','FIX':'FIX'};
function mcduKeyPress(k){
  const f=S.fms; if(k!=='CLR' && f.msg){ /* un message reste jusqu'à CLR */ }
  if(KEYPAGE[k]){ go(typeof KEYPAGE[k]=='function'?KEYPAGE[k]():KEYPAGE[k]); return; }
  if(k=='PREV PAGE'||k=='NEXT PAGE'){ const pg=P737[f.page](); if(!pg.pg) return; const [n,N]=pg.pg; let s=n+(k=='NEXT PAGE'?1:-1); if(s<1) s=N; if(s>N) s=1; f.sub=s; return; }
  if(k=='EXEC'){ if(f.pend){ if(f.rm) exec(); else if(f.holdM){ f.hold=f.holdM; f.holdM=null; f.holdExit=false; } f.pend=!!(f.rm||f.holdM); } return; }
  if(k=='CLR'){ if(f.msg){ f.msg=''; return; } if(f.sp=='DELETE'){ f.sp=''; return; } f.sp=f.sp.slice(0,-1); return; }
  if(k=='CLRALL'){ f.msg=''; f.sp=''; return; }
  if(k=='DEL'){ if(!f.sp) f.sp='DELETE'; return; }
  if(k=='SP'){ f.sp+=' '; return; }
  if(k=='+/-'){ if(/-$/.test(f.sp)) f.sp=f.sp.slice(0,-1)+'+'; else if(/\+$/.test(f.sp)) f.sp=f.sp.slice(0,-1)+'-'; else f.sp+='-'; return; }
  if(f.sp=='DELETE') f.sp='';
  if(f.msg) f.msg='';
  if(f.sp.length<24) f.sp+=k;
}
function mcduLsk(l){ const f=S.fms, pg=P737[f.page](), fn=pg.k&&pg.k[l]; if(!fn) return; if(f.msg) return; const v=f.sp.trim(); const r=fn(v); if(r!=='bad'&&r!=='keep'&&v) f.sp=''; }
function mcduClick(e){ audioInit(); const k=e.target.closest('[data-k]'), l=e.target.closest('[data-l]'); if(explore) showGuide('MCDU'); if(k) mcduKeyPress(k.dataset.k); if(l) mcduLsk(l.dataset.l); renderMCDU(); }
function mcduKey(e){
  if(e.key=='Escape'){ S.mcduFocus=false; $('#mcduBox').style.outline=''; return; }
  e.preventDefault();
  if(e.key=='Backspace') mcduKeyPress('CLR'); else if(e.key=='Delete') mcduKeyPress('DEL'); else if(e.key=='Enter') mcduKeyPress('EXEC');
  else if(e.key=='PageDown') mcduKeyPress('NEXT PAGE'); else if(e.key=='PageUp') mcduKeyPress('PREV PAGE');
  else if(/^F([1-6])$/.test(e.key)) mcduLsk((e.shiftKey?'R':'L')+e.key[1]);
  else if(/^[a-zA-Z0-9.\/]$/.test(e.key)) mcduKeyPress(e.key.toUpperCase());
  else if(e.key=='-'||e.key=='+') mcduKeyPress('+/-');
  else if(e.key==' ') mcduKeyPress('SP');
  renderMCDU();
}
function renderMCDU(){
  const scr=$('#mcduScr'); if(!scr) return; if(!P.dc){ scr.innerHTML=''; return; }
  const f=S.fms, pg=P737[f.page](), W=24, out=[];
  // grille de 14 lignes comme un CDU de B737 : petites lignes (étiquettes) et grandes lignes (données) alignées
  // sur les mêmes bords gauche et droit, quelle que soit la taille des caractères
  const row=(k,l,r,lc,rc,c)=>`<div class="mr ${k}"><span class="${lc||''}">${esc(l||'')}</span><span class="mc">${esc(c||'')}</span><span class="${rc||''}">${esc(r||'')}</span></div>`;
  const pgs=pg.pg?pg.pg[0]+'/'+pg.pg[1]:'';
  out.push(row('b ttl','','' ,'','c-s',pg.t).replace('<span class="c-s"></span></div>',`<span class="c-s pgn">${pgs}</span></div>`));
  for(let i=0;i<6;i++){ const L=pg.L[i]||['',''], R=pg.R[i]||['',''], C=pg.C||{};
    out.push(C[i*2]!=null?row('s','','','','',C[i*2]):row('s',L[0],R[0]));
    out.push(C[i*2+1]!=null&&!L[1]&&!R[1]?row('b','','','','',C[i*2+1]):row('b',L[1],R[1],L[2],R[2])); }
  out.push(f.msg?`<div class="mr b"><span class="c-msg">${esc(f.msg)}</span></div>`:row('b',f.sp||'',''));
  scr.innerHTML=out.join('');
  const ex=$('#mcduBox .cduExec'); if(ex) ex.classList.toggle('on',!!f.pend);
  const ms=$('#mcduBox .cduMsg'); if(ms) ms.classList.toggle('on',!!f.msg);
}
// compatibilité : anciennes pages
const MP=P737;
