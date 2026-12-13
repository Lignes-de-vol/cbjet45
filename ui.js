// ===== Construction des panneaux (fidèles au poster CBJET-45), interactions =====
const KN = {}, ACT = {}, PBX = {}, ANG = {}; const ZONES=['ovh','main','ped','fly'];   // knobs, actions momentanées, pushbuttons, angles des rotacteurs
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const pad = (n,l=3) => String(Math.round(n)).padStart(l,'0');

// Rotacteur : repères disposés autour du bouton (angle 0 = vers le haut, sens horaire)
function ROT(id,l,p,i,ang,o={}){
  reg(id,'sw',l,p,i??p[0]); ANG[id]=ang||p.map((_,k)=>p.length==1?0:-70+140*k/(p.length-1));
  const R=(o.r||22)+(o.small?5:7), W=(o.w||72)+12, H=(o.h||56)+8, cx=(o.cx?o.cx+6:W/2), cy=(o.cy?o.cy+6:H-22);
  const labs=p.map((t,k)=>{ const a=ANG[id][k]*D2R; return `<span class="rl" style="left:${(cx+R*Math.sin(a)).toFixed(1)}px;top:${(cy-R*Math.cos(a)).toFixed(1)}px">${(o.hide||[]).includes(t)?'':t}</span>`; }).join('');
  return `<div class="ctl sw rot" data-id="${id}" tabindex="0" style="width:${W}px"><div class="lbl">${l}</div><div class="rotw" style="height:${H}px">${labs}<div class="knob${o.small?' sm':''}" style="left:${cx}px;top:${cy}px"><i></i></div></div></div>`;
}
// Interrupteur à levier 2 positions (up / down) ou 3 positions (TG3)
function TG(id,l,up,down,i){ reg(id,'tg',l,[down,up],i??down); return `<div class="ctl tg" data-id="${id}" tabindex="0"><div class="lbl">${l}</div><div class="tgl">${up}</div><div class="tgb"><i></i></div><div class="tgl">${down}</div></div>`; }
function TG3H(id,l,left,mid,right,i){ reg(id,'tg',l,[right,mid,left],i??mid); CT[id].h=1; return `<div class="ctl tg tg3 tgh" data-id="${id}" tabindex="0"><div class="lbl">${l}</div><div class="tghr"><span class="tgl">${left}</span><div class="tgb"><i></i></div><span class="tgl">${right}</span></div><div class="tgl">${mid}</div></div>`; }
function TG3(id,l,up,mid,down,i){ reg(id,'tg',l,[down,mid,up],i??mid); return `<div class="ctl tg tg3" data-id="${id}" tabindex="0"><div class="lbl">${l}</div><div class="tgl">${up}</div><div class="tgb"><i></i><em>${mid}</em></div><div class="tgl">${down}</div></div>`; }
function TGM(id,l,fn){ reg(id,'mb',l); ACT[id]=fn; return `<div class="ctl tg spring" data-id="${id}" tabindex="0"><div class="lbl">${l}</div><div class="tgl">TEST</div><div class="tgb"><i></i></div><div class="tgl"></div></div>`; }
// Bouton-poussoir carré à voyants ; o.round = poussoir rond
function PB(id,l,o={}){ reg(id,'pb',l,null,o.i??false); PBX[id]=o; return `<div class="ctl pb${o.round?' pbr':''}" data-id="${id}" tabindex="0"><div class="lbl">${l}</div><div class="box"><span class="t">${o.top||''}</span><span class="b">${o.on||'ON'}</span></div></div>`; }
// Bouton momentané : carré (par défaut) ou rond (cls 'round', 'round big')
function MB(id,l,txt,fn,cls=''){ reg(id,'mb',l); ACT[id]=fn; return `<div class="ctl mb ${cls}" data-id="${id}" tabindex="0"><div class="lbl">${l}</div><div class="btn">${cls.includes('round')?'':txt}</div></div>`; }
// Bouton rotatif d'affichage (codeur) : ‹ › ou molette, centre = appui
function KB(id,l,o){ reg(id,'kn',l); KN[id]=o; return `<div class="ctl kn w" data-id="${id}" tabindex="0"><div class="lbl">${l}</div><div class="kb"><b data-z="-">‹</b><span class="dial" data-z="p"></span><b data-z="+">›</b></div><div class="val"></div></div>`; }
// Basculeur (rocker) à deux demi-touches
function RK(a,b,l,ta,tb,fa,fb){ reg(a,'mb',l+' '+ta); reg(b,'mb',l+' '+tb); ACT[a]=fa; ACT[b]=fb;
  return `<div class="rk"><div class="lbl">${l}</div><div class="tgl">${ta}</div><div class="rkb"><div class="ctl mb rkh" data-id="${a}" tabindex="0"></div><div class="ctl mb rkh" data-id="${b}" tabindex="0"></div></div><div class="tgl">${tb}</div></div>`; }
const LT = (...n) => `<div class="lts">${n.map(t=>`<span><i></i>${t}</span>`).join('')}</div>`;
const PN = (t,inner,st='') => `<div class="pnl" style="${st};${PST[t]||''}"><div class="pt" data-p="${t.replace(/&amp;/g,'&')}">${t}</div><div class="ctls">${inner}</div></div>`;
const PST={ // plafonnier : colonnes de hauteur égale, comme sur le poster
 'TRANSFER':'height:118px','HYDRAULIC':'height:150px','APU':'height:180px','COM':'height:180px','PRESS':'height:124px','DC PWR':'height:116px','BATTERY':'height:116px','AC PWR':'height:116px','PASS SIGNS':'height:128px','ANN LT':'height:128px',
 'ENG FIRE':'height:330px','FUEL':'height:118px','ENG START':'height:130px','APR':'height:126px','CONTROL':'height:126px','EXTERNAL':'height:244px',
 'COCKPIT VOICE RECORDER':'height:118px','RAM AIR':'height:104px','PAX OXY':'height:104px','BLEED AIR':'height:228px','CONDITIONING':'height:126px','ANTI ICE':'height:220px','LIGHTING':'height:144px',
 'AUVENT CDB':'width:400px;flex:none','FLIGHT CONTROL PANEL (FCP)':'flex:1'};
const SUB = t => `<div class="sub">${t}</div>`, BR='<div style="flex-basis:100%"></div>';
const A3=[45,90,135], AH=[-45,0,45], AK=[-130,0,130];

// ---------- Plafonnier ----------
$('#v-ovh').innerHTML = `<style>.ovh{display:grid;grid-template-columns:repeat(3,390px);gap:8px;align-items:start}</style>
<div class="ovh">
<div class="col">
 ${PN('TRANSFER',ROT('xAtt','ATT/HDG',['1','STD','2'],'STD',AH)+TG3H('xEicas','EICAS','CAPT','STD','F/O','STD')+ROT('xAir','AIR DATA',['1','STD','2'],'STD',AH))}
 ${PN('HYDRAULIC',TG3('h1B','1B','ON','OFF','AUTO','AUTO')+TG('h3A','3A','OFF','ON','OFF')+TG3('h3B','3B','ON','OFF','AUTO','AUTO')+TG3('h2B','2B','ON','OFF','AUTO','AUTO'))}
 <div class="row" style="margin:0">
 ${PN('APU',PB('apuStart','START',{top:'',on:'AVAIL'})+TG('apuPwr','PWR / FUEL','ON','OFF'),'flex:1')}
 ${PN('COM',MB('comMech','','MECH',()=>toast('Appel MECH : « Le poste du sol, j\'écoute »'))+MB('comCrew','','CREW',()=>toast('Appel PNC : « CABIN OK »')),'flex:1')}
 </div>
 ${PN('PRESS',PB('emerDepress','EMER DEPRESS',{on:'ON'})+PB('pressMan','PRESS CONT',{on:'MAN'})+RK('elevInc','elevDec','ELEV','INCR','DECR',e=>S.elev+=e.shiftKey?100:10,e=>S.elev=Math.max(-1000,S.elev-(e.shiftKey?100:10)))+RK('rateInc','rateDec','RATE','INCR','DECR',()=>{},()=>{}))}
 <div class="row" style="margin:0">
 ${PN('DC PWR',PB('gpuDc','',{top:'GPU',on:'AVAIL'})+TG('serv','SERV','ON','OFF','ON'),'flex:1.3')}
 ${PN('BATTERY',TG('battery','','ON','OFF')+PB('batEmer','',{on:'EMER'}),'flex:1')}
 </div>
 ${PN('AC PWR',TG('gen1','GEN 1','ON','OFF')+TG('apuGen','APU','ON','OFF')+PB('gpu','',{top:'GPU',on:'AVAIL'})+TG('gen2','GEN 2','ON','OFF'))}
 <div class="row" style="margin:0">
 ${PN('PASS SIGNS',TG('noSmk','NO SMKG','ON','OFF')+TG('seatBelt','SEAT BELT','ON','OFF')+TG3('emerLt','EMER','ON','ARM','OFF','OFF'),'flex:2')}
 ${PN('ANN LT',TG3('annLt','','TEST','BRT','DIM','BRT'),'flex:1')}
 </div>
</div>
<div class="col">
 ${PN('ENG FIRE',`<div class="fgrp">${PB('fireL','',{top:'LH',on:'FIRE'})}${BR}${TGM('loopLA','LOOP A',fireTest)}${TGM('loopLB','LOOP B',fireTest)}${LT('SQUIB','FAULT','FIRE')}${SUB('CARGO FIRE')}${PB('cargoSmoke','',{top:'CARGO',on:'SMOKE'})}${PB('cargoBtl','',{top:'BOTTLE',on:'ARM'})}</div>
   <div class="fgrp">${SUB('BOTTLES')}${PB('btl1','',{top:'1',on:'ARM'})}${BR}${PB('btl2','',{top:'2',on:'ARM'})}</div>
   <div class="fgrp">${PB('fireR','',{top:'RH',on:'FIRE'})}${BR}${TGM('loopRA','LOOP A',fireTest)}${TGM('loopRB','LOOP B',fireTest)}${LT('SQUIB','FAULT','FIRE')}${SUB('APU FIRE')}${PB('apuFire','',{top:'',on:'FIRE'})}${PB('apuBtl','',{top:'BOTTLE',on:'ARM'})}</div>`)}
 ${PN('FUEL',TG('fuelPL','L PUMP','ON','OFF')+PB('fuelX','XFLOW',{on:'ON'})+TG('fuelPR','R PUMP','ON','OFF'))}
 ${PN('ENG START',PB('eng1Start','ENG 1',{on:'',round:1})+ROT('engSel','',['OFF','CRK','A','B','A+B'],'OFF',[0,-38,-75,-110,-145],{w:96,h:74,cx:58,cy:40,r:30})+PB('eng2Start','ENG 2',{on:'',round:1}))}
 <div class="row" style="margin:0">
 ${PN('APR',MB('aprPtt','PTT','PTT',()=>toast('APR test : OK'),'round')+TG('apr','ARM','ARM','OFF'),'flex:1')}
 ${PN('CONTROL',TG('manIgn','MAN IGN','ON','OFF')+MB('vibPtt','VIB','PTT',()=>toast('VIB test : OK'),'round'),'flex:1')}
 </div>
 ${PN('EXTERNAL',TG('lNav','NAV','ON','OFF')+TG('lBeacon','BEACON','ON','OFF')+TG('lStrobe','STROBE','ON','OFF')+TG('lLogo','LOGO','ON','OFF')+TG('lDome','DOME','ON','OFF')+BR+TG('lTaxi','TAXI','ON','OFF')+TG('lLandL','L LAND','ON','OFF')+TG('lLandR','R LAND','ON','OFF')+TG('lWings','WINGS','ON','OFF')+TG('lStorm','STORM','ON','OFF'))}
</div>
<div class="col">
 ${PN('COCKPIT VOICE RECORDER','<div class="cvr"><span>V</span></div>'+MB('cvrTest','TEST','TEST',()=>{S.cvrT=2;toast('CVR : aiguille dans le vert')},'round')+MB('cvrErase','ERASE','ERASE',()=>toast(S.ac.gnd&&sw('pbrake')=='ON'?'CVR effacé':'ERASE inopérant (frein de parc requis)'),'round'))}
 <div class="row" style="margin:0">${PN('RAM AIR',PB('ramAir','',{on:'OPEN'}),'flex:1')}${PN('PAX OXY',PB('paxOxy','',{on:'ON'}),'flex:1')}</div>
 ${PN('BLEED AIR',SUB('14TH STAGE')+PB('b14L','L',{on:'OPEN',off:'CLSD',i:true})+PB('b14Iso','ISOL',{on:'OPEN',off:'CLSD'})+PB('b14R','R',{on:'OPEN',off:'CLSD',i:true})+BR+MB('ductMon','DUCT MON','PTT',()=>toast('DUCT MON test : OK'),'round')+SUB('10TH STAGE')+PB('b10L','L',{on:'OPEN',off:'CLSD'})+PB('apuLcv','APU LCV',{on:'OPEN',off:'CLSD'})+PB('b10Iso','ISOL',{on:'OPEN',off:'CLSD'})+PB('b10R','R',{on:'OPEN',off:'CLSD'}))}
 ${PN('CONDITIONING',ROT('tCkpt','COCKPIT',['COLD','NORM','HOT'],'NORM',AK,{hide:['NORM']})+TG('packL','PACK L','ON','OFF')+TG('packR','PACK R','ON','OFF')+ROT('tCabin','CABIN',['COLD','NORM','HOT'],'NORM',AK,{hide:['NORM']}))}
 ${PN('ANTI ICE',`<div class="tgrp"><div class="sub">L &nbsp; WSHLDS &nbsp; R</div>${TG('wshL','','ON','OFF')+TG('wshR','','ON','OFF')}</div><div class="tgrp"><div class="sub">L &nbsp; PROBES &nbsp; R</div>${TG('probL','','ON','OFF')+TG('probR','','ON','OFF')}</div>${MB('aiPtt','PTT','PTT',()=>toast('ANTI-ICE test : OK'),'round')}${BR}<div class="tgrp"><div class="sub">L &nbsp; COWLS &nbsp; R</div>${TG('cowlL','','ON','OFF')+TG('cowlR','','ON','OFF')}</div><div class="tgrp"><div class="sub">L &nbsp; WINGS &nbsp; R</div>${TG('wingL','','ON','OFF')+TG('wingR','','ON','OFF')}</div>`)}
 ${PN('LIGHTING',ROT('lBoard','BOARD',['OFF','DIM','BRT'],'BRT',AK,{hide:['DIM']})+ROT('lPed','PEDESTAL',['OFF','DIM','BRT'],'BRT',AK,{hide:['DIM']})+ROT('lOvh','OVERHEAD',['OFF','DIM','BRT'],'BRT',AK,{hide:['DIM']})+ROT('lLts','LTS',['OFF','DIM','BRT'],'DIM',AK,{hide:['DIM']}))}
</div></div>`;

