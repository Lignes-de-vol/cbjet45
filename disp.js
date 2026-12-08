// ===== Écrans : PFD, ND, EICAS =====
const CG='#3dff7a', CC='#36d7ff', CA='#ffb000', CR='#ff3b3b', CW='#ffffff', CM='#ff5cf0', FONT='"B612 Mono",monospace';
const pfd=$('#pfd').getContext('2d'), nd=$('#nd').getContext('2d');
function T(c,x,y,s,col=CW,sz=16,al='center',bl='middle'){ c.fillStyle=col; c.font=`${sz}px ${FONT}`; c.textAlign=al; c.textBaseline=bl; c.fillText(s,x,y); }
function Ln(c,x1,y1,x2,y2,col=CW,w=2){ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }

function draw(slow){
  drawPFD(); drawND(); if(window.updateZoom) updateZoom(slow); if(window.eclZoomTick) eclZoomTick();
  if(slow){ drawEICAS(); refreshPanels(); renderMCDU(); lessonTick(); cabTick();
    const d=new Date(S.utc0+S.simT*1000); $('#clock').textContent='UTC '+d.toISOString().slice(11,19);
    if(S.crash && !S.crashShown){ S.crashShown=true; toast('Fin de vol : '+S.crash+' — rechargez une situation (Instructeur)'); }
    if(!S.crash) S.crashShown=false; }
}
function utcStr(){ return new Date(S.utc0+S.simT*1000).toISOString().slice(11,19); }

