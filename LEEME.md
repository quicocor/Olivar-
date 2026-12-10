# Olivar: la campaña

Juego incremental en 3D sobre la recogida de la aceituna. Recorres una finca andaluza low poly en primera o tercera persona, recoges aceituna con herramientas cada vez mejores, la vendes en la báscula o la conviertes en aceite en la almazara, y amplías la finca con nuevas parcelas, cuadrilla y maquinaria.

Funciona directamente en el navegador, sin compilar nada. El motor 3D (Three.js r128) y las tipografías se cargan desde internet.

## Cómo abrirlo

- **Publicado:** en el enlace del artefacto de Claude.
- **En tu ordenador:** abre `index.html` con doble clic (hace falta conexión para el motor 3D y las tipografías). Si prefieres servirlo:
  ```
  python3 -m http.server 8000
  ```
  y abre `http://localhost:8000`.

## Estructura

```
index.html                 estructura de la página (HUD, tienda, almazara, cuaderno, pantalla de inicio)
css/
  base.css                 variables, página, botones, controles táctiles
  hud.css                  cartera, capazo, encargos, zona, minimapa, barra de herramientas
  cuaderno.css             cuaderno del abuelo: pausa y pantalla de inicio
  tienda.css               Ultramarinos Paco y panel de la almazara
js/                        (se cargan en este orden; ver index.html)
  base.js                  atajos comunes y comprobación del motor 3D
  audio.js                 sonido generado con Web Audio
  datos.js                 parcelas, variedades, herramientas, artículos, encargos, logros
  estado.js                partida guardada, versiones y migraciones
  economia.js              fórmulas: precios, capacidades, rendimientos, almazara
  mundo/escena.js          terreno, renderizador, cámara, luces
  mundo/cortijo.js         cortijo, báscula, tienda, cochera, almazara, colisiones
  mundo/olivos.js          olivos instanciados y sus variedades
  mundo/vallas.js          vallas y cancelas entre parcelas
  navegacion.js            rutas A* para cuadrilla y máquinas
  personajes.js            jugador, herramientas en mano, cuadrilla
  maquinas.js              tractor, bicicleta, barredoras, cosechadoras
  recoleccion.js           aceitunas del suelo: calidad y pudrición
  mantas.js                mantas bajo los olivos
  controles.js             teclado, ratón, captura del puntero, táctil
  herramientas.js          barra de herramientas, ordeñar, rastrillar, peinar
  acciones.js              varear, cosechar, avisos, báscula
  interfaz/pausa.js        cuaderno del abuelo (pausa)
  abuelo.js                el abuelo sentado en su banco del patio: te mira y da consejos del encargo en bocadillos (E para hablar)
  interfaz/intro.js        menú principal y entrada (dos frases sobre el cortijo al amanecer); con ellos a la vista la finca no avanza
  interfaz/tienda.js       Ultramarinos Paco y actualización del HUD
  almazara.js              tolva, bodega, pedidos y su panel
  interfaz/encargos.js     encargos del abuelo y del capataz
  interfaz/minimapa.js     minimapa
  main.js                  arranque, progreso sin conexión y bucle principal
herramientas/
  pruebas/partida.js       simulación de una partida completa (Node)
  pruebas/navegador.sh     prueba de carga en Chrome sin interfaz
  pruebas/three-falso.js   imitación de THREE para las pruebas
  simulador-economia.py    modelo de equilibrado de la economía
  parametros-economia.json valores usados en el último equilibrado
```

Los scripts comparten un mismo ámbito global y se cargan en orden. Un archivo puede usar en cualquier momento lo que declara otro, pero **durante la carga** solo lo que ya se ha cargado antes. Si añades un archivo nuevo, colócalo en `index.html` después de aquello de lo que dependa al arrancar.

## Pruebas

Antes de publicar un cambio:

```
node herramientas/pruebas/partida.js      # 54 comprobaciones: compras, herramientas, cosecha diaria, tractor y bici, almazara, noche, menús, migraciones
bash herramientas/pruebas/navegador.sh    # carga real en Chrome, sin errores
```

## Guardado

La partida se guarda en el navegador (`localStorage`, clave `olivar-mapa-v1`) con un número de versión. Para cambiar el formato del guardado, sigue las instrucciones al principio de `js/estado.js`: sube `VERSION_GUARDADO` y añade una migración. Así las partidas antiguas se adaptan solas.

## Trucos de desarrollo

- **F8:** modo pruebas, la finca va ×10.
- **F9** (con el modo pruebas activo): duplica el dinero.

## Reglas de juego que conviene recordar (v6)
- **Cosecha diaria**: cada olivo amanece cargado (5 % «cargados», con aceituna gorda y punto dorado en el minimapa).
  Lo que se le quita apenas rebrota de día (`REBROTE`); pelado, lleva cinta blanca y roja hasta el amanecer.
  La carga se guarda en `S.ol`. Mantas, jornaleros y cosechadoras gastan la aceituna del árbol: más tierra = más kilos al día.
- **Día**: 1200 «segundos de finca» que corren `RITMO` = 1200/840 veces más rápido (≈14 min reales por jornada).
- **Tractor**: almacén móvil. A pie, el capazo se vacía solo al pasar junto a él (`S.rem`). Montado, `S.carry` es el remolque
  y el capazo espera en `S.cz`; `save()` lo guarda separado. Rápido por camino (`enCamino`), lento entre olivos; no recoge del suelo.
