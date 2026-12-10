/* Olivar: la campaña · El abuelo
   Sentado en su banco del patio, con la garrota apoyada. Te sigue con la mirada y te habla con bocadillos.
   En la campaña 1 te da los encargos y se los cuentas a él (encargos.js); al acabar, la cena y «A la marcha».
   Con E a su lado hablas con él (o pasas a la siguiente frase); si tiene algo que darte, te habla solo. */
const ABU=(()=>{
  const p=person(0xece6d6,2,true);p.hand.clear();
  const x=BANCO.x-.25,z=BANCO.z+.08;
  /* sentado: muslos en horizontal, rodillas a 90°, el cuerpo un poco echado hacia delante */
  p.g.position.set(x,BANCO.y-p.L.position.y+.085,z);p.g.rotation.y=Math.PI;
  [p.L,p.R].forEach((l,i)=>{l.rotation.x=-1.5;l.rotation.y=i?-.12:.12;l.rod.rotation.x=1.42;l.tob.rotation.x=.08});
  p.tr.userData.rx0+=.12;p.tr.rotation.x=p.tr.userData.rx0;
  /* garrota apoyada en el banco */
  const gar=new THREE.Group();gar.add(mesh(new THREE.CylinderGeometry(.016,.02,.86,6),0x6b4a2c,0,.43,0));
  gar.add(mesh(new THREE.TorusGeometry(.06,.016,5,10,Math.PI),0x6b4a2c,.06,.86,0));
  gar.position.set(BANCO.x-.98,Y0+.02,BANCO.z-.12);gar.rotation.z=-.22;gar.rotation.y=.4;scene.add(gar);
  const el=document.createElement('div');el.className='boca';el.hidden=true;el.innerHTML='<b>El abuelo</b><span></span>';$('view').appendChild(el);
  const av=document.createElement('div');av.className='abuaviso';av.hidden=true;av.innerHTML='<i></i>';av.setAttribute('aria-hidden','true');$('view').appendChild(av);
  return {p,x,z,el,av,txt:el.querySelector('span'),t:0,cd:0,habla:0,cola:[],llamadaT:0,saludado:false,ronda:0,mira:0}})();
const CHARLA=[
  ()=>`Llevas ${fmt(S.totKg)} kilos esta campaña. Tu abuela estaría orgullosa.`,
  ()=>'Yo me quedo aquí, al sol, mirando cómo trabajas. Que también es un trabajo, ¿eh?',
  ()=>S.dia>1?`Día ${S.dia} de campaña. A mi edad los días se cuentan de otra manera.`:'El primer día siempre es el más largo.',
  ()=>'¿Has visto el peral? Este año ha dado más que nunca. Ese no falla.',
  ()=>'Cuida las mantas, que no las regalan.',
  ()=>'Si un día no sabes qué hacer, mira los olivos. Ellos te lo dicen.'];
/* frases: texto entre paréntesis al principio = acotación (en cursiva) */
const fraseHTML=t=>{const m=t.match(/^\(([^)]*)\)\s*(.*)$/s),e=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));return m?`<i>${e(m[1])}</i> ${e(m[2])}`:e(t)};
function mostrarFrase(t,seg){ABU.txt.innerHTML=fraseHTML(t);ABU.el.hidden=false;ABU.el.classList.remove('va');void ABU.el.offsetWidth;ABU.el.classList.add('va');
  ABU.t=seg||Math.min(10,3.2+t.length*.05);ABU.habla=Math.min(ABU.t,4+t.length*.03)}
