/* Olivar: la campaña · Jugador automático para medir el ritmo de la economía
   Carga el juego de verdad (como partida.js) y lo juega como lo haría una persona razonable:
   va al olivo cargado más cercano, lo varea o lo ordeña, recoge el suelo con la mejor herramienta,
   vacía en el remolque del tractor si lo tiene, vende en la báscula, compra en la tienda lo más
   barato que le resulte útil y se va a dormir antes de medianoche.
   Con almazara, descarga en la tolva, vende el aceite de las tinajas a granel y entrega los pedidos que pueda.
   Uso:  node herramientas/pruebas/bot.js [horas=3] [-v]
   Escribe un resumen y herramientas/pruebas/bot-informe.json */
const fs=require('fs'),path=require('path');
const raiz=path.resolve(__dirname,'..','..');
const html=fs.readFileSync(path.join(raiz,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m=>m[1]);
const codigo=scripts.map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n;\n');
const HORAS=+(process.argv.find(a=>/^\d+(\.\d+)?$/.test(a))||3),VERB=process.argv.includes('-v');

function mk(n){const f=function(){};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return;if(k===Symbol.iterator)return function*(){};
  if(k==='length'||k==='count')return 0;if(k==='matches')return false;if(k==='clientWidth')return 800;if(k==='clientHeight')return 600;if(k==='hidden')return t._h??true;if(k==='dataset')return t._d||(t._d={});
  if(!(k in t))t[k]=mk(n+'.'+String(k));return t[k]},set(t,k,v){if(k==='hidden')t._h=v;else t[k]=v;return true},apply(){return mk(n+'()')},construct(){return mk('new '+n)}})}
const els={},almacen={};
global.THREE=mk('THREE');
global.document={getElementById:id=>els[id]||(els[id]=mk('#'+id)),addEventListener(){},querySelectorAll:()=>[],createElement:()=>mk('el'),pointerLockElement:null,exitPointerLock(){},documentElement:mk('html')};
global.window=global;global.addEventListener=()=>{};global.matchMedia=()=>({matches:false});
global.localStorage={getItem:k=>almacen[k]??null,setItem:(k,v)=>{almacen[k]=v}};global.ResizeObserver=class{observe(){}};
global.devicePixelRatio=1;global.location={reload(){}};global.setTimeout=()=>0;
let cb=null,reloj=0;global.requestAnimationFrame=f=>{cb=f};
global.performance={now:()=>reloj};
(0,eval)(codigo+';acabarIntro();globalThis.__ev=s=>eval(s);');
const ev=globalThis.__ev;
const G=new Proxy({},{get:(_,k)=>ev(k)});      /* G.S, G.P, G.T… acceso a todo el juego */
const S=()=>G.S,P=G.P,T=G.T;
const paso=dtms=>{reloj+=dtms;const f=cb;cb=null;f(reloj)};

/* ---------- utilidades ---------- */
const d2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const yo=()=>[P.x,P.z];
const agente={x:P.x,z:P.z,path:null,need:false,goal:null};
let destino=null;
function irA(x,z,vel,dt){ /* camina con el A* del juego; devuelve true al llegar */
  if(!destino||destino[0]!==x||destino[1]!==z){destino=[x,z];agente.x=P.x;agente.z=P.z;agente.goal=[x,z];agente.need=true;agente.path=null;agente.fail=false}
  agente.x=P.x;agente.z=P.z;ev('pathBudget=3');ev('planPath')(agente);
  if(agente.fail){agente.fail=false;P.x+=(x-P.x)*.02;P.z+=(z-P.z)*.02} /* atasco: se arrima un poco */
  let fin=false;if(agente.path)fin=ev('follow')(agente,vel,dt);
  P.x=agente.x;P.z=agente.z;if(agente.head!==undefined){P.face=agente.head;P.g.rotation.y=agente.head}
  return fin||Math.hypot(P.x-x,P.z-z)<1.2}
/* tramo final en línea recta (para meterse en la cochera, donde el A* no llega) */
function acercar(x,z,vel,dt){const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<.5)return true;const st=Math.min(d,vel*dt),nx=P.x+dx/d*st,nz=P.z+dz/d*st;
  if(!ev('blocked')(nx,nz,.35)){P.x=nx;P.z=nz}else if(!ev('blocked')(nx,P.z,.35))P.x=nx;else if(!ev('blocked')(P.x,nz,.35))P.z=nz;return false}
