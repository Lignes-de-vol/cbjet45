// ===================== PRÉPARATION DU VOL (MT 200 DU · LFBZ → LFBD) =====================
// D'après le mémento stagiaire MAT-FC REV 2.30 (§ 3.6 carburant, § 3.9 table de limitation, § 3.15 Limited TOW, § 6.1 et 6.2).
// Données d'aérodrome simplifiées pour l'entraînement : non utilisables pour le vol réel.
(function(){
const $q=(s,r=document)=>r.querySelector(s), $$q=(s,r=document)=>[...r.querySelectorAll(s)];
const LS='mchachaPrep1'; const FI=()=>(window.FLT?FLT.info():{cs:'MT 200 DU',route:'LFBZ → LFBD',k:'bd'}); const BB=()=>FI().k=='bb'; const LSK=()=>LS+(BB()?'_bb':'');
const n0=v=>String(v).toUpperCase().replace(/[\s.,'’\/()]/g,'').replace(/KG$|FT$|KT$|°C?$/,'');
const fmtK=v=>v==null?'—':String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');

// ---------- Table de limitation LFBZ 27 (CBJET 45 / CF34-3A1, CONF 2, BLEED OFF, DRY) ----------
// Établie pour l'entraînement d'après les tables du mémento : piste plus courte que Montpellier → masses plus faibles.
const T_OAT=[-8,-6,-4,-2,0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48];
const T_COL=[-10,-5,0,10,20];
const BASE=[[27610,27740,27865,28115,28365],[27535,27660,27790,28045,28295],[27455,27585,27715,27970,28225],[27375,27505,27635,27895,28155],[27295,27425,27555,27820,28085],
 [27210,27345,27475,27740,28010],[27125,27260,27395,27660,27930],[26905,27175,27310,27580,27855],[26595,27085,27220,27495,27770],[26300,26995,27135,27410,27690],[26015,26900,27040,27325,27605],
 [25735,26670,26950,27235,27520],[25470,26385,26855,27140,27430],[25215,26110,26755,27045,27340],[24970,25845,26655,26950,27245],[24730,25590,26535,26850,27150],[24505,25340,26270,26750,27055],
 [24280,25105,26015,26645,26955],[24065,24875,25765,26535,26850],[23860,24650,25525,26425,26745],[23660,24440,25295,26310,26635],[23465,24230,25070,26195,26520],[23275,24030,24855,26075,26405],
 [23095,23835,24645,25950,26285],[22920,23645,24445,25825,26165],[22745,23460,24245,25690,26040],[22580,23285,24055,25555,25905],[22420,23110,23870,25415,25775],[22260,22945,23690,25275,25635]];
const OFF=1350;   // pénalité piste courte de Biarritz
const TBL=BASE.map((r,i)=>r.map((v,j)=>({w:v-OFF,f:(j==0&&T_OAT[i]>=4)||(j==1&&T_OAT[i]>=12)||(j==2&&T_OAT[i]>=20)||(j==3&&T_OAT[i]>=40)?'R':'O'})));
const CORR={APR:[-470,-460,-450,-430,-410],COWL:[-295,-290,-285,-270,-255],BLEED:[-240,-235,-230,-220,-210]};
const AD={rwy:'27',hdg:269,tora:2250,toda:2410,asda:2250,elev:245,eoProc:'Climb straight ahead 800, turn right 360° track, then ATC',eoAcc:1600,date:'12/04/2024',msa:2300};

// ---------- Journée de vol ----------
const DAY0={atis:'K',atisT:'1600',wd:300,ws:10,vis:7000,cl:'O',clb:3000,t:9,td:6,qnh:1018,apu:true,precip:false};
function rnd(a,b,st=1){ return a+Math.floor(Math.random()*((b-a)/st+1))*st; }
function newDay(){ const t=rnd(-2,34); return {atis:'ABCDEFGHJKLMNOPQRSTUVW'[rnd(0,20)],atisT:String(rnd(6,19)).padStart(2,'0')+['00','30'][rnd(0,1)],
  wd:rnd(18,36)*10, ws:rnd(0,20), vis:[9999,8000,6000,4000,1200][rnd(0,4)], cl:['F','S','B','O'][rnd(0,3)], clb:rnd(5,40)*100, t, td:t-rnd(0,9), qnh:rnd(995,1030), apu:Math.random()>.18, precip:Math.random()<.2}; }
const LD={pax:44,dow:14000,zfw:17700,mac:26,trip:800,alt:700,altAd:'LFBO Toulouse-Blagnac',taxi:200,fin:600};
const ARR={atis:'R',atisT:'1700',wd:250,ws:8,vis:10000,cl:'B',clb:2500,t:11,td:7,qnh:1016,rwy:'23',star:'VAVIX 1Z',app:'ILS 23',da:'360 (200)',rvr:550,eoAcc:1700,ga:3000,flap:'FULL'};

// ---------- Calculs attendus (avec l'explication) ----------
function calc(D){ const x={}, why={};
  // carburant (§ 3.6)
  x.taxi=LD.taxi; x.trip=LD.trip; x.rr=Math.max(Math.round(LD.trip*.05),300); x.alt=LD.alt; x.fin=LD.fin; x.min=x.taxi+x.trip+x.rr+x.alt+x.fin; x.block=Math.ceil(x.min/100)*100; x.tof=x.block-x.taxi;
  why.fuel=`Roulage 200 (mini) · délestage ${LD.trip} · réserve de route = 5 % du délestage = ${Math.round(LD.trip*.05)}, mini 300 → 300 · dégagement ${LD.alt} · réserve finale 600 (30 min à 20 kg/min) → mini ${x.min}, block arrondi à la centaine supérieure ${x.block}.`;
  // limitation structurale (§ 3.15)
  x.zfwL=19000+x.tof; x.towL=23000; x.ldwL=21000+LD.trip; x.struct=Math.min(x.zfwL,x.towL,x.ldwL);
  why.struct=`ZFW : 19 000 + carburant au décollage ${x.tof} = ${x.zfwL} · TOW : 23 000 · LDGW : 21 000 + délestage ${LD.trip} = ${x.ldwL} → la plus petite : ${x.struct}.`;
  // vent sur la piste 27 et colonne (prudence : colonne inférieure)
  const comp=D.ws*Math.cos((D.wd-AD.hdg)*Math.PI/180); x.comp=Math.round(comp*10)/10;
  let ci; if(comp>=20) ci=4; else if(comp>=10) ci=3; else if(comp>=0) ci=2; else if(comp>=-5) ci=1; else if(comp>=-10) ci=0; else ci=-1;
  x.col=ci; let ri=T_OAT.findIndex(t=>t>=D.t); x.row=ri;
  const icing=D.t<10&&D.t>-25&&(D.t-D.td<2||D.vis<1500||D.precip); x.ai=icing?'YES':'NO';
  const corr=(ci>=0?(icing?CORR.COWL[ci]:0)+(D.apu?0:CORR.BLEED[ci]):0)+(D.qnh<1013?-30*(1013-D.qnh):10*(D.qnh-1013)); x.corr=corr;
  if(ci<0||ri<0){ x.pltow=null; why.pl='Vent arrière supérieur à 10 kt ou température hors table : décollage interdit.'; }
  else { x.pltow=TBL[ri][ci].w+corr;
    why.pl=`Vent ${D.wd}/${D.ws} sur la piste 27 (QFU 269°) : composante ${comp>=0?'de face':'arrière'} ${Math.abs(x.comp)} kt → colonne ${T_COL[ci]>0?'+':''}${T_COL[ci]} kt (on prend la colonne la moins favorable). `+
      `OAT ${D.t} °C → ligne ${T_OAT[ri]} °C (arrondi au-dessus) : ${fmtK(TBL[ri][ci].w)}. Corrections : QNH ${D.qnh} → ${D.qnh<1013?'−30':'+10'} kg/hPa = ${D.qnh<1013?-30*(1013-D.qnh):10*(D.qnh-1013)}`+
      `${D.apu?'':' · APU en panne → BLEED ON '+CORR.BLEED[ci]}${icing?' · antigivrage COWL+W '+CORR.COWL[ci]:''} → PLTOW ${fmtK(x.pltow)}.`; }
  x.mtow=x.pltow==null?null:Math.min(x.pltow,x.struct);
  why.mtow=`MTOW utile = la plus petite de la PLTOW (${fmtK(x.pltow)}) et de la limitation structurale (${fmtK(x.struct)}) = ${fmtK(x.mtow)}.`;
  // masse estimée et température fictive
  x.tow=LD.zfw+x.tof;
  if(icing||x.pltow==null){ x.tf=null; why.tf=icing?'Antigivrage au décollage : pas de poussée FLEX (on décolle au N1 TO).':'—'; }
  else { let tf=null; for(let i=0;i<T_OAT.length;i++) if(T_OAT[i]>D.t && TBL[i][ci].w+corr>=x.tow) tf=T_OAT[i];
    x.tf=tf; why.tf=tf?`Masse estimée au décollage ZFW ${LD.zfw} + ${x.tof} = ${fmtK(x.tow)}. Dans la même colonne, avec les mêmes corrections, la température la plus haute qui permet encore ${fmtK(x.tow)} est ${tf} °C.`:'Aucune température supérieure à l\'OAT ne permet la masse du jour : pas de FLEX.'; }
  x.n1to=91.6; x.n1clb=89.7; x.n1mct=92.7; x.n1flx=x.tf?Math.round((91.6-(x.tf-D.t)*.1)*10)/10:null;
  why.n1='Page N1 LIMIT du FMS : entrer la température fictive en SEL TEMP puis relever TO, FLX, CLB et MCT.';
  x.trim=typeof trimFromMac=='function'?trimFromMac(LD.mac):4;
  x.v1=(S.fms&&S.fms.v1)||127; x.vr=(S.fms&&S.fms.vr)||132; x.v2=(S.fms&&S.fms.v2)||139;
  x.lw=x.tow-LD.trip;
  return {x,why}; }

// ---------- état ----------
let P=load(); function load(){ try{ const o=JSON.parse(localStorage.getItem(LSK())); if(o&&o.day) return o; }catch(e){} return {day:Object.assign({},DAY0),rand:false,done:{},cards:{to:{},ldg:{}},forms:{}}; }
function save(){ try{ localStorage.setItem(LSK(),JSON.stringify(P)); }catch(e){} }
window.PREPOAT=()=>P.day.t;

// ---------- Contenus ----------
const atisTxt=D=>`BIARRITZ INFORMATION ${natoName(D.atis)}, RECORDED AT ${D.atisT} UTC. RUNWAY IN USE 27, EXPECT ILS Y APPROACH. WIND ${String(D.wd).padStart(3,'0')} DEGREES ${D.ws} KNOTS. VISIBILITY ${D.vis>=9999?'10 KILOMETERS OR MORE':D.vis+' METERS'}${D.precip?', LIGHT RAIN':''}. ${({F:'FEW',S:'SCATTERED',B:'BROKEN',O:'OVERCAST'})[D.cl]} ${D.clb} FEET. TEMPERATURE ${D.t}, DEW POINT ${D.td}. QNH ${D.qnh}. TRANSITION LEVEL 60.${D.apu?'':' NOTAM: APU OF YOUR AIRCRAFT INOPERATIVE (MEL).'} ACKNOWLEDGE INFORMATION ${natoName(D.atis)} ON FIRST CONTACT.`;
function natoName(l){ return {A:'ALPHA',B:'BRAVO',C:'CHARLIE',D:'DELTA',E:'ECHO',F:'FOXTROT',G:'GOLF',H:'HOTEL',J:'JULIETT',K:'KILO',L:'LIMA',M:'MIKE',N:'NOVEMBER',O:'OSCAR',P:'PAPA',Q:'QUEBEC',R:'ROMEO',S:'SIERRA',T:'TANGO',U:'UNIFORM',V:'VICTOR',W:'WHISKEY'}[l]||l; }
const ATIS_ARR_BD=`BORDEAUX MERIGNAC INFORMATION ROMEO, RECORDED AT 1700 UTC. RUNWAY IN USE 23, EXPECT ILS APPROACH. WIND 250 DEGREES 8 KNOTS. VISIBILITY 10 KILOMETERS. BROKEN 2500 FEET. TEMPERATURE 11, DEW POINT 7. QNH 1016. TRANSITION LEVEL 60.`;

function el(h){ const d=document.createElement('div'); d.innerHTML=h.trim(); return d.firstChild; }
function tableHTML(){ const D=P.day, {x}=calc(D);
  const rows=T_OAT.map((t,i)=>`<tr class="${i==x.row?'rw':''}"><td>${t}</td>${TBL[i].map((c,j)=>`<td class="${i==x.row&&j==x.col&&P.showSol?'hit':''}">${fmtK(c.w)}</td><td class="f">${c.f}</td>`).join('')}</tr>`).join('');
  return `<div class="ltab"><div class="lhd"><div><b>CBJET 45</b><br>CF 34-3A1</div><div class="lap">BIARRITZ PAYS BASQUE</div><div class="lcf">CONF <b>2</b><br>BLEED OFF</div><div class="lrw">BIQ <b>27</b><br>DRY RUNWAY</div></div>
  <div class="lhd2"><span>TORA = ${AD.tora} m</span><span>TODA = ${AD.toda} m</span><span>ASDA = ${AD.asda} m</span><span>Elevation = ${AD.elev} ft</span><span class="dt">${AD.date}</span></div>
  <div class="lhd2"><span>ENGINE OUT PROCEDURE : ${AD.eoProc}</span><span class="eo">EO ACC ALT <b>${fmtK(AD.eoAcc)} ft</b></span></div>
  <table><thead><tr><th>OAT °C</th>${T_COL.map(c=>`<th colspan="2">${c>0?'+':''}${c} kt</th>`).join('')}</tr><tr><th colspan="11" class="sub">1013 hPa · PERFORMANCE LIMITED TAKE OFF WEIGHT (KG)</th></tr></thead><tbody>${rows}
  <tr><td>50</td>${T_COL.map(()=>'<td colspan="2">FORBIDDEN</td>').join('')}</tr></tbody>
  <tfoot><tr><th colspan="11" class="sub">WEIGHT CORRECTIONS (KG)</th></tr>${['APR','COWL','BLEED'].map(k=>`<tr><td>${{APR:'APR OFF',COWL:'COWL+W',BLEED:'BLEED ON'}[k]}</td>${CORR[k].map(v=>`<td colspan="2">${v}</td>`).join('')}</tr>`).join('')}
  <tr><td>QNH</td><td colspan="10">BELOW 1013 : − 30 kg/hPa · ABOVE 1013 : + 10 kg/hPa</td></tr><tr><td>WET</td><td colspan="10">∆ V1 = − 6 KIAS, ∆ W : SEE OPERATING MANUAL</td></tr></tfoot></table>
  <p class="lnote">O : limitation obstacles (trouée d'envol) · R : limitation piste. Table d'entraînement MChaCha, non utilisable pour le vol réel.</p></div>`; }

function ficheBZ(){ return `<div class="fiche"><div class="fh"><b>LFBZ / BIQ</b><span>BIARRITZ PAYS BASQUE</span><i>Fiche d'entraînement MChaCha</i></div>
 <div class="fg"><div><h4>Aérodrome</h4><table><tr><td>Altitude</td><td>245 ft</td></tr><tr><td>Piste</td><td>09/27 · 2 250 m × 45 m · seuil 27 à 219 ft · QFU 269°</td></tr><tr><td>Altitude de transition</td><td>5 000 ft · niveau de transition 60</td></tr><tr><td>MSA 25 NM BTZ</td><td>2 300 ft au nord · 4 300 ft au sud</td></tr></table></div>
 <div><h4>Fréquences</h4><table><tr><td>ATIS</td><td>128.230</td></tr><tr><td>Biarritz Sol</td><td>121.950</td></tr><tr><td>Biarritz Tour</td><td>118.700</td></tr><tr><td>Biarritz Approche</td><td>125.600</td></tr><tr><td>Opérations MAT-FC</td><td>131.650</td></tr></table></div>
 <div><h4>Moyens radio</h4><table><tr><td>VOR DME BTZ</td><td>114.15</td></tr><tr><td>VOR SSN (San Sebastián)</td><td>117.90</td></tr><tr><td>ILS Y 27 · LOC BZ</td><td>111.35 · CRS 269°</td></tr></table></div>
 <div><h4>Départ VAVIX 3W (piste 27)</h4><p>Tout droit jusqu'à D2.6 BTZ, virage à droite route 360°, puis direct VAVIX (radial 040 SSN).<br>Montée initiale <b>FL 070</b>. Pente mini 6 % jusqu'à 2 000 ft.</p>
  <svg viewBox="0 0 260 140" class="fsk"><rect x="20" y="104" width="70" height="10" fill="#555"/><text x="24" y="128" font-size="10">RWY 27</text><path d="M20 109 H8 Q0 109 0 100 V40" fill="none" stroke="#1b4fbf" stroke-width="2.5"/><text x="10" y="80" font-size="9" fill="#1b4fbf" transform="rotate(-90 10 80)">360°</text><path d="M0 40 L120 10" stroke="#1b4fbf" stroke-width="2.5" fill="none" marker-end="url(#ar)"/><circle cx="120" cy="10" r="4" fill="none" stroke="#000"/><text x="128" y="14" font-size="11">VAVIX · FL 070</text><text x="36" y="98" font-size="9">D2.6 BTZ</text><defs><marker id="ar" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" fill="#1b4fbf"/></marker></defs></svg></div>
 <div><h4>Panne moteur au décollage</h4><p>${AD.eoProc} · EO ACC <b>${AD.eoAcc} ft</b> · retour ILS Y 27.</p></div>
 <div><h4>Affichages pour le départ</h4><table><tr><td>FCP</td><td>ALT FL 070 (7 000) · HDG 269 · CRS 1 269</td></tr><tr><td>NAV 1</td><td>BTZ 114.15</td></tr><tr><td>NAV 2</td><td>SSN 117.90</td></tr><tr><td>Secours ILS</td><td>BZ 111.35 (retour)</td></tr><tr><td>COM 1 / COM 2</td><td>Sol 121.950, attente Tour 118.700 / Opérations 131.650</td></tr></table></div></div>
 <p class="fnote">Données simplifiées pour l'entraînement au simulateur, d'après l'AIP et les cartes utilisées en séance : non utilisables pour le vol réel.</p></div>`; }
const ATIS_ARR_BB='BIARRITZ INFORMATION LIMA, RECORDED AT 1700 UTC. RUNWAY IN USE 27, EXPECT ILS APPROACH, TRANSITION BIDAC. WIND 300 DEGREES 10 KNOTS. VISIBILITY 7 KILOMETERS. OVERCAST 3000 FEET. TEMPERATURE 9, DEW POINT 6. QNH 1018. TRANSITION LEVEL 60.';
const ATIS_ARR_=()=>BB()?ATIS_ARR_BB:ATIS_ARR_BD;
function ficheBZarr(){ return `<div class="fiche"><div class="fh"><b>LFBZ / BIQ</b><span>BIARRITZ · ARRIVÉE ILS 27</span><i>Fiche d'entraînement MChaCha</i></div>
 <div class="fg"><div><h4>Aérodrome</h4><table><tr><td>Altitude</td><td>245 ft · seuil 27 à 219 ft</td></tr><tr><td>Piste 27</td><td>2 250 m × 45 m · QFU 269° · dégagement à droite à mi-piste</td></tr><tr><td>Altitude de transition</td><td>5 000 ft · niveau de transition 60</td></tr><tr><td>Poste</td><td>groupe de parc (GPU) disponible à l'arrivée</td></tr></table></div>
 <div><h4>Fréquences</h4><table><tr><td>ATIS</td><td>128.230</td></tr><tr><td>Biarritz Approche</td><td>125.600</td></tr><tr><td>Biarritz Tour</td><td>118.700</td></tr><tr><td>Biarritz Sol</td><td>121.950</td></tr></table></div>
 <div><h4>Moyens radio</h4><table><tr><td>ILS 27 · LOC BZ</td><td>111.35 · CRS 269°</td></tr><tr><td>VOR DME BTZ</td><td>114.15</td></tr></table></div>
 <div><h4>Transition BIDAC</h4><p>BIDAC (IAF) <b>4 000 ft</b> → route <b>293°</b>, descente <b>3 000 ft</b> → interception du LOC 269 vers 10 NM → FAF D7.2 BZ à <b>2 500 ft</b>, plan 3°.</p>
  <svg viewBox="0 0 260 120" class="fsk"><rect x="20" y="58" width="50" height="9" fill="#555"/><text x="22" y="82" font-size="10">RWY 27</text><path d="M70 62 L200 62" stroke="#1b4fbf" stroke-width="2.5"/><path d="M250 100 L190 62" stroke="#1b4fbf" stroke-width="2.5" fill="none"/><circle cx="250" cy="100" r="4" fill="none" stroke="#000"/><text x="200" y="116" font-size="10">BIDAC 4000</text><text x="150" y="54" font-size="9">LOC 269° · 3000</text><path d="M20 62 H8 Q2 62 2 54 V14" stroke="#c03" stroke-width="2" stroke-dasharray="5 3" fill="none"/><text x="8" y="12" font-size="9" fill="#c03">RDG : 360°, 4000</text></svg></div>
 <div><h4>ILS 27</h4><p>DA <b>419 ft (200 ft)</b> · RVR mini <b>550 m</b>.<br>Remise de gaz : <b>tout droit jusqu'à D2.6 BTZ, virage à droite route 360°, montée 4 000 ft</b>.<br>EO ACC <b>1 600 ft</b>.</p></div>
 <div><h4>Affichages pour l'arrivée</h4><table><tr><td>NAV 1 / NAV 2</td><td>ILS 111.35 CRS 269 / BTZ 114.15</td></tr><tr><td>Minimums</td><td>DA 419 (DH 200)</td></tr><tr><td>Altitude de remise de gaz</td><td>4 000 ft</td></tr></table></div></div>
 <p class="fnote">Données simplifiées pour l'entraînement au simulateur : non utilisables pour le vol réel.</p></div>`; }
function ficheBD(){ return `<div class="fiche"><div class="fh"><b>LFBD / BOD</b><span>BORDEAUX MÉRIGNAC</span><i>Fiche d'entraînement MChaCha</i></div>
 <div class="fg"><div><h4>Aérodrome</h4><table><tr><td>Altitude</td><td>162 ft · seuil 23 à 151 ft</td></tr><tr><td>Piste 23</td><td>3 100 m × 45 m · QFU 226° · première sortie à gauche</td></tr><tr><td>Altitude de transition</td><td>5 000 ft · niveau de transition 60</td></tr></table></div>
 <div><h4>Fréquences</h4><table><tr><td>ATIS</td><td>131.050</td></tr><tr><td>Bordeaux Approche</td><td>118.600</td></tr><tr><td>Mérignac Tour</td><td>118.300</td></tr><tr><td>Mérignac Sol</td><td>121.900</td></tr></table></div>
 <div><h4>Moyens radio</h4><table><tr><td>VOR DME BMC</td><td>115.65</td></tr><tr><td>ILS 23 · LOC</td><td>109.70 · CRS 226°</td></tr></table></div>
 <div><h4>Arrivée VAVIX 1Z</h4><p>VAVIX <b>FL 140</b> → BD610 <b>5 000 ft ou plus</b> → BD620 <b>4 000 ft</b> → vecteurs radar pour l'ILS 23.</p></div>
 <div><h4>ILS 23</h4><p>Interception du LOC à 3 000 ft, glide intercepté vers 9 NM (plan 3°).<br>DA <b>360 ft (200 ft)</b> · RVR mini <b>550 m</b>.<br>Remise de gaz : <b>tout droit, montée 3 000 ft</b>.<br>EO ACC <b>1 700 ft</b> (plus grande de l'altitude publiée et de l'altitude terrain + 1 500 ft).</p>
  <svg viewBox="0 0 260 120" class="fsk"><rect x="150" y="90" width="60" height="10" fill="#555"/><text x="156" y="114" font-size="10">RWY 23</text><path d="M10 20 L150 95" stroke="#1b4fbf" stroke-width="2.5" fill="none"/><text x="18" y="16" font-size="10">LOC 226° · 3 000 ft</text><path d="M210 95 L250 95 Q258 95 258 85 V40" stroke="#c03" stroke-width="2" stroke-dasharray="5 3" fill="none"/><text x="190" y="40" font-size="9" fill="#c03">RDG : 3 000</text></svg></div>
 <div><h4>Affichages pour l'arrivée</h4><table><tr><td>NAV 1 / NAV 2</td><td>ILS 109.70 CRS 226 / BMC 115.65</td></tr><tr><td>Minimums</td><td>DA 360 (DH 200)</td></tr><tr><td>Altitude de remise de gaz</td><td>3 000 ft</td></tr></table></div></div>
 <p class="fnote">Données simplifiées pour l'entraînement au simulateur : non utilisables pour le vol réel.</p></div>`; }
function dossierHTML(){ const D=P.day; return `<div class="fiche dossier"><div class="fh"><b>DOSSIER DU VOL</b><span>${FI().cs} · ${FI().route} · CBJET 45 F-GPKN</span><i>${D.apu?'':'MEL : APU inopérant'}</i></div>
 <div class="fg"><div><h4>Météo</h4><pre>METAR LFBZ ${D.atisT.slice(0,2)}${D.atisT.slice(2)}Z ${String(D.wd).padStart(3,'0')}${String(D.ws).padStart(2,'0')}KT ${D.vis>=9999?'9999':String(D.vis).padStart(4,'0')} ${D.precip?'-RA ':''}${({F:'FEW',S:'SCT',B:'BKN',O:'OVC'})[D.cl]}${String(D.clb/100).padStart(3,'0')} ${D.t<0?'M'+(-D.t):D.t}/${D.td<0?'M'+(-D.td):D.td} Q${D.qnh}
TAF LFBZ 25010KT 9999 SCT030 BECMG 4000 -RA BKN012
METAR LFBD 1700Z 25008KT 9999 BKN025 11/07 Q1016
TAF LFBD 24010KT 9999 BKN025 PROB30 TEMPO 4000 SHRA
METAR LFBO 1700Z 29012KT CAVOK 13/05 Q1017</pre></div>
 <div><h4>NOTAM</h4><p>LFBZ : RAS pour la piste 27. LFBD : taxiway W fermé. ${D.apu?'':'<b>Avion : APU inopérant (MEL) → décollage BLEED ON.</b>'}</p></div>
 <div><h4>OFP (extrait)</h4><table><tr><td>Délestage ${FI().route}</td><td>${LD.trip} kg · 35 min · FL ${BB()?100:140}</td></tr><tr><td>Dégagement</td><td>${LD.altAd} : ${LD.alt} kg</td></tr><tr><td>Passagers prévus</td><td>${LD.pax}</td></tr><tr><td>ZFW estimée</td><td>${fmtK(LD.zfw)} kg</td></tr></table></div></div></div>`; }
function loadsheetHTML(){ const {x}=calc(P.day); return `<div class="fiche"><div class="fh"><b>LOAD SHEET</b><span>${FI().cs} · ${FI().route}</span><i>édition finale</i></div><div class="fg"><div><table>
 <tr><td>Passagers</td><td>${LD.pax} (44 / 0 / 0)</td></tr><tr><td>DOW</td><td>${fmtK(LD.dow)}</td></tr><tr><td>ZFW</td><td>${fmtK(LD.zfw)} (max 19 000)</td></tr><tr><td>Take-off fuel</td><td>${fmtK(x.tof)}</td></tr><tr><td>TOW</td><td><b>${fmtK(x.tow)}</b> (MTOW utile ${fmtK(x.mtow)})</td></tr><tr><td>Trip</td><td>${LD.trip}</td></tr><tr><td>LAW</td><td>${fmtK(x.lw)} (max 21 000)</td></tr><tr><td>MAC TOW</td><td>${LD.mac} %</td></tr></table></div>
 <div><h4>À faire (§ 6.2)</h4><p>Le CDB annonce les passagers et la ZFW, l'OPL la rentre page PERF INIT et annonce la GW. Page TAKE OFF 1 : PRE-FLT COMPLETE, MAC → trim, puis sélectionner V1 VR V2. Recopier TOW, TRIM et vitesses sur le carton.</p></div></div></div>`; }

// ---------- Formulaires carburant / limitation structurale ----------
function fuelForm(){ const {x}=calc(P.day); const L=[['taxi','A · Roulage (départ)'],['trip','B · Délestage '+FI().route],['rr','C · Réserve de route (5 %, mini 300)'],['alt','D · Dégagement '+LD.altAd],['fin','E · Réserve finale (30 min)'],['min','Total minimum'],['block','BLOCK proposé']];
  return `<div class="pform" data-form="fuel"><h4>Plan de vol carburant · CDB</h4><p class="ph">Valeurs proposées par le plan de vol (OFP). Le CDB les contrôle (règles du § 3.6), décide d'un éventuel supplément, puis valide. Le mécanicien a fait le plein à ${fmtK(x.block)} kg.</p>
  <table>${L.map(([k,t])=>`<tr class="${k=='block'?'tot':''}"><td>${t}</td><td><b class="fv">${fmtK(x[k])}</b> kg</td></tr>`).join('')}
  <tr><td>Carburant au décollage (block − roulage)</td><td><b class="fv">${fmtK(x.tof)}</b> kg</td></tr></table>
  <div class="pb"><button data-chk="fuel" class="pri">✓ Plan carburant vérifié (CDB)</button><button data-sol="fuel">Voir le calcul</button></div><p class="psol">${P.done.fuel?'✓ Plan carburant validé.':''}</p></div>`; }
function structForm(){ const f=P.forms.struct||{}; const L=[['zfwL','ZFW : 19 000 + carburant au décollage'],['towL','TOW : MTOW'],['ldwL','LDGW : 21 000 + délestage'],['struct','Limitation structurale (la plus petite)']];
  return `<div class="pform" data-form="struct"><h4>Limitation structurale · CDB</h4><p class="ph">Toutes les limitations ramenées au décollage (§ 3.15). Carburant au décollage = block − roulage.</p><table>${L.map(([k,t])=>`<tr><td>${t}</td><td><input data-k="${k}" value="${f[k]||''}" inputmode="numeric"> kg</td></tr>`).join('')}</table><div class="pb"><button data-chk="struct">Vérifier</button><button data-sol="struct">Voir le calcul</button></div><p class="psol"></p></div>`; }

// ---------- Cartons (même présentation que le mémento) ----------
function inp(card,k,w,ph=''){ const v=(P.cards[card]||{})[k]||''; return `<input class="ci" data-card="${card}" data-k="${k}" style="width:${w}px" value="${String(v).replace(/"/g,'&quot;')}" placeholder="${ph}">`; }
function tog(card,k,opts){ const v=(P.cards[card]||{})[k]||''; return `<span class="ctg" data-card="${card}" data-k="${k}">${opts.map(o=>`<b class="${v==o?'on':''}" data-v="${o}">${o}</b>`).join('')}</span>`; }
function cardTO(){ return `<div class="carton" data-cardid="to"><div class="cr r1"><div class="c w2"><small>FLIGHT</small><span class="fx">${FI().cs}</span></div><div class="c logo">✈ MAT·FC</div></div>
 <div class="cr"><div class="c"><small>ATIS</small>${inp('to','atis',70,'K / 1600')}</div><div class="c w2"><small>CLEARANCE</small>${inp('to','clr',190,'')}</div></div>
 <div class="cr"><div class="c"><small>RWY</small>${tog('to','cond',['D','W','C'])}${inp('to','rwy',34)}</div><div class="c"><small>WIND</small>${inp('to','wind',64,'300/10')}</div><div class="c"><small>TEMP</small>${inp('to','temp',52,'9/6')}</div><div class="c"><small>CLOUD</small>${inp('to','cloud',62,'O 3000')}</div></div>
 <div class="cr"><div class="c"><small>FLAP</small>${inp('to','flap',30)}</div><div class="c"><small>VIS</small>${inp('to','vis',56)}</div><div class="c"><small>QNH</small>${inp('to','qnh',50)}</div><div class="c"></div></div>
 <div class="cr"><div class="c w2"><small>ANTI-ICING</small>${tog('to','ai',['YES','NO'])}</div><div class="c w2"></div></div>
 <div class="cr"><div class="c"><small>T FLEX</small>${inp('to','tf',40)}</div><div class="c"><small>N1 FLEX</small>${inp('to','n1flx',44)}</div><div class="c"><small>N1 TO</small>${inp('to','n1to',44)}</div></div>
 <div class="cr"><div class="c"><small>PLTOW</small>${inp('to','pltow',62)}</div><div class="c"><small>N1 CLB</small>${inp('to','n1clb',44)}</div><div class="c"><small>N1 MCT</small>${inp('to','n1mct',44)}</div></div>
 <div class="cr"><div class="c"><small>MTOW</small>${inp('to','mtow',62)}</div><div class="c"><small>MSA</small>${inp('to','msa',50)}</div><div class="c"><small>EO ACC</small>${inp('to','eoacc',50)}</div></div>
 <div class="cr big"><div class="c col"><div class="cl"><small>TOW</small>${inp('to','tow',62)}</div><div class="cl"><small>TRIM</small>${inp('to','trim',40)}</div><div class="cl"><small>V1</small>${inp('to','v1',40)}</div><div class="cl"><small>VR</small>${inp('to','vr',40)}</div><div class="cl"><small>V2</small>${inp('to','v2',40)}</div></div>
  <div class="c sk"><svg viewBox="0 0 200 150"><path d="M100 128 V62 Q100 34 128 34" fill="none" stroke="#111" stroke-width="2"/><path d="M128 34 l-9 -5 l0 10z" fill="#111"/><path d="M84 128 L116 128 L110 146 L90 146 Z" fill="none" stroke="#111"/><text x="92" y="141" font-size="10">27</text></svg>
   <span class="ska">${inp('to','eoalt',44,'alt')}</span><span class="skt">${inp('to','eotrk',70,'route')}</span></div></div>
 <div class="cr"><div class="c w3"><small>RETOUR</small>${inp('to','ret',110,'ILS …')}</div></div>
 <div class="cfoot"><button data-chkcard="to">Vérifier le carton</button><button data-solcard="to">Voir les explications</button><span class="cres"></span></div><p class="psol"></p></div>`; }
function cardLDG(){ return `<div class="carton" data-cardid="ldg"><div class="cr r1"><div class="c w2"><small>FLIGHT</small><span class="fx">${FI().cs}</span></div><div class="c logo">✈ MAT·FC</div></div>
 <div class="cr"><div class="c"><small>ATIS</small>${inp('ldg','atis',70,BB()?'L 1700':'R 1700')}</div><div class="c"><small>WIND</small>${inp('ldg','wind',64)}</div><div class="c"><small>TEMP</small>${inp('ldg','temp',52)}</div><div class="c"><small>CLOUD</small>${inp('ldg','cloud',62)}</div></div>
 <div class="cr"><div class="c"><small>RWY</small>${tog('ldg','cond',['D','W','C'])}${inp('ldg','rwy',34)}</div><div class="c"><small>VIS</small>${inp('ldg','vis',56)}</div><div class="c"><small>QNH</small>${inp('ldg','qnh',50)}</div><div class="c"></div></div>
 <div class="cr"><div class="c"><small>LW</small>${inp('ldg','lw',62)}</div><div class="c"><small>FLAP</small>${inp('ldg','flap',50)}</div><div class="c"><small>EO ACC</small>${inp('ldg','eoacc',50)}</div></div>
 <div class="cr big"><div class="c sk w4"><svg viewBox="0 0 300 150"><path d="M20 20 L50 44" stroke="#111" stroke-width="2"/><path d="M50 44 l-10 -1 l5 -8z" fill="#111"/><path d="M150 128 V60 Q150 30 120 30 Q95 30 95 60 V84" fill="none" stroke="#111" stroke-width="2"/><path d="M95 84 l-5 -9 l10 0z" fill="#111"/><path d="M134 128 L166 128 L160 146 L140 146 Z" fill="none" stroke="#111"/><text x="142" y="141" font-size="10">${BB()?27:23}</text></svg>
   <span class="skS">${inp('ldg','star',90,'arrivée')}</span><span class="skG">${inp('ldg','ga',50,'alt')}</span></div></div>
 <div class="cr"><div class="c"><small>APP</small>${inp('ldg','app',80)}</div><div class="c w2"><small>MDA / DA</small>${inp('ldg','da',90,BB()?'419 (200)':'360 (200)')}</div></div>
 <div class="cr"><div class="c"><small>RVR / VIS</small>${inp('ldg','rvr',60)}</div><div class="c w2"></div></div>
 <div class="cfoot"><button data-chkcard="ldg">Vérifier le carton</button><button data-solcard="ldg">Voir les explications</button><span class="cres"></span></div><p class="psol"></p></div>`; }

// valeurs attendues des cartons (texte normalisé, ou liste de réponses acceptées)
function expect(card){ const D=P.day, {x}=calc(D);
  if(card=='to'){ return {atis:[D.atis+D.atisT],rwy:['27'],cond:['D'],wind:[`${D.wd}/${D.ws}`,`${String(D.wd).padStart(3,'0')}/${D.ws}`],temp:[`${D.t}/${D.td}`],cloud:[D.cl+D.clb],
    vis:D.vis>=9999?['9999','10000','10KM']:[String(D.vis)],qnh:[String(D.qnh)],flap:['2'],ai:[x.ai],tf:x.tf?[String(x.tf)]:['—','-','NON','NO',''],n1flx:x.n1flx?[x.n1flx.toFixed(1)]:['—','-',''],
    n1to:['91.6'],n1clb:['89.7'],n1mct:['92.7'],pltow:x.pltow?[String(x.pltow)]:['FORBIDDEN'],mtow:x.mtow?[String(x.mtow)]:['—'],msa:['2300'],eoacc:['1600'],
    tow:[String(x.tow)],trim:[String(x.trim),'+'+x.trim,x.trim+'.0','+'+x.trim+'.0'],v1:[String(x.v1)],vr:[String(x.vr)],v2:[String(x.v2)],eoalt:['800'],eotrk:['360','360TRACK','360°','360TRK','R360'],ret:['ILS27','ILSY27','ILSZ27']}; }
  if(BB()) return {atis:['L1700'],wind:['300/10'],temp:['9/6'],cloud:['O3000'],rwy:['27'],cond:['D'],vis:['7000','7KM'],qnh:['1018'],lw:[String(x.lw)],flap:['FULL'],eoacc:['1600'],
    star:['BIDAC'],ga:['4000'],app:['ILS27','ILSZ27','ILSY27'],da:['419(200)','419/200','419'],rvr:['550']};
  const A=ARR; return {atis:['R1700'],wind:['250/8','250/08'],temp:['11/7'],cloud:['B2500'],rwy:['23'],cond:['D'],vis:['10000','9999','10KM'],qnh:['1016'],lw:[String(x.lw)],flap:['FULL'],eoacc:['1700'],
    star:['VAVIX1Z','VAVI1Z'],ga:['3000'],app:['ILS23'],da:['360(200)','360/200','360'],rvr:['550']}; }
const PART1=['atis','rwy','cond','wind','temp','cloud','vis','qnh','flap','ai','tf','n1flx','n1to','n1clb','n1mct','pltow','mtow','msa','eoacc','eoalt','eotrk','ret'], PART2=['tow','trim','v1','vr','v2'];
function checkCard(card,silent){ const E=expect(card), V=P.cards[card]||{}, root=document.querySelector(`.carton[data-cardid="${card}"]`); let bad=0, part1Bad=0, n=0;
  for(const k in E){ const v=n0(V[k]||''), ok=E[k].some(e=>n0(e)==v); n++; if(!ok){ bad++; if(card=='to'&&PART1.includes(k)) part1Bad++; }
    if(root&&!silent){ root.querySelectorAll(`[data-k="${k}"]`).forEach(i=>{ i.classList.toggle('ok',ok); i.classList.toggle('ko',!ok); }); } }
  return {bad,part1Bad,n}; }
function solCard(card){ const D=P.day, {x,why}=calc(D);
  if(card=='to') return `<b>ATIS / météo</b> : relevés de l'ATIS ${natoName(D.atis)}. Nuages : première lettre de la couverture + base (O 3000 = couvert 3 000 ft).<br><b>Anti-icing</b> : givrant si OAT &lt; 10 °C avec humidité (T − Td &lt; 2, visibilité &lt; 1 500 m ou précipitations) → ${x.ai}.<br><b>PLTOW</b> : ${why.pl}<br><b>MTOW</b> : ${why.mtow}<br><b>T FLEX</b> : ${why.tf}<br><b>N1</b> : ${why.n1} N1 FLEX = ${x.n1flx??'—'}.<br><b>MSA, EO ACC, trouée</b> : table et fiche de Biarritz (2 300, 1 600, 800 ft puis route 360).<br><b>2e partie</b> (après le load sheet) : TOW ${fmtK(x.tow)}, TRIM ${x.trim} (MAC ${LD.mac} %), V1 ${x.v1} VR ${x.vr} V2 ${x.v2} lus page TAKE OFF du FMS.`;
  if(BB()) return `<b>ATIS Lima</b> de Biarritz. <b>LW</b> = TOW ${fmtK(x.tow)} − délestage ${LD.trip} = ${fmtK(x.lw)}. Volets FULL. <b>EO ACC</b> 1 600 ft (table de Biarritz). Arrivée : transition BIDAC, ILS 27, DA 419 (200) soit 200 ft au-dessus du seuil à 219 ft, RVR 550, remise de gaz tout droit jusqu'à D2.6 BTZ, virage à droite route 360, montée 4 000 ft.`;
  return `<b>ATIS Romeo</b> de Mérignac. <b>LW</b> = TOW ${fmtK(x.tow)} − délestage ${LD.trip} = ${fmtK(x.lw)}. Volets FULL. <b>EO ACC</b> : plus grande de l'altitude publiée et de l'altitude terrain + 1 500 ft (162 + 1 500 → 1 700). Arrivée VAVIX 1Z, ILS 23, DA 360 (200), RVR 550, remise de gaz tout droit 3 000 ft.`; }

// ---------- Fenêtres ----------
const WINS={};
function openWin(key,title,html,w,h,after){ if(WINS[key]&&!WINS[key].closed){ WINS[key].front(); return WINS[key]; }
  const e=el(`<div class="prepDoc">${html}</div>`); e.style.width=w+'px';
  const fw=FloatWin({title,icon:'📄',el:e,w,h,cls:'prepWin',onClose:()=>{ delete WINS[key]; if(key.startsWith('card_')) placeCards(); }}); WINS[key]=fw; if(after) after(e); return fw; }
function openCard(card){ const t=card=='to'?'Carton décollage':'Carton atterrissage'; openWin('card_'+card,t,card=='to'?cardTO():cardLDG(),380,card=='to'?560:470,e=>{ const r=checkCard(card,true); if(r.bad==0) markCard(card,e); }); }
function markCard(card,root){ const r=checkCard(card); const s=(root||document).querySelector(`.carton[data-cardid="${card}"] .cres`); if(s) s.textContent=r.bad?`${r.n-r.bad}/${r.n} cases justes`:'✓ Carton complet et juste'; return r; }

// ---------- Fenêtre principale « Préparation du vol » ----------
const STEPS=[
 {k:'dos',t:'Dossier : météo, NOTAM, accessibilité',who:'CDB',open:()=>openWin('dos','Dossier du vol',dossierHTML()+quizHTML(),600,560)},
 {k:'fuel',t:'Plan de vol carburant',who:'CDB',open:()=>openWin('fuel','Plan de vol carburant',fuelForm(),420,360)},
 {k:'struct',t:'Limitation structurale',who:'CDB',open:()=>openWin('struct','Limitation structurale',structForm(),420,300)},
 {k:'to1',t:'ATIS, table de limitation → carton décollage (1re partie)',who:'PF',open:()=>{ openWin('atis','ATIS Biarritz',`<div class="fiche"><div class="fh"><b>ATIS</b><span>Biarritz 128.230</span><i></i></div><p class="atx">${atisTxt(P.day)}</p><div class="pb"><button data-say="dep">▶ Écouter</button></div></div>`,520,220); openWin('tab','Table de limitation LFBZ 27',tableHTML(),660,760); openCard('to'); }},
 {k:'dep',t:'Départ : fiche de Biarritz, affichages radionav',who:'PF + PM',open:()=>openWin('fbz','Fiche LFBZ Biarritz',ficheBZ()+`<div class="pb"><button data-chkaff="1">Vérifier mes affichages dans le cockpit</button></div><p class="psol aff"></p>`,640,760)},
 {k:'to2',t:'Load sheet → carton décollage (2e partie)',who:'CDB + OPL',open:()=>{ openWin('ls','Load sheet',loadsheetHTML(),560,320); openCard('to'); }},
 {k:'arr',get t(){ return BB()?'Arrivée : fiche ILS 27 de Biarritz, ATIS → carton atterrissage':'Arrivée : fiche de Bordeaux, ATIS → carton atterrissage'; },who:'PM (en croisière)',open:()=>{ if(BB()) openWin('fbd','Fiche LFBZ arrivée ILS 27',ficheBZarr(),640,640); else openWin('fbd','Fiche LFBD Bordeaux',ficheBD(),640,640); openWin('atis2',BB()?'ATIS Biarritz (arrivée)':'ATIS Mérignac',`<div class="fiche"><div class="fh"><b>ATIS</b><span>${BB()?'Biarritz 128.230':'Mérignac 131.050'}</span><i></i></div><p class="atx">${ATIS_ARR_()}</p><div class="pb"><button data-say="arr">▶ Écouter</button></div></div>`,520,200); openCard('ldg'); }}];
function quizHTML(){ const q=P.forms.quiz||{}; return `<div class="pform" data-form="quiz"><h4>Accessibilité (CDB)</h4>
 <p>Dégagement au décollage nécessaire ? ${['Oui','Non'].map(v=>`<label><input type="radio" name="q1" value="${v}" ${q.q1==v?'checked':''}> ${v}</label>`).join(' ')}</p>
 <p>Nombre de dégagements à destination ? ${['0','1','2'].map(v=>`<label><input type="radio" name="q2" value="${v}" ${q.q2==v?'checked':''}> ${v}</label>`).join(' ')}</p>
 <div class="pb"><button data-chk="quiz">Vérifier</button></div><p class="psol"></p></div>`; }
function stepDone(k){ const r=k=>checkCard('to',true);
  if(k=='to1'){ const c=checkCard('to',true); return c.part1Bad==0; } if(k=='to2'){ const c=checkCard('to',true); return c.bad==0; } if(k=='arr') return checkCard('ldg',true).bad==0;
  return !!P.done[k]; }
function mainHTML(){ return `<div class="prepMain"><p class="ph">Dans l'ordre du vol développé (§ 6.1 et 6.2). Remplissez les cases au clavier ; un carton complet et juste se pose au milieu de la planche de bord.</p>
 <ol>${STEPS.map((s,i)=>`<li class="${stepDone(s.k)?'dn':''}"><button data-step="${i}"><span class="n">${stepDone(s.k)?'✓':i+1}</span><span class="t">${s.t}</span><span class="w">${s.who}</span></button></li>`).join('')}</ol>
 <div class="pb"><label><input type="checkbox" data-rand ${P.rand?'checked':''}> Météo du jour au hasard (entraînement)</label><button data-newday>↻ Nouvelle situation</button><button data-reset>Tout effacer</button></div>
 <p class="ph">Consulter : <button data-open="tab">Table LFBZ 27</button> <button data-open="fbz">Fiche Biarritz</button> <button data-open="fbd">${BB()?'Fiche arrivée ILS 27':'Fiche Bordeaux'}</button> <button data-open="cto">Carton décollage</button> <button data-open="cldg">Carton atterrissage</button></p></div>`; }
function refreshMain(){ const w=WINS.main; if(!w||w.closed) return; const e=w.el; e.innerHTML=mainHTML(); }
window.prepOpen=function(){ if(WINS.main&&!WINS.main.closed){ WINS.main.front(); return; }
  const e=el(`<div class="prepDoc">${mainHTML()}</div>`); e.style.width='520px';
  WINS.main=FloatWin({title:'Préparation du vol · '+FI().cs+' '+FI().route,icon:'🗂',el:e,w:520,h:560,cls:'prepWin',x:20,y:70,scale:Math.min(1,innerHeight*.8/560),onClose:()=>{ delete WINS.main; }}); };

// ---------- Interactions ----------
document.addEventListener('input',e=>{ const i=e.target;
  if(i.classList&&i.classList.contains('ci')){ (P.cards[i.dataset.card]=P.cards[i.dataset.card]||{})[i.dataset.k]=i.value; i.classList.remove('ok','ko'); save(); return; }
  const f=i.closest&&i.closest('.pform'); if(f&&i.dataset.k){ (P.forms[f.dataset.form]=P.forms[f.dataset.form]||{})[i.dataset.k]=i.value; i.classList.remove('ok','ko'); save(); }
  if(f&&i.type=='radio'){ (P.forms.quiz=P.forms.quiz||{})[i.name]=i.value; save(); } });
document.addEventListener('keydown',e=>{ if(e.target.classList&&(e.target.classList.contains('ci')||e.target.closest('.pform'))){ e.stopPropagation(); if(e.key=='Enter'){ const all=$$q('input',e.target.closest('.carton,.pform')); const i=all.indexOf(e.target); if(all[i+1]) all[i+1].focus(); } } },true);
document.addEventListener('click',e=>{ const t=e.target;
  const tg=t.closest&&t.closest('.ctg b'); if(tg){ const s=tg.parentElement; (P.cards[s.dataset.card]=P.cards[s.dataset.card]||{})[s.dataset.k]=tg.dataset.v; s.querySelectorAll('b').forEach(b=>b.classList.toggle('on',b==tg)); save(); return; }
  const st=t.closest&&t.closest('[data-step]'); if(st){ STEPS[+st.dataset.step].open(); return; }
  const op=t.closest&&t.closest('[data-open]'); if(op){ const k=op.dataset.open; if(k=='tab') openWin('tab','Table de limitation LFBZ 27',tableHTML(),660,760); if(k=='fbz') STEPS[4].open(); if(k=='fbd'&&BB()) STEPS[6].open(); else if(k=='fbd') openWin('fbd','Fiche LFBD Bordeaux',ficheBD(),640,640); if(k=='cto') openCard('to'); if(k=='cldg') openCard('ldg'); return; }
  if(t.closest&&t.closest('[data-newday]')){ P.day=P.rand?newDay():Object.assign({},DAY0); P.cards={to:{},ldg:P.cards.ldg||{}}; P.forms={}; P.done={}; save(); Object.keys(WINS).forEach(k=>{ if(k!='main') WINS[k].close(); }); refreshMain(); placeCards(); toast&&toast(P.rand?'Nouvelle situation tirée au hasard':'Situation du vol '+FI().cs); return; }
  if(t.closest&&t.closest('[data-reset]')){ P={day:P.rand?P.day:Object.assign({},DAY0),rand:P.rand,done:{},cards:{to:{},ldg:{}},forms:{}}; save(); Object.keys(WINS).forEach(k=>{ if(k!='main') WINS[k].close(); }); refreshMain(); placeCards(); return; }
  const rd=t.closest&&t.closest('[data-rand]'); if(rd){ P.rand=rd.checked; save(); return; }
  const say=t.closest&&t.closest('[data-say]'); if(say){ try{ audioInit(); speak(say.dataset.say=='dep'?atisTxt(P.day):ATIS_ARR_(),'ATIS'); }catch(err){} return; }
  const ck=t.closest&&t.closest('[data-chk]'); if(ck){ const k=ck.dataset.chk, f=ck.closest('.pform'), {x,why}=calc(P.day); let ok=true;
    if(k=='fuel'){ if(opened.cdb){ setTimeout(()=>{ if(WINS.fuel) WINS.fuel.close(); STEPS[2].open(); },900); } f.querySelector('.psol').textContent='✓ Plan carburant validé : block '+fmtK(x.block)+' kg, carburant au décollage '+fmtK(x.tof)+' kg (à reporter dans la limitation structurale).'; }
    else if(k=='quiz'){ const q=P.forms.quiz||{}; ok=q.q1=='Non'&&q.q2=='1'; f.querySelector('.psol').innerHTML=ok?'✓ Juste : le départ est accessible (pas de dégagement au décollage) et la destination aussi (un seul dégagement à destination).':'✗ Revoyez : départ accessible → pas de dégagement au décollage ; destination accessible → un seul dégagement.'; }
    else { const F=P.forms[k]||{}; f.querySelectorAll('input[data-k]').forEach(i=>{ const g=Math.abs((+String(F[i.dataset.k]||'').replace(/\s/g,''))-x[i.dataset.k])<1; i.classList.toggle('ok',g); i.classList.toggle('ko',!g); if(!g) ok=false; });
      f.querySelector('.psol').textContent=ok?'✓ Juste.':'✗ Certaines cases sont fausses (en rouge).'; }
    if(ok){ P.done[k=='quiz'?'dos':k]=1; save(); refreshMain(); } return; }
  const sl=t.closest&&t.closest('[data-sol]'); if(sl){ const {why}=calc(P.day); sl.closest('.pform').querySelector('.psol').textContent=sl.dataset.sol=='fuel'?why.fuel:why.struct; return; }
  const cc=t.closest&&t.closest('[data-chkcard]'); if(cc){ const card=cc.dataset.chkcard, r=markCard(card); refreshMain(); placeCards(); if(r.bad==0) toast&&toast('Carton complet : posé au milieu de la planche de bord'); return; }
  const sc=t.closest&&t.closest('[data-solcard]'); if(sc){ sc.closest('.carton').querySelector('.psol').innerHTML=solCard(sc.dataset.solcard); return; }
  const af=t.closest&&t.closest('[data-chkaff]'); if(af){ const L=[['ALT sélectée FL 070',S.fcp.alt==7000],['HDG 269',Math.abs(S.fcp.hdg-269)<=1],['CRS 1 269',Math.abs(S.fcp.crs1-269)<=1],['NAV 1 BTZ 114.15',S.rtu.nav[0]=='114.15'],['NAV 2 SSN 117.90',S.rtu.nav[1]=='117.90']];
    af.closest('.prepDoc').querySelector('.aff').innerHTML=L.map(([n,o])=>`${o?'✓':'✗'} ${n}`).join('<br>'); if(L.every(l=>l[1])){ P.done.dep=1; save(); refreshMain(); } return; }
  const mini=t.closest&&t.closest('[data-minicard]'); if(mini){ openCard(mini.dataset.minicard); return; }
});

// ---------- Cartons posés au milieu de la planche de bord ----------
function miniHTML(card){ const V=P.cards[card]||{}; const rows=card=='to'?[['ATIS',V.atis],['RWY',V.rwy],['WIND',V.wind],['QNH',V.qnh],['T FLEX',V.tf],['PLTOW',V.pltow],['MTOW',V.mtow],['TOW',V.tow],['V1 VR V2',[V.v1,V.vr,V.v2].join(' ')]]:[['ATIS',V.atis],['RWY',V.rwy],['WIND',V.wind],['QNH',V.qnh],['LW',V.lw],['APP',V.app],['DA',V.da],['EO ACC',V.eoacc]];
  return `<div class="miniCard" data-minicard="${card}" title="Cliquer pour afficher le carton en 2D"><b>${card=='to'?'DÉCOLLAGE':'ATTERRISSAGE'} · ${FI().cs}</b>${rows.map(r=>`<div><span>${r[0]}</span><i>${r[1]||''}</i></div>`).join('')}</div>`; }
function placeCards(){ const mp=window.CK&&CK.panels&&CK.panels.mp; if(!mp) return; let host=null;
  // si la planche est affichée en 2D, ses éléments sont dans la fenêtre : on cherche le conteneur où qu'il soit
  host=document.querySelector('.cartHost'); if(!host){ host=document.createElement('div'); host.className='cartHost'; (mp.querySelector('.duE')||mp).appendChild(host); }
  const on=['to','ldg'].filter(c=>checkCard(c,true).bad==0); host.innerHTML=on.map(miniHTML).join(''); }
setTimeout(placeCards,2500); setInterval(()=>{ const h=document.querySelector('.cartHost'); if(window.CK&&CK.panels&&!h) placeCards(); },3000);
// bouton « Prépa » dans la barre des panneaux 2D
setInterval(()=>{ const b=document.getElementById('flBar'); if(b&&!b.querySelector('[data-prepbtn]')){ const x=document.createElement('button'); x.dataset.prepbtn=1; x.title='Préparation du vol : dossier, carburant, limitations, cartons, fiches'; x.innerHTML='🗂<span>Prépa</span>'; x.onclick=()=>prepOpen(); b.prepend(x); } },1000);
function fillAll(k){ const {x}=calc(P.day);
  if(k=='dos'){ P.forms.quiz={q1:'Non',q2:'1'}; P.done.dos=1; }
  if(k=='cdb'||k=='fuel'){ P.done.fuel=1; }
  if(k=='cdb'||k=='struct'){ P.forms.struct={zfwL:x.zfwL,towL:x.towL,ldwL:x.ldwL,struct:x.struct}; P.done.struct=1; }
  if(k=='to1'||k=='to2'){ const E=expect('to'), c=P.cards.to=P.cards.to||{}; for(const q in E) if(k=='to2'||PART1.includes(q)) if(!E[q].some(e=>n0(e)==n0(c[q]||''))) c[q]=E[q][0]; if(k=='to1') P.done.dep=1; }
  if(k=='ldg'){ const E=expect('ldg'), c=P.cards.ldg=P.cards.ldg||{}; for(const q in E) if(!E[q].some(e=>n0(e)==n0(c[q]||''))) c[q]=E[q][0]; }
  save(); }
const GATE={dos:{ok:()=>!!P.done.dos,open:()=>STEPS[0].open(),msg:'Préparation du vol : commencez par le dossier (météo, NOTAM, accessibilité).'},
 cdb:{ok:()=>P.done.fuel&&P.done.struct,open:()=>{ STEPS[P.done.fuel?2:1].open(); },msg:'Préparation : plan carburant puis limitation structurale (CDB).'},
 to1:{ok:()=>checkCard('to',true).part1Bad==0,open:()=>STEPS[3].open(),msg:'Préparation : ATIS, table de limitation et carton décollage, 1re partie (PF).'},
 to2:{ok:()=>checkCard('to',true).bad==0,open:()=>STEPS[5].open(),msg:'Load sheet : complétez la 2e partie du carton décollage.'},
 ldg:{ok:()=>checkCard('ldg',true).bad==0,open:()=>STEPS[6].open(),get msg(){ return BB()?'Préparation de l\'arrivée : fiche ILS 27 (transition BIDAC) et carton atterrissage.':'Préparation de l\'arrivée : fiche de Bordeaux et carton atterrissage.'; }}};
const opened={};
function flightDay(){ if(P.rand||JSON.stringify(P.day)!=JSON.stringify(DAY0)){ P.rand=false; P.day=Object.assign({},DAY0); P.cards={to:{},ldg:{}}; P.forms={}; P.done={}; save(); refreshMain(); placeCards(); } }
function gate(k){ const G=GATE[k]; if(!G) return true;
  if(window.VD&&VD.demo){ if(!G.ok()) { flightDay(); fillAll(k); refreshMain(); placeCards(); } return true; }
  if(G.ok()){ if(opened[k]){ delete opened[k]; refreshMain(); placeCards(); } return true; }
  if(!opened[k]){ opened[k]=1; flightDay(); Object.keys(WINS).forEach(w=>{ if(w!='main') WINS[w].close(); }); prepOpen(); G.open(); try{ toast(G.msg); }catch(e){} }
  return false; }
function autofill(k){ flightDay(); fillAll(k); Object.keys(WINS).forEach(w=>{ if(w!='main') WINS[w].close(); }); refreshMain(); placeCards(); delete opened[k]; }
// vol lancé à une étape plus loin : ce qui précède est considéré comme préparé
const GPH={dos:'bd_meet',cdb:'bd_prep',to1:'bd_prep',to2:'bd_board',ldg:'bd_crz'};
const gphIdx=(L,k)=>{ const i=L.indexOf(GPH[k]); return i>=0||k!='ldg'?i:L.indexOf('bb_crz'); };
if(window.VD){ const st0=VD.start; VD.start=function(ph,...r){ try{ Object.keys(opened).forEach(k=>delete opened[k]); const L=(typeof VDP!='undefined'?VDP:[]).map(p=>p.id);
    for(const k in GPH){ const i=gphIdx(L,k); if(i>=0&&i<ph&&!GATE[k].ok()){ flightDay(); fillAll(k); } } placeCards(); refreshMain(); }catch(e){ console.warn(e); }
  return st0.call(this,ph,...r); }; }
function reload(){ P=load(); Object.keys(WINS).forEach(w=>{ if(w!='main') WINS[w].close(); }); refreshMain(); const h=document.querySelector('.cartHost'); if(h) h.innerHTML=''; placeCards(); }
window.PREP={reload,gate,autofill,open:prepOpen,calc:()=>calc(P.day),state:()=>P,placeCards};
})();
