# Prueba automática: voz real del partidor + espera al azar de 0,1 a 2,7 s antes de los tonos (UCI)
# (requiere: pip install playwright && playwright install chromium)
import asyncio,pathlib
from playwright.async_api import async_playwright
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME_URL);await pg.wait_for_timeout(1200)
    await pg.mouse.click(640,700);await pg.wait_for_timeout(300)        # un toque enciende el audio
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(1500)   # en el menú se decodifica la voz
    ok=await pg.evaluate("__g.gvReady");print('voz lista:',ok)
    esperas=[]
    for i in range(6):
      r=await pg.evaluate("""(()=>{const g=__g;window.__auto=true;g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,2);
        let n=0,gr=null;while(g.state!=='race'&&n<4000){__tick(1/60,1);if(g.greenT!=null)gr=g.greenT;n++;}
        return{voz:g.gateVoice,green:gr,estado:g.state};})()""")
      esperas.append(round(r['green']-0.36-(1.0+5.62),2));print(r)
      await pg.goto(GAME_URL);await pg.wait_for_timeout(1000);await pg.mouse.click(640,700);await pg.wait_for_timeout(200);await pg.keyboard.press('Escape');await pg.wait_for_timeout(1200)
    print('esperas al azar (s):',esperas,errs[:2])
    assert ok and all(0.09<=e<=2.71 for e in esperas) and len(set(esperas))>1 and not errs,(ok,esperas,errs)
    await b.close()
asyncio.run(main())
