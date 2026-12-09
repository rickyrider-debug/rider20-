"""Une el código del juego en un solo archivo: index.html (lo que se publica en Netlify).

Uso:  python3 build.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
three = (ROOT / "vendor/three.min.js").read_text(encoding="utf-8")
game = (ROOT / "src/roster.js").read_text(encoding="utf-8") + (ROOT / "src/game.js").read_text(encoding="utf-8")
# voz real del partidor: el mp3 va dentro del juego en base64 (un solo archivo, sin descargas)
voz = ROOT / "assets/audio/partidor_voz.mp3"
if voz.exists():
    import base64
    game = game.replace("/*GATEVOICE*/", base64.b64encode(voz.read_bytes()).decode("ascii"))
assert "</script" not in three.lower() and "</script" not in game.lower(), "el código no puede contener </script>"
html = (ROOT / "src/shell.html").read_text(encoding="utf-8").replace("/*THREE*/", three).replace("/*GAME*/", game)
(ROOT / "index.html").write_text(html, encoding="utf-8", newline="\n")  # LF también en Windows: sin diffs falsos
print(f"index.html listo ({len(html)/1024:.0f} KB)")
