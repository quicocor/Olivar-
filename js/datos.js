/* Olivar: la campaña · Datos del juego: parcelas, variedades, herramientas, artículos, encargos y logros */
/* ================= DATOS ================= */
const PRICE0=1.3; /* € por kg en la báscula (antes 1; sube al volver la aceituna del abuelo a 1 kg exacto) */
const ZONES={
  abuelo:{n:'Olivar del abuelo',cost:0,kg:1,col:0xc9a066},
  ladera:{n:'La ladera',cost:700,kg:2,col:0xbf9a58},
  vega:{n:'La vega',cost:5000,kg:4,col:0xa9a463},
  cerro:{n:'El cerro',cost:30000,kg:6,col:0xb39a6c},
  llanos:{n:'Los llanos',cost:400000,kg:14,col:0xc7a76e}
};
const ZORDER=['ladera','vega','cerro','llanos'];
const VAR={
  abuelo:{n:'Picual centenario',trait:'El clásico de Jaén: olivos enormes y bien cargados.',leaf:[0x5e6f3d,0x8a9a63,0x6c7d45],oli:0x3b2340,os:1,shape:[1,1,1],trunk:1.25,hits:8,regen:.02,olMul:1,oilY:0.22},
  ladera:{n:'Hojiblanca',trait:'Hoja plateada y copa alta: amanece un 25 % más cargada.',leaf:[0x6f8a72,0xb4c2ad,0x8ea58a],oli:0x6f7f2a,os:1,shape:[.85,1.3,.85],trunk:.9,hits:8,regen:.04,olMul:1,oilY:0.19},
  vega:{n:'Arbequina en seto',trait:'Aceituna pequeña y abundante: el doble de aceitunas por golpe.',leaf:[0x456530,0x6a8c45,0x587a3a],oli:0x6b3f2a,os:.75,shape:[1.15,.8,1.15],trunk:.8,hits:6,regen:.03,olMul:2,oilY:0.17},
  cerro:{n:'Cornicabra milenaria',trait:'Gigantes lentos: aguantan muchos golpes y, ordeñados a mano, a veces dan aceituna dorada (vale ×20).',leaf:[0x56604a,0x7f8a6c,0x667055],oli:0x2a1a30,os:1.1,shape:[1.25,1.05,1.25],trunk:1.9,hits:16,regen:.012,olMul:1.5,gold:.04,oilY:0.21},
  llanos:{n:'Manzanilla',trait:'Aceituna gorda de mesa que cae sola al suelo: tú solo barres.',leaf:[0x5b7a3a,0x87a35e,0x6d8c48],oli:0x5a7a1e,os:1.35,shape:[1,1,1],trunk:1,hits:10,regen:.025,olMul:1,drop:.015,oilY:0.14}
};
const ZUPS=[
  {id:'z_poda',z:'abuelo',n:'Poda de formación',d:'Los picuales dan un 50 % más por golpe',cost:200},
  {id:'z_abono',z:'abuelo',n:'Abono de oveja',d:'Los picuales amanecen con un 40 % más de aceituna',cost:1200},
  {id:'z_muros',z:'ladera',n:'Muros de piedra seca',d:'Las hojiblancas amanecen con un 40 % más de aceituna',cost:1500},
  {id:'z_mesa',z:'ladera',n:'Aceituna de mesa',d:'La hojiblanca se paga al doble',cost:5000},
  {id:'z_goteo',z:'vega',n:'Riego por goteo',d:'Las arbequinas amanecen con un 40 % más de aceituna',cost:5000},
  {id:'z_seto',z:'vega',n:'Vibrador de seto',d:'Al varear una arbequina, también caen las vecinas',cost:12000},
  {id:'z_senda',z:'cerro',n:'Senda de cabras',d:'En el cerro corres el doble',cost:35000},
  {id:'z_lince',z:'cerro',n:'Ojo de lince',d:'La aceituna dorada sale tres veces más',cost:70000},
  {id:'z_barre',z:'llanos',n:'Barredora',d:'En los llanos recoges desde el triple de distancia',cost:250000},
  {id:'z_lluvia',z:'llanos',n:'Lluvias de otoño',d:'Las manzanillas sueltan el doble de aceituna',cost:400000}
];
const ZDESC={ladera:'Al norte, en pendiente · 2 kg por aceituna',vega:'Al este, junto al río · 4 kg por aceituna',cerro:'Al oeste, con vistas · 6 kg por aceituna',llanos:'Al sur, olivar intensivo · 14 kg por aceituna'};
/* medidas de la finca: MAPA es medio lado (la finca va de -MAPA a +MAPA) y ZB el borde del olivar del abuelo */
const MAPA=130,ZB=65,PLAZA=38;
function zoneAt(x,z){if(Math.abs(x)<=ZB&&Math.abs(z)<=ZB)return'abuelo';if(z>ZB)return'ladera';if(z<-ZB)return'llanos';return x>ZB?'vega':'cerro'}
/* caminos de tierra desde la explanada a cada parcela (con un poco de curva) */
const caminoX=z=>2+3*Math.sin(z*.05),caminoZ=x=>-3+3*Math.sin(x*.05);
function distCamino(x,z){let d=1e9;if(Math.abs(z)>PLAZA-6)d=Math.min(d,Math.abs(x-caminoX(z)));if(Math.abs(x)>PLAZA-6)d=Math.min(d,Math.abs(z-caminoZ(x)));return d}
const TOOLS=[
  {id:'mano',n:'Manos',d:'Ordeña el olivo aceituna a aceituna, directo al capazo',cost:0,icon:'<path d="M7 12V6a1.4 1.4 0 0 1 2.8 0v5M9.8 11V4.5a1.4 1.4 0 0 1 2.8 0V11M12.6 11V5.5a1.4 1.4 0 0 1 2.8 0V12M15.4 12V8.5a1.4 1.4 0 0 1 2.8 0V14c0 4-3 7-6.5 7-3 0-5-1.8-6.2-4.5L4 13a1.4 1.4 0 0 1 2.4-1.4L7 13"/>'},
  {id:'rastrillo',n:'Rastrillo',d:'Atrae la aceituna del suelo desde lejos; clic para rastrillar lo que tienes delante',cost:15,icon:'<path d="M4 20 14.5 9.5M10 4.5l9.5 9.5M11.5 6l-2 2M13.5 8l-2 2M15.5 10l-2 2M17.5 12l-2 2"/>'},
  {id:'vara',n:'Vara',d:'Varea el olivo: caen muchas aceitunas al suelo de golpe',cost:50,icon:'<path d="M3 21 21 3"/><circle cx="17.5" cy="10" r="1.7"/><circle cx="14" cy="6.5" r="1.7"/><circle cx="19.5" cy="5" r="1.5"/>'},
  {id:'peine',n:'Peine vibrador eléctrico',d:'Mantén pulsado junto a un olivo: lo peina sin parar y más rápido que la vara',cost:2500,req:()=>S.earned>=1500,icon:'<path d="M4 20l8.5-8.5M10 7l7 7M12 7.5V10M14 9.5V12M16 11.5V14M11 15l-2.5 1M9 4l1.5 2.5"/><rect x="2.5" y="17.5" width="4" height="4" rx="1"/>'},
  {id:'aspiradora',n:'Aspiradora de aceituna',d:'Mantén pulsado: aspira toda la aceituna del suelo a tu alrededor',cost:8000,req:()=>S.earned>=5000,icon:'<rect x="3" y="3" width="6" height="9" rx="2"/><path d="M6 12v2a4 4 0 0 0 4 4h4l3.5 3M14 18l3.5-3M19 13.5l1.5-1.5M20 17h2"/>'}
];
const LVS=[
  {id:'guantes',tab:'equipo',always:true,n:'Guantes de faena',d:l=>`Ordeñas cada ${nf(milkT(l),2)} → ${nf(milkT(l+1),2)} s · recoges del suelo un ${Math.round(manoR(l+1)*100-100)} % más lejos y rápido · más aceituna dorada a mano`,base:10,g:2.6,max:8},
  {id:'rastrillo',tool:'rastrillo',n:'Púas más anchas',d:l=>`Alcance ${nf(rakeR(l),1)} → ${nf(rakeR(l+1),1)} m`,base:30,g:1.9,max:8},
  {id:'vara',tool:'vara',n:'Vara más larga',d:l=>`${hitN(l)} → ${hitN(l+1)} aceitunas por golpe`,base:40,g:1.7},
  {id:'bateria',tool:'peine',n:'Batería de litio',d:l=>`Una pasada cada ${nf(combT(l),2)} → ${nf(combT(l+1),2)} s`,base:900,g:1.9,max:6},
  {id:'motor',tool:'aspiradora',n:'Motor más potente',d:l=>`Aspira a ${nf(vacR(l),1)} → ${nf(vacR(l+1),1)} m`,base:3000,g:1.9,max:6},
  {id:'capazo',tab:'equipo',always:true,n:'Capazo más grande',d:l=>`${fmt(capOf(l))} → ${fmt(capOf(l+1))} kg de carga`,base:25,g:1.8},
  {id:'botas',tab:'equipo',always:true,n:'Botas de campo',d:l=>`${nf(spd(l),1)} → ${nf(spd(l+1),1)} m/s`,base:30,g:1.9,max:8},
  {id:'mantas',tab:'equipo',n:'Manta',d:()=>`Bajo un olivo al azar: recoge aceituna de vuelo, que se paga entera · ${S.mantas.length} puestas`,base:60,g:1.3,max:80},
  {id:'jornalero',tab:'equipo',n:'Jornalero',d:()=>`+${nf(jornKg(),1)} kg/s que venden solos, mientras quede aceituna en tus olivos`,base:150,g:1.32,max:40},
  {id:'molino',tab:'alm',n:'Molino de piedra',d:l=>`Molienda ${fmt(millRate(l))} → ${fmt(millRate(l+1))} kg/s`,base:35000,g:1.8,max:8,req:()=>has('almazara')},
  {id:'tolva',tab:'alm',n:'Tolva más grande',d:l=>`Caben ${fmt(tolvaCap(l))} → ${fmt(tolvaCap(l+1))} kg`,base:25000,g:1.9,max:6,req:()=>has('almazara')},
  {id:'tinajas',tab:'alm',n:'Más tinajas en la bodega',d:l=>`${fmt(tankCap(l))} → ${fmt(tankCap(l+1))} L por calidad`,base:30000,g:1.9,max:6,req:()=>has('almazara')},
  {id:'remolqueT',tab:'mach',n:'Remolque más grande',d:l=>`El remolque del tractor carga ${fmt(remCap(l))} → ${fmt(remCap(l+1))} kg`,base:3000,g:1.9,max:8,req:()=>has('tractor')},
  {id:'barredora',tab:'mach',n:'Barredora autopropulsada',d:()=>`Recorre la finca recogiendo la aceituna del suelo y la vende sola · ${lvl('barredora')} en marcha`,base:6000,g:1.7,max:6,req:()=>S.earned>=2000},
  {id:'cosechadora',tab:'mach',n:'Cosechadora cabalgante',d:()=>`Pasa por encima de los olivos de la vega y los llanos y los vacía enteros · ${lvl('cosechadora')} en marcha`,base:150000,g:1.9,max:4,req:()=>zoneOn('vega')}
];
const UPS=[
  {id:'coop',n:'Socio de la cooperativa',d:'Precio de venta ×1,5',cost:700,req:()=>S.earned>=100},
  {id:'bici',n:'Bicicleta vieja',d:'Aparcada en la explanada: súbete con la T. Por los caminos vuela; entre olivos, mejor a pie. Montado no puedes recoger',cost:500,req:()=>true},   /* a la vista desde el principio */
  {id:'migas',n:'Almuerzo de migas',d:'Los jornaleros rinden el doble',cost:2500,req:()=>lvl('jornalero')>=3},
  {id:'almazara',n:'Almazara en el cortijo',d:'Muele tu aceituna y vende aceite: hasta el doble que en la báscula',cost:60000,req:()=>zoneOn('vega')},
  {id:'embotelladora',tab:'alm',n:'Embotelladora',d:'El virgen extra se vende embotellado: un 50 % más caro',cost:250000,req:()=>has('almazara')},
  {id:'contrato',tab:'alm',n:'Contrato con la cooperativa',d:'Si una tinaja se llena, el sobrante se vende solo a granel',cost:120000,req:()=>has('almazara')},
  {id:'acarreo',tab:'alm',n:'Carro de la cuadrilla',d:'Jornaleros y cosechadoras traen su aceituna a la tolva (sale virgen extra) en vez de venderla en la báscula',cost:80000,req:()=>has('almazara')},
  {id:'maestro',tab:'alm',n:'Maestro almazarero',d:'Saca un 10 % más de aceite de cada kilo',cost:250000,req:()=>has('almazara')},
  {id:'dop',n:'Denominación de origen',d:'Precio de venta ×2',cost:350000,req:()=>has('almazara')},
  {id:'farol',n:'Farol de aceite',d:'Lo llevas colgado y alumbra a tu alrededor por la noche',cost:120,req:()=>S.earned>=40},
  {id:'focos',n:'Focos para la cosecha nocturna',d:'La cuadrilla y las máquinas siguen trabajando de noche',cost:40000,req:()=>lvl('jornalero')>=5},
  {id:'capataz',n:'Capataz',d:'Organiza la cuadrilla: jornaleros ×1,5',cost:15000,req:()=>lvl('jornalero')>=6},
  {id:'tractor',tab:'mach',n:'Tractor con remolque',d:()=>`Tu almacén móvil: apárcalo en el tajo, vacía el capazo al pasar junto a él y llévalo lleno a la báscula. Remolque de ${fmt(remCap(lvl('remolqueT')))} kg. Rápido por camino, lento entre olivos (T para subir)`,cost:1500,req:()=>S.earned>=800},
  {id:'vibrador',tab:'mach',n:'Vibrador de tronco',d:'Desde el tractor puedes vibrar los olivos: cada sacudida vale por cinco golpes',cost:12000,req:()=>has('tractor')},
  {id:'paraguas',tab:'mach',n:'Paraguas invertido',d:'Lo que suelta el vibrador cae directo al remolque: todo aceituna de vuelo',cost:15000,req:()=>has('vibrador')}
];
/* Encargos. Los del abuelo (campaña 1) se piden y se entregan hablando con él en su banco, y los da por
   jornadas (j): si vas rápido, «mañana te enseño más». dar: lo que dice al encargarlo; tip: si le hablas mientras
   tanto; fin: al contárselo. tipo 'entrega': se cumple al hablarle con el capazo; 'cena': la escena final.
   Los del capataz todavía se cumplen solos (campaña 2 en adelante, pendiente). */