// ---------- Auvent & planche ----------
$('#v-main').innerHTML = `<style>.gs{background:#2f3439;border-radius:10px;padding:8px;margin-bottom:10px}.mpl{display:flex;gap:10px;align-items:stretch}.mpl>.col{width:300px;flex:none}.mpl>.col.cR{width:200px}.mpl>.col.cR>.pnl:last-child{flex:1}.mpl>.col.cL>.pnl:last-child{flex:1}
.plac{font:11px/1.45 "B612 Mono",monospace;color:#111;background:#f2f2f2;border-radius:3px;padding:6px 8px;white-space:pre}
.big .box{width:58px;height:40px}.tail{font:700 22px "B612 Mono",monospace;background:#e9ecef;color:#111;border-radius:4px;padding:2px 10px;display:inline-block}
.clock{font:700 20px "B612 Mono",monospace;color:#ff8a3d;background:#110b06;border:4px solid #222;border-radius:50%;width:92px;height:92px;display:grid;place-items:center}</style>
<div class="gs"><div class="row" style="flex-wrap:nowrap;align-items:stretch;margin:0">
 ${PN('AUVENT CDB',MB('chrono','CHRONO','CHRONO',()=>chronoBtn('chrono'),'chr')+'<span class="big">'+PB('mc','',{top:'MASTER',on:'CAUTION'})+PB('mw','',{top:'MASTER',on:'WARNING'})+'</span>'+PB('stallL','',{top:'STALL',on:''})+PB('gpwsL','',{top:'GPWS',on:''})+PB('gsL','',{top:'G/S',on:''}))}
 ${PN('FLIGHT CONTROL PANEL (FCP)',
  KB('crs1','CRS 1',{v:()=>pad(S.fcp.crs1),d:(s,b)=>S.fcp.crs1=wrap360(S.fcp.crs1+s*(b?10:1)),p:()=>S.fcp.crs1=Math.round(brgTo({x:0,y:0}))})+
  KB('spd','SPEED',{v:()=>S.fcp.mach?'M.'+String(S.fcp.machV||74):pad(S.fcp.spd),d:(s,b)=>{ if(S.fcp.mach) S.fcp.machV=clamp((S.fcp.machV||74)+s,50,85); else S.fcp.spd=clamp(S.fcp.spd+s*(b?10:1),100,340); },p:()=>{S.fcp.mach=!S.fcp.mach; if(S.fcp.mach) S.fcp.machV=Math.round(S.ac.mach*100)||74;}})+
  KB('hdg','HDG',{v:()=>pad(S.fcp.hdg),d:(s,b)=>S.fcp.hdg=wrap360(S.fcp.hdg+s*(b?10:1)),p:()=>S.fcp.hdg=Math.round(S.ac.hdg)})+
  `<div class="fcpb">${MB('bHDG','','HDG',()=>setLat('HDG'))+MB('bAPP','','APP',appBtn)+MB('bIAS','','IAS',iasBtn)+MB('bALT','','ALT',()=>setVert('ALT',()=>S.fcp.holdAlt=Math.round(S.ac.alt)))+MB('fdStby','','FD STBY',fdStby)+PB('bAP','',{on:'AP'})+
   MB('bNAV','','NAV',navBtn)+MB('bBC','','BC',()=>toast('BC : back course non simulé'))+MB('bVS','','VS',()=>setVert('VS',()=>S.fcp.vs=Math.round(S.ac.vs/100)*100))+PB('bFD1','',{on:'FD1'})+PB('bFD2','',{on:'FD2'})+MB('bXFR','','XFR',()=>S.fcp.cpl=S.fcp.cpl=='L'?'R':'L')}</div>`+
  RK('wDn','wUp','','DOWN','UP',()=>wheel(-1),()=>wheel(1))+
  KB('alt','ALT',{v:()=>String(S.fcp.alt),d:(s,b)=>S.fcp.alt=clamp(S.fcp.alt+s*(b?1000:100),0,41000)})+
  KB('crs2','CRS 2',{v:()=>pad(S.fcp.crs2),d:(s,b)=>S.fcp.crs2=wrap360(S.fcp.crs2+s*(b?10:1)),p:()=>S.fcp.crs2=Math.round(brgTo({x:0,y:0}))}))}
</div></div>
<div class="mpl">
 <div class="col cL">
  ${PN('SPEED LIMITS (IAS)','<div class="plac">VFE  1   230 KT   VLO EXT 250 KT\n    1+F  220 KT   VLO RET 220 KT\n     2   210 KT   VLE     280 KT\n     3   180 KT   VMO     340 KT\n   FULL  170 KT   MMO     0.85</div><div style="flex-basis:100%;height:6px"></div><div class="clock" id="clockCdb">00:00</div>')}
  ${PN('PANNEAU GAUCHE',TG('steering','STEERING','ON','OFF')+ROT('loudSpk','LOUD SPEAKER',['OFF','MID','MAX'],'MID',AK,{hide:['OFF','MID','MAX']})+ROT('efis','EFIS',['OFF','MID','MAX'],'MAX',AK,{hide:['OFF','MID','MAX']})+BR+PB('flapOvrd','GPWS',{top:'FLAPS',on:'OVRD'})+PB('vorFo','VOR/ILS',{on:'F/O'})+PB('vorSys2','SWITCHING',{on:'SYS 2'}))}
 </div>
 <div class="du"><div class="duS"><canvas id="zPfd" width="300" height="300"></canvas><canvas id="zNd" width="300" height="300"></canvas></div><div class="duB"><i></i><i></i><i></i><i></i><i></i></div><div class="duL">PFD · ND CDB</div></div>
 <div class="sbiC"><div class="sbi"><svg viewBox="0 0 60 60"><defs><clipPath id="sbA"><circle cx="30" cy="30" r="25"/></clipPath></defs><g clip-path="url(#sbA)"><rect x="0" y="0" width="60" height="30" fill="#2f77c7"/><rect x="0" y="30" width="60" height="30" fill="#7a4d23"/><line x1="0" y1="30" x2="60" y2="30" stroke="#fff"/></g><path d="M14 31h10v4M46 31H36v4" stroke="#ffd400" stroke-width="2.5" fill="none"/></svg><span>ATT</span></div><div class="sbi"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="#060708"/><line x1="30.0" y1="9.0" x2="30.0" y2="5.0" stroke="#ddd" stroke-width="1.2"/><line x1="42.33807803999173" y1="13.006712199251321" x2="44.688188142847295" y2="9.769895475299194" stroke="#ddd" stroke-width="1.2"/><line x1="49.968048670635866" y1="23.49792092580249" x2="53.77148651266175" y2="22.259429673574395" stroke="#ddd" stroke-width="1.2"/><line x1="49.9783789009104" y1="36.47026865683784" x2="53.783784405845715" y2="37.70270078194981" stroke="#ddd" stroke-width="1.2"/><line x1="42.3651268013237" y1="46.97361597265551" x2="44.72038904919488" y2="50.20668568173275" stroke="#ddd" stroke-width="1.2"/><line x1="30.033445711246223" y1="50.999973366278326" x2="30.03981632291217" y2="54.99996829318849" stroke="#ddd" stroke-width="1.2"/><line x1="17.68900201742943" y1="47.01291652460398" x2="15.344050020749323" y2="50.25347205309998" stroke="#ddd" stroke-width="1.2"/><line x1="10.0423322094911" y1="36.53387299874153" x2="6.240871677965593" y2="37.77842023659706" stroke="#ddd" stroke-width="1.2"/><line x1="10.011341544870596" y1="23.561558172648922" x2="6.203978029607853" y2="22.33518830077253" stroke="#ddd" stroke-width="1.2"/><line x1="17.607855802043915" y1="13.04609890977704" x2="15.247447383385614" y2="9.816784416401237" stroke="#ddd" stroke-width="1.2"/><line x1="30" y1="30" x2="47.7087426333773" y2="23.1152026649432" stroke="#fff" stroke-width="2"/><circle cx="30" cy="30" r="2.5" fill="#888"/></svg><span>ALT</span></div><div class="sbi"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="#060708"/><line x1="30.0" y1="9.0" x2="30.0" y2="5.0" stroke="#ddd" stroke-width="1.2"/><line x1="42.33807803999173" y1="13.006712199251321" x2="44.688188142847295" y2="9.769895475299194" stroke="#ddd" stroke-width="1.2"/><line x1="49.968048670635866" y1="23.49792092580249" x2="53.77148651266175" y2="22.259429673574395" stroke="#ddd" stroke-width="1.2"/><line x1="49.9783789009104" y1="36.47026865683784" x2="53.783784405845715" y2="37.70270078194981" stroke="#ddd" stroke-width="1.2"/><line x1="42.3651268013237" y1="46.97361597265551" x2="44.72038904919488" y2="50.20668568173275" stroke="#ddd" stroke-width="1.2"/><line x1="30.033445711246223" y1="50.999973366278326" x2="30.03981632291217" y2="54.99996829318849" stroke="#ddd" stroke-width="1.2"/><line x1="17.68900201742943" y1="47.01291652460398" x2="15.344050020749323" y2="50.25347205309998" stroke="#ddd" stroke-width="1.2"/><line x1="10.0423322094911" y1="36.53387299874153" x2="6.240871677965593" y2="37.77842023659706" stroke="#ddd" stroke-width="1.2"/><line x1="10.011341544870596" y1="23.561558172648922" x2="6.203978029607853" y2="22.33518830077253" stroke="#ddd" stroke-width="1.2"/><line x1="17.607855802043915" y1="13.04609890977704" x2="15.247447383385614" y2="9.816784416401237" stroke="#ddd" stroke-width="1.2"/><line x1="30" y1="30" x2="16.370234272909066" y2="16.762572522403858" stroke="#fff" stroke-width="2"/><circle cx="30" cy="30" r="2.5" fill="#888"/></svg><span>IAS</span></div><div class="plac" style="font-size:8px;white-space:normal;text-align:center">STANDBY COMPASS<br>WITH ALL RADIOS ON</div></div>
 <div class="du duE"><div class="duS"><div id="zEic"><svg viewBox="0 0 900 460" preserveAspectRatio="none"></svg></div></div><div class="duB"><i></i><i></i><i></i><i></i><i></i></div><div class="duL">EICAS</div></div>
 <div class="col cR">
  ${PN('IMMATRICULATION','<span class="tail">F-GPKN</span>')}
  ${PN('TRAIN',ROT('eicasKn','EICAS',['OFF','MID','MAX'],'MAX',AK,{hide:['OFF','MID','MAX']})+ROT('cardKn','CARD',['OFF','MID','MAX'],'MAX',AK,{hide:['OFF','MID','MAX']})+BR+`<div class="ctl ww gearl" data-id="gear" tabindex="0"><div class="lbl">GEAR</div><div class="gl"><span data-g="0">NL</span><span data-g="1">L</span><span data-g="2">R</span></div><button data-v="UP">UP</button><button data-v="DOWN">DOWN</button></div>`+PB('hornMute','',{top:'HORN',on:'MUTED'})+PB('emerLdg','',{top:'EMER',on:'LDG'}))}
 </div>
</div>`;
reg('gear','lever','GEAR',null,'DOWN');
reg('flaps','lever','FLAPS',['0','1','2','3','FULL'],'0');
reg('thr','lever','THRUST'); reg('stick','lever','SIDESTICK');

// ---------- Pupitre central ----------
$('#v-ped').innerHTML = `<style>.ped{display:grid;grid-template-columns:440px 330px 470px;gap:8px;align-items:start}.ped>.col:first-child{grid-column:1;grid-row:1}.ped>.col[style*="order:1"]{grid-column:3;grid-row:1}.ped>.pLow{grid-column:2;grid-row:1;display:flex;flex-direction:column;gap:8px}
#rtuScr{font:12px/17px "B612 Mono",monospace;background:#000;color:#fff;padding:4px 8px;border-radius:3px;white-space:pre;width:100%;margin-bottom:4px}</style>
<div class="ped">
<div class="col">
 ${PN('DISPLAY CONTROL PANEL (CDB)',`<div class="dcpb">${PB('brg1','BRG 1',{on:'VOR 1',i:'VOR 1'})+PB('navSrc','NAV SRC',{on:'FMS'})+PB('terr','TERR',{on:'TERR'})+PB('brg2','BRG 2',{on:'ADF 2',i:'ADF 2'})+MB('ndMode','ND','ND',()=>S.dcp.nd=(S.dcp.nd+1)%4)+PB('tcasBtn','TCAS',{on:'TCAS'})}</div>`+
   ROT('range','RANGE',['10','20','40','80','160'],'20',[-80,-40,0,40,80],{w:96,r:30})+
   `<div class="col" style="gap:2px">${KB('sel','SEL',{v:selVal,d:selAdj,p:()=>{if(['MDA','DH'].includes(sw('selMode'))) S.dcp.minOn=!S.dcp.minOn}})+KB('hpa','HPA',{v:()=>S.dcp.std?'STD':String(S.dcp.qnh),d:(s,b)=>{if(!S.dcp.std) S.dcp.qnh=clamp(S.dcp.qnh+s*(b?10:1),940,1060)},p:()=>S.dcp.std=!S.dcp.std})}</div>`+
   ROT('selMode','',['MDA','DH','V1','VR','V2','V3'],'DH',[-100,-62,-20,15,55,92],{w:100,r:32,h:70,cy:44}))}
 ${PN('EICAS CONTROL PANEL (ECP)',['PRI','STAT','AIR','HYD','ELAC','ELDC','FUEL','FCTL','AICE','DOOR','ENG','CB'].map(p=>MB('e'+p,'',{ELAC:'ELEC AC',ELDC:'ELEC DC',FCTL:'F/CTL',AICE:'A/ICE',CB:'C/B'}[p]||p,()=>ecpPage(p))).join('')+MB('eDN','','DN',()=>{})+MB('eUP','','UP',()=>{}))}
 ${PN('RADAR',ROT('gain','GAIN',['-3','-2','-1','0','+1','+2','+3'],'0',[-105,-70,-35,0,35,70,105],{w:96,r:30})+PB('rdTiltPb','',{on:'TILT'})+PB('rdStab','',{on:'STAB',i:true})+PB('gcs','',{on:'GCS',i:true})+ROT('rdMode','',['OFF','TEST','MAP','WX'],'OFF',[-55,-18,18,55],{w:96,r:30})+KB('tilt','TILT',{v:()=>(S.tilt>=0?'UP ':'DN ')+Math.abs(S.tilt).toFixed(1),d:(s,b)=>S.tilt=clamp(Math.round((S.tilt+(s>0?.5:-.5))*2)/2,-15,15)}))}
 ${PN('TCAS · FREINS · TESTS',ROT('tcas','TCAS',['STBY','AUTO','TA'],'STBY',[-60,-25,10],{w:86})+MB('tcasTest','PTT','PTT',()=>toast('« TCAS SYSTEM TEST OK »'),'round')+TG3('askid','A-SKID','ARM','OFF','TEST','ARM')+MB('toConfig','T/O CONFIG TEST','TEST',toCfgTest,'round big')+MB('aural','AURAL TEST','TEST',()=>{sound('mw');sound('mc');toast('Test des alarmes sonores')},'round'))}
</div>
<div class="pLow" style="order:2">
 ${PN('MANETTES',`<div class="lever">
   ${TG('splr','SPOILERS','RETRACTED','EXTENDED','RETRACTED')}
   <div class="thr" data-tg="thr"><div class="v" id="tlaL">IDLE</div><input type="range" id="thrL" min="0" max="100" value="0" aria-label="Manette gauche"><div class="lbl">L</div></div>
   <div class="thr" data-tg="thr"><div class="v" id="tlaR">IDLE</div><input type="range" id="thrR" min="0" max="100" value="0" aria-label="Manette droite"><div class="lbl">R</div></div>
   <div class="col" style="gap:4px">${TG('fuelLevL','FUEL L','OPEN','CUTOFF','CUTOFF')}${TG('fuelLevR','FUEL R','OPEN','CUTOFF','CUTOFF')}</div>
 </div>${BR}<label class="note" style="display:flex;gap:6px;align-items:center;color:#dfe5ea"><input type="checkbox" id="thrLink" checked> manettes liées</label>${BR}`+MB('toga','TOGA','TOGA',togaBtn)+PB('spDisarm','',{top:'SPOILER',on:'DISARM'})+MB('audioCancel','','AUDIO CANCEL',()=>{S.mwOn=false;S.mcOn=false}))}
 ${PN('ECL · ATC · VOLETS',`<div class="col" style="gap:2px">${MB('ident','IDENT','IDENT',()=>{S.identT=18;toast('IDENT')},'round')+TG('atcSel','','ATC 1','ATC 2','ATC 1')}</div>
   <div class="col" style="gap:2px">${MB('kESC','','ESC',()=>eclKey('ESC'))+MB('kCL','','C/L',()=>eclKey('CL'))+MB('kSKIP','','SKIP',()=>eclKey('SKIP'))}</div>
   <div class="col" style="gap:2px">${MB('kUP','','△',()=>eclKey('UP'))+MB('kDN','','▽',()=>eclKey('DN'))+MB('kVALID','','VALID',()=>eclKey('VALID'))}</div>
   ${PB('elt','',{top:'ELT',on:'ON'})}
   <div class="ctl ww flapl" data-id="flaps" tabindex="0"><div class="lbl">FLAPS</div>${['0','1','2','3','FULL'].map(v=>`<button data-v="${v}">${v}</button>`).join('')}</div>`)}
 ${PN('TRIMS · FREIN DE PARC',RK('tDn','tUp','PITCH','DN','UP',()=>S.stab=clamp(Math.round(S.stab)-1,-2,10),()=>S.stab=clamp(Math.round(S.stab)+1,-2,10))+KB('rudTrim','RUDDER',{v:()=>S.rud?(S.rud<0?'NOSE L ':'NOSE R ')+Math.abs(Math.round(S.rud)):'0',d:s=>S.rud=clamp(Math.round(S.rud)+(s>0?1:-1),-10,10)})+MB('trimReset','RESET','RESET',()=>S.rud=0,'round')+ROT('pbrake','PULL & TURN',['OFF','ON'],'ON',[0,90],{w:92,cx:40,r:28}))}
</div>
<div class="col" style="order:1">
 <div class="pnl" data-id="MCDU" id="mcduBox"><div class="pt">MCDU (FMS)</div><div class="mcdu" style="max-width:none">
  <div class="mscr"><div class="lsk">${[1,2,3,4,5,6].map(i=>`<button data-l="L${i}">—</button>`).join('')}</div><div id="mcduScr"></div><div class="lsk">${[1,2,3,4,5,6].map(i=>`<button data-l="R${i}">—</button>`).join('')}</div></div>
  <div class="cduAnn"><span class="cduExec">EXEC</span></div>
  <div class="mk mkF">${['INIT REF','RTE','CLB','CRZ','DES','','MENU','LEGS','DEP ARR','HOLD','PROG','EXEC'].map(k=>k?`<button data-k="${k}" class="${k=='EXEC'?'kx':''}">${k.replace(' ','<br>')}</button>`:'<i></i>').join('')}</div>
  <div class="mkB">${[['N1 LIMIT','FIX',''],['PREV PAGE','NEXT PAGE',''],['1','2','3'],['4','5','6'],['7','8','9'],['.','0','+/-']].map((row,r)=>row.map(k=>k?`<button data-k="${k}" class="${/^[0-9.+]/.test(k)?'kn':'kf'}">${k.replace(' ','<br>')}</button>`:'<i></i>').join('')+'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(r*5,r*5+5).split('').concat(r==5?['Z','SP','DEL','/','CLR']:[]).slice(r==5?1:0,r==5?6:5).map(k=>`<button data-k="${k}" class="kl">${k}</button>`).join('')).join('')}</div>
  <div class="cduAnn2"><span class="cduMsg">MSG</span><span>OFST</span><span>DSPY</span><span>FAIL</span></div>
 </div></div>
 ${PN('RADIO TUNING UNIT (RTU 1)','<div id="rtuScr"></div>'+['COM','NAV','ADF'].map(k=>MB('r'+k,k,k,()=>S.rtu.sel=k,'round')).join('')+MB('rATC','ATC','ATC',()=>S.rtu.sel='ATC','round')+MB('rXFR','XFR','XFR',rtuXfr,'round')+MB('rUTIL','UTIL','UTIL',rtuUtil,'round')+KB('rKn','TUNE',{v:()=>S.rtu.sel,d:rtuTune}))}
</div></div>`;

// ---------- Pilotage ----------
$('#v-fly').innerHTML = `<div class="row" style="flex-wrap:nowrap;align-items:stretch">
 ${PN('MINI-MANCHE',`<div class="ctl" data-id="stick" style="width:150px"><div class="lbl">Glisser · ou flèches</div><div class="stick" id="stick"><i></i></div></div>`)}
 ${PN('POUSSÉE',`<div class="lever"><div class="thr" data-tg="thr"><div class="v" id="tlaL2">IDLE</div><input type="range" id="thrL2" min="0" max="100" value="0"><div class="lbl">L</div></div><div class="thr" data-tg="thr"><div class="v" id="tlaR2">IDLE</div><input type="range" id="thrR2" min="0" max="100" value="0"><div class="lbl">R</div></div></div>`+MB('toga','TOGA','TOGA',togaBtn))}
 ${PN('SOL',MB('brk','FREINS','MAINTENIR',()=>{})+`<div class="ctl ww flapl" data-id="flaps"><div class="lbl">FLAPS</div>${['0','1','2','3','FULL'].map(v=>`<button data-v="${v}">${v}</button>`).join('')}</div><div class="ctl ww gearl" data-id="gear"><div class="lbl">GEAR</div><div class="gl"><span data-g="0">NL</span><span data-g="1">L</span><span data-g="2">R</span></div><button data-v="UP">UP</button><button data-v="DOWN">DOWN</button></div>`)}
</div>
<div class="gBox" style="background:#2b3036;color:#e8ecef;border-color:#3a4048"><h4>Clavier</h4><p><kbd>↑</kbd> cabrer · <kbd>↓</kbd> piquer · <kbd>←</kbd><kbd>→</kbd> gauchissement (appui bref ou maintenu) · <kbd>W</kbd><kbd>X</kbd> palonnier gauche / droite · <kbd>F</kbd> sortir les volets d'un cran · <kbd>R</kbd> rentrer d'un cran · <kbd>F1</kbd> volets 1 · <kbd>F2</kbd> volets 2 · <kbd>F3</kbd> volets 3 · <kbd>F4</kbd> volets FULL · <kbd>F5</kbd> manettes IDLE · <kbd>F6</kbd> réduire · <kbd>F7</kbd> augmenter · <kbd>F8</kbd> plein gaz (cran T/O) · <kbd>B</kbd> freins · <kbd>G</kbd> train · <kbd>T</kbd> TOGA · <kbd>P</kbd> pause.</p>
<p style="font-size:13px;color:#b8c2cc">Commandes électriques en loi normale simplifiée : le manche commande un taux de tangage et de roulis, l'avion garde son assiette et son inclinaison manche lâché. Modèle de vol volontairement simple : il sert à dérouler les procédures, pas à évaluer le pilotage.</p></div>`;

// ---------- Interactions ----------
let explore=false, selId=null;
// Une action sur une commande est décrite par un objet (transmissible en session à deux)
function ctlAct(el,z,ev){
  const id=el.dataset.id; if(!CT[id] && !['MCDU','stick'].includes(id)) return;
  showGuide(id);
  audioInit();
  if(explore) setTimeout(()=>showPop(el,id,ev),0);
  const r=el.getBoundingClientRect();
  const d={id,z:z||'',v:(ev.target.dataset&&ev.target.dataset.v)||'',fx:ev.clientX?(ev.clientX-r.left)/r.width:.9,fy:ev.clientY?(ev.clientY-r.top)/r.height:.3,shiftKey:!!ev.shiftKey};
  if(CT[id]&&CT[id].k=='sw'&&ev.button===0&&!el.classList.contains('hid3')) d.dir=1;
  if(el.classList.contains('spring')){ el.classList.add('flick'); setTimeout(()=>el.classList.remove('flick'),350); }
  route(d);
}
// retour immédiat sur le clic : coche verte si c'est la bonne action dans l'ordre, croix rouge « Ce n'est pas ça » sinon
let LASTPT={x:innerWidth/2,y:innerHeight/2,t:0};
addEventListener('pointerdown',e=>{ LASTPT={x:e.clientX,y:e.clientY,t:performance.now()}; },true);
function clickMark(ok){ const m=document.createElement('div'); m.className='ckMark '+(ok?'ok':'ko'); m.innerHTML=ok?'<b>✓</b>':'<b>✗</b><span>Ce n\'est pas ça</span>';
  m.style.left=(LASTPT.x+14)+'px'; m.style.top=(LASTPT.y-16)+'px'; document.body.appendChild(m); setTimeout(()=>m.classList.add('out'),ok?650:1500); setTimeout(()=>m.remove(),ok?1000:1900); }
