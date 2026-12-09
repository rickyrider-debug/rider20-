---
status: reverse-documented
source: src/game.js (aiCtl, bestPlan, PROF, raceUpdate)
date: 2026-12-09
verified-by: Rider (decisiones 2 y 4)
---

# Brief de sistema: IA de los rivales

> **Reverse-documented from implementation** — generado por `/reverse-document` desde `src/game.js:346-449` y
> `1883-1894` el 2026-12-09, en el commit `b79c56e`. Registra lo que el código **hace**; lo marcado `INTENT UNKNOWN`
> se infirió. Donde este documento y el código no coincidan, no asumas que el documento es el requisito.

Parte de [game-brief.md](game-brief.md).

## Qué hace
Cada rival decide con `aiCtl` lo mismo que decide el jugador: pedalear, bajar el cuerpo, tirar en el labio y elegir
la línea. Su potencia viene del roster (`P=1950·sk`, `F=820·sk`) y cambia en carrera con la goma elástica y el
rebufo.

## Saltos: plan por simulación
- A 16 m o menos de un labio, `bestPlan` simula hasta 4 s con la física real (`evalPlan`) cada combinación de
  pedalear / absorber / tirar y se queda con la que deja más velocidad sin caer (caída −1000, quedarse parado −500,
  aterrizaje duro −50, case −40). Repite el plan cada 0,25 s.
- **Errores:** probabilidad `(1−técnica)·0,55·(1−0,5·agresividad)` de ignorar el plan. Hábitos: `sobre` (duda y
  frena un 45 % de las veces), `emocion` (impulsivo un 40 %, sprint los primeros 2,5 s, se pega a tu línea),
  `pereza` (deja de pedalear de 0,9 a 1,5 s cada 5 a 8 s).
- **Entre saltos:** pump en las bajadas con probabilidad igual a su técnica; se cansa con piernas < 15 y se recupera
  con > 55; no pedalea en la sección rítmica a más de 9,5 m/s.
- **IA élite** (`ELITE = !!CUR.alt`, `src/game.js:347`): hoy solo en Rock Hill y Rock Hill AM. Busca la cresta que la
  va a lanzar (`aiLip`), dosifica absorber o tirar a la mitad y hace pump en cada bajada.

## Error conocido
- `src/game.js:404`: la asignación `c.pop=…;c.absK=…;c.popK=…` quedó **dentro del comentario** que termina en
  "aunque venga un salto". Ningún rival tira en los labios aunque su plan lo diga, y la IA élite nunca dosifica
  `absK`/`popK`. Arreglar junto con el aprendizaje (pendiente).

## Línea
- En la curva busca la línea más baja con agarre < 0,82 a su velocidad; si no, la de su carril (×0,6).
- Esquiva pilotos (1,1 m; 1,7 m si es compañero) y pilotos caídos.
- **Roles** (`under`, `over`, `sandL`, `sandR`, `block`, `chase`): si estás de 1,5 m detrás a 14 m adelante, se
  meten por debajo, por arriba, te encierran, te bloquean o se pegan a tu rueda, según la agresividad (`DIFFS.agg`:
  0 / 0,25 / 0,6 / 0,85 / 1).
- **Equipos:** 2 o más del mismo país: `escolta` (tapan tu línea para cubrir al de adelante) o `pinza` (uno por
  dentro, otro por fuera). Los de Ecuador no juegan contra ti.
- **Salida tranquila:** hasta 42 m (`START_CALM`) no te cierran y se mueven suave; en la rampa cada uno va en su
  carril.

## Memoria de pista (`PROF`, clave `bmx_ai_<pista>`)
- Guarda cada 5 m tu posición lateral, tu velocidad, la velocidad media de los rivales y tu tiempo de reacción.
  Mezcla: 0,5 las 3 primeras carreras, luego 0,25. No guarda tutorial ni DNF.
- `LEARN` = mín(1, carreras/12) × [0,4 / 0,55 / 0,75 / 0,9 / 1] según la dificultad.
- Usos: anticipan tu línea (`predU`), atacan donde pierdes velocidad (`weakAt`, +8 % de potencia), afinan su
  reacción hacia la tuya y, si van detrás, van por el lado que sueles dejar libre.
- Se borra en CONFIGURACIÓN → MEMORIA DE LOS RIVALES.

## Potencia en carrera (`raceUpdate`, `src/game.js:1883-1894`)
- **Goma elástica:** si van detrás tuyo, `+rubber·nivel·…` (rubber 0 / 0,3 / 0,65 / 0,9 / 1). Los 2 a 5 más cercanos
  ("trencito") reciben el doble.
- Salida: el grupo va pegado hasta 10 a 40 m después de la primera curva, en todas las dificultades.
- Rebufo: +3,5 % detrás de otro (+6 % si es compañero). Recta final: +agresividad·8 %.
- **Nivel de los rivales:** `diffFactor = clamp(0,955 + (nivel−85)·0,004 + off, 0,82, 1,08)` multiplica su `sk`.

## Decisiones de diseño (2026-12-09), todavía no aplicadas
- La goma elástica no debe existir en PRO; en los niveles fáciles sí. *(you said)*
- El nivel de Rider sí debe afectar a los rivales, pero en PRO con menos peso. *(you said)*
- Ver también la decisión 3 en [física](fisica-brief.md) (misma velocidad lateral).

## Pendientes
- Que aprendan cómo corre Rider: técnica en cada salto, línea en cada curva, mejor pasada por tramo (sobre todo la
  recta 3 de Rock Hill). Hoy `PROF` no guarda la técnica (pedalear, absorber, tirar) en cada labio.
- `ELITE` con marca propia de la pista (`elite:true`) en lugar de `CUR.alt`; si no, al quitar ROCK HILL AM la IA
  élite se apaga.

## Depende de
[física](fisica-brief.md) (`stepRider`, `bermGrip`), [pistas](pistas-maketr-brief.md) (`TR.nextLip`, `TR.k`),
[competencia](competencia-brief.md) (`DIFFS`, `diffFactor`, roster).
