# Corre todas las pruebas del juego (tests/test_*.py) una por una y dice cuáles fallan.
# Uso: python tests/run_all.py   (necesita: pip install playwright && playwright install chromium)
# Lo usa el framework de agentes (project.yaml → commands.test).
import pathlib, subprocess, sys
aqui = pathlib.Path(__file__).resolve().parent
fallas = []
for t in sorted(aqui.glob('test_*.py')):
    print('==', t.name, flush=True)
    r = subprocess.run([sys.executable, str(t)], cwd=aqui.parent)
    if r.returncode != 0:
        fallas.append(t.name)
print('\nPruebas que fallaron:', ', '.join(fallas) if fallas else 'ninguna')
sys.exit(1 if fallas else 0)
