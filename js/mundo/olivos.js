/* Olivar: la campaña · Olivos instanciados: generación, variedades, sacudidas y colisión
   Cosecha diaria: cada olivo amanece cargado (charge 1; los «cargados», hasta 1,6) y lo que le quitas
   apenas rebrota durante el día. Cuando queda pelado se le ata una cinta blanca y roja en el tronco
   hasta el amanecer siguiente. La carga de cada olivo se guarda en la partida (S.ol). */
/* ================= OLIVOS (instanciados) ================= */
const T=[];
function addTree(zone,x,z,s){if(Math.hypot(x,z)<PLAZA+7||Math.abs(x-100)<5||Math.abs(x)>MAPA-3||Math.abs(z)>MAPA-3||distCamino(x,z)<4.5||zoneAt(x,z)!==zone)return false;
  for(const t of T)if((t.x-x)**2+(t.z-z)**2<20)return false;T.push({zone,x,z,y:H(x,z),s,r:rnd()*6.28,charge:1,shake:0,vis:8,dirty:true});return true}
function scatter(zone,n,x0,x1,z0,z1,s0,s1){let k=0,tries=0;while(k<n&&tries++<n*40)if(addTree(zone,x0+rnd()*(x1-x0),z0+rnd()*(z1-z0),s0+rnd()*(s1-s0)))k++}
/* marco de plantación: [parcela, x0, x1, z0, z1, separación x, separación z, desorden, escala mín, escala máx] */
const MARCOS=[
  ['abuelo',-61,61,-61,61,9,9,1.4,1.45,1.8],     /* picual centenario: 9 × 9 m, algo irregular */
  ['ladera',-125,125,69,125,8,7.5,.9,1.05,1.3],  /* hojiblanca en bancales */
  ['vega',69,125,-61,61,4.6,6.5,.2,.75,.75],     /* arbequina en seto: hileras estrechas */
  ['cerro',-125,-69,-61,61,11,11,2.4,1.15,1.4],  /* cornicabra milenaria: muy separadas */
  ['llanos',-125,125,-125,-69,7,5.5,.3,.8,.8]];  /* manzanilla intensiva */
for(const [z,x0,x1,z0,z1,sx,sz,j,s0,s1] of MARCOS)for(let x=x0;x<=x1;x+=sx)for(let zz=z0;zz<=z1;zz+=sz)addTree(z,x+(rnd()-.5)*2*j,zz+(rnd()-.5)*2*j,s0+rnd()*(s1-s0));
const NT=T.length,NO=8;
/* ---------- formas de olivo ----------
   Cuatro modelos de árbol hechos por código: tronco grueso y nudoso con raíces, que se abre en dos o tres
   brazos; en la punta de cada brazo y en el centro, grupos de hojas irregulares con el envés plateado.
   Cada olivo usa uno de los cuatro (según su giro), y la variedad lo escala y lo colorea. Todo es instanciado:
   cada modelo tiene su malla de tronco y seis mallas de copa, que se encogen a cero donde no se usan.
   Las formas se generan con un azar propio para no mover los olivos ni nada de lo que viene detrás. */
{const _b=[0,1].map(()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);if(!m.has(k))m.set(k,rnd())}});
 for(let k=0;k<16;k++)rnd()} /* consume el mismo azar que las formas antiguas: lo que se genera después no cambia */
let semO=9137;const rOl=()=>(semO=semO*16807%2147483647)/2147483647;
/* une geometrías (sin índices) en una sola */
function unir(gs){const pos=[],col=[];let conColor=gs.every(g=>g.attributes.color);
  for(const g0 of gs){const g=g0.index?g0.toNonIndexed():g0;pos.push(...g.attributes.position.array);if(conColor)col.push(...g.attributes.color.array)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(conColor)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
const _Y=new THREE.Vector3(0,1,0),_D=new THREE.Vector3(),_Q=new THREE.Quaternion(),_M4=new THREE.Matrix4();
/* rama: cilindro de a (radio ra) a b (radio rb), con la corteza algo irregular */
/* rama: cilindro de a (radio ra) a b (radio rb). Se alarga un poco por los dos extremos para meterse en la
   pieza vecina (sin escalones), y la corteza se arruga con una función continua del ángulo y la altura, así que
   dos tramos seguidos casan en la junta */
function rama(a,b,ra,rb){_D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),ex=Math.max(ra,rb)*.5;
  const g=new THREE.CylinderGeometry(rb,ra,l+ex*2,8,3);const p=g.attributes.position,fase=semO%7;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),an=Math.atan2(z,x),f=1+.09*Math.sin(an*3+y*5+fase)+.05*Math.sin(an*5-y*3);p.setX(i,x*f);p.setZ(i,z*f)}
  _Q.setFromUnitVectors(_Y,_D.normalize());g.applyMatrix4(_M4.makeRotationFromQuaternion(_Q));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g}
