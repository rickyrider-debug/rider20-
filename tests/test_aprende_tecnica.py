# Prueba automática del aprendizaje de técnica (design/ia-rivales-brief.md, "Aprendizaje de técnica"):
# los rivales copian tu técnica en los labios (con carreras reales del piloto automático tirando en los labios),
# apuntan a tu línea de curva, nunca copian una combinación con caída y la memoria de técnica se borra sola si
# cambia la firma de la pista. (requiere: pip install playwright && playwright install chromium)
import asyncio,json,pathlib
from playwright.async_api import async_playwright
GAME_URL=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
PISTA='papendal'   # sin IA élite: sin aprendizaje los rivales nunca tiran en los labios (test_pop_rivales)
PKEY='bmx_ai_'+PISTA
# una carrera con el piloto automático; pop=True: tira (pop) justo antes de cada labio
CARRERA="""(pop)=>{const g=__g;window.__auto=true;window.__crashes=[];g.startEvent();__tick(1/60,40);g.pressed.enter=true;__tick(1/60,1);
  let n=0;while(g.state==='gate'&&n<1500){__tick(1/60,1);n++;}
  const cop={},lin={};n=0;
  while(g.state==='race'&&n<60*90){const p=g.player;
    if(pop&&p&&!p.air&&p.crashT<=0){const l=g.TR.nextLip(p.s);if(l!=null&&l-p.s>0.2&&l-p.s<1.2)g.pressed.pop=true;}
    __tick(1/60,1);n++;
    for(const r of g.rivals){const q=r.plan;if(q&&q.copy)cop[Math.round(r.planLip)+':p'+q.p+'a'+q.a+'o'+q.o]=1;if(r.lineCopy)lin[r.lineCopy]=1;}}
  return{estado:g.state,cop:Object.keys(cop),lin:Object.keys(lin).map(Number),caidas:window.__crashes.length};}"""

async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':320,'height':180})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    async def abrir(prof=None,diff=4):
      await pg.goto(GAME_URL)
      await pg.evaluate("([t,d,k,p])=>{localStorage.setItem('bmx_track',t);localStorage.setItem('bmx_diff',String(d));if(p===null)localStorage.removeItem(k);else localStorage.setItem(k,p);}",
                        [PISTA,diff,PKEY,None if prof is None else json.dumps(prof)])
      await pg.reload();await pg.wait_for_timeout(700)
    await abrir()
    sig=await pg.evaluate('__g.PROF.sig');lips=await pg.evaluate('__g.TR.lips.map(Math.round)')
    assert sig and lips,(sig,lips)
    def prof(n=12,L=None,C=None,s=None):return{'n':n,'u':[],'v':[],'av':[],'react':None,'sig':s or sig,'L':L or {},'C':C or {}}

    # 1) Firma: una memoria de otra versión de la pista se borra sola al cargar (L y C), y se guarda la firma nueva
    await abrir(prof(L={str(lips[0]):{'p1a0o1':{'n':2,'v':12,'cs':0,'cr':0}}},C={'1':{'0':{'n':2,'vi':9,'vo':12,'pd':1},'av':10}},s='otra'))
    r=await pg.evaluate(f"(()=>{{const P=__g.PROF,S=JSON.parse(localStorage.getItem('{PKEY}'));return{{L:Object.keys(P.L).length,C:Object.keys(P.C).length,sig:P.sig,n:P.n,guardada:S.sig,SL:Object.keys(S.L).length}};}})()")
    print('firma distinta:',r)
    assert r=={'L':0,'C':0,'sig':sig,'n':12,'guardada':sig,'SL':0},r

    # 2) Labios con carreras reales: memoria de 12 carreras (sin técnica) y el piloto automático tirando en cada labio.
    #    Sin aprendizaje nadie tira en papendal; con lo que vieron, algún rival arma un plan copiado con pop (o>0).
    await abrir(prof())
    copiados=set();tiradas=set()
    for vuelta in range(6):   # sale apenas alguien copia (suele bastar con 2 o 3)
      r=await pg.evaluate(CARRERA,True);print('carrera',vuelta+1,r)
      L=await pg.evaluate('__g.PROF.L')
      tiradas={int(k) for k,K in L.items() if any(c.endswith('o1') for c in K)}
      copiados|={c for c in r['cop'] if c.endswith('o1') and int(c.split(':')[0]) in tiradas}
      if copiados:break
      await pg.reload();await pg.wait_for_timeout(700)
    print('labios donde tiraste:',sorted(tiradas),'planes copiados con pop:',sorted(copiados))
    assert tiradas,'PROF.L no guardó ninguna pasada con pop'
    assert copiados,'ningún rival copió el pop en un labio donde tiraste'
    # 3) La memoria de labios y curvas sobrevive a recargar la página
    await pg.reload();await pg.wait_for_timeout(700)
    r=await pg.evaluate('({L:Object.keys(__g.PROF.L).length,C:Object.keys(__g.PROF.C).length,sig:__g.PROF.sig})')
    print('tras recargar:',r)
    assert r['L']>0 and r['C']>0 and r['sig']==sig,r

    # 4) Una combinación con caída nunca se copia: el mismo registro rápido en todos los labios, pero en el primero
    #    con una caída. Se copia en los demás (control) y nunca en el que tuvo la caída.
    malo=lips[0];L={str(l):{'p1a0o1':{'n':3,'v':30,'cs':0,'cr':1 if l==malo else 0}} for l in lips}
    await abrir(prof(L=L))
    vistos=set()
    for vuelta in range(2):
      r=await pg.evaluate(CARRERA,False);print('caída sembrada',vuelta+1,r);vistos|=set(r['cop'])
      await pg.reload();await pg.wait_for_timeout(700)
    # (las carreras también guardan tus pasadas reales sin caída, y esas sí se pueden copiar en ese labio)
    en_malo=[c for c in vistos if c==f'{malo}:p1a0o1'];control=[c for c in vistos if c.endswith(':p1a0o1') and c not in en_malo]
    print('labio con caída',malo,'copias de la combinación con caída:',en_malo,'copias en otros labios:',control)
    assert not en_malo,en_malo
    assert control,'control: nadie copió la misma combinación en los labios sin caída'

    # 5) Curvas: tu mejor entrada en la curva 1 (alta) salió más rápida que el promedio de los rivales: alguno apunta a ella
    await abrir(prof(C={'1':{'0':{'n':3,'vi':11,'vo':16,'pd':1},'2':{'n':3,'vi':11,'vo':12,'pd':0},'av':12}}))
    r=await pg.evaluate(CARRERA,False);print('curva sembrada:',r)
    assert 1 in r['lin'],r
    # y sin memoria nadie copia nada
    await abrir()
    r=await pg.evaluate(CARRERA,False);print('memoria vacía:',r)
    assert not r['cop'] and not r['lin'],r

    print('errores de la página:',errs[:2])
    assert not errs,errs[:2]
    print('OK: los rivales aprenden tu técnica en labios y curvas')
    await b.close()
asyncio.run(main())
