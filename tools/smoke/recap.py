# Nuestro 2026: opens the recap from Home on each device and theme, checks what it says against the stand-in data, taps through every
# page, and checks when the card shows. Usage: python3 recap.py APP_DIR OUT_DIR
import sys, asyncio, re
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
src=(Path(__file__).parent/'smoke.py').read_text(); exec(src[src.index('FAKE='):src.index('async def main')])
bad=[]
def check(ok,msg):
  if not ok: bad.append(msg); print('FAIL',msg)
async def page(b,dn,theme,day,errs,query,broken=False):
  ctx=await b.new_context(**DEV[dn],service_workers='block',color_scheme=theme,timezone_id='Asia/Hong_Kong'); pg=await ctx.new_page()
  pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.add_init_script("{const D=Date,o=new D('%s').getTime()-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o+(window.__skip||0))}static now(){return D.now()+o+(window.__skip||0)}}}"%day)
  async def h(route):
    u=route.request.url
    if 'cdn.jsdelivr.net' in u: return await route.fulfill(body=FAKE.replace("function q(table) {","function q(table) { if (table === 'nudges' && window.__cut) throw new Error('offline');") if broken else FAKE,content_type='text/javascript')
    if not u.startswith('http://app.test/'): return await route.fulfill(status=404,body='')
    path=u.split('http://app.test/',1)[1].split('?')[0].split('#')[0] or 'index.html'
    if path=='config.js': return await route.fulfill(body=CFG,content_type='text/javascript')
    f=APP/path
    if not f.exists(): return await route.fulfill(status=404,body='')
    await route.fulfill(body=f.read_bytes(),content_type=TYPES.get(f.suffix,'application/octet-stream'))
  await pg.route('**/*',h); await pg.goto('http://app.test/?'+query); await pg.wait_for_selector('.view-diary'); await pg.wait_for_timeout(900); return ctx,pg
