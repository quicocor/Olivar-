/* Olivar: la campaña · Reloj de la finca: día y noche
   El reloj cuenta 1200 «segundos de finca» por jornada, pero corre RITMO veces más rápido que el tiempo
   real: una jornada dura unos 14 minutos de juego (unos 8 y medio de trabajo de día). En segundos de finca:
     amanecer  0–120 s   (06:00–08:00)
     día     120–840 s   (08:00–18:00)
     atardecer 840–960 s (18:00–20:00)
     noche   960–1200 s  (20:00–06:00, más corta para no frenar el juego)
   El reloj avanza con el tiempo de juego (se para en pausa, va ×10 en el modo pruebas)
   y también con el tiempo que pasas fuera. */
const JORNADA=1200,RITMO=1200/840;
const FASES=[['amanecer',0,120,6,8],['día',120,840,8,18],['atardecer',840,960,18,20],['noche',960,1200,20,30]];
function faseDe(c){return FASES.find(f=>c>=f[1]&&c<f[2])||FASES[0]}
function horaDe(c){const f=faseDe(c);return (f[3]+(f[4]-f[3])*(c-f[1])/(f[2]-f[1]))%24}
const fase=()=>faseDe(S.clock)[0];
const horaTxt=h=>`${String(Math.floor(h)).padStart(2,'0')}:${String(Math.floor((h%1)*60/10)*10).padStart(2,'0')}`;

/* fotogramas clave de luz por hora del día:
   [hora, color del sol, intensidad, cielo (hemisférica), suelo, intensidad hemisférica, niebla, cielo arriba, cielo abajo] */
const LUZ=[
  [0,   0x3b4a7a,.18,0x2a3552,0x15151c,.32,0x161c2c,'#070b18','#1a2236'],
  [5,   0x3b4a7a,.18,0x2a3552,0x15151c,.32,0x161c2c,'#070b18','#1a2236'],
  [6.3, 0xff9a5a,.55,0xf0b090,0x4a3a34,.5, 0xd9a07c,'#4d5a92','#f0a06a'],
  [8,   0xffdcae,.85,0xf3e8cf,0x6d6248,.62,0xdfe3d6,'#b9d3e6','#e8eadb'],
  [13,  0xffe6c4,.82,0xe4e8e6,0x6a5f46,.55,0xdfe5de,'#a9cbe6','#e6ebe1'],
  [16.5,0xffd39a,.95,0xf6e6c8,0x6d6248,.68,0xd9e4dc,'#f3d9a6','#d9e4dc'],
  [18.6,0xff7a3a,.85,0xffb08a,0x4a3638,.55,0xe08f66,'#5b5a9a','#f08a50'],
  [20,  0x4a5a8a,.25,0x3a4570,0x1e1a22,.38,0x262c44,'#121834','#3a3858'],
  [21.5,0x3b4a7a,.18,0x2a3552,0x15151c,.32,0x161c2c,'#070b18','#1a2236'],
  [24,  0x3b4a7a,.18,0x2a3552,0x15151c,.32,0x161c2c,'#070b18','#1a2236']];
const C1=new THREE.Color(),C2=new THREE.Color(),SUNOFF=new THREE.Vector3(-30,45,20);
const mezclaHex=(a,b,t)=>{const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);let o='#';for(const s of [16,8,0]){const u=(x>>s)&255,v=(y>>s)&255;o+=Math.round(u+(v-u)*t).toString(16).padStart(2,'0')}return o};
/* cuánta noche hay (0 de día, 1 en plena noche) */
function nocheDe(h){if(h>=20.5||h<5.5)return 1;if(h>=19&&h<20.5)return (h-19)/1.5;if(h>=5.5&&h<7)return 1-(h-5.5)/1.5;return 0}

/* ---------- cielo nocturno: estrellas y luna ---------- */
const ESTRELLAS=(()=>{const n=500,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*6.283,e=Math.random()*1.35+.08,r=520;p[i*3]=Math.cos(a)*Math.cos(e)*r;p[i*3+1]=Math.sin(e)*r;p[i*3+2]=Math.sin(a)*Math.cos(e)*r}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.PointsMaterial({color:0xfff6e0,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false});const s=new THREE.Points(g,m);s.frustumCulled=false;scene.add(s);return s})();
/* luna y sol: muy lejos, más allá de la sierra, para que las montañas los tapen al salir y ponerse */
const LUNA=(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(16,18,12),new THREE.MeshBasicMaterial({color:0xf3efdc,fog:false,transparent:true,opacity:0}));m.frustumCulled=false;scene.add(m);return m})();
const SOL=(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(20,18,12),new THREE.MeshBasicMaterial({color:0xfff1c8,fog:false,transparent:true,opacity:1}));m.frustumCulled=false;scene.add(m);return m})();
const DIRCIELO=new THREE.Vector3();

