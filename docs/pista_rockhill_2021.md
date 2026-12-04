# Plan: Rock Hill 2021 (lado PRO + lado AMATEUR)

Fuente: video del recorrido de la reapertura (2021), `video.mp4`, `transcripcion.txt`, cuadros en `cuadros/` (cuadro n ≈ segundo (n−1)·2), hojas en `hojas/`.
Todo lo medido es **≈ estimado** a ojo desde el video; nada es plano oficial.

## Lo que dice el recorrido (transcripción + cuadros)
- Salida: misma colina de 8 m (pro) y la de amateurs al lado; transición re-asfaltada.
- RECTA 1 PRO: primer salto igual que antes; el 2.º salto se sacó y quedó "una doble chica / dos rodillos" que se pedalea; sprint de 70-80 pies (≈ 21-24 m); cuádruple step-up/step-down grande a la curva 1 (compartido).
- RECTA 1 AMATEUR: tabletop nuevo, plano, rodillo chico y el mismo cuádruple.
- CURVA 1: re-asfaltada.
- RECTA 2 PRO: la doble de antes con el labio rebajado → casi step-up; doble igual que antes; salto al peralte (berm jump).
- RECTA 2 AMATEUR: tabletop de labio muy alto (casi step-down), rodillo de pump, doble nueva más alta y redondeada, step-up largo a la curva 2.
- CURVA 2: igual, re-asfaltada, muy larga.
- RECTA 3 PRO: step-up con labio asfaltado, bajada, rodillo, rodillos MUY altos y hondos (los pilotos hacen "triple", nadie los pasa en manual), step-up compartido a la última curva.
- RECTA 3 AMATEUR: step-up muy alto (aterrizaje alto, espalda empinada), doble mediana, doble más chica, plano, mismo step-up a la última curva.
- CURVA 3: nueva y enorme.
- RECTA FINAL (compartida): rodillo, doble muy suave, rodillo, casi step-up, rodillo, rodillo, meta.

## Cómo lo meto en el juego
1. Generador (`makeTR` en `src/game.js`): operaciones con medidas propias `['su',...]`, `['db',...]`, `['tb',...]` (stepUp/dbl/table). Las otras 11 pistas no las usan → deben salir idénticas.
2. `rockhill` (lado PRO): `date:'Mundial 2024 · pista 2021'`, `banks:[31,28,36]` (última curva más empinada ≈), nuevo `prog`, `info` en español.
3. **Lado AMATEUR corrible** (pedido nuevo del usuario: "que el lado AMATEUR de Rock Hill también se pueda correr (como una pista elegible aparte o una variante), no solo decorado"):
   - Nueva entrada `rockhillam` en TRACKS = misma pista (escenario, curvas, salida, recta final) pero con el `prog` de las líneas amateur + cuádruple y step-up compartidos.
   - Agregarla a TRACK_ORDER (al lado de rockhill), GRASS_GAP, y a las listas de pistas de las pruebas (`test_todas_las_pistas.py`, perfiles).
   - Revisar dónde el juego cuenta/elige pistas (menú de pistas, Copa del Mundo, podios por pista, "12 pistas" en textos/README) para que la 13.ª no rompa nada.
   - Decorado: en cada variante se dibuja la otra línea al costado como cinta de tierra (`amat`/`pro` lateral), reutilizando `ribbon()` de `buildChallenge`; quitar la "challenge" genérica de la recta 2 en Rock Hill.
   - Esto contradice el "no crees otra pista" del pedido original: manda el pedido nuevo; `rockhill` se conserva tal cual (id) para no perder podios guardados.
4. Comparar perfiles: `%TMP%/rshots/perfiles.py` → `perfiles_antes.json` (ya guardado) vs después (TR.h, lips, FIN, B, bank) de las 11 pistas.
5. Docs: `docs/pista_rockhill_2021.md` con la tabla por recta/curva (línea PRO y AMATEUR).
6. Pruebas: build + las 9 pruebas; carreras con piloto automático en ambas variantes (ganador PRO ≈ 35-40 s, sin caídas raras repetidas, la IA pasa los rodillos hondos); capturas por recta vs cuadros del video.
7. Commit en español + push.

## Lado PRO en el juego (≈ estimado; medidas en m: alto, cara, hueco…)
| Tramo | Obstáculos PRO | Obstáculos AMATEUR |
|---|---|---|
| Salida | rampa 8 m (igual) | rampa 5 m al lado (decorado) |
| Recta 1 | doble D1 (igual que antes) · 2 rodillos 0,55 · sprint ≈ 14 m · cuádruple step-up/step-down (labio 2,1, hueco 3, meseta 2,5) | tabletop 1,4 · rodillo 0,5 · mismo cuádruple |
| Curva 1 | peralte 31° ≈ | igual |
| Recta 2 | step-up rebajado (labio 1,6, hueco 3,2, meseta 1,9) · doble D3 (igual) · salto a la curva (labio 1,8, hueco 4,5 a ras del piso, cae en la curva 2) | tabletop de labio alto 1,9 · rodillo · doble 1,8 · step-up largo (labio 1,5, meseta 2,2) |
| Curva 2 | peralte 28° ≈ | igual |
| Recta 3 | step-up alto (labio 1,7, hueco 2,5, meseta 2,6) · rodillo 0,7 · 5 rodillos hondos 1,2 cada 5 m · step-up compartido a la última curva | step-up muy alto (labio 1,8, meseta 2,8) · doble 1,7 · doble 1,3 · plano · mismo step-up |
| Curva 3 | nueva y enorme: peralte 36° ≈ | igual |
| Recta final | rodillo · doble muy suave 1,2 · rodillo · casi step-up 1,0→1,3 · 2 rodillos · meta (454 m) | igual |

## Estado (publicado)
- Rock Hill (PRO) y Rock Hill AM (amateur) se pueden correr, con el mismo trazado: rectas de 107, 85, 100 y 105 m y meta a 454 m. Las otras 11 pistas tienen el perfil idéntico al de antes, comparado punto por punto.
- IA élite, solo en estas dos pistas:
  - en cada salto simula pedalear, absorber entero o a medias, y tirar de la bici entero o a medias, y elige lo que aterriza más rápido;
  - planifica también las crestas que la van a lanzar;
  - hace pump en las bajadas aunque venga un salto.
- Salto a la curva 2 del lado PRO: el carril challenger cruza en diagonal por el hueco, por debajo de la trayectoria del salto.
- Medido con piloto automático: ganador ≈ 46-48 s.
  - Pasa limpio el cuádruple, el step-up alto de la recta 3 y el salto a la curva.
  - Sigue lento en los rodillos hondos de la recta 3: el rodillo de 0,7 m lanza al piloto a la subida del primer rodillo hondo, y a ~11 m/s ninguna técnica cae limpio con estas medidas estimadas.
- Pendiente: que la IA resuelva los rodillos hondos (sin cambiar la pista) y, si hace falta, revisar contra más video las medidas de esa sección.
