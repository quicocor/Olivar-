/* Olivar: la campaña · Menú principal y entrada
   Al cargar sale el menú sobre el cortijo al amanecer, con la cámara deslizándose despacio.
   «Nueva campaña» pasa a las dos frases de la entrada y de ahí al juego; «Continuar» va directo.
   Mientras el menú o la entrada están a la vista, el tiempo de la finca no corre (main.js). */
const hayPartida=()=>S.play>20;
const INTRO={nueva:!hayPartida(),estado:null,t:0,mezcla:0,pI:new THREE.Vector3(),qI:new THREE.Quaternion()};
const CORT_MIRA={x:7,z:11.5};  /* fachada de la casa principal */
const MARCA_NUEVA='olivar-nueva';
function verIntro(estado){
  introActiva=true;INTRO.estado=estado;INTRO.t=0;INTRO.mezcla=0;
  const el=$('intro');el.hidden=false;el.classList.remove('fuera');el.classList.toggle('m',estado==='menu');el.classList.toggle('t',estado==='texto');
  $('menu').hidden=estado!=='menu';$('iTx').hidden=estado!=='texto';$('view').classList.add('cine')}
function mostrarMenu(){
  verIntro('menu');$('mConf').hidden=true;
  const hay=hayPartida();$('mCont').hidden=!hay;
  $('mNuevaT').textContent=hay?'Nueva campaña':'Empezar la campaña';$('mNueva').classList.toggle('p',!hay);
  if(hay)$('mContD').textContent=`Día ${S.dia} · ${eur(S.eur)}`;
  setTimeout(()=>(hay?$('mCont'):$('mNueva')).focus({preventScroll:true}),50)}
function mostrarTexto(){
  INTRO.nueva=true;verIntro('texto');
  if(coarse){$('iGo').textContent='Toca para empezar';$('iKeys').hidden=true}
  /* el jugador llega por el camino mirando a la casa: al empezar, la cámara cae detrás de él */
  P.yaw=Math.atan2(DOOR.x-P.x,DOOR.z-P.z);P.face=P.yaw;P.g.rotation.y=P.yaw}
function acabarIntro(){
  if(!introActiva)return;introActiva=false;INTRO.estado=null;INTRO.mezcla=1;
  const el=$('intro');el.classList.add('fuera');$('view').classList.remove('cine');setTimeout(()=>{if(!introActiva)el.hidden=true},750);
  audioInit();cv.focus();lockMouse()}
$('intro').addEventListener('click',e=>{if(INTRO.estado==='texto'&&!e.target.closest('#menu'))acabarIntro()});
addEventListener('keydown',e=>{if(INTRO.estado==='texto'&&!e.repeat&&!['Shift','Control','Alt','Meta','Tab'].includes(e.key)){e.preventDefault();acabarIntro()}});
$('mCont').addEventListener('click',()=>{audioInit();acabarIntro()});
$('mNueva').addEventListener('click',()=>{audioInit();
  if(!hayPartida()){mostrarTexto();return}
  $('mConfT').textContent=`Se perderá la campaña en curso (día ${S.dia}, ${eur(S.eur)}).`;$('mConf').hidden=false;$('mNo').focus()});
$('mNo').addEventListener('click',()=>{$('mConf').hidden=true;$('mNueva').focus()});
$('mSi').addEventListener('click',()=>{
  S=fresh();try{localStorage.setItem(KEY,JSON.stringify(S));sessionStorage.setItem(MARCA_NUEVA,'1')}catch(e){}
  guardadoBloqueado=true;location.reload()});
$('mAjus').addEventListener('click',()=>{audioInit();openPause(true)});
$('mAyuda').addEventListener('click',()=>{$('help').hidden=false;$('go').focus()});
const _qJ=new THREE.Quaternion(),_pJ=new THREE.Vector3();
/* se llama desde main.js después de colocar la cámara del juego */
function camaraIntro(dt){
  if(introActiva){
    INTRO.t+=dt;const u=reduce?0:(INTRO.t/40)%2,v=u>1?2-u:u,e=v*v*(3-2*v);  /* va y vuelve, muy despacio */
    const a=-.55+.3*e,R=23-4*e,cx=CORT_MIRA.x+Math.sin(a)*R,cz=CORT_MIRA.z-Math.cos(a)*R;
    const cy=Math.max(H(cx,cz)+4.6-1.2*e,H(cx,cz)+1.5);
    camera.fov=50;camera.position.set(cx,cy,cz);camera.lookAt(CORT_MIRA.x,H(CORT_MIRA.x,CORT_MIRA.z)+3.2,CORT_MIRA.z);
    INTRO.pI.copy(camera.position);INTRO.qI.copy(camera.quaternion);return}
  if(INTRO.mezcla>0){
    /* del plano del cortijo a la cámara de juego, sin corte */
    INTRO.mezcla=Math.max(0,INTRO.mezcla-dt/1.8);const u=1-INTRO.mezcla,t=u*u*(3-2*u);
    _pJ.copy(camera.position);_qJ.copy(camera.quaternion);
    camera.position.copy(INTRO.pI).lerp(_pJ,t);camera.quaternion.copy(INTRO.qI).slerp(_qJ,t);camera.fov=50+(camera.fov-50)*t}
}
{let nueva=false;try{nueva=sessionStorage.getItem(MARCA_NUEVA)==='1';sessionStorage.removeItem(MARCA_NUEVA)}catch(e){}
  if(nueva)mostrarTexto();else mostrarMenu()}
