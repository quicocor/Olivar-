/* Olivar: la campaña · Ambiente: viento, hierba, sombras de contacto, cielo y viñeta
   Todo es decorado: no toca la lógica del juego.
   - Viento: las copas y sus aceitunas se mecen juntas (desplazamiento por instancia, fase según la posición
     del olivo) y las hojas tiemblan un poco (por vértice). La hierba se dobla desde la base.
   - Hierba: matojos instanciados por toda la finca, fuera de caminos, explanada, río, edificios y troncos.
   - Sombras de contacto: una mancha suave bajo cada olivo para asentarlo en el suelo.
   - Cielo: resplandor del sol o de la luna en el degradado del fondo, y una viñeta suave en los bordes. */
const VIENTO={uT:{value:0},uA:{value:.05}};
/* modo: true = hierba (se dobla desde la base), false = copa (se mece y las hojas tiemblan),
   'rigido' = aceitunas (se mecen con la copa sin deformarse) */
function conViento(material,hierba){
  material.onBeforeCompile=sh=>{sh.uniforms.uT=VIENTO.uT;sh.uniforms.uA=VIENTO.uA;
    sh.vertexShader='uniform float uT;uniform float uA;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 ip=vec3(0.);
      #ifdef USE_INSTANCING
        ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);
      #endif
      float fase=uT*1.25+ip.x*.045+ip.z*.037,w=sin(fase)+.45*sin(fase*2.3+1.7);
      ${hierba==='rigido'?'transformed.x+=w*uA;transformed.z+=w*uA*.6;':
        hierba?'float k=max(position.y,0.)*3.;transformed.x+=w*uA*k*1.4;transformed.z+=w*uA*k*.9;':
        'transformed.x+=w*uA;transformed.z+=w*uA*.6;transformed+=normal*sin(uT*4.1+position.x*3.1+position.y*2.3+ip.x)*uA*.25;'}`)};
  material.customProgramCacheKey=()=>hierba==='rigido'?'viento-rigido':hierba?'viento-hierba':'viento-copa';
  return material}
/* copas y aceitunas comparten un material propio con viento */
conViento(MAT_HOJA,false);oliI.material=conViento(mat(0xffffff).clone(),'rigido');

/* ---------- azar propio (no altera el de los olivos) ---------- */
let semA=4242;const ra=()=>(semA=semA*16807%2147483647)/2147483647;

/* ---------- hierba ----------
   Matojos bajos de briznas finas, con el color del suelo tirando a verde y las normales hacia arriba (reciben
   la misma luz que la tierra, sin caras negras). En un olivar labrado casi no hay hierba entre los árboles:
   se concentra en las cunetas de los caminos, junto a las lindes y en la vega. */
const HIERBA=(()=>{
  /* cada brizna lleva sus dos caras (una por lado, con la normal hacia arriba): así no sale negra por detrás */
  const pos=[];for(let b=0;b<9;b++){const a=b/9*Math.PI*2+ra()*.5,r=.025,h=.12+ra()*.15,dd=.05+ra()*.12,bx=Math.cos(a)*dd,bz=Math.sin(a)*dd,lx=-Math.sin(a),lz=Math.cos(a),tx=Math.cos(a)*(dd+.09),tz=Math.sin(a)*(dd+.09);
    pos.push(bx-lx*r,0,bz-lz*r, bx+lx*r,0,bz+lz*r, tx,h,tz, bx+lx*r,0,bz+lz*r, bx-lx*r,0,bz-lz*r, tx,h,tz)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_,i)=>i%3===1?1:0),3));
  const m=conViento(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),true);
  const N=14000,im=new THREE.InstancedMesh(g,m,N);im.receiveShadow=true;im.frustumCulled=false;
  const D=new THREE.Object3D(),C=new THREE.Color(),SU=new THREE.Color(),VERDE=new THREE.Color(0x7c8a46),SECO=new THREE.Color(0xa89a62),NV=new THREE.Vector3(),ARR=new THREE.Vector3(0,1,0),QY=new THREE.Quaternion();
  let n=0,intentos=0;
  while(n<N&&intentos<N*12){intentos++;
    const x=(ra()*2-1)*(MAPA-2),z=(ra()*2-1)*(MAPA-2),dc=distCamino(x,z),borde=MAPA-Math.max(Math.abs(x),Math.abs(z));
    if(Math.hypot(x,z)<PLAZA+2||dc<2.4||Math.abs(x-100)<4.5||blocked(x,z,.5)||treeBlock(x,z,.6))continue;
    const zona=zoneAt(x,z),lindero=Math.abs(Math.abs(x)-ZB)<3||Math.abs(Math.abs(z)-ZB)<3||borde<4;
    const p=dc<6?.9:lindero?.8:zona==='vega'?.45:.07;if(ra()>p)continue;
    const y=H(x,z);D.position.set(x,y-.01,z);
    /* el matojo se inclina con la ladera: así recibe la misma luz que el suelo que pisa (en la cara en sombra
       del cerro brillaba como si estuviera en llano) */
    NV.set(-(H(x+.5,z)-H(x-.5,z)),1,-(H(x,z+.5)-H(x,z-.5))).normalize();D.quaternion.setFromUnitVectors(ARR,NV);QY.setFromAxisAngle(ARR,ra()*6.3);D.quaternion.multiply(QY);const s=.6+ra()*.7;D.scale.set(s,s*(.7+ra()*.6),s);D.updateMatrix();im.setMatrixAt(n,D.matrix);
    SU.setHex(colorSuelo(x,z,y));const seca=zona==='llanos'||zona==='cerro';C.copy(SU).lerp(seca?SECO:VERDE,seca?.4:.45+ra()*.2).multiplyScalar((seca?.84:.92)+ra()*.12);im.setColorAt(n,C);n++}
  im.count=n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);return im})();

/* ---------- sombras de contacto bajo los olivos ---------- */
const SOMBRA_TEX=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  const gr=x.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(28,24,12,.85)');gr.addColorStop(.55,'rgba(28,24,12,.45)');gr.addColorStop(1,'rgba(28,24,12,0)');
  x.fillStyle=gr;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const SOMBRAS=(()=>{const g=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const m=new THREE.MeshBasicMaterial({map:SOMBRA_TEX,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const im=new THREE.InstancedMesh(g,m,NT),D=new THREE.Object3D();im.frustumCulled=false;im.renderOrder=1;
  T.forEach((t,i)=>{const v=VAR[t.zone],r=2.3*t.s*Math.max(v.shape[0],v.shape[2]);/* en ladera fuerte el disco plano flotaría o se hundiría: ahí no se pone */
    const q=r*.5,dh=Math.max(Math.abs(H(t.x+q,t.z)-H(t.x-q,t.z)),Math.abs(H(t.x,t.z+q)-H(t.x,t.z-q))),k=dh>.4?.0001:1;
    D.position.set(t.x+.25,H(t.x,t.z)+.05,t.z+.2);D.scale.set(r*k,1,r*k);D.updateMatrix();im.setMatrixAt(i,D.matrix)});
  im.instanceMatrix.needsUpdate=true;scene.add(im);return im})();

/* ---------- cielo: resplandor del sol o la luna, y viñeta ---------- */
const VINETA=(()=>{const d=document.createElement('div');d.className='vineta';d.setAttribute('aria-hidden','true');renderer.domElement.after(d);return d})();
const PSOL=new THREE.Vector3();
/* devuelve el resplandor (radial-gradient) para el fondo, o '' si el astro no está a la vista */
function resplandor(astro,noche){if(!astro.visible)return '';PSOL.copy(astro.position).project(camera);
  if(PSOL.z>1||Math.abs(PSOL.x)>1.8||PSOL.y<-1.2||PSOL.y>2)return '';
  const x=((PSOL.x+1)/2*100).toFixed(1),y=((1-PSOL.y)/2*100).toFixed(1);
  if(noche)return `radial-gradient(circle at ${x}% ${y}%,rgba(214,226,255,.32) 0,rgba(214,226,255,.1) 9%,rgba(214,226,255,0) 26%),`;
  const bajo=Math.max(0,1-DIRCIELO.y*2.2),r=255,g=Math.round(236-70*bajo),b=Math.round(190-120*bajo),a=(.42+.3*bajo).toFixed(2);
  return `radial-gradient(circle at ${x}% ${y}%,rgba(${r},${g},${b},${a}) 0,rgba(${r},${g},${b},${(a*.35).toFixed(2)}) 12%,rgba(${r},${g},${b},0) ${Math.round(34+16*bajo)}%),`}
function ambienteTick(){const t=performance.now()/1000;VIENTO.uT.value=t;VIENTO.uA.value=!OPT.ambiente?0:.045*(.75+.25*Math.sin(t*.17)+.15*Math.sin(t*.61))}