function clickCheck(id){ try{ if(!window.VD||!VD.expectIds) return; if(performance.now()-LASTPT.t>900) return; const ex=VD.expectIds(); if(!ex) return; const b=String(id).replace(/R$/,''); const ok=ex.includes(id)||ex.includes(b); clickMark(ok); if(ok&&VD.anticipate) VD.anticipate(id); if(!ok&&VD.rv) VD.rv.errs++; }catch(e){} }
function route(d){ if(d&&d.id&&!d.fromNet) clickCheck(d.id); if(window.NET&&NET.conn&&(VD.role=='PM'||VD.role=='PF')&&window.pilotReach) pilotReach(VD.role,[d.id]); if(window.NET&&NET.guest){ NET.send({t:'ctl',d}); return; } doCtl(d); if(window.VD) VD.onUser(d.id); }
function doCtl(d){
  const id=d.id, ct=CT[id];
  if(id=='flaps'&&(!d.v||d.v==sw('flaps')||d.dir)){ const fl=['0','1','2','3','FULL'], i=fl.indexOf(sw('flaps')); let st=d.dir||1; if(!d.noBounce&&(i+st>4||i+st<0)) st=-st; d.v=fl[clamp(i+st,0,4)]; }
  if(id=='gear'||id=='flaps'){ if(d.v) leverSet(id,d.v); return; }
  if(!ct) return;
  if(ct.k=='sw'){ const p=ct.p, i=p.indexOf(sw(id)); let st=d.dir?d.dir:(d.fx<.42?-1:1); if(d.dir&&(i+st<0||i+st>p.length-1)) st=-st; const ni=clamp(i+st,0,p.length-1); if(ni!=i){ setC(id,p[ni]); swChange(id,p[i],p[ni]); sound('click'); } }
  else if(ct.k=='tg'){ const p=ct.p, i=p.indexOf(sw(id)); const ni = p.length==2 ? 1-i : clamp(i+((ct.h?d.fx<.5:d.fy<.5)?1:-1),0,2); if(ni!=i){ setC(id,p[ni]); swChange(id,p[i],p[ni]); sound('click'); } }
  else if(ct.k=='pb'){ const o=PBX[id]; if(o.act) o.act(); else setC(id,!pb(id)); pbChange(id); sound('click'); }
  else if(ct.k=='mb'){ ACT[id]&&ACT[id](d); }
  else if(ct.k=='kn'){ const k=KN[id]; if(d.z=='-') k.d(-1,d.shiftKey); else if(d.z=='+') k.d(1,d.shiftKey); else if(k.p) k.p(); }
}
document.addEventListener('click',ev=>{
  if(ev.target.closest('#pop')) return;
  const pt=ev.target.closest('.pt[data-p]');
  if(pt){ const k='P:'+pt.dataset.p; if(G[k]){ showGuide(k); if(explore) showPop(pt,k); } return; }
  const el=ev.target.closest('.ctl,[data-g]');
  if(!el){ if(explore) hidePop(); return; }
  if(el.dataset.g && !el.dataset.id){ const k=screenRegion(el,ev)||el.dataset.g; showGuide(k); if(explore||el.closest('#ckSvg')) showPop(el,k,ev); return; }
  if(el.dataset.id=='MCDU') return;
  ctlAct(el, ev.target.dataset.z, ev);
});
document.addEventListener('wheel',ev=>{ const el=ev.target.closest('.kn'); if(!el) return; ev.preventDefault(); route({id:el.dataset.id,z:ev.deltaY<0?'+':'-',shiftKey:ev.shiftKey}); showGuide(el.dataset.id); },{passive:false});
document.addEventListener('contextmenu',ev=>{ const el=ev.target.closest('.ctl[data-id]'); if(!el) return; const id=el.dataset.id, ct=CT[id]; if(!ct&&id!='flaps') return; ev.preventDefault();
  // clic droit : rotacteur et levier des volets dans l'autre sens, bouton rotatif d'un cran en arrière
  if(id=='flaps') { audioInit(); route({id,z:'',v:'',dir:-1,fx:.5,fy:.5}); return; }
  if(ct.k=='sw'){ audioInit(); showGuide(id); route({id,z:'',v:'',dir:-1,fx:.1,fy:.5}); return; }
  if(ct.k=='kn'){ audioInit(); route({id,z:'-',shiftKey:ev.shiftKey}); return; } });
document.addEventListener('wheel',ev=>{ const el=ev.target.closest('[data-id="flaps"]'); if(!el) return; ev.preventDefault(); route({id:'flaps',z:'',v:'',dir:ev.deltaY>0?1:-1,fx:.5,fy:.5}); },{passive:false});
function leverSet(id,v){
  if(id=='gear'){ S.gearLever=v; if(v=='UP'&&S.ac.gnd) toast('Train : verrou sol (avion au sol)'); return; }
  const prev=sw('flaps'); setC('flaps',v);
  if(v=='1') S.flap1F = S.ac.gnd || prev=='2'||prev=='3'||prev=='FULL';
}
function swChange(id,from,to){
  if(id=='engSel' && ['A','B','A+B'].includes(to)) S.page='ENG';
  if(id=='apuPwr' && to=='ON' && !P.dc) toast('APU : pas d\'alimentation DC (batterie OFF)');
  if(id=='range') S.dcp.range=+to;
  if(id=='gain') S.gain=+to;
  if(id=='atcSel') S.xpdr.side=to=='ATC 1'?1:2;
}
function pbChange(id){ }
PBX.apuStart.act=()=>{ if(S.apu.st=='ready'){S.apu.st='start';} else if(S.apu.st=='bite') toast('APU IN BITE : attendre la fin du test'); else if(S.apu.st=='off') toast('APU : PWR/FUEL sur ON d\'abord'); };
PBX.apuStart.get=()=>({t:false,b:S.apu.st=='avail'||S.apu.st=='ready',cls:S.apu.st=='ready'?'a':'g'});
PBX.gpu.get=()=>({t:pb('gpu')&&S.gpuAv,b:S.gpuAv,cls:'g',tcls:'w'});
PBX.gpuDc.act=()=>{}; PBX.gpuDc.get=()=>({t:false,b:S.gpuAv,cls:'g'});
for(const i of [0,1]){ const id=i?'eng2Start':'eng1Start';
  PBX[id].act=()=>{ const e=E[i]; if(sw('engSel')=='OFF'){toast('Sélecteur ENG START sur OFF');return;} if(e.lit){toast('Moteur déjà allumé');return;}
    const p=i?S.air.stR:S.air.stL; if(!e.starter && p<12) toast('Pas d\'air dans le circuit 10TH côté '+(i?'droit (ISOL ?)':'gauche')); e.starter=!e.starter; };
  PBX[id].get=()=>({t:false,b:E[i].starter,cls:'g'}); }
for(const [id,i] of [['fireL',0],['fireR',1]]){ PBX[id].act=()=>{S.fireH[i]=!S.fireH[i];}; PBX[id].get=()=>({t:S.fireH[i],b:S.fail[i?'fireR':'fireL']||S.testFireT>0,cls:'r',tcls:'w'}); }
for(const [id,n] of [['btl1',0],['btl2',1]]){ PBX[id].act=()=>{ const side=S.fireH[0]?0:S.fireH[1]?1:-1; if(side<0||!S.btl[n]) return; S.btl[n]=false; S.fail[side?'fireR':'fireL']=false; toast('Bouteille '+(n+1)+' percutée côté '+(side?'droit':'gauche')); };
  PBX[id].get=()=>({t:false,b:(S.fireH[0]||S.fireH[1])&&S.btl[n],cls:'a'}); }
PBX.mc.act=()=>{S.mcOn=false;}; PBX.mc.get=()=>({t:S.mcOn&&blink(),b:S.mcOn&&blink(),cls:'a'});
PBX.mw.act=()=>{S.mwOn=false;}; PBX.mw.get=()=>({t:S.mwOn&&blink(),b:S.mwOn&&blink(),cls:'r'});
PBX.stallL.get=()=>({t:S.ac.stall&&!S.ac.gnd,b:false,cls:'r'});
PBX.gpwsL.get=()=>({t:false,b:false}); PBX.gsL.get=()=>({t:false,b:false});
PBX.navSrc.act=()=>{ S.dcp.navSrc=S.dcp.navSrc=='FMS'?'VOR':'FMS'; if(S.fcp.lat=='NAV') setLat('HDG'); }; PBX.navSrc.get=()=>({t:false,b:true,txt:S.dcp.navSrc=='FMS'?'FMS':'VOR 1',cls:'c'});
for(const [id,list] of [['brg1',['OFF','VOR 1','ADF 1']],['brg2',['OFF','VOR 2','ADF 2']]]){ PBX[id].act=()=>{ const i=list.indexOf(S.c[id]); S.c[id]=list[(i+1)%3]; }; PBX[id].get=()=>({b:S.c[id]!='OFF',txt:S.c[id]=='OFF'?'':S.c[id],cls:'c'}); }
PBX.tcasBtn.act=()=>S.dcp.tcas=!S.dcp.tcas; PBX.tcasBtn.get=()=>({b:S.dcp.tcas,cls:'c'});
reg('terrR','pb','TERR',null,false); PBX.terrR={on:'TERR',act:()=>S.dcp.terrR=!S.dcp.terrR,get:()=>({b:!!S.dcp.terrR,cls:'c'})};
PBX.terr.act=()=>S.dcp.terr=!S.dcp.terr; PBX.terr.get=()=>({b:S.dcp.terr,cls:'c'});
PBX.bFD1.get=()=>({b:S.fcp.fd1,cls:'g'}); PBX.bFD1.act=()=>{S.fcp.fd1=!S.fcp.fd1;};
PBX.bFD2.get=()=>({b:S.fcp.fd2,cls:'g'}); PBX.bFD2.act=()=>{S.fcp.fd2=!S.fcp.fd2;};
PBX.bAP.get=()=>({b:S.fcp.ap,cls:'g'}); PBX.bAP.act=apBtn;
const blink=()=>Math.floor(performance.now()/450)%2==0;

// ---------- Logique FCP ----------
function fdOn(){ if(!S.fcp.fd1&&!S.fcp.fd2){S.fcp.fd1=S.fcp.fd2=true;} }
function setLat(m){ fdOn(); S.fcp.lat = (S.fcp.lat==m && m!='HDG')?'ROLL':m; if(S.fcp.lat=='HDG'&&S.fcp.latArm!='LOC') S.fcp.latArm=''; }
function setVert(m,f){ fdOn(); if(S.ac.gnd&&m!='TOGA'){ toast('Mode vertical : avion au sol'); } f&&f(); S.fcp.vert=m; }
function appBtn(){ fdOn(); S.fcp.latArm='LOC'; S.fcp.vertArm2='GS'; }
function navBtn(){ fdOn(); if(S.dcp.navSrc=='FMS'){ if(!S.fms.act){toast('Pas de route FMS active (RTE → ACTIVATE → EXEC)');return;} S.fcp.lat='NAV'; S.fcp.latArm=''; }
  else { S.fcp.latArm='VOR'; toast('NAV sur VOR : armement seul, guidage VOR non simulé'); } }
function iasBtn(){ const f=S.fcp; if(['IAS','CLB','DES'].includes(f.vert)){ f.vert = S.ac.vs>100?'CLB':'DES'; } else setVert('IAS',()=>f.spd=Math.round(S.ac.ias)); }
function wheel(s){ const f=S.fcp; if(f.vert=='VS') f.vs=clamp(f.vs+s*100,-6000,6000); else if(['IAS','CLB','DES'].includes(f.vert)) f.spd=clamp(f.spd-s,100,340); else if(f.vert=='PITCH') f.pitchHold+=s*.5; }
function fdStby(){ Object.assign(S.fcp,{lat:'',vert:'',latArm:'',vertArm:'',vertArm2:''}); apOff(false); }
function apBtn(){ if(S.fcp.ap){ apOff(true); return; } if(S.ac.gnd){toast('PA : non engageable au sol');return;}
  fdOn(); if(!S.fcp.lat) S.fcp.lat='ROLL'; if(!S.fcp.vert){S.fcp.vert='PITCH';S.fcp.pitchHold=S.ac.pitch;} S.fcp.ap=true; }
function togaBtn(){ audioInit(); fdOn(); Object.assign(S.fcp,{lat:'TOGA',vert:'TOGA',togaHdg:S.ac.hdg,latArm:''}); S.togaGA=!S.ac.gnd; apOff(false); showGuide('toga'); }
function chronoBtn(k){ if(typeof k!='string') k='chrono'; if(!S[k]) S[k]={run:false,t:0,shown:false}; const c=S[k]; if(!c.shown){c.shown=true;c.run=true;c.t=0;} else if(c.run) c.run=false; else {c.shown=false;c.t=0;} }
// T/O CONFIG : bouton à maintenir — les messages (et le MASTER WARNING) disparaissent dès qu'on le relâche
function toCfgTest(d){ const h=d&&d.hold;
  if(h===0){ S.toCfgHold=false; S._toCfgUp=performance.now(); S.toCfgT=0; S.noToCfgT=0; return; }
  if(h!==1&&performance.now()-(S._toCfgUp||0)<600) return; // clic qui suit un relâchement : déjà traité
  const ok=toConfigCheck(); S.toCfgOk=ok; if(h===1) S.toCfgHold=true; const t=h===1?999:3; if(ok){ S.toCfgT=t; S.noToCfgT=0; } else { S.noToCfgT=t; S.toCfgT=0; } }
(function(){ let on=false; const up=()=>{ if(!on) return; on=false; route({id:'toConfig',hold:0}); };
  document.addEventListener('pointerdown',e=>{ if(e.button!==0) return; const el=e.target.closest&&e.target.closest('[data-id="toConfig"]'); if(!el) return; on=true; audioInit(); route({id:'toConfig',hold:1}); },true);
  ['pointerup','pointercancel','blur'].forEach(t=>window.addEventListener(t,up,true)); })();
function fireTest(){ S.testFireT=3; }
function brgTo(p){ return wrap360(Math.atan2(p.x-S.ac.x,p.y-S.ac.y)/D2R); }
function ecpPage(p){ if(p=='DOOR'&&S.page=='DOOR'){ toggleDoors(); return; } if(p=='PRI'){ S.msgs.filter(m=>m.c=='a').forEach(m=>S.boxA.add(m.t)); return; } if(p=='STAT'&&S.page=='STAT'){ S.msgs.filter(m=>m.c=='w').forEach(m=>S.boxW.add(m.t)); return; } S.page=p; }
function toggleDoors(){ if(!S.ac.gnd&&!S.doorOpen) return; S.doorOpen=!S.doorOpen; sound('click'); if(typeof toast=='function') toast(S.doorOpen?'Portes OUVERTES':'Portes FERMÉES (passager, service, soute)'); }
// clic sur le schéma de la page DOORS = même effet que la 2e pression sur DOOR
document.addEventListener('click',e=>{ const t=e.target&&e.target.closest&&e.target.closest('[data-door]'); if(t) route({id:'eDOOR'}); });
function selVal(){ const m=sw('selMode'); if(m=='MDA') return 'MDA '+S.dcp.mda; if(m=='DH') return 'DH '+S.dcp.dh; return m+' '+(S.spd[m.toLowerCase()]||'---'); }
function selAdj(s,b){ const m=sw('selMode'); if(m=='MDA') S.dcp.mda=clamp(S.dcp.mda+s*(b?100:10),0,9990); else if(m=='DH') S.dcp.dh=clamp(S.dcp.dh+s*(b?100:10),0,990); else { const k=m.toLowerCase(); S.spd[k]=clamp((S.spd[k]||120)+s*(b?10:1),80,250); } }

// ---------- RTU ----------
function rtuXfr(){ const r=S.rtu; if(r.sel=='ATC'){ S.xpdr.code='2000'; return; } const k=r.sel.toLowerCase(); r[k].reverse(); }
function rtuUtil(){ const r=S.rtu; if(r.sel=='ATC') S.xpdr.mode=S.xpdr.mode=='STBY'?'AUTO':'STBY'; else if(r.sel=='COM'){ r.sq=!r.sq; toast('Squelch '+(r.sq?'ON':'OFF')); } else if(r.sel=='NAV') toast('DME HOLD'); }
function rtuTune(s,b){ const r=S.rtu;
  if(r.sel=='ATC'){ let c=S.xpdr.code.split('').map(Number); const i=b?1:3; c[i]+=s; for(let j=i;j>=0;j--){ if(c[j]>7){c[j]=0;if(j)c[j-1]++;} if(c[j]<0){c[j]=7;if(j)c[j-1]--;} } S.xpdr.code=c.map(x=>clamp(x,0,7)).join(''); return; }
  const k=r.sel.toLowerCase(), st={com:[.025,1,118,136.975,3],nav:[.05,1,108,117.95,2],adf:[.5,10,190,1750,1]}[k];
  let v=parseFloat(r[k][1])+s*(b?st[1]:st[0]); if(v>st[3]) v=st[2]; if(v<st[2]) v=st[3]; r[k][1]=v.toFixed(st[4]); }

// ---------- Manettes & manche ----------
function bindThr(a,b){ const L=$(a), R=$(b);
  const on=(i,el)=>{ const v=el.value/100; if($('#thrLink').checked){ S.thr[0]=S.thr[1]=v; } else S.thr[i]=v; showGuide('thr'); if(window.NET) NET.dirtyThr=true; if(window.VD) VD.onUser('thr'); };
  L.addEventListener('input',()=>on(0,L)); R.addEventListener('input',()=>on(1,R)); }
bindThr('#thrL','#thrR'); bindThr('#thrL2','#thrR2');
G.thr={t:"Manettes de poussée",d:"Pas d'auto-manette : le PF affiche la poussée à la main en amenant le N1 sur le bug (TO, FLX ou GA). Le repère « N1 TLA » sur l'indicateur N1 donne le N1 correspondant à la position de la manette. 1 % de N1 ≈ 5 kt en palier.",u:"Décollage : TOGA puis poussée FLX (« THRUST SET »). Croisière : N1 CRZ de la page N1 LIMIT une fois M0.74 atteint. BEFORE START : THRUST LEVERS IDLE.",w:"PF"};
G.stick={t:"Mini-manche (sidestick)",d:"Commandes de vol électriques type NORMAL LAW Airbus : le manche commande le facteur de charge en profondeur et le taux de roulis en gauchissement, avec auto-trim. Spoilers tout ou rien. Alarme de survitesse VMO/MMO/VFE/VLE.",u:"Rotation à VR vers 15°. Un mouvement franc déconnecte le PA.",w:"PF"};
G.pbrake=G.pbrake; G.brk={t:"Freins de roues",d:"Maintenir la touche B (ou le bouton) pour freiner.",u:"Essai des freins dans les premiers mètres du roulage.",w:"PF/CDB"};
(function stickPad(){ const el=$('#stick'), k=el.querySelector('i'); let dn=false;
  const mv=e=>{ const r=el.getBoundingClientRect(); S.stick.x=clamp(((e.clientX-r.left)/r.width-.5)*2,-1,1); S.stick.y=clamp(((e.clientY-r.top)/r.height-.5)*2,-1,1); };
  el.addEventListener('pointerdown',e=>{dn=true;S.stickDrag=true;el.setPointerCapture(e.pointerId);mv(e);});
  el.addEventListener('pointermove',e=>{if(dn)mv(e);});
  const up=()=>{dn=false;S.stickDrag=false;S.stick.x=S.stick.y=0;}; el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
  $$('[data-id="brk"]').forEach(b=>{ b.addEventListener('pointerdown',()=>S.keys.b=true); b.addEventListener('pointerup',()=>S.keys.b=false); b.addEventListener('pointerleave',()=>S.keys.b=false); });
})();
const typing=()=>S.mcduFocus;
document.addEventListener('keydown',e=>{
  if(e.target.tagName=='INPUT'&&e.target.type!='range') return;
  if(typing()){ mcduKey(e); return; }
  const k=e.key.length==1?e.key.toLowerCase():e.key; S.keys[k]=true;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','PageUp','PageDown'].includes(e.key)) e.preventDefault();
  const th=d=>{ S.thr=S.thr.map(v=>clamp(v+d,0,1)); };
  if(k=='PageUp'||k=='+') th(.02); if(k=='PageDown'||k=='-') th(-.02);
  if(k==' ' && window.VD && VD.on){ VD.markSaid(); return; }
  if(k=='g') route({id:'gear',v:S.gearLever=='UP'?'DOWN':'UP'});
  // volets : F = 0 (rentrés), F1 = 1, F2 = 2, F3 = 3, F4 = FULL
  // volets : F = sortir d'un cran, R = rentrer d'un cran ; F1…F4 = cran direct (F1 = 1 … F4 = FULL)
  if(k=='f'||k=='r'){ e.preventDefault(); route({id:'flaps',z:'',v:'',dir:k=='f'?1:-1,fx:.5,fy:.5,noBounce:1}); }
  const FK={F1:'1',F2:'2',F3:'3',F4:'FULL'}; if(FK[k]){ e.preventDefault(); route({id:'flaps',v:FK[k]}); }
  // manettes : F5 ralenti, F6 réduit par cran, F7 augmente par cran, F8 plein gaz
  if(['F5','F6','F7','F8'].includes(k)){ e.preventDefault(); if((k=='F5'||k=='F8')&&window.CK&&CK.setThrDetent){ CK.setThrDetent(k=='F5'?'IDLE':'T/O'); } else { if(k=='F5') S.thr=[0,0]; if(k=='F8') S.thr=[1,1]; if(k=='F6') th(-.05); if(k=='F7') th(.05); S.thrDet=null; if(window.NET) NET.dirtyThr=true; if(window.VD&&VD.onUser) VD.onUser('thr'); } }
  if(k=='t') route({id:'toga'}); if(k=='p') togglePause();
  if((k=='PageUp'||k=='+'||k=='PageDown'||k=='-') && window.NET) NET.dirtyThr=true;
});
document.addEventListener('keyup',e=>{ const k=e.key.length==1?e.key.toLowerCase():e.key; S.keys[k]=false; });

