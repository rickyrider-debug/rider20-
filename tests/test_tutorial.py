# Prueba automática: tutorial (requiere: pip install playwright && playwright install chromium)
import pathlib
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import asyncio
from playwright.async_api import async_playwright
JS='''(()=>{const g=__g,log=[];g.startTutorial();__tick(1/60,30);g.pressed.enter=true;__tick(1/60,1);let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}
 window.__auto=true;let last=-1,wait=0,slow=0;
 for(let t=0;t<60*240;t++){const T=g.TUT;if(!T)break;if(T.i!==last){log.push('step '+T.i+' @'+Math.round(g.player.s)+' t='+t+' fails '+T.fails);last=T.i;}
   if(T.waiting){wait++;if(wait>40){const S=['','','down','down','down','pop','side','','pop'][T.i];if(S==='down')g.keys.down=true;else if(S==='pop'){g.pressed.pop=true;g.keys.pop=true;}else if(S==='side')g.keys.left=true;}}
   else{wait=0;g.keys.left=false;g.keys.pop=false;g.keys.down=false;}
   if(T.scale<0.5)slow++;if(T.i===5){const st=[T.waiting,T.did,T.popped,T.landed,T.badLand,T.fails,g.player.crashT>0].join(',');if(st!==window.__ls){window.__ls=st;if(log.length<80)log.push('  '+st+' s='+Math.round(g.player.s)+' buf='+(g.player.popBuf||0).toFixed(2));}}
   if(g.player.down)g.pressed.getup=true;
   __tick(1/60,1);if(g.state!=='race'){log.push('state '+g.state);break;}}
 if(g.player){const P=g.player;log.push('end s='+P.s.toFixed(1)+' v='+P.v.toFixed(1)+' air='+P.air+' cr='+P.crashT+' down='+P.down+' scale='+g.TUT.scale.toFixed(3)+' fin='+P.finishT+' ctl='+JSON.stringify(P.ctl)+' w='+P.winded+' gu='+P.getUp+' st='+g.state+' raceS='+JSON.stringify({cr:!!P.cr,dT:P.downT}));}
 log.push('fails '+g.TUT?.fails+' slowFrames '+slow+' i='+g.TUT?.i);return log;})()'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':320,'height':180})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME_URL);await pg.wait_for_timeout(800)
    for l in await pg.evaluate(JS):print(l)
    print(errs[:3]);await b.close()
asyncio.run(main())
