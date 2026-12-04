# Prueba automática: todas las pistas (requiere: pip install playwright && playwright install chromium)
import pathlib
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import asyncio
from playwright.async_api import async_playwright
IDS=['papendal','sarrians','sakarya','santiago','rockhill','rockhillam','beijing','london','rio','tokyo','paris','revo2012','revo2013']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':320,'height':180})
    for t in IDS:
      errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(GAME_URL);await pg.evaluate(f"localStorage.setItem('bmx_track','{t}')");await pg.reload();await pg.wait_for_timeout(700)
      r=await pg.evaluate("(()=>{const g=__g;window.__auto=true;g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,1);let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}n=0;while(g.state==='race'&&n<60*90){__tick(1/60,1);n++;}return JSON.stringify(window.__crashes||[])+' '+g.state+' '+(g.lastRes?g.lastRes.pos+' '+(g.lastRes.time||0).toFixed(1)+' cr'+g.lastRes.crashes:'');})()")
      gaps=await pg.evaluate("__g.TR.GAPS.length")
      print(t,r,'gaps',gaps,errs[:2]);pg.remove_listener('pageerror',pg.listeners('pageerror')[0]) if False else None
    await b.close()
asyncio.run(main())