// ---------- PFD ----------
function drawPFD(){
  const c=pfd, a=S.ac, f=S.fcp; c.fillStyle='#000'; c.fillRect(0,0,520,520); if(!P.dc) return;
  const cx=250, cy=235, ppd=6.5;
  // horizon
  c.save(); c.beginPath(); c.rect(95,70,310,320); c.clip();
  c.translate(cx,cy); c.rotate(-a.bank*D2R); c.translate(0,a.pitch*ppd);
  c.fillStyle='#2c7fd6'; c.fillRect(-500,-900,1000,900); c.fillStyle='#7a4d23'; c.fillRect(-500,0,1000,900);
  Ln(c,-500,0,500,0,CW,2);
  for(let p=-30;p<=30;p+=2.5){ if(!p) continue; const y=-p*ppd, w=p%10==0?70:p%5==0?40:18; Ln(c,-w/2,y,w/2,y,CW,1.5); if(p%10==0){ T(c,-w/2-16,y,String(Math.abs(p)),CW,14); T(c,w/2+16,y,String(Math.abs(p)),CW,14);} }
  c.restore();
  // échelle d'inclinaison
  c.save(); c.translate(cx,cy); c.strokeStyle=CW; c.lineWidth=2;
  c.beginPath(); c.arc(0,0,140,(-90-45)*D2R,(-90+45)*D2R); c.stroke();
  for(const b of [-45,-30,-20,-10,0,10,20,30,45]){ const r=b*D2R-Math.PI/2, l=Math.abs(b)%30==0?14:8; Ln(c,140*Math.cos(r),140*Math.sin(r),(140+l)*Math.cos(r),(140+l)*Math.sin(r),CW,2); }
  c.rotate(-a.bank*D2R); c.fillStyle=Math.abs(a.bank)>35?CA:'#ffe600'; c.beginPath(); c.moveTo(0,-138); c.lineTo(-9,-124); c.lineTo(9,-124); c.fill(); c.restore();
  // FD
  const fdv = S.fd && S.fd.on && (f.cpl=='L'?f.fd1:f.fd2||f.fd1);
  if(fdv){ const dx=clamp((S.fd.bank-a.bank)*3,-90,90), dy=clamp((S.fd.pitch-a.pitch)*ppd,-90,90);
    Ln(c,cx+dx,cy-80,cx+dx,cy+80,CG,3); Ln(c,cx-80,cy-dy,cx+80,cy-dy,CG,3); }
  // maquette
  c.fillStyle='#000'; c.strokeStyle='#ffe600'; c.lineWidth=4;
  c.beginPath(); c.moveTo(cx-100,cy); c.lineTo(cx-45,cy); c.lineTo(cx-45,cy+14); c.stroke();
  c.beginPath(); c.moveTo(cx+100,cy); c.lineTo(cx+45,cy); c.lineTo(cx+45,cy+14); c.stroke(); c.fillStyle='#ffe600'; c.fillRect(cx-4,cy-4,8,8);
  // ruban vitesse
  const sx=12, sw2=72, spx=4.2, ias=Math.max(30,a.ias);
  c.save(); c.beginPath(); c.rect(sx,70,sw2,320); c.clip(); c.fillStyle='#2b3138'; c.fillRect(sx,70,sw2,320);
  const yS=v=>cy-(v-ias)*spx;
  for(let v=Math.floor((ias-50)/10)*10; v<ias+50; v+=10){ if(v<30) continue; Ln(c,sx+sw2-12,yS(v),sx+sw2,yS(v),CW,2); if(v%20==0) T(c,sx+sw2-16,yS(v),String(v),CW,15,'right'); }
  if(!a.gnd){ c.fillStyle=CA; c.fillRect(sx+sw2-6,yS(a.vls),6,yS(30)-yS(a.vls)); c.fillStyle=CR; c.fillRect(sx+sw2-6,yS(a.vls/1.23*1.03),6,yS(30)-yS(a.vls/1.23*1.03)); }
  c.fillStyle=CR; for(let y=yS(a.vmax);y>60;y-=10) c.fillRect(sx+sw2-6,y-8,6,6);
  const bug=(v,s,col)=>{ if(!v) return; const y=yS(v); Ln(c,sx+sw2-14,y,sx+sw2,y,col,3); T(c,sx+sw2+10,y,s,col,15); };
  if(a.gnd){ bug(S.spd.v1,'1',CC); if(S.spd.vr){ c.strokeStyle=CC; c.lineWidth=2; c.beginPath(); c.arc(sx+sw2+6,yS(S.spd.vr),5,0,7); c.stroke(); } bug(S.spd.v2,'2',CC); }
  else if(S.spd.v2 && a.alt<3000) bug(S.spd.v2,'',CC);
  if(!a.gnd && S.spd.v2 && sw('flaps')!='0'){ if(sw('flaps')!='1') bug(S.spd.v2+15,'F',CW); bug(S.spd.v2+35,'S',CW); }
  if(sw('flaps')=='0' && !a.gnd){ c.strokeStyle=CG; c.lineWidth=2; c.beginPath(); c.arc(sx+sw2-4,yS(a.vls*1.25),5,0,7); c.stroke(); }
  if(['IAS','CLB','DES'].includes(f.vert)){ const y=clamp(yS(f.spd),72,388); c.fillStyle=CC; c.beginPath(); c.moveTo(sx+sw2,y); c.lineTo(sx+sw2+12,y-8); c.lineTo(sx+sw2+12,y+8); c.fill(); }
  c.restore();
  if(Math.abs(a.iasRate)>.2){ const ty=cy-a.iasRate*10*spx; Ln(c,sx+sw2+4,cy,sx+sw2+4,ty,CG,3); }
  c.fillStyle='#000'; c.strokeStyle='#ffe600'; c.lineWidth=2; c.fillRect(sx,cy-16,sw2-4,32); c.strokeRect(sx,cy-16,sw2-4,32);
  T(c,sx+sw2-10,cy,a.ias<30?'---':String(Math.round(a.ias)),CW,22,'right');
  if(a.alt>20000) T(c,sx+sw2/2,404,'M'+a.mach.toFixed(2).slice(1),CG,15);
  // ruban altitude
  const ax=412, aw=78, apx=.25, yA=h=>cy-(h-a.alt)*apx;
  c.save(); c.beginPath(); c.rect(ax,70,aw,320); c.clip(); c.fillStyle='#2b3138'; c.fillRect(ax,70,aw,320);
  for(let h=Math.floor((a.alt-700)/100)*100; h<a.alt+700; h+=100){ Ln(c,ax,yA(h),ax+(h%500==0?14:8),yA(h),CW,2); if(h%500==0) T(c,ax+18,yA(h),String(h),CW,14,'left'); }
  const ge=RWY.elev; if(yA(ge)<390){ c.fillStyle='#7a4d23'; c.fillRect(ax,yA(ge),aw,400); }
  if(S.dcp.minOn){ const m=S.dcp.dh?RWY.elev+S.dcp.dh:S.dcp.mda; Ln(c,ax,yA(m),ax+aw,yA(m),CA,2); }
  c.restore();
  T(c,ax+aw/2,58,String(f.alt),CC,18);
  c.fillStyle='#000'; c.strokeStyle='#ffe600'; c.fillRect(ax,cy-16,aw,32); c.strokeRect(ax,cy-16,aw,32); T(c,ax+aw-6,cy,String(Math.round(a.alt)),CW,20,'right');
  T(c,ax+aw/2,404,S.dcp.std?'STD':String(S.dcp.qnh),CC,16);
  // vario
  const vx=496; c.fillStyle='#22272c'; c.fillRect(vx,120,22,230);
  const vsy=v=>cy-Math.sign(v)*Math.min(110,Math.sqrt(Math.abs(v))*2.2);
  for(const v of [-6000,-2000,-1000,0,1000,2000,6000]) Ln(c,vx,vsy(v),vx+6,vsy(v),CW,1.5);
  Ln(c,vx+22,cy,vx+2,vsy(a.vs),CG,3);
  if(Math.abs(a.vs)>200) T(c,vx+11,a.vs>0?110:362,String(Math.round(a.vs/100)),CG,13);
  // cap
  const hy=452, hpx=4;
  c.save(); c.beginPath(); c.rect(95,430,310,46); c.clip(); c.fillStyle='#2b3138'; c.fillRect(95,430,310,46);
  for(let d=Math.floor(a.hdg/5)*5-40; d<a.hdg+40; d+=5){ const x=cx+angDiff(wrap360(d),a.hdg)*hpx; Ln(c,x,430,x,d%10==0?442:436,CW,2); if(d%10==0) T(c,x,456,pad(wrap360(d)/10,2),CW,14); }
  const hb=cx+clamp(angDiff(f.hdg,a.hdg),-38,38)*hpx; c.fillStyle=CC; c.beginPath(); c.moveTo(hb,430); c.lineTo(hb-7,440); c.lineTo(hb+7,440); c.fill();
  c.restore(); Ln(c,cx,424,cx,440,'#ffe600',3); T(c,cx,492,'HDG '+pad(a.hdg),CW,14);
  // FMA
  c.strokeStyle='#555'; c.lineWidth=1; c.strokeRect(10,4,500,48); Ln(c,170,4,170,52,'#555',1); Ln(c,330,4,330,52,'#555',1);
  const lt = f.lat=='TOGA'?(S.togaGA?'GA':'TO'):f.lat, vt=f.vert=='TOGA'?(S.togaGA?'GA':'TO'):f.vert;
  T(c,90,20,lt||'',CG,18); T(c,90,42,f.latArm||'',CC,15);
  T(c,250,20,vt||'',CG,18); T(c,250,42,[f.vertArm,f.vertArm2].filter(Boolean).join(' '),CC,15);
  if(S.fms.eoacc && a.alt<S.fms.eoacc+500) T(c,250,64,'ACC '+S.fms.eoacc,CC,14);
  if(f.ap) T(c,380,20,'AP',CG,18); else if(S.apDiscT>0 && blink()) T(c,380,20,'AP',CA,18);
  if(f.fd1||f.fd2){ const s=(f.fd1?'1':'')+'FD'+(f.fd2?'2':''); T(c,455,20,(f.cpl=='L'?'←':'')+s+(f.cpl=='R'?'→':''),CW,17); }
  if(f.vert=='IAS'||f.vert=='CLB'||f.vert=='DES') T(c,455,42,String(f.spd),CC,15); else if(f.vert=='VS') T(c,455,42,(f.vs>0?'+':'')+f.vs,CC,15);
  if(S.dcp.minOn) T(c,110,410,(sw('selMode')=='MDA'?'MDA '+S.dcp.mda:'DH '+S.dcp.dh),CA,14,'left');
  const ra=a.alt-RWY.elev; if(!a.gnd && ra<2500) T(c,cx,370,String(Math.round(ra)),CG,18);
  if(S.ac.stall&&!a.gnd) T(c,cx,110,'STALL',CR,24);
  if(S.crash) T(c,cx,cy,S.crash.toUpperCase().slice(0,26),CR,15);
}

