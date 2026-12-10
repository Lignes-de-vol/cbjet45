// ===================== MONDE EXTÉRIEUR 3D : Pays basque → Landes → Bordeaux =====================
// Carte stylisée (côte, lacs, forêt des Landes, villes, fleuves), relief, aéroports LFBZ et LFBD, nuages,
// et la cabine passagers (embarquement, hôtesse) derrière la porte du poste.
var W3D = (function(){
  const NM=1852, FT=0.3048;
  const B={lat0:43.0, lat1:45.35, lon0:-2.25, lon1:0.15};
  let world, ground, sky, clouds=[], cabin, paxObjs=[], hostess, t=0;
  const RWY3=[], TW=[], APR=[], SHO=[], JETS=[], SEATS=[], OLDC=[], BLDG=[];
  const toM=(lat,lon)=>{ const p=LL(lat,lon); return new THREE.Vector3(p.x*NM,0,-p.y*NM); };
  const pm=p=>new THREE.Vector3(p.x*NM,0,-p.y*NM);

  // ---------- Géographie (lat, lon) ----------
  const COAST=[[43.00,-2.25],[43.30,-2.25],[43.32,-2.05],[43.32,-1.98],[43.37,-1.80],[43.39,-1.67],[43.42,-1.61],[43.47,-1.57],[43.53,-1.525],[43.66,-1.45],[43.95,-1.37],[44.25,-1.30],[44.50,-1.26],[44.62,-1.255],[44.67,-1.245],[44.85,-1.215],[45.10,-1.18],[45.35,-1.16]];
  const ARCACHON=[[44.62,-1.20],[44.66,-1.17],[44.70,-1.05],[44.74,-1.02],[44.76,-1.10],[44.74,-1.16],[44.70,-1.21],[44.66,-1.235]];
  const LAKES=[[[45.12,-1.09],[45.22,-1.07],[45.22,-1.04],[45.13,-1.06]],[[44.98,-1.15],[45.04,-1.14],[45.04,-1.10],[44.99,-1.11]],[[44.42,-1.20],[44.56,-1.18],[44.56,-1.14],[44.43,-1.15]],[[44.32,-1.20],[44.38,-1.19],[44.38,-1.14],[44.32,-1.15]]];
  const RIVERS=[ // fleuves (largeur m)
    [[45.35,-0.84],[45.25,-0.74],[45.12,-0.66],[45.03,-0.57],[44.95,-0.53],[44.86,-0.55],[44.84,-0.56],[44.80,-0.52],[44.72,-0.43],[44.62,-0.30],[44.55,-0.24]],
    [[45.03,-0.57],[45.00,-0.45],[44.95,-0.33],[44.91,-0.24],[44.85,-0.10],[44.83,0.10]],
    [[43.53,-1.52],[43.49,-1.47],[43.52,-1.35],[43.58,-1.22],[43.67,-1.10],[43.72,-1.05],[43.85,-0.80],[43.89,-0.50]]];
  const RW=[900,600,220];
  const CITIES=[[43.485,-1.505,6.5],[43.47,-1.56,2.2],[44.84,-0.60,11],[44.86,-0.52,7],[44.65,-1.16,3.2],[43.89,-0.50,3.5],[43.71,-1.05,3.0],[43.31,-1.97,6],[43.38,-1.66,2.2],[44.92,-0.24,2.8],[45.04,-0.70,3]];
  const RELIEF=[[43.31,-1.63,860,7],[43.17,-1.55,1100,18],[43.15,-1.95,950,20],[43.20,-1.25,900,22],[43.05,-0.9,1500,30],[44.0,-0.9,90,60],[44.6,-0.5,70,40]];

  // ---------- Altitude du sol (m) ----------
  function inPoly(lat,lon,P){ let c=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const [a1,b1]=P[i],[a2,b2]=P[j]; if(((a1>lat)!=(a2>lat)) && (lon < (b2-b1)*(lat-a1)/(a2-a1)+b1)) c=!c; } return c; }
  function coastLon(lat){ for(let i=0;i<COAST.length-1;i++){ const [a,b]=COAST[i],[c,d]=COAST[i+1]; if(lat>=a&&lat<=c) return b+(d-b)*(lat-a)/((c-a)||1); } return -1.16; }
  function isSea(lat,lon){ if(lat<43.31 && lon<-1.98+(lat-43.0)*0.0) return lat<43.30&&lon<-2.0?true:false; return lon<coastLon(lat) || inPoly(lat,lon,ARCACHON); }
  function noise(x,y){ const s=Math.sin(x*12.9898+y*78.233)*43758.5453; return s-Math.floor(s); }
  function smooth(x,y){ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
    const a=noise(xi,yi), b=noise(xi+1,yi), c=noise(xi,yi+1), d=noise(xi+1,yi+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
  const fbm=(x,y)=>smooth(x,y)*.55+smooth(x*2.1,y*2.1)*.28+smooth(x*4.3,y*4.3)*.17;
  const AP=[]; // zones aplanies autour des aéroports
  function elev(lat,lon){
    if(isSea(lat,lon)) return -30;
    const dCoast=Math.max(0,(lon-coastLon(lat))*80);   // km approx
    let h=20+Math.min(60,dCoast*3)+fbm(lat*40,lon*40)*35;
    for(const [la,lo,hh,r] of RELIEF){ const d=Math.hypot((lat-la)*111,(lon-lo)*80); h+=hh*Math.exp(-(d*d)/(r*r)); }
    if(lat<43.4) h+= (43.4-lat)*2600*fbm(lat*25,lon*25);
    for(const a of AP){ const d=Math.hypot((lat-a.lat)*111,(lon-a.lon)*80); if(d<a.r) h=a.h-0.6; else if(d<a.r*2.2){ const k=(d-a.r)/(a.r*1.2); h=a.h-0.6+(h-a.h)*k*k; } }
    return h;
  }

  // ---------- Texture de la carte ----------
  function mapTexture(){
    const N=2048, cv=document.createElement('canvas'); cv.width=cv.height=N; const c=cv.getContext('2d');
    const X=lon=>(lon-B.lon0)/(B.lon1-B.lon0)*N, Y=lat=>(1-(lat-B.lat0)/(B.lat1-B.lat0))*N;
    const poly=(P,fill)=>{ c.beginPath(); P.forEach(([la,lo],i)=>i?c.lineTo(X(lo),Y(la)):c.moveTo(X(lo),Y(la))); c.closePath(); c.fillStyle=fill; c.fill(); };
    c.fillStyle='#5f7f3e'; c.fillRect(0,0,N,N);
    // champs et bocage (Pays basque, Gironde)
    for(let i=0;i<9000;i++){ const x=Math.random()*N, y=Math.random()*N, w=4+Math.random()*14, h=4+Math.random()*14; const g=110+Math.random()*60|0;
      c.fillStyle=`rgb(${g-30+Math.random()*30|0},${g+Math.random()*25|0},${g-60|0})`; c.globalAlpha=.55; c.fillRect(x,y,w,h); }
    c.globalAlpha=1;
    // forêt des Landes (pins, pare-feu en damier)
    const landes=[[43.62,-1.40],[44.60,-1.22],[44.70,-0.95],[44.72,-0.62],[44.45,-0.25],[43.90,-0.20],[43.62,-0.70]];
    poly(landes,'#2f4a26');
    c.save(); c.beginPath(); landes.forEach(([la,lo],i)=>i?c.lineTo(X(lo),Y(la)):c.moveTo(X(lo),Y(la))); c.clip();
    for(let i=0;i<5000;i++){ const x=Math.random()*N, y=Math.random()*N; c.fillStyle=Math.random()<.5?'#3a5a2e':'#263e20'; c.fillRect(x,y,10+Math.random()*16,10+Math.random()*16); }
    c.strokeStyle='#5c6a48'; c.globalAlpha=.5; c.lineWidth=1; for(let x=0;x<N;x+=22){ c.beginPath(); c.moveTo(x,0); c.lineTo(x+40,N); c.stroke(); } for(let y=0;y<N;y+=26){ c.beginPath(); c.moveTo(0,y); c.lineTo(N,y+30); c.stroke(); }
    c.restore(); c.globalAlpha=1;
    // vignoble bordelais
    for(let i=0;i<900;i++){ const la=44.6+Math.random()*0.7, lo=-0.75+Math.random()*0.7; c.fillStyle=Math.random()<.5?'#7d8a4a':'#6e7a3e'; c.fillRect(X(lo),Y(la),6+Math.random()*8,4+Math.random()*6); }
    // relief basque
    for(let i=0;i<1600;i++){ const la=43.0+Math.random()*0.42, lo=-2.25+Math.random()*1.6; c.fillStyle=Math.random()<.5?'#486a33':'#3a5a2b'; c.globalAlpha=.6; c.beginPath(); c.arc(X(lo),Y(la),4+Math.random()*10,0,7); c.fill(); }
    c.globalAlpha=1;
    // villes
    for(const [la,lo,r] of CITIES){ const px=r/((B.lon1-B.lon0)*80)*N; const g=c.createRadialGradient(X(lo),Y(la),0,X(lo),Y(la),px); g.addColorStop(0,'#9a958c'); g.addColorStop(.7,'#8b877d'); g.addColorStop(1,'rgba(139,135,125,0)'); c.fillStyle=g; c.beginPath(); c.arc(X(lo),Y(la),px,0,7); c.fill();
      for(let k=0;k<r*40;k++){ const a=Math.random()*7, d=Math.random()*px*.8; c.fillStyle=Math.random()<.5?'#b4ada1':'#77736b'; c.fillRect(X(lo)+Math.cos(a)*d,Y(la)+Math.sin(a)*d,2+Math.random()*3,2+Math.random()*3); } }
    // routes principales
    c.strokeStyle='#a39e93'; c.lineWidth=2.2; const road=P=>{ c.beginPath(); P.forEach(([la,lo],i)=>i?c.lineTo(X(lo),Y(la)):c.moveTo(X(lo),Y(la))); c.stroke(); };
    road([[43.48,-1.50],[43.72,-1.10],[44.10,-0.80],[44.50,-0.65],[44.80,-0.60]]); road([[43.48,-1.50],[43.89,-0.50]]); road([[44.84,-0.60],[44.66,-1.16]]); road([[43.48,-1.50],[43.31,-1.97]]);
    // fleuves, lacs, mer
    c.lineCap='round'; RIVERS.forEach((R,i)=>{ c.strokeStyle='#3d6f8e'; c.lineWidth=Math.max(2,RW[i]/((B.lon1-B.lon0)*80000)*N*1.2); road(R); });
    LAKES.forEach(L=>poly(L,'#356b8c')); poly(ARCACHON,'#3f7b96');
    const sea=[[B.lat0-1,B.lon0-1]].concat(COAST.map(p=>p)).concat([[B.lat1+1,COAST[COAST.length-1][1]],[B.lat1+1,B.lon0-1]]);
    poly(sea,'#2c5f86');
    // plages
    c.strokeStyle='#d8c99a'; c.lineWidth=3; road(COAST.filter(p=>p[0]>43.47));
    const tx=new THREE.CanvasTexture(cv); tx.anisotropy=8; return tx;
  }

  // ---------- Sol ----------
  function buildGround(){
    const NX=180, NY=200, g=new THREE.BufferGeometry(), pos=[], uv=[], idx=[], col=[];
    for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ const lat=B.lat0+(B.lat1-B.lat0)*j/NY, lon=B.lon0+(B.lon1-B.lon0)*i/NX, p=toM(lat,lon), h=elev(lat,lon);
      pos.push(p.x,Math.max(-25,h),p.z); uv.push(i/NX,j/NY); }
    for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const a=j*(NX+1)+i, b=a+1, c=a+NX+1, d=c+1; idx.push(a,b,c,b,d,c); }
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
    ground=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:mapTexture()})); world.add(ground);
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(900000,900000),new THREE.MeshLambertMaterial({color:0x2c5f86})); sea.rotation.x=-Math.PI/2; sea.position.y=-1; world.add(sea);
  }

  // ---------- Aéroports ----------
  function rwyTexture(len,num1,num2){
    const W=256, H=Math.round(256*len/45/4), cv=document.createElement('canvas'); cv.width=W; cv.height=Math.min(8192,H); const c=cv.getContext('2d'), sc=cv.height/len;
    c.fillStyle='#3b3d40'; c.fillRect(0,0,W,cv.height);
    if(W3D.asph){ const tw=Math.max(8,Math.round(7*W/45)), th=Math.max(4,Math.round(7*sc)), pc=document.createElement('canvas'); pc.width=tw; pc.height=th; pc.getContext('2d').drawImage(W3D.asph,0,0,tw,th); c.fillStyle=c.createPattern(pc,'repeat'); c.fillRect(0,0,W,cv.height); c.fillStyle='rgba(20,22,26,.25)'; c.fillRect(0,0,W,cv.height); }
    else for(let i=0;i<4000;i++){ c.fillStyle=Math.random()<.5?'#46484b':'#333538'; c.fillRect(Math.random()*W,Math.random()*cv.height,2,2); }
    c.fillStyle='#e9e9e9'; c.fillRect(6,0,4,cv.height); c.fillRect(W-10,0,4,cv.height);
    for(let y=60*sc;y<cv.height-60*sc;y+=50*sc) c.fillRect(W/2-2,y,4,30*sc);
    const ends=(y0,dir,num)=>{ for(let k=0;k<8;k++){ c.fillRect(16+k*14,y0,8,dir*30*sc); c.fillRect(W-24-k*14,y0,8,dir*30*sc); }
      c.save(); c.translate(W/2,y0+dir*48*sc); if(dir<0) c.rotate(Math.PI); c.font=`bold ${Math.round(22*sc)}px sans-serif`; c.textAlign='center'; c.textBaseline='top'; c.fillText(num,0,0); c.restore();
      for(const d of [150,300,450]){ const yy=y0+dir*d*sc; c.fillRect(40,yy,14,dir*22*sc); c.fillRect(W-54,yy,14,dir*22*sc); }
      c.fillRect(30,y0+dir*300*sc,34,dir*45*sc); c.fillRect(W-64,y0+dir*300*sc,34,dir*45*sc); };
    ends(4,1,num1); ends(cv.height-4,-1,num2);
    const tx=new THREE.CanvasTexture(cv); tx.anisotropy=8; return tx;
  }
  function strip(p0,p1,w,y,m){ const d=new THREE.Vector3().subVectors(p1,p0), L=d.length(); const ms=new THREE.Mesh(new THREE.PlaneGeometry(w,L),m);
    ms.rotation.order='YXZ'; ms.rotation.set(-Math.PI/2,Math.atan2(-d.x,-d.z),0); ms.position.copy(p0).add(p1).multiplyScalar(.5); ms.position.y=y; return ms; }
  function runway(thrA,thrB,num1,num2,y){ const L=thrA.distanceTo(thrB)+120, m=new THREE.MeshLambertMaterial({map:rwyTexture(L,num1,num2)});
    const d=new THREE.Vector3().subVectors(thrB,thrA).normalize(), a=thrA.clone().addScaledVector(d,-60), b=thrB.clone().addScaledVector(d,60);
    const r=strip(b,a,45,y,m); world.add(r); RWY3.push({m:r,L,num1,num2});
    const sh=strip(b.clone().addScaledVector(d,80),a.clone().addScaledVector(d,-80),75,y-0.15,new THREE.MeshLambertMaterial({color:0x6d7a52})); world.add(sh); SHO.push({m:sh,L:L+160});
    // feux de bord de piste et d'approche
    const lm=new THREE.MeshBasicMaterial({color:0xfff2c0}), lg=new THREE.BoxGeometry(0.6,0.5,0.6), n=Math.floor(L/60);
    const side=new THREE.Vector3(-d.z,0,d.x);
    for(let k=0;k<=n;k++){ for(const s of [-1,1]){ const p=a.clone().addScaledVector(d,k*L/n).addScaledVector(side,s*24); const l=new THREE.Mesh(lg,lm); l.position.set(p.x,y+0.3,p.z); world.add(l); } }
    for(let k=1;k<=10;k++){ const p=thrA.clone().addScaledVector(d,-k*60); for(let s=-3;s<=3;s++){ const l=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:0xfff6d8})); const q=p.clone().addScaledVector(side,s*3); l.position.set(q.x,y+0.6,q.z); world.add(l); } }
    // rampe PAPI à gauche du seuil d'atterrissage
    for(let k=0;k<4;k++){ const p=thrA.clone().addScaledVector(d,300).addScaledVector(side,-(32+k*9)); const l=new THREE.Mesh(new THREE.BoxGeometry(1.5,1,1.5),new THREE.MeshBasicMaterial({color:k<2?0xff3020:0xffffff})); l.position.set(p.x,y+0.6,p.z); world.add(l); }
  }
  const twM=()=>new THREE.MeshLambertMaterial({color:0x48494c}), ylM=new THREE.MeshBasicMaterial({color:0xe6c23a});
  function taxiway(P,y,w=23){ for(let i=0;i<P.length-1;i++){ const m=strip(P[i],P[i+1],w,y-0.03,twM()); world.add(m); TW.push({m,w,L:P[i].distanceTo(P[i+1])}); world.add(strip(P[i],P[i+1],0.4,y+0.02,ylM)); }
    for(const p of P){ const c=new THREE.Mesh(new THREE.CircleGeometry(w/2,20),twM()); c.rotation.x=-Math.PI/2; c.position.set(p.x,y-0.03,p.z); world.add(c); TW.push({m:c,w,L:w}); } }
  function apron(P,y){ const sh=new THREE.Shape(); P.forEach((p,i)=>i?sh.lineTo(p.x,-p.z):sh.moveTo(p.x,-p.z)); const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshLambertMaterial({color:0x6f7174})); m.rotation.x=-Math.PI/2; m.position.y=y-0.05; world.add(m); APR.push(m); }
  function winTex(w,h,floors){ const cv=document.createElement('canvas'); cv.width=256; cv.height=128; const c=cv.getContext('2d'); c.fillStyle='#d9d6cf'; c.fillRect(0,0,256,128);
    for(let f=0;f<floors;f++){ c.fillStyle='#3b5368'; c.fillRect(4,8+f*(120/floors),248,(120/floors)*.55); } const tx=new THREE.CanvasTexture(cv); return tx; }
  function building(p,w,d,h,rot,col=0xd9d6cf,floors=2){ const mats=[new THREE.MeshLambertMaterial({map:winTex(w,h,floors)}),new THREE.MeshLambertMaterial({map:winTex(w,h,floors)}),new THREE.MeshLambertMaterial({color:0x8d8f92}),new THREE.MeshLambertMaterial({color:col}),new THREE.MeshLambertMaterial({map:winTex(w,h,floors)}),new THREE.MeshLambertMaterial({map:winTex(w,h,floors)})];
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats); b.position.set(p.x,p.y+h/2,p.z); b.rotation.y=rot; world.add(b); return b; }
  function tower(p,h){ const s=new THREE.Mesh(new THREE.CylinderGeometry(2.5,3.5,h,12),new THREE.MeshLambertMaterial({color:0xe2e0da})); s.position.set(p.x,p.y+h/2,p.z); world.add(s);
    const cab=new THREE.Mesh(new THREE.CylinderGeometry(6,5,5,8),new THREE.MeshLambertMaterial({color:0x2c4456})); cab.position.set(p.x,p.y+h+2.5,p.z); world.add(cab); }
  function parkedJet(p,hdg,col=0xffffff){ const g=new THREE.Group(), m=new THREE.MeshLambertMaterial({color:col});
    const f=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,26,12),m); f.rotation.x=Math.PI/2; f.position.y=3; g.add(f);
    const w=new THREE.Mesh(new THREE.BoxGeometry(22,0.4,4),m); w.position.set(0,2.4,1); g.add(w); const tl=new THREE.Mesh(new THREE.BoxGeometry(0.4,5,3),m); tl.position.set(0,6,12); g.add(tl);
    const st=new THREE.Mesh(new THREE.BoxGeometry(8,0.3,2.2),m); st.position.set(0,8.4,12.5); g.add(st);
    g.position.copy(p); g.rotation.y=-hdg*Math.PI/180; world.add(g); JETS.push(g); }
  const off2=(p,brg,m)=>p.clone().add(new THREE.Vector3(Math.sin(brg*Math.PI/180)*m,0,-Math.cos(brg*Math.PI/180)*m));

  function buildAirports(){
    // --- LFBZ : piste 09/27, aérogare au nord ---
    const bz=NDB.AP.LFBZ, t27=pm(bz.rwys['27'].p), t09=pm(bz.rwys['09'].p), yz=bz.rwys['27'].elev*FT;
    runway(t27,t09,'27','09',yz);
    const st=pm(BZ.stand), hp=pm(BZ.hp27);
    const mid=t27.clone().lerp(t09,.5);
    const taxiN=off2(mid,358,200);
    taxiway([hp,off2(t27,330,160),off2(t27,300,160).lerp(taxiN,.2),taxiN],yz);
    taxiway([off2(t27,0,0).lerp(t09,.04),hp],yz);
    taxiway([taxiN,st.clone().add(new THREE.Vector3(0,0,30))],yz);
    taxiway([off2(mid,0,40),taxiN],yz);
    apron([off2(st,135,140),off2(st,45,140),off2(st,315,170),off2(st,225,170)],yz);
    BLDG.push({k:'bz',m:building(off2(st,0,95).setY(yz),160,40,14,0,0xd9d6cf,2)}); tower(off2(st,70,190).setY(yz),26);
    parkedJet(off2(st,90,60).setY(yz),180,0xf4f4f4); parkedJet(off2(st,270,55).setY(yz),180,0xe8eef8);
    // --- LFBD : 05/23 et 11/29, aérogare à l'est ---
    const bd=NDB.AP.LFBD, a23=pm(bd.rwys['23'].p), a05=pm(bd.rwys['05'].p), a11=pm(bd.rwys['11'].p), a29=pm(bd.rwys['29'].p), yd=bd.rwys['23'].elev*FT;
    runway(a23,a05,'23','05',yd); runway(a29,a11,'29','11',yd);
    const sb=pm(BD.stand), ex=pm(BD.exitTw), tw1=pm(BD.tw1), tw2=pm(BD.tw2);
    taxiway([ex,tw1,tw2,sb.clone().add(new THREE.Vector3(0,0,-30))],yd);
    taxiway([a23.clone().lerp(a05,.22),ex],yd);
    apron([off2(sb,120,260),off2(sb,40,220),off2(sb,330,200),off2(sb,230,230)],yd);
    building(off2(sb,95,120).setY(yd),60,280,16,-0.35,0xd6d3cc,2); building(off2(sb,150,180).setY(yd),120,60,13,0.3,0xcdd2d6,2);
    tower(off2(sb,20,330).setY(yd),36);
    for(const k of [1,2,3,4]) parkedJet(off2(sb,200,60*k).setY(yd),290,k%2?0xf4f4f4:0xe0e6ef);
  }

  // ---------- Ciel et nuages ----------
  function buildSky(scene){
    const g=new THREE.SphereGeometry(150000,32,16), cols=[], p=g.attributes.position;
    for(let i=0;i<p.count;i++){ const y=p.getY(i)/150000, c=new THREE.Color().lerpColors(new THREE.Color(0xcfe0ef),new THREE.Color(0x3d78c6),Math.max(0,Math.min(1,y*2.2))); cols.push(c.r,c.g,c.b); }
    g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    sky=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false})); scene.add(sky);
    scene.fog=new THREE.Fog(0xc7d7e6,9000,95000);
    const cv=document.createElement('canvas'); cv.width=cv.height=128; const c=cv.getContext('2d');
    for(let i=0;i<14;i++){ const x=30+Math.random()*68, y=40+Math.random()*48, r=18+Math.random()*26; const gr=c.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(255,255,255,.9)'); gr.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=gr; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
    const tx=new THREE.CanvasTexture(cv);
    for(let i=0;i<420;i++){ const lat=B.lat0+Math.random()*(B.lat1-B.lat0), lon=B.lon0+Math.random()*(B.lon1-B.lon0), p=toM(lat,lon);
      const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,opacity:.85,depthWrite:false,color:0xf6f8fb})); const sz=900+Math.random()*1800;
      s.scale.set(sz,sz*.55,1); s.position.set(p.x,(3600+Math.random()*1800)*FT,p.z); world.add(s); clouds.push(s); }
  }

  // ---------- Cabine passagers ----------
  const SHIRTS=[0x2f5d8c,0x8c2f2f,0x3d7a4a,0xc9a227,0x6b4c8c,0x444444,0xd0d0d0,0x8a5a3c,0x2e8c8c,0xb05a7a];
  function person(col,skin=0xe0b899,h=1.0){ const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.2,0.62*h,10),new THREE.MeshLambertMaterial({color:col})); b.position.y=0.31*h; g.add(b);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(0.11,12,10),new THREE.MeshLambertMaterial({color:skin})); hd.position.y=0.73*h; g.add(hd);
    const hair=new THREE.Mesh(new THREE.SphereGeometry(0.115,12,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshLambertMaterial({color:[0x2a1d14,0x5a3d22,0x8a6a3a,0x111111][Math.random()*4|0]})); hair.position.y=0.75*h; g.add(hair); return g; }
  function buildCabin(ck){
    cabin=new THREE.Group(); cabin.position.z=0.95; ck.add(cabin);
    const shell=new THREE.Mesh(new THREE.CylinderGeometry(1.32,1.32,17,24,1,true,0,Math.PI*2),new THREE.MeshLambertMaterial({color:0xe7e5df,side:THREE.BackSide})); shell.rotation.x=Math.PI/2; shell.position.set(0,0.95,8.5); cabin.add(shell); OLDC.push(shell);
    const cap=new THREE.Mesh(new THREE.CircleGeometry(1.33,24),new THREE.MeshLambertMaterial({color:0xdedcd6,side:THREE.DoubleSide})); cap.position.set(0,0.95,16.95); cabin.add(cap);
    const under=new THREE.Mesh(new THREE.PlaneGeometry(2.7,17),new THREE.MeshLambertMaterial({color:0x2e3135,side:THREE.DoubleSide})); under.rotation.x=-Math.PI/2; under.position.set(0,-0.02,8.5); cabin.add(under);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(2.3,17),new THREE.MeshLambertMaterial({color:0x4a4f6a})); fl.rotation.x=-Math.PI/2; fl.position.set(0,0.0,8.5); cabin.add(fl); OLDC.push(fl);
    const aisle=new THREE.Mesh(new THREE.PlaneGeometry(0.42,16),new THREE.MeshLambertMaterial({color:0x7a2f35})); aisle.rotation.x=-Math.PI/2; aisle.position.set(0,0.01,9); cabin.add(aisle); OLDC.push(aisle);
    const bins=[-1,1].map(s=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(0.45,0.3,14),new THREE.MeshLambertMaterial({color:0xf2f1ed})); b.position.set(s*0.95,1.65,9.5); cabin.add(b); OLDC.push(b); return b; });
    // hublots
    for(let r=0;r<12;r++) for(const s of [-1,1]){ const w=new THREE.Mesh(new THREE.CircleGeometry(0.12,14),new THREE.MeshBasicMaterial({color:0x9cc4e8})); w.position.set(s*1.25,1.15,3.2+r*0.82); w.rotation.y=-s*Math.PI/2; cabin.add(w); OLDC.push(w); }
    // galley avant et porte passagers (côté gauche)
    const gal=new THREE.Mesh(new THREE.BoxGeometry(0.7,1.9,0.8),new THREE.MeshLambertMaterial({color:0xcfd2d6})); gal.position.set(0.8,0.95,1.2); cabin.add(gal); OLDC.push(gal);
    { const tm=new THREE.MeshLambertMaterial({color:0xd8dbdf,side:THREE.DoubleSide}), tg=new THREE.Group();
      const fl2=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.2),new THREE.MeshLambertMaterial({color:0x55595f,side:THREE.DoubleSide})); fl2.rotation.x=-Math.PI/2; fl2.position.set(-2.55,0.01,1.25); tg.add(fl2);
      for(const dz of [-0.6,0.6]){ const w=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.1),tm); w.position.set(-2.55,1.05,1.25+dz); tg.add(w); }
      const rf=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.2),tm); rf.rotation.x=Math.PI/2; rf.position.set(-2.55,2.1,1.25); tg.add(rf);
      const end=new THREE.Mesh(new THREE.PlaneGeometry(1.2,2.1),new THREE.MeshLambertMaterial({color:0xbfc4ca,side:THREE.DoubleSide})); end.rotation.y=Math.PI/2; end.position.set(-3.85,1.05,1.25); tg.add(end);
      const lp=new THREE.PointLight(0xfff4e0,0.5,4); lp.position.set(-2.4,1.9,1.25); tg.add(lp); tg.visible=false; cabin.add(tg); W3D.tunnel=tg; }
    const doorF=new THREE.Mesh(new THREE.BoxGeometry(0.06,1.75,0.85),new THREE.MeshLambertMaterial({color:0xdcdad4})); doorF.position.set(-1.2,0.9,1.25); cabin.add(doorF); W3D.paxDoor=doorF;
    // sièges 2+2, 11 rangées (44 places)
    const seatM=new THREE.MeshLambertMaterial({color:0x223a6a}), seats=[];
    for(let r=0;r<11;r++) for(const x of [-0.82,-0.36,0.36,0.82]){ const z=2.9+r*0.84; const s=new THREE.Group();
      const c=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.12,0.45),seatM); c.position.y=0.45; s.add(c); const bk=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.7,0.1),seatM); bk.position.set(0,0.82,0.24); s.add(bk);
      s.position.set(x,0,z); cabin.add(s); SEATS.push(s); seats.push(new THREE.Vector3(x,0.2,z)); }
    // passagers (embarquement de l'avant vers l'arrière)
    const order=[...seats.keys()].sort((a,b)=>seats[b].z-seats[a].z+(Math.random()-.5)*1.2);
    paxObjs=order.map((k,i)=>{ const p=person(SHIRTS[i%SHIRTS.length],[0xe0b899,0xc58c63,0x8d5a3b,0xf1d2b6][i%4]); p.visible=false; p.position.copy(seats[k]); p.rotation.y=Math.PI; cabin.add(p); return {o:p,seat:seats[k],st:'out',t:0,pose:()=>{},sitY:0.2}; });
    hostess=person(0x1d2a4f,0xf1d2b6,1.08); hostess.position.set(0.48,0,1.85); hostess.rotation.y=Math.PI; cabin.add(hostess);
    const scarf=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.06,0.05),new THREE.MeshLambertMaterial({color:0xc8102e})); scarf.position.set(0,0.62,-0.17); hostess.add(scarf);
    const lamp=new THREE.PointLight(0xfff6e8,0.7,12); lamp.position.set(0,1.8,6); cabin.add(lamp);
  }
  function cabinTick(dt){
    if(!cabin) return; const n=Math.round(S.pax||0), doorPos=new THREE.Vector3(-0.9,0,1.3);
    if(!W3D.pax) paxObjs.forEach((p,i)=>{ const want=i<n;
      if(want&&p.st=='out'){ p.st='walk'; p.t=0; p.o.visible=true; p.o.position.copy(doorPos); p.pose('stand'); }
      if(!want&&(p.st=='sit'||p.st=='walk')){ p.st='leave'; p.t=0; p.pose('stand'); p.o.position.y=0; }
      if(p.st=='walk'){ p.t+=dt; const tgtA=new THREE.Vector3(0,0,p.seat.z); const o=p.o.position;
        if(Math.abs(o.z-p.seat.z)>0.05){ o.x+=(0-o.x)*Math.min(1,dt*4); o.z+=Math.sign(p.seat.z-o.z)*Math.min(Math.abs(p.seat.z-o.z),dt*1.6); p.o.rotation.y=Math.PI; o.y=Math.abs(Math.sin(p.t*8))*0.03; }
        else { o.x+=(p.seat.x-o.x)*Math.min(1,dt*3); o.y=0; if(Math.abs(o.x-p.seat.x)<0.03){ p.st='sit'; p.o.rotation.y=0; o.x=p.seat.x; o.z=p.seat.z; o.y=p.sitY; p.pose('sit'); } } }
      if(p.st=='leave'){ const o=p.o.position; p.t+=dt; if(Math.abs(o.x)>0.03){ o.x+=(0-o.x)*Math.min(1,dt*3); o.y=0; } else { o.z-=dt*1.7; p.o.rotation.y=0; if(o.z<1.3){ p.st='out'; p.o.visible=false; } } }
    });
    if(W3D.paxDoor){ const open=S.doorOpen; W3D.paxDoor.position.x+=((open?-1.55:-1.2)-W3D.paxDoor.position.x)*Math.min(1,dt*2); }
    hostess.visible=S.pncAboard!==false&&!(S.cabinOk&&PNCSEAT); if(PNC.on&&!W3D.packOk) pncTick(dt);
    if(!PNC.on) hostess.rotation.y=(W3D.hostessBase!=null?W3D.hostessBase:Math.PI)+Math.sin(t*0.4)*0.25;
  }

  // ---------- Pack graphique (modèles glTF et textures embarqués) ----------
  function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  function loadPack(){ const P=window.PACK3D; if(!P||!window.GLTFLoader) return;
    const L=new GLTFLoader(), dec=b=>{ const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u.buffer; };
    const glb=n=>new Promise(ok=>{ try{ L.parse(dec(P.glb[n]),'',g=>ok(g.scene),e=>{ console.warn('pack',n,e); ok(null); }); }catch(e){ console.warn('pack',n,e); ok(null); } });
    const img=n=>new Promise(ok=>{ if(!P.tex[n]) return ok(null); const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ok(null); i.src=P.tex[n]; });
    const tx=(im,rx,ry)=>{ const t=new THREE.Texture(im); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); t.anisotropy=8; t.needsUpdate=true; return t; };
    // textures
    Promise.all(['asphalte_albedo','beton_dalles_albedo','herbe_aeroport_albedo','nuage_cumulus_rgba','nuage_stratocumulus_rgba','tuiles_terre_cuite_albedo','facade_calcaire_albedo','pins_landes_albedo'].map(img)).then(([asph,bet,herb,cu,sc,tui,fac,pin])=>{
      if(asph){ W3D.asph=asph;
        RWY3.forEach(r=>{ r.m.material.map=rwyTexture(r.L,r.num1,r.num2); r.m.material.needsUpdate=true; });
        TW.forEach(o=>{ o.m.material=new THREE.MeshLambertMaterial({map:tx(asph,o.w/7,o.L/7),color:0xc4c4c4}); }); }
      if(bet) W3D.betIm=bet;
      if(bet) APR.forEach(m=>{ m.material=new THREE.MeshLambertMaterial({map:tx(bet,1/7.5,1/7.5),color:0xe2e2e2}); });
      if(herb) SHO.forEach(o=>{ o.m.material=new THREE.MeshLambertMaterial({map:tx(herb,75/16,o.L/16)}); });
      if(cu||sc) rebuildClouds([cu,sc].filter(Boolean).map(i=>{ const t=new THREE.Texture(i); t.needsUpdate=true; return t; }));
      if(tui&&fac) addTowns(tx(fac,1,1),tui); if(pin) addForest(pin);
    });
    // modèles
    const N=['pilote-binome','pilote-pf','coque-cabine','rangee-quatre-sieges','galley-avant','chariot-cabine','valise-cabine','facade-aerogare','mat-eclairage','cones-et-cales','jet-crj200-anime','turboprop-atr72','siege-cabine','passager-adulte','passagere-adulte','passager-chemise','passagere-veste-prune','passager-manteau','passagere-tenue-sport','passager-tshirt','passagere-tenue-sauge','coordonnateur','mecanicien','agent-piste','escalier-mobile','pompier-sslia-6x6','escorte-follow-me','tracteur-bagages','chariot-bagages'];
    const gl=n=>new Promise(ok=>{ try{ L.parse(dec(P.glb[n]),'',g=>ok(g),e=>{ console.warn('pack',n,e); ok(null); }); }catch(e){ console.warn('pack',n,e); ok(null); } });
    Promise.all(N.map(n=>P.glb[n]?gl(n):Promise.resolve(null))).then(G=>{ const M={}; N.forEach((n,i)=>M[n]=G[i]);
      // matériaux : pas de métal sans carte d'environnement, et transparence par découpe (évite de voir la bouche et l'intérieur à travers la peau)
      for(const n in M){ if(!M[n]) continue; M[n].scene.traverse(o=>{ if(!o.isMesh) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(!m||m._fx) return; m._fx=1;
        if('metalness' in m){ m.metalness=Math.min(m.metalness,0.15); m.roughness=Math.max(m.roughness,0.55); }
        if(/person|human|pnc|passag|agent/i.test(n)||m.transparent){ const png=m.map&&m.map.image&&/png/i.test(m.map.userData&&m.map.userData.mimeType||''); m.transparent=false; m.depthWrite=true; m.alphaTest=/brow|lash|hair|afro|bob|ponytail|short|long|eye/i.test(m.name)?0.5:0; m.side=THREE.FrontSide; }
        m.needsUpdate=true; }); }); }
      try{
      // avions au parking : CRJ200 et ATR 72 en alternance (sinon l'ancien modèle reste)
      JETS.forEach((g,i)=>{ const src=M[i%2?'turboprop-atr72':'jet-crj200-anime']||M['jet-crj200-anime']; if(!src) return; g.clear(); const o=src.scene.clone(); g.add(o);
        if(i%2&&M['turboprop-atr72']){ const hp=[]; o.traverse(n=>{ if(/^HELICE_/.test(n.name)) hp.push(n); }); if(i%4==1) PROPS.push(...hp); } });
      if(M['siege-cabine']) SEATS.forEach(s=>{ s.clear(); const c=M['siege-cabine'].scene.clone(); c.scale.x=0.94; s.add(c); });
      // passagers animés (marche, assis) et cheffe de cabine
      const av=(g)=>{ const vis=SkeletonUtils.clone(g.scene), mx=new THREE.AnimationMixer(vis), clips={}; g.animations.forEach(c=>clips[c.name]=c);
        const map={idle:'Attente',stand:'Marche',walk:'Marche',sit:'Assis',greet:'Accueil'}; let act=null, cur=null;
        const A={visual:vis,t:0,set(k){ if(k===cur) return; cur=k; A.t=0; const c=clips[map[k]]||clips['Attente']; if(!c) return; const nx=mx.clipAction(c); nx.reset();
            if(k=='sit'||k=='greet'){ nx.setLoop(THREE.LoopOnce,1); nx.clampWhenFinished=true; } else nx.setLoop(THREE.LoopRepeat,Infinity);
            nx.play(); if(act&&act!==nx) nx.crossFadeFrom(act,0.25,false); act=nx; },
          update(dt){ A.t+=dt; mx.update(dt); } };
        vis.traverse(n=>{ if(n.isMesh){ n.frustumCulled=false; } }); return A; };
      // V4 : passagers riggés (porte → allée → rangement valise → assis), puis instanciés une fois assis
      if(M['passager-adulte']&&M['passagere-adulte']&&cabin){ try{ const PT=['passager-adulte','passagere-veste-prune','passager-chemise','passagere-tenue-sport','passager-manteau','passagere-adulte','passager-tshirt','passagere-tenue-sauge'].map(n=>M[n]).filter(Boolean); W3D.pax=paxView(PT,M['valise-cabine'],paxObjs.map(p=>p.seat)); paxObjs.forEach(p=>{ p.o.visible=false; p.st='v4'; }); W3D.pax.align(S.pax||0,true); }catch(e){ console.warn('pax v4',e); W3D.pax=null; } }
      // V4 : hôtesse riggée pilotée par la même logique de ronde (pncTick)
      // V5 : hôtesse photoréaliste (poses photographiques projetées en 2,5D, vue de face, de dos ou de profil selon la caméra)
      if(P.pnc&&hostess){ try{ const A=mkPhotoPnc(P.pnc); hostess.clear(); hostess.rotation.set(0,0,0); hostess.add(A.object); PNC.av3=A; PNC.sp=null; PNC.on=true; if(!PNC.home) PNC.home=new THREE.Vector3(0.42,0,1.75); hostess.position.copy(PNC.home); }catch(e){ console.warn('pnc v5',e); } }
      // V4 : mécanicien sur le tarmac, devant le nez côté gauche (visible depuis le poste)
      // équipage au poste : PM (homme) en place gauche, PF (pilote blonde) en place droite, assis dans les sièges du poste
      if(M['pilote-binome']&&!M['pilote-binome']._fit){ M['pilote-binome']._fit=1; fitPmHead(M['pilote-binome'].scene); }
      if(M['pilote-binome']&&M['pilote-pf']&&ckG){ for(const [k,n] of [['L','pilote-binome'],['R','pilote-pf']]){ const A=mkActor(M[n]); A.visual.traverse(o=>{ if(o.isMesh){ o.frustumCulled=false; } });
          A.place(PILPOS[k],0); A.play('VeillePoste',{loop:true}); ckG.add(A.object); PIL[k]=A; A.ik=mkArmIK(A,k); } PIL.t=0; }
      // hôtesse assise sur son strapontin, harnais attaché (cabine prête : OK CABIN), face au poste
      if(P.pncSeat&&cabin){ const g=new THREE.Group(); g.position.set(JSP[0],0,JSP[2]); cabin.add(g);
        const grey=new THREE.MeshStandardMaterial({color:0x5b6068,roughness:.6}), dark=new THREE.MeshStandardMaterial({color:0x22262c,roughness:.7});
        const B=(w,h,d,m,x,y,z,rx)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); b.position.set(x,y,z); if(rx) b.rotation.x=rx; g.add(b); return b; };
        B(.5,1.25,.05,grey,0,.72,.2); B(.46,.06,.36,dark,0,.44,.02); B(.44,.5,.06,dark,0,.8,.155); B(.3,.16,.06,dark,0,1.16,.155); for(const x of [-.24,.24]) B(.03,.06,.3,grey,x,.44,.02);
        // jambes en 3D (pantalon d'uniforme), le buste est la photo de l'hôtesse avec son harnais attaché
        const tr=new THREE.MeshStandardMaterial({color:0x0f1220,roughness:.8}), sh=new THREE.MeshStandardMaterial({color:0x0b0b0d,roughness:.35,metalness:.2});
        const cap=(r,L,m)=>new THREE.Mesh(new THREE.CapsuleGeometry(r,L,4,10),m);
        for(const x of [-.085,.085]){ const t=cap(.075,.34,tr); t.rotation.x=Math.PI/2; t.position.set(x,.45,-.14); g.add(t);
          const c=cap(.058,.36,tr); c.position.set(x*1.05,.27,-.33); c.rotation.x=.08; g.add(c);
          const f=new THREE.Mesh(new THREE.BoxGeometry(.085,.07,.22),sh); f.position.set(x*1.05,.04,-.39); g.add(f); }
        const im=new Image(), tx=new THREE.Texture(im); im.onload=()=>{ tx.needsUpdate=true; }; im.src=P.pncSeat; tx.encoding=THREE.sRGBEncoding;
        const W=291*0.00197, H=446*0.00197, pl=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.15,toneMapped:false,side:THREE.DoubleSide}));
        pl.rotation.y=Math.PI; pl.position.set(0,.5+H/2,.06); pl.renderOrder=2; g.add(pl);
        PNCSEAT={g,A:null}; g.visible=false; }
      if(M['mecanicien']&&acG){ const A=mkActor(M['mecanicien']); A.place([-7.2,0,-4.5],0); A.play('Observer'); A.object.visible=false; acG.add(A.object); MECH.A=A;
        if(cabin){ const C=mkActor(M['mecanicien']); C.object.visible=false; cabin.add(C.object); MECH.C=C; } }
      if(M['pnc-cheffe-cabine']&&hostess&&!window.PNC2D&&!PNC.av3){ const A=av(M['pnc-cheffe-cabine']); hostess.clear(); hostess.add(A.visual); W3D.hostessBase=Math.PI/4; W3D.pncAv=A; A.set('idle'); }
      // agents de piste aux deux postes, escalier mobile à la porte passagers
      if(M['agent-piste']) for(const [st,h] of [[BZ.stand,180],[BD.stand,BD.standHdg]]){ const A=av(M['agent-piste']), w=pm(st), q=off2(w,h,15); A.visual.position.set(q.x,(st===BZ.stand?NDB.AP.LFBZ.rwys['27'].elev:NDB.AP.LFBD.rwys['23'].elev)*FT,q.z); A.visual.rotation.y=-(h+180)*Math.PI/180; world.add(A.visual); A.set('idle'); AGENTS.push(A); }
      // porte ouverte : le regard par la porte tombe sur l'aire de trafic (béton), jamais sur la plage ou la lande
      if(acG&&!W3D.apronP){ const ap=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.MeshLambertMaterial({color:0x9a9c9e})); ap.rotation.x=-Math.PI/2; ap.position.set(-30,0.12,4); ap.visible=false; ap.renderOrder=-1; acG.add(ap); W3D.apronP=ap;
        const setT=()=>{ const im=W3D.betIm; if(im){ const t=new THREE.Texture(im); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(10,10); t.needsUpdate=true; ap.material.map=t; ap.material.color.set(0xd8d8d8); ap.material.needsUpdate=true; } else setTimeout(setT,800); }; setT(); }
      if(M['escalier-mobile']&&acG){ const e=M['escalier-mobile'].scene.clone(); e.rotation.y=-Math.PI/2; e.position.set(-2.32,0,2.2); e.visible=false; acG.add(e); W3D.stairs=e; }
      // trafic d'ambiance (indépendant de l'exercice)
      TRAF=traffic(); const yz=NDB.AP.LFBZ.rwys['27'].elev*FT, yd=NDB.AP.LFBD.rwys['23'].elev*FT;
      const loop=(c,pts)=>pts.map(([dx,dz])=>[c.x+dx,c.y,c.z+dz]);
      const zst=pm(BZ.stand).setY(yz), dst=pm(BD.stand).setY(yd);
      if(M['escorte-follow-me']){ TRAF.add(M['escorte-follow-me'].scene.clone(),{points:loop(zst,[[60,40],[150,40],[170,110],[90,140],[50,90]]),speed:7,radius:0.33,beacon:true});
        TRAF.add(M['escorte-follow-me'].scene.clone(),{points:loop(dst,[[-90,60],[-30,150],[60,170],[90,80],[0,40]]),speed:7,radius:0.33,beacon:true,phase:.4}); }
      if(M['tracteur-bagages']&&M['chariot-bagages']) for(const [c,pts] of [[zst,[[-60,30],[-150,30],[-170,100],[-90,130],[-50,80]]],[dst,[[-120,-30],[-200,40],[-160,120],[-60,90],[-70,10]]]]){
        TRAF.add(M['tracteur-bagages'].scene.clone(),{points:loop(c,pts),speed:4,radius:0.3,beacon:true,phase:0.1});
        TRAF.add(M['chariot-bagages'].scene.clone(),{points:loop(c,pts),speed:4,radius:0.22,phase:0.1-4.2/400});
        TRAF.add(M['chariot-bagages'].scene.clone(),{points:loop(c,pts),speed:4,radius:0.22,phase:0.1-8/400}); }
      // véhicule SSLIA en attente près des pistes : gyrophares au décollage et à l'atterrissage
      if(M['pompier-sslia-6x6']) for(const [k,c,h] of [['bz',off2(pm(BZ.thr),300,480).setY(yz),160],['bd',off2(pm(BD.thr),136,600).setY(yd),46]]){ const o=M['pompier-sslia-6x6'].scene.clone(); o.position.copy(c); o.rotation.y=-h*Math.PI/180; world.add(o);
        const lamps=[]; o.traverse(n=>{ if(/^GYRO_/.test(n.name)) n.traverse(l=>{ if(l.isMesh){ l.material=l.material.clone(); if(l.material.emissive) l.material.emissive.copy(l.material.color); lamps.push(l.material); } }); }); FIRE.push({k,lamps}); }
      // décor de cabine V3 : coque, rangées 2+2, galley (les 44 places et les passagers restent ceux du scénario)
      if(M['coque-cabine']&&M['rangee-quatre-sieges']&&cabin){ const dec=new THREE.Group(); const liner=M['coque-cabine'].scene.clone(true); dec.add(liner);
        for(let r=0;r<11;r++){ const rw=M['rangee-quatre-sieges'].scene.clone(true); rw.position.z=2.9+r*0.84; dec.add(rw); }
        if(M['galley-avant']){ const g=M['galley-avant'].scene.clone(true); g.position.set(0.80,0,1.20); dec.add(g); }
        if(M['chariot-cabine']){ const c=M['chariot-cabine'].scene.clone(true); c.position.set(0.72,0,15.4); dec.add(c); }
        if(M['valise-cabine']){ const v=M['valise-cabine'].scene.clone(true); v.position.set(-0.62,0,15.2); v.rotation.y=0.4; dec.add(v); }
        const panes=liner.getObjectByName('VITRAGE_HUBLOTS'); if(panes) panes.visible=false;
        liner.traverse(o=>{ if(/^COFFRE_/.test(o.name)) BINS.push({o,s:o.name.startsWith('COFFRE_G_')?-1:1,a:0}); });
        // plafond et cloison avant de la cabine (l'avant de la coque est ouvert)
        { const cm=new THREE.MeshLambertMaterial({color:0xe9e6df,side:THREE.DoubleSide}); const top=new THREE.Mesh(new THREE.PlaneGeometry(2.7,2.4),cm); top.rotation.x=Math.PI/2; top.position.set(0,2.02,1.0); dec.add(top);
          const fr=new THREE.Shape(); fr.moveTo(-1.4,-0.1); fr.lineTo(1.4,-0.1); fr.lineTo(1.4,2.3); fr.lineTo(-1.4,2.3); fr.lineTo(-1.4,-0.1); const hole=new THREE.Path(); hole.moveTo(-0.34,0); hole.lineTo(0.34,0); hole.lineTo(0.34,1.86); hole.lineTo(-0.34,1.86); hole.lineTo(-0.34,0); fr.holes.push(hole);
          const fw=new THREE.Mesh(new THREE.ShapeGeometry(fr),cm); fw.position.z=0.02; dec.add(fw); }
        // pack « cabine corrigée » : toit continu, bandeaux de garniture haute sur toute la longueur, garnitures du vestibule et seuil
        { const ln=new THREE.MeshStandardMaterial({color:0xb8b2a7,roughness:.88,side:THREE.DoubleSide}), bx=(sz,p)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(...sz),ln); m.position.set(...p); dec.add(m); return m; };
          bx([2.33,.047,16.05],[0,2.095,7.99]);
          for(const sg of [-1,1]){ const v=[]; for(const z of [.63,16]) for(const [x,y] of [[1.299,1.43],[1.273,1.54],[1.198,1.73],[1.048,1.91],[.78,2.08],[.57,2.117]]) v.push(sg*x,y,z);
            const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); g.setIndex(Array.from({length:5},(_,i)=>[i,i+1,i+7,i,i+7,i+6]).flat()); g.computeVertexNormals(); dec.add(new THREE.Mesh(g,ln));
            bx([.078,2.02,.66],[sg*1.12,1.01,.31]); }
          bx([2.15,.036,.66],[0,-.013,.31]); }
        // doublage extérieur de l'avant de cabine : derrière le liner, pour qu'aucun interstice ne laisse voir dehors
        // (seule l'ouverture de la porte passagers reste, fermée par le panneau de porte quand la porte est fermée)
        { const sm=new THREE.MeshLambertMaterial({color:0xd9d6cf,side:THREE.DoubleSide});
          const R=new THREE.Shape(); R.moveTo(0,-0.05); R.lineTo(3.0,-0.05); R.lineTo(3.0,2.25); R.lineTo(0,2.25); R.lineTo(0,-0.05);
          const rw=new THREE.Mesh(new THREE.ShapeGeometry(R),sm); rw.rotation.y=-Math.PI/2; rw.position.set(1.335,0,0); dec.add(rw);
          const L=new THREE.Shape(); L.moveTo(0,-0.05); L.lineTo(3.0,-0.05); L.lineTo(3.0,2.25); L.lineTo(0,2.25); L.lineTo(0,-0.05);
          const dh=new THREE.Path(); dh.moveTo(0.83,0.02); dh.lineTo(1.67,0.02); dh.lineTo(1.67,1.78); dh.lineTo(0.83,1.78); dh.lineTo(0.83,0.02); L.holes.push(dh);
          const lw=new THREE.Mesh(new THREE.ShapeGeometry(L),sm); lw.rotation.y=-Math.PI/2; lw.position.set(-1.335,0,0); dec.add(lw);
          const ce=new THREE.Mesh(new THREE.PlaneGeometry(2.75,3.0),sm); ce.rotation.x=Math.PI/2; ce.position.set(0,2.2,1.5); dec.add(ce);
          const fl2=new THREE.Mesh(new THREE.PlaneGeometry(2.75,3.0),new THREE.MeshLambertMaterial({color:0x2e3135,side:THREE.DoubleSide})); fl2.rotation.x=-Math.PI/2; fl2.position.set(0,-0.03,1.5); dec.add(fl2); }
        OLDC.forEach(o=>o.visible=false); SEATS.forEach(x=>x.visible=false); cabin.add(dec); W3D.cabinDecor=dec; }
      // escale : façades vitrées face aux postes, mâts d'éclairage, cônes et cales devant les avions stationnés
      if(M['facade-aerogare']){ const line=(c,h,n)=>{ for(let k=0;k<n;k++){ const f=M['facade-aerogare'].scene.clone(true), q=off2(c,h+90,(k-(n-1)/2)*20.6); f.position.copy(q); f.rotation.y=-h*Math.PI/180; world.add(f); } };
        const zst=pm(BZ.stand).setY(NDB.AP.LFBZ.rwys['27'].elev*FT), dst=pm(BD.stand).setY(NDB.AP.LFBD.rwys['23'].elev*FT);
        line(off2(zst,0,92),180,7); BLDG.forEach(b=>{ if(b.k=='bz'&&b.m) b.m.visible=false; });
        line(off2(dst,315,78),135,6);
        if(M['mat-eclairage']) for(const [c,hs] of [[zst,[45,135,225,315]],[dst,[20,110,200,290]]]) hs.forEach(h=>{ const m=M['mat-eclairage'].scene.clone(true), q=off2(c,h,70); m.position.copy(q); m.rotation.y=-h*Math.PI/180; world.add(m); }); }
      if(M['coordonnateur']&&cabin){ const A=mkActor(M['coordonnateur']); A.object.visible=false; cabin.add(A.object); CORDO.A=A; CORDO.v4=true; if(acG){ const X=mkActor(M['coordonnateur']); X.object.visible=false; acG.add(X.object); CORDO.X=X; } }
      else if(M['agent-piste']&&cabin){ const A=av(M['agent-piste']); A.visual.visible=false; cabin.add(A.visual); CORDO.A=A; }
      if(M['cones-et-cales']) JETS.forEach(g=>{ const c=M['cones-et-cales'].scene.clone(true); c.position.set(0,0,-14.6); g.add(c); });
      W3D.packOk=true; }catch(e){ console.warn('pack',e); }
    }); }
  // ---------- Hôtesse (images du pack PNC) : ronde, demande au commandant, accueil ----------
  const PNC={on:false,st:'idle',path:[],t:0,wait:0,pose:'repos',fl:1,anim:0};
  function buildPnc(){ const D=window.PNC2D; if(!D||!hostess) return; const tex={}; for(const k in D.s){ const tx=new THREE.TextureLoader().load(D.s[k]); tex[k]=tx; }
    const m=new THREE.SpriteMaterial({map:tex.repos,transparent:true,alphaTest:0.08,depthWrite:true}); const sp=new THREE.Sprite(m); sp.center.set(0.5,0.015625); sp.scale.set(1.76*320/448,1.76,1);
    hostess.clear(); hostess.rotation.set(0,0,0); hostess.add(sp); PNC.sp=sp; PNC.tex=tex; PNC.on=true; PNC.home=new THREE.Vector3(0.42,0,1.75); hostess.position.copy(PNC.home); }
  function snapPax(){ const n=Math.round(S.pax||0); if(W3D.pax){ W3D.pax.align(n,true); return; } paxObjs.forEach((p,i)=>{ if(i<n){ p.st='sit'; p.o.visible=true; p.o.position.set(p.seat.x,p.sitY||0,p.seat.z); p.o.rotation.y=0; p.pose('sit'); if(p.av){ p.av.t=0; } } else { p.st='out'; p.o.visible=false; } }); }
  function pncReset(){ Object.assign(PNC,{st:'idle',path:[],busy:0,steps:null,final:0,clip:''}); if(CORDO.v4){ CORDO.st='out'; [CORDO.A,CORDO.X].forEach(a=>{ if(a){ a.stop(); a.object.visible=false; } }); } if(hostess&&PNC.home) hostess.position.copy(PNC.home); }
  function pncGo(pts,next){ PNC.path=pts.map(p=>new THREE.Vector3(p[0],0,p[1])); PNC.next=next; PNC.st='walk'; }
  const TOUR=[[0,2.4,'insp'],[0,4.6,'insp'],[0,7.8,'insp'],[0,11.0,'insp'],[0,12.6,'up'],[0,6.0,''],[0,1.55,'']];
  const TOURS=[TOUR,
    [[0,3.3,'insp'],[0,5.6,'insp'],[0,8.6,'insp'],[0,13.8,'insp'],[0,1.55,'']],          // issues de secours et balisage
    [[0.05,1.3,'insp'],[-0.6,1.35,'insp'],[0.05,1.6,''],[0,1.55,'']],                    // galley et porte avant
    [[0,6.9,'insp'],[0,9.4,'insp'],[0,14.6,'insp'],[0,1.55,'']]];                         // coffres arrière et équipements
  function hostess3(dt){ const A=PNC.av3, h=hostess; if(PNC.st!==PNC._st){ PNC._st=PNC.st; PNC.ct=0; if(PNC.st=='pause') PNC.side=h.position.x>0?-1.24:1.24; } PNC.ct+=dt;
    let c='Attente', yaw=null; const fk=A.dur('FrapperPorte');
    if(PNC.st=='walk'&&PNC.path.length){ c='Marche'; yaw=PNC.yaw; }
    else if(PNC.st=='pause'){ c=PNC.next=='insp'?'InspecterCoffre':'Attente'; yaw=PNC.next=='insp'?PNC.side:null; }
    else if(PNC.st=='asking'){ c=PNC.ct<fk?'FrapperPorte':PNC.ct<fk+A.dur('DemanderAccord')+0.4?'DemanderAccord':'Attente'; yaw=0; }
    else if(PNC.st=='atdoor'){ c=S.boarding?'Accueil':'Attente'; yaw=Math.PI/2; }
    else if(PNC.st=='ask2'){ c=PNC.ct<A.dur('Rapport')+0.3?'Rapport':'Attente'; yaw=0; }
    else if(PNC.homeMv){ c='Marche'; yaw=PNC.yaw; }
    if(A.cur!==c) A.play(c,{loop:c=='Accueil'||LOOPC.has(c),restart:true,rate:c=='Marche'?1.05/.78:1});
    if(yaw!=null){ const df=Math.atan2(Math.sin(yaw-h.rotation.y),Math.cos(yaw-h.rotation.y)); h.rotation.y+=Math.max(-8*dt,Math.min(8*dt,df)); }
    if(!cabin||cabin.visible) A.update(dt); }
  function pncTick(dt){ const h=hostess, sp=PNC.sp; if(!sp&&!PNC.av3) return; const ph=window.VD&&VDP[VD.ph]?VDP[VD.ph].id:'', board=/^b[zd]_board$/.test(ph), prep=/^b[zd]_(arr|prep)$/.test(ph);
    if(S.pncAboard===false){ PNC.st='idle'; PNC.path=[]; return; }
    // déclencheurs
    if(PNC.st=='idle'&&!PNC.busy){
      if(prep){ PNC.rest=(PNC.rest==null?0:PNC.rest)-dt; if(PNC.rest<=0){ S.pncTour=1; PNC.busy=1; PNC.steps=TOURS[(PNC.k=(PNC.k||0)+1)%TOURS.length].slice(); PNC.rest=9+Math.random()*6; } }
      else if(board&&S.c.seatBelt==='OFF'&&!S.pncAsk&&!S.boardOk){ PNC.busy=1; pncGo([[0,1.5],[0,1.05]],'ask'); }
      else if(board&&S.boardOk&&S.c.seatBelt==='OFF'&&S.doorOpen&&!S.pncAtDoor){ PNC.busy=1; pncGo([[0,1.4],[-0.7,1.4]],'door'); }
      else if(board&&S.pncAtDoor&&(S.pax||0)>=44&&!S.boarding&&!S.pncReady&&(!W3D.pax||W3D.pax.allSeated())){ PNC.busy=1; PNC.steps=[[0,3.5,'insp'],[0,8.5,'insp'],[0,12.4,'insp'],[0,1.1,'']]; PNC.final=1; }
    }
    if(PNC.st=='idle'&&PNC.steps&&PNC.steps.length){ const [x,z,k]=PNC.steps.shift(); pncGo([[0,h.position.z],[x,z]],k||'stop'); }
    else if(PNC.st=='idle'&&PNC.steps&&!PNC.steps.length&&PNC.busy){ PNC.steps=null; PNC.busy=0; if(PNC.final){ PNC.final=0; S.pncReady=true; PNC.st='ask2'; } }
    // déplacement
    let pose=PNC.pose;
    if(PNC.st=='walk'){ const tg=PNC.path[0]; if(!tg){ const k=PNC.next; PNC.st=k=='insp'||k=='up'?'pause':k=='ask'?'asking':k=='door'?'atdoor':'idle'; PNC.wait=k=='insp'?Math.max(2.2,PNC.av3?PNC.av3.dur('InspecterCoffre')+0.2:0):k=='up'?2.0:0; if(k=='ask') S.pncAsk=true; if(k=='door') S.pncAtDoor=true; if(PNC.st=='idle'&&!PNC.steps) PNC.busy=0; }
      else { const d=new THREE.Vector3().subVectors(tg,h.position); d.y=0; const L=d.length(); if(L<0.03){ h.position.copy(tg); PNC.path.shift(); }
        else { const st=Math.min(L,1.05*dt); PNC.yaw=Math.atan2(-d.x,-d.z); h.position.addScaledVector(d.normalize(),st); PNC.anim+=dt;
          const fr=['a','p','b','p'][Math.floor(PNC.anim/0.17)%4];
          if(Math.abs(d.z)>Math.abs(d.x)) pose=d.z>0?'dos':fr; else { pose=fr; PNC.fl=d.x<0?-1:1; } } } }
    if(PNC.st=='pause'){ pose=PNC.next=='up'?'insp':'insp'; PNC.wait-=dt; if(PNC.wait<=0){ PNC.st='idle'; } }
    if(PNC.st=='asking'){ pose='repos'; if(S.boardOk){ PNC.st='idle'; PNC.busy=0; } }
    if(PNC.st=='atdoor'){ pose=S.boarding?'acc':'repos'; if((S.pax||0)>=44&&!S.boarding&&(!W3D.pax||W3D.pax.allSeated())){ PNC.st='idle'; PNC.busy=0; } }
    if(PNC.st=='ask2'){ pose='repos'; if(!board){ PNC.st='idle'; } }
    PNC.homeMv=false; if(PNC.st=='idle'&&!PNC.busy){ pose='repos'; const d=new THREE.Vector3().subVectors(PNC.home,h.position); if(d.length()>0.05&&!S.pncAsk){ PNC.homeMv=true; PNC.yaw=Math.atan2(-d.x,-d.z); h.position.addScaledVector(d.normalize(),Math.min(d.length(),dt)); } }
    if(PNC.av3) return hostess3(dt);
    if(pose!==PNC.pose||PNC._fl!==PNC.fl){ PNC.pose=pose; PNC._fl=PNC.fl; sp.material.map=PNC.tex[pose]||PNC.tex.repos; sp.material.needsUpdate=true; sp.scale.x=Math.abs(sp.scale.x)*((pose=='a'||pose=='p'||pose=='b')&&PNC.fl<0?-1:1); }
  }
  // ---------- Pack animation V4 : acteurs riggés (hôtesse, cordo, mécanicien, passagers) ----------
  const LOOPC=new Set(['Attente','Marche','MonterEscalier','MarcheValise','Assis','Surveiller','Observer']);
  function mkActor(g){ const vis=SkeletonUtils.clone(g.scene), obj=new THREE.Group(); obj.add(vis); vis.traverse(n=>{ if(n.isMesh) n.frustumCulled=false; });
    const mx=new THREE.AnimationMixer(vis), clips={}; g.animations.forEach(c=>clips[c.name]=c); let act=null, route=null; const np=new THREE.Vector3(), dl=new THREE.Vector3();
    const A={object:obj,visual:vis,cur:'',
      has:n=>!!clips[n], dur:n=>clips[n]?clips[n].duration:0,
      play(n,o){ o=o||{}; const c=clips[n]||clips.Attente; if(!c) return; const a=mx.clipAction(c); if(a===act&&!o.restart){ a.setEffectiveTimeScale(o.rate||1); return; }
        const loop=o.loop!=null?o.loop:LOOPC.has(n); a.reset(); a.setEffectiveTimeScale(o.rate||1); a.setEffectiveWeight(1); a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,loop?Infinity:1); a.clampWhenFinished=!loop; a.play();
        if(act&&act!==a){ const f=o.fade!=null?o.fade:.2; if(f>0) a.crossFadeFrom(act,f,false); else act.stop(); } act=a; A.cur=n; mx.update(0); },
      place(p,yaw){ route=null; obj.position.set(p[0],p[1],p[2]); obj.rotation.set(0,yaw||0,0); obj.visible=true; },
      follow(wp,cb,sp){ route={wp,i:0,cb,sp:sp||.85}; if(!wp.length){ route=null; A.play('Attente'); if(cb) cb(); return; } A.play(wp[0].clip||'Marche',{rate:(wp[0].speed||route.sp)/.78}); },
      moving:()=>!!route, stop(){ route=null; A.play('Attente'); },
      update(dt){ if(!(dt>0)||!isFinite(dt)) return; let rem=dt;
        while(route&&rem>1e-5){ const s=route.wp[route.i], sp=Math.max(.1,s.speed||route.sp); np.set(s.position[0],s.position[1],s.position[2]); dl.subVectors(np,obj.position); const L=dl.length();
          if(Math.hypot(dl.x,dl.z)>1e-5){ const yw=Math.atan2(-dl.x,-dl.z), c=Math.atan2(Math.sin(yw-obj.rotation.y),Math.cos(yw-obj.rotation.y)); obj.rotation.y+=Math.max(-9*rem,Math.min(9*rem,c)); }
          if(L>sp*rem){ obj.position.addScaledVector(dl,sp*rem/L); rem=0; }
          else { obj.position.copy(np); rem-=L/sp; route.i++; if(route.i>=route.wp.length){ const cb=route.cb; route=null; A.play('Attente'); if(cb) cb(); rem=0; } else { const nx=route.wp[route.i]; A.play(nx.clip||'Marche',{rate:(nx.speed||route.sp)/.78}); } } }
        mx.update(dt); },
      dispose(){ route=null; mx.stopAllAction(); mx.uncacheRoot(vis); obj.removeFromParent(); } };
    A.play('Attente'); return A; }
  // hôtesse V5 : même interface qu'un acteur (play, dur, cur, update) ; l'image dépend de l'angle de la caméra
  function mkPhotoPnc(pk){ const man=pk.man, tex={}; for(const k in pk.img){ const im=new Image(); const t=new THREE.Texture(im); im.onload=()=>{ t.needsUpdate=true; }; im.src=pk.img[k]; t.encoding=THREE.sRGBEncoding; tex[k]=t; }
    const obj=new THREE.Group(), H=1.70, sp=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,alphaTest:.12,depthWrite:true,toneMapped:false}));
    sp.center.set(.5,.0157); sp.scale.set(H*640/896,H,1); sp.position.y=.008; obj.add(sp);
    const sh=new THREE.Mesh(new THREE.CircleGeometry(.26,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.y=.006; sh.scale.set(1,.75,1); obj.add(sh);
    const O=new THREE.Vector3(), V=new THREE.Vector3(), F=new THREE.Vector3(), Q=new THREE.Quaternion(), mir=new Map(); let el=0, rate=1, dir='face';
    const A={object:obj,visual:sp,cur:'Attente',
      dur:n=>{ const f=man.gestes[n]; return f?f.length*.26:0; },
      play(n,o){ o=o||{}; const c=n=='Marche'||man.gestes[n]?n:'Attente'; if(c!==A.cur||o.restart) el=0; A.cur=c; rate=o.rate?o.rate*.78/.88:1; },
      stop(){ A.play('Attente',{restart:true}); },
      update(dt){ if(!(dt>0)) return; el+=dt; const cam=window.CK&&CK.camera; if(!cam) return;
        obj.getWorldPosition(O); obj.getWorldQuaternion(Q); cam.getWorldPosition(V); V.sub(O).setY(0).normalize(); F.set(0,0,-1).applyQuaternion(Q).setY(0).normalize();
        const fc=F.dot(V), th=dir=='profil'?.75:.67; dir=fc>th?'face':fc<-th?'dos':'profil'; let flop=dir=='profil'&&(F.x*V.z-F.z*V.x)<0, fr;
        if(A.cur=='Marche'){ const L=man.marche[dir]; fr=L[Math.floor(el*rate/man.dureeImageMarche)%L.length]; sp.position.y=.009+.01*Math.sin(el*rate*13); }
        else { const L=man.gestes[A.cur]||man.gestes.Attente; fr=(dir=='dos'&&A.cur=='Attente')?man.reposDos:L[Math.min(L.length-1,Math.floor(el/.26))]; flop=false; sp.position.y=.008; }
        let t=tex[fr]||tex[man.gestes.Attente[0]];
        if(flop){ if(!mir.has(t)){ const c=t.clone(); c.repeat.x=-1; c.offset.x=1; c.needsUpdate=true; t.image.complete||t.image.addEventListener('load',()=>c.needsUpdate=true); mir.set(t,c); } t=mir.get(t); }
        if(sp.material.map!==t){ const had=!!sp.material.map; sp.material.map=t; if(!had) sp.material.needsUpdate=true; } } };
    sp.material.map=tex[man.gestes.Attente[0]]; return A; }
  const pt=(x,y,z,clip,speed)=>({position:[x,y,z],clip,speed});
  // passagers assis : pose « Assis » figée puis maillages instanciés (un seul appel de rendu par sous-maillage)
  function seatedOcc(templates,cap){ const pos=new THREE.Vector3(), M4=new THREE.Matrix4(), alloc=Math.ceil(cap/Math.max(1,templates.length));
    const types=templates.map(tp=>{ const a=mkActor(tp); a.place([0,0,0]); a.play('Assis',{fade:0,restart:true}); a.object.updateMatrixWorld(true); const meshes=[];
      a.visual.traverse(nd=>{ if(!nd.isMesh) return; const g=nd.geometry.clone(), P=g.getAttribute('position');
        if(nd.isSkinnedMesh){ nd.skeleton.update(); const F=new Float32Array(P.count*3); for(let i=0;i<P.count;i++){ pos.fromBufferAttribute(P,i); nd.boneTransform(i,pos); F[i*3]=pos.x; F[i*3+1]=pos.y; F[i*3+2]=pos.z; }
          g.setAttribute('position',new THREE.BufferAttribute(F,3)); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.deleteAttribute('normal'); g.computeVertexNormals(); }
        g.applyMatrix4(nd.matrixWorld); const m=new THREE.InstancedMesh(g,nd.material,alloc); m.count=0; m.frustumCulled=false; m.visible=false; cabin.add(m); meshes.push(m); });
      a.dispose(); return {meshes,seats:new Map()}; });
    const refresh=t=>{ for(const m of t.meshes){ let i=0; for(const s of t.seats.values()){ M4.makeTranslation(s.x,0,s.z-.09); m.setMatrixAt(i++,M4); } m.count=i; m.visible=i>0; m.instanceMatrix.needsUpdate=true; } };
    return { seat(i,s){ const t=types[i%types.length]; if(!t) return; if(s) t.seats.set(i,s); else t.seats.delete(i); refresh(t); },
      clear(){ types.forEach(t=>{ t.seats.clear(); refresh(t); }); }, types }; }
  // embarquement : suit S.pax (le compteur reste celui du simulateur), 3 personnes au plus dans l'allée
  function paxView(templates,luggage,seatList){ const cap=seatList.length, people=[], seated=seatedOcc(templates,cap); let wanted=0, wait=0;
    function show(i,already){ if(i>=cap) return; const s=seatList[i];
      if(already){ seated.seat(i,s); people.push({i,s,ph:'assis'}); return; }
      const ag=mkActor(templates[i%templates.length]), p={i,s,ag,ph:'marche',el:0,carry:null,bag:!!luggage&&i%5===0}; cabin.add(ag.object);
      if(p.bag){ p.carry=luggage.scene.clone(true); p.carry.position.set(-.263,0,.235); ag.object.add(p.carry); }
      people.push(p); ag.place([-.79,0,1.30],-Math.PI/2);
      ag.follow([pt(0,0,1.51),pt(0,0,s.z-.12,p.bag?'MarcheValise':'Marche'),pt(s.x,0,s.z-.09,null,.61)],()=>{ p.ph=p.bag?'range':'assise'; p.el=0; ag.object.rotation.y=0; ag.play(p.bag?'RangerValise':'SAsseoir',{fade:.18,restart:true}); },.89); }
    function align(n,imm){ wanted=Math.max(0,Math.min(cap,Math.floor(n||0))); if(imm){ while(people.length){ const p=people.pop(); if(p.ag) p.ag.dispose(); } seated.clear(); for(let i=0;i<wanted;i++) show(i,true); wait=0; } }
    function update(dt,vis){ wait=Math.max(0,wait-dt);
      while(people.length>wanted){ const p=people.pop(); if(p.ph=='assis') seated.seat(p.i,null); else p.ag.dispose(); }
      while(wanted-people.length>6) show(people.length,true); // retard visuel borné : le jeu n'attend pas les animations
      const mv=people.filter(p=>p.ph!='assis').length; if(people.length<wanted&&mv<4&&wait===0){ show(people.length); wait=.6; }
      for(const p of people){ if(p.ph=='assis') continue; p.ag.object.visible=true; p.ag.update(dt); p.el+=dt;
        if(p.ph=='range'&&p.carry){ const u=Math.max(0,Math.min(1,(p.el-.17)/1.52)); p.carry.position.set(-.263+.16*u,.96*Math.pow(Math.sin(Math.PI*.5*u),1.35),.235-.22*u); p.carry.rotation.x=-1.24*u; if(u>=.89) p.carry.visible=false; }
        if(p.ph=='range'&&p.el>=2.3){ p.ph='assise'; p.el=0; p.ag.play('SAsseoir',{fade:.14,restart:true}); }
        if(p.ph=='assise'&&p.el>=1.37){ p.ph='assis'; seated.seat(p.i,p.s); p.ag.dispose(); p.ag=null; } } }
    return {people,seated,align,update,allSeated:()=>people.length===wanted&&people.every(p=>p.ph=='assis')}; }
  const MECH={A:null}; const CORX={A:null};
  let PNCSEAT=null; const JSP=[0.05,0,1.86], JSOFF=0.03, JSH=0.0;
  function pncSeatTick(dt){ if(!PNCSEAT) return; const on=!!S.cabinOk&&S.pncAboard!==false; PNCSEAT.g.visible=on; if(hostess) hostess.visible=!on&&S.pncAboard!==false; }
  const PIL={}, PILPOS={L:[-.49,.03,.155],R:[.49,.03,.155]}, PILLOOK={L:'EchangeVersDroite',R:'EchangeVersGauche'};
  // le pilote de la place où se trouve la caméra n'est pas dessiné (c'est vous) ; l'autre parle, agit ou surveille selon le scénario

  // casquette du PM ramenée à la taille de la tête (surtout l'arrière) ; lunettes reculées sur le nez
  function fitPmHead(root){ const CAP=/^(Bandeau|Bord de visi|Broche|Couronne|Couture|Galon|Liser|Visi[eè]re|[ÉE]cusson)/, GL=/^(Verre aviateur|Jonc aviateur|Branche dor|Pont nasal|Double pont|Embout)/;
    root.traverse(o=>{ if(!o.isMesh||!o.geometry) return; const n=o.name.replace(/_/g,' '); if(/^(Cheveux courts|Liser|Broche|Aile brod)/.test(n)||CAP.test(n)||GL.test(n)){ o.visible=false; return; } /* PM tête nue (casquette retirée) */ const cap=CAP.test(n), gl=GL.test(n); if(!cap&&!gl) return;
      const p=o.geometry.attributes.position; if(!p||p._fit) return; p._fit=1;
      for(let i=0;i<p.count;i++){ let x=p.getX(i), y=p.getY(i), z=p.getZ(i);
        if(cap){ const pz=-0.06, py=1.69; x*=0.93; y=py+(y-py)*0.94-0.008; z=pz+(z-pz)*(z>pz?0.84:0.95); }
        else { const hz=-0.13; z+=0.012; y+=0.004; if(/^(Branche|Embout)/.test(n)&&z>hz) z=hz+(z-hz)*0.78; }
        p.setXYZ(i,x,y,z); }
      p.needsUpdate=true; o.geometry.computeBoundingSphere(); }); }
  // bras des pilotes : IK à 2 os (épaule-coude-main). Au repos les mains sont posées sur les cuisses ;
  // quand le pilote agit, la main la plus proche va chercher la commande puis revient.
  const _v=[0,1,2,3,4,5,6].map(()=>new THREE.Vector3()), _q=new THREE.Quaternion(), _q2=new THREE.Quaternion(), _q3=new THREE.Quaternion();
  function mkArmIK(A,seat){ const B={}; A.visual.traverse(o=>{ if(o.isBone) B[o.name]=o; });
    const arm=sd=>({u:B['upperarm_'+sd],l:B['lowerarm_'+sd],h:B['hand_'+sd],th:B['thigh_'+sd],ca:B['calf_'+sd],w:0,tw:0,tgt:null,hold:0,sd});
    const ik={seat,arms:{l:arm('l'),r:arm('r')}}; if(!ik.arms.l.u||!ik.arms.r.u) return null; return ik; }
  function rotBoneTo(b,from,to){ if(from.lengthSq()<1e-8||to.lengthSq()<1e-8) return; _q.setFromUnitVectors(from.clone().normalize(),to.clone().normalize());
    b.getWorldQuaternion(_q2); _q2.premultiply(_q); b.parent.getWorldQuaternion(_q3); b.quaternion.copy(_q3.invert().multiply(_q2)); b.updateMatrixWorld(true); }
  function solveArm(a,T,out){ const S=a.u.getWorldPosition(_v[0]), E=a.l.getWorldPosition(_v[1]), H=a.h.getWorldPosition(_v[2]);
    const la=S.distanceTo(E), lb=E.distanceTo(H), D=_v[3].subVectors(T,S); let d=D.length(); if(d<1e-4) return; D.divideScalar(d); d=Math.min(la+lb-0.005,Math.max(Math.abs(la-lb)+0.01,d));
    const ca=(la*la+d*d-lb*lb)/(2*la*d), al=la*ca, h=Math.sqrt(Math.max(0,la*la-al*al));
    const P=_v[4].copy(out).sub(S); P.addScaledVector(D,-P.dot(D)); if(P.lengthSq()<1e-6) P.set(0,-1,0); P.normalize();
    const E2=_v[5].copy(S).addScaledVector(D,al).addScaledVector(P,h), T2=_v[6].copy(S).addScaledVector(D,d);
    rotBoneTo(a.u,new THREE.Vector3().subVectors(E,S),new THREE.Vector3().subVectors(E2,S));
    const E3=a.l.getWorldPosition(new THREE.Vector3()), H3=a.h.getWorldPosition(new THREE.Vector3()); rotBoneTo(a.l,H3.sub(E3),T2.clone().sub(E3)); }
  function armTick(A,dt){ const ik=A.ik; if(!ik) return; A.visual.updateMatrixWorld(true);
    for(const sd of ['l','r']){ const a=ik.arms[sd]; if(!a.th||!a.ca) continue;
      // repos : main posée sur le milieu de la cuisse
      const th=a.th.getWorldPosition(new THREE.Vector3()), kn=a.ca.getWorldPosition(new THREE.Vector3()), rest=th.lerp(kn,.55).add(new THREE.Vector3(0,.075,0));
      if(a.hold>0){ a.hold-=dt; if(a.hold<=0) a.tw=0; }
      a.w+=(a.tw-a.w)*Math.min(1,dt*(a.tw>a.w?5:3.2)); let T=rest;
      if(a.tgt&&a.w>0.002){ const g=a.tgt.clone(); ckG.localToWorld(g); T=rest.clone().lerp(g,a.w); } else if(a.tw==0&&a.w<0.002) a.tgt=null;
      const S=a.u.getWorldPosition(new THREE.Vector3()), out=S.clone().add(new THREE.Vector3(0,-0.6,0)); const side=sd=='l'?-1:1; out.x+=0; 
      const ow=new THREE.Vector3(side*0.35,-0.5,0.15); ckG.localToWorld(ow.add(ckG.worldToLocal(S.clone()))); solveArm(a,T,ow); } }
  // demande d'atteinte : rôle (PM = gauche, PF = droite), commande(s) touchée(s)
  function reach(role,ids){ const seat=role=='PM'||role=='CDB'?'L':role=='PF'||role=='OPL'?'R':null; if(!seat||!PIL[seat]||!PIL[seat].ik||!window.CK||!CK.ctlPos) return;
    const id=(ids||[]).find(i=>i)||''; let p=CK.ctlPos(id,seat);
    if(!p&&/^(stick|rotate|pedal)/.test(id)){ const x=PILPOS[seat][0]; p=new THREE.Vector3(x+(seat=='L'?-.12:.12),.72,-.12); }
    if(!p&&/^(thr|manette|toga)/i.test(id)) p=CK.ctlPos('thrL',seat)||null;
    if(!p) return; const A=PIL[seat]; const ax=A.object.position.x, sd=seat=='L'?(p.x>ax-0.05?'r':'l'):(p.x<ax+0.05?'l':'r');
    const a=A.ik.arms[sd]; a.tgt=p.clone().add(new THREE.Vector3(0,0,.03)); a.tw=1; a.hold=1.15; }
  function pilotTick(dt){ if(!PIL.L) return; PIL.t+=dt; const ck=window.CK&&CK.cam, camSeat=ck?ck.seat:'L', cabin=ck&&ck.view=='cabin';
    const s=window.VD&&VD.on&&VD.cur(), spk=s&&(performance.now()<(VD.speakEnd||0)+300||VD.waitSay)?s.r:'', act=s&&s.acts&&s.acts.length&&!s.done?s.r:'';
    const rt=window.CK&&CK.remote&&performance.now()-CK.remote.t<1500&&CK.remote.touch;
    for(const k of ['L','R']){ const A=PIL[k], role=k=='L'?'PM':'PF'; A.object.visible=cabin||camSeat!==k;
      let c=((PIL.t+(k=='L'?0:7))%18)>12?'LectureInstruments':'VeillePoste';
      if(spk==role||(spk=='CDB'&&k=='L')) c=PILLOOK[k];
      if(A.cur!==c) A.play(c,{loop:true,fade:.35});
      // vol à distance : la main droite du PM / la main gauche du PF suit la souris du binôme, l'autre main reste sur la cuisse
      if(A.ik&&window.NET&&NET.conn&&window.CK&&CK.remote&&performance.now()-CK.remote.t<1500&&(CK.remote.who||NET.peerRole)==role&&CK.remote.p){
        const p=new THREE.Vector3(...CK.remote.p), a=A.ik.arms[k=='L'?'r':'l'], sh=new THREE.Vector3(PILPOS[k][0],1.25,PILPOS[k][2]);
        if(p.distanceTo(sh)<1.25){ if(!a.fp) a.fp=p.clone(); a.fp.lerp(p,Math.min(1,dt*8)); a.tgt=a.fp.clone(); a.tw=1; a.hold=0.35; } }
      if(A.object.visible){ A.update(dt); try{ armTick(A,dt); }catch(e){} } } }
  function phId(){ return window.VD&&VDP[VD.ph]?VDP[VD.ph].id:''; }
  // mécanicien : au casque devant le nez ; pour la mise en route il va surveiller le moteur 2 (droite), puis le moteur 1 (gauche),
  // puis il passe à droite devant l'avion, fait le signal visuel au pilote et s'en va par la droite.
  // repère avion : nez vers -z, droite = +x ; moteurs arrière de fuselage vers z ≈ +19, x ≈ ±2.6
  const MP={nose:[-7.2,0,-4.5], e2:[7.5,0,9], e1:[-7.5,0,9], sig:[7.2,0,-4.5], out:[30,0,-6]},
    LOOK={nose:[-0.5,3.8,0], e2:[2.6,2.4,19.5], e1:[-2.6,2.4,19.5], sig:[0.5,3.8,0]};
  function mWalk(A,pts,cb){ A.follow(pts.map(p=>({position:p,speed:2.1})),cb); }
  function mFace(A,k){ const p=A.object.position, t=LOOK[k]; A.object.rotation.y=Math.atan2(-(t[0]-p.x),-(t[2]-p.z)); }
  // briefing du début (bd_meet) : le mécanicien monte à bord et vient à l'entrée du poste, comme le cordo, puis redescend
  function mechCabinTick(dt){ const C=MECH.C; if(!C) return false; const ph=phId(), s=window.VD&&VD.on&&VD.cur();
    let want=false; if(ph=='bd_meet'&&VD.steps){ let last=-1; VD.steps.forEach((x,i)=>{ if(x.r=='MECA') last=i; }); want=VD.i<=last; }
    const pt=(x,y,z,clip,sp)=>({position:[x,y,z],clip,speed:sp});
    if(want&&(!MECH.cs||MECH.cs=='gone')){ MECH.cs='come'; C.place([-0.83,0,1.25],-Math.PI/2); C.follow([pt(0.02,0,1.4),pt(0.02,0,0.66)],()=>{ MECH.cs='here'; C.object.rotation.y=0; },.85); }
    if(!want&&(MECH.cs=='come'||MECH.cs=='here')){ MECH.cs='leave'; C.follow([pt(0.02,0,1.4),pt(-0.83,0,1.25)],()=>{ MECH.cs='gone'; C.object.visible=false; },.9); }
    if(MECH.cs=='here'){ const talk=!!(s&&s.r=='MECA'); const c=talk?'Attente':'Observer'; if(C.cur!==c) C.play(c,{loop:true,fade:.3}); }
    if(C.object.visible) C.update(dt); return MECH.cs=='come'||MECH.cs=='here'||MECH.cs=='leave'; }
  function mechTick(dt){ const A=MECH.A; if(!A) return; if(mechCabinTick(dt)){ A.object.visible=false; return; } const a=S.ac, ph=phId();
    const want=a.gnd&&(a.v||0)<0.5&&/^bd_(meet|arr|prep|board|bstart|start|astart|park|deb)$/.test(ph)&&MECH.st!='gone';
    if(!(a.gnd&&(a.v||0)<0.5&&/^bd_(meet|arr|prep|board|bstart|start|astart|park|deb)$/.test(ph))){ if(MECH.st) { MECH.st=''; A.place(MP.nose,0); mFace(A,'nose'); } A.object.visible=false; return; }
    A.object.visible=want; if(!want) return;
    const E2=typeof E!=='undefined'?E:[{},{}], r2=E2[1]&&E2[1].run, r1=E2[0]&&E2[0].run, sp2=E2[1]&&(E2[1].starter||E2[1].n2>1), sp1=E2[0]&&(E2[0].starter||E2[0].n2>1);
    if(!MECH.st){ MECH.st='nose'; A.place(MP.nose,0); mFace(A,'nose'); }
    if(/^bd_(park|deb)$/.test(ph)&&MECH.st!='nose'&&!A.moving()&&MECH.st!='toNose'){ MECH.st='toNose'; mWalk(A,[[-9,0,-2],MP.nose],()=>{ MECH.st='nose'; mFace(A,'nose'); }); }
    const startPh=/^bd_(start|astart)$/.test(ph);
    if(startPh){
      if(MECH.st=='nose'&&!r2) { MECH.st='toE2'; mWalk(A,[[-6,0,-10],[5,0,-10.5],[9,0,-2],MP.e2],()=>{ MECH.st='e2'; mFace(A,'e2'); }); }
      else if(MECH.st=='nose'&&r2&&!r1){ MECH.st='e2'; }
      if(MECH.st=='e2'&&r2&&!A.moving()&&(MECH.t2=(MECH.t2||0)+dt)>2.5){ MECH.t2=0; MECH.st='toE1'; mWalk(A,[[9,0,-2],[5,0,-10.5],[-5,0,-10.5],[-9,0,-2],MP.e1],()=>{ MECH.st='e1'; mFace(A,'e1'); }); }
      if(MECH.st=='e1'&&r1&&r2&&!A.moving()&&(MECH.t1=(MECH.t1||0)+dt)>2.5){ MECH.t1=0; MECH.st='toSig'; mWalk(A,[[-9,0,-2],[-5,0,-10.5],[5,0,-10],MP.sig],()=>{ MECH.st='sig'; MECH.sigT=0; mFace(A,'sig'); }); }
      if(MECH.st=='sig'){ MECH.sigT+=dt; if(MECH.sigT>A.dur('SignalVisuel')+0.6){ MECH.st='leave'; mWalk(A,[[14,0,-5],MP.out],()=>{ MECH.st='gone'; A.object.visible=false; }); } }
    }
    const s=window.VD&&VD.on&&VD.cur(), talk=!!(s&&s.r=='MECA');
    if(!A.moving()){
      let c='Observer';
      if(MECH.st=='sig') c='SignalVisuel';
      else if(talk) c='ParlerRadio';
      else if((MECH.st=='e2'&&sp2&&!r2)||(MECH.st=='e1'&&sp1&&!r1)) c='Surveiller';
      if(A.cur!==c) A.play(c,{loop:c!='SignalVisuel',restart:true});
    }
    A.update(dt); }
  // cordo V4 : monte l'escalier (vue extérieure), entre par la porte avant, frappe, consulte puis remet le dossier
  function cordo4(dt,want){ const C=CORDO, A=C.A, X=C.X, st=W3D.stairs, sx=st?st.position.x:0, sz=st?st.position.z:0;
    const steps=()=>{ const w=[]; for(let i=0;i<=11;i++) w.push(pt(sx-2.69+i*.258,.63+i*.188,sz,'MonterEscalier',.8)); return w; };
    const enter=()=>{ C.st='come'; A.place([-0.83,0,1.25],-Math.PI/2); A.follow([pt(0.02,0,1.42),pt(0.02,0,0.62)],()=>{ C.st='here'; C.t=0; C.k=0; S.cordoHere=true; A.object.rotation.y=0; A.play('FrapperPorte',{restart:true}); },.85); };
    if(C.st=='out'&&want){ if(X&&st&&st.visible){ C.st='climb'; X.place([sx-5.8,0,sz],-Math.PI/2); X.follow([pt(sx-3.0,0,sz,'Marche',1.2)].concat(steps(),[pt(sx+.82,2.8,sz,'Marche',.7)]),()=>{ X.object.visible=false; enter(); }); } else enter(); }
    if(!want&&(C.st=='climb')){ X.stop(); X.object.visible=false; C.st='out'; }
    if(!want&&(C.st=='come'||C.st=='here')){ C.st='leave'; S.cordoHere=false; A.follow([pt(0.02,0,1.42),pt(-0.83,0,1.25)],()=>{ A.object.visible=false;
        if(X&&st&&st.visible){ C.st='down'; X.place([sx+.82,2.8,sz],Math.PI/2); X.follow([pt(sx+.15,2.7,sz,'Marche',.7)].concat(steps().reverse().map(p=>(p.clip='Marche',p.speed=.75,p)),[pt(sx-3.0,0,sz,'Marche',1.1),pt(sx-7,0,sz-3,'Marche',1.2)]),()=>{ X.object.visible=false; C.st='out'; }); }
        else C.st='out'; },.95); }
    if(C.st=='here'){ C.t+=dt; if(C.k==0&&C.t>A.dur('FrapperPorte')){ C.k=1; A.play('ConsulterDossier',{restart:true}); } if(C.k==1&&C.t>A.dur('FrapperPorte')+2.4){ C.k=2; A.play('RemettreDossier',{restart:true}); } }
    if(A.object.visible) A.update(dt); if(X&&X.object.visible) X.update(dt); }
  let ckG=null, TRAF=null, acG=null, PAXT=0; const BINS=[]; const CORDO={st:'out',path:[]};
  function cordoTick(dt){ const A=CORDO.A; if(!A) return; const s=window.VD&&VD.on&&VD.cur(), want=!!(s&&(s.r=='AGENT'||(typeof s.s=='string'&&/LOAD SHEET/.test(s.s)))), o=A.visual;
    if(CORDO.v4) return cordo4(dt,want);
    if(CORDO.st=='out'&&want){ CORDO.st='come'; o.visible=true; o.position.set(-0.95,0,1.3); CORDO.path=[new THREE.Vector3(-0.15,0,1.3),new THREE.Vector3(0,0,0.55)]; A.set('walk'); }
    if(CORDO.st=='here'&&!want){ CORDO.st='leave'; S.cordoHere=false; CORDO.path=[new THREE.Vector3(0,0,1.3),new THREE.Vector3(-0.95,0,1.3)]; A.set('walk'); }
    if(CORDO.st=='come'||CORDO.st=='leave'){ const tg=CORDO.path[0]; if(!tg){ if(CORDO.st=='come'){ CORDO.st='here'; S.cordoHere=true; A.set('idle'); o.rotation.y=0; } else { CORDO.st='out'; o.visible=false; } }
      else { const d=new THREE.Vector3().subVectors(tg,o.position); const L=d.length(); if(L<0.03){ o.position.copy(tg); CORDO.path.shift(); } else { o.position.addScaledVector(d.normalize(),Math.min(L,1.1*dt)); o.rotation.y=Math.atan2(-d.x,-d.z); } } }
    if(o.visible) A.update(dt); } const PROPS=[], AGENTS=[], FIRE=[];
  function traffic(){ const items=[], P=new THREE.Vector3(), Tg=new THREE.Vector3(); let el=0;
    function add(model,o){ const route=new THREE.CatmullRomCurve3(o.points.map(([x,y,z])=>new THREE.Vector3(x,y,z)),true); route.arcLengthDivisions=400; const length=route.getLength();
      const wheels=[], dirs=[], lamps=[]; model.traverse(n=>{ if(n.name.startsWith('ROUE_')) wheels.push(n); if(n.name.startsWith('DIRECTION_')) dirs.push(n);
        if(n.name.startsWith('GYRO_')) n.traverse(l=>{ if(l.isMesh){ l.material=l.material.clone(); if(l.material.emissive) l.material.emissive.copy(l.material.color); lamps.push(l.material); } }); });
      const it={model,route,length,speed:o.speed,radius:o.radius,wheels,dirs,lamps,beacon:!!o.beacon,d:((o.phase||0)%1+1)%1*length}; world.add(model); items.push(it); }
    function update(dt){ el+=dt; for(const it of items){ it.d+=it.speed*dt; const u=((it.d/it.length)%1+1)%1; it.route.getPointAt(u,P); it.route.getTangentAt(u,Tg); const hd=Math.atan2(-Tg.x,-Tg.z);
        it.model.position.copy(P); it.model.rotation.y=hd; for(const w of it.wheels) w.rotation.x=(-it.d/it.radius)%(2*Math.PI);
        if(it.dirs.length){ it.route.getTangentAt((u+0.01)%1,Tg); const nx=Math.atan2(-Tg.x,-Tg.z), df=Math.atan2(Math.sin(nx-hd),Math.cos(nx-hd)); for(const q of it.dirs) q.rotation.y=Math.max(-.48,Math.min(.48,df*1.2)); }
        it.lamps.forEach((m,i)=>{ if(m.emissiveIntensity!=null) m.emissiveIntensity=it.beacon&&((el*4+(i%2)*.5)%1)<.24?2.6:0; }); } }
    return {add,update}; }
  function packTick(dt){ if(TRAF) TRAF.update(dt); PROPS.forEach(h=>h.rotation.z+=dt*9);
    const a=S.ac, nearStand=a.gnd&&(a.v||0)<1;
    AGENTS.forEach(A=>{ A.visual.visible=a.gnd; if(a.gnd) A.update(dt); });
    if(W3D.stairs) W3D.stairs.visible=!!S.doorOpen&&a.gnd&&(a.v||0)<0.5;
    if(W3D.apronP) W3D.apronP.visible=!!S.doorOpen&&a.gnd&&(a.v||0)<0.5;
    const ph=window.VD&&VD.on&&VDP[VD.ph]?VDP[VD.ph].id:'', el=performance.now()/1000;
    FIRE.forEach(f=>{ const on=(f.k=='bz'&&/bd_to|bd_bto/.test(ph))||(f.k=='bd'&&/bd_ils/.test(ph)); f.lamps.forEach((m,i)=>{ if(m.emissiveIntensity!=null) m.emissiveIntensity=on&&((el*4+(i%2)*.5)%1)<.24?2.6:0; }); });
    if(PNC.on) pncTick(dt); cordoTick(dt); mechTick(dt); pilotTick(dt); pncSeatTick(dt); if(W3D.tunnel) W3D.tunnel.visible=!!S.doorOpen;
    if(W3D.pncAv&&hostess.visible){ W3D.pncAv.set(S.boarding?'greet':'idle'); W3D.pncAv.update(dt); }
    if(cabin){ const y=window.CK&&CK.cam?CK.cam.yaw:0, d=Math.abs((((y%360)+540)%360)-180); cabin.visible=d>65; }
    if(W3D.pax){ W3D.paxT=(W3D.paxT||0)+dt; if(W3D.paxT>=0.033){ W3D.pax.align(Math.round(S.pax||0)); W3D.pax.update(W3D.paxT); W3D.paxT=0; } }
    if(cabin&&!cabin.visible) return;
    { const want=(S.boarding==1||(S.pax>0&&S.pax<44&&S.boardOk&&!S.pncReady&&S.pncAtDoor))?1:0; BINS.forEach(b=>{ b.a+=(want-b.a)*Math.min(1,dt*2); b.o.rotation.z=b.s*0.95*b.a; }); }
    PAXT+=dt; if(PAXT<0.033) return; const pdt=PAXT; PAXT=0;
    if(!W3D.pax) paxObjs.forEach(p=>{ if(p.av&&p.o.visible&&(p.st!='sit'||p.av.t<2.5)) p.av.update(pdt); }); }
  function rebuildClouds(T){ clouds.forEach(c=>world.remove(c)); clouds.length=0; const R=rng(45);
    for(let g=0;g<170;g++){ const lat=B.lat0+R()*(B.lat1-B.lat0), lon=B.lon0+R()*(B.lon1-B.lon0), p=toM(lat,lon), base=(3600+R()*1600)*FT, n=2+Math.floor(R()*3), strat=R()<.4;
      for(let k=0;k<n;k++){ const t=T[strat&&T[1]?1:(R()<.75?0:T.length-1)], sh=0.9+R()*0.1;
        const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,opacity:.88,depthWrite:false,color:new THREE.Color(sh,sh,Math.min(1,sh+0.03))}));
        const sz=(strat?1600:900)+R()*1600; s.scale.set(sz*(strat?1.6:1),sz*(strat?0.45:0.7),1); s.position.set(p.x+(R()-.5)*sz*1.2,base+(R()-.5)*120,p.z+(R()-.5)*sz*1.2); world.add(s); clouds.push(s); } } }
  function addTowns(facT,tuiImg){ const R=rng(7), roofT=new THREE.Texture(tuiImg); roofT.wrapS=roofT.wrapT=THREE.RepeatWrapping; roofT.repeat.set(2,2); roofT.needsUpdate=true;
    const wall=new THREE.MeshLambertMaterial({map:facT}), roof=new THREE.MeshLambertMaterial({map:roofT,color:0xe8d8d0}), N=260;
    const wg=new THREE.BoxGeometry(1,1,1), rg=new THREE.ConeGeometry(0.75,0.5,4); rg.rotateY(Math.PI/4);
    const W=new THREE.InstancedMesh(wg,wall,N), Rf=new THREE.InstancedMesh(rg,roof,N), m=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler();
    // Biarritz – Anglet – Bayonne (toits de tuiles), quelques îlots près de Mérignac
    const zones=[[43.475,-1.56,43.50,-1.50,170],[44.83,-0.68,44.85,-0.64,90]];
    let i=0; for(const [la0,lo0,la1,lo1,n] of zones) for(let k=0;k<n&&i<N;k++){ const la=la0+R()*(la1-la0), lo=lo0+R()*(lo1-lo0), p=toM(la,lo), h=elev(la,lo);
      if(Math.abs(la-43.4683)<0.006&&Math.abs(lo+1.5311)<0.012) continue; if(Math.abs(la-44.8287)<0.012&&Math.abs(lo+0.7154)<0.02) continue;
      const w=8+R()*10, d=8+R()*10, hh=6+R()*(la>44?12:5), a=R()*Math.PI; q.setFromEuler(e.set(0,a,0));
      m.compose(new THREE.Vector3(p.x,h+hh/2,p.z),q,new THREE.Vector3(w,hh,d)); W.setMatrixAt(i,m);
      m.compose(new THREE.Vector3(p.x,h+hh+2,p.z),q,new THREE.Vector3(w*0.98,4,d*0.98)); Rf.setMatrixAt(i,m); i++; }
    W.count=Rf.count=i; world.add(W,Rf); }
  function addForest(img){ const R=rng(11), t=new THREE.Texture(img); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.needsUpdate=true; const mat=new THREE.MeshLambertMaterial({map:t});
    for(let k=0;k<90;k++){ const la=43.6+R()*1.15, lo=-1.25+R()*0.6, p=toM(la,lo), h=elev(la,lo); if(h<=0.5) continue;
      if(Math.abs(la-44.8287)<0.04&&Math.abs(lo+0.7154)<0.06) continue;
      const sx=600+R()*1400, sz=600+R()*1400, g=new THREE.PlaneGeometry(sx,sz); const tt=t.clone(); tt.repeat.set(sx/300,sz/300); tt.needsUpdate=true;
      const pl=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tt,transparent:false})); pl.rotation.x=-Math.PI/2; pl.rotation.z=R()*3; pl.position.set(p.x,h+3,p.z); world.add(pl); } }

  // ---------- Mise à jour par image ----------
  const tmpQ=new THREE.Quaternion();
  function update(dt,acGroup,camera){
    t+=dt; const a=S.ac;
    const x=a.x*NM, z=-a.y*NM, y=(a.gnd?(a.alt):a.alt)*FT;
    world.position.set(-x,-y,-z);
    acGroup.rotation.order='YXZ'; acGroup.rotation.set((a.pitch||0)*Math.PI/180,-(a.hdg||0)*Math.PI/180,-(a.bank||0)*Math.PI/180);
    if(sky) sky.position.set(0,0,0);
    cabinTick(dt); try{ packTick(dt); }catch(e){}
  }
  function init(scene,acGroup,ckGroup){
    world=new THREE.Group(); scene.add(world); acG=acGroup; ckG=ckGroup;
    AP.push({lat:43.4683,lon:-1.5311,h:NDB.AP.LFBZ.rwys['27'].elev*FT,r:2.2},{lat:44.8287,lon:-0.7154,h:NDB.AP.LFBD.rwys['23'].elev*FT,r:3.0});
    buildSky(scene); buildGround(); buildAirports(); buildCabin(ckGroup); try{ buildPnc(); }catch(e){ console.warn('pnc',e); }
    setTimeout(()=>{ try{ loadPack(); }catch(e){ console.warn('pack',e); } },50);
  }
  return {init,update,elev,toM,pncReset,snapPax,reach,_dbg:{CORDO,PNC,MECH,PIL}};
})();