/* ---------- luces de la noche ---------- */
const VENTANAS=mat(0x2a2a2a);VENTANAS.emissive=new THREE.Color(0xffb35a);VENTANAS.emissiveIntensity=0;
const FAROL_MAT=new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:new THREE.Color(0xffb050),emissiveIntensity:0,flatShading:true});
/* farolas: dos en las esquinas delanteras de cada edificio, con el brazo mirando hacia el frente.
   [x, z, normal de la fachada (nx, nz), edificio] — las de la almazara aparecen al comprarla */
const FAROLA_POS=[
  [1.2,2.7, 0,-1,'cortijo'],[15.6,2.8, 0,-1,'cortijo'],      /* fachada del patio, a los lados del muro con el arco */
  [SHOP.x-2,SHOP.z+1.4, 0,1,'tienda'],[SHOP.x+2,SHOP.z+1.4, 0,1,'tienda'],  /* puesto de Paco, mirando a la plaza */
  [ALMP.x-3,ALMP.z-2.5, 0,-1,'almazara'],[ALMP.x+3.5,ALMP.z-2.3, 0,-1,'almazara'],/* puerta de la almazara */
  [GAR.x+4.1,GAR.z-3.7, 1,0,'cochera'],[GAR.x+4.1,GAR.z+3.7, 1,0,'cochera']];   /* boca de la cochera */
