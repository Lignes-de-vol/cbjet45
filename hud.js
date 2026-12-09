// ===================== Interface du vol 3D : bandeau, menu des modes, carte du scénario, voix =====================
(function(){
  const PH=()=>VDP;
  function el(h){ const d=document.createElement('div'); d.innerHTML=h.trim(); return d.firstChild; }
  function build(){
    const ck=$('#ck3d');
    const hud=el(`<div id="hud">
      <div class="hT">✈ <b>${BD.cs}</b> Biarritz → Bordeaux <span id="hPh"></span></div>
      <div class="hV" id="vBar">${[['seat','Siège',1],['main','Planche',2],['ovh','Plafond',3],['ped','Pupitre',4],['out','Dehors',5],['cabin','Cabine',6]].map(([k,n,i])=>`<button data-view="${k}" title="Touche ${i}">${n}</button>`).join('')}</div>
      <div class="hR"><button id="hRate" title="Accélération du temps">×1</button><button id="hPause">❚❚</button><button id="hVoice" title="Voix">🔊</button><button id="hMenuB">☰ Menu</button></div>
    </div>`);
    document.body.appendChild(hud);
    const nb=$('#netBar'); if(nb){ nb.classList.add('hNet'); hud.appendChild(nb); }
    const card=$('#vdCard'); if(card){ card.classList.add('hudP'); document.body.appendChild(card); }
    const t=$('#toast'); if(t) document.body.appendChild(t);
    hud.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>CK.setView(b.dataset.view));
    $('#hRate').onclick=()=>{ S.rate=S.rate==1?2:S.rate==2?4:1; $('#hRate').textContent='×'+S.rate; };
    $('#hPause').onclick=()=>{ togglePause(); $('#hPause').textContent=S.paused?'▶':'❚❚'; };
    $('#hVoice').onclick=()=>{ VD.voice=!VD.voice; $('#hVoice').textContent=VD.voice?'🔊':'🔇'; if(!VD.voice){ try{speechSynthesis.cancel();}catch(e){} if(window._au) _au.pause(); } };
    $('#hMenuB').onclick=()=>menu(true);
    const m=el(`<div id="hMenu"><div class="hmIn">
      <div class="hmH"><div><h2>Vol Biarritz → Bordeaux</h2><p>${BD.cs} · CRJ (CBJET-45) · ${BD.pax} passagers · FL ${BD.fl} · de l'arrivée à l'avion à la sortie de l'avion à Mérignac</p></div><button class="hmX" id="hmX">✕</button></div>
      <h3>1. Mode</h3>
      <div class="hmModes">
        <button data-mode="demo"><b>▶ Démonstration</b><span>L'ordinateur joue le PF et le PM, le mécanicien, l'hôtesse et le contrôle. Vous regardez et écoutez.</span><i>Facile</i></button>
        <button data-mode="PF"><b>Je suis PF</b><span>Place droite (OPL). L'ordinateur joue le PM (CDB, place gauche).</span><i>Moyen</i></button>
        <button data-mode="PM"><b>Je suis PM</b><span>Place gauche (CDB) : vous roulez et faites les actions du PM. L'ordinateur joue le PF.</span><i>Moyen</i></button>
        <button data-mode="net"><b>À deux à distance</b><span>Chacun chez soi : vous voyez le curseur (ou le doigt) de votre binôme en magenta.</span><i>Difficile</i></button>
      </div>
      <div id="hmNet"></div>
      <h3>2. Niveau</h3>
      <div class="hmSeg" data-set="lvl"><button data-v="deb">Débutant : annonces affichées, commandes montrées</button><button data-v="conf">Confirmé : vous annoncez seul (bouton Aide)</button></div>
      <h3>3. Commencer à</h3>
      <select id="hmPh"></select>
      <div class="hmGo"><button id="hmStart" class="pri">▶ Commencer le vol</button><label><input type="checkbox" id="hmOne"> seulement cette étape</label></div>
      <p class="hmNote">Commandes : glisser pour regarder, molette ou pincement pour zoomer (vers le pointeur), double-clic ou <kbd>Échap</kbd> pour revenir au siège, touches <kbd>1</kbd>…<kbd>6</kbd> pour les vues. Manettes à 5 crans sur le pupitre (IDLE, DES, CRZ, CLB, T/O). Pendant les roulages, réglez la vitesse dans la carte du scénario. Les étapes longues (croisière, roulage) ont un bouton ⏩ pour avancer.</p>
    </div></div>`);
    document.body.appendChild(m);
    $('#hmPh').innerHTML=PH().map((p,i)=>`<option value="${i}">${i+1}. ${esc(p.n)}</option>`).join('');
    m.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{ HUD.mode=b.dataset.mode; refreshMenu(); });
    m.querySelectorAll('[data-set] button').forEach(b=>b.onclick=()=>{ VD.lvl=b.dataset.v; refreshMenu(); });
    $('#hmX').onclick=()=>menu(false);
    $('#hmStart').onclick=()=>startFlight(+$('#hmPh').value, $('#hmOne').checked);
    m.addEventListener('pointerdown',e=>e.stopPropagation()); m.addEventListener('wheel',e=>e.stopPropagation());
    refreshMenu();
  }
  function refreshMenu(){
    const m=$('#hMenu'); if(!m) return;
    m.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode==HUD.mode));
    m.querySelectorAll('[data-set="lvl"] button').forEach(b=>b.classList.toggle('on',b.dataset.v==VD.lvl));
    const box=$('#hmNet'); const v=$('#v-net');
    if(HUD.mode=='net'){ if(v&&v.parentElement!==box){ box.appendChild(v); } if(v){ v.style.display='block'; renderNet(); } box.style.display='block'; }
    else box.style.display='none';
    $('#hmStart').disabled = HUD.mode=='net' && !(window.NET&&NET.conn&&NET.conn.open);
    $('#hmStart').textContent = HUD.mode=='net'&&NET.guest ? 'L\'hôte lance le vol' : '▶ Commencer le vol';
  }
  function menu(show){ const m=$('#hMenu'); if(!m) return; m.style.display=show?'flex':'none'; if(show) refreshMenu(); }
  function startFlight(ph,one){
    audioInit(); VD.voice=true; $('#hVoice').textContent='🔊';
    VD.onePhase=!!one; clearTimeout(VD.chT);
    if(HUD.mode=='demo'){ VD.role='BOTH'; VD.demo=true; }
    else if(HUD.mode=='net'){ VD.demo=false; if(NET.guest){ NET.send({t:'vdstart',ph}); menu(false); return; } }
    else { VD.role=HUD.mode; VD.demo=false; }
    try{ localStorage.setItem('cbjVD',JSON.stringify({role:VD.role,lvl:VD.lvl,voice:VD.voice,assist:VD.assist})); }catch(e){}
    VD.start(ph); CK.setSeat(VD.role=='PM'?'L':'R'); CK.setView('seat'); menu(false);
  }
  window.HUD={mode:'demo',menu,refreshMenu,build};

  // ----- carte du scénario : bandeau cabine + roulage -----
  const card0=vdCard;
  vdCard=function(){ card0(); const c=$('#vdCard'); if(!c||VD.scn!='bd'||c.style.display=='none') return;
    c.querySelectorAll('.lh span').forEach(s=>s.innerHTML=s.innerHTML.replace('Vol local Biarritz ·','').replace('Vol développé ·',''));
    const cab=c.querySelector('.bzT'); if(cab) cab.textContent='LFBZ → LFBD · '+BD.cs; const doc=c.querySelector('[data-bzdoc]'); if(doc) doc.remove();
    if(S.tx && !VD.min){ const kts=[5,10,15,20,25,30];
      c.insertAdjacentHTML('beforeend',`<div class="txBox"><b>🛞 ROULAGE</b> vers ${esc(S.tx.name)} · <span id="txGs">${Math.round(S.ac.gs||0)}</span> kt · vitesse visée :
        ${kts.map(k=>`<button class="ibtn ${S.taxiKt==k?'pri':''}" data-tkt="${k}">${k}</button>`).join('')}<button class="ibtn" data-tkt="ff">⏩ Arriver</button></div>`); }
    const ph=$('#hPh'); if(ph) ph.textContent=VD.on?'· '+(VD.ph+1)+'/'+VDP.length+' '+VDP[VD.ph].n:''; };
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-tkt]'); if(!b) return; const v=b.dataset.tkt;
    if(window.NET&&NET.guest){ NET.send({t:'tkt',v}); return; } if(v=='ff') taxiEnd(); else S.taxiKt=+v; VD.dirty=true; vdCard(); });
  setInterval(()=>{ const g=$('#txGs'); if(g) g.textContent=Math.round(S.ac.gs||0); if(S.tx&&!VD.on) taxiTick(.25*S.rate); },250);
  // fin de vol : proposer le menu
  const fin=VD.finish; VD.finish=function(){ fin(); if(!VD.on && VD.scn=='bd' && /terminé/.test(VD.doneMsg||'')) setTimeout(()=>menu(true),4000); };

  // ----- montrer une commande dans le cockpit 3D -----
  focusCtl=function(id){ if(!window.CK) return;
    let el=id=='MCDU'?$('#mcduBox'):id=='thr'?$('.quad'):null;
    if(!el){ const all=$$(`[data-id="${id}"],[data-tg="${id}"]`); el=all.find(x=>x.closest('[data-p3d]'))||all[0]; }
    if(!el){ const g=$(`[data-g="${id}"]`); el=g; } if(!el) return;
    const r=el.getBoundingClientRect(), W=innerWidth, H=innerHeight;
    const vis=r.width>14 && r.left>W*.12 && r.right<W*.88 && r.top>H*.1 && r.bottom<H*.72;
    if(!vis) CK.aimEl(el, id=='MCDU'?44:34); };

  // ----- voix : enregistrements (si présents), sinon synthèse du navigateur -----
  const VOX=window.VOX||{}; const norm=t=>String(t).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Z0-9]+/g,' ').trim();
  const speak0=speak, dur0=speakDur;
  function clip(txt,who){ return VOX[who+'|'+norm(txt)]||VOX['*|'+norm(txt)]; }
  speakDur=function(t){ const c=clip(t,VD.cur()&&VD.cur().r); return c&&VD.voice ? c[1]*1000+250 : dur0(t); };
  speak=function(txt,who){ const c=VD.voice&&clip(txt,who);
    if(!c) return speak0(txt,who);
    if(window.NET&&NET.host&&NET.conn) NET.send({t:'speak',txt,who});
    try{ if(window._au) _au.pause(); const au=new Audio(c[0]); window._au=au; au.onended=()=>{ VD.speakEnd=Math.min(VD.speakEnd,performance.now()); }; au.play().catch(()=>speak0(txt,who)); VD.speakEnd=performance.now()+c[1]*1000+250; }catch(e){ speak0(txt,who); } };

  // ----- réseau : curseur du collègue, crans, roulage -----
  if(window.NET){ const od=NET.onData; NET.onData=function(m){
      if(m&&m.t=='cur'){ if(window.CK) CK.remote={p:m.p,t:performance.now(),who:m.who||(NET.peerRole||'Collègue'),touch:m.touch}; return; }
      if(m&&m.t=='det'&&NET.host){ CK.setThrDetent(m.n); return; }
      if(m&&m.t=='tkt'&&NET.host){ if(m.v=='ff') taxiEnd(); else S.taxiKt=+m.v; VD.dirty=true; return; }
      return od.call(NET,m); };
    const rb=NET.renderBar; if(rb) NET.renderBar=function(){ rb.apply(NET,arguments); refreshMenu(); };
  }

  // ----- démarrage -----
  addEventListener('load',()=>{
    try{ CK.init(); }catch(e){ console.error(e); }
    try{ setScn('bd',{force:true}); }catch(e){ console.error(e); }
    build(); menu(true);
    document.addEventListener('keydown',e=>{ if(e.target.closest&&e.target.closest('input,select,textarea')) return; if(e.key==' '&&VD.on){ e.preventDefault(); vdCmd('said'); } },true);
  });
})();
