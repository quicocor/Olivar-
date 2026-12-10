/* Olivar: la campaña · Cortijo, báscula, tienda, cochera, almazara y colisiones */
/* cortijo: patio, casa, ala, torre, báscula y tienda */
const BAS={x:-15,z:1},SHOP={x:9,z:-13},COL=[];
const Y0=1.5,CAL=0xf6f2e8,ALB=0xd9a441,TEJA=0xb9583a,VERDE=0x2e6b4f,MAD=0x6b4a2c;
function solid(x0,x1,z0,z1,tag){const c={x0,x1,z0,z1,tag,on:true};COL.push(c);return c}
let CURP=null;function blk(w,h,d,col,x,y,z,parent){const m=mesh(box(w,h,d),col,x,y,z);(parent||CURP||scene).add(m);return m}
/* teja árabe: medio cilindro (se instancia en hileras a lo largo de cada faldón) */
const TEJA_G=(()=>{const g=new THREE.CylinderGeometry(.12,.12,1,6,1,true,0,Math.PI);g.rotateZ(Math.PI/2);return g})();
const TEJA_M=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true,side:THREE.DoubleSide});
const TEJAS_C=[0xb9583a,0xa94e33,0xc2643f,0xb25035,0x9e4a30];
function gable(x,y,z,W,Dd,rh,alongX,parent){
  const g=new THREE.Group();g.position.set(x,y,z);if(alongX)g.rotation.y=Math.PI/2;
  const sh=new THREE.Shape();sh.moveTo(-Dd/2,0);sh.lineTo(Dd/2,0);sh.lineTo(0,rh);sh.closePath();
  const pg=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false});pg.translate(0,0,-W/2);
  const pm=new THREE.Mesh(pg,mat(CAL));pm.castShadow=pm.receiveShadow=true;g.add(pm);
  const ang=Math.atan2(rh,Dd/2),L=Math.hypot(rh,Dd/2)+.45;
  /* base oscura del faldón (se ve entre hileras) y hileras de tejas, cada una de un tono */
  [-1,1].forEach(s=>{const m=mesh(box(L,.12,W+.5),0x7e3b28,s*Dd/4,rh/2+.04,0);m.rotation.z=-s*ang;g.add(m)});
  const filas=Math.ceil((W+.5)/.25),im=new THREE.InstancedMesh(TEJA_G,TEJA_M,filas*2),D=new THREE.Object3D(),C=new THREE.Color();let n=0;
  [-1,1].forEach(s=>{for(let k=0;k<filas;k++){const zz=-(W+.5)/2+.125+k*.25;
    D.position.set(s*Dd/4+.1*s*Math.sin(ang),rh/2+.04+.1*Math.cos(ang),zz);  /* sobre el faldón, apoyada en su normal */D.rotation.set(0,0,-s*ang);D.scale.set(L,1,1);D.updateMatrix();im.setMatrixAt(n,D.matrix);
    C.setHex(TEJAS_C[(k*7+(s>0?3:0))%5]);im.setColorAt(n,C);n++}});
  im.castShadow=im.receiveShadow=true;g.add(im);
  /* caballete: tejas cumbreras a lo largo de la cima */
  const cum=new THREE.Mesh(TEJA_G,mat(0x9c4a30));cum.scale.set(W+.55,1.3,1.3);cum.rotation.y=Math.PI/2;cum.position.y=rh+.06;cum.castShadow=true;g.add(cum);
  /* alero: canecillos de madera bajo el borde de las tejas */
  [-1,1].forEach(s=>{for(let k=0;k<Math.floor(W/.6);k++){const c=mesh(box(.12,.1,.3),0x5a3d24,s*(Dd/2+.12),-.02,-W/2+.3+k*.6,false);c.rotation.y=Math.PI/2;g.add(c)}});
  (parent||scene).add(g);return g}
