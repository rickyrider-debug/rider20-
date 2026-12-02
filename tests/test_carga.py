# Prueba automática: carga (requiere: pip install playwright && playwright install chromium)
import pathlib
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type in('error','warning') else None)
    await pg.goto(GAME_URL);await pg.wait_for_timeout(1500)
    print(errs[:6]);await b.close()
asyncio.run(main())
