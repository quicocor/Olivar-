/* Olivar: la campaña · Aceitunas en el suelo: aparición, calidad y pudrición */
/* ================= RECOGIDA (instanciada) ================= */
const ROTC=new THREE.Color(0x3a2e24);const pq=new Float32Array(2500),pt=new Float32Array(2500),pcol=new Uint32Array(2500),DULL=new THREE.Color(0x6a5a48);
const lifeOf=i=>pcol[i]===0xffc83a?240:pq[i]>=.99?120:100,ROT=20;
const qOf=i=>pq[i]>=.99?(pt[i]<15?1:Math.max(.55,1-(pt[i]-15)*.01)):Math.max(.45,pq[i]-pt[i]*.005);
const pm=new Uint8Array(2500),pmT=new Float32Array(2500),pg=new Float32Array(2500);const MAXP=2500,pick=inst(new THREE.IcosahedronGeometry(.16,0),0xffffff,MAXP),psz=new Float32Array(MAXP).fill(1);let pCount=0;
const pa=new Uint8Array(MAXP),px=new Float32Array(MAXP),py=new Float32Array(MAXP),pz=new Float32Array(MAXP),vx=new Float32Array(MAXP),vy=new Float32Array(MAXP),vz=new Float32Array(MAXP),pv=new Float32Array(MAXP),pr=new Uint8Array(MAXP);
/* giro de cada aceituna (vuelca al caer, rueda al rodar y se queda quieta) y botes que le quedan.
   pr: 0 en el aire, 2 rodando por el suelo, 1 quieta */
const prx=new Float32Array(MAXP),pry=new Float32Array(MAXP),pbo=new Uint8Array(MAXP),prt=new Float32Array(MAXP);
D.rotation.set(0,0,0);D.scale.setScalar(.0001);D.position.set(0,-50,0);D.updateMatrix();for(let i=0;i<MAXP;i++){pick.setMatrixAt(i,D.matrix);pick.setColorAt(i,TC.setHex(0x3b2340))}
let pNext=0;
function spawn(x,y,z,val,col,sz,q0=1){let i=-1;for(let k=0;k<MAXP;k++){const j=(pNext+k)%MAXP;if(!pa[j]){i=j;break}}if(i<0)i=pNext;pNext=(i+1)%MAXP;
  const a=Math.random()*6.28,s=1.5+Math.random()*2.5;pa[i]=1;pr[i]=0;px[i]=x;py[i]=y;pz[i]=z;vx[i]=Math.cos(a)*s;vz[i]=Math.sin(a)*s;vy[i]=2+Math.random()*2.5;prx[i]=Math.random()*6.28;pry[i]=Math.random()*6.28;pbo[i]=1;prt[i]=0;pv[i]=val;pm[i]=0;psz[i]=sz||1;pq[i]=q0;pt[i]=0;pcol[i]=col||0x3b2340;pick.setColorAt(i,TC.setHex(pcol[i]).lerp(DULL,Math.min(1,(1-q0)*1.6)));pick.instanceColor.needsUpdate=true}

/* al amanecer los tordos se comen la aceituna que quedó en el suelo (las mantas conservan la suya) */
function limpiarSuelo(){let kg=0;
  for(let i=0;i<MAXP;i++){if(!pa[i])continue;kg+=pv[i];pa[i]=0;pm[i]=0;D.position.set(0,-50,0);D.rotation.set(0,0,0);D.scale.setScalar(.0001);D.updateMatrix();pick.setMatrixAt(i,D.matrix)}
  pick.instanceMatrix.needsUpdate=true;
  if(kg>=1){log(`Al amanecer, los tordos se dieron un festín con la aceituna del suelo: ${fmt(kg)} kg perdidos.`);flash(`Los tordos se comieron ${fmt(kg)} kg de aceituna del suelo`)}
  return kg}
