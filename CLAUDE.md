# RIDER #20 · Camino al Oro

> Este repo usa el framework **Claude Code Game Studios** (`.claude/`, `project.yaml`), instalado sobre un juego
> que ya existe. **Las reglas del proyecto (esta primera parte) mandan sobre las del framework** cuando choquen:
> no migrar a Vite/TypeScript ni a npm, no partir `game.js` en módulos ni mover valores a archivos de datos salvo
> que Rider lo pida, y nada de dependencias nuevas.

Juego de BMX Racing para el navegador (Three.js r149), en español. Dueño: Ricardo Yela (Rider, #20, Ecuador).

## Archivos
- `src/game.js`: todo el juego (pistas, física, IA, cámaras, HUD, competencia). Es grande: busca con grep antes de leer entero.
- `src/roster.js`: pilotos reales por categoría.
- `src/shell.html`: página base (los marcadores `/*THREE*/` y `/*GAME*/` se reemplazan al armar).
- `vendor/three.min.js`: Three.js. No editar.
- `index.html`: el juego armado. **No editar a mano**: se genera.
- `tools/editor_pista.html`: editor de pistas (perfil, 3D, PRO/CHALLENGER, exportar). Usa el mismo generador que `makeTR()`.
- `docs/historial_chat.md`: todo lo decidido en el chat con Claude (fases, Rock Hill, editor, pendientes). Léelo antes de empezar algo grande.
- `graphify-out/`: grafo del proyecto (graphify). Para preguntas sobre el código o las decisiones, primero `graphify query "<pregunta>"` o lee `graphify-out/GRAPH_REPORT.md`. Después de cambios grandes: `graphify . --update`.

## Flujo
1. Editar `src/`.
2. `python build.py` (en Windows) o `python3 build.py`: genera `index.html`.
3. Probar: abrir `index.html` en el navegador (doble clic).
4. Pruebas opcionales (necesitan `pip install playwright` y `playwright install chromium`):
   todas juntas con `python tests/run_all.py`, o una sola: `python tests/test_carga.py` (sin errores), `test_carreras.py`, `test_todas_las_pistas.py`, `test_copa_del_mundo.py`, `test_tutorial.py`.
5. `git add -A && git commit -m "..." && git push`: Netlify publica solo en https://rider20-camino-al-oro.netlify.app

## Reglas
- No reconstruir el juego desde cero; mejorar por partes sin romper lo que funciona.
- Mantener los textos del juego en español.
- Sin dependencias nuevas: todo va dentro de `index.html` (sin CDNs).
- El código no puede contener la secuencia `</script` (rompe el armado).

---

# Claude Code Game Studios -- Game Studio Agent Architecture

Indie game development managed through 49 coordinated Claude Code subagents.
Each agent owns a specific domain, enforcing separation of concerns and quality.

## Technology Stack

- **Engine**: Web — three.js r149 (`vendor/three.min.js`), sin Vite ni npm
- **Language**: JavaScript (todo el juego en `src/game.js`; pilotos en `src/roster.js`)
- **Version Control**: Git, rama `main` (Netlify publica `main`)
- **Build System**: `python build.py` arma `index.html` (un solo archivo, sin CDNs)
- **Asset Pipeline**: sin archivos de assets: texturas, modelos y sonidos se generan en código (canvas, geometrías, Web Audio)

> **Note**: Engine-specialist agents exist for Godot, Unity, and Unreal with
> dedicated sub-specialists. Use the set matching your engine.

## Project Structure

@.claude/docs/directory-structure.md

## Engine Version Reference

<!-- ENGINE-REFERENCE-IMPORT: the line under this comment is engine-specific,
     and there is none until an engine is set. /setup-engine, the grow's record
     step and /project-settings (engine.name) write
     @docs/engine-reference/<engine>/VERSION.md here for the chosen engine. Skills
     that need the pinned version read that file on demand either way. -->


## Technical Preferences

`project.yaml` at the repo root is the primary config store — engine, specialists,
naming, platform, performance, modes. Skills resolve it via `resolve_config`
(see `.claude/docs/config-resolution.md`).

`.claude/docs/technical-preferences.md` is the **legacy fallback**, read on demand
when a key is absent from `project.yaml`. It is not imported here: before
`/setup-engine` runs it is almost entirely `[TO BE CONFIGURED]` placeholders, and
after it runs `project.yaml` holds the real values.

## Coordination Rules

@.claude/docs/coordination-rules.md

## Collaboration Protocol

**User-driven collaboration, not autonomous execution.**
Every task follows: **Question -> Options -> Decision -> Draft -> Approval**

- Agents MUST ask "May I write this to [filepath]?" before using Write/Edit tools
  (exempt: `active.md` appends, agent memory, a subagent's new file at the path
  its orchestrating skill named; see `.claude/rules/agent-memory.md`)
- Agents MUST show drafts or summaries before requesting approval
- Multi-file changes require explicit approval for the full changeset
- No commits without user instruction
- A skipped or dismissed question is not an answer: act on nothing, re-ask in
  plain text and wait
- Started outside this file's folder? Warn first: hooks, deny rules and the
  ask-first mode load only when Claude Code starts here

See `docs/COLLABORATIVE-DESIGN-PRINCIPLE.md` for full protocol and examples.

> **Este juego YA EXISTE.** No usar `/prototype` ni "make me a game" (harían un juego nuevo). Para que el
> framework entienda el juego: `/start` → "existing work", o `/project-stage-detect`, `/adopt` y `/reverse-document`.

## Coding Standards

@.claude/docs/coding-standards.md

## Context Management

Read `.claude/docs/context-management.md` on demand — it is a reference, not
session context. Two of its conventions are load-bearing and cited by name
elsewhere in the repo, so they are restated here rather than lost:

- **`production/session-state/active.md` is the session checkpoint.** The file is
  the memory, not the conversation. Read it first after any compaction, crash, or
  `/clear`.
- **Helpers in `.claude/scripts/` emit observations, never verdicts.** A script
  that scores or judges will eventually contradict a mode or override it cannot
  see. (Cited by `artifact-check.sh` and `adr-dep-graph.sh`.)
