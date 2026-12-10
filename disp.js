// chrono : celui du côté qui a le couplage (← CDB / OPL →) s'affiche sur l'EFIS (ND), à la place de l'heure UTC
window.cplChrono=function(){ const f=S.fcp||{}; const ch=S[f.cpl=='L'?'chrono':'chronoR']; if(!ch||!ch.shown) return null; const t=Math.floor(ch.t); return {txt:String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'),run:ch.run}; };
// ===== Écrans : PFD, ND, EICAS =====
const CG='#3dff7a', CC='#36d7ff', CA='#ffb000', CR='#ff3b3b', CW='#ffffff', CM='#ff5cf0', FONT='"B612 Mono",monospace';
const pfd=$('#pfd').getContext('2d'); let nd=$('#nd').getContext('2d');
// ND OPL : son propre écran (TERR propre à chaque côté). Même dessin que le ND CDB, seul le réglage TERR change.
const ndRc=(()=>{ let c=document.getElementById('ndR'); if(!c){ c=document.createElement('canvas'); c.id='ndR'; c.width=c.height=520; c.style.display='none'; document.body.appendChild(c); } return c; })(), ndL=nd, ndR=ndRc.getContext('2d');
function T(c,x,y,s,col=CW,sz=16,al='center',bl='middle'){ c.fillStyle=col; c.font=`${sz}px ${FONT}`; c.textAlign=al; c.textBaseline=bl; c.fillText(s,x,y); }
function Ln(c,x1,y1,x2,y2,col=CW,w=2){ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }

function draw(slow){
  drawPFD(); drawNDboth(); if(window.updateZoom) updateZoom(slow); if(window.eclZoomTick) eclZoomTick();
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
  // VFE next : double barre horizontale ambre à la vitesse max du cran de volets suivant
  { const FL=['0','1','2','3','FULL'], VFE={1:230,2:220,3:185,4:170}, i=FL.indexOf(sw('flaps')); if(!a.gnd&&i>=0&&i<4){ const y=yS(VFE[i+1]); Ln(c,sx+sw2-16,y-3,sx+sw2,y-3,CA,2.5); Ln(c,sx+sw2-16,y+3,sx+sw2,y+3,CA,2.5); } }
  if(['IAS','CLB','DES'].includes(f.vert)&&!f.mach){ const y=clamp(yS(f.spd),top+2,bot-2); c.fillStyle=CC; c.beginPath(); c.moveTo(sx+sw2,y); c.lineTo(sx+sw2+10,y-7); c.lineTo(sx+sw2+10,y+7); c.fill(); }
  c.restore();
  // repères de vitesse (dessinés hors du ruban pour que les lettres restent visibles) :
  // V1 « 1 », VR en losange, V2 « 2 » (cyan) ; F et S (blanc) pour les volets
  const inT=y=>y>top+4&&y<bot-4;
  const bug=(v,t,col)=>{ if(!v) return; const y=yS(v); if(!inT(y)) return; Ln(c,sx+sw2-12,y,sx+sw2+6,y,col,2.5); c.fillStyle='#000'; c.fillRect(sx+sw2+8,y-9,15,18); T(c,sx+sw2+15,y+1,t,col,15); };
  const vrB=v=>{ if(!v) return; const y=yS(v); if(!inT(y)) return; Ln(c,sx+sw2-12,y,sx+sw2+4,y,CC,2.5); c.strokeStyle=CC; c.lineWidth=2; c.fillStyle='#000'; c.beginPath(); c.moveTo(sx+sw2+6,y); c.lineTo(sx+sw2+14,y-8); c.lineTo(sx+sw2+22,y); c.lineTo(sx+sw2+14,y+8); c.closePath(); c.fill(); c.stroke(); };
  const fl=sw('flaps');
  if(a.gnd||a.alt<RWY.elev+400){ bug(S.spd.v1,'1',CC); vrB(S.spd.vr); bug(S.spd.v2,'2',CC); }
  else if(S.spd.v2&&a.alt<RWY.elev+3000) bug(S.spd.v2,'2',CC);
  if(!a.gnd&&S.spd.v2){ if(fl!='0'){ if(fl!='1') bug(S.spd.v2+15,'F',CW); bug(S.spd.v2+35,'S',CW); } else if(a.alt<RWY.elev+10000&&a.vs<300&&a.alt>RWY.elev+3000) bug(S.spd.v2+35,'F',CW); }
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
  T(c,ax+aw/2,top-10,S.dcp.std&&f.alt>=5000?'FL'+pad(Math.round(f.alt/100),3):String(f.alt),CC,15);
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
function drawNDboth(){ const tL=!!S.dcp.terr, tR=!!S.dcp.terrR;
  nd=ndL; drawND.tc=drawND.cL&&drawND.cL.tc; drawND.tt=drawND.cL?drawND.cL.tt:0; drawND.tk=drawND.cL&&drawND.cL.tk; drawND(); drawND.cL={tc:drawND.tc,tt:drawND.tt,tk:drawND.tk};
  if(tR===tL){ ndR.drawImage(ndL.canvas,0,0); return; }
  S.dcp.terr=tR; nd=ndR; drawND.tc=drawND.cR&&drawND.cR.tc; drawND.tt=drawND.cR?drawND.cR.tt:0; drawND.tk=drawND.cR&&drawND.cR.tk;
  try{ drawND(); } finally { drawND.cR={tc:drawND.tc,tt:drawND.tt,tk:drawND.tk}; S.dcp.terr=tL; nd=ndL; } }
function drawND(){
  const c=nd, a=S.ac, d=S.dcp, mode=d.nd; c.fillStyle='#000'; c.fillRect(0,0,520,520); if(!P.dc) return;
  const names=['VOR MAP','ROSE HSI','FMS MAP','FMS PLAN'];
  // en-tête comme sur le simulateur : WX / TERRAIN ON, gain, tilt (pas de 0,5), GCS ; UTC, TAS, GS (étiquettes bleues)
  const rdOn=sw('rdMode')=='WX'||sw('rdMode')=='MAP';
  T(c,12,16,d.terr?'TERRAIN ON':sw('rdMode')=='OFF'?'RADAR OFF':sw('rdMode')=='TEST'?'TEST':sw('rdMode'),CW,13,'left');
  if(rdOn&&!d.terr){ T(c,150,14,'G'+(S.gain>=0?'+':'')+S.gain,CW,13,'center'); T(c,240,16,'T'+(S.tilt>=0?'+':'')+S.tilt.toFixed(1),CW,13,'center'); if(pb('gcs')) T(c,330,16,'GCS  ON',CW,13,'center'); }
  { let x=12; const kv=(k,v)=>{ T(c,x,36,k,CC,13,'left'); x+=k.length*8.2+4; T(c,x,36,v,CW,13,'left'); x+=v.length*8.2+16; };
    const cc=window.cplChrono&&cplChrono(); kv(cc?'CHR':'UTC',cc?cc.txt:utcStr()); kv('TAS',String(Math.round(a.tas||0))); kv('GS',String(Math.round(a.gs||0))); }
  const fjr=(window.VOR1&&VOR1.p)||{x:0,y:0}, vorN=(window.VOR1&&VOR1.n)||'FJR', ng=(window.NDB&&NDB.F.NG)?NDB.F.NG.p:{x:0,y:0};
  const dist=p=>Math.hypot(p.x-a.x,p.y-a.y), brg=p=>wrap360(Math.atan2(p.x-a.x,p.y-a.y)/D2R);
  let ox=260, oy=mode==1?270:335, R=mode==1?175:250, up=a.hdg, plan=mode==3;
  const cpt=plan&&window.fmsCtrPt?fmsCtrPt():null;
  let ctr = plan ? ((ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi]&&!ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi].disc&&ROUTE[S.fms.ctr!=null?S.fms.ctr:S.fms.wi])||ROUTE.find(l=>!l.disc)||{p:{x:a.x,y:a.y}}).p : {x:a.x,y:a.y}; if(cpt) ctr=cpt.p;
  if(plan){ ox=260; oy=270; R=200; up=0; }
  const sc=R/d.range;
  // TERRAIN : grille de cases (vert clair/foncé selon le relief, jaune puis rouge quand le relief se rapproche de l'avion, bleu = mer)
  if(d.terr&&!plan&&window.W3D&&W3D.elev){ const now=performance.now(); if(!drawND.tc||now-drawND.tt>900||drawND.tk!==mode+'|'+d.range){ drawND.tt=now; drawND.tk=mode+'|'+d.range;
      const cv=drawND.tc||(drawND.tc=document.createElement('canvas')); cv.width=520; cv.height=520; const g=cv.getContext('2d'), cs=9, cells=[], r=up*D2R; let emx=-1e9, emn=1e9;
      for(let py=44;py<456;py+=cs) for(let px=0;px<520;px+=cs){ const qx=px+cs/2-ox, qy=py+cs/2-oy; if(Math.hypot(qx,qy)>R) continue; const X=qx/sc, Y=-qy/sc;
        const wx=ctr.x+X*Math.cos(r)+Y*Math.sin(r), wy=ctr.y-X*Math.sin(r)+Y*Math.cos(r), ll=xyToLL({x:wx,y:wy}), e=W3D.elev(ll.lat,ll.lon)*3.281; cells.push([px,py,e]); if(e>0){ emx=Math.max(emx,e); emn=Math.min(emn,e); } }
      const A=a.alt||0, lvl=e=>e<=0?'sea':e>A-500?'R':e>A-2000?'Y':(e>=emn+(emx-emn)*.55?'G':e>=emn+(emx-emn)*.18?'g':'');
      const COL={sea:'#1d45e0',R:'#ff2b2b',Y:'#ffd21a',G:'#3fd94a',g:'#1f8f2a'}; let worst='';
      for(const [px,py,e] of cells){ const k=lvl(e); if(!k) continue; if(k=='R'||(k=='Y'&&worst!='R')) worst=k; g.fillStyle=COL[k]; g.fillRect(px+1,py+1,cs-2,cs-2); }
      drawND.tinfo={mx:emx,mn:emn,worst}; }
    c.save(); c.globalAlpha=.9; c.drawImage(drawND.tc,0,0); c.restore();
    const ti=drawND.tinfo||{}; if(ti.mx>0){ const cl=ti.worst=='R'?CR:ti.worst=='Y'?'#ffd21a':CG; T(c,410,54,'TERR',CC,13,'center'); c.strokeStyle=CW; c.lineWidth=1.5; c.strokeRect(388,62,44,38); Ln(c,388,81,432,81,CW,1);
      T(c,410,72,pad(Math.round(ti.mx/100),3),cl,13,'center'); T(c,410,91,pad(Math.max(0,Math.round(ti.mn/100)),3),cl,13,'center'); } }
  const P2=p=>{ const dx=p.x-ctr.x, dy=p.y-ctr.y, r=up*D2R; return [ox+(dx*Math.cos(r)-dy*Math.sin(r))*sc, oy-(dx*Math.sin(r)+dy*Math.cos(r))*sc]; };
  c.save(); c.beginPath(); c.rect(0,44,520,410); c.clip();
  // rose / arc
  c.strokeStyle=CW; c.lineWidth=2;
  if(mode==1||plan){ c.beginPath(); c.arc(ox,oy,R,0,7); c.stroke(); }
  else { c.beginPath(); c.arc(ox,oy,R,(-90-50)*D2R,(-90+50)*D2R); c.stroke(); c.beginPath(); c.arc(ox,oy,R/2,0,7); c.stroke(); }
  for(let g=0; g<360; g+=5){ const ang=(g-up-90)*D2R; if(!plan && mode!=1 && Math.abs(angDiff(g,up))>50) continue; const l=g%10==0?12:6;
    Ln(c,ox+R*Math.cos(ang),oy+R*Math.sin(ang),ox+(R-l)*Math.cos(ang),oy+(R-l)*Math.sin(ang),CW,1.5);
    if(g%30==0){ const s=g==0?'N':g==90?'E':g==180?'S':g==270?'W':String(g/10); T(c,ox+(R-26)*Math.cos(ang),oy+(R-26)*Math.sin(ang),s,CW,15); } }
  // radar météo : petit trait orangé qui balaie l'arc pour montrer le balayage de l'antenne
  if(rdOn&&!d.terr&&!plan&&mode!=1&&P.ac!==false){ const t=performance.now()/1000, ph=(t%4.4)/4.4, sw2=ph<.5?ph*2:2-ph*2, ang=(-90-60+120*sw2)*D2R;
    Ln(c,ox+(R+2)*Math.cos(ang),oy+(R+2)*Math.sin(ang),ox+(R-11)*Math.cos(ang),oy+(R-11)*Math.sin(ang),'#d98a2b',2.5); }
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
  if(mode>=2){ const g=navGuide(); if(g){ T(c,470,62,g.w.n,CW,13,'right'); T(c,508,62,pad(g.trk),CG,13,'right'); T(c,508,80,g.d.toFixed(1)+' NM',CG,13,'right');
      if(a.gs>30){ const ts=new Date(S.utc0+(S.simT+g.d/a.gs*3600)*1000).toISOString().slice(11,16); T(c,508,98,ts,CG,13,'right'); } }
    T(c,430,412,'RNP',CC,12,'center'); T(c,490,412,'ANP',CC,12,'center'); T(c,430,430,'1.00',CW,12,'center'); T(c,490,430,'0.10',CW,12,'center'); }
  // vent (direction/force) avec flèche, sous le bloc de navigation gauche
  if(!a.gnd||a.gs>5){ const w=a.alt>8000?{d:270,s:Math.round(18+Math.min(20,(a.alt-8000)/1000))}:(window.VD&&VDP[VD.ph]&&/des|app|ils|land|park|deb/.test(VDP[VD.ph].id)?{d:250,s:8}:{d:300,s:10});
    T(c,12,120,pad(w.d)+'/'+w.s,CC,14,'left'); const an=(w.d+180-up-90)*D2R, cx=34, cy=144; c.strokeStyle=CC; c.lineWidth=2.5; c.beginPath(); c.moveTo(cx-14*Math.cos(an),cy-14*Math.sin(an)); c.lineTo(cx+14*Math.cos(an),cy+14*Math.sin(an)); c.stroke();
    c.beginPath(); c.moveTo(cx+14*Math.cos(an),cy+14*Math.sin(an)); c.lineTo(cx+14*Math.cos(an)-7*Math.cos(an-.5),cy+14*Math.sin(an)-7*Math.sin(an-.5)); c.moveTo(cx+14*Math.cos(an),cy+14*Math.sin(an)); c.lineTo(cx+14*Math.cos(an)-7*Math.cos(an+.5),cy+14*Math.sin(an)-7*Math.sin(an+.5)); c.stroke(); }
  if(d.tcas) T(c,12,400,'TCAS · pas de trafic',CC,12,'left');
  // fréquences
  const r=S.rtu; c.fillStyle='#000'; c.fillRect(0,456,520,64); c.strokeStyle=CW; c.lineWidth=1.5; Ln(c,6,458,514,458,CW,1.5); Ln(c,260,458,260,518,CW,1.5);
  const row=(x,y,a1,l,a2)=>{ T(c,x,y,a1,CG,12,'left'); T(c,x+72,y,l,CW,11,'left'); T(c,x+118,y,a2,CW,12,'left'); };
  row(10,474,r.com[0],'COM1',r.com[1]); row(10,492,r.nav[0],'NAV1',r.nav[1]); row(10,510,r.adf[0],'ADF1',r.adf[1]);
  { const yy={COM:474,NAV:492,ADF:510}[r.sel]; if(yy){ c.strokeStyle=CW; c.lineWidth=1.5; c.strokeRect(124,yy-9,76,18); } }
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
  // menu comme sur le simulateur : en tête la liste précédente soulignée, puis les listes suivantes, la sélection encadrée
  if(c.mode=='menu'){ const hd=c.sel>0?CL[c.sel-1].n.replace(/ \(.*\)$/,''):'NORMAL CHECKLISTS';
    s+=sv(40,311,hd,CW,14,'start',700)+sl(8,318,R+2,318,CW,2);
    CL.slice(c.sel,c.sel+8).forEach((l,k)=>{ const yy=337+k*16; if(k==0) s+=sr(6,yy-13,R-2,18,CW,'none',2);
      s+=sv(40,yy+1,l.n.replace(/ \(.*\)$/,''),CW,13.5,'start',700); });
    return s; }
  const L=c.list, n=L.it.length; s+=sv(40,311,L.n.replace(/ \(.*\)$/,''),CW,14,'start',700)+sl(8,318,R+2,318,CW,2);
  const st=clamp(c.idx-3,0,Math.max(0,n-7));
  L.it.slice(st,st+7).forEach((it,k)=>{ const i=st+k, yy=335+k*16, ss=c.st[i];
    const col = ss=='ok'?CG: ss=='skip'?CA : ss=='bad'?(blink()?CA:'#5a4000') : CW;
    if(i==c.idx) s+=sr(6,yy-13,R-2,17,CW,'none',2);
    const rs=it[1].replace(/ ?xxx ?/g,'---'); s+=sv(14,yy,it[0],col,12.5,'start',700)+sv(R-6,yy,rs,col,12.5,'end',700); });
  if(c.idx>=n){ const ok=c.st.every(x=>x=='ok'); s+=sv(R-6,450,ok?'C/L COMPLETE':'C/L INCOMPLETE',ok?CW:CA,13,'end'); }
  else s+=sv(R-6,450,(c.idx+1)+'/'+n,'#888',11,'end');
  return s;
}
function gearBox(x,y,lbl){ const p=S.gearPos, t=p>.99?'DN':p<.01?'UP':'', c=p>.99?CG:p<.01?CW:CA; return (p>.01&&p<.99?sr(x,y,28,20,CA,'#4a3500'):sr(x,y,28,20,c,'#000'))+sv(x+14,y+15,t,c,12,'middle'); }
function pageSVG(p){
  const X=575; let s='';
  const title=t=>sv(672,26,t,'#d8f0ff',15,'middle',700);
  if(p=='STAT'){
    s+=sl(450,288,898,288,'#9aa',1.5);
    // messages STAT : verts (états) puis blancs, 15 lignes par page
    const SL=S.msgs.filter(m=>m.c=='g').concat(S.msgs.filter(m=>m.c=='w'&&!S.boxW.has(m.t))), NP=15, pgN=Math.max(1,Math.ceil(SL.length/NP)); S.statPg=Math.min(S.statPg||0,pgN-1);
    let y=22; SL.slice(S.statPg*NP,S.statPg*NP+NP).forEach(m=>{ s+=sv(460,y,m.t,m.c=='g'?CG:CW,13); y+=16.5; });
    if(pgN>1) s+=sr(540,262,86,19,CW)+sv(583,277,'PAGE '+(S.statPg+1)+'/'+pgN,CW,12,'middle');
    // vol, transpondeur
    s+=sv(730,24,'FLT',CW,13)+sv(775,24,S.fms.flt?S.fms.flt.replace(/^([A-Z]+)(\d+)(.*)$/,'$1 $2 $3').trim():'',CC,13);
    s+=sv(730,44,'ATC '+S.xpdr.side,CW,13)+sr(786,31,44,18,CG,'#000')+sv(808,45,S.xpdr.code,CG,13,'middle')+sv(838,45,S.xpdr.mode=='STBY'?'STBY':S.xpdr.mode,CG,13);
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
    { const yy=sp(S.stab); s+=`<path d="M ${sx+3} ${yy} l 8 -10 h 16 v 20 h -16 z" stroke="${bad?CA:CG}" fill="#000" stroke-width="1.8"/>`+sv(sx+19,yy+5,String(Math.abs(Math.round(S.stab))),bad?CA:CG,12,'middle'); }
    // trim d'ailerons (symbole) et volets
    s+=sv(735,218,'XX',CA,10,'middle')+`<rect x="748" y="210" width="44" height="12" rx="6" stroke="${CW}" fill="none" stroke-width="1.5"/>`+sv(805,218,'XX',CA,10,'middle');
    { const fd=S.flapPos, t=fd*D2R*1.4, x0=800, y0=238, fx=x0+44, ok=Math.abs(S.flapPos-FLAPDEG[sw('flaps')])<.5;
      s+=`<path d="M ${x0} ${y0} q 0 -10 14 -12 h 30 v 18 h -30 q -14 -1 -14 -6 z" stroke="${CW}" fill="none" stroke-width="2.2"/>`+`<path d="M ${fx} ${y0-12} l ${22*Math.cos(t)} ${10+22*Math.sin(t)} h ${-4} l ${-18*Math.cos(t)} ${-4-18*Math.sin(t)} z" stroke="${ok?CW:CA}" fill="none" stroke-width="2.2"/>`;
      if(fd>.5) s+=sv(fx+16,y0+30,flapLabel(),ok?CG:CA,12,'middle'); }
    // partie basse : APU, porte, pressurisation, train, carburant
    s+=apuDials()+sv(560,396,'DOOR '+(S.apu.rpm>0||sw('apuPwr')=='ON'?'OPEN':'CLSD'),CW,11,'middle');
    const pr=(yy,l,v,c=CG)=>sv(690,yy,l,CW,12)+sv(790,yy,v,c,12,'end');
    s+=pr(310,'C ALT',String(Math.round(S.cabAlt||0)))+pr(327,'RATE',String(Math.round(S.cabRate||0)))+pr(344,'DIFF P',(S.dp||0).toFixed(1))+pr(361,'ELEV',String(S.elev||0));
    s+=gearBox(836,340)+gearBox(806,372)+gearBox(866,372)+sv(851,388,'GEAR',CW,11,'middle');
    s+=sv(470,416,'L',CW,11)+sv(555,416,'FUEL QTY',CW,11,'middle')+sv(640,416,'R',CW,11,'end');
    s+=sv(470,429,String(Math.round(S.fuel[0])),CG,12)+sv(555,429,String(Math.round(S.fuel[0]+S.fuel[1])),CG,12,'middle')+sv(640,429,String(Math.round(S.fuel[1])),CG,12,'end');
    const bt=x=>`<path d="M ${x-8} 410 q 8 -7 16 0 M ${x-8} 428 q 8 7 16 0" stroke="${CG}" fill="none" stroke-width="1.8"/>`+sv(x,424,'01',CG,11,'middle');
    s+=bt(812)+bt(834)+bt(862)+bt(884);
  }
  else if(p=='ENG'){ s+=title('ENGINE');
    s+=sl(762,80,762,410,CW,2);
    // carburant utilisé
    s+=sv(625,96,'F. USED',CW,13,'middle')+sv(625,114,'KG',CW,11,'middle')+sl(545,110,592,101,CW,2)+sl(658,101,705,110,CW,2)+sv(540,116,String(Math.round(E[0].used)),CG,14,'end')+sv(710,116,String(Math.round(E[1].used)),CG,14);
    // quantité d'huile (rouge en bas d'échelle), pression (rouge bas, ambre haut)
    const gd=(cx,cy,v,max,lo,hi,txt,col)=>{ const A0=200,A1=-10, ang=x=>A0-clamp(x,0,max)/max*(A0-A1); let g=`<path d="${arcP(cx,cy,30,A0,A1)}" stroke="${CW}" fill="none" stroke-width="2.2"/>`;
      if(lo) g+=`<path d="${arcP(cx,cy,30,A0,ang(lo))}" stroke="${CR}" fill="none" stroke-width="5"/>`; if(hi) g+=`<path d="${arcP(cx,cy,30,ang(hi),A1)}" stroke="#ffd21a" fill="none" stroke-width="5"/>`;
      const t=ang(v)*D2R; g+=sl(cx,cy+6,cx+27*Math.cos(t),cy+6-27*Math.sin(t),col,2.4)+sv(cx+14,cy+24,txt,col,14,'middle'); return g; };
    const oq=[9.7,9.8];
    for(const i of [0,1]){ const x=i?700:548, e=E[i], lowP=e.oilP<25;
      s+=gd(x,180,oq[i],12,3,0,oq[i].toFixed(1),CG)+gd(x,262,e.oilP,120,25,95,String(Math.round(e.oilP)),lowP?CR:CG); }
    s+=sv(625,160,'OIL',CW,13,'middle')+sv(625,205,'QT',CW,12,'middle')+sv(625,262,'PSI',CW,12,'middle');
    s+=sv(625,320,'°C',CW,12,'middle')+sl(560,326,600,320,CW,2)+sl(650,320,690,326,CW,2)+sv(555,332,String(Math.round(E[0].oilT)),CG,14,'end')+sv(695,332,String(Math.round(E[1].oilT)),CG,14);
    // vannes de démarrage (SCV)
    for(const i of [0,1]){ const x=i?705:545, open=E[i].starter, c=S.air[i?'stR':'stL']>0?CG:CW, vc=open?CG:CW;
      s+=sl(x-28,380,x-12,380,c,3)+sl(x+12,380,x+30,380,c,3)+(i?sl(x-28,380,x-28,402,c,3):sl(x+30,380,x+30,402,c,3));
      s+=`<circle cx="${x}" cy="380" r="12" stroke="${vc}" fill="none" stroke-width="2.4"/>`+(open?sl(x-12,380,x+12,380,vc,2.4):sl(x,368,x,392,vc,2.4));
      s+=i?sv(x-30,418,Math.round(S.air.stR)+' PSI',CG,12):sv(x+30,418,'PSI '+Math.round(S.air.stL),CG,12,'end'); }
    // vibrations
    const vib=(y,l,a,b)=>sv(830,y,l,CW,12,'middle')+sl(812,y+8,848,y+8,CW,2)+sl(830,y+8,830,y+18,CW,2)+sv(808,y+26,a,CG,15,'end')+sv(852,y+26,b,CG,15);
    const vb=i=>E[i].run?(0.2+E[i].n1/400).toFixed(1):'0.0';
    s+=vib(100,'VIB  (N1)',vb(0),vb(1))+vib(165,'VIB  (N2)',vb(0),vb(1));
  }
  else if(p=='AIR'){ s+=title('AIR')+sv(672,52,'CABIN  TEMP',CW,13,'middle')+sv(672,70,Math.round(S.cabT||18)+' °C',CW,13,'middle');
    // sources et circuits : l'APU alimente le collecteur gauche par l'APU LCV, l'ISOL relie gauche et droite
    const eL=E[0].run&&pb('b10L'), eR=E[1].run&&pb('b10R'), apuO=pb('apuLcv')&&S.apu.st=='avail', iso=pb('b10Iso');
    const sL=eL||apuO||(iso&&eR), sR=eR||(iso&&(eL||apuO)), man=sL||sR;
    const pk=[sw('packL')=='ON'&&sL, sw('packR')=='ON'&&sR];
    const v=(x,y,open,col,vert)=>`<circle cx="${x}" cy="${y}" r="11" stroke="${CW}" fill="#000" stroke-width="2.2"/>`+(open?(vert?sl(x,y-11,x,y+11,col,3):sl(x-11,y,x+11,y,col,3)):(vert?sl(x-11,y,x+11,y,CW,2.2):sl(x,y-11,x,y+11,CW,2.2)));
    s+=sv(590,98,'COCKPIT',CW,13,'middle')+sv(760,98,'CABIN',CW,13,'middle')+sv(490,142,'RAM',CW,12)+sv(490,158,'AIR',CW,12);
    for(const [i,x] of [[0,590],[1,760]]){ const c=pk[i]?CG:CW, sup=(i?sR:sL)?CG:CW;
      s+=sl(x,106,x,212,c,4)+sl(x,258,x,300,sup,4)+sr(x-36,132,72,26,CW,'#000')+sv(x,150,(pk[i]?(i?22:21):Math.round(S.cabT||18))+' °C',CW,12,'middle');
      s+=sr(x-42,212,84,46,pk[i]?CG:CW,'#000')+sv(x,230,'PACK '+(i+1),pk[i]?CG:CW,12,'middle')+sv(x,250,(pk[i]?31:0)+'  PSI',CW,12,'middle'); }
    s+=sl(502,165,502,190,CW,3)+sl(502,190,540,190,CW,3)+v(548,190,pb('ramAir'),CG)+sl(559,190,590,190,CW,3);
    // collecteur
    const yM=300, cL=sL?CG:CW, cR=sR?CG:CW;
    s+=sl(551,yM,640,yM,cL,4)+sl(700,yM,807,yM,cR,4)+v(670,yM,iso,iso&&man?CG:CW)+sl(640,yM,659,yM,cL,4)+sl(681,yM,700,yM,cR,4);
    s+=sr(600,yM-18,40,36,CW,'#000')+sv(620,yM-3,String(sL?Math.max(30,Math.round(S.air.pL)):0),sL?CG:CW,12,'middle')+sv(620,yM+12,'PSI',CW,11,'middle');
    s+=sr(705,yM-18,40,36,CW,'#000')+sv(725,yM-3,String(sR?Math.max(30,Math.round(S.air.pR)):0),sR?CG:CW,12,'middle')+sv(725,yM+12,'PSI',CW,11,'middle');
    s+=v(540,yM,eL,CG)+v(818,yM,eR,CG);
    const nac=(x,fl)=>`<path d="M ${x} ${yM-22} h ${fl*34} q ${fl*8} 0 ${fl*8} 14 v 16 q 0 10 ${-fl*10} 12 l ${-fl*4} 22 h ${-fl*20} l ${-fl*4} -22 q ${-fl*8} -2 ${-fl*8} -12 v -16 q 0 -14 ${fl*8} -14 z" stroke="${CW}" fill="none" stroke-width="2"/>`;
    s+=nac(470,1)+nac(888,-1)+sv(478,yM-6,'SCV',CW,11)+sv(880,yM-6,'SCV',CW,11,'end')+sl(512,yM,529,yM,eL?CG:CW,3)+sl(829,yM,850,yM,eR?CG:CW,3);
    s+=sl(655,yM,655,330,apuO?CG:CW,4)+v(655,342,apuO,CG,true)+sl(655,353,655,372,apuO?CG:CW,4);
    s+=`<path d="M 627 372 h 42 l 14 12 v 14 h -56 z" stroke="#6fb3e6" fill="none" stroke-width="2"/>`+sv(652,392,'APU',CW,12,'middle');
    const pr=(yy,l,vv)=>sv(760,yy,l,CW,12)+sv(870,yy,vv,CG,13,'end');
    s+=pr(352,'C  ALT',String(Math.round(S.cabAlt||0)))+pr(370,'RATE',String(Math.round(S.cabRate||0)))+pr(388,'DIFF  P',(S.dp||0).toFixed(1))+pr(406,'ELEV',String(S.elev||0));
  }
  else if(p=='HYD'){ s+=title('HYDRAULIC');
    const sys=['1','3','2'], idx=[0,2,1];
    idx.forEach((k,j)=>{ const x=560+j*112, pr=S.hyd[k], c=pr>1500?CG:CW; s+=sv(x,62,'SYS '+sys[j],CW,13,'middle')+sr(x-36,70,72,24,c,'#000')+sv(x,87,String(Math.round(pr/50)*50),pr>1500?CG:CA,14,'middle')+sv(x,108,'PSI',CW,11,'middle')+sl(x,115,x,240,c,4); });
    const pmp=(x,l,on)=>sr(x-22,250,44,30,on?CG:CW,'#000')+sv(x,270,l,on?CG:CW,12,'middle');
    s+=pmp(540,'1A',E[0].n2>45)+pmp(580,'1B',S.hyd[0]>1500&&sw('h1B')!='OFF')+pmp(652,'3A',sw('h3A')=='ON')+pmp(692,'3B',sw('h3B')!='OFF'&&S.hyd[2]>1500)+pmp(764,'2A',E[1].n2>45)+pmp(804,'2B',sw('h2B')!='OFF'&&S.hyd[1]>1500);
    s+=sv(560,330,'IB BRAKE',CW,12,'middle')+sv(560,348,String(Math.round(S.hyd[2]/50)*50),S.hyd[2]>1500?CG:CA,13,'middle')+sv(784,330,'OB BRAKE',CW,12,'middle')+sv(784,348,String(Math.round(S.hyd[1]/50)*50),S.hyd[1]>1500?CG:CA,13,'middle');
  }
  else if(p=='ELAC'){ s+=title('AC  ELECTRICAL');
    const ac=P.ac, pill=(cx,y,w,l,on)=>`<rect x="${cx-w/2}" y="${y}" width="${w}" height="24" rx="12" stroke="${on?CG:CW}" fill="#000" stroke-width="2.2"/>`+sv(cx,y+17,l,CW,13,'middle');
    const ln=(x1,y1,x2,y2,on)=>sl(x1,y1,x2,y2,on?CG:CW,on?4:3);
    s+=ln(560,108,560,345,ac)+ln(795,108,795,345,ac)+ln(560,345,795,345,ac)+ln(672,345,672,365,P.apuG||P.gpu)+ln(560,365,560,345,P.g1)+ln(795,365,795,345,P.g2);
    s+=ln(590,193,590,214,ac)+ln(590,214,640,214,ac)+ln(745,214,770,214,ac)+ln(770,214,770,193,ac)+ln(730,158,730,170,ac);
    s+=pill(560,84,140,'UTIL  BUS  1',ac&&!P.shed)+pill(795,84,140,'UTIL  BUS  2',ac&&!P.shed)+pill(690,134,140,'SERV  BUS',ac||sw('serv')=='ON')+pill(560,170,140,'BUS  1',ac)+pill(795,170,140,'BUS  2',ac)+pill(690,203,140,'ESS  BUS',ac);
    const box=(cx,on,kva,v,hz)=>sr(cx-34,365,68,52,CW,'#000')+sv(cx+26,382,kva+' KVA',on?CG:CW,11,'end')+sv(cx+26,397,v+'  V',on?CG:CW,11,'end')+sv(cx+26,412,hz+' HZ',on?CG:CW,11,'end');
    s+=box(560,P.g1,P.g1?12:0,E[0].run?115:0,E[0].run?400:0)+box(672,P.apuG||P.gpu,(P.apuG||P.gpu)?8:0,(S.apu.st=='avail'||S.gpuAv)?115:0,(S.apu.st=='avail'||S.gpuAv)?400:0)+box(795,P.g2,P.g2?12:0,E[1].run?115:0,E[1].run?400:0);
    s+=sv(560,430,'GEN1',E[0].run?CG:CW,12,'middle')+sv(795,430,'GEN2',E[1].run?CG:CW,12,'middle')+sv(672,430,P.gpu?'EXT':'GEN',P.apuG||P.gpu?CG:CW,12,'middle');
  }
  else if(p=='ELDC'){ s+=title('DC  ELECTRICAL');
    const dc=P.ac?28:0, pill=(cx,y,w,l,on)=>`<rect x="${cx-w/2}" y="${y}" width="${w}" height="20" rx="10" stroke="${on?CG:CW}" fill="#000" stroke-width="2"/>`+sv(cx,y+15,l,CW,12,'middle');
    const ln=(x1,y1,x2,y2,on)=>sl(x1,y1,x2,y2,on?CG:CW,on?4:2.5);
    const tr=[['AC BUS 1','TRU 1',31,493],['AC BUS 2','TRU 2',40,580],['AC SERV','SERV',11,655],['AC BUS 2','ESS 2',50,730],['AC ESS','ESS 1',50,840]];
    for(const [h,l,a,x] of tr){ s+=sv(x,52,h.split(' ').slice(0,1)[0],CW,11,'middle')+sv(x,65,h.split(' ').slice(1).join(' '),CW,11,'middle')+sr(x-28,72,56,48,dc?CG:CW,'#000')+sv(x,86,l,CW,11,'middle')+sv(x+22,100,dc+'V',dc?CG:CW,11,'end')+sv(x+22,114,(dc?a:0)+'A',dc?CG:CW,11,'end'); }
    s+=ln(493,120,493,300,dc)+ln(580,120,580,300,dc)+ln(655,120,655,320,dc||P.bat)+ln(730,120,730,240,dc||P.bat)+ln(840,120,840,240,dc||P.bat);
    s+=pill(540,150,70,'BUS 1',dc)+pill(540,178,70,'BUS 2',dc)+pill(540,206,70,'UTIL 1',dc)+pill(540,234,70,'UTIL 2',dc)+ln(730,240,840,240,dc||P.bat)+pill(785,150,70,'ESS',dc||P.bat)+pill(785,230,70,'BAT',P.bat);
    s+=sv(690,262,'ESS',CW,10,'middle')+sv(690,273,'TIE',CW,10,'middle')+sv(505,312,'TIE 1',CW,10,'middle')+sv(575,312,'TIE 2',CW,10,'middle')+ln(493,300,655,300,dc)+pill(735,312,70,'SERV',dc||sw('serv')=='ON');
    const bat=(y,l,v,a)=>sr(465,y,44,36,P.bat?CG:CW,'#000')+sv(487,y+15,l.split(' ')[0],CW,10,'middle')+sv(487,y+28,'BAT',CW,10,'middle')+ln(509,y+18,600,y+18,P.bat)+sr(600,y,44,36,CW,'#000')+sv(640,y+15,v.toFixed(0)+' V',CG,11,'end')+sv(640,y+29,a+' A',CG,11,'end')+ln(644,y+18,690,y+18,P.bat)+pill(730,y+8,80,l,P.bat)+ln(770,y+18,800,y+18,P.bat);
    s+=bat(340,'APU BAT',P.bat?P.v+1:0,P.ac?4:2)+bat(385,'MAIN BAT',P.bat?P.v:0,P.ac?8:3)+sl(800,240,800,403,P.bat?CW:'#555',3);
  }
  else if(p=='FUEL'){ s+=title('FUEL');
    s+=sv(560,64,'FUEL QTY',CW,12,'middle')+sv(560,82,Math.round(S.fuel[0]+S.fuel[1])+' KG',CG,15,'middle')+sv(790,64,'F. USED',CW,12,'middle')+sv(790,82,Math.round(E[0].used+E[1].used+S.fuelUsedApu)+' KG',CG,15,'middle');
    const tk=(x,i)=>`<path d="M ${x-70} 130 h 140 v 90 h -140 z" stroke="${CW}" fill="none" stroke-width="2"/>`+sv(x,170,String(Math.round(S.fuel[i])),CG,16,'middle')+sv(x,196,'-15 °C',CG,12,'middle');
    s+=tk(560,0)+tk(790,1);
    const pp=(x,on,l)=>`<circle cx="${x}" cy="260" r="12" stroke="${on?CG:CW}" fill="#000" stroke-width="2.2"/>`+sv(x,290,l,on?CG:CW,12,'middle');
    s+=pp(560,sw('fuelPL')=='ON','L PUMP')+pp(790,sw('fuelPR')=='ON','R PUMP')+sl(572,260,778,260,pb('fuelX')?CG:CW,pb('fuelX')?4:2)+sv(675,250,'XFLOW',pb('fuelX')?CG:CW,12,'middle');
  }
  else if(p=='FCTL'){ s+=title('FLIGHT  CONTROLS');
    const ail=Math.round(S.stick.x*20), elv=Math.round(-S.stick.y*20), sp=Math.round(S.spoil||0), fl=Math.round(S.flapPos);
    const ptr=(x,y,v,left)=>left?`<path d="M ${x} ${y} h 22 l 8 10 l -8 10 h -22 z" stroke="${CG}" fill="#000" stroke-width="2"/>`+sv(x+12,y+15,String(Math.abs(v)),CG,12,'middle'):`<path d="M ${x+30} ${y} h -22 l -8 10 l 8 10 h 22 z" stroke="${CG}" fill="#000" stroke-width="2"/>`+sv(x+18,y+15,String(Math.abs(v)),CG,12,'middle');
    const br=(x,y,h,fl)=>`<path d="M ${x-fl*5} ${y} h ${fl*5} v ${h} h ${-fl*5}" stroke="${CW}" fill="none" stroke-width="2"/>`;
    s+=sv(500,60,'AIL',CW,12,'middle')+sv(845,60,'AIL',CW,12,'middle')+ptr(470,80-ail/2,ail,true)+br(512,68,44,1)+ptr(842,80+ail/2,ail,false)+br(835,68,44,-1);
    for(let k=0;k<4;k++){ s+=sl(530+k*28,92-k*6,548+k*28,92-k*6,CW,3)+sl(800-k*28,92-k*6,818-k*28,92-k*6,CW,3); }
    const wing=fl=>`<path d="M 672 ${118} ${fl<0?'h -18 l -150 64 v 32 l 14 0 l 136 -30 v -66 z':'h 18 l 150 64 v 32 l -14 0 l -136 -30 v -66 z'}" stroke="${CW}" fill="none" stroke-width="2"/>`;
    s+=wing(-1)+wing(1);
    const bx=(x,y,v)=>sr(x-14,y,28,18,CG,'#000')+sv(x,y+14,String(v),CG,11,'middle');
    s+=bx(560,150,sp)+bx(592,138,sp)+bx(624,126,sp)+bx(650,126,sp)+bx(694,126,sp)+bx(720,126,sp)+bx(752,138,sp)+bx(784,150,sp);
    s+=`<path d="M 580 178 l 70 -14 v 14 l -70 14 z" stroke="${CG}" fill="none" stroke-width="2"/>`+sv(625,182,String(fl),CG,11,'middle')+`<path d="M 764 178 l -70 -14 v 14 l 70 14 z" stroke="${CG}" fill="none" stroke-width="2"/>`+sv(719,182,String(fl),CG,11,'middle');
    s+=sv(560,252,'ELEV',CW,12,'middle')+sv(785,252,'ELEV',CW,12,'middle')+ptr(530,262+elv/2,elv,true)+br(568,252,38,1)+ptr(786,262+elv/2,elv,false)+br(780,252,38,-1);
    s+=`<path d="M 600 290 l 72 -30 l 72 30 v 6 h -144 z" stroke="${CW}" fill="none" stroke-width="2"/>`;
    s+=sv(672,318,'RUDDER',CW,12,'middle')+`<path d="M 650 330 v -6 h 44 v 6" stroke="${CW}" fill="none" stroke-width="2"/>`+(()=>{ const rd=(S.rud||0)+(S.pedal||0)*30, dx=clamp(rd,-30,30)*1.2; return `<path d="M ${660+dx} 338 l 12 -10 l 12 10 v 16 h -24 z" stroke="${CG}" fill="#000" stroke-width="2"/>`+sv(672+dx,350,String(Math.round(Math.abs(rd))),CG,12,'middle'); })();
    const sx=640, y0=372, y1=420, spv=v=>y1-(clamp(v,-2,10)+2)/12*(y1-y0);
    s+=sv(672,366,'STAB',CW,11,'middle')+sl(sx,y0,sx,y1,CW,2)+sv(sx-6,y0+4,'NU',CW,9,'end')+sv(sx-6,y1+4,'ND',CW,9,'end')+`<path d="M ${sx+2} ${spv(S.stab)} l 6 -8 h 16 v 16 h -16 z" stroke="${CG}" fill="#000" stroke-width="1.8"/>`+sv(sx+16,spv(S.stab)+4,String(Math.abs(Math.round(S.stab))),CG,11,'middle');
    { const cx=800, cy=372, rr=24, P2=t=>[cx+rr*Math.cos(t*D2R), cy-rr*Math.sin(t*D2R)], p0=P2(-140), p1=P2(-40), q=P2(-90+clamp(S.rud,-10,10)*5);
      s+=sv(800,346,'RUDDER',CW,11,'middle')+sv(772,360,'NL',CW,10,'middle')+sv(828,360,'NR',CW,10,'middle')+`<path d="M ${p0[0]} ${p0[1]} A ${rr} ${rr} 0 0 0 ${p1[0]} ${p1[1]}" stroke="${CW}" fill="none" stroke-width="2"/>`+sl(cx,cy,q[0],q[1],CG,2.4); }
  }
  else if(p=='AICE'){ s+=title('ANTI-ICE');
    const wOn=[sw('wingL')=='ON',sw('wingR')=='ON'], cOn=[sw('cowlL')=='ON'&&E[0].run,sw('cowlR')=='ON'&&E[1].run], src=[E[0].run&&pb('b14L'),E[1].run&&pb('b14R')], iso=pb('b14Iso');
    const v=(x,y,o)=>`<circle cx="${x}" cy="${y}" r="10" stroke="${CW}" fill="#000" stroke-width="2.2"/>`+(o?sl(x-10,y,x+10,y,CG,3):sl(x,y-10,x,y+10,CW,2.2));
    for(const [i,f] of [[0,-1],[1,1]]){ const c=wOn[i]&&(src[i]||(iso&&src[1-i]))?CG:CW;
      s+=`<path d="M ${672+f*12} 82 h ${f*22} l ${f*190} 62 v 30 l ${-f*170} -36 h ${-f*42} z" stroke="#6fb3e6" fill="none" stroke-width="2"/>`+sl(672+f*36,92,672+f*196,148,c,4)+sl(672+f*30,92,672+f*30,370,c,3);
      const x0=672+f*190; s+=`<path d="M ${x0+f*20} 330 h ${-f*30} q ${-f*8} 0 ${-f*8} 12 v 18 q 0 10 ${f*10} 12 l ${f*4} 22 h ${f*16} l ${f*4} -22 q ${f*8} -2 ${f*8} -12 v -18 q 0 -12 ${-f*8} -12 z" stroke="${CW}" fill="none" stroke-width="2"/>`;
      s+=sl(672+f*168,345,672+f*140,345,cOn[i]?CG:CW,3)+v(672+f*132,345,cOn[i])+sl(672+f*122,345,672+f*112,345,CW,3)+sl(672+f*112,345,672+f*112,370,CW,3);
      s+=sl(672+f*168,370,672+f*30,370,src[i]?CG:CW,3)+v(672+f*132,370,src[i])+v(672+f*80,370,wOn[i]);
      s+=sv(672+f*132,330,'CWL',CG,11,'middle')+sv(672+f*80,355,'WNG',CG,11,'middle'); }
    s+=v(672,370,iso)+sv(672,355,'ISOL',CG,11,'middle');
  }
  else if(p=='DOOR'){ s+=title('DOORS/OXY');
    s+=`<path d="M 672 58 q 22 22 24 60 v 162 l 130 70 v 18 l -130 -26 v 60 l 20 18 v 14 h -88 v -14 l 20 -18 v -60 l -130 26 v -18 l 130 -70 v -162 q 2 -38 24 -60 z" stroke="#9fd0f0" fill="none" stroke-width="2"/>`;
    s+=sr(660,84,24,12,CG)+sr(652,104,10,14,CG)+sr(682,104,10,14,CG)+sr(676,170,18,10,CG);
    const pd=S.doorOpen, sdv=S.doorOpen;
    const GF='#1f7a3a';
    s+=sr(647,128,14,32,pd?CR:CG,pd?CR:GF)+sv(638,148,'PASSENGER',pd?CR:CG,11,'end')+sr(684,128,10,30,sdv?'#ffd21a':CG,sdv?'#ffd21a':GF)+sv(704,148,'SERVICE',sdv?'#ffd21a':CG,11);
    s+=sr(649,250,9,26,CG,GF)+sr(686,250,9,26,CG,GF)+sr(649,338,9,30,pd?'#ffd21a':CG,pd?'#ffd21a':GF)+sv(640,345,'CARGO',pd?'#ffd21a':CG,11,'end');
    s+=sv(672,410,pd?'▶ CLIC : FERMER LES PORTES':'PORTES FERMÉES ✓ (clic : ouvrir)',pd?'#36d7ff':CG,11,'middle');
    s+=`<rect data-door="1" x="560" y="56" width="224" height="364" fill="#000" fill-opacity="0" style="cursor:pointer;pointer-events:all"><title>Fermer / ouvrir les portes</title></rect>`;
    s+=sv(745,82,'OXY',CW,12)+sv(800,82,'1840',CG,12,'end')+sv(810,82,'PSI',CW,12)+sv(745,100,'RATE',CW,12)+sv(800,100,'0',CG,12,'end');
  }
  else if(p=='CB'){ s+=`<rect x="470" y="14" width="400" height="22" fill="#9be02a" stroke="#ccc"/>`+sv(670,31,'CB  BY  ATA','#0b4d0b',14,'middle')+sv(760,62,'OPEN/TRIPPED  CB',CW,12,'middle')+sv(870,62,'1/1',CW,12,'end');
    if(S.fail&&S.fail.mcdu1){ s+=sv(475,92,'MCDU  1',CW,12)+sv(475,108,'34007',CW,12)+`<rect x="700" y="86" width="16" height="22" fill="#1030d0" stroke="#fff"/><rect x="716" y="86" width="8" height="22" fill="#000" stroke="#fff"/>`+`<path d="M 740 86 h 60 v 22 h -60 l -8 -11 z" stroke="#fff" fill="none" stroke-width="2"/>`+sv(768,102,'INOP',CW,11,'middle')+`<rect x="808" y="86" width="60" height="22" fill="#888" stroke="#ccc"/>`+sv(838,102,'CTRL',CW,12,'middle'); }
    else s+=sv(672,110,'NO  OPEN / TRIPPED  CB',CG,13,'middle');
  }
  return s;
}
function cabTick(){ const dt=.1*S.rate*(S.paused?0:1), a=S.ac;
  const tgt = a.gnd ? RWY.elev : Math.min(8000, Math.max(RWY.elev, a.alt*.22));
  const pr=sw('packL')!='OFF'||sw('packR')!='OFF';
  if(S.cabAlt==null) S.cabAlt=RWY.elev; const r=clamp((tgt-S.cabAlt)*2,-500,600)*(pr||a.gnd?1:0);
  S.cabRate=Math.abs(r)<5?0:r; S.cabAlt+=r*dt/60;
  const pp=h=>14.696*Math.pow(1-6.8756e-6*h,5.2559); S.dp=Math.max(0,pp(S.cabAlt)-pp(a.alt)); }
