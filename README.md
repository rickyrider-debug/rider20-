# RIDER #20 · Camino al Oro 🚴‍♂️🥇

Videojuego de **BMX Racing** para el navegador, hecho con **Three.js**. Corres como el piloto **#20 de Ecuador** con una Meybo morada, desde la partida UCI hasta la final de la Copa del Mundo y los Juegos Olímpicos.

**▶ Jugar:** https://rider20-camino-al-oro.netlify.app

---

## Qué tiene el juego

- **13 pistas** con escenario propio: Papendal, Sarrians, Sakarya, Santiago del Estero, Rock Hill (lado PRO) y Rock Hill AM (lado amateur), Pekín 2008, Londres 2012, Río 2016, Tokio 2020, París 2024 y dos R.Evolution. Están diseñadas según la Guía UCI de pistas BMX; los obstáculos son una interpretación. Rock Hill es la pista rehecha en 2021 (Mundial 2024), recreada desde el video del recorrido de la reapertura: ver `docs/pista_rockhill_2021.md` (medidas ≈ estimadas). En Rock Hill los rivales corren como élite: en cada salto prueban pedalear, absorber o tirar de la bici, y dosifican cuánto, para buscar el mejor tiempo.
- **Competencia real:** formato oficial de la Copa del Mundo UCI (Ronda 1 → LCQ → eliminatorias → final de 8) o clásico de 3 motos. Categorías Élite, Sub-23 y Junior, masculina y femenina, con pilotos reales de las listas UCI.
- **Rivales que te presionan y aprenden:** en todas las dificultades el grupo sale pegado hasta la primera curva, sin cerrarse de golpe en la puerta. En cada pista los rivales recuerdan tu línea, tu salida y los tramos donde pierdes velocidad, y con las carreras te leen mejor: anticipan tu línea y te atacan donde eres más lento. Si hay 2 o más pilotos del mismo país en la grilla, corren en equipo: se dan rebufo, uno tapa tu línea para cuidar al compañero que va adelante o te encierran entre los dos. La memoria se puede borrar en *Configuración*.
- **Elección de carril:** desde las eliminatorias, el mejor clasificado elige primero.
- **Partidor UCI:** voz real ("OK riders, random start" · "Riders ready, watch the gate"), espera al azar de 0,1 a 2,7 s y los cuatro tonos de 632 Hz (la parrilla cae con el cuarto), con el pistón y la parrilla. Puedes cargar tu propia grabación del partidor.
- **Física calibrada con datos reales:** unos 55 km/h al pie de la rampa de 8 m, carreras de unos 40 s y reparto de pedaleo, bombeo y aire parecido al de pilotos élite.
- **Técnica de BMX:** bombeo (pump), manual en los whoops, tirón en el labio, whip, aterrizaje empujando la bajada y peraltes con agarre.
- **Caídas físicas:** bici y piloto salen volando por separado, y hay que recuperar el aliento.
- **Cámaras:** casco (primera persona con lente GoPro), tercera persona y lateral, con movimiento según el terreno.
- **Capturas:** imágenes de cómo se ve el juego en la carpeta `capturas/` (Rock Hill desde el partidor, el salto a la curva sobre el carril challenger, los rodillos hondos y la recta final).
- **Repetición:** al terminar cada carrera, *▶ REPETICIÓN* (tecla R) la vuelve a pasar siguiendo a tu piloto; con ◄ ► eliges a quién ver, ESPACIO pausa, S cámara lenta y V cambia la cámara.
- **Equipo realista:** uniforme de cada selección (colores de la bandera en el pecho y los puños, apellido y número en la espalda), cascos integrales de BMX con visera larga y la marca de cada piloto escrita, y pies que siguen a los pedales. Las bicis de unos 50 pilotos usan la marca confirmada en fuentes públicas 2024-2026 (Chase, Meybo, Inspyre, Commencal, Supercross, Daylight, Prophecy, Mongoose, Sunn…); solo el nombre escrito, sin logos.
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
python3 tests/test_todas_las_pistas.py # las 13 pistas
python3 tests/test_copa_del_mundo.py   # evento completo
python3 tests/test_tutorial.py         # tutorial de 9 pasos
python3 tests/test_partidor.py         # voz real y espera al azar del partidor
python3 tests/test_pausa_al_salir.py   # pausa sola si cambias de pestaña en plena carrera
python3 tests/test_pies_en_pedales.py  # los pies van pegados a los pedales
python3 tests/test_repeticion.py       # repetición: empieza contigo, cambia de piloto y vuelve a los resultados
python3 tests/test_control_y_tactil.py # control PS/Xbox simulado y botones táctiles en celular
```

## Publicar en Netlify

El juego es un solo archivo estático (`index.html`), así que Netlify lo publica sin servidor. Con el repo conectado (*Site configuration → Build & deploy → Link repository*), cada `git push` a `main` vuelve a publicarlo.

## Créditos

- Juego creado por **Ricardo Yela (#20, Ecuador)** con ayuda de Claude.
- Motor 3D: [Three.js](https://threejs.org) (licencia MIT).
- Los nombres de pilotos y sedes son referencias reales usadas con fines de simulación deportiva. Las marcas de bicis de los rivales y los carteles son genéricos.

## Agentes de Claude Code (Game Studios)

El repo trae el framework [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (licencia MIT, en `.claude/`): 49 agentes y 78 habilidades para Claude Code. Está configurado en `project.yaml` para este juego (web, three.js, `python build.py`, `python tests/run_all.py`). Abre Claude Code en la carpeta del juego y escribe `/start` → "existing work" para que analice el juego. No uses `/prototype`: haría un juego nuevo.