const QUESTS=[
  {w:'abuelo',j:1,t:'Ordeña los olivos a mano: junta 10 kg',p:()=>[S.q.milk,10],r:10,
    dar:'Empezamos por lo de siempre: arrímate a un olivo y pasa la mano por las ramas, como ordeñando. Junta diez kilos.',
    tip:'Despacito y sin tirar de la rama, que el olivo no tiene culpa de nada.',fin:'¡Mira qué manos! Ya hueles a aceituna.'},
  {w:'abuelo',j:1,t:'Lleva el capazo a la báscula del cortijo y véndelo',p:()=>[S.q.sales,1],r:10,
    dar:'Ahora a la báscula de la cooperativa, ahí al lado. Te subes a la plataforma con el capazo y ellos pesan.',
    tip:'La báscula abre de seis a ocho. Súbete encima, que no muerde.',fin:'¡Tu primer dinero de aceituna! Guárdalo, que Paco ya te está mirando.'},
  {w:'abuelo',j:1,t:'Compra el rastrillo en la tienda (E junto al puesto)',p:()=>[+hasTool('rastrillo'),1],r:10,
    dar:'Paco tiene un rastrillo en el puesto. Cómpraselo, que lo del suelo también es aceituna.',
    tip:'El puesto de Paco está junto al cortijo. Dile que vas de mi parte, a ver si te hace precio. (No te lo hará.)',fin:'Buen rastrillo. Con ese recogía yo cuando tenía tu edad… bueno, con uno parecido.'},
  {w:'abuelo',j:1,t:'Recoge 15 kg de aceituna del suelo',p:()=>[S.q.ground,15],r:15,
    dar:'Lo que cae al suelo no se deja ahí, que se pudre. Recoge quince kilos con el rastrillo.',
    tip:'La del suelo hay que cogerla pronto: cada hora que pasa, peor aceite.',fin:'Así me gusta, que no se pierda nada. El campo no regala, pero tampoco tira.'},
  {w:'abuelo',j:1,t:'Duerme en la casa (E en la puerta, desde las 20:00)',p:()=>[S.q.suenos||0,1],r:10,
    dar:'Por hoy ya está bien. Cuando caiga la tarde, a la cama, que mañana se madruga y te enseño la vara.',
    tip:'A partir de las ocho, a la puerta de la casa y a dormir. Los olivos no se van a ir a ningún sitio.',fin:'¡Buenos días! Te has levantado con cara de varear.'},
  {w:'abuelo',j:2,t:'Compra la vara',p:()=>[+hasTool('vara'),1],r:20,
    dar:'Hoy toca la vara. Ahorra y cómprasela a Paco: a varazos se tira mucha más aceituna que a mano.',
    tip:'Una buena vara es media campaña. La otra media son las ganas.',fin:'Eso es una vara. Ya verás cómo cambia la cosa.'},
  {w:'abuelo',j:2,t:'Varea los olivos 30 veces',p:()=>[S.q.hits,30],r:30,
    dar:'Dale treinta varazos a los olivos. De fuera hacia dentro, sin miedo, que el olivo lo aguanta.',
    tip:'A las ramas, no al tronco. El olivo es como las personas: se le sacude, pero con cariño.',fin:'¡Así se varea! Me has recordado a mí, pero con más pelo.'},
  {w:'abuelo',j:2,t:'Vende un capazo de al menos 15 kg con calidad del 95 % o más',p:()=>[S.q.bestQ>=.95?1:0,1],r:40,
    dar:'Ahora quiero ver calidad: vende un capazo de quince kilos con la aceituna buena, la de vuelo. Nada del suelo.',
    tip:'La buena es la que no toca el suelo. La del suelo pierde, y en la cooperativa lo notan.',fin:'¡Eso es aceituna de la buena! En la cooperativa ya saben quién eres.'},
  {w:'abuelo',j:2,t:'Pon tu primera manta bajo un olivo',p:()=>[S.mantas.length,1],r:60,
    dar:'Pon una manta debajo de un olivo antes de varear. Lo que cae en ella vale como lo del árbol.',
    tip:'Las mantas se compran a Paco. Bien extendidas, que no se escape nada.',fin:'Manta puesta. Ahora sí parece una campaña de verdad.'},
  {w:'abuelo',j:2,t:'Llévale al abuelo un capazo de 10 kg de la buena',tipo:'entrega',kg:10,p:()=>[qual()>=.9?Math.min(S.carry,10):0,10],r:25,
    dar:'Hazme un favor: tráeme un capazo de la buena, diez kilos, que quiero verla. Te la pago mejor que la cooperativa.',
    tip:'Diez kilos de la del árbol, de la que no ha tocado el suelo. Aquí te espero, que yo no me muevo.',
    fin:['(coge una aceituna, la mira al trasluz y se ríe) Mira qué cara tiene. Esta no ha tocado el suelo.',
      '¿Sabes que mi primera campaña llené el capazo de piedras para que pesara más? Mi padre se dio cuenta en la báscula y estuvo una semana riéndose de mí.',
      'El olivo te da lo que tú le cuidas, ni más ni menos. Anda, toma, que esto vale más que lo que paga la cooperativa.']},
  {w:'abuelo',j:3,t:'Mejora el capazo dos veces',p:()=>[lvl('capazo'),2],r:50,
    dar:'Con un capazo más grande haces menos viajes. Mejóralo dos veces en lo de Paco.',
    tip:'Menos viajes a la báscula, más tiempo en el olivo. Eso es cuentas de abuelo.',fin:'¡Vaya capazo! Ahí cabe la cosecha de un año malo entera.'},
  {w:'abuelo',j:3,t:'Contrata a tu primer jornalero',p:()=>[lvl('jornalero'),1],r:80,
    dar:'Tú solo no vas a poder con todo. Contrata un jornalero, que en el pueblo hay gente buena.',
    tip:'Los jornaleros se contratan en la tienda. Trátalos bien, que el campo es de todos los que lo trabajan.',fin:'Ya tienes cuadrilla. Empieza pequeña, como todo lo que sale bien.'},
  {w:'abuelo',j:3,t:'Pela un olivo entero con tu jornalero',p:()=>[S.q.pelCuad||0,1],r:60,
    dar:'Ahora trabajad juntos: que tu jornalero y tú dejéis un olivo pelado, sin una aceituna.',
    tip:'Ponte en el mismo olivo que él. Entre dos, el olivo se pela en un momento.',fin:'Un olivo pelado, limpio como una patena. Así se trabaja en cuadrilla.'},
  {w:'abuelo',j:3,t:'Abre la cancela de La ladera',p:()=>[+zoneOn('ladera'),1],r:100,
    dar:'La ladera era de mi padre. Tiene olivos viejos que dan mucho. Ábrela, que ya te toca.',
    tip:'La cancela de La ladera se compra en lo de Paco. Esos olivos llevan años esperando a alguien.',fin:'La ladera abierta… Mi padre estaría contento. Y yo también, que conste.'},
  {w:'abuelo',j:3,t:'Cena con el abuelo al caer la tarde (desde las 17:00)',tipo:'cena',p:()=>[horaDe(S.clock)>=17?1:0,1],r:100,
    dar:'Esta tarde, cuando caiga el sol, vente aquí al banco. Cenamos juntos, que tengo que darte una cosa.',
    tip:'Vente al caer la tarde, a partir de las cinco. Que no se te olvide, que te conozco.',fin:null},
  {w:'capataz',t:'Compra el tractor y súbete con la T',p:()=>[+has('tractor'),1],r:250},
  {w:'capataz',t:'Gana 5.000 € en total',p:()=>[S.earned,5000],r:300},
  {w:'capataz',t:'Abre La vega, junto al río',p:()=>[+zoneOn('vega'),1],r:1000},
  {w:'capataz',t:'Compra el peine vibrador eléctrico',p:()=>[+hasTool('peine'),1],r:1000},
  {w:'capataz',t:'Ten 5 jornaleros en la cuadrilla',p:()=>[lvl('jornalero'),5],r:2000},
  {w:'capataz',t:'Abre El cerro',p:()=>[+zoneOn('cerro'),1],r:8000},
  {w:'capataz',t:'Encuentra una aceituna dorada en el cerro',p:()=>[S.gold?1:0,1],r:10000},
  {w:'capataz',t:'Construye la almazara en el cortijo',p:()=>[+has('almazara'),1],r:15000},
  {w:'capataz',t:'Descarga aceituna en la tolva de la almazara',p:()=>[S.mill.got>0?1:0,1],r:10000},
  {w:'capataz',t:'Entrega tu primer pedido de aceite',p:()=>[S.mill.done,1],r:30000},
  {w:'capataz',t:'Pon una cosechadora a trabajar',p:()=>[lvl('cosechadora'),1],r:40000},
  {w:'capataz',t:'Consigue la denominación de origen',p:()=>[+has('dop'),1],r:80000},
  {w:'capataz',t:'Abre Los llanos',p:()=>[+zoneOn('llanos'),1],r:100000},
  {w:'capataz',t:'Recoge 1.000 toneladas en la campaña',p:()=>[S.totKg,1e6],r:1000000}
];
const ACH=[[11.5,'Primera arroba en el capazo.'],[1000,'¡Primera tonelada!'],[10000,'10 toneladas. Te saludan en el bar del pueblo.'],[100000,'100 toneladas. Sales en la radio comarcal.'],[1e6,'Mil toneladas. Terrateniente de la comarca.'],[1e7,'Diez mil toneladas. Jaén entera habla de ti.']];

