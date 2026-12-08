// ===================== S'ENTRAÎNER AU DÉCOLLAGE : rejeu vidéo + litanie PF / PM =====================
// Chronologie relevée sur les vidéos du simulateur MAT-FC (IMG_1916 + IMG_1917) : alignement, TO/TO, 100 kt, V1, VR,
// montée initiale, IAS/HDG à V2+10, PA vers 700 ft, poussée montée à 1 600 ft (ACC), CLB 250, volets F/S, transition 5 000 ft (STD).
const TKF=[ // t (s), vitesse (kt), hauteur (ft), assiette (°)
 [0,0,0,0],[13,0,0,0],[16,10,0,0],[20,60,0,0],[22,80,0,0],[24,90,0,0],[26,100,0,0],[28,112,0,0],[30,125,0,0],[32,133,0,0],[34,138,0,1],[36,145,0,8],[38,150,0,12],
 [40,152,20,15],[42,153,100,15],[44,153,180,15],[46,153,280,15],[48,153,380,15],[50,153,500,15],[52,153,620,15],[54,153,720,15],[56,153,840,15],[58,153,960,15],
 [60,153,1060,15],[62,153,1180,15],[64,153,1280,15],[66,153,1400,15],[68,153,1500,15],[70,153,1600,15],[72,153,1720,15],[74,153,1940,15],[78,153,2140,15],
 [82,153,2360,15],[86,153,2650,14],[90,153,3050,14],[94,153,3350,14],[96,154,3500,13],[100,160,3620,11],[106,168,3800,10],[110,175,3900,10],[116,184,4100,9],
 [122,197,4250,9],[128,208,4400,8],[134,220,4550,8],[140,228,4700,8],[146,235,4880,8],[152,240,5050,8],[160,245,5400,8],[168,248,5700,8],[176,250,6050,8]];
const TKE=[ // évènements système
 {t:5,f:()=>{ fdOn(); Object.assign(S.fcp,{lat:'TOGA',vert:'TOGA',latArm:'',vertArm:'ALT'}); }},
 {t:9,f:()=>{ S.thr=[.37,.37]; }}, {t:16,f:()=>{ S.thr=[.87,.87]; }},
 {t:43,f:()=>{ S.gearLever='UP'; S.c.lTaxi='OFF'; }},
 {t:44,f:()=>{ Object.assign(S.fcp,{lat:'HDG',vert:'IAS',hdg:Math.round(S.ac.hdg),spd:153,mach:false}); }},
 {t:54,f:()=>{ S.fcp.ap=true; }}, {t:70,f:()=>{ S.thr=[.89,.89]; }},
 {t:96,f:()=>{ S.fcp.vert='CLB'; }}, {t:99,f:()=>{ S.fcp.spd=250; }},
 {t:108,f:()=>{ S.c.flaps='1'; }}, {t:118,f:()=>{ S.c.flaps='0'; }}, {t:152,f:()=>{ S.dcp.std=true; }}];
const TKC=[ // litanie (mémento, chapitre 6 — décollage)
 [1,'PF','READY TAKE-OFF ?'],[2.5,'PM','READY'],
 [6,'PF','TAKE OFF MODE SET','Appuie sur TOGA : FMA TO / TO'],[7.5,'PM','CHECK'],
 [9,'PF',null,'Affiche 50 % N1 sur freins'],[13,'PF','TOP','Déclenche le chronomètre (et le PM aussi)'],[14.5,'PF','SET TAKEOFF THRUST','Relâche les freins'],
 [18,'PM','TAKEOFF THRUST SET','Affiche la poussée décollage avant 60 kt'],[19.5,'PF','CHECK'],
 [26,'PM','ONE HUNDRED'],[27.3,'PF','CHECK'],[32,'PM','VEE ONE','Retire la main des manettes'],[34,'PM','ROTATE'],[35,'PF',null,'Rotation vers 15° (barres du FD)'],
 [41,'PM','POSITIVE CLIMB'],[42.2,'PF','GEAR UP'],[43.3,'PM','GEAR UP, TAXI OFF'],
 [45,'PM','IAS MODE SET, HDG MODE SET','À V2 + 10'],[46.8,'PF','CHECK'],
 [51,'PF','SET AUTO PILOT','600 ft'],[53,'PM','AUTO PILOT SET'],[54.6,'PF','CHECK'],
 [69,'PF','SET CLIMB THRUST','1 500 ft (ACC)'],[71,'PM','CLIMB THRUST SET'],[72.6,'PF','CHECK'],
 [96,'PF','CLIMB MODE SET','3 000 ft'],[97.6,'PM','CHECK'],[99,'PF','SPEED 250 SET'],[100.6,'PM','CHECK'],
 [106,'PM','F SPEED'],[107.2,'PF','FLAPS 1'],[108.4,'PM','FLAPS 1'],[116,'PM','S SPEED'],[117.2,'PF','FLAPS 0'],[118.4,'PM','FLAPS 0'],
 [150,'PM','TRANSITION','5 000 ft'],[151.4,'PF','SET STANDARD'],[153,'PM','STANDARD SET'],
 [156,'PF','AT MY TOP 55... TOP','Prend le top pour le temps de vol'],[158.5,'PM','CHECK'],[162,'PF','AFTER TAKE-OFF PROCEDURE']];