const alTractor=(dt)=>{const s=S();if(Math.hypot(P.x-s.trx,P.z-s.trz)<2.8)return true;if(irA(s.trx,s.trz,velocidad(),dt))acercar(s.trx,s.trz,velocidad(),dt);return Math.hypot(P.x-s.trx,P.z-s.trz)<2.8};
function montarTractor(){const s=S();if(ev('enBici'))ev('bajarse')();const b=[s.bix,s.biz];s.bix=1e6;ev('toggleTractor')();s.bix=b[0];s.biz=b[1]}
function velocidad(){const pie=ev('spd')(ev('lvl')('botas'))*ev('buffMul')(),cam=ev('enCamino')(P.x,P.z);
  if(ev('riding'))return cam?Math.max(13,pie*1.7):Math.max(5,pie*.65);if(ev('enBici'))return cam?pie*2:pie*.75;return pie}

/* ---------- compras: lo más barato que esté a la vista y le sirva ---------- */
const NO_COMPRA=new Set([]);
function candidatos(){const L=[],s=S(),$=ev('$');ev('update')();
  ev('TOOLS').forEach(t=>{if(t.id!=='mano'&&!s.tools.includes(t.id)&&!$('t-'+t.id).hidden)L.push(['t',t,t.cost,t.n])});
  ev('LVS').forEach(it=>{if(NO_COMPRA.has(it.id)||$('l-'+it.id).hidden||(it.max&&ev('lvl')(it.id)>=it.max))return;L.push(['l',it,ev('lvCost')(it),it.n])});
  ev('UPS').forEach(u=>{if(NO_COMPRA.has(u.id)||s.up.includes(u.id)||$('u-'+u.id).hidden)return;L.push(['u',u,u.cost,u.n])});
  ev('ZUPS').forEach(u=>{if(!s.zones.includes(u.z)||s.up.includes(u.id))return;L.push(['zu',u,u.cost,u.n])});
  ev('ZORDER').forEach(z=>{if(!s.zones.includes(z)&&!$('z-'+z).hidden)L.push(['z',z,ev('ZONES')[z].cost,ev('ZONES')[z].n])});
  /* lo que Paco aún no vende en esta campaña (y el 4.º jornalero en la campaña 1) no cuenta */
  const ok=x=>{const k=(x[0]==='zu'?null:x[0]+'-'+(x[0]==='z'?x[1]:x[1].id));if(k&&(!ev('enCampana')(k)||ev('porEncargo')(k)))return false;if(x[0]==='l'&&x[1].id==='jornalero'&&(s.camp||1)<2&&ev('lvl')('jornalero')>=ev('JORN_CAMP1'))return false;return true};
  return L.filter(ok).sort((a,b)=>a[2]-b[2])}
const compras=[];
/* política: si hay una compra «grande» (parcela, herramienta, mejora única) al alcance de unas 3 jornadas, ahorra para ella
   y solo compra cosas pequeñas (menos del 25 % de su precio); si no, lo más barato primero */
let ganDia=0;
function comprar(){let n=0;ev('shopOpen=true');
  for(let k=0;k<40;k++){const c=candidatos();const gr=c.filter(x=>x[0]!=='l');const PRI=['coop','migas','capataz','almazara','dop','tractor','bici'],pri=x=>x[0]==='u'&&PRI.includes(x[1].id)?0:(x[0]==='z'||x[0]==='t')?1:2;
    const meta=gr.filter(x=>x[2]<=Math.max(ganDia*3,600)).sort((a,b)=>pri(a)-pri(b)||a[2]-b[2])[0];
    const it=meta?(meta[2]<=S().eur?meta:c.find(x=>x[2]<=meta[2]*.25)):c[0];if(!it||it[2]>S().eur)break;const e0=S().eur;
    ({t:()=>ev('buyTool')(it[1]),l:()=>ev('buyLv')(it[1]),u:()=>ev('buyUp')(it[1]),zu:()=>ev('buyZU')(it[1]),z:()=>ev('buyZone')(it[1])})[it[0]]();
    if(S().eur<e0){n++;compras.push({min:+((S().play||0)/60).toFixed(1),dia:S().dia,que:it[3]+(it[0]==='l'?' '+ev('lvl')(it[1].id):''),coste:Math.round(it[2])});if(VERB)console.log(`  ${(S().play/60).toFixed(1)} min · día ${S().dia} · ${it[3]} · ${Math.round(it[2])} €`)}else break}
  ev('shopOpen=false');return n}