// ---------- Rafraîchissement des panneaux ----------
let ctlEls=[];
function cacheCtls(){ ctlEls=$$('.ctl[data-id]').map(el=>({el,id:el.dataset.id,pos:el.querySelector('.pos'),knob:el.querySelector('.knob i'),t:el.querySelector('.box .t'),b:el.querySelector('.box .b'),val:el.querySelector('.val')})); }
const LIT_ON = {OPEN:'w',ON:'w',MAN:'a',DISCH:'a',PUSHED:'r',FMS:'c',TCAS:'c',TERR:'c',FD1:'g',FD2:'g',AP:'g',DISARM:'a',MUTED:'w',LDG:'a','FLAPS OVRD':'a',START:'w',OVRD:'a'};
function refreshPanels(){
  const dc=P.dc, test=sw('annLt')=='TEST'&&dc;
  for(const c of ctlEls){ const ct=CT[c.id]; if(!ct) continue;
    if(ct.k=='sw'){ const i=ct.p.indexOf(S.c[c.id]); if(c.knob) c.knob.style.transform=`rotate(${(ANG[c.id]||[])[i]||0}deg)`; }
    else if(ct.k=='tg'){ const i=ct.p.indexOf(S.c[c.id]); if(c.el.dataset.p!=i) c.el.dataset.p=i; }
    else if(ct.k=='pb'){ const o=PBX[c.id]; let g=o.get?o.get():{t:false,b:pb(c.id)};
      let bt = g.txt || (g.b?(o.on||'ON'):(o.off||o.on||'ON'));
      c.b.textContent=bt;
      const bl = test || (dc && (g.b || !!o.off));
      c.b.className='b '+(bl?(g.cls||LIT_ON[bt]||'w'):'');
      if(o.off && !g.b && dc && !test) c.b.className='b w';
      c.t.className='t '+((test||(dc&&g.t))?(g.tcls||g.cls||(o.top=='AVAIL'?'g':o.top=='FIRE'?'r':'a')):'');
      // rétroéclairage façon MAT-FC (vidéos) : voyants de position (OPEN / CLSD…) éclairés dès que l'avion est alimenté en courant alternatif
      if(c.ovh===undefined) c.ovh=!!c.el.closest('#v-ovh');
      // robinets de prélèvement (comme au simulateur MAT-FC) : L et R affichent CLSD, allumé quand le robinet est fermé ;
      // APU LCV et ISOL affichent OPEN, allumé quand le robinet est ouvert
      const VCL={b10L:1,b10R:1,b14L:1,b14R:1}, VOP={apuLcv:1,b10Iso:1,b14Iso:1};
      if(VCL[c.id]||VOP[c.id]){ const open=!!g.b; c.b.textContent=VCL[c.id]?'CLSD':'OPEN'; c.b.className='b'; if(c.t) c.t.className='t';
        const lit3=test||(dc&&(VCL[c.id]?!open:open)); if(c.ovh===undefined) c.ovh=!!c.el.closest('#v-ovh'); if(c.bk!==lit3){ c.bk=lit3; c.el.classList.toggle('bk',lit3); } c.el.classList.add('vlv'); continue; }
      if(c.ovh){ const lit = test || (o.off ? (P.ac && !(c.id=='b14Iso'&&!g.b)) : (dc && (g.b||g.t) && !['c'].includes(g.cls))) || (c.id=='apuStart'&&dc&&S.apu.st=='start');
        if(c.bk!==lit){ c.bk=lit; c.el.classList.toggle('bk',lit); } } }
    else if(ct.k=='kn'){ c.val.textContent=KN[c.id].v(); }
  }
  $$('[data-id="flaps"] button').forEach(b=>b.classList.toggle('on',b.dataset.v==sw('flaps')));
  $$('[data-id="gear"]').forEach(g=>{ g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v==S.gearLever));
    g.querySelectorAll('span').forEach(s=>s.className=!dc?'':S.gearPos>.99?'g':S.gearPos>.01?'r':''); });
  const tla=i=>S.thr[i]<.02?'IDLE':(22+S.thr[i]*76).toFixed(1);
  for(const [a,b,i] of [['#thrL','#tlaL',0],['#thrR','#tlaR',1],['#thrL2','#tlaL2',0],['#thrR2','#tlaR2',1]]){ const el=$(a); if(document.activeElement!==el) el.value=Math.round(S.thr[i]*100); $(b).textContent=tla(i); }
  const r=S.rtu, row=(k,a,b)=>(r.sel==k?'▶':' ')+k.padEnd(4)+a.padStart(8)+'  '+b.padStart(8);
  $('#rtuScr').textContent = dc ? [row('COM',r.com[0],r.com[1]),row('NAV',r.nav[0],r.nav[1]),row('ADF',r.adf[0],r.adf[1]),(r.sel=='ATC'?'▶':' ')+'ATC'+String(S.xpdr.side).padEnd(2)+S.xpdr.code.padStart(7)+'  '+S.xpdr.mode.padStart(8)].join('\n') : '\n\n\n';
  $('#stick i').style.transform=`translate(${S.stick.x*40}px,${S.stick.y*40}px)`;
  document.querySelectorAll('.chrD').forEach(e=>{ const c=S[e.dataset.k]; const v=c&&c.shown?pad(Math.floor(c.t/60),2)+':'+pad(Math.floor(c.t)%60,2):'CHR'; if(e.textContent!==v) e.textContent=v; e.classList.toggle('run',!!(c&&c.run)); });
  const ck=$('#clockCdb'); if(ck){ const t=Math.floor(S.chrono.t); ck.textContent=utcStr().slice(0,5); }
  if(S.cvrT>0) S.cvrT-=.1; if(S.testFireT>0) S.testFireT-=.1; if(S.identT>0) S.identT-=.1;
}

// ---------- Navigation, vue d'ensemble, fiche fonction ----------
let curLes=null, lesStep=0, curView='home';
let PROG={les:{},games:{}};
try{ PROG=Object.assign(PROG,JSON.parse(localStorage.getItem('cbjProg')||'{}')); const old=JSON.parse(localStorage.getItem('cbjLes')||'{}'); Object.assign(PROG.les,old); }catch(e){}
let lesDone=PROG.les;
function saveProg(){ try{ localStorage.setItem('cbjProg',JSON.stringify(PROG)); }catch(e){} if(window.cloudPush) cloudPush(); }
const VIEWS={
 home:["Vue d'ensemble","Le poste de pilotage","Cliquez sur une zone du cockpit pour y travailler. Les écrans PFD, ND et EICAS restent affichés en permanence."],
 ovh:["Zone du poste","Plafonnier","Transfert, hydraulique, APU, pressurisation, électricité, feu, carburant, démarrage, feux extérieurs, air et anti-givrage."],
 main:["Zone du poste","Auvent & planche de bord","Alarmes MASTER, FCP du pilote automatique, train d'atterrissage, steering."],
 ped:["Zone du poste","Pupitre central","DCP, ECP, MCDU, RTU, manettes et carburant, check-list électronique, volets, trims, radar."],
 fly:["Zone du poste","Pilotage","Mini-manche, poussée, freins, volets et train à portée de main pour le vol."],
 lessons:["Apprendre","Leçons guidées","Chaque leçon place l'avion dans la bonne configuration, surligne en magenta la commande à actionner et avance toute seule. PM en place gauche, PF en place droite."],
 crew:["Apprendre","L'équipage : qui fait quoi ?","Le cockpit se pilote à deux. Comprenez les rôles CDB / OPL et PF / PM, puis testez-vous avec quatre jeux tirés du mémento."],
 save:["Séance","Ma sauvegarde","Votre progression est gardée automatiquement dans ce navigateur. Pour la garder ailleurs ou la passer sur un autre ordinateur, téléchargez un fichier de sauvegarde."],
 guide:["Apprendre","Toutes les fonctions","Cherchez une commande ou un écran : la fiche s'ouvre à droite et la commande est montrée dans sa zone."],
 vd:["Entraînement","Vol développé PF / PM","Choisissez votre rôle : l'ordinateur joue l'autre pilote, annonce à voix haute et agit en cabine. Vous faites vos actions au bon moment et vos annonces à voix haute."],
 tko:["Entraînement","S'entraîner au décollage","Rejeu du décollage filmé au simulateur MAT-FC, de l'alignement à 6 000 ft : dites la litanie PF / PM au bon moment, seul ou à deux."],
 net:["Entraînement à deux","Session à deux","Chacun sur son ordinateur : l'un crée la session et donne le code, l'autre le rejoint. Chacun choisit PF ou PM."],
 ios:["Séance","Poste instructeur","Placez l'avion à n'importe quelle étape du vol pour vous entraîner seul, et injectez des pannes."],
 help:["Séance","Aide","Comment manipuler les commandes et ce qui est simulé."]};
// enveloppe sombre + retour pour les zones
// ---------- Zones à taille réelle : maquette fixe mise à l'échelle, zoom intelligent ----------
const DZW={ovh:1186,main:1385,ped:1256,fly:900};   // largeur de la maquette (proportions du poster)
const ZS={ovh:null,main:null,ped:null,fly:null}; // null = zone entière ajustée à l'écran ; sinon zoom fixé
for(const v of ZONES){ const s=$('#v-'+v); s.innerHTML=`<div class="bay" data-zv="${v}"><div class="dz" style="width:${DZW[v]}px">${s.innerHTML}</div></div>`; }
const DZH={};
function zFit(v){ const b=$('#v-'+v+' .bay'); if(!b) return 1; const dz=b.querySelector('.dz');
  if(!DZH[v]&&dz.offsetParent){ const z0=dz.style.zoom; dz.style.zoom=1; DZH[v]=dz.offsetHeight; dz.style.zoom=z0; }
  const fw=(b.clientWidth-30)/DZW[v], fh=DZH[v]? (b.clientHeight-30)/DZH[v] : fw;
  return Math.min(1.25,fw,Math.max(fh,.4)); }
function applyZoom(v){ const b=$('#v-'+v+' .bay'); if(!b||!b.offsetParent) return; const f=zFit(v), z=ZS[v]==null?f:Math.max(ZS[v],f*.999);
  b.querySelector('.dz').style.zoom=z; b.classList.toggle('zoomed',ZS[v]!=null&&z>f*1.01);
  const sp=$('#zoomTb span'); if(sp&&curView==v) sp.textContent=Math.round(z*100)+' %'; }
function setZoom(v,z,keep){ const b=$('#v-'+v+' .bay'); const f=zFit(v); const old=ZS[v]==null?f:ZS[v];
  const cx=(b.scrollLeft+b.clientWidth/2)/old, cy=(b.scrollTop+b.clientHeight/2)/old;
  ZS[v]= (z==null||z<=f*1.01)?null:Math.min(2.2,z); applyZoom(v);
  const nz=ZS[v]==null?f:ZS[v]; if(keep!==false){ b.scrollLeft=cx*nz-b.clientWidth/2; b.scrollTop=cy*nz-b.clientHeight/2; } }
// zoom sur un panneau : il remplit la largeur disponible, centré
function zoomPanel(p,instant){ const bay=p.closest('.bay'); if(!bay) return; const v=bay.dataset.zv, f=zFit(v);
  const cur=ZS[v]==null?f:ZS[v], w=p.getBoundingClientRect().width/cur;
  const z=Math.min(1.4,Math.max(f*1.15,(bay.clientWidth-60)/w, 1)); ZS[v]=z; applyZoom(v);
  const r=p.getBoundingClientRect(), br=bay.getBoundingClientRect();
  bay.scrollTo({left:bay.scrollLeft+(r.left-br.left)-(br.width-r.width)/2, top:bay.scrollTop+(r.top-br.top)-Math.max(10,(br.height-r.height)/2), behavior:instant?'auto':'smooth'});
  $$('.pnl.zf').forEach(e=>e.classList.remove('zf')); p.classList.add('zf'); setTimeout(()=>p.classList.remove('zf'),900); }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-zm]'); if(!b) return; const v=b.parentElement.dataset.zv, k=b.dataset.zm, f=zFit(v), cur=ZS[v]==null?f:ZS[v];
  if(k=='fit') setZoom(v,null); else setZoom(v,cur*(k=='+'?1.2:1/1.2)); });
// clic sur le fond d'un panneau ou sur son titre = zoom sur ce panneau
document.addEventListener('click',e=>{ if(e.target.closest('.ctl,button,input,a,[data-g],.mcdu,#pop')) return; const p=e.target.closest('.bay .pnl'); if(!p) return;
  const v=p.closest('.bay').dataset.zv; if(ZS[v]!=null && p.classList.contains('zf2')) return; zoomPanel(p); });
// glisser le fond pour se déplacer quand on est zoomé
(function(){ let d=null; document.addEventListener('pointerdown',e=>{ const b=e.target.closest('.bay.zoomed'); if(!b||e.target.closest('.ctl,button,input,.mcdu,.stick,[data-g]')) return; d={b,x:e.clientX,y:e.clientY,l:b.scrollLeft,t:b.scrollTop,m:false}; });
  document.addEventListener('pointermove',e=>{ if(!d) return; const dx=e.clientX-d.x, dy=e.clientY-d.y; if(Math.abs(dx)+Math.abs(dy)>4){ d.m=true; d.b.classList.add('drag'); } if(d.m){ d.b.scrollLeft=d.l-dx; d.b.scrollTop=d.t-dy; } });
  document.addEventListener('pointerup',()=>{ if(d&&d.m){ d.b.classList.remove('drag'); const b=d.b; b.addEventListener('click',ev=>ev.stopPropagation(),{capture:true,once:true}); } d=null; }); })();
// zoom des zones
// molette = zoom (centré sur la souris) sur les zones du cockpit ; sur un bouton rotatif, la molette le tourne
document.addEventListener('wheel',e=>{ if(e.target.closest('.kn')) return; const b=e.target.closest('.bay'); if(!b) return; e.preventDefault();
  const v=b.dataset.zv, f=zFit(v), old=ZS[v]==null?f:ZS[v], k=Math.exp(-clamp(e.deltaY,-120,120)*0.0018), br=b.getBoundingClientRect(), mx=e.clientX-br.left, my=e.clientY-br.top;
  const px=(b.scrollLeft+mx)/old, py=(b.scrollTop+my)/old; setZoom(v,old*k,false); const nz=ZS[v]==null?f:ZS[v];
  b.scrollLeft=px*nz-mx; b.scrollTop=py*nz-my; },{passive:false});
// vue d'ensemble : molette = zoom sur le cockpit entier, glisser pour se déplacer, double-clic ou Échap pour revenir
const HZ={s:1,tx:0,ty:0};
function hzApply(){ const g=$('#ckSvg'); if(!g) return; const z=HZ.s>1.001;
  for(const e of [g,...$$('.ckpt .ckLive')]){ const L=e===g?0:e.offsetLeft, T=e===g?0:e.offsetTop; e.style.transformOrigin='0 0';
    e.style.transform=z?`translate(${HZ.tx+(HZ.s-1)*L}px,${HZ.ty+(HZ.s-1)*T}px) scale(${HZ.s})`:''; }
  const c=$('.ckpt'); if(c) c.classList.toggle('hz',z); }
function hzReset(){ HZ.s=1; HZ.tx=HZ.ty=0; hzApply(); }
function hzClamp(){ const c=$('.ckpt'); if(!c) return; const W=c.clientWidth, H=c.clientHeight; HZ.tx=clamp(HZ.tx,W-W*HZ.s,0); HZ.ty=clamp(HZ.ty,H-H*HZ.s,0); }
document.addEventListener('wheel',e=>{ const c=e.target.closest('.ckpt'); if(!c||curView!='home') return; e.preventDefault();
  const r=c.getBoundingClientRect(), mx=e.clientX-r.left, my=e.clientY-r.top, ns=clamp(HZ.s*Math.exp(-clamp(e.deltaY,-120,120)*0.0018),1,4);
  const px=(mx-HZ.tx)/HZ.s, py=(my-HZ.ty)/HZ.s; HZ.s=ns; HZ.tx=mx-px*ns; HZ.ty=my-py*ns; if(ns<=1.001){ HZ.tx=HZ.ty=0; } hzClamp(); hzApply(); },{passive:false});
(function(){ let d=null; document.addEventListener('pointerdown',e=>{ const c=e.target.closest('.ckpt'); if(!c||HZ.s<=1.001||e.button!==0) return; d={x:e.clientX,y:e.clientY,tx:HZ.tx,ty:HZ.ty,m:false}; });
  document.addEventListener('pointermove',e=>{ if(!d) return; const dx=e.clientX-d.x, dy=e.clientY-d.y; if(Math.abs(dx)+Math.abs(dy)>4) d.m=true; if(d.m){ HZ.tx=d.tx+dx; HZ.ty=d.ty+dy; hzClamp(); hzApply(); } });
  document.addEventListener('pointerup',()=>{ if(d&&d.m){ const c=$('.ckpt'); c.addEventListener('click',ev=>ev.stopPropagation(),{capture:true,once:true}); } d=null; });
  document.addEventListener('dblclick',e=>{ if(e.target.closest('.ckpt')) hzReset(); });
  document.addEventListener('keydown',e=>{ if(e.key=='Escape'&&curView=='home'&&HZ.s>1.001){ hzReset(); } }); })();
addEventListener('resize',()=>{ if(ZONES.includes(curView)) applyZoom(curView); });
$('#nav').addEventListener('click',e=>{ const b=e.target.closest('.nv'); if(b){ showView(b.dataset.v); $('#mid').scrollTop=0; } });
document.addEventListener('click',e=>{ const b=e.target.closest('[data-go]'); if(b){ showView(b.dataset.go); $('#mid').scrollTop=0; } });
function showView(v){ curView=v; setTimeout(()=>{ if(ZONES.includes(v)) applyZoom(v); },0); $$('.nv').forEach(x=>x.classList.toggle('on',x.dataset.v==v)); $$('.view').forEach(x=>x.classList.toggle('on',x.id=='v-'+v));
  const [e,t,l]=VIEWS[v]; $('#vEye').textContent=e; $('#vTitle').textContent=t; $('#vLead').textContent=l;
  if(v=='lessons') renderLessons(); if(v=='guide') renderGuidePage(); if(v=='ios') renderIOS(); if(v=='crew'&&window.renderCrew) renderCrew(); if(v=='save') renderSave(); if(v=='vd'&&window.renderVD) renderVD(); if(v=='tko'&&window.renderTko) renderTko(); if(v=='net'&&window.renderNet) renderNet(); }
