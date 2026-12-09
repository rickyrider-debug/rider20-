---
status: reverse-documented
source: src/game.js (stepRider, land, caídas)
date: 2026-12-09
verified-by: Rider (solo la decisión 3)
---

# Brief de sistema: Física de bici y piloto

> **Reverse-documented from implementation** — generado por `/reverse-document` desde `src/game.js:117-344` el
> 2026-12-09, en el commit `b79c56e`. Registra lo que el código **hace**; lo marcado `INTENT UNKNOWN` se infirió.
> Donde este documento y el código no coincidan, no asumas que el documento es el requisito.

Parte de [game-brief.md](game-brief.md).

## Qué hace
Cada piloto es un punto que avanza por la pista en `s` (metros desde el partidor) y `u` (posición lateral). En el
piso sigue el perfil `TR.h(s)`; en el aire vuela con gravedad y resistencia del aire. Se integra en subpasos de
~1/120 s (`raceUpdate`, `src/game.js:1895`). Las mismas funciones simulan las predicciones de la IA (`sim=true`).

## Reglas (en el piso)
- **Aceleración:** gravedad por la pendiente − rodadura (0,016; 0,009 en el asfalto de la rampa) − aire (0,0029·v²).
- **Pedaleo:** fuerza = mín(F, P·boost/v)/M, con `M=85`. Boost: sprint ×1,35 (energía > 5), "grito" ×1,55, energía
  < 12 → ×0,75. Se pierde potencia cerca de 22,5 m/s (unos 81 km/h, la cadencia máxima): ×(1−(v/22,5)³).
  A velocidad, en caras de salto y rodillos con pendiente > 0,08 rinde menos (hasta ×0,25).
  En el centro de la curva (del 25 % al 75 %) no se pedalea. Después de una caída ("sin aliento") rinde hasta un
  55 % menos.
- **Pump:** con S en una bajada (después de los 25 m) suma `15·mín(−pendiente, 0,3)`, escalado por las piernas.
- **Piernas (0 a 100):** en el aire +45/s; absorbiendo −24/s; pedaleando +6/s; si no, +12/s.
- **Despegue:** con E guardado (buffer de 0,3 s) el tirón sale justo en el labio; o solo, si la curvatura lanza la
  bici (v²·curvatura > g). Absorber en el labio corta la subida (×0,5). El tirón suma de 2,6 a 1,2 m/s hacia arriba
  y espera 0,7 s para el siguiente.
- **Movimiento lateral:** jugador hasta 3,8 m/s con respuesta 10; rivales 2,9 m/s con respuesta 5 (en el aire, 2,6
  para todos). Se pierde un poco de límite con la velocidad (`src/game.js:204-205`).
- **Agarre en el peralte** (`bermGrip`): (v²/radio)/(g·(tan(peralte efectivo)+1,15)). Por encima de 1 la llanta
  resbala; ese resbalón se acumula y al llegar a 1 + perdón·0,4 te caes.

## Aterrizajes (`land`, `src/game.js:270-294`)
- Con `vn` = velocidad contra el piso y `perdón` según la dificultad (2,5 / 1,6 / 1,0 / 0,4 / 0):
  - en bajada: caída si vn > 8,5 + perdón (+3 si bajaste el cuerpo); "case" si vn > 3,2 + perdón/2;
  - en plano: caída si vn > 9,2 + perdón; aterrizaje duro si vn > 6 + perdón/2;
  - en el césped del hueco (pistas con `GRASS_GAP`): pierdes 45 %; caída si vn > 6,5.
- Velocidad que queda: case ×máx(0,55, 1−0,055·vn); duro ×0,84; limpio −0,06·vn, y +mín(0,9, 0,12·vn) si absorbes
  en la bajada.
- Solo el jugador: whip sin enderezar (> 0,42) → caída; nariz muy abajo → por encima del manubrio; cola muy abajo →
  ×0,86.

## Caídas
Seis tipos (`crashType`): partidor, resbalón en curva, salir por arriba del peralte, por encima del manubrio, en
plano, de lado. Bici y piloto vuelan por separado con rebote y roce. El jugador se levanta apretando R (cada toque
+0,12; baja 0,18/s); DNF a los 5 s. Choques entre pilotos con probabilidad según impacto y dificultad; nadie se cae
por un roce en los primeros 14 m.

## Valores a ajustar
`G, M, CRR, KD, PUMPK` (`src/game.js:119`), `P=1950`, `F=820` (`newRider`), límites de aterrizaje en `land`, `perdón`
en `DIFFS`, ritmo `TS` 1 o 1,2.

## Decisión de diseño (2026-12-09), todavía no aplicada
- Los rivales deben moverse de lado igual que el jugador en todos los niveles: 3,8 m/s y respuesta 10
  (`src/game.js:204-205`). *(you said)*

## INTENT UNKNOWN
- Por qué el pedaleo se corta en el centro de la curva sin importar la velocidad.
- Por qué el roce de choque (`Pf`) es distinto si el jugador va adelante (0,3) o atrás (0,5).

## Depende de
[pistas y makeTR](pistas-maketr-brief.md) (perfil, labios, peraltes), [IA de rivales](ia-rivales-brief.md) (usa la
misma simulación), [cámaras](camaras-brief.md), audio (`AU`).
