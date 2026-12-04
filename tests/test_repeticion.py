# Prueba automática: repetición al final de la carrera (empieza con tu piloto, ◄ ► cambia de piloto, al salir todo vuelve como estaba)
# (requiere: pip install playwright && playwright install chromium)
import asyncio,pathlib,sys
from playwright.async_api import async_playwright
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME_URL);await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const g=__g,o={};window.__auto=true;g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,1);
      let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}n=0;while(g.state==='race'&&n<60*120){__tick(1/60,1);n++;}
      o.fin=g.state;window.__antes=[g.player,...g.rivals].map(x=>x.s.toFixed(3)).join();
      __tick(1/60,40);g.pressed.getup=true;__tick(1/60,1);o.rep=g.state;
      const R=g.replay;o.empiezaConmigo=!!R&&R.sel===R.riders.indexOf(g.player);
      __tick(1/60,30);const s1=g.player.s;__tick(1/60,60);o.avanza=g.player.s>s1;
      g.pressed.right=true;__tick(1/60,1);o.cambiaPiloto=g.replay.sel!==g.replay.riders.indexOf(g.player);
      return o;})()""")
    await pg.wait_for_timeout(2000)
    if len(sys.argv)>1:await pg.screenshot(path=str(pathlib.Path(sys.argv[1])/'repeticion.png'))
    r.update(await pg.evaluate("""(()=>{const g=__g;g.pressed.pause=true;__tick(1/60,1);
      return {vuelve:g.state,restaura:[g.player,...g.rivals].map(x=>x.s.toFixed(3)).join()===window.__antes};})()"""))
    print('Repetición:',r,errs[:2])
    assert r['fin']=='results' and r['rep']=='replay' and r['empiezaConmigo'] and r['avanza'] and r['cambiaPiloto'],r
    assert r['vuelve']=='results' and r['restaura'] and not errs,r
    await b.close()
asyncio.run(main())
