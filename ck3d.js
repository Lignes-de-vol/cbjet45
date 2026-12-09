// ===================== COCKPIT 3D (three.js + CSS3D) =====================
// Les vrais panneaux interactifs (DOM) sont placés dans l'espace par CSS3DRenderer ;
// l'habitacle du CRJ, le pare-brise, la cabine et le monde extérieur sont rendus en WebGL dessous.
var CK = (function(){
  const X={};
  const PX = 0.00068;               // mètres par pixel de maquette (échelle commune à tous les panneaux)
  const EYE = { L:new THREE.Vector3(-0.34,1.16,0.10), R:new THREE.Vector3(0.34,1.16,0.10) };
  const VIEWS = {
    seat:   {yaw:0,   pitch:-14, fov:68},
    ovh:    {yaw:0,   pitch:62,  fov:58},
    main:   {yaw:0,   pitch:-22, fov:50},
    ped:    {yaw:30,  pitch:-50, fov:56},     // depuis la place gauche (inversé à droite)
    out:    {yaw:0,   pitch:2,   fov:66},
    cabin:  {yaw:180, pitch:-8,  fov:70}
  };
  let renderer, cssR, scene, camera, acGroup, ckGroup, root, cssRoot, rayPlanes=[], panels={};
  const cam = { seat:'L', yaw:0, pitch:-14, fov:68, tYaw:0, tPitch:-14, tFov:68 };
  let lastT=0, ready=false;

  // ---------- Construction des panneaux DOM ----------
  const pnlBy = (scope,title)=>[...scope.querySelectorAll('.pnl')].find(p=>{ const t=p.querySelector(':scope>.pt'); return t && t.textContent.trim().toUpperCase().startsWith(title); });
  function mirrorClone(src){ const c=src.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')); c.classList.add('mirror'); MIRRORS.push([src,c]); return c; }
  const MIRRORS=[];
  function syncMirrors(){ for(const [s,c] of MIRRORS){ if(c._h!==s.innerHTML){ c._h=s.innerHTML; c.innerHTML=s.innerHTML; c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')); if(c._t){ const t=c.querySelector('.pt'); if(t) t.textContent=c._t; } } } }

  function buildDom(){
    const host=document.createElement('div'); host.id='ckHold'; document.body.appendChild(host);
    // Plafonnier : la section complète (garde ses règles CSS et le rétroéclairage)
    const ovh=$('#v-ovh'); ovh.classList.add('on','p3d'); panels.ovh=ovh;
    // Auvent + FCP, avec l'auvent F/O (copie fonctionnelle)
    const gsSrc=$('#v-main .gs'); const gs=document.createElement('div'); gs.className='p3d gs3d'; gs.appendChild(gsSrc);
    const auv=pnlBy(gsSrc,'AUVENT'); if(auv){ const c=mirrorClone(auv); c._t='AUVENT OPL'; c.querySelector('.pt').textContent=c._t; gsSrc.querySelector('.row').appendChild(c); }
    panels.gs=gs;
    // Planche de bord : disposition du poste MAT-FC (photos)
    const mv=$('#v-main');
    const mp=document.createElement('div'); mp.className='p3d mp3d';
    const sl=pnlBy(mv,'SPEED LIMITS'), pg=pnlBy(mv,'PANNEAU GAUCHE'), im=pnlBy(mv,'IMMATRICULATION'), tr=pnlBy(mv,'TRAIN'), sbi=mv.querySelector('.sbiC');
    const du=(a,b,cap)=>`<div class="du3"><canvas class="c3" data-src="${a}" width="520" height="520"></canvas><canvas class="c3" data-src="${b}" width="520" height="520"></canvas><span>${cap}</span></div>`;
    mp.innerHTML=`<div class="mcol mL"></div>${du('pfd','nd','PFD · ND CDB')}<div class="mcol mS"></div><div class="du3 duE"><svg class="eic3" viewBox="0 0 900 460" preserveAspectRatio="none"></svg><span>EICAS</span></div><div class="mcol mT"></div>${du('nd','pfd','ND · PFD OPL')}<div class="mcol mR"></div>`;
    mp.querySelector('.mL').append(sl,pg); mp.querySelector('.mS').append(sbi); mp.querySelector('.mT').append(im,tr);
    const sl2=mirrorClone(sl), pg2=mirrorClone(pg); pg2._t='PANNEAU DROIT'; pg2.querySelector('.pt').textContent=pg2._t; mp.querySelector('.mR').append(sl2,pg2);
    panels.mp=mp;
    // Pupitre : partie inclinée (EFIS, ECP, radar, tests, MCDU) et console (manettes, volets, ECL, radio, trims)
    const pv=$('#v-ped');
    const pu=document.createElement('div'); pu.className='p3d pu3d';
    const dcp=pnlBy(pv,'DISPLAY CONTROL'), ecp=pnlBy(pv,'EICAS CONTROL'), rad=pnlBy(pv,'RADAR'), tc=pnlBy(pv,'TCAS'), mcdu=$('#mcduBox');
    const dcp2=mirrorClone(dcp); dcp2._t='DISPLAY CONTROL PANEL (OPL)'; dcp2.querySelector('.pt').textContent=dcp2._t;
    pu.innerHTML='<div class="pcol pA"></div><div class="pcol pB"></div>'; pu.querySelector('.pA').append(dcp,ecp,rad,tc); pu.querySelector('.pB').append(dcp2,mcdu);
    panels.pu=pu;
    const pc=document.createElement('div'); pc.className='p3d pc3d';
    const man=pnlBy(pv,'MANETTES'), ecl=pnlBy(pv,'ECL'), trm=pnlBy(pv,'TRIMS'), rtu=pnlBy(pv,'RADIO TUNING');
    pc.innerHTML='<div class="pcol pC"></div><div class="pcol pD"></div>'; pc.querySelector('.pC').append(man,ecl); pc.querySelector('.pD').append(trm,rtu);
    panels.pc=pc;
    buildQuadrant(man);
    for(const k in panels) host.appendChild(panels[k]);
  }

  // ---------- Manettes à 5 crans (IDLE / DES / CRZ / CLB / T/O) ----------
  const DET=[['T/O',.87,4],['CLB',.89,22],['CRZ',.50,44],['DES',.18,64],['IDLE',0,86]];
  function detVal(n){ if(n=='DES'&&S.ac.gnd) return .37; const d=DET.find(x=>x[0]==n); return d?d[1]:0; }
  function setThrDetent(n){ if(typeof n=='number'){ const d=DET.find(x=>Math.abs(x[1]-n)<.02); n=d?d[0]:'IDLE'; }
    audioInit(); S.thrDet=n; const v=detVal(n); S.thr=[v,v]; if(window.NET) NET.dirtyThr=true; if(window.VD) VD.onUser('thr'); }
  function buildQuadrant(man){
    const lev=man.querySelector('.lever'); if(!lev) return;
    lev.querySelectorAll('.thr').forEach(e=>e.style.display='none');
    const q=document.createElement('div'); q.className='quad';
    q.innerHTML=`<div class="qTrack"><div class="qKnob" id="qKnob"><i></i><i></i></div>${DET.map(([n,v,y])=>`<button class="qDet" data-det="${n}" data-id="thr" style="top:${y}%">${n}</button>`).join('')}</div><div class="qVal" id="qVal">IDLE</div>`;
    lev.insertBefore(q, lev.children[1]||null);
    q.addEventListener('click',e=>{ const b=e.target.closest('[data-det]'); if(b){ e.stopPropagation(); if(window.NET&&NET.guest){ NET.send({t:'det',n:b.dataset.det}); return; } setThrDetent(b.dataset.det); } });
  }
  function quadTick(){ const k=$('#qKnob'); if(!k) return; const t=(S.thr[0]+S.thr[1])/2, d=DET.find(x=>x[0]==S.thrDet);
    k.style.top=(d?d[2]:(1-Math.min(t,.92)/0.92)*82+4)+'%';
    $('#qVal').textContent=(S.thrDet||'—')+' · N1 '+Math.round((E[0].n1+E[1].n1)/2)+' %'; $$('.qDet').forEach(b=>b.classList.toggle('on',b.dataset.det==S.thrDet)); }

  // ---------- Scène ----------
  function mat(c,o={}){ return new THREE.MeshLambertMaterial(Object.assign({color:c},o)); }
  function box(w,h,d,m){ return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); }
  // place un panneau DOM : coin haut-gauche en (x,y,z), orienté par une rotation X (et Y)
  function placePanel(el,key,tl,rx,ry=0,center=false){
    const w=el.offsetWidth, h=el.offsetHeight; el.style.width=w+'px'; el.style.height=h+'px';
    const g=new THREE.Group(); g.position.copy(tl); g.rotation.set(rx,ry,0,'YXZ');
    const o=new CSS3DObject(el); o.scale.set(PX,PX,PX); o.position.set(center?0:w*PX/2, center?0:-h*PX/2, 0.0005); g.add(o);
    const back=new THREE.Mesh(new THREE.PlaneGeometry(w*PX+0.012,h*PX+0.012), mat(0x2c3136)); back.position.set(center?0:w*PX/2, center?0:-h*PX/2, -0.002); g.add(back);
    back.userData.panel=key; rayPlanes.push(back); el.dataset.p3d=key; el._g=g; el._c=center; el._w=w; el._h=h;
    ckGroup.add(g); g.updateMatrixWorld(true); return {g,w:w*PX,h:h*PX};
  }

  function buildShell(){
    const lining=mat(0xb9bcbf), dark=mat(0x25292d), mid=mat(0x3a3f45), floorM=mat(0x2e3135), seatM=mat(0x1f2a3a);
    // plancher, parois, plafond
    const fl=box(2.1,0.04,2.4,floorM); fl.position.set(0,-0.02,-0.1); ckGroup.add(fl);
    for(const s of [-1,1]){ const w=box(0.06,0.95,2.4,lining); w.position.set(s*1.02,0.47,-0.1); ckGroup.add(w); }
    // console latérale (tablettes)
    for(const s of [-1,1]){ const t=box(0.22,0.06,1.2,mid); t.position.set(s*0.9,0.78,-0.25); ckGroup.add(t); }
    // sièges
    for(const s of [-1,1]){ const sb=box(0.5,0.12,0.5,seatM); sb.position.set(s*0.5,0.45,0.32); ckGroup.add(sb); const bk=box(0.5,0.75,0.12,seatM); bk.position.set(s*0.5,0.85,0.6); bk.rotation.x=-0.18; ckGroup.add(bk); const hd=box(0.3,0.2,0.1,seatM); hd.position.set(s*0.5,1.32,0.66); ckGroup.add(hd); }
    // cloison arrière + porte du poste
    const back=new THREE.Shape(); back.moveTo(-1.05,0); back.lineTo(1.05,0); back.lineTo(1.05,1.95); back.lineTo(-1.05,1.95); back.lineTo(-1.05,0);
    const hole=new THREE.Path(); hole.moveTo(-0.33,0.02); hole.lineTo(0.33,0.02); hole.lineTo(0.33,1.85); hole.lineTo(-0.33,1.85); hole.lineTo(-0.33,0.02); back.holes.push(hole);
    const bw=new THREE.Mesh(new THREE.ShapeGeometry(back),mat(0xc4c6c8,{side:THREE.DoubleSide})); bw.position.z=0.95; ckGroup.add(bw);
    const door=new THREE.Group(); door.position.set(-0.33,0,0.95); const dp=box(0.66,1.83,0.04,mat(0xd0d2d4)); dp.position.set(0.33,0.93,0); door.add(dp); const hdl=box(0.04,0.12,0.06,mat(0x777b80)); hdl.position.set(0.6,1.0,-0.03); door.add(hdl);
    ckGroup.add(door); X.door=door;
    // plafond
    const ce=box(2.1,0.04,1.4,lining); ce.position.set(0,1.92,0.3); ckGroup.add(ce);
    // pare-brise : cadre (montants) — fenêtres ouvertes sur le monde extérieur
    const fr=mat(0x30353a), frs=new THREE.MeshLambertMaterial({color:0x30353a,side:THREE.DoubleSide});
    const wsBot=1.12, wsTop=1.56, zBot=-1.02, zTop=-0.66;
    const post=(x)=>{ const p=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x-0.035,wsBot,zBot),new THREE.Vector3(x+0.035,wsBot,zBot),new THREE.Vector3(x+0.035,wsTop,zTop),new THREE.Vector3(x-0.035,wsBot,zBot),new THREE.Vector3(x+0.035,wsTop,zTop),new THREE.Vector3(x-0.035,wsTop,zTop)]),frs); p.geometry.computeVertexNormals(); return p; };
    for(const x of [-0.98,0,0.98]){ ckGroup.add(post(x)); }
    const topB=box(2.1,0.08,0.06,fr); topB.position.set(0,wsTop+0.03,zTop); ckGroup.add(topB);
    // fenêtres latérales : montants
    for(const s of [-1,1]){ const p1=box(0.05,0.5,0.06,fr); p1.position.set(s*1.0,1.34,-0.62); ckGroup.add(p1); const p2=box(0.05,0.5,0.06,fr); p2.position.set(s*1.0,1.34,0.05); ckGroup.add(p2); const sill=box(0.06,0.05,0.75,fr); sill.position.set(s*1.0,1.08,-0.3); ckGroup.add(sill); const hd=box(0.06,0.05,0.75,fr); hd.position.set(s*1.0,1.6,-0.3); ckGroup.add(hd); }
    // plafond avant entre pare-brise et plafonnier
    const cf=box(2.1,0.04,0.25,lining); cf.position.set(0,1.62,-0.55); ckGroup.add(cf);
    // auvent (dessus), surround planche
    const gl=box(1.95,0.03,0.30,dark); gl.position.set(0,1.105,-0.93); ckGroup.add(gl);
    const sur=box(2.0,0.62,0.06,mid); sur.position.set(0,0.66,-0.86); ckGroup.add(sur);
    // pupitre (caisson)
    const pd=box(0.70,0.55,0.95,mid); pd.position.set(0,0.27,-0.42); ckGroup.add(pd);
  }

  function layout(){
    // dimensions (m)
    const W=k=>panels[k].offsetWidth*PX, H=k=>panels[k].offsetHeight*PX;
    // planche de bord : centrée, haut à y=0.99, légèrement inclinée vers l'arrière
    const mpw=W('mp'), mph=H('mp');
    placePanel(panels.mp,'main',new THREE.Vector3(-mpw/2,0.985,-0.83),-0.16);
    // auvent : face avant du glareshield, au-dessus de la planche
    const gsw=W('gs'), gsh=H('gs');
    placePanel(panels.gs,'gs',new THREE.Vector3(-gsw/2,1.105,-0.80),-0.42);
    // plafonnier : face vers le bas et vers l'arrière, bas du dessin côté pare-brise
    const ow=W('ovh'), oh=H('ovh'), th=1.36; // ~78°
    const frontEdge=new THREE.Vector3(-ow/2,1.60,-0.56);
    const up=new THREE.Vector3(0,Math.cos(th),Math.sin(th));
    placePanel(panels.ovh,'ovh',frontEdge.clone().addScaledVector(up,oh),th);
    // pupitre incliné puis console horizontale
    const puw=W('pu'), puh=H('pu'), a=-0.98;
    const puTop=new THREE.Vector3(-puw/2,0.585,-0.86);
    const r=placePanel(panels.pu,'pu',puTop,a);
    const dn=new THREE.Vector3(0,-Math.cos(a),Math.sin(a)*-1); // direction "bas du panneau"
    const puBot=puTop.clone().add(new THREE.Vector3(0,-Math.cos(-a)*r.h,Math.sin(-a)*r.h));
    const pcw=W('pc'); placePanel(panels.pc,'pc',new THREE.Vector3(-pcw/2,puBot.y-0.005,puBot.z+0.01),-Math.PI/2);
    const pedTopY=puBot.y; const pdM=ckGroup.children.find(m=>m.geometry&&m.geometry.parameters&&m.geometry.parameters.depth==0.95);
    if(pdM){ pdM.scale.set(Math.max(puw,pcw)/0.70+0.05,(pedTopY-0.02)/0.55,1); pdM.position.y=(pedTopY-0.02)/2; pdM.position.z=puBot.z+0.33; }
  }

  // ---------- Caméra et contrôles ----------
  function applyCam(dt){
    const k=Math.min(1,dt*8);
    cam.yaw+=(cam.tYaw-cam.yaw)*k; cam.pitch+=(cam.tPitch-cam.pitch)*k; cam.fov+=(cam.tFov-cam.fov)*k;
    camera.position.copy(EYE[cam.seat]);
    if(cam.view=='cabin') camera.position.set(0,1.55,0.7);
    camera.rotation.set(cam.pitch*Math.PI/180, cam.yaw*Math.PI/180*-1, 0,'YXZ');
    if(Math.abs(camera.fov-cam.fov)>.01){ camera.fov=cam.fov; camera.updateProjectionMatrix(); }
  }
  function setView(v){ const p=VIEWS[v]; if(!p) return; cam.view=v; const flip=(cam.seat=='R'&&v=='ped')?-1:1;
    cam.tYaw=p.yaw*flip+(cam.seat=='R'&&v=='seat'?0:0); cam.tPitch=p.pitch; cam.tFov=p.fov;
    if(v=='cabin'&&X.door) openDoor(true);
    $$('#vBar [data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view==v)); }
  function setSeat(s){ cam.seat=s; }
  // vise un élément DOM placé en 3D (commande à montrer)
  function aimEl(el,fov){ const root=el&&el.closest('[data-p3d]'); if(!root||!root._g) return false;
    let x=el.offsetWidth/2, y=el.offsetHeight/2, n=el; while(n&&n!==root){ x+=n.offsetLeft; y+=n.offsetTop; n=n.offsetParent; }
    if(n!==root){ const r=el.getBoundingClientRect(), rr=root.getBoundingClientRect(); if(!rr.width) return false; x=(r.left+r.width/2-rr.left)/rr.width*root._w; y=(r.top+r.height/2-rr.top)/rr.height*root._h; }
    const lp=root._c?new THREE.Vector3(x*PX-root._w*PX/2,-y*PX+root._h*PX/2,0):new THREE.Vector3(x*PX,-y*PX,0);
    root._g.updateMatrixWorld(true); const wp=root._g.localToWorld(lp), p=ckGroup.worldToLocal(wp.clone()), e=camera.position, dx=p.x-e.x, dy=p.y-e.y, dz=p.z-e.z;
    cam.tYaw=Math.atan2(dx,-dz)/D2R; cam.tPitch=Math.atan2(dy,Math.hypot(dx,dz))/D2R; cam.tFov=fov||38; cam.view=''; return true; }
  function openDoor(o){ X.doorOpen=o; }
  function screenDir(x,y){ const r=renderer.domElement.getBoundingClientRect(); const v=new THREE.Vector3(((x-r.left)/r.width)*2-1,-((y-r.top)/r.height)*2+1,0.5); v.unproject(camera); return v.sub(camera.getWorldPosition(new THREE.Vector3())).normalize(); }
  function bindInput(){
    const box=$('#ck3d'); let drag=null; const pts=new Map(); let pinch=null;
    const isCtl=t=>t.closest('.ctl,button,input,select,label,.mcdu,[data-k],[data-l],[data-det],#hud,.hudP,[data-g]');
    box.addEventListener('pointerdown',e=>{ pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pts.size==2){ const [a,b]=[...pts.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),f:cam.tFov}; drag=null; return; }
      if(isCtl(e.target)) return; drag={x:e.clientX,y:e.clientY,yaw:cam.tYaw,pitch:cam.tPitch,m:false,id:e.pointerId}; e.stopPropagation(); },true);
    box.addEventListener('pointerdown',e=>shareCursor(e),true);
    box.addEventListener('pointermove',e=>{ if(pts.has(e.pointerId)) pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      shareCursor(e);
      if(pinch&&pts.size==2){ const [a,b]=[...pts.values()]; const d=Math.hypot(a.x-b.x,a.y-b.y); cam.tFov=clamp(pinch.f*pinch.d/Math.max(20,d),18,80); return; }
      if(!drag||drag.id!==e.pointerId) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>4) drag.m=true;
      if(drag.m){ const s=cam.fov/innerHeight; cam.tYaw=drag.yaw-dx*s*1.1; cam.tPitch=clamp(drag.pitch+dy*s*1.1,-80,85); cam.yaw=cam.tYaw; cam.pitch=cam.tPitch; cam.view=''; } },true);
    const end=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(drag&&drag.id===e.pointerId){ if(drag.m){ box.addEventListener('click',ev=>{ ev.stopPropagation(); ev.preventDefault(); },{capture:true,once:true}); } drag=null; } };
    box.addEventListener('pointerup',end,true); box.addEventListener('pointercancel',end,true);
    box.addEventListener('wheel',e=>{ if(e.target.closest('.kn')) return; e.preventDefault(); e.stopPropagation();
      const f0=cam.tFov, f1=clamp(f0*Math.exp(clamp(e.deltaY,-120,120)*0.0022),16,80);
      if(f1<f0){ const d=screenDir(e.clientX,e.clientY).applyQuaternion(ckGroup.getWorldQuaternion(new THREE.Quaternion()).invert()), yaw=Math.atan2(d.x,-d.z)*180/Math.PI, pitch=Math.asin(d.y)*180/Math.PI, k=1-f1/f0;
        // la molette rapproche la vue de ce qui est sous la souris
        let dyw=((yaw-cam.tYaw+540)%360)-180; cam.tYaw+=dyw*k; cam.tPitch+=(pitch-cam.tPitch)*k; }
      cam.tFov=f1; cam.view=''; },{passive:false,capture:true});
    box.addEventListener('dblclick',e=>{ if(!isCtl(e.target)) setView('seat'); });
    addEventListener('keydown',e=>{ if(e.target.closest('input,textarea')||S.mcduFocus) return; const k={'1':'seat','2':'main','3':'ovh','4':'ped','5':'out','6':'cabin'}[e.key]; if(k){ setView(k); }
      if(e.key=='Escape') setView('seat'); });
    // les anciens zooms de zones ne s'appliquent plus
    window.zoomPanel=function(){};
  }

  // ---------- Curseur du collègue (session à deux) ----------
  const ray=new THREE.Raycaster(); let lastSend=0; X.remote=null;
  function shareCursor(e){ if(!(window.NET&&NET.conn)) return; const now=performance.now(); if(now-lastSend<70) return; lastSend=now;
    const r=renderer.domElement.getBoundingClientRect(); ray.setFromCamera({x:((e.clientX-r.left)/r.width)*2-1,y:-((e.clientY-r.top)/r.height)*2+1},camera);
    const h=ray.intersectObjects(rayPlanes,false)[0]; let p;
    if(h){ p=ckGroup.worldToLocal(h.point.clone()); } else { const d=ray.ray.direction; p=ckGroup.worldToLocal(camera.getWorldPosition(new THREE.Vector3()).addScaledVector(d,3)); }
    NET.send({t:'cur',p:[+p.x.toFixed(4),+p.y.toFixed(4),+p.z.toFixed(4)],who:VD.role||'',touch:e.pointerType=='touch'}); }
  function remoteTick(){ const el=$('#rCur'); if(!el) return; const R=X.remote; if(!R||performance.now()-R.t>4000){ el.style.display='none'; return; }
    const v=ckGroup.localToWorld(new THREE.Vector3(...R.p)).project(camera); if(v.z>1){ el.style.display='none'; return; }
    el.style.display='block'; el.style.left=((v.x+1)/2*innerWidth)+'px'; el.style.top=((1-v.y)/2*innerHeight)+'px'; el.classList.toggle('touch',!!R.touch); el.querySelector('b').textContent=R.who||'Collègue'; }

  // ---------- Recopie des écrans ----------
  let eicT=0;
  function screensTick(now){
    $$('#ck3d canvas.c3').forEach(c=>{ const s=$('#'+c.dataset.src); if(s){ const x=c.getContext('2d'); x.drawImage(s,0,0); } });
    if(now-eicT>220){ eicT=now; const src=$('#eicas'); $$('#ck3d .eic3').forEach(e=>{ e.innerHTML=src.innerHTML; }); syncMirrors(); quadTick(); }
  }

  // ---------- Boucle ----------
  function frame(now){
    requestAnimationFrame(frame); const dt=Math.min(.1,(now-lastT)/1000||0.016); lastT=now; if(!ready) return;
    applyCam(dt);
    if(X.door){ const tgt=X.doorOpen?-1.6:0; X.door.rotation.y+=(tgt-X.door.rotation.y)*Math.min(1,dt*3); }
    if(window.W3D) W3D.update(dt,acGroup,camera);
    renderer.render(scene,camera); cssR.render(scene,camera);
    screensTick(now); remoteTick();
  }
  function resize(){ const w=innerWidth, h=innerHeight; renderer.setSize(w,h); cssR.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix(); }

  function init(){
    document.body.classList.add('mode3d');
    buildDom();
    renderer=new THREE.WebGLRenderer({canvas:$('#gl3d'),antialias:true,logarithmicDepthBuffer:false});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
    cssR=new CSS3DRenderer(); $('#css3d').appendChild(cssR.domElement);
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,0.03,160000);
    acGroup=new THREE.Group(); scene.add(acGroup);           // avion : position/attitude dans le monde
    ckGroup=new THREE.Group(); acGroup.add(ckGroup);         // poste de pilotage (repère avion)
    ckGroup.position.set(0,2.55,0);                           // hauteur des yeux au sol (CRJ)
    ckGroup.add(camera);
    scene.add(new THREE.HemisphereLight(0xdde8ff,0x55504a,0.85));
    const sun=new THREE.DirectionalLight(0xfff3e0,0.75); sun.position.set(-0.4,1,0.3); scene.add(sun); X.sun=sun;
    const cabinLight=new THREE.PointLight(0xffffff,0.35,4); cabinLight.position.set(0,1.85,0.2); ckGroup.add(cabinLight);
    buildShell(); layout();
    if(window.W3D) W3D.init(scene,acGroup,ckGroup);
    bindInput(); resize(); addEventListener('resize',resize);
    setSeat(VD.role=='PM'?'L':'R'); setView('seat');
    ready=true; requestAnimationFrame(frame);
  }
  return Object.assign(X,{init,setView,setSeat,openDoor,setThrDetent,detVal,aimEl,cam,get scene(){return scene;},get camera(){return camera;},get ckGroup(){return ckGroup;},get acGroup(){return acGroup;},DET});
})();
