# Swiping between the Our dates tabs: everything must sit at the same height while it slides in as after it lands.
# Scrolled down (to the bottom, or just a little), what's on screen in the last moments of the glide must already be
# where it is once it lands: heading, tabs and section. Usage: python3 swipe.py APP_DIR [SHOTS_DIR]
import sys,asyncio
from pathlib import Path
from playwright.async_api import async_playwright
HERE=Path(__file__).resolve().parent
src=(HERE/'smoke.py').read_text().rsplit('async def main',1)[0].replace("Path(__file__).parent",f"Path('{HERE}')").replace("OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)","").replace("TABS=sys.argv[3:]","TABS=[]")
exec(src)
SEGS=['bills','coming','been','pizza','watch','books']
# heights of everything in the section with this data-order, by its place in the tree
JS="""()=>{const y=(root)=>root?[...root.querySelectorAll('*')].filter(e=>!e.closest('.pop-art, .ft, .sbar')&&(!e.closest('svg')||e.matches('svg'))).map(e=>[(e.className.baseVal??e.className)+'|'+e.tagName,e.getBoundingClientRect().top+scrollY,e.getBoundingClientRect().height]):null;
 window.__g=[];window.__o=[];const t=()=>{const g=document.querySelector('.dt-ghost > section');if(g)__g.push(y(g));const c=document.querySelector('.dt-page > section');if(g&&c)__o.push(y(c));requestAnimationFrame(t)};t();window.__y=()=>y(document.querySelector('.dt-page > section'))}"""
# where the heading, tabs and incoming section are on screen, frame by frame
SJS="""()=>{const at=(land)=>{const g=document.querySelector('.dt-ghost');if(!land&&!g)return null;const deep=g?.matches('.dt-top'),r=(e)=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.width,b.height].map(Math.round)};
 const h=deep?g:document.querySelector('main.view'),o={};for(const q of ['.top','.hl','.dt-wrap','.dt-hi'])o[q]=r(h.querySelector(q));o.on=h.querySelector('.dtabs .on').textContent;
 const sec=land?document.querySelector('.dt-page > section'):g.querySelector(':scope > section');o.sec=r(sec);o.last=r([...sec.children].filter(e=>!e.matches('.pop-art')).pop());
 const b=document.querySelector('.page-bar:not(.none) .pb-thumb');if(b&&__y0>0)o.bar=[Math.round(parseFloat(b.style.strokeDashoffset)),Math.round(parseFloat(b.style.strokeDasharray)),0,0];return o};
 window.__at=at;window.__y0=0;window.__f=[];const t=()=>{const o=at();if(o)__f.push(o);requestAnimationFrame(t)};t()}"""
# Up and down it must match; sideways the last frame seen can be a few px short of the end when the machine is busy.
off2=lambda k,p,q: max(abs(i-j) for i,j in zip(p,q))>30 if k=='bar' else abs(p[0]-q[0])>10 or max(abs(i-j) for i,j in zip(p[1:],q[1:]))>3
async def scrolled(pg,T,W,tag,shots):
    bad=0
    await pg.evaluate('('+SJS+')()')
    for depth in (9999,60):
        for a,z in [(i,i+1) for i in range(len(SEGS)-1)]+[(i,i-1) for i in range(len(SEGS)-1,0,-1)]:
            await pg.evaluate(f'scrollTo(0,{depth})'); await pg.wait_for_timeout(120)
            y=await pg.evaluate('__f=[],__y0=Math.round(scrollY)')
            s,e=(W*.9,W*.25) if z>a else (W*.12,W*.8)
            await T('touchStart',s)
            for i in range(1,9):
                await T('touchMove',s+(e-s)*i/8); await pg.wait_for_timeout(16)
                if shots and i==5: await pg.screenshot(path=f'{shots}/{tag}-{depth}-{SEGS[a]}-{SEGS[z]}-mid.png')
            await T('touchEnd',e); await pg.wait_for_timeout(700)
            f=await pg.evaluate('__f'); land=await pg.evaluate('__at(true)'); top=await pg.evaluate('scrollY')
            if shots: await pg.screenshot(path=f'{shots}/{tag}-{depth}-{SEGS[a]}-{SEGS[z]}-end.png')
            last=f[-1] if f else {}
            hop={k:(last.get(k),v) for k,v in land.items() if k!='on' and (k not in last or off2(k,last[k],v))}
            if last.get('on')!=land['on']: hop['on']=(last.get('on'),land['on'])
            ok=top==0 and not hop; bad+=not ok
            print(tag,'scrolled',y,SEGS[a],'->',SEGS[z],'ok' if ok else ('HOP',hop,top))
    return bad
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
    await pg.route('**/*',h); await pg.goto(f'http://app.test/{q}#plans/{SEGS[0]}'); await pg.wait_for_timeout(5000); await pg.evaluate('('+JS+')()')
    c=await ctx.new_cdp_session(pg); W=DEV[dn]['viewport']['width']; Y=DEV[dn]['viewport']['height']*.62
    async def T(k,x): await c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k=='touchEnd' else [{'x':x,'y':Y}]})
    for a,z in [(i,i+1) for i in range(len(SEGS)-1)]+[(i,i-1) for i in range(len(SEGS)-1,0,-1)]:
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
    bad+=await scrolled(pg,T,W,f'{dn}-{theme}',sys.argv[2] if len(sys.argv)>2 else '')
    if errs: print(errs); bad+=1
    await ctx.close(); return bad
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    n=await asyncio.gather(one(b,'iphone','dark',''),one(b,'iphone','light',''),one(b,'ipad','light',''),one(b,'ipad','dark',''),one(b,'iphone','light','?nopizza&nobooks&cd='))
    # lots of countdowns: the board grows and the page scrolls, so swiping away from it scrolled must glide too
    # (a batch of its own, so the machine isn't too busy to keep up)
    n+=await asyncio.gather(one(b,'iphone','dark','?cd=0,1,12,40,3,5,9'),one(b,'ipad','light','?cd=0,1,12,40,3,5,9'))
    await b.close(); sys.exit(1 if sum(n) else 0)
asyncio.run(main())
