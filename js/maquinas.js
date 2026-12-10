/* Olivar: la campaña · Tractor, barredoras y cosechadoras */
/* ================= MAQUINARIA ================= */
function tractorModel(){
  const g=new THREE.Group(),R=0xb5352a,K=0x222222;
  g.add(mesh(box(1.5,.9,2.4),R,0,1.05,.1),mesh(box(1.2,.75,1.3),R,0,1.15,1.6),mesh(box(1.25,.08,1.35),0x7d241d,0,1.56,1.6),mesh(box(1.1,.35,.1),0xdddddd,0,1.05,2.27));
  g.add(mesh(box(1.4,1.05,1.3),0x9fc3cf,0,2.05,-.45),mesh(box(1.6,.12,1.6),0xf4f0e6,0,2.65,-.45),mesh(new THREE.CylinderGeometry(.07,.07,1.2,6),0x333333,.45,2.1,1.9));
  const wheels=[];[[.95,.85,-.55,.85,.5],[-.95,.85,-.55,.85,.5],[.82,.5,1.55,.5,.35],[-.82,.5,1.55,.5,.35]].forEach(([x,y,z,r,w])=>{const m=mesh(new THREE.CylinderGeometry(r,r,w,12),K,0,0,0);m.rotation.z=Math.PI/2;const p=new THREE.Group();p.position.set(x,y,z);p.add(m);g.add(p);wheels.push({p,r})});
  const tr=new THREE.Group();tr.position.set(0,0,-2.9);g.add(tr);
  tr.add(mesh(box(1.9,.12,2.4),0x6b5034,0,.85,0),mesh(box(.1,.5,2.4),0x8a6a3e,.95,1.15,0),mesh(box(.1,.5,2.4),0x8a6a3e,-.95,1.15,0),mesh(box(1.9,.5,.1),0x8a6a3e,0,1.15,-1.2),mesh(box(.2,.1,1),0x444444,0,.75,1.5));
  [[1.05,-.2],[-1.05,-.2]].forEach(([x,z])=>{const m=mesh(new THREE.CylinderGeometry(.42,.42,.3,10),K,x,.42,z);m.rotation.z=Math.PI/2;tr.add(m)});
  const pile=mesh(new THREE.IcosahedronGeometry(1,1),0x3b2340,0,.95,0);pile.scale.set(.0001,.0001,.0001);tr.add(pile);
  const vib=new THREE.Group();vib.add(mesh(box(.22,.22,1.7),0xe2c62a,0,0,0),mesh(box(.5,.6,.35),0xe2c62a,0,-.1,.9));vib.position.set(.95,1.5,2);vib.visible=false;g.add(vib);
  const umb=mesh(new THREE.ConeGeometry(1.3,.9,10,1,true),0x2e6b4f,-.95,1.6,2.1);umb.rotation.x=Math.PI;umb.visible=false;g.add(umb);
  scene.add(g);return {g,wheels,pile,vib,umb,vibT:0};
}
const TRAC=tractorModel();TRAC.g.visible=false;
/* bicicleta vieja: verde desvaído, con cesta de mimbre delante */
function biciModel(){
  const g=new THREE.Group(),V=0x4f7a5a,K=0x222222,ruedas=[];
  [.62,-.62].forEach(z=>{const p=new THREE.Group();p.position.set(0,.36,z);const r=new THREE.Mesh(new THREE.TorusGeometry(.33,.035,5,14),mat(K));r.rotation.y=Math.PI/2;p.add(r,mesh(box(.03,.6,.03),0x888888,0,0,0,false),mesh(box(.03,.03,.6),0x888888,0,0,0,false));g.add(p);ruedas.push(p)});
  const barra=(x0,y0,z0,x1,y1,z1)=>{const l=Math.hypot(y1-y0,z1-z0),m=mesh(box(.05,.05,l),V,0,(y0+y1)/2,(z0+z1)/2,false);m.rotation.x=-Math.atan2(y1-y0,z1-z0);g.add(m)};
  barra(0,.36,-.62,0,.4,0);barra(0,.4,0,0,.82,-.12);barra(0,.82,-.12,0,.85,.48);barra(0,.4,0,0,.85,.48);barra(0,.36,.62,0,.85,.48);barra(0,.36,-.62,0,.82,-.12);
  g.add(mesh(box(.14,.06,.26),0x3a2a1e,0,.88,-.16,false),mesh(box(.5,.04,.04),0x333333,0,1.02,.5,false),mesh(box(.04,.18,.04),0x333333,0,.94,.5,false),mesh(box(.32,.2,.26),0xb89a5e,0,.96,.72,false));
  const biela=new THREE.Group();biela.position.set(0,.4,0);biela.add(mesh(box(.04,.36,.05),0x333333,0,0,0,false));g.add(biela);
  scene.add(g);return {g,ruedas,biela}}
const BICI=biciModel();BICI.g.visible=false;
function sweeperModel(){const g=new THREE.Group();g.add(mesh(box(1.4,.8,1.8),0xe07a1f,0,.7,0),mesh(box(.95,.75,.85),0x9fc3cf,0,1.45,-.35),mesh(box(1.05,.1,.95),0xe07a1f,0,1.87,-.35),mesh(box(1.5,.2,.4),0x555555,0,.35,1));
  const br=[-.6,.6].map(x=>{const b=mesh(new THREE.CylinderGeometry(.5,.5,.12,10),0xe2c62a,x,.12,1.15);g.add(b);return b});
  [[.75,-.6],[-.75,-.6]].forEach(([x,z])=>{const m=mesh(new THREE.CylinderGeometry(.35,.35,.25,10),0x222222,x,.35,z);m.rotation.z=Math.PI/2;g.add(m)});
  scene.add(g);return {g,br,x:0,z:0,acc:0,accT:0}}
function harvModel(){const g=new THREE.Group(),Y=0xe0a22a;g.add(mesh(box(.35,3,1.8),Y,-1.35,1.7,0),mesh(box(.35,3,1.8),Y,1.35,1.7,0),mesh(box(3.05,.6,1.8),Y,0,3.4,0),mesh(box(1,.85,1),0x9fc3cf,0,4.12,.2),mesh(box(1.15,.1,1.15),Y,0,4.6,.2));
  [[-1.35,.7],[-1.35,-.7],[1.35,.7],[1.35,-.7]].forEach(([x,z])=>{const m=mesh(new THREE.CylinderGeometry(.4,.4,.35,10),0x222222,x,.4,z);m.rotation.z=Math.PI/2;g.add(m)});
  scene.add(g);return {g,x:0,z:0,tree:null,wt:0}}
const sweepers=[],harvs=[];
function syncMach(){
  while(sweepers.length<lvl('barredora')){const m=sweeperModel();m.x=GAR.x+.5;m.z=GAR.z+(sweepers.length%3-1)*1.6;m.g.rotation.y=m.head=Math.PI/2;m.g.position.set(m.x,H(m.x,m.z),m.z);sweepers.push(m);
    arrive(m.x,m.z,'¡Nueva barredora!','Una barredora sale de la cochera')}
  while(harvs.length<lvl('cosechadora')){const m=harvModel();m.x=GAR.x+1;m.z=GAR.z;m.g.rotation.y=m.head=Math.PI/2;m.g.position.set(m.x,H(m.x,m.z),m.z);harvs.push(m);
    arrive(m.x,m.z,'¡Nueva cosechadora!','Una cosechadora sale de la cochera hacia la vega')}
}
