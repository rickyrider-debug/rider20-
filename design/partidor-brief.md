---
status: reverse-documented
source: src/game.js (gateUpdate, GATEAUD, GVOICE, elección de carril)
date: 2026-12-09
verified-by: —
---

# Brief de sistema: Partidor y salida

> **Reverse-documented from implementation** — generado por `/reverse-document` desde `src/game.js:913-929`,
> `1585-1586`, `1688-1700`, `2078-2100` y `2133-2143` el 2026-12-09, en el commit `b79c56e`. Registra lo que el
> código **hace**; lo marcado `INTENT UNKNOWN` se infirió.

Parte de [game-brief.md](game-brief.md).

## Secuencia (`gateUpdate`, estado `gate`)
1. Sube la parrilla (`gateUp`).
2. **Voz real** (audio en base64 incrustado al armar, marcador `/*GATEVOICE*/`): a 1,0 s suena "OK riders, random
   start … riders ready, watch the gate"; al terminar, una espera **al azar de 0,1 a 2,7 s**.
   **Sin ese audio** (por ejemplo antes de tocar la pantalla): voz sintetizada en inglés a 1,0 s y 3,4 s; luces desde
   5,6 s + azar de 0,1 a 2,7 s.
3. Cuatro tonos de 632 Hz cada 0,12 s (tres cortos de 60 ms y uno largo de 2,25 s) con luces roja, amarilla,
   amarilla y verde. La parrilla cae con el cuarto tono; empieza la carrera (`raceT=0`).
4. **Grabación propia:** en CONFIGURACIÓN se puede cargar el audio real de un partidor (se guarda en IndexedDB).
   `gateDetect` busca el tono largo (540 a 760 Hz, al menos 0,8 s) y ahí cae la parrilla. Si no lo encuentra, se usa
   el sonido recreado.
- Mientras esperas se oye el corazón cada 0,62 s. Los pilotos no se mueven (`v=0`).

## Salida en falso
- Pedalear antes del verde marca `falseStart`: pierdes 0,45 s (`lock`) y tienes 35 % de probabilidad de caerte
  (`gatefall`). Nunca en el tutorial.

## Reacción
- Tu reacción es el tiempo desde la caída de la parrilla hasta tu primer pedaleo. Menos de 0,2 s: "¡HOLESHOT!".
- Cada rival arranca a los `react` segundos de su ficha (+0 a 0,06 al azar); con memoria, se acercan a tu reacción
  (ver [IA de rivales](ia-rivales-brief.md)).

## Carriles
- 8 carriles; carril 1 = interior del primer peralte (`laneU`).
- En mangas: orden al azar (o por puntos desde la moto 2) asignado en el orden de preferencia 4, 5, 3, 6, 2, 7, 1, 8.
- En semifinales y final (eliminatorias y final en la Copa del Mundo): **eliges carril**; el mejor clasificado elige
  primero. Los rivales casi siempre toman el más central libre (un 25 % toma el segundo).

## Parrilla y sonido
- Al caer, la parrilla golpea y rebota una vez (`clang`, `clang2`). Pistón neumático (`gate`).

## Valores a ajustar
Espera al azar 0,1 a 2,7 s; 632 Hz; 0,12 s entre luces; castigo 0,45 s; 35 % de caída; `GATE_PICK`.

## INTENT UNKNOWN
- Por qué la voz sintetizada sin audio usa tiempos fijos distintos (luces a 5,6 s) de los de la voz real.

## Depende de
audio (`AU.playBuf`, `AU.say`, `AU.fx`), [competencia](competencia-brief.md) (orden de elección),
[HUD](hud-brief.md) (`drawGate`, `drawGatePick`).