- **Bici**: vehículo aparcado (`S.bix/biz`), T para subir y bajar; ×2 por camino, ×0,75 entre olivos; montado no se recoge.
- **Guantes**: ordeño, alcance y rapidez de recogida del suelo con cualquier herramienta (`manoR`) y más aceituna dorada,
  que ya solo sale ordeñando a mano.

## Jugador automático (ritmo de la economía)
`node herramientas/pruebas/bot.js 3` juega 3 horas con el código real (unos 3–4 minutos) y escribe `bot-informe.json`
con cada compra y lo ganado por jornada. `-v` lo cuenta en directo; `TRAZA=45` traza al bot desde el minuto 45.
Juega mejor que una persona (no duda ni se distrae): cuenta con que alguien real tarde un 30–50 % más.
Sus tiempos dependen mucho de su forma de comprar: úsalo para comparar versiones, no como verdad absoluta.

## Pendiente acordado
- **Primeros minutos (25-11-2026):** 1 entrada con contexto ✓ y menú principal ✓ (Continuar, Nueva campaña, Opciones, Cómo se juega; «Salir al menú» en la pausa). Falta: créditos e idioma.
  Fuentes (25-11-2026): Fraunces (títulos), Alegreya Sans (texto) y Caveat (a mano), en variables --f-tit/--f-txt/--f-mano de base.css.
  Antes de Steam: guardar las fuentes dentro del juego en vez de cargarlas de Google (el cuaderno ya no sale al empezar; está en la pausa).
  2 el abuelo en su banco ✓ (pendiente de ver con capturas la postura sentada).
  **Campaña 1 «Lo que me enseñó el abuelo» ✓ (25-11-2026):** 15 encargos por jornadas (j), se piden y se cobran hablando
  con él (estados S.qe: dar/activo/hecho). Nuevos: dormir, capazo de la buena para el abuelo (anécdota de las piedras),
  pelar un olivo con el jornalero, la cena. La cena acaba con «A la marcha» (frase del abuelo real del autor: no tocar)
  y la tarjeta de fin de campaña; luego S.camp=2. El peral del patio es el del abuelo (sustituye al naranjo).
  La jornada 1 empieza a las 12:00 (clock 408): unos 6 min y medio reales hasta las 20:00.
  **Tienda por campañas ✓:** CAMP_DE en datos.js (lo que no aparece, desde la campaña 1); en la campaña 1, 3 jornaleros
  como mucho. Lo que llega luego se ve en gris. Bot (1 h): campaña 1 cerrada en la jornada 3 (min 31).
  **Campañas acordadas:** 2 «Sacar adelante la finca» (deuda con la cooperativa, capataz en la cochera da los encargos
  hablando, lluvia, banco vacío con boina y garrota, cuaderno empieza con «A la marcha»), 3 «Aceite propio» (almazara,
  helada a mitad, calidad), 4 «Su nombre en la etiqueta» (DOP, concurso comarcal, botella con el nombre del abuelo,
  dedicatoria), después «Nueva generación» opcional (reinicio con páginas del cuaderno; tú en el banco). Vecería entre
  campañas. Unas 8 jornadas por campaña. Hay que reajustar la economía para este ritmo. Faltan: 3 guía en el mundo (anillos: olivo → báscula →
  rastrillo de Paco → suelo → ahorrar para la vara), 4 avisos de controles solo cuando hagan falta, 5 ritmo inicial
  (primera compra antes de 2 min, manta regalada hacia el minuto 5, olivo cargado brillando antes del 10).
- Después: edificios (tienda, báscula, almazara, cochera), detalles finales (hojas al varear, polvo), inglés, itch.io.
  - Sigue pendiente la partida desde cero del usuario apuntando el minuto del tractor (cierre de la economía).
- **Mejorar los caminos** (pedido el 24-11-2026): más visibles y con carácter (rodadas, bordes de hierba, piedras,
  algún cruce o cartel), y que se note bien dónde acaba el camino ahora que la bici y el tractor corren por ellos.
  Momento previsto: con el salto gráfico (motor nuevo e iluminación), justo después del reajuste de la economía.

## Gráficos (25-11-2026)
- `mundo/ambiente.js`: viento (copas, aceitunas rígidas, hierba), hierba instanciada inclinada con la ladera,
  sombras de contacto, resplandor del sol/luna y viñeta. Ajuste «Hierba y viento».
- Terreno a 1 m con sombreado suave; caminos como cinta con bordes difuminados e irregulares (`escena.js`).
- Sombras PCF de 120 m centradas delante de la cámara y encajadas a la rejilla de téxeles (`encajarSombra`).
- Olivos: 8 modelos por código (tronco nudoso, brazos, copa de 6 grupos con envés plateado) + rasgos por árbol.
- Personajes por loft de anillos (`personajes.js`): todos los anillos de una pieza con el mismo número de lados
  (si no, `loft` lanza error). Piernas con rodilla y tobillo, brazos con codo, `andar()`, `saltoPose()`,
  `animBrazo()`. Protagonista: complexión «prota», `sombreroAbuelo()` y `caraAbuelo()`.
- Errores en pantalla: `base.js` muestra un recuadro con el mensaje, archivo y línea.