/* building: caja encalada con zócalo de albero y tejado a dos aguas */
function building(x0,x1,z0,z1,h,alongX,rh){
  const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  blk(w,h,d,CAL,cx,Y0+h/2,cz);blk(w+.08,.6,d+.08,ALB,cx,Y0+.3,cz);
  blk(w+.22,.16,d+.22,0xe9e2d2,cx,Y0+h-.08,cz);blk(w+.3,.08,d+.3,ALB,cx,Y0+h-.2,cz);           /* cornisa y moldura */
  [[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(([xx,zz])=>blk(.3,h-.6,.3,ALB,xx,Y0+.6+(h-.6)/2,zz)); /* esquinas de albero */
  /* desconchones: la cal se ha caído y asoma el ladrillo */
  [[.23,.31],[.71,.55],[.46,.22]].forEach(([fx,fy],i)=>{const ww=.5+((i*37)%5)*.08,hh=.3+((i*13)%4)*.06,col=i%2?0xb8775a:0xa86a4e;
    if(alongX)blk(ww,hh,.03,col,x0+w*fx,Y0+.8+(h-1.4)*fy,(i%2?z1+.012:z0-.012));else blk(.03,hh,ww,col,(i%2?x1+.012:x0-.012),Y0+.8+(h-1.4)*fy,z0+d*fx)});
  gable(cx,Y0+h,cz,alongX?w:d,alongX?d:w,rh,alongX);solid(x0,x1,z0,z1)}
/* ventana con marco encalado, cruz de madera, postigos verdes de lamas, alféizar de albero y, si es grande
   (planta baja), reja de hierro saliente. Algunas llevan una maceta de geranios. n = normal (+x,-x,+z,-z) */
let NVENT=0;
function win(x,y,z,n,big){const hw=big?.55:.4,hh=big?.8:.6,o=.04;NVENT++;
  const along=n==='x+'||n==='x-',sgn=n.endsWith('+')?1:-1;
  const mk=(w,hgt,col,dx,dy,depth,off=o)=>along?blk(depth,hgt,w,col,x+sgn*off,y+dy,z+dx):blk(w,hgt,depth,col,x+dx,y+dy,z+sgn*off);
  mk(hw*2,hh*2,0x2a2a2a,0,0,.04,.01);                                                     /* cristal (de noche se enciende) */
  mk(.05,hh*2,MAD,0,0,.06,.03);mk(hw*2,.05,MAD,0,hh*.15,.06,.03);                           /* cruz */
  mk(hw*2+.18,.09,0xeee8da,0,hh+.045,.1,.05);mk(.09,hh*2,0xeee8da,-hw-.045,0,.1,.05);mk(.09,hh*2,0xeee8da,hw+.045,0,.1,.05); /* marco */
  [-1,1].forEach(sd=>{const cx=sd*hw*1.45;mk(hw*.9,hh*2,VERDE,cx,0,.07,.06);
    for(let k=0;k<5;k++)mk(hw*.78,.03,0x24553f,cx,-hh+hh*.2+k*hh*.4,.03,.11)});            /* postigos con lamas */
  mk(hw*2+.3,.12,ALB,0,-hh-.06,.2,.08);                                                     /* alféizar */
  if(big){const R=0x232323,sal=.2;mk(hw*2+.2,.05,R,0,hh+.02,.04,sal);mk(hw*2+.2,.05,R,0,-hh+.05,.04,sal);
    for(let k=0;k<6;k++)mk(.03,hh*2,R,-hw+k*(hw*2/5),0,.03,sal);mk(hw*2+.2,.03,R,0,0,.03,sal);
    [-1,1].forEach(sd=>mk(.05,hh*2+.05,R,sd*(hw+.1),0,.04,sal-.08))}                       /* reja */
  else if(NVENT%3===1){mk(.26,.2,0x3a6ea8,hw*.45,-hh+.04,.18,.2);mk(.3,.18,0xd6283c,hw*.45,-hh+.22,.2,.22);mk(.2,.12,0x3f6b2e,hw*.45-.12,-hh+.18,.16,.2)} /* maceta */
}
/* puerta de dos hojas de tablones con clavos, jambas y dintel de albero, escalón de piedra y aldaba */
function door(x,z,n,w,h){const along=n==='x+'||n==='x-',sgn=n.endsWith('+')?1:-1;
  const mk=(ww,hh,col,dx,dy,depth,off)=>along?blk(depth,hh,ww,col,x+sgn*off,Y0+dy,z+dx):blk(ww,hh,depth,col,x+dx,Y0+dy,z+sgn*off);
  mk(w,h,0x5a3c22,0,h/2,.08,.04);
  for(let k=0;k<Math.round(w/.2);k++)mk(.025,h-.1,0x3e2a17,-w/2+.2+k*.2,h/2,.02,.09);          /* juntas de los tablones */
  mk(.04,h,0x2e1f12,0,h/2,.03,.09);                                                          /* separación de las hojas */
  for(let r=0;r<4;r++)for(let c=0;c<4;c++)mk(.04,.04,0x1c1c1c,-w/2+w*(c+.5)/4,.3+r*(h-.6)/3,.03,.1); /* clavos */
  [-1,1].forEach(sd=>mk(.22,h+.1,ALB,sd*(w/2+.11),(h+.1)/2,.12,.05));mk(w+.66,.3,ALB,0,h+.15,.14,.05); /* jambas y dintel */
  mk(w+.4,.12,0x9a948a,0,.06,.4,.2);                                                         /* escalón */
  const ar=mesh(new THREE.TorusGeometry(.07,.015,4,10),0x2b2b2b,0,0,0,false);
  if(along){ar.position.set(x+sgn*.13,Y0+h*.55,z+.18);ar.rotation.y=Math.PI/2}else ar.position.set(x+.18,Y0+h*.55,z+sgn*.13);(CURP||scene).add(ar)}
function wall(x0,x1,z0,z1,h){const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  blk(w,h,d,CAL,cx,Y0+h/2,cz);blk(w+.06,.5,d+.06,ALB,cx,Y0+.25,cz);blk(w+.2,.14,d+.2,TEJA,cx,Y0+h+.07,cz);solid(x0,x1,z0,z1)}
/* casa principal (dos plantas) */
building(2,12,9.5,13.5,4.4,true,1.5);
[3.6,5.4,8.6,10.4].forEach(x=>{win(x,Y0+3.2,9.5,'z-');win(x,Y0+3.2,13.5,'z+')});
[3.6,10.4].forEach(x=>win(x,Y0+1.4,9.5,'z-',true));[4.5,9.5].forEach(x=>win(x,Y0+1.4,13.5,'z+'));
door(7,9.5,'z-',1.4,2.4);blk(1.8,.12,.9,ALB,7,Y0+3.1,9.1);
blk(.7,1.8,.7,CAL,4,Y0+5.6,12.2);blk(.85,.2,.85,TEJA,4,Y0+6.55,12.2);
/* ala este (cuadras y almacén) */
building(12,15,3.5,9.5,3,false,1.1);
[4.4,8.6].forEach(z=>{win(12,Y0+1.6,z,'x-');win(15,Y0+1.6,z,'x+')});door(12,6.5,'x-',1.8,2.3);
/* torre palomar */
blk(2,6.6,2,CAL,1,Y0+3.3,12);blk(2.08,.6,2.08,ALB,1,Y0+.3,12);
{const r=mesh(new THREE.ConeGeometry(1.75,1.3,4),TEJA,1,Y0+7.25,12);r.rotation.y=Math.PI/4;scene.add(r)}
[[1,11,'z-'],[0,12,'x-'],[1,13,'z+']].forEach(([x,z,n])=>win(x,Y0+5.4,z,n));solid(0,2,11,13);
/* palomar: agujeros de las palomas en lo alto de la torre, cornisa y veleta con gallo */
for(let r=0;r<2;r++)for(let c=0;c<4;c++){blk(.14,.16,.04,0x1e1a16,.4+c*.4,Y0+6.15+r*.28,10.98);blk(.04,.16,.14,0x1e1a16,-.02,Y0+6.15+r*.28,11.4+c*.4)}
blk(2.24,.14,2.24,0xe9e2d2,1,Y0+6.62,12);
blk(.04,1,.04,0x2b2b2b,1,Y0+8.3,12);blk(.6,.03,.03,0x2b2b2b,1,Y0+8.1,12);blk(.03,.03,.6,0x2b2b2b,1,Y0+8.1,12);
{const gallo=new THREE.Shape();gallo.moveTo(-.22,0);gallo.lineTo(.2,0);gallo.lineTo(.26,.18);gallo.lineTo(.12,.12);gallo.lineTo(.05,.3);gallo.lineTo(-.1,.22);gallo.lineTo(-.22,.1);gallo.closePath();
 const gm=new THREE.Mesh(new THREE.ExtrudeGeometry(gallo,{depth:.02,bevelEnabled:false}),mat(0x2b2b2b));gm.position.set(1,Y0+8.8,12);gm.rotation.y=.6;scene.add(gm)}
/* muros del patio con portón en arco */
wall(2,5.6,3.3,3.7,2.1);wall(8.4,12,3.3,3.7,2.1);wall(1.8,2.2,3.7,9.5,2.1);
/* portón de entrada: arco de medio punto encalado, con rosca de albero y tejadillo */
{/* el contorno rodea el hueco (sin agujeros sueltos, que tocaban el suelo y rompían la geometría) */
 const A=new THREE.Shape();A.moveTo(-1.9,0);A.lineTo(-1.4,0);A.lineTo(-1.4,2.3);A.absarc(0,2.3,1.4,Math.PI,0,true);A.lineTo(1.4,0);A.lineTo(1.9,0);A.lineTo(1.9,4);A.lineTo(-1.9,4);A.closePath();
 const ag=new THREE.ExtrudeGeometry(A,{depth:.6,bevelEnabled:false,curveSegments:14});ag.translate(0,0,-.3);
 const am=new THREE.Mesh(ag,mat(CAL));am.position.set(7,Y0,3.5);am.castShadow=am.receiveShadow=true;scene.add(am);
 const R=new THREE.Shape();R.absarc(0,2.3,1.62,0,Math.PI,false);R.lineTo(-1.41,2.3);R.absarc(0,2.3,1.41,Math.PI,0,true);R.lineTo(1.62,2.3);
 /* rosca de albero: un anillo fino en cada cara del arco (no atraviesa el muro, así no hay caras superpuestas) */
 const rg=new THREE.ExtrudeGeometry(R,{depth:.035,bevelEnabled:false,curveSegments:14});
 [-1,1].forEach(sd=>{const rm=new THREE.Mesh(rg,mat(ALB));rm.position.set(7,Y0,3.5+sd*.3+(sd<0?-.035:0));scene.add(rm)});
 blk(4.2,.16,.95,0x7e3b28,7,Y0+4.08,3.5);
 {const im=new THREE.InstancedMesh(TEJA_G,TEJA_M,17),D=new THREE.Object3D(),C=new THREE.Color();for(let k=0;k<17;k++){D.position.set(5+k*.25,Y0+4.21,3.5);D.rotation.set(0,Math.PI/2,0);D.scale.set(1.05,1,1);D.updateMatrix();im.setMatrixAt(k,D.matrix);im.setColorAt(k,C.setHex(TEJAS_C[k%5]))}im.castShadow=true;scene.add(im)}
 [-1,1].forEach(sd=>blk(.52,.5,.66,ALB,7+sd*1.65,Y0+.25,3.5))}
solid(5.1,5.6,3.2,3.8);solid(8.4,8.9,3.2,3.8);
/* patio: suelo, pozo, peral, macetas, buganvilla y banco */
blk(10,.06,6,0x8f8676,7,Y0+.03,6.6).castShadow=false; /* mortero entre los cantos */
scene.add(mesh(new THREE.CylinderGeometry(.6,.65,.8,10),CAL,4.6,Y0+.4,6.6),mesh(new THREE.CylinderGeometry(.5,.5,.05,10),0x2c4a5a,4.6,Y0+.79,6.6,false));
blk(.08,1.4,.08,MAD,4.1,Y0+1.4,6.6);blk(.08,1.4,.08,MAD,5.1,Y0+1.4,6.6);blk(1.2,.1,.1,MAD,4.6,Y0+2.1,6.6);solid(3.9,5.3,5.9,7.3);
/* el peral del abuelo: tronco algo torcido, copa alta y estrecha con la hoja ya amarilleando (noviembre),
   alguna pera rezagada y hojas caídas en el empedrado */
const PERAL={x:9.8,z:6.2};
{const g=new THREE.Group();g.position.set(PERAL.x,Y0,PERAL.z);scene.add(g);
 const tr=mesh(new THREE.CylinderGeometry(.09,.15,1.9,7),0x5b4636,0,.95,0);tr.rotation.z=.06;g.add(tr);
 [[.5,.35],[-.45,-.6]].forEach(([rz,ry])=>{const r=mesh(new THREE.CylinderGeometry(.04,.07,1,6),0x5b4636,0,0,0);r.position.set(Math.sin(rz)*.35,1.75,0);r.rotation.set(0,ry,rz);g.add(r)});
 let se=19;const rr=()=>(se=se*16807%2147483647)/2147483647;
 const HOJ=[0x5f7d34,0x6f8a38,0x8f9438,0xb39a36,0xc9a23a];
 [[0,2.3,0,.95,1.25],[.35,2.9,.1,.7,1.1],[-.3,2.75,-.15,.72,1.05],[.1,3.35,-.05,.55,.95],[-.15,1.95,.3,.6,.8],[.4,2.2,-.35,.55,.8]].forEach(([x,y,z,r,sy],i)=>{
   const m=mesh(new THREE.IcosahedronGeometry(r,1),HOJ[i%5],x,y,z);m.scale.set(1,sy,1);g.add(m)});
 for(let i=0;i<6;i++){const a=i*1.1+.3,y=1.8+rr()*1.2,R=.75+rr()*.2;
   const pe=mesh(new THREE.IcosahedronGeometry(.065,1),0xc8c04a,Math.cos(a)*R,y,Math.sin(a)*R,false);pe.scale.set(1,1.4,1);g.add(pe);
   g.add(mesh(box(.012,.05,.012),0x4a3524,Math.cos(a)*R,y+.11,Math.sin(a)*R,false))}
 for(let i=0;i<14;i++){const a=rr()*6.3,R=.4+rr()*1.4,h=mesh(box(.09,.008,.06),[0xc9a23a,0xb39a36,0x9a7a2e][i%3],Math.cos(a)*R,.07,Math.sin(a)*R,false);h.rotation.y=rr()*3;g.add(h)}
 solid(PERAL.x-.2,PERAL.x+.2,PERAL.z-.2,PERAL.z+.2)}
[[2.6,4.2],[2.6,8.8],[11.4,4.2],[11.4,8.8],[6.2,9.1],[7.8,9.1]].forEach(([x,z])=>scene.add(mesh(new THREE.CylinderGeometry(.22,.16,.4,8),0xb5652e,x,Y0+.2,z),mesh(new THREE.IcosahedronGeometry(.25,0),0xd6283c,x,Y0+.52,z)));
/* buganvilla trepando por la cara exterior del muro: muchas matas pequeñas de flor y hoja, pegadas a la pared */
{let se=5;const r=()=>(se=se*16807%2147483647)/2147483647;
 for(let i=0;i<30;i++){const x=9+r()*2.8,y=Y0+.7+r()*1.75*(1-Math.abs(x-10.4)/2.2*.5),flor=r()<.62;
   scene.add(mesh(new THREE.IcosahedronGeometry(.12+r()*.1,0),flor?[0xc2246e,0xd9388a,0xb51f63][i%3]:[0x3f6b2e,0x4f7a2e][i%2],x,y,3.22-r()*.08,false))}
 const tallo=mesh(box(.08,1.6,.08),0x5a4030,10.4,Y0+.8,3.22,false);scene.add(tallo)}
/* banco de madera del abuelo, arrimado a la fachada (asiento a 42 cm) */
const BANCO={x:4.95,z:9.12,y:Y0+.42};
blk(1.7,.07,.42,MAD,BANCO.x,BANCO.y-.035,BANCO.z);[-.72,.72].forEach(dx=>{blk(.08,.35,.36,0x5a3d22,BANCO.x+dx,Y0+.175,BANCO.z);});
blk(1.7,.14,.05,MAD,BANCO.x,Y0+.78,9.44);solid(4.05,5.85,8.7,9.5,"banco");
/* empedrado del patio: cantos rodados de río */
{let se=31;const r=()=>(se=se*16807%2147483647)/2147483647;const N=2600,im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.085,0),mat(0xffffff),N),D=new THREE.Object3D(),C=new THREE.Color(),P=[0xa39887,0xb3a690,0x978d7c,0xaa9a7c,0xbcb09a];
 for(let i=0;i<N;i++){D.position.set(2.3+r()*9.4,Y0+.045,3.8+r()*5.6);D.rotation.set((r()-.5)*.2,r()*3,(r()-.5)*.2);const k=.8+r()*.5;D.scale.set(k*1.25,.28,k);D.updateMatrix();im.setMatrixAt(i,D.matrix);im.setColorAt(i,C.setHex(P[Math.floor(r()*5)]))}
 im.receiveShadow=true;scene.add(im)}
