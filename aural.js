// ===================== ALARMES SONORES ET VOIX =====================
// Sons reconstitués d'après les enregistrements du simulateur MAT-FC (analyse spectrale) :
//  - triple carillon (déconnexion PA) : 3 « ding » à 0,4 s ; 1 663 Hz + 825 Hz (-3 dB), 2 350 Hz (-17 dB), décroissance rapide
//  - MASTER WARNING : tonalité 988 Hz + harmonique 3 (-15 dB), pulsée 2 fois/s, répétée jusqu'à l'acquittement
//  - MASTER CAUTION : carillon unique 1 313 Hz + 984 Hz et 1 877 Hz (-15 dB)
// Autres alarmes standard : alerte d'altitude (C-chord), vibreur de manche + STALL, claquement de survitesse, annonces GPWS.
const AUR={vol:.55, mw:{t:0}, last:{}, voices:[]};
function aOut(){ if(!AC) return null; if(!AUR.master){ AUR.master=AC.createGain(); AUR.master.gain.value=AUR.vol; AUR.master.connect(AC.destination); } return AUR.master; }
function partial(f,t0,d,g,att=.004,type='sine'){ const o=AC.createOscillator(), v=AC.createGain(), t=AC.currentTime+t0; o.type=type; o.frequency.value=f;
  v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+att); v.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(v).connect(aOut()); o.start(t); o.stop(t+d+.05); }
function ding(t0){ partial(1663,t0,.34,.30); partial(825,t0,.30,.21); partial(2350,t0,.18,.04); partial(1725,t0,.22,.05); }
function warnPulse(t0){ // 988 Hz, enveloppe en cloche 0,5 s
  for(const [f,g] of [[988,.22],[2964,.04]]){ const o=AC.createOscillator(), v=AC.createGain(), t=AC.currentTime+t0; o.frequency.value=f;
    v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+.17); v.gain.linearRampToValueAtTime(g*.55,t+.36); v.gain.linearRampToValueAtTime(0,t+.48); o.connect(v).connect(aOut()); o.start(t); o.stop(t+.5); } }
function cautionChime(t0=0){ partial(1313,t0,.42,.28); partial(984,t0,.36,.05); partial(1877,t0,.25,.05); partial(410,t0,.2,.03); }
function cChord(t0=0){ [523.25,659.25,783.99].forEach(f=>partial(f,t0,1.1,.09,.02)); }
function clacker(t0=0){ for(let i=0;i<8;i++){ partial(2400,t0+i*.12,.03,.12,.001,'square'); partial(600,t0+i*.12,.04,.08,.001,'square'); } }
function shaker(t0=0,d=1.2){ // vibreur de manche : bruit modulé ~ 25 Hz
  const n=AC.createBufferSource(), L=Math.floor(AC.sampleRate*d), b=AC.createBuffer(1,L,AC.sampleRate), x=b.getChannelData(0);
  for(let i=0;i<L;i++){ const m=.5+.5*Math.sign(Math.sin(2*Math.PI*25*i/AC.sampleRate)); x[i]=(Math.random()*2-1)*m*.5; }
  const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=220; const v=AC.createGain(); v.gain.value=.9; n.buffer=b; n.connect(lp).connect(v).connect(aOut()); n.start(AC.currentTime+t0); }
// remplace l'ancien générateur de sons
sound=function(k){ if(!AC||S.mute) return;
  if(k=='mc') cautionChime();
  if(k=='mw'){ warnPulse(0); warnPulse(.5); }
  if(k=='apoff'){ ding(0); ding(.4); ding(.8); }
  if(k=='alt') cChord();
  if(k=='click') partial(1600,0,.02,.03);
};
mwBeep=function(dt){ mwT-=dt; if(mwT<=0){ sound('mw'); mwT=1.0; } };

// ---------- Voix ----------
// Priorité aux voix « naturelles » (Edge : Microsoft … Online (Natural) ; Mac/iOS : voix Premium/Améliorées ; Chrome : Google UK English)
const VPREF={
  F:['Ava Online (Natural)','Jenny Online (Natural)','Aria Online (Natural)','Emma Online (Natural)','Sonia Online (Natural)','Libby Online (Natural)','Ava (Premium)','Zoe (Premium)','Serena (Premium)','Samantha (Enhanced)','Serena (Enhanced)','Google UK English Female','Samantha','Serena','Karen','Moira','Tessa','Google US English','Female'],
  M:['Andrew Online (Natural)','Guy Online (Natural)','Ryan Online (Natural)','Christopher Online (Natural)','Brian Online (Natural)','Eric Online (Natural)','Evan (Premium)','Daniel (Premium)','Daniel (Enhanced)','Nathan (Enhanced)','Google UK English Male','Daniel','Aaron','Arthur','Alex','Tom','Fred','Male'],
  FF:['Denise Online (Natural)','Vivienne','Eloise Online (Natural)','Amélie (Premium)','Audrey (Premium)','Amélie','Audrey','Marie','Google français'],
  FM:['Henri Online (Natural)','Remy','Thomas (Premium)','Thomas (Enhanced)','Thomas','Nicolas','Daniel (French)','Google français']};
function allVoices(){ try{ return speechSynthesis.getVoices(); }catch(e){ return []; } }
function pickVoice(kind){ const V=allVoices(), en=kind=='F'||kind=='M', ok=v=>en?/^en/i.test(v.lang):/^fr/i.test(v.lang);
  const want=(VD['voice'+kind]||'');
  if(want){ const v=V.find(v=>v.name==want); if(v) return v; }
  for(const p of VPREF[kind]){ const v=V.find(v=>ok(v)&&v.name.includes(p)); if(v) return v; }
  return V.find(ok)||null; }