const FAROLAS=FAROLA_POS.map(([x,z,nx,nz,ed])=>{const y=H(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=Math.atan2(-nz,nx);
  g.add(mesh(new THREE.CylinderGeometry(.07,.1,3,6),0x2e2e2e,0,1.5,0),mesh(box(.12,.3,.12),0x2e2e2e,0,.15,0),mesh(box(.62,.07,.07),0x2e2e2e,.27,2.95,0),mesh(box(.05,.25,.05),0x2e2e2e,.55,2.84,0));
  const f=new THREE.Mesh(new THREE.CylinderGeometry(.17,.12,.36,6),FAROL_MAT);f.position.set(.55,2.6,0);g.add(f);
  const tapa=mesh(new THREE.ConeGeometry(.24,.16,6),0x2e2e2e,.55,2.84,0);g.add(tapa);
  const c=solid(x-.15,x+.15,z-.15,z+.15);
  if(ed==='almazara'){ALM.add(g);(ALM.userData.lamps=ALM.userData.lamps||[]).push(c);c.on=false}else scene.add(g);return g});
const luzPatio=new THREE.PointLight(0xffb060,0,20,1.5);luzPatio.position.set(7,Y0+3.8,6.5);scene.add(luzPatio);
const luzPlaza=new THREE.PointLight(0xffc27a,0,34,1.3);luzPlaza.position.set(-3,Y0+5,-3);scene.add(luzPlaza);
const luzBascula=new THREE.PointLight(0xffc070,0,30,1.3);luzBascula.position.set(-17,Y0+4.5,8);scene.add(luzBascula);
const farol=new THREE.PointLight(0xffc27a,0,13,1.4);farol.position.set(-.35,1.1,.2);P.g.add(farol);
/* farol de mano (mejora): cuelga del costado izquierdo del jugador */
const FAROL_MANO=new THREE.Group();FAROL_MANO.position.set(-.34,.82,.08);{const l=new THREE.Mesh(new THREE.CylinderGeometry(.09,.07,.2,6),FAROL_MAT);FAROL_MANO.add(l,mesh(new THREE.ConeGeometry(.12,.08,6),0x2e2e2e,0,.14,0,false),mesh(box(.02,.12,.02),0x2e2e2e,0,.22,0,false))}P.g.add(FAROL_MANO);
const faros=new THREE.PointLight(0xfff0d0,0,20,1.2);faros.position.set(0,1.4,4);TRAC.g.add(faros);

/* ---------- actualización de cada fotograma ---------- */
let ultimaFase=null;
function cicloTick(er){
  S.clock+=er*RITMO;
  while(S.clock>=JORNADA){S.clock-=JORNADA;S.dia++;log(`Amanece la jornada ${S.dia}.`);amanecer()}
  const h=horaDe(S.clock),n=nocheDe(h);
  /* luces y colores interpolados */
  let i=0;while(i<LUZ.length-2&&h>=LUZ[i+1][0])i++;const a=LUZ[i],b=LUZ[i+1],t=(h-a[0])/(b[0]-a[0]||1);
  const claro=OPT.brightNight?.5:0;
  sun.color.copy(C1.setHex(a[1]).lerp(C2.setHex(b[1]),t));sun.intensity=Math.max(a[2]+(b[2]-a[2])*t,claro*.6);
  hemi.color.copy(C1.setHex(a[3]).lerp(C2.setHex(b[3]),t));hemi.groundColor.copy(C1.setHex(a[4]).lerp(C2.setHex(b[4]),t));hemi.intensity=Math.max(a[5]+(b[5]-a[5])*t,claro*.8);
  scene.fog.color.copy(C1.setHex(a[6]).lerp(C2.setHex(b[6]),t));
  HORIZ.forEach(o=>o.m.color.copy(o.base).lerp(scene.fog.color,.5).multiplyScalar(.55+.45*(1-n)));
  /* sol de día, luna de noche */
  if(h>=6&&h<20){const k=(h-6)/14*Math.PI;SUNOFF.set(-Math.cos(k)*38,Math.sin(k)*42+6,18)}
  else{const k=((h-20+24)%24)/10*Math.PI;SUNOFF.set(-Math.cos(k)*34,Math.sin(k)*36+18,-16)}
  ESTRELLAS.material.opacity=n*.9;ESTRELLAS.position.set(P.x,0,P.z);
  DIRCIELO.copy(SUNOFF).normalize();const deDia=h>=6&&h<20;
  LUNA.visible=!deDia&&n>.02;LUNA.material.opacity=n;if(LUNA.visible)LUNA.position.set(P.x+DIRCIELO.x*640,DIRCIELO.y*640,P.z+DIRCIELO.z*640);
  SOL.visible=deDia;if(deDia){SOL.position.set(P.x+DIRCIELO.x*660,DIRCIELO.y*660,P.z+DIRCIELO.z*660);const bajo=Math.max(0,1-DIRCIELO.y*2.2);SOL.material.color.setHex(0xfff1c8).lerp(C2.setHex(0xff9a50),bajo);SOL.material.opacity=1-n*.8}
  /* cielo: degradado de la hora con el resplandor del sol o de la luna */
  view.style.background=`${resplandor(deDia?SOL:LUNA,!deDia)}linear-gradient(${mezclaHex(a[7],b[7],t)},${mezclaHex(a[8],b[8],t)} 62%)`;
  ambienteTick();
  /* ventanas, farolas y faroles */
  VENTANAS.emissiveIntensity=n*.95;FAROL_MAT.emissiveIntensity=n*1.4;
  luzPatio.intensity=n*1.3;luzPlaza.intensity=n*1.25;luzBascula.intensity=n*1.2;
  FAROL_MANO.visible=has('farol');farol.intensity=riding||!has('farol')?0:n*1.3;faros.intensity=riding?n*1.8:0;
  /* reloj del HUD */
  const f=faseDe(S.clock)[0];
  $('cH').textContent=horaTxt(h);$('cD').textContent=`Jornada ${S.dia} · ${f}`;
  if(f!==ultimaFase){$('clock').dataset.f=f;if(ultimaFase&&f==='atardecer')flash('Cae la tarde: en dos minutos anochece');ultimaFase=f}
  $('cSun').setAttribute('transform',`rotate(${-(h-12)/24*360})`);
}
/* ---------- descanso nocturno de la cuadrilla y las máquinas ----------
   Desde las 19:30 vuelven: los jornaleros entran por la puerta de la casa y las máquinas se aparcan
   en la cochera (las cosechadoras, delante). Al amanecer salen de nuevo, poco a poco. */
const descanso=()=>S.clock>=930&&!has('focos');
const GAR_SPOTS=[[-1.8,-1.9],[-1.8,1.9],[.6,-1.9],[.6,1.9],[2.6,-1.9],[2.6,1.9]].map(([a,b])=>[GAR.x+a,GAR.z+b]);
const HARV_SPOTS=[-2,1.6,5.2,8.8].map(a=>[GAR.x+a,GAR.z-6.6]);
function aCasa(a,dest,vel,dt){
  if(!a.homeGoal||a.homeGoal[0]!==dest[0]||a.homeGoal[1]!==dest[1]){a.homeGoal=dest;a.goal=dest;a.need=true;a.path=null;a.fail=false}
  if(a.fail){a.fail=false;a.need=true}
  planPath(a);if(!a.path)return false;
  const fin=follow(a,vel,dt);return fin&&Math.hypot(a.x-dest[0],a.z-dest[1])<1.3}
/* avanza el reloj (en segundos de finca) */
function avanzarReloj(seg){const d=Math.floor((S.clock+seg)/JORNADA);S.clock=(S.clock+seg)%JORNADA;S.dia+=d;if(d>0)amanecer()}
/* cada amanecer: los tordos limpian el suelo y los olivos vuelven a estar cargados */
function amanecer(){limpiarSuelo();rellenarOlivos()}
