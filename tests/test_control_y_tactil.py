# Prueba automática: control de PlayStation/Xbox simulado y botones táctiles solo en celular
# (requiere: pip install playwright && playwright install chromium)
import asyncio,pathlib
from playwright.async_api import async_playwright
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
FAKE_PAD='''(()=>{const btn=()=>({pressed:false,value:0,touched:false});
 window.__pad={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)',index:0,connected:true,mapping:'standard',timestamp:0,axes:[0,0,0,0],buttons:Array.from({length:17},btn),vibrationActuator:{playEffect(){window.__rumbles=(window.__rumbles||0)+1;return Promise.resolve('complete');}}};
 navigator.getGamepads=()=>[window.__pad,null,null,null];
 window.__press=(n,v)=>{const b=window.__pad.buttons[n];b.pressed=v;b.value=v?1:0;};})();'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    # 1) computadora + control
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script(FAKE_PAD);await pg.goto(GAME_URL);await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const g=__g,o=[];const ev=new Event('gamepadconnected');ev.gamepad=window.__pad;window.dispatchEvent(ev);__tick(1/60,40);
      o.push('táctil visible en PC: '+(document.getElementById('touch').style.display!=='none'));
      __press(15,true);__tick(1/60,3);__press(15,false);__tick(1/60,3);__press(14,true);__tick(1/60,3);__press(14,false);__tick(1/60,3);   // cruceta: derecha y vuelve a la izquierda
      __press(0,true);__tick(1/60,3);__press(0,false);__tick(1/60,30);     // A = aceptar
      o.push('A en el menú -> '+g.state);
      return o.join(' | ');})()""")
    print('PC+control:',r)
    # carrera con el control: RT pedalea, A salta
    r=await pg.evaluate("""(()=>{const g=__g;window.__auto=false;g.startEvent();__tick(1/60,40);__press(0,true);__tick(1/60,2);__press(0,false);
      let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}__press(7,true);   // RT recién cuando cae la puerta (si empujas antes, te caes contra la puerta)
      const P=g.player;const v0=P.v;for(let i=0;i<120;i++)__tick(1/60,1);const ped=g.keys.pedal;const v1=P.v;
      let air=false;for(let i=0;i<200&&!air;i++){__press(0,i%20<2);__tick(1/60,1);air=P.air;}
      __press(7,false);__tick(1/60,2);
      return 'estado '+g.state+' · RT pedalea: '+ped+' · vel '+v0.toFixed(1)+'→'+v1.toFixed(1)+' m/s · A salta: '+air+' · vibraciones: '+(window.__rumbles||0);})()""")
    print('Carrera:',r,errs[:2]);await pg.close()
    # 2) celular: botones táctiles visibles en carrera
    ctx=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2)   # horizontal: en vertical el juego pide girar el celular
    pg=await ctx.new_page();await pg.goto(GAME_URL);await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const g=__g;const m=document.getElementById('touch').style.display;g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,2);let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}__tick(1/60,5);
      return 'menú: '+(m==='block'?'visibles':'ocultos')+' · carrera: '+(document.getElementById('touch').style.display==='block'?'visibles':'ocultos');})()""")
    print('Celular (táctiles):',r);await b.close()
asyncio.run(main())