/* Lo que Paco vende en cada campaña: lo que no aparece aquí está desde la campaña 1. En la campaña 1, como mucho
   3 jornaleros. (claves como las fichas de la tienda: t- herramienta, l- por niveles, u- mejora, z- parcela) */
const CAMP_DE={'t-peine':2,'l-bateria':2,'u-tractor':2,'l-remolqueT':2,'u-coop':2,'u-migas':2,'u-vibrador':2,'u-paraguas':2,
  'l-barredora':2,'u-capataz':2,'z-vega':2,
  't-aspiradora':3,'l-motor':3,'u-almazara':3,'l-molino':3,'l-tolva':3,'l-tinajas':3,'u-maestro':3,'u-acarreo':3,'u-focos':3,'z-cerro':3,
  'u-dop':4,'u-embotelladora':4,'u-contrato':4,'l-cosechadora':4,'z-llanos':4};
const JORN_CAMP1=3;
const campDe=id=>CAMP_DE[id]||1,enCampana=id=>(S.camp||1)>=campDe(id);
/* En la campaña 1 hay cosas que Paco no vende hasta que el abuelo te pide el encargo (índice en QUESTS) */
const ENCARGO_DE={'l-mantas':8,'l-capazo':10};
const porEncargo=id=>{const i=ENCARGO_DE[id];return i!==undefined&&(S.camp||1)<2&&(S.qi<i||(S.qi===i&&S.qe==='dar'))};
