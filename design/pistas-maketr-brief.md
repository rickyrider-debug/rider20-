---
status: reverse-documented
source: src/game.js (TRACKS, makeTR, TR)
date: 2026-12-09
verified-by: —
---

# Brief de sistema: Pistas y `makeTR`

> **Reverse-documented from implementation** — generado por `/reverse-document` desde `src/game.js:14-188` el
> 2026-12-09, en el commit `b79c56e`. Registra lo que el código **hace**; lo marcado `INTENT UNKNOWN` se infirió.
> Donde este documento y el código no coincidan, no asumas que el documento es el requisito.

Parte de [game-brief.md](game-brief.md).

## Qué hace
`TRACKS` describe cada pista con datos (rampa, radio, peralte, 4 rectas, meta, programa de obstáculos, cielo,
escenario, carteles). `makeTR()` convierte la pista elegida en tablas cada 5 cm: altura `H`, pendiente `D1`,
curvatura `D2`, posición `X/Z`, rumbo, peralte `BK`, ancho y labios. Todo el juego lee la pista con `TR.h(s)`,
`TR.dh(s)`, `TR.k(s)`, `TR.bank(s)`, `TR.nextLip(s)`, etc. `tools/editor_pista.html` usa el mismo generador.

## Pistas (13, `TRACK_ORDER`)
- **Campeonato del Mundo:** Papendal, Sarrians, Sakarya, Santiago del Estero, Rock Hill, Rock Hill AM.
- **Olimpiadas:** Pekín 2008, Londres 2012, Río 2016, Tokio 2020, París 2024 (bloqueadas hasta 5 podios).
- **Red Bull R.Evolution:** 2012 y 2013 (torre de 10 m, de noche).

## Trazado
- Siempre 4 rectas unidas por 3 curvas de 180° con radio `R` (9 a 11 m); la curvatura entra y sale de a poco
  (suavizado de 70 muestras, como una clotoide).
- Peralte `bank` o uno por curva (`banks`), más empinado en la segunda mitad de la curva; sin `banks` la curva 1 suma
  5° (máximo 45°).
- Ancho (mitad): 5 m en la rampa → 4 m en la curva 1 → 3,5 m en la recta 3 → 3,25 m al final.
- Rampas: `RAMP8` (8 m), `RAMP10` (10 m, Red Bull), `RAMP35` (8 m a 35°, Tokio).

## Programa de obstáculos (`prog`, una lista por recta)
- Con nombre: `D1/D2/D3` dobles, `T1/T2` mesas, `SU` step-up, `BOX`, `GAP`, `BIG`, `TBL15`.
- Con medidas: `['f',m]` plano · `['to',s]` plano hasta s · `['R',n,alto,largo]` rodillos · `['su',…]` step-up con
  cara de transición · `['db',…]` doble · `['tb',…]` mesa · `['bj',…]` salto a la curva (el hueco queda a ras del
  piso).
- Distancias de la guía UCI: 20 m tras la curva 1, 15 m tras la curva 2, 8 m tras la curva 3; al menos 5 m antes de
  cada curva; al menos 12 m planos antes de la meta.
- Si algo no cabe, `TR` alarga la recta que falla (+4 m, hasta 40 intentos) y deja al menos 36 m de frenado después
  de la meta.
- El perfil se suaviza dos veces (ventana de ±11 muestras ≈ ±0,55 m). Los labios se detectan donde la curvatura
  baja de −0,35 con altura > 0,4 m.
- `GRASS_GAP`: en Papendal, Sarrians, Sakarya, Rock Hill, Rock Hill AM y París, caer corto en un salto grande
  (≥ 2 m) es caer en césped.

## Rock Hill hoy en `game.js` (solo lo que está en el código)
- `rockhill`: Mundial 2024 · pista 2021, `R` 10, `banks` [31, 28, 36], rectas [107, 85, 100, 105], meta 451 m,
  lado PRO: cuádruple step-up/step-down a la curva 1, `bj` (salto a la curva 2), rodillos hondos en la recta 3
  (`['R',5,1.2,5]`), doble y step-up en la recta final.
- La recta 2 PRO es el perfil de la malla `RHR_R2_PRO` de Blender (`Documents\blender\Untitled.blend`), corrido desde
  el lado de asfalto: doble, step-up a la meseta de 1,9 m y loma; se pega con la pieza `['pf',[[m,alto],…]]` (perfil
  libre punto por punto). El salto a la curva 2 (`bj`) sigue como antes.
- ROCK HILL AM ya no es pista aparte ni está en el menú; su línea amateur solo se dibuja al costado (`TRACKS.rockhill.alt`).
- **No hay un diseño completo definitivo** (solo la recta 2 viene de Blender). Existen dos que no coinciden: `tools/editor_pista.html` y
  `Desktop\sepa la bola\memoria-rock-hill`. Este documento no adopta ninguno.

## Riesgos
- El suavizado puede redondear obstáculos cortos (por ejemplo, saltos encadenados de ~5 m).
- `ELITE` depende de que la pista tenga `alt` (ver [IA de rivales](ia-rivales-brief.md)).

## INTENT UNKNOWN
- El comentario del inicio dice "Recreación de la pista olímpica de Deodoro (Río 2016)" aunque hay 13 pistas;
  probablemente es un resto viejo (igual que el mensaje de la final, decisión 1 del brief).

## Depende de
[física](fisica-brief.md), escenario 3D (`ribbon`, `stand`, carteles; no documentado aquí), `tools/editor_pista.html`.
