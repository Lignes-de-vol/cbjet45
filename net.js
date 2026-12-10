// ===== SESSION À DEUX (PeerJS / WebRTC, pair à pair) =====
// L'hôte fait tourner la simulation et envoie l'état ; l'invité envoie ses actions.
// Chaque binôme a son propre code : plusieurs sessions tournent en parallèle sans se voir.
var NET={host:false,guest:false,conn:null,peer:null,code:'',peerRole:'',status:'',dirtyThr:false,lastThr:0,rStick:null,lastSnap:0,stream:null,calls:[],err:''};
const PEER_PREFIX='mchacha-bd1-'
const PEER_OPT={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]}};
const PEERJS_URL='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
function loadPeer(){ return new Promise((ok,ko)=>{ if(window.Peer) return ok(); const s=document.createElement('script'); s.src=PEERJS_URL; s.onload=()=>ok(); s.onerror=()=>ko(new Error('Impossible de charger PeerJS (connexion Internet ?)')); document.head.appendChild(s); }); }
function newCode(){ const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c=''; for(let i=0;i<6;i++) c+=A[Math.floor(Math.random()*A.length)]; return c; }
function netStatus(t,err){ NET.status=t; NET.err=err||''; if(curView=='net'||(window.HUD&&HUD.mode=='net')) renderNet(); if(window.HUD&&HUD.refreshMenu) setTimeout(HUD.refreshMenu,0); const n=$('#nNet'); if(n) n.textContent=NET.conn?(NET.host?'hôte':'invité')+' ●':''; }

