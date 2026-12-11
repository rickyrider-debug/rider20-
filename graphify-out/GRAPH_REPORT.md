# Graph Report - rider20-camino-al-oro  (2026-12-11)

## Corpus Check
- 36 files · ~39,122 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .toml 1)

## Summary
- 527 nodes · 952 edges · 33 communities (28 shown, 5 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 108 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d49f643`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Armado y reglas del proyecto
- Pistas y escenario 3D
- Diseño Rock Hill PRO + CHALLENGER (una sola pista, quitar ROCK HILL AM)
- Configuración project.yaml
- Flujo de carrera y menús
- raceUpdate
- HUD y pantallas
- Historia y decisiones del proyecto
- Competencia y registros
- Cámaras y efectos
- Normas de diseño del framework
- Texturas de pilotos y carteles
- Registro de arquitectura
- Entrada, control y calidad
- Pose y movimiento del piloto
- Audio y música
- Registro de entidades
- Registro de requisitos técnicos
- Página base shell.html
- game-brief.md
- Accesibilidad y UX
- Game Brief: RIDER #20 · Camino al Oro
- land
- refreshAll
- Brief de sistema: Física de bici y piloto
- Brief de sistema: Pistas y `makeTR`
- Plan Rock Hill 2021 (lado PRO + AMATEUR)
- challengerLane
- makeTR

## God Nodes (most connected - your core abstractions)
1. `raceUpdate()` - 23 edges
2. `update()` - 22 edges
3. `setupRace()` - 21 edges
4. `drawHUD()` - 21 edges
5. `surf()` - 17 edges
6. `finishRace()` - 17 edges
7. `aiCtl()` - 15 edges
8. `T()` - 15 edges
9. `Game Brief: RIDER #20 · Camino al Oro` - 15 edges
10. `updateCamera()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `buildRaw()` --semantically_similar_to--> `makeTR()`  [EXTRACTED] [semantically similar]
  tools/editor_pista.html → src/game.js
- `Qué hace` --references--> `makeTR()`  [INFERRED]
  design/pistas-maketr-brief.md → src/game.js
- `Siguientes pasos recomendados` --references--> `makeTR()`  [INFERRED]
  production/project-stage-report.md → src/game.js
- `Aterrizajes (`land`, `src/game.js:270-294`)` --references--> `land()`  [INFERRED]
  design/fisica-brief.md → src/game.js
- `Depende de` --references--> `bestPlan()`  [INFERRED]
  design/hud-brief.md → src/game.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Ciclo de reconstrucción del editor (estado → generador → perfil y 3D)** — tools_editor_pista_refreshall, tools_editor_pista_update, tools_editor_pista_buildpair, tools_editor_pista_build, tools_editor_pista_buildraw, tools_editor_pista_drawprof, tools_editor_pista_build3d [EXTRACTED 1.00]
- **Single-file build pipeline (src -> build.py -> index.html -> Netlify)** — src_game, src_roster, build, readme_netlify [EXTRACTED 1.00]
- **GDD -> ADR -> TR Registry -> Control Manifest traceability** — design_claude_gdd_sections, docs_claude_adr, docs_claude_tr_registry, docs_claude_control_manifest [INFERRED 0.75]
- **RIDER #20 rules overriding Game Studios framework** — claude_project_rules_override_framework, src_claude_single_file_game_rule, claude_no_new_dependencies, claude_no_script_tag_rule, claude_incremental_improvement, src_claude_data_driven_values [INFERRED 0.85]
- **IA de los rivales (presión, memoria, equipos, élite)** — docs_historial_chat_start_calm, docs_historial_chat_ai_track_memory, docs_historial_chat_elite_ai, docs_historial_chat_ai_learns_rider, docs_historial_chat_cpop_bug [INFERRED 0.85]
- **Rediseño Rock Hill PRO + CHALLENGER (decisión → editor → juego)** — docs_historial_chat_rockhill_pro_challenger, docs_historial_chat_curve2_jump, docs_historial_chat_recta2_design, docs_historial_chat_new_obstacles, tools_editor_pista_rh24, tools_editor_pista_challengerlane, tools_editor_pista_cj24, tools_editor_pista_r2_pro_ch [INFERRED 0.85]

## Communities (33 total, 5 thin omitted)

### Community 0 - "Armado y reglas del proyecto"
Cohesion: 0.05
Nodes (22): Edit-build-test-push flow, Claude Code Game Studios framework, Collaboration Protocol (Question-Options-Decision-Draft-Approval), project.yaml config store, production/session-state/active.md checkpoint, Engine Reference (version-pinned API snapshots), 13 tracks (UCI BMX track guide), Adaptive rival AI (memory, team tactics) (+14 more)

### Community 1 - "Pistas y escenario 3D"
Cohesion: 0.05
Nodes (10): TRACKS, applyStyle(), applyStyleAll(), drawMini(), fbm(), FIN(), lowpolyOf(), stepCrash() (+2 more)

### Community 2 - "Diseño Rock Hill PRO + CHALLENGER (una sola pista, quitar ROCK HILL AM)"
Cohesion: 0.21
Nodes (11): Salto PRO sobre el peralte de la curva 2 (cj, 75 % de la curva), Recta 2 Rock Hill (PRO: doble, triple, step-up; CHALLENGER: doble, tabletop, doble), Diseño Rock Hill PRO + CHALLENGER (una sola pista, quitar ROCK HILL AM), Salto a la curva 2 lado PRO (challenger cruza por debajo en diagonal), cfgFrom(), CJ24 (salto PRO sobre el peralte de la curva 2), Estado S del editor (localStorage rider20_editor, deshacer/rehacer), R2_PRO / R2_CH (recta 2 de Rock Hill) (+3 more)

### Community 3 - "Configuración project.yaml"
Cohesion: 0.05
Nodes (39): default, windows, commands, build, run, smoke, test, engine (+31 more)

### Community 4 - "Flujo de carrera y menús"
Cohesion: 0.08
Nodes (40): Secuencia (`gateUpdate`, estado `gate`), addOutlines(), applyTheme(), cfgBack(), clearObjs(), cloudTheme(), envIntensity(), exitReplay() (+32 more)

### Community 5 - "raceUpdate"
Cohesion: 0.08
Nodes (37): Reglas (en el piso), Aprendizaje de técnica (diseño aprobado por Rider el 2026-12-09), Brief de sistema: IA de los rivales, Criterios de aceptación, Cómo lo usan los rivales, Decisiones de diseño (2026-12-09), todavía no aplicadas, Depende de, Error arreglado (+29 more)

### Community 6 - "HUD y pantallas"
Cohesion: 0.16
Nodes (30): En carrera y en el partidor, Depende de, bikeFor(), btn(), drawConfig(), drawCue(), drawGate(), drawGatePick() (+22 more)

### Community 7 - "Historia y decisiones del proyecto"
Cohesion: 0.08
Nodes (22): graphify-out project graph, Ricardo Yela (Rider #20, Ecuador), RIDER #20 Camino al Oro, Módulo de cámara CFX (fase 1, tecla K), Pendiente: agentes de Claude Code Game Studios (solo .claude/agents y skills), Metropista (pista real pospuesta, fase 5), Fase 4 Física (pop retenido hasta el labio, empuje al aterrizar, spin-out), Historial del proyecto (chat con Claude) (+14 more)

### Community 8 - "Competencia y registros"
Cohesion: 0.09
Nodes (30): Brief de sistema: Competencia, rondas y registros, Copa del Mundo, formato oficial (`newEventWC`), Decisiones de diseño (2026-12-09), todavía no aplicadas, Depende de, Dificultad (`DIFFS`), INTENT UNKNOWN, Modos, Olimpiadas y Red Bull (`newEvent`) (+22 more)

### Community 9 - "Cámaras y efectos"
Cohesion: 0.28
Nodes (13): addPad(), camBlendApply(), camBlendBegin(), camCurveLean(), camFxStep(), chaseCamera(), crashCamera(), nz() (+5 more)

### Community 10 - "Normas de diseño del framework"
Cohesion: 0.25
Nodes (8): Design order Foundation-Core-Feature-Presentation-Polish, Detailed Rules / Detailed Design alias, 8 GDD sections, Quick Specs, design/gdd/systems-index.md, Architecture Decision Records, Control Manifest, TR Registry (tr-registry.yaml)

### Community 11 - "Texturas de pilotos y carteles"
Cohesion: 0.36
Nodes (9): backTex(), buildRiderMesh(), canvasTex(), flagTex(), kitTex(), mergeStatic(), myPlateTex(), tagTex() (+1 more)

### Community 12 - "Registro de arquitectura"
Cohesion: 0.25
Nodes (7): api_decisions, forbidden_patterns, interfaces, last_updated, performance_budgets, state_ownership, version

### Community 13 - "Entrada, control y calidad"
Cohesion: 0.32
Nodes (8): applyQuality(), frame(), gpNav(), gpSet(), pollGamepad(), resize(), setInputMode(), touchVis()

### Community 14 - "Pose y movimiento del piloto"
Cohesion: 0.25
Nodes (9): Depende de, bikePt(), crashLegs(), ik2(), poseBody(), poseCrash(), poseRider(), riderMotion() (+1 more)

### Community 15 - "Audio y música"
Cohesion: 0.17
Nodes (13): Completitud, Configuración, Informe de etapa del proyecto: RIDER #20 · Camino al Oro, Pendientes (los de `docs/historial_chat.md` más lo agregado el 2026-12-09), Siguientes pasos recomendados, jingle(), loopNoise(), osc() (+5 more)

### Community 16 - "Registro de entidades"
Cohesion: 0.29
Nodes (6): constants, entities, formulas, items, last_updated, version

### Community 17 - "Registro de requisitos técnicos"
Cohesion: 0.50
Nodes (3): last_updated, requirements, version

### Community 18 - "Página base shell.html"
Cohesion: 0.50
Nodes (4): Marcadores /*THREE*/ y /*GAME*/, Canvas #gl (Three.js) y #hud, shell.html (página base del juego), #touch: botones táctiles (PEDAL, ABAJO, SALTO, AYU, LEVANTARTE)

### Community 19 - "game-brief.md"
Cohesion: 0.12
Nodes (19): Brief de sistema: Cámaras y efectos de cámara, Campo de visión, Cámaras, INTENT UNKNOWN, Movimiento (módulo CFX, fase 1), Valores a ajustar, Brief de sistema: HUD y avisos en carrera, Depende de (+11 more)

### Community 25 - "Game Brief: RIDER #20 · Camino al Oro"
Cohesion: 0.10
Nodes (21): Avoid, Build order, Challenge, Core loop, Decisiones de diseño (2026-12-09) — el código todavía NO las cumple, First minute, Game Brief: RIDER #20 · Camino al Oro, Goal & fail state (+13 more)

### Community 26 - "land"
Cohesion: 0.20
Nodes (12): camLand(), crash(), crowdBump(), emitDust(), emitPuff(), land(), motionLand(), render() (+4 more)

### Community 27 - "refreshAll"
Cohesion: 0.27
Nodes (11): build3D(), buildPair(), colorize(), drawProf(), exportText(), Importar (lee /*EDITOR*/ o un prog:[...] del juego), progOf(), refreshAll() (+3 more)

### Community 28 - "Brief de sistema: Física de bici y piloto"
Cohesion: 0.20
Nodes (10): Aterrizajes (`land`, `src/game.js:270-294`), Brief de sistema: Física de bici y piloto, Caídas, Decisión de diseño (2026-12-09), todavía no aplicada, Depende de, INTENT UNKNOWN, Qué hace, Valores a ajustar (+2 more)

### Community 29 - "Brief de sistema: Pistas y `makeTR`"
Cohesion: 0.20
Nodes (10): Brief de sistema: Pistas y `makeTR`, Depende de, INTENT UNKNOWN, Pistas (13, `TRACK_ORDER`), Programa de obstáculos (`prog`, una lista por recta), Qué hace, Riesgos, Rock Hill hoy en `game.js` (solo lo que está en el código) (+2 more)

### Community 30 - "Plan Rock Hill 2021 (lado PRO + AMATEUR)"
Cohesion: 0.20
Nodes (10): Pendiente: IA que aprende cómo corre Rider (recta 3 de Rock Hill), Memoria de IA por pista (PROF, clave bmx_ai_ + id), Cuádruple step-up/step-down a la curva 1 (compartido), Rodillos hondos de la recta 3 (la IA sigue lenta), Plan Rock Hill 2021 (lado PRO + AMATEUR), Comparación de perfiles antes/después de las 11 pistas, Pista rockhill (lado PRO, Mundial 2024), Pista rockhillam (lado AMATEUR corrible) (+2 more)

### Community 31 - "challengerLane"
Cohesion: 0.29
Nodes (6): build(), buildRaw(), challengerLane(), laneCheck(), PRESET (D1, D2, D3, BIG, T1, T2, TBL15, BOX, SU, GAP), RAMPS (RAMP8, RAMP10, RAMP35, RAMP5)

### Community 32 - "makeTR"
Cohesion: 0.50
Nodes (5): Features, Obstáculos nuevos d2 / tr / sx, Rs por curva y RAMP5 a pasar al juego, Operaciones con medidas propias su / db / tb en makeTR, makeTR(), TYPES (tipos de obstáculo f, to, R, db, d2, tr, tb, su, sx, bj, P)

## Knowledge Gaps
- **39 isolated node(s):** `Collaboration Protocol (Question-Options-Decision-Draft-Approval)`, `production/session-state/active.md checkpoint`, `Cameras (helmet, third person, side)`, `Controls (keyboard, gamepad, touch)`, `Netlify deploy` (+34 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 200 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `makeTR()` connect `makeTR` to `Pistas y escenario 3D`, `Audio y música`, `refreshAll`, `Brief de sistema: Pistas y `makeTR``, `challengerLane`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `raceUpdate()` (e.g. with `Qué hace` and `Potencia en carrera (`raceUpdate`, `src/game.js:1883-1894`)`) actually correct?**
  _`raceUpdate()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Collaboration Protocol (Question-Options-Decision-Draft-Approval)`, `production/session-state/active.md checkpoint`, `Cameras (helmet, third person, side)` to the rest of the system?**
  _39 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Armado y reglas del proyecto` be split into smaller, more focused modules?**
  _Cohesion score 0.05141242937853107 - nodes in this community are weakly interconnected._
- **Why does `All game in game.js, built with build.py` connect `Armado y reglas del proyecto` to `Pistas y escenario 3D`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `setupRace()` (e.g. with `game.js` and `player()`) actually correct?**
  _`setupRace()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Pistas y escenario 3D` be split into smaller, more focused modules?**
  _Cohesion score 0.045068027210884355 - nodes in this community are weakly interconnected._