function esc(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

// --- vue d'ensemble du cockpit (SVG) ---
(function overview(){
  // Vue d'ensemble dessinée d'après le poster CBJET-45 (MAT-FC) : plafonnier, auvent, planche, pupitre, consoles.
  const F1='#4a5158',F2='#3a4046',F3='#2b3035',EDGE='#0d0f11',K='#030405';
  let s=`<defs>
   <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d93cf"/><stop offset=".62" stop-color="#a9cbec"/><stop offset=".8" stop-color="#dde8f2"/><stop offset=".81" stop-color="#9aa58f"/><stop offset="1" stop-color="#6f7a66"/></linearGradient>
   <linearGradient id="gFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${F1}"/><stop offset="1" stop-color="${F2}"/></linearGradient>
   <linearGradient id="gDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3238"/><stop offset="1" stop-color="#1c1f23"/></linearGradient>
   <linearGradient id="gGlare" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f45"/><stop offset=".25" stop-color="#202327"/><stop offset="1" stop-color="#15171a"/></linearGradient>
   <linearGradient id="gCons" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#30353b"/><stop offset="1" stop-color="#181b1e"/></linearGradient>
   <radialGradient id="gKnob" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#5a6168"/><stop offset="1" stop-color="#0c0d0f"/></radialGradient>
   <linearGradient id="gMetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d848b"/><stop offset=".45" stop-color="#f4f5f6"/><stop offset="1" stop-color="#6e757c"/></linearGradient>
   <linearGradient id="gHandle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#444a50"/><stop offset="1" stop-color="#0b0c0e"/></linearGradient>
   <filter id="fSh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".55"/></filter>
   <filter id="fGlow"><feGaussianBlur stdDeviation="1.6"/></filter>
  </defs>`;
  const T=(x,y,t,sz=7,c='#e6eaee',a='middle',w=600)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="${w}" font-size="${sz}" fill="${c}" letter-spacing=".06em">${t}</text>`;
  const screw=(x,y)=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#9aa1a8" stroke="#111" stroke-width=".6"/>`;
  const panel=(x,y,w,h,t)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#gFace)" stroke="${EDGE}" stroke-width="1"/><line x1="${x+1}" y1="${y+1}" x2="${x+w-1}" y2="${y+1}" stroke="#ffffff30"/>`+screw(x+4,y+4)+screw(x+w-4,y+4)+screw(x+4,y+h-4)+screw(x+w-4,y+h-4)+(t?T(x+w/2,y+10,t,7,'#fff','middle',700):'');
  const tog=(x,y,up=1)=>`<circle cx="${x}" cy="${y}" r="3.6" fill="#c9cdd1" stroke="#111" stroke-width=".7"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y+(up?-7:7)}" stroke="url(#gMetal)" stroke-width="2.6" stroke-linecap="round"/><circle cx="${x}" cy="${y+(up?-7:7)}" r="1.9" fill="#f2f3f4"/>`;
  const knob=(x,y,r=5,a=-40)=>`<circle cx="${x}" cy="${y}" r="${r+1.6}" fill="#22262a"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#gKnob)" stroke="#000" stroke-width=".6"/><line x1="${x}" y1="${y}" x2="${x+r*.85*Math.sin(a*D2R)}" y2="${y-r*.85*Math.cos(a*D2R)}" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`;
  const pbx=(x,y,w=13,h=10,lit='',tx='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="#0b0c0e" stroke="#2f3439" stroke-width="1.2"/>${lit?`<rect x="${x+2}" y="${y+h/2}" width="${w-4}" height="2.4" fill="${lit}" filter="url(#fGlow)"/><rect x="${x+2.5}" y="${y+h/2+.3}" width="${w-5}" height="1.6" fill="${lit}"/>`:''}${tx?T(x+w/2,y+h/2+2,tx,4.2,'#9aa1a8'):''}`;
  const mbx=(x,y,w=13,h=8,tx='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.4" fill="#5a6168" stroke="#0b0c0e" stroke-width=".8"/><line x1="${x+1}" y1="${y+1}" x2="${x+w-1}" y2="${y+1}" stroke="#ffffff40" stroke-width=".8"/>${tx?T(x+w/2,y+h/2+1.6,tx,4.4,'#fff'):''}`;
  const z=(zv,label,shape,lx,ly)=>`<g class="z" data-zv="${zv}" tabindex="0" role="button" aria-label="${label}">${shape}<path class="hl" d="${shape.match(/data-hl="([^"]+)"/)[1]}"/><g class="zl" transform="translate(${lx} ${ly})"><rect x="${-label.length*4.6-18}" y="-15" width="${label.length*9.2+36}" height="30" rx="15" fill="#0f1b2dE6" stroke="#ffffff55"/><text y="5" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="14" fill="#fff">${label}</text></g></g>`;

  // ----- Fond intérieur + vitres -----
  s+=`<rect x="0" y="0" width="1600" height="1000" rx="18" fill="#15181c"/>`;
  s+=`<path d="M30 330 L230 50 L560 22 L560 300 L130 330Z" fill="url(#gSky)"/><path d="M1570 330 L1370 50 L1040 22 L1040 300 L1470 330Z" fill="url(#gSky)"/>`;
  s+=`<path d="M0 0 H1600 V22 L1040 22 L1370 50 L1570 330 H1600 V0Z M0 0 V330 H30 L230 50 L560 22 H0Z" fill="#1d2126"/>`;
  s+=`<path d="M30 330 L230 50 L560 22 M1570 330 L1370 50 L1040 22" fill="none" stroke="#2c3137" stroke-width="16" stroke-linejoin="round"/><path d="M300 42 L210 320 M1300 42 L1390 320" stroke="#2c3137" stroke-width="14"/>`;
  s+=`<path d="M60 312 L245 62 L330 55" stroke="#ffffff30" stroke-width="3" fill="none"/>`;

  // ----- Plafonnier (3 colonnes de panneaux, d'après le poster) -----
  let o=`<g data-hl="M560 14 H1040 V292 H560Z"><rect x="556" y="10" width="488" height="286" rx="8" fill="#101214" filter="url(#fSh)"/>`;
  const ovCols=[
    [['TRANSFER',3,'k'],['HYDRAULIC',4,'t'],['APU · COM',3,'p'],['PRESS',4,'p'],['DC PWR · BATTERY',3,'t'],['AC PWR',4,'t'],['PASS SIGNS · ANN LT',4,'t']],
    [['ENG FIRE',6,'p'],['FUEL',3,'t'],['ENG START',3,'k'],['APR · CONTROL',4,'t'],['EXTERNAL',10,'t']],
    [['COCKPIT VOICE RECORDER',2,'k'],['RAM AIR · PAX OXY',2,'p'],['BLEED AIR',7,'p'],['CONDITIONING',4,'t'],['ANTI ICE',8,'t'],['LIGHTING',4,'k']]];
  ovCols.forEach((col,ci)=>{ const x=564+ci*160, w=152; let y=16; const tot=col.reduce((a,p)=>a+(p[1]>5?1.6:1),0), u=(272-col.length*3)/tot;
    col.forEach(([t,n,kind])=>{ const h=u*(n>5?1.6:1); o+=panel(x,y,w,h,t);
      const rows=n>5?2:1, per=Math.ceil(n/rows);
      for(let r=0;r<rows;r++) for(let k=0;k<per&&r*per+k<n;k++){ const cx=x+w*(k+.5)/per, cy=y+14+(h-14)*(r+.62)/rows;
        o+= kind=='t'?tog(cx,cy,(k+ci+r)%3!=0) : kind=='k'?knob(cx,cy,4.4,-50+k*35) : pbx(cx-7,cy-5,14,10,(t=='BLEED AIR'&&k%2)?'#e8eef3':(t.startsWith('APU')&&k==0)?'#3dff7a':''); }
      y+=h+3; }); });
  o+=`</g>`;
  s+=z('ovh','Plafonnier',o,800,160);

  // ----- Auvent (glareshield) + FCP -----
  let g=`<g data-hl="M150 300 H1450 L1500 362 H100Z"><path d="M150 300 H1450 L1500 362 H100Z" fill="url(#gGlare)" stroke="#000"/><path d="M152 301 H1448" stroke="#ffffff22"/>`;
  g+=panel(560,310,480,44,'')+T(800,319,'FLIGHT CONTROL PANEL',6.5,'#fff','middle',700);
  [600,640,680].forEach((x,i)=>{ g+=knob(x,337,7,-30+i*20)+T(x,350,['CRS 1','SPEED','HDG'][i],5.5); });
  ['HDG','APP','IAS','ALT','FD STBY','NAV','BC','VS','FD1','FD2'].forEach((t,i)=>{ const x=715+(i%5)*24, y=i<5?323:337; g+= (t=='FD1'||t=='FD2')?pbx(x,y,21,11,'#3dff7a'):mbx(x,y,21,11,t); });
  g+=pbx(840,323,20,11,'','AP')+mbx(840,337,20,11,'XFR')+`<rect x="868" y="322" width="10" height="26" rx="2" fill="#0b0c0e" stroke="#3a4046"/><rect x="869.5" y="330" width="7" height="10" rx="1" fill="#5a6168"/>`;
  [920,960].forEach((x,i)=>{ g+=knob(x,337,7,10+i*30)+T(x,350,['ALT','CRS 2'][i],5.5); });
  for(const [x,side] of [[300,'L'],[1130,'R']]){ g+=panel(x,314,170,34,'');
    g+=`<circle cx="${x+(side=='L'?20:150)}" cy="331" r="8" fill="url(#gKnob)" stroke="#000"/>`+T(x+(side=='L'?20:150),346,'CHRONO',5);
    [[40,'#ffb000','CAUTION'],[66,'#ff3b3b','WARNING']].forEach(([dx,c,t])=>{ const xx=side=='L'?x+dx:x+170-dx-22; g+=`<rect x="${xx}" y="320" width="22" height="20" rx="1.5" fill="#110a05" stroke="#2f3439" stroke-width="1.4"/>`+T(xx+11,328,'MASTER',4.4,'#6a6f75')+T(xx+11,335,t,4.4,'#6a6f75'); });
    [96,120,144].forEach((dx,i)=>{ const xx=side=='L'?x+dx-2:x+170-dx-20; g+=pbx(xx,322,18,14,'',['STALL','GPWS','G/S'][i]); }); }
  g+=`</g>`;

  // ----- Planche de bord -----
  let m=`<g data-hl="M90 366 H1510 L1540 606 H60Z"><path d="M90 366 H1510 L1540 606 H60Z" fill="#3b4147" stroke="#000"/><path d="M92 368 H1508" stroke="#ffffff1a" stroke-width="2"/>`;
  // panneaux latéraux
  for(const x of [104,1386]){ m+=panel(x,380,112,212,'');
    m+=`<rect x="${x+8}" y="388" width="96" height="40" rx="2" fill="#ecece6" stroke="#888"/>`; for(let i=0;i<5;i++) m+=`<line x1="${x+14}" y1="${396+i*7}" x2="${x+98}" y2="${396+i*7}" stroke="#555" stroke-width="1.2" stroke-dasharray="${8+i} 4"/>`;
    m+=`<circle cx="${x+56}" cy="462" r="22" fill="#050403" stroke="#2b2f34" stroke-width="5"/>`+T(x+56,466,'12:00',9,'#ff9a3d','middle',700);
    m+=tog(x+22,520)+knob(x+56,518,7,-40)+knob(x+88,518,7,40)+T(x+22,540,'STEERING',5)+T(x+56,540,'LOUD SPK',5)+T(x+88,540,'EFIS',5);
    m+=pbx(x+12,556,24,14,'','FLAPS')+pbx(x+44,556,24,14,'','F/O')+pbx(x+76,556,24,14,'','SYS 2'); }
  // unités d'affichage PFD/ND (écran double) et EICAS : la vidéo est superposée en HTML
  const du=(x,w)=>`<rect x="${x}" y="378" width="${w}" height="218" rx="6" fill="#1b1e22" stroke="#000" stroke-width="2" filter="url(#fSh)"/><rect x="${x+10}" y="388" width="${w-20}" height="182" rx="2" fill="${K}"/>`+[0,1,2,3,4].map(i=>`<circle cx="${x+30+i*((w-60)/4)}" cy="583" r="3" fill="#2c3136"/>`).join('');
  m+=du(232,362)+du(1006,362)+du(686,228);
  // instruments de secours
  m+=`<rect x="606" y="380" width="70" height="214" rx="4" fill="#24282d" stroke="#000"/>`;
  [[641,420,'ATT'],[641,482,'ALT'],[641,544,'IAS']].forEach(([x,y,t],i)=>{ m+=`<circle cx="${x}" cy="${y}" r="24" fill="#0a0b0c" stroke="#3a3f45" stroke-width="3"/>`+(i==0?`<clipPath id="cpA"><circle cx="${x}" cy="${y}" r="21"/></clipPath><g clip-path="url(#cpA)"><rect x="${x-22}" y="${y-22}" width="44" height="22" fill="#2f77c7"/><rect x="${x-22}" y="${y}" width="44" height="22" fill="#7a4d23"/><line x1="${x-22}" y1="${y}" x2="${x+22}" y2="${y}" stroke="#fff"/></g><path d="M${x-12} ${y+1}h8v3 M${x+12} ${y+1}h-8v3" stroke="#ffd400" stroke-width="2" fill="none"/>`:`<line x1="${x}" y1="${y}" x2="${x+(i==1?10:-12)}" y2="${y-15}" stroke="#fff" stroke-width="1.6"/>`+T(x,y+12,t,6,'#9aa1a8')); });
  // immatriculation + train
  m+=`<rect x="924" y="380" width="72" height="214" rx="4" fill="#33383e" stroke="#000"/><rect x="930" y="388" width="60" height="16" rx="2" fill="#ecece6" stroke="#777"/>`+T(960,400,'F-GPKN',10,'#111','middle',700);
  m+=knob(944,428,6,40)+knob(976,428,6,40)+T(944,442,'EICAS',5)+T(976,442,'CARD',5);
  m+=`<rect x="956" y="456" width="8" height="96" rx="4" fill="#050607" stroke="#2b3035" stroke-width="2"/><circle cx="960" cy="540" r="11" fill="#e8eaec" stroke="#111"/><circle cx="960" cy="540" r="4" fill="#8a9198"/>`+T(960,452,'UP',6)+T(960,566,'DOWN',6);
  ['NL','L','R'].forEach((t,i)=>{ m+=`<rect x="${934+i*18}" y="574" width="16" height="10" rx="1" fill="#050607"/>`+T(942+i*18,581.5,t,5.5,'#3dff7a','middle',700); });
  m+=`</g>`;
  s+=z('main','Auvent & planche',g+m,800,375);

  // ----- Pupitre central -----
  let p=`<g data-hl="M606 610 H994 L1036 998 H564Z"><path d="M606 610 H994 L1036 998 H564Z" fill="#2a2f34" stroke="#000"/>`;
  p+=panel(616,618,176,62,'DCP')+panel(808,618,176,62,'DCP');
  for(const x of [616,808]){ [0,1,2].forEach(i=>{ p+=pbx(x+12+i*22,632,18,12,i<2?'#36d7ff':''); p+=pbx(x+12+i*22,652,18,12,''); }); p+=knob(x+102,652,8,-20)+knob(x+130,640,6)+knob(x+130,664,6)+knob(x+158,652,8,30); }
  p+=panel(616,686,176,58,'ECP'); ['PRI','STAT','AIR','HYD','ELEC','DC','FUEL','F/CTL','A/ICE','DOOR','ENG','C/B'].forEach((t,i)=>{ p+=mbx(624+(i%6)*27.5,700+Math.floor(i/6)*18,24,13,t); });
  p+=panel(616,750,176,50,'RADAR')+knob(648,778,8,0)+pbx(672,770,20,13,'','TILT')+pbx(698,770,20,13,'','STAB')+pbx(724,770,20,13,'','GCS')+knob(768,778,8,-50);
  p+=panel(616,806,176,46,'TCAS')+knob(646,832,8,-25)+tog(700,834)+`<circle cx="750" cy="830" r="11" fill="url(#gKnob)" stroke="#000"/>`+T(750,849,'T/O CONFIG',4.6);
  // MCDU
  p+=`<rect x="808" y="686" width="176" height="166" rx="5" fill="#40464c" stroke="#000"/><rect x="830" y="694" width="132" height="76" rx="2" fill="${K}" stroke="#111" stroke-width="3"/>`;
  for(let i=0;i<6;i++){ p+=`<rect x="814" y="${698+i*11.5}" width="12" height="7" rx="1" fill="#5a6168"/><rect x="966" y="${698+i*11.5}" width="12" height="7" rx="1" fill="#5a6168"/>`; }
  for(let r=0;r<6;r++) for(let c=0;c<(r<2?6:10);c++){ const w=r<2?24:13; p+= r<2?mbx(816+c*27.5,776+r*13,24,10):`<circle cx="${822+c*16.5}" cy="${806+(r-2)*11.5}" r="4.6" fill="#5a6168" stroke="#0b0c0e" stroke-width=".7"/>`; }
  // manettes
  p+=`<rect x="640" y="862" width="140" height="128" rx="4" fill="#1d2024" stroke="#000"/>`;
  for(const x of [688,730]){ p+=`<rect x="${x-5}" y="872" width="10" height="110" rx="5" fill="#050607"/><rect x="${x-3}" y="890" width="6" height="66" fill="#8a9198"/><rect x="${x-17}" y="944" width="34" height="22" rx="5" fill="url(#gHandle)" stroke="#000"/>`; }
  for(let i=0;i<6;i++) p+=`<line x1="650" y1="${878+i*18}" x2="664" y2="${878+i*18}" stroke="#777" stroke-width="1"/><line x1="754" y1="${878+i*18}" x2="768" y2="${878+i*18}" stroke="#777" stroke-width="1"/>`;
  // ECL + volets
  p+=panel(808,862,176,62,'ECL · FLAPS'); ['ESC','C/L','SKIP','△','▽','VALID'].forEach((t,i)=>{ p+=mbx(818+(i%3)*24,876+Math.floor(i/3)*17,21,13,t); });
  p+=`<rect x="934" y="874" width="8" height="44" rx="4" fill="#050607"/><rect x="926" y="880" width="24" height="10" rx="2" fill="#d9dde1" stroke="#111"/>`+['0','1','2','3','F'].map((t,i)=>T(958,880+i*9,t,5.5,'#cfd6dc')).join('');
  // RTU + trims
  p+=panel(808,930,86,62,'RTU 1')+panel(898,930,86,62,'RTU 2');
  for(const x of [808,898]){ p+=`<rect x="${x+8}" y="${944}" width="70" height="24" rx="1" fill="${K}"/>`+T(x+43,954,'125.350',7,'#fff','middle',500)+T(x+43,963,'114.45',7,'#fff','middle',500); [0,1,2,3].forEach(i=>p+=`<circle cx="${x+16+i*18}" cy="980" r="5" fill="url(#gKnob)"/>`); }
  p+=`</g>`;
  s+=z('ped','Pupitre central',p,800,640);

  // ----- Consoles latérales et mini-manches -----
  for(const [x,flip] of [[110,0],[1110,1]]){ const sx=x+190;
    let c=`<g data-hl="M${x+20} 640 H${x+360} L${x+380} 998 H${x}Z"><path d="M${x+20} 640 H${x+360} L${x+380} 998 H${x}Z" fill="url(#gCons)" stroke="#000"/>`;
    c+=`<rect x="${sx-58}" y="740" width="116" height="116" rx="10" fill="#2f343a" stroke="#000"/><rect x="${sx-46}" y="752" width="92" height="92" rx="8" fill="#16191c" stroke="#3a4046"/><rect x="${sx-34}" y="764" width="68" height="68" rx="6" fill="#1d2024" stroke="#3a4046"/>`;
    c+=`<path d="M${sx-17} 820 C${sx-20} 790 ${sx-16} 768 ${sx} 764 C${sx+16} 768 ${sx+20} 790 ${sx+17} 820 Q${sx} 832 ${sx-17} 820Z" fill="url(#gHandle)" stroke="#000" filter="url(#fSh)"/><circle cx="${sx+(flip?-6:6)}" cy="778" r="4" fill="#c62828"/><ellipse cx="${sx}" cy="796" rx="6" ry="3" fill="#ffffff14"/>`;
    c+=`<rect x="${x+60}" y="900" width="${flip?90:120}" height="60" rx="4" fill="#2a2f34" stroke="#000"/>`+[0,1,2].map(i=>`<circle cx="${x+84+i*24}" cy="930" r="6" fill="url(#gKnob)"/>`).join('');
    c+=`</g>`;
    s+=z('fly','Pilotage',c,sx,890); }

  for(const [x,y,w,h,gk,t] of [[244,390,169,178,'PFD','PFD CDB'],[413,390,169,178,'ND','ND CDB'],[698,390,204,178,'EICAS','EICAS'],[1018,390,169,178,'ND','ND OPL'],[1187,390,169,178,'PFD','PFD OPL']])
    s+=`<g class="z zs" data-g="${gk}" tabindex="0" role="button" aria-label="${t}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/><rect class="hl" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`;
  $('#ckSvg').setAttribute('viewBox','0 0 1600 1000');
  $('#ckSvg').innerHTML=s;
  const tip=document.createElement('div'); tip.className='cktip'; tip.textContent='Molette : zoom · cliquez sur une zone pour l\'agrandir · Échap : cockpit entier'; $('#ckSvg').parentElement.appendChild(tip);
  // écrans en direct superposés au dessin
  const wrap=$('#ckSvg').parentElement; wrap.classList.add('ckwrap');
  const add=(id,x,y,w,h,tag='canvas')=>{ const e=document.createElement(tag=='svg'?'div':'canvas'); e.className='ckLive'; e.id=id; Object.assign(e.style,{left:(x/16)+'%',top:(y/10)+'%',width:(w/16)+'%',height:(h/10)+'%'});
    if(tag=='canvas'){ e.width=260; e.height=260; } else e.innerHTML='<svg viewBox="0 0 900 460" preserveAspectRatio="none" style="width:100%;height:100%;display:block"></svg>'; wrap.appendChild(e); };
  add('ckPfdL',244,390,169,178); add('ckNdL',413,390,169,178); add('ckNdR',1018,390,169,178); add('ckPfdR',1187,390,169,178); add('ckEic',698,390,204,178,'svg');
})();
let _ckT=0;
function mirrorHome(){
  if(curView!='home'&&curView!='main') return; const now=performance.now();
  const pf=$('#pfd'), nd=$('#nd');
  for(const [id,src] of (curView=='home'?[['ckPfdL',pf],['ckNdL',nd],['ckNdR',nd],['ckPfdR',pf]]:[['zPfd',pf],['zNd',nd]])){ const c=$('#'+id); if(c&&src){ const x=c.getContext('2d'); x.drawImage(src,0,0,c.width,c.height); } }
  if(now-_ckT>700){ _ckT=now; const e=$(curView=='home'?'#ckEic svg':'#zEic svg'), src=$('#eicas'); if(e&&src) e.innerHTML=src.innerHTML; }
}
(function(){
  $('#ckSvg').addEventListener('click',e=>{ const z=e.target.closest('.z'); if(z&&z.dataset.zv){ if(explore){ showPop(z,'Z:'+z.dataset.zv,e); return; } showView(z.dataset.zv); $('#mid').scrollTop=0; } });
  $('#ckSvg').addEventListener('keydown',e=>{ if(e.key!='Enter') return; const z=e.target.closest('.z'); if(!z) return; if(z.dataset.zv) showView(z.dataset.zv); else showGuide(z.dataset.g); });
  const n=v=>$$('#v-'+v+' .ctl[data-id]').length;
  $('#nOvh').textContent=n('ovh'); $('#nMain').textContent=n('main'); $('#nPed').textContent=n('ped')+1; $('#nLes').textContent=LES.length; $('#nFn').textContent=Object.keys(G).length;
  const Z=[['ovh','Plafonnier',VIEWS.ovh[2],n('ovh')+' commandes'],['main','Auvent & planche',VIEWS.main[2],n('main')+' commandes'],['ped','Pupitre central',VIEWS.ped[2],(n('ped')+1)+' commandes · MCDU'],['fly','Pilotage',VIEWS.fly[2],'Clavier ou glisser'],['lessons','Leçons guidées','De la mise sous tension au parking, étape par étape.',LES.length+' leçons']];
  $('#zoneCards').innerHTML=Z.map(([v,t,d,c])=>`<button class="zc" data-go="${v}"><b>${t}</b><span>${d}</span><em>${c} →</em></button>`).join('');
})();

// --- fiche fonction (colonne de droite) ---
function showGuide(id){ selId=id; $$('.ctl.sel').forEach(e=>e.classList.remove('sel')); $$(`.ctl[data-id="${id}"]`).forEach(e=>e.classList.add('sel')); renderFiche(); }
function guideHTML(id){
  const g=G[id]; if(!g) return '';
  const ct=CT[id], pos = ct&&ct.p ? `<div class="pos-list">${ct.p.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`:'';
  const kind = ct?({sw:'Sélecteur · clic gauche/droite pour tourner',pb:'Bouton-poussoir à voyants',mb:'Bouton momentané',kn:'Bouton rotatif · ‹ › ou molette, centre = appui, Shift = grand pas',lever:'Manette'}[ct.k]||''):'Écran';
  return `<div class="eyebrow">Fiche fonction</div><div class="gT">${esc(g.t)}</div><div class="gSub"><span class="who">${esc(g.w)}</span>${kind}</div>
  <div class="gBox"><h4>Fonction</h4><p>${esc(g.d)}</p>${pos}</div><div class="gBox"><h4>En procédure</h4><p>${esc(g.u)}</p></div>`;
}
function renderFiche(){ $('#fiche').innerHTML = selId&&G[selId] ? guideHTML(selId) : `<div class="eyebrow">Fiche fonction</div><div class="gT">Module guide</div><p class="note" style="font-size:14px">Cliquez sur n'importe quelle commande ou écran : sa fonction, ses positions, son usage dans les procédures et qui l'actionne s'affichent ici. En <b>Mode libre</b> (en haut), chaque commande fonctionne et s'explique dans une bulle à côté du clic.</p>`; }

// --- page Fonctions ---
const ZNAME={ovh:'Plafonnier',main:'Auvent & planche',ped:'Pupitre',fly:'Pilotage'};
function zoneOf(id){ const el=$(`[data-id="${id}"],[data-tg="${id}"]`); const v=el&&el.closest('.view'); return v?ZNAME[v.id.slice(2)]||'':'Écrans'; }
function renderGuidePage(){
  const B=$('#v-guide'); B.innerHTML=`<div class="card"><h3>Chercher une fonction <span class="pill p-b">${Object.keys(G).length} fiches</span></h3><input id="gq" placeholder="ex. bleed, ISOL, N1, transpondeur…"><div class="fgrid" id="gl"></div></div>`;
  const list=()=>{ const q=($('#gq').value||'').toLowerCase(); $('#gl').innerHTML=Object.entries(G).filter(([k,g])=>!q||(g.t+' '+g.d+' '+g.u).toLowerCase().includes(q)).map(([k,g])=>`<button data-gk="${k}">${esc(g.t)}<small>${zoneOf(k)} · ${esc(g.w)}</small></button>`).join(''); };
  list(); $('#gq').addEventListener('input',list);
  $('#gl').addEventListener('click',e=>{ const b=e.target.closest('[data-gk]'); if(!b) return; showGuide(b.dataset.gk); focusCtl(b.dataset.gk); });
}

// --- Leçons ---
function renderLessons(){
  const B=$('#v-lessons');
  let h=`<div class="lgrid">`+LES.map((l,i)=>`<button class="les ${lesDone[l.id]?'done':''}" data-li="${i}"><b>${i+1}. ${esc(l.n)}${lesDone[l.id]?' ✓':''}</b><span>${esc(l.s)} · ${l.steps.length} étapes</span></button>`).join('')+`</div>`;
  if(curLes){ const L=curLes; h=`<div class="card" style="border-top-color:#c026a8"><h3>${esc(L.n)} <span class="pill ${lesStep>=L.steps.length?'p-g':'p-b'}">${lesStep>=L.steps.length?'Terminée':'Étape '+(lesStep+1)+' / '+L.steps.length}</span></h3>`+
    L.steps.map((s,i)=>`<div class="step ${i<lesStep?'ok':i==lesStep?'cur':'todo'}"><i>${i<lesStep?'✓':i+1}</i><div><span class="who">${s.w}</span>${esc(s.x)}</div></div>`).join('')+`</div><h3 style="font:800 15px Manrope;margin:18px 0 0">Autres leçons</h3>`+h; }
  B.innerHTML=h; B.querySelectorAll('[data-li]').forEach(b=>b.onclick=()=>startLesson(+b.dataset.li));
}
let lesMin=false;
function renderLesBar(){
  const bar=$('#lesCard'); if(!curLes){ bar.style.display='none'; if(window.frameScreen) frameScreen(null); return; }
  const L=curLes, n=L.steps.length, done=lesStep>=n, st=L.steps[lesStep];
  bar.style.display='block'; bar.classList.toggle('min',lesMin);
  bar.innerHTML=`<div class="lh">Leçon ${LES.indexOf(L)+1} · ${done?'terminée':(lesStep+1)+'/'+n} <progress max="${n}" value="${lesStep}"></progress><button id="lbMin" title="Réduire / déplier">${lesMin?'▴':'▾'}</button></div>
   <p>${done?'<b>Leçon terminée ✓</b>':`<span class="who">${st.w}</span>${esc(st.x)}`}</p>
   ${!done&&stepZoom(st)?`<div class="lzh">🔍 Regardez l'écran encadré en magenta : <b>${esc(ZR[stepZoom(st)][5]||'')}</b></div>`:''}
   <div class="lb">${!done&&st.act?`<button class="ibtn pri" id="lbAct">${esc(st.act[0])}</button>`:''}${!done&&st.t.length?`<button class="ibtn" id="lbShow">Montrer</button>`:''}${done&&LES.indexOf(L)<LES.length-1?'<button class="ibtn pri" id="lbNx">Leçon suivante</button>':''}<button class="ibtn" id="lbList">Étapes</button><button class="ibtn" id="lbRe">Recommencer</button><button class="ibtn" id="lbQ">Quitter</button></div>`;
  $('#lbMin').onclick=()=>{ lesMin=!lesMin; renderLesBar(); };
  const zk=!done&&stepZoom(st); frameScreen(zk);
  $('#lbAct')&&($('#lbAct').onclick=()=>st.act[1]()); $('#lbShow')&&($('#lbShow').onclick=()=>{ focusCtl(st.t[0]); showGuide(st.t[0]); });
  $('#lbNx')&&($('#lbNx').onclick=()=>startLesson(LES.indexOf(L)+1)); $('#lbList').onclick=()=>showView('lessons');
  $('#lbRe').onclick=()=>startLesson(LES.indexOf(L)); $('#lbQ').onclick=()=>{curLes=null;highlight([]);renderSide();};
}
function focusCtl(id){ const el=$(`.ctl[data-id="${id}"],[data-id="${id}"],[data-tg="${id}"]`); if(!el){ const g=$(`[data-g="${id}"]`); if(g) g.scrollIntoView({block:'nearest',behavior:'smooth'}); return; }
  const v=el.closest('.view'); if(v && v.id.slice(2)!=curView) showView(v.id.slice(2));
  setTimeout(()=>{ const p=el.closest('.bay .pnl'); if(p){ const bay=p.closest('.bay'), r=el.getBoundingClientRect(), br=bay.getBoundingClientRect(), vz=bay.dataset.zv;
      const visible=r.left>=br.left&&r.right<=br.right&&r.top>=br.top&&r.bottom<=br.bottom&&ZS[vz]!=null;
      if(!visible) zoomPanel(p); bay.scrollIntoView({block:'start',behavior:'smooth'}); }
    else el.scrollIntoView({block:'center',behavior:'smooth'}); },60); }
function highlight(ids){ $$('.tgt').forEach(e=>e.classList.remove('tgt')); ids.forEach(id=>$$(`[data-id="${id}"],[data-tg="${id}"]`).forEach(e=>e.classList.add('tgt')));
  const zs=new Set(); ids.forEach(id=>$$(`[data-id="${id}"],[data-tg="${id}"]`).forEach(e=>{ const v=e.closest('.view'); if(v) zs.add(v.id.slice(2)); }));
  $$('#ckSvg .z[data-zv]').forEach(g=>g.classList.toggle('hot',zs.has(g.dataset.zv))); }
// En session (vol développé, à deux) : on reste sur le cockpit entier ; on n'agrandit une zone que si l'on y est déjà
function sessFocus(id){ if(ZONES.includes(curView)) focusCtl(id); }
function startLesson(i){ setMode(false); if(window.VD&&VD.on){ VD.stop(); VD.finished=false; } curLes=LES[i]; lesStep=0; preset(curLes.pre); renderSide(); stepShow(); if(!curLes.steps[0].t.length) showView('ovh'); }
function stepShow(){ const s=curLes&&curLes.steps[lesStep]; highlight(s?s.t:[]); if(s&&s.t[0]) focusCtl(s.t[0]); }
function lessonTick(){ if(!curLes||lesStep>=curLes.steps.length) return; let adv=false;
  while(lesStep<curLes.steps.length && curLes.steps[lesStep].ok()){ lesStep++; adv=true; }
  if(adv){ if(lesStep>=curLes.steps.length){ lesDone[curLes.id]=1; saveProg(); toast('Leçon terminée ✓'); }
    renderSide(); stepShow(); } }
function renderSide(){ renderFiche(); renderLesBar(); if(curView=='lessons') renderLessons(); if(curView=='ios') renderIOS(); }

// --- Instructeur / aide ---
const PRE=[
 ['cold','Avion froid et noir','Tout est éteint, batterie OFF, porte ouverte : les écrans sont noirs.','Faire la mise sous tension (batterie, APU, conditionnement), ou explorer le poste en mode libre.',0,'ovh'],
 ['apu','Sous tension sur APU','Batterie et APU en marche, packs alimentés par l\'APU. Le FMS est vide.','Préparer le cockpit : FMS (route, PERF, N1, TAKEOFF), QNH, altitude et cap affichés, trim.',1,'ped'],
 ['ready','Prêt pour la mise en route','Préparation faite (FMS, carton, trim). Les messages ambres HYD LO PRESS et OIL PRESS sont normaux moteurs arrêtés.','BEFORE START PROCEDURE puis démarrage du moteur 2 et du moteur 1.',2,'ovh'],
 ['engines','Moteurs tournants (parking)','Les deux moteurs viennent de démarrer : GEN 1 OFF et GEN 2 OFF en ambre, page ENGINE affichée.','AFTER START PROCEDURE : génératrices, allumage OFF, packs, pare-brise et sondes, volets 2, transpondeur, steering.',3,'ovh'],
 ['astart','After start terminé','Avion prêt à rouler, volets 2, frein de parc serré.','Roulage : taxi light, frein de parc OFF, T/O CONFIG TEST, TAXI puis BEFORE TAKE-OFF.',4,'ped'],
 ['lineup','Aligné 30R, prêt au décollage','Sur la piste 30R, tout est prêt.','Décoller : TOGA, poussée FLX, rotation à VR, train, PA, volets, transfert des bleeds.',5,'fly'],
 ['parked','Arrivée au parking (moteurs tournants)','Avion arrivé au poste, moteurs en marche, APU arrêté.','PARKING avec GPU : arrêt du moteur 2 puis du moteur 1 dans l\'ordre du mémento.',6,'ped'],
 ['fl100','En vol, FL100, PA engagé','En croisière vers NG, pilote automatique en NAV et ALT.','Jouer avec le FCP : HDG, VS pour descendre, IAS, ALT ; déconnecter le PA ; ou injecter une panne ci-dessous.',-1,'main']];
let lastPre=null;
function renderIOS(){
  const B=$('#v-ios'), P0=lastPre&&PRE.find(p=>p[0]==lastPre);
  B.innerHTML=(P0?`<div class="card" style="border-top-color:#1d7a3e"><h3>Situation chargée <span class="pill p-g">${esc(P0[1])}</span></h3><p><b>Ce que vous voyez :</b> ${esc(P0[2])}</p><p><b>À faire maintenant :</b> ${esc(P0[3])}</p>
    <div>${P0[4]>=0?`<button class="ibtn pri" id="iLes">Lancer la leçon guidée « ${esc(LES[P0[4]].n)} »</button>`:''}<button class="ibtn" id="iGo">Aller au poste</button></div></div>`:'')+
  `<div class="card"><h3>Situations de départ</h3><p class="note" style="font-size:14px;margin-top:0">Une situation place l'avion directement à une étape du vol, sans refaire tout ce qui précède. Chaque leçon guidée en charge une automatiquement ; ici, vous la choisissez pour vous entraîner seul, sans guidage.</p>
   <div class="lgrid">${PRE.map(p=>`<button class="les" data-pre="${p[0]}"><b>${esc(p[1])}</b><span>${esc(p[3])}</span></button>`).join('')}</div></div>
  <div class="card"><h3>Sol</h3><button class="ibtn" id="iGpu">${S.gpuAv?'Débrancher':'Brancher'} le GPU</button><button class="ibtn" id="iDoor">${S.doorOpen?'Fermer':'Ouvrir'} les portes</button><p class="note">Le GPU (groupe de parc) remplace l'APU pour l'électricité ; les portes ouvertes affichent PASSENGER DOOR.</p></div>
  <div class="card" style="border-top-color:#d33"><h3>Pannes <span class="pill p-r">Identification</span></h3><p class="note" style="font-size:14px;margin-top:0">Chargez une situation moteurs tournants ou en vol, puis injectez une panne et observez : voyant MASTER WARNING ou CAUTION, son, message sur l'EICAS. Annoncez la panne, acquittez l'alarme, puis agissez (feu : poignée FIRE puis bouteille).</p><button class="ibtn warn" data-f="fireL">Feu moteur gauche</button><button class="ibtn warn" data-f="fireR">Feu moteur droit</button><button class="ibtn warn" data-f="gen1">Panne GEN 1</button><button class="ibtn warn" data-f="e2out">Extinction moteur 2</button><button class="ibtn" id="iClr">Annuler les pannes</button><p class="note">Les procédures de panne du mémento (chapitre 10) ne sont pas guidées pas à pas.</p></div>
  <div class="card"><h3>Simulation</h3><button class="ibtn" id="iMute">${S.mute?'Activer':'Couper'} le son</button><button class="ibtn" id="iPause">${S.paused?'Reprendre':'Pause'}</button></div>`;
  B.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{ curLes=null; highlight([]); renderLesBar(); preset(b.dataset.pre); lastPre=b.dataset.pre; renderIOS(); $('#mid').scrollTop=0; });
  $('#iLes')&&($('#iLes').onclick=()=>startLesson(P0[4])); $('#iGo')&&($('#iGo').onclick=()=>showView(P0[5]));
  B.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ S.fail[b.dataset.f]=true; toast('Panne injectée : regardez l\'auvent et l\'EICAS'); });
  $('#iGpu').onclick=()=>{S.gpuAv=!S.gpuAv;renderIOS();}; $('#iDoor').onclick=()=>{S.doorOpen=!S.doorOpen;renderIOS();};
  $('#iClr').onclick=()=>{S.fail={fireL:false,fireR:false,gen1:false,e2out:false};S.btl=[true,true];};
  $('#iMute').onclick=()=>{S.mute=!S.mute; VD.voice=!S.mute; const hv=$('#hVoice'); if(hv) hv.textContent=VD.voice?'🔊':'🔇'; if(S.mute){ try{speechSynthesis.cancel();}catch(e){} if(window._au) _au.pause(); } renderIOS();}; $('#iPause').onclick=()=>{togglePause();renderIOS();};
}
$('#v-help').innerHTML=`<button class="ibtn pri" id="hWel" style="margin-bottom:14px">Revoir l'écran d'accueil</button><div class="card"><h3>Commandes du cockpit <span class="pill p-r">À savoir</span></h3><p><b>Sélecteurs rotatifs</b> : clic sur la moitié gauche = position précédente, moitié droite = suivante.</p><p><b>Boutons-poussoirs</b> : un clic bascule l'état ; le voyant du haut est l'annonce (AVAIL, FIRE, ARM…), celui du bas l'état (ON, OPEN, CLSD…).</p><p><b>Boutons rotatifs</b> (FCP, DCP, RTU) : ‹ et › ou molette, Shift = grand pas, clic au centre = appui (centrer le cap, STD, Mach/IAS…).</p></div>
<div class="card"><h3>MCDU</h3><p>Cliquez dans le MCDU pour taper au clavier dans le bloc-notes (Échap pour sortir). Saisie, puis touche de ligne (LSK) pour insérer. CLR efface.</p></div>
<div class="card"><h3>Pilotage</h3><p><kbd>↑↓</kbd>/<kbd>ZS</kbd> profondeur, <kbd>←→</kbd>/<kbd>QD</kbd> gauchissement, <kbd>PgUp</kbd>/<kbd>PgDn</kbd> poussée, <kbd>B</kbd> freins, <kbd>G</kbd> train, <kbd>F</kbd>/<kbd>V</kbd> volets, <kbd>T</kbd> TOGA, <kbd>P</kbd> pause.</p></div>
<div class="card" style="border-top-color:#2e9a55"><h3>Ce qui est simulé <span class="pill p-g">Repère</span></h3><p>Électricité AC/DC, APU, pneumatique 10TH (ISOL, LCV, packs, démarreurs), hydraulique (pompes AUTO selon volets), démarrage moteur complet (N2, N1, ITT, FF, huile), messages CAS et MASTER CAUTION/WARNING, ECL avec contrôle des items, FMS (route du départ NG 6R, PERF, TAKEOFF, N1 LIMIT), PA/FD (HDG, NAV FMS, ALT, VS, IAS, CLB, TOGA), PFD, ND, EICAS.</p><p class="note">Non simulé : guidage VOR/ILS (APP, BC), radar et relief, procédures de panne détaillées, pages FMS secondaires. Outil de révision, pas un simulateur certifié : la référence reste le mémento et l'instructeur.</p></div>`;

// ---------- Divers ----------
let toastT=null;
function toast(t){ let el=$('#toast'); if(!el){ el=document.createElement('div'); el.id='toast'; el.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#0f4b6b;border:1px solid #36d7ff;color:#fff;padding:9px 16px;border-radius:8px;font:16px "Barlow Condensed",sans-serif;z-index:9;max-width:90vw;text-align:center'; document.body.appendChild(el); }
  el.textContent=t; el.style.display='block'; clearTimeout(toastT); toastT=setTimeout(()=>el.style.display='none',3200); }
function togglePause(){ S.paused=!S.paused; $('#bPause').textContent=S.paused?'Reprendre':'Pause'; $('#bPause').classList.toggle('on',S.paused); }
$('#bPause').onclick=togglePause;
$('#bScr').onclick=()=>{ $('.app').classList.toggle('noscr'); setTimeout(()=>{ if(ZONES.includes(curView)) applyZoom(curView); if(curView=='home') sizeHome(); },50); };
$('#bSpeed').onclick=()=>{ S.rate=S.rate==1?2:S.rate==2?4:1; $('#bSpeed').textContent='×'+S.rate; };
function setMode(free){ explore=free; $('#mFree').classList.toggle('on',free); $('#mAct').classList.toggle('on',!free); document.body.classList.toggle('free',free); hidePop(); }
$('#mAct').onclick=()=>setMode(false); $('#mFree').onclick=()=>{ setMode(true); toast('Mode libre : cliquez sur ce que vous voulez comprendre'); };
$('#mcduBox').addEventListener('click',e=>{ S.mcduFocus=true; $('#mcduBox').style.outline='2px solid #36d7ff'; showGuide('MCDU'); e.stopPropagation(); mcduClick(e); });
document.addEventListener('click',e=>{ if(!e.target.closest('#mcduBox')&&S.mcduFocus){ S.mcduFocus=false; $('#mcduBox').style.outline=''; } });

// ---------- Situations (presets) ----------
function preset(k){ window.PAXQ=performance.now()+1500; S.cabinOk=false; S.cabLdgT=0;
  for(const id in CT){ if(CT[id].i!==undefined) S.c[id]=CT[id].i; }
  Object.assign(S,{page:'STAT',thr:[0,0],tilt:0,gain:0,stab:0,rud:0,elev:0,gpuAv:false,doorOpen:true,gearLever:'DOWN',gearPos:1,flapPos:0,flap1F:true,
    apu:{st:'off',rpm:0,egt:20,t:0},hyd:[0,0,0],fuel:[2200,2200],fuelUsedApu:0,toCfgOk:false,toCfgT:0,noToCfgT:0,mcOn:false,mwOn:false,crash:'',fireH:[false,false],btl:[true,true],
    fail:{fireL:false,fireR:false,gen1:false,e2out:false},boxA:new Set(),boxW:new Set(),chrono:{run:false,t:0,shown:false},togaGA:false});
  S.c.pbrake='ON'; S.c.fuelLevL=S.c.fuelLevR='CUTOFF';
  S.dcp=Object.assign(S.dcp,{qnh:1013,std:false,nd:0,range:20,minOn:false,navSrc:'FMS'});
  S.spd={v1:0,vr:0,v2:0,v3:0};
  Object.assign(S.fcp,{hdg:300,alt:5000,crs1:300,crs2:300,spd:200,vs:0,lat:'',vert:'',latArm:'',vertArm:'',vertArm2:'',fd1:false,fd2:false,ap:false,cpl:'R'});
  S.fms=Object.assign(S.fms,{page:'IDENT',sub:1,sp:'',msg:'',flt:'',dest:'',act:false,pend:false,crz:0,zfw:0,tflex:0,n1Sel:'',eoacc:0,mac:null,trim:null,v1:0,vr:0,v2:0,v1s:false,vrs:false,v2s:false,wi:1,ra:null,rm:null,rx:null,mwi:1,dirIdx:null,ctr:null,hold:null,holdM:null,hp:null,holdExit:false,fix:null,ci:null,res:1000,resOk:false,ta:5000,rwCond:'DRY',ai:'NO',vrefSel:false,nd:{cstr:true,wpt:true,vor:true,ndb:true,arpt:true}}); ROUTE=[];
  S.ecl={mode:'off',sel:0,list:null,idx:0,st:[],done:{},warn:''};
  S.xpdr={code:'2000',mode:'STBY',side:1}; S.gain=0; S.trBrake=false; S.scripted=false;
  S.ac=Object.assign(S.ac,{x:RWY.thr.x-0.9,y:RWY.thr.y-0.2,hdg:300,pitch:0,bank:0,v:0,gam:0,alt:RWY.elev,vs:0,gnd:true,alpha:0,iasRate:0,stall:false});
  E.forEach(e=>Object.assign(e,{n1:0,n2:0,itt:20,ff:0,oilP:0,oilT:15,lit:false,run:false,starter:false,used:0,hot:false}));
  const on=(...ids)=>ids.forEach(i=>S.c[i]=CT[i].k=='pb'?true:'ON');
  const runEng=()=>{ E.forEach(e=>Object.assign(e,{n2:58,n1:22,itt:470,ff:290,oilP:36,oilT:60,lit:true,run:true})); S.c.fuelLevL=S.c.fuelLevR='OPEN'; S.hyd=[3000,3000,3000]; };
  const lv = ['cold','apu','ready','engines','astart','lineup','parked','fl100'].indexOf(k);
  if(lv>=1 && k!='parked' && k!='fl100'){ on('battery','lNav','apuGen','noSmk','seatBelt','apuLcv','b10Iso'); S.c.serv='OFF'; S.c.apuPwr='ON'; S.c.emerLt='ARM'; S.c.packL=S.c.packR='ON'; S.apu={st:'avail',rpm:100,egt:470,t:0}; }
  if(lv>=2 && k!='parked' && k!='fl100'){ S.fcp.fd1=S.fcp.fd2=true; Object.assign(S.fms,{flt:'MT860',crz:250,tflex:48,n1Sel:'FLX',eoacc:1600,zfw:15800,mac:24,ci:30,resOk:true}); defaultRoute(); S.fms.trim=trimFromMac(24); fmsSpeeds(); ['v1','vr','v2'].forEach(v=>{S.fms[v+'s']=true;S.spd[v]=S.fms[v];});
    S.dcp.qnh=1005; S.fcp.alt=5000; S.fcp.hdg=310; S.elev=500; S.stab=S.fms.trim; S.c.seatBelt='OFF'; S.ecl.done.CKPT=1; }
  if(lv>=3 && k!='parked' && k!='fl100'){ S.doorOpen=false; on('h3A','fuelPL','fuelPR','lBeacon'); S.c.packL=S.c.packR='OFF'; runEng(); S.c.engSel=IGN; S.ecl.done.BSTART=1; S.page='ENG'; }
  if(lv>=4 && k!='parked' && k!='fl100'){ on('gen1','gen2','wshL','wshR','probL','probR','steering','seatBelt'); S.c.engSel='OFF'; S.c.packL=S.c.packR='ON'; S.c.flaps='2'; S.flapPos=20; S.xpdr.mode='AUTO'; S.page='STAT'; S.ecl.done.ASTART=1; }
  if(k=='lineup'){ on('lTaxi','lLandL','lLandR','lStrobe'); S.c.pbrake='OFF'; S.c.rdMode='WX'; S.tilt=5; S.toCfgOk=true; S.c.tcas='AUTO'; Object.assign(S.ac,{x:RWY.thr.x,y:RWY.thr.y}); S.ecl.done.TAXI=S.ecl.done.BTO=1; }
  if(k=='parked'||k=='fl100'){ S.c.emerLt='ARM'; on('battery','lNav','noSmk','seatBelt','h3A','fuelPL','fuelPR','lBeacon','gen1','gen2','wshL','wshR','probL','probR','steering','b10L','b10R'); S.c.serv='OFF'; S.c.emerLt='ARM'; S.c.packL=S.c.packR='ON'; runEng(); S.doorOpen=false; S.xpdr={code:'5021',mode:'AUTO',side:1}; S.c.pbrake='OFF'; S.c.tcas='AUTO';
    S.fcp.fd1=S.fcp.fd2=true; Object.assign(S.fms,{flt:'MT860',crz:250,zfw:15800,ci:30,resOk:true}); defaultRoute(); S.fuel=[1500,1500]; S.elev=500; S.dcp.qnh=1012; }
  if(k=='parked'){ Object.assign(S.ac,{x:-0.3,y:0.2,hdg:120}); S.thr=[0,0]; }
  if(k=='fl100'){ on('lStrobe'); S.c.seatBelt='OFF'; Object.assign(S.ac,{x:ROUTE[3].p.x,y:ROUTE[3].p.y,hdg:54,alt:10000,gnd:false,v:250/KT/Math.sqrt(atmo(10000).sig)*KT/KT,pitch:2,gam:0}); S.ac.v=250*KT/Math.sqrt(atmo(10000).sig);
    S.gearLever='UP'; S.gearPos=0; S.thr=[.72,.72]; E.forEach(e=>{e.n2=58+.72*39;e.n1=22+(e.n2-58)/39*76;}); S.dcp.std=true; S.fcp.alt=10000; S.fcp.hdg=54; S.fcp.lat='NAV'; S.fms.wi=4; S.fcp.vert='ALT'; S.fcp.holdAlt=10000; S.fcp.ap=true; S.c.rdMode='WX'; S.c.flaps='0'; S.flap1F=false; }
  S.c.bFD1=S.fcp.fd1; S.c.bFD2=S.fcp.fd2;
  P=elec(); airTick(); hydTick(.1); S.suppress=true; S.mcOn=S.mwOn=false; casTick(0); S.suppress=true; S.prevA=new Set(); S.prevR=new Set();
  if(k=='engines'){ S.prevA=new Set(['GEN 1 OFF','GEN 2 OFF']); }
  for(let i=0;i<3;i++){ casTick(0); S.suppress=true; } S.mcOn=S.mwOn=false;
}

cacheCtls();

// ---------- Accueil première visite ----------
function welcome(show){ $('#welcome').style.display=show?'grid':'none'; }
$('#wGo').onclick=()=>{ welcome(false); try{localStorage.setItem('cbjWel','1');}catch(e){} startLesson(0); };
$('#wFree').onclick=()=>{ welcome(false); try{localStorage.setItem('cbjWel','1');}catch(e){} };
$('#hWel').onclick=()=>welcome(true);
document.addEventListener('keydown',e=>{ if(e.key=='Escape'){ const popOpen=$('#pop')&&$('#pop').style.display=='block'; welcome(false); hidePop(); if(!popOpen && ZONES.includes(curView) && !(e.target.closest&&e.target.closest('input,textarea'))){ if(ZS[curView]!=null){ setZoom(curView,null,false); const b=$('#v-'+curView+' .bay'); b.scrollTo(0,0); } else { showView('home'); $('#mid').scrollTop=0; } } } });
try{ if(!localStorage.getItem('cbjWel')) welcome(true); }catch(e){ welcome(true); }

// ---------- Bulle d'explication (mode libre) ----------
const ZTXT={ovh:'Plafonnier',main:'Auvent & planche',ped:'Pupitre central',fly:'Pilotage'};
function showPop(el,k,ev){
  const p=$('#pop'); let html;
  if(k.startsWith('Z:')){ const v=k.slice(2); html=`<div class="eyebrow">Zone du poste</div><div class="gT">${ZTXT[v]}</div><p>${esc(VIEWS[v][2])}</p><button class="ibtn pri" data-go="${v}">Ouvrir la zone</button>`; }
  else { if(!G[k]) return; html=guideHTML(k);
    const ct=CT[k]; if(ct&&ct.k!='mb'&&ct.k!='kn'){ const v=ct.k=='pb'?(pb(k)?'enfoncé · '+((PBX[k]&&PBX[k].on)||'ON'):'relâché'):sw(k); html=`<div class="popst">Position actuelle : <b>${esc(String(v))}</b></div>`+html; } }
  p.innerHTML='<button class="x" aria-label="Fermer">×</button>'+html; p.style.display='block';
  p.querySelector('.x').onclick=hidePop; p.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>hidePop()));
  const r=el.getBoundingClientRect(), W=p.offsetWidth, H=p.offsetHeight, vw=innerWidth, vh=innerHeight;
  const cx = ev&&ev.clientX ? ev.clientX : r.right, cy = ev&&ev.clientY ? ev.clientY : r.top;
  let x=cx+14, y=cy+14;
  if(x+W>vw-8) x=Math.max(8,(ev&&ev.clientX?cx:r.left)-W-14);
  if(y+H>vh-8) y=Math.max(8,vh-H-8);
  p.style.left=x+'px'; p.style.top=y+'px';
}
function hidePop(){ const p=$('#pop'); if(p) p.style.display='none'; }
// ---------- Parties d'écrans ----------
function screenRegion(el,ev){
  const g=el.dataset.g, tgt=el.querySelector('canvas,svg'); if(!tgt||el.closest('#ckSvg')||!ev||!ev.clientX) return null;
  const r=tgt.getBoundingClientRect(), fx=(ev.clientX-r.left)/r.width, fy=(ev.clientY-r.top)/r.height;
  if(g=='PFD'){ const x=fx*520,y=fy*520; if(y<56) return 'PFD_FMA'; if(y>420) return 'PFD_HDG'; if(x<92) return 'PFD_SPD'; if(x>492) return 'PFD_VS'; if(x>405) return 'PFD_ALT'; return 'PFD_ATT'; }
  if(g=='ND'){ const x=fx*520,y=fy*520; if(y<44) return 'ND_TOP'; if(y>455) return 'ND_RAD'; if(y<110&&(x<130||x>390)) return 'ND_VOR'; return 'ND_MAP'; }
  if(g=='EICAS'){ const x=fx*900,y=fy*460;
    if(x<560){ if(y>316) return 'E_ECL'; if(x>=300) return 'E_MSG'; if(y<140) return 'E_N1'; if(y<235) return 'E_ITT'; return 'E_N2FF'; }
    if(y>410) return 'E_PERM';
    if(S.page!='STAT') return {AIR:'eAIR',HYD:'eHYD',ELAC:'eELAC',ELDC:'eELDC',FUEL:'eFUEL',FCTL:'eFCTL',AICE:'eAICE',DOOR:'eDOOR',ENG:'eENG',CB:'eCB'}[S.page]||'EICAS';
    if(y>340) return 'S_FUEL'; if(y>250) return 'S_GEAR'; if(x<700&&y>185) return 'S_APU'; if(x>=760&&y<55) return 'S_FLT'; if(x>=760&&y<135) return 'S_TRIM'; if(x>=740&&y<220) return 'S_PRESS'; return 'S_MSG'; }
  return null;
}

// ---------- Sauvegarde de la progression (fichier) ----------
function renderSave(){
  const nL=Object.keys(PROG.les||{}).length, g=PROG.games||{};
  $('#v-save').innerHTML=`<div class="card"><h3>Ma progression <span class="pill p-g">Enregistrée dans ce navigateur</span></h3>
   <p>Leçons terminées : <b>${nL} / ${LES.length}</b>${nL?' — '+LES.filter(l=>PROG.les[l.id]).map(l=>esc(l.n)).join(', '):''}</p>
   <p>Records : Qui fait quoi ? <b>${g.qui||0} pts</b> · La bonne réplique <b>${g.rep||0}/16</b> · Remets dans l'ordre <b>${g.seq||0}/6</b> · Seuils <b>${g.seuil||0}/8</b></p></div>
  <div class="card"><h3>Sauvegarder dans un fichier</h3><p class="note" style="font-size:14px">Le fichier (quelques octets) se range où vous voulez : clé USB, Drive, mail à vous-même. Utile avant de vider le navigateur ou pour changer d'ordinateur.</p>
   <button class="ibtn pri" id="svDl">Télécharger ma sauvegarde</button>
   <label class="ibtn" style="display:inline-block">Charger une sauvegarde<input type="file" id="svUp" accept=".json,application/json" style="display:none"></label></div>
  <div class="card"><h3>Ou par code à copier</h3><p class="note" style="font-size:14px">Si le téléchargement ne marche pas (certains navigateurs ou tablettes), copiez ce code dans une note, puis collez-le plus tard ci-dessous.</p>
   <textarea id="svCode" readonly style="width:100%;height:70px;font:13px 'B612 Mono',monospace;border:1px solid var(--line);border-radius:10px;padding:8px">${btoa(unescape(encodeURIComponent(JSON.stringify(PROG))))}</textarea>
   <button class="ibtn" id="svCp">Copier le code</button>
   <textarea id="svIn" placeholder="Collez ici un code de sauvegarde" style="width:100%;height:60px;font:13px 'B612 Mono',monospace;border:1px solid var(--line);border-radius:10px;padding:8px;margin-top:8px"></textarea>
   <button class="ibtn" id="svLoad">Charger ce code</button></div>
  <div class="card" style="border-top-color:#d33"><h3>Remettre à zéro</h3><button class="ibtn warn" id="svRst">Effacer ma progression</button></div>`;
  $('#svDl').onclick=()=>{ const d=new Date(), n='cbjet45-progression-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.json';
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'cbjet45',saved:d.toISOString(),prog:PROG},null,1)],{type:'application/json'})); a.download=n; document.body.appendChild(a); a.click(); a.remove(); toast('Sauvegarde téléchargée : '+n); };
  $('#svUp').onchange=e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(t=>{ try{ const o=JSON.parse(t); importProg(o.prog||o); }catch(x){ toast('Fichier non reconnu'); } }); };
  $('#svCp').onclick=()=>{ const t=$('#svCode'); t.select(); (navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>toast('Code copié')).catch(()=>{ try{document.execCommand('copy');toast('Code copié');}catch(e){toast('Sélectionnez et copiez le code à la main');} }); };
  $('#svLoad').onclick=()=>{ try{ importProg(JSON.parse(decodeURIComponent(escape(atob($('#svIn').value.trim()))))); }catch(x){ toast('Code non reconnu'); } };
  $('#svRst').onclick=()=>{ if($('#svRst').dataset.c){ PROG={les:{},games:{}}; lesDone=PROG.les; saveProg(); renderSave(); toast('Progression effacée'); } else { $('#svRst').dataset.c=1; $('#svRst').textContent='Confirmer l\'effacement'; } };
}
function importProg(p){ if(!p||typeof p!='object'||!p.les){ toast('Sauvegarde non reconnue'); return; }
  Object.assign(PROG.les,p.les); PROG.games=PROG.games||{}; for(const [k,v] of Object.entries(p.games||{})) PROG.games[k]=Math.max(PROG.games[k]||0,+v||0);
  lesDone=PROG.les; saveProg(); renderSave(); toast('Progression chargée'); }

