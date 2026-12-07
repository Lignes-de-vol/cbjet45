// ===== FMS (MCDU simplifié) et check-list électronique =====
const V2TAB=[[15000,118],[16000,122],[17000,126],[18000,129],[19000,133],[20000,136],[21000,140],[22000,143],[23000,146]];
function interp(t,x){ if(x<=t[0][0]) return t[0][1]; for(let i=1;i<t.length;i++) if(x<=t[i][0]){ const [a,b]=t[i-1],[c,d]=t[i]; return b+(d-b)*(x-a)/(c-a);} return t[t.length-1][1]; }
function tow(){ return S.fms.zfw ? S.fms.zfw+S.fuel[0]+S.fuel[1]-200 : 0; }
function fmsSpeeds(){ const w=tow(); if(!w){ S.fms.v1=S.fms.vr=S.fms.v2=0; return; } const v2=Math.round(interp(V2TAB,w)+3); Object.assign(S.fms,{v2,vr:v2-7,v1:v2-12}); }
function trimFromMac(m){ return Math.round((6.2-(m-16)*.2)*10)/10; }
function n1Tab(){ const to=91.6, flx=S.fms.tflex?Math.round((to-(S.fms.tflex-15)*.1)*10)/10:null; return {TO:to,FLX:flx,CLB:89.7,MCT:92.7,CRZ:85.4,GA:93.4}; }
function n1Bug(){ const s=S.fms.n1Sel; if(!s) return null; return n1Tab()[s]; }

