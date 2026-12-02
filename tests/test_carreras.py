# Prueba automática: carreras (requiere: pip install playwright && playwright install chromium)
import pathlib
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import asyncio,json
from playwright.async_api import async_playwright
RUN='''(()=>{const g=__g;window.__auto=true;const out=[];
  for(let k=0;k<24;k++){g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,1);let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}
    const tr=[];n=0;while(g.state==='race'&&n<60*120){__tick(1/60,1);n++;if(n%120==0)tr.push(g.player.s.toFixed(0)+(g.player.crashT>0?'X':''));}
    const R=g.lastRes;if(R.time==null)out.push('DNF '+tr.join(','));else out.push('ok '+R.time.toFixed(1)+' c'+R.crashes);}
  return out;})()'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':320,'height':180})
    await pg.goto(GAME_URL);await pg.wait_for_timeout(800)
    for l in await pg.evaluate(RUN):print(l)
    await b.close()
asyncio.run(main())