// ---------- Loupe : agrandissement en direct d'une partie d'écran ----------
const ZR={PFD:['pfd',0,0,520,520,'PFD'],PFD_FMA:['pfd',0,0,520,120,'PFD — FMA (modes du PA / FD)'],PFD_ALT:['pfd',380,40,140,420,'PFD — altitude et calage'],PFD_SPD:['pfd',0,40,150,400,'PFD — vitesse'],
 ND:['nd',0,0,520,520,'ND'],EICAS:['eicas',0,0,900,460,'EICAS'],PRI:['eicas',0,0,560,316,'EICAS — PRIMARY'],PRI_ENG:['eicas',0,0,300,310,'EICAS — N1, ITT, N2, débit'],PRI_N1:['eicas',0,0,300,150,'EICAS — N1 (bug et position manette)'],
 PRI_MSG:['eicas',300,0,260,250,'EICAS — messages rouges et ambres'],ECL:['eicas',0,316,560,144,'EICAS — check-list électronique'],RIGHT:['eicas',560,0,340,460,'EICAS — page système'],
 STAT_MSG:['eicas',560,0,210,180,'STAT — messages verts et blancs'],STAT_APU:['eicas',565,182,130,126,'STAT — APU (RPM, EGT)'],STAT_FLT:['eicas',750,0,150,55,'STAT — n° de vol et transpondeur'],STAT_TRIM:['eicas',750,55,150,85,'STAT — trims et volets'],
 STAT_PRESS:['eicas',740,140,160,80,'STAT — pressurisation (ELEV)'],STAT_GEAR:['eicas',600,250,260,90,'STAT — train'],STAT_FUEL:['eicas',560,340,340,70,'STAT — carburant']};
