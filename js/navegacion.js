/* Olivar: la campaña · Rutas A* en rejilla de 1 m para cuadrilla y máquinas */
/* ================= NAVEGACIÓN (A* en rejilla de 1 m) ================= */
const NG=MAPA*2,NN=NG*NG,nav=new Uint8Array(NN),gS=new Float32Array(NN),stamp=new Int32Array(NN),closed=new Int32Array(NN),came=new Int32Array(NN),hc=new Int32Array(NN*4),hf=new Float32Array(NN*4);
let gen=0,navKey='';
const cellOf=(x,z)=>{const i=Math.floor(x+MAPA),j=Math.floor(z+MAPA);return(i<0||j<0||i>=NG||j>=NG)?-1:j*NG+i};
const ccx=c=>c%NG-MAPA+.5,ccz=c=>Math.floor(c/NG)-MAPA+.5;
function buildNav(){for(let c=0;c<NN;c++){const x=ccx(c),z=ccz(c);nav[c]=(Math.abs(x)>MAPA-1||Math.abs(z)>MAPA-1||!zoneOn(zoneAt(x,z))||blocked(x,z,.5))?1:0}}
function freeNear(c){if(c<0)return -1;if(!nav[c])return c;const x0=c%NG,y0=(c/NG)|0;
  for(let r=1;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=x0+dx,y=y0+dy;if(x<0||y<0||x>=NG||y>=NG)continue;const k=y*NG+x;if(!nav[k])return k}return -1}
function los(a,b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.35);for(let k=1;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,c=cellOf(x,z);if(c<0||nav[c]||blocked(x,z,.4))return false}return true}
function findPath(sx,sz,tx,tz){
  const s0=freeNear(cellOf(sx,sz)),t0=cellOf(tx,tz),t=freeNear(t0);if(s0<0||t<0)return null;gen++;let n=0;
  const push=(c,f)=>{let i=n++;while(i>0){const p=(i-1)>>1;if(hf[p]<=f)break;hc[i]=hc[p];hf[i]=hf[p];i=p}hc[i]=c;hf[i]=f};
  const pop=()=>{const top=hc[0],lc=hc[--n],lf=hf[n];let i=0;for(;;){let l=2*i+1;if(l>=n)break;if(l+1<n&&hf[l+1]<hf[l])l++;if(hf[l]>=lf)break;hc[i]=hc[l];hf[i]=hf[l];i=l}hc[i]=lc;hf[i]=lf;return top};
  const tX=t%NG,tY=(t/NG)|0,h=c=>{const dx=Math.abs(c%NG-tX),dy=Math.abs(((c/NG)|0)-tY);return dx+dy-.586*Math.min(dx,dy)};
  stamp[s0]=gen;gS[s0]=0;came[s0]=-1;push(s0,h(s0));let it=0,found=false;
  while(n>0&&it++<200000){const c=pop();if(c===t){found=true;break}if(closed[c]===gen)continue;closed[c]=gen;const x=c%NG,y=(c/NG)|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=NG||ny>=NG)continue;const k=ny*NG+nx;
      if(nav[k]||closed[k]===gen)continue;if(dx&&dy&&(nav[y*NG+nx]||nav[ny*NG+x]))continue;
      const g=gS[c]+(dx&&dy?1.414:1);if(stamp[k]!==gen||g<gS[k]){stamp[k]=gen;gS[k]=g;came[k]=c;push(k,g+h(k))}}}
  if(!found&&s0!==t)return null;
  const cells=[];for(let c=t;c!==-1;c=came[c]){cells.push(c);if(c===s0)break}cells.reverse();
  const pts=cells.map(c=>[ccx(c),ccz(c)]);if(t===t0)pts[pts.length-1]=[tx,tz];
  const out=[];let i=0;while(i<pts.length-1){let j=Math.min(pts.length-1,i+45);while(j>i+1&&!los(pts[i],pts[j]))j--;out.push(pts[j]);i=j}
  if(!out.length)out.push(pts[pts.length-1]);return out;
}
function follow(a,sp,dt){
  if(!a.path||a.pi>=a.path.length)return true;
  const [tx,tz]=a.path[a.pi],dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);
  if(d<.25){a.pi++;return a.pi>=a.path.length}
  const st=Math.min(d,sp*dt);a.x+=dx/d*st;a.z+=dz/d*st;a.head=Math.atan2(dx,dz);
  a.chk=(a.chk||0)+dt;if(a.chk>1.2){a.chk=0;if(Math.hypot(a.x-(a.lx??1e9),a.z-(a.lz??1e9))<.3){a.stuck=(a.stuck||0)+1;a.path=null;a.need=true;
    if(a.stuck>1){const c=freeNear(cellOf(a.x,a.z));if(c>=0){a.x=ccx(c);a.z=ccz(c)}a.stuck=0}}else a.stuck=0;a.lx=a.x;a.lz=a.z}
  return false;
}
let pathBudget=0;
function planPath(a){if(!a.need||pathBudget<=0||!a.goal)return;pathBudget--;a.need=false;a.path=findPath(a.x,a.z,a.goal[0],a.goal[1]);a.pi=0;if(!a.path)a.fail=true}
