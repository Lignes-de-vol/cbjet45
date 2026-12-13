// ===== Fenêtres 2D flottantes (panneaux du cockpit, cartons, fiches) =====
// Déplacement par cliqué-glissé sur la barre de titre, redimension par un coin (proportions gardées),
// boutons − / + et croix rouge de fermeture.
window.FloatWin=function(o){
  const win=document.createElement('div'); win.className='fl2d '+(o.cls||''); win.style.zIndex=++FloatWin.z;
  win.innerHTML=`<div class="flH"><span class="flI">${o.icon||''}</span><b></b><span class="flSp"></span><button data-fs="-" title="Réduire">−</button><button data-fs="+" title="Agrandir">+</button><button class="flX" title="Fermer">✕</button></div><div class="flB"></div>`+
    ['tl','tr','bl','br'].map(c=>`<i class="flC ${c}" data-c="${c}" title="Redimensionner"></i>`).join('');
  win.querySelector('.flH b').textContent=o.title||'';
  const B=win.querySelector('.flB'), W=o.el; W.classList.add('flW'); B.appendChild(W); document.body.appendChild(win);
  const w=o.w||W.offsetWidth||400, h=o.h||W.offsetHeight||300; W.style.width=w+'px'; W.style.height=h+'px';
  let s=o.scale||Math.min(1.25,(innerWidth*.62)/w,(innerHeight*.66)/h);
  const apply=()=>{ W.style.transform=`scale(${s})`; B.style.width=(w*s)+'px'; B.style.height=(h*s)+'px'; };
  apply(); const n=FloatWin.n++%8;
  win.style.left=(o.x!=null?o.x:Math.max(8,Math.min(innerWidth-w*s-20,60+n*34)))+'px';
  win.style.top=(o.y!=null?o.y:Math.max(52,Math.min(innerHeight-h*s-60,70+n*34)))+'px';
  const api={win,el:W,closed:false,setScale(v){ s=Math.max(.25,Math.min(3,v)); apply(); },get scale(){ return s; },
    close(){ if(api.closed) return; api.closed=true; win.remove(); if(o.onClose) o.onClose(); }, front(){ win.style.zIndex=++FloatWin.z; }};
  win.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>api.setScale(s*(b.dataset.fs=='+'?1.15:1/1.15)));
  win.querySelector('.flX').onclick=()=>api.close();
  win.addEventListener('pointerdown',()=>api.front(),true);
  // déplacement
  const H=win.querySelector('.flH'); let d=null;
  H.addEventListener('pointerdown',e=>{ if(e.target.closest('button')) return; d={x:e.clientX-win.offsetLeft,y:e.clientY-win.offsetTop}; H.setPointerCapture(e.pointerId); e.preventDefault(); });
  H.addEventListener('pointermove',e=>{ if(!d) return; win.style.left=Math.max(-w*s+80,Math.min(innerWidth-80,e.clientX-d.x))+'px'; win.style.top=Math.max(0,Math.min(innerHeight-30,e.clientY-d.y))+'px'; });
  H.addEventListener('pointerup',()=>{ d=null; });
  // redimension par les coins, en gardant le rapport largeur / hauteur
  win.querySelectorAll('.flC').forEach(c=>{ let r=null;
    c.addEventListener('pointerdown',e=>{ r={x:e.clientX,y:e.clientY,s,l:win.offsetLeft,t:win.offsetTop,c:c.dataset.c}; c.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
    c.addEventListener('pointermove',e=>{ if(!r) return; const sx=r.c.includes('l')?-1:1, sy=r.c.includes('t')?-1:1;
      const dx=(e.clientX-r.x)*sx, dy=(e.clientY-r.y)*sy, dw=Math.abs(dx)>Math.abs(dy*w/h)?dx:dy*w/h;
      const W0=w*r.s; api.setScale((W0+dw)/w); const W1=w*s, H1=h*s;
      if(sx<0) win.style.left=(r.l+(W0-W1))+'px'; if(sy<0) win.style.top=(r.t+(h*r.s-H1))+'px'; });
    c.addEventListener('pointerup',()=>{ r=null; }); });
  return api;
};
FloatWin.z=60; FloatWin.n=0;