function decirAbuelo(lineas,seg){ABU.cola=[].concat(lineas).filter(Boolean);ABU.seg=seg;ABU.cd=22;if(ABU.cola.length)mostrarFrase(ABU.cola.shift(),seg)}
const hablando=()=>ABU.t>0||ABU.cola.length>0;
const distAbuelo=()=>Math.hypot(P.x-ABU.x,P.z-ABU.z);
const cercaAbuelo=()=>distAbuelo()<3.4&&!riding&&!enBici;
/* lo que te dice al hablarle: cobra el encargo cumplido, te da el siguiente o te aconseja */
function conversacion(){
  const L=[],h=horaDe(S.clock),q=QUESTS[S.qi];
  if(!ABU.saludado){ABU.saludado=true;L.push(S.qi===0&&S.qe==='dar'?'¡Ya estás aquí! Este año la finca es tuya, hijo, que yo ya no puedo con la vara. Pero mirar, miro.':h<12?'¡Buenos días, hijo!':'¿Qué tal va la cosa?')}
  if(delAbuelo(q)){
    let cobrado=false;
    if(S.qe==='hecho'){L.push(...[].concat(q.fin||[]));pagarEncargo(q);avanzarEncargo();cobrado=true}
    else if(S.qe==='activo'&&q.tipo==='entrega'&&q.p()[0]>=q.kg&&!riding){
      const pago=S.carryV*price()*1.5;S.eur+=pago;S.earned+=pago;S.totKg+=0;S.carry=0;S.carryV=0;S.carryY=0;
      log(`Le llevas al abuelo un capazo de la buena: te lo paga a ${eur(price()*1.5)}/kg (+${eur(pago)}).`);
      L.push(...[].concat(q.fin));pagarEncargo(q);avanzarEncargo();cobrado=true;update()}
    else if(S.qe==='activo'&&q.tipo==='cena'&&q.p()[0]>=1){empezarCena();return null}
    const n=QUESTS[S.qi];
    if(delAbuelo(n)&&S.qe==='dar'){
      if(n.j<=S.dia){L.push(n.dar);S.qe='activo';checkQuest()}
      else L.push(cobrado?'Por hoy ya has hecho bastante. Trabaja lo que quieras y mañana te enseño más.':'Por hoy ya está, hijo. Mañana te enseño más.')}
    else if(!cobrado&&S.qe==='activo'){
      if(L.length===0&&h>=20&&n.tipo!=='cena')L.push('Ya es tarde. A la cama, que mañana los olivos amanecen cargados.');
      else if(L.length===0&&S.carry>=cap()*.9&&!riding&&n.tipo!=='entrega')L.push(basculaAbierta()?'Ese capazo ya pesa. A la báscula, antes de que cierren.':'La báscula está cerrada. Mañana a las seis abren.');
      else{ABU.ronda++;L.push(ABU.ronda%3===2?`«${pick1(REFRANES)}»`:n.tip)}}}
  else if(L.length<2){ABU.ronda++;L.push(h>=20?'Ya es tarde. A la cama, que mañana los olivos amanecen cargados.':ABU.ronda%2?`«${pick1(REFRANES)}»`:pick1(CHARLA)())}
  return L}
function hablarAbuelo(){
  if(escenaActiva){pasarFrase();return}
  if(hablando()){pasarFrase();return}
  const L=conversacion();if(L&&L.length)decirAbuelo(L)}
function pasarFrase(){if(ABU.cola.length)mostrarFrase(ABU.cola.shift(),ABU.seg);else{ABU.t=0;ABU.el.hidden=true;if(escenaActiva&&ESC.fase===1)acabarCena()}}

/* ---- la cena: última escena de la campaña 1 ---- */
const ESC={fase:0,t:0};
const CENA=['(se ríe) Tres días, y ya vareas mejor que yo a tu edad.',
  'Estos olivos los he cuidado toda la vida. Unos los plantó mi padre, ese peral lo planté yo, y alguno lo plantarás tú.',
  'Cuídalos como se cuida lo que uno quiere, que ellos lo notan.',
  '(te da la vara y la llave de la cancela) Toma. Ahora son tuyos.',
  'Y quita esa cara, que yo voy a estar aquí al lado, mirando.',
  'A la marcha.'];
function empezarCena(){
  escenaActiva=true;ESC.fase=1;ESC.t=0;$('view').classList.add('cine','escena');keys.clear();holding=false;tapQ=false;
  /* te quedas de pie a su lado, frente al banco */
  P.x=BANCO.x+.55;P.z=BANCO.z-.75;P.face=P.yaw=Math.atan2(ABU.x-P.x,ABU.z-P.z);P.g.rotation.y=P.face;
  decirAbuelo(CENA,6.5);ABU.t=7.5}
function acabarCena(){
  ESC.fase=2;ESC.t=0;ABU.el.hidden=true;
  if(document.pointerLockElement){lockSup=true;document.exitPointerLock()}
  const q=QUESTS[S.qi];
  $('fcDatos').textContent=`${S.dia} jornadas · ${fmt(S.totKg)} kg de aceituna · ${eur(S.earned)} ganados`;
  $('finCamp').hidden=false;requestAnimationFrame(()=>$('finCamp').classList.add('on'));setTimeout(()=>$('fcSeguir').focus(),2600)}