const ZDEF={battery:'EICAS',eELDC:'RIGHT',eSTAT:'RIGHT',apuPwr:'STAT_MSG',apuStart:'STAT_APU',apuGen:'STAT_MSG',apuLcv:'STAT_MSG',b10Iso:'STAT_MSG',packL:'STAT_MSG',packR:'STAT_MSG',noSmk:'STAT_MSG',seatBelt:'STAT_MSG',
 kCL:'ECL',kVALID:'ECL',bFD1:'PFD_FMA',bFD2:'PFD_FMA',hpa:'PFD_ALT',alt:'PFD_ALT',hdg:'PFD',elevInc:'STAT_PRESS',tUp:'STAT_TRIM',tDn:'STAT_TRIM',h3A:'PRI_MSG',fuelPL:'STAT_MSG',fuelPR:'STAT_MSG',
 engSel:'RIGHT',eng2Start:'PRI_ENG',eng1Start:'PRI_ENG',fuelLevR:'PRI_ENG',fuelLevL:'PRI_ENG',mc:'PRI_MSG',gen1:'PRI_MSG',gen2:'PRI_MSG',eFCTL:'RIGHT',flaps:'STAT_TRIM',rATC:'STAT_FLT',rUTIL:'STAT_FLT',rXFR:'STAT_FLT',
 toConfig:'STAT_MSG',rdMode:'ND',tilt:'ND',toga:'PFD_FMA',thr:'PRI_N1',stick:'PFD',gear:'STAT_GEAR',bHDG:'PFD_FMA',bAP:'PFD_FMA',bIAS:'PFD_FMA',spd:'PFD_FMA',b10R:'STAT_MSG',b10L:'STAT_MSG',gpu:'STAT_MSG'};