/* ---------- elegir tarea ---------- */
function mejorHerramienta(){const t=S().tools;return t.includes('aspiradora')?'aspiradora':t.includes('peine')?'peine':t.includes('vara')?'vara':'mano'}
function suelo(r){let n=0;const pa=ev('pa'),px=ev('px'),pz=ev('pz'),pr=ev('pr');for(let i=0;i<pa.length;i++)if(pa[i]&&pr[i]&&(px[i]-P.x)**2+(pz[i]-P.z)**2<r*r)n++;return n}
function arbolCerca(){let best=null,bd=1e9;for(const t of T){if(!ev('zoneOn')(t.zone)||t.charge<.15)continue;const v=t.charge*ev('ocap')(t)*ev('kgOf')(t.zone),d=Math.hypot(t.x-P.x,t.z-P.z);const sc=d-v*.15;if(sc<bd){bd=sc;best=t}}return best}

/* ---------- registro ---------- */
const dias=[];let diaAct=null,viajes=0,kg0=0,eur0=0,pelados=0;
function cierraDia(){if(!diaAct)return;const s=S();const mios=T.filter(t=>ev('zoneOn')(t.zone));
  diaAct.ganado=Math.round(s.earned-diaAct.e0);diaAct.kg=Math.round(s.totKg-diaAct.k0);diaAct.peladosFin=diaAct.pel||0;ganDia=Math.max(ganDia,diaAct.ganado);
  diaAct.viajes=viajes;diaAct.parcelas=s.zones.length;diaAct.jornaleros=ev('lvl')('jornalero');dias.push(diaAct);
  if(VERB)console.log(`Día ${diaAct.dia}: +${diaAct.ganado} € · ${diaAct.kg} kg · ${viajes} viajes · ${diaAct.peladosFin} % olivos pelados · ${s.zones.length} parcelas · ${diaAct.jornaleros} jornaleros`)}
function abreDia(){viajes=0;diaAct={dia:S().dia,min:+((S().play||0)/60).toFixed(1),e0:S().earned,k0:S().totKg}}

