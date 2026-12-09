---
status: reverse-documented
source: src/game.js (newEvent, newEventWC, wc*, finishRace, nextFromResults, DIFFS, CATS)
date: 2026-12-09
verified-by: Rider (decisiones 1 y 4)
---

# Brief de sistema: Competencia, rondas y registros

> **Reverse-documented from implementation** — generado por `/reverse-document` desde `src/game.js:97-108`,
> `1584-1730` y `2018-2075` el 2026-12-09, en el commit `b79c56e`. Registra lo que el código **hace**; lo marcado
> `INTENT UNKNOWN` se infirió.

Parte de [game-brief.md](game-brief.md).

## Modos
- **Campeonato del Mundo** (Copa del Mundo UCI), **Olimpiadas** (se desbloquean con 5 podios en finales del Mundial),
  **Red Bull R.Evolution**, **Aprender a correr** (tutorial).
- **Categorías:** Élite, Sub-23 y Junior, de hombres y mujeres (pilotos reales en `src/roster.js`). En las
  Olimpiadas, Sub-23 y Junior corren con la Élite de su género.

## Copa del Mundo, formato oficial (`newEventWC`)
- Se inscribe del 70 % al 97 % del roster (mínimo 15) más tú. Siembra: los mejores primero con algo de azar; tú
  según tu nivel.
- Mangas de hasta 8 armadas en serpentina por siembra.
- **Ronda 1** (1 carrera, pasan 4 directo) → **LCQ** (el resto, pasan 2) → eliminatorias 1/16, 1/8, cuartos,
  semis (1 carrera, pasan 4) → **final de 8**.
- Formato clásico (opción): 3 motos por puntos (pasan 4) y luego eliminatorias.
- Si quedas eliminado, el resto del evento se simula para darte tu puesto final.

## Olimpiadas y Red Bull (`newEvent`)
- Mangas de 6 (Olimpiadas) u 8 (Red Bull). Cuatro mangas → 3 motos por puntos → pasan 4 → 2 semifinales (3 mangas
  en Olimpiadas, 1 en Red Bull) → final.
- Tu manga conserva parte de los rivales de la anterior y cambia 2 o 3 (un 25 % de las veces, todos).

## Puntos y carreras simuladas
- Puntos = puesto en cada moto; gana quien suma menos; empate: el mejor puesto en la última.
- Las mangas que no corres se simulan con `simRun`:
  `t = (35,6·meta/402 + (1−sk)·24,7 + (1−técnica)·4 + azar·0,35)/TS`, y con probabilidad `(1−técnica)·0,12` suma
  3 a 8 s (una caída).

## Dificultad (`DIFFS`)
| Nivel | Ayudas | Perdón | Ajuste rivales | Agresividad | Goma | Sándwich que tira |
|---|---|---|---|---|---|---|
| SÚPER FÁCIL | 2 | 2,5 | −0,14 | 0 | 0 | 0 |
| FÁCIL | 1 | 1,6 | −0,06 | 0,25 | 0,3 | 0 |
| NORMAL | 1 | 1,0 | −0,01 | 0,6 | 0,65 | 0,05 |
| DIFÍCIL | 0 | 0,4 | +0,025 | 0,85 | 0,9 | 0,12 |
| PRO | 0 | 0 | +0,05 | 1 | 1 | 0,2 |

## Tu nivel (70 a 100, `bmx_lvl`)
- Después de cada carrera: `Δ = ((pilotos+1)/2 − puesto)·0,55 − caídas·0,9 − (DNF ? 2 : 0)`.
- Ajusta a todos los rivales: `diffFactor = clamp(0,955 + (nivel−85)·0,004 + ajuste, 0,82, 1,08)`.

## Registros (en el navegador)
- `bmx_podiums` (podios del Mundial para desbloquear), `bmx_podlog` y `bmx_evlog` (últimos 400), mejor tiempo por
  pista `bmx_best_time_<pista>`, última manga `bmx_lastheat`. Pantalla MIS PODIOS.

## Decisiones de diseño (2026-12-09), todavía no aplicadas
1. Al ganar la final, el mensaje debe decir el nombre de la pista actual; hoy siempre dice "¡Campeón en la pista de
   Deodoro!" (`src/game.js:2039`). *(you said)*
4. El nivel de Rider sí afecta a los rivales, pero en PRO con menos peso. *(you said)*

## INTENT UNKNOWN
- El puesto final cuando no pasas de mangas en Olimpiadas/Red Bull se calcula con algo de azar
  (`src/game.js:2044`).

## Depende de
`src/roster.js`, [IA de rivales](ia-rivales-brief.md), [partidor](partidor-brief.md) (elección de carril),
[HUD](hud-brief.md) (resultados, podios).
