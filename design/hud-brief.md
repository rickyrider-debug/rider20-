---
status: reverse-documented
source: src/game.js (drawHUD, drawCue, drawGate, avisos de raceUpdate)
date: 2026-12-09
verified-by: —
---

# Brief de sistema: HUD y avisos en carrera

> **Reverse-documented from implementation** — generado por `/reverse-document` desde `src/game.js:2358-2450` y
> `1959-1972` el 2026-12-09, en el commit `b79c56e`. Registra lo que el código **hace**; lo marcado `INTENT UNKNOWN`
> se infirió. Las pantallas de menú, resultados y podios (`src/game.js:2450-2644`) no se leyeron en detalle.

Parte de [game-brief.md](game-brief.md).

## Qué hace
Se dibuja en un canvas 2D (`#hud`) encima del 3D. Cada pantalla registra sus botones al dibujarse para que el mouse,
el dedo y el control los usen. En celular en vertical solo muestra "GIRA TU CELULAR".

## En carrera y en el partidor
- **Arriba a la izquierda:** nombre de la ronda, tu puesto (verde si clasificas), tiempo y el orden en vivo con
  placa, nombre y país; una línea verde marca el corte de clasificación.
- **Arriba a la derecha:** minimapa y botón MENÚ (pausa).
- **Abajo:** velocidad en km/h, barra de PIERNAS (verde, naranja < 45 %, roja < 20 %), estado (CUERPO ABAJO /
  PEDALEANDO) y una línea con ayudas, FOV, calidad y FPS.
- **Centro:** tiempo en el aire después de cada salto ("0,85 s DE AIRE", "¡WHIP!"); barra de AGARRE y "¡LA LLANTA
  RESBALA!" en las curvas; mensajes y carteles (pasos, choques, holeshot); "RECUPERANDO EL ALIENTO".
- **Indicador de salto** (`drawCue`): anillo que se cierra hasta el momento de bajar el cuerpo ("¡S AHORA!"), o
  "¡PEDALEA!", o "S PUMP".
- **Avisos de técnica** (cada 0,08 s, salen de `bestPlan`): tirar en el labio, bajar el cuerpo, "te vas a quedar
  corto", pump, "por dentro es más corto", "muy rápido por abajo", "lanza la bici en la línea".
- **Caída:** pantalla roja, "PRESIONA R MUCHAS VECES", barra para levantarte y cuenta regresiva al DNF (5 s).
- **Partidor** (`drawGate`): texto del protocolo, cuatro luces, "Pulsa W cuando se encienda el VERDE", tu carril,
  aviso de salida en falso.
- **Meta:** "LLEGASTE 3º" y tu tiempo con 3 decimales.
- Primeros 7 s de la primera moto: línea con todos los controles (no en táctil).
- Tutorial: recuadro del paso, "CÁMARA LENTA · PRESIONA …".
- Efectos: líneas de velocidad desde 7 m/s y marco del casco (solo en la cámara del casco); destello de color.

## Qué cambia con la dificultad
- **Ayudas** (T: 0, 1 o 2; empiezan según la dificultad): los avisos y el anillo salen con ayudas > 0.
- **SÚPER FÁCIL:** fila de botones de ayuda (PEDALEAR, ABAJO/PUMP, SALTAR, LÍNEA, LEVANTARTE) que se encienden.
- **PRO:** sin barra de agarre, sin "Pulsa W…", sin estado del cuerpo; la tecla T responde "EN PRO NO HAY AYUDAS".

## Valores a ajustar
Colores (`#7CFFB2` bien, `#ffb03b` cuidado, `#ff4060` peligro), tamaños de texto, umbrales de las barras.

## INTENT UNKNOWN
- Ninguno visto en las partes leídas.

## Depende de
[física](fisica-brief.md) (piernas, agarre, aire), [IA de rivales](ia-rivales-brief.md) (`bestPlan` para los avisos),
[competencia](competencia-brief.md) (ronda, corte), [partidor](partidor-brief.md).
