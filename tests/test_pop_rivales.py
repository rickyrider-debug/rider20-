# Prueba automática: en Rock Hill (IA élite) los rivales tiran de la bici (pop) en los labios; en una pista sin
# IA élite no lo hacen (bestPlan solo prueba el tirón con ELITE). Cubre el arreglo del c.pop de aiCtl.
# (requiere: pip install playwright && playwright install chromium)
import asyncio,pathlib
from playwright.async_api import async_playwright
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
ESPERA={'rockhill':True,'rockhillam':True,'papendal':False}   # True = la IA élite debe tirar en algún labio
CARRERA="""(()=>{const g=__g;window.__auto=true;g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,1);
  let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}
  const pops={};n=0;
  while(g.state==='race'&&n<60*90){__tick(1/60,1);n++;
    for(const r of g.rivals)if(r.popCD>0.6&&r.s>25)pops[r.name+'@'+Math.round(r.s)]=1;}   // popCD=0.7 solo al tirar (stepRider)
  return{track:g.trackId,pops:Object.keys(pops).length,ej:Object.keys(pops).slice(0,4),estado:g.state};})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':320,'height':180})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    malas=[]
    for t,quiere in ESPERA.items():
      tot=0
      for vuelta in range(2):   # dos carreras: el tirón depende del plan y del azar de cada rival
        await pg.goto(GAME_URL);await pg.evaluate(f"localStorage.setItem('bmx_track','{t}')");await pg.reload();await pg.wait_for_timeout(700)
        r=await pg.evaluate(CARRERA);print(r);tot+=r['pops']
      if (tot>0)!=quiere:malas.append((t,tot))
    print('errores de la página:',errs[:2])
    assert not malas and not errs,(malas,errs[:2])
    print('OK: la IA élite tira en los labios de Rock Hill y no en las demás pistas')
    await b.close()
asyncio.run(main())
