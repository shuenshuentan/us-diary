# After opening or pull to refresh, everything pinned to the screen must start where it ends up. Usage: python3 refresh.py APP_DIR
import asyncio,sys
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=sys.argv[1]
sys.argv=['x',ROOT,'/tmp/o']
exec(Path(ROOT+'/tools/smoke/smoke.py').read_text().rsplit('async def main',1)[0].replace("Path(__file__).parent",f"Path('{ROOT}/tools/smoke')"))
JS="""()=>{window.__s={};window.__n=0;try{sessionStorage.setItem('ptr','1')}catch{}
const t=()=>{const a=document.getElementById('app');const on=a?.classList.contains('app-in');const done=!document.getElementById('splash');
 if(a&&(on||done))for(const e of document.querySelectorAll('#app *, body > *')){if(getComputedStyle(e).position!=='fixed'||e.id==='splash')continue;const r=e.getBoundingClientRect();if(!r.width&&!r.height)continue;const k=(e.className.baseVal??e.className)+'';const key=k.replace(/ (enter|still|on)\\b/g,'');(__s[key]||={in:[],end:null});const v=[Math.round(r.left),Math.round(r.top)];if(on)__s[key].in.push(v);else __s[key].end=v;}
 requestAnimationFrame(t)};requestAnimationFrame(t)}"""
async def one(b,dn,theme,tabs):
    ctx=await b.new_context(**DEV[dn],service_workers='block',color_scheme=theme)
    async def h(route):
        u=route.request.url
        if 'cdn.jsdelivr.net' in u: return await route.fulfill(body=FAKE,content_type='text/javascript')
        if not u.startswith('http://app.test/'): return await route.fulfill(status=404,body='')
        path=u.split('http://app.test/',1)[1].split('?')[0].split('#')[0] or 'index.html'
        if path=='config.js': return await route.fulfill(body=CFG,content_type='text/javascript')
        f=APP/path
        if not f.exists(): return await route.fulfill(status=404,body='')
        await route.fulfill(body=f.read_bytes(),content_type=TYPES.get(f.suffix,'application/octet-stream'))
    async def page(t):
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); await pg.route('**/*',h); await pg.add_init_script('('+JS+')()')
        await pg.goto(f'http://app.test/#{t}'); await pg.wait_for_timeout(5200)
        s=await pg.evaluate('__s'); bad=[]
        for k,v in s.items():
            if v['end'] and v['in']:
                m=max(abs(a[1]-v['end'][1]) for a in v['in']); m=max(m,max(abs(a[0]-v['end'][0]) for a in v['in']) if 'dt-edge' not in k else 0)   # the edge arrows do slide in from the side
                if m>2: bad.append((k[:40],'first',v['in'][0],'end',v['end'],'max off',m))
        print(dn,theme,t,'OK' if not bad else bad,errs or '',f"({len(s)} fixed)"); await pg.close()
    for i in range(0,len(tabs),4): await asyncio.gather(*[page(t) for t in tabs[i:i+4]])
    await ctx.close()
TABS=['diary','loved','jar','question','plans/coming','plans/been','plans/pizza','plans/watch','plans/books','me','pages','games','draw','moods','ruleta']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    await asyncio.gather(*[one(b,d,t,TABS) for d,t in [('iphone','dark'),('ipad','light'),('ipad-wide','dark')]]); await b.close()
asyncio.run(main())