NET.create=async function(){
  try{ await loadPeer(); }catch(e){ NET.leave(true); NET.code=newCode(); NET.host=true; RELAY.listen(NET.code); netStatus('En attente de votre binôme… (gardez cette page ouverte)'); return; }
  NET.leave(true); NET.code=newCode(); NET.host=true; netStatus('Création de la session…');
  const p=new Peer(PEER_PREFIX+NET.code,PEER_OPT); NET.peer=p; RELAY.listen(NET.code);
  p.on('open',()=>netStatus('En attente de votre binôme… (gardez cette page ouverte)'));
  p.on('disconnected',()=>{ try{ if(!p.destroyed) p.reconnect(); }catch(e){} });
  p.on('error',e=>{ if(e.type=='unavailable-id'){ NET.create(); return; } netStatus('', 'Erreur réseau : '+(e.type||e.message)); });
  p.on('connection',c=>{ if(NET.conn&&NET.conn.open){ c.on('open',()=>{ c.send({t:'full'}); setTimeout(()=>c.close(),300); }); return; } NET.bind(c); });
  p.on('call',NET.onCall);
};
NET.join=async function(code){
  code=(code||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(code.length!=6){ netStatus('','Le code fait 6 caractères.'); return; }
  let peerOk=true; try{ await loadPeer(); }catch(e){ peerOk=false; }
  NET.leave(true); NET.code=code; NET.guest=true; if(!peerOk){ RELAY.join(code); return; } netStatus('Connexion à la session '+code+'…');
  let p=null; try{ p=new Peer(PEER_OPT); }catch(e){} NET.peer=p;
  let tries=0; RELAY.joinLater(code,5000);
  if(!p){ RELAY.joinLater(code,0); return; }
  const go=()=>{ if(RELAY.active||(NET.conn&&NET.conn.open)) return; tries++; netStatus('Connexion à la session '+code+'… (essai '+tries+'/4)'); const c=p.connect(PEER_PREFIX+code,{reliable:true}); NET.bind(c);
    setTimeout(()=>{ if(NET.guest&&(!NET.conn||!NET.conn.open)){ if(tries<2) go(); else if(!RELAY.active) netStatus('','Connexion impossible avec la session '+code+'. Vérifiez : même version de l\'appli des deux côtés, page de l\'hôte ouverte et au premier plan, réseau qui n\'est pas trop filtré (essayez le partage de connexion du téléphone).'); } },12000); };
  p.on('open',go);
  p.on('disconnected',()=>{ try{ if(!p.destroyed) p.reconnect(); }catch(e){} });
  p.on('error',e=>{ RELAY.joinLater(code,0); if(NET.conn&&NET.conn.open) return; if(e.type=='peer-unavailable'){ if(tries<4){ netStatus('Session '+code+' pas encore visible, nouvel essai…'); } else netStatus('','Session '+code+' introuvable : vérifiez le code, que l\'hôte a cliqué sur « Créer une session » et garde la page ouverte, et que vous avez la même version de l\'appli.'); }
    else if(!RELAY.active) netStatus('', 'Erreur réseau : '+(e.type||e.message)); });
  p.on('call',NET.onCall);
};
// ---------- Relais de secours (MQTT sur WebSocket sécurisé, port https) ----------
// Quand la connexion directe WebRTC échoue (Mac/Safari, réseaux d'entreprise, box filtrantes), les deux postes
// passent par un relais public. Même code de session, rien à régler. Le micro n'est disponible qu'en direct.
var RELAY=(function(){
  const BROKERS=window.MCHA_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
  const R={active:false,clients:[],joinT:null,code:''}; const me=Math.random().toString(36).slice(2,10);
  const T=(code,side)=>'mchacha/bd1/'+code+'/'+side;
  function mk(client,pub){ const h={}; const c={open:false,relay:true,peer:'relais',
      on(ev,f){ (h[ev]=h[ev]||[]).push(f); }, emit(ev,x){ (h[ev]||[]).forEach(f=>{ try{ f(x); }catch(e){ console.error(e); } }); },
      send(m){ if(c.open) try{ client.publish(pub,JSON.stringify(m),{qos:0}); }catch(e){} },
      close(){ if(!c.open) return; c.open=false; try{ client.publish(pub,JSON.stringify({_bye:me})); }catch(e){} c.emit('close'); } };
    c.last=performance.now(); return c; }
  function connectAll(code,sub,onMsg){ R.code=code; if(!window.mqtt) return;
    BROKERS.forEach(url=>{ let cl; try{ cl=mqtt.connect(url,{clientId:'mcha_'+me+'_'+Math.random().toString(36).slice(2,6),keepalive:20,reconnectPeriod:3000,connectTimeout:8000,clean:true}); }catch(e){ return; }
      R.clients.push(cl); cl.on('connect',()=>{ cl.subscribe(T(code,sub),{qos:0}); });
      cl.on('message',(t,buf)=>{ let m; try{ m=JSON.parse(buf.toString()); }catch(e){ return; } onMsg(cl,m); });
      cl.on('error',()=>{}); }); }
  function watch(c){ const hb=setInterval(()=>{ if(!c.open){ clearInterval(hb); return; } c.send({_ping:1}); if(performance.now()-c.last>15000){ c.open=false; c.emit('close'); clearInterval(hb); } },3000); }
  function deliver(c,m){ c.last=performance.now(); if(m._ping||m._hi||m._ack) return; if(m._bye){ if(c.open){ c.open=false; c.emit('close'); } return; } c.emit('data',m); }
  // hôte : écoute les demandes et répond sur le relais où elles arrivent
  R.listen=function(code){ R.stop(); connectAll(code,'h',(cl,m)=>{
      if(m._hi){ if(NET.conn&&NET.conn.open&&!(NET.conn.relay&&NET.conn.from==m._hi)) return;
        if(NET.conn&&NET.conn.relay&&NET.conn.open&&NET.conn.from==m._hi){ cl.publish(T(code,'g'),JSON.stringify({_ack:me})); return; }
        const c=mk(cl,T(code,'g')); c.from=m._hi; R.cur=c; R.active=true; NET.bind(c); cl.publish(T(code,'g'),JSON.stringify({_ack:me})); c.open=true; c.emit('open'); watch(c);
        netStatus('Connecté par relais (le micro passe par votre téléphone ou Teams)'); return; }
      if(R.cur&&R.cur.from&&m) deliver(R.cur,m); }); };
  // invité : demande la session sur tous les relais, garde le premier qui répond
  R.join=function(code){ if(R.active||(NET.conn&&NET.conn.open)) return; R.stop(); R.active=true; netStatus('Connexion directe impossible : passage par le relais sécurisé…');
    let chosen=null, c=null;
    connectAll(code,'g',(cl,m)=>{ if(m._ack&&!chosen){ chosen=cl; c=mk(cl,T(code,'h')); R.cur=c; clearInterval(hiT); NET.bind(c); c.open=true; c.emit('open'); watch(c); netStatus('Connecté par relais (le micro passe par votre téléphone ou Teams)'); return; }
      if(c&&cl===chosen) deliver(c,m); });
    let n=0; const hiT=setInterval(()=>{ if(chosen){ clearInterval(hiT); return; } n++; R.clients.forEach(cl=>{ try{ if(cl.connected) cl.publish(T(code,'h'),JSON.stringify({_hi:me})); }catch(e){} });
      if(n>20){ clearInterval(hiT); netStatus('','Session '+code+' introuvable, même par le relais. Vérifiez le code, que l\'hôte a cliqué sur « Créer une session » avec cette même version de l\'appli, et que les deux ordinateurs ont Internet.'); } },1500); };
  R.joinLater=function(code,ms){ clearTimeout(R.joinT); R.joinT=setTimeout(()=>{ if(!(NET.conn&&NET.conn.open)&&NET.guest) R.join(code); },ms); };
  R.stop=function(){ clearTimeout(R.joinT); R.clients.forEach(cl=>{ try{ cl.end(true); }catch(e){} }); R.clients=[]; R.active=false; R.cur=null; };
  return R; })();

NET.bind=function(c){
  c.on('open',()=>{ if(NET.conn&&NET.conn.open&&NET.conn!==c){ try{ c.close(); }catch(e){} return; } NET.conn=c; VD.voice=!S.mute; if(VD.role=='BOTH') VD.role='PF'; netStatus('Connecté'); toast('Binôme connecté ✓');
    if(NET.guest){ c.send({t:'role',r:VD.role}); curLes=null; highlight([]); renderLesBar(); }
    else { c.send({t:'hello',role:VD.role}); NET.push(true); } });
  c.on('data',NET.onData);
  c.on('close',()=>{ if(NET.conn&&NET.conn!==c) return; const was=NET.guest; NET.conn=null; netStatus('Binôme déconnecté'); toast('Session : binôme déconnecté');
    if(was){ NET.guest=false; } else { NET.peerRole=''; if(VD.on) VD.seatsUpdate(); } });
};
NET.send=function(m){ if(NET.conn&&NET.conn.open) try{ NET.conn.send(m); }catch(e){} };
NET.leave=function(silent){
  try{ NET.calls.forEach(c=>c.close()); }catch(e){} NET.calls=[];
  if(NET.stream){ NET.stream.getTracks().forEach(t=>t.stop()); NET.stream=null; }
  try{ if(NET.conn) NET.conn.close(); }catch(e){} try{ if(NET.peer) NET.peer.destroy(); }catch(e){} RELAY.stop(); try{ RVOX.stop(); }catch(e){}
  Object.assign(NET,{host:false,guest:false,conn:null,peer:null,peerRole:'',micOn:false,peerMic:false,code:silent?NET.code:''});
  if(!silent){ netStatus(''); if(VD.on) VD.seatsUpdate(); }
};

// ---------- Sièges ----------
VD.seatsUpdate=function(){
  if(VD.demo && !(NET.conn&&NET.conn.open)){ VD.seats={PF:'bot',PM:'bot'}; VD.dirty=true; return; }
  const r=VD.role, o=r=='PF'?'PM':'PF';
  VD.seats={[r]:'me',[o]:(NET.conn&&NET.peerRole==o)?'partner':'bot'};
  VD.dirty=true;
};
const _vdStart=VD.start; VD.start=function(ph,opt){ if(NET.guest){ NET.send({t:'vdstart',ph}); return; } _vdStart(ph,opt); VD.seatsUpdate(); NET.push(true); };

// ---------- Message reçus ----------
NET.onData=function(m){
  if(!m||!m.t) return;
  if(NET.host){
    if(m.t=='role'){ if(m.r==VD.role){ NET.send({t:'roleBusy',r:m.r}); } NET.peerRole=m.r; if(VD.on) VD.seatsUpdate(); netStatus('Connecté'); toast('Votre binôme est '+m.r); NET.renderBar(); }
    else if(m.t=='ctl'){ doCtl(m.d); VD.onUser(m.d.id); }
    else if(m.t=='reach'){ if(window.pilotReach) pilotReach(m.r,m.ids,true); }
    else if(m.t=='thr'){ S.thr=[m.v[0],m.v[1]]; VD.onUser('thr'); }
    else if(m.t=='stick'){ NET.rStick={x:m.x,y:m.y,t:performance.now()}; }
    else if(m.t=='mcdu'){ mcduKeyPress0(m.k); }
    else if(m.t=='lsk'){ mcduLsk0(m.l); }
    else if(m.t=='lever'){ leverSet0(m.id,m.v); }
    else if(m.t=='preset'){ preset0(m.k); }
    else if(m.t=='vdstart'){ VD.start(m.ph); }
    else if(m.t=='vd'){ if(m.k=='said'){ const s=VD.cur(); if(s&&s.s&&VD.seats[s.r]=='partner'){ VD.saidF=true; VD.dirty=true; } } else if(m.k=='hint'){ VD.hints++; } else vdCmd(m.k); }
    else if(m.t=='pause'){ togglePause(); }
    else if(m.t=='rp'){ rpCmd(m.k,m.v); }
  }
  if(m.t=='mic'){ NET.peerMic=!!m.on; NET.renderBar(); toast(m.on?'Votre binôme a activé son micro':'Votre binôme a coupé son micro'); return; }
  if(NET.host){} else {
    if(m.t=='hello'){ NET.peerRole=m.role; if(m.role==VD.role){ VD.role=m.role=='PF'?'PM':'PF'; NET.send({t:'role',r:VD.role}); toast('L\'hôte est déjà '+m.role+' : vous êtes '+VD.role); } }
    else if(m.t=='roleBusy'){ VD.role=m.r=='PF'?'PM':'PF'; NET.send({t:'role',r:VD.role}); toast(m.r+' déjà pris : vous êtes '+VD.role); }
    else if(m.t=='snap'){ NET.applySnap(m); }
    else if(m.t=='speak'){ const k=m.who+'|'+m.txt, now=performance.now(); if(NET._lastSay===k&&now-NET._lastSayT<6000) return; NET._lastSay=k; NET._lastSayT=now; speak(m.txt,m.who); }
    else if(m.t=='full'){ netStatus('','Cette session a déjà deux pilotes.'); }
  }
};

// ---------- Synchronisation d'état (hôte → invité) ----------
const SNAP_SKIP=new Set(['keys','stick','stickDrag','botStick','rate']);
function packS(){
  const o={};
  for(const k in S){ if(SNAP_SKIP.has(k)) continue; const v=S[k];
    if(v instanceof Set) o[k]={__set:[...v]};
    else if(k=='ecl') o[k]=Object.assign({},v,{list:v.list?v.list.id:null});
    else if(typeof v!='function') o[k]=v; }
  o.stickShow={x:S.stick.x,y:S.stick.y};
  return o;
}
NET.push=function(force){
  if(!NET.host||!NET.conn) return;
  const now=performance.now(); if(!force && now-NET.lastSnap<(NET.conn.relay?320:110)) return; NET.lastSnap=now;
  const v=VD;
  NET.send({t:'snap',S:packS(),E:E.map(e=>Object.assign({},e)),
    vd:{on:v.on,finished:v.finished,ph:v.ph,i:v.i,latch:v.latch,saidF:v.saidF,waiting:v.waiting,warn:v.warn,rev:v.rev,doneMsg:v.doneMsg,
        log:v.log,seats:v.seats,hostRole:v.role,paused:S.paused},rp:window.RP?{on:RP.on,playing:RP.playing,t:RP.t,rate:RP.rate}:null});
};
NET.applySnap=function(m){
  if(m.rp&&window.RP){ const wasP=RP.playing; Object.assign(RP,m.rp); if(curView=='tko'&&wasP!=RP.playing) rpRender(); }
  const keepThr = performance.now()-NET.lastThr<600 ? S.thr.slice() : null;
  for(const k in m.S){ const v=m.S[k];
    if(k=='stickShow'||k=='mute') continue;   // le son coupé reste propre à chaque poste
    if(v&&v.__set) S[k]=new Set(v.__set);
    else if(k=='ecl') S.ecl=Object.assign({},v,{list:v.list?CL.find(c=>c.id==v.list):null});
    else S[k]=v; }
  if(keepThr) S.thr=keepThr;
  if(!S.stickDrag && !Object.values(S.keys).some(Boolean)){ S.stick.x=m.S.stickShow.x; S.stick.y=m.S.stickShow.y; }
  m.E.forEach((e,i)=>Object.assign(E[i],e));
  const d=m.vd, wasPh=VD.ph, wasOn=VD.on, wasI=VD.i;
  if(d.on && (!wasOn || d.ph!=wasPh || !VD.steps.length)){ VD.steps=expand(VDP[d.ph].steps); }
  // vu de l'invité : « me » de l'hôte = mon binôme
  const seats={}; for(const r in d.seats) seats[r] = d.seats[r]=='me'?'partner':d.seats[r]=='partner'?'me':'bot';
  Object.assign(VD,{on:d.on,finished:d.finished,ph:d.ph,i:d.i,latch:d.latch,saidF:d.saidF,waiting:d.waiting,warn:d.warn,rev:d.rev,doneMsg:d.doneMsg,seats});
  VD.log=d.log.map(l=>Object.assign({},l,{me:l.me=='me'?'partner':l.me=='partner'?'me':l.me}));
  if(d.on && d.i!=wasI){ VD.hiShow=false; const s=VD.cur();
    if(s && seats[s.r]=='me' && VD.lvl=='deb'){ const ids=[...new Set(s.acts.flatMap(a=>a.ids).concat(s.clItem?['kVALID']:[]))]; highlight(ids); if(ids[0]) sessFocus(ids[0]); } else highlight([]); }
  if(d.on && !wasOn && !ZONES.includes(curView)) showView('home');
  if(!d.on && wasOn) highlight([]);
  VD.dirty=true;
};
// appelé ~10 fois par seconde par la boucle
NET.tick=function(){
  if(NET.host) NET.push();
  if(NET.guest && NET.conn){
    if(NET.dirtyThr){ NET.dirtyThr=false; NET.lastThr=performance.now(); NET.send({t:'thr',v:S.thr}); }
    const st=S.stick, moved=Math.abs(st.x)>.02||Math.abs(st.y)>.02;
    if(moved||NET._stk){ NET.send({t:'stick',x:st.x,y:st.y}); NET._stk=moved; }
  }
};
NET.mergeInput=function(){
  const r=NET.rStick; if(!r||S.botStick) return;
  if(performance.now()-r.t<400 && Math.abs(S.stick.x)<.02 && Math.abs(S.stick.y)<.02 && !S.stickDrag){ S.stick.x=r.x; S.stick.y=r.y; }
};

// ---------- Interception des actions de l'invité ----------
const mcduKeyPress0=mcduKeyPress, mcduLsk0=mcduLsk, leverSet0=leverSet, preset0=preset;
mcduKeyPress=function(k){ if(NET.guest){ NET.send({t:'mcdu',k}); return; } mcduKeyPress0(k); };
mcduLsk=function(l){ if(NET.guest){ NET.send({t:'lsk',l}); return; } mcduLsk0(l); };
leverSet=function(id,v){ if(NET.guest){ NET.send({t:'lever',id,v}); return; } leverSet0(id,v); };
preset=function(k){ if(NET.guest){ NET.send({t:'preset',k}); return; } preset0(k); };
const _tp=togglePause; togglePause=function(){ if(NET.guest){ NET.send({t:'pause'}); return; } _tp(); };
const _ms=VD.markSaid; VD.markSaid=function(){ if(NET.guest){ const s=VD.cur(); if(s&&s.s&&VD.seats[s.r]=='me'){ VD.saidF=true; VD.dirty=true; NET.send({t:'vd',k:'said'}); } return; } _ms(); };

// ---------- Voix (micro, façon Teams) ----------
NET.micOn=false; NET.peerMic=false;
NET.toggleMic=async function(){
  if(!NET.conn){ toast('Connectez-vous d\'abord à une session'); return; }
  if(!NET.stream){
    try{ NET.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); }
    catch(e){ toast('Micro refusé ou indisponible : autorisez le micro dans le navigateur'); return; }
    NET.micOn=true; NET.meter(NET.stream,'me');
    const call=NET.peer.call(NET.conn.peer,NET.stream); NET.hook(call);
  } else { NET.micOn=!NET.micOn; NET.stream.getAudioTracks().forEach(tr=>tr.enabled=NET.micOn); }
  NET.send({t:'mic',on:NET.micOn}); NET.renderBar(); if(curView=='net') renderNet();
};
NET.onCall=function(call){ call.answer(NET.stream||undefined); NET.hook(call); };
NET.hook=function(call){ NET.calls.push(call);
  call.on('stream',rs=>{ let a=document.createElement('audio'); a.autoplay=true; a.srcObject=rs; document.body.appendChild(a); a.play().catch(()=>toast('Cliquez une fois dans la page pour entendre votre binôme')); NET.meter(rs,'peer'); });
  call.on('close',()=>{}); };