// --- pages : chaque page renvoie {title, rows:[[lab,val,cls] x2 par ligne L/R], lsk:{L1:fn...}} ---
const MP = {
 IDENT:()=>({title:'IDENT',L:[['MODEL','CBJET-45'],['NAV DATA','MATFC2611'],['',''],['',''],['',''],['','<INDEX']],R:[['ENGINES','CF34-3A1'],['ACTIVE','27NOV-24DEC'],['',''],['',''],['',''],['','POS INIT>']],
   k:{L6:()=>go('INDEX'),R6:()=>msg('POS INIT : GPS OK')}}),
 INDEX:()=>({title:'INIT/REF INDEX',L:[['','<IDENT'],['','<POS'],['','<PERF'],['','<TAKEOFF'],['','<APPROACH'],['','<OFFSET']],R:[['','NAV DATA>'],['',''],['',''],['',''],['',''],['','']],
   k:{L1:()=>go('IDENT'),L2:()=>msg('POS : NON REQUIS (GPS)'),L3:()=>go('PERF'),L4:()=>go('TAKEOFF'),L5:()=>msg('APPROACH : NON SIMULÉ'),L6:()=>msg('OFFSET : NOT AVAILABLE'),R1:()=>msg('FLT PLNS : MPLSXB1 (route compagnie)')}}),
 PERF:()=>{ const f=S.fms, gw=f.zfw?f.zfw+S.fuel[0]+S.fuel[1]:0; return {title:'PERF INIT',
   L:[['GW',gw?String(Math.round(gw)):'-----'],['FUEL',String(Math.round(S.fuel[0]+S.fuel[1]))],['ZFW',f.zfw?String(f.zfw):'□□□□□','c-c'],['RESERVES',String(f.res)],['',''],['','<INDEX']],
   R:[['CRZ ALT',f.crz?'FL'+pad(f.crz):'□□□□□','c-c'],['COST INDEX','30'],['',''],['',''],['',''],['','N1 LIMIT>']],
   k:{L3:v=>{ const n=+v; if(n<10000||n>19000) return bad(); f.zfw=n; fmsSpeeds(); f.v1s=f.vrs=f.v2s=false; },L4:v=>{f.res=+v||f.res;},R1:v=>{ let n=+String(v).replace('FL',''); if(n>450) n=n/100; if(!n||n>370) return bad(); f.crz=Math.round(n); },L6:()=>go('INDEX'),R6:()=>go('N1')}}; },
 N1:()=>{ const t=n1Tab(), s=S.fms.n1Sel, m=k=>(s==k?'<SEL> ':'')+(t[k]==null?'--.-':t[k].toFixed(1));
   return {title:'N1 LIMIT',L:[['SEL TEMP',S.fms.tflex?S.fms.tflex+'°C':'--°C','c-c'],['OAT','15°C'],['',''],['',''],['',''],['','<TAKEOFF']],
   R:[['TO',m('TO')],['FLX',m('FLX')],['CLB',m('CLB')],['MCT',m('MCT')],['CRZ',m('CRZ')],['GA',m('GA')]],
   k:{L1:v=>{ const n=+v; if(!(n>15&&n<=60)) return bad(); S.fms.tflex=n; },L6:()=>go('TAKEOFF'),
      R1:()=>S.fms.n1Sel='TO',R2:()=>{ if(!S.fms.tflex) return msg('ENTRER SEL TEMP'); S.fms.n1Sel='FLX'; },R3:()=>S.fms.n1Sel='CLB',R4:()=>S.fms.n1Sel='MCT',R5:()=>S.fms.n1Sel='CRZ',R6:()=>S.fms.n1Sel='GA'}}; },
 TAKEOFF:()=>{ const f=S.fms, w=tow(), sv=(v,s)=>v?(s?String(v):'  '+v+' SEL>'):'---', ok=f.v1s&&f.vrs&&f.v2s&&f.trim!=null&&f.eoacc;
   return {title:'TAKEOFF 1/2  30R',L:[['FLAPS','2'],['RWY COND','DRY'],['ANTI ICE','NO'],['EO ACC',f.eoacc?String(f.eoacc):'□□□□','c-c'],['TRIM',f.trim!=null?'+'+f.trim.toFixed(1):'---'],['','<INDEX']],
   R:[['V1',sv(f.v1,f.v1s),f.v1s?'c-g':'c-c'],['VR',sv(f.vr,f.vrs),f.vrs?'c-g':'c-c'],['V2',sv(f.v2,f.v2s),f.v2s?'c-g':'c-c'],['MAC TOW',f.mac!=null?f.mac+'%':'□□.□','c-c'],['TOW',w?String(Math.round(w)):'-----'],['',ok?'PRE FLT COMPLETE':'PRE FLT INCOMPLETE',ok?'c-g':'c-a']],
   k:{L4:v=>{ const n=+v; if(!(n>=400&&n<=5000)) return bad(); f.eoacc=n; },L6:()=>go('INDEX'),
      R4:v=>{ const n=+v; if(!(n>=16&&n<=34)) return bad(); f.mac=n; f.trim=trimFromMac(n); },
      R1:()=>sel('v1'),R2:()=>sel('vr'),R3:()=>sel('v2')}}; },
 RTE:()=>{ const f=S.fms; return {title:(f.act?'ACT ':'')+'RTE 1/2',L:[['ORIGIN',f.orig],['RUNWAY','30R'],['CO ROUTE','MPLSXB1'],['',''],['',''],['','<RTE 2']],
   R:[['DEST',f.dest||'□□□□','c-c'],['FLT NO',f.flt||'□□□□□□□□','c-c'],['',''],['',''],['',''],['',f.act?'PERF INIT>':'ACTIVATE>']],
   k:{R1:v=>{ if(!/^[A-Z]{4}$/.test(v)) return bad(); f.dest=v; },R2:v=>{ if(!/^[A-Z0-9]{2,8}$/.test(v)) return bad(); f.flt=v; },
      R6:()=>{ if(f.act) return go('PERF'); if(!f.dest) return msg('ENTRER DEST'); f.pend=true; msg('EXEC POUR ACTIVER'); }}}; },
 LEGS:()=>{ const L=[],R=[]; for(let i=0;i<5;i++){ const w=ROUTE[S.fms.wi+i]; L.push(w?[String(w.crs).padStart(3,'0')+'°  '+w.d.toFixed(1)+'NM',w.n,i==0?'':'c-g']:['','']); R.push(w?['','250/ '+(i<2?'---':'FL070')]:['','']); }
   L.push(['','<RTE 2 LEGS']); R.push(['','RTE DATA>']); return {title:(S.fms.act?'ACT ':'')+'RTE LEGS 1/1',L,R,k:{}}; },
 PROG:()=>{ const g=navGuide(), w=g&&g.w; return {title:'PROGRESS 1/3',L:[['LAST',ROUTE[Math.max(0,S.fms.wi-1)].n],['TO',w?w.n:'-----'],['NEXT',ROUTE[S.fms.wi+1]?ROUTE[S.fms.wi+1].n:'-----'],['DEST',S.fms.dest||'----'],['FUEL QTY',String(Math.round(S.fuel[0]+S.fuel[1]))],['','']],
   R:[['',''],['DTG',g?g.d.toFixed(1):'--'],['',''],['',''],['FUEL USED',String(Math.round(E[0].used+E[1].used+S.fuelUsedApu))],['','']],k:{}}; },
 CLB:()=>({title:'ACT ECON CLB',L:[['CRZ ALT',S.fms.crz?'FL'+pad(S.fms.crz):'-----'],['TGT SPD','250/.74'],['SPD REST','250/FL100'],['',''],['',''],['','<ECON']],R:[['',''],['N1 CLB','89.7'],['',''],['',''],['',''],['','']],k:{}}),
 DEP:()=>({title:'DEPARTURES LFMT',L:[['SIDS','NG6R','c-g'],['',''],['',''],['',''],['',''],['','<INDEX']],R:[['RUNWAYS','30R <ACT>','c-g'],['',''],['',''],['',''],['',''],['','']],k:{L6:()=>go('INDEX')}}),
 NA:()=>({title:S.fms.naT||'',L:[['',''],['','PAGE NON SIMULÉE'],['',''],['',''],['',''],['','<INDEX']],R:[['',''],['',''],['',''],['',''],['',''],['','']],k:{L6:()=>go('INDEX')}})
};
function sel(k){ const f=S.fms; if(!f[k]) return msg('ENTRER ZFW (PERF)'); f[k+'s']=true; S.spd[k]=f[k]; }
function go(p){ S.fms.page=p; }
function msg(t){ S.fms.msg=t; }
function bad(){ S.fms.msg='INVALID ENTRY'; return 'bad'; }
function mcduKeyPress(k){
  const f=S.fms; f.msg='';
  const pages={'INIT REF':'INDEX','RTE':'RTE','CLB':'CLB','LEGS':'LEGS','PROG':'PROG','N1 LIMIT':'N1','DEP ARR':'DEP'};
  if(pages[k]){ go(pages[k]); return; }
  if(['CRZ','DES','MENU','HOLD','FIX','PREV PAGE','NEXT PAGE'].includes(k)){ f.naT=k; go('NA'); return; }
  if(k=='EXEC'){ if(f.pend){ f.act=true; f.pend=false; f.wi=1; msg('ROUTE ACTIVÉE'); } return; }
  if(k=='CLR'){ f.sp=f.sp.slice(0,-1); return; }
  if(k=='DEL'){ f.sp='DELETE'; return; }
  if(k=='SP'){ f.sp+=' '; return; }
  if(f.sp=='DELETE') f.sp='';
  if(f.sp.length<22) f.sp+=k;
}
function mcduLsk(l){ const pg=MP[S.fms.page](), fn=pg.k[l]; if(!fn) return; const v=S.fms.sp.trim(); const r=fn(v); if(r!=='bad' && v && fn.length) S.fms.sp=''; }
function mcduClick(e){ audioInit(); const k=e.target.closest('[data-k]'), l=e.target.closest('[data-l]'); if(explore) showGuide('MCDU'); if(k) mcduKeyPress(k.dataset.k); if(l) mcduLsk(l.dataset.l); renderMCDU(); }
function mcduKey(e){
  if(e.key=='Escape'){ S.mcduFocus=false; $('#mcduBox').style.outline=''; return; }
  e.preventDefault();
  if(e.key=='Backspace') mcduKeyPress('CLR'); else if(e.key=='Enter') mcduKeyPress('EXEC');
  else if(/^[a-zA-Z0-9.\/+\-]$/.test(e.key)) mcduKeyPress(e.key.toUpperCase());
  else if(e.key==' ') mcduKeyPress('SP');
  renderMCDU();
}
function renderMCDU(){
  const scr=$('#mcduScr'); if(!P.dc){ scr.innerHTML=''; return; }
  const pg=MP[S.fms.page](), W=24, out=[];
  const line=(l,r,lc,rc)=>{ l=l||''; r=r||''; const sp=Math.max(1,W-l.length-r.length); return `<span class="${lc||''}">${esc(l)}</span>${' '.repeat(sp)}<span class="${rc||''}">${esc(r)}</span>`; };
  out.push(' '.repeat(Math.max(0,Math.floor((W-pg.title.length)/2)))+esc(pg.title));
  for(let i=0;i<6;i++){ const L=pg.L[i]||['',''], R=pg.R[i]||['',''];
    out.push(`<span class="c-s">${line(L[0],R[0])}</span>`); out.push(line(L[1],R[1],L[2],R[2])); }
  out.push(`<span class="${S.fms.msg?'c-a':''}">${esc(S.fms.msg||S.fms.sp||'')}</span>`);
  scr.innerHTML=out.join('\n');
  $$('#mcduBox [data-k="EXEC"]').forEach(b=>b.style.background=S.fms.pend?'#2f6e3d':'');
}