/* ---------- bucle ---------- */
let vig='',atascos=0,modo='trabajar',arbol=null,trabajoT=0,pasos=0;const DT=50,dt=DT/1000;
abreDia();let ultimoDia=S().dia;
const fin=HORAS*3600;
while((S().play||0)<fin){
  if(ev('sleeping'))ev("sleeping=false");
  if(S().dia!==ultimoDia){cierraDia();abreDia();ultimoDia=S().dia}
  const s=S(),c=ev('cap')(),riding=ev('riding'),clock=s.clock;
  ev('holding=false');
  /* encargos del abuelo: el bot se los cuenta sin ir al banco (atajo; la cena la cierra directamente) */
  if(ev('abueloTieneAlgo')()){const q=ev('QUESTS')[s.qi];if(q.tipo==='cena')ev('seguirTrasCampana')();else{ev('ABU.t=0;ABU.cola.length=0');ev('hablarAbuelo')()}}
  /* noche: a vender lo que quede y a dormir */
  if(clock>=880&&modo!=='dormir'&&modo!=='vender'&&modo!=='remolque'){modo=(s.carry>0||(s.rem&&s.rem.kg>0))&&clock<955?(ev('has')('tractor')&&s.rem.kg>0?'remolque':'vender'):'dormir'}
  if(modo==='dormir'){if(riding||ev('enBici'))ev('bajarse')();const D=ev('DOOR');if(irA(D.x,D.z-1,velocidad(),dt)){if(clock>=960){ev('dormir')(true);ev('sleeping=false');modo='trabajar';destino=null}}}
  else if(modo==='vender'&&ev('has')('almazara')){const M=ev('MILL');
    if(irA(M.x,M.z,velocidad(),dt)||Math.hypot(P.x-M.x,P.z-M.z)<2){if(riding||ev('enBici'))ev('bajarse')();if(s.carry<=0||ev('S').mill.cool){viajes++;ev('millOpen=true');const m=s.mill;for(let i=m.orders.length-1;i>=0;i--)if(m.tanks[m.orders[i].k]>=m.orders[i].L)ev('deliver')(i);['ve','v','l'].forEach(k=>ev('sellTank')(k));ev('millOpen=false');
      if(s.carry>0){modo='vender';ev('S').mill.cool=0;const B=ev('BAS');destino=null;modo='venderBas'}else{modo='tienda';destino=null}}}}
  else if(modo==='vender'||modo==='venderBas'){
    if(ev('has')('bici')&&!riding&&!ev('enBici')&&Math.hypot(P.x-s.bix,P.z-s.biz)<3&&Math.hypot(P.x-ev('BAS').x,P.z-ev('BAS').z)>30)ev('toggleTractor')();
    const B=ev('BAS');if(irA(B.x,B.z,velocidad(),dt)||Math.hypot(P.x-B.x,P.z-B.z)<2.2){if(s.carry<=0||!ev('basculaAbierta')()){viajes++;if(riding||ev('enBici'))ev('bajarse')();modo='tienda';destino=null}}}
  else if(modo==='tienda'){const Sh=ev('SHOP');if(irA(Sh.x,Sh.z-2.2,velocidad(),dt)){comprar();modo=clock>=880?'dormir':'trabajar';destino=null;arbol=null}}
  else if(modo==='remolque'){ /* ir al tractor, subir, llevarlo a la báscula */
    if(!riding){if(alTractor(dt)){montarTractor();destino=null}}
    else{const B=ev('has')('almazara')?ev('MILL'):ev('BAS');irA(B.x,B.z,velocidad(),dt);if(s.carry<=0||(ev('has')('almazara')&&Math.hypot(P.x-B.x,P.z-B.z)<2.5&&s.mill.cool)){viajes++;ev('bajarse')();modo=s.carry>0?'vender':'tienda';destino=null}}}
  else if(modo==='trabajar'){
    if(s.carry>=c*.92){if(ev('has')('tractor')&&s.rem.kg<ev('remCap')(ev('lvl')('remolqueT'))*.9&&Math.hypot(P.x-s.trx,P.z-s.trz)<70){modo='aTractor';destino=null}else{modo='vender';destino=null}}
    else{
      if(!arbol||arbol.charge<.06){if(suelo(5)>0&&s.tools.includes('rastrillo')&&arbol){ev('setTool')(s.tools.includes('aspiradora')?'aspiradora':'rastrillo');ev('holding=true');P.face=Math.atan2(arbol.x-P.x,arbol.z-P.z);P.g.rotation.y=P.face;trabajoT+=dt;if(trabajoT>6){arbol=null;trabajoT=0}}
        else{arbol=arbolCerca();trabajoT=0;destino=null;
          /* el tractor viene con nosotros si queda lejos del tajo */
          if(arbol&&ev('has')('tractor')&&Math.hypot(arbol.x-s.trx,arbol.z-s.trz)>45&&s.rem.kg<ev('remCap')(ev('lvl')('remolqueT'))*.9){modo='moverTractor';destino=null}}}
      else{const r=.9+arbol.s*.9,dx=P.x-arbol.x,dz=P.z-arbol.z,dd=Math.hypot(dx,dz)||1;
        if(dd>r+.6){if(ev('has')('bici')&&!ev('enBici')&&Math.hypot(P.x-s.bix,P.z-s.biz)<3&&dd>35)ev('toggleTractor')();
          irA(arbol.x+dx/dd*r,arbol.z+dz/dd*r,velocidad(),dt)}
        else{if(ev('enBici'))ev('bajarse')();P.face=Math.atan2(arbol.x-P.x,arbol.z-P.z);P.g.rotation.y=P.face;P.yaw=P.face;
          const h=mejorHerramienta();if(h==='aspiradora'||h==='peine'){ev('setTool')(h==='aspiradora'?(s.tools.includes('peine')?'peine':'vara'):'peine')}else ev('setTool')(h);ev('holding=true')}}}}
  if(modo==='aTractor'){if(alTractor(dt)&&(E=>true)()){modo='trabajar';destino=null;if(s.rem.kg>=ev('remCap')(ev('lvl')('remolqueT'))*.85)modo='remolque'}}
  if(modo==='moverTractor'){if(!riding){if(alTractor(dt)){montarTractor();destino=null}}
    else if(arbol&&irA(arbol.x+5,arbol.z,velocidad(),dt)||!arbol){ev('bajarse')();modo='trabajar';destino=null}}
  if(process.env.TRAZA&&pasos%100===0&&(S().play||0)>=+(process.env.TRAZA)*60)console.log(ev("riding")?"R":"-",ev("enBici")?"B":"-",ev("nearTree")()?ev("nearTree")().charge.toFixed(2):"sin",P.cd.toFixed(2),arbol?Math.hypot(arbol.x-P.x,arbol.z-P.z).toFixed(1)+"/"+arbol.s.toFixed(2):"",(S().play||0).toFixed(0),modo,P.x.toFixed(1),P.z.toFixed(1),S().carry.toFixed(1),arbol?arbol.charge.toFixed(2):"-",S().tool,ev("holding"),agente.path?agente.path.length:"np",destino);
  if(S().clock>900&&diaAct&&!diaAct.pel){const mios=T.filter(t=>ev('zoneOn')(t.zone));diaAct.pel=Math.round(mios.filter(t=>t.charge<.06).length/mios.length*100)}
  /* vigilante: si en 40 s no se ha movido ni ha cambiado la carga, vuelve a empezar la tarea */
  if(pasos%800===0){const firma=[P.x.toFixed(0),P.z.toFixed(0),S().carry.toFixed(0),(S().rem||{}).kg|0].join();if(firma===vig&&modo!=='dormir'){atascos++;if(ev('riding')||ev('enBici'))ev('bajarse')();modo='trabajar';arbol=null;destino=null;const c=ev('freeNear')(ev('cellOf')(P.x,P.z));if(c>=0){P.x=ev('ccx')(c);P.z=ev('ccz')(c)}}vig=firma}
  paso(DT);pasos++;
}
if(process.env.INSPECT){const mios=T.filter(t=>ev('zoneOn')(t.zone));const h={};mios.forEach(t=>{const k=t.charge<.06?'<.06':t.charge<.15?'<.15':t.charge<.6?'<.6':'>=.6';h[k]=(h[k]||0)+1});console.log('CARGA',JSON.stringify(h),'reloj',S().clock.toFixed(0),'mantas',S().mantas.length,'zonas',S().zones)}
cierraDia();
/* ---------- informe ---------- */
const s=S();
const hitos={};compras.forEach(c=>{if(!(c.que in hitos))hitos[c.que]=c.min});
const clave=['Rastrillo','Vara','Socio de la cooperativa','Bicicleta vieja','La ladera','Tractor con remolque','Peine eléctrico','La vega','Aspiradora','Barredora autopropulsada 1','El cerro','Cosechadora cabalgante 1','Los llanos'];
console.log(`\nPartida automática de ${HORAS} h (${pasos} pasos)`);
console.log(`Atascos del jugador automático: ${atascos}`);
console.log(`Dinero ganado ${Math.round(s.earned)} € · ${Math.round(s.totKg)} kg · jornada ${s.dia} · ${s.zones.length} parcelas · ${ev('lvl')('jornalero')} jornaleros`);
console.log('\nPrimeras compras clave (minuto de juego):');
for(const k of Object.keys(hitos))if(clave.some(c=>k.startsWith(c)))console.log(`  ${String(hitos[k]).padStart(6)} min  ${k}`);
console.log('\nPor jornada:');
dias.forEach(d=>console.log(`  día ${String(d.dia).padStart(2)} (min ${String(d.min).padStart(5)}): +${String(d.ganado).padStart(9)} € · ${String(d.kg).padStart(8)} kg · ${String(d.viajes).padStart(3)} viajes · ${String(d.peladosFin).padStart(3)} % pelados · ${d.parcelas} parcelas · ${d.jornaleros} jorn.`));
fs.writeFileSync(path.join(__dirname,'bot-informe.json'),JSON.stringify({horas:HORAS,compras,dias},null,1));