// niveau sonore (indicateur « parle »)
NET.lv={me:0,peer:0};
NET.meter=function(stream,who){ try{ const AC=window.AudioContext||window.webkitAudioContext; NET.ac=NET.ac||new AC(); const src=NET.ac.createMediaStreamSource(stream), an=NET.ac.createAnalyser(); an.fftSize=512; src.connect(an);
  const buf=new Uint8Array(an.fftSize); const loop=()=>{ if(!NET.conn){ return; } an.getByteTimeDomainData(buf); let m=0; for(const v of buf) m=Math.max(m,Math.abs(v-128)); NET.lv[who]=m/128; NET.paintLv(); requestAnimationFrame(loop); }; loop(); }catch(e){} };
NET.paintLv=function(){ const me=$('#nbMe'), pe=$('#nbPeer');
  if(me) me.classList.toggle('talk',NET.micOn&&NET.lv.me>.06);
  if(pe) pe.classList.toggle('talk',NET.peerMic&&NET.lv.peer>.06); };
document.addEventListener('keydown',e=>{ if(e.ctrlKey&&e.shiftKey&&(e.key=='M'||e.key=='m')){ e.preventDefault(); NET.toggleMic(); } });
// barre de session flottante
NET.renderBar=function(){
  let b=$('#netBar'); const con=NET.conn&&NET.conn.open; if(!b) return;
  if(!con){ b.innerHTML=''; b.classList.remove('on'); return; } b.classList.add('on');
  if(!b.dataset.bound){ b.dataset.bound=1;
    b.addEventListener('click',e=>{ const k=e.target.closest('[data-nb]'); if(!k) return; const a=k.dataset.nb;
      if(a=='mic') NET.toggleMic(); if(a=='leave'){ NET.leave(); renderNet(); } if(a=='home'){ showView('home'); $('#mid').scrollTop=0; } }); }
  const other=NET.peerRole||'…';
  b.innerHTML=`<span class="nbDot" title="Session ${NET.code} connectée"></span><b>${NET.code}</b>
   <span class="nbP" id="nbMe" title="Vous">${VD.role} ${NET.micOn?'🎙':'🔇'}</span>
   <span class="nbP" id="nbPeer" title="Votre binôme">${other} ${NET.peerMic?'🎙':'🔇'}</span>
   <button data-nb="mic" class="nbMic ${NET.micOn?'on':''}" title="Activer / couper le micro (Ctrl+Maj+M)">${NET.micOn?'🎙 Micro':'🔇 Micro'}</button>
   <button data-nb="leave" class="nbLeave" title="Quitter la session">✕</button>`;
};
const _ns=netStatus; netStatus=function(t,e){ _ns(t,e); NET.renderBar(); };
// ---------- Page ----------
function renderNet(){
  const B=$('#v-net'); if(!B) return;
  const con=NET.conn&&NET.conn.open, mineRole=VD.role, other=mineRole=='PF'?'PM':'PF';
  let st='';
  if(NET.err) st+=`<div class="vwarn">${esc(NET.err)}</div>`;
  if(NET.host && NET.code) st+=`<div class="card" style="border-top-color:#1f8a5a"><h3>Votre session</h3><div style="font:800 44px Manrope;letter-spacing:.18em;color:#0f1b2d;margin:6px 0">${NET.code}</div>
     <p>Donnez ce code à votre binôme : il ouvre l'appli, menu <b>Session à deux</b>, <b>Rejoindre</b>. ${esc(NET.status)}</p>
     <button class="ibtn" id="nCopy">Copier le code</button></div>`;
  if(NET.guest) st+=`<div class="card" style="border-top-color:#1f8a5a"><h3>Session ${NET.code}</h3><p>${esc(NET.status)}</p></div>`;
  if(con) st+=`<div class="card"><h3>Équipage</h3><p>Vous : <b>${mineRole}</b> (${mineRole=='PF'?'place droite':'place gauche'}) · Binôme : <b>${NET.peerRole||'…'}</b></p>
     <p class="note" style="font-size:14px">${NET.host?'Vous êtes l\'hôte : la simulation tourne sur votre ordinateur. Lancez une phase dans <b>Vol développé</b> ou une situation dans <b>Instructeur</b> ; votre binôme voit et manipule le même cockpit.':'Le cockpit est celui de l\'hôte : vos actions lui sont envoyées. Vous pouvez aussi lancer une phase dans <b>Vol développé</b>.'}</p>
     <button class="ibtn pri" data-go="vd">Aller au vol développé</button>
     <button class="ibtn ${NET.micOn?'pri':''}" id="nMic">${NET.micOn?'🎙 Micro activé · cliquer pour couper':(NET.stream?'🔇 Micro coupé · cliquer pour activer':'🎙 Activer le micro')}</button> <span class="note">Raccourci : Ctrl+Maj+M · micro du binôme : ${NET.peerMic?'activé':'coupé'}</span>
     <button class="ibtn warn" id="nLeave">Quitter la session</button></div>`;
  B.innerHTML=st+(con?'':`<div class="card" style="border-top-color:#c026a8"><h3>1. Votre rôle</h3>
     <div class="seg2" id="nRole"><button data-v="PM" class="${mineRole=='PM'?'on':''}">PM · place gauche</button><button data-v="PF" class="${mineRole=='PF'?'on':''}">PF · place droite</button></div>
     <p class="note" style="font-size:14px">Si votre binôme a déjà pris ce rôle, l'appli vous donne l'autre automatiquement.</p></div>
   <div class="lgrid"><div class="card"><h3>2a. Créer une session</h3><p>Vous êtes l'hôte : la simulation tourne chez vous. Un code à 6 caractères s'affiche.</p><button class="ibtn pri" id="nCreate">Créer une session</button>${NET.host?' <button class="ibtn" id="nLeave2">Annuler</button>':''}</div>
   <div class="card"><h3>2b. Rejoindre</h3><p>Entrez le code reçu de votre binôme.</p><input id="nCode" maxlength="7" placeholder="ABC123" style="font:800 22px Manrope;letter-spacing:.15em;width:170px;text-transform:uppercase;padding:6px 10px;border:1px solid var(--line);border-radius:9px"> <button class="ibtn pri" id="nJoin">Rejoindre</button></div></div>`)+
   `<div class="card"><h3>Bon à savoir</h3><ul style="font-size:14px;line-height:1.5">
     <li>Chaque binôme a son propre code : Nicolas et Jayson d'un côté, Julien et Arnaud de l'autre, sans interférence.</li>
     <li>Connexion directe d'ordinateur à ordinateur (WebRTC). Il faut Internet, et l'appli ouverte depuis le site (https) ou le fichier.</li>
     <li>Voix : bouton <b>Activer le micro</b> (barre en bas de l'écran), puis micro activé / coupé comme dans Teams (Ctrl+Maj+M). Le navigateur demande l'autorisation du micro la première fois. Un casque évite l'écho.</li>
     <li>Sur certains réseaux d'entreprise très fermés, la connexion directe peut échouer : essayez avec un partage de connexion du téléphone.</li></ul></div>`;
  const q=id=>B.querySelector(id);
  if(q('#nRole')) q('#nRole').querySelectorAll('button').forEach(b=>b.onclick=()=>{ VD.role=b.dataset.v; try{localStorage.setItem('cbjVD',JSON.stringify({role:VD.role,lvl:VD.lvl,voice:VD.voice,assist:VD.assist}));}catch(e){} renderNet(); });
  if(q('#nCreate')) q('#nCreate').onclick=()=>{ audioInit(); NET.create(); };
  if(q('#nJoin')) q('#nJoin').onclick=()=>{ audioInit(); NET.join(q('#nCode').value); };
  if(q('#nCode')) q('#nCode').onkeydown=e=>{ e.stopPropagation(); if(e.key=='Enter') NET.join(q('#nCode').value); };
  if(q('#nCopy')) q('#nCopy').onclick=()=>{ try{ navigator.clipboard.writeText(NET.code); toast('Code copié'); }catch(e){} };
  if(q('#nMic')) q('#nMic').onclick=()=>NET.toggleMic();
  if(q('#nLeave')) q('#nLeave').onclick=()=>{ NET.leave(); renderNet(); };
  if(q('#nLeave2')) q('#nLeave2').onclick=()=>{ NET.leave(); renderNet(); };
}
// en mode relais, pas de micro intégré (il passe par WebRTC)
// ---------- Micro par le relais : voix compressée (8 kHz, µ-law) envoyée par petits paquets ----------
var RVOX=(function(){
  const R={on:false,ctx:null,src:null,proc:null,buf:[],seq:0,playT:0,stream:null};
  const enc=x=>{ x=Math.max(-1,Math.min(1,x)); const s=x<0?0x80:0; let m=Math.min(32635,Math.abs(x)*32767)+132, e=7; for(let k=0x4000;!(m&k)&&e>0;k>>=1) e--; const mt=(m>>(e+3))&0x0f; return ~(s|(e<<4)|mt)&0xff; };
  const dec=u=>{ u=~u&0xff; const s=u&0x80, e=(u>>4)&7, mt=u&0x0f; let m=((mt<<3)+132)<<e; m-=132; return (s?-m:m)/32768; };
  function ctx(){ if(!R.ctx){ const C=window.AudioContext||window.webkitAudioContext; R.ctx=new C(); } if(R.ctx.state=='suspended') R.ctx.resume(); return R.ctx; }
  R.start=async function(){ try{ R.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); }catch(e){ toast('Micro refusé ou indisponible : autorisez le micro dans le navigateur'); return false; }
    const c=ctx(); R.src=c.createMediaStreamSource(R.stream); R.proc=c.createScriptProcessor(2048,1,1); const ratio=c.sampleRate/8000; let acc=0, sum=0, n=0;
    R.proc.onaudioprocess=e=>{ const d=e.inputBuffer.getChannelData(0); let lvl=0;
      for(let i=0;i<d.length;i++){ sum+=d[i]; n++; acc+=1; if(acc>=ratio){ acc-=ratio; R.buf.push(enc(sum/n)); sum=0; n=0; } lvl=Math.max(lvl,Math.abs(d[i])); }
      if(R.buf.length>=1280){ const a=R.buf.splice(0,1280); if(R.on&&performance.now()>=(window.VOXBUSY||0)){ let bin=''; for(const b of a) bin+=String.fromCharCode(b); NET.send({t:'au',d:btoa(bin),q:R.seq++}); } }
      R.lvl=lvl; };
    const mute=c.createGain(); mute.gain.value=0; R.src.connect(R.proc); R.proc.connect(mute); mute.connect(c.destination); R.on=true; return true; };
  R.toggle=async function(){ if(!R.proc){ const ok=await R.start(); if(!ok) return; } else R.on=!R.on; NET.micOn=R.on; NET.send({t:'mic',on:R.on}); NET.renderBar&&NET.renderBar(); toast(R.on?'Micro activé (par le relais)':'Micro coupé'); };
  R.play=function(b64){ const c=ctx(); const bin=atob(b64), f=new Float32Array(bin.length); for(let i=0;i<bin.length;i++) f[i]=dec(bin.charCodeAt(i));
    const ab=c.createBuffer(1,f.length,8000); ab.getChannelData(0).set(f); const s=c.createBufferSource(); s.buffer=ab; s.connect(c.destination);
    const now=c.currentTime; if(R.playT<now+0.05||R.playT>now+1.2) R.playT=now+0.25; s.start(R.playT); R.playT+=ab.duration; NET.peerMic=true; };
  R.stop=function(){ try{ R.stream&&R.stream.getTracks().forEach(t=>t.stop()); R.proc&&R.proc.disconnect(); }catch(e){} R.proc=null; R.on=false; };
  return R; })();
