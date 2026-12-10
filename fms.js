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
    // page C/L : simple texte validé par l'équipage, aucun lien avec les systèmes (un message ambre n'empêche pas de valider)
    c.st[c.idx]='ok'; c.warn=''; c.idx++; while(c.idx<n && c.st[c.idx]=='ok') c.idx++; }
  if(c.idx>=n && c.st.every(s=>s=='ok'||s=='skip')) c.done[L.id]=1;
}
// ligne DOORS de la C/L : la page DOORS s'affiche seule pour vérifier, puis on revient à la page d'avant à l'item suivant
function eclAutoPage(){ const c=S.ecl, it=c&&c.mode=='list'&&c.list&&c.list.it[c.idx], onDoor=!!(it&&/^DOORS?\b/.test(it[0]));
  if(onDoor&&c._pg==null){ c._pg=S.page||''; S.page='DOOR'; }
  else if(!onDoor&&c._pg!=null){ if(S.page=='DOOR') S.page=c._pg; c._pg=null; } }
(function(){ const k0=eclKey; eclKey=function(k){ const r=k0(k); try{ eclAutoPage(); }catch(e){} return r; }; })();

// ===== Démarrage =====
preset('cold'); renderSide(); requestAnimationFrame(tick);
