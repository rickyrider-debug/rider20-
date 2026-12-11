# Historial del proyecto RIDER #20 · Camino al Oro (chat con Claude)

Resumen de todo lo decidido y hecho en el chat de desarrollo, para que Claude (en el chat o en la terminal) no tenga que releer la conversación. Fuente para el grafo de graphify (`graphify-out/`). Fecha: diciembre de 2026.

## 1. El proyecto
- Juego de BMX Racing realista para el navegador, un solo HTML con Three.js r149, todo en español.
- Jugador: Ricardo Yela "Rider", placa #20, Ecuador, con su bici real Meybo morada/rosada.
- Código: `src/game.js` (todo el juego), `src/roster.js` (pilotos reales por categoría), `src/shell.html`, `vendor/three.min.js`; `build.py` arma `index.html`.
- Reglas: no reconstruir desde cero, mejorar por partes; no quitar pistas, modos, controles, HUD, IA ni rankings; sin dependencias nuevas; textos en español; el código no puede contener `</script`.
- Trabajo por fases con reporte: FASE ACTUAL / DIAGNÓSTICO / CAMBIOS PROPUESTOS / IMPLEMENTACIÓN / SISTEMAS PRESERVADOS / PRUEBAS / RESULTADO / SIGUIENTE PASO, esperando el visto bueno de Rider entre fases.

## 2. Fases
| Fase | Tema | Estado |
|---|---|---|
| 0 | Auditoría | hecha |
| 1 | Cámara (módulo CFX: ruido suave, resorte al aterrizar, vibración del terreno, inclinación en curvas; tecla K) | hecha |
| 2 | Terreno y texturas (texturas fbm, malla de 16 columnas con desgaste de la línea, entorno PMREM) | hecha |
| 3 | Bici y piloto (riderMotion: compresión, pump, extensión; pedales nivelados) | hecha |
| 4 | Física (eficiencia del pedaleo en pendiente, pop retenido hasta el labio, empuje al aterrizar, cadencia, spin-out) | hecha |
| 5 | Pistas reales | pospuesta, salvo Rock Hill |
| 6 | Ambiente (público 3D con shader, banderas, nubes, polvo) | hecha |
| 7 | Audio | pendiente |
| 8 | IA | en parte (presión desde la salida, aprendizaje básico, equipos) |
| 9 | Optimización | pendiente |

## 3. Funciones agregadas fuera de las fases
- Tutorial en cámara lenta con reintentos.
- Elección de carril después de clasificar (el mejor clasificado elige primero).
- Menú CONFIGURACIÓN aparte y navegación con mouse/táctil/teclado.
- Control de PlayStation y Xbox (RT pedalear, A pop, B levantarse/volver, START pausa).
- Controles táctiles solo en celular; aviso "GIRA TU CELULAR" en vertical.
- Pausa automática al salir de la pestaña.
- Uniformes con los colores de cada país, cascos con gráfica y marca, bicis de marcas reales, pies pegados a los pedales.
- Repetición al final de cada carrera, eligiendo a qué piloto seguir.
- Capturas del juego en la carpeta `capturas/`.

## 4. IA de los rivales
- Presión desde la salida en todas las dificultades, sin cerrarse en la puerta (START_CALM 42 m); grupo pegado hasta la primera curva.
- Memoria por pista (PROF, clave `bmx_ai_` + id de pista): tu línea, tu velocidad cada 5 m, los tramos donde pierdes velocidad y tu reacción en la partida. Se borra en "MEMORIA DE LOS RIVALES".
- Equipos: 2 o más pilotos del mismo país corren juntos (rebufo, escolta o pinza).
- Rock Hill: "IA élite" (ELITE) que simula pedalear, absorber o tirar de la bici en cada labio, hace pump en las bajadas y planifica las crestas.
- **Pedido de Rider, pendiente:** que los rivales aprendan cómo corre él: técnica en cada salto, línea en cada curva y mejor pasada por tramos, sobre todo en la recta 3 de Rock Hill.
- **Error encontrado, sin arreglar:** en `aiCtl`, la asignación `c.pop=...` quedó dentro de un comentario (después de "aunque venga un salto"), así que los rivales nunca dan el tirón en los labios en Rock Hill. Arreglarlo junto con el aprendizaje.

## 5. Rock Hill (Mundial UCI 2024, pista rehecha en 2021)
- Datos reales: partidor élite de 8 m y partidor amateur de 5 m; cuatro rectas; la recta 2 tiene una "Elite line" para las categorías masculinas Championship; pista élite masculina de unos 1.400 pies y femenina de unos 1.270 pies.
- Primera versión, hecha por la terminal desde el video del recorrido de 2021: lado PRO y "ROCK HILL AM" como pista aparte (ver `docs/pista_rockhill_2021.md`).
- **Decisiones de Rider (diseño nuevo, todavía solo en el editor):**
  - Una sola pista Rock Hill con línea PRO y línea CHALLENGER; quitar "ROCK HILL AM" del menú.
  - Challenger siempre a la derecha del piloto, desde su partidor de 5 m (a la derecha del de 8 m); toma la curva 1 por fuera; PRO por la izquierda; sin cruces.
  - Curva 1 más grande (radio 16) y curva 2 de radio 14; la curva 3 queda en 10.
  - Carriles separados en las rectas 1, 2 y 3; la recta final es la de siempre, compartida.
  - Curva 2: salto PRO sobre el peralte al 75 % de la curva (labio 1,8 m, cara de 2,4 a 3,0 m, bajada del aterrizaje 4 m; vuelo de unos 11 m). El challenger va por dentro, al lado del salto, sin saltar.
  - Recta 2 (85 m, metros desde la salida de la curva 1):
    - PRO: plano hasta 20, doble grande 20–34 (labio 1,8, aterrizaje 1,6), plano, triple 41–57 (3 saltos encadenados de 1,7 m, no rodillos), plano, step-up sin hueco 64–79 (1,3 → 2,0 m), plano hasta la curva.
    - CHALLENGER: plano hasta 21, doble medio 21–33 (1,2 / 1,1), plano, tabletop 41–53 (1,0 m), plano, doble medio 61–75, plano hasta la curva.
  - Siguiente paso: rehacer la recta 1 y los partidores con el challenger a la derecha.
