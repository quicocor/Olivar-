/* Olivar: la campaña · Jugador, modelos de herramienta y cuadrilla */
/* ================= PERSONAJES ================= */
function toolMesh(id,fp){
  const g=new THREE.Group(),W=0x8a6a3e,Y=0xe2c62a,c=(r1,r2,h,col,y)=>{const m=mesh(new THREE.CylinderGeometry(r1,r2,h,6),col,0,y,0,!fp);g.add(m);return m},b=(w,h,d,col,x,y,z)=>{const m=mesh(box(w,h,d),col,x,y,z,!fp);g.add(m);return m};
  if(id==='mano'){if(fp){b(.16,.34,.12,0xd9a77a,0,.15,0);b(.17,.1,.13,0xd9a77a,0,.36,.02)}}
  else if(id==='vara')c(.03,.035,2.6,W,1.0);
  else if(id==='rastrillo'){/* la mano coge el mango algo por encima del medio: el peine queda a 0,8 m */c(.03,.03,1.9,W,-.15);b(.8,.07,.08,0x777777,0,.8,0);for(let k=0;k<7;k++)b(.03,.2,.03,0x777777,-.36+k*.12,.7,.04)}
  else if(id==='peine'){c(.035,.04,1.6,0x3a3a3a,.6);b(.14,.24,.14,Y,0,-.05,0);b(.5,.09,.09,Y,0,1.45,0);for(let k=0;k<6;k++)b(.025,.2,.025,0x3a3a3a,-.2+k*.08,1.55,0)}
  else if(id==='aspiradora'){b(.3,.36,.26,0xe07a1f,0,-.1,0);c(.06,.06,1.1,0x2e6b4f,.45);const n=mesh(new THREE.ConeGeometry(.16,.3,8,1,true),0x2e6b4f,0,1.1,0,!fp);n.rotation.x=Math.PI;g.add(n)}
  return g;
}
/* ---------- personas ----------
   Lowpoly «de nivel medio», como las referencias: muchas caras planas pequeñas y anatomía de verdad
   (gemelos, rodillas, codos, muñecas, deltoides, pectoral, trapecio; cara con pómulos, mandíbula, barbilla,
   arco de las cejas y nariz). Todo se construye por código, anillo a anillo (loft), con sombreado plano.
   Ropa de campo: camisa remangada con cuello y tapeta, faja o cinturón con hebilla, pantalón de pana con
   vuelta, botas. Complexiones distintas (mozo, recio, viejo) y un rasgo propio por jornalero.
   Interfaz de siempre: {g, L, R, arm, hand, cab}. */
const PIELES=[0xc28a5c,0xb07a4e,0xcf9a6c,0x9c6a44],PANTALON=[0x5a4a38,0x3d3a34,0x6b5a40,0x44403a],FAJA=[0x2b2b2b,0x8a2e24,0x2a3a5a,0x3d3326];
/* anillo general: medio ancho w, fondo delantero f y trasero b, centro (ox, oz); 'plano' aplana la parte delantera */
function anillo(y,w,f,b=f,n=10,ox=0,oz=0,plano=1){const pts=[];for(let k=0;k<n;k++){const a=(k+.5)/n*Math.PI*2,sn=Math.sin(a),c=Math.cos(a);
  pts.push([ox+sn*w,oz+(c>=0?Math.pow(c,plano)*f:c*b)])}return {y,pts}}
