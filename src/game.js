'use strict';
/* =====================================================================
   RIDER #20 · CAMINO AL ORO — 3D EN PRIMERA PERSONA
   Recreación de la pista olímpica de BMX de Deodoro (Río 2016)
   ===================================================================== */
(function(){
if(THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
const $=id=>document.getElementById(id);
const glc=$('gl'),hud=$('hud');let hx=hud.getContext('2d');
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const sstep=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};

/* ============================ PISTAS ============================ */
// Recreaciones aproximadas: longitud, rampa y carácter según datos públicos; los obstáculos exactos son interpretación.
// Obstáculos: D1/D2/D3 dobles, T1/T2 mesas, SU step-up, ['R',n,altura,largo] lomas/sección rítmica.
const RAMP8=[[0,8],[5.05,8],[5.7,7.82],[9,6.3],[13,3.75],[17,1.6],[21,0.35],[24.5,0]];
const RAMP10=[[0,10],[5.05,10],[5.7,9.78],[9,7.9],[13,4.75],[17,2.0],[21,0.45],[25.5,0]];
const RAMP5=[[0,5],[5,5]];for(let k=1;k<=10;k++)RAMP5.push([5+1.4*k,Math.round(5*Math.pow(1-k/10,1.6)*1e4)/1e4]);   // rampa amateur de 5 m (Rock Hill real)
const RAMP35=[[0,8],[5.05,8],[5.7,7.72],[8,6.05],[11,3.5],[14,1.4],[17,0.3],[19.5,0]];
const TRACKS={
  beijing:{mode:'olympics',date:'22 de agosto de 2008',name:'PEKÍN 2008',venue:'Laoshan BMX · Pekín',year:2008,R:11,bank:22,start:RAMP8,straights:[110,80,70,65],fin:400,dirt:0xb08a5a,
    info:'La primera pista olímpica de BMX: rectas largas y peraltes abiertos al pie de las colinas de Laoshan.',scen:{flag:'CHN',greatwall:true,mountains:0x6b6a4a,trees:'round',haze:true,near:true},
    day:{top:0x8fa6bf,hor:0xe6dfcc,bot:0x8a7a5a,sun:[0.4,0.45,-0.4],sunC:0xfff0d0,hemiS:0xeae4d4,hemiG:0x6b5a3a,hemiI:0.85,dirC:0xfff4e0,dirI:0.8,fog:[90,520],night:false},
    banners:[['BEIJING','#c8102e','#ffd21a'],['LAOSHAN','#c8102e','#fff'],['BMX RACING','#1550c8','#fff'],['PEKÍN 2008','#111','#ffd21a']],
    prog:[[['to',30],'D1',['f',4],['R',3,0.75,10],['f',3],'T1'],[['f',6],'D3',['f',4],['R',2,0.7,10],['f',3],'D2'],[['f',6],'SU',['f',4],'T2',['f',4],['R',1,0.6,8]],[['f',6],['R',4,0.65,6.5]]]},
  london:{mode:'olympics',date:'10 de agosto de 2012',name:'LONDRES 2012',venue:'Parque Olímpico · Stratford',year:2012,R:9,bank:28,start:RAMP8,straights:[130,95,90,75],fin:450,dirt:0x9c7048,
    info:'450 m con rampa de 8 m y peraltes muy cerrados. La pista más larga de las olímpicas.',scen:{flag:'GBR',shard:true,city:0x8a8f99,trees:'round',orbit:true,stadium:true,lvelo:true},
    day:{top:0x7d93ae,hor:0xd9dee4,bot:0x6e7f5a,sun:[0.3,0.5,0.5],sunC:0xd8dde6,hemiS:0xdde4ec,hemiG:0x5a5a48,hemiI:0.9,dirC:0xeef0f4,dirI:0.65,fog:[110,600],night:false},
    banners:[['LONDRES','#1a2a6a','#fff'],['STRATFORD','#d81e2a','#fff'],['BMX RACING','#111','#ffd21a'],['OLYMPIC PARK','#1a2a6a','#ff8fd0']],
    prog:[[['to',30],'D1',['f',4],'SU',['f',5],['R',3,0.7,8],['f',3],'D2'],[['f',6],'T2',['f',5],['R',4,0.65,7],['f',4],'D3'],[['f',6],'D2',['f',4],'T1',['f',5],['R',3,0.75,9]],[['f',6],['R',5,0.65,6.5]]]},
  rio:{mode:'olympics',date:'19 de agosto de 2016',name:'RÍO 2016',venue:'Deodoro · Río de Janeiro',year:2016,R:11,bank:24,start:RAMP8,straights:[112,82,60,82.32],fin:402,dirt:0xcf9c62,
    info:'400 m, rectas de grava y peraltes de asfalto, lomas cada 10 m y sección rítmica al final.',scen:{flag:'BRA',christ:true,mountains:0x2c5a34,trees:'palm'},
    banners:[['DEODORO · RIO','#0b8a3a','#ffd21a'],['BMX RACING','#1550c8','#fff'],['RIO DE JANEIRO','#0b8a3a','#fff'],['SUPERCROSS','#111','#ffd21a'],['UCI BMX','#1550c8','#ffd21a']],
    prog:[[['to',30],'D1',['to',55],['R',3,0.75,10],['f',4],'T1'],[['f',6],'SU',['f',5],['R',2,0.7,10],['f',3],'D2'],[['f',6],'T2',['f',4],'D3',['f',4],['R',1,0.6,8]],[['f',6],['R',5,0.65,6.5]]]},
  tokyo:{mode:'olympics',date:'30 de julio de 2021',name:'TOKIO 2020',venue:'Ariake Urban Sports Park · Tokio',year:2021,R:10,bank:26,start:RAMP35,straights:[115,85,75,75],fin:400,dirt:0xb8754a,
    info:'Unos 400 m, rampa de 8 m con 35° de inclinación, saltos y peraltes alternados junto a la bahía.',scen:{flag:'JPN',tokyotower:true,fuji:true,city:0xa8b0bc,sea:true,trees:'round',bridge:true},
    day:{top:0x1f78e0,hor:0xd6ecff,bot:0x5a7a8a,sun:[0.2,0.75,-0.3],sunC:0xfff6d8,hemiS:0xe6f4ff,hemiG:0x6a5a48,hemiI:0.9,dirC:0xffffff,dirI:1.05,fog:[150,750],night:false},
    banners:[['TOKYO','#bc002d','#fff'],['ARIAKE','#111','#fff'],['BMX RACING','#1550c8','#fff'],['TOKIO','#fff','#bc002d']],
    prog:[[['to',26],'D1',['f',3],['R',2,0.75,10],['f',3],'T1',['f',3],'D2'],[['f',6],'SU',['f',4],'D3',['f',4],['R',3,0.7,8]],[['f',6],'T2',['f',4],'D2',['f',4],['R',2,0.65,8]],[['f',5],['R',3,0.6,7]]]},
  paris:{mode:'olympics',date:'2 de agosto de 2024 · 20:00',name:'PARÍS 2024',venue:'Saint-Quentin-en-Yvelines · París',year:2024,R:10,bank:32,start:RAMP8,straights:[100,80,75,70],fin:385,dirt:0xc49a6c,alwaysNight:true,
    info:'Pista técnica y cerrada, rehecha para los Juegos. Carreras de noche bajo luces, en un estadio techado.',scen:{flag:'FRA',eiffel:true,city:0x5a5f6a,trees:'round',roof:true,dome:true},
    banners:[['PARIS','#1f4fbf','#fff'],['SAINT-QUENTIN','#d81e2a','#fff'],['BMX RACING','#111','#ffd21a'],['YVELINES','#1f4fbf','#ffd21a']],
    prog:[[['to',29],'D2',['f',3],['R',3,0.7,7],['f',3],'D3'],[['f',6],'T1',['f',3],['R',4,0.65,6.5],['f',3],'D2'],[['f',6],'SU',['f',3],['R',3,0.7,7],['f',3],'T1'],[['f',5],['R',4,0.6,6.5]]]}
};
// ---- Copa del Mundo UCI de BMX Supercross (sedes reales; trazados interpretados) ----
Object.assign(TRACKS,{
  papendal:{mode:'worlds',date:'13-14 de junio de 2026',name:'PAPENDAL',venue:'Papendal · Arnhem, Países Bajos',R:10,bank:26,start:RAMP8,straights:[110,85,70,75],fin:398,dirt:0x8f6a45,
    info:'Sede tradicional de la Copa del Mundo y del Mundial 2021, en los bosques de Arnhem.',scen:{flag:'NED',windmills:true,tulips:true,trees:'round',forest:true},
    day:{top:0x6f8fb8,hor:0xdde6ee,bot:0x5a6a4a,sun:[0.3,0.5,0.4],sunC:0xe6eaf0,hemiS:0xe0e8f0,hemiG:0x4a5a3a,hemiI:0.9,dirC:0xf0f2f6,dirI:0.7,fog:[110,560],night:false},
    banners:[['PAPENDAL','#ff7a00','#fff'],['ARNHEM','#1a1a8a','#fff'],['UCI BMX WORLD CUP','#111','#ffd21a'],['NEDERLAND','#ff7a00','#1a1a8a']],
    prog:[[['to',30],'D1',['f',4],'T1',['f',4],['R',3,0.7,9]],[['f',6],'D3',['f',4],'SU',['f',4],['R',2,0.7,8]],[['f',6],'T2',['f',4],'D2',['f',4]],[['f',6],['R',4,0.65,6.5]]]},
  sarrians:{mode:'worlds',date:'6-7 de junio de 2026',name:'SARRIANS',venue:'Sarrians · Provenza, Francia',R:11,bank:24,start:RAMP8,straights:[105,80,75,70],fin:400,dirt:0xd8b07a,
    info:'Sede de la Copa del Mundo desde 2023, en Provenza, a la vista del Mont Ventoux.',scen:{flag:'FRA',lavender:true,mountains:0x8a8f7a,ventoux:true,trees:'round'},
    day:{top:0x3f8ae0,hor:0xf2e6c8,bot:0x8a7a5a,sun:[0.5,0.6,-0.2],sunC:0xfff4d8,hemiS:0xfff4e0,hemiG:0x7a6a48,hemiI:0.9,dirC:0xfff8e8,dirI:1.05,fog:[160,800],night:false},
    banners:[['SARRIANS','#1f4fbf','#fff'],['PROVENCE','#d8b07a','#1f4fbf'],['UCI BMX WORLD CUP','#111','#ffd21a'],['VENTOUX','#1f4fbf','#ffd21a']],
    prog:[[['to',30],'D2',['f',4],['R',2,0.75,10],['f',4],'D3'],[['f',6],'T2',['f',4],'D1',['f',4],['R',1,0.6,8]],[['f',6],'SU',['f',4],'T1',['f',4],['R',2,0.65,8]],[['f',6],['R',4,0.65,6.5]]]},
  sakarya:{mode:'worlds',date:'3-4 de junio de 2023',name:'SAKARYA',venue:'Sakarya · Turquía',R:10,bank:28,start:RAMP8,straights:[115,85,75,65],fin:402,dirt:0xb07a50,
    info:'A unos 150 km de Estambul; sede de rondas de la Copa del Mundo en 2021 y 2023.',scen:{flag:'TUR',mosque:true,mountains:0x4f7a3a,trees:'round',lake:true},
    day:{top:0x2f80d8,hor:0xdcecf8,bot:0x6a7a4a,sun:[-0.4,0.55,0.4],sunC:0xfff2d0,hemiS:0xe8f2ff,hemiG:0x6a5a3a,hemiI:0.85,dirC:0xffffff,dirI:1.0,fog:[140,700],night:false},
    banners:[['SAKARYA','#e30a17','#fff'],['TÜRKİYE','#e30a17','#fff'],['UCI BMX WORLD CUP','#111','#ffd21a']],
    prog:[[['to',30],'D1',['f',3],'SU',['f',4],['R',3,0.7,8]],[['f',6],'D2',['f',4],'T2',['f',4],'D3'],[['f',6],'T1',['f',4],['R',3,0.7,8],['f',3],'D2'],[['f',6],['R',3,0.6,7]]]},
  santiago:{mode:'worlds',date:'20-21 de septiembre de 2025',name:'SANTIAGO DEL ESTERO',venue:'Santiago del Estero · Argentina',R:11,bank:24,start:RAMP8,straights:[110,80,70,75],fin:401,dirt:0xc88a55,
    info:'Sede de la Copa del Mundo casi todos los años entre 2013 y 2019, y de nuevo en 2023.',scen:{flag:'ARG',cathedral:true,trees:'palm'},
    day:{top:0x4a7ad0,hor:0xffd8a8,bot:0x7a6040,sun:[-0.6,0.25,-0.3],sunC:0xffc890,hemiS:0xffe0c0,hemiG:0x6a4a30,hemiI:0.8,dirC:0xffd0a0,dirI:0.95,fog:[130,650],night:false},
    banners:[['SANTIAGO DEL ESTERO','#74b8f0','#fff'],['ARGENTINA','#fff','#74b8f0'],['UCI BMX WORLD CUP','#111','#ffd21a']],
    prog:[[['to',30],'D1',['f',4],['R',3,0.75,10],['f',3],'T1'],[['f',6],'D3',['f',4],'D2',['f',4],['R',1,0.6,8]],[['f',6],'SU',['f',4],'T2'],[['f',6],['R',4,0.65,6.5]]]},
  // Rock Hill con el trazado REAL (docs/pista_rockhill_real.md): calcado de la foto satelital en Blender (bordes, peraltes y radios medidos ±0,5 m),
  // diseño UCI "Berm-Jump": rectas 2 y 3 divididas, la línea PRO salta 9 m por encima de la curva 2 AMATEUR y cae en su propia curva 2.
  // Rampas de 8 m (PRO) y 5 m (AM). Obstáculos y alturas ≈ estimados (video del recorrido 2021). Se arma por tramos medidos (SECDEF / makeSecTR).
  rockhill:{mode:'worlds',elite:true,sec:'pro',date:'Mundial 2024 · trazado real',name:'ROCK HILL',venue:'Novant Health BMX Supercross · Rock Hill, EE. UU.',R:9.5,bank:28,banks:[31,28,36],start:RAMP8,straights:[79,90,89,89],fin:386.9,dirt:0xa86a40,
    info:'El trazado real de Rock Hill: la línea PRO salta 9 m por encima de la curva 2 amateur y cae en su propia curva. Rectas 2 y 3 divididas en dos carriles. Mundiales de 2017 y 2024. Obstáculos ≈ estimados.',scen:{flag:'USA',watertower:true,trees:'round',forest:true},
    day:{top:0x3a84dc,hor:0xd8eaf8,bot:0x5a6a3a,sun:[0.6,0.5,0.2],sunC:0xfff0d0,hemiS:0xe8f2ff,hemiG:0x6a4a30,hemiI:0.85,dirC:0xffffff,dirI:1.0,fog:[130,650],night:false},
    banners:[['ROCK HILL','#1a2a6a','#fff'],['SOUTH CAROLINA','#d81e2a','#fff'],['UCI BMX WORLD CUP','#111','#ffd21a']],
    prog:[[],[],[],[]]},
// ---- Red Bull R.Evolution · Mellowpark, Berlín ----
  revo2012:{mode:'redbull',date:'24 de agosto de 2012',alwaysNight:true,name:'R.EVOLUTION 2012',venue:'Mellowpark · Berlín, Alemania',R:10,bank:26,start:RAMP10,straights:[115,85,75,70],fin:405,dirt:0x9a7048,heat:8,
    info:'Torre de salida de 10 m (unos 60 km/h), caja ampliada, sección de lomas y un gran salto final antes de la meta.',scen:{flag:'GER',coliseum:true,tvtower:true,trees:'round',forest:true,mellow:true},
    day:{top:0x4a78c0,hor:0xdfe6ee,bot:0x5a5a4a,sun:[0.4,0.45,0.4],sunC:0xfff0d8,hemiS:0xe6eef6,hemiG:0x4a4a3a,hemiI:0.85,dirC:0xfff8f0,dirI:0.9,fog:[110,560],night:false},
    banners:[['R.EVOLUTION','#1e2a5a','#ffd21a'],['MELLOWPARK','#c8102e','#fff'],['BERLIN','#1e2a5a','#fff']],
    prog:[[['to',31],'BOX',['f',5],['R',3,0.7,8],['f',4],'D1'],[['f',6],['R',5,0.7,6.5],['f',4],'D2'],[['f',6],'SU',['f',4],'T2'],[['f',6],'BIG']]},
  revo2013:{mode:'redbull',date:'17 de agosto de 2013',alwaysNight:true,name:'R.EVOLUTION 2013',venue:'Mellowpark · Berlín, Alemania',R:10,bank:26,banks:[26,45,26],start:RAMP10,straights:[110,85,70,60],fin:390,dirt:0x9a7048,
    info:'Torre de 10 m, hueco gigante sobre una plataforma de madera de 3 m, mesa de 15 m, el "Berlin Wall" muy peraltado y recta final de 30 m.',scen:{flag:'GER',coliseum:true,tvtower:true,trees:'round',forest:true,mellow:true},
    day:{top:0x4a78c0,hor:0xdfe6ee,bot:0x5a5a4a,sun:[0.4,0.45,0.4],sunC:0xfff0d8,hemiS:0xe6eef6,hemiG:0x4a4a3a,hemiI:0.85,dirC:0xfff8f0,dirI:0.9,fog:[110,560],night:false},
    banners:[['R.EVOLUTION','#1e2a5a','#ffd21a'],['BERLIN WALL','#c8102e','#fff'],['MELLOWPARK','#1e2a5a','#fff']],
    prog:[[['to',31],'GAP',['f',5],'TBL15'],[['f',6],'SU',['f',4],['R',4,0.7,6.5],['f',4],'BOX'],[['f',6],'D2',['f',4],'T1',['f',4]],[['f',6],['R',2,0.6,7]]]}
});
const TRACK_ORDER=['papendal','sarrians','sakarya','santiago','rockhill','beijing','london','rio','tokyo','paris','revo2012','revo2013'];
const MODES={worlds:'CAMPEONATO DEL MUNDO',olympics:'OLIMPIADAS',redbull:'RED BULL R.EVOLUTION'};
const podiums=()=>+store.get('bmx_podiums',0)||0;
const olyUnlocked=()=>podiums()>=5;
// ---- registro de podios (se guarda en este navegador) ----
const podLog=()=>{try{const L=JSON.parse(store.get('bmx_podlog','[]'));return Array.isArray(L)?L:[];}catch(e){return[];}};
const evLog=()=>{try{const L=JSON.parse(store.get('bmx_evlog','[]'));return Array.isArray(L)?L:[];}catch(e){return[];}};
function addEventLog(e){const L=evLog();L.push(e);store.set('bmx_evlog',JSON.stringify(L.slice(-400)));}
function addPodium(e){const L=podLog();L.push(e);store.set('bmx_podlog',JSON.stringify(L.slice(-400)));}
function podTotals(){const L=podLog(),t={all:[0,0,0],worlds:[0,0,0],olympics:[0,0,0],redbull:[0,0,0],track:{},n:L.length,L};
  for(const e of L){const i=e.p-1;if(i<0||i>2)continue;t.all[i]++;if(t[e.m])t[e.m][i]++;(t.track[e.t]=t.track[e.t]||[0,0,0])[i]++;}
  t.legacy=Math.max(0,podiums()-(t.worlds[0]+t.worlds[1]+t.worlds[2]));return t;}
const HASH=(()=>{const o={};(location.hash||'').replace(/^#/,'').split('&').forEach(kv=>{const [k,v]=kv.split('=');if(k)o[k]=v;});return o;})();
let TRACK_ID=TRACKS[HASH.pista]?HASH.pista:TRACKS[store.get('bmx_track','papendal')]?store.get('bmx_track','papendal'):'papendal';
if(TRACKS[TRACK_ID].mode==='olympics'&&!olyUnlocked())TRACK_ID='papendal';
const CUR=TRACKS[TRACK_ID];
// en los saltos grandes de la sección pro, algunas pistas tienen césped en el hueco (si te quedas corto, caes en el pasto)
const GRASS_GAP={papendal:true,sarrians:true,sakarya:true,rockhill:false,paris:true,santiago:false,tokyo:false,london:false,rio:false,beijing:false,revo2012:false,revo2013:false};
CUR.grassGap=!!GRASS_GAP[TRACK_ID];

/* ============================ FÍSICA Y PISTA ============================ */
let TS=store.get('bmx_pace','1')==='1.2'?1.2:1; // ritmo: 1 = tiempo real (el reloj del juego = el reloj de la carrera); 1.2 = RÁPIDO (+20 %)
const G=9.81,M=85,CRR=0.016,KD=0.0029,MU=0.95,PUMPK=15,HALF=4.5,W=9,DS=0.05,RB=CUR.R,BMAX=CUR.bank*Math.PI/180;

let FIN=CUR.fin;
/* Pista según la Guía UCI de pistas BMX (2017): 300-400 m; recta 1 ≥ 70 m desde el pie de la rampa; ≥ 5 m hasta el primer salto;
   ≥ 20 m del peralte 1 al primer salto de la recta 2; ≥ 15 m en la recta 3; ≥ 10 m planos (mejor 12-13) antes de la meta;
   ≥ 35 m de frenado; ancho: rampa 10 m → 8 m en el peralte 1, después 6 m o más. */
function makeTR(){
  const st=CUR.straights,segs=[[st[0],0],[Math.PI*RB,1],[st[1],0],[Math.PI*RB,-1],[st[2],0],[Math.PI*RB,1],[st[3],0]];
  const B=[0];for(const s of segs)B.push(B[B.length-1]+s[0]);
  const END=B[B.length-1],N=Math.ceil(END/DS)+2;
  // ---- perfil vertical (rampa de salida de 8 m + obstáculos) ----
  const pts=CUR.start.map(x=>x.slice());let cur=pts[pts.length-1][0];
  const P=(s,h)=>pts.push([s,h]);const GAPS=[],RZ=[];let curK=0;
  const gapAt=(a,b,big)=>{if(curK===0&&big)GAPS.push([a,b]);};
  const flatTo=s=>{if(s<cur-1e-6)throw new Error('pista solapada '+s+'<'+cur);cur=s;P(cur,0);};
  const flat=L=>flatTo(cur+L);
  const dbl=(H,face,gap,land,back)=>{const lip=cur+face;gapAt(lip+0.9,lip+0.6+gap+land*0.35,H>=2.0);P(lip,H);P(lip+0.6,H*0.94);P(lip+0.6+gap,H*0.32);P(lip+0.6+gap+land,H);P(lip+1.2+gap+land,H*0.96);cur=lip+1.2+gap+land+back;P(cur,0);};
  const table=(H,face,top,back)=>{P(cur+face,H);P(cur+face+top,H);cur+=face+top+back;P(cur,0);};
  const rollers=(n,H,len)=>{RZ.push([cur-1,cur+n*len+1]);for(let i=0;i<n;i++){for(let k=1;k<=10;k++)P(cur+len*k/10,H*0.5*(1-Math.cos(2*Math.PI*k/10)));cur+=len;}};
  const stepUp=(H1,face,gap,H2,climb,top,back)=>{const lip=cur+face;gapAt(lip+0.9,lip+0.6+gap+climb*0.3,H1>=2.0);P(lip,H1);P(lip+0.6,H1*0.94);P(lip+0.6+gap,H1*0.55);P(lip+0.6+gap+climb,H2);P(lip+0.6+gap+climb+top,H2);cur=lip+0.6+gap+climb+top+back;P(cur,0);};
  const trans=(H,face)=>{P(cur+face*0.45,H*0.22);P(cur+face*0.75,H*0.58);};   // cara con transición: se empina al llegar al labio, como un salto real
  let bjK=-1;const BJ=[];const bermJump=(k,H,face,gap,land)=>{const lip=B[2*k+1]-land-gap-0.6;if(lip-face<cur)throw new Error('salto a la curva no cabe en recta '+(k+1));flatTo(lip-face);trans(H,face);
    P(lip,H);P(lip+0.6,H*0.94);P(lip+1.4,0.1);P(lip+gap-0.2,0.1);P(lip+0.6+gap,H*0.8);cur=lip+0.6+gap+land;P(cur,0);bjK=k;BJ.push([lip+1.4,lip+gap-0.2]);};   // el hueco queda a ras del piso: por ahí pasa el carril challenger
  const OB={GAP:()=>stepUp(2.4,5,7.0,3.0,1.5,6,8),TBL15:()=>table(2.2,5,15,6.5),BOX:()=>table(2.4,4.5,6,6),BIG:()=>dbl(2.5,5,6,3.8,7),D1:()=>dbl(2.0,4.5,4.4,3.4,6.5),D2:()=>dbl(1.7,4,3.5,2.8,4.5),D3:()=>dbl(1.8,4.2,3.4,3,5),T1:()=>table(1.4,4,6,4.5),T2:()=>table(2.0,4.5,3,7),SU:()=>stepUp(1.5,4,1.8,2.0,2.0,5,6)};
  CUR.prog.forEach((ops,k)=>{curK=k;if(k>0){const lead=k===1?20:k===2?15:8;flatTo(Math.max(cur,B[2*k]+lead-6));}
    for(const op of ops){if(typeof op==='string')OB[op]();else if(op[0]==='f')flat(op[1]);else if(op[0]==='to')flatTo(op[1]);else if(op[0]==='R')rollers(op[1],op[2],op[3]);else if(op[0]==='su'){trans(op[1],op[2]);stepUp(...op.slice(1));}else if(op[0]==='bj')bermJump(k,...op.slice(1));else if(op[0]==='db')dbl(...op.slice(1));else if(op[0]==='tb')table(...op.slice(1));else if(op[0]==='pf'){const c0=cur;for(const [d,h] of op[1])P(c0+d,h);cur=c0+op[1][op[1].length-1][0];}}
    if(k<3){if(bjK!==k&&B[2*k+1]-cur<5)throw new Error('obstáculo muy cerca del peralte en recta '+(k+1));flatTo(B[2*k+1]);flatTo(B[2*k+2]);}
    else{if(FIN-cur<12)throw new Error('obstáculo sobre la meta');flatTo(END);}});
  const raw=new Float32Array(N);let j=0;
  for(let i=0;i<N;i++){const s=i*DS;while(j<pts.length-2&&pts[j+1][0]<=s)j++;const a=pts[j],b=pts[j+1];const t=b[0]>a[0]?clamp((s-a[0])/(b[0]-a[0]),0,1):0;raw[i]=a[1]+(b[1]-a[1])*t;}
  const box=(src,r)=>{const o=new Float32Array(N);const g=i=>src[clamp(i,0,N-1)];let acc=0;for(let i=-r;i<=r;i++)acc+=g(i);for(let i=0;i<N;i++){o[i]=acc/(2*r+1);acc+=g(i+r+1)-g(i-r);}return o;};
  const H=box(box(raw,11),11);
  const D1=new Float32Array(N),D2=new Float32Array(N);
  for(let i=0;i<N;i++)D1[i]=(H[Math.min(N-1,i+1)]-H[Math.max(0,i-1)])/(2*DS);
  for(let i=0;i<N;i++)D2[i]=(D1[Math.min(N-1,i+1)]-D1[Math.max(0,i-1)])/(2*DS);
  // ---- trazado horizontal (rectas paralelas unidas por peraltes de 180°) ----
  const X=new Float32Array(N),Z=new Float32Array(N),PS=new Float32Array(N),DIR=new Int8Array(N),BK=new Float32Array(N),BKM=new Float32Array(N);
  let x=0,z=0,psi=0,si=0;
  // curvatura con transición progresiva (como una clotoide): la curva empieza y termina de a poco, sin cambio brusco de ritmo
  const KR=new Float32Array(N);{let sj=0;for(let i=0;i<N;i++){const s=i*DS;while(sj<segs.length-1&&s>=B[sj+1])sj++;KR[i]=segs[sj][1]/RB;}}
  const K=box(box(KR,70),70);
  for(let i=0;i<N;i++){const s=i*DS;while(si<segs.length-1&&s>=B[si+1])si++;const dir=segs[si][1];
    X[i]=x;Z[i]=z;PS[i]=psi;DIR[i]=dir;
    if(dir){const a=s-B[si],L=segs[si][0];let bm=CUR.banks?CUR.banks[(si-1)>>1]*Math.PI/180:BMAX;if(si===1&&!CUR.banks)bm=Math.min(45*Math.PI/180,bm+5*Math.PI/180);
      BKM[i]=bm;BK[i]=bm*(0.86+0.24*sstep((a/L-0.3)/0.45))*sstep(a/9)*sstep((L-a)/9);}  // más empinado en la segunda mitad de la curva (guía UCI)
    const pm=psi-K[i]*DS*0.5;x+=Math.cos(pm)*DS;z+=Math.sin(pm)*DS;psi-=K[i]*DS;}
  // labios de salto
  const lips=[];
  for(let i=20;i<N-20;i++){if(i*DS<25)continue;if(D2[i]<-0.35&&H[i]>0.4&&D1[i]>-0.15){let m=true;for(let k=-10;k<=10;k++)if(D2[i+k]<D2[i]){m=false;break;}if(m&&(!lips.length||i*DS-lips[lips.length-1]>2))lips.push(i*DS);}}
  const samp=(A,s)=>{let f=s/DS;if(f<=0)return A[0];if(f>=N-1)return A[N-1];const i=f|0,t=f-i;return A[i]+(A[i+1]-A[i])*t;};
  const idx=s=>clamp(Math.round(s/DS),0,N-1);
  // ancho de la pista (mitad): rampa 10 m → 8 m en el primer peralte → 7 m en la recta 2 → 6,5 m el resto
  const sb=CUR.start[CUR.start.length-1][0],HW=new Float32Array(N);
  for(let i=0;i<N;i++){const s=i*DS;let w;
    if(s<sb)w=5;else if(s<B[1])w=5-(s-sb)/(B[1]-sb);else if(s<B[2])w=4;else if(s<B[3])w=4-0.5*sstep((s-B[2])/15);else if(s<B[4])w=3.5-0.25*(s-B[3])/(B[4]-B[3]);else w=3.25;HW[i]=w;}
  const bermFrac=s=>{for(let k=1;k<segs.length;k+=2){if(s>=B[k]&&s<B[k+1])return(s-B[k])/(B[k+1]-B[k]);}return -1;};
  const inGap=s=>{if(!CUR.grassGap)return false;for(const g of GAPS)if(s>=g[0]&&s<=g[1])return true;return false;};
  const inRoll=s=>{for(const z of RZ)if(s>=z[0]&&s<=z[1])return true;return false;};
  return{B,END,N,H,X,Z,PS,DIR,BK,lips,segs,GAPS,RZ,BJ,inRoll,k:s=>samp(K,s),bermFrac,inGap,hw:s=>samp(HW,s),
    h:s=>samp(H,s),dh:s=>samp(D1,s),d2h:s=>D2[idx(s)],dir:s=>DIR[idx(s)],bank:s=>samp(BK,s),bmax:s=>BKM[idx(s)]||BMAX,psi:s=>samp(PS,s),x:s=>samp(X,s),z:s=>samp(Z,s),
    rise(s,u){const d=DIR[idx(s)];if(!d)return 0;const hw=samp(HW,s),q=hw-d*u;return Math.tan(samp(BK,s))*(0.55*q+0.225*q*q/(2*hw));},
    nextLip(s){for(const l of lips)if(l>s-0.3)return l;return null;},
    inBerm(s){return DIR[idx(s)]!==0;}};
}
// ===== Pistas por tramos medidos (Rock Hill trazado real) =====
// Portado de blender/build_rockhill_real.py (docs/pista_rockhill_real.md). Marco de la foto girada 30°: X a la derecha, Y hacia abajo, en metros
// (en el juego x = X - 90, z = Y - 115). Cada tramo: puntos del centro [X, Y, ancho], peralte (curvas, con su centro C) y obstáculos
// con las mismas operaciones de makeTR. Trazado medido en la foto (±0,5 m); obstáculos y alturas ≈ estimados (video 2021 + guía UCI).
const SECDEF=(()=>{const D=Math.PI/180;
  const arc=(C,R,a0,a1,w0,w1)=>{const n=Math.max(2,Math.floor(Math.abs((a1-a0)*D)*R/0.25)),o=[];
    for(let k=0;k<=n;k++){const a=(a0+(a1-a0)*k/n)*D;o.push([C[0]+R*Math.cos(a),C[1]+R*Math.sin(a),w0+(w1-w0)*k/n]);}return o;};
  const ellipse=(C,rx,ry,a0,a1,wx,wy)=>{const n=Math.max(2,Math.floor(Math.abs((a1-a0)*D)*(rx+ry)/2/0.25)),o=[];   // la curva 2 PRO es ovalada en la foto
    for(let k=0;k<=n;k++){const a=(a0+(a1-a0)*k/n)*D;o.push([C[0]+rx*Math.cos(a),C[1]+ry*Math.sin(a),wx*Math.cos(a)**2+wy*Math.sin(a)**2]);}return o;};
  const hill=(b,d,L,w0,w1)=>{const m=Math.hypot(d[0],d[1]),dx=d[0]/m,dy=d[1]/m;return[[b[0]-L*dx,b[1]-L*dy,w0],[b[0]-5*dx,b[1]-5*dy,w0],[b[0],b[1],w1]];};
  const T1C=[144.5,136.0],T2AC=[80.5,112.5],T2PC=[62.8,101.6],T3C=[151.0,96.6];
  const S={
    RAMPA_PRO:{k:hill([91.0,134.8],[0.985,0.1724],24.5,10,10),ops:[['ramp',RAMP8]],hill:true},
    RAMPA_AM:{k:hill([80.5,144.75],[0.9988,0.0499],19.0,10,9.2),ops:[['ramp',RAMP5]],hill:true},
    R1_PRO:{k:[[91,134.8,9.4],[104,135.45,8.5],[118,139.25,7.5]],ops:[['f',4],['db',2.0,4.0,4.0,3.2,4.5],['f',1],['R',1,0.55,5]]},
    R1_AM:{k:[[80.5,144.75,9.2],[92,144.4,8.8],[104,144.95,10.5],[118,146.65,7.3]],ops:[['f',5],['tb',1.4,4,5,4],['f',6],['R',1,0.5,6]]},
    R1:{k:[[118,142.9,14.8],[126,144.5,13.0],[134,145.1,11.4],[144.5,145.5,9.0]],ops:[['f',2.5],['su',2.1,4.0,3.0,2.5,1.5,5,5]]},
    C1:{k:arc(T1C,9.5,90,-90,9.0,10.0),C:T1C,bank:31,ops:[]},
    R2:{k:[[144.5,126.5,10.0],[138,125.45,9.9],[134,125.0,10.2],[128,123.75,10.7]],ops:[]},
    R2_PRO:{k:[[128,121.05,5.6],[121,119.9,5.8],[114,119.1,6.0],[106,117.65,6.0],[98,116.15,6.0],[90,114.6,6.0],[78,113.4,6.0]],
      ops:[['f',5],['su',1.6,4,3.2,1.9,1.5,3,4],['db',1.8,3.3,5.5,3.5,4.5],['kick',2.0,4.5]]},
    R2_AM:{k:[[128,126.4,5.4],[118,126.95,5.8],[110,126.05,5.5],[98,124.15,5.5],[86,122.75,5.5],[80.5,121.05,5.5]],
      ops:[['f',1],['tb',1.9,3.6,3.0,2.5],['R',1,0.5,4],['f',2.7],['db',1.8,4,3.2,2.8,3],['su',1.5,3.5,2.2,2.0,1.8,4,3]]},
    HUECO:{k:[[78,113.4,6.0],[69.4,110.9,7.1]],gap:true,ops:[]},                  // salto PRO de 9 m: sin piso, pasa por encima de la curva 2 AMATEUR
    CAIDA_PRO:{k:[[69.4,110.9,7.2],[62.8,110.55,7.2]],ops:[['land',1.5,4.5]]},
    C2_PRO:{k:ellipse(T2PC,8.35,8.95,90,270,5.9,7.2),C:T2PC,bank:28,ops:[]},
    C2_AM:{k:arc(T2AC,8.55,90,270,5.5,5.5),C:T2AC,bank:24,ops:[]},
    R3_PRO:{k:[[62.8,92.65,7.2],[70,93.0,6.6],[82,93.5,6.2],[94,95.0,6.2],[106,97.1,6.2],[118,99.1,6.0],[125,100.45,6.1]],
      ops:[['f',13.5],['su',1.7,4.5,2.5,2.6,1.8,3.5,4],['R',4,1.2,7]]},
    R3_AM:{k:[[80.5,103.95,5.5],[92,103.8,5.5],[102,103.95,5.5],[110,105.05,5.5],[118,106.05,5.5],[125,106.4,5.8]],
      ops:[['f',9.5],['su',1.8,4,2.3,2.8,1.8,3.5,4.5],['f',0],['db',1.7,3.6,2.8,2.6,3.5]]},
    R3:{k:[[125,103.35,11.9],[130,103.8,11.2],[138,104.85,9.9],[151,105.0,8.0]],ops:[['f',3],'SU']},
    C3:{k:arc(T3C,8.4,90,-90,8.0,7.2),C:T3C,bank:36,ops:[]},
    R4:{k:[[151,88.2,7.2],[142,88.0,6.6],[138,87.4,6.0],[130,86.8,6.0],[122,86.25,6.0],[114,85.1,6.0],[106,84.7,6.0],[98,83.65,6.0],[94,83.3,6.4],[85,82.8,8.0],[62,82.0,9.0]],
      ops:[['f',9],['R',1,0.6,5.5],['f',1.5],['db',1.2,2.3,2.3,1.4,3],['R',1,0.6,5],['su',1.0,1.8,1.5,1.3,1.5,2.5,2.5],['R',1,0.6,4.5]]}};
  return{S,O:[90,115],META:53.1,   // meta: 53,1 m después de la curva 3 (línea blanca de la foto)
    // tramos de cada carril y en qué recta/curva del juego va cada uno (0 recta 1 … 6 recta final)
    // cambios hechos a mano en el editor de pistas (envío emxjeezf0, 11-12-2026): metros de cada carril → alto extra cada 0,25 m (saltos y tierra esculpida)
    EDIT:{"pro":[[43.75,[0.0,0.02,0.03,0.05,0.09,0.13,0.18,0.24,0.26,0.28,0.25,0.22,0.17,0.11,0.05,-0.02,-0.08,-0.15,-0.21,-0.27,-0.29,-0.3,-0.28,-0.25,-0.19,-0.14,-0.07,0.0,0.04,0.09,0.12,0.15,0.17,0.18,0.18,0.19,0.2,0.21,0.23,0.25,0.26,0.28,0.29,0.29,0.28,0.26,0.24,0.2,0.17,0.13,0.09,0.05,0.03,0.0]],[129.5,[0.0,0.02,0.03,0.04,0.03,0.0,-0.02,-0.04,-0.06,-0.07,-0.06,-0.06,-0.06,-0.02,0.07,0.16,0.23,0.25,0.22,0.19,0.16,0.12,0.09,0.07,0.05,0.03,0.0]],[140.5,[0.0,-0.03,-0.08,-0.23,-0.39,-0.59,-0.77,-0.91,-1.02,-1.06,-1.08,-1.05,-1.0,-0.92,-0.84,-0.75,-0.67,-0.58,-0.49,-0.39,-0.29,-0.19,-0.1,-0.03,0.0]],[247.5,[0.0,-0.02,-0.03,-0.04,-0.04,-0.04,-0.03,-0.04,-0.04,-0.09,-0.15,-0.26,-0.38,-0.5,-0.62,-0.73,-0.84,-0.92,-0.99,-1.02,-1.05,-1.03,-1.0,-0.94,-0.86,-0.76,-0.66,-0.55,-0.44,-0.33,-0.23,-0.13,-0.04,0.05,0.13,0.22,0.29,0.36,0.42,0.46,0.48,0.48,0.46,0.41,0.36,0.29,0.22,0.12,0.04,-0.06,-0.13,-0.2,-0.25,-0.29,-0.31,-0.3,-0.28,-0.22,-0.16,-0.08,0.0,0.12,0.2,0.31,0.39,0.47,0.52,0.56,0.57,0.56,0.52,0.47,0.4,0.31,0.21,0.11,0.0,-0.1,-0.18,-0.26,-0.31,-0.34,-0.34,-0.33,-0.28,-0.22,-0.14,-0.04,0.06,0.17,0.29,0.39,0.48,0.55,0.6,0.62,0.62,0.59,0.54,0.47,0.37,0.27,0.15,0.03,-0.1,-0.2,-0.3,-0.36,-0.42,-0.43,-0.43,-0.4,-0.34,-0.28,-0.21,-0.15,-0.09,-0.06,-0.02,0.0]],[345.0,[0.0,-0.02,-0.03,-0.03,-0.02,-0.02,0.0]],[359.75,[0.0,0.02,0.03,0.0,-0.04,-0.1,-0.18,-0.26,-0.33,-0.38,-0.42,-0.43,-0.43,-0.39,-0.34,-0.27,-0.19,-0.11,-0.03,0.03,0.08,0.11,0.13,0.11,0.07,0.04,0.0]]],"am":[[57.25,[0.0,0.02,0.02,0.03,0.04,0.04,0.05,0.05,0.04,0.04,0.03,0.02,0.02,0.0]],[251.5,[0.0,0.02,0.02,0.0]],[313.0,[0.0,-0.02,-0.03,-0.03,-0.02,-0.02,0.0]],[327.75,[0.0,0.02,0.03,0.0,-0.03,-0.1,-0.18,-0.25,-0.32,-0.38,-0.42,-0.43,-0.43,-0.4,-0.34,-0.27,-0.19,-0.11,-0.03,0.03,0.08,0.11,0.13,0.11,0.07,0.04,0.0]]]},
    LANES:{pro:[['RAMPA_PRO',0],['R1_PRO',0],['R1',0],['C1',1],['R2',2],['R2_PRO',2],['HUECO',2],['CAIDA_PRO',2],['C2_PRO',3],['R3_PRO',4],['R3',4],['C3',5],['R4',6]],
           am:[['RAMPA_AM',0],['R1_AM',0],['R1',0],['C1',1],['R2',2],['R2_AM',2],['C2_AM',3],['R3_AM',4],['R3',4],['C3',5],['R4',6]]},
    OWN:{pro:['RAMPA_PRO','R1_PRO','R2_PRO','CAIDA_PRO','C2_PRO','R3_PRO'],am:['RAMPA_AM','R1_AM','R2_AM','C2_AM','R3_AM']}};})();
function makeSecTR(lane){
  const DEF=SECDEF,S=DEF.S,box=(src,r)=>{const n=src.length,o=new Float32Array(n);const g=i=>src[clamp(i,0,n-1)];let acc=0;for(let i=-r;i<=r;i++)acc+=g(i);for(let i=0;i<n;i++){o[i]=acc/(2*r+1);acc+=g(i+r+1)-g(i-r);}return o;};
  const chaikin=P=>{for(let t=0;t<3;t++){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];Q.push(a.map((v,j)=>0.75*v+0.25*b[j]),a.map((v,j)=>0.25*v+0.75*b[j]));}Q.push(P[P.length-1]);P=Q;}return P;};
  const lin=(xs,ys,x,j)=>{while(j.j<xs.length-2&&xs[j.j+1]<x)j.j++;const a=xs[j.j],b=xs[j.j+1];const t=b>a?clamp((x-a)/(b-a),0,1):0;return ys[j.j]+(ys[j.j+1]-ys[j.j])*t;};
  // centro del tramo cada ~DS m
  const center=sec=>{let P=sec.k.map(p=>p.slice());if(P.length>2&&!sec.C&&!sec.hill)P=chaikin(P);
    const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    const L=s[s.length-1],n=Math.max(2,Math.round(L/DS)+1),g=[],X=[],Y=[],Wd=[],j1={j:0},j2={j:0},j3={j:0};
    for(let i=0;i<n;i++){const a=L*i/(n-1);g.push(a);X.push(lin(s,P.map(p=>p[0]),a,j1));Y.push(lin(s,P.map(p=>p[1]),a,j2));Wd.push(lin(s,P.map(p=>p[2]),a,j3));}
    return{g,X,Y,W:Wd,L,n};};
  // alto del suelo a lo largo del tramo (mismas operaciones que makeTR + rampa, patada y caída)
  const profile=(name,ops,L,RZ,s0)=>{let pts=[[0,0]],cur=0,endFree=false;const P=(s,h)=>pts.push([s,h]);
    const flatTo=s=>{if(s<cur-1e-6)throw new Error(name+': obstáculos solapados');cur=s;P(s,0);};
    const dbl=(H,face,gap,land,back)=>{const lip=cur+face;P(lip,H);P(lip+0.6,H*0.94);P(lip+0.6+gap,H*0.32);P(lip+0.6+gap+land,H);P(lip+1.2+gap+land,H*0.96);cur=lip+1.2+gap+land+back;P(cur,0);};
    const table=(H,face,top,back)=>{const c=cur;P(c+face,H);P(c+face+top,H);cur=c+face+top+back;P(cur,0);};
    const rollers=(n,H,len)=>{RZ.push([s0+cur-1,s0+cur+n*len+1]);for(let i=0;i<n;i++){const c=cur;for(let k=1;k<=10;k++)P(c+len*k/10,H*0.5*(1-Math.cos(2*Math.PI*k/10)));cur=c+len;}};
    const stepUp=(H1,face,gap,H2,climb,top,back)=>{const lip=cur+face;P(lip,H1);P(lip+0.6,H1*0.94);P(lip+0.6+gap,H1*0.55);P(lip+0.6+gap+climb,H2);P(lip+0.6+gap+climb+top,H2);cur=lip+0.6+gap+climb+top+back;P(cur,0);};
    const trans=(H,face)=>{const c=cur;P(c+face*0.45,H*0.22);P(c+face*0.75,H*0.58);};
    const NAMED={D1:()=>dbl(2.0,4.5,4.4,3.4,6.5),D3:()=>dbl(1.8,4.2,3.4,3,5),SU:()=>stepUp(1.5,4,1.8,2.0,2.0,5,6)};
    for(const op of ops){if(typeof op==='string')NAMED[op]();else if(op[0]==='ramp'){pts=op[1].map(p=>p.slice());cur=pts[pts.length-1][0];}
      else if(op[0]==='land'){const [H,ln]=op.slice(1);pts=[[0,H],[0.5,H*0.96],[ln,0]];cur=ln;}
      else if(op[0]==='kick'){const [H,face]=op.slice(1);flatTo(L-face);trans(H,face);P(L,H);cur=L;endFree=true;}
      else if(op[0]==='f')flatTo(cur+op[1]);else if(op[0]==='R')rollers(op[1],op[2],op[3]);else if(op[0]==='su'){trans(op[1],op[2]);stepUp(...op.slice(1));}
      else if(op[0]==='db')dbl(...op.slice(1));else if(op[0]==='tb')table(...op.slice(1));}
    if(cur>L+0.05)throw new Error(name+': los obstáculos no caben');if(!endFree&&cur<L)flatTo(L);
    const n=Math.max(2,Math.round(L/DS)+1),raw=new Float32Array(n);let j=0;
    for(let i=0;i<n;i++){const s=L*i/(n-1);while(j<pts.length-2&&pts[j+1][0]<=s)j++;const a=pts[j],b=pts[j+1];const t=b[0]>a[0]?clamp((s-a[0])/(b[0]-a[0]),0,1):0;raw[i]=a[1]+(b[1]-a[1])*t;}
    return box(box(raw,11),11);};
  // carril completo: une los tramos y lo pasa a una muestra cada DS m
  const RZ=[],own=[],segL=[0,0,0,0,0,0,0],segD=[0,0,0,0,0,0,0],QS=[],QX=[],QZ=[],QW=[],QH=[],QB=[],QD=[],QG=[],QM=[];let s0=0,hole=null,meta=0;
  // bordes izquierdo y derecho de cada tramo; donde un carril se separa o se junta (el centro salta 2,6-3,8 m) cada borde se
  // lleva de a poco en 12 m al del tramo siguiente: el carril se abre o se cierra como un embudo, sin saltos
  const parts=[];
  DEF.LANES[lane].forEach(([nm,seg],li,arr)=>{const sec=S[nm],c=center(sec),H=sec.gap?new Float32Array(c.n):profile(nm,sec.ops,c.L,RZ,s0);
    const n=c.n,LX=[],LZ=[],RX=[],RZ2=[];
    for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),ps=Math.atan2(c.Y[b]-c.Y[a],c.X[b]-c.X[a]),w=c.W[i]/2;
      LX.push(c.X[i]-Math.sin(ps)*w);LZ.push(c.Y[i]+Math.cos(ps)*w);RX.push(c.X[i]+Math.sin(ps)*w);RZ2.push(c.Y[i]-Math.cos(ps)*w);}
    let dir=0;if(sec.C){const m=n>>1,ps=Math.atan2(c.Y[m+1]-c.Y[m-1],c.X[m+1]-c.X[m-1]);dir=Math.sign(-Math.sin(ps)*(c.X[m]-sec.C[0])+Math.cos(ps)*(c.Y[m]-sec.C[1]));}
    if(li){const p=parts[li-1],e=p.n-1,dl=[LX[0]-p.LX[e],LZ[0]-p.LZ[e]],dr=[RX[0]-p.RX[e],RZ2[0]-p.RZ[e]];
      if(Math.hypot(...dl)>0.3||Math.hypot(...dr)>0.3){const bl=Math.min(12,c.L*0.5);
        for(let i=0;i<n&&c.g[i]<bl;i++){const f=1-sstep(c.g[i]/bl);LX[i]-=dl[0]*f;LZ[i]-=dl[1]*f;RX[i]-=dr[0]*f;RZ2[i]-=dr[1]*f;}
        if(DEF.OWN[lane].includes(arr[li-1][0])&&!DEF.OWN[lane].includes(nm)&&!sec.gap)p.ext=bl;}}   // al juntarse, el carril propio se dibuja hasta el final del embudo
    parts.push({nm,seg,sec,c,H,n,LX,LZ,RX,RZ:RZ2,dir,s0});
    if(sec.gap)hole=[s0,s0+c.L];segL[seg]+=c.L;if(dir)segD[seg]=dir;if(nm==='R4')meta=s0+DEF.META;s0+=c.L;});
  parts.forEach((p,li)=>{const {sec,c,H,n}=p,bm=(sec.bank||0)*Math.PI/180,last=li===parts.length-1;
    for(let i=0;i<n-(last?0:1);i++){const a=c.g[i];QS.push(p.s0+a);QX.push((p.LX[i]+p.RX[i])/2-DEF.O[0]);QZ.push((p.LZ[i]+p.RZ[i])/2-DEF.O[1]);
      QW.push(Math.hypot(p.LX[i]-p.RX[i],p.LZ[i]-p.RZ[i])/2);QH.push(H[i]);
      QB.push(bm?bm*(0.86+0.24*sstep((a/c.L-0.3)/0.45))*sstep(a/9)*sstep((c.L-a)/9):0);QD.push(p.dir);QG.push(sec.gap?1:0);QM.push(bm);}
    if(DEF.OWN[lane].includes(p.nm))own.push([p.s0,p.s0+c.L+(p.ext||0)]);});
  const END=s0,N=Math.ceil(END/DS)+2,X=new Float32Array(N),Z=new Float32Array(N),PS=new Float32Array(N),HW=new Float32Array(N),H=new Float32Array(N),BK=new Float32Array(N),DIR=new Int8Array(N),BKM=new Float32Array(N);
  {const j={j:0},j2={j:0},j3={j:0},j4={j:0},j5={j:0};let q=0;
    for(let i=0;i<N;i++){const s=Math.min(END,i*DS);X[i]=lin(QS,QX,s,j);Z[i]=lin(QS,QZ,s,j2);HW[i]=lin(QS,QW,s,j3);H[i]=lin(QS,QH,s,j4);BK[i]=lin(QS,QB,s,j5);
      while(q<QS.length-1&&QS[q+1]<=s)q++;DIR[i]=QD[q];BKM[i]=QM[q];}}
  for(const [e0,vals] of (DEF.EDIT&&DEF.EDIT[lane])||[]){const e1=e0+0.25*(vals.length-1);for(let i=Math.max(0,Math.floor(e0/DS));i<N&&i*DS<=e1;i++){const f=(i*DS-e0)/0.25,j=Math.min(vals.length-2,Math.max(0,f|0)),t=clamp(f-j,0,1);H[i]+=vals[j]+(vals[j+1]-vals[j])*t;}}   // lo que se editó a mano en el editor
  for(let i=0;i<N;i++){const a=Math.max(0,i-2),b=Math.min(N-1,i+2);PS[i]=Math.atan2(Z[b]-Z[a],X[b]-X[a]);if(i)while(PS[i]-PS[i-1]>Math.PI)PS[i]-=2*Math.PI;if(i)while(PS[i]-PS[i-1]<-Math.PI)PS[i]+=2*Math.PI;}
  const K0=new Float32Array(N);for(let i=0;i<N;i++){const a=Math.max(0,i-10),b=Math.min(N-1,i+10);K0[i]=b>a?-(PS[b]-PS[a])/((b-a)*DS):0;}
  const K=box(K0,20);
  const D1=new Float32Array(N),D2=new Float32Array(N);
  for(let i=0;i<N;i++)D1[i]=(H[Math.min(N-1,i+1)]-H[Math.max(0,i-1)])/(2*DS);
  for(let i=0;i<N;i++)D2[i]=(D1[Math.min(N-1,i+1)]-D1[Math.max(0,i-1)])/(2*DS);
  const lips=[];
  for(let i=20;i<N-20;i++){if(i*DS<25)continue;if(hole&&i*DS>hole[0]-0.5&&i*DS<hole[1]+1)continue;if(D2[i]<-0.35&&H[i]>0.4&&D1[i]>-0.15){let m=true;for(let k=-10;k<=10;k++)if(D2[i+k]<D2[i]){m=false;break;}if(m&&(!lips.length||i*DS-lips[lips.length-1]>2))lips.push(i*DS);}}
  if(hole){const kl=hole[0];if(!lips.some(l=>Math.abs(l-kl)<1.5))lips.push(kl-0.05);lips.sort((a,b)=>a-b);}   // la patada del salto PRO termina en el borde del hueco
  const samp=(A,s)=>{let f=s/DS;if(f<=0)return A[0];if(f>=N-1)return A[N-1];const i=f|0,t=f-i;return A[i]+(A[i+1]-A[i])*t;};
  const idx=s=>clamp(Math.round(s/DS),0,N-1);
  const B=[0];for(const L of segL)B.push(B[B.length-1]+L);const segs=segL.map((L,k)=>[L,k%2?segD[k]||1:0]);
  const bermFrac=s=>{for(let k=1;k<segs.length;k+=2){if(s>=B[k]&&s<B[k+1])return(s-B[k])/(B[k+1]-B[k]);}return -1;};
  const inRoll=s=>{for(const z of RZ)if(s>=z[0]&&s<=z[1])return true;return false;};
  return{B,END,N,H,X,Z,PS,DIR,BK,lips,segs,GAPS:[],RZ,BJ:[],inRoll,k:s=>samp(K,s),bermFrac,inGap:()=>false,hw:s=>samp(HW,s),
    h:s=>samp(H,s),dh:s=>samp(D1,s),d2h:s=>D2[idx(s)],dir:s=>DIR[idx(s)],bank:s=>samp(BK,s),bmax:s=>BKM[idx(s)]||BMAX,psi:s=>samp(PS,s),x:s=>samp(X,s),z:s=>samp(Z,s),
    rise(s,u){const d=DIR[idx(s)];if(!d)return 0;const hw=samp(HW,s),q=clamp(hw-d*u,0,2*hw);return Math.tan(samp(BK,s))*(0.55*q+0.225*q*q/(2*hw));},
    nextLip(s){for(const l of lips)if(l>s-0.3)return l;return null;},
    inBerm(s){return DIR[idx(s)]!==0;},
    hole:s=>!!hole&&s>hole[0]&&s<hole[1],holeR:hole,own,meta,lane,sb:S[DEF.LANES[lane][0][0]].ops[0][1].slice(-1)[0][0]};
}
// si un programa de obstáculos no cabe con las distancias de la guía, la recta se alarga (las pistas por tramos ya vienen medidas)
const TR=CUR.sec?makeSecTR(CUR.sec):(()=>{const st0=CUR.straights.slice(),fin0=CUR.fin,add=[0,0,0,0];let fa=0;
  for(let it=0;it<40;it++){CUR.straights=st0.map((v,i)=>v+add[i]);FIN=fin0+add[0]+add[1]+add[2]+fa;
    const tot=CUR.straights.reduce((a,b)=>a+b,0)+3*Math.PI*RB;if(tot-FIN<36){add[3]+=Math.ceil(36-(tot-FIN));continue;}
    try{const T=makeTR();CUR.fin=FIN;return T;}catch(e){const m=/recta (\d)/.exec(e.message);if(m){add[+m[1]-1]+=4;continue;}if(/meta/.test(e.message)){fa+=3;add[3]+=3;continue;}throw e;}}
  throw new Error('no se pudo armar la pista');})();
if(CUR.sec)FIN=CUR.fin=Math.round(TR.meta*10)/10;
const TRALT=CUR.sec?makeSecTR(CUR.sec==='pro'?'am':'pro'):null;   // el otro carril (se dibuja al lado; nadie corre por él)

function newRider(o){return Object.assign({s:4.48,u:0,v:0,air:false,vx:0,vy:0,y:8,lv:0,lock:0,popCD:0,crashT:0,airT:0,slide:0,st:100,P:1950,F:820,
  pedaling:false,pumping:false,absorbedTakeoff:false,leg:100,ap:0,slipM:0,grip:0,manual:false,finishT:null,grito:0,crank:0,plan:null,planLip:null,aiT:0,react:0.2,started:false,
  ctl:{pedal:false,absorb:false,steer:0,pop:false,sprint:false,brake:false},contactCD:0,crashAnim:0,tech:1,skill:1,habit:'none',name:'',pumpOn:true,lastSl:0,
  lazyT:rnd(3,6),lazyOn:0,hes:false,impulsive:false,doubtT:rnd(4,7),abilT:5,rainT:8},o);}

let EV=null; // callbacks de eventos (solo carrera real)
// agarre en el peralte: >1 = la llanta resbala (abajo es más plano y más cerrado → menos agarre)
const radAt=(s,u)=>{const k=TR.k(s);return Math.abs(k)<1e-3?1e4:Math.max(2.5,1/Math.abs(k)-Math.sign(k)*u);};
function bermGrip(s,u,v){const dir=TR.dir(s);if(!dir)return 0;const hw=TR.hw(s),Ru=radAt(s,u),q=hw-dir*u,bk=Math.max(TR.bank(s),TR.bmax(s)*0.75);
  const tn=Math.tan(bk)*(0.55+0.45*q/(2*hw));return(v*v/Ru)/(G*(tn+1.15));}
function stepRider(r,c,dt,sim){
  if(r.crashT>0){r.crashT-=dt;if(r.crashT<=0){r.crashT=0;r.air=false;r.v=0.8;r.lv=0;r.y=TR.h(r.s);if(!sim&&EV)EV.remount(r);}return;}
  if(r.lock>0)r.lock-=dt;if(r.popCD>0)r.popCD-=dt;if(r.popT>0)r.popT-=dt;
  const maxU=TR.hw(r.s)-0.45;
  const latMax=(r.isPlayer?3.8:2.9)-clamp((r.v-8)*0.04,0,0.5);
  r.lv+=((c.steer||0)*latMax-r.lv)*Math.min(1,dt*(r.air?2.6:(r.isPlayer?10:5)));
  r.u+=r.lv*dt;
  if(!r.air&&Math.abs(r.lv)>0.6)r.v-=Math.abs(r.lv)*0.05*dt;
  let dir=0;
  if(r.air){
    if(r.isPlayer){const tg=Math.atan2(r.vy,Math.max(1,r.vx))*0.85;r.ap+=(tg-r.ap)*1.8*dt;if(c.absorb)r.ap-=1.3*dt;}
    if(c.absorb&&r.isPlayer){r.vy-=6*dt;r.cut=true;}
    const sp=Math.hypot(r.vx,r.vy);
    r.vx-=KD*r.vx*sp*dt;r.vy-=(G+KD*r.vy*sp)*dt;
    r.s+=r.vx*dt;r.y+=r.vy*dt;r.airT+=dt;
    if(!sim){let wt=0;if(r.isPlayer)wt=c.trick?(r.whipSide||1)*1.0:0;else if(r.styleWhip)wt=r.vy>-1.2?r.styleWhip*0.6:0;  // whip: SHIFT en el aire
      r.whip=(r.whip||0)+(wt-(r.whip||0))*Math.min(1,dt*(wt?5:7));if(Math.abs(r.whip)>0.6)r.whipped=true;}
    const hg=TR.h(r.s);
    r.pedaling=!!c.pedal&&r.vy<0&&r.y-hg<0.45;   // en el aire no se pedalea; justo antes de tocar el piso las piernas vuelven a girar
    if(r.y<=hg)land(r,hg,sim);
  }else{
    const sl=TR.dh(r.s),q=1/Math.sqrt(1+sl*sl),co=q,si=sl*q;
    let a=-G*si-(r.s<STARTEND?0.009:CRR)*G*co*(r.v>=0?1:-1)-KD*r.v*Math.abs(r.v);   // la rampa de salida es asfalto: rueda mejor que la tierra
    r.pedaling=false;r.pumping=false;
    if(c.pedal&&!c.absorb&&r.lock<=0){
      const boost=(c.sprint&&r.st>5?1.35:1)*(r.grito>0?1.55:1)*(r.st<12?0.75:1);
      const v=Math.max(r.v,0.8);
      let ap=Math.min(r.F*(r.grito>0?1.25:1),r.P*boost/v)/M;
      ap*=Math.max(0,1-Math.pow(Math.max(0,r.v)/22.5,3));   // la cadencia máxima (~220 rpm con 44/16) limita la velocidad punta pedaleando
      if(!sim)ap*=0.68+0.5*Math.abs(Math.sin(r.crank));
      if(r.winded>0)ap*=1-0.55*clamp(r.winded/3,0,1);   // sin aliento después de una caída
      if(r.s>STARTEND){const as=Math.abs(sl);if(as>0.08)ap*=lerp(1,clamp(1-(as-0.08)*2.6,0.25,1),clamp((r.v-4)/4,0,1));}   // a velocidad, en rollers y caras de salto el pedaleo rinde poco (despacio sí puedes subir pedaleando)
      {const bf=TR.bermFrac(r.s);if(bf>=0.25&&bf<=0.75){ap=0;r.coastBerm=true;}else r.coastBerm=false;}  // en el centro de la curva no se pedalea: se lleva la bici
      a+=ap;r.pedaling=!r.coastBerm;   // en el centro de la curva las piernas no giran
    }
    if(c.absorb&&r.s>25){const lf=clamp((r.leg==null?100:r.leg)/35,0,1);if(si<-0.02){a+=PUMPK*Math.min(-si,0.3)*lf;r.pumping=lf>0.05;}}
    if(c.brake&&r.v>0)a-=4;
    r.v+=a*dt;if(r.v<-3)r.v=-3;
    dir=TR.dir(r.s);let prog=1;r.slide=0;
    r.grip=0;
    {const kk=TR.k(r.s);prog=1/clamp(1-kk*r.u,0.45,2);}
    if(dir){const ratio=bermGrip(r.s,r.u,r.v);r.grip=ratio;
      if(ratio>1){const ex=(ratio-1)*G*1.3;r.slide=ex;r.u-=dir*ex*0.3*dt;r.v-=ex*0.05*dt;if(!sim){r.slipM=(r.slipM||0)+(ratio-1)*2.0*dt;}}
      else if(!sim&&r.slipM)r.slipM=Math.max(0,r.slipM-0.9*dt);
      if(!sim&&EV&&r.slipM>=1+(r.forgive||0)*0.4){r.slipM=0;EV.crash(r,'berm_slip');return;}}
    else if(!sim&&r.slipM)r.slipM=Math.max(0,r.slipM-1.5*dt);
    r.manual=!!c.absorb&&r.s>25&&(TR.inRoll(r.s)||(()=>{const l=TR.nextLip(r.s);return l==null||l-r.s>6||l-r.s<-0.2;})());
    r.manT=r.manual?Math.min(3,(r.manT||0)+dt):0;
    r.s+=r.v*co*prog*dt;
    if(r.s<0.3){r.s=0.3;if(r.v<0)r.v=0;}
    r.y=TR.h(r.s);
    const sl2=TR.dh(r.s),k=TR.d2h(r.s)*Math.pow(1+sl2*sl2,-1.5),q2=1/Math.sqrt(1+sl2*sl2);
    const want=c.pop&&r.popCD<=0&&r.v>2;let pop=want;
    if(pop){const l=TR.nextLip(r.s),dl=l==null?1e9:l-r.s;if(dl>0.15&&dl<Math.max(1.6,r.v*0.3)){pop=false;r.popBuf=Math.max(r.popBuf||0,0.08);}}  // E se guarda hasta el borde del labio: el tirón sale al despegar
    if(pop||(k<0&&r.v>0&&r.v*r.v*-k>G*q2+(c.absorb?14:0))){
      r.vx=r.v*q2;r.vy=r.v*sl2*q2;
      r.absorbedTakeoff=!!c.absorb&&r.vy>0.3;
      if(r.absorbedTakeoff)r.vy*=c.absK||0.5;
      if(want){r.vy+=lerp(2.6,1.2,clamp(r.vy/3,0,1))*(c.popK||1);r.popCD=0.7;r.popBuf=0;}   // en plano es un bunny hop; en un labio empinado el tirón suma menos
      r.air=true;r.airT=0;r.y+=0.01;r.ap=Math.atan(sl2);
      if(!sim){r.popT=0.2;r.whip=0;if(!r.isPlayer)r.styleWhip=r.vy>3.2&&Math.random()<0.35*(r.tech||0.9)?(Math.random()<0.5?-1:1):0;}
      if(!sim&&EV)EV.takeoff(r,want);
    }
  }
  if(r.u>maxU||r.u<-maxU){
    const out=r.u>0?1:-1;
    if(!sim&&EV&&dir&&r.slide>4.5&&-dir===out)EV.crash(r,'emocion_berm');
    r.u=clamp(r.u,-maxU,maxU);r.lv=0;
  }
}
function land(r,hg,sim){
  const sl=TR.dh(r.s),q=1/Math.sqrt(1+sl*sl),co=q,si=sl*q;
  const vt=r.vx*co+r.vy*si,vn=r.vx*si-r.vy*co,th=Math.atan(sl),fg=r.forgive||0;
  let kind='clean',bad=null;
  // la guía UCI pide el centro de los saltos relleno: caer en el césped del medio frena mucho; solo si caes muy fuerte te vas al piso
  if(TR.inGap(r.s)&&vn>2.5&&!r.cut){if(vn>6.5){bad='case';r.gapGrass=true;}else{kind='case';r.grassHit=true;}}
  else if(th>0.06){if(vn>8.5+fg+(r.cut?3:0))bad='case';else if(vn>3.2+fg*0.5)kind='case';}
  else{if(vn>9.2+fg)bad='flat';else if(vn>6.0+fg*0.5)kind='hard';}
  r.air=false;r.y=hg;const cut=r.cut;r.cut=false;
  if(r.airT<0.15&&vn<3){r.v=vt;return;}
  if(!sim&&r.isPlayer&&Math.abs(r.whip||0)>0.42){r.whip=0;r.whipped=false;if(EV)EV.crash(r,'whip');return;}
  if(!sim){r.whip=0;}
  if(r.isPlayer&&!sim&&r.airT>0.25){const mis=(r.ap||0)-th;
    if(mis<-(0.8+fg*0.25)&&vn>2){if(EV)EV.crash(r,'endo');return;}
    if(mis>0.6+fg*0.2){r.v=vt*0.86;if(EV)EV.land(r,'tail',vn);return;}}
  if(cut&&th<=0.06&&vn<9.2+fg+4){r.v=Math.max(vt,r.vx);r.lastCut=true;if(!sim&&EV)EV.land(r,'clean',0);return;} // contacto continuo (bajando el cuerpo sobre el labio)
  let v=vt;
  if(r.grassHit){r.grassHit=false;v*=0.55;if(!sim&&EV&&r.isPlayer)msg('¡Caíste en el césped del medio! Perdiste mucha velocidad','#ffb03b',15);}
  else if(kind==='case')v*=Math.max(0.55,1-0.055*vn);else if(kind==='hard')v*=0.84;else{v-=0.06*Math.max(0,vn);if(th>0.06&&r.ctl&&r.ctl.absorb)v+=Math.min(0.9,vn*0.12);}
  r.v=v;
  if(sim){r.simDone={kind:bad?'crash':kind,vn,vt:v};return;}
  if(!EV)return;
  if(bad)EV.crash(r,r.gapGrass?(r.gapGrass=false,'gapgrass'):bad==='case'?(r.absorbedTakeoff?'sobre_case':'pereza_case'):'emocion_flat');
  else EV.land(r,kind,vn);
}

/* ---- caídas: la bici y el piloto salen cada uno por su lado, según dónde y cómo te caes ---- */
let STARTEND=0;{let st=false;for(let s=1;s<80;s+=0.1){const d=TR.dh(s);if(d<-0.3)st=true;else if(st&&d>-0.1){STARTEND=s;break;}}}
function crashType(r,cause){
  if(r.s<Math.min(STARTEND,12)||cause==='gatefall')return'gate';
  if(cause==='berm_slip')return'slip';if(cause==='emocion_berm')return'bermOut';
  if(cause==='endo'||cause==='sobre_case'||cause==='pereza_case'||cause==='rear')return'over';
  if(cause==='emocion_flat'||cause==='gapgrass'||cause==='whip')return'flat';
  if(TR.inBerm(r.s))return'slip';
  return'side';}
function startCrash(r,cause,o){o=o||{};if(r.isPlayer){crowdBump(0.8);rumble(1,1,420);}
  const air=r.air,v=Math.max(0,air?r.vx:r.v),vy=air?r.vy:0,h0=air?Math.max(0,r.y-TR.h(r.s)):0,dir=TR.dir(r.s)||1,k=crashType(r,cause);
  const R=rnd,sg=()=>Math.random()<0.5?-1:1;
  const mk=mu=>({s:r.s,u:r.u,h:h0,vs:v,vu:0,vh:Math.max(0,vy*0.4),rx:0,ry:0,rz:0,wx:0,wy:0,wz:0,mu,rest:sg(),rollT:0});
  const b=mk(0.55),p=mk(0.5);
  if(k==='gate'){            // en el partidor: rueda rampa abajo
    b.vs=v+R(2.5,4);b.vh=R(0.8,2);b.wx=-R(5,9);b.wz=R(-3,3);b.mu=0.3;p.vs=v+R(2.5,3.5);p.vh=R(0.6,1.4);p.mu=0.22;p.rollT=R(1.8,2.8);}
  else if(k==='side'){const sd=o.sd||sg(); // te chocan de lado: la bici se va al lado contrario
    b.vu=-sd*R(2,4.5);b.vs=v*R(0.55,0.8);b.vh=R(0.6,1.6);b.wz=-sd*R(4,7);b.wy=R(-2,2);b.rest=-sd;
    p.vu=-sd*R(1.2,3);p.vs=v*R(0.6,0.85);p.vh=R(0.4,1.2);p.wz=-sd*R(3,6);p.wx=R(-2,2);p.rest=-sd;}
  else if(k==='slip'){       // se va la llanta en la curva: resbalas en el sentido de la curva
    b.vs=v*R(0.8,0.95);b.vu=dir*R(0.6,1.8);b.rz=dir*0.6;b.wz=dir*R(3,5);b.wy=R(-1.5,1.5);b.mu=0.28;b.rest=dir;
    p.vs=v*R(0.75,0.9);p.vu=dir*R(0.8,2);p.rz=dir*0.4;p.wz=dir*R(2.5,4);p.mu=0.32;p.rest=dir;}
  else if(k==='bermOut'){    // sales volando por encima del peralte
    b.vs=v*0.7;b.vu=-dir*R(2,4);b.vh=R(1.5,3);b.wz=R(-6,6);b.wx=R(-5,5);p.vs=v*0.7;p.vu=-dir*R(1.5,3);p.vh=R(1.5,2.5);p.wx=-R(3,6);p.wz=R(-3,3);}
  else if(k==='over'){       // por encima del manubrio: tú sales adelante, la bici da vueltas detrás
    p.vs=v*R(0.85,1.05);p.vh=R(2.2,4)+Math.max(0,vy*0.2);p.wx=-R(5,8);p.wz=R(-1.5,1.5);
    b.vs=v*R(0.25,0.5);b.vh=R(2.5,5);b.wx=-R(7,13);b.wz=R(-4,4);b.wy=R(-2,2);}
  else{                      // aterrizaje en plano: rebote y la bici sale disparada
    b.vs=v*R(0.6,0.9);b.vh=R(2,4);b.vu=R(-2.5,2.5);b.wx=R(-8,8);b.wz=R(-6,6);b.wy=R(-3,3);
    p.vs=v*R(0.7,0.9);p.vh=R(1,2.5);p.vu=R(-1.5,1.5);p.wx=-R(3,6);p.wz=R(-3,3);}
  for(const q of [b,p]){q.vu+=R(-0.6,0.6);q.vs*=R(0.92,1.08);}  // siempre un poco de azar
  r.cr={t:0,kind:k,s0:r.s,u0:r.u,psi0:TR.psi(r.s),b,p};
  return k;}
function stepCrashObj(q,dt,body){
  q.vh-=G*dt;q.s+=q.vs*dt;q.u+=q.vu*dt;q.h+=q.vh*dt;
  q.rx+=q.wx*dt;q.ry+=q.wy*dt;q.rz+=q.wz*dt;
  const lim=TR.hw(q.s)+1.8;if(q.u>lim){q.u=lim;q.vu=-Math.abs(q.vu)*0.2;}if(q.u<-lim){q.u=-lim;q.vu=Math.abs(q.vu)*0.2;}
  if(q.s<0.5){q.s=0.5;q.vs=Math.abs(q.vs)*0.3;}
  if(q.h<=0){q.h=0;
    if(q.vh<-2.2){q.vh=-q.vh*0.3;q.wx*=0.65;q.wz*=0.65;q.wy*=0.7;q.vs*=0.85;q.vu*=0.85;}
    else{q.vh=0;
      const sl=TR.dh(q.s),sn=sl/Math.sqrt(1+sl*sl);q.vs-=G*sn*0.85*dt;                                   // la gravedad te hace rodar por la bajada
      const ru=(TR.rise(q.s,q.u+0.15)-TR.rise(q.s,q.u-0.15))/0.3;q.vu-=G*ru/Math.sqrt(1+ru*ru)*0.7*dt;   // y resbalar peralte abajo
      const sp=Math.hypot(q.vs,q.vu),dec=q.mu*G*dt;if(sp>0.001){const f=Math.max(0,sp-dec)/sp;q.vs*=f;q.vu*=f;}
      if(body&&q.rollT>0){q.rollT-=dt;q.wx=-Math.max(3,Math.abs(q.vs)/0.45);}
      else{const dmp=Math.exp(-4*dt);q.wx*=dmp;q.wy*=dmp;q.wz*=dmp;const T2=Math.PI*2,b0=q.rest*Math.PI/2;
        const tz=b0+Math.round((q.rz-b0)/T2)*T2,tx=Math.round(q.rx/T2)*T2;q.rz+=(tz-q.rz)*Math.min(1,dt*5);q.rx+=(tx-q.rx)*Math.min(1,dt*4);}}}}
function stepCrash(r,dt){const c=r.cr;if(!c)return;c.t+=dt;const n=3,h=dt/n;for(let i=0;i<n;i++){stepCrashObj(c.b,h,false);stepCrashObj(c.p,h,true);}}
function crashSettled(r){const c=r.cr;if(!c)return true;const q=c.p;return c.t>0.9&&q.h<0.02&&Math.hypot(q.vs,q.vu)<0.8&&!(q.rollT>0);}

/* ---- predicción de saltos (IA y asistente para el jugador) ---- */
const ELITE=!!CUR.elite;   // Rock Hill: la IA también prueba el pop en el labio, planifica las crestas que la van a lanzar y hace pump en las bajadas
const SIMR=newRider({}),SC={pedal:false,absorb:false,steer:0,pop:false,sprint:false,brake:false};
function evalPlan(r,lip,p,a,o){
  const t=SIMR;t.s=r.s;t.u=r.u;t.v=r.v;t.air=r.air;t.vx=r.vx;t.vy=r.vy;t.y=r.y;t.lv=0;t.lock=r.lock;t.popCD=0;t.crashT=0;t.P=r.P;t.F=r.F;t.st=r.st;t.leg=r.leg;t.grito=r.grito;t.simDone=null;
  const dt=1/60;
  for(let i=0;i<240;i++){
    if(!t.air){const d=lip-t.s;SC.pedal=!!p&&d>1.4;SC.absorb=!!a&&d<1.3&&d>-0.6||ELITE&&d>1.3&&TR.dh(t.s)<-0.035;SC.pop=!!o&&d<0.8&&d>-0.3;SC.absK=a===0.5?0.75:0.5;SC.popK=o||1;}else{SC.pedal=false;SC.absorb=false;SC.pop=false;}
    stepRider(t,SC,dt,true);
    if(t.simDone)break;
    if(!t.air&&t.s>lip+2){t.simDone={kind:'roll',vn:0,vt:t.v};break;}
    if(!t.air&&t.v<=0.05){t.simDone={kind:'stall',vn:0,vt:0};break;}
  }
  const d=t.simDone||{kind:'roll',vt:t.v,vn:0};
  let sc=d.vt*10;if(d.kind==='crash')sc-=1000;else if(d.kind==='hard')sc-=50;else if(d.kind==='case')sc-=40;else if(d.kind==='stall')sc-=500;
  return{sc,kind:d.kind,vn:d.vn,vt:d.vt};
}
// élite: dosifica cuánto absorbe (a=0,5) o tira (o=0,5) para caer justo en la bajada
function bestPlan(r,lip){let best=null;for(const p of [1,0])for(const a of ELITE?[0,0.5,1]:[0,1])for(const o of ELITE?[0,0.5,1]:[0]){if(a&&o)continue;const e=evalPlan(r,lip,p,a,o);if(!best||e.sc>best.sc+0.01)best={p,a,o,sc:e.sc,kind:e.kind,vt:e.vt};}SC.pop=false;SC.absK=SC.popK=0;return best;}

/* ---- piloto automático / rivales ---- */
/* ---- RIVALES QUE APRENDEN: guardan por pista tu línea (posición lateral) y tu velocidad cada 5 m, tu reacción en la puerta
   y dónde eres más lento que ellos. Con más carreras te leen mejor: anticipan tu línea, te atacan donde pierdes tiempo y salen más parejos. */
const PB=5,PKEY='bmx_ai_'+TRACK_ID;
let PROF=(()=>{try{const o=JSON.parse(store.get(PKEY,'null'));if(o&&o.u)return o;}catch(e){}return{n:0,u:[],v:[],av:[],react:null};})();
let PRUN=null;
// TÉCNICA (design/ia-rivales-brief.md, "Aprendizaje de técnica"): qué haces en cada labio (PROF.L) y por dónde entras a cada curva (PROF.C)
const LT_TOL=1.5,LT_MIN=1,LT_OK=0.5,LT_GRIP=0.95,LT_ERR=[0.30,0.20,0.12,0.06,0.02];   // tolerancia del labio (m), pasadas mínimas, tasa mínima sin case, agarre máx. para copiar tu línea, error al copiar por dificultad
const SIG=TR.lips.map(Math.round).join(',')+'|'+TR.B.map(Math.round).join(',');   // firma de la pista: si cambia, la técnica guardada ya no sirve
if(PROF.sig!==SIG){PROF.sig=SIG;PROF.L={};PROF.C={};store.set(PKEY,JSON.stringify(PROF));}
function profReset(){PROF={n:0,u:[],v:[],av:[],react:null,sig:SIG,L:{},C:{}};store.set(PKEY,JSON.stringify(PROF));}
const curveK=s=>{for(let k=1;k<=3;k++)if(s>=TR.B[2*k-1]&&s<TR.B[2*k])return k;return 0;};
// tu mejor pasada en el labio (±LT_TOL): la combinación con más velocidad de salida, sin ninguna caída y sin case al menos LT_OK de las veces
function bestLip(lip){let b=null;for(const k in PROF.L){if(Math.abs(k-lip)>LT_TOL)continue;const K=PROF.L[k];for(const c in K){const e=K[c];if(e.cr||e.n<LT_MIN||(e.n-e.cs)/e.n<LT_OK)continue;if(!b||e.v>b.v)b={p:+c[1],a:+c[3],o:+c[5],v:e.v};}}return b;}
// tu mejor entrada en la curva k (0 alta, 1 media, 2 baja), solo si saliste más rápido que el promedio de los rivales
function bestLine(k){const K=PROF.C[k];if(!K||K.av==null)return null;let b=null;for(const e of [0,1,2]){const x=K[e];if(x&&x.n>=LT_MIN&&(!b||x.vo>b.vo))b={f:[5/6,1/2,1/6][e],vo:x.vo,pd:x.pd};}return b&&b.vo>K.av?b:null;}
// tus pasadas de esta carrera: combinación p/a/o y velocidad 2 m después de tocar el piso en cada labio; entrada y salida de cada curva
function techSample(p){const R=PRUN;if(!R||EVT.tut)return;
  for(const r of rivals){if(r.crashT<=0&&r.tps!=null)for(let k=1;k<=3;k++){const e=TR.B[2*k];if(r.tps<e&&r.s>=e){const x=R.rv[k]=R.rv[k]||[0,0];x[0]+=r.v;x[1]++;}}r.tps=r.s;}
  if(p.crashT>0){const q=R.lp;if(q&&(q.up||q.lip-p.s<2)){q.cr=1;R.L.push({k:Math.round(q.lip),c:'p'+q.p+'a'+q.a+'o'+q.o,v:0,cs:0,cr:1});}R.lp=R.cp=null;return;}
  let q=R.lp;
  if(!q&&!p.air&&p.s>25){const l=TR.nextLip(p.s);if(l!=null&&l-p.s<16&&l-p.s>1.4)q=R.lp={lip:l,p:0,a:0,o:0,up:0,ld:0,cs:0};}
  if(q){const dl=q.lip-p.s;let done=false;
    if(!q.up){if(p.air){q.up=1;q.o=p.popCD>0.5?1:0;}   // popCD=0.7 solo al tirar
      else{if(p.pedaling&&dl>1.4&&dl<6)q.p=1;if(p.ctl.absorb&&dl<1.3&&dl>-0.6||p.manual&&dl<6)q.a=1;done=dl<-2;}}
    else if(!p.air){if(!q.ld)q.ld=p.s;done=p.s>=q.ld+2;}
    if(done){R.L.push({k:Math.round(q.lip),c:'p'+q.p+'a'+q.a+'o'+q.o,v:p.v,cs:q.cs,cr:0});R.lp=null;}}
  let cq=R.cp;const ck=curveK(p.s);
  if(!cq&&ck&&p.s<TR.B[2*ck-1]+3){const hw=TR.hw(p.s),f=(hw-TR.dir(p.s)*p.u)/(2*hw);cq=R.cp={k:ck,e:f>2/3?0:f<1/3?2:1,vi:p.v,vo:null,pd:0};}
  if(cq){const e=TR.B[2*cq.k];if(p.pedaling&&(TR.bermFrac(p.s)>=0.75||p.s>=e))cq.pd=1;if(p.s>=e&&cq.vo==null)cq.vo=p.v;if(p.s>=e+3){R.C.push(cq);R.cp=null;}}}
// cuánto te conocen: sube con las carreras en esta pista (llega al máximo a las 12) y con la dificultad
const LEARN=()=>EVT&&EVT.tut?0:Math.min(1,PROF.n/12)*[0.4,0.55,0.75,0.9,1][diffIdx];
// tu línea esperada en el punto s (lo que suelen hacer los rivales: leer tu salida de curva, tu labio preferido…)
function predU(s,cur){const b=Math.floor(s/PB),u=PROF.u[b];return u==null?cur:lerp(cur,u,LEARN());}
// ¿pierdes velocidad aquí comparado con ellos? (>0 = tu tramo débil)
function weakAt(s){const b=Math.floor(s/PB),pv=PROF.v[b],av=PROF.av[b];return pv&&av?clamp((av-pv)/av*8,0,1):0;}
function profSample(p,dt){if(!PRUN||p.air||p.crashT>0||p.s<2||p.s>FIN)return;const b=Math.floor(p.s/PB);const R=PRUN;
  R.u[b]=(R.u[b]||0)+p.u*dt;R.v[b]=(R.v[b]||0)+p.v*dt;R.c[b]=(R.c[b]||0)+dt;
  let sv=0,n=0;for(const o of rivals)if(o.crashT<=0&&!o.air&&Math.floor(o.s/PB)===b){sv+=o.v;n++;}if(n){R.av[b]=(R.av[b]||0)+sv/n*dt;R.ac[b]=(R.ac[b]||0)+dt;}}
function profCommit(dnf){if(!PRUN||EVT.tut)return;const R=PRUN,k=PROF.n<3?0.5:0.25,r2=o=>o==null?null:Math.round(o*100)/100;
  // técnica: se guarda también con DNF (las caídas son información)
  for(const x of R.L){const K=PROF.L[x.k]=PROF.L[x.k]||{},e=K[x.c]=K[x.c]||{n:0,v:0,cs:0,cr:0},m=e.n-e.cr;if(!x.cr)e.v=r2(m?lerp(e.v,x.v,m<3?0.5:0.25):x.v);e.n++;e.cs+=x.cs;e.cr+=x.cr;}
  for(const x of R.C){const K=PROF.C[x.k]=PROF.C[x.k]||{},e=K[x.e]=K[x.e]||{n:0,vi:0,vo:0,pd:0},w=e.n?(e.n<3?0.5:0.25):1;e.vi=r2(lerp(e.vi,x.vi,w));e.vo=r2(lerp(e.vo,x.vo,w));e.pd=r2(lerp(e.pd,x.pd,w));e.n++;}
  for(const kk in R.rv){const K=PROF.C[kk]=PROF.C[kk]||{},a=R.rv[kk][0]/R.rv[kk][1];K.av=r2(K.av==null?a:lerp(K.av,a,0.25));}
  if(!dnf){for(let b=0;b<R.c.length;b++){if(!R.c[b])continue;const u=R.u[b]/R.c[b],v=R.v[b]/R.c[b];PROF.u[b]=PROF.u[b]==null?u:lerp(PROF.u[b],u,k);PROF.v[b]=PROF.v[b]==null?v:lerp(PROF.v[b],v,k);
    if(R.ac[b]){const a=R.av[b]/R.ac[b];PROF.av[b]=PROF.av[b]==null?a:lerp(PROF.av[b],a,k);}}
  if(stats.react!=null&&stats.react<1.2)PROF.react=PROF.react==null?stats.react:lerp(PROF.react,stats.react,0.3);
  PROF.n++;}store.set(PKEY,JSON.stringify({n:PROF.n,u:PROF.u.map(r2),v:PROF.v.map(r2),av:PROF.av.map(r2),react:r2(PROF.react),sig:PROF.sig,L:PROF.L,C:PROF.C}));PRUN=null;}
function aiLip(r){const l=TR.nextLip(r.s),v2=Math.max(r.v,4)*Math.max(r.v,4),end=l==null?r.s+16:Math.min(l,r.s+16);
  for(let s=Math.max(r.s-0.3,25);s<end;s+=0.25)if(TR.dh(s)>=0&&TR.dh(s+0.25)<0&&-TR.d2h(s)*v2>G*0.95)return s;return l;}
function aiCtl(r,dt,ctx){
  const c=r.ctl;c.pedal=false;c.absorb=false;c.pop=false;c.absK=c.popK=0;c.sprint=false;c.brake=false;c.steer=0;
  if(r.crashT>0)return c;
  if(r.finishT!=null&&!r.isPlayer){c.brake=r.v>6;return c;}
  const hab=r.habit;
  r.aiT-=dt;
  const lip=ELITE?aiLip(r):TR.nextLip(r.s),dl=lip==null?1e9:lip-r.s;
  if(!r.air){
    if(dl<16&&dl>-0.3){
      if(r.aiT<=0||r.planLip!==lip){
        if(r.planLip!==lip){r.hes=hab==='sobre'&&Math.random()<0.45;r.impulsive=hab==='emocion'&&Math.random()<0.4;r.mistake=Math.random()<(1-r.tech)*0.55*(1-0.5*DIFF().agg);
          r.cpy=!r.isPlayer&&LEARN()>0&&Math.random()<LEARN()*r.tech;r.cpyErr=r.cpy&&Math.random()<LT_ERR[diffIdx];}   // ¿copia tu técnica en este labio? (sin memoria no se tira el dado: corren igual que antes)
        r.aiT=r.isPlayer?0.15:0.25;r.planLip=lip;r.plan=bestPlan(r,lip);
        if(r.cpy&&r.s>25){const m=bestLip(lip);if(m){const e=evalPlan(r,lip,m.p,m.a,m.o);SC.pop=false;SC.absK=SC.popK=0;   // la prueba con su velocidad: sin caerse ni frenarse, y mejor que su plan
          if(e.kind!=='crash'&&e.kind!=='stall'&&(e.sc>r.plan.sc||m.v>r.plan.vt))r.plan=r.cpyErr?{p:1,a:0,copyFail:true}:{p:m.p,a:m.a,o:m.o,sc:e.sc,kind:e.kind,vt:e.vt,copy:true};}}   // copia mal: vuelve a pedalear sin técnica
        if(r.mistake)r.plan={p:1,a:0};
        if(r.impulsive)r.plan={p:1,a:0};
      }
      c.pedal=!!r.plan.p&&dl>1.4;c.absorb=!!r.plan.a&&dl<1.3||ELITE&&dl>1.3&&TR.dh(r.s)<-0.035&&!r.tired;c.pop=!!r.plan.o&&dl<0.8&&dl>-0.3;c.absK=r.plan.a===0.5?0.75:0;c.popK=r.plan.o||0;   // élite: pump en cada bajada aunque venga un salto
      if(c.pedal&&r.s>25&&Math.abs(TR.dh(r.s))>0.12&&r.v>7)c.pedal=false;   // en la cara/bajada no se pedalea
      if(r.v<4){c.pedal=true;c.absorb=false;}
      if(r.hes&&dl>2.5&&dl<7){c.brake=true;c.pedal=false;}
    }else{
      const sl=TR.dh(r.s);
      if(sl<-0.035&&r.lastSl>=-0.035)r.pumpOn=Math.random()<r.tech;
      r.lastSl=sl;
      const kk=TR.d2h(r.s);
      if(r.leg<15)r.tired=true;else if(r.leg>55)r.tired=false;
      if(r.s>25&&r.pumpOn&&!r.tired&&(sl<-0.035||(kk<-0.02&&r.v*r.v*0.15>G*0.8)))c.absorb=true;else c.pedal=r.v<6||r.v<19.5&&!(r.s>25&&sl>0.14&&r.tech>0.5)&&!(TR.inRoll(r.s)&&r.v>9.5);   // en la sección rítmica no se pedalea: se bombea
      if(r.lineCopy&&r.lineM.pd>=0.5){const e=TR.B[2*r.lineCopy];if(r.s<e+3&&(r.s>=e||TR.bermFrac(r.s)>=0.75)){c.pedal=true;c.absorb=false;}}   // copió tu curva: si pedaleaste a la salida, él también
    }
  }
  if(hab==='pereza'){r.lazyT-=dt;if(r.lazyT<=0){r.lazyOn=rnd(0.9,1.5);r.lazyT=rnd(5,8);}if(r.lazyOn>0){r.lazyOn-=dt;c.pedal=false;c.absorb=false;}}
  if(hab==='emocion'&&ctx.raceT<2.5)c.sprint=true;
  // dirección: peralte por dentro según la velocidad, evitar choques
  let tu=r.lane;
  const sAhead=r.s+8,dA=TR.dir(sAhead)||TR.dir(r.s);
  const HWA=TR.hw(sAhead),HWr=TR.hw(r.s);
  if(r.s>30&&dA){const vv=Math.max(r.v,4)*1.08;let best=-dA*(HWA-0.6);for(let k=0;k<=14;k++){const uu=dA*(HWA-0.6)-dA*k*(2*HWA-1.2)/14;if(bermGrip(sAhead+4,uu,vv)<0.82){best=uu;break;}}tu=best;
    {const ck=curveK(r.s)||curveK(sAhead);if(ck!==r.lineK){r.lineK=ck;r.lineCopy=0;r.lineM=!r.isPlayer&&ck&&LEARN()>0&&bestLine(ck);if(r.lineM&&!(Math.random()<LEARN()*r.tech))r.lineM=null;}   // ¿copia tu línea en esta curva?
      if(r.lineM){const uu=dA*(HWA-2*HWA*r.lineM.f);if(bermGrip(sAhead+4,uu,vv)<LT_GRIP){tu=clamp(uu,-HWA+0.6,HWA-0.6);r.lineCopy=ck;}}}}
  else if(r.s>30)tu=r.lane*0.6;
  for(const o of ctx.riders){if(o===r||o.crashT>0)continue;const ds=o.s-r.s,mate=r.team&&o.team===r.team,gap=mate?1.7:1.1;if(ds>-0.5&&ds<4&&Math.abs(o.u-r.u)<gap){tu=o.u+(r.u>=o.u?gap+0.3:-gap-0.3);}}   // a un compañero de equipo le dejan más espacio
  if(ctx.hazards)for(const hz of ctx.hazards){const ds=hz.s-r.s;if(ds>-2&&ds<(hz.side?7:14)&&Math.abs(hz.u-tu)<1.6){tu=hz.u+(r.u>=hz.u?2.0:-2.0);if(Math.abs(tu)>HWr-0.6)tu=hz.u-(r.u>=hz.u?2.0:-2.0);}}
  tu=clamp(tu,-HWr+0.6,HWr-0.6);
  if(hab==='emocion'&&ctx.player&&Math.abs(ctx.player.s-r.s)<3&&r.s>25)tu=lerp(tu,ctx.player.u,0.6);
  const P=ctx.player,AG=DIFF().agg,LRN=LEARN(),early=r.s<START_CALM;
  // TÁCTICA DE EQUIPO: dos o más pilotos del mismo país en la grilla (no juegan contra ti si son de Ecuador)
  if(P&&r.mates&&!r.friendly&&P.crashT<=0&&r.crashT<=0&&!EVT.tut&&!early){const TK=Math.max(0.35,AG),lead=r.mates.reduce((a,b)=>b.s>a.s?b:a,r),ds=P.s-r.s;
    if(lead!==r&&lead.s>P.s&&r.s>P.s-1&&r.s<lead.s){tu=lerp(tu,predU(P.s+5,P.u),0.75*TK);r.teamMode='escolta';}        // el compañero va delante: le cubre la espalda tapando tu línea
    else if(P.s>lead.s&&ds>-1&&ds<12){const pair=r.mates.filter(m=>P.s-m.s>-1&&P.s-m.s<12).concat(r).sort((a,b)=>a.u-b.u);
      if(pair.length>=2){const side=pair.indexOf(r)===0?-1:1;tu=lerp(tu,clamp(predU(P.s+6,P.u)+side*1.25,-HWr+0.6,HWr-0.6),0.8*TK);r.teamMode='pinza';}}   // vas delante de los dos: uno por dentro y otro por fuera
    else r.teamMode='';}
  if(P&&!r.isPlayer&&AG>0&&P.crashT<=0&&r.crashT<=0&&!EVT.tut&&!early&&!(r.friendly)&&r.teamMode!=='pinza'&&r.teamMode!=='escolta'){const ds=P.s-r.s,bermA=TR.dir(P.s+14)||TR.dir(P.s+5);
    if(ds>-1.5&&ds<14&&Math.random()<AG+0.2){
      if(r.role==='under'&&bermA&&bermGrip(P.s+8,bermA*(TR.hw(P.s+8)-0.7),r.v*1.05)<0.97)tu=bermA*(TR.hw(P.s+8)-0.7);                       // se mete por debajo en la curva
      else if(r.role==='over'&&bermA)tu=-bermA*(TR.hw(P.s+8)-0.9);                  // intenta pasar por arriba del peralte
      else if(r.role==='sandL'&&ds<5)tu=P.u+1.0;                            // sándwich por la izquierda
      else if(r.role==='sandR'&&ds<5)tu=P.u-1.0;                            // sándwich por la derecha
      else if(ds<9)tu=lerp(tu,P.u+(r.u>=P.u?0.85:-0.85),AG);}               // pegado a tu rueda
    if(ds<0&&ds>-7&&(r.role==='block'||r.role==='chase'||AG>0.7))tu=lerp(tu,predU(P.s+4,P.u),AG*0.85); // delante tuyo: te bloquea la línea (la que sabe que vas a tomar)
    if(LRN>0.2&&ds>0&&ds<8){const pu=predU(P.s+8,P.u);tu=lerp(tu,pu+(pu>0?-1.3:1.3),0.45*LRN);}   // detrás tuyo: va por el lado que sueles dejar libre
    tu=clamp(tu,-HWr+0.5,HWr-0.5);}
  if(r.s<25)tu=r.lane;                                                   // en la rampa cada uno sigue en su carril
  const du=tu-r.u;c.steer=Math.abs(du)<0.1?0:clamp(du*(0.8+AG*0.7),-1,1)*(early?clamp((r.s-25)/(START_CALM-25),0.35,1)*0.6:1);   // hasta el primer obstáculo se mueven suave
  return c;
}

/* ============================ AUDIO ============================ */
const AU=(()=>{
  let ac=null,master,music,sfx,nbuf,roll,wind,crowd,muted=false,timer=null,song=null,pend=null,step=0,nextT=0;
  const mtof=m=>440*Math.pow(2,(m-69)/12);
  const SONGS={
    title:{bpm:118,ch:[[41,0],[48,0],[38,1],[46,0]],mel:[77,0,81,84,0,81,79,77,76,0,79,84,0,79,76,72,74,77,81,0,86,0,84,81,82,0,81,79,77,0,74,0]},
    race:{bpm:150,ch:[[48,0],[45,1],[41,0],[43,0]],mel:[72,0,76,0,79,77,76,74,76,0,72,0,69,72,76,79,77,0,81,0,79,77,76,77,79,0,74,0,71,74,79,83]},
    boss:{bpm:168,ch:[[45,1],[41,0],[43,0],[40,0]],mel:[69,72,76,72,81,0,80,81,77,0,76,77,72,0,69,72,74,0,79,74,71,74,79,0,76,0,80,83,88,0,83,80]}};
  function loopNoise(f1type,f1,q,dest){const s=ac.createBufferSource();s.buffer=nbuf;s.loop=true;const f=ac.createBiquadFilter();f.type=f1type;f.frequency.value=f1;f.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(dest);s.start();return{g,f};}
  function unlock(){
    if(!ac){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();
      master=ac.createGain();master.gain.value=muted?0:0.6;master.connect(ac.destination);
      music=ac.createGain();music.gain.value=0.16;music.connect(master);
      sfx=ac.createGain();sfx.gain.value=0.5;sfx.connect(master);
      nbuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nbuf.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=0.97*b+0.03*w;d[i]=w*0.6+b*3;}
      roll=loopNoise('bandpass',380,0.8,sfx);wind=loopNoise('highpass',900,0.5,sfx);crowd=loopNoise('bandpass',1100,0.4,sfx);
    }catch(e){ac=null;return;}}
    if(ac.state==='suspended')ac.resume();
    if(pend){const p=pend;pend=null;play(p.n,p.o);}
  }
  function osc(t,f,dur,type,vol,slide,dest){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0008,t+dur);o.connect(g);g.connect(dest||sfx);o.start(t);o.stop(t+dur+0.03);}
  // tono plano (como la caja de voz del partidor): sube y baja en 4 ms
  function tone(t,f,dur,vol){const o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();o.type='square';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=2400;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+0.004);g.gain.setValueAtTime(vol,t+dur-0.006);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(lp);lp.connect(g);g.connect(sfx);o.start(t);o.stop(t+dur+0.02);}
  function nz(t,dur,vol,type,freq,dest){const s=ac.createBufferSource();s.buffer=nbuf;const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0008,t+dur);s.connect(f);f.connect(g);g.connect(dest||sfx);s.start(t,Math.random()*1.5);s.stop(t+dur+0.03);}
  function stepNote(s,t,sp){const bar=s>>4,w=s&15,[r,mi]=song.ch[bar],tr=song.tr,tn=mi?[0,3,7,12]:[0,4,7,12];
    osc(t,mtof(r+24+tr+tn[[0,1,2,3,2,1,2,1][w&7]]),sp*0.8,'square',0.035,null,music);
    if((w&1)===0){osc(t,mtof(r+tr+((w&2)?12:0)),sp*1.7,'triangle',0.32,null,music);const m=song.mel[bar*8+(w>>1)];if(m)osc(t,mtof(m+tr),sp*1.8,'square',0.075,null,music);}
    if((w&7)===0)osc(t,140,0.12,'sine',0.55,40,music);if((w&7)===4)nz(t,0.11,0.22,'highpass',1500,music);if(w&1)nz(t,0.03,0.07,'highpass',7000,music);}
  function tick(){if(!song)return;const sp=60/song.bpm/4;if(nextT<ac.currentTime-0.2)nextT=ac.currentTime+0.05;while(nextT<ac.currentTime+0.15){stepNote(step,nextT,sp);nextT+=sp;step=(step+1)%64;}}
  function play(n,o){o=o||{};if(!ac){pend={n,o};return;}stopMusic();song=Object.assign({},SONGS[n]);song.tr=o.tr||0;if(o.bpm)song.bpm=o.bpm;music.gain.value=o.vol||0.16;step=0;nextT=ac.currentTime+0.06;timer=setInterval(tick,25);}
  function stopMusic(){if(timer){clearInterval(timer);timer=null;}song=null;pend=null;}
  const FX={
    // UCI: tres pulsos de 632 Hz de 60 ms (60 ms de silencio entre ellos) y un cuarto tono largo de 2,25 s
    beep:t=>tone(t,632,0.06,0.2),beepGo:t=>tone(t,632,2.25,0.2),
    // pistón neumático que suelta la parrilla: golpe seco + escape de aire
    gate:t=>{osc(t,170,0.07,'square',0.35,55);nz(t,0.05,0.7,'bandpass',1200);nz(t+0.01,0.55,0.45,'highpass',3000);nz(t+0.01,0.35,0.25,'bandpass',1800);},
    // la parrilla de metal golpea el piso: estruendo metálico con armónicos inarmónicos
    clang:t=>{nz(t,0.12,0.8,'lowpass',900);osc(t,62,0.35,'sine',0.7,38);[[187,1.1],[311,0.9],[523,0.7],[788,0.55],[1093,0.45],[1517,0.35],[2290,0.25]].forEach(([f,d],i)=>osc(t,f*(1+Math.random()*0.02),d,i%2?'triangle':'sine',0.12-i*0.012));nz(t,0.4,0.2,'bandpass',3200);},
    clang2:t=>{nz(t,0.06,0.35,'lowpass',800);[[193,0.5],[530,0.35],[1101,0.25]].forEach(([f,d])=>osc(t,f,d,'sine',0.06));},
    // se sube la parrilla y traba el pistón
    gateUp:t=>{nz(t,0.7,0.18,'bandpass',1500);osc(t+0.65,140,0.08,'square',0.3,60);nz(t+0.65,0.05,0.5,'bandpass',1000);[[187,0.4],[523,0.3]].forEach(([f,d])=>osc(t+0.66,f,d,'sine',0.05));},
    whoosh:t=>nz(t,0.35,0.18,'bandpass',1400),
    land:t=>{nz(t,0.18,0.45,'lowpass',260);osc(t,70,0.2,'sine',0.5,35);},
    hard:t=>{nz(t,0.3,0.6,'lowpass',300);osc(t,60,0.3,'sine',0.7,30);nz(t,0.08,0.2,'highpass',3000);},
    crash:t=>{nz(t,0.7,0.7,'lowpass',700);nz(t,0.4,0.3,'highpass',2500);osc(t,110,0.5,'sawtooth',0.25,40);},
    tick:t=>osc(t,3400+Math.random()*400,0.012,'square',0.035),
    coin:t=>{osc(t,988,0.06,'square',0.12);osc(t+0.06,1319,0.14,'square',0.12);},
    power:t=>[67,71,74,79,83].forEach((n,i)=>osc(t+i*0.06,mtof(n),0.14,'square',0.15)),
    grito:t=>{[60,64,67,72,76,79,84,88].forEach((n,i)=>osc(t+i*0.045,mtof(n),0.16,'square',0.16));nz(t,0.8,0.3,'bandpass',600);osc(t,80,0.8,'sawtooth',0.25,40);},
    doubt:t=>{osc(t,500,0.5,'triangle',0.25,180);osc(t+0.05,520,0.5,'triangle',0.15,170);},
    pad:t=>{osc(t,200,0.3,'sawtooth',0.2,900);nz(t,0.3,0.2,'highpass',2000);},
    thunder:t=>{nz(t,1.8,0.7,'lowpass',180);},
    cheer:t=>{nz(t,2.2,0.35,'bandpass',1200);nz(t,1.8,0.25,'bandpass',2200);},
    pass:t=>{osc(t,660,0.08,'square',0.12);osc(t+0.08,880,0.12,'square',0.12);},
    pause:t=>osc(t,880,0.08,'square',0.12),
    skid:t=>{nz(t,0.16,0.16,'bandpass',2600);nz(t,0.12,0.1,'bandpass',900);},
    pant:t=>{nz(t,0.22,0.16,'bandpass',650);nz(t+0.24,0.3,0.12,'bandpass',480);},
    breath:t=>nz(t,0.28,0.09,'bandpass',700),heart:t=>{osc(t,55,0.12,'sine',0.6,40);osc(t+0.16,50,0.12,'sine',0.45,38);},
    roar:t=>{osc(t,95,1.0,'sawtooth',0.3,38);osc(t,101,1.0,'square',0.12,45);nz(t,0.9,0.25,'lowpass',200);}
  };
  function fx(n){if(!ac)return;const f=FX[n];if(f)f(ac.currentTime+0.005);}
  function jingle(kind){if(!ac)return;stopMusic();const seqs={win:[[72,.12],[76,.12],[79,.12],[84,.3],[0,.08],[79,.12],[84,.5]],over:[[67,.25],[66,.25],[65,.25],[64,.8]],
    victory:[[72,.15],[72,.15],[72,.15],[72,.4],[68,.4],[70,.4],[72,.25],[70,.12],[72,.9]]};let tt=ac.currentTime+0.05;
    for(const [n,d] of seqs[kind]){if(n){osc(tt,mtof(n),d*0.95,'square',0.16);osc(tt,mtof(n-12),d*0.95,'triangle',0.25);}tt+=d;}}
  function amb(speed,air,ground,crowdLv,dt){if(!ac)return;const t=ac.currentTime;
    roll.g.gain.setTargetAtTime(ground?Math.min(0.5,speed/30):0,t,0.05);roll.f.frequency.setTargetAtTime(200+speed*30,t,0.1);
    wind.g.gain.setTargetAtTime(Math.min(0.35,(speed/45)**2*(air?2:1)),t,0.08);wind.f.frequency.setTargetAtTime(600+speed*60,t,0.1);
    crowd.g.gain.setTargetAtTime(crowdLv,t,0.3);}
  function silence(){if(!ac)return;const t=ac.currentTime;roll.g.gain.setTargetAtTime(0,t,0.05);wind.g.gain.setTargetAtTime(0,t,0.05);crowd.g.gain.setTargetAtTime(0.03,t,0.3);}
  function say(txt){if(muted)return;try{if(window.speechSynthesis&&window.SpeechSynthesisUtterance){const u=new SpeechSynthesisUtterance(txt);u.lang='en-US';u.rate=0.95;u.pitch=0.9;u.volume=0.9;speechSynthesis.cancel();speechSynthesis.speak(u);}}catch(e){}}
  function sayEs(txt){if(muted)return;try{if(window.speechSynthesis&&window.SpeechSynthesisUtterance){const u=new SpeechSynthesisUtterance(txt);u.lang='es-ES';const vs=speechSynthesis.getVoices();const v=vs.find(v=>/^es/i.test(v.lang));if(v)u.voice=v;u.rate=1.08;u.pitch=1.05;speechSynthesis.speak(u);}}catch(e){}}
  function toggle(){muted=!muted;if(master)master.gain.value=muted?0:0.6;try{if(muted&&window.speechSynthesis)speechSynthesis.cancel();}catch(e){}return muted;}
  function playBuf(buf){if(!ac||!buf)return null;const s=ac.createBufferSource();s.buffer=buf;const g=ac.createGain();g.gain.value=1.4;s.connect(g);g.connect(master);s.start();return s;}
  function decode(arr){if(!ac)return Promise.reject(new Error('sin audio'));return new Promise((ok,ko)=>{try{const pr=ac.decodeAudioData(arr.slice(0),ok,ko);if(pr&&pr.catch)pr.catch(ko);}catch(e){ko(e);}});}
  return{unlock,play,stopMusic,fx,jingle,amb,silence,say,sayEs,toggle,playBuf,decode,get ready(){return !!ac;}};
})();

/* ============================ ENTRADA ============================ */
const keys={pedal:false,down:false,left:false,right:false,pop:false,sprint:false,grito:false};const pressed={};
const KM={ArrowUp:'pedal',KeyW:'pedal',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'pop',KeyE:'pop',Minus:'fovDown',Equal:'fovUp',NumpadSubtract:'fovDown',NumpadAdd:'fovUp',BracketLeft:'fovDown',BracketRight:'fovUp',
  KeyP:'pause',Escape:'pause',KeyM:'mute',Enter:'enter',KeyT:'assist',KeyR:'getup',KeyC:'change',KeyG:'gopro',KeyQ:'quality',KeyV:'view',KeyK:'camfx',ShiftLeft:'trick',ShiftRight:'trick'};
addEventListener('keydown',e=>{const k=KM[e.code];AU.unlock();if(!k)return;e.preventDefault();if(!keys[k])pressed[k]=true;keys[k]=true;});
addEventListener('keyup',e=>{const k=KM[e.code];if(!k)return;keys[k]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='race')pressed.pause=true;});// al volver a la pestaña la carrera espera en pausa
const consume=k=>{if(pressed[k]){pressed[k]=false;return true;}return false;};
let ptrClick=null,ptrPos=null;
// botones de pantalla: cada pantalla registra sus zonas al dibujarse; el mouse (o el dedo) las usa como un teclado táctil
let HZ=[],HZlast=[],hzHover=null;
function hot(x,y,w,h,id,click,hover){HZ.push({x,y,w,h,id,click,hover});}
const hzAt=p=>{for(let i=HZlast.length-1;i>=0;i--){const z=HZlast[i];if(p.x>=z.x&&p.x<=z.x+z.w&&p.y>=z.y&&p.y<=z.y+z.h)return z;}return null;};
hud.addEventListener('pointermove',e=>{const r=hud.getBoundingClientRect();ptrPos={x:(e.clientX-r.left)/HS,y:(e.clientY-r.top)/HS};
  const z=hzAt(ptrPos);hud.style.cursor=z?'pointer':'default';const id=z?z.id:null;if(id!==hzHover){hzHover=id;if(z&&z.hover)z.hover();}});
let fsTried=false;
hud.addEventListener('pointerdown',e=>{AU.unlock();
  if(isPhone&&!fsTried){fsTried=true;try{const de=document.documentElement,rq=de.requestFullscreen||de.webkitRequestFullscreen;if(rq)Promise.resolve(rq.call(de)).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(_){}}).catch(()=>{});}catch(_){}}const r=hud.getBoundingClientRect();ptrClick={x:(e.clientX-r.left)/HS,y:(e.clientY-r.top)/HS};
  const z=state==='race'?null:hzAt(ptrClick);if(z){ptrClick=null;if(z.hover)z.hover();if(z.click){AU.fx('tick');z.click();}return;}
  if(state==='intro'&&GP&&!GP.done)return;if(state!=='pause')pressed.enter=true;});
hud.addEventListener('wheel',e=>{if(state==='podios'){podScroll=Math.max(0,podScroll+(e.deltaY>0?1:-1));e.preventDefault();}
  else if(state==='config'){cfgSel=(cfgSel+CFG.length+(e.deltaY>0?1:-1))%CFG.length;e.preventDefault();}},{passive:false});
// ---- modo de entrada: TÁCTIL (celular/tablet) · TECLADO/MOUSE (computadora) · CONTROL (PlayStation / Xbox) ----
// Un celular tiene puntero "grueso" (el dedo) y ningún puntero fino; una laptop con pantalla táctil tiene mouse/touchpad, así que arranca sin botones.
const mm=q=>{try{return matchMedia(q).matches;}catch(e){return false;}};
const isPhone=mm('(pointer: coarse)')&&!mm('(any-pointer: fine)');
let inputMode=isPhone?'touch':'kb';
const isTouch=isPhone;   // (lo usan otras partes del juego para textos y tamaños)
function setInputMode(m){if(inputMode===m)return;inputMode=m;touchVis();}
function touchVis(){const show=inputMode==='touch'&&!(isPhone&&innerHeight>innerWidth*1.05)&&(state==='race'||state==='gate'||state==='crashOut'||state==='intro');const el=$('touch');if(el)el.style.display=show?'block':'none';const gu=$('tbGetup');if(gu&&show)gu.style.display=player&&player.down?'flex':'none';}
document.querySelectorAll('.tb').forEach(b=>{const k=b.dataset.k;
  const on=e=>{e.preventDefault();AU.unlock();if(!keys[k])pressed[k]=true;keys[k]=true;b.classList.add('on');};
  const off=e=>{e.preventDefault();keys[k]=false;b.classList.remove('on');};
  b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);});
addEventListener('touchstart',()=>setInputMode('touch'),{passive:true});
addEventListener('keydown',()=>{if(inputMode!=='kb')setInputMode('kb');},true);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&inputMode==='touch'&&!isPhone)setInputMode('kb');});

/* ---- CONTROL DE PLAYSTATION / XBOX (API Gamepad, mapeo estándar: los dos usan los mismos números de botón) ----
   RT/R2 pedalear · LT/L2 bajar el cuerpo (pump) · A/✕ saltar · X/□ whip · B/○ levantarte · Y/△ cámara · RB/R1 lanzar la bici
   LB/L1 bajar el cuerpo · stick izquierdo o cruceta: línea · START/OPTIONS pausa · SELECT/SHARE ayuda.
   En los menús: cruceta/stick para moverte, A/✕ aceptar, B/○ volver.                                                       */
const GPAD={i:-1,type:'',down:{},rep:{},name:''};
const gpType=id=>/054c|playstation|dualshock|dualsense|wireless controller|ps[345]/i.test(id)?'ps':/045e|xbox|xinput/i.test(id)?'xbox':'gen';
addEventListener('gamepadconnected',e=>{GPAD.i=e.gamepad.index;GPAD.type=gpType(e.gamepad.id);GPAD.name=GPAD.type==='ps'?'PLAYSTATION':GPAD.type==='xbox'?'XBOX':'CONTROL';
  setInputMode('pad');AU.unlock&&AU.unlock();msg('🎮 CONTROL '+GPAD.name+' CONECTADO','#7CFFB2',16);rumble(0.4,0.4,160);});
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===GPAD.i){GPAD.i=-1;for(const k in GPAD.down)if(GPAD.down[k])keys[k]=false;GPAD.down={};msg('CONTROL DESCONECTADO','#ffb0b0',14);setInputMode(isPhone?'touch':'kb');}});
function rumble(strong,weak,ms){try{const g=GPAD.i>=0&&navigator.getGamepads()[GPAD.i];const va=g&&g.vibrationActuator;if(va&&va.playEffect)va.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,strong),weakMagnitude:Math.min(1,weak)});}catch(e){}}
function gpSet(k,on){if(on&&!GPAD.down[k]){pressed[k]=true;keys[k]=true;}else if(!on&&GPAD.down[k])keys[k]=false;GPAD.down[k]=on;}
// stick y cruceta en los menús: repetición automática al mantener (como un teclado)
function gpNav(k,on,dt){if(!on){GPAD.rep[k]=0;gpSet(k,false);return;}if(!GPAD.down[k]){gpSet(k,true);GPAD.rep[k]=0.38;return;}GPAD.rep[k]-=dt;if(GPAD.rep[k]<=0){pressed[k]=true;GPAD.rep[k]=0.14;}}
function pollGamepad(dt){if(!navigator.getGamepads)return;const all=navigator.getGamepads();let g=GPAD.i>=0?all[GPAD.i]:null;
  if(!g){for(const c of all)if(c&&c.connected){g=c;GPAD.i=c.index;GPAD.type=gpType(c.id);break;}if(!g)return;}
  const B=n=>{const b=g.buttons[n];return!!b&&(b.pressed||b.value>0.3);},ax=g.axes||[],lx=ax[0]||0,ly=ax[1]||0;
  // cualquier uso del control lo vuelve el modo activo (y oculta los botones táctiles)
  if(inputMode!=='pad'){let any=Math.abs(lx)>0.5||Math.abs(ly)>0.5;for(let n=0;n<g.buttons.length&&!any;n++)any=B(n);if(any)setInputMode('pad');}
  const inRace=state==='race'||state==='gate';
  const L=B(14)||lx<-0.38,Rt=B(15)||lx>0.38,U=B(12)||ly<-0.5,D=B(13)||ly>0.5;
  if(inRace){gpSet('pedal',B(7)||U);gpSet('down',B(6)||B(4)||D);gpSet('left',L);gpSet('right',Rt);
    gpSet('pop',B(0)||B(5));gpSet('trick',B(2));gpSet('getup',B(1));gpSet('view',B(3));gpSet('pause',B(9));gpSet('assist',B(8));gpSet('enter',false);}
  else{gpNav('pedal',U,dt);gpNav('down',D,dt);gpNav('left',L,dt);gpNav('right',Rt,dt);
    gpSet('enter',B(0));gpSet('pop',false);gpSet('pause',B(1)||B(9));gpSet('change',B(3));gpSet('getup',false);gpSet('trick',false);gpSet('view',false);gpSet('assist',false);}}
// nombre del botón según lo que estés usando: teclado, Xbox o PlayStation
const BTN={pedal:['W','RT','R2'],down:['S','LT','L2'],pop:['E','A','✕'],line:['A / D','◄ ►','◄ ►'],getup:['R','B','○'],trick:['SHIFT','X','□'],throw:['ESPACIO','A','✕'],view:['V','Y','△'],pause:['ESC','START','OPTIONS']};
const howTo=(kb,touch,pad)=>inputMode==='touch'?touch:inputMode==='pad'?pad:kb;
const padA=()=>GPAD.type==='ps'?'✕':'A',padB=()=>GPAD.type==='ps'?'○':'B';
const btn2=k=>{const b=BTN[k];return inputMode==='pad'?(GPAD.type==='ps'?b[2]:b[1]):inputMode==='touch'?({pedal:'PEDAL',down:'ABAJO',pop:'SALTO',line:'◄ ►',getup:'LEVANTAR',throw:'SALTO',trick:'—',view:'—',pause:'II'})[k]:b[0];};

/* ============================ DATOS: PILOTOS OLÍMPICOS REALES ============================ */
// Fuente de nombres, países y dorsales: Olympedia, BMX racing masculino de París 2024 y de Tokio 2020.
// sk = potencia (1 = la tuya), tech = acierto técnico en saltos, react = tiempo de reacción en la puerta (s).
const NAT={FRA:[0x1f4fbf,0xffffff,'#7fa4ff'],COL:[0xffd21a,0x1a3a9a,'#ffe066'],SUI:[0xd81e2a,0xffffff,'#ff7b7b'],NED:[0xff7a00,0x1a1a8a,'#ffa64d'],USA:[0x1a2a6a,0xd81e2a,'#9fb4ff'],
  AUS:[0x0b7a3a,0xffd21a,'#7fe0a0'],ITA:[0x1a6fd8,0xffffff,'#7fb8ff'],NZL:[0x111111,0xffffff,'#e0e0e0'],ECU:[0xffd21a,0x1a3a9a,'#ffe066'],GBR:[0x1a2a6a,0xd81e2a,'#9fb4ff'],
  CHI:[0xd81e2a,0x1a3a9a,'#ff8f8f'],ARG:[0x74b8f0,0xffffff,'#a8d8ff'],BEL:[0x111111,0xffd21a,'#ffe066'],GER:[0x222222,0xd81e2a,'#ffb0b0'],MAR:[0xc1272d,0x006233,'#ff9f9f'],
  THA:[0x2d2a8a,0xd81e2a,'#b0a8ff'],LAT:[0x7a1a2a,0xffffff,'#e8a0b0'],BRA:[0x0b8a3a,0xffd21a,'#8fe8a0'],NOR:[0xc8102e,0x00205b,'#ff9f9f'],
  AIN:[0x5a5f6a,0xeeeeee,'#c8ccd4'],BOL:[0x1a8a3a,0xd81e2a,'#9fe0a0'],CRC:[0x1a2a8a,0xd81e2a,'#9fb4ff'],CZE:[0x1a3a8a,0xd81e2a,'#a8bfff'],DEN:[0xc8102e,0xffffff,'#ff9f9f'],
  ESP:[0xc8102e,0xffc400,'#ffd166'],EST:[0x0072ce,0x111111,'#8fc8ff'],HUN:[0x2e7d32,0xc62828,'#9fe0a0'],IRL:[0x169b62,0xff883e,'#9fe8c0'],JPN:[0xffffff,0xbc002d,'#ff8fa0'],
  LTU:[0xfdb913,0x006a44,'#ffd966'],MEX:[0x006847,0xce1126,'#8fe0b0'],POR:[0x006600,0xff0000,'#9fe09f'],PUR:[0x0050f0,0xed0000,'#9fb8ff'],RSA:[0x007a4d,0xffb612,'#9fe0b8'],
  SVK:[0x0b4ea2,0xee1c25,'#9fb8ff'],VEN:[0xffcc00,0x00247d,'#ffe066'],CHN:[0xde2910,0xffde00,'#ff9f8f'],CAN:[0xd52b1e,0xffffff,'#ff9f9f']};
const FIELD=[
  // ---- Juegos Olímpicos de París 2024 (dorsal oficial de esos Juegos) ----
  ['Joris Daudet','DAUDET','FRA','1',0.985,0.96,0.11],
  ['Sylvain André','ANDRÉ','FRA','3',0.982,0.95,0.12],
  ['Romain Mahieu','MAHIEU','FRA','100',0.978,0.95,0.12],
  ['Cédric Butti','BUTTI','SUI','149',0.972,0.94,0.13],
  ['Cameron Wood','WOOD','USA','12',0.970,0.93,0.12],
  ['Mateo Carmona','CARMONA','COL','70',0.966,0.93,0.13],
  ['Izaac Kennedy','KENNEDY','AUS','10',0.965,0.88,0.11],
  ['Simon Marquart','MARQUART','SUI','179',0.962,0.90,0.14],
  ['Pietro Bertagnoli','BERTAGNOLI','ITA','257',0.955,0.92,0.14],
  ['Kye Whyte','WHYTE','GBR','87',0.955,0.86,0.12],
  ['Jaymio Brink','BRINK','NED','239',0.953,0.91,0.14],
  ['Alfredo Campo','CAMPO','ECU','5',0.952,0.93,0.14],
  ['Rico Bearman','BEARMAN','NZL','6',0.950,0.90,0.15],
  ['Diego Arboleda','ARBOLEDA','COL','741',0.950,0.90,0.15],
  ['Carlos Ramírez','RAMÍREZ','COL','278',0.945,0.88,0.14],
  ['Kamren Larsen','LARSEN','USA','233',0.945,0.90,0.15],
  ['Mauricio Molina','M. MOLINA','CHI','7',0.940,0.90,0.16],
  ['Dave van der Burg','VAN DER BURG','NED','192',0.935,0.90,0.16],
  ['Gonzalo Molina','G. MOLINA','ARG','236',0.930,0.89,0.16],
  ['Ruben Gommers','GOMMERS','BEL','248',0.928,0.89,0.17],
  ['Philip Schaub','SCHAUB','GER','997',0.915,0.87,0.18],
  ['Kristens Krīgers','KRĪGERS','LAT','996',0.910,0.85,0.18],
  ['Dean Reeves','REEVES','MAR','266',0.895,0.84,0.20],
  ['Komet Sukprasert','SUKPRASERT','THA','260',0.890,0.84,0.20],
  // ---- Juegos Olímpicos de Tokio 2020 (dorsal oficial de esos Juegos) ----
  ['Niek Kimmann','KIMMANN','NED','313',0.975,0.93,0.12],
  ['Connor Fields','FIELDS','USA','11',0.960,0.90,0.12],
  ['Exequiel Torres','TORRES','ARG','143',0.935,0.89,0.16],
  ['Corben Sharrah','SHARRAH','USA','24',0.935,0.88,0.15],
  ['Vincent Pelluard','PELLUARD','COL','120',0.925,0.89,0.17],
  ['Tore Navrestad','NAVRESTAD','NOR','40',0.925,0.88,0.17],
  ['Renato Rezende','REZENDE','BRA','500',0.920,0.88,0.17]
];
const rating=d=>Math.round((d.sk*0.75+d.tech*0.25)*100);
const CRASH={case:'¡CASE! Te quedaste corto en el salto',flat:'¡Aterrizaste en plano!',berm:'Te saliste del peralte',slip:'¡Se te resbaló la llanta! Entraste muy rápido por abajo del peralte',endo:'¡Aterrizaste de punta y saliste por encima del manubrio!',gate:'Te apoyaste en la puerta: caíste rodando por la rampa',whip:'¡Aterrizaste con la bici de lado! Suelta SHIFT antes de caer para enderezarla',gap:'¡Caíste en el césped del hueco! Entraste muy lento al salto grande de la sección pro',contact:'Contacto'};
const crashKind=c=>c==='whip'?'whip':c==='gapgrass'?'gap':c==='gatefall'?'gate':c==='berm_slip'?'slip':c==='endo'?'endo':c.endsWith('case')?'case':c==='emocion_flat'?'flat':c==='emocion_berm'?'berm':'contact';
const THEMES={
  rioDay:{top:0x2f7fd8,hor:0xcfe8ff,bot:0x6b8f4a,sun:[0.5,0.55,-0.3],sunC:0xfff2c8,hemiS:0xdff0ff,hemiG:0x6b5a3a,hemiI:0.85,dirC:0xffffff,dirI:0.95,fog:[140,700],night:false},
  sunset:{top:0x3a2a7a,hor:0xff9a5a,bot:0x3a2a20,sun:[-0.7,0.12,-0.4],sunC:0xffb070,hemiS:0xffc9a0,hemiG:0x553322,hemiI:0.7,dirC:0xffb080,dirI:0.95,fog:[110,600],night:false},
  night:{top:0x02040c,hor:0x16204a,bot:0x0a0f10,sun:[-0.2,0.25,0.6],sunC:0x223355,hemiS:0x8899cc,hemiG:0x222233,hemiI:0.5,dirC:0xeef2ff,dirI:0.85,fog:[120,850],night:true}
};

THEMES.day=CUR.day||THEMES.rioDay;

/* ============================ RENDER 3D ============================ */
const renderer=new THREE.WebGLRenderer({canvas:glc,antialias:true,powerPreference:'high-performance'});
renderer.autoClear=false;renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.82;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
let gopro=store.get('bmx_gopro','1')!=='0';
/* ---- estilo ARCADE: dibujo animado (cel shading), colores vivos, contorno negro y cámara lateral 2.5D ---- */
let arcade=store.get('bmx_style','0')==='1';
// cámara: 0 casco · 1 tercera persona (detrás del piloto) · 2 lateral
let viewMode=arcade?clamp(+store.get('bmx_view','1')||0,0,2):0,sideCam=viewMode>0;
const VIEWN=['CÁMARA DEL CASCO','TERCERA PERSONA','CÁMARA LATERAL'];
function setView(v){viewMode=v;sideCam=v>0;store.set('bmx_view',String(v));scInit=false;}
const toonGrad=(()=>{const d=new Uint8Array([70,70,70,255,170,170,170,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;})();
const toonCache=new Map(),_hsl={h:0,s:0,l:0};
function toonOf(m){let t=toonCache.get(m);if(t)return t;
  const c=m.color?m.color.clone():new THREE.Color(1,1,1);c.getHSL(_hsl);c.setHSL(_hsl.h,Math.min(1,_hsl.s*1.35+0.05),Math.min(0.92,_hsl.l*1.08+0.02));
  t=new THREE.MeshToonMaterial({color:c,map:m.map||null,gradientMap:toonGrad,vertexColors:m.vertexColors,side:m.side,transparent:m.transparent,opacity:m.opacity,
    emissive:m.emissive?m.emissive.clone():new THREE.Color(0),emissiveMap:m.emissiveMap||null,alphaTest:m.alphaTest||0,depthWrite:m.depthWrite,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});
  toonCache.set(m,t);return t;}
const outlineMat=new THREE.MeshBasicMaterial({color:0x111111,side:THREE.BackSide});
outlineMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=vec3(position)+normalize(objectNormal)*0.022;');};
function addOutlines(root){const list=[];root.traverse(o=>{if(o.isMesh&&!o.userData.isOutline&&o.geometry.attributes.normal&&!o.material.transparent)list.push(o);});
  for(const o of list){const ol=new THREE.Mesh(o.geometry,outlineMat);ol.userData.isOutline=true;ol.castShadow=false;ol.visible=arcade;o.add(ol);}}
// estilo LOW-POLY: todo con caras planas (sombreado facetado), colores suaves y cálidos, sin texturas ruidosas
const lpCache=new Map();
function lowpolyOf(m){let t=lpCache.get(m);if(t)return t;t=m.clone();t.flatShading=true;
  if(t.color){t.color.getHSL(_hsl);t.color.setHSL(_hsl.h,Math.min(1,_hsl.s*0.85),Math.min(0.9,_hsl.l*1.04));}
  if('roughness' in t){t.roughness=1;t.metalness=Math.min(t.metalness||0,0.2);}
  if(m===trackMesh?.material||m.map===dirtTex){t.map=rutTex;t.color.setHex(0xffffff);t.onBeforeCompile=()=>{};t.customProgramCacheKey=()=>'lp';}
  if(m.map===grassTex){t.map=null;t.color.setHex(LPB().a);t.onBeforeCompile=()=>{};t.customProgramCacheKey=()=>'lp';}
  t.needsUpdate=true;lpCache.set(m,t);return t;}
function applyStyle(root){root.traverse(o=>{if(o.userData.isOutline){o.visible=false;return;}if(!o.isMesh||!o.material||Array.isArray(o.material)||o.userData.lpKeep)return;
  if(arcade){if((o.material.isMeshStandardMaterial||o.material.isMeshLambertMaterial)&&!o.userData.stdMat){o.userData.stdMat=o.material;o.material=lowpolyOf(o.material);}}
  else if(o.userData.stdMat){o.material=o.userData.stdMat;delete o.userData.stdMat;}});}
function applyStyleAll(){applyStyle(scene);applyStyle(vmScene);if(typeof lpWorld!=='undefined'&&lpWorld)lpWorld.visible=arcade&&!THEMES[themeName].night;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=arcade?0.95:0.82;
  scene.traverse(o=>{if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true;});}
const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:0});
/* ---- calidad gráfica: AUTO ajusta según los FPS reales ---- */
const QN=['BAJA','MEDIA','ALTA'];
let qMode=store.get('bmx_quality','auto'),qLevel=qMode==='auto'?1:clamp(+qMode||1,0,2),rpr=1,fpsAvg=60,fpsT=0,qUpDone=false;
const postScene=new THREE.Scene(),postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const postMat=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:rt.texture},k:{value:0.32},zoom:{value:0.8},aspect:{value:1.7},ca:{value:0.006}},depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform float k,zoom,aspect,ca;varying vec2 vUv;void main(){vec2 p=vUv-0.5;p.x*=aspect;float r2=dot(p,p);vec2 d=p*(1.0+k*r2)*zoom;d.x/=aspect;'+
  'vec3 col=vec3(texture2D(tDiffuse,0.5+d*(1.0+ca)).r,texture2D(tDiffuse,0.5+d).g,texture2D(tDiffuse,0.5+d*(1.0-ca)).b);float vig=smoothstep(1.15,0.35,length(p));col*=mix(0.45,1.0,vig);'+
  'gl_FragColor=vec4(col,1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),postMat));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(74,16/9,0.05,2000);cam.rotation.order='YXZ';
const vmScene=new THREE.Scene(),vmCam=new THREE.PerspectiveCamera(70,16/9,0.02,10);
let LW=960,LH=540,HS=1,dpr=1;
function resize(){dpr=Math.min(window.devicePixelRatio||1,1.5);const w=innerWidth,h=innerHeight;rpr=[0.65,0.9,Math.min(window.devicePixelRatio||1,1.5)][qLevel];renderer.setPixelRatio(rpr);renderer.setSize(w,h,false);
  glc.style.width=w+'px';glc.style.height=h+'px';hud.width=Math.round(w*dpr);hud.height=Math.round(h*dpr);hud.style.width=w+'px';hud.style.height=h+'px';
  cam.aspect=vmCam.aspect=w/h;if(typeof rt!=='undefined'){rt.setSize(Math.round(w*rpr),Math.round(h*rpr));postMat.uniforms.aspect.value=w/h;}cam.updateProjectionMatrix();vmCam.updateProjectionMatrix();HS=Math.min(w/900,h/520);LW=w/HS;LH=h/HS;}
function applyQuality(){const sh=qLevel>0;renderer.shadowMap.enabled=sh;sunL.castShadow=sh;renderer.shadowMap.type=qLevel===2?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
  const ms=qLevel===2?2048:1024;if(sunL.shadow.mapSize.x!==ms){sunL.shadow.mapSize.set(ms,ms);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null;}}
  const smp=qLevel===2?4:0;if(rt.samples!==smp){rt.dispose();rt.samples=smp;}
  scene.traverse(o=>{if(o.material&&o.material.needsUpdate!==undefined&&o.isMesh)o.material.needsUpdate=true;});resize();}
addEventListener('resize',resize);resize();

function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}t.anisotropy=4;return t;}
/* ---- FASE 2 · texturas de terreno: ruido continuo y repetible (sin costuras), detalle fino + variación grande ---- */
function tileNoise(w,h,cells,seed){const g=[];const R=(i,j)=>{const x=Math.sin((i%cells)*127.1+(j%cells)*311.7+seed*74.7)*43758.5453;return x-Math.floor(x);};
  const out=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const fx=x/w*cells,fy=y/h*cells,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,su=u*u*(3-2*u),sv=v*v*(3-2*v);
    out[y*w+x]=(R(i,j)*(1-su)+R(i+1,j)*su)*(1-sv)+(R(i,j+1)*(1-su)+R(i+1,j+1)*su)*sv;}return out;}
function fbm(w,h,oct,base,seed){const o=new Float32Array(w*h);let a=1,t=0;for(let k=0;k<oct;k++){const n=tileNoise(w,h,base<<k,seed+k*13);for(let i=0;i<o.length;i++)o[i]+=n[i]*a;t+=a;a*=0.5;}for(let i=0;i<o.length;i++)o[i]/=t;return o;}
// tierra compactada: grano fino, piedritas, grietas finas y marcas de llanta en el sentido de la carrera (la textura se repite cada 1,1 × 1,2 m)
const dirtTex=canvasTex(512,512,(x,w,h)=>{const n=fbm(w,h,5,4,1),id=x.createImageData(w,h);
  for(let i=0;i<w*h;i++){const g=Math.random()*0.06,v=(0.8+n[i]*0.3+g)*232;id.data[i*4]=Math.min(255,v*1.02);id.data[i*4+1]=Math.min(255,v);id.data[i*4+2]=Math.min(255,v*0.96);id.data[i*4+3]=255;}
  x.putImageData(id,0,0);
  const wrapDraw=f=>{for(const dx of [-w,0,w])for(const dy of [-h,0,h]){x.save();x.translate(dx,dy);f();x.restore();}};
  for(let k=0;k<5;k++){const px=rnd(0,w),lw=rnd(10,22),a=rnd(0.05,0.11);wrapDraw(()=>{x.strokeStyle=`rgba(70,55,40,${a})`;x.lineWidth=lw;x.beginPath();x.moveTo(px,0);x.bezierCurveTo(px+rnd(-14,14),h*0.33,px+rnd(-14,14),h*0.66,px,h);x.stroke();
    x.strokeStyle=`rgba(255,250,240,${a*0.6})`;x.lineWidth=2;x.beginPath();x.moveTo(px+lw/2,0);x.lineTo(px+lw/2,h);x.stroke();});}   // huella de llanta con borde levantado
  for(let k=0;k<7;k++){let px=rnd(0,w),py=rnd(0,h);x.strokeStyle=`rgba(60,45,35,${rnd(0.12,0.22)})`;x.lineWidth=rnd(0.7,1.4);x.beginPath();x.moveTo(px,py);for(let q=0;q<6;q++){px+=rnd(-22,22);py+=rnd(-22,22);x.lineTo(px,py);}x.stroke();}  // grietas de tierra seca
  for(let k=0;k<1400;k++){const r=rnd(0.6,2.6),px=rnd(0,w),py=rnd(0,h),v=rnd(120,250)|0;x.fillStyle=`rgba(${v},${v-8},${v-16},${rnd(0.35,0.8)})`;x.beginPath();x.arc(px,py,r,0,Math.PI*2);x.fill();
    if(r>1.6){x.fillStyle='rgba(40,30,20,0.35)';x.beginPath();x.arc(px+r*0.5,py+r*0.6,r*0.8,0,Math.PI*2);x.fill();}}   // piedritas con sombra
},true);
// variación grande (cada ~15 m): zonas más húmedas/oscuras y más secas/claras para que no se note la repetición
const macroTex=(()=>{const w=256,h=256,n=fbm(w,h,4,3,7),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),id=x.createImageData(w,h);
  for(let i=0;i<w*h;i++){const v=(0.45+n[i]*0.75)*200|0;id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=Math.min(255,v);id.data[i*4+3]=255;}x.putImageData(id,0,0);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
// césped: hojas de distintos tonos, tréboles y manchas
const grassTex=canvasTex(512,512,(x,w,h)=>{const n=fbm(w,h,4,4,3),id=x.createImageData(w,h);
  for(let i=0;i<w*h;i++){const v=(0.72+n[i]*0.3)*255;id.data[i*4]=Math.min(255,v*0.97);id.data[i*4+1]=Math.min(255,v);id.data[i*4+2]=Math.min(255,v*0.9);id.data[i*4+3]=255;}x.putImageData(id,0,0);
  for(let i=0;i<9000;i++){const v=rnd(120,255)|0,px=rnd(0,w),py=rnd(0,h),l=rnd(3,7);x.strokeStyle=`rgba(${v*0.92|0},${v},${v*0.8|0},0.7)`;x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd(-2,2),py-l);x.stroke();}
  for(let i=0;i<60;i++){const v=rnd(150,220)|0;x.fillStyle=`rgba(${v},${v+20},${v},0.5)`;const px=rnd(0,w),py=rnd(0,h);for(let q=0;q<3;q++){x.beginPath();x.arc(px+Math.cos(q*2.1)*2.5,py+Math.sin(q*2.1)*2.5,2.4,0,Math.PI*2);x.fill();}}
},true);
grassTex.repeat.set(160,160);
// material con variación grande: el detalle se multiplica por una mancha de baja frecuencia (rompe el patrón repetido)
function macroMat(mat,scale,amp){mat.onBeforeCompile=sh=>{sh.uniforms.macroMap={value:macroTex};
    sh.fragmentShader='uniform sampler2D macroMap;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n  diffuseColor.rgb*=mix('+(1-amp).toFixed(3)+','+(1+amp*0.6).toFixed(3)+',texture2D(macroMap,vUv*'+scale.toFixed(4)+').r);');};
  mat.customProgramCacheKey=()=>'macro'+scale+'_'+amp;return mat;}
const dirtMat=()=>macroMat(new THREE.MeshLambertMaterial({vertexColors:true,map:dirtTex,side:THREE.DoubleSide}),0.07,0.18);

/* ---- cielo ---- */
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunD:{value:new THREE.Vector3(0,1,0)},sunC:{value:new THREE.Color()},flash:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1500,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top,hor,bot,sunC,sunD;uniform float flash;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.0?mix(hor,top,pow(clamp(h,0.0,1.0),0.55)):mix(hor,bot,pow(clamp(-h,0.0,1.0),0.35));float sd=max(dot(vP,normalize(sunD)),0.0);c+=sunC*(pow(sd,900.0)*2.5+pow(sd,10.0)*0.35);c+=vec3(1.0,0.85,0.9)*flash;gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));
sky.renderOrder=-1;scene.add(sky);
const hemi=new THREE.HemisphereLight(0xffffff,0x444444,0.8);scene.add(hemi);
const sunL=new THREE.DirectionalLight(0xffffff,1);scene.add(sunL);scene.add(sunL.target);
sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);{const c=sunL.shadow.camera;c.left=-38;c.right=38;c.top=38;c.bottom=-38;c.near=1;c.far=260;}sunL.shadow.bias=-0.0004;sunL.shadow.normalBias=0.03;
const sunDirV=new THREE.Vector3(0.5,0.8,0.2).normalize();
// tierra compactada con huellas de llantas (para el estilo low-poly)
const rutTex=canvasTex(256,512,(x,w,h)=>{x.fillStyle='#f2f2f2';x.fillRect(0,0,w,h);
  for(let i=0;i<40;i++){const g=x.createRadialGradient(rnd(0,w),rnd(0,h),0,rnd(0,w),rnd(0,h),rnd(20,70));const v=rnd(200,235)|0;g.addColorStop(0,`rgba(${v},${v},${v},0.5)`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}
  for(const cx of [w*0.18,w*0.42,w*0.66,w*0.88]){for(let k=0;k<3;k++){x.strokeStyle=`rgba(150,150,150,${rnd(0.12,0.25)})`;x.lineWidth=rnd(2,5);x.beginPath();let px=cx+rnd(-6,6);x.moveTo(px,0);
    for(let y=0;y<=h;y+=16){px+=rnd(-1.5,1.5);x.lineTo(px,y);}x.stroke();}}
  for(let i=0;i<260;i++){const v=rnd(170,215)|0;x.fillStyle=`rgba(${v},${v},${v},0.6)`;x.beginPath();x.arc(rnd(0,w),rnd(0,h),rnd(0.8,2.2),0,Math.PI*2);x.fill();}},true);
rutTex.repeat.set(0.25,0.12);
const glowTex=canvasTex(128,128,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,245,1)');g.addColorStop(0.12,'rgba(255,248,225,0.9)');g.addColorStop(0.35,'rgba(255,225,190,0.25)');g.addColorStop(1,'rgba(255,210,170,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
const blobTex=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(0,0,0,0.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
const sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));sunGlow.scale.set(380,380,1);sunGlow.visible=false;sunGlow.renderOrder=-1;
scene.fog=new THREE.Fog(0xcfe8ff,140,700);

/* ---- suelo ---- */
const ground=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),macroMat(new THREE.MeshLambertMaterial({color:0x5e8a35,map:grassTex}),0.3,0.22));
ground.receiveShadow=true;ground.rotation.x=-Math.PI/2;ground.position.set(50,-0.08,-30);scene.add(ground);

/* ---- malla de la pista ---- */
const V3=THREE.Vector3,tmpV=new V3(),tmpV2=new V3();
function surf(s,u,y,out){const p=TR.psi(s);return out.set(TR.x(s)+u*Math.sin(p),y+TR.rise(s,u),TR.z(s)-u*Math.cos(p));}
const trackGroup=new THREE.Group();scene.add(trackGroup);
let trackMesh=null;
(function buildTrack(){
  const step=0.25,rows=Math.ceil(TR.END/step)+1;

  const NCOL=16,nc=NCOL+1+8; // 16 franjas de tierra + borde, talud y transición a césped a cada lado
  const pos=[],col=[],uv=[],ind=[];
  const cDirt=new THREE.Color(CUR.dirt),cAsph=new THREE.Color(0x56575e),cStart=new THREE.Color(0x4a4c55),cCurb=new THREE.Color(0xf2f2f2),cGrass=new THREE.Color(0x4f7a2e),cBank=new THREE.Color(0x8a6a44);
  const c=new THREE.Color();
  for(let i=0;i<rows;i++){
    const s=Math.min(TR.END,i*step),h=TR.h(s),bk=TR.bank(s),dir=TR.dir(s),bf=clamp(bk/BMAX*3,0,1);
    const p=TR.psi(s),nx=Math.sin(p),nz=-Math.cos(p),cx=TR.x(s),cz=TR.z(s);
    const row=[];
    const hw=TR.hw(s),cols=[];for(let k=0;k<=NCOL;k++)cols.push(-hw+k*2*hw/NCOL);
    const eL=h+TR.rise(s,hw),eR=h+TR.rise(s,-hw);
    const shL=hw+0.35+Math.max(1.8,eL*1.3),shR=hw+0.35+Math.max(1.8,eR*1.3);
    // línea de carrera: al centro en las rectas, por dentro en las curvas (donde pasan todos y la tierra se compacta)
    const kk=TR.k(s),inb=clamp(Math.abs(kk)*RB,0,1),uLine=Math.sign(kk)*hw*0.42*inb;
    const us=[-shR-1.4,-shR,-(hw+0.35+(shR-hw-0.35)*0.45),-hw-0.35,...cols,hw+0.35,hw+0.35+(shL-hw-0.35)*0.45,shL,shL+1.4];
    const L=us.length;
    for(let k=0;k<L;k++){
      const u=us[k],side=u>0?1:-1,eH=u>0?eL:eR,edgeK=k<=3?k:L-1-k;let y;
      if(edgeK===0)y=-0.07;                                    // césped de afuera
      else if(edgeK===1)y=-0.05;                               // pie del talud
      else if(edgeK===2)y=Math.max(-0.02,eH*0.5+0.02);          // mitad del talud
      else if(edgeK===3)y=eH+0.1;                               // borde (labio) de la pista
      else y=h+TR.rise(s,u);
      pos.push(cx+u*nx,y,cz+u*nz);
      const base=c.copy(s<24?cStart:cDirt).lerp(cAsph,bf);const nz2=0.95+Math.random()*0.08;
      if(edgeK===0){c.copy(cGrass).multiplyScalar(0.92+Math.random()*0.14);}
      else if(edgeK===1){c.copy(cGrass).lerp(cDirt,0.35+Math.random()*0.3).multiplyScalar(0.95);}            // transición tierra-césped irregular
      else if(edgeK===2){c.copy(eH>1.2?cBank:cDirt).lerp(cGrass,0.25+Math.random()*0.35);}
      else if(edgeK===3){base.multiplyScalar(1.1*nz2);c.lerp(cCurb,0.18);}                                  // tierra suelta y clara en el borde
      else if(TR.inGap(s)&&Math.abs(u)<hw-0.2){c.copy(cGrass).offsetHSL(0,0.05,0.03);c.multiplyScalar(0.92+Math.random()*0.12);}
      else{const wear=Math.exp(-Math.pow((u-uLine)/(hw*0.55),2)),edge=clamp((Math.abs(u)-hw*0.7)/(hw*0.3),0,1);
        base.multiplyScalar(nz2*(1-0.12*wear*(1-bf*0.6)+0.07*edge));                                   // compactada y oscura en la línea, suelta en los bordes
        if(bf<0.5)c.offsetHSL(0,0.03*wear,0);}
      col.push(c.r,c.g,c.b);uv.push(u/1.1,s/1.2);
    }
  }
  for(let i=0;i<rows-1;i++){if(TR.hole&&TR.hole((i+0.5)*step))continue;   // salto PRO de Rock Hill: sin piso (abajo pasa la curva 2 amateur)
    for(let k=0;k<nc-1;k++){const a=i*nc+k,b=a+1,d=a+nc,e=d+1;ind.push(a,d,b,b,d,e);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(ind);g.computeVertexNormals();
  {const tm=new THREE.Mesh(g,dirtMat());tm.receiveShadow=true;trackGroup.add(tm);trackMesh=tm;}
  // líneas de carril en la rampa de salida
  const lp=[],li=[];let n=0;
  for(let k=1;k<8;k++){const u=-HALF+k*W/8;for(let s=0.2;s<23.5;s+=0.5){const s2=s+0.5;for(const [ss,uu] of [[s,u-0.04],[s,u+0.04],[s2,u-0.04],[s2,u+0.04]]){surf(ss,uu,TR.h(ss)+0.025,tmpV);lp.push(tmpV.x,tmpV.y,tmpV.z);}li.push(n,n+2,n+1,n+1,n+2,n+3);n+=4;}}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setIndex(li);
  trackGroup.add(new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide})));
  // línea de meta (cuadros)
  const chk=canvasTex(128,16,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#111':'#fff';x.fillRect(i*8,j*8,8,8);}});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,1.2),new THREE.MeshBasicMaterial({map:chk}));
  surf(FIN,0,TR.h(FIN)+0.03,tmpV);fl.position.copy(tmpV);fl.rotation.order='YXZ';fl.rotation.set(-Math.PI/2,-TR.psi(FIN)-Math.PI/2,0,'YXZ');
  fl.rotation.set(-Math.PI/2,0,0);const fg=new THREE.Group();fg.position.copy(tmpV);fg.rotation.y=-TR.psi(FIN);fl.position.set(0,0,0);fl.rotation.set(-Math.PI/2,0,Math.PI/2);fg.add(fl);trackGroup.add(fg);
})();

/* ---- textos y carteles ---- */
function textTex(txt,bg,fg,w,h,font){return canvasTex(w||512,h||128,(x,W2,H2)=>{x.fillStyle=bg;x.fillRect(0,0,W2,H2);x.fillStyle=fg;x.font=font||`900 ${H2*0.52}px Arial Black, Arial, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,W2/2,H2/2+2);});}
function placeAlong(obj,s,u,yOff,faceIn){surf(s,u,TR.h(s)+yOff,tmpV);obj.position.copy(tmpV);surf(s,0,0,tmpV2);tmpV2.y=obj.position.y;obj.lookAt(tmpV2);}
const bannerSets={
  day:CUR.banners,
  sunset:[['SEMIFINAL','#5a2a7a','#ffd27a'],...CUR.banners],
  night:[['FINAL','#14143a','#ffd21a'],...CUR.banners]};
const bannerSetsOld={
  day:[['DEODORO · RIO','#0b8a3a','#ffd21a'],['BMX RACING','#1550c8','#fff'],['RIDER #20','#ff4fb3','#fff'],['CAMINO AL ORO','#ffd21a','#0b5a2a'],['RIO DE JANEIRO','#0b8a3a','#fff']],
  night:[['FINAL DEL MUNDO','#14143a','#ffd21a'],['RIDER #20','#ff4fb3','#fff'],['BMX RACING','#1550c8','#fff'],['DEODORO','#0b8a3a','#fff']],
  sunset:[['RIDER #20 · MI MARCA','#ff4fb3','#fff'],['HECHO A PULSO','#5a2a7a','#ffd27a'],['MI NOMBRE, MI CAMINO','#2c1440','#ff9fd0'],['RIDER #20','#9b4dff','#fff']],
  golden:[['LIBRE ANTES DE LOS 35','#b07a20','#fff'],['DISCIPLINA DIARIA','#7a4f10','#ffe07a'],['RIDER #20','#ff4fb3','#fff'],['SUMA, NO TE DETENGAS','#d99a3a','#2a1a00']],
  storm:[['¿Y SI FALLO?','#1a0008','#ff3b5c'],['NO VAS A PODER','#2a0010','#ff8fa0'],['¿Y SI ELIGES MAL?','#1a0008','#ffb3c0'],['GEI SI NO LO LOGRO','#ff4fb3','#fff']]
};
const banners=[];
// ---- según la guía UCI: doble rampa (8 m y 5 m, con 5-10° entre ellas y los pies alineados) y recta 2 dividida (lado pro / lado challenge) ----
function ribbon(rows,nc,colFn){ // rows: [{s,u0,u1,y}] → malla de tierra
  const pos=[],col=[],uv=[],ind=[],c=new THREE.Color();
  rows.forEach((r,i)=>{const p=TR.psi(r.s),nx=Math.sin(p),nz=-Math.cos(p);for(let k=0;k<nc;k++){const t=k/(nc-1),u=r.u0+(r.u1-r.u0)*t,edge=k===0||k===nc-1;
    pos.push(TR.x(r.s)+u*nx,r.y+(edge?0.1:0)+0.02,TR.z(r.s)+u*nz);colFn(c,r,edge);col.push(c.r,c.g,c.b);uv.push(u/1.1,r.s/1.2);}});
  for(let i=0;i<rows.length-1;i++)for(let k=0;k<nc-1;k++){const a=i*nc+k,b=a+1,d=a+nc,e=d+1;ind.push(a,d,b,b,d,e);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();
  const m=new THREE.Mesh(g,dirtMat());m.receiveShadow=true;trackGroup.add(m);return m;}
(function buildChallenge(){if(CUR.mode==='redbull'||CUR.sec)return;
  const cd=new THREE.Color(CUR.dirt).offsetHSL(0,-0.03,0.04),cs=new THREE.Color(0x4a4c55);
  const colF=(c,r,edge)=>{if(edge)c.setHex(0xeeeeee);else{c.copy(r.s<r.hb?cs:cd);c.multiplyScalar(0.92+Math.random()*0.12);}};
  // rampa de 5 m al lado de la de 8 m: arranca más afuera y se une a la recta 1 al pie de la rampa
  const side=TR.dir(TR.B[1]+2)||1,hb=19,rows=[];
  for(let sv=0;sv<=30;sv+=0.5){const y=sv<5?5:sv<hb?5*Math.pow(1-(sv-5)/(hb-5),1.6):0;const off=10.6-(10.6-TR.hw(sv)-0.1)*sstep(sv/30);
    rows.push({s:sv,u0:side*(off-2),u1:side*(off+3),y:Math.max(y,TR.h(sv)*0),hb});}
  ribbon(rows,7,colF);
  const wall=new THREE.Mesh(new THREE.BoxGeometry(5.2,5,5.4),new THREE.MeshLambertMaterial({color:0x5a5f68}));surf(2.4,side*11.1,2.5,wall.position);wall.rotation.y=-TR.psi(2.4)-Math.PI/2;trackGroup.add(wall);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(5,0.8),new THREE.MeshBasicMaterial({map:textTex('CHALLENGE · 5 M','#1f2a44','#ffd21a',512,80),side:THREE.DoubleSide}));
  surf(0.6,side*11.1,6.6,sg.position);sg.rotation.y=-TR.psi(0.6);trackGroup.add(sg);
  const sp=new THREE.Mesh(new THREE.PlaneGeometry(6,0.8),new THREE.MeshBasicMaterial({map:textTex('PRO · 8 M','#0b2a1a','#7CFFB2',512,80),side:THREE.DoubleSide}));
  surf(0.6,-side*1.5,TR.h(0)+5.3,sp.position);sp.rotation.y=-TR.psi(0.6);trackGroup.add(sp);
  // recta 2 dividida: lado challenge (rollers que se pueden pasar sin saltar) separado 1 m del lado pro
  const a=TR.B[2]+6,b=TR.B[3]-8,sd=-side,rows2=[];
  for(let sv=a;sv<=b;sv+=0.5){const t=(sv-a)/(b-a),join=Math.min(sstep(t/0.18),sstep((1-t)/0.18));let y=0;if(t>0.2&&t<0.85){const q=((sv-a)%6)/6;y=0.55*0.5*(1-Math.cos(2*Math.PI*q));}
    const inner=TR.hw(sv)+0.1+1.0*join;rows2.push({s:sv,u0:sd*inner,u1:sd*(inner+3.4*join+0.01),y:TR.h(sv)*(1-join)+y*join,hb:-1});}
  ribbon(rows2,5,colF);
  const s2=new THREE.Mesh(new THREE.PlaneGeometry(4,0.7),new THREE.MeshBasicMaterial({map:textTex('CHALLENGE','#1f2a44','#ffd21a',512,80),side:THREE.DoubleSide}));
  surf(a+14,sd*(TR.hw(a+14)+2.8),1.8,s2.position);s2.rotation.y=-TR.psi(a+14);trackGroup.add(s2);})();
// pistas por tramos (Rock Hill): la otra línea (PRO o AMATEUR) con su forma medida, su peralte, su rampa y su partidor; se dibujan sus tramos propios
const nearAlt=(x,z,d)=>{if(!TRALT)return false;for(const [a,b] of TRALT.own)for(let sv=a;sv<=b;sv+=1.5){const dx=TRALT.x(sv)-x,dz=TRALT.z(sv)-z;if(dx*dx+dz*dz<(d+TRALT.hw(sv))**2)return true;}return false;};
(function buildSecAlt(){if(!TRALT)return;const T=TRALT,step=0.25;
  const cD=new THREE.Color(CUR.dirt),cA=new THREE.Color(0x56575e),cS=new THREE.Color(0x4a4c55),cG=new THREE.Color(0x4f7a2e),cC=new THREE.Color(0xf2f2f2),c=new THREE.Color();
  for(const [a,b] of T.own){const pos=[],col=[],uv=[],ind=[];let rows=0,nc=0;
    for(let sv=a;;sv=Math.min(b,sv+step)){const h=T.h(sv),hw=T.hw(sv),p=T.psi(sv),nx=Math.sin(p),nz=-Math.cos(p),cx=T.x(sv),cz=T.z(sv),bf=clamp(T.bank(sv)/BMAX*3,0,1);
      const eL=h+T.rise(sv,hw),eR=h+T.rise(sv,-hw),shL=hw+0.35+Math.max(1.2,eL*1.3),shR=hw+0.35+Math.max(1.2,eR*1.3);
      const us=[-shR,-hw-0.35];for(let k=0;k<=8;k++)us.push(-hw+k*hw/4);us.push(hw+0.35,shL);nc=us.length;
      us.forEach((u,k)=>{const e=k===0||k===nc-1,lip=k===1||k===nc-2,y=e?-0.05:lip?(u>0?eL:eR)+0.1:h+T.rise(sv,u);pos.push(cx+u*nx,y,cz+u*nz);
        if(e)c.copy(cG).lerp(cD,0.3);else if(lip)c.copy(cD).lerp(cC,0.25);else{c.copy(sv<T.sb?cS:cD).lerp(cA,bf);c.multiplyScalar(0.93+Math.random()*0.1);}col.push(c.r,c.g,c.b);uv.push(u/1.1,sv/1.2);});
      rows++;if(sv>=b)break;}
    for(let i=0;i<rows-1;i++)for(let k=0;k<nc-1;k++){const q=i*nc+k;ind.push(q,q+nc,q+1,q+1,q+nc,q+nc+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ind);g.computeVertexNormals();const m=new THREE.Mesh(g,dirtMat());m.receiveShadow=true;trackGroup.add(m);}
  // partidor de la otra línea: reja, techo y cartel
  const at=(sv,u,y,o)=>{const p=T.psi(sv);return o.set(T.x(sv)+u*Math.sin(p),y,T.z(sv)-u*Math.cos(p));},SH=T.h(0),hw=T.hw(5),yaw=-T.psi(2);
  const bar=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.5,hw*2),new THREE.MeshLambertMaterial({color:0xd8d8d8}));at(5.05,0,SH+0.25,bar.position);bar.rotation.y=yaw;trackGroup.add(bar);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(6,0.15,hw*2+1),new THREE.MeshLambertMaterial({color:0x1f3a8a}));at(2.4,0,SH+3.8,roof.position);roof.rotation.y=yaw;trackGroup.add(roof);
  for(const [sx,sd] of [[0,-1],[0,1],[5,-1],[5,1]]){const po=new THREE.Mesh(new THREE.BoxGeometry(0.18,3.8,0.18),new THREE.MeshLambertMaterial({color:0x333333}));at(sx,sd*(hw+0.2),SH+1.9,po.position);trackGroup.add(po);}
  const base=new THREE.Mesh(new THREE.BoxGeometry(5.4,SH,hw*2+0.4),new THREE.MeshLambertMaterial({color:0x5a5f68}));at(2.6,0,SH/2-0.02,base.position);base.rotation.y=yaw;trackGroup.add(base);
  const lbl=(txt,sv,u,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(5,0.8),new THREE.MeshBasicMaterial({map:textTex(txt,'#1f2a44','#ffd21a',512,80),side:THREE.DoubleSide}));at(sv,u,y,m.position);m.rotation.y=-T.psi(sv);trackGroup.add(m);};
  lbl(T.lane==='am'?'AMATEUR · 5 M':'PRO · 8 M',0.6,0,SH+4.6);
  const sp=new THREE.Mesh(new THREE.PlaneGeometry(5,0.8),new THREE.MeshBasicMaterial({map:textTex(TR.lane==='am'?'AMATEUR · 5 M':'PRO · 8 M','#0b2a1a','#7CFFB2',512,80),side:THREE.DoubleSide}));
  surf(0.6,0,TR.h(0)+4.6,sp.position);sp.rotation.y=-TR.psi(0.6);trackGroup.add(sp);})();
const backMat=new THREE.MeshLambertMaterial({color:0x2a2a30});
(function(){const g=new THREE.PlaneGeometry(3.4,0.9);
  for(let si=0;si<TR.segs.length;si+=2){const a=TR.B[si]+(si===0?26:6),b=TR.B[si+1]-6;let k=0;
    for(let s=a;s<b;s+=13,k++)for(const side of [-1,1]){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.FrontSide}));const bk=new THREE.Mesh(g,backMat);bk.rotation.y=Math.PI;m.add(bk);placeAlong(m,s,side*(HALF+0.9),0.6,true);if(nearAlt(m.position.x,m.position.z,1.2))continue;m.userData.k=k+(side>0?2:0);banners.push(m);trackGroup.add(m);}}})();
const bannerTexCache={};
function setBanners(tod){const set=bannerSets[tod];banners.forEach((m,i)=>{const d=set[(m.userData.k+i)%set.length];const key=d.join('|');if(!bannerTexCache[key])bannerTexCache[key]=textTex(d[0],d[1],d[2]);m.material.map=bannerTexCache[key];m.material.needsUpdate=true;});}

/* ---- casa de salida, puerta, meta ---- */
const gateBar=new THREE.Group();
(function(){
  const stripe=canvasTex(256,32,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#111':'#ffd21a';x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16+16,0);x.lineTo(i*16,h);x.lineTo(i*16-16,h);x.fill();}});
  const bar=new THREE.Mesh(new THREE.BoxGeometry(W,0.55,0.06),new THREE.MeshLambertMaterial({map:stripe}));bar.position.y=0.275;gateBar.add(bar);
  const sGate=5.0;surf(sGate,0,TR.h(sGate),tmpV);const holder=new THREE.Group();holder.position.copy(tmpV);holder.rotation.y=-TR.psi(sGate)-Math.PI/2;holder.add(gateBar);trackGroup.add(holder);
  const SH=CUR.start[0][1];const roofG=new THREE.Group();const post=new THREE.CylinderGeometry(0.12,0.12,3.6,8),pm=new THREE.MeshLambertMaterial({color:0xdddddd});
  for(const [ds,u] of [[0.3,HALF+0.6],[0.3,-HALF-0.6],[5,HALF+0.6],[5,-HALF-0.6]]){const p=new THREE.Mesh(post,pm);surf(ds,u,SH+1.8,p.position);roofG.add(p);}
  const roof=new THREE.Mesh(new THREE.BoxGeometry(6,0.3,W+2),new THREE.MeshLambertMaterial({color:0x0b8a3a}));surf(2.6,0,SH+3.7,roof.position);roof.rotation.y=-TR.psi(2)-Math.PI/2+Math.PI/2;roofG.add(roof);
  const st=new THREE.Mesh(new THREE.PlaneGeometry(W+2,1.1),new THREE.MeshBasicMaterial({map:textTex('START · RIDERS READY','#0b8a3a','#ffd21a',1024,128),side:THREE.DoubleSide}));
  surf(5.2,0,SH+4.6,st.position);st.rotation.y=-TR.psi(5)-Math.PI/2;roofG.add(st);trackGroup.add(roofG);
  // arco de meta
  const arc=new THREE.Group();for(const u of [TR.hw(FIN)+0.8,-TR.hw(FIN)-0.8]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,4.6,8),pm);p.position.set(u,2.3,0);arc.add(p);}
  const fb=new THREE.Mesh(new THREE.PlaneGeometry(2*TR.hw(FIN)+1.8,1.2),new THREE.MeshBasicMaterial({map:textTex('META','#111','#fff',512,96),side:THREE.DoubleSide}));fb.position.set(0,4.5,0);arc.add(fb);
  surf(FIN,0,TR.h(FIN),arc.position);arc.rotation.y=-TR.psi(FIN)-Math.PI/2;trackGroup.add(arc);
})();
let gateDrop=0,gateW=0,gateHit=0,gateFile=false,gateSrc=null,gateVoice=false;
// voz real del partidor ("OK riders, random start" · 1,8 s · "Riders ready, watch the gate"), sin los tonos: los tonos de 632 Hz
// se generan aparte después de la espera al azar de 0,1 a 2,7 s. El mp3 está en assets/audio/partidor_voz.mp3 y build.py lo mete aquí.
const GATE_VOICE_B64='/*GATEVOICE*/';
const GVOICE={buf:null,raw:null,riders:3.65,end:5.62};   // segundos dentro del audio: empieza "Riders ready" y termina la voz
try{if(GATE_VOICE_B64.length>100){const bin=atob(GATE_VOICE_B64),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);GVOICE.raw=a.buffer;}}catch(e){}
function gvDecode(){if(!GVOICE.raw||GVOICE.buf||!AU.ready)return;const r=GVOICE.raw;GVOICE.raw=null;AU.decode(r).then(b=>{GVOICE.buf=b;}).catch(()=>{});}
// sonido real del partidor: el jugador puede cargar su propia grabación (se guarda en el navegador)
const GATEAUD={buf:null,drop:null,name:store.get('bmx_gate_name',''),use:store.get('bmx_gate_use','0')==='1',raw:null,err:''};
function gateDetect(buf){ // busca el inicio del tono largo (≈632 Hz, ≥0,8 s): ahí cae la parrilla
  const d=buf.getChannelData(0),sr=buf.sampleRate,N=Math.round(sr*0.02),nf=Math.floor(d.length/N),ton=new Uint8Array(nf);
  for(let f=0;f<nf;f++){let E=0;for(let i=0;i<N;i++){const x=d[f*N+i];E+=x*x;}if(E/N<2e-5)continue;let best=0;
    for(let fr=540;fr<=760;fr+=10){const w=2*Math.PI*fr/sr,c=2*Math.cos(w);let s1=0,s2=0;for(let i=0;i<N;i++){const s0=d[f*N+i]+c*s1-s2;s2=s1;s1=s0;}const pw=s1*s1+s2*s2-c*s1*s2;if(pw>best)best=pw;}
    if(best/(N*E/2)>0.35)ton[f]=1;}
  for(let f=0;f<nf;f++){if(!ton[f])continue;let g=f,miss=0;while(g<nf&&miss<=2){if(ton[g])miss=0;else miss++;g++;}if((g-f-miss)*0.02>=0.8)return f*0.02;f=g;}
  return null;}
function gateDecode(){if(!GATEAUD.raw||GATEAUD.buf||!AU.ready)return;const raw=GATEAUD.raw;GATEAUD.raw=null;
  AU.decode(raw).then(b=>{GATEAUD.buf=b;GATEAUD.drop=gateDetect(b);GATEAUD.err=GATEAUD.drop==null?'No encontré el tono largo en tu archivo: uso el sonido recreado.':'';
    if(GATEAUD.drop==null)GATEAUD.use=false;}).catch(()=>{GATEAUD.err='No pude leer ese audio.';GATEAUD.use=false;});}
const IDB=(()=>{let db=null;const open=()=>new Promise((ok,ko)=>{if(db)return ok(db);try{const r=indexedDB.open('bmx_racing',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>{db=r.result;ok(db);};r.onerror=()=>ko(r.error);}catch(e){ko(e);}});
  return{get:k=>open().then(d=>new Promise((ok,ko)=>{const q=d.transaction('a').objectStore('a').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error);})),
    set:(k,v)=>open().then(d=>new Promise((ok,ko)=>{const t=d.transaction('a','readwrite');t.objectStore('a').put(v,k);t.oncomplete=ok;t.onerror=()=>ko(t.error);}))};})();
IDB.get('gate').then(v=>{if(v&&v.byteLength){GATEAUD.raw=v;}}).catch(()=>{});
const gateInput=document.createElement('input');gateInput.type='file';gateInput.accept='audio/*';gateInput.style.display='none';document.body.appendChild(gateInput);
gateInput.addEventListener('change',()=>{const f=gateInput.files&&gateInput.files[0];if(!f)return;f.arrayBuffer().then(ab=>{GATEAUD.buf=null;GATEAUD.drop=null;GATEAUD.raw=ab;GATEAUD.name=f.name;GATEAUD.use=true;GATEAUD.err='';
  store.set('bmx_gate_name',f.name);store.set('bmx_gate_use','1');IDB.set('gate',ab.slice(0)).catch(()=>{});AU.unlock();gateDecode();});gateInput.value='';});

/* ---- estacas de borde (referencia de velocidad) ---- */
(function(){const st=[];for(let s=6;s<TR.END;s+=2.5)for(const side of [-1,1])st.push([s,side*(TR.hw(s)+0.22)]);
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(0.07,0.55,0.07),new THREE.MeshLambertMaterial({color:0xffffff}),st.length);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new V3(1,1,1);
  st.forEach((p,i)=>{surf(p[0],p[1],TR.h(p[0])+0.38,tmpV);m4.compose(tmpV,q,sc);im.setMatrixAt(i,m4);im.setColorAt(i,new THREE.Color(i%4<2?0xffffff:0x1550c8));});trackGroup.add(im);})();
/* ---- protecciones en peraltes ---- */
(function(){const pads=[];for(let si=1;si<TR.segs.length;si+=2){const a=TR.B[si],b=TR.B[si+1],dir=TR.segs[si][1];for(let s=a+1;s<b-1;s+=1.4){if(TRALT){surf(s,-dir*(TR.hw(s)+0.45),0,tmpV);if(nearAlt(tmpV.x,tmpV.z,0.6))continue;}pads.push([s,-dir*(TR.hw(s)+0.45)]);}}
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1.25,0.9,0.35),new THREE.MeshLambertMaterial({color:0xffffff}),pads.length);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new V3(1,1,1);
  pads.forEach((p,i)=>{const s=p[0],u=p[1];surf(s,u,TR.h(s)+0.55,tmpV);e.set(0,-TR.psi(s),0);q.setFromEuler(e);m4.compose(tmpV,q,sc);im.setMatrixAt(i,m4);im.setColorAt(i,new THREE.Color(i%2?0x1550c8:0xffd21a));});
  trackGroup.add(im);})();

/* ---- graderío (7.500 espectadores), árboles, montañas, reflectores ---- */
const crowdTex=canvasTex(512,256,(x,w,h)=>{x.fillStyle='#333';x.fillRect(0,0,w,h);const cs=['#ffd21a','#0b8a3a','#1550c8','#fff','#ff4fb3','#e33','#f80','#9b4dff'];for(let r=0;r<h;r+=8)for(let c=0;c<w;c+=6){x.fillStyle=cs[Math.random()*cs.length|0];x.fillRect(c+1,r+1,4,5);x.fillStyle='#c98a5e';x.fillRect(c+2,r,2,2);}},true);
const crowdPts=[],crowdSeats=[];
function stand(s0,s1,side,off){const n=6;for(let k=0;k<n;k++){const sm=(s0+s1)/2,len=s1-s0;const b=new THREE.Mesh(new THREE.BoxGeometry(len,1.2,2.2),new THREE.MeshLambertMaterial({map:crowdTex,color:0xffffff}));
  const p=TR.psi(sm);surf(sm,side*(HALF+off+k*2.2),0.6+k*1.2,b.position);b.position.y=0.6+k*1.2;b.rotation.y=-p;b.material.map.repeat.set(len/12,1);trackGroup.add(b);for(let q=0;q<len;q+=6){surf(s0+q,side*(HALF+off+k*2.2),0,tmpV2);crowdPts.push([tmpV2.x,1.2+k*1.2,tmpV2.z]);}
    for(let q=0.4;q<len-0.3;q+=0.62){if(Math.random()<0.2)continue;surf(s0+q,side*(HALF+off+k*2.2)+rnd(-0.25,0.25),0,tmpV2);const tx=TR.x(s0+q),tz=TR.z(s0+q);crowdSeats.push([tmpV2.x,1.2+k*1.2,tmpV2.z,Math.atan2(tx-tmpV2.x,tz-tmpV2.z)]);}}
  const roof=new THREE.Mesh(new THREE.BoxGeometry(s1-s0,0.3,n*2.2+2),new THREE.MeshLambertMaterial({color:0xeeeeee}));const sm=(s0+s1)/2;surf(sm,side*(HALF+off+n*1.1),9.5,roof.position);roof.position.y=9.5;roof.rotation.y=-TR.psi(sm);trackGroup.add(roof);}
stand(TR.B[6]+8,Math.min(TR.END-4,TR.B[6]+66),-1,9);stand(30,Math.min(TR.B[1]-10,95),-1,TRALT?17:9);

const cpts=[];for(let s=0;s<TR.END;s+=3)cpts.push([TR.x(s),TR.z(s)]);if(TRALT)for(let s=0;s<TRALT.END;s+=3)cpts.push([TRALT.x(s),TRALT.z(s)]);
const farFromTrack=(x,z,d)=>{for(const p of cpts)if((p[0]-x)**2+(p[1]-z)**2<d*d)return false;return true;};
const bbox=(()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of cpts){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);}return{x0:a,x1:b,z0:c,z1:d,cx:(a+b)/2,cz:(c+d)/2};})();
(function(){
  const trunks=[],leaves=[];let tries=0;
  const SC=CUR.scen;
  while(trunks.length<70&&tries<3000){tries++;const x=rnd(bbox.x0-90,bbox.x1+90),z=rnd(bbox.z0-90,bbox.z1+90);if(!farFromTrack(x,z,22))continue;trunks.push([x,z,rnd(7,12)]);}
  const tm=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18,0.32,1,6),new THREE.MeshLambertMaterial({color:0x7a5a3a}),trunks.length);
  const lm=new THREE.InstancedMesh(new THREE.BoxGeometry(0.6,0.06,4),new THREE.MeshLambertMaterial({color:0x2f7a2a}),trunks.length*7);
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new V3();let li=0;
  trunks.forEach((t,i)=>{sc.set(1,t[2],1);m4.compose(tmpV.set(t[0],t[2]/2,t[1]),q.identity(),sc);tm.setMatrixAt(i,m4);
    for(let k=0;k<7;k++){const a=k/7*Math.PI*2+rnd(0,0.4);e.set(0.55,a,0,'YXZ');q.setFromEuler(e);const off=new V3(0,0,1.8).applyQuaternion(q);m4.compose(tmpV.set(t[0]+off.x,t[2]+off.y-0.2,t[1]+off.z),q,sc.set(1,1,1));lm.setMatrixAt(li++,m4);}});
  tm.castShadow=false;lm.castShadow=false;
  if(SC.trees==='palm')scene.add(tm,lm);
  else{const cm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),new THREE.MeshLambertMaterial({color:0x3f6b30,flatShading:true}),trunks.length);
    trunks.forEach((t,i)=>{m4.compose(tmpV.set(t[0],t[2]*0.75,t[1]),q.identity(),sc.set(2.6,t[2]*0.4,2.6));cm.setMatrixAt(i,m4);});tm.scale.set(1,1,1);scene.add(tm,cm);}
  if(SC.city){const blds=[];for(let i=0;i<70;i++){const a=rnd(0,Math.PI*2),d=rnd(260,560);const x=bbox.cx+Math.cos(a)*d,z=bbox.cz+Math.sin(a)*d;if(SC.sea&&x>bbox.cx+80)continue;blds.push([x,z,rnd(14,22),rnd(25,110)]);}
    const winT=canvasTex(64,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let yy=6;yy<h;yy+=10)for(let xx=6;xx<w;xx+=10){x.fillStyle=Math.random()<0.5?'#c8ccd4':'#9aa2b0';x.fillRect(xx,yy,6,6);}},true);
    const bm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:SC.city,map:winT}),blds.length);
    blds.forEach((b,i)=>{m4.compose(tmpV.set(b[0],b[3]/2,b[1]),q.identity(),sc.set(b[2],b[3],b[2]));bm.setMatrixAt(i,m4);});scene.add(bm);}
  if(SC.sea){const sea=new THREE.Mesh(new THREE.PlaneGeometry(1400,3000),new THREE.MeshLambertMaterial({color:0x1d5f8f}));sea.rotation.x=-Math.PI/2;sea.position.set(bbox.cx+800,-0.04,bbox.cz);scene.add(sea);}
  if(SC.roof){const rf=new THREE.Mesh(new THREE.BoxGeometry(bbox.x1-bbox.x0+40,0.6,bbox.z1-bbox.z0+40),new THREE.MeshLambertMaterial({color:0x2a2c33}));rf.position.set(bbox.cx,22,bbox.cz);scene.add(rf);
    for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,22,8),new THREE.MeshLambertMaterial({color:0x777777}));c.position.set(bbox.cx+dx*(bbox.x1-bbox.x0+30)/2,11,bbox.cz+dz*(bbox.z1-bbox.z0+30)/2);scene.add(c);}}
  const Lm=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.7:r,metalness:m||0});
  const at=(dx,dz)=>new V3(bbox.cx+dx,0,bbox.cz+dz);
  if(SC.orbit){const pts=[];for(let i=0;i<=60;i++){const t=i/60,a=t*Math.PI*6;pts.push(new V3(Math.cos(a)*(9-t*4),t*100,Math.sin(a)*(9-t*4)));}
    const o=new THREE.Group();o.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),300,1.4,8),Lm(0xc8102e,0.5,0.3)));
    const pts2=pts.map(p=>new V3(-p.x,p.y,-p.z));o.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2),300,1.1,8),Lm(0xc8102e,0.5,0.3)));
    const col=new THREE.Mesh(new THREE.CylinderGeometry(2.5,3.5,85,10),Lm(0x8a8f99));col.position.y=42;o.add(col);const top=new THREE.Mesh(new THREE.CylinderGeometry(12,9,8,16),Lm(0x8a8f99));top.position.y=88;o.add(top);
    o.position.copy(at(-260,-200));scene.add(o);}
  if(SC.stadium){const st=new THREE.Mesh(new THREE.CylinderGeometry(110,95,32,40,1,true),Lm(0xf0f0f0,0.6));st.material.side=THREE.DoubleSide;st.position.copy(at(-420,60));st.position.y=16;scene.add(st);
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2,pl=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,58,6),Lm(0xdddddd));pl.position.set(st.position.x+Math.cos(a)*112,29,st.position.z+Math.sin(a)*112);pl.rotation.z=Math.cos(a)*0.25;pl.rotation.x=-Math.sin(a)*0.25;scene.add(pl);}}
  if(SC.lvelo||SC.dome){const v=new THREE.Mesh(new THREE.SphereGeometry(1,40,16,0,Math.PI*2,0,Math.PI/2),Lm(SC.dome?0x9a8a6a:0xa8784a,0.6));
    v.scale.set(SC.dome?95:80,SC.dome?28:22,SC.dome?70:60);v.position.copy(SC.dome?at(0,-150):at(160,-140));scene.add(v);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,40),Lm(0x7a8088));base.scale.set(v.scale.x,8,v.scale.z);base.position.copy(v.position);base.position.y=-3.9+4;v.position.y=8;scene.add(base);}
  if(SC.bridge){const bx=bbox.cx+820,bz=bbox.cz;const deck=new THREE.Mesh(new THREE.BoxGeometry(30,4,900),Lm(0xe8e8ec));deck.position.set(bx,40,bz);scene.add(deck);
    for(const dz of [-220,220]){const t=new THREE.Mesh(new THREE.BoxGeometry(14,130,10),Lm(0xf4f4f6));t.position.set(bx,65,bz+dz);scene.add(t);}
    const cp=[];for(let i=0;i<=40;i++){const z=-450+i*22.5;const y=z<-220?40+(z+450)/230*88:z>220?40+(450-z)/230*88:128-88*(1-Math.pow(z/220,2));cp.push(bx-8,y,bz+z,bx+8,y,bz+z);}
    for(let i=0;i<40;i++){}const cg=new THREE.BufferGeometry();const lp=[];for(let i=0;i<40;i++){for(const sx of [0,3]){lp.push(cp[i*6+sx],cp[i*6+sx+1],cp[i*6+sx+2],cp[i*6+6+sx],cp[i*6+7+sx],cp[i*6+8+sx]);}}
    cg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));scene.add(new THREE.LineSegments(cg,new THREE.LineBasicMaterial({color:0xffffff})));}
  if(SC.lake){const lk=new THREE.Mesh(new THREE.CircleGeometry(260,40),Lm(0x2a6a8a,0.2,0.1));lk.rotation.x=-Math.PI/2;lk.position.copy(at(0,520));lk.position.y=-0.03;scene.add(lk);}
  if(SC.mellow){const hall=new THREE.Mesh(new THREE.BoxGeometry(70,18,40),Lm(0x6a6e78));hall.position.copy(at(-170,-90));hall.position.y=9;scene.add(hall);
    const gr=canvasTex(512,128,(x,w,h)=>{const cs=['#ff4fb3','#2aff6a','#ffd21a','#3b7bff','#ff6b3b'];x.fillStyle='#555a64';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.fillStyle=cs[i%5];x.font='900 '+(30+Math.random()*40)+'px Arial Black';x.fillText(['MELLOW','BMX','HELL','TRACK','BERLIN'][i%5],Math.random()*w-40,Math.random()*h+20);}});
    const gw=new THREE.Mesh(new THREE.PlaneGeometry(70,18),new THREE.MeshStandardMaterial({map:gr,roughness:0.9}));gw.position.set(hall.position.x,9,hall.position.z+20.05);scene.add(gw);
    const tw=new THREE.Group();for(const [ds,u] of [[0.5,HALF+1],[0.5,-HALF-1],[5,HALF+1],[5,-HALF-1]]){surf(ds,u,0,tmpV);const pst=new THREE.Mesh(new THREE.BoxGeometry(0.5,10,0.5),Lm(0x333338,0.5,0.6));pst.position.set(tmpV.x,5,tmpV.z);tw.add(pst);}scene.add(tw);}
  if(SC.ventoux){const vt=new THREE.Mesh(new THREE.ConeGeometry(620,300,24,1),new THREE.MeshLambertMaterial({color:0x8a8a78,flatShading:true}));vt.position.copy(at(150,-760));vt.position.y=145;scene.add(vt);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(160,78,24,1),new THREE.MeshLambertMaterial({color:0xf2f2f0,flatShading:true}));cap.position.set(vt.position.x,256,vt.position.z);scene.add(cap);}
  if(!SC.mountains)return;
  const mm=new THREE.MeshLambertMaterial({color:SC.mountains,flatShading:true});
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2+rnd(-0.1,0.1),d=SC.near?rnd(330,520):rnd(520,820),hgt=rnd(70,190);const m=new THREE.Mesh(new THREE.ConeGeometry(rnd(140,260),hgt,7,1),mm);m.position.set(bbox.cx+Math.cos(a)*d,hgt/2-5,bbox.cz+Math.sin(a)*d);m.rotation.y=rnd(0,3);m.scale.z=rnd(0.6,1.2);scene.add(m);}
})();
/* ============================ ENTORNO DE CADA PAÍS ============================ */
const animFns=[];
/* ---- FASE 6 · ambiente: público que reacciona, banderas que flamean, nubes y polvo ---- */
const AMB={exc:0,T:{value:0},E:{value:0},F:{value:new THREE.Vector3()}};
function crowdBump(v){AMB.exc=Math.max(AMB.exc,v);}
// público 3D: 3 mallas instanciadas (cuerpo, cabeza, brazos) = 3 llamadas de dibujo para miles de personas.
// La animación (saltar, balancearse, levantar los brazos) va en la tarjeta gráfica y depende de la emoción y de qué tan cerca pasas.
function buildCrowd(){if(!crowdSeats.length)return;const n=Math.min(2600,crowdSeats.length),ph=new Float32Array(n);for(let i=0;i<n;i++)ph[i]=Math.random();
  const mk=(geo,col,arms)=>{geo.setAttribute('aPh',new THREE.InstancedBufferAttribute(ph,1));const m=new THREE.MeshLambertMaterial({color:0xffffff});
    m.onBeforeCompile=sh=>{sh.uniforms.uT=AMB.T;sh.uniforms.uE=AMB.E;sh.uniforms.uF=AMB.F;
      sh.vertexShader='attribute float aPh;uniform float uT,uE;uniform vec3 uF;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 ip=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float nr=1.-smoothstep(8.,65.,distance(ip.xz,uF.xz));
        float ex=clamp(0.1+uE*(0.35+0.65*nr)+nr*0.3,0.,1.);float b=max(0.,sin(uT*(5.5+aPh*3.)+aPh*31.));
        transformed.y+=b*b*0.3*ex*step(0.35,fract(aPh*7.3)); transformed.x+=sin(uT*1.4+aPh*17.)*0.05;`+(arms?`
        transformed.y+=mix(-0.62,0.,smoothstep(0.3+fract(aPh*3.1)*0.4,0.75+fract(aPh*3.1)*0.2,ex));transformed.x*=1.+0.25*sin(uT*9.+aPh*40.)*ex;`:''));};
    m.customProgramCacheKey=()=>'crowd'+(arms?1:0);const im=new THREE.InstancedMesh(geo,m,n);im.frustumCulled=false;im.userData.lpKeep=true;
    const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new V3(1,1,1),c=new THREE.Color();
    for(let i=0;i<n;i++){const st=crowdSeats[i];E.set(0,st[3],0);Q.setFromEuler(E);const sc=rnd(0.88,1.1);S.set(sc,sc,sc);M.compose(new V3(st[0],st[1],st[2]),Q,S);im.setMatrixAt(i,M);im.setColorAt(i,col(c,i));}
    scene.add(im);return im;};
  const shirts=[0xffd21a,0x0b8a3a,0x1550c8,0xffffff,0xff4fb3,0xe33333,0xff8800,0x9b4dff,0x222222,0x6fc3ff,0x3a3a46];
  const skin=[0xf1c9a5,0xd9a27a,0xb47a52,0x8a5a3a,0x5e3a24];
  const bodyG=new THREE.BoxGeometry(0.38,0.55,0.26);bodyG.translate(0,0.3,0);
  const headG=new THREE.IcosahedronGeometry(0.12,1);headG.translate(0,0.72,0);
  const armG=new THREE.BoxGeometry(0.5,0.34,0.08);armG.translate(0,0.86,0.02);
  const fl=FLAG_COLS[(CUR.scen||{}).flag]||[];
  const shirt=i=>{const r=Math.random();return r<0.3&&fl.length?fl[i%fl.length]:shirts[(Math.random()*shirts.length)|0];};
  const sh=[];for(let i=0;i<n;i++)sh.push(shirt(i));
  mk(bodyG,(c,i)=>c.setHex(sh[i]).multiplyScalar(rnd(0.75,1)));mk(headG,(c,i)=>c.setHex(skin[(Math.random()*skin.length)|0]));mk(armG,(c,i)=>c.setHex(sh[i]).multiplyScalar(0.9),true);}
// colores de camiseta según el país de la sede (hinchas con la camiseta de su país)
const FLAG_COLS={NED:[0xff7a00,0xff7a00,0xffffff],FRA:[0x1550c8,0xffffff,0xe33333],TUR:[0xe33333,0xffffff],ARG:[0x6fc3ff,0xffffff],USA:[0x1550c8,0xe33333,0xffffff],CHN:[0xe33333,0xffd21a],GBR:[0x1550c8,0xe33333,0xffffff],BRA:[0xffd21a,0x0b8a3a],JPN:[0xffffff,0xe33333],GER:[0x222222,0xe33333,0xffd21a]};
// banderas que flamean de verdad: la tela ondula más lejos del mástil
function waveFlag(mat,amp){mat.onBeforeCompile=sh=>{sh.uniforms.uT=AMB.T;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float w=uv.x;float ph=modelMatrix[3].x*0.37+modelMatrix[3].z*0.23;transformed.z+=(sin(w*7.-uT*6.5+ph+uv.y*1.3)*0.6+sin(w*13.-uT*9.+ph)*0.25)*${amp.toFixed(3)}*w;transformed.y-=w*w*${(amp*0.35).toFixed(3)}*(0.6+0.4*sin(uT*0.7+ph));`);};
  mat.customProgramCacheKey=()=>'flag'+amp;return mat;}
// nubes: grupos de bolas suaves que se mueven lento con el viento
const cloudTex=canvasTex(256,128,(x,w,h)=>{for(let i=0;i<34;i++){const cx=rnd(40,w-40),cy=rnd(h*0.4,h*0.72),r=rnd(18,46),g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,0.8)');g.addColorStop(0.6,'rgba(248,250,255,0.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}});
const clouds=[];
function buildClouds(){for(let i=0;i<30;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,fog:false,opacity:rnd(0.5,0.9)}));
    const a=rnd(0,Math.PI*2),d=rnd(320,950);m.position.set(bbox.cx+Math.cos(a)*d,rnd(110,230),bbox.cz+Math.sin(a)*d);const sc=rnd(160,330);m.scale.set(sc,sc*0.5,1);m.renderOrder=-1;m.userData.lpKeep=true;scene.add(m);clouds.push(m);}
  animFns.push((t,dt)=>{for(const c of clouds){c.position.x+=dt*3;if(c.position.x>bbox.cx+1000)c.position.x-=2000;}});}
function cloudTheme(T){for(const c of clouds){c.visible=!T.night&&!T.indoor;c.material.color.setHex(T.top>0x888888?0xffffff:0xe8eef8);}}
function flagTex(code){return canvasTex(192,128,(x,w,h)=>{
  const bands=(cs,vert)=>cs.forEach((c,i)=>{x.fillStyle=c;if(vert)x.fillRect(i*w/cs.length,0,w/cs.length+1,h);else x.fillRect(0,i*h/cs.length,w,h/cs.length+1);});
  switch(code){
    case 'NED':bands(['#ae1c28','#fff','#21468b']);break;
    case 'FRA':bands(['#002395','#fff','#ed2939'],true);break;
    case 'GER':bands(['#000','#dd0000','#ffce00']);break;
    case 'ARG':bands(['#74acdf','#fff','#74acdf']);x.fillStyle='#f6b40e';x.beginPath();x.arc(w/2,h/2,12,0,7);x.fill();break;
    case 'TUR':x.fillStyle='#e30a17';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.beginPath();x.arc(78,64,32,0,7);x.fill();x.fillStyle='#e30a17';x.beginPath();x.arc(88,64,26,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(122,64,10,0,7);x.fill();break;
    case 'USA':for(let i=0;i<13;i++){x.fillStyle=i%2?'#fff':'#b22234';x.fillRect(0,i*h/13,w,h/13+1);}x.fillStyle='#3c3b6e';x.fillRect(0,0,w*0.42,h*0.54);x.fillStyle='#fff';for(let i=0;i<20;i++)x.fillRect(6+(i%5)*15,6+Math.floor(i/5)*16,4,4);break;
    case 'GBR':x.fillStyle='#012169';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=22;x.beginPath();x.moveTo(0,0);x.lineTo(w,h);x.moveTo(w,0);x.lineTo(0,h);x.stroke();x.strokeStyle='#c8102e';x.lineWidth=8;x.stroke();
      x.fillStyle='#fff';x.fillRect(w/2-18,0,36,h);x.fillRect(0,h/2-18,w,36);x.fillStyle='#c8102e';x.fillRect(w/2-10,0,20,h);x.fillRect(0,h/2-10,w,20);break;
    case 'BRA':x.fillStyle='#009c3b';x.fillRect(0,0,w,h);x.fillStyle='#ffdf00';x.beginPath();x.moveTo(w/2,10);x.lineTo(w-14,h/2);x.lineTo(w/2,h-10);x.lineTo(14,h/2);x.fill();x.fillStyle='#002776';x.beginPath();x.arc(w/2,h/2,26,0,7);x.fill();break;
    case 'CHN':x.fillStyle='#de2910';x.fillRect(0,0,w,h);x.fillStyle='#ffde00';x.beginPath();x.arc(36,34,14,0,7);x.fill();for(const [a,b] of [[68,14],[80,28],[80,46],[68,60]]){x.beginPath();x.arc(a,b,5,0,7);x.fill();}break;
    case 'JPN':x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#bc002d';x.beginPath();x.arc(w/2,h/2,34,0,7);x.fill();break;
  }});}
(function(){
  const SC=CUR.scen;
  const L=(c,r,m,e)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.7:r,metalness:m||0,emissive:e||0x000000});
  const at=(dx,dz,y)=>new V3(bbox.cx+dx,y||0,bbox.cz+dz);
  const add=(geo,mat,pos,rot)=>{const m=new THREE.Mesh(geo,mat);m.position.copy(pos);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);scene.add(m);return m;};
  const night=!!CUR.alwaysNight;
  // ---- banderas del país alrededor de la pista ----
  if(SC.flag){const ft=flagTex(SC.flag),fm=waveFlag(new THREE.MeshStandardMaterial({map:ft,side:THREE.DoubleSide,roughness:0.8}),0.22);const pm=L(0xcccccc,0.4,0.6);const flags=[];
    for(let s=20;s<TR.END-10;s+=36){for(const side of [-1,1]){if(TR.inBerm(s))continue;surf(s,side*(HALF+5),0,tmpV);const pole=add(new THREE.CylinderGeometry(0.08,0.08,9,6),pm,tmpV.clone().setY(4.5));
      const f=add(new THREE.PlaneGeometry(2.4,1.6,16,6).translate(1.2,0,0),fm,tmpV.clone().setY(8.1));f.rotation.y=0.6+rnd(-0.25,0.25);flags.push(f);}}
    animFns.push(t=>{for(let i=0;i<flags.length;i++)flags[i].rotation.y=0.6+Math.sin(t*0.4+i)*0.25;});}   // el viento sopla casi siempre desde el mismo lado
  // utilidades: anillo alrededor de la pista (para que siempre se vea algo desde la bici)
  const ring=(n,d0,d1,fn)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd(-0.15,0.15),ra=(bbox.x1-bbox.x0)/2+rnd(d0,d1),rb=(bbox.z1-bbox.z0)/2+rnd(d0,d1);fn(bbox.cx+Math.cos(a)*ra,bbox.cz+Math.sin(a)*rb,a,i);}};
  const face=g=>g.lookAt(bbox.cx,g.position.y,bbox.cz);
  const bigFlag=(code,x,z,h)=>{const pl=add(new THREE.CylinderGeometry(0.4,0.5,h,8),L(0xdddddd,0.4,0.6),new V3(x,h/2,z));const f=add(new THREE.PlaneGeometry(h*0.55,h*0.36,20,8).translate(h*0.27,0,0),waveFlag(new THREE.MeshStandardMaterial({map:flagTex(code),side:THREE.DoubleSide,roughness:0.8}),h*0.035),new V3(x,h-h*0.2,z));animFns.push(t=>{f.rotation.y=0.6+Math.sin(t*0.35+x)*0.2;});};
  const house=(x,z,w,d,h,wall,roof,steep)=>{const g=new THREE.Group();g.position.set(x,0,z);const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(wall,0.9));b.position.y=h/2;g.add(b);
    const r=new THREE.Mesh(new THREE.CylinderGeometry(0.01,w*0.72,steep||h*0.7,4,1),L(roof,0.8));r.position.y=h+(steep||h*0.7)/2;r.rotation.y=Math.PI/4;r.scale.z=d/w;g.add(r);scene.add(g);face(g);return g;};
  // ---- Países Bajos: molinos gigantes, tulipanes junto a la pista, canales y casas holandesas ----
  if(SC.windmills){const sails=[];
    ring(7,70,150,(x,z,a,i)=>{const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(2.1+rnd(0,0.6));scene.add(g);
      const tw=new THREE.Mesh(new THREE.CylinderGeometry(3,5.5,16,8),L(i%2?0x6a3a28:0x3a4a3a,0.9));tw.position.y=8;g.add(tw);
      const gal=new THREE.Mesh(new THREE.CylinderGeometry(6.5,6.5,0.6,8),L(0x2a2a2a,0.9));gal.position.y=7;g.add(gal);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(4.2,5,8),L(0x2a2a2a,0.9));cap.position.y=18.5;g.add(cap);
      const hub=new THREE.Group();hub.position.set(0,17,4.4);g.add(hub);
      for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,14,0.25),L(0xf2efe6,0.8));b.position.y=7.2;const st=new THREE.Mesh(new THREE.BoxGeometry(0.4,15,0.4),L(0x5a4030,0.8));st.position.y=7.5;const arm=new THREE.Group();arm.rotation.z=k*Math.PI/2;arm.add(b,st);hub.add(arm);}
      face(g);sails.push(hub);});
    animFns.push((t,dt)=>{for(const s of sails)s.rotation.z+=dt*0.5;});
    // canal alrededor
    const can=new THREE.Mesh(new THREE.TorusGeometry(1,0.06,4,80),L(0x2a5a7a,0.15,0.3));can.scale.set((bbox.x1-bbox.x0)/2+55,(bbox.z1-bbox.z0)/2+55,1);can.rotation.x=Math.PI/2;can.position.set(bbox.cx,-0.05,bbox.cz);scene.add(can);
    // casas holandesas de ladrillo con techo empinado
    ring(16,100,125,(x,z,a,i)=>{house(x,z,8,9,9+rnd(0,4),[0x8a3a2a,0x7a4a3a,0x5a3a2a,0x9a5a3a][i%4],0x2a2a2a,8);});}
  if(SC.tulips){const cols=[0xd81e2a,0xffd21a,0xff6fb3,0x9b4dff,0xff7a00,0xffffff];
    ring(10,18,60,(x,z,a,i)=>{const g=new THREE.Group();g.position.set(x,0.03,z);for(let k=0;k<6;k++){const st=new THREE.Mesh(new THREE.PlaneGeometry(3.2,30),L(cols[(k+i)%6],0.9));st.rotation.x=-Math.PI/2;st.position.x=k*3.5;g.add(st);}g.rotation.y=a;scene.add(g);});}
  // ---- Francia (Provenza): lavanda junto a la pista, cipreses y pueblo provenzal ----
  if(SC.lavender){const lt=canvasTex(64,64,(x,w,h)=>{x.fillStyle='#4a6a30';x.fillRect(0,0,w,h);x.fillStyle='#8a5ad8';x.fillRect(0,0,w*0.62,h);},true);lt.repeat.set(16,1);
    ring(8,20,70,(x,z,a)=>{const p=add(new THREE.PlaneGeometry(50,40),new THREE.MeshStandardMaterial({map:lt,roughness:1}),new V3(x,0.03,z),[-Math.PI/2,0,a]);});
    const cy=new THREE.InstancedMesh(new THREE.ConeGeometry(1.6,16,6),L(0x1f3a1f,0.9),60);const m4=new THREE.Matrix4();let ci=0;ring(60,40,110,(x,z)=>{m4.makeTranslation(x,8,z);cy.setMatrixAt(ci++,m4);});scene.add(cy);
    ring(18,95,130,(x,z,a,i)=>{house(x,z,10,8,6+rnd(0,3),[0xe8d8b8,0xdcc8a0,0xf0e0c8][i%3],0xc0602a,3);});
    const bell=new THREE.Mesh(new THREE.BoxGeometry(6,30,6),L(0xe0d0b0,0.9));bell.position.set(bbox.cx+40,15,bbox.cz-(bbox.z1-bbox.z0)/2-115);scene.add(bell);}
  // ---- Turquía: gran mezquita cercana, minaretes y lago Sapanca ----
  if(SC.mosque){const mk=(x,z,sc)=>{const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(sc);scene.add(g);const w=L(0xece6da,0.7),dm=L(0x5a6a7c,0.4,0.4);
      const base=new THREE.Mesh(new THREE.BoxGeometry(44,16,44),w);base.position.y=8;g.add(base);
      const dome=new THREE.Mesh(new THREE.SphereGeometry(16,24,12,0,Math.PI*2,0,Math.PI/2),dm);dome.position.y=16;g.add(dome);
      for(const [px,pz] of [[-16,-16],[16,-16],[-16,16],[16,16]]){const sd=new THREE.Mesh(new THREE.SphereGeometry(6,16,8,0,Math.PI*2,0,Math.PI/2),dm);sd.position.set(px*0.7,16,pz*0.7);g.add(sd);
        const mn=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.5,52,10),w);mn.position.set(px*1.5,26,pz*1.5);g.add(mn);const bal=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,1,10),w);bal.position.set(px*1.5,40,pz*1.5);g.add(bal);const tip=new THREE.Mesh(new THREE.ConeGeometry(1.6,8,10),dm);tip.position.set(px*1.5,56,pz*1.5);g.add(tip);}
      face(g);};
    mk(bbox.cx-(bbox.x1-bbox.x0)/2-110,bbox.cz-40,1.6);mk(bbox.cx+(bbox.x1-bbox.x0)/2+140,bbox.cz+60,1.1);
    ring(14,100,140,(x,z,a,i)=>{house(x,z,9,9,8+rnd(0,8),[0xf4efe6,0xe8d0b0,0xd8e0e8][i%3],0xb04a2a,4);});
    bigFlag('TUR',bbox.cx,bbox.cz-(bbox.z1-bbox.z0)/2-45,28);bigFlag('TUR',bbox.cx-60,bbox.cz+(bbox.z1-bbox.z0)/2+45,28);}
  // ---- Argentina: catedral grande, estadio Madre de Ciudades, bandera gigante ----
  if(SC.cathedral){const g=new THREE.Group();g.position.set(bbox.cx-(bbox.x1-bbox.x0)/2-90,0,bbox.cz+30);g.scale.setScalar(1.7);scene.add(g);const w=L(0xf2e8d2,0.8),dm=L(0x8a6a4a,0.6);
    const body=new THREE.Mesh(new THREE.BoxGeometry(30,18,40),w);body.position.y=9;g.add(body);
    for(const x of [-12,12]){const t=new THREE.Mesh(new THREE.BoxGeometry(8,34,8),w);t.position.set(x,17,18);g.add(t);const c=new THREE.Mesh(new THREE.SphereGeometry(4.5,14,8,0,Math.PI*2,0,Math.PI/2),dm);c.position.set(x,34,18);g.add(c);const cr=new THREE.Mesh(new THREE.BoxGeometry(0.6,4,0.6),dm);cr.position.set(x,40,18);g.add(cr);}
    const d=new THREE.Mesh(new THREE.SphereGeometry(8,16,8,0,Math.PI*2,0,Math.PI/2),dm);d.position.set(0,18,-6);g.add(d);face(g);
    const sx=bbox.cx+(bbox.x1-bbox.x0)/2+130,sz=bbox.cz-20;const st=new THREE.Mesh(new THREE.CylinderGeometry(75,70,28,40,1,true),L(0xdedede,0.6));st.material.side=THREE.DoubleSide;st.position.set(sx,14,sz);scene.add(st);
    const rf=new THREE.Mesh(new THREE.TorusGeometry(73,5,6,40),L(0xf4f4f4,0.4,0.3));rf.rotation.x=Math.PI/2;rf.position.set(sx,30,sz);scene.add(rf);
    bigFlag('ARG',bbox.cx,bbox.cz-(bbox.z1-bbox.z0)/2-40,32);bigFlag('ARG',bbox.cx+30,bbox.cz+(bbox.z1-bbox.z0)/2+40,26);
    ring(16,95,135,(x,z,a,i)=>{house(x,z,10,10,6+rnd(0,5),[0xf0d8b0,0xe8c890,0xf4e8d8][i%3],0xb8603a,3);});}
  // ---- EE. UU.: gran torre de agua de Rock Hill, bandera gigante, granero rojo y pinos ----
  if(SC.watertower){const g=new THREE.Group();g.position.set(bbox.cx+(bbox.x1-bbox.x0)/2+85,0,bbox.cz-25);g.scale.setScalar(1.7);scene.add(g);const m=L(0xdfe4ea,0.5,0.4);
    for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,30,6),m);l.position.set(x,15,z);g.add(l);}
    const tank=new THREE.Mesh(new THREE.SphereGeometry(10,20,14),m);tank.position.y=36;tank.scale.y=0.8;g.add(tank);
    const lbl=new THREE.Mesh(new THREE.PlaneGeometry(16,4.5),new THREE.MeshBasicMaterial({map:textTex('ROCK HILL','rgba(0,0,0,0)','#1a2a6a',512,128),transparent:true,side:THREE.DoubleSide}));lbl.position.set(0,36,10.3);g.add(lbl);face(g);
    bigFlag('USA',bbox.cx-20,bbox.cz-(bbox.z1-bbox.z0)/2-40,32);bigFlag('USA',bbox.cx-(bbox.x1-bbox.x0)/2-50,bbox.cz,26);
    const barn=house(bbox.cx-(bbox.x1-bbox.x0)/2-110,bbox.cz+70,22,30,12,0xa02a22,0x3a3a3a,9);barn.scale.setScalar(1.3);
    const pn=new THREE.InstancedMesh(new THREE.ConeGeometry(3,22,7),L(0x1f4a2a,0.9),90);const m4=new THREE.Matrix4();let pi=0;ring(90,60,170,(x,z)=>{m4.makeTranslation(x,11,z);pn.setMatrixAt(pi++,m4);});scene.add(pn);}
  // ---- China: Gran Muralla en las colinas y pagoda ----
  if(SC.greatwall){const wm=L(0x8a7a62,0.95),pts=[];for(let i=0;i<=80;i++){const a=-1.2+i/80*2.4;const d=380+Math.sin(i*0.4)*30;pts.push([bbox.cx+Math.cos(a)*d,bbox.cz-Math.sin(a)*d,28+Math.sin(i*0.23)*16]);}
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),wm,pts.length-1),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
    for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);e.set(0,-Math.atan2(dz,dx),0);q.setFromEuler(e);
      m4.compose(new V3((a[0]+b[0])/2,(a[2]+b[2])/2,(a[1]+b[1])/2),q,new V3(len+0.6,7,5));im.setMatrixAt(i,m4);}scene.add(im);
    for(let i=0;i<pts.length;i+=10){add(new THREE.BoxGeometry(9,12,9),wm,new V3(pts[i][0],pts[i][2]+3,pts[i][1]));}
    // colinas bajo la muralla
    for(let i=0;i<pts.length;i+=8){const h=pts[i][2]+2;add(new THREE.ConeGeometry(55,h*2,7),new THREE.MeshLambertMaterial({color:0x6b6a4a,flatShading:true}),new V3(pts[i][0],-3,pts[i][1]));}
    const pg=new THREE.Group();pg.position.copy(at(-200,200));scene.add(pg);
    for(let k=0;k<5;k++){const s=1-k*0.15;const b=new THREE.Mesh(new THREE.BoxGeometry(12*s,5,12*s),L(0xb8322a,0.8));b.position.y=2.5+k*6;pg.add(b);const r=new THREE.Mesh(new THREE.ConeGeometry(11*s,3,4),L(0x2a3a2a,0.8));r.position.y=6+k*6;r.rotation.y=Math.PI/4;pg.add(r);}}
  // ---- Reino Unido: The Shard ----
  if(SC.shard){const sh=add(new THREE.ConeGeometry(28,230,4),L(0x9fb0c4,0.15,0.6),at(380,330,115));sh.rotation.y=Math.PI/4;}
  // ---- Brasil: Cristo Redentor sobre el Corcovado y el Pan de Azúcar ----
  if(SC.christ){const mt=add(new THREE.ConeGeometry(230,300,9),new THREE.MeshLambertMaterial({color:0x2c5a34,flatShading:true}),at(-160,-560,150));
    const w=L(0xf2f2ee,0.6);const body=add(new THREE.CylinderGeometry(5,8,34,10),w,at(-160,-560,317));add(new THREE.BoxGeometry(40,5,5),w,at(-160,-560,327)).lookAt(bbox.cx,327,bbox.cz);add(new THREE.SphereGeometry(4,10,8),w,at(-160,-560,338));
    add(new THREE.SphereGeometry(1,24,16),new THREE.MeshLambertMaterial({color:0x3f6a40,flatShading:true}),at(420,-480,60)).scale.set(90,150,90);}
  // ---- Japón: Torre de Tokio y monte Fuji ----
  if(SC.tokyotower){const g=new THREE.Group();g.position.copy(at(-380,-260));scene.add(g);const red=L(0xff4a1a,0.6),wht=L(0xf4f4f4,0.6);
    const segs=[[24,17,40],[17,11,40],[11,6,40],[6,3,30],[3,1,30],[1,0.3,30]];let y=0;segs.forEach(([a,b,h],i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(b,a,h,4,1,true),i%2?wht:red);m.material.side=THREE.DoubleSide;m.position.y=y+h/2;m.rotation.y=Math.PI/4;g.add(m);y+=h;});
    const obs=new THREE.Mesh(new THREE.BoxGeometry(16,8,16),wht);obs.position.y=125;obs.rotation.y=Math.PI/4;g.add(obs);}
  if(SC.fuji){const f=add(new THREE.ConeGeometry(520,300,32),new THREE.MeshLambertMaterial({color:0x6a7a9a}),at(-200,700,150));add(new THREE.ConeGeometry(150,90,32),new THREE.MeshLambertMaterial({color:0xf8f8ff}),at(-200,700,256));}
  // ---- Francia: Torre Eiffel iluminada ----
  if(SC.eiffel){const g=new THREE.Group();g.position.copy(at(330,-300));scene.add(g);const m=L(0x8a5a2a,0.6,0.4,night?0x8a5a10:0);
    const segs=[[30,18,50],[18,9,60],[9,3,70],[3,0.6,50]];let y=0;for(const [a,b,h] of segs){const s=new THREE.Mesh(new THREE.CylinderGeometry(b,a,h,4,1,true),m);s.material.side=THREE.DoubleSide;s.position.y=y+h/2;s.rotation.y=Math.PI/4;g.add(s);y+=h;}
    for(const yy of [50,110]){const p=new THREE.Mesh(new THREE.BoxGeometry(yy<60?34:20,4,yy<60?34:20),m);p.position.y=yy;g.add(p);}
    if(night){const bl=new THREE.Mesh(new THREE.SphereGeometry(2,8,6),new THREE.MeshBasicMaterial({color:0xffffee}));bl.position.y=232;g.add(bl);animFns.push(t=>{bl.visible=Math.floor(t*2)%2===0;});}}
  // ---- Alemania: torre de TV de Berlín ----
  if(SC.tvtower){const g=new THREE.Group();g.position.copy(at(-420,-200));scene.add(g);const c=L(0xd8d8dc,0.5,0.3);
    const sh=new THREE.Mesh(new THREE.CylinderGeometry(4,8,200,16),c);sh.position.y=100;g.add(sh);const ball=new THREE.Mesh(new THREE.SphereGeometry(16,20,14),L(0xaab0bc,0.3,0.6));ball.position.y=205;g.add(ball);
    const ant=new THREE.Mesh(new THREE.CylinderGeometry(1,2,60,8),L(0xd81e2a,0.5));ant.position.y=250;g.add(ant);
    const rl=new THREE.Mesh(new THREE.SphereGeometry(2,8,6),new THREE.MeshBasicMaterial({color:0xff2020}));rl.position.y=282;g.add(rl);animFns.push(t=>{rl.visible=Math.floor(t*1.5)%2===0;});}
  // ---- Coliseo abierto de noche (Red Bull R.Evolution) ----
  if(SC.coliseum){const a0=(bbox.x1-bbox.x0)/2+24,b0=(bbox.z1-bbox.z0)/2+24,tiers=9;const per=2*Math.PI*Math.sqrt((a0*a0+b0*b0)/2),nSeg=Math.round(per/6);
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({map:crowdTex,roughness:0.9}),nSeg*tiers),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();let k=0;
    for(let t=0;t<tiers;t++)for(let i=0;i<nSeg;i++){const a=i/nSeg*Math.PI*2,ra=a0+t*2.4,rb=b0+t*2.4,x=bbox.cx+Math.cos(a)*ra,z=bbox.cz+Math.sin(a)*rb;const tx=-Math.sin(a)*ra,tz=Math.cos(a)*rb;
      e.set(0,-Math.atan2(tz,tx),0);q.setFromEuler(e);m4.compose(new V3(x,1+t*1.5,z),q,new V3(6.3,1.6+t*0+1.4,2.4));im.setMatrixAt(k++,m4);crowdPts.push([x,2+t*1.5,z]);if(t<5)for(let q=-2.6;q<=2.6;q+=0.65){if(Math.random()<0.25)continue;const lx=-Math.sin(e.y)*0,cs=Math.cos(-e.y),sn=Math.sin(-e.y);crowdSeats.push([x+q*cs,2.6+t*1.5,z+q*sn,Math.atan2(bbox.cx-x,bbox.cz-z)]);}}
    scene.add(im);
    // franja LED que cambia de color
    const led=new THREE.Mesh(new THREE.TorusGeometry(1,0.012,4,120),new THREE.MeshBasicMaterial({color:0xff2a6a}));led.scale.set(a0-1.5,b0-1.5,40);led.rotation.x=Math.PI/2;led.position.set(bbox.cx,1.2,bbox.cz);scene.add(led);
    animFns.push(t=>{led.material.color.setHSL((t*0.15)%1,1,0.55);});
    // torres de luz con haces que barren la pista
    const beamMat=new THREE.MeshBasicMaterial({color:0xbfd8ff,transparent:true,opacity:0.08,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const beams=[];const glowT=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2,x=bbox.cx+Math.cos(a)*(a0+26),z=bbox.cz+Math.sin(a)*(b0+26);add(new THREE.CylinderGeometry(0.5,0.8,34,8),L(0x555560,0.5,0.5),new V3(x,17,z));
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffffff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));sp.position.set(x,35,z);sp.scale.set(16,16,1);scene.add(sp);
      const piv=new THREE.Group();piv.position.set(x,35,z);scene.add(piv);const bm=new THREE.Mesh(new THREE.ConeGeometry(9,90,16,1,true),beamMat);bm.position.y=-45;piv.add(bm);
      piv.lookAt(bbox.cx,0,bbox.cz);piv.rotateX(-Math.PI/2);beams.push({piv,ph:i});}
    animFns.push(t=>{for(const b of beams){b.piv.lookAt(bbox.cx+Math.sin(t*0.5+b.ph)*60,0,bbox.cz+Math.cos(t*0.4+b.ph*1.3)*35);b.piv.rotateX(-Math.PI/2);}});}
  // ---- flashes de cámaras en las gradas (de noche) ----
  if(night&&crowdPts.length){const n=Math.min(700,crowdPts.length*3),pos=new Float32Array(n*3),col=new Float32Array(n*3);
    for(let i=0;i<n;i++){const c=crowdPts[(Math.random()*crowdPts.length)|0];pos[i*3]=c[0]+rnd(-3,3);pos[i*3+1]=c[1]+rnd(-0.5,1);pos[i*3+2]=c[2]+rnd(-3,3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const ca=new THREE.BufferAttribute(col,3);g.setAttribute('color',ca);
    const pts=new THREE.Points(g,new THREE.PointsMaterial({size:1.1,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));pts.frustumCulled=false;scene.add(pts);
    animFns.push(()=>{for(let i=0;i<n;i++){const v=Math.random()<0.012?1:col[i*3]*0.55;col[i*3]=col[i*3+1]=col[i*3+2]=v;}ca.needsUpdate=true;});}
})();
buildCrowd();buildClouds();

const lampHeads=[],glowSprites=[];
(function(){const glowT=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(0.3,'rgba(255,255,220,0.5)');g.addColorStop(1,'rgba(255,255,220,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
  const pm=new THREE.MeshLambertMaterial({color:0x999999}),hm=new THREE.MeshBasicMaterial({color:0xfffbe0});
  const spots=[[20,1],[90,1],[130,-1],[190,1],[245,1],[300,-1],[340,1],[390,1],[430,-1],[60,-1]];
  for(const [s,side] of spots){const u=side*(HALF+7);surf(s,u,0,tmpV);const p=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.35,24,6),pm);p.position.set(tmpV.x,12,tmpV.z);scene.add(p);
    const hd=new THREE.Mesh(new THREE.BoxGeometry(3,1.4,0.6),hm);hd.position.set(tmpV.x,24,tmpV.z);hd.lookAt(TR.x(s),0,TR.z(s));scene.add(hd);lampHeads.push(hd);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));sp.position.copy(hd.position);sp.scale.set(18,18,1);scene.add(sp);glowSprites.push(sp);}})();
const stars=(()=>{const g=new THREE.BufferGeometry(),p=[];for(let i=0;i<900;i++){const a=rnd(0,Math.PI*2),b=rnd(0.08,1.4),r=1300;p.push(Math.cos(a)*Math.cos(b)*r,Math.sin(b)*r,Math.sin(a)*Math.cos(b)*r);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false}));scene.add(m);return m;})();
const rain=(()=>{const n=900,g=new THREE.BufferGeometry(),p=new Float32Array(n*6);g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffa0b0,transparent:true,opacity:0.45}));m.frustumCulled=false;scene.add(m);
  const d=[];for(let i=0;i<n;i++)d.push([rnd(-30,30),rnd(0,25),rnd(-30,30)]);return{m,p,d,n};})();

/* ---- corredores (rivales en 3D) ---- */
/* ---- bicis reales: marca confirmada en fuentes públicas 2024-2026 (equipos de fábrica, bike checks, finales olímpicas);
   colores aproximados de cada marca, solo el nombre escrito (sin logos). Los demás pilotos usan la bici asignada en roster.js ---- */
const BRAND_COL={CHASE:[0x161616,0xd81e2a],MEYBO:[0x1a1a1a,0xff7a00],INSPYRE:[0x1b1b1f,0x22b8e6],COMMENCAL:[0x9aa0a8,0x161616],
  SUPERCROSS:[0x1a1a1a,0x2f7fe0],DAYLIGHT:[0xe6e6e8,0x1a1a1a],PROPHECY:[0x111111,0xff4f9a],MONGOOSE:[0x111111,0xd81e2a],SUNN:[0x111111,0xffd21a],
  RIFT:[0x1a1a1a,0x7ac943],SPEEDCO:[0x1a1a1a,0xd81e2a],STAYSTRONG:[0x111111,0xe63946],SSQUARED:[0x1a1a1a,0x5ec8f2],MARSHALL:[0x1a1a1a,0xc8a45a],
  THRILL:[0xf2f2f2,0x111111],WIAWIS:[0x151515,0xe8e8e8],ORCA:[0x151515,0xff3c3c],HUFFY:[0x1a1a1a,0xd81e2a],RADIO:[0x111111,0x8fd14f],GW:[0x1a1a1a,0xffd21a]};
const BIKE_REAL={   // nombre (sin tildes) → [marca, modelo si es público]
  'JORIS DAUDET':['CHASE','ACT'],'IZAAC KENNEDY':['CHASE',''],'PAYTON RIDENOUR':['CHASE','ACT'],'ALEXIS PIECZANOWSKY':['CHASE',''],'EVAN OLIVIERA':['CHASE',''],
  'JASON NOORDAM':['CHASE',''],'CONNOR FIELDS':['CHASE','ACT'],'PRISCILLA STEVAUX':['CHASE',''],
  'SAYA SAKAKIBARA':['MEYBO',''],'JOSHUA JOLLY':['MEYBO',''],'ROSS CULLEN':['MEYBO',''],'MAGNUS DYHRE':['MEYBO',''],'FREIA CHALLIS':['MEYBO',''],'MANON VEENSTRA':['MEYBO',''],
  'JEREMY RENCUREL':['INSPYRE',''],'MATHIS RAGOT RICHARD':['INSPYRE',''],'MICHAEL BIAS':['INSPYRE',''],'MATHIS JACQUET':['INSPYRE',''],'ZIAN LEMEE':['INSPYRE',''],
  'CLEMENT ROCHERIEUX':['INSPYRE',''],'CEDRIC BUTTI':['INSPYRE',''],'MEREL SMULDERS':['INSPYRE',''],'SAE HATAKEYAMA':['INSPYRE',''],'MARK LUTHI':['INSPYRE',''],
  'PIETRO BERTAGNOLI':['INSPYRE',''],'MEGAN WILLIAMS':['INSPYRE',''],'LUKAS CHAUDUN':['INSPYRE',''],'JULES KASPER':['INSPYRE',''],'ZOE CLAESSENS':['INSPYRE',''],
  'SYLVAIN ANDRE':['COMMENCAL',''],'LAURA SMULDERS':['COMMENCAL',''],
  'KYE WHYTE':['SUPERCROSS',''],'OLIVER MORAN':['SUPERCROSS',''],
  'MOLLY SIMPSON':['DAYLIGHT','ARC'],'ALISE WILLOUGHBY':['DAYLIGHT','ARC'],'BETHANY SHRIEVER':['PROPHECY','SCUD EVO 3'],'BELLA MAY':['PROPHECY','SCUD EVO 3'],
  'CAMERON WOOD':['MONGOOSE',''],'ARTHUR PILARD':['SUNN','ROYAL'],'EDDY CLERTE':['SUNN',''],'ROMAIN MAHIEU':['RIFT',''],'FEDERICO VILLEGAS':['RIFT',''],
  'SPENCER COLE':['SPEEDCO',''],'MATEO CARMONA GARCIA':['STAYSTRONG',''],'JULIAN BIJSTERBOSCH':['STAYSTRONG',''],'CASPER PIPERS':['STAYSTRONG',''],
  'LAUREN REYNOLDS':['SSQUARED',''],'THOMAS MATURANO':['MARSHALL',''],'AXELLE ETIENNE':['THRILL',''],'SIMON MARQUART':['WIAWIS',''],
  'SABINA KOSARKOVA':['ORCA',''],'CARLY KANE':['HUFFY','']};
const normName=n=>String(n||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/\s+/g,' ').trim();
function bikeFor(d){const b=BIKE_REAL[normName(d.name)];if(!b)return null;const c=BRAND_COL[b[0]]||[0x1a1a1a,0xd0d0d0];return{brand:b[0],model:b[1],frame:c[0],acc:c[1]};}
const unitCyl=new THREE.CylinderGeometry(1,1,1,8);unitCyl.translate(0,0.5,0);
const UP=new V3(0,1,0);
function setLimb(m,a,b,r){tmpV2.subVectors(b,a);const L=tmpV2.length();m.position.copy(a);m.scale.set(r,L,r);m.quaternion.setFromUnitVectors(UP,tmpV2.multiplyScalar(1/(L||1)));}
function tagTex(txt,col){return canvasTex(512,96,(x,w,h)=>{x.fillStyle='rgba(0,0,0,0.55)';x.beginPath();x.roundRect?x.roundRect(8,8,w-16,h-16,20):x.rect(8,8,w-16,h-16);x.fill();x.fillStyle=col;x.font='900 46px Arial Black, Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+2);});}
const spokeGeo=(()=>{const p=[];for(let i=0;i<18;i++){const a=i/18*Math.PI*2,b=a+0.5;p.push(0,Math.cos(a)*0.03,Math.sin(a)*0.03,0,Math.cos(b)*0.21,Math.sin(b)*0.21);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g;})();
const tireGeo=new THREE.TorusGeometry(0.235,0.034,10,30),rimGeo=new THREE.TorusGeometry(0.212,0.013,6,30);
function myPlateTex(){return canvasTex(256,220,(x,w,h)=>{x.fillStyle='#f6f6f2';x.fillRect(0,0,w,h);x.fillStyle='#1c3a6e';x.fillRect(0,0,w,34);x.fillStyle='#fff';x.font='bold 20px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('ECUADOR',w/2,18);
  x.fillStyle='#111';x.font='900 150px Arial Black, Arial';x.fillText('20',w/2,h/2+18);});}
/* ---- uniforme de selección y casco: inspirados en los equipos nacionales de las Copas del Mundo (colores de la bandera en el pecho y los puños),
   sin logos de federaciones ni patrocinadores. Texturas cacheadas: se crean una vez por país / piloto ---- */
const FLAG={FRA:[0x0055a4,0xffffff,0xef4135],SUI:[0xd52b1e,0xffffff,0xd52b1e],NED:[0xae1c28,0xffffff,0x21468b],USA:[0xb22234,0xffffff,0x3c3b6e],
  AUS:[0x00843d,0xffcd00,0x00843d],COL:[0xfcd116,0x003893,0xce1126],CAN:[0xd80621,0xffffff,0xd80621],BEL:[0x111111,0xfdda24,0xef3340],LAT:[0x9e3039,0xffffff,0x9e3039],
  GBR:[0x012169,0xffffff,0xc8102e],NZL:[0x111111,0xffffff,0x111111],ECU:[0xffdd00,0x034ea2,0xed1c24],CHN:[0xde2910,0xffde00,0xde2910],ITA:[0x009246,0xffffff,0xce2b37],
  GER:[0x111111,0xdd0000,0xffce00],ARG:[0x74acdf,0xffffff,0x74acdf],AIN:[0x9aa0a8,0xffffff,0x9aa0a8],ESP:[0xaa151b,0xf1bf00,0xaa151b],DEN:[0xc8102e,0xffffff,0xc8102e],
  CZE:[0xffffff,0xd7141a,0x11457e],BRA:[0x009c3b,0xffdf00,0x002776],JPN:[0xffffff,0xbc002d,0xffffff],SVK:[0xffffff,0x0b4ea2,0xee1c25],IRL:[0x169b62,0xffffff,0xff883e],
  EST:[0x0072ce,0x111111,0xffffff],THA:[0xa51931,0xf4f5f8,0x2d2a4a],MEX:[0x006847,0xffffff,0xce1126],VEN:[0xffcc00,0x00247d,0xcf142b],RSA:[0x007a4d,0xffb612,0xde3831],
  PUR:[0xed0000,0xffffff,0x0050f0],POR:[0x006600,0xffcc00,0xff0000],NOR:[0xba0c2f,0xffffff,0x00205b],LTU:[0xfdb913,0x006a44,0xc1272d],HUN:[0xce2939,0xffffff,0x477050],
  CRC:[0x002b7f,0xffffff,0xce1126],CHI:[0x0039a6,0xffffff,0xd52b1e],MAR:[0xc1272d,0x006233,0xc1272d],BOL:[0xd52b1e,0xf9e300,0x007934]};
const _hex=c=>'#'+(c>>>0).toString(16).padStart(6,'0');
const KIT_TEX=new Map();
function kitTex(nat,base,sec,part){const key=nat+'|'+part+'|'+base+'|'+sec;if(KIT_TEX.has(key))return KIT_TEX.get(key);
  const F=FLAG[nat]||[sec,0xffffff,sec];
  const t=canvasTex(128,128,(x,w,h)=>{x.fillStyle=_hex(base);x.fillRect(0,0,w,h);
    const band=(y0,hh)=>{const s=hh/3;F.forEach((c,i)=>{x.fillStyle=_hex(c);x.fillRect(0,y0+i*s,w,s+0.5);});x.fillStyle='rgba(255,255,255,0.85)';x.fillRect(0,y0-2,w,2);x.fillRect(0,y0+hh,w,2);};
    if(part==='torso'){x.fillStyle=_hex(sec);x.fillRect(0,0,w,h*0.2);band(h*0.3,h*0.16);   // hombros en el 2.º color y franja de la bandera en el pecho
      x.fillStyle='rgba(0,0,0,0.18)';x.fillRect(0,h*0.86,w,h*0.14);}                       // pretina más oscura
    else if(part==='upper'){x.fillStyle=_hex(sec);x.fillRect(0,h*0.72,w,h*0.28);}         // manga: arriba (hombro) en el 2.º color
    else if(part==='lower')band(h*0.08,h*0.22);});                                          // puño con la bandera
  KIT_TEX.set(key,t);return t;}
function backTex(name,plate){const key='back|'+name+'|'+plate;if(KIT_TEX.has(key))return KIT_TEX.get(key);
  const t=canvasTex(256,220,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
    x.font='900 34px Arial Black, Arial';x.fillText(String(name||'').slice(0,12),w/2,26,w-12);x.font='900 150px Arial Black, Arial';x.fillText(plate||'00',w/2,h/2+28);});
  KIT_TEX.set(key,t);return t;}
// casco integral de BMX: base + gráfica de dos tonos con el nombre de la marca a cada lado (texto simple, sin logo)
const HBRAND={'TROY LEE DESIGNS':'TLD','100%':'100%','O\'NEAL':'O\'NEAL',FOX:'FOX',LEATT:'LEATT',ALPINESTARS:'ALPINESTARS',BELL:'BELL',IXS:'iXS'};
function helmetTex(key,base,acc,acc2,brand){key='helmet|'+key;if(KIT_TEX.has(key))return KIT_TEX.get(key);
  const t=canvasTex(512,256,(x,w,h)=>{x.fillStyle=_hex(base);x.fillRect(0,0,w,h);
    // u=0.75 es el frente y u=0.25 la nuca: franja central de adelante hacia atrás y flechas en cada lado
    x.fillStyle=_hex(acc);x.fillRect(w*0.7,0,w*0.1,h*0.5);x.fillRect(w*0.2,0,w*0.1,h*0.5);
    x.fillStyle=_hex(acc2);x.fillRect(w*0.735,0,w*0.03,h*0.5);x.fillRect(w*0.235,0,w*0.03,h*0.5);
    for(const cx of [0,w*0.5,w]){x.fillStyle=_hex(acc);x.beginPath();x.moveTo(cx-w*0.2,h*0.72);x.lineTo(cx+w*0.16,h*0.5);x.lineTo(cx+w*0.2,h*0.6);x.lineTo(cx-w*0.16,h*0.82);x.fill();
      x.fillStyle=_hex(acc2);x.beginPath();x.moveTo(cx-w*0.2,h*0.86);x.lineTo(cx+w*0.2,h*0.64);x.lineTo(cx+w*0.2,h*0.69);x.lineTo(cx-w*0.2,h*0.91);x.fill();
      if(brand){x.fillStyle=(base&0xffffff)>0x888888?'#111':'#fff';x.font='900 30px Arial Black, Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(brand,cx,h*0.44,w*0.22);}}});
  KIT_TEX.set(key,t);return t;}
function helmetLook(d){let hs=0;for(const ch of String(d.name))hs=(hs*31+ch.charCodeAt(0))>>>0;const n=NAT[d.nat]||NAT.AIN,F=FLAG[d.nat]||[n[0],0xffffff,n[1]];
  const base=[0x121214,0xf2f2f2,0x2b2d33,n[0],0x121214][hs%5],acc=base===n[0]?n[1]:(hs>>3)%2?n[0]:F[2],acc2=(base===0xf2f2f2)?0x121214:0xffffff;
  return{base,acc,tex:helmetTex(d.name,base,acc,acc2,HBRAND[d.helmetBrand]||'')};}
function buildRiderMesh(o){
  const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);
  const std=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.7:r,metalness:m||0,emissive:o.emis||0x000000});
  const bk=o.bike;
  const kit=o.kit,mJ=kit?std(0xffffff,0.8):std(o.jersey,0.8),mJ2=std(o.helmetAcc!=null?o.helmetAcc:o.helmet,0.6),mP=std(o.pants||0x222228,0.85),mH=std(o.helmet,0.35,0.1),mF=std(bk?bk.frame:o.frame,0.35,0.5),mA=std(bk?bk.acc:o.rim,0.4,0.4),
    mT=std(0x141414,0.95),mM=std(0x9a9ea6,0.3,0.9),mG=std(0x111111,0.8),mV=std(0x0a0a0a,0.15,0.2);
  const P=(x,y,z)=>new V3(x,y,z);
  const tube=(a,b,r,m,parent)=>{const t=new THREE.Mesh(unitCyl,m);setLimb(t,a,b,r);(parent||inner).add(t);return t;};
  // TU BICI (foto real): cuadro Meybo morado metálico, horquilla plateada→negra, aros morados con rayos negros y niples dorados,
  // potencia y pedales dorados, manubrio negro, puños café, bielas plateadas, plato negro
  const MB=o.myBike,mGold=std(0xd6a83a,0.3,0.85),mSilver=std(0xd0d4da,0.25,0.9),mBar=std(0x18181b,0.4,0.6),mGrip=std(0x7a4a2a,0.85),mBlk=std(0x121214,0.5,0.4);
  if(MB){mA.color.setHex(0x7a2be0);mA.roughness=0.3;mA.metalness=0.55;mF.roughness=0.22;mF.metalness=0.65;}
  // ruedas
  const wheels=[];
  for(const z of [0.52,-0.5]){const w=new THREE.Group();w.position.set(0,0.27,z);
    const ti=new THREE.Mesh(tireGeo,mT);ti.rotation.y=Math.PI/2;w.add(ti);const ri=new THREE.Mesh(rimGeo,mA);ri.rotation.y=Math.PI/2;w.add(ri);
    w.add(new THREE.LineSegments(spokeGeo,new THREE.LineBasicMaterial({color:MB?0x1a1a1a:0xb0b4bc})));
    if(MB){const ng=new THREE.Mesh(new THREE.TorusGeometry(0.205,0.006,4,36),mGold);ng.rotation.y=Math.PI/2;w.add(ng);}   // niples dorados
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.12,10),mM);hub.rotation.z=Math.PI/2;w.add(hub);
    if(z>0){const disc=new THREE.Mesh(new THREE.TorusGeometry(0.075,0.008,4,20),mM);disc.rotation.y=Math.PI/2;disc.position.x=-0.06;w.add(disc);}
    inner.add(w);wheels.push(w);}
  // cuadro
  const HT1=P(0,0.63,-0.37),HT2=P(0,0.79,-0.41),BB=P(0,0.30,0.02),ST=P(0,0.72,0.24),RA=P(0,0.27,0.52);
  tube(HT1,HT2,0.028,mF);tube(P(0,0.75,-0.39),ST,0.022,mF);tube(P(0,0.67,-0.38),BB,0.03,mF);tube(BB,ST,0.024,mF);
  for(const x of [-0.06,0.06]){tube(P(x,0.30,0.04),P(x,0.27,0.52),0.014,mF);tube(P(x*0.8,0.70,0.23),P(x,0.27,0.52),0.012,mF);
    if(MB){const mid=P(x*0.9,0.47,-0.43);tube(P(x*0.8,0.63,-0.37),mid,0.018,mSilver);tube(mid,P(x,0.27,-0.5),0.016,mBlk);}else tube(P(x*0.8,0.63,-0.37),P(x,0.27,-0.5),0.016,mF);}
  tube(ST,P(0,0.86,0.29),0.014,mM);const seat=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.05,0.24),mG);seat.position.set(0,0.88,0.3);seat.rotation.x=0.18;inner.add(seat);
  // manubrio
  const mBr=MB?mBar:mM;if(MB){const st=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.06,0.1),mGold);st.position.set(0,0.82,-0.44);inner.add(st);}else tube(HT2,P(0,0.84,-0.46),0.02,mM);
  tube(P(-0.36,1.02,-0.47),P(0.36,1.02,-0.47),0.012,mBr);
  for(const x of [-1,1]){tube(P(x*0.11,0.84,-0.46),P(x*0.3,1.02,-0.47),0.012,mBr);tube(P(x*0.25,1.02,-0.47),P(x*0.37,1.02,-0.47),0.019,MB?mGrip:mG);}
  tube(P(-0.18,0.93,-0.465),P(0.18,0.93,-0.465),0.01,mBr);
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(0.24,0.2),new THREE.MeshStandardMaterial({map:MB?myPlateTex():textTex(o.plate||'00','#f4f4f0','#111',128,104),roughness:0.6,side:THREE.DoubleSide}));plate.position.set(0,0.92,-0.52);plate.rotation.x=-0.15;inner.add(plate);
  // calcomanía de la marca en el tubo inferior
  if(bk){const dt=textTex(bk.brand,'rgba(0,0,0,0)',('#'+bk.acc.toString(16).padStart(6,'0')),512,96,'900 70px Arial Black, Arial');
    for(const sx of [-1,1]){const d=new THREE.Mesh(new THREE.PlaneGeometry(0.36,0.065),new THREE.MeshBasicMaterial({map:dt,transparent:true,side:THREE.DoubleSide}));
      d.position.set(sx*0.033,0.485,-0.18);d.rotation.set(0,sx*Math.PI/2,0);d.rotateZ(sx*Math.atan2(0.37,0.4));if(MB)d.scale.set(1.15,1.5,1);inner.add(d);}
    if(MB){const stT=canvasTex(256,32,(x,w,h)=>{x.fillStyle='#ff8f9e';for(let i=0;i<5;i++)x.fillRect(150+i*18,4,8,h-8);x.fillRect(10,10,110,12);});
      for(const sx of [-1,1]){const d=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.04),new THREE.MeshBasicMaterial({map:stT,transparent:true,side:THREE.DoubleSide}));
        d.position.set(sx*0.025,0.735,-0.08);d.rotation.set(0,sx*Math.PI/2,0);d.rotateZ(-sx*Math.atan2(0.03,0.63));inner.add(d);}}}
  // bielas y pedales
  const crank=new THREE.Group();crank.position.copy(BB);inner.add(crank);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.095,0.012,4,24),MB?mBlk:mM);ring.rotation.y=Math.PI/2;ring.position.x=0.07;crank.add(ring);
  // biela de 175 mm en la misma fase que las piernas (poseBody): con crank=0 quedan horizontales, el pie derecho adelante
  crank.userData.peds=[];
  for(const sd of [-1,1]){const arm=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.03,0.175),MB?mSilver:mM);arm.position.set(sd*0.09,0,-sd*0.0875);crank.add(arm);
    const ped=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.02,0.09),MB?mGold:mG);ped.position.set(sd*0.14,0,-sd*0.175);crank.add(ped);crank.userData.peds.push(ped);}
  // piloto: muñeco articulado de diseño propio (casco grande, equipo acolchado, proporciones de caricatura deportiva)
  const nBike=inner.children.length;
  if(kit){mJ.map=kitTex(kit,o.jersey,o.jersey2,'torso');}
  const mJu=kit?Object.assign(std(0xffffff,0.8),{map:kitTex(kit,o.jersey,o.jersey2,'upper')}):mJ,mJl=kit?Object.assign(std(0xffffff,0.8),{map:kitTex(kit,o.jersey,o.jersey2,'lower')}):mJ;
  const mSk=std(0x111114,0.9),mPad=std(0x1c1c22,0.6),mStr=std(o.helmet,0.5),mSh=std(0xf2f2f2,0.5),mSole=std(0x111111,0.9);
  const C=m=>{const t=new THREE.Mesh(unitCyl,m);inner.add(t);return t;},Sph=(m,r)=>{const t=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);inner.add(t);return t;};
  const rig={
    torso:C(mJ),chest:Sph(mJ,0.17),belly:Sph(mP,0.165),neck:C(mSk),
    helmet:new THREE.Group(),
    arms:[-1,1].map(x=>({x,up:C(mJu),lo:C(mJl),sh:Sph(mJu,0.085),el:Sph(mPad,0.06),gl:new THREE.Mesh(new THREE.BoxGeometry(0.085,0.075,0.1),mG)})),
    legs:[-1,1].map(x=>({x,th:C(mP),sh:C(mP),hip:Sph(mP,0.095),kn:Sph(mPad,0.075),shoe:new THREE.Group()}))};
  for(const A of rig.arms)inner.add(A.gl);
  // casco integral grande con antiparras, franja y visera
  const H=rig.helmet;inner.add(H);
  const mHs=o.helmetTex?Object.assign(std(0xffffff,0.3,0.1),{map:o.helmetTex}):mH;
  const shell=new THREE.Mesh(new THREE.SphereGeometry(0.19,24,16),mHs);shell.scale.set(0.95,1,1.15);H.add(shell);
  const chin=new THREE.Mesh(new THREE.CapsuleGeometry(0.075,0.12,4,10),mH);chin.rotation.z=Math.PI/2;chin.position.set(0,-0.12,-0.15);H.add(chin);
  if(!o.helmetTex){const stripe=new THREE.Mesh(new THREE.SphereGeometry(0.192,20,8,0,Math.PI*2,0.25,0.35),mStr);stripe.scale.set(0.96,1,1.13);H.add(stripe);}
  // visera larga atornillada (típica de BMX), rejilla de la mentonera, boca y ventilaciones de la frente
  const peak=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.02,0.22),mJ2);peak.position.set(0,0.135,-0.2);peak.rotation.x=-0.22;H.add(peak);
  for(const sx of [-1,1]){const sc=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.012,8),mM);sc.rotation.z=Math.PI/2;sc.position.set(sx*0.175,0.1,-0.12);H.add(sc);}
  const mGr=std(0x0c0c0e,0.6,0.3);const grl=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.05,0.02),mGr);grl.position.set(0,-0.115,-0.235);H.add(grl);
  for(const sx of [-1,1]){const cv=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.025,0.02),mGr);cv.position.set(sx*0.085,-0.1,-0.215);cv.rotation.y=sx*0.5;H.add(cv);}
  for(const sx of [-1,0,1]){const tv=new THREE.Mesh(new THREE.BoxGeometry(0.028,0.012,0.05),mGr);tv.position.set(sx*0.05,0.17,-0.1);tv.rotation.x=-0.6;H.add(tv);}
  const gog=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.075,0.05),mV);gog.position.set(0,0.02,-0.2);H.add(gog);
  const gogF=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.09,0.035),std(o.goggle||0xffffff,0.4));gogF.position.set(0,0.02,-0.18);H.add(gogF);
  const strap=new THREE.Mesh(new THREE.TorusGeometry(0.188,0.012,4,24),std(0x111111,0.6));strap.rotation.x=Math.PI/2;strap.scale.set(1,1.12,1);strap.position.y=0.02;H.add(strap);
  if(o.female){const hc=[0x2a1a10,0x6a4a2a,0xc9a060,0x111111][(o.plate||'0').length%4];const pt=new THREE.Mesh(new THREE.CapsuleGeometry(0.05,0.24,4,8),std(hc,0.9));pt.position.set(0,-0.13,0.22);pt.rotation.x=0.55;H.add(pt);}
  // número en la espalda
  const back=new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.17),new THREE.MeshBasicMaterial({map:o.backName?backTex(o.backName,o.plate):textTex(o.plate||'00','rgba(0,0,0,0)','#ffffff',128,104),transparent:true,side:THREE.DoubleSide,depthWrite:false}));inner.add(back);rig.back=back;
  // zapatillas gruesas
  for(const L of rig.legs){const sh=L.shoe;const up=new THREE.Mesh(new THREE.CapsuleGeometry(0.055,0.14,4,8),mSh);up.rotation.x=Math.PI/2;up.position.set(0,0.035,-0.02);sh.add(up);
    const so=new THREE.Mesh(new THREE.BoxGeometry(0.105,0.03,0.26),mSole);so.position.set(0,-0.01,-0.02);sh.add(so);inner.add(sh);}
  const legs=rig.legs;
  // la bici y el cuerpo son piezas separadas: en una caída cada una sale por su lado
  const bikeP=new THREE.Group(),bikeG=new THREE.Group(),bodyP=new THREE.Group(),bodyG=new THREE.Group();
  bikeP.position.set(0,0.45,0);bikeG.position.set(0,-0.45,0);bodyP.position.set(0,1.1,0);bodyG.position.set(0,-1.1,0);
  bikeP.add(bikeG);bodyP.add(bodyG);bikeP.rotation.order='YXZ';bodyP.rotation.order='YXZ';
  const kids=inner.children.slice();kids.forEach((c,i)=>{inner.remove(c);(i<nBike?bikeG:bodyG).add(c);});inner.add(bikeP,bodyP);
  mergeStatic(bikeG,[...wheels,crank]);
  inner.traverse(m=>{if(m.isMesh){m.castShadow=true;}});
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tagTex(o.tag,o.tagCol||'#fff'),depthTest:true,transparent:true}));tag.scale.set(2.7,0.51,1);tag.position.set(0,2.45,0);g.add(tag);
  g.scale.setScalar(o.scale||1);g.rotation.order='YXZ';scene.add(g);
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(0.9,1.7),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  blob.rotation.x=-Math.PI/2;blob.position.y=0.02;blob.renderOrder=1;g.add(blob);
  if(o.female)g.scale.setScalar(0.96);
  return{g,inner,legs,tag,mJ,wheels,crank,dist:0,bikeP,bodyP,blob,rig,pose:{hy:1.03,hz:0.1,ta:0.62,arm:0,roll:0,rock:0,pitch:0,whip:0}};
}
// une las piezas estáticas (cuadro, piloto) por material para dibujar mucho menos
function mergeStatic(root,skip){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();const groups=new Map(),rm=[];
  const skipSet=new Set(skip);
  root.traverse(o=>{if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial)return;let q=o;while(q&&q!==root){if(skipSet.has(q))return;q=q.parent;}
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(g);rm.push(o);});
  for(const o of rm)o.parent.remove(o);
  for(const [mat,gs] of groups){let n=0;for(const g of gs)n+=g.attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let k=0;
    for(const g of gs){pos.set(g.attributes.position.array,k*3);nor.set(g.attributes.normal.array,k*3);k+=g.attributes.position.count;g.dispose();}
    const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(pos,3));mg.setAttribute('normal',new THREE.BufferAttribute(nor,3));root.add(new THREE.Mesh(mg,mat));}}
const _hip=new V3(),_pd=new V3(),_mid=new V3(),_cw=new V3(),_a=new V3(),_b=new V3(),_c=new V3(),_gp=new V3(),_kn=new V3(),_el=new V3(),_sh=new V3(),_hp=new V3(),_pole=new V3(),_ft=new V3();
// IK de dos huesos (hombro→codo→mano, cadera→rodilla→pie) doblando hacia un polo
function ik2(A,B,l1,l2,pole,out){const d=_a.subVectors(B,A);const L=Math.min(Math.max(d.length(),0.05),l1+l2-0.001);d.normalize();
  const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));_b.copy(pole).sub(A);_b.addScaledVector(d,-_b.dot(d));if(_b.lengthSq()<1e-6)_b.set(0,0,-1);_b.normalize();
  return out.copy(A).addScaledVector(d,x).addScaledVector(_b,h);}
const GRIP=[new V3(-0.31,1.02,-0.47),new V3(0.31,1.02,-0.47)];
// punto de la bici (en su marco) llevado al marco del piloto, respetando el giro de la bici (whip, balanceo)
function bikePt(rm,p,out,fixed){out.copy(p);if(fixed)return out;out.y-=0.45;out.applyEuler(rm.bikeP.rotation);return out.add(rm.bikeP.position);}
/* ---- FASE 3 · movimiento del cuerpo y de la bici (técnica de salto, absorción, bombeo, inclinación) ---- */
function riderMotion(r,dt){let m=r.mo;if(!m)m=r.mo={bp:0,comp:0,compV:0,pump:0,pre:0,tAir:0,ext:0,lastT:-1};
  if(m.lastT===time)return m;m.lastT=time;dt=Math.min(dt,0.05);
  const hg=TR.h(r.s),sl=TR.dh(r.s);
  let bpT=0,preT=0,extT=0;
  if(r.air){m.tAir+=dt;
    const dy=Math.max(0,r.y-hg),tl=(r.vy+Math.sqrt(Math.max(0,r.vy*r.vy+2*G*dy)))/G;   // tiempo estimado hasta tocar el piso
    if(m.tAir<0.28)bpT=0.16;                       // tirón: la bici sube hacia el pecho, frente arriba
    else if(tl>0.38)bpT=0.06;                      // vuelo: bici debajo del cuerpo, rodillas recogidas
    else{bpT=-0.09;extT=1;}                        // antes de tocar: estira los brazos y baja el frente hacia la bajada
  }else{m.tAir=0;
    const l=TR.nextLip(r.s),dl=l==null?1e9:l-r.s;
    if(r.crashT<=0&&r.v>6&&dl<Math.min(4.5,r.v*0.3)&&dl>0.05&&sl>0.12)preT=1;   // llegando al labio: cadera atrás y frente liviano (como en tus videos)
  }
  m.bp+=(bpT-m.bp)*Math.min(1,dt*(r.air?9:14));m.pre+=(preT-m.pre)*Math.min(1,dt*(preT?14:6));m.ext+=(extT-m.ext)*Math.min(1,dt*10);
  // compresión del cuerpo: resorte que reacciona al aterrizaje y a la curvatura del terreno (rollers, fondos, crestas)
  let cT=0;if(!r.air&&r.crashT<=0){const an=r.v*r.v*TR.d2h(r.s);cT=clamp(an/22,-0.35,0.6);}
  m.compV+=(110*(cT-m.comp)-15*m.compV)*dt;m.comp+=m.compV*dt;m.comp=clamp(m.comp,-0.5,1.3);
  // bombeo: en la cara se encoge, en la bajada se estira empujando la bici
  let pT=0;if(!r.air&&!r.pedaling&&r.s>25&&r.crashT<=0&&Math.abs(sl)>0.05)pT=clamp(sl*3.2,-1,1);
  m.pump+=(pT-m.pump)*Math.min(1,dt*11);
  return m;}
function motionLand(r,vn){const m=r.mo;if(!m)return;m.compV+=clamp(vn,0,9)*0.42;m.bp=Math.min(m.bp,0);}
function poseBody(rm,r,dt,crash){const R=rm.rig,P=rm.pose;if(!R)return;
  // postura objetivo según lo que hace el piloto
  let hy=1.04,hz=0.1,ta=0.62,arm=0;
  if(crash){hy=1.0;ta=0.9;}
  else if(r.air){hy=r.ctl&&r.ctl.absorb?0.88:0.97;hz=0.14;ta=0.74;arm=0.35;}     // en el aire: recogido, rodillas al pecho
  else if(r.manual){hy=0.95;hz=0.32;ta=0.42;arm=-0.25;}                           // manual: cadera atrás, brazos estirados
  else if(r.ctl&&r.ctl.absorb){hy=0.86;hz=0.2;ta=0.86;arm=0.5;}                   // pump / absorber
  else if(r.pedaling){hy=1.13;hz=-0.03;ta=0.5;arm=0.1;}                           // de pie pedaleando, cuerpo adelante
  if(r.popT>0){hy=1.18;ta=0.46;}                                                  // extensión al despegar
  const mo=!crash&&r.mo;
  if(mo){hy-=mo.comp*0.2+mo.pump*0.09+mo.pre*0.05;ta+=mo.comp*0.22+mo.pump*0.14;arm+=mo.comp*0.45+mo.pump*0.35;hz+=mo.pre*0.14-mo.pump*0.04;   // absorbe / bombea / cadera atrás antes del labio
    if(mo.ext>0.01){hy+=mo.ext*0.07;arm-=mo.ext*0.45;ta-=mo.ext*0.1;}}           // empuja la bici hacia la bajada antes de aterrizar
  const k=crash?1:1-Math.exp(-dt*11);P.hy+=(hy-P.hy)*k;P.hz+=(hz-P.hz)*k;P.ta+=(ta-P.ta)*k;P.arm+=(arm-P.arm)*k;
  // sprint de pie: la bici va de lado a lado al ritmo del pedal y el cuerpo compensa
  const rockT=!crash&&!r.air&&r.pedaling?Math.sin(r.crank)*0.14*clamp(r.v/6,0.4,1):0;P.rock+=(rockT-P.rock)*Math.min(1,dt*14);
  if(!crash)rm.bikeP.rotation.set(mo?mo.bp:0,P.whip,P.rock+P.whip*0.55+(P.blean||0));   // la bici se inclina un poco más que el cuerpo en las curvas
  const H=_hip.set(-P.rock*0.22,P.hy,P.hz),ta2=P.ta,S=_c.set(H.x-P.rock*0.12,H.y+Math.cos(ta2)*0.5,H.z-Math.sin(ta2)*0.5);
  // torso, cabeza y número
  setLimb(R.torso,H,S,0.15);R.torso.scale.x=0.2;R.belly.position.copy(H);R.belly.scale.set(1.15,0.8,1);
  R.chest.position.set(S.x,S.y-0.06,S.z+0.02);R.chest.scale.set(1.25,0.9,0.95);
  const HD=_mid.set(S.x,S.y+0.25,S.z-0.12-Math.sin(ta2)*0.05);setLimb(R.neck,S,HD,0.055);R.helmet.position.copy(HD);
  R.helmet.rotation.set(Math.max(0,ta2-0.55)*0.55,-P.whip*0.3,P.rock*0.35);
  R.back.position.set(S.x+(H.x-S.x)*0.4,S.y+(H.y-S.y)*0.4+0.02,S.z+(H.z-S.z)*0.4+0.16);R.back.rotation.set(-(Math.PI/2-ta2),0,0);
  // brazos al manubrio (IK)
  for(const A of R.arms){_sh.set(S.x+A.x*0.2,S.y-0.03,S.z+0.01);A.sh.position.copy(_sh);
    bikePt(rm,GRIP[A.x<0?0:1],_gp,crash);_pole.set(_sh.x+A.x*0.4,_sh.y-0.25-P.arm*0.25,_sh.z+0.2);
    ik2(_sh,_gp,0.31,0.3,_pole,_el);setLimb(A.up,_sh,_el,0.062);setLimb(A.lo,_el,_gp,0.052);A.el.position.copy(_el);A.gl.position.copy(_gp);A.gl.rotation.copy(rm.bikeP.rotation);}
  // piernas a los pedales (IK), rodillas hacia adelante
  for(const L of R.legs){const ph=(r.crank||0)+(L.x>0?0:Math.PI);bikePt(rm,_ft.set(L.x*0.14,0.30-Math.sin(ph)*0.175,0.02-Math.cos(ph)*0.175),_pd,crash);
    _hp.set(H.x+L.x*0.11,H.y-0.04,H.z);L.hip.position.copy(_hp);_pole.set(_hp.x+L.x*0.06,_hp.y,_hp.z-1);
    ik2(_hp,_pd,0.46,0.46,_pole,_kn);setLimb(L.th,_hp,_kn,0.075);setLimb(L.sh,_kn,_pd,0.06);L.kn.position.set(_kn.x,_kn.y,_kn.z-0.03);
    L.shoe.position.set(_pd.x,_pd.y+0.035,_pd.z);L.shoe.rotation.copy(rm.bikeP.rotation);}}
function crashLegs(rm){poseBody(rm,{air:false,ctl:{},crank:0.8,v:0,pedaling:false},0.016,true);}
function poseCrash(rm,r){const c=r.cr;
  surf(c.s0,c.u0,TR.h(c.s0),rm.g.position);rm.g.rotation.set(0,-c.psi0-Math.PI/2,0);rm.inner.rotation.set(0,0,0);rm.inner.position.set(0,0,0);rm.g.updateMatrixWorld(true);
  for(const [P,o,lo,hi] of [[rm.bikeP,c.b,0.12,0.45],[rm.bodyP,c.p,0.2,1.1]]){const up=Math.abs(Math.cos(o.rz)*Math.cos(o.rx));surf(o.s,o.u,TR.h(o.s)+o.h+lo+(hi-lo)*up,_cw);rm.g.worldToLocal(_cw);P.position.copy(_cw);
    P.rotation.set(o.rx,-(TR.psi(o.s)-c.psi0)+o.ry,o.rz);}
  if(!rm.legsCrash){rm.legsCrash=true;crashLegs(rm);}
  rm.tag.material.opacity=0;rm.blob.visible=false;}
function poseRider(rm,r,t){
  if(r.cr){poseCrash(rm,r);return;}const mo=riderMotion(r,1/60);rm.blob.visible=!r.air;
  if(rm.legsCrash){rm.legsCrash=false;rm.bikeP.position.set(0,0.45,0);rm.bikeP.rotation.set(0,0,0);rm.bodyP.position.set(0,1.1,0);rm.bodyP.rotation.set(0,0,0);}
  const s=r.s,h=r.air?r.y:TR.h(s);surf(s,r.u,h,rm.g.position);
  const pt=r.air?(r.isPlayer?r.ap:Math.atan2(r.vy,Math.max(1,r.vx))*0.7):Math.atan(TR.dh(s));rm.pose.pitch+=(pt-rm.pose.pitch)*0.35;const pitch=rm.pose.pitch;
  const dir=TR.dir(s),bk=TR.bank(s);
  let lean=0;const kk=TR.k(s);if(Math.abs(kk)>2e-3&&!r.air&&r.crashT<=0){const Ru=Math.max(3,radAt(s,r.u));lean=Math.sign(kk)*Math.min(0.75,Math.atan(Math.max(0,r.v)**2/(Ru*G)));}
  rm.g.rotation.set(pitch,-TR.psi(s)-Math.PI/2,lean*0.75+dir*bk*0.1-r.lv*0.08);rm.pose.blean=(rm.pose.blean||0)+(lean*0.22-(rm.pose.blean||0))*0.2;
  // manual fluido: la llanta delantera sube suave y se balancea; la trasera siempre en el piso (giro sobre el eje trasero)
  const mt=r.manual&&!r.air?0.26+0.035*Math.sin(t*2.6+(rm.ph||0)):(!r.air?mo.pre*0.1:0);rm.man=(rm.man||0)+(mt-(rm.man||0))*(mt>rm.man?0.09:0.14);
  {const a=rm.man,ca=Math.cos(a),sa=Math.sin(a),py=0.27,pz=0.52;rm.inner.rotation.x=a;rm.inner.position.set(0,py-(py*ca-pz*sa),pz-(py*sa+pz*ca));}
  rm.dist+=Math.max(0,r.v)*0.016*TS;for(const w of rm.wheels)w.rotation.x=-rm.dist/0.27;
  rm.crank.rotation.x=-r.crank;for(const pd of rm.crank.userData.peds)pd.rotation.x=r.crank;   // el pedal gira sobre su eje y queda plano bajo la zapatilla
  // whip: la bici gira de lado en el aire y vuelve antes de aterrizar
  const wt=r.air?(r.whip||0):0;rm.pose.whip+=(wt-rm.pose.whip)*0.18;
  poseBody(rm,r,0.016,false);
}

/* ---- vista en primera persona: tu manubrio (potencia dorada, puños café), guantes, placa #20 y tu rueda morada ---- */
const vmPivot=new THREE.Group();vmPivot.position.set(0,-1.22,-0.75);vmScene.add(vmPivot);const vm=new THREE.Group();vmPivot.add(vm);
const vmHemi=new THREE.HemisphereLight(0xffffff,0x444444,0.9),vmDir=new THREE.DirectionalLight(0xffffff,0.7);vmDir.position.set(0.3,1,0.5);vmScene.add(vmHemi,vmDir);
const vmWheel=new THREE.Group();
(function(){
  const pink=new THREE.MeshLambertMaterial({color:0x7a4a2a}),purple=new THREE.MeshLambertMaterial({color:0x5a1cc4}),gold=new THREE.MeshLambertMaterial({color:0xd6a83a}),silver=new THREE.MeshLambertMaterial({color:0xcfd3d9}),salmon=new THREE.MeshLambertMaterial({color:0xff8f9e}),black=new THREE.MeshLambertMaterial({color:0x151518}),glove=new THREE.MeshLambertMaterial({color:0x1b1b22}),gloveP=new THREE.MeshLambertMaterial({color:0xff4fb3});
  const P=(x,y,z)=>new V3(x,y,z);const tube=(a,b,r,m)=>{const t=new THREE.Mesh(unitCyl,m);setLimb(t,a,b,r);vm.add(t);return t;};
  tube(P(-0.38,0,0),P(0.38,0,0),0.016,black);
  tube(P(-0.11,-0.24,0.03),P(-0.3,0,0),0.016,black);tube(P(0.11,-0.24,0.03),P(0.3,0,0),0.016,black);
  tube(P(-0.2,-0.1,0.02),P(0.2,-0.1,0.02),0.013,black);
  const stem=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.06,0.13),gold);stem.position.set(0,-0.25,0.02);vm.add(stem);
  for(const s of [-1,1]){tube(P(s*0.25,0,0),P(s*0.39,0,0),0.024,pink);
    const gl=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.07,0.1),glove);gl.position.set(s*0.31,0.015,0.02);vm.add(gl);
    const gs=new THREE.Mesh(new THREE.BoxGeometry(0.112,0.02,0.102),gloveP);gs.position.set(s*0.31,0.045,0.02);vm.add(gs);
    const arm=new THREE.Mesh(unitCyl,glove);setLimb(arm,P(s*0.31,0.02,0.05),P(s*0.42,-0.15,0.6),0.05);vm.add(arm);}
  for(const sx of [-0.05,0.05]){tube(P(sx,-0.27,0.02),P(sx,-0.58,-0.12),0.021,silver);tube(P(sx,-0.58,-0.12),P(sx,-0.88,-0.26),0.02,black);}   // horquilla plateada→negra
  tube(P(0,-0.3,0.08),P(0,-0.75,0.7),0.03,purple);tube(P(0.031,-0.32,0.12),P(0.031,-0.5,0.5),0.006,salmon);tube(P(0,-0.33,0.08),P(0,-0.95,0.5),0.032,purple);
  const plateT=myPlateTex();
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(0.19,0.165),new THREE.MeshBasicMaterial({map:plateT,side:THREE.DoubleSide}));plate.position.set(0,-0.12,-0.08);plate.rotation.x=-0.45;vm.add(plate);
  const rimT=canvasTex(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);x.translate(256,256);x.fillStyle='#7a2be0';x.beginPath();x.arc(0,0,250,0,Math.PI*2);x.arc(0,0,175,0,Math.PI*2,true);x.fill();
    x.strokeStyle='#1a1a1a';x.lineWidth=3;for(let i=0;i<36;i++){const a=i/36*Math.PI*2;x.beginPath();x.moveTo(Math.cos(a)*30,Math.sin(a)*30);x.lineTo(Math.cos(a+0.3)*178,Math.sin(a+0.3)*178);x.stroke();}
    x.fillStyle='#d6a83a';for(let i=0;i<36;i++){const a=i/36*Math.PI*2+0.3;x.beginPath();x.arc(Math.cos(a)*180,Math.sin(a)*180,4,0,Math.PI*2);x.fill();}   // niples dorados
    x.fillStyle='#c8ccd2';x.beginPath();x.arc(0,0,32,0,Math.PI*2);x.fill();
    x.strokeStyle='#fff';x.lineWidth=9;for(const off of [0,Math.PI]){x.beginPath();x.arc(0,0,212,off-0.8,off+0.8);x.stroke();}x.strokeStyle='#7a2be0';x.lineWidth=11;for(const off of [0,Math.PI])for(let k=-3;k<=3;k++){x.beginPath();x.arc(0,0,212,off+k*0.22-0.03,off+k*0.22+0.03);x.stroke();}});
  rimT.anisotropy=8;
  const tire=new THREE.Mesh(new THREE.TorusGeometry(0.255,0.042,8,32),black);tire.rotation.y=Math.PI/2;vmWheel.add(tire);
  const rim=new THREE.Mesh(new THREE.CircleGeometry(0.24,40),new THREE.MeshBasicMaterial({map:rimT,transparent:true,side:THREE.DoubleSide}));rim.rotation.y=Math.PI/2;vmWheel.add(rim);
  vmWheel.position.set(0,-0.9,-0.27);vmWheel.rotation.y=0.35;vm.add(vmWheel);
  vm.position.set(0,-0.36,-0.62);
})();

/* ---- objetos de carrera: nubes de duda, placas impulsivas, sombras ---- */
const doubtTex=canvasTex(256,160,(x,w,h)=>{x.fillStyle='rgba(150,135,200,0.92)';for(const [cx,cy,r] of [[70,95,46],[130,70,58],[190,95,46],[110,110,40],[160,112,40]]){x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();}
  x.fillStyle='#fff';x.font='900 46px Arial Black, Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('¿Y SI…?',w/2,92);});
const padTex=canvasTex(128,128,(x,w,h)=>{x.fillStyle='#ff1f4f';x.fillRect(0,0,w,h);x.fillStyle='#fff';for(let i=0;i<3;i++){x.beginPath();x.moveTo(30,100-i*30);x.lineTo(64,72-i*30);x.lineTo(98,100-i*30);x.lineTo(98,88-i*30);x.lineTo(64,60-i*30);x.lineTo(30,88-i*30);x.fill();}});
let doubts=[],pads=[],shadows=[];
function clearObjs(){for(const d of doubts)scene.remove(d.m);for(const p of pads)scene.remove(p.m);for(const s of shadows)scene.remove(s.rm.g);doubts=[];pads=[];shadows=[];}
function addDoubt(s,u,drop){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:doubtTex,transparent:true}));m.scale.set(2.4,1.5,1);scene.add(m);const d={s,u,y:drop?14:1.1,vy:0,m,alive:true,drop};doubts.push(d);return d;}
function addPad(s,u){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.6),new THREE.MeshBasicMaterial({map:padTex,transparent:true,opacity:0.95}));surf(s,u,TR.h(s)+0.04,m.position);m.rotation.order='YXZ';m.rotation.set(-Math.PI/2+Math.atan(TR.dh(s)),-TR.psi(s)-Math.PI/2,0);
  scene.add(m);return{s,u,m,used:0};}

/* ============================ ESTADO DE LA COMPETENCIA ============================ */
let state='title',stateT=0,time=0,raceT=0,gateT=0,gatePhase=0,greenT=null,falseStart=false,reactShown=false;
let player=null,rivals=[],riders=[],riderMeshes=new Map();
let msgs=[],bannerO=null,shake=0,flash=0,flashC='255,255,255',fovKick=0,endT=0,rank=1,prevRank=1,hint=null,hintT=0,throwT=0,cue=null;
let manualA=0,lean=0,leanV=0,camPitch=0,camRoll=0,camYawOff=0,eye=1.45,crashCam=0,lightning=0,themeName='day',tickAcc=0,stats=null,allDoneT=0;
let airPop=null;let breathT=0,skidT=0,heartT=0,sandCD=0,ANN=null,EVT=null,lastRes=null,bestTime=+store.get('bmx_best_time_'+TRACK_ID,0)||0,trackSel=TRACK_ORDER.indexOf(TRACK_ID),trackBack='title';
let fovBase=clamp(+store.get('bmx_fov',90)||90,70,110);
let assist=clamp(+store.get('bmx_assist',1)||0,0,2);if(store.get('bmx_assist',null)===null)assist=1;
const ASSIST=['SIN AYUDA (PRO)','AYUDA MEDIA','AYUDA COMPLETA'];
const ASSIST_DESC=['Tú controlas todo: pedal, cuerpo y línea.','Avisos de salto y de peralte. La línea la manejas tú.','Además pedalea solo: tú marcas la línea y bajas el cuerpo en los saltos.'];
function msg(t,c,size){msgs.push({t,c:c||'#fff',life:1.8,size:size||16});if(msgs.length>4)msgs.shift();}
function banner(t,sub,c,dur){bannerO={t,sub,c:c||'#fff',life:dur||2,dur:dur||2};}

// reflejos del entorno: el cielo del tema se convierte en un mapa de luz (PMREM) que usan los materiales con brillo (bici, casco, carteles)
let envRT=null,pmremG=null;
function envIntensity(root){root.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial&&!m.userData.envI){m.userData.envI=1;m.envMapIntensity=m.metalness>0.3?0.9:0.45;}});}
function updateEnv(){try{if(!pmremG)pmremG=new THREE.PMREMGenerator(renderer);const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,16),sky.material));
  if(envRT)envRT.dispose();envRT=pmremG.fromScene(es,0.04);scene.environment=envRT.texture;envIntensity(scene);}catch(e){scene.environment=null;}}
function applyTheme(n){themeName=n;const T=THEMES[n];skyU.top.value.setHex(T.top);skyU.hor.value.setHex(T.hor);skyU.bot.value.setHex(T.bot);skyU.sunC.value.setHex(T.sunC);skyU.sunD.value.set(...T.sun).normalize();
  hemi.color.setHex(T.hemiS);hemi.groundColor.setHex(T.hemiG);hemi.intensity=T.hemiI;sunL.color.setHex(T.dirC);sunL.intensity=T.dirI;
  if(T.night)sunDirV.set(0.2,1,0.15).normalize();else sunDirV.set(T.sun[0],Math.max(0.3,T.sun[1]),T.sun[2]).normalize();sunL.position.copy(sunDirV).multiplyScalar(150);sunL.target.position.set(0,0,0);
  scene.fog.color.setHex(T.hor);scene.fog.near=T.fog[0];scene.fog.far=T.fog[1];stars.visible=T.night;rain.m.visible=false;
  glowSprites.forEach(s=>s.visible=T.night);lampHeads.forEach(l=>l.material.color.setHex(T.night?0xfffbe0:0xcccccc));
  vmHemi.color.setHex(T.hemiS);vmHemi.groundColor.setHex(T.hemiG);vmHemi.intensity=T.hemiI+0.15;vmDir.color.setHex(T.dirC);setBanners(n);
  sunGlow.visible=arcade&&!T.night;updateEnv();cloudTheme(T);
  if(arcade&&!T.night){sunDirV.set(0.62,0.42,-0.42).normalize();sunL.position.copy(sunDirV).multiplyScalar(150);skyU.sunD.value.copy(sunDirV);skyU.sunC.value.setHex(0xfff0d8);const B=LPB();hemi.intensity=1.05;hemi.color.setHex(0xe9e4ff);hemi.groundColor.setHex(B.hemiG);sunL.intensity=1.15;sunL.color.setHex(0xfff0dc);
    skyU.top.value.setHex(B.top);skyU.hor.value.setHex(B.hor);skyU.bot.value.setHex(B.hor);scene.fog.color.setHex(B.hor);scene.fog.near=70;scene.fog.far=620;}
  if(typeof lpWorld!=='undefined'&&lpWorld)lpWorld.visible=arcade&&!T.night;}

/* ---- mundo LOW-POLY: cerros facetados alrededor de la pista, pinos/cactus, nubes de polígonos ---- */
const LP_BIOME={santiago:'desert',sarrians:'golden',rio:'golden',beijing:'golden'};
const BIOMES={green:{top:0x4d79dc,hor:0xb4b2d6,hemiG:0x58703a,a:0x5f8a3a,b:0x47702c,c:0x7d9a4a,rock:0xb9b6c4,tree:'pine'},
  golden:{top:0x5a7fd8,hor:0xc8b8cc,hemiG:0x8a7040,a:0xc2a35a,b:0x9a8a48,c:0x7b8a44,rock:0xc9bfb0,tree:'mix'},
  desert:{top:0x6a82d0,hor:0xcdb8c0,hemiG:0x9a7444,a:0xd9a865,b:0xc48d52,c:0xe6bb78,rock:0xd8c3a0,tree:'cactus'}};
const LPB=()=>BIOMES[LP_BIOME[TRACK_ID]||'green'];
let lpWorld=null;scene.add(sunGlow);
(function buildLowPoly(){const B=LPB(),grp=new THREE.Group();lpWorld=grp;grp.visible=false;
  const cx=bbox.cx,cz=bbox.cz,R0=Math.max(bbox.x1-bbox.x0,bbox.z1-bbox.z0)*0.5+75,R1=R0+520;
  const hsh=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v);};
  const noise=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),w=zf*zf*(3-2*zf);
    const a=hsh(xi,zi),b=hsh(xi+1,zi),c=hsh(xi,zi+1),d=hsh(xi+1,zi+1);return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w;};
  const hAt=(x,z)=>{const r=Math.hypot(x-cx,z-cz),t=clamp((r-R0)/180,0,1);const n=noise(x/90,z/90)*0.6+noise(x/35,z/35)*0.3+noise(x/14,z/14)*0.1;
    return -0.3+t*t*(18+n*95)+(r>R0-30?n*3*clamp((r-R0+30)/30,0,1):0);};
  // malla irregular (anillos con ruido) para que las caras se vean como en un modelo low-poly
  const NA=72,NR=26,pts=[];for(let j=0;j<=NR;j++){const r=(R0-40)+(R1-R0+40)*Math.pow(j/NR,1.5);const row=[];for(let i=0;i<NA;i++){const a=(i+(j%2)*0.5)/NA*Math.PI*2+(hsh(i,j)-0.5)*0.05;
    const rr=r+(hsh(j,i)-0.5)*14;const x=cx+Math.cos(a)*rr,z=cz+Math.sin(a)*rr;row.push([x,hAt(x,z),z]);}pts.push(row);}
  const pos=[],col=[],c=new THREE.Color(),ca=new THREE.Color(B.a),cb=new THREE.Color(B.b),cc=new THREE.Color(B.c),cr=new THREE.Color(B.rock);
  const tri=(p1,p2,p3)=>{pos.push(...p1,...p2,...p3);const y=(p1[1]+p2[1]+p3[1])/3,k=hsh(p1[0]+p2[2],p3[0]);
    c.copy(ca).lerp(k<0.5?cb:cc,k);if(y>70)c.lerp(cr,clamp((y-70)/35,0,0.85));c.offsetHSL(0,0,(k-0.5)*0.05);for(let q=0;q<3;q++)col.push(c.r,c.g,c.b);};
  for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const i2=(i+1)%NA,a=pts[j][i],b=pts[j][i2],d=pts[j+1][i],e=pts[j+1][i2];
    if(j%2===0){tri(a,d,b);tri(b,d,e);}else{tri(a,e,b);tri(a,d,e);}}
  // suelo plano bajo la pista
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const hills=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));hills.receiveShadow=true;hills.userData.lpKeep=true;grp.add(hills);
  // árboles / cactus instanciados
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new V3(),P=new V3();
  const place=(n,geo,mat,minS,maxS)=>{const im=new THREE.InstancedMesh(geo,mat,n);let k=0,tries=0;while(k<n&&tries<n*20){tries++;const a=Math.random()*Math.PI*2,r=R0+10+Math.pow(Math.random(),1.6)*330;
      const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=hAt(x,z);if(y>62)continue;const s2=rnd(minS,maxS);P.set(x,y-0.3,z);e.set(0,Math.random()*6,0);q.setFromEuler(e);sc.set(s2,s2*rnd(0.85,1.3),s2);m4.compose(P,q,sc);im.setMatrixAt(k++,m4);}
    im.count=k;im.castShadow=true;im.userData.lpKeep=true;grp.add(im);};
  if(B.tree!=='cactus'){const tg=new THREE.ConeGeometry(1.6,6,5);tg.translate(0,4,0);const tr=new THREE.CylinderGeometry(0.25,0.3,1.2,5);tr.translate(0,0.6,0);
    place(B.tree==='mix'?160:340,tg,new THREE.MeshLambertMaterial({color:B.tree==='mix'?0x6b7a3a:0x3f5f2a,flatShading:true}),0.8,1.9);
    place(B.tree==='mix'?160:340,tr,new THREE.MeshLambertMaterial({color:0x6a4a32,flatShading:true}),0.8,1.9);}
  else{const cg=new THREE.CylinderGeometry(0.35,0.4,4,6);cg.translate(0,2,0);place(140,cg,new THREE.MeshLambertMaterial({color:0x6f8a4a,flatShading:true}),0.7,1.5);
    const rg=new THREE.DodecahedronGeometry(1.4,0);place(120,rg,new THREE.MeshLambertMaterial({color:B.rock,flatShading:true}),0.6,2.2);}
  // nubes de polígonos planas
  const cm=new THREE.MeshLambertMaterial({color:0xfff4ec,flatShading:true,emissive:0x8a7a8a});
  for(let i=0;i<14;i++){const cg=new THREE.ConeGeometry(rnd(14,30),rnd(3,6),3+Math.floor(Math.random()*2));const m=new THREE.Mesh(cg,cm);m.userData.lpKeep=true;const a=Math.random()*Math.PI*2,r=rnd(160,480);
    m.position.set(cx+Math.cos(a)*r,rnd(70,130),cz+Math.sin(a)*r);m.rotation.set(Math.PI,Math.random()*6,rnd(-0.08,0.08));m.scale.set(1,1,rnd(0.35,0.6));grp.add(m);}
  scene.add(grp);})();
// polvo de polígonos que levantan las ruedas
const PUFFN=70,puffGeo=new THREE.IcosahedronGeometry(0.35,0),puffs=[];let puffI=0;
for(let i=0;i<PUFFN;i++){const m=new THREE.Mesh(puffGeo,new THREE.MeshLambertMaterial({color:0xd9a27a,flatShading:true,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.userData.lpKeep=true;scene.add(m);puffs.push({m,l:0,L:1,v:new V3()});}
function emitPuff(r,big){if(!arcade)return;const P=puffs[puffI];puffI=(puffI+1)%PUFFN;const h=r.air?r.y:TR.h(r.s);surf(r.s-0.55,r.u+rnd(-0.15,0.15),h+0.15,P.m.position);
  const ps=TR.psi(r.s);P.v.set(-Math.cos(ps)*rnd(0.5,2)+rnd(-0.6,0.6),rnd(0.6,1.8)*(big?1.6:1),-Math.sin(ps)*rnd(0.5,2)+rnd(-0.6,0.6));
  P.L=P.l=rnd(0.7,1.2)*(big?1.4:1);P.s=big?rnd(1,1.6):rnd(0.6,1);P.m.material.color.setHex(CUR.dirt).offsetHSL(0,-0.1,0.18);P.m.rotation.set(rnd(0,6),rnd(0,6),0);P.m.visible=true;}
function updPuffs(dt){for(const P of puffs){if(P.l<=0)continue;P.l-=dt;const t=1-P.l/P.L;P.m.position.addScaledVector(P.v,dt);P.v.multiplyScalar(Math.exp(-2*dt));P.v.y-=0.3*dt;
  P.m.scale.setScalar(P.s*(0.6+t*2.2));P.m.rotation.y+=dt*0.8;P.m.material.opacity=0.55*(1-t);if(P.l<=0)P.m.visible=false;}}
let puffT=0;
/* ---- formato de competencia: 32 pilotos → 4 mangas de 8 (3 motos) → 2 semifinales de 8 (3 mangas) → final de 8 ---- */
// Mundial y Red Bull: 3 motos de 8 → semifinal (1 carrera, 8 pilotos) → final.
// Olimpiadas (programa de Tokio 2020 / París 2024): 24 pilotos, cuartos 4×6 a 3 mangas → semifinales 2×8 a 3 mangas → final de 8.
const OLYF=CUR.mode==='olympics',SIZE=OLYF?6:8,ADV=4,MOTO_RUNS=3,SEMI_RUNS=OLYF?3:1;
const GATE_PICK=[4,5,3,6,2,7,1,8];           // orden en que se eligen los carriles
const laneU=l=>HALF-0.55-(l-1)*1.1;           // carril 1 = interior del primer peralte
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
function gauss(){return(Math.random()+Math.random()+Math.random()+Math.random()-2)*0.85;}
let lastHeat=(()=>{try{return JSON.parse(store.get('bmx_lastheat','null'));}catch(e){return null;}})();
let myLvl=clamp(+store.get('bmx_lvl',85)||85,70,100);
// 70 → rivales al 82 %, 100 → rivales al 100 % de su potencia real
const DIFFS=[
  {n:'SÚPER FÁCIL',col:'#7CFFB2',d:'Pedalea solo, guía y avisos en pantalla, aterrizajes muy tolerantes y rivales tranquilos.',assist:2,forgive:2.5,off:-0.14,agg:0,rubber:0,help:true,sand:0},
  {n:'FÁCIL',col:'#b8ff7c',d:'Avisos de salto y del peralte. Rivales que casi no te presionan.',assist:1,forgive:1.6,off:-0.06,agg:0.25,rubber:0.3,help:false,sand:0},
  {n:'NORMAL',col:'#ffd21a',d:'Avisos de salto. Rivales que te persiguen, te cierran y defienden su línea.',assist:1,forgive:1.0,off:-0.01,agg:0.6,rubber:0.65,help:false,sand:0.05},
  {n:'DIFÍCIL',col:'#ff9f40',d:'Sin avisos. Rivales agresivos: se te pegan, te bloquean y te intentan pasar por dentro y por fuera.',assist:0,forgive:0.4,off:0.025,agg:0.85,rubber:0.9,help:false,sand:0.12},
  {n:'PRO',col:'#ff4060',d:'Cero ayudas: sin avisos, sin barra de agarre, sin guías. Solo tú y la bici. Rivales que corren para que NO ganes.',assist:0,forgive:0,off:0.05,agg:1,rubber:1,help:false,sand:0.2}];
let diffIdx=clamp(+store.get('bmx_diff',2)||0,0,4);if(store.get('bmx_diff',null)===null)diffIdx=2;
const DIFF=()=>DIFFS[diffIdx];
const PRO=()=>diffIdx===4&&!(EVT&&EVT.tut);
const diffFactor=()=>clamp(0.955+(myLvl-85)*0.004+DIFF().off,0.82,1.08);
/* ---- categorías (Copa del Mundo UCI: Élite y Sub-23; Junior se corre en el Mundial) ---- */
const CATS=[{id:'ME',n:'ÉLITE HOMBRES',f:false},{id:'WE',n:'ÉLITE MUJERES',f:true},{id:'MU',n:'SUB-23 HOMBRES',f:false},{id:'WU',n:'SUB-23 MUJERES',f:true},{id:'MJ',n:'JUNIOR HOMBRES',f:false},{id:'WJ',n:'JUNIOR MUJERES',f:true}];
let catIdx=clamp(+store.get('bmx_cat',0)||0,0,CATS.length-1);
const CAT=()=>CATS[catIdx];
let wcFmt=store.get('bmx_fmt','real');   // 'real' = formato Copa del Mundo (1 manga + LCQ + eliminatorias) · 'classic' = 3 motos
// en las Olimpiadas solo hay Élite: Sub-23 y Junior corren con la Élite de su género
const evCat=()=>CUR.mode==='olympics'&&catIdx>1?CATS[CAT().f?1:0]:CAT();
function mkRider(row,D,f){return{name:row[0],short:row[1],nat:row[2],plate:row[3],sk:row[4]*D,tech:row[5],react:row[6],bike:{brand:row[7],model:'',frame:row[8],acc:row[9]},helmetBrand:row[10],female:f};}
function newEvent(tut){
  // el nivel de los rivales se ajusta al tuyo (sin perder las diferencias entre ellos)
  const D=diffFactor(),C=evCat();
  const ai=ROSTER[C.id].map(r=>mkRider(r,D,C.f));
  if(!tut&&CUR.mode==='worlds'){newEventWC(ai,C);return;}
  const me={name:'TÚ',short:'TÚ',nat:'ECU',plate:'20',isPlayer:true,sk:1,tech:1,react:0,female:C.f};
  if(tut){EVT={me,groups:[[me]],semis:null,final:null,round:'moto',run:1,pts:new Map([[me,[]]]),tut:true};return;}
  // tu manga: conserva parte de los rivales anteriores y cambia 2-3 (a veces los 7)
  const nR=SIZE-1,prev=(lastHeat||[]).map(n=>ai.find(a=>a.name===n)).filter(Boolean);
  let keep=[];if(prev.length){const k=Math.random()<0.25?nR:2+(Math.random()<0.5?1:0);keep=shuffle(prev.slice()).slice(0,Math.max(0,nR-k));}
  const pool=shuffle(ai.filter(a=>!keep.includes(a)));
  const mine=[me,...keep];while(mine.length<SIZE)mine.push(pool.shift());
  lastHeat=mine.filter(d=>!d.isPlayer).map(d=>d.name);store.set('bmx_lastheat',JSON.stringify(lastHeat));
  const groups=[mine,pool.slice(0,SIZE),pool.slice(SIZE,SIZE*2),pool.slice(SIZE*2,SIZE*3)];
  EVT={me,groups,semis:null,final:null,round:'moto',run:1,pts:new Map(),cat:C};
  for(const h of groups)for(const r of h)EVT.pts.set(r,[]);
}
/* ---- formato real de la Copa del Mundo UCI ----
   Ronda 1: mangas de hasta 8, una sola carrera, los 4 primeros pasan directo.
   LCQ (última oportunidad): el resto, mangas de hasta 8, pasan los 2 primeros.
   Eliminatorias (1/16, 1/8, 1/4, semis): mangas de hasta 8, una carrera, pasan 4 → final de 8.
   Formato clásico: 3 motos por puntos en lugar de Ronda 1 + LCQ. */
const nextPow2=n=>{let k=1;while(k<n)k*=2;return k;};
function snake(list,k){const H=[];for(let i=0;i<k;i++)H.push([]);list.forEach((d,i)=>{const r=Math.floor(i/k),c=i%k;H[r%2?k-1-c:c].push(d);});return H;}
function elimName(k){return k>=16?'1/16 DE FINAL':k===8?'1/8 DE FINAL':k===4?'CUARTOS DE FINAL':k===2?'SEMIFINALES':'FINAL';}
function newEventWC(ai,C){
  const me={name:'TÚ',short:'TÚ',nat:'ECU',plate:'20',isPlayer:true,sk:1,tech:1,react:0,female:C.f};
  // no siempre se inscriben todos: el tamaño del campo cambia en cada evento
  const nAI=clamp(Math.round(ai.length*rnd(0.7,0.97)),15,ai.length);
  const field=shuffle(ai.slice()).slice(0,nAI);field.push(me);
  // ranking de entrada (sembrado): los mejores primero, con algo de azar; tú según tu nivel
  const D0=diffFactor(),seedScore=d=>d.isPlayer?(0.84+(myLvl-70)/30*0.13)*D0:d.sk+gauss()*0.008;
  const seeded=field.map(d=>({d,k:seedScore(d)})).sort((a,b)=>b.k-a.k).map(x=>x.d);
  EVT={wc:true,me,cat:C,N:field.length,field,seed:new Map(seeded.map((d,i)=>[d,i+1])),pts:new Map(),out:[],stage:null,stageNo:0,run:1,round:'moto',fmt:wcFmt};
  for(const d of field)EVT.pts.set(d,[]);
  const k=Math.ceil(field.length/8);
  if(wcFmt==='classic')wcSetStage({type:'motos',name:'CLASIFICACIÓN · 3 MOTOS',runs:3,adv:4,heats:snake(seeded,k)});
  else wcSetStage({type:'r1',name:'RONDA 1',runs:1,adv:4,heats:snake(seeded,k)});
}
function wcSetStage(st){EVT.stage=st;EVT.run=1;EVT.stageNo++;EVT.round=st.type==='final'?'final':st.type==='elim'&&st.heats.length===2?'semi':'moto';
  for(const h of st.heats)for(const d of h)EVT.pts.set(d,[]);}
// arma la siguiente etapa con los clasificados (Q ya ordenados por sembrado)
function wcElimStage(Q){if(Q.length<=8)return{type:'final',name:'FINAL',runs:1,adv:3,heats:[Q.slice(0,8)]};
  const k=Math.max(2,nextPow2(Math.ceil(Q.length/8)));return{type:'elim',name:elimName(k),runs:1,adv:4,heats:snake(Q,k)};}
// cierra la etapa: quién avanza, quién queda eliminado (con su puesto dentro de la manga)
function wcCloseStage(){const st=EVT.stage,adv=st.adv,Q=[],E=[];
  for(const h of st.heats){const o=standings(h);o.forEach((d,i)=>{if(st.type==='r1'){if(i<adv)Q.push({d,pl:i+1});else E.push({d,pl:i+1});}
    else if(st.type==='final')E.push({d,pl:i+1});else if(i<adv)Q.push({d,pl:i+1});else E.push({d,pl:i+1});});}
  const bySeed=(a,b)=>a.pl-b.pl||EVT.seed.get(a.d)-EVT.seed.get(b.d);
  if(st.type==='r1'){EVT.direct=Q.sort(bySeed).map(x=>x.d);EVT.lcqPool=E.sort(bySeed).map(x=>x.d);return;}
  if(st.type==='lcq'){const q2=Q.sort(bySeed).map(x=>x.d);EVT.out.push({stage:st.name,lvl:1,list:E.sort(bySeed).map(x=>x.d)});EVT.qual=[...EVT.direct,...q2];return;}
  EVT.out.push({stage:st.name,lvl:EVT.stageNo,list:E.sort(bySeed).map(x=>x.d),final:st.type==='final'});EVT.qual=Q.sort(bySeed).map(x=>x.d);}
function wcAdvance(){const st=EVT.stage;wcCloseStage();
  if(st.type==='r1'){const pool=EVT.lcqPool;if(pool.length){const k=Math.ceil(pool.length/8);wcSetStage({type:'lcq',name:'LCQ · ÚLTIMA OPORTUNIDAD',runs:1,adv:2,heats:snake(pool,k)});return;}
    EVT.qual=EVT.direct;}
  if(st.type==='final'){EVT.done=true;return;}
  wcSetStage(wcElimStage(EVT.qual));}
// puesto final de un piloto en el evento (los que llegaron más lejos van primero)
function wcPlace(d){let ahead=0;const outs=EVT.out;
  // los eliminados en etapas anteriores están detrás de todos los que siguieron
  for(let i=outs.length-1;i>=0;i--){const L=outs[i].list,j=L.indexOf(d);if(j>=0){let later=0;for(let k=i+1;k<outs.length;k++)later+=outs[k].list.length;
      const still=EVT.done?0:(EVT.stage.heats.reduce((a,h)=>a+h.length,0));return later+still+j+1;}}
  return null;}
function wcClassification(){ // lista completa al terminar
  const res=[];for(let i=EVT.out.length-1;i>=0;i--)for(const d of EVT.out[i].list)res.push(d);return res;}
// cuando quedas eliminado, el resto del evento se simula para saber el puesto de todos
function wcSimulateRest(){let g=0;while(!EVT.done&&g<12){for(const h of EVT.stage.heats)for(let r=0;r<EVT.stage.runs;r++)simRun(h);wcAdvance();g++;}}
const curHeats=()=>EVT.wc?EVT.stage.heats:EVT.round==='moto'?EVT.groups:EVT.round==='semi'?EVT.semis:[EVT.final];
const myHeat=()=>curHeats().find(h=>h.includes(EVT.me));
const sumPts=d=>EVT.pts.get(d).reduce((x,y)=>x+y,0);
function standings(h){return h.slice().sort((a,b)=>{const sa=sumPts(a),sb=sumPts(b);if(sa!==sb)return sa-sb;const pa=EVT.pts.get(a),pb=EVT.pts.get(b);return(pa[pa.length-1]||9)-(pb[pb.length-1]||9);});}
function simRun(h){const res=h.map(d=>{let t=(35.6*FIN/402+(1-d.sk)*24.7+(1-d.tech)*4+gauss()*0.35)/TS;if(Math.random()<(1-d.tech)*0.12)t+=rnd(3,8)/TS;return{d,t};}).sort((a,b)=>a.t-b.t);res.forEach((x,i)=>EVT.pts.get(x.d).push(i+1));}
function heatIdx(){return curHeats().indexOf(myHeat());}
function raceLabel(){const i=heatIdx();if(EVT.tut)return'APRENDER A CORRER';
  if(EVT.wc){const st=EVT.stage,n=st.heats.length;return st.name+(st.type==='final'?'':' · MANGA '+(i+1)+'/'+n)+(st.runs>1?' · MOTO '+EVT.run+'/'+st.runs:'');}if(EVT.round==='moto')return(OLYF?'CUARTOS DE FINAL · MANGA '+EVT.run+'/3 · SERIE ':'MOTO '+EVT.run+'/3 · MANGA ')+'ABCD'[i];if(EVT.round==='semi')return'SEMIFINAL '+(i+1)+(SEMI_RUNS>1?' · MANGA '+EVT.run+'/3':'');return OLYF?'FINAL OLÍMPICA':'FINAL';}
function roundTheme(){return CUR.alwaysNight?'night':'day';}
function styleFor(d){const n=NAT[d.nat]||NAT.AIN,hl=helmetLook(d);return{tag:d.plate+' '+d.short,tagCol:n[2],jersey:n[0],jersey2:n[1],kit:d.nat,backName:d.short,helmet:hl.base,helmetAcc:hl.acc,helmetTex:hl.tex,frame:n[1],pants:0x24242c,plate:d.plate,rim:n[0],bike:bikeFor(d)||d.bike,female:d.female};}

/* ---- elección de carril (como en una carrera real): después de clasificar, el mejor ubicado elige primero ---- */
let GP=null,TEAMS=[];const START_CALM=42;   // metros desde la puerta en que los rivales no te cierran
function gatePickOn(){if(EVT.tut)return false;if(EVT.wc)return EVT.stage.type==='elim'||EVT.stage.type==='final';return EVT.round==='semi'||EVT.round==='final';}
// orden de elección: resultado de la ronda anterior (Copa del Mundo: lista de clasificados; formato clásico: puntos)
function pickOrder(h){if(EVT.wc){const q=EVT.qual||[];const ix=d=>{const i=q.indexOf(d);return i<0?999+(EVT.seed.get(d)||0):i;};return h.slice().sort((a,b)=>ix(a)-ix(b));}
  return EVT.run>1?standings(h):h.slice();}
const gpFree=()=>{const f=[];for(let l=1;l<=8;l++)if(!GP.taken[l])f.push(l);return f;};
function gpAssign(r,l){GP.taken[l]=r;r.gate=l;r.lane=r.u=laneU(l);r.picked=true;}
function gpAuto(){while(GP.i<GP.order.length){const r=GP.order[GP.i];
    if(r.isPlayer){const f=gpFree();GP.sel=Math.max(0,f.indexOf(GATE_PICK.find(l=>!GP.taken[l])));return;}
    let pref=GATE_PICK.filter(l=>!GP.taken[l]);if(pref.length>1&&Math.random()<0.25)pref=[pref[1],pref[0],...pref.slice(2)];   // casi todos prefieren el centro, algunos varían
    gpAssign(r,pref[0]);GP.i++;}
  GP.done=true;GP.doneT=0;}
function setupRace(){
  for(const [r,m] of riderMeshes)scene.remove(m.g);riderMeshes.clear();clearObjs();
  applyTheme(roundTheme());
  const h=myHeat();let order;
  if(EVT.wc)order=EVT.run>1?standings(h):h.slice().sort((a,b)=>EVT.seed.get(a)-EVT.seed.get(b));
  else{if(EVT.round==='final')order=h.slice();else if(EVT.run>1)order=standings(h);else order=EVT.round==='moto'?shuffle(h.slice()):h.slice();
  if(EVT.round==='final')order=h.slice();}
  riders=[];rivals=[];player=null;
  order.forEach((d,i)=>{const lane=GATE_PICK[i],u=laneU(lane);
    if(d.isPlayer){player=newRider({isPlayer:true,lane:u,u,name:'TÚ',data:d,gate:lane,forgive:DIFF().forgive});player.y=TR.h(player.s);riders.push(player);
      const pm=buildRiderMesh({tag:'20',tagCol:'#ff4fb3',jersey:0xff4fb3,helmet:0x8b3dff,helmetAcc:0xff4fb3,helmetTex:helmetTex('__yo',0x8b3dff,0xff4fb3,0xffffff,''),backName:'YELA',frame:0x5a1cc4,plate:'20',rim:0x7a2be0,myBike:true,bike:{frame:0x5a1cc4,acc:0xff8f9e,brand:'MEYBO'}});
      pm.isPl=true;pm.bodyP.visible=false;pm.tag.visible=false;pm.g.visible=false;riderMeshes.set(player,pm);}
    else{const r=newRider({role:['under','over','sandL','sandR','block','chase','chase'][i%7],lane:u,u,P:1950*d.sk,baseP:1950*d.sk,F:820*d.sk,tech:d.tech,skill:d.sk,react:d.react+rnd(0,0.06),name:d.short,data:d,gate:lane});r.y=TR.h(r.s);riderMeshes.set(r,buildRiderMesh(styleFor(d)));rivals.push(r);riders.push(r);}});
  for(const [,m] of riderMeshes)addOutlines(m.g);applyStyleAll();envIntensity(scene);
  {const byN={};for(const r of rivals)(byN[r.data.nat]=byN[r.data.nat]||[]).push(r);TEAMS=[];
    for(const n in byN)if(byN[n].length>=2){const t=byN[n];TEAMS.push([n,t.length]);for(const r of t){r.team=n;r.mates=t.filter(o=>o!==r);r.friendly=n===(player&&player.data.nat);}}}
  {const L=LEARN();if(L>0&&PROF.react!=null)for(const r of rivals)if(r.react>PROF.react)r.react=lerp(r.react,Math.max(0.09,PROF.react),0.35*L);}   // si sales rápido, ellos también afinan la salida
  PRUN={u:[],v:[],c:[],av:[],ac:[],L:[],C:[],rv:{},lp:null,cp:null};
  GP=null;if(gatePickOn()){for(const r of riders)r.picked=false;GP={order:pickOrder(h).map(d=>riders.find(r=>r.data===d)).filter(Boolean),taken:{},i:0,sel:0,done:false};gpAuto();}
  ANN={};msgs=[];bannerO=null;raceT=0;endT=0;allDoneT=0;rank=1;prevRank=1;throwT=0;hint=null;cue=null;
  stats={maxV:0,react:null,crashes:0};gateDrop=0;gateW=0;gateHit=0;gateBar.rotation.x=0;state='intro';stateT=0;
  AU.play('title',{vol:0.08});
}
function startEvent(){assist=DIFF().assist;newEvent();setupRace();}
let switching=false;
function switchTrack(id){if(id===TRACK_ID){startEvent();return;}switching=true;store.set('bmx_track',id);AU.stopMusic();
  setTimeout(()=>{location.hash='pista='+id+'&go=1';location.reload();},60);}
let trackMode=CUR.mode,menuSel=0,menuMsgT=0,menuRow=0;const cardAnim=[0,0,0,0,0,0];
const modeTracks=m=>TRACK_ORDER.filter(id=>TRACKS[id].mode===m);
function openTracks(from,mode){trackBack=from;trackMode=mode||CUR.mode;const L=modeTracks(trackMode);trackSel=Math.max(0,L.indexOf(TRACK_ID));state='tracks';stateT=0;}
const MENU=[{id:'worlds',t:'CAMPEONATO DEL MUNDO',d:'Copa del Mundo UCI con pilotos reales: Ronda 1, LCQ, eliminatorias y final de 8 (o 3 motos en formato clásico). Cada podio cuenta para desbloquear las Olimpiadas.'},
  {id:'olympics',t:'OLIMPIADAS',d:'Pekín 2008, Londres 2012, Río 2016, Tokio 2020 y París 2024 con el programa olímpico real: 24 pilotos, cuartos y semis a 3 mangas por puntos y final. Se desbloquea con 5 podios en el Mundial.'},
  {id:'redbull',t:'RED BULL R.EVOLUTION',d:'Mellowpark, Berlín (2012 y 2013): de noche en un coliseo de luces: torre de 10 m, saltos gigantes, 3 motos, semifinal y final.'},
  {id:'tut',t:'APRENDER A CORRER',d:'Tutorial paso a paso: salida, pedaleo, saltos, pump, línea, caída y remate. Al terminar vuelves al menú.'},
  {id:'podios',t:'MIS PODIOS',d:'Tu vitrina: todos tus podios guardados con oro, plata y bronce por modo y por pista, y el historial de cada final.'},
  {id:'config',t:'CONFIGURACIÓN',d:'Dificultad, categoría, formato de la Copa del Mundo, ritmo del juego, gráficos, cámara y sonido del partidor.'}];
function titleGo(){AU.unlock();const m=MENU[menuSel].id;
  if(m==='podios'){state='podios';stateT=0;podScroll=0;AU.fx('pass');}
  else if(m==='config'){state='config';stateT=0;cfgSel=0;AU.fx('pass');}
  else if(m==='tut')startTutorial();else if(m==='olympics'&&!olyUnlocked()){menuMsgT=3;AU.fx('doubt');}else openTracks('title',m);}
/* ---- CONFIGURACIÓN: todas las opciones en una pantalla propia ---- */
let cfgSel=0;
function cfgBack(){state='title';stateT=0;AU.fx('pass');}
const CFG=[
  {n:'DIFICULTAD',v:()=>DIFFS[diffIdx].n,c:()=>DIFFS[diffIdx].col,d:()=>DIFFS[diffIdx].d,change:d=>{diffIdx=clamp(diffIdx+d,0,4);store.set('bmx_diff',String(diffIdx));},bar:true},
  {n:'CATEGORÍA',v:()=>CAT().n,c:()=>CAT().f?'#ff9fd0':'#9fd0ff',d:()=>CAT().id[1]==='J'?'Junior (17-18 años). En la Copa del Mundo real no hay Junior: corren en el Mundial. Aquí puedes correrla igual.':CAT().id[1]==='U'?'Sub-23 (19-22 años): categoría propia en la Copa del Mundo UCI desde 2021.':'Élite: los mejores del mundo, con pilotos reales de las listas UCI.',change:d=>{catIdx=(catIdx+CATS.length+d)%CATS.length;store.set('bmx_cat',String(catIdx));}},
  {n:'FORMATO COPA DEL MUNDO',v:()=>wcFmt==='real'?'OFICIAL UCI':'CLÁSICO (3 MOTOS)',c:()=>wcFmt==='real'?'#7CFFB2':'#ffd21a',d:()=>wcFmt==='real'?'Ronda 1 (pasan 4) → LCQ (pasan 2) → 1/8, 1/4, semis → final de 8. Como en la Copa del Mundo real.':'3 motos por puntos y después eliminatorias hasta la final de 8.',change:()=>{wcFmt=wcFmt==='real'?'classic':'real';store.set('bmx_fmt',wcFmt);}},
  {n:'RITMO DEL JUEGO',v:()=>TS>1?'RÁPIDO (+20 %)':'REAL',c:()=>TS>1?'#ff9a3a':'#7CFFB2',d:()=>TS>1?'Todo pasa un 20 % más rápido que en la vida real (más arcade). Los tiempos mostrados siguen siendo los de la carrera.':'Tiempo real: un salto de 1 s dura 1 s, igual que en tus videos. Recomendado.',change:()=>{TS=TS>1?1:1.2;store.set('bmx_pace',String(TS));}},
  {n:'ESTILO GRÁFICO',v:()=>arcade?'LOW-POLY':'REALISTA',c:()=>arcade?'#ff9a3a':'#8ff',d:()=>arcade?'Polígonos facetados, cerros y luz suave, cámara detrás de ti. V: cambiar cámara':'Primera persona desde el casco con luz realista. Elige LOW-POLY para jugar en tercera persona.',change:()=>{arcade=!arcade;setView(arcade?1:0);store.set('bmx_style',arcade?'1':'0');applyStyleAll();applyTheme(themeName);}},
  {n:'CÁMARA',v:()=>['CASCO','3ª PERSONA','LATERAL'][viewMode]||'CASCO',c:()=>'#8ff',d:()=>'Cámara al empezar la carrera. En carrera también la cambias con V.',change:d=>setView((viewMode+3+d)%3)},
  {n:'MOVIMIENTO DE CÁMARA',v:()=>CFX.amt>0.9?'COMPLETO':CFX.amt>0.4?'SUAVE':'MÍNIMO',c:()=>CFX.amt>0.9?'#7CFFB2':'#ffd21a',d:()=>'Vibración del terreno, golpe al aterrizar y balanceo. Si te mareas, bájalo (en carrera: K).',change:d=>{const L=[0,0.5,1];let i=L.indexOf(CFX.amt);if(i<0)i=2;i=clamp(i+d,0,2);CFX.amt=L[i];store.set('bmx_camfx',String(CFX.amt));}},
  {n:'CAMPO DE VISIÓN',v:()=>fovBase+'°',c:()=>'#8ff',d:()=>'Qué tan abierta es la vista del casco (70° a 110°). En carrera: teclas - y +.',change:d=>{fovBase=clamp(fovBase+d*5,70,110);store.set('bmx_fov',String(fovBase));}},
  {n:'CALIDAD GRÁFICA',v:()=>qMode==='auto'?'AUTOMÁTICA':QN[qLevel],c:()=>'#8ff',d:()=>'Automática se ajusta sola a tu computadora.',change:d=>{const order=['auto','0','1','2'];qMode=order[(order.indexOf(qMode)+order.length+d)%4];store.set('bmx_quality',qMode);if(qMode!=='auto')qLevel=+qMode;else{qLevel=1;qUpDone=false;}applyQuality();}},
  {n:'LENTE GOPRO',v:()=>gopro?'ACTIVADA':'DESACTIVADA',c:()=>gopro?'#7CFFB2':'#aaa',d:()=>'Gran angular desde el casco. Desactívala si va lento.',change:()=>{gopro=!gopro;store.set('bmx_gopro',gopro?'1':'0');}},
  {n:'SONIDO DEL PARTIDOR',v:()=>GATEAUD.use&&GATEAUD.buf?'TU GRABACIÓN':(GVOICE.buf||GVOICE.raw)?'VOZ REAL + TONOS UCI':'RECREADO (UCI)',c:()=>GATEAUD.use&&GATEAUD.buf?'#7CFFB2':'#ffd21a',d:()=>GATEAUD.err||(GATEAUD.buf?'Archivo: '+GATEAUD.name+' · ◀ ▶ cambiar · ENTER cargar otro':'Voz, tonos de 632 Hz, pistón y parrilla según la norma UCI. ENTER: carga tu grabación real del partidor.'),
    change:()=>{if(GATEAUD.buf&&GATEAUD.drop!=null){GATEAUD.use=!GATEAUD.use;store.set('bmx_gate_use',GATEAUD.use?'1':'0');}else{try{gateInput.click();}catch(e){}}},enter:()=>{try{gateInput.click();}catch(e){}}},
  {n:'MEMORIA DE LOS RIVALES',v:()=>PROF.n?PROF.n+' carreras aquí':'VACÍA',c:()=>PROF.n?'#ffb0d0':'#aaa',d:()=>'Los rivales aprenden tu línea, tu salida y dónde pierdes velocidad en cada pista, y te presionan ahí. ENTER: borrar lo que saben de esta pista ('+CUR.name+').',enter:()=>{profReset();msg('Memoria de los rivales borrada','#ffb0d0',14);},change:()=>{}},
  {n:'VOLVER AL MENÚ',v:()=>'',c:()=>'#fff',d:()=>'ESC también vuelve.',enter:cfgBack,back:true}];
function drawConfig(){panel(0.72);
  T('CONFIGURACIÓN',LW/2,LH*0.08,40,'#ffd21a');T(howTo('W/S o mouse para elegir · A/D o ◀ ▶ para cambiar · ENTER / clic · ESC volver','Toca ◀ ▶ para cambiar cada opción','▲ ▼ para elegir · ◄ ► para cambiar · '+padB()+' volver'),LW/2,LH*0.08+32,12,'#ccc');
  const ow=620,ox=LW/2-ow/2,RH=31,oy=LH*0.08+62;
  CFG.forEach((r,i)=>{const y=oy+i*RH,foc=cfgSel===i,id='cfg'+i;
    if(r.back){btn(LW/2-110,y+4,220,RH-6,r.n,id,()=>{cfgSel=i;r.enter();},{sel:foc,hover:()=>{cfgSel=i;}});return;}
    hx.fillStyle=foc?'rgba(255,210,26,0.18)':'rgba(255,255,255,0.06)';hx.fillRect(ox,y,ow,RH-4);if(foc){hx.strokeStyle='#ffd21a';hx.lineWidth=2;hx.strokeRect(ox,y,ow,RH-4);}
    hot(ox+40,y,ow-200,RH-4,id,()=>{cfgSel=i;if(r.enter)r.enter();else r.change(1);},()=>{cfgSel=i;});
    T(r.n,ox+14,y+RH/2-2,14,foc?'#ffd21a':'#ddd','left',false);
    if(r.bar)for(let k=0;k<5;k++){hx.fillStyle=k<=diffIdx?DIFFS[k].col:'rgba(255,255,255,0.15)';hx.fillRect(ox+250+k*24,y+RH/2-6,20,8);}
    // flechas grandes, fáciles de tocar
    const ax=ox+ow-190;btn(ax,y+2,30,RH-8,'◀',id+'l',()=>{cfgSel=i;r.change(-1);},{size:13,hover:()=>{cfgSel=i;}});btn(ox+ow-36,y+2,30,RH-8,'▶',id+'r',()=>{cfgSel=i;r.change(1);},{size:13,hover:()=>{cfgSel=i;}});
    T(r.v(),ax+(ox+ow-36-ax)/2+15,y+RH/2-2,13,r.c(),'center',false);});
  const d=CFG[cfgSel].d();if(d)wrapT(d,760,12).forEach((l,k)=>T(l,LW/2,oy+CFG.length*RH+16+k*16,12,'#eee','center',false));}
/* ---- tutorial ---- */
let TUT=null;
/* ---- APRENDER A CORRER: en cada paso el tiempo va en cámara lenta hasta que haces lo que pide;
   si te caes o lo haces mal, se repite ese tramo automáticamente. Sin tiempos ni posiciones. ---- */
const lipAfter=(s0)=>{for(const l of TR.lips)if(l>s0)return l;return null;};
const TUT_STEPS=[
  {t:'LA SALIDA',d:'Espera las luces. Cuando se encienda la VERDE, mantén W para pedalear.',chk:p=>p.started},
  {t:'PEDALEA',d:'Mantén W apretada por la rampa y pasa los 40 km/h.',chk:p=>p.v*3.6>=40},
  {t:'LOS SALTOS',d:'¡Llega el salto! Baja el cuerpo con S justo en el labio y aterriza en la bajada.',key:'down',
    zone:p=>{const l=lipAfter(p.s-0.5);return l!=null&&l-p.s<2.8&&l-p.s>-0.3;},cp:()=>{const l=lipAfter(TUT.cpBase);return l?l-26:null;},chk:()=>TUT.landed,fail:()=>TUT.badLand},
  {t:'EL PUMP',d:'En la bajada de la loma mantén S: empujas la bici hacia abajo y ganas velocidad sin pedalear.',key:'down',
    zone:p=>!p.air&&TR.dh(p.s)<-0.18,chk:()=>TUT.pump>0.6},
  {t:'MANUAL EN LOS WHOOPS',d:'En los rollers mantén S: levantas la llanta de adelante y pasas en manual, la de atrás siempre en el piso.',key:'down',
    zone:p=>!p.air&&TR.inRoll(p.s),chk:()=>TUT.man>0.8,skipIf:()=>!TR.RZ.some(z=>z[0]>TUT.cpBase)},
  {t:'SALTAR CON E',d:'Presiona E en el labio para despegar más alto. En el aire las piernas descansan y dejas de pedalear.',key:'pop',
    zone:p=>{const l=lipAfter(p.s-0.5);return !p.air&&l!=null&&l-p.s<5.5&&l-p.s>-0.3;},loop:()=>{const l=lipAfter(30);return l?l-24:40;},cp:()=>{const l=lipAfter(TUT.cpBase);return l?l-26:null;},chk:()=>TUT.popped&&TUT.landed,fail:()=>TUT.badLand||TUT.missPop},
  {t:'ELIGE LA LÍNEA',d:'Entra a la curva por el medio o arriba moviéndote con A o D. Por abajo y muy rápido, la llanta resbala.',key:'side',
    zone:p=>{const k=Math.abs(TR.k(p.s+4));return k>0.02&&!TR.inBerm(p.s-6);},chk:()=>TUT.lat>2.5,loop:()=>{for(let x=30;x<FIN-30;x+=0.5)if(Math.abs(TR.k(x))>0.02)return Math.max(20,x-18);return 40;}},
  {t:'¡TE CAÍSTE!',d:'Presiona R muchas veces rápido para levantarte.',start:p=>EV.crash(p,'contact'),chk:()=>TUT.gotUp},
  {t:'LA META',d:'Justo antes de la línea presiona ESPACIO para lanzar la bici.',key:'pop',zone:p=>p.s>FIN-4&&p.s<FIN,chk:p=>p.finishT!=null}];
function startTutorial(){newEvent(true);setupRace();TUT={i:0,landed:false,badLand:false,pump:0,man:0,popped:false,lat:0,gotUp:false,stepT:0,started:false,doneT:0,scale:1,waiting:false,did:false,cp:null,cpBase:0,retry:0,fails:0};}
function tutNext(){TUT.i++;TUT.sf=0;TUT.stepT=0;TUT.started=false;TUT.landed=false;TUT.badLand=false;TUT.pump=0;TUT.man=0;TUT.popped=false;TUT.missPop=false;TUT.lat=0;TUT.gotUp=false;TUT.waiting=false;TUT.did=false;TUT.cp=null;
  if(player)TUT.cpBase=player.s;AU.fx('pass');
  if(TUT.i>=TUT_STEPS.length){msg('¡TUTORIAL COMPLETADO!','#7CFFB2',22);banner('¡COMPLETASTE EL TUTORIAL!','Ya sabes correr. Volviendo al menú...','#7CFFB2',4);AU.jingle&&AU.jingle(true);}
  else msg('✓ ¡BIEN! SIGUIENTE PASO','#7CFFB2',20);}
// vuelve al punto de control del paso y lo repite
function tutRetry(p){const S=TUT_STEPS[TUT.i];let cs=TUT.cp;if(S.cp){const c2=S.cp();if(c2!=null)cs=c2;}
  if(cs==null||cs<5)cs=Math.max(5,(TUT.cpS||p.s)-2);
  p.cr=null;p.crashT=0;p.down=false;p.downT=0;p.getUp=0;p.air=false;p.vx=p.vy=0;p.s=cs;p.u=0;p.lv=0;p.y=TR.h(cs);p.v=Math.max(10.5,TUT.cpV||11);p.whip=0;p.winded=0;p.slipM=0;
  TUT.landed=false;TUT.badLand=false;TUT.missPop=false;TUT.popped=false;TUT.waiting=false;TUT.did=false;TUT.retry=1.6;TUT.fails++;TUT.sf=(TUT.sf||0)+1;scInit=false;
  msg('↺ OTRA VEZ: '+S.t,'#ffd21a',20);AU.fx('tick');}
function tutLoop(p){const S=TUT_STEPS[TUT.i];const cs=S.loop?S.loop():40;
  p.cr=null;p.crashT=0;p.down=false;p.air=false;p.vx=p.vy=0;p.s=cs;p.u=0;p.lv=0;p.y=TR.h(cs);p.v=Math.max(10.5,p.v*0.8);p.whip=0;p.slipM=0;
  TUT.cpBase=cs-1;TUT.cp=null;TUT.landed=false;TUT.popped=false;TUT.missPop=false;TUT.waiting=false;TUT.did=false;TUT.retry=1.6;scInit=false;
  for(const r of riders)if(r!==p){r.s=Math.max(2,cs-30-Math.random()*20);r.y=TR.h(r.s);r.air=false;}
  msg('↻ OTRA VUELTA: '+S.t,'#ffd21a',20);AU.fx('tick');}
function tutUpdate(dt,p){
  if(TUT.i>=TUT_STEPS.length){TUT.scale=1;TUT.doneT+=dt;if(TUT.doneT>4)goTitle();return;}
  let S=TUT_STEPS[TUT.i];TUT.stepT+=dt;if(TUT.retry>0)TUT.retry-=dt;
  if(S.skipIf&&S.skipIf()){tutNext();return;}
  if(TUT.cp==null&&!p.air&&p.crashT<=0&&p.started){TUT.cp=p.s;TUT.cpS=p.s;TUT.cpV=p.v;}
  if(p.pumping)TUT.pump+=dt;if(p.manual&&TR.inRoll(p.s))TUT.man+=dt;TUT.lat+=Math.abs(p.lv)*dt;
  // te caíste sin querer: se repite el tramo
  if(!S.start&&p.crashT>0&&p.cr&&p.cr.t>1.0){tutRetry(p);return;}
  if(S.fail&&S.fail()){tutRetry(p);return;}
  if(S.start&&!TUT.started&&TUT.stepT>1.5&&!p.air&&p.crashT<=0&&!TR.inBerm(p.s)){TUT.started=true;S.start(p);}
  // cámara lenta: al llegar al punto, el tiempo casi se detiene hasta que presionas lo que pide
  if(S.zone&&!TUT.did&&S.zone(p)){TUT.waiting=true;
    const ok=S.key==='down'?keys.down:S.key==='pop'?(keys.pop||TUT.popPress):S.key==='side'?(keys.left||keys.right):false;
    if(ok){TUT.did=true;TUT.waiting=false;}}
  else if(TUT.waiting&&!S.zone(p)&&!TUT.did){TUT.waiting=false;}
  if(TUT.did&&S.zone&&!S.zone(p)&&!p.air&&TUT.stepT>0.5){TUT.didOut=(TUT.didOut||0)+dt;if(TUT.didOut>1.2){TUT.did=false;TUT.didOut=0;}}else TUT.didOut=0;
  TUT.popPress=false;
  let tgt=TUT.waiting?0.07:1;if(TUT.waiting&&S.key==='pop'){const l=lipAfter(p.s-0.5);if(l!=null&&l-p.s<1.0)tgt=0;}{const rd=TUT.rdt||dt;TUT.scale+=(tgt-TUT.scale)*Math.min(1,rd*(TUT.waiting?10:5));if(TUT.waiting&&TUT.scale<0.004)TUT.scale=tgt;}
  if((!S.start||TUT.started)&&S.chk(p))tutNext();
}
function goTitle(){state='title';stateT=0;applyTheme('day');for(const [r,m] of riderMeshes)scene.remove(m.g);riderMeshes.clear();clearObjs();player=null;riders=[];rivals=[];AU.silence();AU.play('title');}

/* ---- eventos físicos ---- */
EV={
  takeoff(r,pop){if(r.isPlayer){AU.fx('whoosh');if(TUT){if(pop){TUT.popped=true;TUT.popPress=true;TUT.landed=false;}else if(TUT.waiting&&TUT_STEPS[TUT.i]&&TUT_STEPS[TUT.i].key==='pop'&&!TUT.did)TUT.missPop=true;}}},
  land(r,kind,vn){if(r.isPlayer&&kind==='case'&&PRUN&&PRUN.lp)PRUN.lp.cs=1;motionLand(r,vn);if(r.isPlayer&&vn>2)rumble(clamp(vn/9,0.1,0.9)*(kind==='case'||kind==='flat'?1.3:1),clamp(vn/6,0.2,1),90+vn*14);if(!arcade&&player&&Math.hypot(r.s-player.s,r.u-player.u)<45){const nb=Math.round(clamp(vn*1.6,2,12));for(let i=0;i<nb;i++)emitDust(r,'land',clamp(vn/5,0.6,1.5));}
    if(r.isPlayer&&r.airT>0.75)crowdBump(0.7+Math.min(0.3,(r.airT-0.75)));if(arcade&&vn>2.5)for(let i=0;i<4;i++)emitPuff(r,true);
    if(r.isPlayer&&r.airT>0.7&&kind!=='crash'&&!EVT.tut){airPop={v:WT(r.airT),t:1.6,whip:!!r.whipped};if(r.whipped)AU.fx('pass');}
    if(r.isPlayer)r.whipped=false;
    if(!r.isPlayer)return;
    shake=Math.max(shake,Math.min(1,vn*0.11)*0.6);camLand(vn);
    if(TUT&&r.isPlayer&&r.airT>0.12&&kind!=='crash'){if(kind==='case'&&(TUT.sf||0)<3&&TUT.popped)TUT.badLand=true;else TUT.landed=true;}
    if(kind==='clean'){AU.fx('land');if(r.airT>0.35&&vn<2.5&&!r.lastCut)msg('ATERRIZAJE LIMPIO','#7CFFB2',14);r.lastCut=false;}
    else if(kind==='hard'){AU.fx('hard');msg('ATERRIZAJE DURO: pierdes velocidad','#ffb03b',17);}
    else if(kind==='tail'){AU.fx('hard');msg('Aterrizaste de cola: pierdes velocidad','#ffb03b',15);}
    else{AU.fx('hard');msg('¡CASE! Te quedaste corto','#ff8f6b',17);}
  },
  crash(r,cause,o){
    if(r.crashT>0)return;if(r.isPlayer)(window.__crashes=window.__crashes||[]).push(cause+'@'+Math.round(r.s));
    const ck=startCrash(r,cause,o);
    r.air=false;r.y=TR.h(r.s);r.v=0;r.lv=0;r.slipM=0;
    if(!r.isPlayer){r.crashT=rnd(2.6,3.8);if(player){const d=Math.abs(r.s-player.s);if(d<40)msg(r.name+' SE CAYÓ','#ffb03b',14);if(d<14)AU.fx('crash');}return;}
    r.crashT=99;r.down=true;r.downT=0;r.getUp=0;stats.crashes++;AU.fx('crash');shake=1.4;flash=0.7;flashC='255,40,60';crashCam=1;
    const k=crashKind(cause);msg('¡CAÍDA! '+(k==='contact'?'Choque con '+(r.lastContact||'otro piloto'):CRASH[k]),'#ff5a6a',20);
    if(ck==='gate')msg('Ruedas rampa abajo...','#ffb03b',14);
  },
  remount(r){const c=r.cr;if(c){r.s=Math.max(0.5,Math.min(c.b.s,c.p.s));r.u=clamp(c.b.u,-TR.hw(r.s)+0.6,TR.hw(r.s)-0.6);r.y=TR.h(r.s);r.cr=null;}
    r.winded=r.isPlayer?3.5:2.4;r.leg=Math.min(r.leg,45);
    if(r.isPlayer){crashCam=0;msg('Recupera el aliento...','#ffb03b',15);}}
};

/* ============================ LÓGICA DE CARRERA ============================ */
function playerCtl(dt){
  const c=player.ctl,ctx={riders,raceT,player:null};
  if(window.__auto){aiCtl(player,dt,ctx);c.sprint=false;{if(EVT.tut)c.absorb=c.absorb||keys.down;if(consume('pop'))player.popBuf=0.3;c.pop=c.pop||(player.popBuf||0)>0;}if(EVT.tut){if(keys.left)c.steer=1;}return;}
  // la línea siempre es tuya: nadie te mueve hacia afuera antes de las curvas
  let aiPedal=false;
  if(assist===2&&!PRO()){aiCtl(player,dt,ctx);aiPedal=c.pedal;}
  c.sprint=false;c.brake=false;
  c.absorb=keys.down;
  c.pedal=assist===2&&!PRO()?(keys.pedal||(aiPedal&&!keys.down)):keys.pedal;
  c.steer=(keys.left?1:0)-(keys.right?1:0);c.trick=!!keys.trick&&!EVT.tut;if(c.steer&&!player.air)player.whipSide=c.steer;
  const pp=consume('pop');c.pop=false;
  if(pp){if(player.s>FIN-5&&player.s<FIN&&!player.air)throwT=0.4;else player.popBuf=0.3;}
  c.pop=(player.popBuf||0)>0;   // el salto queda guardado un instante: si presionas E un poquito antes del labio, igual despegas
}
function rankOf(){return riders.slice().sort((a,b)=>{if(a.finishT!=null&&b.finishT!=null)return a.finishT-b.finishT;if(a.finishT!=null)return -1;if(b.finishT!=null)return 1;return b.s-a.s;});}
function raceUpdate(dt){
  if(EVT.tut&&TUT){TUT.rdt=dt;dt*=TUT.scale;}
  raceT+=dt;if(player&&player.popBuf>0)player.popBuf-=dt;
  playerCtl(dt);
  const ctx={riders,raceT,player};
  for(const r of rivals){if(!r.started){if(raceT>=r.react)r.started=true;else continue;}aiCtl(r,dt,ctx);}
  if(!player.started&&(player.ctl.pedal||window.__auto)){player.started=true;stats.react=raceT;}
  if(player&&!player.isAI)profSample(player,dt);
  {const Dd=DIFF(),LRN=LEARN(),lf=clamp((myLvl-55)/40,0.35,1)+LRN*0.25,nT=2+Math.round(Math.min(1,lf)*3),firstB=TR.B[1]||60,sp=clamp(1-(player.s-firstB-10)/30,0,1);
    // el trencito: los más cercanos detrás tuyo (2 a 5 según tu nivel) se pegan y buscan pasarte; el resto, menos
    const tren=new Set(rivals.filter(r=>r.crashT<=0&&player.s-r.s>-1&&player.s-r.s<30).sort((a,b)=>(player.s-a.s)-(player.s-b.s)).slice(0,nT));
    if(!EVT.tut)for(const r of rivals){const gap=player.s-r.s;let b=0;
      if(gap>1.2)b=Dd.rubber*lf*clamp((gap-1.2)/(tren.has(r)?5:10),0,1)*(tren.has(r)?0.5:0.25);
      // SALIDA: hasta pasar la primera curva el grupo va pegado en cualquier dificultad (los de atrás empujan, los de adelante no se escapan en los niveles fáciles)
      if(sp>0&&raceT>0.3){if(gap>0.4)b=Math.max(b,sp*clamp((gap-0.4)/3.5,0,1)*(0.55-0.12*diffIdx*0.25+(-Dd.off)*1.6));else if(gap<-3.5)b-=sp*clamp((-gap-3.5)/8,0,1)*0.22*(1-diffIdx/4);}
      else if(diffIdx<2&&gap>4)b=Math.max(b,clamp((gap-4)/14,0,1)*0.12);   // en fácil también hay alguien cerca durante toda la carrera
      if(LRN>0&&gap>0&&gap<10)b+=0.08*LRN*weakAt(player.s);   // te atacan en los tramos donde sabes que pierdes velocidad         // en trencito: si vas adelante se te pegan (más cuanto mejor es tu nivel)
      for(const o of riders){if(o===r)continue;const d=o.s-r.s;if(d>0.6&&d<3.5&&Math.abs(o.u-r.u)<1.3&&!r.air){b+=(r.team&&o.team===r.team)?0.06:0.035;break;}}  // rebufo detrás de otro (más si es su compañero: se ayudan)
      if(player.s>TR.B[6]&&gap>-3&&gap<12)b+=Dd.agg*0.08;               // en la recta final atacan
      r.P=r.baseP*(1+b);r.F=r.baseP*0.42*(1+b);}}
  const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;
  for(let k=0;k<n;k++)for(const r of riders){if(!r.isPlayer&&!r.started)continue;stepRider(r,r.ctl,h*TS,false);}
  for(const r of riders){if(r.cr)stepCrash(r,dt*TS);if(r.winded>0)r.winded-=dt;}
  if(player&&!player.isAI)techSample(player);
  const p=player;
  if(p.down){const st=crashSettled(p);if(st)p.downT+=dt;p.getUp=Math.max(0,p.getUp-0.18*dt);
    if(consume('getup')||(window.__auto&&Math.random()<dt*9)){p.getUp=Math.min(st?1:0.9,p.getUp+0.12);AU.fx('tick');shake=Math.max(shake,0.15);}
    if(p.getUp>=1&&st){if(TUT)TUT.gotUp=true;p.down=false;p.crashT=0.01;p.v=0.8;msg('¡ARRIBA! Te levantaste en '+p.downT.toFixed(1)+' s','#7CFFB2',18);AU.fx('pass');}
    else if(p.downT>=5&&!EVT.tut){p.dnf=true;p.down=false;msg('DNF','#ff4060',30);finishRace();return;}}
  else consume('getup');
  stats.maxV=Math.max(stats.maxV,p.v);
  for(const r of riders){riderMotion(r,dt);if(r.pedaling)r.crank+=dt*TS*Math.max(4,r.v*1.43);else{const lv=Math.round(r.crank/Math.PI)*Math.PI;r.crank+=(lv-r.crank)*Math.min(1,dt*7);}   // sin pedalear, pedales nivelados
    if(r.crashT>0)continue;if(r.air)r.leg=Math.min(100,r.leg+45*dt);else if(r.ctl.absorb)r.leg=Math.max(0,r.leg-24*dt);else r.leg=Math.min(100,r.leg+(r.pedaling?6:12)*dt);}
  if(p.leg<20&&p.ctl.absorb&&!p.air&&!p.warnLeg){p.warnLeg=true;msg('¡PIERNAS CANSADAS! salta con E para recuperarte','#ffb03b',16);}if(p.leg>50)p.warnLeg=false;
  breathT-=dt;if(p.winded>0&&p.crashT<=0&&breathT<=0){breathT=0.38;AU.fx('pant');}
  else if(p.down&&breathT<=0){breathT=0.45;AU.fx('pant');}
  else if(p.pedaling&&p.crashT<=0&&breathT<=0){breathT=Math.max(0.35,0.9-p.v*0.03);AU.fx('breath');}
  if(p.crashT<=0&&!p.air&&p.grip>0.92){skidT-=dt;if(skidT<=0){skidT=0.11;AU.fx('skid');if(p.grip>1)shake=Math.max(shake,0.25*(p.grip-0.9));}}
  {let nd=99;for(const r of riders){const d=Math.hypot(r.s-p.s,r.u-p.u);if(r!==p&&d<nd)nd=d;if(d>45||r.air||r.crashT>0||r.v<6)continue;
      const inB=Math.abs(TR.k(r.s))>0.03,slip=r.isPlayer?(r.slipM||0):0,brake=r.ctl&&r.ctl.brake;
      if(Math.random()<dt*(6+r.v*0.6))emitDust(r,'roll');                                        // estela al rodar
      if((inB&&r.v>9)||slip>0.4||brake){if(Math.random()<dt*(inB?16:10)*(1+slip*2))emitDust(r,'skid',inB?1+slip:0.8);}}   // derrape en la curva y frenadas
    if(nd<3.5&&Math.random()<dt*(22-nd*5))AU.fx('tick');}
  if(!p.pedaling&&p.v>1.5&&p.crashT<=0){tickAcc+=dt*Math.min(55,p.v*5);while(tickAcc>1){tickAcc-=1;AU.fx('tick');}}
  // contacto entre pilotos
  for(let i=0;i<riders.length;i++)for(let j=i+1;j<riders.length;j++){const a=riders[i],b=riders[j];if(a.crashT>0||b.crashT>0)continue;
    const ya=a.air?a.y:TR.h(a.s),yb=b.air?b.y:TR.h(b.s),dy=Math.abs(ya-yb);
    if(Math.abs(a.s-b.s)<1.7&&Math.abs(a.u-b.u)<0.75&&dy<1.0){const o=Math.sign(a.u-b.u)||1;a.u+=o*0.06;b.u-=o*0.06;a.lv=o*1.5;b.lv=-o*1.5;
      if(a.contactCD>0||b.contactCD>0)continue;a.contactCD=b.contactCD=0.6;const back=a.s<b.s?a:b,front=back===a?b:a;back.v*=0.93;
      const pl=a.isPlayer?a:b.isPlayer?b:null,ot=pl===a?b:a;
      // cada choque es distinto: puede caerse uno, el otro, los dos o ninguno
      const rear=Math.abs(a.s-b.s)>1.05&&Math.abs(a.u-b.u)<0.45,rel=Math.abs(a.v-b.v);
      const imp=clamp(0.15+rel/6+((a.air||b.air)?0.5:0)+(back.air&&back.vy<-4.5&&dy<0.45?0.6:0)+(rear?0.25:0),0,1.6);
      const Pf=(Math.min(a.s,b.s)<14?0:Math.min(a.s,b.s)<70?0.5:1)*clamp(imp-0.2,0,1.3)*(pl?(front.isPlayer?0.3:0.5):0.3)*(a.team&&a.team===b.team?0.3:1),x=Math.random();/* en la rampa de salida nadie se cae por un roce */let fa=false,fb=false;
      if(x<Pf*0.2)fa=fb=true;else if(x<Pf*0.65)fa=true;else if(x<Pf)fb=true;
      const pf=[0.3,0.5,0.8,1,1.15][diffIdx];
      if(back.isPlayer&&fa&&(Math.random()>pf||EVT.tut))fa=false;if(front.isPlayer&&fb&&(Math.random()>pf||EVT.tut))fb=false;
      const sdOf=(me,o2)=>Math.sign(o2.u-me.u)||1;
      if(fa){back.lastContact=front.name;EV.crash(back,rear?'rear':'side',{sd:sdOf(back,front)});}
      if(fb){front.lastContact=back.name;EV.crash(front,'side',{sd:sdOf(front,back)});}
      if(pl){shake=Math.max(shake,0.5);if(fa&&fb)banner('¡SE CAEN LOS DOS!',ot.name+' y tú al piso','#ff5a6a',1.4);
        else if(!fa&&!fb){msg('¡CONTACTO CON '+ot.name+'! nadie se cae','#ffb03b',14);AU.fx('hard');}
        else if(ot.crashT>0&&pl.crashT<=0)msg('¡'+ot.name+' SE VA AL PISO TRAS EL CHOQUE!','#7CFFB2',15);}}}
  for(const r of riders)if(r.contactCD>0)r.contactCD-=dt;
  // sándwich: dos pilotos te encierran a la vez
  if(!EVT.tut&&player.crashT<=0&&!player.air){sandCD-=dt;let L=null,Rr=null;
    for(const r of rivals){if(r.crashT>0||r.air)continue;const ds=Math.abs(r.s-player.s),du=r.u-player.u;if(ds<1.6&&Math.abs(du)<1.35){if(du>0)L=r;else Rr=r;}}
    if(L&&Rr&&sandCD<=0){sandCD=2.5;player.v*=0.9;shake=0.8;AU.fx('hard');msg('¡SÁNDWICH! '+L.name+' y '+Rr.name+' te encierran','#ff8f6b',17);
      if(player.s>14&&Math.random()<DIFF().sand){player.lastContact=L.name+' y '+Rr.name;EV.crash(player,'side',{sd:Math.random()<0.5?-1:1});}}
    else if((L||Rr)&&sandCD<=0&&Math.random()<dt*2*DIFF().agg){const o=L||Rr;sandCD=1.5;player.lv+=(o===L?-1.6:1.6);player.v*=0.97;msg('¡'+o.name+' TE CIERRA!','#ffb03b',14);}}
  // meta
  for(const r of riders){if(r.finishT==null&&r.s>=FIN){r.finishT=raceT-(r.s-FIN)/Math.max(1,r.v*TS);
    if(r.isPlayer){if(throwT>0){r.finishT-=0.035;banner('¡LANZASTE LA BICI!','Remate en la línea de meta','#ffd27a',1.4);}AU.fx('cheer');}}}
  if(throwT>0)throwT-=dt;
  // posiciones
  const ord=rankOf();rank=ord.indexOf(p)+1;
  if(!EVT.tut){const L=ord[0],nm=r=>r.isPlayer?'el número veinte':r.data.name;ANN=ANN||{};
    if(!ANN.go&&raceT>0.4){ANN.go=1;AU.sayEs('¡Y salen!');}
    if(!ANN.b1&&L.s>TR.B[1]){ANN.b1=1;AU.sayEs(nm(L)+' entra primero al peralte');}
    if(!ANN.f&&L.s>TR.B[6]+5){ANN.f=1;AU.sayEs('¡Recta final! '+nm(L)+' adelante');}
    if(!ANN.w&&L.finishT!=null){ANN.w=1;AU.sayEs('¡Gana '+nm(L)+'!');}}
  if(raceT>3&&p.finishT==null){if(rank<prevRank){AU.fx('pass');msg('¡PASASTE A '+ord[rank].name+'!','#7CFFB2',16);}else if(rank>prevRank)msg('TE PASÓ '+ord[rank-2].name,'#ff9a9a',14);}
  prevRank=rank;
  if(!reactShown&&stats.react!=null){reactShown=true;const rt=stats.react;if(falseStart)msg('SALIDA EN FALSO: te apoyaste en la puerta','#ffb03b',15);
    else if(rt<0.2)banner('¡HOLESHOT!','Reacción de '+rt.toFixed(2)+' s','#7CFFB2',1.4);else msg('REACCIÓN '+rt.toFixed(2)+' s','#fff',14);}
  // avisos de técnica
  hintT-=dt;
  if(hintT<=0){hintT=0.08;hint=null;cue=null;
    if((assist>0||EVT.tut)&&!p.air&&p.crashT<=0){const lip=TR.nextLip(p.s);
      if(lip!=null&&lip-p.s<18&&lip-p.s>0.1){const dl=lip-p.s,bp=bestPlan(p,lip),nop=evalPlan(p,lip,assist===2?1:0,0);
        if(bp.o){hint={t:dl<2.2?'':'SALTO: tira de la bici (E) justo en el labio',c:'#ffd27a'};cue={type:'up',dl,now:dl<1.6};}
        else if(bp.a){hint={t:dl<2.2?'':'SALTO: prepárate para bajar el cuerpo',c:'#ffd27a'};cue={type:'down',dl,now:dl<1.6};}
        else if(bp.p&&(nop.kind==='case'||nop.kind==='crash'||nop.kind==='stall')){hint={t:'¡PEDALEA FUERTE! te vas a quedar corto',c:'#ff8f6b',warn:true};cue={type:'up',dl,now:true};}
        else hint={t:'✓ Velocidad justa: deja que la bici vuele',c:'#7CFFB2'};}
      else if(TR.dh(p.s)<-0.04&&p.s>25){hint={t:p.leg<25?'Piernas cansadas: salta (E) en la loma para recuperarte':'Mantén S en la bajada = pump (cansa las piernas)',c:p.leg<25?'#ffb03b':'#8ff'};cue={type:'pump',now:true};}
      else if(TR.inBerm(p.s+8)&&!TR.inBerm(p.s))hint={t:'Peralte: por dentro es más corto',c:'#ffe066'};
      if(TR.inBerm(p.s)&&p.grip>0.9)hint={t:'¡Muy rápido por abajo! sube al medio o arriba del peralte (A/D)',c:'#ff4060',warn:true};
      if(p.s>FIN-6&&p.s<FIN)hint={t:'ESPACIO: ¡lanza la bici en la línea!',c:'#ffd27a'};}
    if(p.air&&p.vy<0&&assist>0)hint={t:'Mantén S al aterrizar en la bajada = más velocidad',c:'#8ff'};}
  // fin de carrera
  if(EVT.tut){tutUpdate(dt,p);if(TUT&&TUT.i<TUT_STEPS.length-1&&p.s>FIN-22&&p.crashT<=0&&!p.air)tutLoop(p);return;}
  const fin=rivals.filter(r=>r.finishT!=null);
  if(p.finishT!=null){endT+=dt;if(endT>2.0)finishRace();}
  else if(fin.length===rivals.length){allDoneT+=dt;if(allDoneT>20)finishRace();}
}
/* ============================ REPETICIÓN ============================
   Graba el estado de cada piloto 30 veces por segundo durante la carrera y lo reproduce al final:
   empieza siguiendo a tu piloto y con ◄ ► eliges a quién ver. Al salir se restaura el estado real. */
const RK=['s','u','y','air','vx','vy','ap','v','crank','manual','pedaling','popT','lv','whip','crashT','finishT'];
let REC=null,RP=null;
const crCopy=c=>c?{s0:c.s0,u0:c.u0,psi0:c.psi0,kind:c.kind,t:c.t,b:Object.assign({},c.b),p:Object.assign({},c.p)}:null;
function recSnap(){return riders.map(r=>{const o={absorb:!!(r.ctl&&r.ctl.absorb),cr:crCopy(r.cr)};for(const k of RK)o[k]=r[k];return o;});}
function recFrame(){if(EVT&&EVT.tut)return;if(!REC||REC.src!==riders)REC={src:riders,riders:riders.slice(),f:[],last:-1};
  if(raceT-REC.last<1/30)return;REC.last=raceT;REC.f.push({t:raceT,R:recSnap()});if(REC.f.length>30*240)REC.f.shift();}
function recApply(R,R2,k){REC.riders.forEach((r,i)=>{const o=R[i];if(!o)return;for(const key of RK)r[key]=o[key];
    const o2=R2&&R2[i];if(o2&&!o.cr&&!o2.cr)for(const key of ['s','u','y','crank','v'])r[key]=o[key]+(o2[key]-o[key])*k;   // suave entre cuadros grabados
    r.ctl=r.ctl||{};r.ctl.absorb=o.absorb;r.cr=crCopy(o.cr);});}
function startReplay(){if(!REC||REC.src!==riders||REC.f.length<10)return false;
  RP={live:recSnap(),t:REC.f[0].t,i:0,sel:Math.max(0,REC.riders.indexOf(player)),speed:1,play:true};
  state='replay';stateT=0;scInit=false;AU.silence();return true;}
function exitReplay(){recApply(RP.live);RP=null;state='results';stateT=1.1;scInit=false;}
function replayUpdate(dt){const F=REC.f,n=REC.riders.length;stateT+=dt;
  if(consume('left')){RP.sel=(RP.sel+n-1)%n;scInit=false;AU.fx('tick');}
  if(consume('right')){RP.sel=(RP.sel+1)%n;scInit=false;AU.fx('tick');}
  if(consume('pop')||consume('enter'))RP.play=!RP.play;
  if(consume('down'))RP.speed=RP.speed===1?0.35:1;
  if(consume('pause')||consume('getup')){exitReplay();return;}
  if(RP.play){RP.t+=dt*RP.speed;if(RP.t>F[F.length-1].t){RP.t=F[0].t;RP.i=0;scInit=false;}}
  if(RP.i>=F.length-1||F[RP.i].t>RP.t)RP.i=0;while(RP.i<F.length-2&&F[RP.i+1].t<=RP.t)RP.i++;
  const a=F[RP.i],b=F[RP.i+1]||a;recApply(a.R,b.R,b.t>a.t?clamp((RP.t-a.t)/(b.t-a.t),0,1):0);}
function drawReplay(){const F=REC.f,n=REC.riders.length,r=REC.riders[RP.sel],d=r.data||{};
  hx.fillStyle='rgba(6,8,16,0.6)';hx.fillRect(0,0,LW,70);
  T('REPETICIÓN'+(RP.speed<1?' · CÁMARA LENTA':'')+(RP.play?'':' · PAUSA'),20,22,20,'#ffd21a','left');
  T(r.isPlayer?'#20 TÚ · ECUADOR':(d.plate+' · '+(d.name||d.short)+' · '+d.nat),20,50,17,natCol(r.isPlayer?{isPlayer:true}:d),'left');
  const bk=r.isPlayer?{brand:'MEYBO',model:''}:(bikeFor(d)||d.bike||{}),hb=r.isPlayer?'':d.helmetBrand;
  T('BICI: '+(bk.brand||'—')+(bk.model?' '+bk.model:'')+(hb?'   ·   CASCO: '+hb:''),LW-20,22,13,'#ddd','right',false);
  T('VISTA: '+(viewMode===2?'LATERAL':'DETRÁS DEL PILOTO')+' (V)',LW-20,48,12,'#9cf','right',false);
  btn(LW-150,80,130,34,'◀ VOLVER','rpBack',()=>{pressed.pause=true;},{size:13});
  btn(LW-290,80,130,34,RP.play?'❚❚ PAUSA':'▶ SEGUIR','rpPlay',()=>{pressed.pop=true;},{size:13});
  btn(LW-430,80,130,34,RP.speed<1?'VELOCIDAD 1×':'LENTO ×0.35','rpSlow',()=>{pressed.down=true;},{size:12});
  const w=(LW-40)/n;REC.riders.forEach((q,i)=>{const dq=q.data||{};btn(20+i*w,LH-96,w-6,32,q.isPlayer?'TÚ':(dq.short||'?'),'rp'+i,()=>{RP.sel=i;scInit=false;},{sel:i===RP.sel,size:12});});
  const t0=F[0].t,t1=F[F.length-1].t,k=clamp((RP.t-t0)/Math.max(0.01,t1-t0),0,1);
  hx.fillStyle='rgba(255,255,255,0.2)';hx.fillRect(20,LH-54,LW-40,6);hx.fillStyle='#ffd21a';hx.fillRect(20,LH-54,(LW-40)*k,6);
  T('◄ ► ELEGIR PILOTO  ·  ESPACIO PAUSA  ·  S LENTO  ·  V CÁMARA  ·  ESC VOLVER',LW/2,LH-22,12,'#ccc','center',false);}
function finishRace(){profCommit(player&&player.finishT==null);
  // completar la carrera de quienes aún no llegan (simulación rápida, sin dibujar)
  const h=1/120;let g=0;const ctx={riders,raceT,player};
  while(rivals.some(r=>r.finishT==null)&&g<120*70){for(const r of rivals){if(r.finishT!=null)continue;r.started=true;aiCtl(r,h,ctx);stepRider(r,r.ctl,h*TS,false);if(r.s>=FIN)r.finishT=raceT-(r.s-FIN)/Math.max(1,r.v*TS);}raceT+=h;g++;recFrame();}
  const ord=riders.slice().sort((a,b)=>(a.finishT==null?1e9:a.finishT)-(b.finishT==null?1e9:b.finishT));
  ord.forEach((r,i)=>EVT.pts.get(r.data).push(i+1));
  for(const hh of curHeats())if(hh!==myHeat())simRun(hh);
  const pos=ord.indexOf(player)+1,st=standings(myHeat()),myStand=st.indexOf(EVT.me)+1,dnf=player.finishT==null;
  const last=EVT.wc?EVT.run===EVT.stage.runs:EVT.round==='final'||(EVT.round==='moto'&&EVT.run===MOTO_RUNS)||(EVT.round==='semi'&&EVT.run===SEMI_RUNS);
  let status,sub='',qual=null,col='#fff',place=null;const advNow=EVT.wc?EVT.stage.adv:ADV,lbl=raceLabel(),wasFinal=EVT.round==='final';
  let unlockMsg='';if(EVT.round==='final'&&pos<=3&&CUR.mode==='worlds'){const before=podiums();store.set('bmx_podiums',String(before+1));unlockMsg=before+1===5?' · ¡MODO OLIMPIADAS DESBLOQUEADO!':' · Podios en el Mundial: '+Math.min(5,before+1)+'/5';}
  if(EVT.wc&&EVT.round!=='final'){const st=EVT.stage,A=st.adv,hsz=myHeat().length;
    if(!last){status='VAS '+myStand+'º EN TU MANGA';col=myStand<=A?'#7CFFB2':'#ffb03b';sub='Tras '+st.runs+' motos pasan los '+A+' con menos puntos (puntos = puesto en cada moto)';}
    else if(st.type==='r1'){qual=true;if(myStand<=A){status='¡PASAS DIRECTO A LA FASE FINAL!';col='#7CFFB2';sub='Terminaste '+pos+'º de '+myHeat().length+' en la Ronda 1: los '+A+' primeros pasan directo.';}
      else{status='VAS AL LCQ (ÚLTIMA OPORTUNIDAD)';col='#ffb03b';sub='Terminaste '+pos+'º de '+myHeat().length+'. En el LCQ solo pasan los 2 primeros de cada manga.';}}
    else{qual=myStand<=A;const nx=qual?wcPeekNext():'';
      if(qual){status=st.type==='lcq'?'¡TE SALVASTE EN EL LCQ!':'¡PASAS A '+nx+'!';col='#7CFFB2';sub='Terminaste '+pos+'º de '+myHeat().length+' · pasan los '+A+' primeros.'+(st.type==='lcq'?' Siguiente: '+nx+'.':'');}
      else{status='ELIMINADO EN '+st.name;col='#ff5a6a';}}
    if(last&&!qual){wcAdvance();wcSimulateRest();const cl=wcClassification();place=cl.indexOf(EVT.me)+1;EVT.over=true;
      sub='Terminaste '+pos+'º de '+hsz+' en tu manga. CLASIFICACIÓN FINAL: PUESTO '+place+' DE '+EVT.N+' ('+EVT.cat.n+').';
      addEventLog({d:Date.now(),m:CUR.mode,t:TRACK_ID,c:EVT.cat.id,p:place,n:EVT.N,r:st.name});}}
  else if(EVT.round==='final'){qual=pos<=3;status=pos<=3?'¡MEDALLA DE '+['ORO','PLATA','BRONCE'][pos-1]+'!':'TERMINASTE '+pos+'º EN LA FINAL';col=pos===1?'#ffd700':pos===2?'#e0e0e0':pos===3?'#e0a060':'#fff';sub=pos===1?'¡Campeón en la pista de Deodoro!':pos<=3?'¡Al podio!':'Llegar a la final ya es de élite. ¡Otra vez!';}
  else if(last){qual=myStand<=ADV;status=qual?(EVT.round==='moto'?'¡PASAS A SEMIFINAL!':'¡PASAS A LA FINAL!'):(EVT.round==='moto'?'NO PASAS A SEMIFINAL':'NO PASAS A LA FINAL');col=qual?'#7CFFB2':'#ff5a6a';
    sub=EVT.round==='semi'&&SEMI_RUNS===1?'Terminaste '+pos+'º en la semifinal'+(qual?'':' · pasan los '+ADV+' primeros'):'Terminaste '+myStand+'º de tu manga con '+sumPts(EVT.me)+' puntos'+(qual?'':' · pasan los '+ADV+' primeros');}
  else{status='VAS '+myStand+'º EN TU MANGA';col=myStand<=ADV?'#7CFFB2':'#ffb03b';sub='Tras 3 mangas pasan los '+ADV+' con menos puntos (puntos = puesto en cada manga)';}
  if(!EVT.wc&&last&&qual===false&&EVT.round!=='final'){const N=EVT.groups.reduce((a,h)=>a+h.length,0),adv=EVT.round==='moto'?curHeats().length*ADV:8;
    place=adv+1+(myStand-ADV-1)*curHeats().length+Math.floor(Math.random()*curHeats().length);place=clamp(place,adv+1,N);
    sub+=' · CLASIFICACIÓN FINAL: PUESTO '+place+' DE '+N+'.';addEventLog({d:Date.now(),m:CUR.mode,t:TRACK_ID,c:(EVT.cat||CAT()).id,p:place,n:N,r:EVT.round==='moto'?'MANGAS':'SEMIFINAL'});}
  if(dnf)sub='DNF: no te levantaste a tiempo, terminas último ('+pos+'º) en esta carrera. '+sub;
  if(player.finishT!=null&&(!bestTime||player.finishT<bestTime)){bestTime=player.finishT;store.set('bmx_best_time_'+TRACK_ID,String(bestTime));}
  if(wasFinal){const N=EVT.wc?EVT.N:(EVT.groups?EVT.groups.reduce((a,h)=>a+h.length,0):8);place=pos;
    if(EVT.wc){wcAdvance();}
    addEventLog({d:Date.now(),m:CUR.mode,t:TRACK_ID,c:(EVT.cat||CAT()).id,p:pos,n:N,r:'FINAL'});sub+=' · Clasificación final: puesto '+pos+' de '+N+'.';}
  if(wasFinal&&pos<=3&&!dnf){addPodium({d:Date.now(),m:CUR.mode,t:TRACK_ID,p:pos,tm:player.finishT,lv:Math.round(myLvl),c:(EVT.cat||CAT()).id});
    const T3=podTotals();sub+=' · PODIO GUARDADO: llevas '+(T3.n+T3.legacy)+' podios ('+T3.all[0]+' oro, '+T3.all[1]+' plata, '+T3.all[2]+' bronce)';}
  if(unlockMsg)sub+=unlockMsg;
  const n0=riders.length,oldLvl=myLvl;let dl=((n0+1)/2-pos)*0.55-stats.crashes*0.9-(dnf?2:0);myLvl=clamp(Math.round((myLvl+dl)*10)/10,70,100);store.set('bmx_lvl',String(myLvl));
  lastRes={adv:advNow,place,over:!!EVT.over,lvlOld:oldLvl,lvl:myLvl,label:lbl,pos,dnf,time:player.finishT,table:ord.map(r=>({d:r.data,t:r.finishT})),stand:st.map(d=>({d,p:EVT.pts.get(d).slice()})),status,sub,col,qual,last,final:wasFinal,crashes:stats.crashes,maxV:stats.maxV};
  state='results';stateT=0;AU.silence();
  if(wasFinal)AU.jingle(pos<=3?'victory':'over');else if(last)AU.jingle(qual?'win':'over');else AU.fx('pass');
}
function wcPeekNext(){const st=EVT.stage;if(st.type==='lcq'||st.type==='r1'){const q=(EVT.direct?EVT.direct.length:st.heats.length*4)+(st.type==='lcq'?st.heats.length*2:0);return q<=8?'LA FINAL':elimName(Math.max(2,nextPow2(Math.ceil(q/8))));}
  const q=st.heats.length*st.adv;return q<=8?'LA FINAL':elimName(Math.max(2,nextPow2(Math.ceil(q/8))));}
function nextFromResults(){
  if(lastRes.final||(lastRes.last&&!lastRes.qual)||(EVT.wc&&EVT.over)){startEvent();return;}
  if(EVT.wc){if(lastRes.last){wcAdvance();
      // si pasaste directo, el LCQ se corre sin ti
      let g=0;while(!EVT.done&&!EVT.stage.heats.some(h=>h.includes(EVT.me))&&g<6){for(const h of EVT.stage.heats)for(let r=0;r<EVT.stage.runs;r++)simRun(h);wcAdvance();g++;}}
    else EVT.run++;setupRace();return;}
  if(lastRes.last){
    const q=curHeats().map(h=>standings(h).slice(0,ADV));
    const mix=(a,b)=>{const o=[];for(let i=0;i<ADV;i++)o.push(a[i],b[i]);return o;};
    if(EVT.round==='moto'){EVT.semis=[mix(q[0],q[1]),mix(q[2],q[3])];EVT.round='semi';}
    else{EVT.final=mix(q[0],q[1]);EVT.round='final';}
    EVT.run=1;for(const h of curHeats())for(const d of h)EVT.pts.set(d,[]);
  }else EVT.run++;
  setupRace();
}

/* ---- secuencia de la puerta (UCI: "OK riders, random start... riders ready... watch the gate") ---- */
function gateUpdate(dt){
  const t0=gateT;gateT+=dt;const at=x=>t0<x&&gateT>=x;
  if(at(0.02)){gateFile=GATEAUD.use&&GATEAUD.buf&&GATEAUD.drop!=null&&AU.ready;
    if(gateFile){gateSrc=AU.playBuf(GATEAUD.buf);greenT=0.02+GATEAUD.drop;}else{AU.fx('gateUp');greenT=null;gvDecode();gateVoice=!!(GVOICE.buf&&AU.ready);}}
  if(gateFile){if(gatePhase===0&&gateT>=greenT-2.4)gatePhase=1;}
  else{
    // protocolo UCI: "OK riders, random start" · 1,8 s · "Riders ready — watch the gate" · espera al azar de 0,1 a 2,7 s · luces y tonos
    if(gateVoice){   // voz real: al terminar "watch the gate", espera al azar de 0,1 a 2,7 s y luego los 4 tonos (la parrilla cae con el cuarto)
      if(at(1.0))gateSrc=AU.playBuf(GVOICE.buf);
      if(at(1.0+GVOICE.riders)){gatePhase=1;greenT=1.0+GVOICE.end+rnd(0.1,2.7)+0.36;}}
    else{            // sin el audio (por ejemplo, antes de tocar la pantalla): voz sintetizada del navegador
      if(at(1.0))AU.say('OK riders, random start');
      if(at(3.4))AU.say('Riders ready. Watch the gate.');
      if(at(4.6)){gatePhase=1;greenT=5.6+rnd(0.1,2.7)+0.36;}}}
  if(gatePhase===1){
    if(keys.pedal&&!falseStart&&gateT<greenT-0.36)falseStart=true;
    heartT-=dt;if(heartT<=0){heartT=0.62;AU.fx('heart');}
    const base=greenT-0.36;if(!gateFile)for(let k=0;k<4;k++)if(at(base+k*0.12))AU.fx(k===3?'beepGo':'beep');
    if(gateT>=greenT){state='race';raceT=0;if(!gateFile)AU.fx('gate');gateW=0;gateHit=0;if(falseStart){player.lock=0.45;
      if(!EVT.tut&&Math.random()<0.35){player.lastContact=null;EV.crash(player,'gatefall');}}}
  }
  for(const r of riders)r.v=0;
}

/* ============================ ACTUALIZACIÓN ============================ */
function update(dt){
  time+=dt;
  if(consume('quality')){const order=['auto','2','1','0'];qMode=order[(order.indexOf(qMode)+1)%4];store.set('bmx_quality',qMode);if(qMode!=='auto')qLevel=+qMode;else{qLevel=1;qUpDone=false;}applyQuality();msg('CALIDAD: '+(qMode==='auto'?'AUTOMÁTICA':QN[qLevel]),'#8ff',14);}
  if(consume('camfx')){CFX.amt=CFX.amt>0.9?0.5:CFX.amt>0.4?0:1;store.set('bmx_camfx',String(CFX.amt));msg('MOVIMIENTO DE CÁMARA: '+(CFX.amt>0.9?'COMPLETO':CFX.amt>0.4?'SUAVE':'MÍNIMO')+' (K)','#8ff',14);}
  if(consume('view')){setView((viewMode+1)%3);msg(VIEWN[viewMode]+' (V)','#8ff',14);}
  if(consume('gopro')){gopro=!gopro;store.set('bmx_gopro',gopro?'1':'0');msg(gopro?'LENTE GOPRO: ACTIVADA':'LENTE GOPRO: DESACTIVADA','#8ff',14);}
  if(consume('mute'))msg(AU.toggle()?'SONIDO APAGADO':'SONIDO ENCENDIDO','#fff',14);
  if(PRO()){if(consume('assist'))msg('EN PRO NO HAY AYUDAS','#ff4060',14);}
  else if(consume('assist')){assist=(assist+1)%3;store.set('bmx_assist',String(assist));msg(ASSIST[assist]+': '+ASSIST_DESC[assist],'#8ff',14);}
  {let d=0;if(consume('fovUp'))d=5;if(consume('fovDown'))d=-5;if(d){fovBase=clamp(fovBase+d,70,110);store.set('bmx_fov',String(fovBase));msg('CAMPO DE VISIÓN: '+fovBase+'°','#8ff',14);}}
  for(const m of msgs)m.life-=dt;msgs=msgs.filter(m=>m.life>0);
  if(bannerO){bannerO.life-=dt;if(bannerO.life<=0)bannerO=null;}
  shake=Math.max(0,shake-dt*2.2);flash=Math.max(0,flash-dt*1.6);fovKick=Math.max(0,fovKick-dt*0.8);
  switch(state){
    case 'title':stateT+=dt;menuMsgT=Math.max(0,menuMsgT-dt);gateDecode();gvDecode();
      {const lf=consume('left')||consume('pedal'),rt=consume('right')||consume('down');if(lf||rt){AU.unlock();AU.fx('pass');menuSel=(menuSel+MENU.length+(rt?1:-1))%MENU.length;}}
      if(stateT>0.3&&(consume('enter')||consume('pop')))titleGo();break;
    case 'config':stateT+=dt;gateDecode();gvDecode();
      if(consume('pedal')){cfgSel=(cfgSel+CFG.length-1)%CFG.length;AU.fx('tick');}
      if(consume('down')){cfgSel=(cfgSel+1)%CFG.length;AU.fx('tick');}
      {const lf=consume('left'),rt=consume('right');if((lf||rt)&&CFG[cfgSel].change){AU.unlock();AU.fx('pass');CFG[cfgSel].change(rt?1:-1);}}
      if(stateT>0.2&&(consume('enter')||consume('pop'))){AU.unlock();const c=CFG[cfgSel];if(c.enter)c.enter();else if(c.change)c.change(1);}
      else if(consume('pause'))cfgBack();break;
    case 'podios':stateT+=dt;if(consume('down'))podScroll++;if(consume('pedal'))podScroll=Math.max(0,podScroll-1);
      if(stateT>0.3&&(consume('enter')||consume('pop')||consume('pause'))){state='title';stateT=0;}break;
    case 'tracks':stateT+=dt;if(switching)break;
      {const L=modeTracks(trackMode);if(consume('left')||consume('pedal'))trackSel=(trackSel+L.length-1)%L.length;
      if(consume('right')||consume('down'))trackSel=(trackSel+1)%L.length;
      if(stateT>0.3&&(consume('enter')||consume('pop'))){AU.unlock();switchTrack(L[trackSel]);}
      else if(consume('pause')){if(trackBack==='results'){state='results';stateT=1.1;}else goTitle();}}break;
    case 'intro':stateT+=dt;
      if(GP&&!GP.done){const f=gpFree();
        if(consume('left')){GP.sel=(GP.sel+f.length-1)%f.length;AU.fx('tick');}if(consume('right')){GP.sel=(GP.sel+1)%f.length;AU.fx('tick');}
        if(stateT>0.5&&(consume('enter')||consume('pop'))){gpAssign(player,f[GP.sel]);GP.i++;gpAuto();AU.fx('pass');stateT=0.2;}
        break;}
      if(stateT>0.5&&(consume('enter')||consume('pop'))){state='gate';gateT=0;gatePhase=0;greenT=null;falseStart=false;reactShown=false;AU.stopMusic();}
      else if(consume('pause'))goTitle();break;
    case 'gate':gateUpdate(dt);break;
    case 'race':{let hitMenu=false;if(ptrClick){const c=ptrClick,b=menuBtn;if(c.x>=b.x&&c.x<=b.x+b.w&&c.y>=b.y&&c.y<=b.y+b.h){hitMenu=true;pressed.enter=false;}ptrClick=null;}
      if(consume('pause')||hitMenu){state='pause';pauseSel=0;pauseConfirm=false;pauseT=0;orbitA=null;ptrClick=null;AU.fx('pause');break;}}raceUpdate(dt);recFrame();
      if(gateHit<2){gateW+=dt*30;gateDrop+=gateW*dt;if(gateDrop>=1){gateDrop=1;if(gateHit===0){if(!gateFile)AU.fx('clang');gateW=-gateW*0.18;gateHit=1;}else{if(gateW>0.5)AU.fx('clang2');gateHit=2;gateW=0;}}}break;
    case 'pause':{
      if(consume('pedal')){pauseSel=(pauseSel+PAUSE_OPTS.length-1)%PAUSE_OPTS.length;pauseConfirm=false;AU.fx('tick');}
      if(consume('down')){pauseSel=(pauseSel+1)%PAUSE_OPTS.length;pauseConfirm=false;AU.fx('tick');}
      let pick=consume('enter')||consume('pop');
      if(ptrClick){const c=ptrClick;ptrClick=null;const i=pauseBtns.findIndex(b=>c.x>=b.x&&c.x<=b.x+b.w&&c.y>=b.y&&c.y<=b.y+b.h);if(i>=0){if(i!==pauseSel)pauseConfirm=false;pauseSel=i;pick=true;}}
      if(consume('pause')){state='race';AU.fx('pause');break;}
      if(pick){const o=PAUSE_OPTS[pauseSel];
        if(o==='CONTINUAR'){state='race';AU.fx('pause');}
        else if(o==='REINICIAR CARRERA'){if(!pauseConfirm){pauseConfirm=true;AU.fx('tick');}else{AU.fx('pause');setupRace();}}
        else if(o==='VOLVER AL MENÚ'){if(!pauseConfirm){pauseConfirm=true;AU.fx('tick');}else{AU.fx('pause');goTitle();}}}
      break;}
    case 'replay':replayUpdate(dt);break;
    case 'results':stateT+=dt;if(stateT>0.5&&consume('getup')&&startReplay())break;if(stateT>1&&lastRes&&(lastRes.final||(lastRes.last&&!lastRes.qual))&&consume('change')){openTracks('results',CUR.mode);break;}if(stateT>1&&(consume('enter')||consume('pop')))nextFromResults();else if(stateT>0.5&&consume('pause'))goTitle();break;
  }
  if(player&&state==='race'){const p=player;AU.amb(Math.max(0,p.v),p.air,!p.air&&p.crashT<=0,0.08+(p.s>FIN-60?0.12:0)+(p.finishT!=null?0.15:0)+AMB.E.value*0.22,dt);}
}

/* ============================ CÁMARA Y DIBUJO ============================ */
// cámara en una caída: das vueltas con el cuerpo y luego buscas tu bici
const camE=new THREE.Euler(0,0,0,'YXZ'),camQ=new THREE.Quaternion(),camDummy=new THREE.Camera();
/* ---- FASE 1 · movimiento de cámara: ruido suave (no azar por cuadro), resortes para impactos, vibración según terreno ---- */
const CFX={amt:clamp(+store.get('bmx_camfx','1'),0,1),ldY:0,ldV:0,ldP:0,ldPV:0,trm:0,lean:0,leanV:0,blend:1,mode:'',rel:new V3(),q:new THREE.Quaternion(),fov:0,hy:null};
const _h1=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function vnoise(x){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return (_h1(i)*(1-u)+_h1(i+1)*u)*2-1;}           // ruido continuo en [-1,1]
const nz=(t,f,seed)=>vnoise(t*f+seed*17.3)*0.7+vnoise(t*f*2.3+seed*5.1)*0.3;
// un aterrizaje empuja el resorte: la cámara baja y cabecea, y vuelve sin rebotar de más
function camLand(vn){const k=clamp((vn-1.2)/7,0,1);CFX.ldV-=2.4*k+0.3;CFX.ldPV-=1.6*k+0.15;}
function camFxStep(p,dt){const d=Math.min(dt,0.05);
  // resorte casi críticamente amortiguado (sin oscilación artificial)
  CFX.ldV+=(-160*CFX.ldY-22*CFX.ldV)*d;CFX.ldY+=CFX.ldV*d;CFX.ldPV+=(-120*CFX.ldP-20*CFX.ldPV)*d;CFX.ldP+=CFX.ldPV*d;
  // vibración del terreno: crece con la velocidad, más en rollers/transiciones, nada en el aire
  let tv=0;if(p&&!p.air&&p.crashT<=0){tv=clamp(p.v/16,0,1);tv*=1+clamp(Math.abs(TR.d2h(p.s))*0.6,0,0.8);if(p.ctl&&p.ctl.absorb)tv*=0.7;}
  CFX.trm+=(tv-CFX.trm)*Math.min(1,d*6);}
// curvatura suavizada (la misma que usa la física) → inclinación y giro de cámara sin saltos al entrar al peralte
function camCurveLean(p,ahead){const k=TR.k(p.s+ahead),ke=k/Math.max(0.2,1-k*p.u),v=Math.max(0,p.v);return Math.atan(v*v*ke/G);}
// transición suave entre cámaras (casco ↔ tercera persona ↔ lateral ↔ caída)
function camBlendBegin(p){CFX.blend=0;surf(p.s,p.u,p.air?p.y:TR.h(p.s),tmpV2);CFX.rel.copy(cam.position).sub(tmpV2);CFX.q.copy(cam.quaternion);CFX.fov=cam.fov;}
function camBlendApply(p,dt){if(CFX.blend>=1)return;CFX.blend=Math.min(1,CFX.blend+dt/0.4);const e=CFX.blend*CFX.blend*(3-2*CFX.blend);
  surf(p.s,p.u,p.air?p.y:TR.h(p.s),tmpV2);tmpV2.add(CFX.rel);cam.position.lerpVectors(tmpV2,cam.position,e);
  const q=cam.quaternion.clone();cam.quaternion.copy(CFX.q).slerp(q,e);cam.fov=lerp(CFX.fov,cam.fov,e);cam.updateProjectionMatrix();}
function crashCamera(p,dt){const c=p.cr,q=c.p;surf(q.s,q.u,TR.h(q.s)+q.h+0.3,cam.position);
  if(c.t<1.1||q.rollT>0){camE.set(-0.25+Math.sin(q.rx)*0.6,-TR.psi(q.s)-Math.PI/2+q.ry*0.5,q.rz*0.6+Math.sin(q.rx)*0.2);camQ.setFromEuler(camE);cam.quaternion.slerp(camQ,Math.min(1,dt*12));}
  else{surf(c.b.s,c.b.u,TR.h(c.b.s)+c.b.h+0.3,tmpV);camDummy.position.copy(cam.position);camDummy.lookAt(tmpV);camDummy.rotateZ(0.45*(q.rest||1));cam.quaternion.slerp(camDummy.quaternion,Math.min(1,dt*3));}
  if(shake>0)cam.rotation.z+=nz(time,9,1)*shake*0.03*CFX.amt;
  cam.fov=lerp(cam.fov,fovBase,Math.min(1,dt*4));cam.updateProjectionMatrix();vm.visible=false;}
const _sa=new V3(),_sb=new V3(),_su=new V3(),scPos=new V3(),scLook=new V3();let scInit=false,scSide=0;
function sideCamera(p,dt){
  const c=p.cr,s=c?c.p.s:p.s,u=c?c.p.u:p.u,h=c?TR.h(s)+c.p.h:(p.air?p.y:TR.h(s));
  if(!scSide){let d=0;for(let x=5;x<TR.END&&!d;x+=2)d=TR.dir(x);scSide=d||1;}   // del lado de adentro del primer peralte
  surf(s,u,h,_sa);surf(s+1.5,u,TR.h(s+1.5),_sb);_sb.sub(_sa);_sb.y=0;_sb.normalize();          // hacia adelante
  surf(s,u+1,h,_su);_su.sub(_sa);_su.y=0;_su.normalize();                                       // hacia +u
  const dir=TR.dir(s+4),outside=dir&&dir!==scSide?1:0;bermOut=lerp(bermOut,outside,Math.min(1,dt*2));
  const D=10.5+bermOut*1.5,H=1.9+bermOut*4.2;
  const tgt=_sa.clone().addScaledVector(_su,scSide*D).addScaledVector(_sb,-0.8);tgt.y=_sa.y+H;
  const look=_sa.clone().addScaledVector(_sb,2.2);look.y=_sa.y+0.9;
  if(!scInit){scPos.copy(tgt);scLook.copy(look);scInit=true;}
  const k=1-Math.exp(-dt*5);scPos.lerp(tgt,k);scLook.lerp(look,1-Math.exp(-dt*8));
  cam.position.copy(scPos);cam.up.set(0,1,0);cam.lookAt(scLook);
  if(shake>0){cam.rotation.z+=nz(time,9,2)*shake*0.02*CFX.amt;}cam.position.y+=CFX.ldY*0.25*CFX.amt;
  cam.fov=lerp(cam.fov,42+Math.min(8,p.v*0.25),Math.min(1,dt*3));cam.updateProjectionMatrix();vm.visible=false;}
let bermOut=0;
// tercera persona: detrás y un poco arriba del piloto, se inclina en los peraltes y se aleja con la velocidad
const _cf=new V3(),chF=new V3(1,0,0);let chRoll=0;
function chaseCamera(p,dt){
  const c=p.cr,s=c?c.p.s:p.s,u=c?c.p.u:p.u,h=c?TR.h(s)+c.p.h:(p.air?p.y:TR.h(s));
  surf(s,u,h,_sa);surf(s+3,u,TR.h(s+3),_sb);_cf.copy(_sb).sub(_sa);_cf.y=0;if(_cf.lengthSq()<1e-6)_cf.copy(chF);_cf.normalize();
  if(!scInit)chF.copy(_cf);chF.lerp(_cf,1-Math.exp(-dt*3.2)).normalize();
  const sp=c?0:p.v,D=4.4+Math.min(1.6,sp*0.08),H=1.85+Math.min(0.5,sp*0.02)+(p.air?0.45:0);
  const tgt=_sa.clone().addScaledVector(chF,-D);
  // en las curvas la cámara sigue el trazado por detrás (no corta por fuera del peralte) y el piloto se ve más grande
  if(!c){const sb=Math.max(0,s-D),hb=TR.h(sb);surf(sb,u*0.85,hb,tmpV);tgt.lerp(tmpV,clamp(Math.abs(TR.k(s))*RB*0.6,0,0.6));}
  tgt.y=Math.max(_sa.y+H,TR.h(Math.max(0,s-D))+0.9);
  const look=_sa.clone().addScaledVector(chF,5.5);look.y=_sa.y+0.9+(p.air?0.4:0);
  if(!c){surf(Math.min(TR.END,s+7),u*0.6,TR.h(Math.min(TR.END,s+7))+0.9,tmpV);look.lerp(tmpV,0.35);}   // mira hacia donde va la pista (entrada de curva)
  // se suaviza la posición RELATIVA al piloto: la cámara no se queda atrás con la velocidad, solo suaviza los giros
  tgt.sub(_sa);look.sub(_sa);
  if(!scInit){scPos.copy(tgt);scLook.copy(look);scInit=true;}
  scPos.lerp(tgt,1-Math.exp(-dt*6));scLook.lerp(look,1-Math.exp(-dt*9));
  cam.position.copy(_sa).add(scPos);cam.up.set(0,1,0);cam.lookAt(tmpV.copy(_sa).add(scLook));
  const kr=c?0:clamp(camCurveLean(p,4)*0.22,-0.16,0.16);chRoll=lerp(chRoll,kr,Math.min(1,dt*3));cam.rotateZ(chRoll);
  const A=CFX.amt;cam.position.y+=CFX.ldY*0.45*A+nz(time,7,3)*0.012*CFX.trm*A;cam.rotateX(CFX.ldP*0.35*A);
  if(shake>0){cam.rotation.z+=nz(time,9,4)*shake*0.03*A;cam.position.y+=nz(time,8,5)*shake*0.04*A;}
  cam.fov=lerp(cam.fov,64+Math.min(12,sp*0.4),Math.min(1,dt*3));cam.updateProjectionMatrix();vm.visible=false;}
// en pausa la cámara gira despacio alrededor de tu piloto
let orbitA=null;
function pauseCamera(p,dt){const s=p.s,h=p.air?p.y:TR.h(s);surf(s,p.u,h+0.9,_sa);
  if(orbitA==null){orbitA=Math.atan2(cam.position.z-_sa.z,cam.position.x-_sa.x);scInit=false;}
  orbitA+=dt*0.22;const R=6.5,tx=_sa.x+Math.cos(orbitA)*R,tz=_sa.z+Math.sin(orbitA)*R,ty=Math.max(_sa.y+1.6,TR.h(clamp(s,0,TR.END))+1.2);
  cam.position.lerp(tmpV.set(tx,ty,tz),1-Math.exp(-dt*3));cam.up.set(0,1,0);cam.lookAt(_sa);
  cam.fov=lerp(cam.fov,55,Math.min(1,dt*2));cam.updateProjectionMatrix();vm.visible=false;}
function updateCamera(dt){
  if(window.__camOverride){const o=window.__camOverride;cam.position.set(bbox.cx+o[0],o[1],bbox.cz+o[2]);cam.lookAt(bbox.cx+o[3],o[4],bbox.cz+o[5]);cam.fov=70;cam.updateProjectionMatrix();return;}
  if(state==='title'||!player){const s=(time*13)%(TR.END-30)+5,h=TR.h(s);surf(s,1.5,h+3.2,cam.position);surf(s+14,0,TR.h(s+14)+1.2,tmpV);cam.lookAt(tmpV);cam.fov=70;cam.updateProjectionMatrix();return;}
  if(state==='replay'&&RP){const q=REC.riders[RP.sel];if(viewMode===2)sideCamera(q,dt);else chaseCamera(q,dt);return;}
  const p=player,s=p.s,dir=TR.dir(s),bk=TR.bank(s);
  if(state==='pause'){pauseCamera(p,dt);CFX.mode='pause';return;}
  camFxStep(p,dt);
  const ext=sideCam&&state!=='results'&&state!=='crashOut'||sideCam&&p.cr;
  const mode=ext?(viewMode===1?'chase':'side'):p.cr?'crash':'fp';
  if(CFX.mode&&CFX.mode!=='pause'&&mode!==CFX.mode&&(state==='race'||state==='gate'||state==='crashOut'))camBlendBegin(p);
  if(CFX.mode==='pause')CFX.blend=1;CFX.mode=mode;
  if(ext){if(viewMode===1)chaseCamera(p,dt);else sideCamera(p,dt);camBlendApply(p,dt);return;}
  scInit=false;
  if(p.cr){crashCamera(p,dt);camBlendApply(p,dt);return;}
  const tgtEye=(p.ctl.absorb&&!p.air?1.08:1.45)+(p.pedaling?Math.sin(p.crank*2)*0.025:0);
  eye=lerp(eye,tgtEye,Math.min(1,dt*9));
  // la cabeza no copia cada bache: el cuerpo absorbe parte de los rollers (promedio espacial, sin retraso en las subidas)
  let by;if(p.air)by=p.y;else{const hS=(TR.h(s-1.1)+TR.h(s)*2+TR.h(s+1.1))/4,ab=p.ctl.absorb?0.55:0.3;by=lerp(TR.h(s),hS,ab);}
  surf(s,p.u,by,cam.position);cam.position.y+=eye;
  const A=CFX.amt,vib=CFX.trm*A;cam.position.y+=nz(time,13,6)*0.010*vib+nz(time,31,7)*0.003*vib+CFX.ldY*A;
  // mirar adelante: inclinación según el terreno o el vuelo
  let tp;if(p.air)tp=(p.ap||0)*0.55-0.05;else{const ahead=TR.h(s+4)-TR.h(s);tp=Math.atan2(ahead,4)*0.75-0.07;}
  if(p.crashT>0||state==='crashOut'){tp=-0.6;}
  camPitch=lerp(camPitch,tp,Math.min(1,dt*7));const pitchFx=(CFX.ldP+nz(time,11,8)*0.004*vib)*A;
  // inclinación natural: la bici se inclina según la fuerza de la curva (anticipando la entrada); la cabeza se inclina menos
  let tgt=0;if(!p.air&&p.crashT<=0)tgt=camCurveLean(p,3);
  tgt=clamp(tgt+p.lv*0.07,-0.75,0.75);
  leanV+=((tgt-lean)*38-leanV*10)*Math.min(dt,0.05);lean+=leanV*Math.min(dt,0.05);
  let tr=lean*0.38+dir*bk*0.12+(p.pedaling&&!p.air?Math.sin(p.crank)*0.012*clamp(p.v/8,0.3,1)*A:0);if(p.crashT>0)tr=1.1;
  camRoll=lerp(camRoll,tr,Math.min(1,dt*6));
  let dpsi=TR.psi(s+6)-TR.psi(s);const tyaw=-dpsi*0.45-p.lv*0.03;camYawOff=lerp(camYawOff,tyaw,Math.min(1,dt*3.5));
  const sh=shake*0.06;
  let throwP=throwT>0?-0.25*Math.sin(Math.PI*clamp(1-throwT/0.4,0,1)):0;
  cam.rotation.set(camPitch+throwP+pitchFx+nz(time,10,9)*sh*A,-TR.psi(s)-Math.PI/2+camYawOff+nz(time,10,10)*sh*0.5*A,camRoll+nz(time,10,11)*sh*0.5*A);
  if(p.crashT>0||state==='crashOut')cam.position.y-=0.9;
  const fv=clamp((p.v-4)/14,0,1),fov=fovBase+13*fv*fv*(3-2*fv);cam.fov=lerp(cam.fov,fov,Math.min(1,dt*4));cam.updateProjectionMatrix();
  camBlendApply(p,dt);
  // viewmodel
  const bob=p.pedaling?Math.sin(p.crank*2)*0.012:0,mo=riderMotion(p,dt);
  vm.position.set(-p.lv*0.01,-0.36+1.3+bob+(p.ctl.absorb?0.1:0)+mo.comp*0.07+mo.pump*0.04-mo.ext*0.05+nz(time,9,12)*shake*0.02,-0.62+0.75+(p.ctl.absorb?0.08:0)+(throwT>0?-0.12:0));
  manualA=lerp(manualA,p.manual&&!p.air?0.2+0.03*Math.sin(time*2.6):0,Math.min(1,dt*(p.manual?4:6)));
  vm.rotation.set((p.air?clamp(((p.ap||0)-Math.atan2(p.vy,Math.max(1,p.vx)))*0.6,-0.3,0.3):0)+mo.bp*0.7+mo.pre*0.06,-(p.lv*0.05)-dir*bk*0.15,0);
  vmPivot.rotation.x=manualA;
  vmPivot.rotation.z=clamp((lean-camRoll)*0.45,-0.26,0.26);
  vmWheel.children.forEach(c=>{});vmWheel.rotation.x-=dt*Math.max(0,p.v)/0.26;
  vm.visible=!(p.crashT>0||state==='crashOut');
}
const DUSTN=500,dustPos=new Float32Array(DUSTN*3),dustLife=new Float32Array(DUSTN),dustL0=new Float32Array(DUSTN),dustVel=new Float32Array(DUSTN*3),dustSz=new Float32Array(DUSTN),dustS0=new Float32Array(DUSTN),dustA=new Float32Array(DUSTN),dustA0=new Float32Array(DUSTN);let dustI=0;
const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));dustGeo.setAttribute('aSize',new THREE.BufferAttribute(dustSz,1));dustGeo.setAttribute('aAlpha',new THREE.BufferAttribute(dustA,1));
const dustBlob=canvasTex(64,64,(x,w,h)=>{for(let i=0;i<6;i++){const cx=rnd(22,42),cy=rnd(22,42),r=rnd(14,24),g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,0.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}});
const dustU=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},col:{value:new THREE.Color(0xc8a070)},uScale:{value:400}}]);dustU.map.value=dustBlob;
const dustPts=new THREE.Points(dustGeo,new THREE.ShaderMaterial({uniforms:dustU,transparent:true,depthWrite:false,fog:true,
  vertexShader:'attribute float aSize,aAlpha;uniform float uScale;varying float vA;\n#include <fog_pars_vertex>\nvoid main(){vA=aAlpha;vec4 mvPosition=modelViewMatrix*vec4(position,1.0);gl_PointSize=min(400.0,aSize*uScale/max(0.5,-mvPosition.z));gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'uniform sampler2D map;uniform vec3 col;varying float vA;\n#include <fog_pars_fragment>\nvoid main(){vec4 t=texture2D(map,gl_PointCoord);if(t.a*vA<0.004)discard;gl_FragColor=vec4(col,t.a*vA);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}'}));
dustPts.frustumCulled=false;scene.add(dustPts);dustU.col.value.setHex(CUR.dirt).offsetHSL(0,-0.12,0.16);
// kind: 'roll' estela al rodar · 'land' golpe al aterrizar · 'skid' derrape en curva o frenada (sale de lado)
function emitDust(r,kind,k){kind=kind||'roll';k=k||1;if(r.s<24)return;   // la rampa es de asfalto: no levanta polvo
  const i=dustI;dustI=(dustI+1)%DUSTN;const h=r.air?r.y:TR.h(r.s);surf(r.s-(kind==='land'?0.2:0.6),r.u+rnd(-0.25,0.25),h+0.12,tmpV);dustPos[i*3]=tmpV.x;dustPos[i*3+1]=tmpV.y;dustPos[i*3+2]=tmpV.z;
  const p=TR.psi(r.s),fx=Math.cos(p),fz=Math.sin(p),nx=Math.sin(p),nz=-Math.cos(p);let sp=rnd(0.6,2),up=rnd(0.3,1.1),lat=rnd(-0.5,0.5);
  if(kind==='land'){sp=rnd(-1.5,2.5);up=rnd(0.4,1.6);lat=rnd(-2.2,2.2);}else if(kind==='skid'){const out=-Math.sign(TR.k(r.s))||1;lat=out*rnd(1.2,3.2)*k;sp=rnd(0,1.5);up=rnd(0.3,1.2);}
  dustVel[i*3]=-fx*sp+nx*lat;dustVel[i*3+1]=up;dustVel[i*3+2]=-fz*sp+nz*lat;
  dustL0[i]=dustLife[i]=rnd(0.9,1.8)*(kind==='roll'?0.8:1.2);dustS0[i]=rnd(0.35,0.7)*(kind==='roll'?1:1.4)*Math.min(1.5,k);dustA0[i]=(kind==='roll'?0.3:0.45)*Math.min(1.3,k);}
function updDust(dt){for(let i=0;i<DUSTN;i++){if(dustLife[i]<=0){dustA[i]=0;dustPos[i*3+1]=-50;continue;}dustLife[i]-=dt;const t=1-dustLife[i]/dustL0[i];
    dustPos[i*3]+=dustVel[i*3]*dt;dustPos[i*3+1]+=dustVel[i*3+1]*dt;dustPos[i*3+2]+=dustVel[i*3+2]*dt;const dr=Math.exp(-1.8*dt);dustVel[i*3]*=dr;dustVel[i*3+2]*=dr;dustVel[i*3+1]=dustVel[i*3+1]*dr-0.25*dt;
    dustSz[i]=dustS0[i]*(1+t*3.2);dustA[i]=dustA0[i]*Math.min(1,t*6)*(1-t)*(1-t);}
  dustGeo.attributes.position.needsUpdate=true;dustGeo.attributes.aSize.needsUpdate=true;dustGeo.attributes.aAlpha.needsUpdate=true;
  const sz=renderer.getDrawingBufferSize(tmpV2);dustU.uScale.value=sz.y/(2*Math.tan(cam.fov*Math.PI/360));}
function render(dt){
  updDust(dt);updPuffs(dt);dustPts.visible=!arcade;
  if(arcade&&riders.length&&(state==='race')){puffT-=dt;if(puffT<=0){puffT=0.045;for(const r of riders){if(r.air||r.crashT>0||r.v<5)continue;if(Math.hypot(r.s-player.s,r.u-player.u)>45)continue;if(Math.random()<0.35+r.v*0.02)emitPuff(r,false);}}}
  {AMB.exc=Math.max(0,AMB.exc-dt*0.3);if(state==='race'&&greenT!=null&&raceT>greenT&&raceT<greenT+1.2)crowdBump(0.75);if(player&&player.finishT!=null&&state==='race')crowdBump(1);
    AMB.E.value+=(AMB.exc-AMB.E.value)*Math.min(1,dt*6);AMB.T.value=time;if(player)surf(player.s,player.u,0,AMB.F.value);else AMB.F.value.copy(cam.position);}
  for(const f of animFns)f(time,dt);
  renderer.info.autoReset=false;renderer.info.reset();
  updateCamera(dt);
  sky.position.copy(cam.position);stars.position.copy(cam.position);if(sunGlow.visible)sunGlow.position.copy(cam.position).addScaledVector(sunDirV,1200);
  skyU.flash.value=lightning>0?lightning*1.6:0;hemi.intensity=THEMES[themeName].hemiI+(lightning>0?lightning*3:0);
  if(rain.m.visible){const p=rain.p,c=cam.position;for(let i=0;i<rain.n;i++){const d=rain.d[i];d[1]-=dt*28;if(d[1]<-2){d[1]=rnd(18,26);d[0]=rnd(-30,30);d[2]=rnd(-30,30);}
    p[i*6]=c.x+d[0];p[i*6+1]=c.y+d[1];p[i*6+2]=c.z+d[2];p[i*6+3]=c.x+d[0]+0.15;p[i*6+4]=c.y+d[1]-1.1;p[i*6+5]=c.z+d[2];}rain.m.geometry.attributes.position.needsUpdate=true;}
  gateBar.rotation.x=-Math.PI/2*sstep(gateDrop);
  const extV=sideCam||state==='pause'||state==='replay';for(const [r,m] of riderMeshes){if(m.isPl){m.g.visible=!!r.cr||extV;m.bodyP.visible=extV;if(!m.g.visible)continue;}poseRider(m,r,time);if(sideCam&&!m.isPl){m.g.visible=m.g.position.distanceTo(cam.position)>3.4;}else if(!m.isPl)m.g.visible=true;if(!r.cr){const dd=m.g.position.distanceTo(cam.position);m.tag.material.opacity=sideCam?clamp((dd-4)/4,0,1)*clamp((40-dd)/15,0,1)*0.85:clamp((dd-3)/6,0,1);}}
  // la sombra sigue a la cámara
  tmpV.copy(cam.position);tmpV.y=0;sunL.target.position.copy(tmpV);sunL.position.copy(tmpV).addScaledVector(sunDirV,150);
  const fp=player&&state!=='title'&&state!=='tracks'&&!sideCam&&state!=='pause'&&state!=='replay';
  if(gopro&&fp){renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.clearDepth();renderer.render(vmScene,vmCam);renderer.setRenderTarget(null);renderer.clear();renderer.render(postScene,postCam);}
  else{renderer.clear();renderer.render(scene,cam);if(fp){renderer.clearDepth();renderer.render(vmScene,vmCam);}}
  drawHUD();
}

/* ============================ HUD ============================ */
const F=s=>`bold ${s}px "Courier New",Courier,monospace`;
function T(s,x,y,size,col,align,ol){hx.font=F(size);hx.textAlign=align||'center';hx.textBaseline='middle';if(ol!==false){hx.lineWidth=Math.max(2,size/5);hx.strokeStyle='rgba(0,0,0,0.85)';hx.lineJoin='round';hx.strokeText(s,x,y);}hx.fillStyle=col;hx.fillText(s,x,y);}
function wrapT(s,maxW,size){hx.font=F(size);const w=s.split(' '),L=[];let c='';for(const x of w){const t=c?c+' '+x:x;if(hx.measureText(t).width>maxW&&c){L.push(c);c=x;}else c=t;}if(c)L.push(c);return L;}
function btn(x,y,w,h,label,id,click,opt){opt=opt||{};const hv=hzHover===id||opt.sel;hx.fillStyle=hv?'rgba(255,210,26,0.3)':(opt.bg||'rgba(255,255,255,0.1)');hx.fillRect(x,y,w,h);
  hx.strokeStyle=hv?'#ffd21a':'rgba(255,255,255,0.35)';hx.lineWidth=hv?3:1.5;hx.strokeRect(x,y,w,h);T(label,x+w/2,y+h/2+1,opt.size||15,hv?'#ffd21a':(opt.col||'#fff'));hot(x,y,w,h,id,click,opt.hover);}
function panel(a){hx.fillStyle=`rgba(6,8,16,${a})`;hx.fillRect(0,0,LW,LH);}
const ordn=n=>n+'º';
const natCol=d=>d.isPlayer?'#ff4fb3':(NAT[d.nat]||NAT.AIN)[2];
const WT=t=>t*TS;const fmtT=t=>t==null?'DNF':WT(t).toFixed(3)+' s';
const mini=(()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of cpts){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);}return{a,b,c,d};})();
function drawMini(x0,y0,w,h){const sc=Math.min(w/(mini.b-mini.a),h/(mini.d-mini.c));const mx=X=>x0+(X-mini.a)*sc,my=Z=>y0+(Z-mini.c)*sc;
  hx.fillStyle='rgba(0,0,0,0.45)';hx.fillRect(x0-8,y0-8,w+16,(mini.d-mini.c)*sc+16);
  hx.strokeStyle='rgba(255,255,255,0.75)';hx.lineWidth=4;hx.beginPath();cpts.forEach((p,i)=>i?hx.lineTo(mx(p[0]),my(p[1])):hx.moveTo(mx(p[0]),my(p[1])));hx.stroke();
  hx.fillStyle='#fff';hx.fillRect(mx(TR.x(FIN))-2,my(TR.z(FIN))-5,4,10);
  for(const r of riders){if(r.isPlayer)continue;hx.fillStyle=natCol(r.data);hx.beginPath();hx.arc(mx(TR.x(r.s)),my(TR.z(r.s)),3.5,0,Math.PI*2);hx.fill();}
  const p=player;hx.fillStyle='#ff4fb3';hx.beginPath();hx.arc(mx(TR.x(p.s)),my(TR.z(p.s)),5.5,0,Math.PI*2);hx.fill();hx.strokeStyle='#fff';hx.lineWidth=1.5;hx.stroke();}
let helmetCache=null,helmetKey='';
function drawHelmet(){
  const key=hud.width+'x'+hud.height;
  if(!helmetCache||helmetKey!==key){helmetKey=key;helmetCache=document.createElement('canvas');helmetCache.width=hud.width;helmetCache.height=hud.height;
    const real=hx;const c=helmetCache.getContext('2d');c.setTransform(HS*dpr,0,0,HS*dpr,0,0);hx=c;try{
  // visera: solo un borde arriba, desenfocado
  hx.save();try{hx.filter='blur(5px)';}catch(e){}
  hx.fillStyle='rgba(14,12,18,0.95)';hx.beginPath();hx.moveTo(-20,-20);hx.lineTo(LW+20,-20);hx.lineTo(LW+20,LH*0.035);hx.bezierCurveTo(LW*0.75,LH*0.075,LW*0.25,LH*0.075,-20,LH*0.035);hx.closePath();hx.fill();
  hx.strokeStyle='rgba(255,79,179,0.85)';hx.lineWidth=5;hx.beginPath();hx.moveTo(LW*0.12,LH*0.05);hx.bezierCurveTo(LW*0.35,LH*0.075,LW*0.65,LH*0.075,LW*0.88,LH*0.05);hx.stroke();
  // mentonera: curva oscura abajo al centro
  const g=hx.createLinearGradient(0,LH*0.86,0,LH);g.addColorStop(0,'rgba(20,18,24,0.0)');g.addColorStop(0.25,'rgba(20,18,24,0.92)');g.addColorStop(1,'rgba(8,8,10,1)');
  hx.fillStyle=g;hx.beginPath();hx.moveTo(LW*0.26,LH+20);hx.bezierCurveTo(LW*0.33,LH*0.94,LW*0.42,LH*0.925,LW*0.5,LH*0.925);hx.bezierCurveTo(LW*0.58,LH*0.925,LW*0.67,LH*0.94,LW*0.74,LH+20);hx.closePath();hx.fill();
  hx.strokeStyle='rgba(139,61,255,0.55)';hx.lineWidth=4;hx.beginPath();hx.moveTo(LW*0.34,LH*0.965);hx.bezierCurveTo(LW*0.42,LH*0.94,LW*0.58,LH*0.94,LW*0.66,LH*0.965);hx.stroke();
  // rejilla de ventilación de la mentonera
  hx.fillStyle='rgba(60,60,70,0.7)';for(let k=-3;k<=3;k++){hx.fillRect(LW*0.5+k*14-4,LH*0.965,8,LH*0.025);}
  hx.restore();}finally{hx=real;}}
  hx.drawImage(helmetCache,0,0,LW,LH);
}
function speedLines(v){if(v<7)return;const a=clamp((v-7)/9,0,1)*0.42;hx.strokeStyle=`rgba(255,255,255,${a})`;hx.lineWidth=1.5;for(let i=0;i<22;i++){const ang=(i/22)*Math.PI*2+time*0.3,r1=LH*(0.45+((time*3+i*0.37)%1)*0.3);hx.beginPath();hx.moveTo(LW/2+Math.cos(ang)*r1,LH/2+Math.sin(ang)*r1*0.8);hx.lineTo(LW/2+Math.cos(ang)*(r1+60),LH/2+Math.sin(ang)*(r1+60)*0.8);hx.stroke();}}
// indicador de salto: un anillo que se cierra hasta el momento exacto de bajar el cuerpo
function drawCue(){
  if(!cue||state!=='race'||(EVT&&EVT.tut&&TUT&&TUT.waiting))return;const cx=LW/2,cy=LH*0.6;
  if(cue.type==='down'){
    const k=clamp((cue.dl-1.3)/8,0,1);const now=cue.dl<1.6;
    hx.lineWidth=6;hx.strokeStyle=now?'#ffd21a':'rgba(255,255,255,0.75)';hx.beginPath();hx.arc(cx,cy,26+k*70,0,Math.PI*2);hx.stroke();
    hx.lineWidth=3;hx.strokeStyle='rgba(255,210,26,0.9)';hx.beginPath();hx.arc(cx,cy,26,0,Math.PI*2);hx.stroke();
    T('S',cx,cy+2,30,now?'#ffd21a':'#fff');
    if(now){T('¡S AHORA! BAJA EL CUERPO',cx,cy+50,22,keys.down?'#7CFFB2':'#ffd21a');}
  }else if(cue.type==='up'){T('W',cx,cy,34,'#ff8f6b');T('¡PEDALEA! (mantén W)',cx,cy+38,20,'#ff8f6b');}
  else if(cue.type==='pump'){hx.globalAlpha=0.8;T('S PUMP',cx,cy+10,20,keys.down?'#7CFFB2':'#8ff');hx.globalAlpha=1;}
}
function drawHUD(){
  hx.setTransform(1,0,0,1,0,0);hx.clearRect(0,0,hud.width,hud.height);hx.setTransform(HS*dpr,0,0,HS*dpr,0,0);
  HZlast=HZ;HZ=[];
  if(isPhone&&innerHeight>innerWidth*1.05){hx.fillStyle='rgba(5,5,12,0.94)';hx.fillRect(0,0,LW,LH);   // el juego es horizontal
    hx.save();hx.translate(LW/2,LH/2-80);hx.rotate(Math.sin(time*2)*0.5-0.5);hx.scale(2,2);hx.strokeStyle='#ffd21a';hx.lineWidth=5;hx.strokeRect(-30,-50,60,100);hx.fillStyle='#ffd21a';hx.fillRect(-8,38,16,4);hx.restore();
    T('GIRA TU CELULAR',LW/2,LH/2+90,62,'#fff');T('RIDER #20 se juega en horizontal',LW/2,LH/2+150,28,'#bbb','center',false);return;}
  if(state==='title'){drawTitle();return;}
  if(state==='config'){drawConfig();return;}
  if(state==='podios'){drawPodios();return;}
  if(state==='tracks'){if(!window.__camOverride)drawTracks();return;}
  const p=player;if(!p)return;
  if(state==='pause'&&player){drawPause();return;}
  if(state==='replay'&&RP){drawReplay();return;}
  if(state==='race'||state==='gate'){
    if(!sideCam){speedLines(p.v);drawHelmet();}
    if(flash>0){hx.fillStyle=`rgba(${flashC},${flash*0.45})`;hx.fillRect(0,0,LW,LH);}
    const y0=LH*0.09;
    T(raceLabel(),18,y0+4,13,'#9fd0ff','left');
    if(!EVT.tut)T(ordn(rank)+' / '+riders.length,18,y0+36,36,rank<=ADV?'#7CFFB2':'#fff','left');
    if(!EVT.tut)T(WT(state==='gate'?0:raceT).toFixed(2)+' s',176,y0+40,16,'#ddd','left');
    // orden en vivo
    const ord=rankOf();
    if(!EVT.tut)ord.forEach((r,i)=>{const yy=y0+70+i*19;const me=r.isPlayer;hx.fillStyle=me?'rgba(255,79,179,0.35)':i<ADV?'rgba(0,0,0,0.45)':'rgba(0,0,0,0.3)';hx.fillRect(14,yy-9,206,18);
      T(String(i+1),24,yy,12,i<ADV?'#7CFFB2':'#ccc','left',false);T(r.data.plate,44,yy,12,'#fff','left',false);T(me?'TÚ':r.data.short,84,yy,12,natCol(r.data),'left',false);
      T(r.data.nat,212,yy,11,'#aaa','right',false);if(i===(EVT.wc?EVT.stage.adv:ADV)-1&&!EVT.tut){hx.fillStyle='rgba(124,255,178,0.7)';hx.fillRect(14,yy+9,206,2);}});
    drawMini(LW-175,y0,150,130);
    // botón de menú (clic o toque = pausa)
    {const bx=LW-232,by=y0-8,bw=46,bh=46;menuBtn={x:bx,y:by,w:bw,h:bh};const hv=ptrPos&&ptrPos.x>=bx&&ptrPos.x<=bx+bw&&ptrPos.y>=by&&ptrPos.y<=by+bh;
      rrect(bx,by,bw,bh,12);hx.fillStyle=hv?'rgba(255,255,255,0.28)':'rgba(0,0,0,0.45)';hx.fill();
      hx.fillStyle='#fff';hx.fillRect(bx+15,by+12,5,16);hx.fillRect(bx+26,by+12,5,16);T('MENÚ',bx+bw/2,by+37,9,'#fff','center',false);}
    const kmh=Math.max(0,p.v*3.6),TCH=inputMode==='touch',sx=TCH?LW/2+20:110,lx=TCH?LW/2-85:24;
    T(String(Math.round(kmh)),sx,LH-74,46,'#fff','right');T('km/h',sx+6,LH-66,13,'#ccc','left',false);
    if(!TCH)T(ASSIST[assist]+' (T) · VISIÓN '+fovBase+'° (- / +) · CALIDAD '+QN[qLevel]+(qMode==='auto'?' AUTO':'')+' (Q) · '+Math.round(fpsAvg)+' FPS',LW-20,LH-24,11,'#8ff','right',false);
    const lg=p.leg/100;hx.fillStyle='rgba(0,0,0,0.45)';hx.fillRect(lx,LH-30,170,11);hx.fillStyle=lg<0.2?'#ff5a6a':lg<0.45?'#ffb03b':'#7CFFB2';hx.fillRect(lx,LH-30,170*lg,11);hx.strokeStyle='rgba(255,255,255,0.6)';hx.strokeRect(lx+0.5,LH-29.5,169,10);T('PIERNAS',lx,LH-38,10,'#fff','left',false);
    if(!PRO()&&!TCH)T(keys.down?'CUERPO ABAJO':(p.pedaling?'PEDALEANDO':''),LW-20,LH-44,13,keys.down?'#ffd21a':'#fff','right');
    if(airPop){airPop.t-=1/60;const a=airPop,k=Math.min(1,(1.6-a.t)*6),sc=0.6+0.4*k+(a.t<0.3?0:Math.max(0,0.15-(1.6-a.t)*0.3)),al=Math.min(1,a.t/0.3);
      hx.save();hx.globalAlpha=al;hx.translate(LW/2,LH*0.3);hx.scale(sc,sc);
      if(a.whip)T('¡WHIP!',0,-44,30,'#ff4fb3');T(a.v.toFixed(2)+' s',0,0,46,'#ffb02e');T('DE AIRE',0,34,16,'#fff');hx.restore();if(a.t<=0)airPop=null;}
    if(p.winded>0&&p.crashT<=0){const w=clamp(p.winded/3.5,0,1);hx.fillStyle=`rgba(0,0,0,${0.25*w*(0.6+0.4*Math.sin(time*9))})`;hx.fillRect(0,0,LW,LH);
      T('RECUPERANDO EL ALIENTO',LW/2,LH*0.22,15,'#ffb03b');hx.fillStyle='rgba(0,0,0,0.5)';hx.fillRect(LW/2-90,LH*0.22+12,180,6);hx.fillStyle='#ffb03b';hx.fillRect(LW/2-90,LH*0.22+12,180*(1-w),6);}
    drawCue();
    if(!PRO()&&(state==='race'||state==='pause')&&p.crashT<=0&&(TR.inBerm(p.s)||(p.slipM||0)>0.02)){const gr=clamp(((p.grip||0)-0.75)/0.25,0,1),sm=clamp((p.slipM||0)/(1+(p.forgive||0)*0.4),0,1);
      if(gr>0.02||sm>0.02){const bw=260,bx=LW/2-bw/2,by=LH*0.66;hx.fillStyle='rgba(0,0,0,0.5)';hx.fillRect(bx-4,by-4,bw+8,22);
        hx.fillStyle=`rgba(255,${Math.round(180*(1-gr))},60,0.85)`;hx.fillRect(bx,by,bw*gr,6);
        hx.fillStyle=sm>0.6&&Math.floor(time*12)%2?'#fff':'#ff2030';hx.fillRect(bx,by+8,bw*sm,6);
        T(sm>0.05?'¡LA LLANTA RESBALA!':'AGARRE',LW/2,by-12,sm>0.05?15:11,sm>0.05?'#ff4060':'#ffb0a0');}}
    if(DIFF().help&&state==='race'&&!EVT.tut){const keysH=[[btn2('pedal'),'PEDALEAR',keys.pedal],[btn2('down'),'ABAJO / PUMP',keys.down],[btn2('pop'),'SALTAR',false],[btn2('line'),'LÍNEA',keys.left||keys.right],[btn2('getup'),'LEVANTARTE',false]];
      const bw=104,bx=LW/2-bw*keysH.length/2,by=LH-150;keysH.forEach((k,i)=>{const on=k[2]||(cue&&((cue.type==='down'||cue.type==='pump')&&k[0]==='S'||cue.type==='up'&&k[0]==='W'));
        hx.fillStyle=on?'rgba(255,210,26,0.55)':'rgba(0,0,0,0.45)';hx.fillRect(bx+i*bw+4,by,bw-8,34);T(k[0],bx+i*bw+bw/2,by+11,14,'#fff');T(k[1],bx+i*bw+bw/2,by+26,9,'#ddd','center',false);});}
    if(hint&&state==='race'){const a=hint.warn?0.75+Math.sin(time*14)*0.25:1;hx.globalAlpha=a;T(hint.t,LW/2,LH*0.72,hint.warn?18:15,hint.c);hx.globalAlpha=1;}
    msgs.forEach((m,i)=>{hx.globalAlpha=Math.min(1,m.life*2);T(m.t,LW/2,LH*0.24+i*24,m.size,m.c);});hx.globalAlpha=1;
    if(bannerO){const a=Math.min(1,(bannerO.dur-bannerO.life)*5,bannerO.life*3);hx.globalAlpha=Math.max(0,a);hx.fillStyle='rgba(0,0,0,0.45)';hx.fillRect(0,LH*0.36,LW,72);
      T(bannerO.t,LW/2,LH*0.36+28,32,bannerO.c);if(bannerO.sub)T(bannerO.sub,LW/2,LH*0.36+58,13,'#fff');hx.globalAlpha=1;}
    if(EVT&&EVT.tut&&TUT){const k=Math.min(TUT.i,TUT_STEPS.length-1),S=TUT_STEPS[k];hx.fillStyle='rgba(10,30,40,0.78)';hx.fillRect(LW/2-330,LH*0.09,660,78);hx.strokeStyle='#8ff';hx.lineWidth=2;hx.strokeRect(LW/2-330,LH*0.09,660,78);
      T(TUT.i>=TUT_STEPS.length?'¡COMPLETADO!':'PASO '+(TUT.i+1)+'/'+TUT_STEPS.length+' · '+S.t,LW/2,LH*0.09+18,16,'#8ff');
      if(TUT.i<TUT_STEPS.length)wrapT(S.d,620,13).forEach((l,i)=>T(l,LW/2,LH*0.09+42+i*17,13,'#fff','center',false));
      if(TUT.waiting){const k2=S.key==='down'?btn2('down'):S.key==='pop'?(S.t==='LA META'?btn2('throw'):btn2('pop')):btn2('line'),pl=0.85+0.15*Math.sin(time*8);
        hx.fillStyle='rgba(0,0,0,0.35)';hx.fillRect(0,0,LW,LH);hx.save();hx.translate(LW/2,LH*0.45);hx.scale(pl,pl);
        T('CÁMARA LENTA',0,-46,14,'#8ff');T('PRESIONA '+k2,0,0,40,'#ffd21a');hx.restore();}
      else if(TUT.retry>0)T('Repitiendo el tramo...',LW/2,LH*0.45,18,'#ffd21a');}
    if(state==='gate')drawGate();
    if(state==='race'&&raceT<7&&EVT.round==='moto'&&EVT.run===1&&inputMode!=='touch'){hx.globalAlpha=Math.min(1,7-raceT);T(btn2('pedal')+' pedalear (mantener) · '+btn2('down')+' bajar el cuerpo / pump · '+btn2('pop')+' saltar · '+btn2('trick')+' whip en el aire · '+btn2('line')+' línea · '+btn2('throw')+' lanzar la bici · '+btn2('getup')+' levantarte si caes',LW/2,LH-108,11,'#fff');hx.globalAlpha=1;}
    if(p.down&&state==='race'){hx.fillStyle='rgba(60,0,10,0.45)';hx.fillRect(0,0,LW,LH);const left=Math.max(0,5-p.downT);
      T('¡TE CAÍSTE!',LW/2,LH*0.3,40,'#ff4060');T('PRESIONA  '+btn2('getup')+'  MUCHAS VECES RÁPIDO PARA LEVANTARTE',LW/2,LH*0.3+44,20,Math.floor(time*8)%2?'#fff':'#ffd21a');
      hx.fillStyle='rgba(0,0,0,0.6)';hx.fillRect(LW/2-220,LH*0.3+72,440,26);hx.fillStyle='#7CFFB2';hx.fillRect(LW/2-216,LH*0.3+76,432*clamp(p.getUp,0,1),18);
      T(left.toFixed(1)+' s para el DNF',LW/2,LH*0.3+124,22,left<2?'#ff4060':'#ffb03b');}

    if(p.finishT!=null&&state==='race'){T('LLEGASTE '+ordn(rank),LW/2,LH*0.5,36,rank<=ADV?'#7CFFB2':'#ff8fa0');T(WT(p.finishT).toFixed(3)+' s',LW/2,LH*0.5+36,18,'#fff');}
  }
  if(state==='intro')drawIntro();else if(state==='results')drawResults();
}
function drawGate(){
  const t=gateT;const m=gateFile?(gatePhase?'WATCH THE GATE':'OK RIDERS...'):t<1.0?'':t<3.4?'OK RIDERS, RANDOM START':t<4.4?'RIDERS READY...':'WATCH THE GATE';
  T(m,LW/2,LH*0.3,28,'#fff');
  const cols=['#ff2a2a','#ffd21a','#ffd21a','#2aff6a'];hx.fillStyle='rgba(0,0,0,0.6)';hx.fillRect(LW/2-100,LH*0.36,200,56);
  for(let k=0;k<4;k++){const on=gatePhase===1&&greenT!=null&&gateT>=greenT-0.36+k*0.12;hx.fillStyle=on?cols[k]:'#333';hx.beginPath();hx.arc(LW/2-66+k*44,LH*0.36+28,16,0,Math.PI*2);hx.fill();}
  if(!PRO())T('Pulsa W cuando se encienda el VERDE (no antes)',LW/2,LH*0.36+80,13,'#7CFFB2');
  T('Sales por el carril '+p_gate(),LW/2,LH*0.36+100,12,'#fff');
  if(falseStart)T('¡ESTÁS APOYADO EN LA PUERTA!',LW/2,LH*0.36+120,14,'#ffb03b');
}
const p_gate=()=>player?player.gate:'-';
let podScroll=0;
function medalRow(x,y,a,sz){const C=['#ffd700','#e0e0e0','#e0a060'];for(let i=0;i<3;i++){const cx=x+i*sz*2.4;hx.fillStyle=C[i];hx.beginPath();hx.arc(cx,y,sz*0.55,0,Math.PI*2);hx.fill();
  hx.fillStyle='#111';hx.font='900 '+Math.round(sz*0.5)+'px Arial';hx.textAlign='center';hx.textBaseline='middle';hx.fillText(String(i+1),cx,y+1);T('×'+a[i],cx+sz*0.7,y,Math.round(sz*0.8),'#fff','left',false);}}
function drawPodios(){
  panel(0.85);const P=podTotals(),tot=P.n+P.legacy;
  T('MIS PODIOS',LW/2,LH*0.08,40,'#ffd21a');T('ECUADOR #20 · NIVEL '+Math.round(myLvl),LW/2,LH*0.08+32,13,'#ddd','center',false);
  T(String(tot),LW/2,LH*0.08+82,54,'#fff');T(tot===1?'PODIO EN TOTAL':'PODIOS EN TOTAL',LW/2,LH*0.08+116,13,'#aaa','center',false);
  medalRow(LW/2-90,LH*0.08+146,P.all,26);
  const y0=LH*0.08+186,cw=230,x0=LW/2-cw*1.5;
  [['worlds','CAMPEONATO DEL MUNDO'],['olympics','OLIMPIADAS'],['redbull','RED BULL R.EVOLUTION']].forEach(([k,nm],i)=>{const x=x0+i*cw;hx.fillStyle='rgba(255,255,255,0.07)';hx.fillRect(x+6,y0,cw-12,64);
    T(nm,x+cw/2,y0+16,12,'#9fd0ff');medalRow(x+cw/2-62,y0+42,P[k],17);});
  if(P.legacy)T('+'+P.legacy+' podios del Mundial de antes de la vitrina (sin detalle)',LW/2,y0+78,11,'#888','center',false);
  // por pista
  const ty=y0+96;T('POR PISTA',LW/2-330,ty,12,'#ffd21a','left',false);
  const ids=TRACK_ORDER.filter(id=>P.track[id]);if(!ids.length)T('Aún no tienes podios: llega entre los 3 primeros de una final.',LW/2-330,ty+22,12,'#bbb','left',false);
  ids.slice(0,5).forEach((id,i)=>{const yy=ty+22+i*20,a=P.track[id];T(TRACKS[id].name,LW/2-330,yy,12,'#fff','left',false);T(a[0]+' · '+a[1]+' · '+a[2],LW/2-60,yy,12,'#ddd','right',false);});
  // historial
  T('HISTORIAL (W/S para moverte)',LW/2+10,ty,12,'#ffd21a','left',false);
  const L=P.L.slice().reverse(),per=5,st=Math.min(podScroll,Math.max(0,L.length-per));podScroll=st;
  L.slice(st,st+per).forEach((e,i)=>{const yy=ty+22+i*20,c=['#ffd700','#e0e0e0','#e0a060'][e.p-1]||'#fff',dt=new Date(e.d);
    T(['ORO','PLATA','BRONCE'][e.p-1]||'',LW/2+10,yy,12,c,'left',false);T((TRACKS[e.t]?TRACKS[e.t].name:e.t),LW/2+80,yy,12,'#fff','left',false);
    T((e.tm?WT(e.tm).toFixed(2)+' s · ':'')+dt.getDate()+'/'+(dt.getMonth()+1)+'/'+dt.getFullYear(),LW/2+330,yy,11,'#aaa','right',false);});
  if(!L.length)T('Aquí aparecerá cada final en la que subas al podio.',LW/2+10,ty+22,12,'#bbb','left',false);
  // clasificaciones de todos los eventos (aunque no hayas llegado al podio)
  const E=evLog().slice().reverse(),cy=ty+22+5*20+14;
  T('MIS CLASIFICACIONES (todos los eventos)',LW/2-330,cy,12,'#ffd21a','left',false);
  if(!E.length)T('Corre un evento completo y aquí verás tu puesto final: puesto 34 de 88, puesto 12 de 40...',LW/2-330,cy+20,12,'#bbb','left',false);
  else{const best={};for(const e of E){const k=e.c||'ME';if(!best[k]||e.p<best[k].p)best[k]=e;}
    T('Mejor: '+Object.entries(best).map(([k,e])=>(CATS.find(c=>c.id===k)||{n:k}).n+' '+e.p+'º/'+e.n).join(' · '),LW/2+330,cy,11,'#7CFFB2','right',false);
    E.slice(0,4).forEach((e,i)=>{const yy=cy+20+i*18,c=CATS.find(x=>x.id===e.c);T('PUESTO '+e.p+' DE '+e.n,LW/2-330,yy,12,e.p<=3?'#ffd700':e.p<=8?'#7CFFB2':'#fff','left',false);
      T((TRACKS[e.t]?TRACKS[e.t].name:e.t)+' · '+(c?c.n:'')+' · '+(e.r||''),LW/2-180,yy,11,'#ddd','left',false);const dt=new Date(e.d);T(dt.getDate()+'/'+(dt.getMonth()+1)+'/'+dt.getFullYear(),LW/2+330,yy,11,'#aaa','right',false);});}
  T('Se guarda en este navegador · ENTER / ESC volver · rueda del mouse para bajar',LW/2,LH-20,12,'#999','center',false);
  btn(20,LH-56,130,38,'◀ VOLVER','podBack',()=>{pressed.enter=true;});btn(LW-70,LH-100,46,38,'▲','podUp',()=>{podScroll=Math.max(0,podScroll-1);});btn(LW-70,LH-56,46,38,'▼','podDn',()=>{podScroll++;});
}
// ---- menú de pausa: continuar, reiniciar la carrera o regresar al menú ----
const PAUSE_OPTS=['CONTINUAR','REINICIAR CARRERA','VOLVER AL MENÚ'];let pauseSel=0,pauseConfirm=false,pauseBtns=[];
let pauseT=0,pauseHover=[0,0,0],menuBtn={x:0,y:0,w:0,h:0};
function rrect(x,y,w,h,r){hx.beginPath();hx.moveTo(x+r,y);hx.arcTo(x+w,y,x+w,y+h,r);hx.arcTo(x+w,y+h,x,y+h,r);hx.arcTo(x,y+h,x,y,r);hx.arcTo(x,y,x+w,y,r);hx.closePath();}
function trackAccent(){const f=CUR.scen&&CUR.scen.flag&&NAT[CUR.scen.flag];return f?f[2]:'#ff8a3a';}
function drawPause(){pauseT+=1/60;const e=1-Math.pow(1-Math.min(1,pauseT*3),3),acc=trackAccent();
  // degradado lateral (deja ver la pista a la derecha, con la cámara girando alrededor de ti)
  const gr=hx.createLinearGradient(0,0,LW*0.75,0);gr.addColorStop(0,'rgba(8,10,18,0.88)');gr.addColorStop(0.55,'rgba(8,10,18,0.55)');gr.addColorStop(1,'rgba(8,10,18,0)');hx.fillStyle=gr;hx.fillRect(0,0,LW,LH);
  const px=-360+e*(LW*0.06+360),py=LH*0.1,pw=Math.min(380,LW*0.42);
  // cinta con el color de la pista
  hx.fillStyle=acc;hx.fillRect(px,py,6,LH*0.8);
  T('PAUSA',px+24,py+26,40,'#fff','left');
  T(CUR.name,px+24,py+62,18,acc,'left',false);
  T(CUR.venue+' · '+CUR.date,px+24,py+84,11,'#c8c8d4','left',false);
  T(raceLabel(),px+24,py+104,11,'#9aa0b4','left',false);
  // datos de la carrera
  const p=player,sy=py+126;rrect(px+20,sy,pw-20,46,10);hx.fillStyle='rgba(255,255,255,0.07)';hx.fill();
  const cells=[['POSICIÓN',ordn(rank)],['TIEMPO',WT(raceT).toFixed(2)+' s'],['VELOCIDAD',Math.round(p.v*3.6)+' km/h'],['RÉCORD',bestTime?WT(bestTime).toFixed(2)+' s':'—']];
  cells.forEach(([k,v],i)=>{const cx=px+20+(pw-20)*(i+0.5)/4;T(k,cx,sy+14,9,'#8a90a4','center',false);T(v,cx,sy+32,14,i===0?acc:'#fff','center',false);});
  // botones
  const bw=pw-20,bh=42,x0=px+20;pauseBtns=[];const icons=['▶','↻','⌂'];
  if(ptrPos)PAUSE_OPTS.forEach((o,i)=>{const y=sy+66+i*(bh+10);if(ptrPos.x>=x0&&ptrPos.x<=x0+bw&&ptrPos.y>=y&&ptrPos.y<=y+bh&&pauseSel!==i){pauseSel=i;pauseConfirm=false;}});
  PAUSE_OPTS.forEach((o,i)=>{const sel=i===pauseSel;pauseHover[i]=lerp(pauseHover[i],sel?1:0,0.25);const h2=pauseHover[i];
    const y=sy+66+i*(bh+10),x=x0+h2*10,danger=i>0&&sel&&pauseConfirm;pauseBtns.push({x:x0,y,w:bw,h:bh});
    rrect(x,y,bw-10,bh,bh/2);hx.fillStyle=danger?'rgba(255,64,96,0.85)':sel?acc:'rgba(255,255,255,0.09)';hx.globalAlpha=danger||sel?0.92:1;hx.fill();hx.globalAlpha=1;
    hx.fillStyle=sel?'rgba(0,0,0,0.25)':'rgba(255,255,255,0.12)';hx.beginPath();hx.arc(x+bh/2,y+bh/2,bh/2-6,0,Math.PI*2);hx.fill();
    T(icons[i],x+bh/2,y+bh/2+1,15,sel?'#111':'#fff','center',false);
    const lab=danger?(i===2?'¿SEGURO? PIERDES EL EVENTO':'¿SEGURO? REINICIAR'):o;
    T(lab,x+bh+8,y+bh/2+1,danger?14:16,sel&&!danger?'#111':'#fff','left',false);});
  const yb=sy+66+PAUSE_OPTS.length*(bh+10)+12;
  T(pauseConfirm?'Presiona ENTER (o haz clic) otra vez para confirmar':'W/S o mouse · ENTER aceptar · P/ESC volver a correr',px+24,yb,11,'#9aa0b4','left',false);
  // mapa de la pista con los pilotos (derecha)
  const mw=Math.min(240,LW*0.26),mx0=LW-mw-30+(1-e)*300,my0=LH*0.12;
  rrect(mx0-14,my0-14,mw+28,mw*0.75+52,14);hx.fillStyle='rgba(8,10,18,0.55)';hx.fill();
  const sc=Math.min(mw/(mini.b-mini.a),mw*0.75/(mini.d-mini.c)),MX=X=>mx0+(X-mini.a)*sc,MY=Z=>my0+(Z-mini.c)*sc;
  hx.lineCap='round';hx.lineJoin='round';hx.strokeStyle='rgba(0,0,0,0.6)';hx.lineWidth=9;hx.beginPath();cpts.forEach((q,i)=>i?hx.lineTo(MX(q[0]),MY(q[1])):hx.moveTo(MX(q[0]),MY(q[1])));hx.stroke();
  hx.strokeStyle='#'+new THREE.Color(CUR.dirt).offsetHSL(0,0.1,0.12).getHexString();hx.lineWidth=5;hx.stroke();
  for(const r of riders){if(r.isPlayer)continue;hx.fillStyle=natCol(r.data);hx.beginPath();hx.arc(MX(TR.x(r.s)),MY(TR.z(r.s)),3.5,0,Math.PI*2);hx.fill();}
  const pr=4+Math.sin(time*6)*1.5;hx.fillStyle='#ff4fb3';hx.strokeStyle='#fff';hx.lineWidth=2;hx.beginPath();hx.arc(MX(TR.x(p.s)),MY(TR.z(p.s)),pr+1,0,Math.PI*2);hx.fill();hx.stroke();
  T('TÚ · '+Math.round(p.s/TR.END*100)+'% de la pista',mx0+mw/2,my0+mw*0.75+22,11,'#fff','center',false);}
function drawTitle(){
  panel(0.5);
  // destellos que cruzan el fondo
  for(let k=0;k<14;k++){const ph=(time*0.35+k*0.137)%1,y=LH*(0.15+((k*0.53)%0.8)),x=-200+ph*(LW+400);hx.strokeStyle=`rgba(255,${180+(k%3)*30},${60+(k%4)*50},${0.25*Math.sin(ph*Math.PI)})`;hx.lineWidth=2;hx.beginPath();hx.moveTo(x,y);hx.lineTo(x+140,y-18);hx.stroke();}
  const bob=Math.sin(time*2)*3;
  T('BMX RACING',LW/2,LH*0.1+bob,66,'#fff');T(arcade?'SUPERCROSS · MUNDO LOW-POLY':'SUPERCROSS EN PRIMERA PERSONA',LW/2,LH*0.1+48,18,`hsl(${45+Math.sin(time)*10},100%,58%)`);
  T('TU NIVEL '+Math.round(myLvl)+' · ECUADOR #20 · '+CAT().n+' · '+Object.values(ROSTER).reduce((a,l)=>a+l.length,0)+' pilotos reales · 13 pistas',LW/2,LH*0.1+74,12,'#ddd');
  const n=MENU.length,w=Math.min(200,(LW-40)/n),x0=LW/2-w*n/2,y=LH*0.27,h=140;
  MENU.forEach((m,i)=>{const sel=i===menuSel,lock=m.id==='olympics'&&!olyUnlocked();cardAnim[i]=lerp(cardAnim[i],sel?1:0,0.18);const a=cardAnim[i];
    const x=x0+i*w,cx=x+w/2,yy=y-a*10,hh=h+a*14;
    hx.save();hx.globalAlpha=menuRow===0||sel?1:0.75;
    const g=hx.createLinearGradient(0,yy,0,yy+hh);g.addColorStop(0,`rgba(255,210,26,${0.08+a*0.25})`);g.addColorStop(1,'rgba(10,10,20,0.55)');hx.fillStyle=g;hx.fillRect(x+6,yy,w-12,hh);
    if(a>0.05){hx.strokeStyle=`rgba(255,210,26,${a})`;hx.lineWidth=3;hx.strokeRect(x+6,yy,w-12,hh);hx.shadowColor='#ffd21a';hx.shadowBlur=20*a;hx.strokeRect(x+6,yy,w-12,hh);hx.shadowBlur=0;}
    const icy=yy+58;hx.save();hx.translate(cx,icy);hx.scale(1+a*0.18,1+a*0.18);hx.rotate(sel?Math.sin(time*3)*0.05:0);hx.strokeStyle=lock?'#777':sel?'#fff':'#bbb';hx.fillStyle=hx.strokeStyle;hx.lineWidth=3;
    if(m.id==='worlds'){hx.beginPath();hx.arc(0,0,26,0,Math.PI*2);hx.stroke();hx.beginPath();hx.ellipse(0,0,11+Math.sin(time*2)*4*a,26,0,0,Math.PI*2);hx.stroke();hx.beginPath();hx.moveTo(-26,0);hx.lineTo(26,0);hx.stroke();}
    else if(m.id==='olympics'){for(let k=0;k<5;k++){const ox=(k%3)*22-22+(k>2?11:0),oy=k>2?10:-4;hx.beginPath();hx.arc(ox,oy,10,0,Math.PI*2);hx.stroke();}
      if(lock){hx.fillStyle='#ffd21a';hx.fillRect(-12,6,24,18);hx.strokeStyle='#ffd21a';hx.beginPath();hx.arc(0,6,8,Math.PI,0);hx.stroke();}}
    else if(m.id==='redbull'){hx.beginPath();hx.moveTo(-30,22);hx.lineTo(-10,-24);hx.lineTo(-4,-24);hx.lineTo(-4,22);hx.stroke();hx.beginPath();hx.moveTo(0,22);hx.quadraticCurveTo(14,-6,30,6);hx.stroke();
      for(let k=0;k<3;k++){hx.fillStyle=`rgba(255,255,255,${Math.random()<0.1*a?1:0.15})`;hx.fillRect(-28+k*22,-30,3,3);}}
    else if(m.id==='podios'){const bb=[[-30,-2,20,'#e0e0e0'],[-10,-14,20,'#ffd700'],[10,4,20,'#e0a060']];for(const [bx,by,bw,c] of bb){hx.fillStyle=sel?c:'#999';hx.fillRect(bx,by,bw,26-by);}
      hx.fillStyle='#111';hx.font='900 12px Arial';hx.textAlign='center';hx.fillText('1',0,0);hx.fillText('2',-20,12);hx.fillText('3',20,20);
      const tt=podTotals().n;if(tt){hx.fillStyle='#ffd21a';hx.beginPath();hx.arc(26,-22,10,0,Math.PI*2);hx.fill();hx.fillStyle='#111';hx.fillText(String(Math.min(99,tt)),26,-18);}}
    else if(m.id==='config'){hx.save();hx.rotate(time*0.6*a);hx.beginPath();for(let k=0;k<8;k++){const an=k/8*Math.PI*2;hx.moveTo(Math.cos(an)*16,Math.sin(an)*16);hx.lineTo(Math.cos(an)*27,Math.sin(an)*27);}hx.stroke();hx.lineWidth=5;hx.beginPath();hx.arc(0,0,17,0,Math.PI*2);hx.stroke();hx.lineWidth=3;hx.beginPath();hx.arc(0,0,7,0,Math.PI*2);hx.stroke();hx.restore();}
    else{const sp=time*4*a;hx.save();hx.translate(-12,10);hx.rotate(sp);hx.beginPath();hx.arc(0,0,12,0,Math.PI*2);hx.moveTo(-12,0);hx.lineTo(12,0);hx.stroke();hx.restore();hx.save();hx.translate(16,10);hx.rotate(sp);hx.beginPath();hx.arc(0,0,12,0,Math.PI*2);hx.moveTo(-12,0);hx.lineTo(12,0);hx.stroke();hx.restore();
      hx.beginPath();hx.moveTo(-12,10);hx.lineTo(0,-8);hx.lineTo(16,10);hx.moveTo(0,-8);hx.lineTo(10,-10);hx.stroke();}
    hx.restore();
    wrapT(m.t,w-24,14).forEach((l,k)=>T(l,cx,yy+98+k*17,14,lock?'#888':sel?'#ffd21a':'#fff'));
    if(m.id==='olympics')T(lock?'PODIOS '+podiums()+'/5':'DESBLOQUEADO',cx,yy+hh-10,11,lock?'#ffb03b':'#7CFFB2','center',false);
    hx.restore();hot(x+6,yy,w-12,hh,'card'+i,()=>{menuSel=i;titleGo();},()=>{menuSel=i;});});
  wrapT(MENU[menuSel].d,760,12).forEach((l,k)=>T(l,LW/2,y+h+26+k*15,12,'#eee','center',false));
  if(menuMsgT>0)T('🔒 Necesitas 5 podios en el Campeonato del Mundo: llevas '+podiums()+'/5',LW/2,y+h+58,14,'#ffb03b');
  T(DIFFS[diffIdx].n+' · '+CAT().n+' · '+(wcFmt==='real'?'formato oficial UCI':'formato clásico')+' · ritmo '+(TS>1?'rápido':'real')+'  (cámbialo en CONFIGURACIÓN)',LW/2,y+h+92,12,'#9fd0ff','center',false);
  T(howTo('A/D o mouse para elegir · ENTER o clic para entrar','Toca una opción para entrar','◄ ► para elegir · '+padA()+' para entrar'),LW/2,LH-14,13,'#fff');
}
function drawIntro(){
  panel(0.78);
  if(EVT.wc)T('COPA DEL MUNDO UCI · '+EVT.cat.n+' · '+EVT.N+' PILOTOS · '+(EVT.fmt==='classic'?'FORMATO CLÁSICO':'FORMATO OFICIAL'),LW/2,LH*0.08,14,'#9fd0ff');
  else T((EVT.cat?EVT.cat.n+' · ':'')+(EVT.round==='moto'?(OLYF?'CUARTOS DE FINAL · PROGRAMA OLÍMPICO':'CLASIFICACIÓN · 3 MOTOS'):EVT.round==='semi'?'SEMIFINALES':'FINAL'),LW/2,LH*0.08,15,'#9fd0ff');
  T(raceLabel(),LW/2,LH*0.08+34,34,'#ffd21a');T(CUR.name+' · '+CUR.venue+' · '+(CUR.date||''),LW/2,LH*0.08+56,12,'#9fd0ff','center',false);
  if(EVT.wc){const st=EVT.stage,n=st.heats.reduce((a,h)=>a+h.length,0);
    T(st.type==='r1'?n+' pilotos en '+st.heats.length+' mangas de '+Math.min(...st.heats.map(h=>h.length))+' a '+Math.max(...st.heats.map(h=>h.length))+': una sola carrera, los 4 primeros pasan directo; el resto va al LCQ.':
      st.type==='lcq'?'Última oportunidad: '+n+' pilotos, solo pasan los 2 primeros de cada manga.':st.type==='motos'?'3 motos por puntos en mangas de '+Math.min(...st.heats.map(h=>h.length))+' a '+Math.max(...st.heats.map(h=>h.length))+': pasan los 4 con menos puntos.':
      st.type==='final'?'Final de '+st.heats[0].length+': una sola carrera. El que cruza primero gana la ronda.':st.name+' · '+n+' pilotos en mangas de '+Math.min(...st.heats.map(h=>h.length))+' a '+Math.max(...st.heats.map(h=>h.length))+': una carrera, pasan los 4 primeros.',LW/2,LH*0.08+78,13,'#fff');}
  else T(EVT.round==='final'?'Una sola carrera. El que cruza primero es campeón.':EVT.round==='semi'?(SEMI_RUNS===1?'Una sola carrera con 4 rivales de otra manga: termina entre los '+ADV+' primeros para ir a la final.':'Semifinal olímpica a 3 mangas por puntos: pasan los '+ADV+' primeros a la final.'):(OLYF?'Series de 6 a 3 mangas: puntos = puesto, pasan los '+ADV+' con menos puntos.':'Necesitas terminar entre los '+ADV+' primeros de tu manga tras 3 motos.'),LW/2,LH*0.08+78,13,'#fff');
  {const L=LEARN(),bits=[];if(TEAMS.length)bits.push('EQUIPOS: '+TEAMS.map(t=>t[0]+' ×'+t[1]+(t[0]===(player&&player.data.nat)?' (tus compañeros)':'')).join(' · ')+' — corren juntos');
    if(L>0.05)bits.push('Te conocen en esta pista: '+Math.round(L*100)+' % ('+PROF.n+' carreras)');if(bits.length)T(bits.join('   ·   '),LW/2,LH*0.08+93,11,'#ffb0d0','center',false);}
  const h=GP?GP.order.slice():riders.slice().sort((a,b)=>a.gate-b.gate);const tx=LW/2-345,ty=LH*0.08+106;
  T('CARRIL',tx,ty,11,'#aaa','left',false);T('PLACA',tx+70,ty,11,'#aaa','left',false);T('PILOTO',tx+130,ty,11,'#aaa','left',false);T('PAÍS',tx+390,ty,11,'#aaa','left',false);T('NIVEL',tx+460,ty,11,'#aaa','left',false);T('BICI',tx+580,ty,11,'#aaa','left',false);
  if(EVT.round!=='final'&&EVT.run>1)T('PTS',tx+690,ty,11,'#aaa','right',false);
  h.forEach((r,i)=>{const d=r.data,yy=ty+24+i*24;hx.fillStyle=d.isPlayer?'rgba(255,79,179,0.3)':'rgba(255,255,255,0.05)';hx.fillRect(tx-8,yy-11,700,22);
    T(GP&&!r.picked?'—':String(r.gate),tx+14,yy,14,GP&&r.picked?'#ffd21a':'#fff','center',false);T(d.plate,tx+70,yy,14,'#fff','left',false);T(d.isPlayer?'TÚ (RIDER #20)':d.name,tx+130,yy,14,natCol(d),'left',false);T(d.nat,tx+390,yy,13,'#ddd','left',false);
    if(!d.isPlayer){const rt=rating(d);hx.fillStyle='rgba(255,255,255,0.15)';hx.fillRect(tx+460,yy-5,70,10);hx.fillStyle=rt>=96?'#ff5a6a':rt>=94?'#ffb03b':rt>=92?'#ffd21a':'#7CFFB2';hx.fillRect(tx+460,yy-5,70*clamp((rt-86)/12,0.05,1),10);T(String(rt),tx+540,yy,12,'#fff','left',false);}
    else{T(String(Math.round(myLvl)),tx+540,yy,12,'#ff4fb3','left',false);hx.fillStyle='rgba(255,255,255,0.15)';hx.fillRect(tx+460,yy-5,70,10);hx.fillStyle='#ff4fb3';hx.fillRect(tx+460,yy-5,70*clamp((myLvl-86)/12,0.05,1),10);}
    {const bk=d.isPlayer?{brand:'MEYBO'}:(bikeFor(d)||d.bike);T(bk?bk.brand:'—',tx+580,yy,12,bk?'#fff':'#777','left',false);}
    if(EVT.round!=='final'&&EVT.run>1)T(String(sumPts(d)),tx+690,yy,13,'#ffd21a','right',false);});
  if(GP){drawGatePick();return;}
  T('Ayuda: '+ASSIST[assist]+' — '+ASSIST_DESC[assist]+' (T para cambiar)',LW/2,LH-62,12,'#8ff');
  btn(LW/2-150,LH-52,300,40,'▶ IR A LA PUERTA','goGate',()=>{pressed.enter=true;},{size:16});btn(20,LH-52,130,40,'◀ MENÚ','introBack',()=>{pressed.pause=true;});
}
function drawGatePick(){const my=GP.order.indexOf(player)+1,n=GP.order.length,f=gpFree(),cur=!GP.done&&GP.order[GP.i]===player;
  const by=LH-170,bw=78,bx=LW/2-bw*4;
  T('ELECCIÓN DE CARRIL · eliges en el puesto '+my+' de '+n+' (por tu resultado en la ronda anterior)',LW/2,by-30,14,'#ffd21a');
  for(let l=1;l<=8;l++){const x=bx+(l-1)*bw,who=GP.taken[l],sel=cur&&f[GP.sel]===l;
    hx.fillStyle=who?(who.isPlayer?'rgba(255,79,179,0.55)':'rgba(255,255,255,0.12)'):sel?'rgba(255,210,26,0.45)':'rgba(124,255,178,0.12)';hx.fillRect(x+3,by-8,bw-6,62);
    if(sel){hx.strokeStyle='#ffd21a';hx.lineWidth=3;hx.strokeRect(x+3,by-8,bw-6,62);}
    T(String(l),x+bw/2,by+12,24,who?'#fff':sel?'#ffd21a':'#7CFFB2');
    if(cur&&!who)hot(x+3,by-8,bw-6,62,'gp'+l,()=>{GP.sel=f.indexOf(l);gpAssign(player,l);GP.i++;gpAuto();AU.fx('pass');},()=>{GP.sel=f.indexOf(l);});
    T(who?(who.isPlayer?'TÚ':who.data.plate+' '+who.data.short.slice(0,7)):'LIBRE',x+bw/2,by+40,11,who?'#fff':'#9fd0ff','center',false);}
  T('◄ adentro de la 1ª curva (más corto)',bx,by+70,11,'#aaa','left',false);T('afuera (más espacio, más largo) ►',bx+bw*8,by+70,11,'#aaa','right',false);
  if(cur){if(Math.floor(time*2)%2)T('A / D o mouse para moverte · ENTER o clic para elegir el carril '+f[GP.sel],LW/2,LH-32,16,'#fff');}
  else if(GP.done){const pl=player.gate;T('Saldrás por el carril '+pl+'.',LW/2,LH-66,14,'#ff4fb3');btn(LW/2-150,LH-52,300,40,'▶ IR A LA PUERTA','goGate',()=>{pressed.enter=true;},{size:16});}}
const layoutCache={};
function layoutPts(t){if(layoutCache[t.name])return layoutCache[t.name];const segs=[[t.straights[0],0],[Math.PI*t.R,1],[t.straights[1],0],[Math.PI*t.R,-1],[t.straights[2],0],[Math.PI*t.R,1],[t.straights[3],0]];
  let x=0,z=0,ps=0;const o=[[0,0]];for(const [L,d] of segs){for(let u=0;u<L;u+=2){x+=Math.cos(ps)*2;z+=Math.sin(ps)*2;ps-=d/t.R*2;o.push([x,z]);}}return layoutCache[t.name]=o;}
function drawTracks(){
  const TL=modeTracks(trackMode);panel(0.8);T(MODES[trackMode]+' · ELIGE LA PISTA',LW/2,LH*0.08,30,'#ffd21a');T('← → o W/S para elegir · ENTER para correr · ESC volver',LW/2,LH*0.08+34,12,'#ccc');
  const n=TL.length,w=Math.min(170,(LW-60)/n),x0=LW/2-w*n/2;
  TL.forEach((id,i)=>{const t=TRACKS[id],sel=i===trackSel,x=x0+i*w,y=LH*0.2;
    hx.fillStyle=sel?'rgba(255,210,26,0.25)':'rgba(255,255,255,0.06)';hx.fillRect(x+4,y,w-8,150);if(sel){hx.strokeStyle='#ffd21a';hx.lineWidth=3;hx.strokeRect(x+4,y,w-8,150);}
    // silueta del perfil de la pista
    const lp=layoutPts(t);let a1=1e9,b1=-1e9,c1=1e9,d1=-1e9;for(const q of lp){a1=Math.min(a1,q[0]);b1=Math.max(b1,q[0]);c1=Math.min(c1,q[1]);d1=Math.max(d1,q[1]);}
    const k=Math.min((w-30)/(b1-a1),46/(d1-c1));hx.strokeStyle=sel?'#fff':'#999';hx.lineWidth=3;hx.beginPath();lp.forEach((q,j)=>{const px=x+w/2+(q[0]-(a1+b1)/2)*k,py=y+62+(q[1]-(c1+d1)/2)*k;j?hx.lineTo(px,py):hx.moveTo(px,py);});hx.stroke();
    T(t.name,x+w/2,y+20,15,sel?'#ffd21a':'#fff');T(t.fin+' m',x+w/2,y+94,14,'#fff','center',false);T((t.start===RAMP10?'torre 10 m':'rampa 8 m')+(t.start===RAMP35?' · 35°':'')+(t.heat===6?' · 6 pilotos':''),x+w/2,y+112,11,'#ccc','center',false);
    const bt=+store.get('bmx_best_time_'+id,0)||0;T(bt?'récord '+WT(bt).toFixed(2)+' s':'sin récord',x+w/2,y+132,11,bt?'#7CFFB2':'#888','center',false);
    if(id===TRACK_ID)T('ACTUAL',x+w/2,y+40,10,'#8ff','center',false);
    hot(x+4,y,w-8,150,'trk'+i,()=>{if(switching)return;AU.unlock();trackSel=i;switchTrack(TL[i]);},()=>{trackSel=i;});});
  const t=TRACKS[TL[trackSel]];
  T(t.name+' · '+t.venue,LW/2,LH*0.2+190,18,'#fff');T(t.date||'',LW/2,LH*0.2+170,13,'#9fd0ff','center',false);wrapT(t.info,700,13).forEach((l,i)=>T(l,LW/2,LH*0.2+218+i*18,13,'#ddd','center',false));
  T('Peraltes de radio '+t.R+' m e inclinación '+t.bank+'° · '+(t.alwaysNight?'carrera nocturna con luces, como fue en la realidad':'luz y paisaje de la sede'),LW/2,LH*0.2+262,12,'#aaa','center',false);
  wrapT('Diseño según la Guía UCI de pistas BMX: rampa 8 m + 5 m, recta 1 ≥ 70 m, anchos 10→8→6 m, recta 2 dividida, frenado ≥ 35 m. Obstáculos: interpretación.',760,11).forEach((l,k)=>T(l,LW/2,LH*0.2+288+k*15,11,'#888','center',false));
  if(switching)T('CARGANDO PISTA...',LW/2,LH-30,18,'#ffd21a');else{btn(LW/2-150,LH-50,300,38,'▶ CORRER EN '+t.name,'trkGo',()=>{pressed.enter=true;},{size:16});btn(20,LH-50,130,38,'◀ VOLVER','trkBack',()=>{pressed.pause=true;});}
}
function drawResults(){
  const R=lastRes;panel(0.82);
  T(R.label,LW/2,LH*0.07,16,'#9fd0ff');
  T('PUESTO: '+(R.dnf?'DNF ('+ordn(R.pos)+')':ordn(R.pos))+'   ·   TIEMPO: '+fmtT(R.time),LW/2,LH*0.07+34,26,'#fff');
  T(R.status,LW/2,LH*0.07+72,30,R.col);
  wrapT(R.sub,760,13).forEach((l,i)=>T(l,LW/2,LH*0.07+102+i*17,13,'#ddd','center',false));
  const ty=LH*0.07+140,tx=LW/2-400;
  T('RESULTADO DE ESTA CARRERA',tx,ty,12,'#ffd21a','left',false);
  R.table.forEach((x,i)=>{const yy=ty+22+i*21,d=x.d;hx.fillStyle=d.isPlayer?'rgba(255,79,179,0.3)':'rgba(255,255,255,0.05)';hx.fillRect(tx-6,yy-10,370,20);
    T(ordn(i+1),tx+10,yy,13,'#fff','center',false);T(d.plate,tx+34,yy,13,'#fff','left',false);T(d.isPlayer?'TÚ (ECU)':d.short+' ('+d.nat+')',tx+80,yy,13,natCol(d),'left',false);T(fmtT(x.t),tx+358,yy,13,'#fff','right',false);});
  if(!R.final){const sx=LW/2+30,A=R.adv||ADV;T(EVT.wc?'CLASIFICACIÓN DE TU MANGA':EVT.round==='semi'&&SEMI_RUNS===1?'CLASIFICACIÓN DE LA SEMIFINAL':'CLASIFICACIÓN DE TU MANGA (PUNTOS)',sx,ty,12,'#ffd21a','left',false);
    R.stand.forEach((x,i)=>{const yy=ty+22+i*21,d=x.d;hx.fillStyle=d.isPlayer?'rgba(255,79,179,0.3)':i<A?'rgba(124,255,178,0.12)':'rgba(255,255,255,0.05)';hx.fillRect(sx-6,yy-10,376,20);
      T(ordn(i+1),sx+10,yy,13,i<A?'#7CFFB2':'#fff','center',false);T(d.isPlayer?'TÚ':d.short,sx+34,yy,13,natCol(d),'left',false);T(x.p.join('-'),sx+290,yy,12,'#ccc','right',false);T(String(x.p.reduce((a,b)=>a+b,0)),sx+364,yy,13,'#ffd21a','right',false);
      if(i===A-1){hx.fillStyle='#7CFFB2';hx.fillRect(sx-6,yy+10,376,2);}});
    T('— la línea verde marca el corte: pasan los '+A+' primeros —',sx+180,ty+22+R.stand.length*21,10,'#7CFFB2','center',false);}
  else{const sx=LW/2+30;T('PODIO',sx,ty,12,'#ffd21a','left',false);['#ffd700','#e0e0e0','#e0a060'].forEach((c,i)=>{const d=R.table[i].d;T(['ORO','PLATA','BRONCE'][i]+': '+(d.isPlayer?'TÚ':d.name+' ('+d.nat+')'),sx,ty+30+i*30,16,c,'left');});}
  T('TU NIVEL: '+Math.round(R.lvlOld)+' → '+Math.round(R.lvl)+(R.lvl>R.lvlOld?' ▲':R.lvl<R.lvlOld?' ▼':''),LW/2,LH-82,15,R.lvl>=R.lvlOld?'#7CFFB2':'#ff8f8f');
  T('Velocidad máxima '+Math.round(R.maxV*3.6)+' km/h · Caídas: '+R.crashes+(bestTime?' · Tu mejor tiempo: '+WT(bestTime).toFixed(3)+' s':''),LW/2,LH-60,12,'#bbb');
  const next=R.final||(R.last&&!R.qual)||R.over?'ENTER: SEGUIR INTENTANDO (misma pista)   ·   C: CAMBIAR DE PISTA':R.last?(EVT.wc?'ENTER: SIGUIENTE RONDA':EVT.round==='moto'?'ENTER: IR A SEMIFINALES':'ENTER: IR A LA FINAL'):'ENTER: SIGUIENTE MANGA';
  if(stateT>1&&Math.floor(time*2)%2)T(next,LW/2,LH-32,16,'#fff');T('ESC: menú principal',LW/2,LH-12,10,'#888','center',false);
  if(stateT>1){btn(LW-200,LH-56,180,40,'CONTINUAR ▶','resGo',()=>{pressed.enter=true;},{size:15});btn(20,LH-56,130,40,'◀ MENÚ','resBack',()=>{pressed.pause=true;});if(REC&&REC.src===riders&&REC.f.length>=10)btn(LW-390,LH-56,180,40,'▶ REPETICIÓN (R)','resRep',()=>{pressed.getup=true;},{size:14});
    if(lastRes&&(lastRes.final||(lastRes.last&&!lastRes.qual)))btn(160,LH-56,170,40,'CAMBIAR PISTA','resTrk',()=>{pressed.change=true;});}
}

/* ============================ BUCLE ============================ */
let last=performance.now();
function frame(now){const rawDt=Math.max(0.0001,(now-last)/1000);const dt=Math.min(0.05,rawDt);last=now;
  fpsAvg=lerp(fpsAvg,1/rawDt,0.05);
  if(qMode==='auto'&&(state==='race'||state==='title')){fpsT+=rawDt;
    if(fpsT>2.5&&fpsAvg<42&&qLevel>0){qLevel--;fpsT=0;applyQuality();msg('CALIDAD AUTOMÁTICA: '+QN[qLevel],'#8ff',13);}
    else if(fpsT>5&&fpsAvg>58&&qLevel<2&&!qUpDone){qLevel++;qUpDone=true;fpsT=0;applyQuality();}
    else if(fpsT>5)fpsT=0;}pollGamepad(dt);touchVis();update(dt);render(dt);for(const k in pressed)pressed[k]=false;requestAnimationFrame(frame);}
applyQuality();goTitle();if(HASH.go==='1'){try{history.replaceState(null,'',location.pathname+location.search+'#pista='+TRACK_ID);}catch(e){}startEvent();}requestAnimationFrame(frame);
window.__tick=(dt,n)=>{for(let i=0;i<n;i++){pollGamepad(dt);touchVis();update(dt);for(const k in pressed)pressed[k]=false;}};
window.__g={TR,get FIN(){return FIN;},trackId:TRACK_ID,get meshes(){return riderMeshes;},get replay(){return RP&&{sel:RP.sel,riders:REC.riders};},get state(){return state;},get player(){return player;},get rivals(){return rivals;},get rank(){return rank;},get EVT(){return EVT;},get lastRes(){return lastRes;},
  get PROF(){return PROF;},evalPlan,bestPlan,stepRider,newRider,keys,pressed,startEvent,setupRace,setState(s){state=s;},startTutorial,get TUT(){return TUT;},info(){return{calls:renderer.info.render.calls,tri:renderer.info.render.triangles,geo:renderer.info.memory.geometries};},setAssist(a){assist=a;},crash(r,c,o){EV.crash(r,c,o);},setCat(i){catIdx=i;},get bbox(){return bbox;},setFmt(f){wcFmt=f;},get EVT(){return EVT;},get gateT(){return gateT;},get gateVoice(){return gateVoice;},get greenT(){return greenT;},get gvReady(){return !!GVOICE.buf;},addPodium};
})();
