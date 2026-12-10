/* Olivar: la campaña · Varear, cosechar, avisos y venta en la báscula */
/* ================= ACCIONES ================= */
const v3=new THREE.Vector3();
function toScreen(x,y,z){v3.set(x,y,z).project(camera);return [(v3.x+1)/2*view.clientWidth,(1-v3.y)/2*view.clientHeight,v3.z<1&&v3.z>-1]}
function pop(x,y,z,txt){const [sx,sy,ok]=toScreen(x,y,z);if(!ok)return;const el=document.createElement('div');el.className='pop';el.textContent=txt;el.style.left=sx+'px';el.style.top=sy+'px';view.appendChild(el);setTimeout(()=>el.remove(),1000)}
/* el olivo a tu alcance: si hay varios, antes uno con aceituna que uno pelado */
function nearTree(){let best=null,bd=1e9;for(const t of T){if(!zoneOn(t.zone))continue;const d=(t.x-P.x)**2+(t.z-P.z)**2,reach=(riding?3.6:2.1)+t.s;if(d<reach*reach){const sc=d+(t.charge<.06?1e4:0);if(sc<bd){bd=sc;best=t}}}return best}
function hit(){
  if(P.swing>0||shopOpen||millOpen||uiTapada())return;P.swing=.35;
  if(riding&&!has('vibrador')){flash('Desde el tractor necesitas el vibrador de tronco (tienda, Maquinaria). Pulsa T para bajar.');return}
  const t=nearTree();if(!t){flash(riding?'Arrima el tractor a un olivo para vibrarlo':'Acércate a un olivo para varearlo');return}
  t.shake=.3;if(t.charge<.06){flash('Este olivo está pelado: busca otro');return}
  const n=Math.round(hitN(lvl('vara'))*olMul(t.zone)*(riding?5:1)),r=harvest(t,n,riding&&has('paraguas'));if(riding){t.shake=.6;TRAC.vibT=.6}
  if(t.zone==='vega'&&has('z_seto'))for(const o of T)if(o!==t&&o.zone==='vega'&&o.charge>=.06&&(o.x-t.x)**2+(o.z-t.z)**2<26){o.shake=.3;harvest(o,Math.ceil(n/2))}
  S.q.hits++;SFX.thump(riding);SFX.patter(n-r.direct/Math.max(1,kgOf(t.zone)));if(r.gold)SFX.gold();
  pop(t.x,t.y+3.4*t.s,t.z,r.gold?`¡${r.gold} aceituna${r.gold>1?'s':''} dorada${r.gold>1?'s':''}!`:r.direct?`+${fmt(r.direct)} kg a la manta`:`+${n} aceitunas`);
}
function harvest(t,n,force){
  const v=VAR[t.zone],kg=kgOf(t.zone),gc=0;let direct=0,gold=0; /* la dorada solo sale a mano */
  n=take(t,n);
  for(let i=0;i<n;i++){const g=Math.random()<gc,val=g?kg*20:kg;if(g)gold++;
    if((t.manta||force)&&S.carry+val<=cap()){addCarry(val,1,VAR[t.zone].oilY);direct+=val}
    else spawn(t.x+(Math.random()-.5)*t.s,t.y+1.9*t.s*v.shape[1],t.z+(Math.random()-.5)*t.s,val,g?0xffc83a:v.oli,g?1.7:v.os)}
  if(gold&&!S.gold){S.gold=1;log('¡Primera aceituna dorada en el cerro!')}
  return {direct,gold};
}
let flashT=0,flashMsg='';const flash=m=>{if(m!==flashMsg||flashT<=0)SFX.deny();flashMsg=m;flashT=1.6};
function sell(){if(S.carry<=0)return;BASC.dip=.5;const q=qual(),g=S.carryV*price();S.q.sales++;if(S.carry>=15)S.q.bestQ=Math.max(S.q.bestQ,q);SFX.sell();S.eur+=g;S.earned+=g;pop(BAS.x,H(BAS.x,BAS.z)+2.5,BAS.z,`+${eur(g)} · calidad ${Math.round(q*100)} %`);if(S.earned===g)log('Primera venta en la báscula.');if(q>=.98&&S.carry>=50&&!S.tipVuelo){S.tipVuelo=1;log('¡Capazo entero de aceituna de vuelo! Se paga al máximo.')}S.carry=0;S.carryV=0;S.carryY=0;update()}
