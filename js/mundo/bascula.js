/* Olivar: la campaña · Báscula de la cooperativa
   Plataforma de acero con marco de hormigón, bolardos, caseta encalada con ventanilla, pantalla de
   pesada y cartel. Abre de 6:00 a 20:00: de noche baja la persiana y cuelga el cartel de «Cerrado». */
const BASC=(()=>{
  const by=H(BAS.x,BAS.z),g=new THREE.Group();g.position.set(BAS.x,by,BAS.z);scene.add(g);
  const add=(geo,col,x,y,z,sh=true)=>{const m=mesh(geo,col,x,y,z,sh);g.add(m);return m};
  /* rótulos pintados en un lienzo */
  const rotulo=(txt,fondo,tinta,w=256,h=96,tam=54)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
    const pinta=()=>{x.fillStyle=fondo;x.fillRect(0,0,w,h);x.strokeStyle=tinta;x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.fillStyle=tinta;x.font=`800 ${tam}px Fraunces, Georgia, serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+3,w-34);};pinta();
    const t=new THREE.CanvasTexture(c);
    /* la fuente llega de la red: cuando esté, se vuelve a pintar el rótulo */
    if(document.fonts&&document.fonts.load)document.fonts.load(`800 ${tam}px Fraunces`).then(()=>{pinta();t.needsUpdate=true}).catch(()=>{});return new THREE.MeshStandardMaterial({map:t,roughness:.9})};
  /* marco de hormigón y plataforma de acero con chapa estriada */
  add(box(4.2,.22,4.2),0xb8b2a6,0,.11,0);
  const plat=new THREE.Group();g.add(plat);
  plat.add(mesh(box(3.4,.12,3.4),0x6e757a,0,.26,0));
  for(let i=0;i<9;i++)plat.add(mesh(box(3.2,.03,.08),0x868e93,0,.335,-1.5+i*.375,false));
  plat.add(mesh(box(3.5,.04,.12),0xe2ab25,0,.3,1.72,false),mesh(box(3.5,.04,.12),0xe2ab25,0,.3,-1.72,false),mesh(box(.12,.04,3.5),0xe2ab25,1.72,.3,0,false),mesh(box(.12,.04,3.5),0xe2ab25,-1.72,.3,0,false));
  /* bolardos amarillos y negros en las esquinas exteriores */
  [[1.95,1.95],[1.95,-1.95]].forEach(([x,z])=>{for(let k=0;k<4;k++)add(new THREE.CylinderGeometry(.13,.13,.22,10),k%2?0x222222:0xe2ab25,x,.33+k*.22,z);solid(BAS.x+x-.15,BAS.x+x+.15,BAS.z+z-.15,BAS.z+z+.15)});
  /* caseta encalada al oeste, con la ventanilla mirando a la plataforma */
  const cx=-3.2;add(box(2,2.4,2.8),CAL,cx,1.2,0);add(box(2.06,.5,2.86),ALB,cx,.25,0);
  const tej=add(box(2.6,.16,3.4),TEJA,cx,2.55,0);tej.rotation.z=.12;
  add(box(.08,.9,1.2),0x2a2a2a,cx+1.02,1.45,.2);add(box(.3,.1,1.4),ALB,cx+1.12,.98,.2);add(box(.06,2,.85),MAD,cx+1.02,1,-.95);
  const persiana=add(box(.1,.95,1.25),0x9a6a3a,cx+1.07,1.45,.2);persiana.visible=false;
  /* pantalla de la pesada junto a la ventanilla */
  const panMat=new THREE.MeshStandardMaterial({color:0x0f1a10,emissive:new THREE.Color(0x4cff6a),emissiveIntensity:.25,roughness:.6});
  const pan=new THREE.Mesh(box(.06,.36,.8),panMat);pan.position.set(cx+1.05,2.05,.2);g.add(pan);
  /* cartel de la cooperativa sobre el tejado y cartel de abierto/cerrado */
  const cartel=new THREE.Mesh(box(.08,.5,2.4),[rotulo('BÁSCULA','#f4ecd6','#5a3d27',512,96,62),mat(MAD),mat(MAD),mat(MAD),mat(MAD),mat(MAD)]);
  cartel.position.set(cx+1.1,2.95,0);g.add(cartel);g.add(mesh(box(.06,.5,.06),MAD,cx+1.05,2.7,-1),mesh(box(.06,.5,.06),MAD,cx+1.05,2.7,1));
  const abierto=rotulo('ABIERTO','#2e6b4f','#f4f0e6'),cerrado=rotulo('CERRADO','#a2412c','#f4f0e6');
  const letrero=new THREE.Mesh(box(.04,.34,.9),[abierto,mat(MAD),mat(MAD),mat(MAD),mat(MAD),mat(MAD)]);letrero.position.set(cx+1.09,.62,.2);g.add(letrero);
  solid(BAS.x+cx-1,BAS.x+cx+1,BAS.z-1.4,BAS.z+1.4);
  return {g,plat,persiana,panMat,letrero,abierto,cerrado,dip:0,open:null};
})();
const basculaAbierta=()=>S.clock<960;
let basAviso=false;
/* se llama en cada fotograma: persiana, letrero, pantalla y el hundimiento al pesar */
function basculaTick(dt){
  const ab=basculaAbierta();
  if(ab!==BASC.open){BASC.open=ab;BASC.persiana.visible=!ab;BASC.letrero.material[0]=ab?BASC.abierto:BASC.cerrado;BLAB[0].el.innerHTML=ab?'<b>Báscula</b>vende aquí':'<b>Báscula</b>cerrada hasta las 6:00'}
  BASC.panMat.emissiveIntensity=ab?(BASC.dip>0?1.2:.35):0;
  if(BASC.dip>0){BASC.dip-=dt;BASC.plat.position.y=-Math.sin(Math.min(1,BASC.dip/.5)*Math.PI)*.05}else BASC.plat.position.y=0;
}
