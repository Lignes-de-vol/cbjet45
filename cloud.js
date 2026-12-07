// ===== Comptes personnels et sauvegarde de la progression (Firebase, facultatif) =====
(function(){
  const CFG=window.CBJ_FIREBASE; let user=null, db=null, tPush=null;
  const acct=()=>{ const A=$('#acct'), W=$('#welAcct'); if(!CFG){ if(A)A.innerHTML=''; return; }
    const html = user ? `<div class="who2">Connecté : <b>${esc(user.displayName||user.email||'')}</b><br>Progression sauvegardée en ligne.</div><button class="nv" id="aOut"><i style="background:#29405f">⎋</i><span>Se déconnecter</span></button>`
                      : `<button class="nv" id="aIn"><i style="background:#2f6fdb">👤</i><span>Se connecter</span></button><div class="who2">Pour retrouver sa progression sur tous ses appareils.</div>`;
    A.innerHTML=html; $('#aIn')&&($('#aIn').onclick=()=>login(true)); $('#aOut')&&($('#aOut').onclick=()=>firebase.auth().signOut());
    if(W) W.innerHTML = user?'' : `<p style="margin:10px 0 0"><button class="ibtn" id="wLogin">Se connecter pour sauvegarder sa progression</button></p>`; $('#wLogin')&&($('#wLogin').onclick=()=>{ welcome(false); login(true); }); };
  if(!CFG){ acct(); return; }
  // fenêtre de connexion
  const box=document.createElement('div'); box.className='lgn'; box.innerHTML=`<div class="wc"><div class="eyebrow">Compte personnel</div><h1 style="font-size:26px">Se connecter</h1>
    <button class="ibtn pri" id="lgG" style="width:100%;margin:8px 0">Continuer avec Google</button>
    <p class="note" style="text-align:center;margin:6px 0">ou avec une adresse e-mail</p>
    <input id="lgE" type="email" placeholder="adresse e-mail" autocomplete="email"><input id="lgP" type="password" placeholder="mot de passe (6 caractères mini)" autocomplete="current-password">
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="ibtn pri" id="lgIn">Se connecter</button><button class="ibtn" id="lgUp">Créer un compte</button><button class="ibtn" id="lgRs">Mot de passe oublié</button><button class="ibtn" id="lgX">Fermer</button></div><p id="lgMsg" class="note"></p></div>`;
  document.body.appendChild(box);
  function login(v){ box.style.display=v?'grid':'none'; }
  window.cloudLogin=login;
  const msg=t=>$('#lgMsg').textContent=t;
  const err=e=>msg(({'auth/invalid-credential':'Adresse ou mot de passe incorrect.','auth/wrong-password':'Mot de passe incorrect.','auth/user-not-found':'Aucun compte avec cette adresse.','auth/email-already-in-use':'Un compte existe déjà avec cette adresse.','auth/weak-password':'Mot de passe trop court (6 caractères minimum).','auth/invalid-email':'Adresse e-mail invalide.','auth/popup-closed-by-user':'Fenêtre Google fermée.'})[e.code]||('Erreur : '+e.message));
  const load=s=>new Promise((ok,ko)=>{ const el=document.createElement('script'); el.src=s; el.onload=ok; el.onerror=ko; document.head.appendChild(el); });
  const V='10.12.2', base=`https://www.gstatic.com/firebasejs/${V}/`;
  function merge(r){ if(!r) return; Object.assign(PROG.les, r.les||{}); PROG.games=PROG.games||{}; for(const [k,v] of Object.entries(r.games||{})) PROG.games[k]=Math.max(PROG.games[k]||0,v); lesDone=PROG.les; }
  window.cloudPush=()=>{ if(!user||!db) return; clearTimeout(tPush); tPush=setTimeout(()=>{ db.collection('users').doc(user.uid).set({prog:PROG,name:user.displayName||'',email:user.email||'',updated:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).catch(e=>toast('Sauvegarde en ligne impossible : '+e.code)); },1200); };
  load(base+'firebase-app-compat.js').then(()=>load(base+'firebase-auth-compat.js')).then(()=>load(base+'firebase-firestore-compat.js')).then(()=>{
    firebase.initializeApp(CFG); db=firebase.firestore();
    const A=firebase.auth();
    $('#lgG').onclick=()=>A.signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(()=>login(false)).catch(err);
    $('#lgIn').onclick=()=>A.signInWithEmailAndPassword($('#lgE').value.trim(),$('#lgP').value).then(()=>login(false)).catch(err);
    $('#lgUp').onclick=()=>A.createUserWithEmailAndPassword($('#lgE').value.trim(),$('#lgP').value).then(()=>login(false)).catch(err);
    $('#lgRs').onclick=()=>A.sendPasswordResetEmail($('#lgE').value.trim()).then(()=>msg('E-mail de réinitialisation envoyé.')).catch(err);
    $('#lgX').onclick=()=>login(false);
    A.onAuthStateChanged(async u=>{ user=u;
      if(u){ try{ const s=await db.collection('users').doc(u.uid).get(); if(s.exists) merge(s.data().prog); try{localStorage.setItem('cbjProg',JSON.stringify(PROG));}catch(e){} window.cloudPush(); toast('Bonjour '+(u.displayName||u.email)+' : progression synchronisée'); }catch(e){ toast('Lecture de la progression impossible : '+e.code); } }
      acct(); renderSide(); if(curView=='lessons') renderLessons(); if(curView=='crew'&&!GM) renderCrew(); });
  }).catch(()=>{ $('#acct').innerHTML='<div class="who2">Connexion indisponible (hors ligne).</div>'; });
  acct();
})();
