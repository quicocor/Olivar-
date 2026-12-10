/* Olivar: la campaña · Simulación de partida completa (Node, sin navegador)
   Carga los scripts en el mismo orden que index.html, sustituye el motor 3D y la página por
   imitaciones y juega una partida: compra todo, usa cada herramienta, el tractor, la almazara,
   la tienda, la pausa, los encargos y la migración de partidas antiguas.
   Uso:  node herramientas/pruebas/partida.js   (desde la carpeta del proyecto) */
const fs=require('fs'),path=require('path');
const raiz=path.resolve(__dirname,'..','..');
const html=fs.readFileSync(path.join(raiz,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m=>m[1]);
const codigo=scripts.map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n;\n');

/* ---------- imitaciones de THREE y de la página ---------- */
function mk(n){const f=function(){};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return;if(k===Symbol.iterator)return function*(){};
  if(k==='length'||k==='count')return 0;if(k==='matches')return false;if(k==='clientWidth')return 800;if(k==='clientHeight')return 600;if(k==='hidden')return t._h??true;if(k==='dataset')return t._d||(t._d={});
  if(!(k in t))t[k]=mk(n+'.'+String(k));return t[k]},set(t,k,v){if(k==='hidden')t._h=v;else t[k]=v;return true},apply(){return mk(n+'()')},construct(t,args){if(/Mesh$|Points$/.test(n)&&args.length>1&&typeof args[1]!=='object'&&typeof args[1]!=='function')throw new Error(`${n}: el material no puede ser ${typeof args[1]}`);return mk('new '+n)}})}
function nuevoEntorno(guardado){
  const els={},almacen={};if(guardado)almacen['olivar-mapa-v1']=JSON.stringify(guardado);
  global.THREE=mk('THREE');
  global.document={getElementById:id=>els[id]||(els[id]=mk('#'+id)),addEventListener(){},querySelectorAll:()=>[],createElement:()=>mk('el'),pointerLockElement:null,exitPointerLock(){},documentElement:mk('html')};
  global.window=global;global.addEventListener=()=>{};global.matchMedia=()=>({matches:false});
  global.localStorage={getItem:k=>almacen[k]??null,setItem:(k,v)=>{almacen[k]=v}};global.ResizeObserver=class{observe(){}};
  global.devicePixelRatio=1;global.location={reload(){}};
  let cb=null,t=0;global.requestAnimationFrame=f=>{cb=f};
  const correr=n=>{for(let i=0;i<n;i++){t+=16;const f=cb;cb=null;f(t)}};
  return {correr,almacen};
}
/* expone lo necesario para las pruebas sin tocar el código del juego */
const gancho=`;acabarIntro();globalThis.__J={update,checkQuest,ABU,cercaAbuelo,hablarAbuelo,INTRO,introActiva:()=>introActiva,cuaderno:()=>!document.getElementById("help").hidden,get S(){return S},P,T,TOOLS,LVS,UPS,ZUPS,ZORDER,QUESTS,buyTool,buyLv,buyUp,buyZU,buyZone,setTool,toggleTractor,
  openShop,closeShop,openPause,closePause,openMill,closeMill,unloadTolva,sellTank,deliver,tolvaKg,cap,qual,milk,rake,spawn,price,
  get paused(){return paused},get shopOpen(){return shopOpen},get riding(){return riding},crew,sweepers,harvs,hold:v=>{holding=v},pa,
  setShop:v=>{shopOpen=v},fase,horaDe,hemi,sun,VENTANAS,descanso,DOOR,MILL,BAS,SHOP,limpiarSuelo,pa,dormir,buffMul,despertar:()=>{sleeping=false;$('duerme').hidden=true},
  copiaActual,aTexto,deTexto,partidaDe,get guardadoBloqueado(){return guardadoBloqueado},
  rellenarOlivos,save,get enBici(){return enBici},remCap,lvl,kgEnOlivos,take,zoneOn,setPos:(x,z)=>{P.x=x;P.z=z}};`;

let ok=0,ko=0;const comprobar=(nombre,cond,detalle='')=>{if(cond){ok++;console.log('  ✓',nombre,detalle)}else{ko++;console.log('  ✗',nombre,detalle)}};