/* grupos de hojas: icosaedro deformado, con la base algo aplastada y el envés más claro y plateado */
const HOJAS=[0,1,2].map(()=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,m=new Map(),c=[];
  for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);if(!m.has(k))m.set(k,.84+rOl()*.26);const s=m.get(k);
    let y=p.getY(i)*s;if(y<-.25)y=-.25+(y+.25)*.55;p.setXYZ(i,p.getX(i)*s,y,p.getZ(i)*s)}
  for(let i=0;i<p.count;i++){const y=p.getY(i),e=Math.max(0,Math.min(1,(.15-y)/.6)),t=Math.max(0,y-.5)*.12;c.push(1+e*.32-t,1+e*.42-t,1+e*.36-t*1.6)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g});
const MODELOS=[0,1,2,3,4,5,6,7].map(mi=>{
  const piezas=[],nb=mi%4===1||mi%4===3?3:2,inc=mi>=4?.26:.14,lean=[(rOl()-.5)*inc,(rOl()-.5)*inc],hf=.9+rOl()*.25;
  const p0=[0,0,0],p1=[lean[0]*.4,.5*hf,lean[1]*.4],p2=[lean[0],1.02*hf,lean[1]];
  piezas.push(rama(p0,p1,.44,.3),rama(p1,p2,.3,.25));
  /* raíces */
  for(let r=0;r<4;r++){const a=r/4*Math.PI*2+rOl()*.8,d=.42+rOl()*.12;piezas.push(rama([Math.cos(a)*d,-.02,Math.sin(a)*d],[Math.cos(a)*.08,.36,Math.sin(a)*.08],.1,.07))}
  const a0=rOl()*6.3,puntas=[];
  for(let b=0;b<nb;b++){const a=a0+b/nb*Math.PI*2+(rOl()-.5)*.6,d=.5+rOl()*.25,dx=Math.cos(a),dz=Math.sin(a);
    const m=[p2[0]+dx*d*.45,1.38+rOl()*.12,p2[2]+dz*d*.45],t=[p2[0]+dx*d,1.72+rOl()*.25,p2[2]+dz*d];
    piezas.push(rama(p2,m,.2,.15),rama(m,t,.15,.09));puntas.push(t)}
  /* copa: un grupo por brazo, uno central encima y relleno hasta seis */
  const cx=puntas.reduce((a,t)=>a+t[0],0)/nb*.4,cz=puntas.reduce((a,t)=>a+t[2],0)/nb*.4;
  const grupos=puntas.map(t=>({p:[t[0]*1.15,t[1]+.32,t[2]*1.15],s:[.82+rOl()*.18,.6+rOl()*.1,.82+rOl()*.18]}));
  grupos.push({p:[cx,2.12,cz],s:[1.1,.78,1.1]});
  while(grupos.length<6){const a=rOl()*6.3,d=.55+rOl()*.35;grupos.push({p:[cx+Math.cos(a)*d,1.95+rOl()*.45,cz+Math.sin(a)*d],s:[.62+rOl()*.15,.48+rOl()*.08,.62+rOl()*.15]})}
  grupos.forEach(g=>g.h=Math.floor(rOl()*3));
  /* aceitunas: repartidas por la cara exterior y baja de los grupos */
  const ol=Array.from({length:NO},(_,k)=>{const gi=k%grupos.length,g=grupos[gi],a=rOl()*6.28,e=rOl()*1-.55;
    return [g.p[0]+Math.cos(a)*Math.cos(e)*g.s[0]*.95,g.p[1]+Math.sin(e)*g.s[1]*.95,g.p[2]+Math.sin(a)*Math.cos(e)*g.s[2]*.95,gi]});
  /* dónde va la cinta de «olivo hecho»: en el tramo alto del tronco, centrada en su eje (que está ladeado)
     y con el radio del tronco ahí más el máximo de la rugosidad de la corteza */
  const tc=.615,cinta={y:.82*hf,x:lean[0]*(.4+.6*tc),z:lean[1]*(.4+.6*tc),r:(.3-.05*tc)*1.17+.012};
  return {tronco:unir(piezas),grupos,ol,cinta}});
