# Smoke test: load the real app with stand-in data on iPhone (upright and on its side) and iPad, light and dark; visit every tab;
# report page errors and save screenshots. Usage: python3 smoke.py APP_DIR OUT_DIR [tabs...]
import sys, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
TABS=sys.argv[3:] or ['diary','loved','jar','question','plans','me','pages','games']
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True),
     'iphone-wide':dict(viewport={'width':844,'height':390},device_scale_factor=2,is_mobile=True,has_touch=True),
     'ipad':dict(viewport={'width':820,'height':1180},device_scale_factor=2,is_mobile=True,has_touch=True),
     'ipad-wide':dict(viewport={'width':1180,'height':820},device_scale_factor=1,is_mobile=True,has_touch=True)}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    bad=0
    for dn,dv in DEV.items():
      for theme in ('light','dark'):
        ctx=await b.new_context(**dv,service_workers='block',color_scheme=theme)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:m.type=='error' and 'favicon' not in m.text and errs.append(m.text))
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
        for t in TABS:
          await pg.goto(f'http://app.test/#{t}'); await pg.wait_for_timeout(2500)
          await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{t}.png'))
        print(dn,theme,'errors:',errs[:5] if errs else 'none'); bad+=len(errs)
        await ctx.close()
    await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
