---
status: reverse-documented
source: src/
date: 2026-12-09
verified-by: Rider (decisiones 1 a 4 del 2026-12-09)
---

# Game Brief: RIDER #20 · Camino al Oro

> **Reverse-documented from implementation** — generado por `/reverse-document` desde `src/` el 2026-12-09, en el
> commit `b79c56e`. Esto registra lo que el código **hace**; lo marcado `INTENT UNKNOWN` se infirió, no lo confirmó
> el autor. Donde este documento y el código no coincidan, no asumas que el documento es el requisito.
> Excepción: las **Decisiones de diseño** de abajo son de Rider *(you said)* y el código todavía no las cumple.

Sistemas: [física](fisica-brief.md) · [IA de rivales](ia-rivales-brief.md) · [pistas y makeTR](pistas-maketr-brief.md)
· [partidor](partidor-brief.md) · [competencia](competencia-brief.md) · [cámaras](camaras-brief.md) · [HUD](hud-brief.md)

## In your words
"Juego de BMX Racing realista para el navegador, un solo HTML con Three.js r149, todo en español. Jugador: Ricardo
Yela 'Rider', placa #20, Ecuador, con su bici real Meybo morada/rosada." (de `docs/historial_chat.md`, sección 1)

**Pitch:** Corre BMX Racing de verdad desde el casco de Rider #20: partidor UCI, saltos, peraltes y rivales reales
que aprenden tu línea, desde la Copa del Mundo hasta el oro olímpico. *(inferred (strong))*

**Genre:** carreras de BMX (simulación arcade) en 3D, primera o tercera persona. *(inferred (strong))*

**Controls:** W/↑ pedalear (mantener) · S/↓ bajar el cuerpo, pump y manual · A/D línea · E/ESPACIO saltar (tirón en el
labio) y lanzar la bici en la meta · SHIFT whip en el aire · R levantarse (muchas veces) · P/ESC pausa · T ayudas ·
V cámara · K movimiento de cámara · G lente GoPro · Q calidad · M sonido · -/+ campo de visión. Control de PlayStation
y Xbox (RT pedalear, A pop, B levantarse/volver, START pausa) y botones táctiles en celular.
*(inferred (strong): `src/game.js:531-532`, `docs/historial_chat.md` §3)*

**Question:** —

**Hooks:** carreras con pilotos reales de las listas UCI y sus bicis y cascos; la secuencia real del partidor UCI;
rivales que recuerdan por pista tu línea y tus tramos lentos; formato real de la Copa del Mundo. *(guessed)*

## Look and references
- Look: 3D con Three.js; texturas, público, banderas y escenarios de cada sede generados en código; estilo REALISTA
  (desde el casco) o LOW-POLY (facetado, tercera persona). *(inferred (strong))*
- References: carreras UCI reales (Copa del Mundo, Olimpiadas, Red Bull R.Evolution). *(inferred (strong))*
- View: 3D · Camera: casco, tercera persona o lateral (ver [cámaras](camaras-brief.md)).

## First minute
Menú → elige modo y pista → presentación de la manga (y elección de carril en semis/finales) → partidor: "OK riders,
random start… riders ready… watch the gate", luces y tonos → al verde mantienes W y bajas la rampa de 8 m →
primer salto con el aviso de cuándo bajar el cuerpo. *(inferred (strong))*

## Challenge
Desde la salida: rivales pegados hasta la primera curva, salida en falso si pedaleas antes del verde, caídas por
aterrizar mal o pasarte de velocidad en el peralte. Sube con la dificultad (5 niveles), con tu nivel (70 a 100) y con
la memoria de los rivales en cada pista. *(inferred (strong))*

## Core loop
- Corres una manga de 6 u 8 pilotos.
- Sumas puntos (tu puesto) o pasas a la siguiente ronda.
- Llegas a la final, ganas podios y desbloqueas modos.

## Goal & fail state
- Ganar la final (oro). 5 podios en el Mundial desbloquean las Olimpiadas.
- Fallas al quedar eliminado en una ronda, o con DNF si no te levantas en 5 s tras una caída.

