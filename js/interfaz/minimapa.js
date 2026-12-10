/* Olivar: la campaña · Minimapa */
/* ================= MINIMAPA ================= */
const mc=$('mini').getContext('2d');
const MX=x=>(MAPA-x)/(2*MAPA)*280,MZ=z=>(MAPA-z)/(2*MAPA)*280;
function drawMini(){
  mc.clearRect(0,0,280,280);
  const rect=(z,x0,x1,z0,z1)=>{mc.fillStyle='#'+ZONES[z].col.toString(16).padStart(6,'0');mc.fillRect(MX(x1),MZ(z1),MX(x0)-MX(x1),MZ(z0)-MZ(z1));if(!zoneOn(z)){mc.fillStyle='#2b2b2bb0';mc.fillRect(MX(x1),MZ(z1),MX(x0)-MX(x1),MZ(z0)-MZ(z1))}};
  rect('ladera',-MAPA,MAPA,ZB,MAPA);rect('llanos',-MAPA,MAPA,-MAPA,-ZB);rect('vega',ZB,MAPA,-ZB,ZB);rect('cerro',-MAPA,-ZB,-ZB,ZB);rect('abuelo',-ZB,ZB,-ZB,ZB);
  mc.fillStyle='#5fa2b8';mc.fillRect(MX(102),0,MX(98)-MX(102),280);
  mc.strokeStyle='#b8966a';mc.lineWidth=3;mc.beginPath();for(let z=PLAZA-6;z<=MAPA;z+=6){mc.lineTo(MX(caminoX(z)),MZ(z))}mc.stroke();mc.beginPath();for(let z=-PLAZA+6;z>=-MAPA;z-=6){mc.lineTo(MX(caminoX(z)),MZ(z))}mc.stroke();
  mc.beginPath();for(let x=PLAZA-6;x<=MAPA;x+=6){mc.lineTo(MX(x),MZ(caminoZ(x)))}mc.stroke();mc.beginPath();for(let x=-PLAZA+6;x>=-MAPA;x-=6){mc.lineTo(MX(x),MZ(caminoZ(x)))}mc.stroke();
  /* olivos: verdes con aceituna, grises si están pelados hoy, dorados si amanecieron cargados */
  for(const t of T)if(zoneOn(t.zone)){mc.fillStyle=t.cargado&&t.charge>.06?'#f0c419':t.charge<.06?'#8a8370aa':'#3d4821aa';const s=t.cargado&&t.charge>.06?4:2;mc.fillRect(MX(t.x)-s/2,MZ(t.z)-s/2,s,s)}
  mc.fillStyle='#d8c8a2';mc.beginPath();mc.arc(MX(0),MZ(0),MX(-PLAZA)-MX(0),0,7);mc.fill();
  mc.fillStyle='#f6f2e8';COL.forEach(c=>{if(c.on)mc.fillRect(MX(c.x1),MZ(c.z1),MX(c.x0)-MX(c.x1),MZ(c.z0)-MZ(c.z1))});
  mc.fillStyle='#3f7a4a';S.mantas.forEach(m=>{const t=T[m.t];if(t)mc.fillRect(MX(t.x)-3,MZ(t.z)-3,6,6)});
  if(has('almazara')){mc.fillStyle='#8a9a2a';mc.beginPath();mc.arc(MX(MILL.x),MZ(MILL.z),6,0,7);mc.fill()}
  mc.fillStyle='#e2ab25';mc.beginPath();mc.arc(MX(BAS.x),MZ(BAS.z),6,0,7);mc.fill();
  mc.fillStyle='#fff';crew.forEach(c=>{mc.beginPath();mc.arc(MX(c.x),MZ(c.z),3.5,0,7);mc.fill()});
  mc.fillStyle='#e07a1f';sweepers.forEach(m=>mc.fillRect(MX(m.x)-4,MZ(m.z)-4,8,8));mc.fillStyle='#ffd23a';harvs.forEach(m=>mc.fillRect(MX(m.x)-5,MZ(m.z)-5,10,10));
  if(has('bici')&&!enBici){mc.fillStyle='#3a7bd5';mc.strokeStyle='#fff';mc.lineWidth=2;mc.beginPath();mc.arc(MX(S.bix),MZ(S.biz),5,0,7);mc.fill();mc.stroke()}
  if(has('tractor')&&!riding){mc.fillStyle='#b5352a';mc.strokeStyle='#fff';mc.lineWidth=2;mc.fillRect(MX(S.trx)-6,MZ(S.trz)-6,12,12);mc.strokeRect(MX(S.trx)-6,MZ(S.trz)-6,12,12)}
  const x=MX(P.x),y=MZ(P.z),a=Math.atan2(-Math.cos(P.yaw),-Math.sin(P.yaw));
  mc.save();mc.translate(x,y);mc.rotate(a);mc.fillStyle='#b5352a';mc.strokeStyle='#fff';mc.lineWidth=3;mc.beginPath();mc.moveTo(14,0);mc.lineTo(-9,-9);mc.lineTo(-4,0);mc.lineTo(-9,9);mc.closePath();mc.stroke();mc.fill();mc.restore();
  mc.strokeStyle='#ffffffaa';mc.lineWidth=4;mc.strokeRect(2,2,276,276);
}