// ---------- ND ----------
function drawND(){
  const c=nd, a=S.ac, d=S.dcp, mode=d.nd; c.fillStyle='#000'; c.fillRect(0,0,520,520); if(!P.dc) return;
  const names=['VOR MAP','ROSE HSI','FMS MAP','FMS PLAN'];
  T(c,12,16,sw('rdMode')=='OFF'?'RADAR OFF':'WX  G'+(S.gain>=0?'+':'')+S.gain+'  T'+(S.tilt>=0?'+':'')+S.tilt.toFixed(1)+(pb('gcs')?'  GCS ON':''),CG,13,'left');
  T(c,12,34,'UTC '+utcStr()+'  TAS '+Math.round(a.tas||0)+'  GS '+Math.round(a.gs||0),CW,13,'left');
  T(c,508,16,names[mode],CG,13,'right');
  const fjr=(window.VOR1&&VOR1.p)||{x:0,y:0}, vorN=(window.VOR1&&VOR1.n)||'FJR', ng=(window.NDB&&NDB.F.NG)?NDB.F.NG.p:{x:0,y:0};
  const dist=p=>Math.hypot(p.x-a.x,p.y-a.y), brg=p=>wrap360(Math.atan2(p.x-a.x,p.y-a.y)/D2R);
  let ox=260, oy=mode==1?270:410, R=mode==1?175:330, up=a.hdg, plan=mode==3;
  let ctr = plan ? ((ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi]&&!ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi].disc&&ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi])||ROUTE.find(l=>!l.disc)||{p:{x:a.x,y:a.y}}).p : {x:a.x,y:a.y};
  if(plan){ ox=260; oy=270; R=200; up=0; }
  const sc=R/d.range;
  const P2=p=>{ const dx=p.x-ctr.x, dy=p.y-ctr.y, r=up*D2R; return [ox+(dx*Math.cos(r)-dy*Math.sin(r))*sc, oy-(dx*Math.sin(r)+dy*Math.cos(r))*sc]; };
  c.save(); c.beginPath(); c.rect(0,44,520,410); c.clip();
  // rose / arc
  c.strokeStyle=CW; c.lineWidth=2;
  if(mode==1||plan){ c.beginPath(); c.arc(ox,oy,R,0,7); c.stroke(); }
  else { c.beginPath(); c.arc(ox,oy,R,(-90-50)*D2R,(-90+50)*D2R); c.stroke(); c.setLineDash([4,6]); c.beginPath(); c.arc(ox,oy,R/2,(-90-50)*D2R,(-90+50)*D2R); c.stroke(); c.setLineDash([]); }
  for(let g=0; g<360; g+=5){ const ang=(g-up-90)*D2R; if(!plan && mode!=1 && Math.abs(angDiff(g,up))>50) continue; const l=g%10==0?12:6;
    Ln(c,ox+R*Math.cos(ang),oy+R*Math.sin(ang),ox+(R-l)*Math.cos(ang),oy+(R-l)*Math.sin(ang),CW,1.5);
    if(g%30==0){ const s=g==0?'N':g==90?'E':g==180?'S':g==270?'W':String(g/10); T(c,ox+(R-26)*Math.cos(ang),oy+(R-26)*Math.sin(ang),s,CW,15); } }
  T(c,ox+R*.5*Math.cos(-140*D2R)-6,oy+R*.5*Math.sin(-140*D2R),String(d.range/2),CC,12);
  // piste et stations
  const t1=P2(RWY.thr), t2=P2(DER); Ln(c,t1[0],t1[1],t2[0],t2[1],CW,4);
  const f1=P2(fjr); c.strokeStyle=CC; c.lineWidth=2; c.beginPath(); c.moveTo(f1[0],f1[1]-8); for(let i=1;i<=6;i++){ const g=i*60*D2R; c.lineTo(f1[0]+8*Math.sin(g),f1[1]-8*Math.cos(g)); } c.stroke(); T(c,f1[0]+12,f1[1]-10,vorN,CC,12,'left');
  const n1=P2(ng); c.strokeStyle=CC; c.beginPath(); c.arc(n1[0],n1[1],6,0,7); c.stroke(); T(c,n1[0]+10,n1[1]-10,'NG',CC,12,'left');
  // base de données (ND MENU)
  if(mode>=2 && window.NDB){ const o=S.fms.nd||{};
    for(const w of Object.values(NDB.F)){ if(w.n=='FJR'||w.n=='NG'||w.n=='PPOS') continue; const show=(w.t=='VOR'&&o.vor)||(w.t=='NDB'&&o.ndb)||(w.t=='ARPT'&&o.arpt)||(w.t=='WPT'&&o.wpt&&!(ROUTE.some(l=>l.n==w.n))); if(!show) continue;
      if(Math.hypot(w.p.x-ctr.x,w.p.y-ctr.y)>d.range*1.3) continue; const q=P2(w.p); c.strokeStyle=w.t=='WPT'?'#9aa':CC; c.lineWidth=1.5;
      if(w.t=='ARPT'){ c.beginPath(); c.arc(q[0],q[1],7,0,7); c.stroke(); } else if(w.t=='NDB'){ c.beginPath(); c.arc(q[0],q[1],5,0,7); c.stroke(); } else if(w.t=='VOR'){ c.beginPath(); for(let i=0;i<=6;i++){ const g=i*60*D2R; c[i?'lineTo':'moveTo'](q[0]+7*Math.sin(g),q[1]-7*Math.cos(g)); } c.stroke(); } else { c.beginPath(); c.moveTo(q[0],q[1]-5); c.lineTo(q[0]+5,q[1]+4); c.lineTo(q[0]-5,q[1]+4); c.closePath(); c.stroke(); }
      T(c,q[0]+9,q[1]-8,w.n,w.t=='WPT'?'#9aa':CC,11,'left'); } }
  // route FMS : active (verte, magenta jusqu'au point actif), modifiée (blanc pointillé)
  const drawRte=(R,col,dash,lab)=>{ c.strokeStyle=col; c.lineWidth=2; c.setLineDash(dash); c.beginPath(); let pen=false; R.forEach(w=>{ if(w.disc){ pen=false; return; } const p=P2(w.p); pen?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]); pen=true; }); c.stroke(); c.setLineDash([]);
    if(!lab) return; R.forEach((w,i)=>{ if(w.disc||w.dir) return; const p=P2(w.p), cc=i==S.fms.wi&&S.fms.act?CM:col; c.strokeStyle=cc; c.lineWidth=2; c.beginPath(); c.moveTo(p[0],p[1]-6); c.lineTo(p[0]+6,p[1]); c.lineTo(p[0],p[1]+6); c.lineTo(p[0]-6,p[1]); c.closePath(); c.stroke(); T(c,p[0]+9,p[1]+12,w.n,cc,12,'left');
      if(S.fms.nd&&S.fms.nd.cstr&&(w.alt||w.spd)) T(c,p[0]+9,p[1]+26,[w.spd,w.alt].filter(Boolean).join('/'),CM,11,'left'); }); };
  if(mode>=2 && S.fms.act && ROUTE.length){ const nav=S.fcp.lat=='NAV'&&S.dcp.navSrc=='FMS';
    drawRte(ROUTE,CG,nav?[]:[8,6],!S.fms.rm);
    const g=navGuide(); if(g&&!S.fms.hp){ const p0=P2({x:a.x,y:a.y}), p1=P2(g.w.p); Ln(c,p0[0],p0[1],p1[0],p1[1],CM,2); }
    const pr=window.profile&&profile(); if(pr){ for(const [k,lb] of [['tc','T/C'],['td','T/D']]){ const p=alongPos(pr[k]); if(p){ const q=P2(p); c.strokeStyle=CG; c.lineWidth=2; c.beginPath(); c.arc(q[0],q[1],6,0,7); c.stroke(); T(c,q[0]+10,q[1]+4,lb,CG,12,'left'); } } } }
  if(mode>=2 && S.fms.rm) drawRte(legGeo(S.fms.rm.legs),CW,[6,5],true);
  // attente (hippodrome) et FIX
  const H=S.fms.holdM||S.fms.hold; if(mode>=2 && H && window.fix){ const F=fix(H.fix)||ROUTE.find(l=>l.n==H.fix); if(F){ const Fp=F.p, cc=H.crs, sg=H.dir=='L'?-1:1, Ld=H.dist||H.t*210/60, A=off(Fp,cc+90*sg,3), B=off(A,cc+180,Ld), C2=off(Fp,cc+180,Ld);
    c.strokeStyle=S.fms.holdM?CW:CM; c.lineWidth=2; c.setLineDash(S.fms.holdM?[6,5]:[]); c.beginPath(); for(const [i,p] of [Fp,A,B,C2,Fp].entries()){ const q=P2(p); i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]); } c.stroke(); c.setLineDash([]); } }
  if(mode>=2 && S.fms.fix && window.fix){ const w=fix(S.fms.fix.n); if(w){ const q=P2(w.p); c.strokeStyle=CG; c.lineWidth=1.5; c.setLineDash([5,5]);
    if(S.fms.fix.dis){ c.beginPath(); c.arc(q[0],q[1],S.fms.fix.dis*sc,0,7); c.stroke(); }
    if(S.fms.fix.rad!=null){ const e=P2(off(w.p,S.fms.fix.rad,d.range*1.5)); Ln(c,q[0],q[1],e[0],e[1],CG,1.5); }
    c.setLineDash([]); c.beginPath(); c.arc(q[0],q[1],8,0,7); c.stroke(); T(c,q[0]+10,q[1]-10,w.n,CG,12,'left'); } }
  // cap sélectionné / course
  if(!plan){ const hb=(S.fcp.hdg-up-90)*D2R; c.fillStyle=CC; c.beginPath(); c.arc(ox+R*Math.cos(hb),oy+R*Math.sin(hb),6,0,7); c.fill(); }
  if(mode==1){ const cr=(S.fcp.crs1-up-90)*D2R, rad=wrap360(brg(fjr)+180), dev=clamp(angDiff(rad,S.fcp.crs1)/2.5,-2.5,2.5)*24;
    c.save(); c.translate(ox,oy); c.rotate(cr+Math.PI/2); Ln(c,0,-R+20,0,-60,CM,3); Ln(c,0,60,0,R-20,CM,3); c.fillStyle=CM; c.beginPath(); c.moveTo(0,-R+8); c.lineTo(-8,-R+24); c.lineTo(8,-R+24); c.fill();
    for(const k of [-2,-1,1,2]){ c.strokeStyle=CW; c.beginPath(); c.arc(k*24,0,4,0,7); c.stroke(); } Ln(c,-dev,-55,-dev,55,CM,3); c.restore();
    if(sw('brg1')=='VOR 1'){ const b=(brg(fjr)-up-90)*D2R; Ln(c,ox-(R-30)*Math.cos(b),oy-(R-30)*Math.sin(b),ox+(R-30)*Math.cos(b),oy+(R-30)*Math.sin(b),CG,2); }
    if(sw('brg2')=='ADF 2'){ const b=(brg(ng)-up-90)*D2R; c.setLineDash([10,5]); Ln(c,ox-(R-40)*Math.cos(b),oy-(R-40)*Math.sin(b),ox+(R-40)*Math.cos(b),oy+(R-40)*Math.sin(b),CC,2); c.setLineDash([]); }
  }
  // avion
  const ap = plan?P2({x:a.x,y:a.y}):[ox,oy];
  c.save(); c.translate(ap[0],ap[1]); if(plan) c.rotate(a.hdg*D2R); c.strokeStyle='#ffe600'; c.lineWidth=3;
  Ln(c,0,-14,0,22,'#ffe600',3); Ln(c,-16,0,16,0,'#ffe600',3); Ln(c,-7,18,7,18,'#ffe600',3); c.restore();
  c.restore();
  if(!plan) { Ln(c,ox,oy-R-12,ox,oy-R+4,'#ffe600',3); T(c,ox,58,'HDG '+pad(a.hdg),CW,14); }
  // blocs d'information
  if(mode==0||mode==1){ const r=wrap360(brg(fjr)+180);
    T(c,12,62,'VOR1',CG,13,'left'); T(c,12,80,vorN+' '+pad(r),CW,13,'left'); T(c,12,98,dist(fjr).toFixed(1)+' NM',CW,13,'left');
    T(c,508,62,'VOR2',CG,13,'right'); T(c,508,80,vorN+' '+pad(r),CW,13,'right'); T(c,508,98,dist(fjr).toFixed(1)+' NM',CW,13,'right'); }
  if(mode>=2){ const g=navGuide(); if(g){ T(c,508,62,g.w.n+'  '+pad(g.trk),CW,13,'right'); T(c,508,80,g.d.toFixed(1)+' NM',CW,13,'right'); }
    T(c,508,430,'RNP 1.00  ANP 0.05',CG,12,'right'); }
  if(d.tcas) T(c,12,400,'TCAS · pas de trafic',CC,12,'left'); if(d.terr) T(c,12,418,'TERR',CA,12,'left');
  if(S.chrono.shown){ const t=Math.floor(S.chrono.t); T(c,12,436,Math.floor(t/60)+"'"+pad(t%60,2)+'"',CW,14,'left'); }
  // fréquences
  const r=S.rtu; c.fillStyle='#000'; c.fillRect(0,456,520,64);
  T(c,10,470,r.com[0],CG,12,'left'); T(c,80,470,'COM1',CW,11,'left'); T(c,125,470,r.com[1],CC,12,'left');
  T(c,10,488,r.nav[0],CG,12,'left'); T(c,80,488,'NAV1',CW,11,'left'); T(c,125,488,r.nav[1],CC,12,'left');
  T(c,10,506,r.adf[0],CG,12,'left'); T(c,80,506,'ADF1',CW,11,'left'); T(c,125,506,r.adf[1],CC,12,'left');
  T(c,300,470,'125.505',CG,12,'left'); T(c,370,470,'COM2',CW,11,'left'); T(c,415,470,'131.425',CC,12,'left');
  T(c,300,488,'114.45',CG,12,'left'); T(c,370,488,'NAV2',CW,11,'left'); T(c,415,488,'115.80',CC,12,'left');
  T(c,300,506,'354.0',CG,12,'left'); T(c,370,506,'ADF2',CW,11,'left'); T(c,415,506,'412.0',CC,12,'left');
}

