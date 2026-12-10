/* Olivar: la campaña · Imitación mínima de THREE para probar la carga del juego en un navegador sin GPU */
(function(){function mk(n){const f=function(){};return new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k===Symbol.iterator)return function*(){};if(k==='length'||k==='count')return 0;if(!(k in t))t[k]=mk(n+'.'+String(k));return t[k]},set(t,k,v){t[k]=v;return true},apply(){return mk(n+'()')},construct(){const o=mk('new '+n);return o}})}
window.THREE=mk('THREE');
/* el renderizador necesita un canvas de verdad para poder insertarlo en la página */
const R=THREE.WebGLRenderer;THREE.WebGLRenderer=new Proxy(function(){},{construct(){const c=document.createElement('canvas');const r=mk('renderer');r.domElement=c;return r}});})();