function roleVoice(who,fr){ const k = (who=='PF'||who=='PNC'||who=='ATIS')?'F':'M'; return fr ? pickVoice(k=='F'?'FF':'FM') : pickVoice(k); }
// la voix de l'ordinateur (remplace l'ancienne) : PF = voix féminine, PM et sol = voix masculine
speak=function(txt,who){
  if(window.NET&&NET.host&&NET.conn) NET.send({t:'speak',txt,who});
  if(!VD.voice||!TTS.ok) return;
  try{ const fr=isFr(txt), u=new SpeechSynthesisUtterance(txt.replace(/\.\.\./g,', ').toLowerCase()), v=who=='AVION'?gpwsVoice():roleVoice(who,fr);
    if(v){ u.voice=v; u.lang=v.lang; } else u.lang=fr?'fr-FR':'en-GB';
    u.rate= who=='AVION'?1.05:(VD.rate||1.0); u.pitch= who=='SOL'?0.9:(who=='ATC'?0.82:(who=='ATIS'?1.12:(who=='PNC'?1.15:1.0))); if(who=='ATIS') u.rate=1.08; u.volume=1;
    u.onend=()=>{ VD.speakEnd=Math.min(VD.speakEnd,performance.now()); };
    speechSynthesis.speak(u); }catch(e){}
};
speakDur=function(t){ return VD.voice&&TTS.ok ? 1200+t.length*90 : 900+t.length*25; };
function gpwsVoice(){ const V=allVoices(); return V.find(v=>/^en-US/i.test(v.lang)&&/(Guy|Christopher|Eric|Fred|Alex|Aaron|Google US English)/.test(v.name))||pickVoice('M'); }
function gpwsSay(txt){ if(!TTS.ok||S.mute) return; try{ const u=new SpeechSynthesisUtterance(txt); const v=gpwsVoice(); if(v){u.voice=v;u.lang=v.lang;} u.rate=1.15; u.pitch=.75; speechSynthesis.speak(u); }catch(e){} }

// ---------- Surveillance : alerte d'altitude, décrochage, survitesse, GPWS ----------
let aurT=0;
function auralTick(dt){
  if(!AC||S.mute||S.paused||(window.NET&&NET.guest)) return; aurT+=dt; if(aurT<.25) return; const h=aurT; aurT=0;
  const a=S.ac, now=performance.now(), once=(k,gap)=>{ if((AUR.last[k]||0)+gap*1000>now) return false; AUR.last[k]=now; return true; };
  if(a.gnd || !P.dc) { AUR.altArm=false; return; }
  // alerte d'altitude : à 1 000 ft de l'altitude affichée (approche), puis écart de plus de 200 ft après capture
  const dA=Math.abs(a.alt-S.fcp.alt);
  if(dA<1000 && dA>250 && AUR.prevDA>=1000 && once('alt',8)) sound('alt');
  if(S.fcp.vert=='ALT' && dA>200 && AUR.prevDA<=200 && once('altdev',8)) sound('alt');
  AUR.prevDA=dA;
  // décrochage : vibreur + STALL
  const f=S.flapPos||0, cl0=.15+f*.019, clmax=1.35+f*.0145, alSt=(clmax-cl0)/.1;
  if(a.alpha>alSt-1.5 && a.ias>40){ if(once('shk',1.1)) shaker(0,1.15); if(once('stall',3)) gpwsSay('STALL'); }
  // survitesse : claquement
  if(a.vmax && a.ias>a.vmax+4 && once('clk',1.0)) clacker();
  // GPWS (hauteur ≈ altitude - altitude terrain ; inhibition : MENU > GPWS INHIBIT)
  if(S.gpwsInh) return;
  const ra=a.alt-(a.elevGnd||RWY.elev), gearDn=S.gearLever=='DOWN', fl=sw('flaps');
  if(Math.abs(a.bank)>35 && once('bank',3)) return gpwsSay('BANK ANGLE, BANK ANGLE');
  if(ra<2500 && ra>50){
    if(a.vs<-(1000+ra*1.2) && once('pull',3)) return gpwsSay('WHOOP WHOOP, PULL UP');
    if(a.vs<-(500+ra*0.8) && once('sink',3)) return gpwsSay('SINK RATE, SINK RATE');
    if(ra<500 && !gearDn && a.ias<190 && a.vs<0 && once('tlg',4)) return gpwsSay('TOO LOW, GEAR');
    if(ra<245 && gearDn && !['3','FULL'].includes(fl) && a.ias<159 && a.vs<0 && once('tlf',4)) return gpwsSay('TOO LOW, FLAPS');
    if(ra<1000 && !gearDn && a.ias>=190 && a.vs<-300 && once('tlt',4)) return gpwsSay('TOO LOW, TERRAIN');
    if(gearDn && ra<1000 && /^LOC|GS/.test(S.fcp.lat+S.fcp.vert)){ const d=Math.hypot(a.x-RWY.thr.x,a.y-RWY.thr.y)*6076, ang=Math.atan2(ra,Math.max(d,1))/D2R; if(ang<2.2 && once('gs',3)) return gpwsSay('GLIDESLOPE'); }
  }
}
// test des alarmes (bouton AURAL TEST du pupitre)
function auralTest(){ audioInit(); toast('Test des alarmes sonores'); const seq=[()=>sound('mc'),()=>sound('mw'),()=>sound('apoff'),()=>sound('alt'),()=>clacker(),()=>shaker(0,1),()=>gpwsSay('GLIDESLOPE'),()=>gpwsSay('TOO LOW, TERRAIN'),()=>gpwsSay('BANK ANGLE'),()=>gpwsSay('PULL UP')];
  seq.forEach((fn,i)=>setTimeout(fn,i*1500)); }
ACT.aural=()=>auralTest();
