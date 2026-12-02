# RIDER #20 · Camino al Oro 🚴‍♂️🥇

Videojuego de **BMX Racing** para el navegador, hecho con **Three.js**. Corres como el piloto **#20 de Ecuador** con una Meybo morada, desde la partida UCI hasta la final de la Copa del Mundo y los Juegos Olímpicos.

**▶ Jugar:** https://rider20-camino-al-oro.netlify.app

---

## Qué tiene el juego

- **12 pistas** con escenario propio: Papendal, Sarrians, Sakarya, Santiago del Estero, Rock Hill, Pekín 2008, Londres 2012, Río 2016, Tokio 2020, París 2024 y dos R.Evolution. Están diseñadas según la Guía UCI de pistas BMX; los obstáculos son una interpretación.
- **Competencia real:** formato oficial de la Copa del Mundo UCI (Ronda 1 → LCQ → eliminatorias → final de 8) o clásico de 3 motos. Categorías Élite, Sub-23 y Junior, masculina y femenina, con pilotos reales de las listas UCI.
- **Rivales que te presionan y aprenden:** en todas las dificultades el grupo sale pegado hasta la primera curva, sin cerrarse de golpe en la puerta. En cada pista los rivales recuerdan tu línea, tu salida y los tramos donde pierdes velocidad, y con las carreras te leen mejor: anticipan tu línea y te atacan donde eres más lento. Si hay 2 o más pilotos del mismo país en la grilla, corren en equipo: se dan rebufo, uno tapa tu línea para cuidar al compañero que va adelante o te encierran entre los dos. La memoria se puede borrar en *Configuración*.
- **Elección de carril:** desde las eliminatorias, el mejor clasificado elige primero.
- **Partidor UCI:** voz, tonos de 632 Hz, pistón y parrilla. Puedes cargar tu propia grabación del partidor.
- **Física calibrada con datos reales:** unos 55 km/h al pie de la rampa de 8 m, carreras de unos 40 s y reparto de pedaleo, bombeo y aire parecido al de pilotos élite.
- **Técnica de BMX:** bombeo (pump), manual en los whoops, tirón en el labio, whip, aterrizaje empujando la bajada y peraltes con agarre.
- **Caídas físicas:** bici y piloto salen volando por separado, y hay que recuperar el aliento.
- **Cámaras:** casco (primera persona con lente GoPro), tercera persona y lateral, con movimiento según el terreno.
- **Ambiente:** público 3D que reacciona, banderas que flamean, polvo, nubes y reflejos.
- **Tutorial** paso a paso en cámara lenta, **Mis podios** y **Configuración**, todo usable con teclado, mouse o pantalla táctil.

## Controles

| Tecla | Acción |
|---|---|
| **W** (mantener) | Pedalear |
| **S** | Bajar el cuerpo: bombear (pump), absorber y manual |
| **E** | Saltar (el tirón sale en el borde del labio) |
| **A / D** | Elegir la línea |
| **SHIFT** | Whip en el aire |
| **ESPACIO** | Lanzar la bici en la meta |
| **R** | Levantarte si te caes |
| **V** | Cambiar de cámara |
| **K** | Cuánto se mueve la cámara |
| **− / +** | Campo de visión |
| **ESC** | Pausa / volver |

### Control de PlayStation o Xbox

Conéctalo (cable o Bluetooth) y presiona cualquier botón: el juego lo detecta solo, cambia los nombres de los botones en pantalla y vibra al aterrizar y al caer.

| Control | Xbox | PlayStation |
|---|---|---|
| Pedalear | RT | R2 |
| Bajar el cuerpo / pump | LT (o LB) | L2 (o L1) |
| Saltar / aceptar | A | ✕ |
| Whip | X | □ |
| Levantarte / volver | B | ○ |
| Cámara | Y | △ |
| Línea / moverse en menús | Stick izquierdo o cruceta | Stick izquierdo o cruceta |
| Pausa | START | OPTIONS |

En **celular o tablet** aparecen los botones táctiles en la pantalla. En la **computadora** no aparecen: se juega con teclado, mouse o control.

### Control de PlayStation o Xbox

Conéctalo por cable o Bluetooth y presiona cualquier botón: el juego lo detecta solo (con vibración) y los textos de ayuda cambian a los botones de tu control.

| Xbox | PlayStation | Acción |
|---|---|---|
| RT | R2 | Pedalear |
| LT / LB | L2 / L1 | Bajar el cuerpo (pump, manual) |
| A | ✕ | Saltar / aceptar en menús |
| X | □ | Whip |
| B | ○ | Levantarte / volver en menús |
| Y | △ | Cambiar de cámara |
| RB | R1 | Saltar / lanzar la bici |
| Stick izq. / cruceta | Stick izq. / cruceta | Elegir línea / moverte en menús |
| START | OPTIONS | Pausa |

### Celular y tablet

Los botones táctiles (PEDAL, ABAJO, SALTO, ◄ ►) solo aparecen en el celular o la tablet, y solo durante la carrera. Los menús se manejan tocando. El juego se juega en horizontal: si tienes el celular vertical, te pide girarlo. En la computadora no aparecen botones en pantalla: se juega con teclado, mouse o control.

## Cómo está organizado

```
src/
  game.js     ← todo el juego: pistas, física, IA, cámaras, HUD, competencia
  roster.js   ← pilotos reales por categoría (listas UCI)
  shell.html  ← la página HTML base
vendor/
  three.min.js  ← Three.js r149 (licencia MIT)
build.py      ← une todo en index.html
index.html    ← el juego listo para jugar (lo que publica Netlify)
tests/        ← pruebas automáticas con Playwright
netlify.toml  ← configuración de Netlify
```

## Cómo editar el juego

1. Cambia lo que quieras en `src/game.js` (o `src/roster.js` / `src/shell.html`).
2. Arma el juego:
   ```bash
   python3 build.py
   ```
3. Ábrelo en el navegador: haz doble clic en `index.html`.
4. Sube los cambios:
   ```bash
   git add -A && git commit -m "describe tu cambio" && git push
   ```
   Si el repo está conectado a Netlify, la página publicada se actualiza sola en unos segundos.

### Pruebas automáticas (opcional)

```bash
pip install playwright && playwright install chromium
python3 tests/test_carga.py            # que cargue sin errores
python3 tests/test_carreras.py         # varias carreras con piloto automático
python3 tests/test_todas_las_pistas.py # las 12 pistas
python3 tests/test_copa_del_mundo.py   # evento completo
python3 tests/test_tutorial.py         # tutorial de 9 pasos
python3 tests/test_control_y_tactil.py # control PS/Xbox simulado y botones táctiles en celular
```

## Publicar en Netlify

El juego es un solo archivo estático (`index.html`), así que Netlify lo publica sin servidor. Con el repo conectado (*Site configuration → Build & deploy → Link repository*), cada `git push` a `main` vuelve a publicarlo.

## Créditos

- Juego creado por **Ricardo Yela (#20, Ecuador)** con ayuda de Claude.
- Motor 3D: [Three.js](https://threejs.org) (licencia MIT).
- Los nombres de pilotos y sedes son referencias reales usadas con fines de simulación deportiva. Las marcas de bicis de los rivales y los carteles son genéricos.
