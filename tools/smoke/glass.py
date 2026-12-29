# Nose on the glass: the hint, holding to send, finding them on Home, the hug back, and the ways it should stay out of the way.
# Usage: python3 glass.py APP_DIR OUT_DIR [devices...]
import sys, asyncio, time
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'iphone-small':(320,568),'ipad':(820,1180),'ipad-wide':(1180,820)}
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
  him,her=('Claudia','Shuen') if me else ('Shuen','Claudia'); kind='cloud' if me else 'arch'; q='&as=her' if me else ''; tag=f'{dn}-{theme}-{him}'
  w,hh=DEV[dn]; ctx=await b.new_context(viewport={'width':w,'height':hh},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block',color_scheme=theme)
  await ctx.route('**/*',h); errs=[]
  def ok(c,m,info=''):
    global bad
    if not c: bad+=1; print('FAIL',tag,m,info)
  async def page(qs,tab='diary'):
    p=await ctx.new_page(); p.on('pageerror',lambda e:errs.append(str(e))); p.on('console',lambda m:m.type=='error' and 'favicon' not in m.text and 'offline' not in m.text and errs.append(m.text))
    await p.goto(f'http://app.test/?x{qs}{q}#{tab}'); return p,await ctx.new_cdp_session(p)
  async def touch(c,k,x=0,y=0): await c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k=='touchEnd' else [{'x':x,'y':y}]})
  shot=lambda p,k:p.screenshot(path=str(OUT/f'{tag}-{k}.png'))
  sent=lambda p:p.evaluate("window.__sent.filter(s=>s[0]=='nudges').map(s=>s[1].message)")
  n=lambda p,s:p.locator(s).count()
  # sending
  p,c=await page('&bed='+('&her=happy' if theme=='dark' else ''))
  await p.wait_for_selector('.ng-tell',timeout=9000); await p.wait_for_timeout(600)
  ok(her in await p.evaluate("getComputedStyle(document.querySelector('.t-mood'),'::after').content"),'hint names them'); await shot(p,'1-hint')
  mid="document.querySelector('.t-mood').scrollIntoView({block:'center'})"; await p.evaluate(mid); await p.wait_for_timeout(200)   # clear of the tabs on a small phone
  bx=await p.locator('.t-mood').bounding_box(); x,y=bx['x']+bx['width']/2,bx['y']+bx['height']*.7
  await touch(c,'touchStart',x,y); await p.wait_for_timeout(700); await touch(c,'touchEnd'); await p.wait_for_timeout(900)
  ok(not await sent(p) and not await n(p,'.ng') and not await n(p,'.mood-sheet'),'letting go early sends nothing')
  await touch(c,'touchStart',x,y); await p.wait_for_selector('.ng-stuck',timeout=4000); await touch(c,'touchMove',x,y+120); await p.wait_for_timeout(300)
  ok(await sent(p)==['te extraña 🥺'],'sent once',await sent(p)); ok(not await n(p,'.ptr'),'no pull to refresh'); await touch(c,'touchEnd')
  await p.wait_for_timeout(3900); await shot(p,'2-sending'); await p.wait_for_selector('.toast',timeout=5000)
  ok(' '.join((await p.locator('.toast-card').inner_text()).split())==f'{her} will find you on the glass 🥺','says it went, on a card'); await p.wait_for_timeout(350); await shot(p,'2-went'); ok(not await n(p,'.ng') and not await n(p,'.mood-sheet'),'cleared away')
  await p.wait_for_selector('.secret-pop',timeout=6000); ok('Nose on the glass' in await p.locator('.secret-pop').inner_text(),'secret'); await p.wait_for_timeout(4000)
  await p.locator('.t-mood').tap(); await p.wait_for_timeout(300); ok(await n(p,'.mood-sheet')==1,'a tap still opens moods')
  await p.evaluate("([a])=>window.__fakeIn('nudges',{id:'z1',author:a,message:'te extraña 🥺'})",['u-me' if me else 'u-you']); await p.wait_for_timeout(1500)
  ok(not await n(p,'.ng'),'waits while moods are open'); await p.evaluate("document.querySelector('[data-action=close-mood]').click()"); await p.wait_for_selector('.ng-arrive',timeout=4000); ok(True,'')
  await p.close()
  # finding them
  p,c=await page('&miss'); await p.wait_for_selector('.ng-arrive.ng-stuck',timeout=9000); await p.wait_for_timeout(4200); await shot(p,'3-found')
  ok(await n(p,'.ng-'+('arch' if me else 'cloud'))==1,'the right one'); ok(await p.locator('.ng-tip').inner_text()==f'Tap to pull {her} in','tip'); ok(not await n(p,'.ng-tell'),'no hint over it')
  await p.locator('.ng').tap(); await p.wait_for_timeout(2300); await shot(p,'4-hug'); await p.wait_for_timeout(3300)
  ok(await sent(p)==['pulled you in for a hug 🤗'],'tells them',await sent(p)); ok(not await n(p,'.ng'),'gone after')
  await p.evaluate("history.replaceState(null,'','#jar');dispatchEvent(new HashChangeEvent('hashchange'))"); await p.wait_for_timeout(500)
  await p.evaluate("history.replaceState(null,'','#diary');dispatchEvent(new HashChangeEvent('hashchange'))"); await p.wait_for_timeout(1800); ok(not await n(p,'.ng'),'stays gone'); await p.close()
  # they pull you in, and arriving live on another page
  p,c=await page(f'&bed=&pulled={int(time.time()*1000)-60000}'); await p.wait_for_selector('.toast-card',timeout=9000); await p.wait_for_timeout(400); await shot(p,'5-pulled')
  ok(await p.locator('.toast-card .tc-text span').inner_text()=='pulled you in for a hug','told'); await p.reload(); await p.wait_for_timeout(5000); ok(not await n(p,'.toast-card'),'told once')
  await p.evaluate("([a])=>window.__fakeIn('nudges',{author:a,message:'te echa de menos 🥺'})",['u-me' if me else 'u-you']); await p.wait_for_selector('.ng-arrive.ng-stuck',timeout=5000); ok(True,''); await p.close()
  p,c=await page('','jar'); await p.wait_for_timeout(3500); await p.evaluate("([a])=>window.__fakeIn('nudges',{author:a,message:'te extraña 🥺'})",['u-me' if me else 'u-you']); await p.wait_for_timeout(500)
  ok(await p.locator('.toast-card .tc-text span').inner_text()=='te extraña' and not await n(p,'.ng'),'a card on other pages'); await shot(p,'6-elsewhere'); await p.close()
  # it didn't send
  p,c=await page('&nosend'); await p.wait_for_selector('.t-mood'); await p.wait_for_function("!document.querySelector('#splash')"); await p.evaluate(mid); await p.wait_for_timeout(500); await touch(c,'touchStart',x,y); await p.wait_for_selector('.ng-stuck',timeout=4000); await touch(c,'touchEnd')
  await p.wait_for_selector('.toast',timeout=9000); ok('didn’t send' in await p.locator('.toast').inner_text(),'owns up when it fails'); await p.close()
  ok(not errs,'errors',errs[:3]); print(tag,'done'); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); jobs=[(d,t,m) for d in (sys.argv[3:] or DEV) for t,m in (('light',0),('dark',1))]
    for i in range(0,len(jobs),2): await asyncio.gather(*(run(b,*j) for j in jobs[i:i+2]))
    await b.close(); print('failures:',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
