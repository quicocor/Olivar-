/* Olivar: la campaña · Teclado, ratón, puntero capturado y controles táctiles */
/* ================= CONTROLES ================= */
const keys=new Set();let joyX=0,joyY=0;
const coarse=matchMedia('(pointer: coarse)').matches;
if(coarse){$('touch').classList.add('on');$('keys').innerHTML='<li>Joystick para moverte · arrastra la escena para mirar</li><li>Botón Usar para la herramienta (mantenlo con las eléctricas)</li><li>Barra de abajo para cambiar de herramienta · botón de pausa junto al mapa</li>'}
addEventListener('keydown',e=>{
  const btn=e.target.closest&&e.target.closest('button');
  if(btn&&(e.code==='Space'||e.code==='Enter'))return;
  if(shopOpen){if(e.code==='Escape'||e.code==='KeyE'){e.preventDefault();closeShop()}return}
  if(millOpen){if(e.code==='Escape'||e.code==='KeyE'){e.preventDefault();closeMill()}return}
  if(paused){if((e.code==='Escape'||e.code==='KeyP')&&performance.now()-pausedAt>300){e.preventDefault();closePause()}return}
  if(uiTapada())return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();openPause();return}
  keys.add(e.code);
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.code==='F8'){e.preventDefault();TS=TS===1?10:1;$('dbg').hidden=TS===1;flash(TS>1?'Modo pruebas: el tiempo de la finca va ×10 (F9 duplica el dinero)':'Modo pruebas desactivado')}
  if(e.code==='F9'&&TS>1){e.preventDefault();S.eur+=Math.max(1000,S.eur);update()}
  if(e.code==='Space')jump();if(e.code==='KeyE'||e.code==='KeyF'){if(nearShop())openShop();else if(nearMill())openMill();else if(nearBed()&&puedeDormir())dormir(true);else if(cercaAbuelo()){if(!e.repeat)hablarAbuelo()}else if(!e.repeat)tapQ=true}
  {const m=/^Digit([1-5])$/.exec(e.code);if(m){const own=TOOLS.filter(t=>hasTool(t.id));if(own[m[1]-1])setTool(own[m[1]-1].id)}}
  if(e.code==='Equal'||e.code==='NumpadAdd')P.dist=Math.max(5,P.dist*.9);if(e.code==='Minus'||e.code==='NumpadSubtract')P.dist=Math.min(18,P.dist*1.1);if(e.code==='KeyV')toggleCam();if(e.code==='KeyT')toggleTractor();if(e.code==='KeyM'){audioInit();setSound(!AU.on)}
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
let drag=null,moved=0;
cv.addEventListener('pointerdown',e=>{cv.focus();audioInit();if(document.pointerLockElement===cv){holding=true;tapQ=true}drag={id:e.pointerId,x:e.clientX,y:e.clientY};moved=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{
  if(document.pointerLockElement===cv){look(e.movementX,e.movementY);return}
  if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);look(dx*1.4,dy*1.4)});
cv.addEventListener('pointerup',e=>{
  holding=false;
  if(drag&&drag.id===e.pointerId&&moved<7){if(document.pointerLockElement!==cv)tapQ=true;if(!coarse&&document.pointerLockElement!==cv){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(_){}}}
  drag=null});
cv.addEventListener('pointercancel',()=>{drag=null;holding=false});
cv.addEventListener('wheel',e=>{e.preventDefault();if(e.shiftKey||e.ctrlKey||riding){if(!P.fp)P.dist=Math.min(18,Math.max(5,P.dist*(1+(e.deltaY||e.deltaX)*.001)));return}
  const now=performance.now();if(now-wheelT<160)return;wheelT=now;cycleTool(e.deltaY>0?1:-1)},{passive:false});
function look(dx,dy){P.yaw-=dx*.0032*OPT.sens;P.pitch=Math.min(P.fp?1.2:1.15,Math.max(P.fp?-1.2:-.15,P.pitch+dy*.0028*OPT.sens*(OPT.inv?-1:1)))}
function toggleCam(){P.fp=!P.fp;if(!P.fp)P.pitch=Math.max(P.pitch,.1)}
function jump(){if(riding)return;if(P.ground){P.vy=8.5;P.ground=false}}
const freeAt=(x,z,r)=>Math.abs(x)<MAPA-1&&Math.abs(z)<MAPA-1&&zoneOn(zoneAt(x,z))&&!blocked(x,z,r)&&!treeBlock(x,z,r-.35);
/* vehículos: tractor (almacén móvil) y bicicleta. Montado en el tractor, S.carry es el remolque y el capazo
   se guarda en S.cz; al subir, lo que llevas en el capazo pasa al remolque si cabe. */
