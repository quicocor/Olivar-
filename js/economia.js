/* Olivar: la campaña · Fórmulas: multiplicadores, capacidades, rendimientos, precios y almazara */
const lvl=id=>S.lv[id]||0,has=id=>S.up.includes(id),zoneOn=id=>S.zones.includes(id);
const olMul=z=>VAR[z].olMul*(z==='abuelo'&&has('z_poda')?1.5:1);
/* los olivos no rebrotan durante el día: lo que se recoge no vuelve hasta el amanecer */
const REBROTE=0;
/* con cuánta aceituna amanece cada olivo (1 = normal): la hojiblanca amanece más cargada y el abono, los muros
   y el goteo suman un 40 % en su parcela */
const abundancia=z=>(VAR[z].regen>=.04?1.25:1)*((z==='abuelo'&&has('z_abono'))||(z==='ladera'&&has('z_muros'))||(z==='vega'&&has('z_goteo'))?1.4:1);
const regen=z=>VAR[z].regen*((z==='abuelo'&&has('z_abono'))||(z==='ladera'&&has('z_muros'))||(z==='vega'&&has('z_goteo'))?2:1);
const kgOf=z=>ZONES[z].kg*(z==='ladera'&&has('z_mesa')?2:1);
/* la aceituna dorada solo sale ordeñando a mano; los guantes la hacen más frecuente */
const goldCh=z=>(VAR[z].gold||0)*(has('z_lince')?3:1)*(1+.5*lvl('guantes'));
const dropR=z=>(VAR[z].drop||0)*(has('z_lluvia')?2:1);
const mult=t=>t==='jornalero'?(has('migas')?2:1)*(has('capataz')?1.5:1):1;
let riding=false,enBici=false;
const hitN=l=>3+2*l;
const capOf=l=>Math.round(25*Math.pow(1.5,l));
/* remolque del tractor: almacén móvil */
const remCap=l=>Math.round(400*Math.pow(1.6,l));
/* guantes: además de ordeñar más rápido, recoges del suelo desde más lejos y más deprisa (con cualquier herramienta) */
const manoR=l=>1+.12*l;
const rakeR=l=>2.5+.6*l,combT=l=>Math.max(.12,.35-.04*l),vacR=l=>5+1.3*l,milkT=l=>.5*Math.pow(.88,l);
const OCAP=4,ocap=t=>VAR[t.zone].hits*OCAP*olMul(t.zone),take=(t,n)=>{const k=Math.min(n,Math.ceil(t.charge*ocap(t)));t.charge=Math.max(0,t.charge-k/ocap(t));return k};
const hasTool=id=>S.tools.includes(id);
const spd=l=>7+.8*l;
/* por camino (o en la explanada) los vehículos corren; entre olivos van despacio */
const enCamino=(x,z)=>distCamino(x,z)<3.5||Math.hypot(x,z)<PLAZA;
const bestKg=()=>Math.max(...S.zones.map(z=>ZONES[z].kg));
const jornKg=()=>.3*Math.pow(bestKg(),.75)*mult('jornalero');
let PASIVO=0; // € ganados sin intervención del jugador (cuadrilla, máquinas, almazara)
const crewKg=()=>lvl('jornalero')*jornKg();
const price=()=>PRICE0*(has('coop')?1.5:1)*(has('dop')?2:1);
/* ---------- almazara ---------- */
const millRate=l=>40*Math.pow(1.5,l),tolvaCap=l=>3000*Math.pow(2,l),tankCap=l=>1500*Math.pow(2,l);
const OILS=[['ve','Virgen extra',11,'#8a9a2a'],['v','Virgen',8,'#c9a227'],['l','Lampante',4,'#8a5a2a']];
const oilCat=q=>q>=.9?'ve':q>=.7?'v':'l';
const oilPrice=k=>OILS.find(o=>o[0]===k)[2]*(has('coop')?1.5:1)*(has('dop')?2:1)*(k==='ve'&&has('embotelladora')?1.5:1);
const tolvaKg=()=>S.mill.tolva.reduce((a,b)=>a+b.kg,0);
function toTolva(kg,q,y){if(!has('almazara')||kg<=0)return 0;const room=tolvaCap(lvl('tolva'))-tolvaKg();const k=Math.min(kg,room);if(k<=0)return 0;
  const last=S.mill.tolva[S.mill.tolva.length-1];if(last&&Math.abs(last.q-q)<.02&&Math.abs(last.y-y)<.005)last.kg+=k;else S.mill.tolva.push({kg:k,q,y});S.mill.got+=k;return k}
const qual=()=>S.carry>0?Math.min(1,S.carryV/S.carry):1;
const addCarry=(kg,q,y=.2)=>{S.carry+=kg;S.carryV+=kg*q;S.carryY+=kg*y;S.totKg+=kg};
const cap=()=>riding?remCap(lvl('remolqueT')):capOf(lvl('capazo'));
const lvCost=it=>Math.ceil(it.base*Math.pow(it.g,lvl(it.id)));
const nf=(n,d)=>n.toLocaleString('es-ES',{maximumFractionDigits:d});
function fmt(n){if(n<10)return nf(n,1);if(n<1e6)return nf(Math.floor(n),0);for(const [v,s] of [[1e12,' B'],[1e9,' mil M'],[1e6,' M']])if(n>=v)return nf(n/v,2)+s}
const eur=n=>(n<1000?n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2}):fmt(n))+' €';