/* ---------- 1. partida nueva ---------- */
console.log('Partida nueva');
let E=nuevoEntorno();(0,eval)(codigo+gancho);let J=globalThis.__J;E.correr(120);
const hablar=()=>{J.ABU.t=0;J.ABU.cola.length=0;J.hablarAbuelo()};
J.P.x=J.ABU.x;J.P.z=J.ABU.z-3;comprobar('el abuelo está en su banco y te da el primer encargo',J.cercaAbuelo()&&(hablar(),J.S.qe==='activo'&&J.S.qi===0));
comprobar('partida nueva: entrada con contexto y sin cuaderno',J.INTRO.nueva&&!J.introActiva()&&!J.cuaderno());
comprobar('arranca y corre 120 fotogramas',true);
comprobar('empieza solo con las manos',J.S.tools.join()==='mano');
comprobar('el guardado lleva versión',J.S.v>=3,'v'+J.S.v);
const arbol=J.T.find(t=>t.zone==='abuelo');J.P.x=arbol.x+1.5;J.P.z=arbol.z;
/* sin caída natural durante esta prueba: una aceituna caída sola y recogida del suelo baja la calidad media (es lo correcto en el juego) */
J.T.forEach(t=>{if(t!==arbol)t.charge=Math.min(t.charge,.5)});arbol.charge=Math.min(arbol.charge,.59);
for(let i=0;i<12;i++){J.milk();E.correr(40)}E.correr(120);J.rellenarOlivos();
comprobar('ordeñar llena el capazo con calidad de vuelo',J.S.carry>0&&J.qual()>=.99,`${J.S.carry} kg`);
J.update();comprobar('el encargo cumplido espera a que se lo cuentes',J.S.qe==='hecho'&&J.S.qi===0);
hablar();comprobar('al contárselo te paga y te da el siguiente',J.S.qi===1&&J.S.qe==='activo'&&J.S.eur>=10,`qi ${J.S.qi} ${J.S.qe}`);

/* ---------- 2. comprarlo todo y usar cada herramienta ---------- */
comprobar('la manta no se vende hasta que el abuelo la pide',(()=>{const qi=J.S.qi,qe=J.S.qe;J.S.qi=0;J.S.qe='activo';J.setShop(true);J.S.eur+=500;const n=J.S.mantas.length;J.buyLv(J.LVS.find(l=>l.id==='mantas'));J.setShop(false);J.S.eur-=500;J.S.qi=qi;J.S.qe=qe;return J.S.mantas.length===n})());
comprobar('en la campaña 1 Paco no vende el tractor',(J.setShop(true),J.S.eur+=2000,J.buyUp(J.UPS.find(u=>u.id==='tractor')),J.setShop(false),J.S.eur-=2000,!J.S.up.includes('tractor')));J.S.camp=4;
console.log('Compras y herramientas');
J.S.eur=1e9;J.setShop(true);
J.TOOLS.forEach(t=>{if(t.id!=='mano')J.buyTool(t)});J.ZORDER.forEach(z=>J.buyZone(z));J.UPS.forEach(u=>J.buyUp(u));J.ZUPS.forEach(u=>J.buyZU(u));
J.LVS.forEach(it=>{for(let k=0;k<3;k++)J.buyLv(it)});J.setShop(false);
comprobar('todas las herramientas',J.S.tools.length===J.TOOLS.length,J.S.tools.join());
comprobar('todas las parcelas',J.S.zones.length===5);
comprobar('cuadrilla y máquinas creadas',J.crew.length>0&&J.sweepers.length>0&&J.harvs.length>0,`${J.crew.length} jornaleros, ${J.sweepers.length} barredoras, ${J.harvs.length} cosechadoras`);
for(const id of J.S.tools){J.setTool(id);J.hold(true);E.correr(60);J.hold(false)}
comprobar('usar cada herramienta sin errores',true);
J.S.carry=0;J.S.carryV=0;J.S.carryY=0;J.S.trx=J.P.x;J.S.trz=J.P.z;J.toggleTractor();
comprobar('subir al tractor',J.riding);J.hold(true);E.correr(60);J.hold(false);J.toggleTractor();comprobar('bajar del tractor',!J.riding);

