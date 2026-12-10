/* Olivar: la campaña · Encargos
   Los del abuelo (campaña 1) van por estados: 'dar' (aún no te lo ha pedido), 'activo' y 'hecho' (cumplido,
   falta contárselo). Se piden y se cobran hablando con él (abuelo.js). Los del capataz se cumplen solos. */
const WHO={abuelo:'Encargo del abuelo',capataz:'Encargo del capataz'};
const N_ABUELO=QUESTS.filter(q=>q.w==='abuelo').length;
const delAbuelo=q=>!!q&&q.w==='abuelo';
let questFlash=0;
/* ¿tiene el abuelo algo que decirte ahora mismo? (para el aviso sobre su cabeza y para llamarte) */
function abueloTieneAlgo(){
  const q=QUESTS[S.qi];if(!delAbuelo(q))return false;
  if(S.qe==='hecho')return true;
  if(S.qe==='dar')return q.j<=S.dia;
  if(q.tipo==='entrega'||q.tipo==='cena')return q.p()[0]>=q.p()[1];
  return false}
function pagarEncargo(q){S.eur+=q.r;S.earned+=q.r;log(`Encargo cumplido: ${q.t.toLowerCase()} (+${eur(q.r)}).`);SFX.quest();
  pop(ABU.x,BANCO.y+1.6,ABU.z,`+${eur(q.r)}`);
  const el=$('quest');el.classList.remove('done');void el.offsetWidth;el.classList.add('done')}
function avanzarEncargo(){S.qi++;S.qe=delAbuelo(QUESTS[S.qi])?'dar':'activo'}
function checkQuest(){
  const q=QUESTS[S.qi],el=$('quest');
  if(!q){el.classList.remove('done');$('qWho').textContent='Campaña completada';$('qTxt').textContent='Has cumplido todos los encargos. ¡Enhorabuena!';$('qBar').style.width='100%';$('qP').textContent='';return}
  if(questFlash>0)return;
  if(delAbuelo(q)){
    $('qWho').textContent=`${WHO.abuelo} · ${S.qi+1} de ${N_ABUELO}`;
    if(S.qe==='dar'){el.classList.remove('done');const hoy=q.j<=S.dia;
      $('qTxt').textContent=hoy?'Ve a ver al abuelo a su banco del patio':'Por hoy, el abuelo no tiene más encargos';
      $('qBar').style.width='0%';$('qP').textContent=hoy?'Te espera junto a la puerta de la casa':'Trabaja la finca y duerme: mañana te enseña más';return}
    if(S.qe==='hecho'){el.classList.add('done');$('qTxt').textContent=q.t;$('qBar').style.width='100%';$('qP').textContent=`¡Hecho! Ve a contárselo al abuelo · ${eur(q.r)}`;return}
    const [a,b]=q.p(),f=Math.min(1,a/b);
    if(!q.tipo&&f>=1){S.qe='hecho';SFX.quest();log(`Encargo cumplido: ${q.t.toLowerCase()}. Ve a contárselo al abuelo.`);el.classList.add('done');questFlash=1.2;
      $('qBar').style.width='100%';$('qP').textContent='¡Hecho! Ve a contárselo al abuelo';return}
    el.classList.remove('done');$('qTxt').textContent=q.t;$('qBar').style.width=(f*100)+'%';
    $('qP').textContent=q.tipo==='cena'?(f>=1?'Ya es la hora: ve al banco':'Desde las 17:00, en el banco del patio')
      :q.tipo==='entrega'?(f>=1?'Llévaselo al banco del patio':`${fmt(Math.min(a,b))} / ${b} kg de la buena (calidad del 90 % o más)`)
      :(b>1?`${b>=1000?fmt(Math.min(a,b)):Math.floor(Math.min(a,b))} / ${fmt(b)} · `:'')+`Recompensa: ${eur(q.r)}`;
    return}
  const [a,b]=q.p(),f=Math.min(1,a/b);
  if(f>=1){S.eur+=q.r;S.earned+=q.r;log(`Encargo cumplido: ${q.t.toLowerCase()} (+${eur(q.r)}).`);SFX.quest();el.classList.add('done');$('qBar').style.width='100%';$('qP').textContent=`¡Hecho! +${eur(q.r)}`;questFlash=1.6;avanzarEncargo();return}
  el.classList.remove('done');
  $('qWho').textContent=`${WHO[q.w]} · ${S.qi-N_ABUELO+1} de ${QUESTS.length-N_ABUELO}`;$('qTxt').textContent=q.t;$('qBar').style.width=(f*100)+'%';
  $('qP').textContent=(b>1?`${b>=1000?fmt(Math.min(a,b)):Math.floor(Math.min(a,b))} / ${fmt(b)} · `:'')+`Recompensa: ${eur(q.r)}`;
}
