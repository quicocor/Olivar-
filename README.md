# Olivar: la campaña

**Juego incremental en 3D sobre la recogida de la aceituna, hecho con JavaScript y Three.js, sin motor de juego ni paso de compilación.**

> *A 3D incremental game about the olive harvest in Andalusia. Plain JavaScript + Three.js, no build step, runs in the browser.*

▶ **[Jugar en el navegador](https://quicocor.github.io/Olivar-/)**

<!-- Captura o GIF del juego: guárdalo en docs/ y enlázalo aquí, por ejemplo:
![Olivar: la campaña](docs/captura.png) -->

## De qué va

Llegas al cortijo familiar y este año la campaña te toca a ti. El abuelo, sentado en su banco del patio, te enseña el oficio: ordeñar los olivos a mano, vender en la báscula de la cooperativa, varear, extender mantas, contratar a tu primera cuadrilla. A partir de ahí la finca crece: nuevas parcelas, tractor, almazara propia, pedidos de aceite y denominación de origen.

- **Campañas con historia:** la primera campaña, con el abuelo, se juega por jornadas. Los encargos se piden y se entregan hablando con él, y termina con una escena propia.
- **Bucle incremental:** los olivos se pelan durante el día y vuelven a amanecer cargados. Herramientas por niveles, cuadrilla que trabaja sola, maquinaria y una tienda que se va ampliando campaña a campaña.
- **Ciclo de día y noche:** horario de báscula, sueño y una jornada de unos 14 minutos reales.
- **Almazara:** tolva, molino, tinajas, tipos de aceite y pedidos.
- **Partida guardada** en el navegador, con exportación como texto y migraciones entre versiones.

## Aspectos técnicos

- **Todo procedural y sin modelos externos.** El terreno, los caminos, la hierba con viento, los olivos (8 modelos instanciados con rasgos por árbol), el cortijo (tejas, ventanas, empedrado, parra) y los personajes se generan con código.
- **Personajes con «loft» de anillos y animación procedural.** Ciclo de andar con curvas por articulación, codos y rodillas, salto, vareo, rastrillo y una pose sentada. Nada de esqueletos importados.
- **Rendimiento:** `InstancedMesh` para olivos, aceitunas, tejas y adoquines. La sombra sigue a la cámara con un encaje por texel para que no tiemble, y el viento se aplica en el *shader* con `onBeforeCompile`.
- **Arquitectura sin compilación:** scripts clásicos en orden (`index.html`), separados por responsabilidad: datos, estado, economía, mundo, personajes e interfaz.
- **Pruebas automáticas:**
  - `herramientas/pruebas/partida.js` hace más de 60 comprobaciones de una partida completa en Node, con un Three.js simulado.
  - `navegador.sh` hace una prueba de carga en Chrome sin interfaz.
  - `bot.js` es un jugador automático que usa el código real del juego para medir el ritmo de la economía jornada a jornada.

## Controles

| Acción | Teclado y ratón |
|---|---|
| Moverse | WASD |
| Mirar | ratón |
| Trabajar (ordeñar, varear, rastrillar) | clic |
| Hablar, comprar, dormir | E |
| Subir o bajar del vehículo | T |
| Pausa, ajustes y controles | Esc |

También funciona en pantallas táctiles.

## Ejecutarlo en local

Abre `index.html` en el navegador (hace falta conexión para cargar Three.js y las tipografías). Si prefieres servirlo:

```
python3 -m http.server 8000
```

y abre `http://localhost:8000`.

Pruebas:

```
node herramientas/pruebas/partida.js
node herramientas/pruebas/bot.js 3
```

## Estructura

```
index.html        página, HUD, menús y orden de carga de los scripts
css/              estilos (HUD, tienda, cuaderno, menú)
js/               datos, estado, economía, controles, abuelo, bucle principal
js/mundo/         terreno, olivos, cortijo, báscula, ciclo de día, viento y hierba
js/interfaz/      menú, entrada, pausa, tienda, encargos, minimapa, copia de la partida
herramientas/     pruebas, bot y simulador de economía
LEEME.md          notas de desarrollo y decisiones de diseño
```

## Créditos

Diseño y dirección: **Francisco Córcoles**. Desarrollado con la ayuda de Claude (Anthropic).
Motor 3D: [Three.js](https://threejs.org). Tipografías: Fraunces, Alegreya Sans y Caveat (Google Fonts, licencia OFL).

## Licencia

© 2026 Francisco Córcoles. Todos los derechos reservados. El código está publicado para que se pueda consultar; si quieres reutilizar alguna parte, pregúntame. Ver [LICENSE](LICENSE).