function bajarse(){
  if(!riding&&!enBici)return;
  const h=P.g.rotation.y,rx=-Math.cos(h),rz=Math.sin(h),d=riding?2:1.2;
  const spot=[[rx*d,rz*d],[-rx*d,-rz*d],[-Math.sin(h)*3.5,-Math.cos(h)*3.5],[0,0]].map(([a,b])=>[P.x+a,P.z+b]).find(([x,z])=>freeAt(x,z,.4));
  if(riding){S.trx=P.x;S.trz=P.z;S.trh=h;riding=false;S.rem={kg:S.carry,v:S.carryV,y:S.carryY};const c=S.cz||{kg:0,v:0,y:0};S.carry=c.kg;S.carryV=c.v;S.carryY=c.y;S.cz=null;flash('Te bajas del tractor: lo que recojas, échalo al remolque al pasar')}
  else{S.bix=P.x;S.biz=P.z;S.bih=h;enBici=false;flash('Dejas la bici aquí aparcada')}
  if(spot){P.x=spot[0];P.z=spot[1]}update()}
function toggleTractor(){
  if(shopOpen||millOpen)return;
  if(riding||enBici){bajarse();return}
  const dT=has('tractor')?Math.hypot(P.x-S.trx,P.z-S.trz):1e9,dB=has('bici')?Math.hypot(P.x-S.bix,P.z-S.biz):1e9;
  if(dB<3&&dB<dT){enBici=true;P.x=S.bix;P.z=S.biz;P.g.rotation.y=P.face=S.bih;flash('En bici: vuela por los caminos (T para bajar)');update();return}
  if(dT<=4.5){riding=true;const r=S.rem,c0={kg:S.carry,v:S.carryV,y:S.carryY},room=remCap(lvl('remolqueT'))-r.kg,k=Math.min(c0.kg,Math.max(0,room)),f=c0.kg>0?k/c0.kg:0;
    S.cz={kg:c0.kg-k,v:c0.v*(1-f),y:c0.y*(1-f)};S.carry=r.kg+k;S.carryV=r.v+c0.v*f;S.carryY=r.y+c0.y*f;
    P.x=S.trx;P.z=S.trz;P.g.rotation.y=P.face=S.trh;flash(k>0?`Vacías ${fmt(k)} kg del capazo en el remolque. T para bajar`:'Al volante: T para bajar');update();return}
  if(has('tractor')||has('bici'))flash(has('tractor')?'Tu tractor está aparcado en otro sitio: búscalo en el minimapa (cuadro rojo)':'Tu bici está aparcada en otro sitio: búscala en el minimapa (punto azul)')}
$('tTr').addEventListener('click',toggleTractor);
{const joy=$('joy'),kn=$('knob');let jid=null;
 const setK=(x,y)=>{kn.style.transform=`translate(${x}px,${y}px)`};
 joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);mv(e)});
 const mv=e=>{if(e.pointerId!==jid)return;const r=joy.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const d=Math.hypot(x,y),m=50;if(d>m){x*=m/d;y*=m/d}joyX=x/m;joyY=y/m;setK(x,y)};
 joy.addEventListener('pointermove',mv);
 const end=e=>{if(e.pointerId!==jid)return;jid=null;joyX=joyY=0;setK(0,0)};joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
 {const th=$('tHit');th.addEventListener('pointerdown',e=>{e.preventDefault();holding=true;tapQ=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>th.addEventListener(ev,()=>holding=false))}$('tJump').addEventListener('click',jump);$('tCam').addEventListener('click',toggleCam)}
$('go').addEventListener('click',()=>{audioInit();$('help').hidden=true;if(introActiva){$('mAyuda').focus();return}cv.focus();lockMouse()});
setSound(AU.on);sun.castShadow=OPT.shadow;
$('oSnd').addEventListener('change',e=>{audioInit();setSound(e.target.checked)});
$('oVol').value=Math.round(OPT.vol*100);$('oVol').addEventListener('input',e=>{OPT.vol=e.target.value/100;if(AU.out&&AU.on)AU.out.gain.value=OPT.vol;saveOpt()});
$('oSens').value=Math.round(OPT.sens*100);$('oSens').addEventListener('input',e=>{OPT.sens=e.target.value/100;saveOpt()});
$('oInv').checked=OPT.inv;$('oInv').addEventListener('change',e=>{OPT.inv=e.target.checked;saveOpt()});
$('oAmb').checked=OPT.ambiente;$('oAmb').addEventListener('change',e=>{OPT.ambiente=e.target.checked;HIERBA.visible=OPT.ambiente;saveOpt()});HIERBA.visible=OPT.ambiente;
$('oNight').checked=OPT.brightNight;$('oNight').addEventListener('change',e=>{OPT.brightNight=e.target.checked;saveOpt()});
$('oShadow').checked=OPT.shadow;$('oShadow').addEventListener('change',e=>{OPT.shadow=e.target.checked;sun.castShadow=OPT.shadow;saveOpt()});
