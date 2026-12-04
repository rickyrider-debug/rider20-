# Prueba automática: los pies de todos los pilotos van pegados a los pedales mientras pedalean
# (requiere: pip install playwright && playwright install chromium)
import asyncio,pathlib
from playwright.async_api import async_playwright
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME_URL);await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const g=__g;window.__auto=true;g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,2);
      let n=0;while(g.state!=='race'&&n<3000){__tick(1/60,1);n++;}
      })()""")
    # las poses se aplican al dibujar: se mide después de cada cuadro real (el juego sigue corriendo con el piloto automático)
    r=await pg.evaluate("""new Promise(ok=>{const g=__g,a=new THREE.Vector3(),c=new THREE.Vector3();let peor=0,medidas=0,f=0;
      const paso=()=>{for(const [rd,m] of g.meshes){if(rd.cr||!m.rig||!m.g.visible)continue;m.g.updateMatrixWorld(true);
          m.rig.legs.forEach((L,i)=>{L.shoe.getWorldPosition(a);m.crank.userData.peds[i].getWorldPosition(c);
            const d=a.distanceTo(c);if(d>peor)peor=d;medidas++;});}
        if(++f<60)requestAnimationFrame(paso);else ok({peor:+peor.toFixed(3),medidas});};requestAnimationFrame(paso);})""")
    print('Pies en los pedales:',r,errs[:2])
    # la zapatilla va ~3,5 cm sobre el eje del pedal: más de 8 cm es un pie flotando
    assert r['medidas']>500 and r['peor']<0.08 and not errs,r
    await b.close()
asyncio.run(main())
