/* Olivar: la campaña · Vallas entre parcelas y carteles de las cancelas */
/* ================= VALLAS ================= */
const EDGES=[['abuelo','ladera',-ZB,ZB,ZB,ZB],['abuelo','llanos',-ZB,-ZB,ZB,-ZB],['abuelo','vega',ZB,-ZB,ZB,ZB],['abuelo','cerro',-ZB,-ZB,-ZB,ZB],
  ['vega','ladera',ZB,ZB,MAPA,ZB],['cerro','ladera',-MAPA,ZB,-ZB,ZB],['vega','llanos',ZB,-ZB,MAPA,-ZB],['cerro','llanos',-MAPA,-ZB,-ZB,-ZB]];
const D=new THREE.Object3D(),postG=box(.18,1.3,.18),railG=box(.08,.12,1);
const fences=EDGES.map(([a,b,x1,z1,x2,z2])=>{
  const len=Math.hypot(x2-x1,z2-z1),n=Math.round(len/4),pts=[];
  for(let i=0;i<=n;i++){const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n;pts.push(new THREE.Vector3(x,Math.max(H(x,z),.4),z))}
  const posts=inst(postG,0x7a5a36,n+1),rails=inst(railG,0x8a6a3e,n*2);
  pts.forEach((p,i)=>{D.position.set(p.x,p.y+.65,p.z);D.rotation.set(0,0,0);D.scale.set(1,1,1);D.updateMatrix();posts.setMatrixAt(i,D.matrix)});
  for(let i=0;i<n;i++)for(let r=0;r<2;r++){const p1=pts[i].clone(),p2=pts[i+1].clone();p1.y+=.5+r*.5;p2.y+=.5+r*.5;D.position.copy(p1).add(p2).multiplyScalar(.5);D.scale.set(1,1,p1.distanceTo(p2));D.lookAt(p2);D.updateMatrix();rails.setMatrixAt(i*2+r,D.matrix)}
  return {a,b,posts,rails};
});
const M2=(ZB+MAPA)/2;
const ANCH=[['ladera',caminoX(ZB),ZB,'abuelo'],['llanos',caminoX(-ZB),-ZB,'abuelo'],['vega',ZB,caminoZ(ZB),'abuelo'],['cerro',-ZB,caminoZ(-ZB),'abuelo'],['vega',M2,ZB-2,'ladera'],['ladera',M2,ZB+2,'vega'],['vega',M2,-ZB+2,'llanos'],['llanos',M2,-ZB-2,'vega'],['cerro',-M2,ZB-2,'ladera'],['ladera',-M2,ZB+2,'cerro'],['cerro',-M2,-ZB+2,'llanos'],['llanos',-M2,-ZB-2,'cerro']]
  .map(([z,x,zz,nb])=>{const el=document.createElement('div');el.className='lab';el.innerHTML=`<b>${ZONES[z].n}</b>${eur(ZONES[z].cost)} · en la tienda`;$('labels').appendChild(el);return {zone:z,x,z:zz,nb,el,y:Math.max(H(x,zz),.4)+2.4}});
const MILL={x:ALMP.x,z:ALMP.z-4.2};
const BLAB=[{x:BAS.x,z:BAS.z,t:'<b>Báscula</b>vende aquí'},{x:SHOP.x,z:SHOP.z,t:'<b>Tienda</b>pulsa E para comprar'},{x:MILL.x,z:MILL.z,t:'<b>Almazara</b>descarga y pulsa E',req:()=>has('almazara')}].map(o=>{const el=document.createElement('div');el.className='lab base';el.innerHTML=o.t;$('labels').appendChild(el);return Object.assign(o,{el,y:H(o.x,o.z)+3.2})});
