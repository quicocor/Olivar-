/* Olivar: la campaña · Herramientas en mano: barra, cambio, ordeñar, rastrillar, peinar */
/* ================= HERRAMIENTAS ================= */
let barT=0;
function renderBar(showName){
  const own=TOOLS.filter(t=>hasTool(t.id));
  $('bar').innerHTML=own.map((t,i)=>`<button data-t="${t.id}" class="${t.id===S.tool?'on':''}" aria-label="${t.n}"><i>${i+1}</i><svg viewBox="0 0 24 24">${t.icon}</svg>${showName&&t.id===S.tool?`<span class="tname">${t.n}</span>`:''}</button>`).join('');
  if(showName)barT=1.4;
}
$('bar').addEventListener('click',e=>{const b=e.target.closest('button');if(b){setTool(b.dataset.t);cv.focus()}});
function cycleTool(dir){const own=TOOLS.filter(t=>hasTool(t.id)).map(t=>t.id);if(own.length<2)return;const i=own.indexOf(S.tool);setTool(own[(i+dir+own.length)%own.length])}
let holding=false,tapQ=false,wheelT=0,TS=1;
function buyTool(t){if(!(shopOpen||millOpen)||hasTool(t.id)||luego('t-'+t.id))return;if(S.eur<t.cost){poor();return}S.eur-=t.cost;SFX.buy();bought('t-'+t.id,t.cost);S.tools.push(t.id);log(`Nueva herramienta: ${t.n.toLowerCase()}.`);setTool(t.id);update()}
/* manos: ordeñar directo al capazo */
function milk(){
  const t=nearTree();if(!t){flash('Acércate a un olivo para ordeñarlo');return}
  if(t.charge<.06){flash('Este olivo está pelado: busca otro');return}
  const kg=kgOf(t.zone),n=take(t,1);let got=0,gold=0;
  for(let i=0;i<n;i++){const g=Math.random()<goldCh(t.zone),val=g?kg*20:kg;if(S.carry+val>cap())break;addCarry(val,1,VAR[t.zone].oilY);got+=val;if(g)gold++}
  t.shake=.12;P.swing=.25;
  if(!got){flash('Capazo lleno: ve a la báscula');return}
  S.q.milk+=got;if(gold){SFX.gold();S.gold=1}else SFX.milk();
  pop(t.x,t.y+3*t.s,t.z,gold?'¡Aceituna dorada!':`+${fmt(got)} kg`);
}
/* rastrillo: arrastra hacia ti lo que hay delante */
function rake(){
  if(S.carry>=cap()){flash('Capazo lleno: ve a la báscula antes de rastrillar');return}
  P.swing=.35;const R2=(rakeR(lvl('rastrillo'))*1.8)**2,fx=Math.sin(P.g.rotation.y),fz=Math.cos(P.g.rotation.y);let n=0;
  for(let i=0;i<MAXP;i++){if(!pa[i]||!pr[i])continue;const dx=px[i]-P.x,dz=pz[i]-P.z;if(dx*dx+dz*dz<R2&&dx*fx+dz*fz>-1){pm[i]=1;pmT[i]=2.5;n++}}
  SFX.rake();if(!n)flash('No hay aceituna en el suelo delante de ti');
}
/* peine eléctrico: pasadas continuas */
function comb(){
  const t=nearTree();if(!t){if(!holding)flash('Acércate a un olivo para peinarlo');return}
  if(t.charge<.06){flash('Este olivo está pelado: busca otro');return}
  P.swing=.2;t.shake=.25;const n=take(t,Math.round(hitN(lvl('vara'))*1.5*olMul(t.zone)));
  const v=VAR[t.zone],kg=kgOf(t.zone);
  SFX.comb();
  for(let i=0;i<n;i++)spawn(t.x+(Math.random()-.5)*t.s,t.y+1.9*t.s*v.shape[1],t.z+(Math.random()-.5)*t.s,kg,v.oli,v.os)
}
function act(){
  if(shopOpen||millOpen||uiTapada())return;
  if(enBici){flash('Bájate de la bici para trabajar (T)');P.cd=.5;return}
  if(riding){hit();P.cd=.45;return}
  const id=S.tool;
  if(id==='mano'){milk();P.cd=milkT(lvl('guantes'))}
  else if(id==='rastrillo'){rake();P.cd=.6}
  else if(id==='vara'){hit();P.cd=.38}
  else if(id==='peine'){comb();P.cd=combT(lvl('bateria'))}
  else if(id==='aspiradora'){P.cd=0}
  P.cd/=buffMul();
}
