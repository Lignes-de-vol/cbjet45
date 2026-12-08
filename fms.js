// ===== Check-list électronique (le FMC est dans fmc.js) =====
// ===== ECL =====
function eclKey(k){
  audioInit(); const c=S.ecl; if(!P.dc) return;
  if(c.mode=='off'){ if(k=='CL'){ c.mode='menu'; } return; }
  if(c.mode=='menu'){
    if(k=='UP') c.sel=Math.max(0,c.sel-1); if(k=='DN') c.sel=Math.min(CL.length-1,c.sel+1);
    if(k=='ESC'||k=='CL') c.mode= k=='ESC'?'off':'menu';
    if(k=='VALID'){ c.list=CL[c.sel]; c.mode='list'; c.idx=0; c.st=c.list.it.map(()=>''); c.warn=''; }
    return;
  }
  const L=c.list, n=L.it.length;
  if(k=='ESC'){ c.mode='menu'; return; }
  if(k=='CL'){ c.mode='menu'; return; }
  if(c.idx>=n){ if(k=='VALID'){ c.mode='menu'; c.sel=Math.min(CL.length-1,CL.indexOf(L)+1); } return; }
  if(k=='UP') c.idx=Math.max(0,c.idx-1);
  if(k=='DN') c.idx=Math.min(n-1,c.idx+1);
  if(k=='SKIP'){ c.st[c.idx]='skip'; c.idx++; }
  if(k=='VALID'){ const it=L.it[c.idx];
    if(it[2] && !it[2]()){ c.st[c.idx]='bad'; c.warn=it[0]; toast(it[0]+' : configuration avion non conforme ('+it[1]+')'); return; }
    c.st[c.idx]='ok'; c.idx++; while(c.idx<n && c.st[c.idx]=='ok') c.idx++; }
  if(c.idx>=n && c.st.every(s=>s=='ok')) c.done[L.id]=1;
}

// ===== Démarrage =====
preset('cold'); renderSide(); requestAnimationFrame(tick);