/* parra delante de la puerta: pies derechos, vigas y hojas con racimos */
{[[5.6,7.9],[8.4,7.9]].forEach(([x,z])=>{blk(.16,2.8,.16,MAD,x,Y0+1.4,z);solid(x-.12,x+.12,z-.12,z+.12)});
 blk(3,.14,.14,MAD,7,Y0+2.86,7.9);[5.6,6.53,7.47,8.4].forEach(x=>blk(.12,.12,1.7,MAD,x,Y0+2.95,8.7));
 let se=77;const r=()=>(se=se*16807%2147483647)/2147483647;
 const hj=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.3,0),mat(0xffffff),44),D=new THREE.Object3D(),C=new THREE.Color();
 for(let i=0;i<44;i++){D.position.set(5.5+r()*3,Y0+3.04+r()*.08,7.75+r()*1.7);D.rotation.set(0,r()*3,0);D.scale.set(1+r()*.4,.18+r()*.06,1+r()*.4);D.updateMatrix();hj.setMatrixAt(i,D.matrix);hj.setColorAt(i,C.setHex([0x4f7a2e,0x5d8a34,0x44702a][i%3]))}
 hj.castShadow=true;scene.add(hj);
 [[6,8.3],[7.1,8.9],[7.9,8.1]].forEach(([x,z])=>{for(let k=0;k<5;k++)scene.add(mesh(new THREE.IcosahedronGeometry(.06,0),0x4a2a52,x+((k%2)-.5)*.08,Y0+2.82-k*.07,z+(k%3-1)*.05,false))})}
