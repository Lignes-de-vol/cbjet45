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
  // disposition reproduite d'après les vidéos du simulateur MAT-FC : FMA 4 colonnes, rubans gris-bleu,
  // horizon arrondi (ciel bleu clair, sol orange), HSI (rose des caps) en dessous, vitesses V en bas à gauche
  const c=pfd, a=S.ac, f=S.fcp; c.fillStyle='#000'; c.fillRect(0,0,520,520); if(!P.dc) return;
  const cx=250, cy=178, ppd=5.2, TAPE='#7f8a9c', TAPE2='#97a2b4';
  // ---- FMA ----
  c.strokeStyle=CW; c.lineWidth=1.6; for(const x of [140,262,372]) Ln(c,x,6,x,50,CW,1.6);
  const lt = f.lat=='TOGA'?(S.togaGA?'GA':'TO'):f.lat, vt=f.vert=='TOGA'?(S.togaGA?'GA':'TO'):f.vert;
  const vtxt = vt ? vt+(['IAS','CLB','DES'].includes(f.vert)?' '+(f.mach?'M'+(f.machV||74):f.spd):f.vert=='VS'?' '+(f.vs>0?'+':'')+f.vs:'') : '';
  T(c,75,18,vtxt,CG,17); T(c,75,40,[f.vertArm,f.vertArm2].filter(Boolean).join(' '),CC,15);
  T(c,201,18,lt||'',CG,17); T(c,201,40,f.latArm||'',CC,15);
  if(S.fms.eoacc && a.alt<S.fms.eoacc+RWY.elev+500){ T(c,300,30,'ACC',CW,14); T(c,348,30,String(S.fms.eoacc),CC,14); }
  if(f.ap) T(c,446,16,'AP',CG,16); else if(S.apDiscT>0 && blink()) T(c,446,16,'AP',CA,16);
  if(f.fd1||f.fd2){ T(c,446,38,(f.cpl=='L'?'← ':'')+(f.fd1?'1':'')+'FD'+(f.fd2?'2':'')+(f.cpl=='R'?' →':''),CW,15); }
  // ---- horizon (forme arrondie) ----
  c.save(); c.beginPath(); c.ellipse(cx,cy,112,118,0,0,7); c.rect(0,0,0,0); c.clip(); c.beginPath(); c.rect(cx-112,cy-100,224,200); c.clip();
  c.translate(cx,cy); c.rotate(-a.bank*D2R); c.translate(0,a.pitch*ppd);
  c.fillStyle='#7db3ea'; c.fillRect(-500,-900,1000,900); c.fillStyle='#c9581f'; c.fillRect(-500,0,1000,900);
  Ln(c,-500,0,500,0,CW,2);
  for(let p=-30;p<=30;p+=2.5){ if(!p) continue; const y=-p*ppd, w=p%10==0?56:p%5==0?30:14; Ln(c,-w/2,y,w/2,y,CW,1.6); if(p%10==0){ T(c,-w/2-14,y,String(Math.abs(p)),CW,13); T(c,w/2+14,y,String(Math.abs(p)),CW,13);} }
  c.restore();
  // repères d'angle (coins)
  for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const x=cx+sx*70, y=cy+sy*62; Ln(c,x,y,x-sx*12,y,CW,2); Ln(c,x,y,x,y-sy*12,CW,2); }
  // échelle d'inclinaison
  c.save(); c.translate(cx,cy); c.strokeStyle=CW; c.lineWidth=2;
  c.beginPath(); c.arc(0,0,108,(-90-45)*D2R,(-90+45)*D2R); c.stroke();
  for(const b of [-45,-30,-20,-10,0,10,20,30,45]){ const r=b*D2R-Math.PI/2, l=Math.abs(b)%30==0?12:7; Ln(c,108*Math.cos(r),108*Math.sin(r),(108+l)*Math.cos(r),(108+l)*Math.sin(r),CW,2); }
  c.fillStyle=CW; c.beginPath(); c.moveTo(0,-108); c.lineTo(-7,-120); c.lineTo(7,-120); c.fill();
  c.rotate(-a.bank*D2R); c.fillStyle=Math.abs(a.bank)>35?CA:'#ffe600'; c.beginPath(); c.moveTo(0,-106); c.lineTo(-8,-94); c.lineTo(8,-94); c.fill(); c.restore();
  // FD
  const fdv = S.fd && S.fd.on && (f.cpl=='L'?f.fd1:f.fd2||f.fd1);
  if(fdv){ const dx=clamp((S.fd.bank-a.bank)*3,-70,70), dy=clamp((S.fd.pitch-a.pitch)*ppd,-70,70);
    Ln(c,cx+dx,cy-62,cx+dx,cy+62,CG,3); Ln(c,cx-62,cy-dy,cx+62,cy-dy,CG,3); }
  // maquette
  c.lineWidth=3; c.strokeStyle='#ffe600'; c.fillStyle='#000';
  for(const s2 of [-1,1]){ c.beginPath(); c.moveTo(cx+s2*92,cy-3); c.lineTo(cx+s2*40,cy-3); c.lineTo(cx+s2*40,cy+11); c.lineTo(cx+s2*48,cy+11); c.lineTo(cx+s2*48,cy+5); c.lineTo(cx+s2*92,cy+5); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle='#000'; c.fillRect(cx-4,cy-4,8,8); c.strokeRect(cx-4,cy-4,8,8);
  // ---- ruban vitesse ----
  const sx=26, sw2=54, top=68, bot=290, spx=3.0, ias=Math.max(30,a.ias), yS=v=>cy-(v-ias)*spx;
  c.save(); c.beginPath(); c.rect(sx,top,sw2,bot-top); c.clip(); c.fillStyle=TAPE; c.fillRect(sx,top,sw2,bot-top);
  for(let v=Math.floor((ias-50)/10)*10; v<ias+50; v+=10){ if(v<30) continue; Ln(c,sx+sw2-10,yS(v),sx+sw2,yS(v),CW,2); if(v%20==0) T(c,sx+sw2-14,yS(v),String(v),CW,15,'right'); }
  if(!a.gnd){ c.fillStyle=CA; c.fillRect(sx+sw2-5,yS(a.vls),5,yS(30)-yS(a.vls)); c.fillStyle=CR; c.fillRect(sx+sw2-5,yS(a.vls/1.23*1.03),5,yS(30)-yS(a.vls/1.23*1.03)); }
  c.fillStyle=CR; for(let y=yS(a.vmax);y>top-10;y-=10) c.fillRect(sx+sw2-5,y-8,5,6);
  const bug=(v,t,col)=>{ if(!v) return; const y=yS(v); Ln(c,sx+sw2-12,y,sx+sw2,y,col,2.5); T(c,sx+sw2+8,y,t,col,13); };
  if(a.gnd){ bug(S.spd.v1,'1',CC); bug(S.spd.vr,'R',CC); bug(S.spd.v2,'2',CC); }
  else { if(S.spd.v2 && a.alt<RWY.elev+3000) bug(S.spd.v2,'2',CC);
    if(S.spd.v2 && sw('flaps')!='0'){ if(sw('flaps')!='1') bug(S.spd.v2+15,'F',CW); bug(S.spd.v2+35,'S',CW); } }
  if(['IAS','CLB','DES'].includes(f.vert)&&!f.mach){ const y=clamp(yS(f.spd),top+2,bot-2); c.fillStyle=CC; c.beginPath(); c.moveTo(sx+sw2,y); c.lineTo(sx+sw2+10,y-7); c.lineTo(sx+sw2+10,y+7); c.fill(); }
  c.restore();
  if(Math.abs(a.iasRate)>.2){ const ty=clamp(cy-a.iasRate*10*spx,top,bot); Ln(c,sx+sw2+3,cy,sx+sw2+3,ty,'#ffe600',3); }
  Ln(c,sx-6,cy,sx+sw2,cy,'#ffe600',3); c.fillStyle='#ffe600'; c.beginPath(); c.moveTo(sx+sw2+1,cy); c.lineTo(sx+sw2+12,cy-6); c.lineTo(sx+sw2+12,cy+6); c.fill();
  T(c,sx+sw2/2,top-10,['IAS','CLB','DES'].includes(f.vert)?(f.mach?'M.'+(f.machV||74):String(f.spd)):'',CC,15);
  if(a.alt>20000) T(c,sx+sw2/2,bot+12,'M'+a.mach.toFixed(2).slice(1),CG,14);
  // ---- ruban altitude ----
  const ax=396, aw=56, apx=.2, yA=h=>cy-(h-a.alt)*apx;
  c.save(); c.beginPath(); c.rect(ax,top,aw,bot-top); c.clip(); c.fillStyle=TAPE; c.fillRect(ax,top,aw,bot-top);
  for(let h=Math.floor((a.alt-700)/100)*100; h<a.alt+700; h+=100){ Ln(c,ax,yA(h),ax+(h%500==0?12:7),yA(h),CW,2); if(h%500==0&&h>=0) T(c,ax+16,yA(h),pad(Math.round(h/100),3),CW,14,'left'); }
  const ge=RWY.elev; if(yA(ge)<bot){ c.fillStyle='#e0661d'; c.fillRect(ax+aw-7,yA(ge),7,bot); }
  if(S.dcp.minOn){ const m=S.dcp.dh?RWY.elev+S.dcp.dh:S.dcp.mda; Ln(c,ax,yA(m),ax+aw,yA(m),CA,2); }
  { const y=clamp(yA(f.alt),top+3,bot-3); c.fillStyle=CC; c.fillRect(ax,y-4,9,8); }
  c.restore();
  T(c,ax+aw/2,top-10,String(f.alt),CC,15);
  c.fillStyle='#000'; c.strokeStyle='#ffe600'; c.lineWidth=2; c.fillRect(ax-8,cy-15,aw+8,30); c.strokeRect(ax-8,cy-15,aw+8,30); T(c,ax+aw-4,cy+1,String(Math.round(a.alt)),CG,18,'right');
  Ln(c,cx+112,cy,ax-8,cy,'#ffe600',2);
  T(c,ax+aw/2,bot+16,S.dcp.std?'STD':String(S.dcp.qnh),CC,15); if(!S.dcp.std) T(c,ax+aw/2,bot+33,'QNH',CC,13);
  // ---- vario (trapèze) ----
  const vx=462; c.fillStyle=TAPE2; c.beginPath(); c.moveTo(vx,top+30); c.lineTo(vx+18,top+10); c.lineTo(vx+18,bot-10); c.lineTo(vx,bot-30); c.closePath(); c.fill();
  const vsy=v=>cy-Math.sign(v)*Math.min(92,Math.sqrt(Math.abs(v))*1.9);
  for(const v of [-6000,-2000,-1000,0,1000,2000,6000]) Ln(c,vx+12,vsy(v),vx+18,vsy(v),'#222',1.5);
  Ln(c,vx+30,cy,vx+4,vsy(a.vs),CG,3);
  if(Math.abs(a.vs)>200) T(c,vx+12,a.vs>0?top+2:bot+2,String(Math.round(a.vs/100)),CG,13);
  // ---- HSI ----
  const hx=250, hy=432, R=82, up=a.hdg;
  T(c,hx-32,316,'HDG',CW,13); T(c,hx+10,316,String(pad(f.hdg)),CC,13); c.strokeStyle=CW; c.lineWidth=1.5; c.strokeRect(hx+28,306,40,20); T(c,hx+48,317,pad(Math.round(a.hdg)),CW,14);
  c.fillStyle=CC; c.beginPath(); c.moveTo(hx,R*-1+hy-2); c.lineTo(hx-9,hy-R-12); c.lineTo(hx+9,hy-R-12); c.fill();
  Ln(c,hx,hy-R-12,hx,hy-R+4,'#ffe600',3);
  for(let d=0; d<360; d+=5){ const r=(d-up-90)*D2R, l=d%10==0?11:6; Ln(c,hx+R*Math.cos(r),hy+R*Math.sin(r),hx+(R-l)*Math.cos(r),hy+(R-l)*Math.sin(r),CW,1.6);
    if(d%30==0){ const lbl={0:'N',90:'E',180:'S',270:'W'}[d]||String(d/10); T(c,hx+(R-22)*Math.cos(r),hy+(R-22)*Math.sin(r),lbl,CW,13); } }
  { const r=(f.hdg-up-90)*D2R; c.fillStyle=CC; c.save(); c.translate(hx+R*Math.cos(r),hy+R*Math.sin(r)); c.rotate(r+Math.PI/2); c.fillRect(-7,-2,14,8); c.restore(); }
  // course et déviation (LOC si approche, sinon VOR 1)
  const loc=/LOC/.test(f.lat+f.latArm), crs=loc?RWY.hdg:f.crs1, vp=(window.VOR1&&VOR1.p)||{x:0,y:0};
  let dev=0; if(loc){ const b=wrap360(Math.atan2(RWY.thr.x-a.x,RWY.thr.y-a.y)/D2R); dev=clamp(angDiff(b,RWY.hdg)/1.25,-2.5,2.5); }
  else { const rad=wrap360(Math.atan2(a.x-vp.x,a.y-vp.y)/D2R); dev=clamp(-angDiff(rad,crs)/5,-2.5,2.5); }
  c.save(); c.translate(hx,hy); c.rotate((crs-up)*D2R);
  for(const k of [-2,-1,1,2]){ c.strokeStyle=CW; c.lineWidth=1.5; c.beginPath(); c.arc(k*18,0,3.5,0,7); c.stroke(); }
  Ln(c,0,-R+4,0,-34,CG,3); c.fillStyle=CG; c.beginPath(); c.moveTo(0,-R+2); c.lineTo(-7,-R+16); c.lineTo(7,-R+16); c.fill(); Ln(c,0,34,0,R-4,CG,3);
  Ln(c,dev*18,-30,dev*18,30,CG,3); c.restore();
  c.strokeStyle=CW; c.lineWidth=2; Ln(c,hx-14,hy,hx+14,hy,CW,2); Ln(c,hx,hy-10,hx,hy+12,CW,2); Ln(c,hx-6,hy+10,hx+6,hy+10,CW,2);
  // vitesses V, source de navigation
  if(a.gnd||a.alt<RWY.elev+1500){ let y=336; if(S.spd.v2){ T(c,14,y,'V2',CC,14,'left'); T(c,48,y,String(S.spd.v2),CC,14,'left'); y+=17; }
    if(a.gnd&&S.spd.vr){ T(c,14,y,'VR',CC,14,'left'); T(c,48,y,String(S.spd.vr),CC,14,'left'); y+=17; } if(a.gnd&&S.spd.v1){ T(c,14,y,'V1',CC,14,'left'); T(c,48,y,String(S.spd.v1),CC,14,'left'); } }
  { const d=Math.hypot(vp.x-a.x,vp.y-a.y), rad=wrap360(Math.atan2(a.x-vp.x,a.y-vp.y)/D2R);
    T(c,505,346,loc?'ILS':'VOR1',CG,13,'right'); T(c,505,362,(loc?'BZ ':((window.VOR1&&VOR1.n)||'FJR')+' ')+pad(Math.round(loc?RWY.hdg:rad)),CG,13,'right'); if(!loc) T(c,505,378,d.toFixed(1)+' NM',CG,13,'right'); }
  if(S.dcp.minOn) T(c,505,300,(sw('selMode')=='MDA'?'MDA '+S.dcp.mda:'DH '+S.dcp.dh),CA,13,'right');
  const ra=a.alt-RWY.elev; if(!a.gnd && ra<2500) T(c,cx,cy+82,String(Math.round(ra)),CG,16);
  if(S.ac.stall&&!a.gnd) T(c,cx,cy-50,'STALL',CR,22);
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
  let ox=260, oy=mode==1?270:335, R=mode==1?175:250, up=a.hdg, plan=mode==3;
  let ctr = plan ? ((ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi]&&!ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi].disc&&ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi])||ROUTE.find(l=>!l.disc)||{p:{x:a.x,y:a.y}}).p : {x:a.x,y:a.y};
  if(plan){ ox=260; oy=270; R=200; up=0; }
  const sc=R/d.range;
  const P2=p=>{ const dx=p.x-ctr.x, dy=p.y-ctr.y, r=up*D2R; return [ox+(dx*Math.cos(r)-dy*Math.sin(r))*sc, oy-(dx*Math.sin(r)+dy*Math.cos(r))*sc]; };
  c.save(); c.beginPath(); c.rect(0,44,520,410); c.clip();
  // rose / arc
  c.strokeStyle=CW; c.lineWidth=2;
  if(mode==1||plan){ c.beginPath(); c.arc(ox,oy,R,0,7); c.stroke(); }
  else { c.beginPath(); c.arc(ox,oy,R,(-90-50)*D2R,(-90+50)*D2R); c.stroke(); c.beginPath(); c.arc(ox,oy,R/2,0,7); c.stroke(); }
  for(let g=0; g<360; g+=5){ const ang=(g-up-90)*D2R; if(!plan && mode!=1 && Math.abs(angDiff(g,up))>50) continue; const l=g%10==0?12:6;
    Ln(c,ox+R*Math.cos(ang),oy+R*Math.sin(ang),ox+(R-l)*Math.cos(ang),oy+(R-l)*Math.sin(ang),CW,1.5);
    if(g%30==0){ const s=g==0?'N':g==90?'E':g==180?'S':g==270?'W':String(g/10); T(c,ox+(R-26)*Math.cos(ang),oy+(R-26)*Math.sin(ang),s,CW,15); } }
  T(c,ox-R*.5-14,oy,String(d.range/2),CW,13);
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
  c.save(); c.translate(ap[0],ap[1]); if(plan) c.rotate(a.hdg*D2R); c.strokeStyle=CW; c.lineWidth=2.5;
  c.beginPath(); c.moveTo(0,-15); c.lineTo(3,-6); c.lineTo(15,2); c.lineTo(15,5); c.lineTo(3,2); c.lineTo(2,12); c.lineTo(7,16); c.lineTo(-7,16); c.lineTo(-2,12); c.lineTo(-3,2); c.lineTo(-15,5); c.lineTo(-15,2); c.lineTo(-3,-6); c.closePath(); c.stroke(); c.restore();
  c.restore();
  if(!plan) { c.fillStyle=CC; c.beginPath(); c.moveTo(ox,oy-R+2); c.lineTo(ox-9,oy-R-10); c.lineTo(ox+9,oy-R-10); c.fill(); c.strokeStyle=CW; c.lineWidth=1.5; c.fillStyle='#000'; c.fillRect(ox-20,oy-R-32,40,20); c.strokeRect(ox-20,oy-R-32,40,20); T(c,ox,oy-R-21,pad(Math.round(a.hdg)),CW,14); T(c,ox-62,oy-R-21,'HDG',CW,13); T(c,ox-32,oy-R-21,pad(S.fcp.hdg),CC,13); }
  // blocs d'information
  if(mode==0||mode==1){ const r=wrap360(brg(fjr)+180);
    T(c,12,62,'VOR1',CG,13,'left'); T(c,12,80,vorN+' '+pad(r),CG,13,'left'); T(c,12,98,dist(fjr).toFixed(1)+' NM',CG,13,'left');
    T(c,508,62,'VOR2',CM,13,'right'); T(c,508,80,vorN+' '+pad(r),CM,13,'right'); T(c,508,98,dist(fjr).toFixed(1)+' NM',CM,13,'right'); }
  if(mode>=2){ const g=navGuide(); if(g){ T(c,508,62,g.w.n+'  '+pad(g.trk),CW,13,'right'); T(c,508,80,g.d.toFixed(1)+' NM',CW,13,'right'); }
    T(c,508,430,'RNP 1.00  ANP 0.05',CG,12,'right'); }
  if(d.tcas) T(c,12,400,'TCAS · pas de trafic',CC,12,'left'); if(d.terr) T(c,12,418,'TERR',CA,12,'left');
  if(S.chrono.shown){ const t=Math.floor(S.chrono.t); T(c,12,436,Math.floor(t/60)+"'"+pad(t%60,2)+'"',CW,14,'left'); }
  // fréquences
  const r=S.rtu; c.fillStyle='#000'; c.fillRect(0,456,520,64); c.strokeStyle=CW; c.lineWidth=1.5; Ln(c,6,458,514,458,CW,1.5); Ln(c,260,458,260,518,CW,1.5);
  const row=(x,y,a1,l,a2)=>{ T(c,x,y,a1,CG,12,'left'); T(c,x+72,y,l,CW,11,'left'); T(c,x+118,y,a2,CW,12,'left'); };
  row(10,474,r.com[0],'COM1',r.com[1]); row(10,492,r.nav[0],'NAV1',r.nav[1]); row(10,510,r.adf[0],'ADF1',r.adf[1]);
  row(270,474,'125.505','COM2','131.425'); row(270,492,'114.45','NAV2','115.80'); row(270,510,'354.0','ADF2','412.0');
}