/* ---------- 3. almazara ---------- */
console.log('Almazara');
J.S.carry=200;J.S.carryV=200;J.S.carryY=44;J.P.x=J.MILL.x;J.P.z=J.MILL.z;E.correr(5);
comprobar('descargar en la tolva',J.S.carry===0&&J.S.mill.got>0);
J.P.x=2;J.P.z=-6;E.correr(400);
comprobar('el molino produce virgen extra',J.S.mill.tanks.ve>0,`${J.S.mill.tanks.ve.toFixed(1)} L`);
const e0=J.S.eur;J.sellTank('ve');comprobar('vender aceite',J.S.eur>e0);
J.S.mill.ordT=0;E.correr(3);const o=J.S.mill.orders[0];
if(o){J.S.mill.tanks[o.k]=o.L+1;J.deliver(0);comprobar('entregar un pedido',J.S.mill.done>=1)}else comprobar('llega un pedido',false);

/* ---------- 4. día y noche ---------- */
console.log('Día y noche');
const c0=J.S.clock;E.correr(60);comprobar('el reloj avanza',J.S.clock>c0,`${c0.toFixed(1)} → ${J.S.clock.toFixed(1)} s`);
J.S.clock=500;E.correr(2);comprobar('a media jornada es de día',J.fase()==='día',`hora ${J.horaDe(J.S.clock).toFixed(1)}`);
J.S.clock=1050;E.correr(2);comprobar('después es de noche y se encienden las ventanas',J.fase()==='noche'&&J.VENTANAS.emissiveIntensity>.5);
const d0=J.S.dia;J.S.clock=1199.5;E.correr(60);comprobar('al acabar la noche empieza otra jornada',J.S.dia===d0+1&&J.fase()==='amanecer',`jornada ${J.S.dia}`);

console.log('La cuadrilla se recoge de noche');
J.S.up=J.S.up.filter(u=>u!=='focos');J.S.clock=935;E.correr(3200);
const enCasa=J.crew.filter(w=>w.home).length,aparcadas=J.sweepers.filter(m=>m.parked).length+J.harvs.filter(h=>h.parked).length;
comprobar('los jornaleros entran por la puerta de la casa',enCasa===J.crew.length,`${enCasa} de ${J.crew.length} en casa`);
comprobar('las máquinas se aparcan en la cochera',aparcadas===J.sweepers.length+J.harvs.length,`${aparcadas} de ${J.sweepers.length+J.harvs.length} aparcadas`);
comprobar('de noche la cuadrilla no produce',J.descanso());
J.S.clock=5;E.correr(400);
J.S.up.push('focos');J.S.clock=1000;comprobar('con focos trabajan también de noche',!J.descanso());J.S.up=J.S.up.filter(u=>u!=='focos');J.S.clock=5;
comprobar('al amanecer vuelven a salir',J.crew.every(w=>!w.home)&&J.sweepers.every(m=>!m.parked)&&J.harvs.every(h=>!h.parked));

console.log('Báscula y cosecha nocturna');
J.S.clock=1000;J.S.carry=30;J.S.carryV=30;J.S.carryY=6;J.P.x=J.BAS.x;J.P.z=J.BAS.z;const eb=J.S.eur;E.correr(3);
comprobar('de noche la báscula no compra',J.S.carry===30&&J.S.eur===eb);
J.S.clock=100;E.correr(3);comprobar('de día vuelve a comprar',J.S.carry===0&&J.S.eur>eb);
J.P.x=30;J.P.z=-20;
console.log('Dormir');
J.S.clock=1000;J.P.x=J.DOOR.x;J.P.z=J.DOOR.z;const dd=J.S.dia;J.dormir(true);J.despertar();
comprobar('dormir antes de medianoche pasa a la mañana',J.S.dia===dd+1&&J.S.clock<1,`jornada ${J.S.dia}`);
comprobar('amaneces descansado (+15 %)',Math.abs(J.buffMul()-1.15)<1e-9);
J.S.clock=600;comprobar('el descanso se acaba a mediodía',J.buffMul()===1);
J.P.x=30;J.P.z=-20;J.S.carry=50;J.S.carryV=50;J.S.carryY=10;J.S.clock=1100;E.correr(400);J.despertar();
comprobar('a las 2:00 caes rendido y pierdes el capazo',J.S.carry===0&&J.S.clock<60,`capazo ${J.S.carry} kg`);
comprobar('amaneces cansado (−20 %) junto a la casa',Math.abs(J.buffMul()-.8)<1e-9&&Math.hypot(J.P.x-J.DOOR.x,J.P.z-J.DOOR.z)<3);