/* loft: une anillos consecutivos con caras planas y tapa los extremos (caras hacia fuera) */
function loft(an){if(an.some(r=>r.pts.length!==an[0].pts.length))throw new Error('loft: anillos con distinto número de lados');
  const pos=[],n=an[0].pts.length,P=(r,k)=>{const a=an[r],q=a.pts[k%n];return [q[0],a.y,q[1]]};
  const tri=(a,b,c)=>pos.push(...a,...c,...b);
  for(let r=0;r<an.length-1;r++)for(let k=0;k<n;k++){const a=P(r,k),b=P(r,k+1),c=P(r+1,k+1),d=P(r+1,k);tri(a,c,b);tri(a,d,c)}
  const tapa=(r,arriba)=>{const c=[0,an[r].y,0];an[r].pts.forEach(q=>{c[0]+=q[0]/n;c[2]+=q[1]/n});for(let k=0;k<n;k++){const a=P(r,k),b=P(r,k+1);arriba?tri(c,b,a):tri(c,a,b)}};
  tapa(0,false);tapa(an.length-1,true);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
const pieza=(an,c)=>{const m=new THREE.Mesh(loft(an),mat(c));m.castShadow=m.receiveShadow=true;return m};
/* pie: se modela a lo largo y se tumba (talón atrás, puntera delante, suela plana) */
function pie(c){const r=(y,w,h)=>anillo(y,w,h,h,10,0,-h);
  /* empeine bajo: el pie no llega a la vuelta del pantalón */
  const g=loft([r(0,.04,.024),r(.03,.046,.032),r(.1,.05,.03),r(.17,.052,.026),r(.215,.044,.02),r(.24,.02,.01)]);g.rotateX(Math.PI/2);g.translate(0,0,-.06);
  const m=new THREE.Mesh(g,mat(c));m.castShadow=m.receiveShadow=true;return m}
const CUERPOS={
  prota:{h:1.12,p:1.16,c:1.03,pier:1,tripa:0,corva:0,b:1.2},   /* tú: más robusto de pecho, espalda y brazos */
  normal:{h:1,p:1,c:1,pier:1,tripa:0,corva:0},
  mozo:{h:.93,p:.92,c:.9,pier:1.06,tripa:0,corva:0},
  recio:{h:1.14,p:1.13,c:1.15,pier:.96,tripa:.01,corva:0},
  viejo:{h:.92,p:.98,c:1.22,pier:.95,tripa:.06,corva:.14}};
const TIPOS=['mozo','recio','viejo','normal'];
/* deforma una geometría vértice a vértice */
function deformar(m,fn){const p=m.geometry.attributes.position,v=[0,0,0];for(let i=0;i<p.count;i++){v[0]=p.getX(i);v[1]=p.getY(i);v[2]=p.getZ(i);fn(v);p.setXYZ(i,v[0],v[1],v[2])}m.geometry.computeVertexNormals();return m}
/* el sombrero del abuelo: paja curtida, ala caída por delante y levantada por detrás, copa con dos pellizcos
   delante y hundida arriba, cinta negra y una ramita de olivo con dos aceitunas metida en la cinta */
function sombreroAbuelo(cab,hy){
  const ala=deformar(pieza([anillo(hy,.3,.3,.3,20),anillo(hy+.006,.31,.31,.31,20),anillo(hy+.016,.28,.28,.28,20),anillo(hy+.012,.11,.112,.112,20)],0xd6c07c),
    v=>{const r=Math.hypot(v[0],v[2]),k=Math.max(0,(r-.12)/.19);v[1]+=(v[2]>0?-.045*(v[2]/.31)**2:.035*(v[2]/.31)**2)*k+.012*k*k*Math.abs(v[0]/.31)});
  const copa=deformar(pieza([anillo(hy+.005,.1,.106,.11,14),anillo(hy+.085,.096,.1,.104,14),anillo(hy+.12,.08,.082,.088,14),anillo(hy+.13,.03,.03,.03,14)],0xe0cb8a),
    v=>{const alto=v[1]-hy;if(alto>.07&&v[2]>0){const k=Math.min(1,(alto-.07)/.05)*(v[2]/.1);v[0]*=1-.22*k}if(alto>.11)v[1]-=.022*(1-Math.min(1,Math.abs(v[0])/.08))});
  const cinta=pieza([anillo(hy+.012,.103,.109,.113,14),anillo(hy+.04,.101,.107,.111,14)],0x1e1a16);
  cab.add(ala,copa,cinta);
  /* ramita de olivo en el lado izquierdo de la cinta */
  const ram=new THREE.Group();ram.position.set(-.1,hy+.03,-.03);ram.rotation.set(.2,0,.55);cab.add(ram);
  ram.add(mesh(new THREE.CylinderGeometry(.003,.004,.11,4),0x5b4630,0,.05,0,false));
  [[.02,.3],[.045,-.4],[.07,.35],[.09,-.3]].forEach(([y,a])=>{const h=mesh(box(.012,.05,.004),0x8a9a6a,Math.sign(a)*.012,y,0,false);h.rotation.z=a*1.6;ram.add(h)});
  ram.add(mesh(new THREE.IcosahedronGeometry(.011,0),0x3b2340,.008,.03,.006,false),mesh(new THREE.IcosahedronGeometry(.011,0),0x3b2340,-.006,.058,.006,false))}
/* la cara del protagonista: barba de varios días, bigote poblado de puntas caídas, cejas espesas, nariz más
   recia y una cicatriz que le parte la ceja izquierda */
function caraAbuelo(cab,piel,pelo,A){
  const sombra=new THREE.Color(piel).lerp(new THREE.Color(pelo),.42).getHex();
  cab.add(pieza([A(-.128,.03,.022,.022,.068),A(-.114,.054,.04,.044,.052),A(-.087,.074,.06,.064,.032),A(-.057,.084,.075,.079,.017),A(-.03,.089,.083,.084,.01)],sombra));
  cab.add(pieza([anillo(-.06,.056,.012,.008,10,0,.095),anillo(-.046,.05,.017,.01,10,0,.099),anillo(-.036,.026,.01,.007,10,0,.1)],pelo));
  [-1,1].forEach(sx=>{const p=mesh(box(.012,.03,.012),pelo,sx*.05,-.072,.092,false);p.rotation.z=sx*.25;cab.add(p)});   /* puntas del bigote */
  [-1,1].forEach(sx=>{const c=mesh(box(.046,.015,.014),pelo,sx*.038,.047,.101,false);c.rotation.z=sx*-.14;cab.add(c)});  /* cejas espesas */
  /* cicatriz casi a ras de piel (la superficie de la frente está a z≈.09 en ese punto): de perfil apenas asoma */
  const cic=mesh(box(.006,.036,.005),new THREE.Color(piel).multiplyScalar(1.22).getHex(),-.044,.046,.0965,false);cic.rotation.z=.25;cic.rotation.y=-.45;cab.add(cic);
  cab.add(pieza([anillo(-.045,.024,.03,.01,6,0,.09),anillo(-.028,.02,.028,.01,6,0,.093),anillo(.035,.012,.01,.008,6,0,.099)],new THREE.Color(piel).multiplyScalar(.93).getHex()))}
/* ab: el abuelo (cuerpo de viejo, canas, boina, bigote blanco y chaleco) */
function person(shirt,v=0,ab=false){
  const g=new THREE.Group(),piel=PIELES[v%4],pant=PANTALON[(v>>1)%4],faja=FAJA[(v+1)%4],yo=v===0&&!ab,C=CUERPOS[ab?'viejo':yo?'prota':TIPOS[(v-1)%4]];
  const ph=.9*C.pier,os=n=>new THREE.Color(n).multiplyScalar(.82).getHex(),claro=n=>new THREE.Color(n).multiplyScalar(1.18).getHex();
  /* ---- piernas: cadera, muslo, rodilla, gemelo, tobillo; vuelta del pantalón y bota ---- */
  /* pierna articulada: cadera (p) → rodilla (rod) → tobillo (tob), para doblar la rodilla al andar */
  const leg=x=>{const p=new THREE.Group();p.position.set(x,ph,0);const k=ph/.9,ry=-.44*k,ty=-.84*k;  /* ty: el tobillo, a la altura real del tobillo */
    const enR=an=>an.map(r=>({y:r.y-ry,pts:r.pts})),enT=an=>an.map(r=>({y:r.y-ty,pts:r.pts}));
    p.add(pieza([anillo(-.47*k,.052,.055,.058),anillo(-.42*k,.056,.062,.054),anillo(-.36*k,.063,.066),anillo(-.2*k,.078,.082,.084),anillo(-.08,.082,.086,.088),anillo(-.02,.072,.076,.078),anillo(.03,.05,.055,.055)],pant));
    const rod=new THREE.Group();rod.position.y=ry;p.add(rod);
    rod.add(pieza(enR([anillo(-.8*k,.047,.051),anillo(-.7*k,.05,.055),anillo(-.56*k,.058,.06,.072),anillo(-.47*k,.052,.055,.058),anillo(-.4*k,.057,.062,.056)]),pant),
      pieza(enR([anillo(-.815*k,.057,.06),anillo(-.765*k,.059,.062)]),claro(pant)),    /* vuelta del pantalón, por encima de la bota */
      pieza(enR([anillo(-.86*k,.047,.049,.049,10),anillo(-.78*k,.049,.052)]),0x2f2118));  /* caña de la bota: va con la espinilla, tapada por la vuelta */
    /* solo el pie gira en el tobillo: así la caña no asoma por detrás del pantalón al andar */
    const tob=new THREE.Group();tob.position.y=ty-ry;rod.add(tob);
    const f=pie(0x2a1d14);f.position.y=-.9*k-ty;tob.add(f);p.rod=rod;p.tob=tob;return p};
  const L=leg(-.085),R=leg(.085);g.add(L,R);
  /* ---- tronco ---- */
  const tr=new THREE.Group();tr.position.y=ph;tr.userData.y0=ph;tr.rotation.x=tr.userData.rx0=C.corva*.6;g.add(tr);
  const H_=C.h,Pc=C.p,Ci=C.c,T=C.tripa,Dp=Math.pow(Pc,.7); /* Dp: fondo del pecho y la espalda */
  /* pelvis con algo de glúteo detrás (sin exagerar); tapa el arranque de las piernas */
  tr.add(pieza([anillo(-.08,.12*Ci,.084,.1,12),anillo(-.05,.146*Ci,.094,.118,12),anillo(-.01,.158*Ci,.104,.126,12),anillo(.04,.156*Ci,.104,.118,12),anillo(.1,.148*Ci,.1+T*.6,.104,12)],pant));
  tr.add(pieza([anillo(.085,.152*Ci,.104+T*.7,.106,12),anillo(.155,.15*Ci,.104+T,.102,12)],faja));                               /* faja */
  if(yo){tr.add(pieza([anillo(.1,.003,.003,.003,4,0,.107),anillo(.14,.018,.006,.006,4,0,.108)],0xb89a50))}             /* hebilla */
  /* camisa: cintura, costillas, pectoral, hombros con deltoides y trapecio */
  tr.add(pieza([anillo(.14,.14*Ci,.096+T,.094,12),anillo(.22,.146*Ci,.1+T*.8,.098,12),anillo(.3,.16*Pc,(.11+T*.4)*Dp,.104*Dp,12),anillo(.37,.18*Pc,.124*Dp,.11*Dp,12,0,.008*Dp),
    anillo(.42,.196*Pc,.126*Dp,.112*Dp,12,0,.006),anillo(.47,.212*H_,.114*Dp,.108*Dp,12),anillo(.515,.2*H_,.098,.1,12,0,-.004),anillo(.55,.16*H_,.084,.09,12,0,-.008),
    anillo(.58,.1,.07,.075,12,0,-.008),anillo(.6,.068,.06,.064,12,0,-.006)],shirt));
  tr.add(pieza([anillo(.56,.078,.07,.072,12,0,-.005),anillo(.62,.07,.064,.068,12,0,-.004)],os(shirt)));                /* cuello de la camisa */
  if(ab){const k=1.06;tr.add(pieza([anillo(.15,.142*Ci*k,(.096+T)*k,.096*k,12),anillo(.22,.148*Ci*k,(.1+T*.8)*k,.1*k,12),anillo(.3,.162*Pc*k,(.11+T*.4)*Dp*k,.106*Dp*k,12),
    anillo(.37,.18*Pc*k,.124*Dp*k,.112*Dp*k,12,0,.008*Dp),anillo(.42,.19*Pc*k,.122*Dp*k,.114*Dp*k,12,0,.004),anillo(.47,.17*H_,.1*Dp,.11*Dp,12),anillo(.5,.12,.07,.09,12,0,-.01)],0x4a4238));
    tr.add(pieza([anillo(.3,.004,.003,.003,4,0,(.11+T*.4)*Dp*k+.004),anillo(.37,.022,.003,.003,4,0,.124*Dp*k+.012),anillo(.47,.05,.003,.003,4,0,.1*Dp+.012)],shirt));   /* pechera */
    [.25,.31,.37].forEach(y=>tr.add(mesh(new THREE.SphereGeometry(.007,6,4),0xc9b27a,0,y,(y<.3?(.1+T*.8)*k:(.11+T*.4)*Dp*k)+.008,false)))}
  tr.add(pieza([anillo(.16,.012,.004,.004,4,0,.1+T),anillo(.56,.012,.004,.004,4,0,.066)],os(shirt)));                  /* tapeta */
  tr.add(pieza([anillo(.58,.058,.055,.06,8),anillo(.68,.054,.052,.056,8,0,.006)],piel));                                 /* cuello, más corto y recio */
  /* ---- cabeza: mandíbula, barbilla, pómulos, sienes, cráneo; cara plana por delante ---- */
  /* cabeza algo más grande y más baja: la barbilla casi toca el cuello de la camisa */
  const cab=new THREE.Group();cab.position.set(0,.765,.014+C.corva*.12);cab.scale.setScalar(1.2);tr.add(cab);
  const A=(y,w,f,b,oz)=>anillo(y,w,f,b,12,0,oz,.62);
  cab.add(pieza([A(-.125,.026,.018,.02,.066),A(-.112,.05,.035,.04,.05),A(-.085,.07,.055,.06,.03),A(-.055,.08,.07,.075,.016),A(-.02,.088,.086,.086,.006),
    A(.02,.09,.092,.096,0),A(.05,.088,.098,.1,0),A(.09,.083,.09,.1,-.004),A(.12,.066,.07,.086,-.008),A(.142,.035,.038,.05,-.01)],piel));
  const pelo=ab?0xe0dcd3:v===3?0xbdb7ad:0x2b211a;
  cab.add(pieza([A(-.04,.089,0,.104,-.004),A(.03,.094,.05,.108,-.002),A(.07,.093,.088,.108,-.002),A(.11,.084,.085,.1,-.006),A(.14,.058,.058,.07,-.01),A(.157,.02,.02,.025,-.01)],pelo));
  /* nariz en cuña, ojos en sombra, cejas y orejas */
  const nz=v===6?1.5:1;cab.add(pieza([anillo(-.04,.02*nz,.026*nz,.01,6,0,.088),anillo(-.025,.017*nz,.024*nz,.01,6,0,.09),anillo(.04,.01,.008,.008,6,0,.098)],os(piel)));
  [-1,1].forEach(sx=>{const o=mesh(box(.026,.008,.006),0x2a1d16,sx*.036,.03,.099);o.castShadow=false;cab.add(o);
    const c=mesh(box(.034,.008,.01),pelo,sx*.037,.045,.1);c.rotation.z=sx*-.1;c.castShadow=false;cab.add(c);
    cab.add(pieza([anillo(-.03,.008,.014,.012,6,sx*.093,-.008),anillo(.02,.011,.02,.015,6,sx*.096,-.01),anillo(.035,.006,.01,.01,6,sx*.094,-.012)],piel))});
  const boca=mesh(box(.034,.006,.006),0x5a2e22,0,-.06,.094);boca.castShadow=false;cab.add(boca);
  if(yo)caraAbuelo(cab,piel,pelo,A);
  /* ---- rasgo propio ---- */
  const rasgo=ab?1:v%6;
  if(!yo&&rasgo===1)cab.add(pieza([anillo(-.056,.048,.01,.006,8,0,.093),anillo(-.044,.042,.014,.008,8,0,.096),anillo(-.036,.02,.008,.006,8,0,.097)],pelo)); /* bigote */
  if(ab){[-1,1].forEach(sx=>{const r=mesh(new THREE.TorusGeometry(.021,.003,4,10),0x6b5a3a,sx*.036,.028,.104);r.castShadow=false;cab.add(r)});cab.add(mesh(box(.02,.004,.004),0x6b5a3a,0,.03,.106,false))} /* gafas de pasta */
  if(!yo&&rasgo===2)cab.add(pieza([A(-.142,.03,.03,.02,.07),A(-.115,.068,.055,.05,.05),A(-.08,.088,.074,.07,.028),A(-.045,.094,.084,.084,.014),A(-.02,.093,.082,.084,.006)],0xcfc9be)); /* barba */
  if(!yo&&rasgo===3)[-1,1].forEach(sx=>{const r=mesh(new THREE.TorusGeometry(.022,.0035,4,10),0x1e1e1e,sx*.036,.03,.104);r.castShadow=false;cab.add(r)}); /* gafas */
  if(!yo&&rasgo===4){tr.add(pieza([anillo(.55,.095,.08,.08,10),anillo(.61,.078,.07,.072,10)],0xb23a2a));tr.add(pieza([anillo(.47,.002,.002,.002,3,0,.084),anillo(.57,.05,.018,.018,3,0,.074)],0xb23a2a))} /* pañuelo */
  if(!yo&&rasgo===5){const pl=mesh(new THREE.CylinderGeometry(.0025,.0025,.07,4),0xd9c08a,.025,-.062,.098);pl.rotation.z=1.25;pl.rotation.y=-.3;cab.add(pl)} /* palillo */
  /* ---- sombrero apoyado en la cabeza ---- */
  const tipo=v%3,hy=.078;
  if(yo)sombreroAbuelo(cab,hy);
  else if(ab)cab.add(pieza([anillo(hy-.008,.1,.108,.11,12,0,-.004),anillo(hy+.025,.128,.138,.13,12,0,.006),anillo(hy+.05,.118,.124,.12,12,0,.004),anillo(hy+.066,.07,.07,.07,12)],0x2a2b33),
    pieza([anillo(hy+.064,.008,.008,.008,6),anillo(hy+.09,.004,.004,.004,6)],0x2a2b33));  /* boina */
  else if(tipo===0)cab.add(pieza([anillo(hy,.29,.29,.29,16),anillo(hy+.006,.3,.3,.3,16),anillo(hy+.016,.27,.27,.27,16),anillo(hy+.012,.11,.112,.112,16)],0xe2cf8e),
    pieza([anillo(hy+.005,.098,.104,.108,12),anillo(hy+.09,.094,.1,.104,12),anillo(hy+.115,.074,.08,.084,12),anillo(hy+.12,.02,.02,.02,12)],0xe7d79a),
    pieza([anillo(hy+.012,.101,.107,.111,12),anillo(hy+.036,.1,.106,.11,12)],0x6b3d22));
  else if(tipo===1)cab.add(pieza([anillo(hy-.01,.096,.104,.108,12),anillo(hy+.06,.096,.102,.106,12),anillo(hy+.095,.07,.074,.08,12),anillo(hy+.105,.02,.02,.02,12)],0x5b6b3a),
    pieza([anillo(hy-.016,.07,.06,.01,8,0,.1),anillo(hy-.008,.074,.064,.012,8,0,.1)],0x4a582e));
  else cab.add(pieza([anillo(hy-.006,.096,.104,.108,12,0,-.006),anillo(hy+.06,.128,.13,.13,12,0,-.012),anillo(hy+.09,.06,.06,.06,12,0,-.012)],0x2b2b30));
  /* ---- brazos: deltoides, bíceps, codo, antebrazo, muñeca, mano con dedos y pulgar ---- */
  /* brazo articulado: hombro (a) → codo (codo). La mano y la herramienta cuelgan del codo */
  /* grosor de brazo según la complexión (escala el contorno, no el largo) */
  const Bz=C.b||1,gro=an=>an.map(r=>({y:r.y,pts:r.pts.map(([px,pz])=>[px*Bz,pz*Bz])}));
  const brazo=(x)=>{const a=new THREE.Group();a.position.set(x,.475,0);const sg=Math.sign(x),cy=-.29,enC=an=>gro(an).map(r=>({y:r.y-cy,pts:r.pts}));
    a.add(pieza(gro([anillo(-.27,.047,.05),anillo(-.15,.058,.064,.058),anillo(-.05,.066,.068),anillo(.03,.058,.06)]).map(r=>({y:r.y,pts:r.pts.map(([px,pz])=>[px*H_,pz])})),shirt));
    const codo=new THREE.Group();codo.position.y=cy;a.add(codo);a.userData.codo=codo;
    codo.add(pieza(enC([anillo(-.31,.055,.058),anillo(-.245,.057,.06)]),os(shirt)),                                          /* remango */
      pieza(enC([anillo(-.575,.03,.025),anillo(-.5,.04,.034),anillo(-.4,.052,.05,.046),anillo(-.32,.046,.046,.05),anillo(-.26,.044,.046)]),piel));
    /* mano girada 90°: la palma mira hacia el muslo y el pulgar queda delante, como con el brazo relajado */
    const mano=new THREE.Group();mano.rotation.y=sg*Math.PI/2;codo.add(mano);
    mano.add(pieza(enC([anillo(-.665,.038,.016,.016,8),anillo(-.62,.043,.02,.02,8),anillo(-.575,.033,.024,.024,8)]),piel),          /* palma */
      pieza(enC([anillo(-.73,.03,.012,.012,8,0,-.008),anillo(-.7,.037,.014,.014,8,0,-.005),anillo(-.665,.038,.016,.016,8)]),piel), /* dedos, algo recogidos */
      pieza(enC([anillo(-.665,.009,.009,.009,6,-sg*.036,.012),anillo(-.61,.013,.013,.013,6,-sg*.03,.008)]),piel));              /* pulgar */
    return a};
  const sx=.2*H_,arm=brazo(sx);const hand=new THREE.Group();hand.position.set(0,-.66+.29,0);hand.rotation.x=1.2;hand.add(toolMesh('vara'));arm.userData.codo.add(hand);
  const armL=brazo(-sx);armL.rotation.z=-.06;
  /* el izquierdo sigue a la pierna derecha (se actualiza al dibujar la manga); el codo se dobla más cuando el
     brazo va hacia delante, como al andar de verdad */
  armL.userData.extra=0;armL.userData.codoExtra=0;armL.userData.swing=-.08;
  armL.children[0].onBeforeRender=()=>{armL.rotation.x=armL.userData.swing+armL.userData.extra;armL.userData.codo.rotation.x=-(.14+.55*Math.max(0,-(armL.rotation.x+.08))+armL.userData.codoExtra)};
  /* brazos dentro del tronco (siguen su giro y su balanceo) y un hombro redondeado que tapa la unión */
  tr.add(arm,armL);
  [-1,1].forEach(k=>tr.add(pieza(gro([anillo(.4,.05,.055,.055,10,k*sx/Bz,0),anillo(.44,.074,.072,.074,10,k*sx/Bz,0),anillo(.48,.08,.075,.078,10,k*sx/Bz,0),
    anillo(.515,.068,.064,.066,10,k*sx/Bz,0),anillo(.54,.036,.036,.036,10,k*sx/Bz,0)]).map(r=>({y:(r.y-.475)*Bz+.475,pts:r.pts})),shirt)));
  scene.add(g);return {g,L,R,arm,hand,cab,tr,armL,codo:arm.userData.codo,am:0};
}
/* paso: fase del ciclo y si anda (1) o está quieto (0). Cadera adelante y atrás, rodilla que se dobla al
   llevar la pierna hacia delante, pie que se mantiene casi plano, cuerpo que sube y baja dos veces por
   ciclo, tronco que gira un poco contra las piernas y se balancea de lado, y cabeza que compensa. */
/* curvas de la marcha humana (grados, a lo largo de un paso completo de cada pierna: 0 = el talón toca el suelo,
   ~0,6 = la punta despega). Cadera: adelante positivo. Rodilla: flexión. Tobillo: punta arriba positivo.
   Son las curvas típicas de un análisis de marcha, algo suavizadas */
const MARCHA={
  cad:[[0,25],[.15,20],[.35,2],[.52,-10],[.62,-6],[.75,15],[.88,27],[1,25]],
  rod:[[0,4],[.13,18],[.38,4],[.52,18],[.62,42],[.72,60],[.86,30],[.96,6],[1,4]],
  tob:[[0,0],[.08,-6],[.3,8],[.46,10],[.6,-16],[.7,-4],[.8,2],[1,0]]};
function curva(k,f){f-=Math.floor(f);for(let i=0;i<k.length-1;i++)if(f<=k[i+1][0]){const t=(f-k[i][0])/(k[i+1][0]-k[i][0]),u=t*t*(3-2*t);return (k[i][1]+(k[i+1][1]-k[i][1])*u)*Math.PI/180}return k[0][1]*Math.PI/180}
/* paso: fase del ciclo (radianes) y si anda (1) o está quieto (0). Talón que pisa con la punta arriba, pie que
   apoya plano, rodilla que amortigua al cargar el peso, talón que se despega, punta que empuja y pierna que
   pasa doblada; cuerpo que baja en cada pisada y sube al pasar sobre la pierna; tronco que gira y se mece */
function andar(p,fase,anda,extra=0){p.am+=((anda?1:0)-p.am)*.18;const a=p.am;
  const f0=fase/(Math.PI*2);
  const pierna=(lg,f)=>{lg.rotation.x=-curva(MARCHA.cad,f)*a;lg.rod.rotation.x=curva(MARCHA.rod,f)*a;lg.tob.rotation.x=-curva(MARCHA.tob,f)*a};
  pierna(p.L,f0);pierna(p.R,f0+.5);
  /* brazos: cada uno va con la pierna contraria, hacia delante y también hacia atrás (el codo pasa por detrás
     de la espalda). Se calcula a partir de la cadera de esa pierna, centrado en su punto medio */
  const nrm=f=>(curva(MARCHA.cad,f)*180/Math.PI-7.5)/17.5;
  p.brz=-.08-.4*nrm(f0)*a;if(p.armL)p.armL.userData.swing=-.08-.4*nrm(f0+.5)*a;
  /* el cuerpo está más bajo al pisar (doble apoyo) y más alto al pasar sobre la pierna apoyada */
  const s=Math.sin(fase);
  if(p.tr){p.tr.rotation.y=.08*s*a;p.tr.rotation.z=.022*s*a;p.tr.position.y=p.tr.userData.y0+(.026*Math.abs(s)-.016)*a+extra}
  if(p.cab)p.cab.rotation.y=-.06*s*a}
/* salto: en el aire sube las dos rodillas semiflexionadas, una algo más (más al subir, menos al bajar,
   preparando la caída), adelanta un poco
   el tronco y sube los brazos; al aterrizar flexiona las piernas y baja el cuerpo un instante (amortigua) */
function saltoPose(p,enAire,vy,dt){p.ai=(p.ai||0)+((enAire?1:0)-(p.ai||0))*Math.min(1,dt*14);
  if(!enAire&&p.enAire&&(p.vyMin||0)<-3)p.at=.22;p.enAire=enAire;p.vyMin=enAire?Math.min(p.vyMin||0,vy):0;p.at=Math.max(0,(p.at||0)-dt);
  const a=p.ai,at=p.at/.22,enc=vy>0?1:.55;p.armL.userData.extra+=-.9*a;p.armL.userData.codoExtra+=.5*a;
  if(a<.01&&at<=0){p.tr.rotation.x=p.tr.userData.rx0;return}
  const flex=(lg,cad,rod)=>{lg.rotation.x+=cad;lg.rod.rotation.x+=rod;lg.tob.rotation.x-=(cad+rod)*.6};
  /* las dos rodillas arriba y semiflexionadas, una algo más que la otra */
  flex(p.L,-.62*enc*a-.32*at,1.0*enc*a+.65*at);flex(p.R,-.4*enc*a-.32*at,.78*enc*a+.65*at);
  p.tr.rotation.x=p.tr.userData.rx0+.1*enc*a+.14*at;p.tr.position.y-=.075*at;p.arm.rotation.x-=.5*a;if(p.codo)p.codo.rotation.x-=.5*a}
/* ordeñar a mano: estira el brazo hacia la copa, agarra la rama y tira hacia abajo arrastrando las aceitunas */
function poseMano(u){u=Math.max(0,Math.min(1,u));let x,cd;
  if(u<.42){const k=suave(u/.42);x=-.3-2.05*k;cd=.9-.62*k}
  else if(u<.52){x=-2.35;cd=.28+.08*Math.sin((u-.42)/.1*Math.PI)}
  else{const k=suave((u-.52)/.48);x=-2.35+1.95*k;cd=.28+.55*Math.sin(k*Math.PI*.8)}
  return {x,cd,c:-.34*Math.sin(Math.min(1,u*1.3)*Math.PI*.9)}}
/* giro suave hacia un rumbo */
function girar(p,rumbo,dt,vel=7){let d=rumbo-p.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));p.g.rotation.y+=d*Math.min(1,dt*vel)}
/* el paso avanza con la distancia recorrida (los pies no patinan) */
function pasoRecorrido(p){const d=p.px0===undefined?0:Math.hypot(p.x-p.px0,p.z-p.pz0);p.px0=p.x;p.pz0=p.z;p.fase=(p.fase||0)+d*2.3;return d}
/* gesto durante una pausa: 0 se seca la frente con el antebrazo, 1 mira la copa con los brazos en jarra */
function gestoPausa(p,g,t){const k=Math.min(1,t*3);
  if(g===0){p.armL.userData.extra=-2.5*k;p.armL.userData.codoExtra=1.7*k;if(p.cab)p.cab.rotation.x=.12*k}
  else{p.armL.userData.extra=-.25*k;p.armL.userData.codoExtra=1.3*k;p.arm.rotation.z=.25*k;if(p.cab)p.cab.rotation.x=-.4*k}}