/* acepta un color (número) o un material ya hecho: mantas, vallas y aceitunas del suelo le pasan un color */
const inst=(geo,c,n)=>{const m=new THREE.InstancedMesh(geo,typeof c==="number"?mat(c):c,n);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m};
const MAT_HOJA=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,flatShading:true,roughness:.9,metalness:0});
/* cada modelo tiene sus propias mallas, con tantas instancias como olivos lo usan (t.slot) */
T.forEach(t=>{t.mo=Math.floor(t.r*100)%MODELOS.length});const NMOD=MODELOS.map(()=>0);T.forEach(t=>{t.slot=NMOD[t.mo]++});
const troncoI=MODELOS.map((m,mi)=>inst(m.tronco,mat(0x6b5034),Math.max(1,NMOD[mi])));
const blobI=MODELOS.map((m,mi)=>[0,1,2,3,4,5].map(b=>inst(HOJAS[b%3],MAT_HOJA,Math.max(1,NMOD[mi]))));
const oliI=inst(new THREE.IcosahedronGeometry(.1,0),mat(0xffffff),NT*NO);
/* cinta de «olivo hecho» */
const cintaI=(()=>{const g=new THREE.CylinderGeometry(1,1,.16,10,1,true),m=new THREE.MeshStandardMaterial({color:0xffffff,flatShading:true,side:THREE.DoubleSide}),i=new THREE.InstancedMesh(g,m,NT);i.frustumCulled=false;scene.add(i);return i})();
const CINTA_COL=[0xf4f0e6,0xc8352a];
const CARGADO=1.6,PCARGADO=.05;
const TC=new THREE.Color();
const DP=new THREE.Object3D(),DC=new THREE.Object3D();DP.add(DC);
/* rasgos propios de cada olivo, fijos (salen de su número, sin azar): altura, anchura, grosor, inclinación
   y el tamaño de cada grupo de hojas. Así no hay dos iguales aunque compartan modelo */