/* macetas azules colgadas en los muros del patio, a la cordobesa */
/* macetas azules sobre los muros del patio, a la cordobesa */
{const top=Y0+2.1+.14,pared=(x,z)=>{const tiesto=mesh(new THREE.CylinderGeometry(.13,.09,.2,8),0x2f6fb0,x,top+.1,z,false),fl=mesh(new THREE.IcosahedronGeometry(.15,0),[0xd6283c,0xe0487a,0xf05a3c][Math.round((x+z)*3)%3],x,top+.27,z,false);scene.add(tiesto,fl)};
 [2.7,3.5,4.3,9.7,10.5,11.3].forEach(x=>pared(x,3.5));[4.8,6.2,7.6,8.9].forEach(z=>pared(2,z))}
/* el pozo: tejadillo sobre el travesaño, polea y cubo */
{const ang=.5;[-1,1].forEach(sd=>{const t=mesh(box(.7,.06,1.5),0xa94e33,4.6+sd*.3,Y0+2.32,6.6);t.rotation.z=-sd*ang;scene.add(t)});
 scene.add(mesh(new THREE.CylinderGeometry(.09,.09,.06,10),0x3a3a3a,4.6,Y0+2.0,6.6,false),mesh(new THREE.CylinderGeometry(.13,.1,.2,8),0x6b4a2c,4.6,Y0+1.55,6.6,false));
 blk(.012,.4,.012,0x8a7a5a,4.6,Y0+1.8,6.6)}
