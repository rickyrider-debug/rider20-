# Graph Report - gcorpus  (2026-12-05)

## Corpus Check
- Corpus is ~26,770 words - fits in a single context window. You may not need a graph.

## Summary
- 323 nodes · 683 edges · 15 communities (13 shown, 2 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 58 edges (avg confidence: 0.87)
- Token cost: 159,308 input · 0 output

## Community Hubs (Navigation)
- Núcleo de game.js
- Reglas, fases y documentación
- IA, saltos y caídas
- Pantallas y HUD
- Bucle, partidor y elección de carril
- Armado y pruebas
- Competencia y eventos
- Rock Hill: diseño e IA élite
- Editor de pistas y generador
- Cámaras y poses
- Estilo, temas y cascos
- Texturas del piloto y la bici
- Audio y música
- Cinemática del cuerpo
- Pilotos reales

## God Nodes (most connected - your core abstractions)
1. `setupRace()` - 21 edges
2. `update()` - 21 edges
3. `drawHUD()` - 21 edges
4. `raceUpdate()` - 20 edges
5. `finishRace()` - 17 edges
6. `surf()` - 16 edges
7. `T()` - 15 edges
8. `updateCamera()` - 13 edges
9. `RIDER #20 · Camino al Oro (juego BMX Racing)` - 13 edges
10. `Historial del proyecto (chat con Claude)` - 12 edges

## Surprising Connections (you probably didn't know these)
- `buildRaw()` --semantically_similar_to--> `makeTR()`  [EXTRACTED] [semantically similar]
  tools/editor_pista.html → src/game.js
- `IA élite de Rock Hill (ELITE: pedalear/absorber/tirar en cada labio)` --references--> `aiCtl()`  [INFERRED]
  docs/historial_chat.md → src/game.js
- `Guía del repo RIDER #20 (CLAUDE.md)` --references--> `makeTR()`  [EXTRACTED]
  CLAUDE.md → src/game.js
- `Obstáculos nuevos d2 / tr / sx, Rs por curva y RAMP5 a pasar al juego` --references--> `makeTR()`  [INFERRED]
  docs/historial_chat.md → src/game.js
- `Bug: c.pop dentro de un comentario en aiCtl (rivales nunca dan el tirón)` --references--> `aiCtl()`  [EXTRACTED]
  docs/historial_chat.md → src/game.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Rediseño Rock Hill PRO + CHALLENGER (decisión → editor → juego)** — docs_historial_chat_rockhill_pro_challenger, docs_historial_chat_curve2_jump, docs_historial_chat_recta2_design, docs_historial_chat_new_obstacles, tools_editor_pista_rh24, tools_editor_pista_challengerlane, tools_editor_pista_cj24, tools_editor_pista_r2_pro_ch [INFERRED 0.85]
- **Ciclo de reconstrucción del editor (estado → generador → perfil y 3D)** — tools_editor_pista_refreshall, tools_editor_pista_update, tools_editor_pista_buildpair, tools_editor_pista_build, tools_editor_pista_buildraw, tools_editor_pista_drawprof, tools_editor_pista_build3d [EXTRACTED 1.00]
- **IA de los rivales (presión, memoria, equipos, élite)** — readme_rival_ai_learning, readme_team_tactics, docs_historial_chat_start_calm, docs_historial_chat_ai_track_memory, docs_historial_chat_elite_ai, docs_historial_chat_ai_learns_rider, docs_historial_chat_cpop_bug [INFERRED 0.85]

## Communities (15 total, 2 thin omitted)

### Community 0 - "Núcleo de game.js"
Cohesion: 0.05
Nodes (6): drawMini(), fbm(), FIN(), stepCrash(), stepCrashObj(), tileNoise()

### Community 1 - "Reglas, fases y documentación"
Cohesion: 0.06
Nodes (35): Flujo: editar src → build.py → index.html → pruebas → git push (Netlify), graphify-out (grafo del proyecto), Guía del repo RIDER #20 (CLAUDE.md), Memoria de IA por pista (PROF, clave bmx_ai_ + id), Módulo de cámara CFX (fase 1, tecla K), Pendiente: agentes de Claude Code Game Studios (solo .claude/agents y skills), Metropista (pista real pospuesta, fase 5), Fase 4 Física (pop retenido hasta el labio, empuje al aterrizar, spin-out) (+27 more)

### Community 2 - "IA, saltos y caídas"
Cohesion: 0.10
Nodes (28): aiCtl(), aiLip(), banner(), bermGrip(), bestPlan(), camLand(), crash(), crashSettled() (+20 more)

### Community 3 - "Pantallas y HUD"
Cohesion: 0.17
Nodes (28): bikeFor(), btn(), drawConfig(), drawCue(), drawGate(), drawGatePick(), drawHelmet(), drawHUD() (+20 more)

### Community 4 - "Bucle, partidor y elección de carril"
Cohesion: 0.10
Nodes (26): applyQuality(), cfgBack(), exitReplay(), frame(), gateDecode(), gateDetect(), gateUpdate(), gpAssign() (+18 more)

### Community 6 - "Competencia y eventos"
Cohesion: 0.12
Nodes (25): addEventLog(), addPodium(), elimName(), finishRace(), gauss(), mkRider(), newEvent(), newEventWC() (+17 more)

### Community 7 - "Rock Hill: diseño e IA élite"
Cohesion: 0.11
Nodes (22): Pendiente: IA que aprende cómo corre Rider (recta 3 de Rock Hill), Bug: c.pop dentro de un comentario en aiCtl (rivales nunca dan el tirón), Salto PRO sobre el peralte de la curva 2 (cj, 75 % de la curva), IA élite de Rock Hill (ELITE: pedalear/absorber/tirar en cada labio), Recta 2 Rock Hill (PRO: doble, triple, step-up; CHALLENGER: doble, tabletop, doble), Diseño Rock Hill PRO + CHALLENGER (una sola pista, quitar ROCK HILL AM), Salto a la curva 2 lado PRO (challenger cruza por debajo en diagonal), Cuádruple step-up/step-down a la curva 1 (compartido) (+14 more)

### Community 8 - "Editor de pistas y generador"
Cohesion: 0.13
Nodes (21): Obstáculos nuevos d2 / tr / sx, Rs por curva y RAMP5 a pasar al juego, Operaciones con medidas propias su / db / tb en makeTR, makeTR(), build(), build3D(), buildPair(), buildRaw(), challengerLane() (+13 more)

### Community 9 - "Cámaras y poses"
Cohesion: 0.16
Nodes (22): addPad(), camBlendApply(), camBlendBegin(), camCurveLean(), camFxStep(), chaseCamera(), crashCamera(), crashLegs() (+14 more)

### Community 10 - "Estilo, temas y cascos"
Cohesion: 0.14
Nodes (17): addOutlines(), applyStyle(), applyStyleAll(), applyTheme(), clearObjs(), cloudTheme(), envIntensity(), gatePickOn() (+9 more)

### Community 11 - "Texturas del piloto y la bici"
Cohesion: 0.31
Nodes (10): backTex(), buildRiderMesh(), canvasTex(), flagTex(), kitTex(), mergeStatic(), myPlateTex(), setBanners() (+2 more)

### Community 12 - "Audio y música"
Cohesion: 0.29
Nodes (8): jingle(), loopNoise(), osc(), play(), stepNote(), stopMusic(), tick(), unlock()

### Community 13 - "Cinemática del cuerpo"
Cohesion: 0.50
Nodes (4): bikePt(), ik2(), poseBody(), setLimb()

## Knowledge Gaps
- **21 isolated node(s):** `graphify-out (grafo del proyecto)`, `Formato Copa del Mundo UCI (Ronda 1 → LCQ → eliminatorias → final)`, `Rivales del mismo país corren en equipo (rebufo, tapar, pinza)`, `Elección de carril (mejor clasificado elige primero)`, `Partidor UCI (voz, tonos 632 Hz, pistón)` (+16 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 73 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `makeTR()` connect `Editor de pistas y generador` to `Núcleo de game.js`, `Reglas, fases y documentación`?**
  _High betweenness centrality (0.212) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `setupRace()` (e.g. with `game.js` and `player()`) actually correct?**
  _`setupRace()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `graphify-out (grafo del proyecto)`, `Formato Copa del Mundo UCI (Ronda 1 → LCQ → eliminatorias → final)`, `Rivales del mismo país corren en equipo (rebufo, tapar, pinza)` to the rest of the system?**
  _21 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Núcleo de game.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04983388704318937 - nodes in this community are weakly interconnected._
- **Why does `Guía del repo RIDER #20 (CLAUDE.md)` connect `Reglas, fases y documentación` to `Editor de pistas y generador`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Should `Reglas, fases y documentación` be split into smaller, more focused modules?**
  _Cohesion score 0.06342780026990553 - nodes in this community are weakly interconnected._
- **Why does `aiCtl()` connect `IA, saltos y caídas` to `Núcleo de game.js`, `Bucle, partidor y elección de carril`, `Competencia y eventos`, `Rock Hill: diseño e IA élite`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._