# The arrows beside the Our dates sections: at the first and last section the one with nowhere to go springs away, and
# springs back when you leave. Checks it eases (no frame jumps from fully out to gone), keeps clear of the scroll bar,
# and settles. Usage: python3 arrows.py APP_DIR [SHOTS_DIR]
import sys,asyncio
from pathlib import Path
from playwright.async_api import async_playwright
HERE=Path(__file__).resolve().parent
SHOTS=sys.argv[2] if len(sys.argv)>2 else ''
src=(HERE/'smoke.py').read_text().rsplit('async def main',1)[0].replace("Path(__file__).parent",f"Path('{HERE}')").replace("OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)","").replace("TABS=sys.argv[3:]","TABS=[]")
exec(src)
REC="""()=>{window.__r=[];const v=(q)=>{const e=document.querySelector(q);return e&&getComputedStyle(e).display!=='none'?+getComputedStyle(e).getPropertyValue('--v'):null};
 window.__v=()=>({el:v('.dt-edge.l'),er:v('.dt-edge.r'),al:v('.view-plans > .dt-wrap .dt-arrow.l'),ar:v('.view-plans > .dt-wrap .dt-arrow.r'),bend:document.querySelector('.page-bar:not(.none)')?._bend??null});
 const t=()=>{__r.push({t:performance.now(),...__v()});requestAnimationFrame(t)};t()}"""
async def one(b,dn,theme):
    bad=0
    ctx=await b.new_context(**DEV[dn],service_workers='block',color_scheme=theme); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    async def h(route):
        u=route.request.url
        if 'cdn.jsdelivr.net' in u: return await route.fulfill(body=FAKE,content_type='text/javascript')
        if not u.startswith('http://app.test/'): return await route.fulfill(status=404,body='')
        path=u.split('http://app.test/',1)[1].split('?')[0].split('#')[0] or 'index.html'
        if path=='config.js': return await route.fulfill(body=CFG,content_type='text/javascript')
        f=APP/path
        if not f.exists(): return await route.fulfill(status=404,body='')
        await route.fulfill(body=f.read_bytes(),content_type=TYPES.get(f.suffix,'application/octet-stream'))
    await pg.route('**/*',h); await pg.goto('http://app.test/#plans/bills'); await pg.wait_for_timeout(3500)
    def check(what,ok,more=''):
        nonlocal bad; bad+=not ok; print(dn,theme,what,'ok' if ok else ('BAD',more))
    # it sets off with the move, not once the section has landed (the glide alone takes 380ms)
    async def prompt(what,f,key,gone):
        c=await pg.evaluate('__c'); t=next((round(x['t']-c) for x in f if (x[key]<.5 if gone else x[key]>.5)),9999)
        check(what+' starts right away',t<250,f'{t}ms'); print('   ',dn,what,f'{t}ms')
    async def rest(what,l,r):
        v=await pg.evaluate('__v()'); has=dn!='ipad'   # upright iPad has no arrows in the tab bar
        check(what,v['el']==l and v['er']==r and (not has or (v['al']==l and v['ar']==r)) and (v['bend'] in (None,r)),v)
    await pg.evaluate('('+REC+')()'); await rest('opens on the first section',0,1)
    async def step(what,q,key,l,r):
        await pg.evaluate(f"__r=[];__c=performance.now();document.querySelector('{q}').click()")
        if SHOTS:
            for _ in range(80):
                if await pg.evaluate(f"(()=>{{const x=__v().{key};return x>0.02&&x<0.98}})()"): break
                await pg.wait_for_timeout(8)
            await pg.screenshot(path=f"{SHOTS}/arrows-{dn}-{theme}-{what.replace(' ','-')}.png")
        await pg.wait_for_timeout(1900); f=await pg.evaluate('__r'); vs=[x[key] for x in f]
        await prompt(what,f,key,False)
        check(what+' eases',any(.05<v<.95 for v in vs),[round(v,2) for v in vs if v not in (0,1)])
        if all(x['bend'] is not None for x in f) and key=='er': check(what+' with the scroll bar',max(abs(x['er']-max(0,x['bend'])) for x in f)<.35,[(x['er'],round(x['bend'],2)) for x in f if x['er'] not in (0,1)])
        await rest(what+' settles',l,r)
    await step('leave the first','.dt-edge.r','el',1,1)
    n=0
    while n<8 and await pg.evaluate("!document.querySelector('.dt-edge.r').hidden"):
        n+=1; await pg.evaluate("__r=[];__c=performance.now();document.querySelector('.dt-edge.r').click()"); await pg.wait_for_timeout(1500)
    f=await pg.evaluate('__r'); vs=[x['er'] for x in f]; check('reach the last eases',any(.05<v<.95 for v in vs),vs[-5:]); await prompt('reach the last',f,'er',True); await rest('reach the last settles',1,0)
    if SHOTS: await pg.screenshot(path=f'{SHOTS}/arrows-{dn}-{theme}-last.png')
    # tapping where the hidden arrow was does nothing, and a redraw doesn't bring it back
    seg=await pg.evaluate('location.hash'); vp=DEV[dn]['viewport']; await pg.touchscreen.tap(vp['width']-8,vp['height']/2); await pg.wait_for_timeout(900)
    check('hidden arrow can\'t be tapped',seg==await pg.evaluate('location.hash'))
    await step('leave the last','.dt-edge.l','er',1,1)
    if errs: print(errs); bad+=1
    await ctx.close(); return bad
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    n=await asyncio.gather(*[one(b,d,t) for d,t in (('iphone','light'),('iphone','dark'),('ipad','light'),('ipad-wide','dark'))])
    await b.close(); sys.exit(1 if sum(n) else 0)
asyncio.run(main())
