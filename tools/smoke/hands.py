# Dame la mano, end to end: two pages (Shuen and Claudia) wired together, on each pair of devices, light and dark.
# Usage: python3 hands.py APP_DIR OUT_DIR
import sys, io, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
SIZE={'iphone':(390,844),'ipad':(820,1180),'ipad-wide':(1180,820)}
RUNS=[('iphone','iphone','light'),('iphone','ipad','dark'),('ipad','ipad-wide','light'),('ipad-wide','iphone','dark')]
async def h(route):
  u=route.request.url
  if 'cdn.jsdelivr.net' in u: return await route.fulfill(body=FAKE,content_type='text/javascript')
  if not u.startswith('http://app.test/'): return await route.fulfill(status=404,body='')
  path=u.split('http://app.test/',1)[1].split('?')[0].split('#')[0] or 'index.html'
  f=APP/path
  if path=='config.js': return await route.fulfill(body=CFG,content_type='text/javascript')
  if not f.exists(): return await route.fulfill(status=404,body='')
  await route.fulfill(body=f.read_bytes(),content_type=TYPES.get(f.suffix,'application/octet-stream'))
async def run(b,d1,d2,theme):
  tag=f'{d1}+{d2}-{theme}'; errs=[]
  ctx=await b.new_context(service_workers='block',color_scheme=theme,is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
  await ctx.route('**/*',h)
  async def page(d,q,tab):
    p=await ctx.new_page(); w,hh=SIZE[d]; await p.set_viewport_size({'width':w,'height':hh})
    p.on('pageerror',lambda e:errs.append(str(e))); p.on('console',lambda m:m.type=='error' and 'favicon' not in m.text and errs.append(m.text))
    await p.goto(f'http://app.test/?live{q}#{tab}'); await p.wait_for_timeout(2200)
    other='u-me' if 'her' in q else 'u-you'
    await p.evaluate("([o,t])=>{window.__presence={[o]:[{tab:t}]};window.__presSync()}",[other,'diary'])
    return p,await ctx.new_cdp_session(p)
  async def touch(c,kind,x=0,y=0): await c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y}]})
  A,ca=await page(d1,'','diary'); B,cb=await page(d2,'&as=her','question')   # she is on another page
  shot=lambda p,k: p.screenshot(path=str(OUT/f'{tag}-{k}.png'))
  say=lambda p: p.evaluate("document.querySelector('.hands:not(.out) .hd-say b')?.textContent||''")
  bubble=lambda p: p.evaluate("document.querySelector('.peek-stay:not(.out) .peek-bubble')?.textContent||''")
  # The phone colours its status bar from the page's own background, so the top row has to stay that colour.
  async def top(p):
    px=Image.open(io.BytesIO(await p.screenshot(clip={'x':0,'y':0,'width':SIZE['iphone'][0],'height':2}))).convert('RGB').getpixel((9,0))
    bg=await p.evaluate("getComputedStyle(document.querySelector('.hands')).backgroundColor.match(/\\d+/g).slice(0,3).map(Number)")
    return all(abs(a-b)<=2 for a,b in zip(px,bg))
  def ok(c,m):
    if not c: errs.append('FAIL '+m)
  await A.wait_for_timeout(1200)
  ok(await bubble(B)=='','she should not see him while on another page')
  # A tap still just wiggles.
  await A.locator('.peek-stay').tap(); await A.wait_for_timeout(150)
  ok(await A.evaluate("document.querySelector('.peek-stay').classList.contains('hop')") and not await say(A),'tap wiggles only')
  bx=await A.locator('.peek-stay').bounding_box(); x,y=bx['x']+bx['width']/2,bx['y']+bx['height']/2
  await touch(ca,'touchStart',x,y); await A.wait_for_timeout(1000)
  ok(await say(A)=='Esperando su mano…','press and hold opens it, still holding: '+await say(A))
  ok(await bubble(B)=='¿Me das la mano?','she is asked on her page'); await B.wait_for_timeout(500); await shot(B,'1-asked')
  w,hh=SIZE[d1]; await touch(ca,'touchMove',w*.45,hh*.42); await A.wait_for_timeout(200); await shot(A,'2-waiting')
  await B.locator('.peek-stay').tap(); await B.wait_for_timeout(500)
  ok(await say(B)=='Dame la mano','tapping the hand opens it for her: '+await say(B)); await shot(B,'3-her-side')
  w2,h2=SIZE[d2]; await touch(cb,'touchStart',w2*.75,h2*.6); await B.wait_for_timeout(700)
  ok(await say(A)=='Ahí estás' and await say(B)=='Ahí estás','both holding'); await shot(A,'4-apart')
  await touch(cb,'touchMove',w2*.45,h2*.42); await B.wait_for_timeout(1100)
  for p in (A,B): ok(await p.evaluate("getComputedStyle(document.querySelector('.hd-heart')).opacity")>'0.9','thumbs met')
  await shot(A,'5-met'); await A.wait_for_timeout(6200)
  ok(await top(A) and await top(B),'the top edge keeps the plain colour the status bar gets'); ok(await say(A)==await say(B)=='Así, cerquita','close: '+await say(A)+await say(B)); await shot(A,'6-close'); await shot(B,'6-close-her')
  await touch(ca,'touchEnd'); await A.wait_for_timeout(500)
  ok(await say(A)=='Todavía te siento','let go: '+await say(A)); ok(await say(B)=='Esperando su mano…','she waits: '+await say(B))
  await touch(ca,'touchStart',w*.5,hh*.5); await A.wait_for_timeout(500); ok(await say(A)!='Todavía te siento','can hold again'); await touch(ca,'touchEnd')
  await A.locator('.hd-x').tap(); await A.wait_for_timeout(700)
  ok(await A.locator('.hands').count()==0,'closes'); ok('Dame la mano' in (await A.locator('.secret-pop').inner_text()),'secret found')
  ok(await bubble(A)=='¿Me das la mano?','he is asked while she still has it open'); await shot(A,'7-after')
  # She drops off without a goodbye: his side stops asking. Then he leaves: hers closes by itself.
  await touch(cb,'touchEnd'); await B.evaluate("window.__presence={};window.__presSync()"); await B.wait_for_timeout(500)
  ok(await say(B)=='Se fue un ratito','told he left: '+await say(B)); await B.wait_for_timeout(4000)
  ok(await B.locator('.hands').count()==0,'closes when he is gone'); ok(await bubble(A)=='¡Aquí estoy! 👀','stops asking: '+await bubble(A))
  await A.evaluate("()=>window.scrollTo(0,0)"); print(tag,'errors:',errs or 'none'); await ctx.close(); return len(errs)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    n=await asyncio.gather(*[run(b,*r) for r in RUNS]); await b.close(); sys.exit(1 if sum(n) else 0)
if __name__=='__main__': asyncio.run(main())
