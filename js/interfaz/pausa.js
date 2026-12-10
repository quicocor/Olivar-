/* Olivar: la campaña · Cuaderno del abuelo (pausa) y captura del ratón */
const nearShop=()=>Math.hypot(P.x-SHOP.x,P.z-SHOP.z)<3.8;
let shopOpen=false,paused=false,lockSup=false,pausedAt=0;
const fmtTime=sec=>{const m=Math.floor(sec/60),h=Math.floor(m/60);return h?`${h} h ${m%60} min`:`${m} min`};
function fillStats(){const d=new Date(),y=d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;$('nbTitle').textContent=`Campaña ${y}/${String((y+1)%100).padStart(2,'0')}`;
  $('nbDay').textContent=`Jornada ${S.dia} · ${horaTxt(horaDe(S.clock))}, ${fase()} · ${fmtTime(S.play||0)} en la finca`;$('refran').innerHTML=`«${pick1(REFRANES)}»<cite>Refrán del abuelo</cite>`;const rows=[['Tiempo de campaña',fmtTime(S.play||0)],['Aceituna recogida',fmt(S.totKg)+' kg'],['Dinero ganado',eur(S.earned)],['Encargos',`${Math.min(S.qi,QUESTS.length)} de ${QUESTS.length}`],
  ['Herramientas',`${S.tools.length} de ${TOOLS.length}`],['Parcelas abiertas',`${S.zones.length} de 5`],['Jornaleros',String(lvl('jornalero'))],['Mantas puestas',String(S.mantas.length)],['Precio en la cooperativa',eur(price())+'/kg']];
  $('pStats').innerHTML=rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}
let pausaMenu=false;
/* desdeMenu: el menú principal abre aquí sus opciones (pestaña Ajustes) y se vuelve al menú, no a la finca */
function openPause(desdeMenu=false){if(paused||sleeping||shopOpen||millOpen||(!desdeMenu&&uiTapada()))return;pausaMenu=desdeMenu;paused=true;pausedAt=performance.now();keys.clear();holding=false;tapQ=false;joyX=joyY=0;
  if(document.pointerLockElement){lockSup=true;document.exitPointerLock()}fillStats();save();$('pause').hidden=false;$('pSave').querySelector('span').textContent='Guardar ahora';resetPauseActs();
  if(AU.ctx&&AU.ctx.state==='running')AU.ctx.suspend();$('pMenu').hidden=desdeMenu;$('pResume').lastChild.textContent=desdeMenu?'Volver al menú':'Volver a la finca';
  if(desdeMenu)$('nbTabs').querySelector('[data-pg=ajustes]').click();$('pResume').focus()}
function lockMouse(){if(coarse||document.pointerLockElement===cv)return;try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function closePause(lock=true){if(!paused)return;paused=false;$('pause').hidden=true;if(AU.ctx&&AU.on)AU.ctx.resume();if(pausaMenu){pausaMenu=false;return}cv.focus();if(lock)lockMouse()}
function resetPauseActs(){}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)return;if(lockSup){lockSup=false;return}if(!shopOpen&&!millOpen&&!uiTapada())openPause()});
$('pauseBtn').addEventListener('click',()=>{audioInit();openPause()});
$('pResume').addEventListener('click',()=>closePause());
$('pause').addEventListener('pointerdown',e=>{if(e.target.id==='pause')closePause()});
$('pSave').addEventListener('click',()=>{save();$('pSave').querySelector('span').textContent='Partida guardada'});
$('pHelp').addEventListener('click',()=>{closePause(false);$('help').hidden=false;$('go').focus()});
$('pMenu').addEventListener('click',()=>{save();closePause(false);$('nbTabs').querySelector('[data-pg=camp]').click();mostrarMenu()});
$('pFull').addEventListener('click',()=>{try{if(document.fullscreenElement)document.exitFullscreen();else{const r=document.documentElement.requestFullscreen();if(r&&r.catch)r.catch(()=>{})}}catch(e){}});
const REFRANES=['La verdad y el aceite, siempre quedan encima.','Aceituna, una es oro, dos plata y la tercera mata.','Por Santa Catalina, todo el aceite en la oliva.','Olivo y aceituno, todo es uno.','Olivar, de tu abuelo; viña, de tu padre.','Aceite de oliva, todo mal quita.'];
$('nbTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('nbTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('[data-page]').forEach(p=>p.hidden=p.dataset.page!==b.dataset.pg)});
