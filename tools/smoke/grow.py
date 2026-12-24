# The reply box on Home and the question of the day box grow with the text, on iPhone and iPad, light and dark.
# Usage: python3 grow.py APP_DIR OUT_DIR
import sys, asyncio
from datetime import datetime, timezone
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'ipad':(820,1180),'ipad-wide':(1180,820)}
# The stand-in pages are from "a few hours ago", so run in a timezone where it's mid-afternoon: just after midnight they'd land on yesterday.
off=min(14,15-datetime.now(timezone.utc).hour); TZ=f'Etc/GMT{-off:+d}'
LONG="Especially when we're talking about more serious stuff, when we're feeling disconnected, or I don't know if fighting is the right word but you know those moments. "*3+'gypq'
# Room above the first line and below the last one, whether anything is cut off, and whether the box is on screen and clear of the next card.
MEASURE='''(ta)=>{const c=getComputedStyle(ta),r=ta.getBoundingClientRect(),card=ta.closest('article,.answer'),k=card.getBoundingClientRect();
 const hit=[...card.parentElement.children].filter(e=>e!==card&&e.matches('article,.answer,.day-fold')).some(e=>{const q=e.getBoundingClientRect();return q.height&&q.left<k.right-1&&q.right>k.left+1&&q.top<k.bottom-1&&q.bottom>k.top+1});
 return {h:Math.round(r.height),top:parseFloat(c.paddingTop),bottom:parseFloat(c.paddingBottom),cut:ta.scrollHeight-ta.clientHeight,seen:r.bottom<=innerHeight+1,inCard:r.bottom<=k.bottom,hit,y:scrollY}}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); bad=0
    async def run(dn,w,h_,theme):
        nonlocal bad
        ctx=await b.new_context(viewport={'width':w,'height':h_},device_scale_factor=1,is_mobile=True,has_touch=True,service_workers='block',color_scheme=theme,timezone_id=TZ)
        pg=await ctx.new_page(); errs=[]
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
        await pg.route('**/*',h)
        def check(name,ok,info):
          nonlocal bad
          if not ok: bad+=1
          print('ok  ' if ok else 'FAIL',dn,theme,name,info)
        async def grow(name,sel):
          ta=pg.locator(sel).first
          await ta.click(); await pg.wait_for_timeout(500)
          m0=await ta.evaluate(MEASURE); await ta.press_sequentially(LONG); await pg.wait_for_timeout(200)
          m=await ta.evaluate(MEASURE)
          check(name,m['h']>m0['h'] and m['cut']<=0 and min(m['top'],m['bottom'])>=12 and m['seen'] and m['inCard'] and not m['hit'],{'from':m0['h'],**m})
          await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{name}.png'))
          return ta,m0,m
        await pg.goto('http://app.test/#question'); await pg.wait_for_timeout(2000)
        ta,m0,m=await grow('answer','.answer textarea')
        await pg.locator('form[data-form=answer] .btn').click(); await pg.wait_for_timeout(500)
        await pg.locator('[data-action=edit-answer]').first.click(); await pg.wait_for_timeout(300)
        e=await pg.locator('.answer textarea').first.evaluate(MEASURE)
        check('answer reopened',e['h']==m['h'] and e['cut']<=0,e)
        await pg.goto('http://app.test/#diary'); await pg.reload(); await pg.wait_for_timeout(2000)
        # a card is opened by press and hold, or by its reaction
        await pg.evaluate("()=>document.querySelector('article[data-entry] [data-action=open-react]').click()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT/f'{dn}-{theme}-react.png'))
        await pg.evaluate("()=>document.querySelector('[data-action=reply-from-react]').click()"); await pg.wait_for_timeout(500)
        ta,m0,m=await grow('reply','.line-form textarea')
        await ta.fill('short'); s=await ta.evaluate(MEASURE); check('reply shrinks',s['h']==m0['h'],s)
        await ta.fill('Enter sends this'); await ta.press('Enter'); await pg.wait_for_timeout(500)
        v=await pg.locator('.line-form textarea').first.input_value(); n=await pg.locator('article',has_text='Enter sends this').count()
        check('enter sends once',v=='' and n==1,(v,n))
        if errs: check('no errors',False,errs)
        await ctx.close()
    await asyncio.gather(*(run(dn,w,h_,t) for dn,(w,h_) in DEV.items() for t in ('light','dark')))
    await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
