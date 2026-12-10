/* Olivar: la campaña · Partida guardada: estado inicial, carga, versiones y migraciones, guardado y diario
   Cada partida guarda su número de versión (S.v). Al cargar una partida antigua se aplican, en orden,
   las migraciones que le falten. Para cambiar el formato del guardado:
     1. sube VERSION_GUARDADO en 1;
     2. añade a MIGRACIONES una función con ese número que adapte la partida;
     3. si es un campo nuevo, añádelo también a fresh(). */
const KEY='olivar-mapa-v1';
const VERSION_GUARDADO=7;
const fresh=()=>({v:VERSION_GUARDADO,eur:0,carry:0,carryV:0,carryY:0,lv:{},up:[],zones:['abuelo'],totKg:0,earned:0,ach:0,
  log:['Llegas al cortijo a mediodía con un capazo. El abuelo te espera en su banco.'],t:Date.now(),px:2,pz:-6,
  mantas:[],tools:['mano'],tool:'mano',trx:-23.6,trz:-15,trh:Math.PI/2,q:{milk:0,ground:0,hits:0,sales:0,bestQ:0,suenos:0,pelCuad:0},qi:0,qe:'dar',camp:1,
  mill:{tolva:[],tanks:{ve:0,v:0,l:0},orders:[],ordT:60,got:0,done:0,liters:0},clock:408,dia:1,rem:{kg:0,v:0,y:0},bix:-4,biz:-8,bih:0});

const MIGRACIONES={
  /* v1 → v2: partidas de antes del sistema de versiones (herramientas, mantas, encargos, tractor, calidad) */
  2:s=>{
    if(!Array.isArray(s.mantas))s.mantas=[];
    if(!s.q)s.q={milk:0,ground:0,hits:0,sales:0,bestQ:0};
    if(typeof s.qi!=='number')s.qi=0;
    if(typeof s.carryV!=='number')s.carryV=s.carry;
    if(!Array.isArray(s.tools)){s.tools=s.earned>0?['mano','rastrillo','vara']:['mano'];s.tool=s.tools[s.tools.length-1]}
    if(typeof s.trx!=='number'){s.trx=-12.6;s.trz=-7;s.trh=Math.PI/2}
  },
  /* v2 → v3: almazara con tolva, bodega y pedidos; rendimiento en aceite de lo que llevas en el capazo */
  3:s=>{
    if(typeof s.carryY!=='number')s.carryY=s.carry*.2;
    if(!s.mill)s.mill={tolva:[],tanks:{ve:0,v:0,l:0},orders:[],ordT:60,got:0,done:0,liters:0};
  },
  /* v3 → v4: reloj de la finca (día y noche); la jornada pasa a contarse aparte del tiempo jugado */
  4:s=>{s.clock=200;s.dia=Math.floor((s.play||0)/1200)+1},
  /* v4 → v5: finca más grande. Las mantas se vuelven a colocar (los olivos han cambiado) y el jugador y el tractor vuelven al cortijo */
  5:s=>{s.mantas=[];s.px=2;s.pz=-6;s.trx=-23.6;s.trz=-15;s.trh=Math.PI/2},
  /* v5 → v6: árboles con cosecha diaria, tractor como almacén (remolque propio), bicicleta como vehículo.
     El «remolque de mano» desaparece de la tienda: se devuelve su precio. */
  6:s=>{
    if(!s.rem)s.rem={kg:0,v:0,y:0};
    if(typeof s.bix!=='number'){s.bix=-4;s.biz=-8;s.bih=0}
    if(Array.isArray(s.up)&&s.up.includes('remolque')){s.up=s.up.filter(u=>u!=='remolque');s.eur+=8000;
      (s.log=s.log||[]).unshift('Paco te recompra el remolque de mano por 8.000 €: ahora el tractor lleva su propio remolque.')}
  },
  /* v6 → v7: campaña 1 con el abuelo (15 encargos que se hablan con él; los del capataz se corren 4 puestos) */
  7:s=>{
    const M=[0,1,2,3,5,6,7,10,8,11,13],qi=s.qi||0;
    s.qi=qi<11?M[qi]:qi+4;s.camp=qi>=11?2:1;s.qe=s.qi>=15?'activo':(s.qi===0?'dar':'activo');
    s.q=Object.assign({suenos:0,pelCuad:0},s.q||{});if((s.dia||1)>1)s.q.suenos=Math.max(s.q.suenos,1);
  }
};
function migrar(s){
  let v=typeof s.v==='number'?s.v:1;
  while(v<VERSION_GUARDADO){v++;if(MIGRACIONES[v])MIGRACIONES[v](s)}
  s.v=VERSION_GUARDADO;return s;
}

let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||typeof S.eur!=='number'||!S.lv)S=fresh();
migrar(S);

/* al cargar una copia o empezar de cero se bloquea el guardado hasta recargar, para no pisar lo nuevo */
let guardadoBloqueado=false;
function save(){if(guardadoBloqueado)return;S.t=Date.now();S.px=P.x;S.pz=P.z;S.ol=guardarOlivos();
  /* montado en el tractor, S.carry es el remolque: se guarda separado para que al cargar estés a pie */
  const o=riding?{...S,carry:S.cz.kg,carryV:S.cz.v,carryY:S.cz.y,rem:{kg:S.carry,v:S.carryV,y:S.carryY},cz:undefined}:S;
  try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function log(m){S.log.unshift(m);S.log=S.log.slice(0,8);renderLog()}
const renderLog=()=>$('log').innerHTML=S.log.map(l=>`<li>${l}</li>`).join('');
