# Swiping between the Our dates tabs: everything must sit at the same height while it slides in as after it lands.
# Usage: python3 swipe.py APP_DIR
import sys,asyncio
from pathlib import Path
from playwright.async_api import async_playwright
HERE=Path(__file__).resolve().parent
src=(HERE/'smoke.py').read_text().rsplit('async def main',1)[0].replace("Path(__file__).parent",f"Path('{HERE}')").replace("OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)","").replace("TABS=sys.argv[3:]","TABS=[]")
exec(src)
SEGS=['coming','been','pizza','watch','books']
# heights of everything in the section with this data-order, by its place in the tree
JS="""()=>{const y=(root)=>root?[...root.querySelectorAll('*')].filter(e=>!e.closest('.pop-art')&&(!e.closest('svg')||e.matches('svg'))).map(e=>[(e.className.baseVal??e.className)+'|'+e.tagName,e.getBoundingClientRect().top+scrollY,e.getBoundingClientRect().height]):null;
 window.__g=[];window.__o=[];const t=()=>{const g=document.querySelector('.dt-ghost > section');if(g)__g.push(y(g));const c=document.querySelector('.dt-page > section');if(g&&c)__o.push(y(c));requestAnimationFrame(t)};t();window.__y=()=>y(document.querySelector('.dt-page > section'))}"""
async def one(b,dn,theme,q):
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
    await pg.route('**/*',h); await pg.goto(f'http://app.test/{q}#plans/coming'); await pg.wait_for_timeout(5000); await pg.evaluate('('+JS+')()')
    c=await ctx.new_cdp_session(pg); W=DEV[dn]['viewport']['width']; Y=DEV[dn]['viewport']['height']*.62
    async def T(k,x): await c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k=='touchEnd' else [{'x':x,'y':Y}]})
    for a,z in [(i,i+1) for i in range(4)]+[(i,i-1) for i in range(4,0,-1)]:
        rest=await pg.evaluate('__g=[],__o=[],__y()')
        s,e=(W*.9,W*.25) if z>a else (W*.12,W*.8)
        await T('touchStart',s)
        for i in range(1,9): await T('touchMove',s+(e-s)*i/8); await pg.wait_for_timeout(16)
        await T('touchEnd',e); await pg.wait_for_timeout(1500)
        got=await pg.evaluate('location.hash'); land=await pg.evaluate('__y()'); g,o=await pg.evaluate('[__g,__o]')
        def off(frames,end):
            w={}
            for f in frames:
                for (n,y,hh),(m,y2,h2) in zip(f,end):
                    if n==m and h2 and abs(y-y2)>1: w[n]=max(w.get(n,0),round(abs(y-y2),1))
            return sorted(w.items(),key=lambda x:-x[1])[:6]
        same=bool(g) and len(g[-1])==len(land)
        r=(off(g,land),off(o,rest)); ok=got==f'#plans/{SEGS[z]}' and same and not r[0] and not r[1]; bad+=not ok
        print(dn,theme,q,SEGS[a],'->',SEGS[z],'ok' if ok else ('HOP',got,same,'sliding in',r[0],'sliding out',r[1]),f'({len(g)} frames)')
    if errs: print(errs); bad+=1
    await ctx.close(); return bad
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    n=await asyncio.gather(one(b,'iphone','dark',''),one(b,'ipad','light',''),one(b,'iphone','light','?nopizza&nobooks&cd='))
    await b.close(); sys.exit(1 if sum(n) else 0)
asyncio.run(main())