/* brazo de la herramienta. u (0–1) = momento del golpe, o null si no golpea:
   coge impulso hacia atrás, baja de golpe, acompaña el golpe y vuelve. Sin golpe, el brazo acompaña el paso
   y se mueve un poco con la respiración. La cabeza acompaña el golpe con un leve cabeceo. */
const suave=x=>x*x*(3-2*x);
function animBrazo(p,u,t,sem=0,modo){let x,z=0,c=0;
  if(modo==='vareo'&&u!==null&&u!==undefined){u=((u%1)+1)%1;
    /* varear la copa: brazo arriba, coge impulso hacia atrás y golpea las ramas por encima de la cabeza */
    x=u<.4?-1.5-.55*suave(u/.4):u<.5?-2.05+1.05*((u-.4)/.1)**2:-1-.5*suave((u-.5)/.5);z=-.1;c=-.32+.06*Math.sin(u*Math.PI*2)}
  else if(modo==='rastrillo'&&u!==null&&u!==undefined){u=Math.max(0,Math.min(1,u));
    /* rastrillar: estira el brazo hacia delante y tira hacia sí, con un leve giro */
    x=u<.35?-.3-.75*suave(u/.35):-1.05+1.2*suave((u-.35)/.65);z=-.1*Math.sin(u*Math.PI);c=.08*Math.sin(u*Math.PI)}
  else if(u!==null&&u!==undefined){u=Math.max(0,Math.min(1,u));
    if(u<.32)x=-.25-1.85*suave(u/.32);
    else if(u<.52){const k=(u-.32)/.2;x=-2.1+2.75*k*k}
    else x=.65-.9*suave((u-.52)/.48);
    z=-.18*Math.sin(u*Math.PI);c=u>.3&&u<.7?.14*Math.sin((u-.3)/.4*Math.PI):0}
  /* andando, cada brazo va al revés que su pierna: el derecho con la izquierda */
  else x=(p.brz??-.08)+.04*Math.sin(t*1.7+sem);
  /* codo: al coger impulso se dobla, al golpear se estira y luego acompaña; al rastrillar se estira al
     alcanzar y se dobla al tirar; andando, se dobla más cuando el brazo va hacia delante */
  let cd;
  if(modo==='vareo'&&u!==null&&u!==undefined){const v=((u%1)+1)%1;cd=v<.4?.25+.4*suave(v/.4):v<.5?.65-.5*((v-.4)/.1):.15+.1*suave((v-.5)/.5)}
  else if(modo==='rastrillo'&&u!==null&&u!==undefined)cd=u<.35?.55-.4*suave(u/.35):.15+.75*suave((u-.35)/.65);
  else if(u!==null&&u!==undefined)cd=u<.32?.2+.7*suave(u/.32):u<.52?.9-.8*((u-.32)/.2):.1+.15*suave((u-.52)/.48);
  else cd=.14+.55*Math.max(0,-(x+.08));   /* el codo se dobla al ir el brazo adelante y casi se estira al ir atrás */
  /* orientación de la herramienta en la mano: el rastrillo se lleva hacia abajo, con el peine cerca del suelo
     delante de los pies; al rastrillar se adelanta para alcanzar y vuelve al tirar. El resto, como siempre */
  const rastr=modo==='rastrillo',quieto=u===null||u===undefined,
    hx=modo==='vareo'?1.9:!rastr?1.2:quieto?(Math.PI-.68)-(x-cd):u<.35?2.9-.45*suave(u/.35):2.45+.45*suave((u-.35)/.65);  /* quieto: casi vertical hacia abajo, sin tocar el suelo */
  if(p.hand)p.hand.rotation.x+=(hx-p.hand.rotation.x)*.3;
  p.arm.rotation.x=x;p.arm.rotation.z=z;if(p.codo)p.codo.rotation.x=-cd;if(p.cab)p.cab.rotation.x=c}