(function(){ const tm=NET.toggleMic; NET.toggleMic=function(){ if(NET.conn&&NET.conn.relay) return RVOX.toggle(); return tm.apply(NET,arguments); }; })();
// réception des paquets de voix (hôte et invité)
(function(){ const od=NET.onData; NET.onData=function(m){ if(m&&m.t=='au'){ RVOX.play(m.d); return; } return od.apply(NET,arguments); }; })();
// le son (voix de l'ordinateur et du binôme) est débloqué au premier geste sur la page
(function(){ const un=()=>{ try{ audioInit(); const C=window.AudioContext||window.webkitAudioContext; if(RVOX&&!RVOX.ctx){ RVOX.ctx=new C(); } RVOX.ctx&&RVOX.ctx.resume&&RVOX.ctx.resume(); const a=new Audio('data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTRUoAWgBgkOAGbZHBgG1OF6zM82DWbZaUmMBptgQhGjsyYqc9ae9XFz280948NMBWInljyzsNRFLPWdnZGWrddDsjK1unuSrVN9jJsK8KuQtQCtMBjCEtImISdNKJOopIpBFpNSMbIHCSRpRR5iakjTiyzLhchUUBwCgyKiweBv/7UsQbg8isVNoMPMjAAAA0gAAABEVFGmgqK////9bP/6XCykxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq'); a.volume=0.01; a.play().catch(()=>{}); }catch(e){} removeEventListener('pointerdown',un,true); }; addEventListener('pointerdown',un,true); })();

// anti-écho : micro WebRTC coupé tant qu'une réplique (cordo, mécano, PNC, ATC) est jouée localement
setInterval(()=>{ if(!NET.stream) return; const on=NET.micOn&&performance.now()>=(window.VOXBUSY||0); NET.stream.getAudioTracks().forEach(t=>{ if(t.enabled!==on) t.enabled=on; }); },100);
