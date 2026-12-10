/* Olivar: la campaña · Atajos comunes y comprobación del motor 3D */
const $=id=>document.getElementById(id);
/* la entrada (intro) o el cuaderno tapan el juego: mientras estén a la vista no se juega */
let introActiva=false,escenaActiva=false;const uiTapada=()=>introActiva||escenaActiva||!$('help').hidden;
if(typeof THREE==='undefined'){$('help').hidden=false;$('help').querySelector('h2').textContent='No se pudo cargar el motor 3D. Recarga la página.';throw new Error('THREE')}
/* si algo falla al cargar o durante la partida, se avisa en pantalla con el archivo y la línea
   (así no hace falta abrir la consola para saber qué ha pasado) */
addEventListener('error',e=>{try{let d=document.getElementById('errorJuego');
  if(!d){d=document.createElement('div');d.id='errorJuego';d.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9999;max-width:min(560px,90vw);background:#3a1e18;color:#ffe9e0;border:2px solid #c8352a;border-radius:12px;padding:14px 18px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4)';document.body.appendChild(d)}
  const f=(e.filename||'').split('/').slice(-2).join('/');
  d.innerHTML='<b>Algo ha fallado en el juego.</b><br>Haz una captura de este aviso y mándasela a Claude.<br><br><code style="white-space:pre-wrap;word-break:break-word"></code>';
  d.querySelector('code').textContent=`${e.message||e.error}\n${f}:${e.lineno||'?'}:${e.colno||'?'}`}catch(_){}});