## Features
- [x] Física de bici y piloto: pedaleo, pump, saltos, aterrizajes, agarre en peralte, caídas — `src/game.js:200-344`
- [x] IA de rivales con memoria por pista, roles y equipos — `src/game.js:346-449`
- [x] 13 pistas generadas por `makeTR` — `src/game.js:17-188`
- [x] Partidor UCI con voz, tonos y salida en falso — `src/game.js:913-929`, `2078-2100`
- [x] Competencia: Copa del Mundo (real y clásico), Olimpiadas, Red Bull, podios — `src/game.js:1584-1700`, `2018-2075`
- [x] Cámaras: casco, tercera persona, lateral, caída, pausa — `src/game.js:2165-2280`
- [x] HUD y pantallas — `src/game.js:2325-2644`
- [x] Tutorial en cámara lenta, repetición, menú de configuración, control y táctil — `src/game.js:1773-1830`, `1979-2017`
- [ ] Audio, fase 7 (hoy: música chiptune y efectos sintetizados en `AU`, `src/game.js:452-527`)
- [x] IA que aprende la técnica de Rider por salto y curva + arreglo del `c.pop`
- [ ] Rock Hill PRO + CHALLENGER (recta 2 PRO ya viene de Blender; el resto, sin decidir)

## Your systems
- física · in the slice
- IA de rivales · in the slice
- pistas y makeTR · in the slice
- partidor · in the slice
- competencia · in the slice
- cámaras · in the slice
- HUD · in the slice
- audio (fase 7) · thin stand-in
- optimización (fase 9) · later

## Keep
-

## Avoid
- Reconstruir el juego desde cero; quitar pistas, modos, controles, HUD, IA o rankings. *(you said, `CLAUDE.md`)*
- Partir `game.js`, Vite, TypeScript, npm, dependencias nuevas o CDNs. *(you said)*
- Textos que no estén en español. *(you said)*

## Out of scope
- Otras pistas reales (fase 5, por ejemplo la Metropista): pospuestas.

## Decisiones de diseño (2026-12-09) — el código todavía NO las cumple
1. Al ganar una final, el mensaje debe decir el nombre de la pista actual, no "la pista de Deodoro"
   (`src/game.js:2039`). *(you said)*
2. La goma elástica (más potencia a los rivales que van detrás) no debe existir en PRO; en los niveles fáciles sí
   (`DIFFS[].rubber`, `src/game.js:1592-1597`, `1883-1894`). *(you said)*
3. Los rivales se mueven de lado igual que Rider en todos los niveles: 3,8 m/s y la misma respuesta (factor 10)
   (`src/game.js:204-205`). *(you said)*
4. El nivel de Rider sí afecta a los rivales, pero en PRO con menos peso (`diffFactor`, `src/game.js:1601`).
   *(you said)*

## Build order
1. El juego tal como está (todo lo `[x]`).
2. ~~Arreglo del `c.pop` + IA que aprende la técnica de Rider~~ (hecho).
3. ~~IA élite con marca propia de la pista (`elite:true`)~~ (hecho).
4. Decidir el diseño de Rock Hill y pasarlo al juego.
5. Decisiones 1 a 4, cuando Rider lo diga.
6. Arreglar `AU.jingle(true)` en `tutNext`.
7. Fase 7 (audio); fase 9 (optimización).

---
**Who it's for / what they feel:** Rider y quienes corren BMX: sentir una carrera real, desde el partidor hasta la
meta. *(guessed)*

## Read from the game
- Leído: `src/game.js` líneas 1-540, 1584-1760, 1773-1800, 1860-2280, 2358-2450; `scripts/game-read.sh index.html`.
- No leído: 540-1583 (entrada, escenario, texturas, modelos y pose del piloto, público), 1800-1860, 2280-2358,
  2450-2654 (pantallas de menú, resultados, podios), `src/roster.js`.
- Conteos: `Math.random` 63, `Date.now` 4, `performance.now` 1; guarda en `localStorage` e `indexedDB`; sonido con
  `AudioContext`.
- Sin capturas tomadas en esta pasada (hay capturas de Rock Hill en `capturas/`).
