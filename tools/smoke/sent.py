# The cards for what your partner sends you (besito, besitos, hug, snack, notita): right words, face and picture, on screen, clear of the tabs, and gone by themselves or on a tap.
# Usage: python3 sent.py APP_DIR OUT_DIR [devices...]
import sys, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'iphone-small':(320,568),'ipad':(820,1180),'ipad-wide':(1180,820)}
LONG='Hace mucho frío hoy, ponte la chaqueta <b>gorda</b> y no te olvides de la bufanda, que luego te pones malito y me preocupo muchísimo por ti, mi amor'
SENDS=[('besito',None,'te mandó un besito'),('besitos',None,'te mandó 2 besitos'),('hug','sent you a hug 🤗','sent you a hug'),('snack','sent you a snack 🍪','sent you a snack'),('notita','Ponte la chaqueta','Ponte la chaqueta'),('long',LONG,LONG)]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); bad=0
    for dn,(w,h_) in DEV.items():
      if sys.argv[3:] and dn not in sys.argv[3:]: continue
      for theme in ('light','dark'):
        for me in ('','as=her'):
          ctx=await b.new_context(viewport={'width':w,'height':h_},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block',color_scheme=theme)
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
            body=f.read_bytes()
            if path=='app.js': body+=b'\nwindow.__in = (id, message) => besitoIn({ id, message, author: partnerId(), created_at: new Date().toISOString() }); window.__flash = flash;'
            await route.fulfill(body=body,content_type=TYPES.get(f.suffix,'application/octet-stream'))
          await pg.route('**/*',h)
          def check(name,ok,info=''):
            nonlocal bad
            if not ok: bad+=1; print('FAIL',dn,theme,me,name,info)
          await pg.goto(f'http://app.test/?{me}#diary')
          try: await pg.wait_for_function('!!window.__in', timeout=8000)
          except Exception: print('did not load', dn, errs); sys.exit(1)
          await pg.wait_for_timeout(1500)
          for i,(name,msg,words) in enumerate(SENDS):
            await pg.evaluate('([i,m])=>window.__in("sent"+i,m)',[i,msg]); await pg.wait_for_timeout(600)
            r=await pg.evaluate('''()=>{const t=document.querySelector('.toast-card');if(!t)return null;const b=t.getBoundingClientRect(),nav=document.querySelector('.pad nav')?.getBoundingClientRect();
              return {n:document.querySelectorAll('.toast').length,line:t.querySelector('.tc-text span').textContent,art:!!t.querySelector('.tc-art'),face:!!t.querySelector('.tc-face svg'),kind:t.querySelector('.tc-face').className,who:t.querySelector('b').textContent,l:b.left,r:b.right,t:b.top,b:b.bottom,nav:nav?[nav.left,nav.top,nav.right,nav.bottom]:null}}''')
            check(name,r and r['n']==1 and r['line']==words and r['face'] and r['art']==(name not in('notita','long')),r)
            if r:
              check(name+' on screen',r['l']>=8 and r['r']<=w-8 and r['t']>=0 and r['b']<=h_,r)
              n=r['nav']; check(name+' clear of tabs',not n or r['r']<=n[0] or r['l']>=n[2] or r['b']<=n[1] or r['t']>=n[3],r)
              if name=='hug': check('who',r['kind']==('tc-face tc-arch' if me else 'tc-face tc-cloud'),r); print(dn,theme,r['who'],r['nav'],r['t'])
            await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{me[-3:]}-{name}.png'))
          await pg.evaluate('window.__in("y",null)'); await pg.wait_for_timeout(450); await pg.locator('.toast-card').click(timeout=2000); check('tap closes',await pg.locator('.toast').count()==0)
          await pg.evaluate('window.__in("z",null)'); await pg.wait_for_timeout(3100); check('leaves by itself',await pg.locator('.toast').count()==0)
          await pg.evaluate('window.__flash("Settled")'); await pg.wait_for_timeout(100); check('plain pill stays plain',await pg.locator('.toast-card').count()==0 and await pg.locator('.toast').inner_text()=='Settled')
          check('errors',not errs,errs[:3]); await ctx.close()
    await b.close(); print('failures:',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
