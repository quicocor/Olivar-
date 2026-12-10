/* Olivar: la campaña · Dormir
   - A partir de las 20:00 puedes irte a dormir en la puerta de la casa del cortijo (E).
   - Si te acuestas antes de medianoche amaneces «Descansado»: +15 % de rapidez hasta mediodía.
   - Entre medianoche y las 2:00 duermes, pero sin premio.
   - A las 2:00, si sigues en pie, caes rendido donde estés: te llevan a casa, el capazo se pierde
     y amaneces «Cansado»: −20 % de rapidez hasta mediodía.
   Mientras duermes la almazara sigue moliendo y las mantas se siguen llenando. */
const C_23=1032,C_MEDIANOCHE=1056,C_0100=1080,C_0130=1092,C_DOS=1104,C_MEDIODIA=408;
let sleeping=false;
const puedeDormir=()=>S.clock>=960;
const nearBed=()=>Math.hypot(P.x-DOOR.x,P.z-DOOR.z)<2.4;
const buffOn=()=>S.buff&&S.buff.dia===S.dia&&S.clock<C_MEDIODIA;
const buffMul=()=>buffOn()?(S.buff.t==='descansado'?1.15:.8):1;

/* avanza el mundo sin jugar: reloj, almazara, pedidos y mantas */
function pasarTiempo(seg){
  const real=seg/RITMO;
  llenarMantas(real);
  avanzarReloj(seg);
  almazaraTick(real,0);
}
function dormir(enCama){
  if(sleeping)return;
  if(shopOpen)closeShop();if(millOpen)closeMill();
  sleeping=true;keys.clear();holding=false;tapQ=false;joyX=joyY=0;
  if(document.pointerLockElement){lockSup=true;document.exitPointerLock()}
  const temprano=S.clock<C_MEDIANOCHE,diaAntes=S.dia;
  pasarTiempo(JORNADA-S.clock);if(S.dia===diaAntes){S.dia++;S.clock=0}if(enCama)S.q.suenos=(S.q.suenos||0)+1;
  let titulo,texto;
  if(enCama){
    titulo='Buenas noches';
    if(temprano){S.buff={t:'descansado',dia:S.dia};texto='Te acostaste a buena hora. Amaneces descansado: más rápido hasta mediodía.'}
    else{S.buff=null;texto='Te acostaste tarde. Amaneces sin más.'}
    log(`Duermes en el cortijo. Amanece la jornada ${S.dia}.`);
  }else{
    if(riding||enBici)bajarse();
    const perdido=S.carry;S.carry=S.carryV=S.carryY=0;
    P.x=DOOR.x;P.z=DOOR.z-1.2;P.y=H(P.x,P.z);P.vy=0;
    S.buff={t:'cansado',dia:S.dia};
    titulo='Caes rendido';
    texto=(perdido>0?`El capataz te encontró dormido en el olivar y te llevó a casa. Los tordos se comieron los ${fmt(perdido)} kg de tu capazo.`:'El capataz te encontró dormido en el olivar y te llevó a casa.')+' Amaneces cansado: más lento hasta mediodía.';
    log(`Caes rendido en el campo${perdido>0?` y pierdes ${fmt(perdido)} kg`:''}. Amanece la jornada ${S.dia}.`);
  }
  const ov=$('duerme');$('dT').textContent=titulo;$('dX').textContent=texto;$('dJ').textContent=`Jornada ${S.dia} · 06:00`;
  ov.hidden=false;ov.classList.remove('out');save();
  setTimeout(()=>{ov.classList.add('out');sleeping=false;update();setTimeout(()=>{ov.hidden=true;ov.classList.remove('out')},700);if(!coarse)lockMouse()},3200);
}
/* avisos de la noche, viñeta de sueño y caída rendido; se llama en cada fotograma */
let suenoPrev=null;
function suenoTick(){
  const c=S.clock,p=suenoPrev;suenoPrev=c;
  const pasa=th=>p!==null&&p<th&&c>=th;
  if(pasa(C_23))flash('Se hace tarde: vete a dormir a la casa del cortijo (E en la puerta)');
  if(pasa(C_MEDIANOCHE))flash('Medianoche: ya no descansarás igual. A las 2:00 caerás rendido');
  if(pasa(C_0130))flash('¡Te caes de sueño! Corre a la cama');
  const v=c>=C_0100&&c<C_DOS?(c-C_0100)/(C_DOS-C_0100):0;$('sueno').style.opacity=(v*.85).toFixed(3);
  if(c>=C_DOS&&c<JORNADA-1&&!sleeping&&!paused)dormir(false);
  const b=$('buff');const on=buffOn();if(b.hidden===on)b.hidden=!on;
  if(on){const d=S.buff.t==='descansado';b.dataset.t=S.buff.t;$('buffT').textContent=d?'Descansado':'Cansado';$('buffD').textContent=d?'+15 % de rapidez hasta mediodía':'−20 % de rapidez hasta mediodía'}
}
