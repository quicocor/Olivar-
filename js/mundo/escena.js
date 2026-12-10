/* Olivar: la campaña · Terreno, renderizador, cámara, luces y utilidades de malla */
/* ================= TERRENO ================= */
function H(x,z){
  let h=1.5+Math.sin(x*.035)*Math.cos(z*.031)*.6+Math.sin(x*.09+z*.063)*.3;
  if(z>ZB)h+=Math.min(1,(z-ZB)/55)*9*(.65+.35*Math.sin(x*.04));
  h+=Math.max(0,16-Math.hypot(x+100,z)*.42);
  const rd=x-100;h-=2.6*Math.exp(-rd*rd/10);
  const db=Math.hypot(x,z);if(db<PLAZA+6){const k=Math.max(0,(db-PLAZA)/6);h=1.5+(h-1.5)*k}
  const dc=distCamino(x,z);if(dc<3)h-=.12*(1-dc/3);
  const e=Math.max(Math.abs(x),Math.abs(z))-MAPA;if(e>0)h+=Math.min(e,40)*.12+Math.abs(Math.sin(x*.05)*Math.cos(z*.04))*Math.min(e,40)*.06;
  return h;
}
/* color del suelo en un punto (sin el camino, que se dibuja aparte encima) */
const CS1=new THREE.Color(),CS2=new THREE.Color();
function colorSuelo(x,z,y){if(Math.max(Math.abs(x),Math.abs(z))>MAPA)return 0x8f9a5e;if(y<.75)return 0x8d9b5a;
  const base=ZONES[zoneAt(x,z)].col,d=Math.hypot(x,z);if(d>=PLAZA)return base;if(d<PLAZA-5)return 0xd8c8a2;
  /* la explanada se funde con la tierra en sus últimos 5 m */
  return CS1.setHex(0xd8c8a2).lerp(CS2.setHex(base),(d-PLAZA+5)/5).getHex()}
let seed=23;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const view=$('view');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){$('help').hidden=false;$('help').querySelector('h2').textContent='Tu navegador no admite WebGL.';throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap; /* PCF con radio: bordes suavizados sin dientes de sierra */
view.prepend(renderer.domElement);const cv=renderer.domElement;cv.tabIndex=0;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xd9e4dc,90,270);
const camera=new THREE.PerspectiveCamera(60,1,.1,800);scene.add(camera);
const hemi=new THREE.HemisphereLight(0xfff1d6,0x6d6248,.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd8a0,1.05);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);
/* la zona con sombras (120 × 120 m) va centrada por delante de la cámara, donde miras, no sobre el jugador */
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:160});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.radius=2.5;
scene.add(sun,sun.target);
const MC={};const mat=c=>MC[c]||(MC[c]=new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.95,metalness:0}));
function mesh(geo,color,x,y,z,sh=true){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;return m}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);

/* terreno: rejilla de 1 m con sombreado suave (sin facetas ni rectas marcadas) */
{for(let i=0;i<191*191;i++)rnd(); /* consume el azar que usaba la rejilla antigua: así los olivos no cambian de sitio */
 let st=777;const rt=()=>(st=st*16807%2147483647)/2147483647;
 const g=new THREE.PlaneGeometry(380,380,380,380);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,cols=new Float32Array(p.count*3),c=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=H(x,z);p.setY(i,y);
   c.setHex(colorSuelo(x,z,y));
   c.offsetHSL(0,0,(rt()-.5)*.035);cols.set([c.r,c.g,c.b],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(cols,3));g.computeVertexNormals();
 const t=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));t.receiveShadow=true;scene.add(t);
 const w=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:0x5fa2b8,roughness:.4,transparent:true,opacity:.85}));w.rotation.x=-Math.PI/2;w.position.y=.4;scene.add(w)}

