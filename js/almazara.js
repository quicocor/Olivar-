/* Olivar: la campaña · Almazara: tolva, bodega, pedidos y su panel */
let millOpen=false;
const nearMill=()=>has('almazara')&&Math.hypot(P.x-MILL.x,P.z-MILL.z)<3.6;
function openMill(){if(!nearMill())return;millOpen=true;keys.clear();joyX=joyY=0;if(document.pointerLockElement){lockSup=true;document.exitPointerLock()}$('mill').hidden=false;renderMill();update();$('millX').focus()}
function closeMill(){millOpen=false;$('mill').hidden=true;cv.focus();lockMouse()}
$('millX').addEventListener('click',closeMill);
$('mill').addEventListener('pointerdown',e=>{if(e.target.id==='mill')closeMill()});
$('shop').addEventListener('pointerdown',e=>{if(e.target.id==='shop')closeShop()});
function unloadTolva(){if(S.carry<=0)return;const q=qual(),y=S.carryY/S.carry,k=toTolva(S.carry,q,y);if(k<=0){if(flashT<=0)flash('La tolva está llena: espera a que muela o amplíala');return}
  const f=k/S.carry;S.carry-=k;S.carryV-=S.carryV*f;S.carryY-=S.carryY*f;if(S.carry<.01){S.carry=S.carryV=S.carryY=0}
  SFX.patter(8);pop(MILL.x,H(MILL.x,MILL.z)+2.5,MILL.z,`+${fmt(k)} kg a la tolva · ${OILS.find(o=>o[0]===oilCat(q))[1].toLowerCase()}`);update()}
function sellTank(k){const L=S.mill.tanks[k];if(L<1)return;const g=L*oilPrice(k);S.mill.tanks[k]=0;S.eur+=g;S.earned+=g;SFX.sell();log(`Vendes ${fmt(L)} L de ${OILS.find(o=>o[0]===k)[1].toLowerCase()} (+${eur(g)}).`);renderMill();update()}
const CLIENTS=[['Restaurante del pueblo','ve'],['Tienda gourmet de Jaén','ve'],['Exportadora de Hamburgo','ve'],['Hotel de la costa','v'],['Mercado de abastos','v'],['Freiduría de Cádiz','v'],['Jabonería artesana','l']];
function newOrder(){const [n,k]=pick1(CLIENTS),base=millRate(lvl('molino'))*.19*(40+Math.random()*80),L=Math.max(20,Math.round(base/10)*10),pay=L*oilPrice(k)*(1.8+Math.random()*.8);
  S.mill.orders.push({n,k,L,pay,t:180+Math.random()*120});SFX.quest()}