function seguirTrasCampana(){
  const q=QUESTS[S.qi];if(delAbuelo(q)&&q.tipo==='cena'){pagarEncargo(q);avanzarEncargo()}
  S.camp=2;escenaActiva=false;ESC.fase=0;$('view').classList.remove('cine','escena');
  log('Fin de la primera campaña. El abuelo te ha dado su vara y la llave de la cancela.');
  const f=$('finCamp');f.classList.remove('on');setTimeout(()=>f.hidden=true,900);
  INTRO.pI.copy(camera.position);INTRO.qI.copy(camera.quaternion);INTRO.mezcla=1;save();cv.focus();lockMouse()}
$('fcSeguir').addEventListener('click',seguirTrasCampana);
addEventListener('keydown',e=>{if(escenaActiva&&ESC.fase===1&&!e.repeat&&['KeyE','Space','Enter'].includes(e.code)){e.preventDefault();pasarFrase()}});
$('view').addEventListener('mousedown',()=>{if(escenaActiva&&ESC.fase===1)pasarFrase()});

function abueloTick(dt){
  const p=ABU.p,d=distAbuelo(),cine=introActiva,t=performance.now()/1000;
  if(!cine&&!escenaActiva&&!sleeping){
    const algo=abueloTieneAlgo();
    if(ABU.cd>0)ABU.cd-=dt;if(ABU.llamadaT>0)ABU.llamadaT-=dt;
    if(algo&&!hablando()&&d<4.5)hablarAbuelo();
    else if(algo&&!hablando()&&d>7&&d<45&&ABU.llamadaT<=0){ABU.llamadaT=50;
      decirAbuelo(S.qi===0&&!ABU.saludado?'¡Hijo! Ven, acércate al banco.':S.qe==='hecho'?'¡Ven, cuéntame qué tal!':'¡Ven, que tengo algo para ti!',4.5)}
    else if(!algo&&d<6.5&&ABU.cd<=0&&!hablando()){const L=conversacion();if(L&&L.length)decirAbuelo(L)}
    /* aviso sobre la cabeza: tiene algo para ti */
    const ver=algo&&!hablando()&&d<120;ABU.av.hidden=!ver;
    if(ver){const [sx,sy,ok]=toScreen(ABU.x,BANCO.y+1.75+Math.sin(t*3)*.06,ABU.z);ABU.av.style.visibility=ok?'':'hidden';ABU.av.style.left=sx+'px';ABU.av.style.top=sy+'px'}}
  else ABU.av.hidden=true;
  if(ABU.t>0&&ESC.fase!==2){ABU.t-=dt;if(ABU.t<=0)pasarFrase()}
  if(ABU.habla>0)ABU.habla-=dt;
  /* respira, te sigue con la mirada y cabecea al hablar */
  p.tr.position.y=p.tr.userData.y0+Math.sin(t*1.3)*.004;
  let obj=0;if(d<14&&!cine){const a=Math.atan2(P.x-ABU.x,P.z-ABU.z)-p.g.rotation.y;obj=Math.max(-1,Math.min(1,Math.atan2(Math.sin(a),Math.cos(a))))}
  ABU.mira+=(obj-ABU.mira)*Math.min(1,dt*3);p.cab.rotation.y=ABU.mira*.8;p.tr.rotation.y=ABU.mira*.15;
  const hb=ABU.habla>0?1:0;p.cab.rotation.x=hb*Math.sin(t*7)*.05-.04;
  /* manos sobre los muslos; la derecha se levanta un poco cuando habla */
  p.arm.rotation.x=-.55-hb*(.25+Math.sin(t*3.1)*.12);p.arm.rotation.z=-.08;p.codo.rotation.x=-.95-hb*.35;
  p.armL.userData.swing=-.55;p.armL.userData.codoExtra=.55;
  /* cámara de la cena: de frente al banco, a la altura de los ojos, con los dos en el plano */
  if(escenaActiva){ESC.t+=dt;const k=Math.min(1,ESC.t/3),e=k*k*(3-2*k),mx=(ABU.x+P.x)/2,mz=(ABU.z+P.z)/2;
    const cx=mx-.15+.25*e,cz=mz-1.95+.25*e,cy=BANCO.y+1.05;
    camera.fov=45;camera.position.set(cx,cy,cz);camera.lookAt(mx,BANCO.y+.75,mz+.2);camera.updateProjectionMatrix()}
  /* el bocadillo sobre la cabeza */
  if(!ABU.el.hidden){const [sx,sy,ok]=toScreen(ABU.x,BANCO.y+1.35,ABU.z);
    if(!ok||d>30||cine)ABU.el.style.visibility='hidden';else{ABU.el.style.visibility='';ABU.el.style.left=sx+'px';ABU.el.style.top=sy+'px'}}
}
