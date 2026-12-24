# Her replies show as a line under Today on Home, and tapping one goes to the page it's on (today, yesterday or older).
# Usage: python3 reply.py APP_DIR OUT_DIR
import sys, asyncio
from datetime import datetime, timezone
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
# one reply each on a page of yours from today, yesterday and five days ago (spaced out so they don't all pile up), then two in a row
FAKE+='''
db.entries.unshift({ id: 'mine0', author: ME, body: 'A page from just now', created_at: iso(now - 60e3) });
db.replies = new URLSearchParams(location.search).has('pile')
  ? [1, 2].map((i) => ({ id: 'p' + i, entry_id: 'mine0', author: YOU, body: 'Pile ' + i, created_at: iso(now - i * 1e3) }))
  : [{ id: 'mineR', entry_id: 'mine0', author: ME, body: 'My own reply', created_at: iso(now - 1e3) },
     { id: 'rr', entry_id: new URLSearchParams(location.search).get('on'), author: YOU, body: 'Jajaja te amo <b>, this made my whole day and I have so much more to say about it, bebé', created_at: iso(now - 2e3) }];
'''
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'ipad':(820,1180),'ipad-wide':(1180,820)}
# The stand-in pages are from "a few hours ago", so run in a timezone where it's mid-afternoon: just after midnight they'd land on yesterday.
off=min(14,15-datetime.now(timezone.utc).hour); TZ=f'Etc/GMT{-off:+d}'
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
        def check(name,ok,info=''):
          nonlocal bad
          if not ok: bad+=1
          print('ok  ' if ok else 'FAIL',dn,theme,name,info)
        for on,tab in (('mine0','diary'),('s2','diary'),('s4','pages')):
          await pg.goto(f'http://app.test/?on={on}#diary'); await pg.wait_for_timeout(2600)
          row=pg.locator('.act-row[data-go^="page/"]')
          txt=await row.all_inner_texts()
          check(f'{on} row',len(txt)==1 and 'Claudia replied to your page' in txt[0] and '<b>' in txt[0],txt)
          await row.first.scroll_into_view_if_needed()
          if on=='mine0': await pg.screenshot(path=str(OUT/f'{dn}-{theme}-row.png'))
          await row.first.click(); await pg.wait_for_timeout(1500)
          m=await pg.evaluate('''(id)=>{const r=document.querySelector(`article[data-entry="${id}"]`)?.getBoundingClientRect();return r&&{seen:r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth,top:Math.round(r.top),hash:location.hash,wide:document.documentElement.scrollWidth<=innerWidth}}''',on)
          check(f'{on} opens',bool(m) and m['seen'] and m['wide'] and m['hash']=='#'+tab,m)
          await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{on}.png'))
        await pg.goto('http://app.test/?pile#diary'); await pg.wait_for_timeout(2600)
        top=pg.locator('summary.pile-top',has_text='sent you 2 replies'); check('pile',await top.count()==1)
        await top.click(); await pg.wait_for_timeout(300)
        item=pg.locator('.pile-item[data-go="page/mine0"]'); check('pile items',await item.count()==2)
        await pg.screenshot(path=str(OUT/f'{dn}-{theme}-pile.png')); await item.first.click(); await pg.wait_for_timeout(1000)
        check('no errors',not errs,errs); await ctx.close()
    await asyncio.gather(*(run(dn,w,h_,t) for dn,(w,h_) in DEV.items() for t in ('light','dark')))
    await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
