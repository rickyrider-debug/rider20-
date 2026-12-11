# Rock Hill · trazado real (desde Blender)

Reemplaza a la Rock Hill anterior (la de `docs/pista_rockhill_2021.md`, armada con makeTR). El id sigue siendo `rockhill`, así que los podios y tiempos guardados siguen valiendo. Se corre por la línea PRO. La línea AMATEUR se dibuja al lado con su forma real; "ROCK HILL AM" ya no está en el menú, como decidió Rider. Para correrla bastaría volver a agregar `rockhillam` con `sec:'am'` y `start:RAMP5`.

## De dónde sale
- `RIDER20\blender\build_rockhill_real.py`: tramos medidos (diccionario `SEC`) y orden de cada carril (`LANES`).
- `RIDER20\blender\rockhill_real_spec.json`: lo mismo calculado cada 0,5 m. Se usó para comprobar el juego: las alturas y los peraltes coinciden (diferencia máxima de altura de 0,001 m en la línea AM y de 0,25 m en el borde del hueco PRO).
- Trazado medido en la foto satelital (±0,5 m). Obstáculos y alturas ≈ estimados (video del recorrido 2021 y guía UCI 2017, diseño "Berm-Jump").
- La foto satelital **no** está en el juego: suelo, arcilla y asfalto se generan en código.

## Cómo está hecho en `src/game.js`
- `SECDEF`: los tramos portados del script de Blender (mismos puntos, anchos, centros de curva, peraltes y operaciones de obstáculos).
- `makeSecTR(lane)`: arma un carril (`'pro'` o `'am'`) con la misma interfaz que `makeTR` (h, x, z, psi, hw, k, bank, rise, labios, B/segs), así física, IA, cámaras y HUD funcionan igual.
- Donde los carriles se separan o se juntan el centro salta entre 2,6 y 3,8 m; cada borde se lleva de a poco en 12 m (embudo) para que no haya saltos laterales.
- `TRALT`: la otra línea, que se dibuja al lado con su forma, su peralte, su rampa y su partidor. Nadie corre por ella.
- Hueco del salto PRO (9 m, por encima de la curva 2 amateur): sin piso (`TR.hole`). El que se queda corto cae al hueco.

## Medidas
| | PRO | AMATEUR |
|---|---|---|
| Rampa | 8 m | 5 m |
| Meta | 386,9 m | 354,9 m |
| Largo total | 423,1 m | 391,1 m |
| Peralte curvas 1 / 2 / 3 | 31° / 28° / 36° | 31° / 24° / 36° |

## Nota de juego (decisión de Rider: subirla tal cual)
En la carrera de prueba con piloto automático nadie pasa el salto PRO de 9 m. El doble de la recta 2 PRO frena de 37 a 15 km/h y se llega a la patada a unos 30 km/h, cuando hacen falta unos 45. Rider eligió subirla así. Si después se quiere que se pueda pasar, las opciones son ajustar el doble de la recta 2 PRO o subir la patada (2 m → ~2,6 m).

## Cambios hechos en el editor (envío `emxjeezf0`, 11-12-2026)
Rider mandó la pista desde el botón **Enviar al juego** del editor. El trazado, los anchos y los peraltes son los mismos de Blender; cambió la tierra a mano (141 puntos PRO, 33 AM), puso 3 rodillos en la recta 3 y un plano en la recta final. En el juego eso va en `SECDEF.EDIT`: alto extra cada 0,25 m por carril, sumado al perfil de Blender. El alto del juego coincide con el del editor dentro de 4 cm (3 mm en promedio).
