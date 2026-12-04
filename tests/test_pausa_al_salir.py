# Prueba automática: si la pestaña se oculta en plena carrera, el juego queda en pausa
# (requiere: pip install playwright && playwright install chromium)
import asyncio,pathlib
from playwright.async_api import async_playwright
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME_URL);await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const g=__g;g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,2);
      let n=0;while(g.state!=='race'&&n<3000){__tick(1/60,1);n++;}
      const antes=g.state;
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));
      __tick(1/60,1);const s=g.player.s;__tick(1/60,30);
      return {antes,despues:g.state,quieto:g.player.s===s};})()""")
    print('Pausa al ocultar:',r,errs[:2])
    assert r['antes']=='race' and r['despues']=='pause' and r['quieto'] and not errs,r
    await b.close()
asyncio.run(main())