- Para pasarlo al juego: agregar los obstáculos nuevos (`d2` doble con alto de aterrizaje propio, `tr` triple, `sx` step-up sin hueco), el salto de curva (`cj`), un radio por curva (`Rs`), el partidor de 5 m (`RAMP5`) y una opción para correr por la línea CHALLENGER.
- Riesgo: el suavizado del terreno puede redondear el triple (saltos de 5,33 m); revisarlo en el juego.

## 6. Editor de pistas (`tools/editor_pista.html`)
- Arma las pistas con el mismo generador que `makeTR()` del juego (comprobado: mismas alturas, labios, curvas y peraltes).
- Perfil de lado por recta, vista 3D (girar, acercar, desde arriba, recorrer como piloto), imagen de referencia de lado y foto aérea en el piso para calcar.
- Líneas PRO y CHALLENGER, casilla "igual en PRO y CHALLENGER", dos partidores, radio por curva, salto de la curva 2.
- Avisos de reglas UCI y de los ajustes automáticos del juego (alarga rectas si no caben los obstáculos; deja 36 m de frenado después de la meta).
- Botón "Exportar para el juego" con el texto listo para la terminal; "Importar" lo vuelve a abrir.
- Rider diseña ahí y quiere ver la pista antes de que se pase al juego.

## 7. Publicación y sincronización
- GitHub: `rickyrider-debug/rider20-` (rama `main`). Netlify publica `main` solo en https://rider20-camino-al-oro.netlify.app
- Carpeta local de Rider: `Documents\RIDER20\rider20-camino-al-oro`. La terminal (Claude Code) trabaja ahí.
- Acceso directo en el escritorio a la página de Netlify, con el ícono `rider20.ico`.
- Claude mantiene sincronizados la carpeta local, GitHub y Netlify cuando hace falta: trae lo de la terminal antes de editar, después arma, prueba, sube y actualiza la carpeta, y pregunta antes de tocar trabajo a medias.
- Pruebas: `tests/test_*.py` con Playwright (carga, carreras, todas las pistas, Copa del Mundo, tutorial, control y táctil, pausa, pies en pedales, repetición).

## 8. Pendientes
1. Seguridad (prompt para la terminal): revisar accesos, LICENSE de derechos reservados, proteger `main`, decidir si el repo pasa a privado, Netlify solo desde `main`, buscar secretos. Verificación en dos pasos en GitHub y Netlify (la activa Rider).
2. Agentes de Claude Code Game Studios: copiar solo `.claude/agents` y `.claude/skills`, sin su `CLAUDE.md` ni su configuración; no usar `/prototype` ni `/start` sobre este juego.
3. IA que aprende de Rider (sección 4) y arreglo del `c.pop`.
4. Rock Hill: hecho (11-12-2026) con el trazado real de Blender (`docs/pista_rockhill_real.md`). Queda pendiente que el salto PRO de 9 m se pueda pasar (Rider decidió subirla tal cual).
5. Fases 7 (audio) y 9 (optimización); fase 5 (otras pistas reales, por ejemplo la Metropista) pospuesta.

## 9. Rock Hill con el trazado real (11-12-2026)
- Rider pidió poner en el juego la pista del editor (la de Blender) tal cual y borrar la Rock Hill anterior.
- Hecho: `rockhill` sale de `SECDEF` + `makeSecTR` (ver `docs/pista_rockhill_real.md`). Se corre por la línea PRO y la línea amateur se dibuja al lado; "ROCK HILL AM" sigue fuera del menú, como lo dejó la terminal. Se borró el programa de obstáculos anterior (también la recta 2 "pf" que había puesto la terminal) y la línea paralela (`CUR.alt`).
- Las otras 11 pistas salen idénticas antes y después (se comparó altura, posición, ancho, peralte y labios). `tests/run_all.py`: ninguna prueba falla.
- El salto PRO de 9 m casi no se pasa en carrera (llegan a ~30 km/h). Rider eligió subirla tal cual.
- Editor de pistas: importa proyectos de Blender (.glb como guía, .json como pista con forma exacta) y trae esta Rock Hill incluida.
- Editor: el botón **Enviar al juego** guarda la pista completa en la base de datos del editor y le manda un mensaje a Claude. Primer envío (`emxjeezf0`): los cambios de tierra y saltos de Rider pasaron al juego tal cual (`SECDEF.EDIT`).