function deliver(i){const o=S.mill.orders[i];if(!o||S.mill.tanks[o.k]<o.L){poor();return}S.mill.tanks[o.k]-=o.L;S.eur+=o.pay;S.earned+=o.pay;S.mill.done++;S.mill.orders.splice(i,1);SFX.sell();SFX.quest();log(`Pedido entregado a ${o.n}: ${fmt(o.L)} L (+${eur(o.pay)}).`);renderMill();update()}
function renderMill(){
  if(!millOpen)return;const tk=tolvaKg(),tc=tolvaCap(lvl('tolva'));$('mTolva').textContent=`${fmt(tk)} / ${fmt(tc)} kg`;$('mTolvaBar').style.width=Math.min(100,tk/tc*100)+'%';
  $('mState').textContent=S.mill.stall?`Parado: la tinaja de ${OILS.find(o=>o[0]===S.mill.stall)[1].toLowerCase()} está llena. Vende o cumple un pedido.`:tk>0?`Moliendo a ${fmt(millRate(lvl('molino')))} kg/s · el lote actual dará ${OILS.find(o=>o[0]===oilCat(S.mill.tolva[0].q))[1].toLowerCase()}`:'Molino parado: descarga aceituna en la tolva (el círculo verde de la puerta).';
  $('mCrew').textContent=has('acarreo')?(crewKg()>0||harvs.length?`La cuadrilla trae unos ${nf(crewKg(),1)} kg/s a la tolva${harvs.length?', más lo que vacían las cosechadoras':''}.`:'El carro está listo: contrata jornaleros y traerán su aceituna aquí.'):'Tu cuadrilla vende en la báscula. Con el carro de la cuadrilla traería su aceituna a la tolva.';
  $('mLots').innerHTML=S.mill.tolva.slice(0,8).map(b=>{const o=OILS.find(o=>o[0]===oilCat(b.q));return `<span style="background:${o[3]}">${fmt(b.kg)} kg · ${Math.round(b.q*100)} %</span>`}).join('');
  const cap=tankCap(lvl('tinajas'));
  if(!$('mTanks')._built){$('mTanks').innerHTML=OILS.map(([k,n,_,col])=>`<div class="tank"><span class="sw" style="background:${col}"></span><span class="tn" id="tn-${k}">${n}</span><button class="btn" data-sell="${k}" id="ts-${k}">Vender</button><span><span class="tl" id="tl-${k}"></span><span class="mbar"><i id="tb-${k}" style="background:${col}"></i></span></span></div>`).join('');$('mTanks')._built=1}
  OILS.forEach(([k,n])=>{const L=S.mill.tanks[k];$('tn-'+k).textContent=n+(k==='ve'&&has('embotelladora')?' · embotellado':'');const b=$('ts-'+k);b.disabled=L<1;b.textContent=`Vender +${eur(L*oilPrice(k))}`;
    $('tl-'+k).textContent=`${fmt(L)} / ${fmt(cap)} L · ${eur(oilPrice(k))} el litro`;$('tb-'+k).style.width=Math.min(100,L/cap*100)+'%'});
  const oh=S.mill.orders.length?S.mill.orders.map((o,i)=>{const n=OILS.find(x=>x[0]===o.k)[1].toLowerCase(),ok=S.mill.tanks[o.k]>=o.L;return `<div class="order"><span class="on">${o.n}</span><button class="btn" data-ord="${i}" ${ok?'':'disabled'}>Entregar +${eur(o.pay)}</button><span><span class="od">${fmt(o.L)} L de ${n} · paga ${eur(o.pay/o.L)} el litro</span> <span class="ot">· quedan ${Math.ceil(o.t/60)} min</span></span></div>`}).join(''):'<p class="empty">De momento no hay pedidos. Llegan cada pocos minutos.</p>';
  if($('mOrders')._h!==oh){$('mOrders').innerHTML=oh;$('mOrders')._h=oh}
}
$('mTanks').addEventListener('click',e=>{const b=e.target.closest('[data-sell]');if(b)sellTank(b.dataset.sell)});
$('mOrders').addEventListener('click',e=>{const b=e.target.closest('[data-ord]');if(b)deliver(+b.dataset.ord)});

/* molienda, pedidos y humo de la chimenea; también se llama al dormir para el tiempo que pasa */
function almazaraTick(er,dt){
  {const M=S.mill;let milling=false;M.stall=null;
   if(has('almazara')&&M.tolva.length){let budget=millRate(lvl('molino'))*er;const cap=tankCap(lvl('tinajas'));
     while(budget>0&&M.tolva.length){const b=M.tolva[0],k=oilCat(b.q),kg=Math.min(budget,b.kg),L=kg*b.y*(has('maestro')?1.1:1),room=cap-M.tanks[k];
       if(room<=0){if(has('contrato')){const g=L*oilPrice(k)*.9;S.eur+=g;S.earned+=g;PASIVO+=g}else{M.stall=k;break}}else M.tanks[k]+=Math.min(L,room);
       M.liters+=L;b.kg-=kg;budget-=kg;milling=true;if(b.kg<=.001)M.tolva.shift()}}
   if(has('almazara')){M.ordT-=er;if(M.ordT<=0){M.ordT=120+Math.random()*90;if(M.orders.length<3)newOrder()}
     for(let i=M.orders.length-1;i>=0;i--){M.orders[i].t-=er;if(M.orders[i].t<=0){log(`El pedido de ${M.orders[i].n} ha caducado.`);M.orders.splice(i,1)}}}
   SMOKE.forEach(p=>{p.t+=dt;if(p.t>4){p.t=0}const on=milling&&!reduce,k=p.t/4;p.m.visible=on||p.m.position.y>-40;if(on){p.m.position.set(ALMP.x-2.9+Math.sin(p.t*2+k)*.4*k,Y0+8.3+k*5,ALMP.z+1.3+k*1.5);p.m.scale.setScalar(.4+k*1.6);p.m.material.opacity=.55*(1-k)}else p.m.position.y=-50})}
}
