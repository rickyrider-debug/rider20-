# Informe de etapa del proyecto: RIDER #20 · Camino al Oro

**Fecha:** 2026-12-09 · **Commit:** `b79c56e` · **Rama:** `mejoras-realismo-repeticion`
**Etapa:** Producción
**Confianza de la etapa:** CONCERNS. La regla del framework ("10 o más archivos de código = Producción") daría
Pre-Producción, porque el juego vive en 2 archivos (`src/game.js`, 2.654 líneas / 295 KB, y `src/roster.js`). La
regla no sirve para un juego de un solo archivo: el juego está completo, publicado en Netlify y probado.

> Hecho siguiendo `/project-stage-detect` a mano: la habilidad pedía un permiso de shell (`yaml-helper.sh`) que no
> estaba aprobado, así que no corrió `artifact-check.sh`. Lo que dice este informe sale de leer las carpetas.

## Configuración
- `project.yaml`: `modes.rigor: minimal`, `modes.automation: collaborative`. Sin `project.stage`.
- Con `minimal`, el diseño completo es `design/game-brief.md`; ADR, GDD de 8 secciones, sprints y épicas **no son
  huecos**.

## Completitud
- **Diseño:** [brief del juego](../design/game-brief.md) y 7 briefs de sistemas, documentados desde el código el
  2026-12-09: [física](../design/fisica-brief.md), [IA de rivales](../design/ia-rivales-brief.md),
  [pistas y makeTR](../design/pistas-maketr-brief.md), [partidor](../design/partidor-brief.md),
  [competencia](../design/competencia-brief.md), [cámaras](../design/camaras-brief.md), [HUD](../design/hud-brief.md).
- **Código:** 2 archivos de juego + `src/shell.html`; `build.py` arma `index.html`.
- **Arquitectura:** sin ADR (no obligatorios en `minimal`); `docs/architecture/tr-registry.yaml` vacío.
- **Producción:** sin sprints (no se usan en `minimal`); las fases y pendientes viven en `docs/historial_chat.md`.
- **Pruebas:** 11 pruebas Playwright de integración en `tests/` (`run_all.py`). Ninguna prueba unitaria.
- **Árbol de trabajo:** `tests/test_pies_en_pedales.py`, `test_repeticion.py` y `test_todas_las_pistas.py` aparecen
  modificados solo por finales de línea (CRLF). No tocar (decisión de Rider).

## Pendientes (los de `docs/historial_chat.md` más lo agregado el 2026-12-09)
1. Seguridad del repo (LICENSE, proteger `main`, secretos, 2FA).
2. IA que aprende cómo corre Rider (técnica por salto, línea por curva, mejor pasada por tramo; sobre todo la recta 3
   de Rock Hill) **y** arreglar el `c.pop` que quedó dentro de un comentario en `src/game.js:404`.
3. Que la IA élite dependa de una marca propia de la pista (por ejemplo `elite:true`) y no de `CUR.alt`
   (`src/game.js:347`). Necesario antes de quitar ROCK HILL AM.
4. Rock Hill: hay **dos diseños que no coinciden** (`tools/editor_pista.html` y la carpeta
   `Desktop\sepa la bola\memoria-rock-hill`). Ninguno es definitivo; hay que decidir cuál antes de pasarlo al juego.
5. Arreglar `AU.jingle(true)` en `tutNext` (`jingle` espera `'win'`, `'over'` o `'victory'`); probarlo primero en el
   navegador.
6. Aplicar en el código las decisiones de diseño 1 a 4 del 2026-12-09 (ver `design/game-brief.md`), en un paso
   aparte y solo cuando Rider lo diga.
7. Fase 7 (audio) y fase 9 (optimización). Fase 5 (otras pistas reales) pospuesta.

## Siguientes pasos recomendados
- Decidir el diseño de Rock Hill antes de tocar `makeTR`.
- Antes de cambiar la IA, agregar una prueba que falle sin el arreglo del `c.pop` (los rivales tiran en algún labio
  de Rock Hill).
- Cuando la etapa importe para el framework, fijarla a mano en `project.yaml` (`project.stage: production`).