const TKEND=176;
var RP={on:false,playing:false,t:0,rate:1,role:'PM',cues:'all',bot:true,ev:0,cue:0};
try{ Object.assign(RP,JSON.parse(localStorage.getItem('cbjRP')||'{}'),{on:false,playing:false,t:0}); }catch(e){}
const rpSave=()=>{ try{ localStorage.setItem('cbjRP',JSON.stringify({role:RP.role,cues:RP.cues,bot:RP.bot,rate:RP.rate})); }catch(e){} };
function rpInterp(t){ let i=TKF.findIndex(k=>k[0]>t); if(i<0) return TKF[TKF.length-1].slice(1); if(i==0) return TKF[0].slice(1); const a=TKF[i-1], b=TKF[i], f=(t-a[0])/(b[0]-a[0]); return [1,2,3].map(j=>a[j]+(b[j]-a[j])*f); }
RP.reset=function(){ if(window.VD&&VD.on){ VD.stop(); VD.finished=false; } curLes=null; renderLesBar(); preset('lineup'); S.scripted=true; S.trBrake=true;
  Object.assign(S.fcp,{alt:18000,ap:false,lat:'',vert:'',latArm:'',vertArm:''}); S.c.flaps='2'; S.dcp.std=false; RP.t=0; RP.ev=0; RP.cue=0; RP.on=true; RP.playing=false; RP.apply(0); rpRender(); };
RP.apply=function(dt){ const [ias,agl,pitch]=rpInterp(RP.t), a=S.ac, prevAlt=a.alt;
  a.ias=ias; a.alt=RWY.elev+agl; a.pitch=pitch; a.bank=0; a.gnd=agl<1; a.vs=dt>0?(a.alt-prevAlt)/dt*60:0; a.iasRate=0;
  if(window.moveAc) moveAc(dt); else { a.tas=ias; a.v=ias*KT; }
  if(a.gnd && ias<1){ a.v=0; a.gs=0; } };
RP.tick=function(dt){ if(!RP.on) return; const d=RP.playing?dt*RP.rate:0; if(RP.playing){ RP.t=Math.min(TKEND,RP.t+d); }
  while(RP.ev<TKE.length && TKE[RP.ev].t<=RP.t){ TKE[RP.ev].f(); RP.ev++; }
  while(RP.cue<TKC.length && TKC[RP.cue][0]<=RP.t){ const c=TKC[RP.cue]; if(c[2] && (RP.role=='both' || (RP.bot && c[1]!=RP.role)) && !(window.NET&&NET.conn)) speak(c[2],c[1]); RP.cue++; RP.dirty=true; }
  RP.apply(d); if(RP.t>=TKEND && RP.playing){ RP.playing=false; RP.dirty=true; toast('Fin du décollage'); } };
// commandes (l'hôte d'une session à deux pilote le rejeu, l'invité envoie ses demandes)
function rpCmd(k,v){
  if(window.NET&&NET.guest){ NET.send({t:'rp',k,v}); return; }
  if(k=='play'){ audioInit(); if(!RP.on) RP.reset(); if(RP.t>=TKEND) RP.reset(); RP.playing=!RP.playing; }
  if(k=='restart'){ RP.reset(); RP.playing=true; }
  if(k=='example'){ audioInit(); RP.role='both'; RP.cues='all'; rpSave(); VD.voice=true; try{speechSynthesis.cancel();}catch(e){} RP.reset(); RP.playing=true; renderTko(); }
  if(k=='stop'){ RP.on=false; RP.playing=false; S.scripted=false; try{speechSynthesis.cancel();}catch(e){} }
  if(k=='rate'){ RP.rate=+v; rpSave(); }
  if(k=='seek'){ const t=+v; RP.reset(); RP.on=true; const st=1/30; const save=RP.bot; RP.bot=false; while(RP.t<t){ RP.t=Math.min(t,RP.t+st); RP.tick(0); RP.apply(st); } RP.bot=save; for(let k=0;k<200;k++) engTick(0.05); }
  RP.dirty=true; rpRender(); if(window.NET&&NET.host) NET.push(true); }
