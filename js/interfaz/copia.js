/* Olivar: la campaña · Copia de la partida: exportar e importar
   La copia es un JSON con cabecera {juego, version, fecha, jornada, partida}. También se puede ver como texto
   (base64) para copiarla a mano: algunos navegadores bloquean las descargas dentro de un marco.
   Al cargar una copia se escribe en el almacenamiento y se recarga la página; las migraciones de estado.js
   ponen al día las copias de versiones antiguas. */
const COPIA_JUEGO='olivar-la-campana';

function copiaActual(){save();let partida;try{partida=JSON.parse(localStorage.getItem(KEY))}catch(e){partida=null}
  if(!partida)partida=JSON.parse(JSON.stringify(S));
  return {juego:COPIA_JUEGO,version:VERSION_GUARDADO,fecha:new Date().toISOString(),jornada:S.dia,dinero:Math.round(S.eur),partida}}
const aTexto=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
function deTexto(t){t=(t||'').trim();if(!t)throw new Error('vacío');
  if(t[0]==='{')return JSON.parse(t);
  return JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))))}
/* acepta la copia con cabecera o una partida suelta (localStorage tal cual) */
function partidaDe(o){const p=o&&o.juego===COPIA_JUEGO?o.partida:o;
  if(!p||typeof p.eur!=='number'||!p.lv||!Array.isArray(p.zones))throw new Error('no es una partida');
  if((p.v||1)>VERSION_GUARDADO)throw new Error('es de una versión más nueva del juego');return p}

const cMsg=(html,err)=>{const m=$('cMsg');m.innerHTML=html;m.classList.toggle('err',!!err);m.hidden=false};
function preguntarCarga(p){
  cMsg(`¿Sustituir tu partida (jornada ${S.dia}, ${eur(S.eur)}) por la de la copia (jornada ${p.dia||1}, ${eur(p.eur)})? La actual se pierde si no la has descargado.
    <div class="copia"><button class="nbb" id="cSi"><span>Sí, cargar la copia</span></button><button class="nbb" id="cNo"><span>Cancelar</span></button></div>`);
  $('cSi').addEventListener('click',()=>{try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){cMsg('No se ha podido guardar la copia en este navegador.',true);return}
    guardadoBloqueado=true;location.reload()});
  $('cNo').addEventListener('click',()=>{$('cMsg').hidden=true})}
function cargarTexto(t){let p;try{p=partidaDe(deTexto(t))}catch(e){cMsg(`Esa copia no se puede cargar: ${e.message==='vacío'?'no hay nada pegado':e.message.startsWith('es de')||e.message.startsWith('no es')?e.message:'el texto está incompleto o dañado'}.`,true);return}
  preguntarCarga(p)}

/* dentro de un marco (como la página donde se publica el juego) el navegador bloquea las descargas: se ofrece el texto */
let enMarco=false;try{enMarco=window.self!==window.top}catch(e){enMarco=true}
function mostrarTexto(msg){const p=$('cPanel');p.hidden=false;$('cArea').value=aTexto(copiaActual());$('cArea').select();cMsg(msg)}
if(enMarco)$('cDesc').querySelector('span').textContent='Copiar partida';
$('cDesc').addEventListener('click',()=>{
  if(enMarco){mostrarTexto('Aquí el navegador no deja descargar archivos, así que tu partida va como código: pulsa «Copiar» y pégalo en una nota o en un archivo de texto. Para recuperarla, pega el código aquí y pulsa «Cargar este código».');return}
  const o=copiaActual(),f=new Date(),nom=`olivar-jornada-${S.dia}-${f.getFullYear()}${String(f.getMonth()+1).padStart(2,'0')}${String(f.getDate()).padStart(2,'0')}.json`;
  try{const url=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
    cMsg(`Copia descargada: <b>${nom}</b>. Si no aparece en tus descargas, usa «Como texto» y cópiala a mano.`)}
  catch(e){cMsg('Este navegador no deja descargar desde aquí: usa «Como texto» y copia el código.',true)}});
$('cCarga').addEventListener('click',()=>$('cFile').click());
$('cFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  const r=new FileReader();r.onload=()=>cargarTexto(String(r.result));r.onerror=()=>cMsg('No se ha podido leer el archivo.',true);r.readAsText(f)});
$('cTexto').addEventListener('click',()=>{const p=$('cPanel');p.hidden=!p.hidden;if(!p.hidden){$('cArea').value=aTexto(copiaActual());$('cArea').select();
  cMsg('Este código es tu partida: cópialo y guárdalo donde quieras. Para cargar una copia, pega su código aquí y pulsa «Cargar este código».')}});
$('cCopiar').addEventListener('click',async()=>{const a=$('cArea');a.select();let ok=false;
  try{await navigator.clipboard.writeText(a.value);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(_){}}
  cMsg(ok?'Código copiado.':'No se ha podido copiar solo: selecciónalo y cópialo a mano.',!ok)});
$('cPegar').addEventListener('click',()=>cargarTexto($('cArea').value));
