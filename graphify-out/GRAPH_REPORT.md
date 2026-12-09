# Graph Report - rider20-camino-al-oro  (2026-12-09)

## Corpus Check
- 27 files · ~31,578 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 419 nodes · 773 edges · 25 communities (20 shown, 5 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 64 edges (avg confidence: 0.84)
- Token cost: 100,000 input · 2,676 output

## Community Hubs (Navigation)
- Armado y reglas del proyecto
- Pistas y escenario 3D
- Diseño Rock Hill PRO/CHALLENGER
- Configuración project.yaml
- Flujo de carrera y menús
- Física, saltos e IA de rivales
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
- Repetición
- Accesibilidad y UX

## God Nodes (most connected - your core abstractions)
1. `update()` - 22 edges
2. `setupRace()` - 21 edges
3. `drawHUD()` - 21 edges
4. `raceUpdate()` - 20 edges
5. `finishRace()` - 17 edges
6. `surf()` - 16 edges
7. `T()` - 15 edges
8. `updateCamera()` - 13 edges
9. `Historial del proyecto (chat con Claude)` - 10 edges
10. `Plan Rock Hill 2021 (lado PRO + AMATEUR)` - 10 edges

## Surprising Connections (you probably didn't know these)
- `buildRaw()` --semantically_similar_to--> `makeTR()`  [EXTRACTED] [semantically similar]
  tools/editor_pista.html → src/game.js
- `All game in game.js, built with build.py` --semantically_similar_to--> `Project rules override framework rules`  [INFERRED] [semantically similar]
  src/CLAUDE.md → CLAUDE.md
- `IA élite de Rock Hill (ELITE: pedalear/absorber/tirar en cada labio)` --references--> `aiCtl()`  [INFERRED]
  docs/historial_chat.md → src/game.js
- `Obstáculos nuevos d2 / tr / sx, Rs por curva y RAMP5 a pasar al juego` --references--> `makeTR()`  [INFERRED]
  docs/historial_chat.md → src/game.js
- `build()` --conceptually_related_to--> `Historial del proyecto (chat con Claude)`  [INFERRED]
  tools/editor_pista.html → docs/historial_chat.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Ciclo de reconstrucción del editor (estado → generador → perfil y 3D)** — tools_editor_pista_refreshall, tools_editor_pista_update, tools_editor_pista_buildpair, tools_editor_pista_build, tools_editor_pista_buildraw, tools_editor_pista_drawprof, tools_editor_pista_build3d [EXTRACTED 1.00]
- **Single-file build pipeline (src -> build.py -> index.html -> Netlify)** — src_game, src_roster, build, readme_netlify [EXTRACTED 1.00]
- **GDD -> ADR -> TR Registry -> Control Manifest traceability** — design_claude_gdd_sections, docs_claude_adr, docs_claude_tr_registry, docs_claude_control_manifest [INFERRED 0.75]
- **RIDER #20 rules overriding Game Studios framework** — claude_project_rules_override_framework, src_claude_single_file_game_rule, claude_no_new_dependencies, claude_no_script_tag_rule, claude_incremental_improvement, src_claude_data_driven_values [INFERRED 0.85]
- **IA de los rivales (presión, memoria, equipos, élite)** — docs_historial_chat_start_calm, docs_historial_chat_ai_track_memory, docs_historial_chat_elite_ai, docs_historial_chat_ai_learns_rider, docs_historial_chat_cpop_bug [INFERRED 0.85]
- **Rediseño Rock Hill PRO + CHALLENGER (decisión → editor → juego)** — docs_historial_chat_rockhill_pro_challenger, docs_historial_chat_curve2_jump, docs_historial_chat_recta2_design, docs_historial_chat_new_obstacles, tools_editor_pista_rh24, tools_editor_pista_challengerlane, tools_editor_pista_cj24, tools_editor_pista_r2_pro_ch [INFERRED 0.85]

## Communities (25 total, 5 thin omitted)

### Community 0 - "Armado y reglas del proyecto"
Cohesion: 0.06
Nodes (21): Edit-build-test-push flow, Claude Code Game Studios framework, Collaboration Protocol (Question-Options-Decision-Draft-Approval), project.yaml config store, production/session-state/active.md checkpoint, Engine Reference (version-pinned API snapshots), 13 tracks (UCI BMX track guide), Adaptive rival AI (memory, team tactics) (+13 more)

### Community 1 - "Pistas y escenario 3D"
Cohesion: 0.04
Nodes (10): TRACKS, applyStyle(), applyStyleAll(), drawMini(), fbm(), FIN(), gateDecode(), gateDetect() (+2 more)

### Community 2 - "Diseño Rock Hill PRO/CHALLENGER"
Cohesion: 0.07
Nodes (41): Pendiente: IA que aprende cómo corre Rider (recta 3 de Rock Hill), Salto PRO sobre el peralte de la curva 2 (cj, 75 % de la curva), Obstáculos nuevos d2 / tr / sx, Rs por curva y RAMP5 a pasar al juego, Recta 2 Rock Hill (PRO: doble, triple, step-up; CHALLENGER: doble, tabletop, doble), Diseño Rock Hill PRO + CHALLENGER (una sola pista, quitar ROCK HILL AM), Salto a la curva 2 lado PRO (challenger cruza por debajo en diagonal), Cuádruple step-up/step-down a la curva 1 (compartido), Operaciones con medidas propias su / db / tb en makeTR (+33 more)

### Community 3 - "Configuración project.yaml"
Cohesion: 0.05
Nodes (39): default, windows, commands, build, run, smoke, test, engine (+31 more)

### Community 4 - "Flujo de carrera y menús"
Cohesion: 0.09
Nodes (35): addOutlines(), applyTheme(), cfgBack(), clearObjs(), cloudTheme(), envIntensity(), gatePickOn(), gateUpdate() (+27 more)

### Community 5 - "Física, saltos e IA de rivales"
Cohesion: 0.09
Nodes (32): Bug: c.pop dentro de un comentario en aiCtl (rivales nunca dan el tirón), IA élite de Rock Hill (ELITE: pedalear/absorber/tirar en cada labio), aiCtl(), aiLip(), banner(), bermGrip(), bestPlan(), camLand() (+24 more)

### Community 6 - "HUD y pantallas"
Cohesion: 0.17
Nodes (28): bikeFor(), btn(), drawConfig(), drawCue(), drawGate(), drawGatePick(), drawHelmet(), drawHUD() (+20 more)

### Community 7 - "Historia y decisiones del proyecto"
Cohesion: 0.08
Nodes (23): graphify-out project graph, Ricardo Yela (Rider #20, Ecuador), RIDER #20 Camino al Oro, Memoria de IA por pista (PROF, clave bmx_ai_ + id), Módulo de cámara CFX (fase 1, tecla K), Pendiente: agentes de Claude Code Game Studios (solo .claude/agents y skills), Metropista (pista real pospuesta, fase 5), Fase 4 Física (pop retenido hasta el labio, empuje al aterrizar, spin-out) (+15 more)

### Community 8 - "Competencia y registros"
Cohesion: 0.15
Nodes (19): addEventLog(), addPodium(), elimName(), finishRace(), gauss(), mkRider(), newEvent(), newEventWC() (+11 more)

### Community 9 - "Cámaras y efectos"
Cohesion: 0.19
Nodes (18): addPad(), camBlendApply(), camBlendBegin(), camCurveLean(), camFxStep(), chaseCamera(), crashCamera(), emitPuff() (+10 more)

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
Cohesion: 0.29
Nodes (8): bikePt(), crashLegs(), ik2(), poseBody(), poseCrash(), poseRider(), riderMotion(), setLimb()

### Community 15 - "Audio y música"
Cohesion: 0.29
Nodes (8): jingle(), loopNoise(), osc(), play(), stepNote(), stopMusic(), tick(), unlock()

### Community 16 - "Registro de entidades"
Cohesion: 0.29
Nodes (6): constants, entities, formulas, items, last_updated, version

### Community 17 - "Registro de requisitos técnicos"
Cohesion: 0.50
Nodes (3): last_updated, requirements, version

### Community 18 - "Página base shell.html"
Cohesion: 0.50
Nodes (4): Marcadores /*THREE*/ y /*GAME*/, Canvas #gl (Three.js) y #hud, shell.html (página base del juego), #touch: botones táctiles (PEDAL, ABAJO, SALTO, AYU, LEVANTARTE)

### Community 19 - "Repetición"
Cohesion: 1.00
Nodes (3): exitReplay(), recApply(), replayUpdate()

## Knowledge Gaps
- **39 isolated node(s):** `Marcadores /*THREE*/ y /*GAME*/`, `Canvas #gl (Three.js) y #hud`, `#touch: botones táctiles (PEDAL, ABAJO, SALTO, AYU, LEVANTARTE)`, `Foto aérea en el piso para calcar el trazado (placeAer)`, `Cámaras del editor (camAll, camSel, placeCam, vista piloto, recorrer)` (+34 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 148 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `All game in game.js, built with build.py` connect `Armado y reglas del proyecto` to `Pistas y escenario 3D`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `setupRace()` (e.g. with `game.js` and `player()`) actually correct?**
  _`setupRace()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Marcadores /*THREE*/ y /*GAME*/`, `Canvas #gl (Three.js) y #hud`, `#touch: botones táctiles (PEDAL, ABAJO, SALTO, AYU, LEVANTARTE)` to the rest of the system?**
  _39 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Armado y reglas del proyecto` be split into smaller, more focused modules?**
  _Cohesion score 0.055904961565338925 - nodes in this community are weakly interconnected._
- **Why does `makeTR()` connect `Diseño Rock Hill PRO/CHALLENGER` to `Pistas y escenario 3D`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `Pistas y escenario 3D` be split into smaller, more focused modules?**
  _Cohesion score 0.044081632653061226 - nodes in this community are weakly interconnected._
- **Why does `aiCtl()` connect `Física, saltos e IA de rivales` to `Competencia y registros`, `Pistas y escenario 3D`, `Flujo de carrera y menús`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._