// ---------- Page ----------
function renderTko(){
  const B=$('#v-tko'); if(!B) return;
  B.innerHTML=`<div class="tkWrap">
   <div class="tkScr"><div class="tkS"><canvas id="tkPfd" width="520" height="520"></canvas><span>PFD</span></div><div class="tkS"><canvas id="tkNd" width="520" height="520"></canvas><span>ND</span></div><div class="tkE"><svg id="tkEic" viewBox="0 0 900 460"></svg></div></div>
   <div class="tkSide">
    <button class="ibtn tkEx" data-rp="example">▶ Exemple : l'ordinateur joue le PF (voix féminine) et le PM (voix masculine)</button>
    <div class="tkCtl"><button class="ibtn pri" data-rp="play" id="tkPlay">▶ Lecture</button><button class="ibtn" data-rp="restart">↺ Recommencer</button><button class="ibtn" data-rp="stop">■</button>
      <select id="tkRate" aria-label="Vitesse">${[0.5,0.75,1,1.25].map(r=>`<option value="${r}" ${RP.rate==r?'selected':''}>×${r}</option>`).join('')}</select></div>
    <input type="range" id="tkSeek" min="0" max="${TKEND}" step="1" value="0" aria-label="Position"><div class="tkTime"><span id="tkT">0:00</span><span>${Math.floor(TKEND/60)}:${pad(TKEND%60,2)}</span></div>
    <div class="tkOpt"><b>Mon rôle</b><div class="seg2" id="tkRole"><button data-v="PF">PF</button><button data-v="PM">PM</button><button data-v="both">Les deux (exemple)</button></div>
     <b>Annonces affichées</b><div class="seg2" id="tkCues"><button data-v="all">Toutes</button><button data-v="mine">Masquer les miennes</button><button data-v="none">Aucune</button></div>
     <label class="chk"><input type="checkbox" id="tkBot" ${RP.bot?'checked':''}> L'ordinateur dit les annonces de l'autre rôle (seul)</label></div>
    <div class="tkList" id="tkList"></div>
    <p class="note" style="font-size:12.5px">Rejeu du décollage filmé au simulateur (alignement → 6 000 ft). Dites vos annonces à voix haute au bon moment. En session à deux, chacun choisit son rôle ; l'hôte lance la lecture.</p>
   </div></div>`;
  B.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>rpCmd(b.dataset.rp));
  $('#tkRate').onchange=e=>rpCmd('rate',e.target.value);
  $('#tkSeek').onchange=e=>rpCmd('seek',e.target.value);
  const seg=(id,key)=>B.querySelectorAll(`#${id} button`).forEach(b=>{ b.classList.toggle('on',RP[key]==b.dataset.v); b.onclick=()=>{ RP[key]=b.dataset.v; rpSave(); renderTko(); }; });
  seg('tkRole','role'); seg('tkCues','cues'); $('#tkBot').onchange=e=>{ RP.bot=e.target.checked; rpSave(); };
  rpRender(true);
}
function rpRender(full){
  const L=$('#tkList'); if(!L) return;
  const t=RP.t, mm=Math.floor(t/60), ss=Math.floor(t%60); $('#tkT').textContent=mm+':'+pad(ss,2); const sk=$('#tkSeek'); if(sk&&document.activeElement!==sk) sk.value=Math.floor(t);
  $('#tkPlay').textContent=RP.playing?'❚❚ Pause':'▶ Lecture';
  const next=TKC.findIndex(c=>c[0]>t), cur=next<0?TKC.length-1:next-1;
  L.innerHTML=TKC.map((c,i)=>{ const mine=RP.role!='both'&&c[1]==RP.role, past=i<=cur, hide=(RP.cues=='none')||(RP.cues=='mine'&&mine);
    const txt=c[2]?(hide&&!past?'— annonce à faire —':'« '+esc(c[2])+' »'):'<i>action</i>';
    return `<div class="tkC ${mine?'me':''} ${past?'past':''} ${i==cur?'now':''} ${i==next?'next':''}"><b>${c[1]}</b><span>${txt}${c[3]&&(!hide||past)?'<small>'+esc(c[3])+'</small>':''}</span><em>${Math.floor(c[0]/60)}:${pad(Math.floor(c[0]%60),2)}</em></div>`; }).join('');
  const el=L.querySelector('.now')||L.querySelector('.next'); if(el&&RP.playing) el.scrollIntoView({block:'center',behavior:'smooth'});
}
let _rpT=0;
function tkoFrame(){ if(curView!='tko') return; const p=$('#tkPfd'), n=$('#tkNd'); if(p) p.getContext('2d').drawImage($('#pfd'),0,0); if(n) n.getContext('2d').drawImage($('#nd'),0,0);
  const now=performance.now(); if(RP.dirty||now-_rpT>500){ _rpT=now; RP.dirty=false; rpRender(); const e=$('#tkEic'); if(e) e.innerHTML=$('#eicas').innerHTML; } }
