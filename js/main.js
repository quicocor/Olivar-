/* Olivar: la campaña · Arranque, tiempo fuera y bucle principal */
/* ================= TAMAÑO ================= */
function resize(){const w=view.clientWidth,h=view.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
/* los olivos cargados a menos de esta distancia de ti sueltan aceituna sola (de vuelo, al suelo) */
const RADIO_CAIDA=65;
const DIRCAM=new THREE.Vector3(),LD=new THREE.Vector3(),LR=new THREE.Vector3(),LU=new THREE.Vector3(),LC=new THREE.Vector3(),ARRIBA=new THREE.Vector3(0,1,0);
/* la zona de sombras se mueve en saltos de un téxel, medidos en el plano de la luz: así las sombras no tiemblan
   al caminar o girar la cámara */
function encajarSombra(x,y,z){const sc=sun.shadow.camera,tx=(sc.right-sc.left)/sun.shadow.mapSize.x;
  LD.copy(SUNOFF).normalize();LR.crossVectors(ARRIBA,LD).normalize();LU.crossVectors(LD,LR);LC.set(x,y,z);
  const a=Math.round(LC.dot(LR)/tx)*tx,b=Math.round(LC.dot(LU)/tx)*tx,c=LC.dot(LD);
  LC.copy(LR).multiplyScalar(a).addScaledVector(LU,b).addScaledVector(LD,c);
  sun.target.position.copy(LC);sun.position.copy(LC).add(SUNOFF)}
const ro=new ResizeObserver(resize);ro.observe(view);

/* ================= TIEMPO FUERA ================= */
{const away=Math.min((Date.now()-S.t)/1000,8*3600),k=crewKg();
 if(away>30){
   llenarMantas(away);
   /* la cuadrilla trabaja mientras quede aceituna: lo que queda hoy y, si pasan jornadas, lo de cada amanecer */
   const dias=Math.floor((S.clock+away*RITMO)/JORNADA),hoy=kgEnOlivos();let lleno=0;for(const t of T)if(zoneOn(t.zone))lleno+=ocap(t)*kgOf(t.zone);
   let kk=Math.min(k*away*(has('focos')?1:.775),hoy+dias*lleno*.9);
   if(kk>0){if(!dias&&hoy>0){const f=Math.max(0,1-kk/hoy);for(const t of T)if(zoneOn(t.zone))t.charge*=f}
     const g=kk*price();S.eur+=g;S.earned+=g;S.totKg+=kk;log(`Mientras no estabas, la cuadrilla vendió ${fmt(kk)} kg (+${eur(g)}), descansando de noche.`)}
   avanzarReloj(away*RITMO)}}

/* ================= BUCLE ================= */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const HUDS={disp:S.eur,prev:S.eur,rate:0,e0:0,t:0},vB=new THREE.Vector3();let colT=0,last=performance.now(),clock=0,saveT=0,uiT=0,miniT=0,mT=0;
function frame(now){
  const real=Math.min((now-last)/1000,3600);last=now;
  if(paused||sleeping){renderer.render(scene,camera);requestAnimationFrame(frame);return}
  const dt=Math.min(real,.05);clock+=dt;
  /* con el menú o la entrada a la vista la finca se queda quieta: solo se mueven el viento y la cámara */
  const ed=introActiva?0:dt*TS,er=introActiva?0:real*TS;if(!introActiva)S.play=(S.play||0)+real;
  /* jugador */
  let f=0,s=0;if(keys.has('KeyW')||keys.has('ArrowUp'))f++;if(keys.has('KeyS')||keys.has('ArrowDown'))f--;if(keys.has('KeyD')||keys.has('ArrowRight'))s++;if(keys.has('KeyA')||keys.has('ArrowLeft'))s--;
  f-=joyY;s+=joyX;if(shopOpen||millOpen)f=s=0;const len=Math.hypot(f,s);if(len>1){f/=len;s/=len}
  const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),rx=-Math.cos(P.yaw),rz=Math.sin(P.yaw);
  const zNow=zoneAt(P.x,P.z),pie=spd(lvl('botas')),cam=enCamino(P.x,P.z);
  const spNow=(riding?(cam?Math.max(13,pie*1.7):Math.max(5,pie*.65)):enBici?(cam?pie*2:pie*.75):pie)*(zNow==='cerro'&&has('z_senda')?2:1)*buffMul();
  if(zNow!==P.zone){P.zone=zNow;$('zName').textContent=ZONES[zNow].n;$('zVar').textContent=`${VAR[zNow].n} · ${fmt(kgOf(zNow))} kg por aceituna`;const zt=$('zoneTag');zt.classList.remove('new');void zt.offsetWidth;zt.classList.add('new')}
  const mx=(fx*f+rx*s)*spNow*dt,mz=(fz*f+rz*s)*spNow*dt;const moving=len>.1;
  const ok=(x,z)=>{if(Math.abs(x)>MAPA-1||Math.abs(z)>MAPA-1)return false;const zn=zoneAt(x,z);if(!zoneOn(zn)){if(flashT<=0)flash(`Cancela cerrada: compra «${ZONES[zn].n}» en la tienda del cortijo`);return false}return riding?(!treeBlock(x,z,.75)&&!blocked(x,z,1.1)):(!treeBlock(x,z)&&!blocked(x,z,.35))};
  if(mx&&ok(P.x+mx,P.z))P.x+=mx;if(mz&&ok(P.x,P.z+mz))P.z+=mz;
  const gy=H(P.x,P.z);P.vy-=25*dt;P.y+=P.vy*dt;if(P.y<=gy){P.y=gy;P.vy=0;P.ground=true}
  if(moving){P.face=Math.atan2(fx*f+rx*s,fz*f+rz*s);P.walk+=dt*spd(lvl('botas'))*1.6}
  if(P.fp)P.face=P.yaw;
  let da=P.face-P.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));P.g.rotation.y+=da*Math.min(1,dt*12);
  P.g.position.set(P.x,P.y,P.z);
  if(riding){S.trx=P.x;S.trz=P.z;S.trh=P.g.rotation.y}
  if(enBici){S.bix=P.x;S.biz=P.z;S.bih=P.g.rotation.y}
  {const bg=BICI.g;bg.visible=has('bici');if(bg.visible){const ox=bg.position.x,oz=bg.position.z;bg.position.set(S.bix,H(S.bix,S.biz),S.biz);bg.rotation.y=S.bih;const dd=Math.hypot(S.bix-ox,S.biz-oz);if(dd<3){BICI.ruedas.forEach(w=>w.rotation.x+=dd/.36);BICI.biela.rotation.x+=dd/.5}}}
  {const tg=TRAC.g,show=has('tractor');tg.visible=show;if(show){const ox=tg.position.x,oz=tg.position.z;tg.position.set(S.trx,H(S.trx,S.trz),S.trz);tg.rotation.y=S.trh;
    const dd=Math.hypot(tg.position.x-ox,tg.position.z-oz);if(dd<3)TRAC.wheels.forEach(w=>w.p.rotation.x+=dd/w.r);
    const fl=Math.min(1,(riding?S.carry:S.rem.kg)/remCap(lvl('remolqueT'))),on=fl>.02;TRAC.pile.scale.set(on?.85*Math.sqrt(fl)+.1:.0001,on?.45*fl+.05:.0001,on?1.1*Math.sqrt(fl)+.1:.0001);
    if(TRAC.vibT>0){TRAC.vibT-=dt;TRAC.vib.position.x=.95+Math.sin(clock*80)*.05}}}
  andar(P,P.walk*.9,moving&&P.ground&&!reduce);P.g.position.y=P.y+(enBici?.55:0);
  P.cd=(P.cd||0)-dt;if((tapQ||holding||(keys.has('KeyE')&&!nearShop()))&&P.cd<=0){tapQ=false;act()}
  if(barT>0){barT-=dt;if(barT<=0)renderBar(false)}
  if(questFlash>0){questFlash-=dt;if(questFlash<=0)checkQuest()}
  $('bar').hidden=riding||enBici;
  /* el golpe dura lo que se le haya dado (cada herramienta el suyo): u va siempre de 0 a 1 */
  if(P.swing>(P.swPrev||0)+.01){P.swMax=P.swing;P.mLado=!P.mLado}P.swPrev=P.swing;
  if(P.swing>0)P.swing-=dt;const k=Math.max(0,P.swing)/(P.swMax||.35);
  if(S.tool==='mano'&&P.swing>0&&!riding){
    /* a mano se alternan los brazos: uno estira y tira de la rama mientras el otro descansa */
    const m=poseMano(1-k);
    if(P.mLado){animBrazo(P,null,clock,0);P.armL.userData.extra=m.x-P.armL.userData.swing;P.armL.userData.codoExtra=m.cd-.14}
    else{animBrazo(P,null,clock,0);P.arm.rotation.x=m.x;P.codo.rotation.x=-m.cd;P.arm.rotation.z=-.12;P.armL.userData.extra=0;P.armL.userData.codoExtra=0}
    P.cab.rotation.x=m.c}
  else{animBrazo(P,P.swing>0?1-k:null,clock,0,S.tool==='rastrillo'?'rastrillo':null);P.armL.userData.extra=0;P.armL.userData.codoExtra=0}
  saltoPose(P,!P.ground&&!riding&&!enBici,P.vy,dt);fpv.rotation.x=P.swing>0?-.2-1.7*(1-k):-1;
  /* cámara */
  const eye=riding?2.7:enBici?2.1:1.6;
  if(P.fp){camera.fov=72;camera.position.set(P.x,P.y+eye,P.z);camera.lookAt(P.x+Math.sin(P.yaw)*Math.cos(P.pitch),P.y+eye-Math.sin(P.pitch),P.z+Math.cos(P.yaw)*Math.cos(P.pitch));P.g.visible=false;fpv.visible=!riding}
  else{camera.fov=60;const d=P.dist,cx=P.x-Math.sin(P.yaw)*Math.cos(P.pitch)*d,cz=P.z-Math.cos(P.yaw)*Math.cos(P.pitch)*d;let cy=P.y+2+Math.sin(P.pitch)*d;cy=Math.max(cy,H(cx,cz)+.6);
    camera.position.set(cx,cy+(riding?1.5:0),cz);camera.lookAt(P.x,P.y+(riding?2.4:1.9),P.z);P.g.visible=!riding;fpv.visible=false}
  camaraIntro(dt);camera.updateProjectionMatrix();abueloTick(dt);
  cicloTick(er);suenoTick();basculaTick(dt);{camera.getWorldDirection(DIRCAM);const l=Math.hypot(DIRCAM.x,DIRCAM.z)||1;encajarSombra(P.x+DIRCAM.x/l*30,P.y,P.z+DIRCAM.z/l*30)}
  /* olivos */
  let td=false;
  const RG={},DR={};for(const z in VAR){RG[z]=regen(z)*REBROTE;DR[z]=zoneOn(z)?dropR(z):0}
  for(let i=0;i<NT;i++){const t=T[i];if(t.charge<1)t.charge=Math.min(1,t.charge+RG[t.zone]*ed);
    if(t.charge>.6&&pCount<1400&&zoneOn(t.zone)&&Math.random()<.03*ed&&(t.x-P.x)**2+(t.z-P.z)**2<RADIO_CAIDA*RADIO_CAIDA){const v=VAR[t.zone];take(t,1);spawn(t.x+(Math.random()-.5)*t.s,t.y+1.9*t.s*v.shape[1],t.z+(Math.random()-.5)*t.s,kgOf(t.zone),v.oli,v.os,.7)}
    if(DR[t.zone]&&t.charge>.25&&pCount<1800&&Math.random()<DR[t.zone]*ed){const v=VAR[t.zone];take(t,1);t.shake=.15;spawn(t.x+(Math.random()-.5)*t.s,t.y+1.9*t.s,t.z+(Math.random()-.5)*t.s,kgOf(t.zone),v.oli,v.os,.8)}const v=Math.min(NO,Math.ceil(t.charge*NO-.001));if(v!==t.vis){t.vis=v;t.dirty=true}const dn=t.charge<.06;if(dn!==t.done){t.done=dn;t.dirty=true}
    if(t.shake>0){t.shake-=dt;if(t.shake<=0)t.shake=0;t.dirty=true}if(t.dirty){writeTree(i);td=true}}
  if(td)flushTrees();
  /* aceitunas en el suelo */
  const c=cap(),pz0=zoneAt(P.x,P.z),aPie=!riding&&!enBici,gl=manoR(lvl('guantes'));const vac=aPie&&S.tool==='aspiradora'&&(holding||keys.has('KeyE'))&&!shopOpen&&!millOpen,mg=!aPie?0:(vac?vacR(lvl('motor')):(S.tool==='rastrillo'?rakeR(lvl('rastrillo')):1.2)*gl)*(pz0==='llanos'&&has('z_barre')?3:1);
  if(vac&&Math.random()<dt*20){P.swing=.15}
  if(AU.ctx){const tn=AU.ctx.currentTime,mv=Math.hypot(mx,mz)/Math.max(dt,1e-4);
    {const sp=riding?Math.min(mv,16)/16:0,f=40+sp*22;AU.eng.eg.gain.setTargetAtTime(riding?.05+sp*.03:0,tn,.25);AU.eng.eo.frequency.setTargetAtTime(f,tn,.4);AU.eng.eo2.frequency.setTargetAtTime(f*2,tn,.4);AU.eng.pl.frequency.setTargetAtTime(6+sp*8,tn,.4);AU.eng.ef.frequency.setTargetAtTime(150+sp*90,tn,.4)}
    AU.vac.vg.gain.setTargetAtTime(vac?.12:0,tn,.08);
    AU.amb.lg.gain.setTargetAtTime(riding?.006:.018,tn,.5)}
  colT+=dt;const colUp=colT>.5;if(colUp)colT=0;
  const envejece=fase()==='noche'?0:ed,frescor=fase()==='noche'?.1:0;
  let pc=0;for(let i=0;i<MAXP;i++){if(!pa[i])continue;pt[i]+=envejece;
    const dx=P.x-px[i],dy=P.y+.8-py[i],dz=P.z-pz[i],d=Math.hypot(dx,dy,dz);
    const life=lifeOf(i),left=life-pt[i];
    if(left<=0&&pr[i]&&!pm[i]){pa[i]=0;D.position.set(0,-50,0);D.rotation.set(0,0,0);D.scale.setScalar(.0001);D.updateMatrix();pick.setMatrixAt(i,D.matrix);continue}
    if(colUp&&pcol[i]!==0xffc83a){pick.setColorAt(i,TC.setHex(pcol[i]).lerp(DULL,Math.min(1,(1-qOf(i))*1.6)).lerp(ROTC,left<ROT?Math.min(1,1-left/ROT):0))}
    const att=aPie&&S.carry<c&&(d<mg||(pm[i]&&d<30))&&(pr[i]||py[i]<P.y+3);
    if(att){const sp=Math.min(d,(vac||pm[i]?24:16)*gl*dt);px[i]+=dx/d*sp;py[i]+=dy/d*sp;pz[i]+=dz/d*sp;
      if(d<.7){pa[i]=0;pm[i]=0;const q=Math.min(1,qOf(i)+frescor);addCarry(pv[i],q,VAR[zoneAt(px[i],pz[i])].oilY);S.q.ground+=pv[i];SFX.pick();if(q<.75&&!S.tipSuelo){S.tipSuelo=1;log('La aceituna que pasa tiempo en el suelo pierde calidad y se paga peor. Recógela rápido o usa mantas.');flash('Aceituna de suelo: se paga peor que la de vuelo')}D.position.set(0,-50,0);D.scale.setScalar(.0001);D.updateMatrix();pick.setMatrixAt(i,D.matrix);continue}}
    else{if(S.carry>=c)pm[i]=0;if(pr[i]&&py[i]>pg[i]+.03){pr[i]=0;vy[i]=0;vx[i]=vz[i]=0}}
    if(pm[i]){pmT[i]-=dt;if(pmT[i]<=0)pm[i]=0}
    /* en el aire: cae dando vueltas; al tocar suelo da un bote pequeño y luego rueda */
    if(!att&&!pr[i]){vy[i]-=20*dt;const nx=px[i]+vx[i]*dt,nz=pz[i]+vz[i]*dt;if(zoneOn(zoneAt(nx,nz))){px[i]=nx;pz[i]=nz}else{vx[i]=vz[i]=0}py[i]+=vy[i]*dt;
      prx[i]+=dt*7;
      const g=Math.max(H(px[i],pz[i]),.4)+.12;if(py[i]<=g){py[i]=g;
        if(pbo[i]>0&&vy[i]<-3){pbo[i]--;vy[i]=-vy[i]*.28;vx[i]*=.55;vz[i]*=.55}else{pr[i]=2;prt[i]=0;vx[i]*=.5;vz[i]*=.5;pg[i]=g}}}
    /* rodando: la cuesta la empuja, el rozamiento la frena y en poco más de un segundo se para */
    else if(!att&&pr[i]===2){const x=px[i],z=pz[i],gx=(H(x+.3,z)-H(x-.3,z))/.6,gz=(H(x,z+.3)-H(x,z-.3))/.6;
      vx[i]+=-gx*9*dt;vz[i]+=-gz*9*dt;const fr=Math.max(0,1-3.2*dt);vx[i]*=fr;vz[i]*=fr;prt[i]+=dt;
      const nx=x+vx[i]*dt,nz=z+vz[i]*dt;if(zoneOn(zoneAt(nx,nz))&&!blocked(nx,nz,.1)){px[i]=nx;pz[i]=nz}else{vx[i]=vz[i]=0}
      const v=Math.hypot(vx[i],vz[i]);prx[i]+=v*dt/.12;if(v>.01)pry[i]=Math.atan2(vx[i],vz[i]);
      py[i]=pg[i]=Math.max(H(px[i],pz[i]),.4)+.12;if(v<.12||prt[i]>1.6){pr[i]=1;vx[i]=vz[i]=0}}
    /* la aceituna dorada destella de vez en cuando */
    const brillo=pcol[i]===0xffc83a&&pr[i]?1+.3*Math.pow(Math.max(0,Math.sin(clock*2.2+i)),12):1;
    D.position.set(px[i],py[i]-(left<ROT&&pr[i]?.1*(1-left/ROT):0),pz[i]);D.rotation.set(prx[i],pry[i],0,'YXZ');D.scale.setScalar(psz[i]*brillo*(left<ROT?Math.max(.15,left/ROT):1));D.updateMatrix();pick.setMatrixAt(i,D.matrix);pc++}
  pCount=pc;
  pick.instanceMatrix.needsUpdate=true;if(colUp)pick.instanceColor.needsUpdate=true;
  /* báscula */
  if(Math.hypot(P.x-BAS.x,P.z-BAS.z)<2.4&&S.carry>0){if(basculaAbierta())sell();else if(!basAviso){basAviso=true;flash('La báscula está cerrada hasta las 6:00'+(has('almazara')?': descarga en la tolva de la almazara':''))}}else if(Math.hypot(P.x-BAS.x,P.z-BAS.z)>2.8)basAviso=false;
  if(has('almazara')&&S.carry>0&&Math.hypot(P.x-MILL.x,P.z-(MILL.z-.0))<2.3&&!S.mill.cool){unloadTolva();S.mill.cool=1}else if(Math.hypot(P.x-MILL.x,P.z-MILL.z)>2.6)S.mill.cool=0;
  almazaraTick(er,dt);
  /* a pie junto al tractor: el capazo se vacía en el remolque */
  if(has('tractor')&&!riding&&!enBici&&S.carry>0&&Math.hypot(P.x-S.trx,P.z-S.trz)<3.4){const room=remCap(lvl('remolqueT'))-S.rem.kg;
    if(room>.01){const k=Math.min(S.carry,room),f=k/S.carry;S.rem.kg+=k;S.rem.v+=S.carryV*f;S.rem.y+=S.carryY*f;S.carry-=k;S.carryV-=S.carryV*f;S.carryY-=S.carryY*f;if(S.carry<.01)S.carry=S.carryV=S.carryY=0;
      SFX.patter(6);pop(S.trx,H(S.trx,S.trz)+2.6,S.trz,`+${fmt(k)} kg al remolque`);S.q.remolque=1;update()}
    else if(flashT<=0)flash('Remolque lleno: súbete (T) y llévalo a la báscula o a la almazara')}
  /* mantas: se llenan solas y se vacían al pisarlas */
  mT+=real;let mDirty=false;
  if(mT>.5)llenarMantas(mT*TS);
  S.mantas.forEach((m,j)=>{const t=T[m.t];
    if(aPie&&m.kg>=.5&&S.carry<c&&Math.hypot(P.x-t.x,P.z-t.z)<1.9*t.s+.4){const take=Math.min(m.kg,c-S.carry);addCarry(take,1,VAR[t.zone].oilY);m.kg-=take;writeManta(j);mDirty=true;pop(t.x,t.y+2.6*t.s,t.z,`+${fmt(take)} kg de la manta`);SFX.patter(5)}});
  if(mT>.5){mT=0;mDirty=true}
  if(mDirty)flushM();
  /* cuadrilla */
  /* cada jornalero vende lo que saca de su olivo; cuando lo deja pelado busca otro */
  const cuadrillaVende=(g,z)=>{S.totKg+=g;const inT=has('acarreo')?toTolva(g,1,VAR[z].oilY):0,rest=g-inT;S.eur+=rest*price();S.earned+=rest*price();PASIVO+=rest*price()};
  {const k=S.zones.join()+(has('almazara')?1:0);if(k!==navKey){navKey=k;buildNav();[...crew,...sweepers,...harvs].forEach(a=>{a.need=true;a.path=null})}}
  pathBudget=3;
  crew.forEach((w,i)=>{
    pasoRecorrido(w);w.armL.userData.extra=0;w.armL.userData.codoExtra=0;
    if(!w.tree&&w.idleT>0&&!descanso()){w.idleT-=dt;return}
    if(descanso()){
      if(w.home)return;
      if(aCasa(w,[DOOR.x,DOOR.z],3.6,dt)){w.home=true;w.g.visible=false;w.tree=null;return}
      if(w.head!==undefined)girar(w,w.head,dt);andar(w,w.fase,!reduce);animBrazo(w,null,clock,i);
      w.g.position.set(w.x,H(w.x,w.z),w.z);return}
    if(w.home){w.wake=(w.wake||0)+dt;if(w.wake<i*1.5)return;w.home=false;w.wake=0;w.x=DOOR.x;w.z=DOOR.z;w.g.visible=true;w.tree=null}
    if(w.homeGoal){w.homeGoal=null;w.tree=null;w.path=null}
    if(!w.tree||!zoneOn(w.tree.zone)||w.fail||w.tree.charge<.06){w.fail=false;w.tree=pickTree(w,t=>t.charge>.15);w.wait=0;if(!w.tree){w.idleT=1.5;andar(w,0,false);animBrazo(w,null,clock,i);w.g.position.set(w.x,H(w.x,w.z),w.z);return}const t=w.tree;w.lado=i*2.3+Math.random()*.8;w.goal=[t.x+Math.cos(w.lado)*1.5*t.s,t.z+Math.sin(w.lado)*1.5*t.s];w.need=true;w.path=null}
    planPath(w);const t=w.tree;
    if(w.need||!w.path){andar(w,0,false);animBrazo(w,null,clock,i)}
    else if(!follow(w,3.6,dt)){if(w.head!==undefined)girar(w,w.head,dt);andar(w,w.fase,!reduce);animBrazo(w,null,clock,i)}
    else{w.wait+=dt;girar(w,Math.atan2(t.x-w.x,t.z-w.z),dt,5);andar(w,0,false);
      if(w.trabT===undefined)w.trabT=7+Math.random()*6;
      if(w.pausa>0){
        /* pausa: se seca la frente o mira la copa; luego se cambia de lado del olivo */
        w.pausa-=dt;animBrazo(w,null,clock,i);gestoPausa(w,w.gesto,2.6-w.pausa);
        if(w.pausa<=0){w.lado=(w.lado||0)+1+Math.random()*1.4;w.goal=[t.x+Math.cos(w.lado)*1.5*t.s,t.z+Math.sin(w.lado)*1.5*t.s];w.need=true;w.path=null;w.trabT=8+Math.random()*7}}
      else{
        /* varea la copa a su ritmo (cada uno desfasado); el olivo se sacude justo cuando la vara golpea */
        const u=reduce?.45:(clock*.8+i*.37)%1;animBrazo(w,u,clock,i,'vareo');if((w.u??0)<.47&&u>=.47)t.shake=.25;w.u=u;
        w.trabT-=dt;if(w.trabT<=0){w.pausa=2.6;w.gesto=Math.random()<.5?0:1}
        /* (rinde algo más mientras varea para compensar las pausas y los cambios de lado) */
        const kgO=ocap(t)*kgOf(t.zone),dc=Math.min(t.charge,jornKg()*1.25*ed/kgO);t.charge-=dc;if(t.charge<.06&&t.charge+dc>=.06)S.q.pelCuad=(S.q.pelCuad||0)+1;cuadrillaVende(dc*kgO,t.zone)}}
    w.g.position.set(w.x,H(w.x,w.z),w.z)});
  /* cuerpos de la cuadrilla: si dos jornaleros (o un jornalero y tú) se acercan demasiado, se apartan un poco
     cada uno, sin meterse en paredes ni troncos */
  {const R=.62,vis=crew.filter(w=>w.g.visible&&!w.home);
    const apartar=(w,ax,az)=>{const nx=w.x+ax,nz=w.z+az;if(!blocked(nx,nz,.3)){w.x=nx;w.z=nz}else if(!blocked(nx,w.z,.3))w.x=nx;else if(!blocked(w.x,nz,.3))w.z=nz};
    for(let a=0;a<vis.length;a++){const w=vis[a];
      for(let b=a+1;b<vis.length;b++){const o=vis[b];let dx=o.x-w.x,dz=o.z-w.z,d=Math.hypot(dx,dz);
        if(d<R){if(d<1e-4){const g=a*2.4;dx=Math.cos(g);dz=Math.sin(g);d=1}const k=(R-Math.min(d,R))/2*.6;apartar(w,-dx/d*k,-dz/d*k);apartar(o,dx/d*k,dz/d*k)}}
      if(!riding&&!enBici){let dx=w.x-P.x,dz=w.z-P.z,d=Math.hypot(dx,dz);if(d<R&&d>1e-4){const k=(R-d)*.6;apartar(w,dx/d*k,dz/d*k)}}
      w.g.position.set(w.x,H(w.x,w.z),w.z)}}
  sweepers.forEach((m,i)=>{
    if(descanso()){const sp=GAR_SPOTS[i%GAR_SPOTS.length];
      if(!m.parked&&aCasa(m,sp,5,dt)){m.parked=true;m.head=Math.PI/2}
      if(m.head!==undefined){let da=m.head-m.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));m.g.rotation.y+=da*Math.min(1,dt*8)}
      if(!m.parked)m.br.forEach((b,j)=>b.rotation.y+=dt*(j?6:-6));m.g.position.set(m.x,H(m.x,m.z),m.z);return}
    if(m.parked||m.homeGoal){m.parked=false;m.homeGoal=null;m.re=0;m.path=null}
    m.re=(m.re||0)-dt;
    if(m.fail||m.re<=0||(!m.need&&(!m.path||m.pi>=m.path.length))){m.fail=false;m.re=4;let best=-1,bd=1e9;
      for(let k=0;k<MAXP;k++){if(!pa[k]||!pr[k]||!zoneOn(zoneAt(px[k],pz[k])))continue;const d=(px[k]-m.x)**2+(pz[k]-m.z)**2;if(d<bd){bd=d;best=k}}
      if(best>=0)m.goal=[px[best],pz[best]];else{const t=pickTree(m);if(t)m.goal=[t.x+2,t.z+2]}m.need=true;m.path=null}
    planPath(m);if(m.path)follow(m,5,dt);if(m.head!==undefined){let da=m.head-m.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));m.g.rotation.y+=da*Math.min(1,dt*8)}
    m.br.forEach((b,j)=>b.rotation.y+=dt*(j?14:-14));
    for(let k=0;k<MAXP;k++){if(!pa[k]||!pr[k])continue;const dx=px[k]-m.x,dz=pz[k]-m.z;if(dx*dx+dz*dz<5){pa[k]=0;m.acc+=pv[k]*qOf(k);D.position.set(0,-50,0);D.scale.setScalar(.0001);D.updateMatrix();pick.setMatrixAt(k,D.matrix)}}
    m.accT+=dt;if(m.accT>2&&m.acc>0){const g=m.acc*price();S.eur+=g;S.earned+=g;PASIVO+=g;S.totKg+=m.acc;if(Math.hypot(P.x-m.x,P.z-m.z)<35)pop(m.x,H(m.x,m.z)+2.6,m.z,'+'+eur(g));m.acc=0;m.accT=0}
    m.g.position.set(m.x,H(m.x,m.z),m.z)});
  harvs.forEach((h,i)=>{
    if(descanso()){const sp=HARV_SPOTS[i%HARV_SPOTS.length];h.tree=null;h.wt=0;
      if(!h.parked&&aCasa(h,sp,4.5,dt)){h.parked=true;h.head=Math.PI}
      if(h.head!==undefined){let da=h.head-h.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));h.g.rotation.y+=da*Math.min(1,dt*5)}
      h.g.position.set(h.x,H(h.x,h.z),h.z);return}
    if(h.parked||h.homeGoal){h.parked=false;h.homeGoal=null;h.ptree=null;h.path=null}
    if(!h.tree||(!h.wt&&h.tree.charge<.5)){h.tree=null;let bd=1e9;for(const t of T){if((t.zone!=='vega'&&t.zone!=='llanos')||!zoneOn(t.zone)||t.charge<.6||harvs.some(o=>o!==h&&o.tree===t))continue;const d=(t.x-h.x)**2+(t.z-h.z)**2;if(d<bd){bd=d;h.tree=t}}h.wt=0}
    const t=h.tree;if(!t)return;const dx=t.x-h.x,dz=t.z-h.z,d=Math.hypot(dx,dz);
    if(d>8){if(h.ptree!==t){h.ptree=t;h.goal=[t.x,t.z];h.need=true;h.path=null}planPath(h);if(h.path&&!follow(h,4.5,dt)){let da=h.head-h.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));h.g.rotation.y+=da*Math.min(1,dt*5)}else if(h.fail){h.fail=false;h.path=null;h.ptree=null;h.tree=null}}
    else if(d>.4){const st=Math.min(d,4.5*dt);h.x+=dx/d*st;h.z+=dz/d*st;let da=Math.atan2(dx,dz)-h.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));h.g.rotation.y+=da*Math.min(1,dt*5)}
    else{h.wt+=dt;t.shake=.2;if(h.wt>1.6){const v=VAR[t.zone],kg=take(t,1e9)*kgOf(t.zone),inT=has('acarreo')?toTolva(kg,1,v.oilY):0,g=(kg-inT)*price();S.eur+=g;S.earned+=g;PASIVO+=g;S.totKg+=kg;t.dirty=true;
      if(Math.hypot(P.x-h.x,P.z-h.z)<40)pop(h.x,H(h.x,h.z)+5,h.z,'+'+eur(g));h.tree=null;h.wt=0}}
    h.g.position.set(h.x,H(h.x,h.z),h.z)});
  /* etiquetas */
  ANCH.forEach(a=>{const show=!zoneOn(a.zone)&&zoneOn(a.nb)&&Math.hypot(P.x-a.x,P.z-a.z)<36;if(!show){a.el.hidden=true;return}
    const [x,y,okk]=toScreen(a.x,a.y,a.z);a.el.hidden=!okk;a.el.style.left=x+'px';a.el.style.top=y+'px'});
  BLAB.forEach(b=>{const near=Math.hypot(P.x-b.x,P.z-b.z)<40;const [x,y,okk]=toScreen(b.x,b.y,b.z);b.el.hidden=!near||!okk||(b.req&&!b.req());b.el.style.left=x+'px';b.el.style.top=y+'px'});
  /* HUD: cartera que cuenta, ritmo de ingresos y flecha a la báscula */
  {const diff=S.eur-HUDS.disp;HUDS.disp=Math.abs(diff)<.005?S.eur:HUDS.disp+diff*Math.min(1,dt*10);$('sEur').textContent=eur(Math.max(0,HUDS.disp));
   if(S.eur>HUDS.prev+Math.max(1,HUDS.prev*.02)){const m=$('money');m.classList.remove('bump');void m.offsetWidth;m.classList.add('bump')}HUDS.prev=S.eur;
   HUDS.t+=real;if(HUDS.t>=1){HUDS.rate=HUDS.rate*.85+(PASIVO-HUDS.e0)/HUDS.t*.15;if(HUDS.rate<.01)HUDS.rate=0;HUDS.e0=PASIVO;HUDS.t=0;$('sRate').textContent=`+${HUDS.rate<10?nf(HUDS.rate,1):fmt(HUDS.rate)} €/s`}
   const tb=$('toBas'),db=Math.hypot(P.x-BAS.x,P.z-BAS.z),want=S.carry>=c*.9&&db>6&&!shopOpen&&!millOpen;if(tb.hidden===want)tb.hidden=!want;
   if(want){const W=view.clientWidth,Hh=view.clientHeight;vB.set(BAS.x,H(BAS.x,BAS.z)+2.6,BAS.z);const cs=vB.clone().applyMatrix4(camera.matrixWorldInverse);let x,y,rot;
     if(cs.z<0){vB.project(camera);x=(vB.x+1)/2*W;y=(1-vB.y)/2*Hh}
     if(cs.z<0&&x>50&&x<W-50&&y>90&&y<Hh-90){y-=34;rot=180}else{const a=Math.atan2(cs.y,cs.x)+(cs.z>0&&Math.abs(cs.x)<.01?Math.PI:0);x=W/2+Math.cos(a)*(W/2-60);y=Hh/2-Math.sin(a)*(Hh/2-80);rot=Math.atan2(Math.cos(a),Math.sin(a))*180/Math.PI}
     tb.style.left=x+'px';tb.style.top=y+'px';$('toBasA').style.transform=`rotate(${rot}deg)`;$('toBasT').textContent=`Báscula${basculaAbierta()?'':' (cerrada)'} · ${Math.round(db)} m`}}
  /* aviso */
  if(flashT>0)flashT-=dt;
  let msg='';const nt=nearTree();
  if(flashT>0)msg=flashMsg;
  else if(!coarse&&cercaAbuelo()&&!escenaActiva)msg=hablando()?'E: siguiente':'E: hablar con el abuelo';
  else if(riding&&S.carry>=c)msg='Remolque lleno: llévalo a la báscula o a la almazara';
  else if(has('tractor')&&!riding&&!enBici&&Math.hypot(P.x-S.trx,P.z-S.trz)<4.5)msg=(coarse?'Pulsa Subir: tractor':'T: subir al tractor')+` · remolque ${fmt(S.rem.kg)} / ${fmt(remCap(lvl('remolqueT')))} kg`;
  else if(S.carry>=c&&!riding)msg=has('tractor')?'Capazo lleno: vacíalo en el remolque del tractor o en la báscula':'Capazo lleno: lleva la aceituna a la báscula del cortijo';
  else if(enBici)msg=(coarse?'Pulsa Bajar':'T: bajarte de la bici')+(cam?' · por camino vas volando':' · entre olivos la bici va despacio');
  else if(has('bici')&&!riding&&Math.hypot(P.x-S.bix,P.z-S.biz)<3)msg=coarse?'Pulsa Subir: bici':'T: subir a la bici';
  else if(riding&&nt&&!has('vibrador'))msg='Sin vibrador no puedes varear desde el tractor (T para bajar)';
  else if(riding&&nt)msg=nt.charge>=.06?(coarse?'Pulsa Varear para vibrar':'Clic o E: vibrar el olivo'):'Este olivo está pelado: busca otro';
  else if(S.tool==='rastrillo')msg=(coarse?'Pulsa Usar':'Clic')+': rastrillar la aceituna del suelo';
  else if(S.tool==='aspiradora')msg=(coarse?'Mantén Usar':'Mantén el clic')+': aspirar la aceituna del suelo';
  else if(nt)msg=nt.charge<.06?'Este olivo está pelado: busca otro':(S.tool==='mano'?(coarse?'Pulsa Usar':'Clic')+': ordeñar a mano':S.tool==='peine'?(coarse?'Mantén Usar':'Mantén el clic')+': peinar el olivo':(coarse?'Pulsa Usar':'Clic o E')+': varear')+(nt.manta&&S.tool!=='mano'?' · con manta: va directo al capazo':'');
  else if(nearShop())msg=coarse?'Pulsa Tienda para comprar':'E: abrir la tienda';
  const cama=nearBed()&&puedeDormir(),ns=nearShop()||nearMill()||cama;if($('tShop').hidden===ns)$('tShop').hidden=!ns;if(ns){const tl=nearMill()?'Almazara':cama?'Dormir':'Tienda';if($('tShop').textContent!==tl)$('tShop').textContent=tl}
  if(nearBed()&&puedeDormir()&&flashT<=0)msg=(coarse?'Pulsa Dormir':'E: irte a dormir')+(S.clock<C_MEDIANOCHE?' · antes de medianoche amaneces descansado':' · ya es tarde: dormirás sin premio');
  if(nearMill()&&flashT<=0)msg=(coarse?'Pulsa Almazara':'E: abrir la almazara')+(S.carry>0?' · pisa el círculo verde para descargar':'');
  if(nearShop()&&nt&&flashT<=0&&S.carry<c)msg=coarse?'Pulsa Tienda para comprar':'E: abrir la tienda';
  const pe=$('prompt');pe.hidden=!msg||shopOpen||millOpen;if(msg&&pe.textContent!==msg)pe.textContent=msg;
  /* guardado, panel y minimapa */
  saveT+=real;if(saveT>=5){saveT=0;save()}
  uiT+=real;if(uiT>=.25){uiT=0;update()}
  miniT+=real;if(miniT>=.1){miniT=0;drawMini()}
  renderer.render(scene,camera);requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',save);addEventListener('pagehide',save);
renderLog();resetUI();setTool(hasTool(S.tool)?S.tool:'mano');syncCrew();spawnInit=true;resize();update();drawMini();requestAnimationFrame(frame);
