---
status: reverse-documented
source: src/game.js (CFX, updateCamera, chaseCamera, sideCamera, crashCamera, pauseCamera)
date: 2026-12-09
verified-by: —
---

# Brief de sistema: Cámaras y efectos de cámara

> **Reverse-documented from implementation** — generado por `/reverse-document` desde `src/game.js:2161-2280` el
> 2026-12-09, en el commit `b79c56e`. Registra lo que el código **hace**; lo marcado `INTENT UNKNOWN` se infirió.

Parte de [game-brief.md](game-brief.md).

## Cámaras
- **Casco (primera persona, la de siempre):** a 1,45 m del piso (1,08 m con el cuerpo abajo). La cabeza promedia los
  baches cercanos (absorbe parte de los rodillos). Mira hacia el terreno de los próximos 4 m (o según el vuelo), se
  inclina con la fuerza de la curva y gira con el trazado. Se ve la bici delante (manubrio, rueda, manual).
- **Tercera persona:** detrás (4,4 a 6 m) y arriba (1,85 a 2,8 m), se aleja con la velocidad, sigue el trazado por
  dentro de la curva y se inclina un poco. Es la cámara del estilo LOW-POLY.
- **Lateral:** desde el lado de adentro del primer peralte, a 10,5 m (más alta cuando la curva va hacia el otro
  lado), FOV 42° a 50°.
- **Caída:** das vueltas con el cuerpo y luego buscas tu bici.
- **Pausa:** gira despacio alrededor de tu piloto.
- **Menú:** recorre la pista sola. **Repetición:** tercera persona o lateral del piloto elegido.
- Cambio con V (casco → tercera → lateral). Cada cambio se mezcla en 0,4 s.

## Movimiento (módulo CFX, fase 1)
- **Golpe al aterrizar:** resorte casi sin rebote (rigidez 160, amortiguación 22; cabeceo 120/20), proporcional a la
  fuerza del aterrizaje.
- **Vibración del terreno:** crece con la velocidad (máximo a 16 m/s) y en rodillos y transiciones; −30 % con el
  cuerpo abajo; nada en el aire. Ruido suave y continuo, no azar por cuadro.
- **Pedaleo:** la cabeza sube y baja con la biela.
- **Sacudida** en choques y caídas.
- Tecla K o CONFIGURACIÓN: movimiento COMPLETO (1), SUAVE (0,5) o MÍNIMO (0).

## Campo de visión
- Base de 70° a 110° (teclas - y +); en el casco se abre hasta +13° con la velocidad (de 4 a 18 m/s).
- Lente GoPro (G) opcional.

## Valores a ajustar
Alturas de ojo 1,45/1,08; distancias de tercera persona y lateral; resortes 160/22 y 120/20; `CFX.amt`; `fovBase`.

## INTENT UNKNOWN
- Ninguno visto; el comportamiento coincide con la fase 1 descrita en `docs/historial_chat.md`.

## Depende de
[física](fisica-brief.md) (estado del piloto), [pistas](pistas-maketr-brief.md) (`TR.h`, `TR.k`, `TR.psi`, `surf`),
pose del piloto (`riderMotion`, no documentado aquí).
