/* Olivar: la campaña · Ultramarinos Paco: compras, fichas, Paco y actualización del HUD */
function openShop(){if(!nearShop())return;shopOpen=true;keys.clear();joyX=joyY=0;if(document.pointerLockElement){lockSup=true;document.exitPointerLock()}$('shop').hidden=false;update();pacoSay(pacoTip());$('shopX').focus()}
function closeShop(){shopOpen=false;$('shop').hidden=true;cv.focus();lockMouse()}
$('shopX').addEventListener('click',closeShop);$('tShop').addEventListener('click',()=>nearMill()?openMill():nearBed()&&puedeDormir()?dormir(true):openShop());
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  $('tabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==b.dataset.tab)});
function luego(id){if(porEncargo(id)){SFX.deny();pacoSay('Eso se lo guardo para cuando se lo diga su abuelo, que ya me ha avisado él.');return true}
  if(enCampana(id))return false;SFX.deny();pacoSay(pick1(PACO.luego));return true}
function buyLv(it){if(!(shopOpen||millOpen)||luego('l-'+it.id))return;if(it.id==='jornalero'&&(S.camp||1)<2&&lvl('jornalero')>=JORN_CAMP1){SFX.deny();pacoSay('No hay más gente libre en el pueblo hasta la campaña que viene. Con tres, de momento, apañao.');return}const c=lvCost(it);if(it.max&&lvl(it.id)>=it.max)return;if(S.eur<c){poor();return}if(it.id==='mantas'&&!freeTrees().length){flash('Todos los olivos abiertos ya tienen manta');return}S.eur-=c;SFX.buy();bought('l-'+it.id,c);S.lv[it.id]=lvl(it.id)+1;if(it.id==='mantas')placeManta(true);else if(lvl(it.id)===1)log(`Estrenas: ${it.n.toLowerCase()}.`);syncCrew();update()}
function buyUp(u){if(!(shopOpen||millOpen)||has(u.id)||luego('u-'+u.id))return;if(S.eur<u.cost){poor();return}S.eur-=u.cost;SFX.buy();bought('u-'+u.id,u.cost);S.up.push(u.id);log(`Mejora: ${u.n}.`);update()}
function buyZone(z){const Z=ZONES[z];if(!(shopOpen||millOpen)||zoneOn(z)||luego('z-'+z))return;if(S.eur<Z.cost){poor();return}S.eur-=Z.cost;SFX.buy();bought('z-'+z,Z.cost);S.zones.push(z);log(`Abres la cancela: ${Z.n}.`);update()}

/* ================= PANEL ================= */
const ICON={
  capazo:'<path d="M4 10h16l-2 9H6z"/><path d="M8 10l2-5M16 10l-2-5M5 14h14"/>',botas:'<path d="M8 3h5v9l6 3v4H6V3"/><path d="M6 19h13"/>',
  mantas:'<path d="M3 8l9 4 9-4M3 8v8l9 4 9-4V8M7 10v8M12 12v8M17 10v8"/>',jornalero:'<circle cx="12" cy="7" r="3"/><path d="M6 21v-5a6 6 0 0 1 12 0v5M5 4.5h14"/>',
  tractor:'<circle cx="7" cy="17" r="3.5"/><circle cx="18" cy="18" r="2"/><path d="M4 13V8h6l2 5h6l2 3M10 8V5H7"/>',barredora:'<rect x="4" y="8" width="12" height="7" rx="1"/><circle cx="7" cy="17" r="2"/><circle cx="13" cy="17" r="2"/><path d="M16 12h4M20 9v6"/>',
  cosechadora:'<path d="M4 20V8h16v12M4 8l2-4h12l2 4M9 20v-6h6v6"/>',vibrador:'<path d="M4 18h8M8 18V8l8-3M15 9l3 3-3 3M19 7l3 3-3 3"/>',
  paraguas:'<path d="M3 9a9 9 0 0 1 18 0z"/><path d="M12 9v10a2 2 0 0 1-4 0"/>',coop:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  bici:'<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h6l2 8M10 8L8 5H6M14 8l-2 8"/>',migas:'<circle cx="10" cy="13" r="7"/><path d="M17 13h5M8 11h.01M11 15h.01M12 10h.01"/>',
  remolque:'<path d="M3 8h13v8H3zM16 12h5"/><circle cx="7" cy="18" r="2"/><circle cx="12" cy="18" r="2"/>',almazara:'<path d="M10 2h4v3l2 3v13H8V8l2-3z"/><path d="M8 13h8"/>',
  dop:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',capataz:'<path d="M4 15a8 8 0 0 1 16 0z"/><path d="M2 15h20M12 7V5"/>',
  bateria:'<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M11 9l-2 3h4l-2 3"/>',zone:'<path d="M4 20V8l2-2 2 2v12M16 20V8l2-2 2 2v12M8 11h8M8 16h8"/>',
  leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7"/>'};
const TICON=Object.fromEntries(TOOLS.map(t=>[t.id,t.icon]));
function iconFor(id){const [p,...r]=id.split('-'),k=r.join('-');let ic;
  if(p==='t')ic=TICON[k];else if(p==='z')ic=ICON.zone;else if(p==='zu')ic=ICON.leaf;
  else ic=({guantes:TICON.mano,rastrillo:TICON.rastrillo,vara:TICON.vara,motor:TICON.aspiradora,remolqueT:ICON.tractor})[k]||ICON[k]||ICON.leaf;
  return `<svg viewBox="0 0 24 24">${ic}</svg>`}
const itemHTML=(id,extra='')=>`<button class="item" id="${id}"><span class="ico">${iconFor(id)}</span><span><span class="nm" id="${id}-n"></span><span class="own" id="${id}-o"></span></span><span class="ct" id="${id}-c"></span><span class="ds" id="${id}-d"></span><span class="need" id="${id}-need" hidden><span class="nbar"><i></i></span><em></em></span></button>`;
/* ---------- Paco, el tendero ---------- */
const pick1=a=>a[Math.floor(Math.random()*a.length)];
const PACO={luego:['Eso todavía no me ha llegado. La campaña que viene, sin falta.','Uy, eso lo tengo pedido. Pregúnteme la próxima campaña.','Paciencia, que eso viene en el camión de la campaña que viene.'],hi:['¡Buenas! ¿Qué se le ofrece?','Pase, pase, que hoy tengo de todo.','¿Cómo va la campaña? Se le ve con ganas.','¡Hombre, mi cliente favorito!'],
  poor:['Uy, eso aún no lo puede pagar. Vuelva con el capazo lleno.','Le faltan unos euros, ¡pero ya casi lo tiene!','Eso cuesta más de lo que lleva encima, jefe.','Aquí no se fía, que luego no hay quien cobre.'],
  buy:['¡Buena elección!','Eso le va a cundir, ya verá.','Apuntado. ¡A darle duro!','¡Hecho! Que le aproveche.','Se lo envuelvo... bueno, mejor se lo lleva puesto.'],
  big:['¡Con eso va a dejar los olivos pelaos!','¡Madre mía, qué compra! Esto hay que celebrarlo.','Eso es invertir en la finca, sí señor.','¡Ahí va! Esta noche invito yo a migas.']};
function pacoTip(){
  if(S.carry>=cap()*.9)return 'Lleva el capazo a reventar: la báscula la tiene ahí al lado.';
  if(!hasTool('rastrillo'))return 'Con un rastrillo recogería lo del suelo sin agacharse tanto.';
  if(!has('farol')&&S.earned>=40&&(fase()==='atardecer'||fase()==='noche'))return 'Con lo oscuras que son las noches en el campo, ¿no quiere un farol?';
  if(!hasTool('vara'))return 'Con una vara iría usted muchísimo más deprisa.';
  {const mios=T.filter(t=>zoneOn(t.zone)),pel=mios.filter(t=>t.charge<.06).length;const z=ZORDER.find(z=>!zoneOn(z)&&enCampana('z-'+z));if(mios.length&&pel/mios.length>.5&&z)return `Tiene los olivos pelados para hoy. Con ${ZONES[z].n.toLowerCase()} tendría tajo para toda la jornada.`}
  if(!S.mantas.length&&S.earned>150)return 'Con mantas la aceituna cae limpia y se paga entera, ¿eh?';
  const z=ZORDER.find(z=>!zoneOn(z)&&enCampana('z-'+z));if(z&&S.eur>=ZONES[z].cost)return `Ya le da para abrir ${ZONES[z].n}. Dicen que allí hay buena aceituna.`;
  if(!has('tractor')&&enCampana('u-tractor')&&S.earned>=800)return 'Tengo un tractor de segunda mano que le iba a venir de perlas.';
  return pick1(PACO.hi)}
function pacoSay(t){const b=$('paco');b.textContent=t;b.classList.remove('say');void b.offsetWidth;b.classList.add('say')}
function poor(){SFX.deny();pacoSay(pick1(PACO.poor))}
function bought(id,cost){pacoSay(pick1(cost>=2000||/^(t|z|u)-/.test(id)&&cost>=500?PACO.big:PACO.buy));const b=$(id);if(!b)return;const st=document.createElement('span');st.className='stampfx';st.textContent='¡Vendido!';b.appendChild(st);setTimeout(()=>st.remove(),1100)}
function affordAll(){
  const L=[];TOOLS.forEach(t=>{if(t.id!=='mano')L.push(['t-'+t.id,t.cost,hasTool(t.id)])});
  LVS.forEach(it=>L.push(['l-'+it.id,lvCost(it),it.max&&lvl(it.id)>=it.max]));UPS.forEach(u=>L.push(['u-'+u.id,u.cost,has(u.id)]));
  ZUPS.forEach(u=>L.push(['zu-'+u.id,u.cost,has(u.id)]));ZORDER.forEach(z=>L.push(['z-'+z,ZONES[z].cost,zoneOn(z)]));
  for(const [id,c,done] of L){const b=$(id);if(!b||b.hidden)continue;if(b.classList.contains('luego')||b.disabled&&!done){const nd=$(id+'-need');if(nd)nd.hidden=true;continue}const nd=$(id+'-need'),show=!done&&S.eur<c;if(nd.hidden===show)nd.hidden=!show;
    if(show){nd.querySelector('i').style.width=Math.min(100,S.eur/c*100)+'%';nd.querySelector('em').textContent=`Le faltan ${eur(c-S.eur)}`}
    if(done)b.dataset.stamp=$(id+'-c').textContent}
}
$('lvs').innerHTML=TOOLS.map(t=>(t.id==='mano'?'':itemHTML('t-'+t.id))+LVS.filter(it=>it.tool===t.id).map(it=>itemHTML('l-'+it.id)).join('')).join('');
$('equipo').innerHTML=LVS.filter(it=>it.tab==='equipo').map(it=>itemHTML('l-'+it.id)).join('');
TOOLS.forEach(t=>{if(t.id==='mano')return;const id='t-'+t.id;$(id).addEventListener('click',()=>buyTool(t));$(id+'-n').textContent=t.n;$(id+'-d').textContent=t.d});
$('ups').innerHTML=UPS.filter(u=>!u.tab).map(u=>itemHTML('u-'+u.id)).join('');
$('almUps').innerHTML=LVS.filter(it=>it.tab==='alm').map(it=>itemHTML('l-'+it.id)).join('')+UPS.filter(u=>u.tab==='alm').map(u=>itemHTML('u-'+u.id)).join('');
$('mach').innerHTML=UPS.filter(u=>u.tab==='mach').map(u=>itemHTML('u-'+u.id)).join('')+LVS.filter(it=>it.tab==='mach').map(it=>itemHTML('l-'+it.id)).join('');
$('zones').innerHTML=['abuelo',...ZORDER].map(z=>`<div class="zblock"><h3>${ZONES[z].n} <span>${VAR[z].n}</span></h3><p class="ds">${VAR[z].trait} ${ZONES[z].kg} kg por aceituna.</p>${z==='abuelo'?'':itemHTML('z-'+z)}${ZUPS.filter(u=>u.z===z).map(u=>itemHTML('zu-'+u.id)).join('')}</div>`).join('');
ZUPS.forEach(u=>{const id='zu-'+u.id;$(id).addEventListener('click',()=>buyZU(u));$(id+'-n').textContent=u.n;$(id+'-d').textContent=u.d});
function buyZU(u){if(!(shopOpen||millOpen)||has(u.id)||!zoneOn(u.z))return;if(S.eur<u.cost){poor();return}S.eur-=u.cost;SFX.buy();bought('zu-'+u.id,u.cost);S.up.push(u.id);log(`${ZONES[u.z].n}: ${u.n.toLowerCase()}.`);update()}
LVS.forEach(it=>{$('l-'+it.id).addEventListener('click',()=>buyLv(it));$('l-'+it.id+'-n').textContent=it.n});
UPS.forEach(u=>{$('u-'+u.id).addEventListener('click',()=>buyUp(u));$('u-'+u.id+'-n').textContent=u.n;$('u-'+u.id+'-d').textContent=typeof u.d==='function'?u.d():u.d;$('u-'+u.id+'-c').textContent=eur(u.cost)});
ZORDER.forEach(z=>{$('z-'+z).addEventListener('click',()=>buyZone(z));$('z-'+z+'-n').textContent='Abrir la cancela';$('z-'+z+'-d').textContent=ZDESC[z].split(' · ')[0]});
function resetUI(){$('reset').innerHTML='<button class="btn ghost" id="rst"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/></svg>Empezar de cero</button>';
  $('rst').addEventListener('click',()=>{$('reset').innerHTML='<span>¿Seguro? Se pierde todo.</span><button class="btn" id="rY">Sí, borrar</button><button class="btn ghost" id="rN">Cancelar</button>';
    $('rY').addEventListener('click',()=>{S=fresh();try{localStorage.setItem(KEY,JSON.stringify(S));sessionStorage.setItem(MARCA_NUEVA,'1')}catch(e){}guardadoBloqueado=true;location.reload()});$('rN').addEventListener('click',resetUI)})}
function update(){
  UPS.forEach(u=>{if(typeof u.d==='function')$('u-'+u.id+'-d').textContent=u.d()});
  const c=cap(),base=shopOpen||millOpen;
  $('capLbl').textContent=riding?'Remolque del tractor':enBici?'Capazo (en bici)':'Capazo';$('capbox').classList.toggle('full',S.carry>=c-.01);$('sCap').textContent=`${fmt(S.carry)} / ${fmt(c)} kg`;$('capBar').style.width=Math.min(100,S.carry/c*100)+'%';{const q=qual();$('sQ').textContent=S.carry<.5?'capazo vacío':`calidad ${Math.round(q*100)} %`+(q>=.97?' · de vuelo':q<.75?' · de suelo':'');$('capBar').style.background=q>=.9?'':q>=.7?'#c9a24a':'#9a7a5a'}{const hay=lvl('jornalero')>0||lvl('barredora')>0||lvl('cosechadora')>0;$('crewSeg').hidden=!hay;$('sPs').textContent=descanso()?'descansa':lvl('jornalero')&&!T.some(t=>zoneOn(t.zone)&&t.charge>.15)?'sin aceituna':lvl('jornalero')?nf(crewKg(),1)+' kg/s':'máquinas'}
  const w=$('where');w.classList.toggle('ok',base);w.textContent=`En la cartera: ${eur(S.eur)} · la cooperativa paga ${eur(price())} el kilo`;
  TOOLS.forEach((t,i)=>{if(t.id==='mano')return;const id='t-'+t.id,b=$(id),got=hasTool(t.id),prev=TOOLS[i-1];b.hidden=!got&&!(hasTool(prev.id)&&(!t.req||t.req()));b.classList.toggle('done',got);b.disabled=got||!base;b.classList.toggle('poor',!got&&S.eur<t.cost);$(id+'-c').textContent=got?'Tuya':eur(t.cost);$(id+'-o').textContent=''});
  LVS.forEach((it,i)=>{const id='l-'+it.id,b=$(id),l=lvl(it.id),mx=it.max&&l>=it.max;b.hidden=it.tool?!hasTool(it.tool):it.req?!(l>0||it.req()):!(it.always||l>0||S.earned>=it.base*.4);
    b.disabled=!base||mx;b.classList.toggle('poor',!mx&&S.eur<lvCost(it));b.classList.toggle('done',!!mx);$(id+'-c').textContent=mx?'Máximo':eur(lvCost(it));$(id+'-o').textContent=l?'nv '+l:'';$(id+'-d').textContent=it.d(l)});
  let any=false,anyM=false;UPS.forEach(u=>{const b=$('u-'+u.id),m=!!u.tab,got=has(u.id),v=m?(got||u.req()):(!got&&u.req());b.hidden=!v;b.classList.toggle('done',got);b.disabled=got||!base;b.classList.toggle('poor',!got&&S.eur<u.cost);if(m)$('u-'+u.id+'-c').textContent=got?(u.tab==='alm'?'Instalado':'Tuyo'):eur(u.cost);if(v){if(u.tab==='mach')anyM=true;else if(!m)any=true}});$('noUps').hidden=any;
  LVS.forEach(it=>{if(it.tab==='mach'&&!$('l-'+it.id).hidden)anyM=true});$('noMach').hidden=anyM;
  $('tTr').hidden=!has('tractor')&&!has('bici');$('tTr').textContent=riding||enBici?'Bajar':'Subir';TRAC.vib.visible=has('vibrador');TRAC.umb.visible=has('paraguas');syncMach();
  ZUPS.forEach(u=>{const id='zu-'+u.id,b=$(id),got=has(u.id);b.hidden=!zoneOn(u.z);b.classList.toggle('done',got);b.disabled=got||!base;b.classList.toggle('poor',!got&&S.eur<u.cost);$(id+'-c').textContent=got?'Comprada':eur(u.cost)});
  for(const k in CAMP_DE){const b=$(k);if(!b)continue;const no=!enCampana(k);b.classList.toggle('luego',no);if(no){const n=campDe(k);b.disabled=true;
    $(k+'-c').textContent=`Campaña ${n}`;$(k+'-o').textContent=n===(S.camp||1)+1?'Le llega a Paco la próxima campaña':`Le llega a Paco en la campaña ${n}`}}
  for(const k in ENCARGO_DE){const b=$(k);if(!b)continue;const no=porEncargo(k);if(no){b.classList.add('luego');b.disabled=true;$(k+'-c').textContent='Aún no';$(k+'-o').textContent='Cuando te lo pida el abuelo'}else if(!(k in CAMP_DE)&&b.classList.contains('luego'))b.classList.remove('luego')}
  {const b=$('l-jornalero');if(b&&(S.camp||1)<2&&lvl('jornalero')>=JORN_CAMP1){b.disabled=true;$('l-jornalero-c').textContent='Completo';$('l-jornalero-o').textContent=`nv ${lvl('jornalero')} · más gente la próxima campaña`}}
  if(base)setTimeout(affordAll,0);if(millOpen)renderMill();
  ZORDER.forEach(z=>{const b=$('z-'+z),on=zoneOn(z);b.hidden=on;b.classList.toggle('done',on);b.disabled=on||!base;b.classList.toggle('poor',!on&&S.eur<ZONES[z].cost);$('z-'+z+'-c').textContent=on?'Abierta':eur(ZONES[z].cost)});
  ALM.visible=ALM.userData.col.on=ALM.userData.col2.on=ALM.userData.col3.on=ALM.userData.col4.on=has('almazara');(ALM.userData.lamps||[]).forEach(c=>c.on=has('almazara'));
  fences.forEach(f=>{const v=zoneOn(f.a)!==zoneOn(f.b);f.posts.visible=f.rails.visible=v});
  while(S.ach<ACH.length&&S.totKg>=ACH[S.ach][0]){log(ACH[S.ach][1]);S.ach++}
  checkQuest();
}