/* tu camisa: azul mahón lisa */
const P=Object.assign(person(0x4a6a8c),{x:S.px??2,z:S.pz??-6,y:0,vy:0,ground:true,yaw:0,pitch:.38,dist:9.5,fp:false,walk:0,face:0,swing:0});
if(!zoneOn(zoneAt(P.x,P.z))||blocked(P.x,P.z,.4)){P.x=2;P.z=-6}P.y=H(P.x,P.z);
const fpv=new THREE.Group();fpv.position.set(.38,-.45,-.55);fpv.rotation.x=-1;fpv.visible=false;camera.add(fpv);
function setTool(id){if(!hasTool(id))return;S.tool=id;P.hand.clear();P.hand.add(toolMesh(id));fpv.clear();fpv.add(toolMesh(id,true));P.cd=0;renderBar(true)}
/* camisas con la paleta del campo: blanco roto, azul mahón, ocre, oliva y terracota */
const SHIRT=[0xe3dac4,0x3e5c7a,0xc08a3e,0x6b7a3a,0xa5533a];
const crew=[];
let spawnInit=false;
function arrive(x,z,txt,msg){if(!spawnInit)return;SFX.buy();pop(x,H(x,z)+3,z,txt);flash(msg)}
function syncCrew(){while(crew.length<Math.min(lvl('jornalero'),15)){const c=person(SHIRT[crew.length%5],crew.length+1);c.x=DOOR.x+(Math.random()-.5)*.8;c.z=DOOR.z;c.tree=null;c.wait=0;c.g.position.set(c.x,H(c.x,c.z),c.z);crew.push(c);
  arrive(c.x,c.z,'¡Nuevo jornalero!','Un jornalero sale del cortijo hacia el olivar')}syncMach()}
function pickTree(a,filter){let best=null,bd=1e9;const live=T.filter(t=>zoneOn(t.zone)&&(!filter||filter(t)));if(!live.length)return null;
  for(let k=0;k<12;k++){const t=live[Math.floor(Math.random()*live.length)],d=(t.x-a.x)**2+(t.z-a.z)**2;if(d<bd){bd=d;best=t}}return best}