const hashO=(i,k)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)};
T.forEach((t,i)=>{t.alto=.84+hashO(i,1)*.34;t.ancho=.84+hashO(i,2)*.36;t.grosor=.85+hashO(i,3)*.32;t.incX=(hashO(i,4)-.5)*.13;t.incZ=(hashO(i,5)-.5)*.13;t.gs=[0,1,2,3,4,5].map(b=>b>=3?.62+hashO(i,10+b)*.6:.82+hashO(i,10+b)*.34)});
function writeTree(i){const t=T[i];
  const v=VAR[t.zone],sh=v.shape,M=MODELOS[t.mo],an=t.ancho,al=t.alto;
  /* al golpearlo, el olivo entero (tronco, copa, aceitunas y cinta) se mece un poco desde la base, hacia un
     lado al azar; la copa se mueve algo más */
  if(t.shake>0){if(t.shDir===undefined)t.shDir=Math.random()*6.28}else t.shDir=undefined;
  const sa=t.shake>0?Math.sin(t.shake*42)*.035*Math.min(1,t.shake/.25):0,cx=Math.cos(t.shDir||0),sz=Math.sin(t.shDir||0);
  const gro=v.trunk*t.grosor;
  DP.position.set(t.x,t.y,t.z);DP.rotation.set(t.incX+sa*cx,t.r,t.incZ+sa*sz);DP.scale.setScalar(t.s);DC.position.set(0,0,0);DC.scale.set(gro,sh[1]*al,gro);DP.updateMatrixWorld(true);
  troncoI[t.mo].setMatrixAt(t.slot,DC.matrixWorld);
  {const c=M.cinta;DC.position.set(c.x*gro,c.y*sh[1]*al,c.z*gro);const rr=c.r*gro;if(t.done&&zoneOn(t.zone))DC.scale.set(rr,1/t.s,rr);else DC.scale.setScalar(.0001);DP.updateMatrixWorld(true);cintaI.setMatrixAt(i,DC.matrixWorld)}
  DP.rotation.x=t.incX+sa*cx*1.6;DP.rotation.z=t.incZ+sa*sz*1.6;
  for(let b=0;b<6;b++){const g=M.grupos[b],f=t.gs[b];DC.position.set(g.p[0]*sh[0]*an,g.p[1]*sh[1]*al,g.p[2]*sh[2]*an);DC.scale.set(g.s[0]*sh[0]*1.12*an*f,g.s[1]*sh[1]*1.1*al*f,g.s[2]*sh[2]*1.12*an*f);DP.updateMatrixWorld(true);
    blobI[t.mo][b].setMatrixAt(t.slot,DC.matrixWorld)}
  const gordo=t.cargado&&t.charge>.06?1.35:1;
  /* cada aceituna sigue a su grupo de hojas: si el grupo es más pequeño, se acerca a su centro */
  for(let k=0;k<NO;k++){const o=M.ol[k],g=M.grupos[o[3]],f=t.gs[o[3]],ox=g.p[0]+(o[0]-g.p[0])*1.12*f,oy=g.p[1]+(o[1]-g.p[1])*1.1*f,oz=g.p[2]+(o[2]-g.p[2])*1.12*f;
    DC.position.set(ox*sh[0]*an,oy*sh[1]*al,oz*sh[2]*an);DC.scale.setScalar(k<t.vis?v.os*gordo:.0001);DP.updateMatrixWorld(true);oliI.setMatrixAt(i*NO+k,DC.matrixWorld)}
  t.dirty=false;
}
function flushTrees(){cintaI.instanceMatrix.needsUpdate=true;troncoI.forEach(m=>m.instanceMatrix.needsUpdate=true);blobI.flat().forEach(b=>b.instanceMatrix.needsUpdate=true);oliI.instanceMatrix.needsUpdate=true}
/* carga guardada */
if(Array.isArray(S.ol)&&S.ol.length===NT)T.forEach((t,i)=>{t.charge=Math.max(0,Math.min(3,S.ol[i]/100));t.cargado=t.charge>abundancia(t.zone)*1.05});
T.forEach(t=>{t.vis=Math.min(NO,Math.ceil(t.charge*NO-.001));t.done=t.charge<.06});
for(let i=0;i<NT;i++){cintaI.setColorAt(i,TC.setHex(CINTA_COL[i%2]));const v=VAR[T[i].zone],tono=.92+((i*7919)%100)/100*.16;
  for(let b=0;b<6;b++){TC.setHex(v.leaf[b===3?1:b%3===0?0:2]).multiplyScalar(tono*(b===3?.96:1));blobI[T[i].mo][b].setColorAt(T[i].slot,TC)}
  for(let k=0;k<NO;k++)oliI.setColorAt(i*NO+k,TC.setHex(v.oli));writeTree(i)}
cintaI.instanceColor.needsUpdate=true;blobI.flat().forEach(b=>b.instanceColor.needsUpdate=true);oliI.instanceColor.needsUpdate=true;flushTrees();
function treeBlock(x,z,ex=0){for(const t of T){const r=.45*t.s*VAR[t.zone].trunk+ex;if(Math.abs(t.x-x)<r&&Math.abs(t.z-z)<r&&(t.x-x)**2+(t.z-z)**2<r*r)return true}return false}
/* amanecer: todos los olivos vuelven a estar cargados y unos pocos amanecen «cargados» de más */
function rellenarOlivos(){for(const t of T){t.cargado=Math.random()<PCARGADO;t.charge=(t.cargado?CARGADO:1)*abundancia(t.zone);t.dirty=true}}
const guardarOlivos=()=>T.map(t=>Math.round(t.charge*100));
/* kilos que quedan hoy en los olivos de tus parcelas */
const kgEnOlivos=()=>{let k=0;for(const t of T)if(zoneOn(t.zone))k+=t.charge*ocap(t)*kgOf(t.zone);return k};
