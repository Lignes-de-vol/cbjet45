// ===================== Interface du vol 3D : bandeau, menu des modes, carte du scénario, voix =====================
(function(){
  const LOGO='data:image/png;base64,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';
  const PH=()=>VDP;
  function el(h){ const d=document.createElement('div'); d.innerHTML=h.trim(); return d.firstChild; }
  function build(){
    const ck=$('#ck3d');
    const hud=el(`<div id="hud">
      <div class="hT"><img src="${LOGO}" alt="" class="hLogo"><b>MChaCha</b> · <span id="hFlt">${FLT.info().cs} ${FLT.info().title}</span> <span id="hPh"></span></div>
      <div class="hV" id="vBar">${[['seat','Siège',1],['main','Planche',2],['ovh','Plafond',3],['ped','Pupitre',4],['cons','Console',7],['out','Dehors',5],['cabin','Cabine',6]].map(([k,n,i])=>`<button data-view="${k}" title="Touche ${i}">${n}</button>`).join('')}</div>
      <div class="hR"><select id="hJump" title="Aller directement à une étape (synchronisé en session à deux)"><option value="">Aller à l'étape…</option></select><button id="hRate" title="Accélération du temps">×1</button><button id="hPause">❚❚</button><button id="hVoice" title="Voix">🔊</button><button id="hMenuB">☰ Menu</button></div>
    </div>`);
    document.body.appendChild(hud);
    const nb=$('#netBar'); if(nb){ nb.classList.add('hNet'); hud.appendChild(nb); }
    const card=$('#vdCard'); if(card){ card.classList.add('hudP'); document.body.appendChild(card); }
    const t=$('#toast'); if(t) document.body.appendChild(t);
    hud.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>CK.setView(b.dataset.view));
    $('#hRate').onclick=()=>{ S.rate=S.rate==1?2:S.rate==2?4:1; $('#hRate').textContent='×'+S.rate; };
    $('#hPause').onclick=()=>{ togglePause(); $('#hPause').textContent=S.paused?'▶':'❚❚'; };
    $('#hVoice').onclick=()=>{ VD.voice=!VD.voice; S.mute=!VD.voice; $('#hVoice').textContent=VD.voice?'🔊':'🔇'; if(!VD.voice){ try{speechSynthesis.cancel();}catch(e){} if(window._au) _au.pause(); } };
    $('#hMenuB').onclick=()=>menu(true);
    const J=$('#hJump'); J.innerHTML+=PH().map((p,i)=>`<option value="${i}">${i+1}. ${esc(p.n)}</option>`).join('');
    J.onchange=()=>{ const v=J.value; J.value=''; if(v==='') return; jumpTo(+v); };
    const m=el(`<div id="hMenu"><div class="hmIn">
      <div class="hmH"><img src="${LOGO}" alt="MChaCha" class="hmLogo"><div style="flex:1"><h2 id="hmTitle"></h2><p id="hmSub"></p></div><button class="hmX" id="hmX">✕</button></div>
      <h3>1. Vol</h3>
      <div class="hmModes hmFlt">
        <button data-flt="bb"><b>⟲ Biarritz → Biarritz</b><span>MT 110 BA · vol local : départ VAVIX 3W piste 27, FL 100, transition BIDAC pour l'ILS 27, retour au poste sur GPU.</span><i>LFBZ → LFBZ</i></button>
        <button data-flt="bd"><b>✈ Biarritz → Bordeaux</b><span>MT 200 DU · départ VAVIX 3W, FL 140, arrivée VAVIX 1Z, ILS 23 à Mérignac, retour au poste sur GPU.</span><i>LFBZ → LFBD</i></button>
      </div>
      <h3>2. Mode</h3>
      <div class="hmModes">
        <button data-mode="demo"><b>▶ Démonstration</b><span>L'ordinateur joue le PF et le PM, le mécanicien, l'hôtesse et le contrôle. Vous regardez et écoutez.</span><i>Facile</i></button>
        <button data-mode="PM"><b>Je suis PM</b><span>Place gauche (CDB) : vous roulez et faites les actions du PM. L'ordinateur joue le PF.</span><i>Moyen</i></button>
        <button data-mode="PF"><b>Je suis PF</b><span>Place droite (OPL). L'ordinateur joue le PM (CDB, place gauche).</span><i>Moyen</i></button>
        <button data-mode="prep"><b>🗂 Préparer le vol</b><span>Dans l'ordre du vrai simulateur : dossier, carburant, limitation structurale, table de limitation de Biarritz, cartons et fiches du vol choisi.</span><i>Préparation</i></button>
        <button data-mode="rev"><b>📘 Réviser les procédures</b><span>On vous montre le déclencheur d'une procédure (BEFORE START, AFTER TAKE OFF…), puis vous la faites seule, check-list comprise.</span><i>Par cœur</i></button>
        <button data-mode="free"><b>Cockpit libre</b><span>Sans scénario : vous manipulez toutes les commandes, l'avion réagit (choisissez la situation de départ).</span><i>Entraînement</i></button>
        <button data-mode="net"><b>À deux à distance</b><span>Chacun chez soi : vous voyez le curseur (ou le doigt) de votre binôme en magenta.</span><i>Difficile</i></button>
      </div>
      <div id="hmNet"></div>
      <h3>3. Niveau</h3>
      <div class="hmSeg" data-set="lvl"><button data-v="deb">Débutant : annonces affichées, commandes montrées</button><button data-v="conf">Confirmé : vous annoncez seul (bouton Aide)</button></div>
      <h3 id="hmPhT">4. Commencer à</h3>
      <select id="hmPh"></select><div id="hmRev" style="display:none"><select id="hmRevP"></select><div class="hmSeg" id="hmRevR"><button data-v="PF">Je fais le PF (place droite)</button><button data-v="PM">Je fais le PM (place gauche)</button></div></div><select id="hmFree" style="display:none">
        <option value="bdcold">Avion froid au parking de Biarritz (porte ouverte)</option><option value="bdpwr">Avion sous tension sur APU</option><option value="bdready">Prêt pour la mise en route</option>
        <option value="bdastart">Moteurs en route, au parking</option><option value="bdhp">Au point d'attente piste 27</option><option value="bdlineup">Aligné piste 27</option>
        <option value="bdclimb">En montée après le décollage</option><option value="bdcrz">En croisière au FL 140</option><option value="bdapp">En approche de Bordeaux</option><option value="bdlanded">Au sol à Bordeaux après l'atterrissage</option><option value="bdparked">Au parking de Bordeaux, moteurs arrêtés</option></select>
      <div class="hmGo"><button id="hmStart" class="pri">▶ Commencer le vol</button><label><input type="checkbox" id="hmOne"> seulement cette étape</label><label id="hmGaL"><input type="checkbox" id="hmGa"> remise de gaz à la 1<sup>re</sup> approche</label></div>
      <p class="hmNote">Commandes : glisser pour regarder, molette ou pincement pour zoomer (vers le pointeur), double-clic ou <kbd>Échap</kbd> pour revenir au siège, touches <kbd>1</kbd>…<kbd>6</kbd> pour les vues. Manettes à 5 crans sur le pupitre (IDLE, DES, CRZ, CLB, T/O). Pendant les roulages, réglez la vitesse dans la carte du scénario. Les étapes longues (croisière, roulage) ont un bouton ⏩ pour avancer.</p>
    </div></div>`);
    document.body.appendChild(m);
    fillFlt();
    try{ $('#hmRevP').innerHTML=VD.revList().map((r,i)=>`<option value="${i}">${i+1}. ${esc(r.k)}</option>`).join(''); }catch(e){ console.warn(e); }
    HUD.revRole=HUD.revRole||'PF'; m.querySelectorAll('#hmRevR button').forEach(b=>b.onclick=()=>{ HUD.revRole=b.dataset.v; refreshMenu(); });
    m.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{ HUD.mode=b.dataset.mode; refreshMenu(); });
    m.querySelectorAll('[data-flt]').forEach(b=>b.onclick=()=>{ if(b.dataset.flt!=FLT.k){ setFlight(b.dataset.flt); toast('Vol choisi : '+FLT.info().long); } refreshMenu(); });
    $('#hmGa').checked=!!FLT.ga; $('#hmGa').onchange=()=>{ FLT.ga=$('#hmGa').checked; S.gaOpt=FLT.ga; };
    m.querySelectorAll('[data-set] button').forEach(b=>b.onclick=()=>{ VD.lvl=b.dataset.v; refreshMenu(); });
    $('#hmX').onclick=()=>menu(false);
    $('#hmStart').onclick=()=>startFlight(+$('#hmPh').value, $('#hmOne').checked);
    m.addEventListener('pointerdown',e=>e.stopPropagation()); m.addEventListener('wheel',e=>e.stopPropagation());
    refreshMenu();
  }
  function refreshMenu(){
    const m=$('#hMenu'); if(!m) return;
    m.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode==HUD.mode));
    m.querySelectorAll('[data-flt]').forEach(b=>b.classList.toggle('on',b.dataset.flt==FLT.k));
    m.querySelectorAll('[data-set="lvl"] button').forEach(b=>b.classList.toggle('on',b.dataset.v==VD.lvl));
    const box=$('#hmNet'); const v=$('#v-net');
    if(HUD.mode=='net'){ if(v&&v.parentElement!==box){ box.appendChild(v); } if(v){ v.style.display='block'; renderNet(); } box.style.display='block'; }
    else box.style.display='none';
    const fr=HUD.mode=='free', rv=HUD.mode=='rev', pp=HUD.mode=='prep'; $('#hmPh').style.display=fr||rv?'none':''; $('#hmFree').style.display=fr?'':'none'; $('#hmRev').style.display=rv?'':'none';
    m.querySelectorAll('#hmRevR button').forEach(b=>b.classList.toggle('on',b.dataset.v==HUD.revRole));
    $('#hmPhT').textContent=fr?'4. Situation de départ':rv?'4. Procédure à réviser':'4. Commencer à';
    m.querySelector('[data-set="lvl"]').style.opacity=fr?.4:1; $('#hmOne').parentElement.style.display=fr?'none':'';
    $('#hmStart').disabled = HUD.mode=='net' && !(window.NET&&NET.conn&&NET.conn.open);
    $('#hmStart').textContent = HUD.mode=='net'&&NET.guest ? 'L\'hôte lance le vol' : fr?'▶ Ouvrir le cockpit':rv?'▶ Voir le déclencheur':pp?'▶ Préparer le vol':'▶ Commencer le vol';
    $('#hmOne').parentElement.style.display=fr||rv||pp?'none':''; $('#hmGaL').style.display=FLT.k=='bb'&&!fr&&!rv&&!pp?'':'none'; $('#hmGa').checked=!!FLT.ga; if(pp){ $('#hmPh').style.display='none'; $('#hmPhT').textContent='4. Le cockpit est mis sous tension, la préparation s\'ouvre'; }
  }
  // ----- vol choisi : titres et listes -----
  const FREE={bd:[['bdcold','Avion froid au parking de Biarritz (porte ouverte)'],['bdpwr','Avion sous tension sur APU'],['bdready','Prêt pour la mise en route'],['bdastart','Moteurs en route, au parking'],['bdhp','Au point d\'attente piste 27'],['bdlineup','Aligné piste 27'],['bdclimb','En montée après le décollage'],['bdcrz','En croisière au FL 140'],['bdapp','En approche de Bordeaux'],['bdlanded','Au sol à Bordeaux après l\'atterrissage'],['bdparked','Au parking de Bordeaux, moteurs arrêtés']],
    bb:[['bbcold','Avion froid au parking de Biarritz (porte ouverte)'],['bbpwr','Avion sous tension sur APU'],['bbready','Prêt pour la mise en route'],['bbastart','Moteurs en route, au parking'],['bbhp','Au point d\'attente piste 27'],['bblineup','Aligné piste 27'],['bbclimb','En montée après le décollage (VAVIX 3W)'],['bbcrz','En montée vers le FL 100'],['bbdes','Au FL 100, direct BIDAC'],['bbapp','En approche de BIDAC'],['bblanded','Au sol à Biarritz après l\'atterrissage'],['bbparked','Au poste à Biarritz, moteurs arrêtés (GPU)']]};
  function fillFlt(){ const I=FLT.info();
    const t=$('#hmTitle'); if(t) t.textContent='MChaCha · '+I.long;
    const p=$('#hmSub'); if(p) p.textContent=I.cs+' · CRJ (CBJET-45) · 44 passagers · FL '+I.fl+' · de l\'arrivée à l\'avion à la sortie de l\'avion'+(I.k=='bb'?' à Biarritz':' à Mérignac');
    const h=$('#hFlt'); if(h) h.textContent=I.cs+' '+I.title;
    const ph=$('#hmPh'); if(ph) ph.innerHTML=PH().map((p,i)=>`<option value="${i}">${i+1}. ${esc(p.n)}</option>`).join('');
    const fr=$('#hmFree'); if(fr) fr.innerHTML=FREE[I.k].map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('');
    const J=$('#hJump'); if(J) J.innerHTML='<option value="">Aller à l\'étape…</option>'+PH().map((p,i)=>`<option value="${i}">${i+1}. ${esc(p.n)}</option>`).join('');
    VD._revL=null; try{ const rp=$('#hmRevP'); if(rp) rp.innerHTML=VD.revList().map((r,i)=>`<option value="${i}">${i+1}. ${esc(r.k)}</option>`).join(''); }catch(e){}
    try{ document.title='MChaCha · '+I.long; }catch(e){} }
  function menu(show){ const m=$('#hMenu'); if(!m) return; m.style.display=show?'flex':'none'; if(show) refreshMenu(); }
  function startFlight(ph,one){
    audioInit(); VD.voice=!S.mute; $('#hVoice').textContent=VD.voice?'🔊':'🔇';
    VD.onePhase=!!one; clearTimeout(VD.chT);
    FLT.ga=$('#hmGa')&&$('#hmGa').checked; S.gaOpt=!!FLT.ga;
    if(HUD.mode=='free'){ try{ VD.stop(); }catch(e){} VD.finished=false; VD.role=VD.role=='PM'?'PM':'PF'; vdPreset($('#hmFree').value); S.paused=false; VD.render(true); CK.setView('seat'); menu(false); toast('Cockpit libre : toutes les commandes sont actives'); const ph=$('#hPh'); if(ph) ph.textContent='· cockpit libre'; return; }
    if(HUD.mode=='rev'){ menu(false); revCard(+$('#hmRevP').value); return; }
    if(HUD.mode=='prep'){ try{ VD.stop(); }catch(e){} VD.finished=false; VD.role=VD.role=='PM'?'PM':'PF'; vdPreset(FLT.k=='bb'?'bbpwr':'bdpwr'); S.paused=false; VD.render(true); CK.setSeat(VD.role=='PM'?'L':'R'); CK.setView('seat'); menu(false); PREP.open(); return; }
    if(HUD.mode=='demo'){ VD.role='BOTH'; VD.demo=true; }
    else if(HUD.mode=='net'){ VD.demo=false; if(NET.guest){ NET.send({t:'vdstart',ph}); menu(false); return; } }
    else { VD.role=HUD.mode; VD.demo=false; }
    try{ localStorage.setItem('cbjVD',JSON.stringify({role:VD.role,lvl:VD.lvl,voice:VD.voice,assist:VD.assist})); }catch(e){}
    VD.start(ph); CK.setSeat(VD.role=='PM'?'L':'R'); CK.setView('seat'); menu(false);
  }
  // révision : carte « déclencheur », puis la procédure seule, puis le bilan
  function revCard(n){ const R=VD.revList()[n]; if(!R) return; let c=$('#revDlg'); if(c) c.remove(); const role=HUD.revRole||'PF';
    try{ VD.stop(); }catch(e){} VD.finished=false;
    c=el(`<div id="revDlg"><div class="rvIn"><div class="rvTag">📘 Réviser les procédures · ${n+1}/${VD.revList().length}</div><h3>${esc(R.k)}</h3>
      <div class="rvT"><b>Déclencheur</b><p>${esc(R.trig)}</p></div>
      <p class="rvRole">Vous êtes <b>${role}</b> (${role=='PM'?'place gauche, CDB':'place droite, OPL'}). L'ordinateur fait l'autre pilote.</p>
      <p class="rvHint">Prenez votre temps : il n'y a pas de chrono. Faites les annonces et les actions dans l'ordre (Espace pour une annonce). Bonne action : coche verte. Mauvaise action : croix rouge. Le bouton « Terminer · voir la solution » affiche toute la procédure quand vous le décidez. ${VD.lvl=='deb'?'Niveau débutant : les commandes à actionner sont montrées.':'Niveau confirmé : de mémoire (bouton Aide si besoin).'}</p>
      <div class="rvB"><button class="pri" id="rvGo">▶ Faire la procédure</button><button id="rvMenu">Menu</button></div></div></div>`);
    document.body.appendChild(c); c.addEventListener('pointerdown',e=>e.stopPropagation());
    $('#rvMenu').onclick=()=>{ c.remove(); menu(true); };
    $('#rvGo').onclick=()=>{ c.remove(); audioInit(); VD.voice=!S.mute; VD.revStart(n,role); CK.setSeat(role=='PM'?'L':'R'); CK.setView('seat'); }; }
  window.revDone=function(R,info){ let c=$('#revDlg'); if(c) c.remove(); const L=VD.revList(), nx=R.n+1<L.length?R.n+1:null; info=info||{list:[]};
    const ok=!R.errs&&!info.stopped, mine=info.list.filter(x=>x.me), todo=mine.filter(x=>!x.done).length;
    const sol=info.list.map(x=>`<li class="${x.me?'me':''} ${x.done?'dn':'td'}"><b>${esc(ROLEFR[x.r]||x.r)}</b>${x.t?' « '+esc(x.t)+' »':''}${x.a.length?'<i> → '+esc(x.a.join(' · '))+'</i>':''}</li>`).join('');
    c=el(`<div id="revDlg"><div class="rvIn rvWide"><div class="rvTag">📘 Réviser les procédures</div><h3>${ok?'✓ Procédure parfaite':info.stopped?'Solution':'Procédure terminée'}</h3>
      <p class="rvRes"><b>${esc(R.k)}</b><br>${R.errs?`${R.errs} erreur${R.errs>1?'s':''} (croix rouges)`:'Aucune erreur'}${info.stopped&&todo?` · ${todo} étape${todo>1?'s':''} à vous non faite${todo>1?'s':''} (en orange)`:''}</p>
      <ol class="rvSol">${sol}</ol>
      <div class="rvB"><button id="rvAgain">↻ Recommencer</button>${nx!=null?`<button class="pri" id="rvNext">Suivante : ${esc(L[nx].k)} ▶</button>`:''}<button id="rvMenu">Menu</button></div></div></div>`);
    document.body.appendChild(c); c.addEventListener('pointerdown',e=>e.stopPropagation());
    $('#rvAgain').onclick=()=>revCard(R.n); if(nx!=null) $('#rvNext').onclick=()=>revCard(nx); $('#rvMenu').onclick=()=>{ c.remove(); menu(true); }; };
  function hush(){ try{ if(window._au) _au.pause(); speechSynthesis.cancel(); }catch(e){} VD.speakEnd=0; }
  function jumpTo(ph){ audioInit(); hush(); clearTimeout(VD.chT); VD.onePhase=false;
    if(window.NET&&NET.conn&&NET.conn.open){ if(NET.guest){ NET.send({t:'vdstart',ph}); toast('Étape demandée à l\'hôte : '+(ph+1)); return; } NET.send({t:'hush'}); VD.demo=false; }
    else if(HUD.mode=='demo'){ VD.demo=true; } else if(HUD.mode=='free'){ HUD.mode=VD.role=='PM'?'PM':'PF'; VD.demo=false; }
    VD.start(ph); if(window.W3D&&W3D.pncReset) W3D.pncReset(); toast('Étape '+(ph+1)+' : '+VDP[ph].n); }
  window.HUD={mode:'demo',menu,refreshMenu,build,jumpTo,hush,fltChanged:()=>{ fillFlt(); refreshMenu(); vdCard&&vdCard(); }};
  const enter0=VD.enter; VD.enter=function(i){ const s=VD.steps[i];
    if(s&&!VD.demo&&(VD.role=='PF'||VD.role=='PM')&&!(window.NET&&NET.conn&&NET.conn.open)&&s.acts&&s.acts.some(a=>/^thr=/.test(a.spec))&&s.r!=VD.role&&(s.r=='PF'||s.r=='PM')){ s.r=VD.role; s._mine=1; }
    return enter0.apply(VD,arguments); };

  // ----- carte du scénario : bandeau cabine + roulage -----
  const card0=vdCard;
  vdCard=function(){ card0(); const c=$('#vdCard'); if(!c||VD.scn!='bd'||c.style.display=='none') return;
    c.querySelectorAll('.lh span').forEach(s=>s.innerHTML=s.innerHTML.replace('Vol local Biarritz ·','').replace('Vol développé ·',''));
    const cab=c.querySelector('.bzT'); if(cab) cab.textContent=FLT.info().route+' · '+FLT.info().cs; const doc=c.querySelector('[data-bzdoc]'); if(doc) doc.remove();
    if(S.tx && !VD.min){ const kts=[5,10,15,20,25,30];
      c.insertAdjacentHTML('beforeend',`<div class="txBox"><b>🛞 ROULAGE</b> vers ${esc(S.tx.name)} · <span id="txGs">${Math.round(S.ac.gs||0)}</span> kt · vitesse visée :
        ${kts.map(k=>`<button class="ibtn ${S.taxiKt==k?'pri':''}" data-tkt="${k}">${k}</button>`).join('')}<button class="ibtn" data-tkt="ff">⏩ Arriver</button></div>`); }
    const ph=$('#hPh'); if(ph) ph.textContent=VD.on?'· '+(VD.ph+1)+'/'+VDP.length+' '+VDP[VD.ph].n:''; };
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-tkt]'); if(!b) return; const v=b.dataset.tkt;
    if(window.NET&&NET.guest){ NET.send({t:'tkt',v}); return; } if(v=='ff') taxiEnd(); else S.taxiKt=+v; VD.dirty=true; vdCard(); });
  setInterval(()=>{ const g=$('#txGs'); if(g) g.textContent=Math.round(S.ac.gs||0); if(S.tx&&!VD.on) taxiTick(.25*S.rate); },250);
  // fin de vol : proposer le menu
  const fin=VD.finish; VD.finish=function(){ fin(); if(!VD.on && VD.scn=='bd' && /terminé/.test(VD.doneMsg||'')) setTimeout(()=>menu(true),4000); };

  // ----- carte déplaçable par cliqué-glissé (bandeau du haut de la carte) -----
  (function(){ let d=null;
    function place(x,y){ const c=$('#vdCard'); if(!c) return; const w=c.offsetWidth, h=c.offsetHeight;
      x=clamp(x,0,innerWidth-Math.min(w,innerWidth)); y=clamp(y,44,Math.max(44,innerHeight-60));
      c.style.setProperty('left',x+'px','important'); c.style.setProperty('top',y+'px','important'); c.style.setProperty('bottom','auto','important'); }
    document.addEventListener('pointerdown',e=>{ const c=$('#vdCard'); if(!c||!c.contains(e.target)) return; if(e.target.closest('button,input,select,a')) return;
      if(!e.target.closest('.lh,.bzCab')) return; const r=c.getBoundingClientRect(); d={dx:e.clientX-r.left,dy:e.clientY-r.top,id:e.pointerId}; e.preventDefault(); e.stopPropagation(); },true);
    addEventListener('pointermove',e=>{ if(!d||e.pointerId!==d.id) return; if(e.pointerType=='mouse'&&e.buttons==0){ d=null; return; } place(e.clientX-d.dx,e.clientY-d.dy); e.stopPropagation(); },true);
    const up=()=>{ if(!d) return; d=null; const c=$('#vdCard'); try{ localStorage.setItem('cbjCardPos',JSON.stringify([parseFloat(c.style.left),parseFloat(c.style.top)])); }catch(e){} };
    addEventListener('pointerup',up,true); addEventListener('pointercancel',up,true);
    addEventListener('load',()=>{ try{ const p=JSON.parse(localStorage.getItem('cbjCardPos')||'null'); if(p) setTimeout(()=>place(p[0],p[1]),500); }catch(e){} });
    addEventListener('resize',()=>{ const c=$('#vdCard'); if(c&&c.style.top) place(parseFloat(c.style.left),parseFloat(c.style.top)); });
  })();

  // ----- montrer une commande dans le cockpit 3D -----
  focusCtl=function(id){ if(!window.CK) return;
    let el=id=='MCDU'?$('#mcduBox'):id=='thr'?$('.quad'):null;
    if(!el){ const all=$$(`[data-id="${id}"],[data-tg="${id}"]`); el=all.find(x=>x.closest('[data-p3d]')&&x.offsetWidth>0)||all.find(x=>x.closest('[data-p3d]'))||all[0]; }
    if(!el){ const g=$(`[data-g="${id}"]`); el=g; } if(!el) return;
    const r=el.getBoundingClientRect(), W=innerWidth, H=innerHeight;
    const vis=r.width>14 && r.left>W*.12 && r.right<W*.88 && r.top>H*.1 && r.bottom<H*.72;
    if(!vis) CK.aimEl(el, id=='MCDU'?44:34); };

  // ----- voix : enregistrements (si présents), sinon synthèse du navigateur -----
  const VOX=window.VOX||{}; const norm=t=>String(t).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Z0-9]+/g,' ').trim();
  const speak0=speak, dur0=speakDur;
  function clip(txt,who){ return VOX[who+'|'+norm(txt)]||VOX['*|'+norm(txt)]; }
  // les enregistrements sont préchargés quelques étapes à l'avance, et la fin de l'annonce est
  // calée sur la lecture réelle (début effectif du son), pour que les actions suivent la voix.
  const AUD=new Map(); function aud(src){ let a=AUD.get(src); if(!a){ a=new Audio(); a.preload='auto'; a.src=src; try{ a.load(); }catch(e){} AUD.set(src,a); if(AUD.size>40){ const k=AUD.keys().next().value; AUD.delete(k); } } return a; }
  setInterval(()=>{ if(!VD.on||!VD.voice) return; for(let k=VD.i;k<Math.min(VD.steps.length,VD.i+5);k++){ const s=VD.steps[k]; if(s&&s.s){ const c=clip(sayText(s),s.r); if(c) aud(c[0]); } } },400);
  speakDur=function(t){ const c=clip(t,VD.cur()&&VD.cur().r); return c&&VD.voice ? c[1]*1000+1500 : dur0(t); };
  const FEM=/Denise|Eloise|Vivienne|Brigitte|Celeste|Coralie|Jacqueline|Josephine|Yvette|Am[ée]lie|Audrey|Marie|Aur[ée]lie|Julie|Hortense|Sylvie|Caroline|Ariane|Virginie|Charlotte|Female|Femme/i,
        MAL=/Henri|R[ée]my|Alain|Claude|Jerome|J[ée]r[ôo]me|Maurice|Thomas|Yves|Paul|Antoine|Jean|Daniel|Nicolas|Fabrice|Guillaume|Louis|Male|Homme/i;
  window.frSysVoice=function(who){ let V=[]; try{ V=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang)&&/Natural|Online|Neural|Premium|Enhanced|Am[ée]lior/i.test(v.name)); }catch(e){}
    if(!V.length) return null; V.sort((a,b)=>(/fr[-_]FR/i.test(b.lang)?1:0)-(/fr[-_]FR/i.test(a.lang)?1:0)); const male=/^(PM|MECA|AGENT|SOL|ATC)$/.test(who);
    return V.find(v=>(male?MAL:FEM).test(v.name))||V[0]; };
  speak=function(txt,who){ const c=VD.voice&&clip(txt,who);
    { const k=who+'|'+txt, now=performance.now(); if(window._sayK===k&&now-window._sayT<2500) return; window._sayK=k; window._sayT=now; }
    // français : si l'ordinateur possède une voix française naturelle (Edge : Denise/Henri « Online (Natural) », Mac : voix « Premium/Améliorée »),
    // on l'utilise à la place de la voix enregistrée, nettement meilleure
    const sv=VD.voice&&window.speechSynthesis&&!/^(ATC|ATIS|AVION)$/.test(who)&&(isFr(txt)||/^(PNC|MECA|AGENT)$/.test(who))?frSysVoice(who):null;
    if(sv){ if(window.NET&&NET.host&&NET.conn) NET.send({t:'speak',txt,who}); try{ if(window._au) _au.pause(); speechSynthesis.cancel();
        const u=new SpeechSynthesisUtterance(txt.replace(/\s*\([^)]*\)/g,'').replace(/\bON\b(?=\s*(?:$|[,.;:!?)]))/g,'aune').replace(/\.\.\./g,', ').toLowerCase().replace(/(^|[.!?]\s+)([a-zàâéèêîôûç])/g,(m,a,b)=>a+b.toUpperCase()));
        u.voice=sv; u.lang=sv.lang; u.rate=1.0; const d=dur0(txt); VD.speakEnd=performance.now()+d+1200; window.VOXBUSY=performance.now()+d+600;
        u.onend=()=>{ VD.speakEnd=Math.min(VD.speakEnd,performance.now()+150); window.VOXBUSY=performance.now()+300; }; speechSynthesis.speak(u); return; }catch(e){} }
    if(!c) return speak0(txt,who);
    if(window.NET&&NET.host&&NET.conn) NET.send({t:'speak',txt,who});
    // session à deux : le micro est coupé pendant la réplique, sinon le binôme l'entend une 2e fois (écho de ses haut-parleurs)
    window.VOXBUSY=performance.now()+c[1]*1000+600;
    try{ if(window._au&&window._au!==aud(c[0])) _au.pause(); const au=aud(c[0]); window._au=au; au.currentTime=0;
      VD.speakEnd=performance.now()+c[1]*1000+1500;
      au.onplaying=()=>{ VD.speakEnd=performance.now()+Math.max(0,c[1]-au.currentTime)*1000+120; };
      au.onended=()=>{ VD.speakEnd=Math.min(VD.speakEnd,performance.now()); };
      au.play().catch(()=>{ VD.speakEnd=performance.now()+dur0(txt); speak0(txt,who); }); }catch(e){ speak0(txt,who); } };

  // ----- réseau : curseur du collègue, crans, roulage -----
  if(window.NET){ const od=NET.onData; NET.onData=function(m){
      if(m&&m.t=='cur'){ if(window.CK) CK.remote={p:m.p,t:performance.now(),who:m.who||(NET.peerRole||'Collègue'),touch:m.touch}; return; }
      if(m&&m.t=='hush'){ hush(); return; }
      if(m&&m.t=='vdstart'&&NET.host){ jumpTo(m.ph); return; }
      if(m&&m.t=='snap'&&NET.guest){ const ph0=VD.ph, on0=VD.on; const r=od.call(NET,m);
        try{ const a=S.ac, want=FLT.k=='bb'?'LFBZ':dist(a,BD.arp)<dist(a,BZ.arp)?'LFBD':'LFBZ'; if((want=='LFBD')!=(RWY.thr.x==BD.thr.x)) setAirport(want);
          const ra=S.fms&&S.fms.ra; const sig=ra&&ra.legs?ra.co+'|'+ra.legs.length+'|'+(ra.star||''):''; if(sig!==NET._rsig){ NET._rsig=sig; ROUTE=ra&&ra.legs?legGeo(ra.legs):[]; }
          if(VD.ph!==ph0||(VD.on&&!on0)){ hush(); if(window.W3D&&W3D.pncReset) W3D.pncReset(); if(window.W3D&&W3D.snapPax) W3D.snapPax(); } }catch(e){}
        return r; }
      if(m&&m.t=='vd'&&m.k=='boardOk'&&NET.host){ S.boardOk=true; return; }
      if(m&&m.t=='det'&&NET.host){ CK.setThrDetent(m.n); return; }
      if(m&&m.t=='role'&&NET.host&&m.r==VD.role){ NET.peerRole=m.r; roleConflict(m.r); NET.send({t:'roleConflict',r:m.r}); return; }
      if(m&&m.t=='hello'&&NET.guest&&m.role==VD.role){ NET.peerRole=m.role; roleConflict(m.role); return; }
      if(m&&m.t=='roleConflict'){ roleConflict(m.r); return; }
      if(m&&m.t=='roleSet'){ applyRoles(m.you,m.me,false); return; }
      if(m&&m.t=='tkt'&&NET.host){ if(m.v=='ff') taxiEnd(); else S.taxiKt=+m.v; VD.dirty=true; return; }
      return od.call(NET,m); };
    const rb=NET.renderBar; if(rb) NET.renderBar=function(){ rb.apply(NET,arguments); refreshMenu(); };
  }

  // ----- même fonction choisie des deux côtés : on confirme qui joue quoi -----
  function roleConflict(r){ let m=$('#roleDlg'); if(m) m.remove();
    m=el(`<div id="roleDlg"><div class="rdIn"><h3>⚠ Votre collègue a choisi la même fonction (${r})</h3><p>Confirmez qui joue quel rôle. Le premier qui répond décide pour les deux.</p>
      <div class="rdB"><button data-me="PM"><b>Je suis PM</b><span>place gauche (CDB) · mon binôme est PF</span></button><button data-me="PF"><b>Je suis PF</b><span>place droite · mon binôme est PM</span></button></div></div></div>`);
    document.body.appendChild(m); m.addEventListener('pointerdown',e=>e.stopPropagation());
    m.querySelectorAll('[data-me]').forEach(b=>b.onclick=()=>{ const me=b.dataset.me, you=me=='PF'?'PM':'PF'; applyRoles(me,you,true); NET.send({t:'roleSet',you,me}); });
    try{ sound&&sound('mc'); }catch(e){} }
  function applyRoles(me,other,mine){ VD.role=me; NET.peerRole=other; const d=$('#roleDlg'); if(d) d.remove();
    if(NET.host&&VD.on) VD.seatsUpdate(); if(NET.renderBar) NET.renderBar(); renderNet(); refreshMenu();
    toast(mine?'Vous êtes '+me+', votre binôme est '+other:'Votre binôme a confirmé : vous êtes '+me+' ('+(me=='PM'?'place gauche':'place droite')+')');
    try{ localStorage.setItem('cbjVD',JSON.stringify({role:VD.role,lvl:VD.lvl,voice:VD.voice,assist:VD.assist})); }catch(e){} }
  // le candidat est toujours à sa place : PM à gauche, PF à droite
  setInterval(()=>{ if(!window.CK||!CK.cam) return; const want=VD.role=='PM'?'L':VD.role=='PF'?'R':null; if(want&&CK.cam.seat!==want) CK.setSeat(want); },400);

  // ----- icône et titre -----
  try{ document.title='MChaCha · Vol Biarritz → Bordeaux'; let l=document.querySelector('link[rel=icon]'); if(!l){ l=document.createElement('link'); l.rel='icon'; document.head.appendChild(l); } l.href=LOGO; const a=document.createElement('link'); a.rel='apple-touch-icon'; a.href=LOGO; document.head.appendChild(a); }catch(e){}

  // ----- démarrage -----
  addEventListener('load',()=>{
    try{ CK.init(); }catch(e){ console.error(e); }
    try{ setScn('bd',{force:true}); }catch(e){ console.error(e); }
    try{ setMode(false); }catch(e){}
    build(); fillFlt(); menu(true);
    document.addEventListener('keydown',e=>{ if(e.target.closest&&e.target.closest('input,select,textarea')) return; if(e.key==' '&&VD.on){ e.preventDefault(); vdCmd('said'); } },true);
  });
})();
// ===================== Instruments de secours (horizon, anémomètre, altimètre) =====================
(function(){
  const NS='http://www.w3.org/2000/svg';
  function att(){ let lad=''; for(let p=-30;p<=30;p+=5){ if(!p) continue; const w=p%10?14:28, y=-p*3; lad+=`<line x1="${-w}" y1="${y}" x2="${w}" y2="${y}" stroke="#fff" stroke-width="1.6"/>`+(p%10?'':`<text x="${w+5}" y="${y+4}" fill="#fff" font-size="11">${Math.abs(p)}</text><text x="${-w-5}" y="${y+4}" fill="#fff" font-size="11" text-anchor="end">${Math.abs(p)}</text>`); }
    let bk=''; for(const a of [-60,-45,-30,-20,-10,10,20,30,45,60]){ const r=a*Math.PI/180, l=Math.abs(a)%30==0?12:7; bk+=`<line x1="${Math.sin(r)*88}" y1="${-Math.cos(r)*88}" x2="${Math.sin(r)*(88-l)}" y2="${-Math.cos(r)*(88-l)}" stroke="#fff" stroke-width="2"/>`; }
    return `<svg viewBox="-110 -110 220 220"><defs><clipPath id="sbC1"><circle r="92"/></clipPath></defs><circle r="108" fill="#15171a"/><circle r="96" fill="#000"/>
      <g clip-path="url(#sbC1)"><g id="sbAtt"><rect x="-300" y="-400" width="600" height="400" fill="#2a7fd4"/><rect x="-300" y="0" width="600" height="400" fill="#8a5a2b"/><line x1="-300" y1="0" x2="300" y2="0" stroke="#fff" stroke-width="2.2"/>${lad}</g>
      <g id="sbBank">${bk}<path d="M0,-88 l-7,-12 h14z" fill="#fff"/></g></g>
      <path d="M0,-76 l-8,13 h16z" fill="#ffd21a"/><path d="M-62,0 h30 v8 M62,0 h-30 v8" stroke="#ffd21a" stroke-width="5" fill="none" stroke-linejoin="round"/><circle r="4" fill="#ffd21a"/>
      <text y="84" fill="#9aa3ad" font-size="10" text-anchor="middle">ATT</text></svg>`; }
    function asiAng(v){ v=Math.max(40,Math.min(400,v)); return -160+(v<=250?(v-40)/210*220:220+(v-250)/150*100); }
  function asi(){ const P=(v,r)=>{ const a=asiAng(v)*Math.PI/180; return [Math.sin(a)*r,-Math.cos(a)*r]; }; let t='';
    // graduations : 5 kt jusqu'à 200, 10 kt au-delà (comme un anémomètre de secours d'avion de ligne)
    for(let v=40;v<=400;v+=(v<200?5:10)){ const maj=v<=200?v%10==0:v%50==0, mid=v>200&&v%10==0&&!maj, l=maj?14:mid?9:6, [x1,y1]=P(v,93), [x2,y2]=P(v,93-l);
      t+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#f4f4f0" stroke-width="${maj?2.4:1.2}" stroke-linecap="butt"/>`; }
    for(const v of [40,60,80,100,120,140,160,200,250,300,350,400]){ const [x,y]=P(v,v<=200?67:69); t+=`<text x="${x.toFixed(1)}" y="${(y+6).toFixed(1)}" fill="#f4f4f0" font-size="${v<100?15:14}" font-family="Barlow Condensed,Arial Narrow,Arial,sans-serif" font-weight="700" text-anchor="middle">${v}</text>`; }
    // pointeur VMO rayé rouge et blanc (340 kt), fixe
    const vm=asiAng(340); let bp=''; for(let k=0;k<4;k++) bp+=`<rect x="-2.8" y="${-94+k*4.6}" width="5.6" height="4.6" fill="${k%2?'#fff':'#d4141c'}"/>`;
    const scr=[45,135,225,315].map(a=>{ const r=a*Math.PI/180; return `<g transform="translate(${(Math.sin(r)*103).toFixed(1)} ${(-Math.cos(r)*103).toFixed(1)}) rotate(${a+20})"><circle r="3.6" fill="url(#asScr)" stroke="#0a0a0a" stroke-width=".6"/><line x1="-2.6" x2="2.6" stroke="#1a1a1a" stroke-width="1"/></g>`; }).join('');
    return `<svg viewBox="-110 -110 220 220"><defs>
      <radialGradient id="asBez" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#3a3e43"/><stop offset=".7" stop-color="#202327"/><stop offset="1" stop-color="#0c0d0f"/></radialGradient>
      <radialGradient id="asFace" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#16181b"/><stop offset="1" stop-color="#050506"/></radialGradient>
      <radialGradient id="asHub" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#6b7178"/><stop offset="1" stop-color="#15171a"/></radialGradient>
      <radialGradient id="asScr" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#9aa0a6"/><stop offset="1" stop-color="#3a3e43"/></radialGradient>
      <linearGradient id="asGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="asSh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="1.6" dy="2.2" stdDeviation="1.4" flood-color="#000" flood-opacity=".8"/></filter></defs>
      <circle r="109" fill="url(#asBez)"/><circle r="97.5" fill="#000" stroke="#4a4f55" stroke-width="1"/><circle r="96" fill="url(#asFace)"/>${scr}
      ${t}<g transform="rotate(${vm.toFixed(1)})">${bp}</g>
      <text y="-34" fill="#f4f4f0" font-size="11" font-family="Barlow Condensed,Arial Narrow,Arial,sans-serif" font-weight="700" letter-spacing="1.5" text-anchor="middle">AIRSPEED</text>
      <text y="40" fill="#f4f4f0" font-size="11" font-family="Barlow Condensed,Arial Narrow,Arial,sans-serif" font-weight="700" letter-spacing="1.5" text-anchor="middle">KNOTS</text>
      <g id="sbIas"><g filter="url(#asSh)"><path d="M-2.6,0 L-1.4,-80 L0,-90 L1.4,-80 L2.6,0 L3.2,22 L-3.2,22 Z" fill="#f6f6f2"/><rect x="-5" y="14" width="10" height="14" rx="2" fill="#1b1d20"/></g>
        <circle r="8.5" fill="url(#asHub)" stroke="#000" stroke-width="1"/><circle r="2.2" fill="#0a0a0a"/></g>
      <ellipse cx="-14" cy="-46" rx="74" ry="44" fill="url(#asGl)" transform="rotate(-18)"/></svg>`; }
  // altimètre de secours, avec en bas l'anémomètre à bandeau (actif à partir de 60 kt), comme sur le simulateur réel
  function alt(){ let t=''; for(let i=0;i<50;i++){ const a=i*7.2*Math.PI/180, big=i%5==0; t+=`<line x1="${(Math.sin(a)*92).toFixed(1)}" y1="${(-Math.cos(a)*92).toFixed(1)}" x2="${(Math.sin(a)*(92-(big?13:7))).toFixed(1)}" y2="${(-Math.cos(a)*(92-(big?13:7))).toFixed(1)}" stroke="#f4f4f0" stroke-width="${big?2.4:1.2}"/>`; }
    for(let i=0;i<10;i++){ const a=i*36*Math.PI/180; t+=`<text x="${(Math.sin(a)*70).toFixed(1)}" y="${(-Math.cos(a)*70+6).toFixed(1)}" fill="#f4f4f0" font-size="17" font-weight="700" text-anchor="middle">${i}</text>`; }
    const K=1.5; let tp=''; for(let v=60;v<=400;v+=5){ const x=v*K, maj=v%30==0, mid=v%10==0; tp+=`<line x1="${x}" y1="0" x2="${x}" y2="${maj?9:mid?6:4}" stroke="#f4f4f0" stroke-width="${maj?1.6:1}"/>`+(maj?`<text x="${x}" y="20" fill="#f4f4f0" font-size="11" font-weight="700" text-anchor="middle">${v}</text>`:''); }
    return `<svg viewBox="-110 -110 220 220"><defs><clipPath id="sbTapeC"><rect x="-44" y="50" width="88" height="25" rx="2"/></clipPath>
      <radialGradient id="alBez" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#3a3e43"/><stop offset="1" stop-color="#0c0d0f"/></radialGradient></defs>
      <circle r="109" fill="url(#alBez)"/><circle r="98" fill="#060708" stroke="#4a4f55"/>${t}
      <text y="-48" fill="#f4f4f0" font-size="10" font-weight="700" text-anchor="middle" letter-spacing="1">ALT</text>
      <rect x="-30" y="-40" width="60" height="22" rx="2" fill="#000" stroke="#8a9096"/><text id="sbAltD" y="-23" fill="#f4f4f0" font-size="16" font-family="B612 Mono,monospace" text-anchor="middle">00000</text>
      <text id="sbBaro" x="-56" y="30" fill="#f4f4f0" font-size="11" font-family="B612 Mono,monospace" text-anchor="middle">1013</text>
      <text id="sbBaroIn" x="56" y="30" fill="#f4f4f0" font-size="11" font-family="B612 Mono,monospace" text-anchor="middle">2992</text>
      <rect x="-45" y="49" width="90" height="27" rx="3" fill="#000" stroke="#8a9096"/>
      <g clip-path="url(#sbTapeC)"><g id="sbIas" transform="translate(${-60*K} 51)">${tp}</g><rect id="sbIasOff" x="-44" y="50" width="88" height="25" fill="#000" opacity=".55"/></g>
      <path d="M0,50 l-5,-7 h10 z" fill="#f4f4f0"/><line x1="0" y1="50" x2="0" y2="64" stroke="#ffd21a" stroke-width="2"/>
      <text y="88" fill="#f4f4f0" font-size="9" font-weight="700" text-anchor="middle" letter-spacing="1">IAS</text>
      <g id="sbAlt"><path d="M-3.5,10 L0,-88 L3.5,10 Z" fill="#f6f6f2"/><circle r="8" fill="#2b2f34" stroke="#000"/></g>
      <circle cx="78" cy="78" r="9" fill="#1a1c1f" stroke="#555"/></svg>`; }
  // compas de secours (bandeau de cap)
  function cmp(){ let t=''; for(let h=0;h<720;h+=5){ const x=h*2, v=h%360; t+=`<line x1="${x}" y1="0" x2="${x}" y2="${v%30==0?9:5}" stroke="#111" stroke-width="1.2"/>`+(v%30==0?`<text x="${x}" y="22" fill="#111" font-size="12" font-weight="700" text-anchor="middle">${{0:'N',90:'E',180:'S',270:'W'}[v]||v/10}</text>`:''); }
    return `<svg viewBox="-60 -2 120 30"><defs><clipPath id="sbCmpC"><rect x="-56" y="0" width="112" height="26"/></clipPath></defs><rect x="-58" y="-1" width="116" height="28" rx="3" fill="#e9e9e4" stroke="#333"/>
      <g clip-path="url(#sbCmpC)"><g id="sbCmp">${t}</g></g><path d="M0,26 l-4,-6 h8 z" fill="#111"/><line x1="0" y1="0" x2="0" y2="12" stroke="#d4141c" stroke-width="1.4"/></svg>`; }
  function build(){ const c=document.querySelector('.mp3d .sbiC')||document.querySelector('.sbiC'); if(!c) return false;
    c.innerHTML=`<div class="sbx">${att()}</div><div class="sbx">${alt()}</div><div class="sbc">${cmp()}</div><div class="sbl">STANDBY</div>`; c.classList.add('sb2'); return true; }
  let ok=build(); const q=s=>{ const c=document.querySelector('.mp3d .sbiC')||document.querySelector('.sbiC'); return c&&c.querySelector('#'+s); };
  setInterval(()=>{ if(!ok){ ok=build(); if(!ok) return; } if(typeof S=='undefined'||!S.ac) return; const a=S.ac, pw=true;
    const A=q('sbAtt'), B=q('sbBank'), I=q('sbIas'), L=q('sbAlt');
    if(A){ A.setAttribute('transform',`rotate(${-(a.bank||0)}) translate(0 ${(a.pitch||0)*3})`); B.setAttribute('transform',`rotate(${-(a.bank||0)})`); }
    // bandeau anémométrique : bloqué en butée à 60 kt en dessous (actif à partir de 60 kt)
    if(I){ const v=Math.max(60,Math.min(400,a.ias||0)); I.setAttribute('transform',`translate(${(-v*1.5).toFixed(1)} 51)`); const o=q('sbIasOff'); if(o) o.setAttribute('opacity',(a.ias||0)<60?'.45':'0'); }
    const C=q('sbCmp'); if(C){ const hd=((a.hdg||0)%360+360)%360; C.setAttribute('transform',`translate(${(-(hd+360)*2).toFixed(1)} 0)`); }
    const baro=S.dcp&&!S.dcp.std?(S.dcp.qnh||1013):1013, h=a.alt||0;
    if(L) L.setAttribute('transform',`rotate(${(h%1000)/1000*360})`);
    const d=q('sbAltD'); if(d) d.textContent=String(Math.max(0,Math.round(h/20)*20)).padStart(5,'0'); const br=q('sbBaro'); if(br) br.textContent=String(baro); const bi=q('sbBaroIn'); if(bi) bi.textContent=String(Math.round(baro*2.95300)).padStart(4,'0');
  },100);
})();
// ===================== Dialogue de l'hôtesse au seuil du poste =====================
(function(){
  let hideUntil=0;
  function dlg(show){ let d=document.getElementById('pncDlg');
    if(!show){ if(d) d.remove(); return; }
    if(d) return; const img=window.PNC2D&&PNC2D.sc_ask||'';
    d=document.createElement('div'); d.id='pncDlg'; d.innerHTML=`<div class="pdIn">${img?`<img src="${img}" alt="">`:''}<div class="pdT"><b>Hôtesse :</b> « Commandant, les vérifications de la cabine sont terminées. M'autorisez-vous à commencer l'embarquement ? »</div>
      <div class="pdB"><button class="pri" data-pd="ok">Autoriser l'embarquement</button><button data-pd="wait">Attendre</button></div><div class="pdS" id="pdS"></div></div>`;
    document.body.appendChild(d); d.addEventListener('pointerdown',e=>e.stopPropagation());
    d.addEventListener('click',e=>{ const b=e.target.closest('[data-pd]'); if(!b) return;
      if(b.dataset.pd=='wait'){ hideUntil=performance.now()+25000; dlg(false); toast('L\'hôtesse attend votre accord (elle redemandera)'); return; }
      const s=VD.cur(), k=s&&s.acts?s.acts.findIndex(a=>a.spec=='boardOk'):-1;
      if(k>=0) vdCmd('act'+k); else if(window.NET&&NET.guest) NET.send({t:'vd',k:'boardOk'}); else S.boardOk=true;
      dlg(false); }); }
  setInterval(()=>{ if(typeof S=='undefined') return; const ph=VD.on&&VDP[VD.ph]?VDP[VD.ph].id:'';
    const want=/_board$/.test(ph)&&S.pncAsk&&!S.boardOk&&performance.now()>hideUntil;
    dlg(want); const st=document.getElementById('pdS'); if(st) st.textContent=S.c.seatBelt!=='OFF'?'En attente de SEAT BELT OFF':''; },400);
})();
// ===================== Vignettes d'ambiance (non bloquantes) =====================
(function(){
  const seen={}; let tH=null;
  function show(key,txt){ const D=window.PNC2D; if(!D||!D['sc_'+key]||seen[key]) return; seen[key]=1;
    let c=document.getElementById('vigCard'); if(!c){ c=document.createElement('div'); c.id='vigCard'; document.body.appendChild(c); c.addEventListener('click',()=>{ c.classList.remove('on'); }); }
    c.innerHTML=`<img src="${D['sc_'+key]}" alt=""><div>${txt}</div>`; c.classList.add('on'); clearTimeout(tH); tH=setTimeout(()=>c.classList.remove('on'),6500); }
  let lastPh='';
  setInterval(()=>{ if(typeof S=='undefined'||!VD.on) return; const ph=VDP[VD.ph]?VDP[VD.ph].id:'';
    if(ph!==lastPh){ if(/^bd_(cold|meet)$/.test(ph)) for(const k in seen) delete seen[k]; lastPh=ph; if(ph=='bd_crz') show('cote','Croisière au FL 140 le long de la côte landaise'); }
    if(document.getElementById('pncDlg')) return;
    if(/_(arr|prep)$/.test(ph)&&S.pncTour&&S.pncAboard!==false) show('insp','L\'hôtesse fait sa ronde de sécurité en cabine');
    if(S.pncAtDoor&&S.boarding==1) show('acc','Embarquement : l\'hôtesse accueille les passagers');
    if(/_board$/.test(ph)&&S.pax>=44&&!S.boarding&&!S.pncReady) show('ctl','Contrôle de la cabine après l\'embarquement');
    if(/_board$/.test(ph)&&S.pncReady) show('rdy','« Commandant, 44 passagers à bord, cabine prête »');
  },700);
})();
// ===================== Niveau confirmé : pas de voix pour les pilotes, carte réduite, étape suivante =====================
(function(){
  const sp0=speak; speak=function(txt,who){ if(VD.lvl=='conf'&&!VD.demo&&(who=='PF'||who=='PM')){ VD.speakEnd=performance.now()+500; return; } return sp0(txt,who); };
  const sd0=speakDur; speakDur=function(t){ const s=VD.cur(); if(VD.lvl=='conf'&&!VD.demo&&s&&(s.r=='PF'||s.r=='PM')) return 500; return sd0(t); };
  const vc0=vdCmd; vdCmd=function(k){
    if(k=='skip'){ if(window.NET&&NET.guest){ NET.send({t:'vd',k:'skip'}); return; } const s=VD.cur(); if(!s||!VD.on) return;
      if(s.w&&!s.w()){ if(s.ff) s.ff(); }
      if(VD.env&&!VD.env.done){ VD.env.t=VD.env.d; }
      s.acts&&s.acts.forEach((a,i)=>{ if(!VD.latch[i]){ try{ if(!a.check()) a.doit(); }catch(e){} VD.latch[i]=true; } });
      if(s.clItem){ try{ const [id,k2]=s.clItem; if(!S.ecl.list||S.ecl.list.id!=id) eclOpen(id); S.ecl.st[k2]='ok'; }catch(e){} }
      VD.saidF=true; VD.next(); VD.dirty=true; vdCard(); return; }
    if(k=='help'){ VD.hiShow=!VD.hiShow; if(VD.hiShow) VD.hints++; VD.dirty=true; vdCard(); return; }
    return vc0(k); };
  function nextLbl(){ const n=VD.steps[VD.i+1]; if(!n) return 'fin de l\'étape'; const t=n.s?sayText(n):''; return (ROLEFR[n.r]||n.r||'')+(t?' « '+String(t).slice(0,42)+(String(t).length>42?'…':'')+' »':(n.acts&&n.acts[0]?' : '+n.acts[0].txt:(n.wt?' : '+n.wt:''))); }
  const card1=vdCard; vdCard=function(){ card1(); const c=$('#vdCard'); if(!c||c.style.display=='none'||!VD.on) return;
    const s=VD.cur(), mine=s&&seatOf(s.r)=='me';
    const skip=`<button class="ibtn" data-vd="skip" title="Si le déclencheur ne passe pas tout seul">⏭ Étape suivante : ${esc(nextLbl())}</button>`;
    if(VD.lvl=='conf'&&!VD.demo&&!VD.hiShow){ const P=VDP[VD.ph]; c.classList.add('cmp');
      c.innerHTML=`<div class="lh"><span>▶ ${esc(P.n)}</span><span class="lhr">confirmé · vous êtes <b>${VD.role}</b> · ${VD.i+1}/${VD.steps.length}</span></div>
        <div class="vbtns cmpB">${mine&&s.s&&!VD.saidF?'<button class="ibtn pri" data-vd="said">J\'ai annoncé ✓ <kbd>Espace</kbd></button>':''}
        ${mine?'<span class="cmpT">À vous</span>':'<span class="cmpT">'+(VD.waiting?'⏳ '+esc(s.wt||''):(ROLEFR[s&&s.r]||''))+'</span>'}
        <button class="ibtn" data-vd="help">? Aide</button>${skip}<button class="ibtn" data-vd="pause">${S.paused?'▶':'❚❚'}</button></div>`; return; }
    c.classList.remove('cmp'); const v=c.querySelector('.vside')||c.querySelector('.vbtns'); if(v&&!c.querySelector('[data-vd="skip"]')) v.insertAdjacentHTML('beforeend',skip);
    if(VD.lvl=='conf'&&VD.hiShow&&!c.querySelector('[data-vd="help"]')&&v) v.insertAdjacentHTML('beforeend','<button class="ibtn" data-vd="help">Masquer l\'aide</button>'); };
  if(window.NET){ const od=NET.onData; NET.onData=function(m){ if(m&&m.t=='vd'&&(m.k=='skip'||m.k=='help')&&NET.host){ vdCmd(m.k); return; } return od.apply(NET,arguments); }; }
})();