// ===== ECL =====
function eclKey(k){
  audioInit(); const c=S.ecl; if(!P.dc) return;
  if(c.mode=='off'){ if(k=='CL'){ c.mode='menu'; } return; }
  if(c.mode=='menu'){
    if(k=='UP') c.sel=Math.max(0,c.sel-1); if(k=='DN') c.sel=Math.min(CL.length-1,c.sel+1);
    if(k=='ESC'||k=='CL') c.mode= k=='ESC'?'off':'menu';
    if(k=='VALID'){ c.list=CL[c.sel]; c.mode='list'; c.idx=0; c.st=c.list.it.map(()=>''); c.warn=''; }
    return;
  }
  const L=c.list, n=L.it.length;
  if(k=='ESC'){ c.mode='menu'; return; }
  if(k=='CL'){ c.mode='menu'; return; }
  if(c.idx>=n){ if(k=='VALID'){ c.mode='menu'; c.sel=Math.min(CL.length-1,CL.indexOf(L)+1); } return; }
  if(k=='UP') c.idx=Math.max(0,c.idx-1);
  if(k=='DN') c.idx=Math.min(n-1,c.idx+1);
  if(k=='SKIP'){ c.st[c.idx]='skip'; c.idx++; }
  if(k=='VALID'){ const it=L.it[c.idx];
    if(it[2] && !it[2]()){ c.st[c.idx]='bad'; c.warn=it[0]; toast(it[0]+' : configuration avion non conforme ('+it[1]+')'); return; }
    c.st[c.idx]='ok'; c.idx++; while(c.idx<n && c.st[c.idx]=='ok') c.idx++; }
  if(c.idx>=n && c.st.every(s=>s=='ok')) c.done[L.id]=1;
}

// ===== Démarrage =====
preset('cold'); renderSide(); requestAnimationFrame(tick);
