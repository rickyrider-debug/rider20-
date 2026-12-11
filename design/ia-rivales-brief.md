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
- **IA élite** (`ELITE = !!CUR.elite`): hoy solo en Rock Hill (`elite:true`). Busca la cresta que la
  va a lanzar (`aiLip`), dosifica absorber o tirar a la mitad y hace pump en cada bajada.

## Error arreglado
- La asignación `c.pop=…;c.absK=…;c.popK=…` de `aiCtl` estaba dentro de un comentario: ningún rival tiraba en los
  labios. Arreglado en el commit 4eb9593 (prueba `tests/test_pop_rivales.py`).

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
- ~~Que aprendan cómo corre Rider~~: hecho (sección "Aprendizaje de técnica"; prueba `tests/test_aprende_tecnica.py`).
- ~~`ELITE` con marca propia de la pista~~: hecho (`elite:true`, commit 4eb9593).
- Falta probar que en SÚPER FÁCIL copian menos que en PRO, y medir el costo por cuadro de copiar.

## Aprendizaje de técnica (diseño aprobado por Rider el 2026-12-09)

> Esta sección es diseño **autorizado** *(you said)*, no documentación del código: describe lo que se va a programar.
> Tipo `/quick-design`: Addition.

### Qué cambia
Además de dónde vas y a qué velocidad, `PROF` guarda **qué haces** en cada labio y en cada curva y cuánto te rinde. Si
tu técnica supera el plan propio de un rival, él la prueba y la copia.

### Qué se guarda (solo tus pasadas; nunca el tutorial)
Dentro del mismo `PROF` de la pista (clave `bmx_ai_<pista>`, localStorage); "MEMORIA DE LOS RIVALES" lo borra todo.
- **Firma de la pista** (`PROF.sig`): las posiciones de los labios (`TR.lips`) y de los tramos (`TR.B`), redondeadas.
  Al cargar, si la firma guardada no coincide con la pista actual, la memoria de técnica (`PROF.L`, `PROF.C`) se borra
  sola y se guarda la firma nueva. (Rock Hill va a cambiar.)
- **Labios** (`PROF.L`, clave = posición del labio redondeada en metros). Por cada combinación que usaste
  (por ejemplo `p1a0o1`):
  - `p` pedaleaste antes de 1,4 m del labio · `a` bajaste el cuerpo en el labio (ir en manual en la aproximación
    cuenta como `a`) · `o` tiraste (pop);
  - número de veces, velocidad de salida promedio (velocidad 2 m después de tocar el piso; mezcla como `PROF`: 0,5 las
    3 primeras veces, luego 0,25), veces con case y **veces con caída**.
- **Curvas** (`PROF.C`, curvas 1 a 3): entrada **alta, media o baja** (posición lateral al empezar la curva, en tercios
  del ancho), velocidad de entrada, velocidad de salida al terminar la curva y si pedaleaste en el último cuarto o
  justo al salir. Mejor pasada = la entrada con más velocidad de salida.
- **Mejor pasada por labio:** la combinación con más velocidad de salida promedio, entre las que salieron bien
  (sin case) al menos la mitad de las veces y **con cero caídas**.
- Se guarda al terminar cada carrera no tutorial, **también con DNF** (las caídas son información). `PROF.n` sigue
  contando como hoy.

### Cómo lo usan los rivales
1. **Labio:** al armar su plan (`bestPlan`), el rival busca tu mejor pasada en ese labio (registro a ±1,5 m; sirve
   también para la cresta de la IA élite). La simula con su velocidad (`evalPlan`) y **la copia** si en la simulación
   no se cae ni se frena y además (a) da más puntaje que su plan, o (b) tu velocidad de salida real con esa combinación
   supera la que él predice con su plan. **Una combinación con la que te caíste alguna vez no se copia nunca**, aunque
   su velocidad de salida sea alta.
2. **Curva:** si tu mejor pasada salió más rápida que el promedio de los rivales en ese tramo y tu línea de entrada no
   le resbala a su velocidad (agarre < 0,95), apunta a tu línea. Si pedaleaste a la salida, él también.
3. **Cuánto copian:** con probabilidad `LEARN() × técnica` del rival. `LEARN()` ya crece con las carreras en la pista
   (tope a las 12) y con la dificultad (0,4 / 0,55 / 0,75 / 0,9 / 1): en PRO copian mejor; en fáciles, menos.
4. **Errores al copiar:** además del error que ya tienen, un plan copiado sale mal con probabilidad
   0,30 / 0,20 / 0,12 / 0,06 / 0,02 (SÚPER FÁCIL → PRO), y vuelven a pedalear sin técnica.
5. Nada actúa en el tutorial, en los primeros 25 m ni en un rival caído.

### Valores a ajustar (en `game.js`, junto a `LEARN`)
| Valor | Defecto | Rango |
|---|---|---|
| Tolerancia para encontrar el labio | 1,5 m | 0,5 a 3 |
| Mínimo de pasadas para usar un registro | 1 | 1 a 3 |
| Tasa mínima sin case de una combinación | 50 % | 30 a 80 % |
| Agarre máximo para copiar tu línea de curva | 0,95 | 0,8 a 1 |
| Error al copiar por dificultad | 0,30 a 0,02 | — |

### Criterios de aceptación
- [ ] Después de una carrera, `PROF.L` y `PROF.C` tienen registros de tus labios y curvas, y siguen tras recargar.
- [ ] Si cambia la firma de la pista, `PROF.L` y `PROF.C` se borran solos al cargar.
- [ ] **Labios:** en una pista sin IA élite (donde los rivales nunca tiran solos), tras varias carreras con el piloto
  automático tirando en los labios, en PRO al menos un rival arma un plan copiado con pop (`o>0`) en un labio donde
  tiraste.
- [ ] **Curvas:** tras varias carreras entrando por una línea más rápida en una curva, al menos un rival apunta a esa
  línea en esa curva.
- [ ] Una combinación con alguna caída nunca aparece en un plan copiado.
- [ ] Con la memoria borrada, los rivales corren igual que hoy.
- [ ] En SÚPER FÁCIL copian menos que en PRO con la misma memoria.
- [ ] Siguen pasando `tests/run_all.py` y `test_pop_rivales.py`.

### Qué no hace
No cambia la goma elástica, la velocidad lateral ni el nivel (decisiones 2 a 4, sin aplicar). No guarda whips. No
comparte memoria entre pistas.

## Depende de
[física](fisica-brief.md) (`stepRider`, `bermGrip`), [pistas](pistas-maketr-brief.md) (`TR.nextLip`, `TR.k`),
[competencia](competencia-brief.md) (`DIFFS`, `diffFactor`, roster).