console.log('Amanecer');
for(let k=0;k<12;k++)J.spawn(10,3,-20,1,0x3b2340,1,1);E.correr(30);const enSuelo=()=>{let n=0;for(let i=0;i<2500;i++)if(J.pa[i])n++;return n};
const n0=enSuelo();J.S.clock=1199.8;E.correr(30);J.despertar&&J.despertar();
comprobar('al amanecer desaparece la aceituna del suelo',n0>0&&enSuelo()<n0,`${n0} → ${enSuelo()}`);

/* ---------- 4b. cosecha diaria, remolque y bici ---------- */
console.log('Cosecha diaria y vehículos');
{J.S.clock=300;const t=J.T.find(t=>t.zone==='abuelo'&&!t.manta&&t.charge>=1);J.take(t,1e9);E.correr(60);
 comprobar('un olivo vareado queda pelado y con cinta',t.charge<.06&&t.done,`carga ${t.charge.toFixed(3)}`);
 E.correr(600);comprobar('durante el día apenas rebrota',t.charge<.2,`carga ${t.charge.toFixed(3)}`);
 J.S.clock=1199.9;E.correr(20);J.despertar();comprobar('al amanecer vuelve a estar cargado',t.charge>=1);
 J.S.clock=300;const k0=J.kgEnOlivos();E.correr(900);const k1=J.kgEnOlivos();
 comprobar('la cuadrilla y las máquinas gastan la aceituna de los olivos',k1<k0,`${Math.round(k0)} → ${Math.round(k1)} kg`);
 const vac=J.T.filter(t=>J.zoneOn(t.zone));vac.forEach(t=>t.charge=0);const e0=J.S.earned;E.correr(300);
 const sinOl=J.crew.every(w=>!w.tree);J.rellenarOlivos();
 comprobar('sin aceituna en los olivos la cuadrilla se queda parada',sinOl);
 /* remolque */
 J.S.rem={kg:0,v:0,y:0};J.S.carry=50;J.S.carryV=50;J.S.carryY=10;J.S.trx=J.P.x+2;J.S.trz=J.P.z;E.correr(5);
 comprobar('a pie junto al tractor el capazo se vacía en el remolque',J.S.carry===0&&J.S.rem.kg>=50,`remolque ${J.S.rem.kg} kg`);
 J.S.carry=20;J.S.carryV=20;J.S.carryY=4;J.toggleTractor();
 comprobar('al subir, el capazo pasa al remolque',J.riding&&J.S.carry>=70&&J.cap()===J.remCap(J.lvl('remolqueT')),`${J.S.carry} kg`);
 J.save();const g=JSON.parse(E.almacen['olivar-mapa-v1']);
 comprobar('guardar montado separa capazo y remolque',g.carry===0&&g.rem.kg>=70);
 J.toggleTractor();comprobar('al bajar, el remolque conserva la carga',!J.riding&&J.S.rem.kg>=70&&J.S.carry===0);
 /* bici */
 J.S.bix=J.P.x+1;J.S.biz=J.P.z;J.S.trx=J.P.x+40;J.toggleTractor();comprobar('subir a la bici',J.enBici);
 J.hold(true);E.correr(30);J.hold(false);J.toggleTractor();comprobar('bajar de la bici',!J.enBici);
}