// ---------- EICAS (SVG) ----------
const sv=(x,y,s,col=CW,sz=15,an='start',w=400)=>`<text x="${x}" y="${y}" fill="${col}" font-size="${sz}" font-weight="${w}" text-anchor="${an}">${esc(s)}</text>`;
const sr=(x,y,w,h,col='#888',f='none',sw2=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${col}" fill="${f}" stroke-width="${sw2}"/>`;
const sl=(x1,y1,x2,y2,col='#888',w=1.5,da='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${da?`stroke-dasharray="${da}"`:''}/>`;
function arcP(cx,cy,r,a0,a1){ const p=a=>[cx+r*Math.cos(a*D2R),cy-r*Math.sin(a*D2R)]; const [x0,y0]=p(a0),[x1,y1]=p(a1); return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a0-a1)>180?1:0} 1 ${x1} ${y1}`; }
// cadrans « façon MAT-FC » : arc blanc, fin d'échelle rouge, aiguille verte, valeur verte dans un cadre
const DA0=215, DA1=5;
function dial(cx,cy,r,val,max,label,dig,bug,tla,band,lim,marks){
  const ang=v=>DA0-clamp(v,0,max)/max*(DA0-DA1); let s=`<path d="${arcP(cx,cy,r,DA0,DA1)}" stroke="${CW}" fill="none" stroke-width="2.2"/>`;
  const L=lim||max*.93; s+=`<path d="${arcP(cx,cy,r,ang(L),DA1)}" stroke="${CR}" fill="none" stroke-width="5"/>`;
  if(band) s+=`<path d="${arcP(cx,cy,r-3,ang(band[0]),ang(band[1]))}" stroke="#ffe600" fill="none" stroke-width="5"/>`;
  (marks||[]).forEach(([v,t])=>{ const a=ang(v)*D2R; s+=sl(cx+r*Math.cos(a),cy-r*Math.sin(a),cx+(r-6)*Math.cos(a),cy-(r-6)*Math.sin(a),CW,1.6)+sv(cx+(r-14)*Math.cos(a),cy-(r-14)*Math.sin(a)+4,t,CW,10,'middle'); });
  const a=ang(val)*D2R, over=val>=L; s+=sl(cx,cy,cx+(r-3)*Math.cos(a),cy-(r-3)*Math.sin(a),over?CR:CG,2.6);
  if(bug){ const b=ang(bug)*D2R; s+=sl(cx+(r+2)*Math.cos(b),cy-(r+2)*Math.sin(b),cx+(r+11)*Math.cos(b),cy-(r+11)*Math.sin(b),CC,4); }
  if(tla){ const b=ang(tla)*D2R; s+=`<circle cx="${cx+(r+7)*Math.cos(b)}" cy="${cy-(r+7)*Math.sin(b)}" r="3.5" fill="${CG}"/>`; }
  const bw=r>34?46:40; s+=sr(cx+3,cy+6,bw,20,CW,'#000')+sv(cx+bw+1,cy+22,dig,over?CR:CG,15,'end');
  return s;
}
function miniDial(cx,cy,r,val,max,dig,lim){ return dial(cx,cy,r,val,max,'',dig,null,null,null,lim); }
function apuDials(){
  const a=S.apu; let s=sv(560,306,'APU',CW,12,'middle');
  s+=dial(520,338,27,a.rpm,110,'',String(Math.round(a.rpm)),null,null,null,106)+dial(605,338,27,a.egt,1000,'',String(Math.round(a.egt)),null,null,null,750);
  s+=sv(528,376,'RPM',CW,11,'middle')+sv(613,376,'EGT',CW,11,'middle');
  return s;
}
function drawEICAS(){
  const el=$('#eicas'); el.setAttribute('viewBox','0 0 900 460');
  if(!P.dc){ el.innerHTML=sr(0,0,900,460,'none','#000'); return; }
  let s=sr(0,0,900,460,'none','#000')+`<g font-family='"B612 Mono",monospace'>`;
  // --- PRIMARY ---
  const bug=n1Bug(), band=(sw('cowlL')=='ON'||sw('cowlR')=='ON')&&(sw('wingL')=='ON'||sw('wingR')=='ON')?[55,68]:null;
  if(S.fms.n1Sel) s+=sv(115,16,S.fms.n1Sel,CC,13,'middle');
  for(const [i,cx] of [[0,52],[1,170]]){ const e=E[i];
    s+=dial(cx,62,36,e.n1,110,'N1',e.n1.toFixed(1),bug,S.thr[i]>.02?22+S.thr[i]*76:null,band,104,[[50,'5'],[100,'10']]);
    s+=dial(cx,150,32,e.itt,1000,'ITT',String(Math.round(e.itt)),null,null,null,880,[[500,'5'],[1000,'10']]);
    if(S.ac.gnd&&e.run&&S.thr[i]<.05) s+=sv(cx-22,32,'REV',CG,11,'middle'); }
  s+=sv(122,62,'N1',CW,13,'middle')+sv(122,77,'%',CW,12,'middle')+sv(122,150,'ITT',CW,13,'middle')+sv(122,165,'°C',CW,11,'middle');
  const ln=(y,l,u,a,b,d)=>sv(122,y-3,l,CW,12,'middle')+sv(122,y+11,u,CW,10,'middle')+sl(66,y,100,y-6,CW,1.4)+sl(144,y-6,178,y,CW,1.4)+sv(60,y+5,a,CG,15,'end')+sv(184,y+5,b,CG,15);
  s+=ln(222,'N2','%',E[0].n2.toFixed(1),E[1].n2.toFixed(1))+ln(262,'F.F','KG/H',String(Math.round(E[0].ff)),String(Math.round(E[1].ff)));
  // messages d'alerte : rouges puis ambre, 15 lignes par page
  const AL=S.msgs.filter(m=>m.c=='r').concat(S.msgs.filter(m=>m.c=='a'&&!S.boxA.has(m.t))), NP=15, pgN=Math.max(1,Math.ceil(AL.length/NP)); S.casPg=Math.min(S.casPg||0,pgN-1);
  let y=22; AL.slice(S.casPg*NP,S.casPg*NP+NP).forEach(m=>{ s+=sv(240,y,m.t,m.c=='r'?CR:CA,14); y+=16.5; });
  if(pgN>1) s+=sr(345,262,86,19,CA)+sv(388,277,'PAGE '+(S.casPg+1)+'/'+pgN,CA,12,'middle');
  if(S.msgs.some(m=>m.c=='a'&&S.boxA.has(m.t))) s+=sr(240,262,50,19,CA)+sv(265,277,'MSG',CA,12,'middle');
  s+=sr(2,2,896,456,'#9aa','none')+sl(450,2,450,458,'#9aa',1.5)+sl(2,288,450,288,'#9aa',1.5);
  s+=drawECL();
  // --- page système ---
  s+=pageSVG(S.page);
  // données permanentes
  const at=atmo(S.ac.alt), sat=Math.round(at.T), tat=Math.round(sat+Math.pow(S.ac.tas/100,2)*.5);
  s+=sl(450,432,898,432,'#9aa',1.2)+sl(600,432,600,458,'#9aa',1.2)+sl(740,432,740,458,'#9aa',1.2);
  s+=sv(460,445,'TAT',CW,11)+sv(492,445,String(tat),CG,11)+sv(530,445,'°C',CW,11)+sv(460,457,'SAT',CW,11)+sv(492,457,String(sat),CG,11)+sv(530,457,'°C',CW,11);
  s+=sv(670,452,utcStr().slice(0,5).replace(':',' H '),CG,15,'middle');
  s+=sv(752,452,'GW',CW,12)+sv(885,452,S.fms.zfw?String(Math.round(S.fms.zfw+S.fuel[0]+S.fuel[1])):'-----',S.fms.zfw?CG:CA,13,'end')+sv(888,452,'',CW,11);
  el.innerHTML=s+'</g>';
}
function drawECL(){
  const c=S.ecl; let s=''; const R=440, lead=(x1,x2,y,col)=>sl(x1,y-3,x2,y-3,col,1.2,'1 4');
  if(c.mode=='off') return sv(225,375,'C/L : appuyer sur C/L (pupitre)','#555',12,'middle');
  if(c.mode=='menu'){ s+=sv(12,308,'NORMAL CHECKLISTS',CW,13,'start',700);
    const st=clamp(c.sel-3,0,CL.length-7);
    CL.slice(st,st+7).forEach((l,k)=>{ const i=st+k, yy=328+k*17; if(i==c.sel) s+=sr(8,yy-13,R-4,17,CW); s+=sv(14,yy,l.n,c.done[l.id]?CG:CW,12)+(c.done[l.id]?sv(R-6,yy,'COMPLETE',CG,12,'end'):''); });
    return s; }
  const L=c.list, n=L.it.length; s+=sv(12,308,L.n,CW,13,'start',700);
  const st=clamp(c.idx-3,0,Math.max(0,n-7));
  L.it.slice(st,st+7).forEach((it,k)=>{ const i=st+k, yy=328+k*16.5, ss=c.st[i];
    const col = ss=='ok'?CG: ss=='skip'?CA : ss=='bad'?(blink()?CA:'#5a4000') : CW;
    if(i==c.idx) s+=sr(8,yy-12.5,R-4,16,CW);
    const rs=it[1].replace(/ ?xxx ?/g,'---'); s+=sv(14,yy,it[0],col,12)+sv(R-6,yy,rs,col,12,'end')+lead(14+it[0].length*7.3+4,R-6-rs.length*7.3-4,yy,col=='#5a4000'?col:'#bbb'); });
  if(c.idx>=n){ const ok=c.st.every(x=>x=='ok'); s+=sv(R-6,450,ok?'C/L COMPLETE':'C/L INCOMPLETE',ok?CW:CA,13,'end'); }
  else s+=sv(R-6,450,(c.idx+1)+'/'+n,'#888',11,'end');
  return s;
}
function gearBox(x,y,lbl){ const p=S.gearPos, t=p>.99?'DN':p<.01?'UP':'', c=p>.99?CG:p<.01?CW:CA; return (p>.01&&p<.99?sr(x,y,28,20,CA,'#4a3500'):sr(x,y,28,20,c,'#000'))+sv(x+14,y+15,t,c,12,'middle'); }
function pageSVG(p){
  const X=575; let s='';
  const title=t=>sv(730,22,t,CW,15,'middle',700);
  if(p=='STAT'){
    s+=sl(450,288,898,288,'#9aa',1.5);
    // messages STAT : verts (états) puis blancs, 15 lignes par page
    const SL=S.msgs.filter(m=>m.c=='g').concat(S.msgs.filter(m=>m.c=='w'&&!S.boxW.has(m.t))), NP=15, pgN=Math.max(1,Math.ceil(SL.length/NP)); S.statPg=Math.min(S.statPg||0,pgN-1);
    let y=22; SL.slice(S.statPg*NP,S.statPg*NP+NP).forEach(m=>{ s+=sv(460,y,m.t,m.c=='g'?CG:CW,13); y+=16.5; });
    if(pgN>1) s+=sr(540,262,86,19,CW)+sv(583,277,'PAGE '+(S.statPg+1)+'/'+pgN,CW,12,'middle');
    // vol, transpondeur
    s+=sv(730,24,'FLT',CW,13)+sv(775,24,S.fms.flt?S.fms.flt.replace(/^([A-Z]+)(\d+)(.*)$/,'$1 $2 $3').trim():'',CC,13);
    s+=sv(730,44,'ATC '+S.xpdr.side,CW,13)+(S.xpdr.mode=='STBY'?sv(790,44,'---- ----',CA,13):sv(790,44,S.xpdr.code,CG,13)+sv(840,44,S.xpdr.mode,CG,11));
    // gouverne de direction : arc NL / NR
    const cx=770, cy=116, rr=32, P=t=>[cx+rr*Math.cos(t*D2R), cy-rr*Math.sin(t*D2R)], p0=P(-140), p1=P(-40);
    s+=sv(770,96,'RUDDER',CW,12,'middle')+`<path d="M ${p0[0]} ${p0[1]} A ${rr} ${rr} 0 0 0 ${p1[0]} ${p1[1]}" stroke="${CW}" fill="none" stroke-width="2"/>`;
    for(const t of [-140,-115,-90,-65,-40]){ const q=P(t), q2=[cx+(rr-6)*Math.cos(t*D2R), cy-(rr-6)*Math.sin(t*D2R)]; s+=sl(q[0],q[1],q2[0],q2[1],CW,1.4); }
    { const t=-90+clamp(S.rud,-10,10)*5, q=P(t); s+=sl(cx+(q[0]-cx)*.35,cy+(q[1]-cy)*.35,q[0],q[1],CG,2.8); }
    s+=sv(732,128,'NL',CW,11,'middle')+sv(808,128,'NR',CW,11,'middle');
    // trim de profondeur : échelle verticale NU / ND
    const sx=870, sy0=92, sy1=182, sp=v=>sy1-(clamp(v,-2,10)+2)/12*(sy1-sy0), bad=S.fms.trim!=null&&!trimOk()&&S.ac.gnd;
    s+=sv(sx-4,78,'STAB',CW,12,'middle')+sl(sx,sy0,sx,sy1,CW,2)+sl(sx,sy0,sx+6,sy0,CW,2)+sl(sx,sy1,sx+6,sy1,CW,2)+sv(sx-8,sy0+4,'NU',CW,10,'end')+sv(sx-8,sy1+4,'ND',CW,10,'end');
    if(S.fms.trim!=null){ const g0=sp(S.fms.trim+.6), g1=sp(S.fms.trim-.6); s+=sr(sx-3,g0,6,g1-g0,'none','#1f7a3a'); }
    { const yy=sp(S.stab); s+=`<path d="M ${sx+3} ${yy} l 8 -10 h 16 v 20 h -16 z" stroke="${bad?CA:CG}" fill="#000" stroke-width="1.8"/>`+sv(sx+19,yy+5,Math.abs(S.stab).toFixed(0),bad?CA:CG,12,'middle'); }
    // trim d'ailerons (symbole) et volets
    s+=sv(735,218,'XX',CA,10,'middle')+`<rect x="748" y="210" width="44" height="12" rx="6" stroke="${CW}" fill="none" stroke-width="1.5"/>`+sv(805,218,'XX',CA,10,'middle');
    s+=sv(845,255,'FLAPS',CW,11,'middle')+sr(828,260,34,20,CW,'#000')+sv(845,275,flapLabel(),Math.abs(S.flapPos-FLAPDEG[sw('flaps')])>.5?CA:CG,13,'middle');
    // partie basse : APU, porte, pressurisation, train, carburant
    s+=apuDials()+sv(560,396,'DOOR '+(S.apu.rpm>0||sw('apuPwr')=='ON'?'OPEN':'CLSD'),CW,11,'middle');
    const pr=(yy,l,v,c=CG)=>sv(690,yy,l,CW,12)+sv(790,yy,v,c,12,'end');
    s+=pr(310,'C ALT',String(Math.round(S.cabAlt||0)))+pr(327,'RATE',String(Math.round(S.cabRate||0)))+pr(344,'DIFF P',(S.dp||0).toFixed(1))+pr(361,'ELEV',String(S.elev||0));
    s+=gearBox(836,330)+gearBox(812,384)+gearBox(860,384)+sv(851,378,'GEAR',CW,11,'middle');
    s+=sv(470,416,'L',CW,11)+sv(555,416,'FUEL QTY',CW,11,'middle')+sv(640,416,'R',CW,11,'end');
    s+=sv(470,429,String(Math.round(S.fuel[0])),CG,12)+sv(555,429,String(Math.round(S.fuel[0]+S.fuel[1])),CG,12,'middle')+sv(640,429,String(Math.round(S.fuel[1])),CG,12,'end');
    const bt=x=>sr(x,404,18,22,'#666','#000')+sv(x+9,420,'0',CG,11,'middle');
    s+=bt(690)+bt(710)+bt(740)+bt(760)+sv(735,398,'BRAKE',CW,9,'middle');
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
