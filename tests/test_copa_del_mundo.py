# Prueba automática: copa del mundo (requiere: pip install playwright && playwright install chromium)
import pathlib
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import asyncio,sys
from playwright.async_api import async_playwright
RUN='''((cat,fmt)=>{const g=__g;window.__auto=true;g.setCat(cat);g.setFmt(fmt);g.startEvent();const out=[];const E=g.EVT;out.push('N='+E.N+' heats='+E.stage.heats.map(h=>h.length).join(','));
  for(let race=0;race<14;race++){__tick(1/60,40);let gp=0;while(g.state==='intro'&&gp<6){g.pressed.enter=true;__tick(1/60,40);gp++;}if(gp>1)out.push('   (eligió carril '+g.player.gate+')');
    let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}
    n=0;while(g.state==='race'&&n<60*120){__tick(1/60,1);n++;}
    const R=g.lastRes;if(!R){out.push('no res '+g.state);break;}
    out.push(R.label+' | pos '+R.pos+' | '+R.status+' | place '+R.place+' | '+R.table.length+' riders');
    if(R.final||(R.last&&!R.qual)||R.over)break;
    __tick(1/60,80);g.pressed.enter=true;__tick(1/60,1);const S=g.EVT.stage;out.push('   next: '+S.name+' heats='+S.heats.map(h=>h.length).join(','));}
  return out;})'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':320,'height':180})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME_URL);await pg.wait_for_timeout(800)
    for cat,fmt in [(0,'real'),(3,'real'),(5,'classic'),(1,'real')]:
      for l in await pg.evaluate(RUN+f'({cat},"{fmt}")'):print(l)
      print('---')
    print('ERRS',errs[:5])
    await b.close()
asyncio.run(main())