async def full(b,dn,theme):
  errs=[]; n=f'{dn} {theme}'; ctx,pg=await page(b,dn,theme,'2026-12-31T21:00:00+08:00',errs,'went&kisses=1300,1100&grumps=2,5')
  await pg.screenshot(path=str(OUT/f'{dn}-{theme}-home.png'))
  hit=await pg.evaluate("(()=>{const r=document.querySelector('.rcard').getBoundingClientRect();return [[.1,.5],[.5,.5],[.97,.5],[.9,.9]].every(([x,y])=>document.elementFromPoint(r.x+r.width*x,r.y+r.height*y)?.closest('.rcard'))})()")
  check(hit,n+' card covered'); check(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),n+' home wide')
  await pg.locator('.rcard').click(); await pg.wait_for_selector('.recap .rc-page.on'); seen={}
  # measured in the page once the animations have started, a few frames apart, so a busy computer can't fake or hide the movement
  a,z=await pg.evaluate("""async()=>{const at=()=>[...document.querySelectorAll('.rc-page.on .drop')].map(e=>{const m=new DOMMatrix(getComputedStyle(e).transform);return [m.e,m.f]});await Promise.all([...document.querySelectorAll('.rc-page.on .drop')].flatMap(e=>e.getAnimations()).map(x=>x.ready));const a=at(),t0=document.timeline.currentTime;
    while(document.timeline.currentTime-t0<200) await new Promise(requestAnimationFrame); return [a,at()]}""")
  check(len(a)>9 and all(p[0]==q[0] for p,q in zip(a,z)) and sum(q[1]>p[1] for p,q in zip(a,z))>len(a)*.7,f'{n} confetti falls straight down {sum(q[1]>p[1] for p,q in zip(a,z))} of {len(a)}')
  for i in range(7):
    await pg.wait_for_timeout(1150); s=pg.locator('.rc-page.on'); id=await s.get_attribute('data-id'); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{id}.png'))
    fit=await s.evaluate("s=>{const t=s.querySelector('.rc-text'),l=t.lastElementChild.getBoundingClientRect(),a=s.querySelector('.rc-art').getBoundingClientRect();return innerWidth>=innerHeight?l.bottom<=innerHeight&&t.getBoundingClientRect().top>=0:l.bottom<=a.top+2}"); check(fit,f'{n} {id} words do not fit')
    seen[id]=await s.locator('.rc-text').inner_text()
    if id=='uvas':
      # the countdown: fits at its widest, holds the grapes until midnight, then lets go by itself
      big=s.locator('.rc-big'); clear="s=>{const r=[...s.querySelectorAll('.rc-big i')].map(e=>e.getBoundingClientRect()),x=document.querySelector('.rc-x').getBoundingClientRect(),a=s.querySelector('.rc-art').getBoundingClientRect(),t=s.querySelector('.rc-text').lastElementChild.getBoundingClientRect();return r.every(q=>q.left>=0&&q.top>=0&&(q.right<x.left||q.top>x.bottom))&&(innerWidth>=innerHeight?r.every(q=>q.right<=a.left)&&t.bottom<innerHeight:t.bottom<=a.top+2)}"
      for name,at,want in (('long','T13:00:00',r'1[01]:\d\d:\d\d'),('hour','T23:20:00',r'(40|39):\d\d'),('ten','T23:59:52.500',r'\d')):
        await pg.evaluate("t=>{window.__skip=(window.__skip||0)+ +new Date('2026-12-31'+t+'+08:00')-Date.now()}",at); await pg.wait_for_timeout(450); t=(await big.inner_text()).replace('\n',''); check(re.fullmatch(want,t),f'{n} countdown {name} {t!r}'); check(await s.evaluate(clear),f'{n} countdown {name} does not fit'); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-count-{name}.png'))
        if name=='hour': await s.locator('button.rc-tap').click(); check(await s.locator('.gone').count()==0 and await s.locator('.rc-tip').inner_text()=='Not yet!',n+' grapes wait')
      bells=await pg.evaluate("""async()=>{const mid=+new Date(2027,0,1),b=document.querySelector('.rc-page.on .rc-big'),o=[];let was='';const go=performance.now();while(performance.now()-go<16000){const t=b.textContent;if(t!==was&&t.includes('/')){o.push([t,Date.now()-mid,document.querySelectorAll('.rc-page.on .grape.gone').length])}was=t;if(o.length===3)break;await new Promise(r=>setTimeout(r,20))}return o}""")
      check([x[0] for x in bells]==['1/12','2/12','3/12'] and all(0<=x[1]-3000*k<450 and x[2]==2*k+2 for k,x in enumerate(bells)),f'{n} bells {bells}'); await s.locator('button.rc-tap').click(); check(await s.locator('.gone').count()==6,n+' taps leave the bells alone'); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-count-bell.png'))
      await pg.evaluate("window.__skip+=+new Date(2027,0,1)+33200-Date.now()"); await pg.wait_for_timeout(500); check((await big.inner_text()).replace('\n','')=='12/12' and await s.evaluate(clear),n+' last bell fits'); await pg.wait_for_timeout(2700); check('Feliz' in await s.inner_text(),n+' feliz after the bells'); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-count-end.png'))
      await pg.evaluate("window.__skip+=60000"); [await pg.locator('.rc-next').click(), await pg.wait_for_timeout(900), await pg.locator('.rc-next').click(), await pg.wait_for_timeout(900)]   # Again: back to eating them by tapping
      while await pg.locator('.rc-page.on').get_attribute('data-id')!='uvas': await pg.locator('.rc-next').click(); await pg.wait_for_timeout(1000)
      check(await s.locator('.gone').count()==0 and (await big.inner_text())=='12',n+' again, by tapping')
    if id!='capsula' and await s.locator('button.rc-tap').count():
      for k in range({'uvas':12,'pizza':5,'dates':3}.get(id,2)): await s.locator('button.rc-tap').click(); await pg.wait_for_timeout(430 if id=='dates' else 130)
      if id=='grumpy':
        await pg.wait_for_timeout(1300)
        clear=await s.evaluate("s=>{const m=s.querySelector('.medal .ros path:nth-of-type(2)').getBoundingClientRect(),w=s.querySelector('.medal').closest('.who').querySelectorAll('.ch-eyes circle, .ch-eyes path');return m.width<w[0].closest('.who').getBoundingClientRect().width*.25&&[...w].every(e=>{const r=e.getBoundingClientRect();return r.right<=m.left||r.left>=m.right||r.bottom<=m.top+1||r.top>=m.bottom})}"); check(clear,n+' medal clear of the face')
      if id=='uvas': check(await s.locator('.bunch').count()==2 and await s.locator('.grape:not(.gone)').count()==0 and await s.locator('.grape').count()==24,n+' twelve each')
      await pg.wait_for_timeout(1100); seen[id]+='|'+await s.locator('.rc-text').inner_text()+'|'+await s.locator('.rc-tip').inner_text(); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{id}-tapped.png'))
    if i<6: await pg.locator('.rc-next').click()
  for id,want in dict(dates='8.*30 August.*21 September: 3 dates.*jail.*4 of 8',pizza="Forno Rosso.*4.5 out of 5.*Luigi’s came last with 2,.*All gone",besitos='2400.*18 December.*Shuen is ahead by 200',grumpy='Claudia, of course.*5 times.*Shuen managed only 2',uvas='2027.*Feliz').items():
    check(re.search(want,seen.get(id,''),re.S),f'{n} {id}: {seen.get(id)!r}')
  check('Made-up' not in str(seen),n+' says made up')
  await pg.locator('.rc-x').click(); await pg.wait_for_timeout(200); check(await pg.locator('.recap').count()==0 and await pg.locator('.rcard').count()==1,n+' closes'); check(not errs,f'{n} {errs[:3]}'); print(n,'done'); await ctx.close()