// ---------- EICAS (SVG) ----------
const sv=(x,y,s,col=CW,sz=15,an='start',w=400)=>`<text x="${x}" y="${y}" fill="${col}" font-size="${sz}" font-weight="${w}" text-anchor="${an}">${esc(s)}</text>`;
const sr=(x,y,w,h,col='#888',f='none',sw2=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${col}" fill="${f}" stroke-width="${sw2}"/>`;
const sl=(x1,y1,x2,y2,col='#888',w=1.5,da='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${da?`stroke-dasharray="${da}"`:''}/>`;
function arcP(cx,cy,r,a0,a1){ const p=a=>[cx+r*Math.cos(a*D2R),cy-r*Math.sin(a*D2R)]; const [x0,y0]=p(a0),[x1,y1]=p(a1); return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a0-a1)>180?1:0} 1 ${x1} ${y1}`; }
function dial(cx,cy,r,val,max,label,dig,bug,tla,band){
  const ang=v=>215-clamp(v,0,max)/max*250; let s=`<path d="${arcP(cx,cy,r,215,-35)}" stroke="${CW}" fill="none" stroke-width="2"/>`;
  if(band) s+=`<path d="${arcP(cx,cy,r-3,ang(band[0]),ang(band[1]))}" stroke="#ffe600" fill="none" stroke-width="6"/>`;
  for(let v=0;v<=max;v+=max/10){ const a=ang(v)*D2R; s+=sl(cx+r*Math.cos(a),cy-r*Math.sin(a),cx+(r-7)*Math.cos(a),cy-(r-7)*Math.sin(a),CW,1.5); }
  const a=ang(val)*D2R; s+=sl(cx,cy,cx+(r-4)*Math.cos(a),cy-(r-4)*Math.sin(a),CW,3);
  if(bug){ const b=ang(bug)*D2R; s+=sl(cx+(r+2)*Math.cos(b),cy-(r+2)*Math.sin(b),cx+(r+12)*Math.cos(b),cy-(r+12)*Math.sin(b),CC,4); }
  if(tla){ const b=ang(tla)*D2R; s+=`<circle cx="${cx+(r+7)*Math.cos(b)}" cy="${cy-(r+7)*Math.sin(b)}" r="4" fill="${CG}"/>`; }
  s+=sr(cx+4,cy+4,58,24,'#777','#000')+sv(cx+58,cy+22,dig,CW,18,'end');
  return s;
}
// APU : mêmes symboles qu'un moteur (cadran à aiguille + valeur numérique encadrée)
function miniDial(cx,cy,r,val,max,dig,lim){
  const ang=v=>215-clamp(v,0,max)/max*250; let s=`<path d="${arcP(cx,cy,r,215,-35)}" stroke="${CW}" fill="none" stroke-width="2"/>`;
  if(lim) s+=`<path d="${arcP(cx,cy,r,ang(lim),-35)}" stroke="${CR}" fill="none" stroke-width="3"/>`;
  for(let v=0;v<=max;v+=max/5){ const a=ang(v)*D2R; s+=sl(cx+r*Math.cos(a),cy-r*Math.sin(a),cx+(r-5)*Math.cos(a),cy-(r-5)*Math.sin(a),CW,1.3); }
  const a=ang(val)*D2R, over=lim&&val>=lim; s+=sl(cx,cy,cx+(r-3)*Math.cos(a),cy-(r-3)*Math.sin(a),over?CR:CW,2.5);
  s+=sr(cx-22,cy+r*0.55,44,19,'#777','#000')+sv(cx+18,cy+r*0.55+15,dig,over?CR:CW,14,'end');
  return s;
}
function apuDials(X){
  const a=S.apu; let s=sv(X+50,196,'APU',CW,13,'middle',700);
  s+=miniDial(X+22,228,21,a.rpm,110,String(Math.round(a.rpm)),106)+miniDial(X+80,228,21,a.egt,1000,String(Math.round(a.egt)),750);
  s+=sv(X+22,276,'RPM %',CW,10,'middle')+sv(X+80,276,'EGT °C',CW,10,'middle');
  return s;
}
function drawEICAS(){
  const el=$('#eicas'); el.setAttribute('viewBox','0 0 900 460');
  if(!P.dc){ el.innerHTML=sr(0,0,900,460,'none','#000'); return; }
  let s=sr(0,0,900,460,'none','#000')+`<g font-family='"B612 Mono",monospace'>`;
  // --- PRIMARY ---
  const bug=n1Bug(), band=(sw('cowlL')=='ON'||sw('cowlR')=='ON')&&(sw('wingL')=='ON'||sw('wingR')=='ON')?[55,68]:null;
  s+=sv(150,22,S.fms.n1Sel||'',CC,15,'middle');
  for(const [i,cx] of [[0,80],[1,220]]){ const e=E[i];
    s+=dial(cx,78,52,e.n1,110,'N1',e.n1.toFixed(1),bug,S.thr[i]>.02?22+S.thr[i]*76:null,band);
    s+=dial(cx,190,40,e.itt,1000,'ITT',String(Math.round(e.itt)));
    if(S.ac.gnd&&e.run&&S.thr[i]<.05) s+=sv(cx-30,48,'REV',CG,12,'middle'); }
  s+=sv(150,82,'N1',CW,14,'middle')+sv(150,100,'%',CW,13,'middle')+sv(150,190,'ITT',CW,14,'middle')+sv(150,206,'°C',CW,12,'middle');
  s+=sv(150,250,'N2',CW,14,'middle')+sv(110,250,E[0].n2.toFixed(1),CW,17,'end')+sv(260,250,E[1].n2.toFixed(1),CW,17,'end')+sv(150,266,'%',CW,12,'middle');
  s+=sv(150,288,'F.F',CW,14,'middle')+sv(110,288,String(Math.round(E[0].ff)),CW,17,'end')+sv(260,288,String(Math.round(E[1].ff)),CW,17,'end')+sv(150,303,'KG/H',CW,11,'middle');
  let y=24; for(const m of S.msgs.filter(m=>m.c=='r')){ s+=sv(310,y,m.t,CR,15); y+=19; }
  for(const m of S.msgs.filter(m=>m.c=='a')){ if(S.boxA.has(m.t)) continue; s+=sv(310,y,m.t,CA,15); y+=19; }
  if(S.msgs.some(m=>m.c=='a'&&S.boxA.has(m.t))){ s+=sr(306,y-14,60,18,CA)+sv(310,y,'MSG',CA,13); }
  s+=sl(0,316,560,316,'#333')+sl(560,0,560,460,'#333');
  s+=drawECL();
  // --- page système ---
  s+=pageSVG(S.page);
  // données permanentes
  const at=atmo(S.ac.alt), sat=Math.round(at.T), tat=Math.round(sat+Math.pow(S.ac.tas/100,2)*.5);
  s+=sl(560,410,900,410,'#333')+sv(575,430,'TAT '+tat+' °C',CW,13)+sv(575,450,'SAT '+sat+' °C',CW,13)+sv(885,430,'GW '+Math.round((S.fms.zfw||15800)+S.fuel[0]+S.fuel[1])+' KG',CW,13,'end')+sv(885,450,utcStr().slice(0,5).replace(':',' H '),CW,13,'end');
  el.innerHTML=s+'</g>';
}
function drawECL(){
  const c=S.ecl; let s='';
  if(c.mode=='off') return sv(280,345,'C/L : appuyer sur C/L (pupitre)',  '#555',13,'middle');
  if(c.mode=='menu'){ s+=sv(14,336,'NORMAL CHECKLISTS',CW,14,'start',700);
    const st=clamp(c.sel-3,0,CL.length-6);
    CL.slice(st,st+6).forEach((l,k)=>{ const i=st+k, yy=358+k*18; if(i==c.sel) s+=sr(10,yy-14,540,18,CC); s+=sv(16,yy,l.n,c.done[l.id]?CG:CW,13)+(c.done[l.id]?sv(545,yy,'COMPLETE',CG,13,'end'):''); });
    return s; }
  const L=c.list, n=L.it.length; s+=sv(14,336,L.n,CW,14,'start',700);
  const st=clamp(c.idx-3,0,Math.max(0,n-5));
  L.it.slice(st,st+5).forEach((it,k)=>{ const i=st+k, yy=358+k*18, ss=c.st[i];
    const col = ss=='ok'?CG: ss=='skip'?CA : ss=='bad'?(blink()?CA:'#5a4000') : CW;
    if(i==c.idx) s+=sr(10,yy-14,540,18,CC);
    s+=sv(16,yy,it[0],col,13)+sv(545,yy,it[1],col,13,'end')+sl(16+it[0].length*8.2+6,yy-3,545-it[1].length*8.2-6,yy-3,col=='#5a4000'?col:'#555',1,'2 4'); });
  if(c.idx>=n){ const ok=c.st.every(x=>x=='ok'); s+=sv(280,452,ok?'C/L COMPLETE':'C/L INCOMPLETE',ok?CG:CA,15,'middle',700); }
  else s+=sv(545,452,(c.idx+1)+'/'+n,'#777',12,'end');
  return s;
}
function gearBox(x,y,lbl){ const p=S.gearPos, t=p>.99?'DN':p<.01?'UP':'', c=p>.99?CG:p<.01?CW:CA; return (p>.01&&p<.99?sr(x,y,34,22,CA,'#4a3500'):sr(x,y,34,22,c))+sv(x+17,y+16,t,c,13,'middle'); }
function pageSVG(p){
  const X=575; let s='';
  const title=t=>sv(730,22,t,CW,15,'middle',700);
  if(p=='STAT'){
    let y=24; for(const m of S.msgs.filter(m=>m.c=='g'||m.c=='w')){ if(m.c=='w'&&S.boxW.has(m.t)) continue; if(y>170) break; s+=sv(X,y,m.t,m.c=='g'?CG:CW,13); y+=17; }
    s+=sv(800,22,'FLT',CW,13)+sv(885,22,S.fms.flt||'-----',CG,13,'end');
    s+=sv(770,42,'ATC '+S.xpdr.side,CW,13)+sv(885,42,S.xpdr.code+' '+S.xpdr.mode,S.xpdr.mode=='STBY'?CW:CG,13,'end');
    s+=sv(800,72,'STAB',CW,12)+sv(885,72,(S.stab>=0?'NU ':'ND ')+Math.abs(S.stab).toFixed(1),S.fms.trim!=null&&!trimOk()&&S.ac.gnd?CA:CG,13,'end');
    s+=sv(800,92,'RUDDER',CW,12)+sv(885,92,S.rud?(S.rud<0?'NL ':'NR ')+Math.abs(S.rud).toFixed(1):'0.0',CG,13,'end');
    s+=sr(840,104,44,24,CW)+sv(862,121,flapLabel(),Math.abs(S.flapPos-FLAPDEG[sw('flaps')])>.5?CA:CG,15,'middle')+sv(800,121,'FLAPS',CW,12);
    s+=sv(770,160,'C ALT',CW,12)+sv(885,160,String(Math.round(S.cabAlt||0)),CG,13,'end')+sv(770,176,'RATE',CW,12)+sv(885,176,String(Math.round(S.cabRate||0)),CG,13,'end')+sv(770,192,'DIFF P',CW,12)+sv(885,192,(S.dp||0).toFixed(1),CG,13,'end')+sv(770,208,'ELEV',CW,12)+sv(885,208,String(S.elev),CC,13,'end');
    s+=apuDials(X)+sv(X,296,'DOOR '+(S.apu.rpm>0||sw('apuPwr')=='ON'?'OPEN':'CLSD'),CW,11);
    s+=sv(730,260,'GEAR',CW,12,'middle')+gearBox(713,268)+gearBox(660,290)+gearBox(766,290);
    s+=sv(X,330,'01 01',CG,12)+sv(885,330,'01 01',CG,12,'end')+sv(730,330,'BRAKE °C',CW,11,'middle');
    s+=sv(730,356,'FUEL KG',CW,12,'middle')+sv(X+10,380,String(Math.round(S.fuel[0])),CG,15)+sv(730,380,String(Math.round(S.fuel[0]+S.fuel[1])),CG,15,'middle')+sv(880,380,String(Math.round(S.fuel[1])),CG,15,'end')+sv(X+10,398,'L',CW,11)+sv(880,398,'R',CW,11,'end');
  }
  else if(p=='ENG'){ s+=title('ENGINE');
    const row=(y,l,a,b,col=CG)=>sv(X,y,l,CW,12)+sv(780,y,a,col,15,'end')+sv(880,y,b,col,15,'end');
    s+=row(60,'F. USED KG',String(Math.round(E[0].used)),String(Math.round(E[1].used)))+row(85,'VIB N1','0.0','0.0')+row(105,'VIB N2','0.0','0.0');
    s+=row(140,'OIL QT','12','12')+row(165,'OIL PSI',String(Math.round(E[0].oilP)),String(Math.round(E[1].oilP)),E[0].oilP<25||E[1].oilP<25?CA:CG)+row(190,'OIL °C',String(Math.round(E[0].oilT)),String(Math.round(E[1].oilT)));
    const ig=sw('engSel'), ign=['A','B','A+B'].includes(ig)?ig.replace('+',''):(sw('manIgn')=='ON'?'AB':'');
    s+=row(230,'IGN',ign,ign,CG);
    for(const i of [0,1]){ const x=i?850:750, open=E[i].starter; s+=`<circle cx="${x}" cy="275" r="14" stroke="${open?CG:CW}" fill="none" stroke-width="2"/>`+(open?sl(x,261,x,289,CG,3):sl(x-14,275,x+14,275,CW,3))+sv(x,310,'PSI '+Math.round(i?S.air.stR:S.air.stL),CW,12,'middle'); }
    s+=sv(X,280,'SCV',CW,12);
  }
  else if(p=='AIR'){ s+=title('AIR');
    const v=(x,y,o,l)=>`<circle cx="${x}" cy="${y}" r="12" stroke="${o?CG:CW}" fill="none" stroke-width="2"/>`+(o?sl(x-12,y,x+12,y,CG,3):sl(x,y-12,x,y+12,CW,3))+sv(x,y+28,l,CW,11,'middle');
    s+=sv(X,60,'10TH STAGE',CW,12)+sl(600,110,870,110,(S.air.pL||S.air.pR)?CG:'#555',3);
    s+=v(610,110,pb('b10L')&&E[0].run,'L')+v(680,110,pb('apuLcv')&&S.apu.st=='avail','APU LCV')+v(750,110,pb('b10Iso'),'ISOL')+v(850,110,pb('b10R')&&E[1].run,'R');
    s+=sv(X,190,'PACK L',CW,12)+sv(700,190,S.air.pkL?'ON':'OFF',S.air.pkL?CG:CW,13,'end')+sv(780,190,'PACK R',CW,12)+sv(885,190,S.air.pkR?'ON':'OFF',S.air.pkR?CG:CW,13,'end');
    s+=sv(X,220,'DUCT L',CW,12)+sv(700,220,Math.round(S.air.pL)+' PSI',CG,13,'end')+sv(780,220,'DUCT R',CW,12)+sv(885,220,Math.round(S.air.pR)+' PSI',CG,13,'end');
    s+=sv(X,260,'14TH : L '+(pb('b14L')?'OPEN':'CLSD')+'  ISOL '+(pb('b14Iso')?'OPEN':'CLSD')+'  R '+(pb('b14R')?'OPEN':'CLSD'),CW,12);
    s+=sv(X,300,'C ALT '+Math.round(S.cabAlt||0)+'   RATE '+Math.round(S.cabRate||0),CG,13)+sv(X,320,'DIFF P '+(S.dp||0).toFixed(1)+'   ELEV '+S.elev,CG,13);
    s+=sv(X,360,'FL250 maxi sur un pack · FL150 maxi sur APU',CW,11);
  }
  else if(p=='HYD'){ s+=title('HYDRAULIC');
    const sys=['1','3','2'], idx=[0,2,1];
    idx.forEach((k,j)=>{ const x=620+j*110, pr=S.hyd[k]; s+=sv(x,60,'SYS '+sys[j],CW,13,'middle')+sv(x,90,Math.round(pr/10)*10+' PSI',pr>1500?CG:CA,15,'middle')+sl(x,100,x,200,pr>1500?CG:'#555',4); });
    s+=sv(620,230,'1A '+(E[0].n2>45?'ON':'OFF'),CW,12,'middle')+sv(620,250,'1B '+sw('h1B'),CW,12,'middle')+sv(730,230,'3A '+sw('h3A'),CW,12,'middle')+sv(730,250,'3B '+sw('h3B'),CW,12,'middle')+sv(840,230,'2A '+(E[1].n2>45?'ON':'OFF'),CW,12,'middle')+sv(840,250,'2B '+sw('h2B'),CW,12,'middle');
    s+=sv(X,300,'INBD BRAKE '+Math.round(S.hyd[2]),S.hyd[2]>1500?CG:CA,12)+sv(885,300,'OUTBD BRAKE '+Math.round(S.hyd[1]),S.hyd[1]>1500?CG:CA,12,'end');
    s+=sv(X,340,'RUDDER · ELEVATOR · AILERONS (3 circuits)',CW,11)+sv(X,358,'SPOILERS · LDG GEAR · FLAPS · STEERING',CW,11);
  }
  else if(p=='ELAC'){ s+=title('AC ELECTRICAL');
    const src=(x,l,on,av)=>sr(x-34,250,68,50,on?CG:CW)+sv(x,270,l,CW,12,'middle')+sv(x,290,av?'115 V':'---',av?CG:CW,12,'middle');
    s+=src(615,'GEN1',P.g1,E[0].run)+src(690,'APU',P.apuG,S.apu.st=='avail')+src(770,'EXT',P.gpu,S.gpuAv)+src(850,'GEN2',P.g2,E[1].run);
    const bus=(x,y,l,on)=>sr(x-44,y,88,26,on?CG:CA)+sv(x,y+18,l,on?CG:CA,12,'middle');
    s+=bus(640,60,'UTIL BUS 1',P.ac&&!P.shed)+bus(820,60,'UTIL BUS 2',P.ac&&!P.shed)+bus(730,110,'SERV BUS',P.ac||sw('serv')=='ON')+bus(640,160,'BUS 1',P.ac)+bus(820,160,'BUS 2',P.ac)+bus(730,205,'ESS BUS',P.ac);
  }
  else if(p=='ELDC'){ s+=title('DC ELECTRICAL');
    const box=(x,y,l,v,a)=>sr(x-40,y,80,46,v>0?CG:CW)+sv(x,y+16,l,CW,11,'middle')+sv(x,y+32,v.toFixed(0)+' V  '+a+' A',v>0?CG:CW,11,'middle');
    const tru=P.ac?28:0; s+=box(615,50,'TRU 1',tru,tru?60:0)+box(700,50,'TRU 2',tru,tru?55:0)+box(785,50,'ESS 1',tru,tru?20:0)+box(865,50,'ESS 2',tru,tru?20:0);
    s+=box(650,250,'MAIN BAT',P.v,P.ac?-2:2)+box(820,250,'APU BAT',P.v,P.ac?-1:2);
    s+=sv(X,340,P.bat?(P.v>22?'Tension batterie > 22 V : OK':'Tension batterie faible'):'BATTERY OFF',P.bat?CG:CW,12);
  }
  else if(p=='FUEL'){ s+=title('FUEL');
    s+=sv(X,60,'TOTAL FUEL',CW,12)+sv(X,80,Math.round(S.fuel[0]+S.fuel[1])+' KG',CG,15)+sv(885,60,'FUEL USED',CW,12,'end')+sv(885,80,Math.round(E[0].used+E[1].used+S.fuelUsedApu)+' KG',CG,15,'end');
    s+=sr(590,130,120,90,CW)+sr(750,130,120,90,CW)+sv(650,170,Math.round(S.fuel[0])+' KG',CG,15,'middle')+sv(810,170,Math.round(S.fuel[1])+' KG',CG,15,'middle')+sv(650,195,'-15 °C',CW,12,'middle')+sv(810,195,'-15 °C',CW,12,'middle');
    s+=sv(650,240,'P '+((sw('fuelPL')=='ON')?'ON':'OFF'),(sw('fuelPL')=='ON')?CG:CW,12,'middle')+sv(810,240,'P '+((sw('fuelPR')=='ON')?'ON':'OFF'),(sw('fuelPR')=='ON')?CG:CW,12,'middle')+sv(730,240,pb('fuelX')?'XFLOW':'',CG,12,'middle')+sv(650,280,'APU',CW,12,'middle');
  }
  else if(p=='FCTL'){ s+=title('FLIGHT CONTROLS');
    const ail=S.stick.x*20, elv=-S.stick.y*20;
    s+=sv(610,60,'AIL',CW,12,'middle')+sv(850,60,'AIL',CW,12,'middle')+sv(610,85,(-ail).toFixed(0),CG,14,'middle')+sv(850,85,ail.toFixed(0),CG,14,'middle');
    s+=sv(660,150,'ELEV',CW,12,'middle')+sv(800,150,'ELEV',CW,12,'middle')+sv(660,175,elv.toFixed(0),CG,14,'middle')+sv(800,175,elv.toFixed(0),CG,14,'middle');
    s+=sv(730,230,'RUDDER',CW,12,'middle')+sv(730,255,S.rud.toFixed(1),CG,14,'middle')+sv(X,320,'STAB TRIM '+(S.stab>=0?'NU ':'ND ')+Math.abs(S.stab).toFixed(1),CG,13);
    s+=sv(X,350,'VOLETS L '+S.flapPos.toFixed(0)+'°   R '+S.flapPos.toFixed(0)+'°',CG,13)+sv(X,370,'Bouger le mini-manche : débattements',CW,11);
  }
  else if(p=='AICE'){ s+=title('ANTI-ICE');
    const k=(l,on)=>`<tspan fill="${on?CG:CW}">${l} ${on?'ON':'OFF'}</tspan>`;
    s+=`<text x="${X}" y="70" font-size="13">${k('CWL L',sw('cowlL')=='ON'&&E[0].run)}  ${k('CWL R',sw('cowlR')=='ON'&&E[1].run)}</text><text x="${X}" y="100" font-size="13">${k('WNG L',sw('wingL')=='ON')}  ${k('WNG R',sw('wingR')=='ON')}</text>`;
    s+=`<text x="${X}" y="140" font-size="13">${k('WSHLD L',sw('wshL')=='ON')}  ${k('WSHLD R',sw('wshR')=='ON')}</text><text x="${X}" y="170" font-size="13">${k('PROBES L',sw('probL')=='ON')}  ${k('PROBES R',sw('probR')=='ON')}</text>`;
    s+=sv(X,220,'ISOL 14TH '+(pb('b14Iso')?'OPEN':'CLSD'),CW,12)+sv(X,260,'Dégivrage capot impossible moteur arrêté',CW,11);
  }
  else if(p=='DOOR'){ s+=title('DOORS');
    s+=`<path d="M730 60 L760 120 L760 330 L740 370 L720 370 L700 330 L700 120 Z" stroke="${CW}" fill="none" stroke-width="2"/>`;
    s+=sr(682,140,18,30,S.doorOpen?CA:CG,S.doorOpen?'#4a3500':'none')+sv(676,160,'PAX',S.doorOpen?CA:CG,12,'end')+sr(760,170,14,24,CG)+sv(780,186,'SERV',CG,12)+sr(760,280,14,24,CG)+sv(780,296,'CARGO',CG,12);
  }
  else if(p=='CB'){ s+=title('CB BY ATA')+sv(X,50,'OPEN/TRIPPED CB  1/1',CW,13)+sv(X,80,'AUCUN DISJONCTEUR OUVERT',CG,13); }
  return s;
}
function cabTick(){ const dt=.1*S.rate*(S.paused?0:1), a=S.ac;
  const tgt = a.gnd ? RWY.elev : Math.min(8000, Math.max(RWY.elev, a.alt*.22));
  const pr=sw('packL')!='OFF'||sw('packR')!='OFF';
  if(S.cabAlt==null) S.cabAlt=RWY.elev; const r=clamp((tgt-S.cabAlt)*2,-500,600)*(pr||a.gnd?1:0);
  S.cabRate=Math.abs(r)<5?0:r; S.cabAlt+=r*dt/60;
  const pp=h=>14.696*Math.pow(1-6.8756e-6*h,5.2559); S.dp=Math.max(0,pp(S.cabAlt)-pp(a.alt)); }