/* ---------- caminos de tierra ----------
   Una cinta sobre el terreno, más ancha que el camino, cuyo color pasa poco a poco del de la tierra apisonada
   al del suelo de alrededor. El ancho cambia a lo largo del camino y el borde tiene ruido, así que no hay
   líneas rectas: el camino se deshace en la tierra como un carril de verdad. Dentro, dos rodadas suaves y un
   lomo central algo más claro. Se estrecha hasta desaparecer al entrar en la explanada y en la linde. */
{let sc=97;const rc=()=>(sc=sc*16807%2147483647)/2147483647; /* azar propio: no altera el de los olivos */
 const OF=[];for(let o=-3.3;o<=3.31;o+=.3)OF.push(+o.toFixed(2));
 const TIERRA=new THREE.Color(0xb08b5c),RODADA=new THREE.Color(0x977650),LOMO=new THREE.Color(0xb39a68);
 const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const pos=[],col=[],idx=[],cs=new THREE.Color(),cc=new THREE.Color();
 function camino(f,t0,t1,fase){const n0=pos.length/3;let filas=0;const sg=t1>t0?1:-1,len=Math.abs(t1-t0);
   for(let t=t0;sg>0?t<=t1:t>=t1;t+=sg){const [x,z]=f(t),[x2,z2]=f(t+.01*sg),dx=x2-x,dz=z2-z,l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;
     const d=Math.abs(t-t0),w=Math.min(1,d/9,(len-d)/5);
     /* medio ancho de la tierra pisada: cambia a lo largo del camino */
     const hw=(1.75+.35*Math.sin(t*.21+fase)+.18*Math.sin(t*.67+fase*2))*(.3+.7*w);
     OF.forEach(o=>{const px=x+nx*o,pz=z+nz*o,y=H(px,pz);cs.setHex(colorSuelo(px,pz,y));
       const ruido=.28*Math.sin(t*1.3+o*2.1+fase)+.2*Math.sin(t*2.9-o*1.7)+(rc()-.5)*.2;
       const b=ss(hw-.55,hw+.65,Math.abs(o)+ruido);                     /* 0 camino … 1 suelo */
       const rod=Math.exp(-(((Math.abs(o)-.85)/.2)**2)),lomo=Math.exp(-((o/.3)**2));
       cc.copy(TIERRA).lerp(RODADA,rod*.8).lerp(LOMO,lomo*.55).offsetHSL(0,0,(rc()-.5)*.02);
       cc.lerp(cs,1-(1-b)*w);pos.push(px,y+.05,pz);col.push(cc.r,cc.g,cc.b)});filas++}
   for(let r=0;r<filas-1;r++)for(let k=0;k<OF.length-1;k++){const a=n0+r*OF.length+k,b=a+OF.length;idx.push(a,b,a+1,a+1,b,b+1)}}
 const L=MAPA-1,I=PLAZA-6;
 camino(z=>[caminoX(z),z],I,L,0);camino(z=>[caminoX(z),z],-I,-L,1.7);camino(x=>[x,caminoZ(x)],I,L,3.1);camino(x=>[x,caminoZ(x)],-I,-L,4.6);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
 /* normales del terreno que pisa: en las cuestas el camino recibe la misma luz y sombra que el suelo */
 {const nr=new Float32Array(pos.length),e=.5,v=new THREE.Vector3();for(let i=0;i<pos.length;i+=3){const x=pos[i],z=pos[i+2];
   v.set(-(H(x+e,z)-H(x-e,z))/(2*e),1,-(H(x,z+e)-H(x,z-e))/(2*e)).normalize();nr[i]=v.x;nr[i+1]=v.y;nr[i+2]=v.z}
  g.setAttribute('normal',new THREE.BufferAttribute(nr,3))}
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;scene.add(m);
 /* algunas piedras medio enterradas en las cunetas */
 const NP=120,piedras=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.13,0),mat(0xffffff),NP),Dp=new THREE.Object3D(),pc=new THREE.Color();let n=0;
 while(n<NP){const v=rc()<.5,sg=rc()<.5?1:-1,t=sg*(I+10+rc()*(L-I-14)),[x,z]=v?[caminoX(t),t]:[t,caminoZ(t)],o=(rc()<.5?-1:1)*(1.9+rc()*.9),px=v?x+o:x,pz=v?z:z+o;
   if(Math.abs(px-100)<4)continue;Dp.position.set(px,H(px,pz)-.03,pz);Dp.rotation.set(rc()*3,rc()*3,rc()*3);const s=.6+rc()*1.1;Dp.scale.set(s,s*(.35+rc()*.25),s*(.7+rc()*.5));Dp.updateMatrix();
   piedras.setMatrixAt(n,Dp.matrix);pc.setHex([0x9a8f7c,0x8c826f,0xa69c86,0x857a68][Math.floor(rc()*4)]);piedras.setColorAt(n,pc);n++}
 piedras.receiveShadow=true;scene.add(piedras)}
/* suelo lejano: un anillo grande alrededor de la finca (sin tapar el río) que la niebla funde con el horizonte, para que no quede hueco hasta la sierra */
{const d=new THREE.Mesh(new THREE.RingGeometry(185,900,64,1),new THREE.MeshStandardMaterial({color:0x8f9a5e,roughness:1}));d.rotation.x=-Math.PI/2;d.position.y=2;d.receiveShadow=false;scene.add(d)}
/* ---------- horizonte: sierra alrededor y un pueblo blanco en una loma ----------
   Sin niebla y sin luces: su color se mezcla con el del cielo en cada momento del día (ver ciclo.js). */
const HORIZ=[];
{const hm=(col)=>{const m=new THREE.MeshBasicMaterial({color:col,fog:false});HORIZ.push({m,base:new THREE.Color(col)});return m};
 const sierraA=hm(0x7d8a8f),sierraB=hm(0x6f7c84),loma=hm(0x8d9468),cal=hm(0xf2efe6),sombra=hm(0xc9c3b6),teja=hm(0xb06a4c);
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2+Math.sin(i*7)*.12,r=380+Math.sin(i*3.7)*40,hgt=55+Math.abs(Math.sin(i*2.3))*70,base=80+Math.abs(Math.cos(i*1.9))*50;
   const m=new THREE.Mesh(new THREE.ConeGeometry(base,hgt,6),i%2?sierraA:sierraB);m.position.set(Math.cos(a)*r,hgt/2-12,Math.sin(a)*r);m.rotation.y=i;scene.add(m)}
 const px=-200,pz=165,pu=new THREE.Group();pu.position.set(px,0,pz);scene.add(pu);
 const lom=new THREE.Mesh(new THREE.ConeGeometry(70,34,9),loma);lom.position.y=6;pu.add(lom);
 for(let i=0;i<26;i++){const a=i*2.4,r=8+(i%7)*3.2,x=Math.cos(a)*r,z=Math.sin(a)*r,y=22-r*.42,w=4+(i%3)*1.5;
   const c=new THREE.Mesh(box(w,3.2,w*.8),i%4?cal:sombra);c.position.set(x,y+1.6,z);c.rotation.y=a;pu.add(c);
   const t=new THREE.Mesh(box(w+.4,.6,w*.8+.4),teja);t.position.set(x,y+3.4,z);t.rotation.y=a;pu.add(t)}
 const torre=new THREE.Mesh(box(3,13,3),cal);torre.position.set(0,29,0);pu.add(torre);
 const ch=new THREE.Mesh(new THREE.ConeGeometry(2.6,4,4),teja);ch.position.set(0,37.5,0);ch.rotation.y=Math.PI/4;pu.add(ch);
 const igl=new THREE.Mesh(box(10,6,5),cal);igl.position.set(-6,25,0);pu.add(igl)}