/* tienda */
{const sy=H(SHOP.x,SHOP.z),s=new THREE.Group();s.position.set(SHOP.x,sy,SHOP.z);
 s.add(mesh(box(3,.9,1.3),0x8a6a3e,0,.45,0));[[-1.5,-.8],[1.5,-.8],[-1.5,.8],[1.5,.8]].forEach(([x,z])=>s.add(mesh(box(.1,2.2,.1),0x6b5034,x,1.1,z)));
 for(let i=0;i<4;i++)s.add(mesh(box(.85,.12,2),i%2?0xf4f0e6:0xb9583a,-1.28+i*.85,2.25,0));
 s.add(mesh(box(.6,.4,.5),0x8a6a3e,-.8,1.1,0),mesh(new THREE.IcosahedronGeometry(.25,0),0x3b2340,-.8,1.35,0));scene.add(s);
 solid(SHOP.x-1.6,SHOP.x+1.6,SHOP.z-.9,SHOP.z+.9)}
/* almazara: aparece al comprarla */
/* cochera: de aquí salen las máquinas y aquí duerme el tractor */
const GAR={x:-24,z:-15},DOOR={x:7,z:8.7},ALMP={x:-22,z:18};
{const gy=H(GAR.x,GAR.z);
 const wallG=(x0,x1,z0,z1,h)=>{const m=mesh(box(x1-x0,h,z1-z0),CAL,(x0+x1)/2,gy+h/2,(z0+z1)/2);scene.add(m);scene.add(mesh(box(x1-x0+.06,.5,z1-z0+.06),ALB,(x0+x1)/2,gy+.25,(z0+z1)/2));solid(x0,x1,z0,z1)};
 const X=GAR.x,Z=GAR.z;wallG(X-3.3,X-2.9,Z-3.3,Z+3.3,3.2);wallG(X-3.3,X+3.6,Z+2.9,Z+3.3,3.2);wallG(X-3.3,X+3.6,Z-3.3,Z-2.9,3.2);
[[X+3.4,Z+3.1],[X+3.4,Z-3.1]].forEach(([x,z])=>{scene.add(mesh(box(.35,3.2,.35),MAD,x,gy+1.6,z));solid(x-.2,x+.2,z-.2,z+.2)});
 const r=mesh(box(7.6,.18,7.4),TEJA,X+.1,gy+3.55,Z);r.rotation.z=-.12;scene.add(r);
 scene.add(mesh(box(6.2,.04,6),0x9a8f7c,X+.2,gy+.03,Z,false));
 scene.add(mesh(box(2.4,.7,.08),0xf4f0e6,X-2.8,gy+2.4,Z));}