/* ---------- 4c. copia de la partida ---------- */
console.log('Copia de la partida');
{const o=J.copiaActual();comprobar('la copia lleva cabecera y la partida',o.juego==='olivar-la-campana'&&o.partida&&o.partida.v===J.S.v);
 const t=J.aTexto(o),p=J.partidaDe(J.deTexto(t));comprobar('ida y vuelta como texto',p.eur===o.partida.eur&&p.dia===o.partida.dia&&JSON.stringify(p.lv)===JSON.stringify(o.partida.lv));
 comprobar('también acepta el JSON tal cual',J.partidaDe(J.deTexto(JSON.stringify(o))).eur===o.partida.eur);
 let mal=0;for(const x of ['','hola','e30=',JSON.stringify({juego:'olivar-la-campana',partida:{eur:1,lv:{},zones:[],v:99}})]){try{J.partidaDe(J.deTexto(x))}catch(e){mal++}}
 comprobar('rechaza copias vacías, rotas, ajenas o de una versión futura',mal===4,`${mal}/4`);
 {const real=require('fs').readFileSync(require('path').join(__dirname,'copia-jornada4.txt'),'utf8');let ok2=false;try{const p=J.partidaDe(J.deTexto(real));ok2=p.dia===4&&p.zones.length===1}catch(e){}comprobar('carga una copia real de jugador (jornada 4)',ok2)}
 const viejo={v:1,eur:5,carry:0,lv:{},up:[],zones:['abuelo'],totKg:0,earned:0,ach:0,log:[],t:0};comprobar('acepta copias de versiones antiguas',J.partidaDe(viejo)===viejo);}

/* ---------- 5. menús ---------- */
console.log('Menús');
J.P.x=J.SHOP.x;J.P.z=J.SHOP.z-2.2;J.openShop();comprobar('abrir la tienda',J.shopOpen);
J.openPause();comprobar('la pausa no se abre con la tienda abierta',!J.paused);J.closeShop();
J.openPause();const jugado=J.S.play;E.correr(200);comprobar('la pausa congela el tiempo',J.paused&&J.S.play===jugado);J.closePause();comprobar('volver a la finca',!J.paused);
E.correr(600);comprobar('600 fotogramas más con todo en marcha',true);

/* ---------- 6. partida antigua sin versión ---------- */
console.log('Partida antigua (v1)');
E=nuevoEntorno({eur:500,carry:12,lv:{vara:2,capazo:1},up:['coop'],zones:['abuelo','ladera'],totKg:900,earned:1500,ach:2,log:['vieja'],t:Date.now()});
(0,eval)(codigo+gancho);J=globalThis.__J;E.correr(30);
comprobar('se migra a la versión actual',J.S.v>=3,'v'+J.S.v);
comprobar('conserva dinero, niveles y parcelas',J.S.eur>=500&&J.S.lv.vara===2&&J.S.zones.includes('ladera'));
comprobar('recibe herramientas y almazara vacía',J.S.tools.includes('vara')&&J.S.mill&&J.S.mill.tolva.length===0);
comprobar('recibe reloj de la finca',typeof J.S.clock==='number'&&J.S.dia>=1,`jornada ${J.S.dia}`);

console.log('Partida v5 con remolque de mano');
E=nuevoEntorno({v:5,eur:100,carry:0,carryV:0,carryY:0,lv:{capazo:4},up:['remolque'],zones:['abuelo'],totKg:9,earned:9000,ach:0,log:[],t:Date.now(),tools:['mano'],tool:'mano',mantas:[],q:{milk:0,ground:0,hits:0,sales:0,bestQ:0},qi:0,mill:{tolva:[],tanks:{ve:0,v:0,l:0},orders:[],ordT:60,got:0,done:0,liters:0},clock:200,dia:2,trx:0,trz:0,trh:0});
(0,eval)(codigo+gancho);J=globalThis.__J;E.correr(30);
comprobar('se le devuelve el remolque de mano',J.S.eur>=8100&&!J.S.up.includes('remolque'),`${J.S.eur} €`);
comprobar('recibe remolque de tractor vacío',J.S.rem&&J.S.rem.kg===0);

console.log(`\n${ok} correctas, ${ko} fallidas`);process.exit(ko?1:0);
