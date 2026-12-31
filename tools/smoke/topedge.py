# The phone colours its own status bar with one flat colour, so whatever fills the screen has to start in that colour at the top.
# Checks the top rows of pixels on each full-screen moment, on a scrolled page, and what colour the bar is told to take.
# Usage: python3 topedge.py APP_DIR OUT_DIR [devices...]
import sys, asyncio, io
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,797),'ipad':(820,1156),'ipad-wide':(1180,796)}
BG={'light':(248,245,240),'dark':(20,20,20)}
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
rgb=lambda s:tuple(int(float(x)) for x in s[s.index('(')+1:-1].split(',')[:3])
async def run(b,dn,theme):
  w,hh=DEV[dn]; tag=f'{dn}-{theme}'; errs=[]
  ctx=await b.new_context(viewport={'width':w,'height':hh},is_mobile=True,has_touch=True,service_workers='block',color_scheme=theme)
  await ctx.route('**/*',h)
  async def page(qs):
    p=await ctx.new_page(); p.on('pageerror',lambda e:errs.append(str(e)))
    await p.add_init_script("window.__bar=[];new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>n.className=='bar-paint'&&__bar.push(getComputedStyle(n).backgroundColor)))).observe(document,{childList:true,subtree:true})")
    await p.goto(f'http://app.test/?x{qs}#diary'); await p.wait_for_function("!document.querySelector('#splash')",timeout=9000); return p
  async def edge(p,name,want):
    global bad
    raw=await p.screenshot(path=str(OUT/f'{tag}-{name}.png')); im=Image.open(io.BytesIO(raw)).convert('RGB')
    off=max(max(abs(a-c) for a,c in zip(im.getpixel((x,y)),want)) for y in (0,4,8) for x in range(0,im.width,7))
    if off>4: bad+=1; print('FAIL',tag,name,'top is off the bar by',off)
  def bar(got,want,name):
    global bad
    if not got or max(abs(a-c) for a,c in zip(rgb(got[-1]),want))>1: bad+=1; print('FAIL',tag,name,'bar told',got[-3:],'want',want)
  p=await page('&miss'); await p.wait_for_selector('.ng-arrive.ng-stuck',timeout=9000); await p.wait_for_timeout(3500); await edge(p,'glass',BG[theme])
  await p.locator('.ng').tap(); await p.wait_for_timeout(2300); await edge(p,'glass-hug',BG[theme]); await p.close()
  p=await page('&recap'); await p.wait_for_timeout(1500); await p.add_style_tag(content='.snow{display:none}'); await p.evaluate("scrollTo(0,260)"); await p.wait_for_timeout(300)
  for cls,html in (('scrim',''),('sheet-backdrop',''),('ask-sheet-wrap on','<div class="ask-dim"></div>'),('ask on','')):
    await p.evaluate("([c,h])=>{const e=document.createElement('div');e.id='probe';e.className=c;e.innerHTML=h;document.body.append(e)}",[cls,html]); await p.wait_for_timeout(900)
    await edge(p,cls.split()[0],BG[theme]); await p.evaluate("document.querySelector('#probe').remove()")
  await p.evaluate("scrollTo(0,0)"); await p.locator('.rcard').click(); await p.wait_for_selector('.recap')
  for i in range(3):
    await p.wait_for_timeout(1300); c=rgb(await p.evaluate("getComputedStyle(document.querySelector('.rc-page.on')).outlineColor")); bar(await p.evaluate('__bar'),c,f'recap {i}'); await edge(p,f'recap{i}',c); await p.locator('.rc-next').click()
  # turning a page: the bar is told the new colour while the page is still fading to it, not after (it used to lag a third of a second)
  lag=await p.evaluate("""async()=>{const n=__bar.length,t=performance.now(),want=()=>getComputedStyle(document.querySelector('.rc-page.on')).outlineColor;document.querySelector('.rc-back').click();
    while(__bar.length===n&&performance.now()-t<3000) await new Promise(r=>setTimeout(r,5)); const dt=performance.now()-t; await new Promise(r=>setTimeout(r,1300)); return [dt,__bar.slice(n).every(c=>c===want()),getComputedStyle(document.querySelector('.recap')).backgroundColor===want()]}""")
  if lag[0]>260 or not lag[1] or not lag[2]: bad+=1; print('FAIL',tag,'bar and page turn together',lag)
  await p.locator('.rc-x').click(); await p.wait_for_timeout(700); bar(await p.evaluate('__bar'),BG[theme],'recap closed')
  if await p.locator('.bar-paint').count(): print('FAIL',tag,'strip left behind')
  await p.evaluate("import('./webgame.js').then(m=>m.startWebGame({kind:'arch'}))"); await p.wait_for_timeout(900); bar(await p.evaluate('__bar'),(169,221,251),'game'); await p.screenshot(path=str(OUT/f'{tag}-game.png'))
  await p.close()
  if errs: bad+=1; print('FAIL',tag,errs[:3])
  print(tag,'done'); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for d in sys.argv[3:] or DEV: await asyncio.gather(*[run(b,d,t) for t in ('light','dark')])
    await b.close(); print('PROBLEMS',bad) if bad else print('all good'); sys.exit(1 if bad else 0)
asyncio.run(main())