LES[2].steps[0].z='PRI_MSG'; LES[2].steps[10].z='PRI_ENG'; LES[2].steps[14].z='PRI_ENG'; LES[0].steps[1].z='RIGHT';
let ZV=[];  // vues agrandies actives : {el, key}
function stepZoom(st){ if(!st) return null; if(st.z) return st.z; for(const t of st.t||[]) if(ZDEF[t]) return ZDEF[t]; return null; }
function zoomHTML(key,id,maxH){ const [s,x,y,w,h,lab]=ZR[key]; const ar=h/w;
  return `<div class="zoomv"><div class="zlab">🔍 Regardez ici : ${esc(lab)}</div>${s=='eicas'?`<svg id="${id}" viewBox="${x} ${y} ${w} ${h}" style="width:100%;display:block;max-height:${maxH}px;background:#000;border-radius:8px"></svg>`:`<canvas id="${id}" width="${Math.round(w*1.5)}" height="${Math.round(h*1.5)}" style="width:100%;display:block;max-height:${maxH}px;object-fit:contain;background:#000;border-radius:8px"></canvas>`}</div>`; }
function updateZoom(slow){
  ZV=ZV.filter(z=>document.body.contains(z.el));
  for(const z of ZV){ const [s,x,y,w,h]=ZR[z.key];
    if(s=='eicas'){ if(slow) z.el.innerHTML=$('#eicas').innerHTML; }
    else { const c=z.el.getContext('2d'); c.fillStyle='#000'; c.fillRect(0,0,z.el.width,z.el.height); c.drawImage($('#'+s),x,y,w,h,0,0,z.el.width,z.el.height); } }
}
function frameScreen(key){ $$('.zfr').forEach(e=>e.remove()); if(!key) return; const [s,x,y,w,h]=ZR[key]; const W=s=='eicas'?900:520, H=s=='eicas'?460:520;
  const host=$('#'+s).closest('.scr'); const f=document.createElement('div'); f.className='zfr';
  f.style.cssText=`left:${x/W*100}%;top:${y/H*100}%;width:${w/W*100}%;height:${h/H*100}%`; host.appendChild(f); }
// agrandir un écran entier
(function(){ const m=document.createElement('div'); m.id='zModal'; m.innerHTML='<div class="zmw"><button class="x" aria-label="Fermer">×</button><div id="zmBody"></div></div>'; document.body.appendChild(m);
  m.addEventListener('click',e=>{ if(e.target===m||e.target.closest('.x')){ m.style.display='none'; $('#zmBody').innerHTML=''; } });
  $$('.scr[data-g]').forEach(s=>{ if(s.closest('#ckSvg')) return; const b=document.createElement('button'); b.className='zbtn'; b.title='Agrandir cet écran'; b.textContent='⤢'; s.appendChild(b);
    b.addEventListener('click',e=>{ e.stopPropagation(); const k={PFD:'PFD',ND:'ND',EICAS:'EICAS'}[s.dataset.g]; $('#zmBody').innerHTML=zoomHTML(k,'zmView',innerHeight*.82); m.style.display='grid'; ZV.push({el:$('#zmView'),key:k}); updateZoom(true); }); });
})();


// ===================== Coque de l'application : barre du haut, centre, bande de consigne =====================
(function shell(){
  const app=$('.app'), mid=$('#mid'), top=$('.top');
  const center=document.createElement('div'); center.id='center'; app.insertBefore(center,mid);
  const bar=document.createElement('div'); bar.id='topbar';
  bar.innerHTML=`<button id="navTog" class="tbIcon" title="Afficher / masquer le menu (M)">☰</button>
   <nav id="crumbs" aria-label="Zones du cockpit">${[['home','Cockpit'],['ovh','Plafonnier'],['main','Planche'],['ped','Pupitre'],['fly','Pilotage']].map(([v,t])=>`<button data-go="${v}">${t}</button>`).join('')}</nav>
   <div class="zbar" id="zoomTb" aria-label="Zoom de la zone"><button data-zm="fit" title="Voir toute la zone (Échap)">⤢</button><button data-zm="-" title="Réduire (molette)">−</button><span>100 %</span><button data-zm="+" title="Agrandir (molette)">+</button></div>
   <div id="tbTitle"></div><div class="tbSp"></div><div id="netBar"></div>`;
  center.appendChild(bar);
  const tools=top.querySelector('.tools'); bar.appendChild(tools);
  center.appendChild(mid);
  const coach=document.createElement('div'); coach.id='coach'; coach.appendChild($('#lesCard')); coach.appendChild($('#vdCard')); center.appendChild(coach);
  // libellés courts dans la barre
  $('#mAct').textContent='Manipuler'; $('#mFree').textContent='Mode libre';
  $('#bScr').textContent='Écrans'; $('#bScr').title='Masquer / afficher les écrans de vol (E)';
  // menu repliable (mémorisé), info-bulles sur les icônes
  $$('#nav .nv').forEach(b=>b.title=b.querySelector('span').textContent);
  let nm; try{ nm=localStorage.getItem('cbjNav'); }catch(e){}
  if(nm==null) nm = innerWidth<1750 ? '1' : '0';
  app.classList.toggle('navmin',nm=='1');
  const tog=()=>{ app.classList.toggle('navmin'); try{localStorage.setItem('cbjNav',app.classList.contains('navmin')?'1':'0');}catch(e){} setTimeout(()=>{ if(ZONES.includes(curView)) applyZoom(curView); if(curView=='home') sizeHome(); },60); };
  $('#navTog').onclick=tog;
  document.addEventListener('keydown',e=>{ if(S.mcduFocus||(e.target.closest&&e.target.closest('input,textarea'))) return; if(e.ctrlKey||e.metaKey||e.altKey) return;
    if(e.key=='m'||e.key=='M'){ tog(); } if(e.key=='e'||e.key=='E'){ $('#bScr').click(); } });
})();
// En-tête : le titre n'apparaît que hors cockpit ; les onglets de zones indiquent où l'on est
const _sv=showView; showView=function(v){ _sv(v); const ck=v=='home'||ZONES.includes(v);
  document.body.classList.toggle('ckView',ck); $$('#crumbs button').forEach(b=>b.classList.toggle('on',b.dataset.go==v));
  $('#tbTitle').textContent= ck?'':VIEWS[v][1];
  const zt=$('#zoomTb'); zt.dataset.zv=v; zt.style.display=ZONES.includes(v)?'':'none'; if(v=='home') sizeHome(); };
function sizeHome(){ const m=$('#mid'), c=$('.ckpt'), vh=$('#v-home'); if(!m||!c) return;
  const ck=document.body.classList.contains('ckView')&&vh&&vh.clientHeight>50, W=ck?vh.clientWidth:m.clientWidth, H=ck?vh.clientHeight:m.clientHeight;
  const w=Math.floor(Math.min(W-28,(H-16)*1.6)); if(c._w!==w){ c._w=w; c.style.width=Math.max(320,w)+'px'; if(typeof HZ!='undefined'&&HZ.s>1.001) hzReset(); } }
addEventListener('resize',()=>{ if(curView=='home') sizeHome(); });
showView(curView);

// ---------- Check-list électronique agrandie (dès qu'une C/L est ouverte) ----------
(function(){ const card=document.createElement('div'); card.id='eclZoom'; card.innerHTML='<div class="ezh"><b>CHECK-LIST ÉLECTRONIQUE</b><span>VALID : valider · SKIP : sauter · △▽ : naviguer · C/L : menu</span></div><svg id="eclZsvg" viewBox="0 290 450 170" preserveAspectRatio="xMidYMid meet"></svg>';
  const sc=$('#right .scrCard'); sc.parentElement.insertBefore(card,sc.nextSibling); })();
let _eclT=0;
function eclZoomTick(){ const c=$('#eclZoom'); if(!c) return; const on=S.ecl.mode!='off'&&P.dc;
  c.classList.toggle('on',on); if(!on) return; const now=performance.now(); if(now-_eclT<150) return; _eclT=now;
  const src=$('#eicas'); if(src) $('#eclZsvg').innerHTML=src.innerHTML; }

// ===================== POSTE SIMULATEUR (disposition du simulateur MAT-FC) =====================
// bandeau d'écrans en haut ; sélecteur de page + page choisie en bas ; WARNING / CAUTION de chaque côté
(function simLayout(){
  const mid=$('#mid');
  const band=document.createElement('div'); band.id='scrBand';
  band.innerHTML=`<div class="bs" id="bsPfdL"></div><div class="bs" id="bsNdL"></div><div class="bs bsE" id="bsE"></div>
    <div class="bs opl" id="bsNdR" title="ND OPL"><canvas width="520" height="520"></canvas></div><div class="bs opl" id="bsPfdR" title="PFD OPL"><canvas width="520" height="520"></canvas></div>`;
  const sel=document.createElement('div'); sel.id='selector';
  const wc=s=>`<button class="wcb mw" data-ack="mw" title="Acquitter MASTER WARNING (${s})">WARNING</button><button class="wcb mc" data-ack="mc" title="Acquitter MASTER CAUTION (${s})">CAUTION</button>`;
  sel.innerHTML=`<button class="sp sp0" data-go="home">Vue d'ensemble</button>
   <div class="spg"><span></span><button class="sp" data-go="ovh">OVERHEAD</button><span></span>
     <div class="wcc">${wc('CDB')}</div><button class="sp" data-go="main">GLARESHIELD<br>MAIN</button><div class="wcc">${wc('OPL')}</div>
     <span></span><button class="sp" data-go="fly">CONSOLE</button><span></span>
     <span></span><button class="sp" data-go="ped">PEDESTAL</button><span></span></div>
   <div class="sel2"><div class="eclk">${[['ESC','kESC'],['UP','kUP'],['C/L','kCL'],['DN','kDN'],['SKIP','kSKIP'],['VALID','kVALID']].map(([t,i])=>`<button data-ecl="${i}">${t}</button>`).join('')}</div>
   <div class="pwr"><label>PWR</label><input type="range" min="0" max="1" step="0.01" data-pw="0" aria-label="Manette 1"><input type="range" min="0" max="1" step="0.01" data-pw="1" aria-label="Manette 2"><button data-pk="1" title="Frein de parc">PARK<br>BRK</button></div></div>
   <div class="look"><span>Aspect</span><button data-look="school" title="Comme le simulateur de MAT-FC (vidéos)">MAT-FC</button><button data-look="real" title="Habillage avionique sombre">Avionique</button></div>`;
  mid.prepend(sel); mid.prepend(band);
  // acquittement WARNING / CAUTION, touches ECL, manettes, frein de parc (passent par route() : marche aussi en session à deux)
  sel.addEventListener('click',e=>{ const a=e.target.closest('[data-ack]'), k=e.target.closest('[data-ecl]'), pk=e.target.closest('[data-pk]'), lk=e.target.closest('[data-look]');
    if(a){ audioInit(); route({id:a.dataset.ack,z:'',v:'',fx:.5,fy:.5}); }
    if(k){ audioInit(); route({id:k.dataset.ecl,z:'',v:'',fx:.5,fy:.5}); }
    if(pk){ const p=CT.pbrake.p, cur=sw('pbrake'), tgt=cur=='ON'?'OFF':'ON'; route({id:'pbrake',z:'',v:'',fx:p.indexOf(tgt)>p.indexOf(cur)?.9:.1,fy:.5}); }
    if(lk){ setLook(lk.dataset.look); } });
  sel.addEventListener('input',e=>{ const r=e.target.closest('[data-pw]'); if(!r) return; S.thr[+r.dataset.pw]=+r.value; if(window.NET) NET.dirtyThr=true; if(window.VD) VD.onUser('thr'); });
})();
let LOOK='school'; try{ LOOK=localStorage.getItem('cbjLook2')||'school'; }catch(e){}
function setLook(l){ LOOK=l; document.body.classList.toggle('school',l=='school'); $$('[data-look]').forEach(b=>b.classList.toggle('on',b.dataset.look==l)); try{localStorage.setItem('cbjLook2',l);}catch(e){} }
setLook(LOOK);
// place les écrans dans le bandeau (cockpit) ou dans la colonne de droite (autres pages)
const SCR={pfd:$('.scr[data-g="PFD"]'),nd:$('.scr[data-g="ND"]'),eic:$('.scr[data-g="EICAS"]')}, SCRHOME={pfd:SCR.pfd.parentElement,nd:SCR.nd.parentElement,eic:SCR.eic.parentElement};
const SCRNEXT={pfd:SCR.pfd.nextSibling,nd:SCR.nd.nextSibling,eic:SCR.eic.nextSibling};
function placeScreens(){ const ck=document.body.classList.contains('ckView');
  if(ck){ $('#bsPfdL').appendChild(SCR.pfd); $('#bsNdL').appendChild(SCR.nd); $('#bsE').appendChild(SCR.eic); sizeBand(); }
  else for(const k in SCR){ if(SCR[k].parentElement!==SCRHOME[k]) SCRHOME[k].insertBefore(SCR[k],SCRNEXT[k]); } }
function sizeBand(){ const b=$('#scrBand'); if(!b||!b.offsetParent) return; const W=b.clientWidth, Hm=$('#mid').clientHeight;
  const E=900/460; let opl=true, H=Math.min(W/(4+E), Hm*.4); if(H<200){ opl=false; H=Math.min(W/(2+E), Hm*.4); }
  b.classList.toggle('noopl',!opl); b.style.setProperty('--bh',Math.floor(H-2)+'px'); }
addEventListener('resize',()=>{ if(document.body.classList.contains('ckView')){ sizeBand(); if(ZONES.includes(curView)) setTimeout(()=>applyZoom(curView),30); } });
// mise à jour : voyants WARNING/CAUTION, manettes, frein de parc, page active, écrans OPL (copie)
function simLayoutTick(){ if(!document.body.classList.contains('ckView')) return; if(curView=='home') sizeHome();
  const bl=Math.floor(performance.now()/400)%2==0;
  $$('#selector .wcb.mw').forEach(b=>b.classList.toggle('lit',!!S.mwOn&&bl)); $$('#selector .wcb.mc').forEach(b=>b.classList.toggle('lit',!!S.mcOn&&bl));
  $$('#selector [data-pw]').forEach(r=>{ if(document.activeElement!==r) r.value=S.thr[+r.dataset.pw]; });
  const pk=$('#selector [data-pk]'); if(pk) pk.classList.toggle('on',sw('pbrake')=='ON');
  if(!$('#scrBand').classList.contains('noopl')){ const c1=$('#bsNdR canvas'), c2=$('#bsPfdR canvas'); c1.getContext('2d').drawImage($('#ndR')||$('#nd'),0,0); c2.getContext('2d').drawImage($('#pfd'),0,0); } }
{ const _sv2=showView; showView=function(v){ _sv2(v); document.body.classList.toggle('tkoView',v=='tko'); placeScreens(); $$('#selector .sp').forEach(b=>b.classList.toggle('on',b.dataset.go==v)); }; }
showView(curView);

// chrono côté F/O (auvent OPL) : état séparé S.chronoR
reg('chronoR','mb','CHRONO'); ACT.chronoR=()=>chronoBtn('chronoR');
