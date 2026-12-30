# My mood: the eyes look down at "See our moods" when it opens, and a mood you pick keeps its face.
# Usage: python3 mood.py APP_DIR OUT_DIR [0|1]   (0: as Shuen, 1: as Claudia; both if left out)
import sys, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'iphone-small':(375,667),'ipad':(820,1180),'ipad-wide':(1180,820)}
bad=0
async def h(route):
  u=route.request.url
  if 'cdn.jsdelivr.net' in u: return await route.fulfill(body=FAKE,content_type='text/javascript')
  if not u.startswith('http://app.test/'): return await route.fulfill(status=404,body='')
  path=u.split('http://app.test/',1)[1].split('?')[0].split('#')[0] or 'index.html'
  if path=='config.js': return await route.fulfill(body=CFG,content_type='text/javascript')
  f=APP/path
  if not f.exists(): return await route.fulfill(status=404,body='')
  await route.fulfill(body=f.read_bytes(),content_type=TYPES.get(f.suffix,'application/octet-stream'))
async def run(b,dn,theme,me):
  tag=f"{dn}-{theme}-{'Claudia' if me else 'Shuen'}"; w,hh=DEV[dn]; errs=[]
  ctx=await b.new_context(viewport={'width':w,'height':hh},device_scale_factor=1,is_mobile=True,has_touch=True,service_workers='block',color_scheme=theme)
  await ctx.route('**/*',h); p=await ctx.new_page(); p.on('pageerror',lambda e:errs.append(str(e)))
  def ok(c,m,info=''):
    global bad
    if not c: bad+=1; print('FAIL',tag,m,info)
  await p.goto(f"http://app.test/?x&bed={'&as=her' if me else ''}#diary"); await p.wait_for_selector('.t-mood',timeout=9000); await p.wait_for_function("!document.querySelector('#splash')")
  # which mood's face is showing, by comparing the drawing with a fresh one of each
  face=lambda:p.evaluate("""async(k)=>{const {character}=await import('/characters.js'),el=document.createElement('div');
    const pic=h=>{el.innerHTML=h;el.querySelectorAll('.ch-eyes [style]').forEach(x=>x.removeAttribute('style'));return el.querySelector('.ch-eyes').innerHTML.replace(/\\b[a-z]+\\d+(?=[")])/g,'')};
    const now=pic(document.querySelector('.ms-char svg').outerHTML);
    return ['down',...[...document.querySelectorAll('.mood-sheet .chip')].map(c=>c.dataset.mood)].filter(m=>pic(character(k,m))===now)}""",'cloud' if me else 'arch')
  # on a very short phone (375 by 667) the character covers the lower moods, which this doesn't test, so press them directly there
  tap=lambda q:p.locator(q).dispatch_event('click') if dn=='iphone-small' else p.locator(q).tap(timeout=5000)
  open_=lambda:p.evaluate("document.querySelector('[data-action=open-mood]').click()")
  await open_(); await p.wait_for_timeout(600); f=await face(); ok(f==['down'],'opens looking down',f); await p.screenshot(path=str(OUT/f'{tag}-1-open.png'))
  await p.wait_for_timeout(2500); f=await face(); ok(f==['down'],'still looking down until you pick',f)
  for m in await p.evaluate("[...document.querySelectorAll('.mood-sheet .chip')].map(c=>c.dataset.mood)"):
    await tap(f'.mood-sheet .chip[data-mood={m}]'); await p.wait_for_timeout(120); f=await face(); ok(m in f,f'{m} shows',f)
  await tap('.mood-sheet .chip[data-mood=disconnected]'); await p.wait_for_timeout(4500); f=await face(); ok('disconnected' in f and 'down' not in f,'keeps the face',f); await p.screenshot(path=str(OUT/f'{tag}-2-picked.png'))
  await p.evaluate("document.querySelector('[data-action=close-mood]').click()"); await open_(); await p.wait_for_timeout(400); f=await face(); ok(f==['down'],'opened again, looks down',f)
  await tap('.mood-sheet .chip[data-mood=sad]'); await tap('.ms-save'); await p.wait_for_timeout(500); ok(not await p.locator('.mood-sheet').count(),'saves')
  await open_(); await p.wait_for_timeout(400); f=await face(); ok(f==['down'],'and after saving',f); ok(await p.locator('.mood-sheet .chip.on').get_attribute('data-mood')=='sad','the saved mood is picked')
  await tap('.ms-stats'); await p.wait_for_timeout(500); ok(await p.locator('.mood-pie,.moods-empty').count()>0,'See our moods opens')
  ok(not errs,'errors',errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    await asyncio.gather(*[run(b,d,t,me) for d in DEV for t in ('light','dark') for me in ((0,1) if len(sys.argv)<4 else (int(sys.argv[3]),))])
    await b.close()
  print('failures:',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
