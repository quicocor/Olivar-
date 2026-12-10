/* Olivar: la campaña · Mantas bajo los olivos */
/* ================= MANTAS ================= */
const SMOKE=[];for(let i=0;i<10;i++){const m=mesh(new THREE.IcosahedronGeometry(.5,0),0xeeeeee,ALMP.x-2.9,-50,ALMP.z+1.3,false);m.material=m.material.clone();m.material.transparent=true;scene.add(m);SMOKE.push({m,t:i/10*4})}
const MAXM=80,mantaI=inst(new THREE.CylinderGeometry(1,1,.04,14),0x3f7a4a,MAXM),pileI=inst(new THREE.IcosahedronGeometry(1,1),0x3b2340,MAXM);mantaI.castShadow=false;
const mRate=t=>.16*kgOf(t.zone),mMax=t=>20*kgOf(t.zone);
/* la manta recoge lo que su olivo suelta solo: se llena a costa de la cosecha del día de ese árbol */
function llenarMantas(seg){S.mantas.forEach((m,j)=>{const t=T[m.t],mx=mMax(t);if(m.kg>=mx||t.charge<=0)return;
  const kgO=ocap(t)*kgOf(t.zone),dc=Math.min(t.charge,Math.min(mx-m.kg,mRate(t)*seg)/kgO);t.charge-=dc;m.kg+=dc*kgO;writeManta(j)});flushM()}
const freeTrees=()=>T.filter(t=>zoneOn(t.zone)&&!t.manta);
function hideM(j){D.position.set(0,-50,0);D.rotation.set(0,0,0);D.scale.setScalar(.0001);D.updateMatrix();mantaI.setMatrixAt(j,D.matrix);pileI.setMatrixAt(j,D.matrix)}
function writeManta(j){const m=S.mantas[j],t=T[m.t];D.rotation.set(0,0,0);D.position.set(t.x,t.y+.12,t.z);D.scale.set(1.9*t.s,1,1.9*t.s);D.updateMatrix();mantaI.setMatrixAt(j,D.matrix);
  const f=Math.min(1,m.kg/mMax(t));if(f<.02)D.scale.setScalar(.0001);else{D.position.set(t.x+.7*t.s,t.y+.12,t.z+.5*t.s);D.scale.set(.8*t.s*Math.sqrt(f)+.15,.3*f+.05,.6*t.s*Math.sqrt(f)+.12)}
  D.updateMatrix();pileI.setMatrixAt(j,D.matrix)}
const flushM=()=>{mantaI.instanceMatrix.needsUpdate=pileI.instanceMatrix.needsUpdate=true};
function placeManta(announce){const f=freeTrees();if(!f.length)return;const t=f[Math.floor(Math.random()*f.length)],m={t:T.indexOf(t),kg:0};
  S.mantas.push(m);t.manta=m;writeManta(S.mantas.length-1);flushM();
  if(announce){log(`Manta nueva bajo un olivo de ${ZONES[t.zone].n.toLowerCase()}.`);flash(`Manta colocada en ${ZONES[t.zone].n}: búscala en el minimapa`)}}
for(let j=0;j<MAXM;j++)hideM(j);
S.mantas=S.mantas.filter(m=>T[m.t]&&zoneOn(T[m.t].zone));S.mantas.forEach((m,j)=>{T[m.t].manta=m;writeManta(j)});
while(S.mantas.length<lvl('mantas')&&freeTrees().length)placeManta(false);
flushM();