const ALM=new THREE.Group();ALM.visible=false;scene.add(ALM);
{CURP=ALM;const ax=ALMP.x,az=ALMP.z;const b=blk(5,3.2,4,CAL,ax,Y0+1.6,az,ALM);blk(5.08,.6,4.08,ALB,ax,Y0+.3,az,ALM);gable(ax,Y0+3.2,az,5,4,1.2,true,ALM);
 ALM.add(mesh(new THREE.CylinderGeometry(.35,.5,8,8),0xa0522d,ax-2.9,Y0+4,az+1.3));door(ax,az-2,'z-',1.8,2.3);
 {const tv=mesh(new THREE.CylinderGeometry(1.3,.35,1.4,4,1,true),0x8a8f94,ax+2.1,Y0+2.1,az-2.9);tv.rotation.y=Math.PI/4;ALM.add(tv);
  [[1.2,-3.8],[3,-3.8],[1.2,-2],[3,-2]].forEach(([dx,dz])=>ALM.add(mesh(box(.12,1.6,.12),0x555555,ax+dx,Y0+.8,az+dz)));
  ALM.add(mesh(new THREE.CylinderGeometry(2.3,2.3,.04,28),0x8a9a2a,ax,Y0+.02,az-4.2,false));
  [[0,0],[1.2,0],[2.4,0]].forEach(([dx])=>{ALM.add(mesh(new THREE.CylinderGeometry(.55,.4,1.1,10),0xb5652e,ax+3.6+dx*.0,Y0+.55,az-.6+dx));ALM.add(mesh(new THREE.SphereGeometry(.56,10,8),0xb5652e,ax+3.6,Y0+1.15,az-.6+dx))});}
 ALM.userData.col3=solid(ax+1.1,ax+3.1,az-3.9,az-1.9);ALM.userData.col3.on=false;ALM.userData.col4=solid(ax+3,ax+4.2,az-1.2,az+2.4);ALM.userData.col4.on=false;
 [[ax-1.6,az-2],[ax+1.6,az-2]].forEach(([x,z])=>win(x,Y0+1.6,z,'z-'));
 ALM.userData.col=solid(ax-2.5,ax+2.5,az-2,az+2.3);ALM.userData.col.on=false;
 ALM.userData.col2=solid(ax-3.3,ax-2.5,az+.9,az+1.7);ALM.userData.col2.on=false;CURP=null}
function blocked(x,z,r){for(const c of COL)if(c.on&&x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r)return true;return false}
