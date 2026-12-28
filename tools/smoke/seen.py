# "Seen" under your own pages, and marking your partner's pages as seen once they've been on screen.
# Usage: python3 seen.py APP_DIR OUT_DIR
import sys, asyncio
from datetime import datetime, timezone
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
FAKE+='''
{ const long = 'A long page. '.repeat(400);
  db.entries = [{ id: 'mSeen', author: ME, body: 'Dear bebé, this one was opened', created_at: iso(now - 60e3) },
    { id: 'mNot', author: ME, body: 'This one was not opened yet', created_at: iso(now - 120e3) },
    { id: 'mReact', author: ME, body: 'This one only has a reaction', created_at: iso(now - 180e3) },
    { id: 'mReply', author: ME, body: 'This one only has a reply', created_at: iso(now - 240e3) },
    { id: 'hers', author: YOU, body: 'Your partner wrote this', created_at: iso(now - 300e3) },
    { id: 'hersLong', author: YOU, body: long, created_at: iso(now - 360e3) },
    { id: 'hersLast', author: YOU, body: 'And this is far below', created_at: iso(now - 420e3) },
    { id: 'hersLetter', author: YOU, body: 'secret', open_at: iso(now + 5 * d), created_at: iso(now - 430e3) }];
  db.reactions = [{ entry_id: 'mReact', author: YOU, emoji: '❤️' }];
  db.replies = [{ id: 'q1', entry_id: 'mReply', author: YOU, body: 'jaja', created_at: iso(now) }, { id: 'q2', entry_id: 'mNot', author: ME, body: 'my own reply', created_at: iso(now) }];
  db.nudges = []; db.doodles = [];
  db.profiles[0].secrets = ['hold', 'swipe']; db.profiles[1].secrets = ['hold', 'page:mSeen']; }
'''
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'ipad':(820,1180),'ipad-wide':(1180,820)}
off=min(14,15-datetime.now(timezone.utc).hour); TZ=f'Etc/GMT{-off:+d}'   # mid-afternoon, so the sample pages are all from today
LAST='''()=>{const u=(window.__updates||[]).filter(([t,r])=>t==='profiles'&&r.secrets);return u.length?u[u.length-1][1].secrets:[]}'''
SHOW='''(id)=>{const el=document.querySelector(`article[data-entry="${id}"]`);el.scrollIntoView({block:'center'});}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); bad=0
    async def run(dn,w,h_,theme):
        nonlocal bad
        ctx=await b.new_context(viewport={'width':w,'height':h_},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block',color_scheme=theme,timezone_id=TZ)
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
          print('ok  ' if ok else 'FAIL',dn,theme,name,'' if ok else info)
        await pg.goto('http://app.test/#diary'); await pg.wait_for_timeout(2800)
        ids=await pg.evaluate("()=>[...document.querySelectorAll('article:has(.seen)')].map((a)=>a.dataset.entry).sort()")
        check('Seen only on opened pages of yours',ids==['mReact','mReply','mSeen'],ids)
        await pg.evaluate(SHOW,'mSeen'); await pg.wait_for_timeout(400); await pg.screenshot(path=str(OUT/f'{dn}-{theme}.png'))
        await pg.evaluate(SHOW,'hers'); await pg.wait_for_timeout(2000)
        got=await pg.evaluate(LAST)
        check('their page is marked','page:hers' in got,got)
        check('secrets kept','hold' in got and 'swipe' in got,got)
        check('none of yours, no sealed letter',not any(k.startswith('page:m') or k=='page:hersLetter' for k in got),got)
        below=await pg.evaluate("()=>document.querySelector('article[data-entry=hersLast]').getBoundingClientRect().top>innerHeight")
        if below: check('not marked before it is on screen','page:hersLast' not in got,got)
        await pg.evaluate(SHOW,'hersLast'); await pg.wait_for_timeout(2000)
        got=await pg.evaluate(LAST); check('marked once scrolled to','page:hersLast' in got,got)
        await pg.evaluate(SHOW,'hersLong'); await pg.wait_for_timeout(2000)
        got=await pg.evaluate(LAST); check('a page taller than the screen counts','page:hersLong' in got and 'page:hers' in got,got)
        n=await pg.evaluate("()=>(window.__updates||[]).length"); await pg.wait_for_timeout(3000)
        check('then it goes quiet',n==await pg.evaluate("()=>(window.__updates||[]).length"))
        check('Settings still counts only secrets',await pg.evaluate("()=>JSON.parse(localStorage.getItem('us-secrets-u-me')).length>2"))
        await pg.goto('http://app.test/#me'); await pg.wait_for_timeout(1500)
        t=await pg.evaluate("()=>document.body.innerText.match(/(\\d+) of (\\d+)/)?.[0]"); check('secrets number',bool(t) and int(t.split()[0])<=6,t)
        check('no errors',not errs,errs); await ctx.close()
    await asyncio.gather(*(run(dn,w,h_,t) for dn,(w,h_) in DEV.items() for t in ('light','dark')))
    await b.close(); print('failures:',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