async def edge(b,name,day,query,f,broken=False):
  errs=[]; ctx,pg=await page(b,'iphone','light',day,errs,query,broken); await f(pg); check(not errs,f'{name} {errs[:3]}'); print(name,'done'); await ctx.close()
NYE='2026-12-31T09:00:00+08:00'
async def hidden(pg): check(await pg.locator('.rcard').count()==0,'card should be hidden')
async def shown(pg): check(await pg.locator('.rcard').count()==1,'card should show')
def grump(want):
  async def f(pg):
    await pg.locator('.rcard').click(); s=pg.locator('[data-id=grumpy]'); await s.wait_for()
    while await pg.locator('.rc-page.on').get_attribute('data-id')!='grumpy': await pg.locator('.rc-next').click(); await pg.wait_for_timeout(900)
    for _ in range(3): await s.locator('button.rc-tap').click(); await pg.wait_for_timeout(300)
    await pg.wait_for_timeout(1300); t=await s.inner_text(); check(want in t,f'{want}: {t!r}'); await pg.screenshot(path=str(OUT/f'grumpy-{want[:6].strip()}.png'))
  return f
async def empty(pg): await pg.locator('.rcard').click(); await pg.wait_for_selector('.recap'); ids=await pg.evaluate("[...document.querySelectorAll('.rc-page')].map(s=>s.dataset.id).join()"); check(ids=='cover,uvas,capsula',ids)
async def offline(pg): await pg.evaluate('window.__cut=1'); await pg.locator('.rcard').click(); await pg.wait_for_timeout(400); check(await pg.locator('.recap').count()==0 and 'Check your signal' in await pg.locator('.toast').inner_text() and await pg.locator('.opening').count()==0,'offline')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    await asyncio.gather(*[full(b,d,t) for d in ('iphone','ipad','ipad-wide') for t in ('light','dark')])
    await asyncio.gather(edge(b,'dec 30','2026-12-30T23:58:00+08:00','',hidden),edge(b,'dec 31','2026-12-31T00:01:00+08:00','',shown),edge(b,'jan 7','2027-01-07T23:50:00+08:00','',shown),edge(b,'jan 8','2027-01-08T00:01:00+08:00','',hidden),
      edge(b,'tie',NYE,'kisses=2,2&grumps=3,3',grump('It’s a tie')),edge(b,'nobody',NYE,'grumps=0,0',grump('Nobody. Not once')),edge(b,'empty',NYE,'nopizza&kisses=0,0',empty),edge(b,'offline',NYE,'',offline,True),edge(b,'claudia',NYE,'as=her&grumps=1,0',grump('Shuen, of course')))
    await b.close(); print('PROBLEMS',bad) if bad else print('all good'); sys.exit(1 if bad else 0)
asyncio.run(main())
