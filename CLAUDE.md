# RIDER #20 · Camino al Oro — guía para trabajar en este repo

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
   `python tests/test_carga.py` (sin errores), `test_carreras.py`, `test_todas_las_pistas.py`, `test_copa_del_mundo.py`, `test_tutorial.py`.
5. `git add -A && git commit -m "..." && git push`: Netlify publica solo en https://rider20-camino-al-oro.netlify.app

## Reglas
- No reconstruir el juego desde cero; mejorar por partes sin romper lo que funciona.
- Mantener los textos del juego en español.
- Sin dependencias nuevas: todo va dentro de `index.html` (sin CDNs).
- El código no puede contener la secuencia `</script` (rompe el armado).
