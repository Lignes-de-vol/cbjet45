// ===================== COCKPIT 3D (three.js + CSS3D) =====================
// Les vrais panneaux interactifs (DOM) sont placés dans l'espace par CSS3DRenderer ;
// l'habitacle du CRJ, le pare-brise, la cabine et le monde extérieur sont rendus en WebGL dessous.
var CK = (function(){
  const X={};
  const PX = 0.00068;               // mètres par pixel de maquette (échelle commune à tous les panneaux)
  const EYE = { L:new THREE.Vector3(-0.46,1.27,0.04), R:new THREE.Vector3(0.46,1.27,0.04) };   // assis un peu plus haut
  const VIEWS = {
    seat:   {yaw:0,   pitch:-14, fov:68},
    ovh:    {yaw:16,  pitch:60,  fov:64},
    main:   {yaw:0,   pitch:-22, fov:50},
    ped:    {yaw:30,  pitch:-50, fov:56},     // depuis la place gauche (inversé à droite)
    cons:   {yaw:40,  pitch:-66, fov:46},     // console arrière (manettes, volets, radio, audio, trims)
    out:    {yaw:0,   pitch:2,   fov:66},
    cabin:  {yaw:180, pitch:-8,  fov:70}
  };
  let renderer, cssR, scene, camera, acGroup, ckGroup, root, cssRoot, rayPlanes=[], panels={};
  const cam = { seat:'L', yaw:0, pitch:-14, fov:68, tYaw:0, tPitch:-14, tFov:68 };
  let lastT=0, ready=false; const PERF={acc:0,n:0};

  // ---------- Construction des panneaux DOM ----------
  const pnlBy = (scope,title)=>[...scope.querySelectorAll('.pnl')].find(p=>{ const t=p.querySelector(':scope>.pt'); return t && t.textContent.trim().toUpperCase().startsWith(title); });
  function mirrorClone(src){ const c=src.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')); c.classList.add('mirror'); MIRRORS.push([src,c]); return c; }
  const MIRRORS=[];
  function syncMirrors(){ for(const [s,c] of MIRRORS){ if(c._h!==s.innerHTML){ c._h=s.innerHTML; c.innerHTML=s.innerHTML; c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')); if(c._t){ const t=c.querySelector('.pt'); if(t) t.textContent=c._t; } if(c._fix) c._fix(c); } } }

  function buildDom(){
    const host=document.createElement('div'); host.id='ckHold'; document.body.appendChild(host);
    // Plafonnier : la section complète (garde ses règles CSS et le rétroéclairage)
    const ovh=$('#v-ovh'); ovh.classList.add('on','p3d'); panels.ovh=ovh;
    // Auvent + FCP, avec l'auvent F/O (copie fonctionnelle)
    const gsSrc=$('#v-main .gs'); const gs=document.createElement('div'); gs.className='p3d gs3d'; gs.appendChild(gsSrc);
    const auv=pnlBy(gsSrc,'AUVENT'); if(auv){ const c=mirrorClone(auv); c._t='AUVENT OPL'; c.querySelector('.pt').textContent=c._t; c._fix=x=>{ const b=x.querySelector('[data-id="chrono"]'); if(b) b.dataset.id='chronoR'; const d=x.querySelector('.chrD'); if(d){ d.dataset.k='chronoR'; const r=S.chronoR; d.textContent=r&&r.shown?String(Math.floor(r.t/60)).padStart(2,'0')+':'+String(Math.floor(r.t)%60).padStart(2,'0'):'CHR'; d.classList.toggle('run',!!(r&&r.run)); } }; c._fix(c); gsSrc.querySelector('.row').appendChild(c); }
    // FCP comme sur le simulateur : bloc noir CRS 1 / SPEED / HDG, boutons de modes, bloc noir molette DN-UP / ALT / CRS 2
    { const f=pnlBy(gsSrc,'FLIGHT CONTROL'); const ct=f&&f.querySelector('.ctls'); if(ct&&!ct.querySelector('.fcpG')){ const kids=[...ct.children], fb=ct.querySelector('.fcpb'), i=kids.indexOf(fb);
        const g1=document.createElement('div'), g2=document.createElement('div'); g1.className='fcpG'; g2.className='fcpG';
        kids.slice(0,i).forEach(e=>g1.appendChild(e)); kids.slice(i+1).forEach(e=>g2.appendChild(e)); ct.insertBefore(g1,fb); ct.appendChild(g2); f.classList.add('fcp3'); } }
    gs.querySelectorAll('.pnl').forEach(p=>{ const t=p.querySelector(':scope>.pt'); if(t&&/^AUVENT/.test(t.textContent.trim())) p.classList.add('auv3'); });
    panels.gs=gs;
    // Planche de bord : disposition du poste MAT-FC (photos)
    const mv=$('#v-main');
    const mp=document.createElement('div'); mp.className='p3d mp3d';
    const sl=pnlBy(mv,'SPEED LIMITS'), pg=pnlBy(mv,'PANNEAU GAUCHE'), im=pnlBy(mv,'IMMATRICULATION'), tr=pnlBy(mv,'TRAIN'), sbi=mv.querySelector('.sbiC');
    const du=(a,b,cap)=>`<div class="du3"><canvas class="c3" data-src="${a}" width="520" height="520"></canvas><canvas class="c3" data-src="${b}" width="520" height="520"></canvas><span>${cap}</span></div>`;
    mp.innerHTML=`<div class="mcol mL"></div>${du('pfd','nd','PFD · ND CDB')}<div class="mcol mS"></div><div class="du3 duE"><svg class="eic3" viewBox="0 0 900 460" preserveAspectRatio="none"></svg><span>EICAS</span></div><div class="mcol mT"></div>${du('ndR','pfd','ND · PFD OPL')}<div class="mcol mR"></div>`;
    mp.querySelector('.mL').append(sl,pg); mp.querySelector('.mS').append(sbi); mp.querySelector('.mT').append(im,tr);
    const sl2=mirrorClone(sl), pg2=mirrorClone(pg); pg2._t='PANNEAU DROIT'; pg2.querySelector('.pt').textContent=pg2._t; mp.querySelector('.mR').append(sl2,pg2);
    panels.mp=mp;
    // Pupitre : partie inclinée (EFIS, ECP, radar, tests, MCDU) et console (manettes, volets, ECL, radio, trims)
    const pv=$('#v-ped');
    const pu=document.createElement('div'); pu.className='p3d pu3d';
    const dcp=pnlBy(pv,'DISPLAY CONTROL'), ecp=pnlBy(pv,'EICAS CONTROL'), rad=pnlBy(pv,'RADAR'), tc=pnlBy(pv,'TCAS'), mcdu=$('#mcduBox');
    const dcp2=mirrorClone(dcp); dcp2._t='DISPLAY CONTROL PANEL (OPL)'; dcp2.querySelector('.pt').textContent=dcp2._t;
    // TERR propre au côté OPL : le bouton du panneau copié pilote S.dcp.terrR et s'allume selon son propre état
    dcp2._fix=x=>{ const b=x.querySelector('[data-id="terr"]'); if(b) b.dataset.id='terrR'; const t=x.querySelector('[data-id="terrR"] .b'); if(t){ const on=!!S.dcp.terrR&&P.dc; t.className='b '+(on?'c':''); } }; dcp2._fix(dcp2);
    setInterval(()=>{ if(dcp2._fix) dcp2._fix(dcp2); },250);
    pu.innerHTML='<div class="pcol pA"></div><div class="pcol pB"></div>'; pu.querySelector('.pA').append(dcp,ecp,rad,tc); pu.querySelector('.pB').append(dcp2,mcdu);
    panels.pu=pu;
    // Console arrière, disposée comme le pupitre du simulateur MAT-FC (photo), de l'avant vers l'arrière :
    // spoiler + manettes · ECL / ATC / ELT + volets · 2 boîtiers radio · 2 boîtiers audio · trims + frein de parc
    const pc=document.createElement('div'); pc.className='p3d pc3d';
    const man=pnlBy(pv,'MANETTES'), ecl=pnlBy(pv,'ECL'), trm=pnlBy(pv,'TRIMS'), rtu=pnlBy(pv,'RADIO TUNING');
    pc.innerHTML='<div class="prow r1"></div><div class="prow r2"></div><div class="prow r3"></div><div class="prow r4"></div><div class="prow r5"></div>';
    panels.pc=pc;
    buildQuadrant(man);
    const spP=document.createElement('div'); spP.className='pnl spl3p'; spP.innerHTML='<div class="pt">SPOILER</div><div class="ctls"></div>';
    { const c=spP.querySelector('.ctls'), sp=man.querySelector('.splr3'); if(sp) c.appendChild(sp); const bx=document.createElement('div'); bx.className='spBtns';
      ['spDisarm','audioCancel'].forEach(id=>{ const e=man.querySelector(`.ctl[data-id="${id}"]`); if(e) bx.appendChild(e); }); c.appendChild(bx); }
    man.querySelectorAll(':scope>.ctls>br,:scope>.ctls>label.note').forEach(e=>e.remove());
    const blank=document.createElement('div'); blank.className='pnl blank3';
    const rtu2=mirrorClone(rtu); rtu2._t='RADIO TUNING UNIT (RTU 2)'; rtu2.querySelector('.pt').textContent=rtu2._t; rtu2._fix=x=>{ const d=x.querySelector('.ctls>div:first-child'); if(d) d.className='rtuS'; }; rtu2._fix(rtu2);
    const acp=side=>{ const d=document.createElement('div'); const k=l=>`<div class="acK"><i></i><span>${l}</span></div>`, tg=(a,b)=>`<div class="acT"><span>${a}</span><i></i><span>${b}</span></div>`;
      d.className='pnl acp3'; d.innerHTML=`<div class="pt">AUDIO CONTROL PANEL (${side})</div><div class="acG"><div class="acTop">${['VOR 1','VHF 1','VHF 2','INT','PA'].map(k).join('')}</div>
        <div class="acMid"><div class="acCol">${k('VOR 2')+k('MKR')}</div><div class="acSel" data-p="0"><b></b></div><div class="acCol">${k('ADF 1')+k('ADF 2')}</div></div>
        <div class="acBot">${k('DME 1')+k('DME 2')+tg('HIGH','LOW')+tg('VOICE','BOTH')+tg('INT','OFF')}</div></div>`;
      d.addEventListener('click',e=>{ const t=e.target.closest('.acK,.acT,.acSel'); if(!t) return; e.stopPropagation(); audioInit(); sound('click');
        if(t.classList.contains('acSel')){ t.dataset.p=(+t.dataset.p+1)%5; } else t.classList.toggle('on'); });
      return d; };
    pc.querySelector('.r1').append(spP,man,blank); pc.querySelector('.r2').append(ecl); pc.querySelector('.r3').append(rtu,rtu2); pc.querySelector('.r4').append(acp('CDB'),acp('OPL')); pc.querySelector('.r5').append(trm);
    // frein de parc : poignée en T rouge (tirée et tournée = serré)
    { const o=pc.querySelector('.ctl[data-id="pbrake"]'); if(o){ o.classList.add('hid3');
        const h=document.createElement('div'); h.className='pbk3'; h.dataset.tg='pbrake'; h.innerHTML='<div class="pbkW"><div class="pbkH"><i></i></div></div><span>PARKING BRAKE</span><em></em>'; o.parentElement.insertBefore(h,o);
        h.addEventListener('click',e=>{ e.stopPropagation(); const on=sw('pbrake')=='ON'; route({id:'pbrake',fx:on?0.1:0.9,fy:.5,z:'',v:''}); }); } }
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
    // spoilers (boule noire : en bas = sortis, en haut = rentrés) et robinets carburant (boules rouges sous chaque manette)
    const orig=id=>lev.querySelector(`.ctl[data-id="${id}"]`);
    ['splr','fuelLevL','fuelLevR'].forEach(id=>{ const o=orig(id); if(o) o.classList.add('hid3'); });
    const sp=document.createElement('div'); sp.className='splr3'; sp.dataset.tg='splr'; sp.innerHTML='<div class="sTrack"><b class="sBall"></b><em>RET</em><em>EXT</em></div><span>SPOILERS</span>';
    lev.insertBefore(sp, q);
    const fu=document.createElement('div'); fu.className='fuel3'; fu.innerHTML='<div class="fSlot" data-tg="fuelLevL" data-f="fuelLevL"><b></b></div><div class="fSlot" data-tg="fuelLevR" data-f="fuelLevR"><b></b></div><span>FUEL L · R<br><small>haut = OPEN · bas = CUTOFF</small></span>';
    q.appendChild(fu);
    const hit=id=>{ if(window.NET&&NET.guest){ const o=orig(id); if(o) o.click(); return; } const o=orig(id); if(o) o.click(); };
    sp.addEventListener('click',e=>{ e.stopPropagation(); hit('splr'); });
    fu.addEventListener('click',e=>{ const f=e.target.closest('[data-f]'); if(f){ e.stopPropagation(); hit(f.dataset.f); } });
    q.addEventListener('click',e=>{ const b=e.target.closest('[data-det]'); if(b){ e.stopPropagation(); if(window.NET&&NET.guest){ NET.send({t:'det',n:b.dataset.det}); return; } setThrDetent(b.dataset.det); } });
  }
  function quadTick(){ const k=$('#qKnob'); if(!k) return; const t=(S.thr[0]+S.thr[1])/2, d=DET.find(x=>x[0]==S.thrDet);
    k.style.top=(d?d[2]:(1-Math.min(t,.92)/0.92)*82+4)+'%';
    $('#qVal').textContent=(S.thrDet||'—')+' · N1 '+Math.round((E[0].n1+E[1].n1)/2)+' %'; $$('.qDet').forEach(b=>b.classList.toggle('on',b.dataset.det==S.thrDet));
    const pk=document.querySelector('.pbk3'); if(pk){ const on=sw('pbrake')=='ON'; pk.classList.toggle('on',on); pk.querySelector('em').textContent=on?'SERRÉ':'DESSERRÉ'; }
    const sb=document.querySelector('.splr3'); if(sb) sb.classList.toggle('ext',sw('splr')=='EXTENDED'); $$('.fuel3 .fSlot').forEach(f=>f.classList.toggle('open',sw(f.dataset.f)=='OPEN')); }

  // ---------- Scène ----------
  function mat(c,o={}){ return new THREE.MeshLambertMaterial(Object.assign({color:c},o)); }
  function box(w,h,d,m){ return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); }
  // place un panneau DOM : coin haut-gauche en (x,y,z), orienté par une rotation X (et Y)
  function placePanel(el,key,tl,rx,ry=0,center=false,sc=1){
    const w=el.offsetWidth, h=el.offsetHeight, P=PX*sc; el.style.width=w+'px'; el.style.height=h+'px';
    const g=new THREE.Group(); g.position.copy(tl); g.rotation.set(rx,ry,0,'YXZ');
    const o=new CSS3DObject(el); o.scale.set(P,P,P); o.position.set(center?0:w*P/2, center?0:-h*P/2, 0.0005); g.add(o);
    const back=new THREE.Mesh(new THREE.PlaneGeometry(w*P+0.012,h*P+0.012), mat(0x2c3136)); back.position.set(center?0:w*P/2, center?0:-h*P/2, -0.002); g.add(back);
    back.userData.panel=key; rayPlanes.push(back); el.dataset.p3d=key; el._g=g; el._c=center; el._w=w; el._h=h; el._s=sc;
    ckGroup.add(g); g.updateMatrixWorld(true); return {g,w:w*P,h:h*P};
  }

  // siège pilote : embase sur rails, assise et dossier galbés (cuir bleu nuit + housse mouton), appui-tête, accoudoirs
  function rbox(w,h,d,r,m){ const sh=new THREE.Shape(), x=-w/2+r, y=-h/2+r, W=w-2*r, H=h-2*r;
    sh.moveTo(x,y-r); sh.lineTo(x+W,y-r); sh.quadraticCurveTo(x+W+r,y-r,x+W+r,y); sh.lineTo(x+W+r,y+H); sh.quadraticCurveTo(x+W+r,y+H+r,x+W,y+H+r); sh.lineTo(x,y+H+r); sh.quadraticCurveTo(x-r,y+H+r,x-r,y+H); sh.lineTo(x-r,y); sh.quadraticCurveTo(x-r,y-r,x,y-r);
    const b=Math.min(r,d/2.2), g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b*.8,bevelSegments:3,curveSegments:5}); g.translate(0,0,-(d-2*b)/2); g.computeVertexNormals(); return new THREE.Mesh(g,m); }
  function pilotSeat(s){
    const g=new THREE.Group(); g.position.set(s*0.5,0,0.27);   // un peu plus près de la planche
    const leather=new THREE.MeshStandardMaterial({color:0x26324a,roughness:.62,metalness:.05}), fleece=new THREE.MeshStandardMaterial({color:0xcfc3a6,roughness:.95}),
      metal=new THREE.MeshStandardMaterial({color:0x4a4f55,roughness:.45,metalness:.3}), blk=new THREE.MeshStandardMaterial({color:0x17191c,roughness:.7});
    for(const x of [-.15,.15]){ const r=box(.04,.03,.62,metal); r.position.set(x,.015,0); g.add(r); }           // rails
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,.3,16),metal); col.position.set(0,.18,.02); g.add(col);
    const pl=rbox(.42,.05,.44,.02,blk); pl.position.set(0,.34,.02); g.add(pl);
    const cu=rbox(.46,.1,.46,.045,leather); cu.position.set(0,.41,0); g.add(cu);                               // assise
    const cf=rbox(.42,.03,.42,.014,fleece); cf.position.set(0,.47,-.01); g.add(cf);
    const bk=new THREE.Group(); bk.position.set(0,.45,.22); bk.rotation.x=.087; g.add(bk);   // dossier à 95° (5° vers l'arrière)                   // dossier incliné
    const lo=rbox(.44,.36,.11,.045,leather); lo.position.set(0,.2,0); bk.add(lo);
    const up=rbox(.4,.28,.1,.045,leather); up.position.set(0,.5,.005); bk.add(up);
    const fc=rbox(.4,.56,.03,.014,fleece); fc.position.set(0,.34,-.058); bk.add(fc);
    const hr=rbox(.26,.13,.09,.04,leather); hr.position.set(0,.72,.01); bk.add(hr);                       // appui-tête
    for(const x of [-.17,.17]){ const st=box(.015,.08,.015,metal); st.position.set(x*.5,.65,.01); bk.add(st); }
    const ar=rbox(.06,.05,.34,.02,leather); ar.position.set(-s*.26,.68,-.04); g.add(ar);                    // accoudoir côté couloir
    const as=box(.03,.22,.03,metal); as.position.set(-s*.26,.56,.1); g.add(as);
    const bl=new THREE.Mesh(new THREE.TorusGeometry(.05,.008,6,16,Math.PI),metal); bl.position.set(s*.24,.4,-.12); bl.rotation.y=Math.PI/2; g.add(bl);   // manette de réglage
    g.userData.pilotAnchor=new THREE.Vector3(0,.47,.05);   // point d'assise pour le pilote (pack à venir)
    return g; }
  function buildShell(){
    const lining=mat(0xb9bcbf), dark=mat(0x25292d), mid=mat(0x3a3f45), floorM=mat(0x2e3135), seatM=mat(0x1f2a3a);
    // plancher, parois, plafond
    const fl=box(2.1,0.04,2.4,floorM); fl.position.set(0,-0.02,-0.1); ckGroup.add(fl);
    // console latérale (tablettes)
    for(const s of [-1,1]){ const t=box(0.22,0.06,1.2,mid); t.position.set(s*0.9,0.78,-0.25); ckGroup.add(t); }
    // sièges
    X.seatG={}; for(const s of [-1,1]){ const g=pilotSeat(s); ckGroup.add(g); X.seatG[s<0?'L':'R']=g; }
    // cloison arrière + porte du poste
    const back=new THREE.Shape(); back.moveTo(-1.45,-0.45); back.lineTo(1.45,-0.45); back.lineTo(1.45,2.35); back.lineTo(-1.45,2.35); back.lineTo(-1.45,-0.45);
    const hole=new THREE.Path(); hole.moveTo(-0.33,0.02); hole.lineTo(0.33,0.02); hole.lineTo(0.33,1.85); hole.lineTo(-0.33,1.85); hole.lineTo(-0.33,0.02); back.holes.push(hole);
    const bw=new THREE.Mesh(new THREE.ShapeGeometry(back),mat(0xc4c6c8,{side:THREE.DoubleSide})); bw.position.z=0.95; ckGroup.add(bw);
    const door=new THREE.Group(); door.position.set(-0.33,0,0.95); const dp=box(0.66,1.83,0.04,mat(0xd0d2d4)); dp.position.set(0.33,0.93,0); door.add(dp); const hdl=box(0.04,0.12,0.06,mat(0x777b80)); hdl.position.set(0.6,1.0,-0.03); door.add(hdl);
    ckGroup.add(door); X.door=door;
    // plafond
    const ce=box(2.1,0.04,1.4,lining); ce.position.set(0,1.92,0.3); ckGroup.add(ce);
    // verrière : cadre continu (pare-brise 2 panneaux + fenêtres latérales), montants reliés entre eux
    const fr=mat(0x2b3035);
    const bar=(a,b,t=0.075,d=0.09)=>{ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), L=A.distanceTo(B); const m=box(t,d,L+t,fr); m.position.copy(A).add(B).multiplyScalar(.5); m.lookAt(B.x,B.y,B.z); m.translateZ(0); m.updateMatrix(); ckGroup.add(m); return m; };
    const ySB=0.90, yB=1.10, zB=-1.02, yT=1.58, zT=-0.62, xB=0.98, xT=0.93, zR=0.18, yR=1.64;
    bar([-xB,yB,zB],[xB,yB,zB],0.08,0.06);                 // bas du pare-brise
    bar([-xT,yT,zT],[xT,yT,zT],0.08,0.08);                 // haut du pare-brise
    bar([0,yB,zB],[0,yT,zT],0.09,0.07);                    // montant central
    for(const s of [-1,1]){
      bar([s*xB,yB,zB],[s*xT,yT,zT],0.10,0.08);            // montant d'angle (pare-brise / fenêtre latérale)
      bar([s*1.0,ySB,zB],[s*1.0,ySB,zR],0.06,0.08);        // appui de fenêtre latérale (plus bas : on voit le sol et le mécanicien)
      bar([s*1.0,ySB,zB],[s*1.0,yB,zB],0.06,0.08);
      bar([s*xT,yT,zT],[s*0.99,yR,zR],0.06,0.08);          // haut de fenêtre latérale
      bar([s*1.0,ySB,zR],[s*0.99,yR,zR],0.08,0.08);        // montant arrière
      // paroi latérale pleine, percée seulement de la fenêtre (aucun jour entre les panneaux)
      const sh=new THREE.Shape(); sh.moveTo(zB-0.06,-0.05); sh.lineTo(0.97,-0.05); sh.lineTo(0.97,1.98); sh.lineTo(zT-0.06,1.98); sh.lineTo(zT-0.06,yT); sh.lineTo(zB-0.06,yB); sh.lineTo(zB-0.06,-0.05);
      const hl=new THREE.Path(); hl.moveTo(zB+0.01,ySB); hl.lineTo(zR,ySB); hl.lineTo(zR,yR); hl.lineTo(zT,yT); hl.lineTo(zB+0.01,yB); hl.lineTo(zB+0.01,ySB); sh.holes.push(hl);
      const sw=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshLambertMaterial({color:0xb9bcbf,side:THREE.DoubleSide})); sw.rotation.y=-Math.PI/2; sw.position.x=s*1.03; ckGroup.add(sw); }
    // nez sous le pare-brise : plaque entre le bas du pare-brise et le haut de la planche
    { const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.03,yB-0.01,zB-0.02),new THREE.Vector3(1.03,yB-0.01,zB-0.02),new THREE.Vector3(1.03,0.97,-0.86),new THREE.Vector3(-1.03,yB-0.01,zB-0.02),new THREE.Vector3(1.03,0.97,-0.86),new THREE.Vector3(-1.03,0.97,-0.86)]); g.computeVertexNormals();
      ckGroup.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x2b3035,side:THREE.DoubleSide}))); }
    { const fw=box(2.1,0.98,0.04,mid); fw.position.set(0,0.48,-0.88); ckGroup.add(fw); }           // bas de la planche jusqu'au plancher
    // plafond fermé : bandeau au-dessus du pare-brise et plafond jusqu'à la cloison
    { const hb=box(2.1,0.42,0.04,lining); hb.position.set(0,1.78,zT-0.03); ckGroup.add(hb); const cl=box(2.12,0.04,1.66,lining); cl.position.set(0,1.97,0.15); ckGroup.add(cl); }
    // plafond avant entre pare-brise et plafonnier
    const cf=box(2.1,0.04,0.25,lining); cf.position.set(0,1.62,-0.55); ckGroup.add(cf);
    // auvent (dessus), surround planche
    const gl=box(1.95,0.03,0.22,dark); gl.position.set(0,1.065,-1.05); ckGroup.add(gl);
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
    // auvent réduit (×0.8), posé au-dessus de la planche et très incliné pour ne plus masquer les écrans
    const gsS=0.8, gsw=W('gs')*gsS, gsh=H('gs')*gsS, gA=-0.95, gBot=new THREE.Vector3(-gsw/2,0.985+0.012,-0.86);
    placePanel(panels.gs,'gs',gBot.clone().add(new THREE.Vector3(0,gsh*Math.cos(gA),gsh*Math.sin(gA))),gA,0,false,gsS);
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
    // console : réduite et légèrement relevée pour rester entièrement devant les yeux (évite les défauts d'affichage)
    const pcS=0.72, pcw=W('pc')*pcS, pcA=-1.32; placePanel(panels.pc,'pc',new THREE.Vector3(-pcw/2,puBot.y-0.005,puBot.z+0.01),pcA,0,false,pcS);
    const pedTopY=puBot.y; const pdM=ckGroup.children.find(m=>m.geometry&&m.geometry.parameters&&m.geometry.parameters.depth==0.95);
    const pcLen=H('pc')*pcS*Math.sin(-pcA);
    if(pdM){ const dz=Math.max(0.95,pcLen+0.12); pdM.scale.set(Math.max(puw,pcw)/0.70+0.05,(pedTopY-0.02)/0.55,dz/0.95); pdM.position.y=(pedTopY-0.02)/2; pdM.position.z=puBot.z+dz/2-0.08; }
  }

  // ---------- Caméra et contrôles ----------
  function applyCam(dt){
    const k=Math.min(1,dt*8);
    cam.yaw+=(cam.tYaw-cam.yaw)*k; cam.pitch+=(cam.tPitch-cam.pitch)*k; cam.fov+=(cam.tFov-cam.fov)*k;
    camera.position.copy(EYE[cam.seat]);
    if(X.seatG){ X.seatG.L.visible=cam.seat!='L'||cam.view=='cabin'; X.seatG.R.visible=cam.seat!='R'||cam.view=='cabin'; }
    { const ay=Math.abs(((cam.yaw%360)+540)%360-180), b=Math.max(0,Math.min(1,(ay-80)/80)); if(b>0){ const sx=cam.seat=='R'?1:-1; camera.position.x-=sx*0.2*b; camera.position.y+=0.12*b; camera.position.z+=0.12*b; } }
    if(cam.view=='cabin') camera.position.set(0,1.55,0.7);
    camera.rotation.set(cam.pitch*Math.PI/180, cam.yaw*Math.PI/180*-1, 0,'YXZ');
    if(Math.abs(camera.fov-cam.fov)>.01){ camera.fov=cam.fov; camera.updateProjectionMatrix(); }
  }
  function setView(v){ const p=VIEWS[v]; if(!p) return; cam.view=v; const flip=(cam.seat=='R'&&(v=='ped'||v=='ovh'||v=='cons'))?-1:1;
    cam.tYaw=p.yaw*flip+(v=='seat'||v=='main'||v=='out'?(cam.seat=='R'?-6:6):0); cam.tPitch=p.pitch; cam.tFov=p.fov;
    if(v=='cabin'&&X.door) openDoor(true);
    $$('#vBar [data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view==v)); }
  function setSeat(s){ cam.seat=s; }
  // rendu CSS 3D à l'échelle ×1000 : les navigateurs coupent les plans trop proches de l'œil quand
  // les distances sont exprimées en très petites unités ; on agrandit le monde, pas la caméra.
  const CSSK=1000, _cp=new THREE.Vector3(), _cq=new THREE.Quaternion(), _S=new THREE.Matrix4().makeScale(CSSK,CSSK,CSSK); let cssCam=null; const _saved=[];
  function cssRender(){ if(!cssCam) cssCam=new THREE.PerspectiveCamera(camera.fov,camera.aspect,0.1,1e7);
    camera.getWorldPosition(_cp); camera.getWorldQuaternion(_cq); cssCam.position.copy(_cp).multiplyScalar(CSSK); cssCam.quaternion.copy(_cq);
    cssCam.fov=camera.fov; cssCam.aspect=camera.aspect; cssCam.updateProjectionMatrix(); cssCam.updateMatrixWorld(true);
    _saved.length=0; scene.traverse(o=>{ if(o.isCSS3DObject){ _saved.push([o,o.matrixWorld.clone()]); o.matrixWorld.premultiply(_S); } });
    const au=scene.matrixWorldAutoUpdate; scene.matrixWorldAutoUpdate=false;
    try{ cssR.render(scene,cssCam); } finally { scene.matrixWorldAutoUpdate=au; for(const [o,m] of _saved) o.matrixWorld.copy(m); } }
  // un panneau qui passe derrière la caméra est masqué (les navigateurs l'affichent mal)
  const _v=new THREE.Vector3();
  function cullPanels(){ camera.updateMatrixWorld(); const inv=camera.matrixWorldInverse;
    for(const k in panels){ const el=panels[k]; if(!el._g) continue; const Q=PX*(el._s||1), w=el._w*Q, h=el._h*Q; let behind=0;
      for(const [x,y] of [[0,0],[w,0],[0,-h],[w,-h]]){ _v.set(x,y,0); el._g.localToWorld(_v); _v.applyMatrix4(inv); if(_v.z>-0.01) behind++; }
      el._behind=behind; const hide=behind>=4; if(el._hid!==hide){ el._hid=hide; el._g.children[0].visible=!hide; } } }
  // vise un élément DOM placé en 3D (commande à montrer)
  function aimEl(el,fov){ const root=el&&el.closest('[data-p3d]'); if(!root||!root._g) return false;
    let x=el.offsetWidth/2, y=el.offsetHeight/2, n=el; while(n&&n!==root){ x+=n.offsetLeft; y+=n.offsetTop; n=n.offsetParent; }
    if(n!==root){ const r=el.getBoundingClientRect(), rr=root.getBoundingClientRect(); if(!rr.width) return false; x=(r.left+r.width/2-rr.left)/rr.width*root._w; y=(r.top+r.height/2-rr.top)/rr.height*root._h; }
    const Q=PX*(root._s||1), lp=root._c?new THREE.Vector3(x*Q-root._w*Q/2,-y*Q+root._h*Q/2,0):new THREE.Vector3(x*Q,-y*Q,0);
    root._g.updateMatrixWorld(true); const wp=root._g.localToWorld(lp), p=ckGroup.worldToLocal(wp.clone()), e=camera.position, dx=p.x-e.x, dy=p.y-e.y, dz=p.z-e.z;
    cam.tYaw=Math.atan2(dx,-dz)/D2R; cam.tPitch=Math.atan2(dy,Math.hypot(dx,dz))/D2R; cam.tFov=fov||38; cam.view=''; return true; }
  // position (repère du poste) d'une commande affichée en 3D ; côté OPL : on préfère la copie du panneau côté droit
  function ctlPos(id,side){ const box=document.getElementById('ck3d'); if(!box) return null; let L=[...box.querySelectorAll(`[data-id="${id}"],[data-k="${id}"],[data-ecl="${id}"]`)];
    if(!L.length&&id=='kVALID') L=[...box.querySelectorAll('[data-k="VALID"],[data-ecl="VALID"]')]; if(!L.length) return null;
    const pts=[]; for(const el of L){ const root=el.closest('[data-p3d]'); if(!root||!root._g) continue;
      let x=el.offsetWidth/2, y=el.offsetHeight/2, n=el; while(n&&n!==root){ x+=n.offsetLeft; y+=n.offsetTop; n=n.offsetParent; } if(n!==root) continue;
      const Q=PX*(root._s||1), lp=root._c?new THREE.Vector3(x*Q-root._w*Q/2,-y*Q+root._h*Q/2,0):new THREE.Vector3(x*Q,-y*Q,0);
      root._g.updateMatrixWorld(true); pts.push(ckGroup.worldToLocal(root._g.localToWorld(lp))); }
    if(!pts.length) return null; const sx=side=='R'?.46:-.46; pts.sort((a,b)=>Math.abs(a.x-sx)-Math.abs(b.x-sx)); return pts[0]; }
  // ---------- Panneaux en 2D : fenêtre flottante déplaçable, avec les vraies commandes ----------
  // Les éléments du panneau partent dans la fenêtre 2D (toutes leurs commandes restent actives) ; le cockpit 3D en garde une copie à jour.
  const FL={}; let FLZ=60; const FLN={ovh:'Plafonnier',gs:'Auvent · FCP',mp:'Planche de bord',pu:'Pupitre',pc:'Console'};
  function float2D(k){ if(FL[k]){ FL[k].fw.front(); return; } const root=panels[k]; if(!root) return;
    const w=root._w||root.offsetWidth, h=root._h||root.offsetHeight;
    const W=document.createElement('div'); W.className=root.className.replace(/\bmirror\b/,''); if(root.id) W.id=root.id;
    while(root.firstChild) W.appendChild(root.firstChild);
    const m=[W,root]; root._h=''; MIRRORS.push(m);
    const fw=FloatWin({title:FLN[k],icon:FLICON,el:W,w,h,onClose:()=>close2D(k,true)});
    syncMirrors(); FL[k]={fw,W,root,m}; flBtns(); }
  function close2D(k,fromWin){ const f=FL[k]; if(!f) return; delete FL[k]; const i=MIRRORS.indexOf(f.m); if(i>=0) MIRRORS.splice(i,1);
    f.root.innerHTML=''; f.W.style.transform=''; while(f.W.firstChild) f.root.appendChild(f.W.firstChild); f.root._h=''; if(!fromWin) f.fw.close(); flBtns(); }
  const FLICON='<svg viewBox="0 0 24 16" width="22" height="15"><rect x="1" y="1" width="22" height="14" rx="2.5" fill="#2b3138" stroke="#9aa6b2" stroke-width="1.2"/><rect x="3.5" y="3.5" width="5.5" height="5" rx=".8" fill="#0c1a2a" stroke="#4fd1ff" stroke-width=".8"/><rect x="10" y="3.5" width="5.5" height="5" rx=".8" fill="#0c1a2a" stroke="#4fd1ff" stroke-width=".8"/><circle cx="19.2" cy="6" r="2" fill="none" stroke="#e8edf2" stroke-width="1"/><rect x="3.5" y="10.5" width="3" height="2.5" rx=".5" fill="#f2b33d"/><rect x="7.5" y="10.5" width="3" height="2.5" rx=".5" fill="#e8edf2"/><rect x="11.5" y="10.5" width="3" height="2.5" rx=".5" fill="#e8edf2"/><rect x="15.5" y="10.5" width="5" height="2.5" rx=".5" fill="#57d36b"/></svg>';
  function flBtns(){ let bar=document.getElementById('flBar');
    if(!bar){ bar=document.createElement('div'); bar.id='flBar'; document.body.appendChild(bar);
      // petit tableau de bord schématique : on clique sur la zone à afficher en 2D
      const Z=(k,shape,lab,lx,ly,deco='')=>`<g class="flz" data-fl="${k}"><title>${FLN[k]} : afficher en 2D (cliquer à nouveau pour fermer)</title>${shape}${deco}<text x="${lx}" y="${ly}">${lab}</text></g>`;
      const dots=(x0,y0,n,dx)=>Array.from({length:n},(_,i)=>`<circle cx="${x0+i*dx}" cy="${y0}" r="1.6" class="d"/>`).join('');
      const scr=[18,56,94,128,166].map(x=>`<rect x="${x}" y="50" width="${x==94?32:34}" height="22" rx="2" class="s"/>`).join('');
      bar.innerHTML=`<div class="flT">Cockpit en 2D</div><svg class="flMap" viewBox="0 0 220 134">
        ${Z('ovh','<polygon points="62,3 158,3 172,27 48,27" class="p"/>','PLAFOND',110,18,dots(72,9,10,8.4)+dots(68,23,0,0))}
        ${Z('gs','<rect x="38" y="31" width="144" height="13" rx="3" class="p"/>','AUVENT · FCP',110,40.5)}
        ${Z('mp','<rect x="12" y="47" width="196" height="34" rx="3" class="p"/>','PLANCHE DE BORD',110,79,scr)}
        ${Z('pu','<polygon points="82,85 138,85 144,109 76,109" class="p"/>','PUPITRE',110,104,'<line x1="100" y1="88" x2="100" y2="97" class="l"/><line x1="120" y1="88" x2="120" y2="97" class="l"/>')}
        ${Z('pc','<rect x="76" y="112" width="68" height="20" rx="3" class="p"/>','CONSOLE',110,126)}
        <rect x="2" y="88" width="66" height="42" rx="5" class="seat"/><rect x="152" y="88" width="66" height="42" rx="5" class="seat"/><text x="35" y="113" class="st">CDB</text><text x="185" y="113" class="st">OPL</text></svg>`;
      bar.addEventListener('click',e=>{ const b=e.target.closest('[data-fl]'); if(!b) return; const k=b.dataset.fl; if(FL[k]) close2D(k); else float2D(k); }); }
    bar.querySelectorAll('[data-fl]').forEach(b=>b.classList.toggle('on',!!FL[b.dataset.fl])); }
  setTimeout(flBtns,1500);
  function openDoor(o){ X.doorOpen=o; }
  function screenDir(x,y){ const r=renderer.domElement.getBoundingClientRect(); const v=new THREE.Vector3(((x-r.left)/r.width)*2-1,-((y-r.top)/r.height)*2+1,0.5); v.unproject(camera); return v.sub(camera.getWorldPosition(new THREE.Vector3())).normalize(); }
  function bindInput(){
    const box=$('#ck3d'); let drag=null; const pts=new Map(); let pinch=null;
    const isCtl=t=>t.closest('.ctl,button,input,select,label,.mcdu,[data-k],[data-l],[data-det],#hud,.hudP,[data-g]');
    box.addEventListener('pointerdown',e=>{ pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pts.size==2){ const [a,b]=[...pts.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),f:cam.tFov}; drag=null; return; }
      if(e.pointerType=='mouse' && e.button!==0) return; if(isCtl(e.target)) return; drag={x:e.clientX,y:e.clientY,yaw:cam.tYaw,pitch:cam.tPitch,m:false,id:e.pointerId}; e.stopPropagation(); },true);
    box.addEventListener('pointerdown',e=>shareCursor(e),true);
    box.addEventListener('pointermove',e=>{ if(pts.has(e.pointerId)) pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      shareCursor(e);
      if(pinch&&pts.size==2){ const [a,b]=[...pts.values()]; const d=Math.hypot(a.x-b.x,a.y-b.y); cam.tFov=clamp(pinch.f*pinch.d/Math.max(20,d),18,80); return; }
      if(!drag||drag.id!==e.pointerId) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>4) drag.m=true;
      if(drag.m){ const s=cam.fov/innerHeight; cam.tYaw=drag.yaw-dx*s*1.1; cam.tPitch=clamp(drag.pitch+dy*s*1.1,-80,85); cam.yaw=cam.tYaw; cam.pitch=cam.tPitch; cam.view=''; } },true);
    const end=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(drag&&drag.id===e.pointerId){ if(drag.m){ const kill=ev=>{ ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click',kill,{capture:true,once:true}); setTimeout(()=>removeEventListener('click',kill,true),60); } drag=null; } };
    // relâcher n'importe où (bandeau, carte, hors fenêtre) termine toujours le glisser
    addEventListener('pointerup',end,true); addEventListener('pointercancel',end,true);
    addEventListener('blur',()=>{ pts.clear(); pinch=null; drag=null; });
    addEventListener('pointermove',e=>{ if(e.pointerType=='mouse' && e.buttons==0){ if(drag) drag=null; pts.delete(e.pointerId); if(pts.size<2) pinch=null; } },true);
    document.addEventListener('mouseleave',()=>{ drag=null; pts.clear(); pinch=null; });
    box.addEventListener('wheel',e=>{ if(e.target.closest('.kn')) return; e.preventDefault(); e.stopPropagation();
      const f0=cam.tFov, f1=clamp(f0*Math.exp(clamp(e.deltaY,-120,120)*0.0022),16,80);
      if(f1<f0){ const d=screenDir(e.clientX,e.clientY).applyQuaternion(ckGroup.getWorldQuaternion(new THREE.Quaternion()).invert()), yaw=Math.atan2(d.x,-d.z)*180/Math.PI, pitch=Math.asin(d.y)*180/Math.PI, k=1-f1/f0;
        // la molette rapproche la vue de ce qui est sous la souris
        let dyw=((yaw-cam.tYaw+540)%360)-180; cam.tYaw+=dyw*k; cam.tPitch+=(pitch-cam.tPitch)*k; }
      cam.tFov=f1; cam.view=''; },{passive:false,capture:true});
    box.addEventListener('dblclick',e=>{ if(!isCtl(e.target)) setView('seat'); });
    addEventListener('keydown',e=>{ if(e.target.closest('input,textarea')||S.mcduFocus) return; const k={'1':'seat','2':'main','3':'ovh','4':'ped','5':'out','6':'cabin','7':'cons'}[e.key]; if(k){ setView(k); }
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
    $$('canvas.c3').forEach(c=>{ const s=$('#'+c.dataset.src); if(s){ const x=c.getContext('2d'); x.drawImage(s,0,0); } });
    if(now-eicT>220){ eicT=now; const src=$('#eicas'); $$('.eic3').forEach(e=>{ e.innerHTML=src.innerHTML; }); syncMirrors(); quadTick(); }
  }

  // ---------- Boucle ----------
  function frame(now){
    requestAnimationFrame(frame); const dt=Math.min(.1,(now-lastT)/1000||0.016); lastT=now; if(!ready) return;
    // qualité adaptative : on baisse la résolution si l'appareil peine, on la remonte s'il est à l'aise
    PERF.acc+=dt; PERF.n++; if(PERF.acc>2.5){ const ms=PERF.acc/PERF.n*1000; PERF.acc=0; PERF.n=0; X.fps=Math.round(1000/ms);
      const pr=renderer.getPixelRatio(), max=Math.min(devicePixelRatio||1,1.75);
      if(ms>38&&pr>0.6){ renderer.setPixelRatio(Math.max(0.6,pr-0.2)); renderer.setSize(innerWidth,innerHeight,false); X.lowQ=true; }
      else if(ms<20&&pr<max){ renderer.setPixelRatio(Math.min(max,pr+0.1)); renderer.setSize(innerWidth,innerHeight,false); } }
    applyCam(dt);
    if(X.door){ const tgt=X.doorOpen?-1.6:0; X.door.rotation.y+=(tgt-X.door.rotation.y)*Math.min(1,dt*3); }
    if(window.W3D) W3D.update(dt,acGroup,camera);
    cullPanels(); renderer.render(scene,camera); cssRender();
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
  Object.assign(X,{init,panels,FLICON:()=>FLICON,float2D,close2D,ctlPos,setView,setSeat,openDoor,setThrDetent,detVal,aimEl,cam,DET});
  Object.defineProperties(X,{scene:{get:()=>scene},camera:{get:()=>camera},ckGroup:{get:()=>ckGroup},acGroup:{get:()=>acGroup}});
  return X;
})();
