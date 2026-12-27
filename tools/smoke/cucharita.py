# Cucharita: holding the moon to get into bed, the other one joining, the late night, the morning kiss, getting up, and the ways it should stay out of the way.
# Usage: python3 cucharita.py APP_DIR OUT_DIR [devices...] [+night +second +morning +woken +live +bar +edges +cards]
import sys, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'iphone-small':(320,568),'iphone-wide':(844,390),'ipad':(820,1180),'ipad-wide':(1180,820)}
PARTS=[a[1:] for a in sys.argv[3:] if a[0]=='+']   # +night +morning … runs only those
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
BED,JOIN,KISS,UP='se fue a la camita 🌙','se metió en la camita contigo 🥄','te dejó un besito en la frente 💋','se levantó ☀️'
# Moves the app's clock to a time on the evening of Dec 20 (or the morning after), and lets it be moved on later with __skip(ms).
CLOCK="""(()=>{const R=Date;let off=new R('%s').getTime()-R.now();const N=()=>R.now()+off;window.__skip=(ms)=>{off+=ms};
  window.Date=class extends R{constructor(...a){a.length?super(...a):super(N())}static now(){return N()}};})()"""
async def run(b,dn,theme,me):
  him,her=('Claudia','Shuen') if me else ('Shuen','Claudia'); q='&as=her' if me else ''; tag=f'{dn}-{theme}-{him}'; you='u-me' if me else 'u-you'
  w,hh=DEV[dn]; errs=[]
  def ok(c,m,info=''):
    global bad
    if not c: bad+=1; print('FAIL',tag,m,info)
  ctxs=[]
  async def page(qs,at,tab='diary',clear=True):
    c=await b.new_context(viewport={'width':w,'height':hh},device_scale_factor=1.5,is_mobile=True,has_touch=True,service_workers='block',color_scheme=theme,timezone_id='Asia/Hong_Kong'); ctxs.append(c)
    await c.route('**/*',h); await c.add_init_script(CLOCK%at)
    # everything already found, so the hints and secret popups of other features don't cover the bed
    p=await c.new_page(); p.on('pageerror',lambda e:errs.append(str(e))); p.on('console',lambda m:m.type=='error' and 'favicon' not in m.text and 'offline' not in m.text and errs.append(m.text))
    await p.goto(f'http://app.test/?{qs}{q}#{tab}'); await p.wait_for_selector('.view'); await p.wait_for_function("!document.querySelector('#splash')"); return p,await c.new_cdp_session(p)
  async def touch(c,k,x=0,y=0): await c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k=='touchEnd' else [{'x':x,'y':y}]})
  async def hold(p,c,sel,ms,frac=.5):
    await p.locator(sel).scroll_into_view_if_needed(); bx=await p.locator(sel).bounding_box(); x,y=bx['x']+min(bx['width']/2,150),bx['y']+bx['height']*frac
    await touch(c,'touchStart',x,y); await p.wait_for_timeout(ms); await touch(c,'touchEnd')
  shot=lambda p,k:p.screenshot(path=str(OUT/f'{tag}-{k}.png'))
  sent=lambda p:p.evaluate("window.__sent.filter(s=>s[0]=='nudges').map(s=>s[1].message)")
  sub=lambda p:p.locator('.panel-top .panel-sub').first.inner_text()
  n=lambda p,s:p.locator(s).count()
  arrive=lambda p,m:p.evaluate("([a,m])=>window.__fakeIn('nudges',{author:a,message:m})",[you,m])
  dark=lambda p:p.evaluate("document.documentElement.dataset.theme")
  E,L,M='2026-12-20T22:00:00+08:00','2026-12-21T03:10:00+08:00','2026-12-21T07:30:00+08:00'
  async def night():
    p,c=await page('bed=',E); ok(await n(p,'.cu-moon')==1,'the moon is out'); await p.wait_for_timeout(500); await shot(p,'1-moon')
    await p.locator('.cu-moon').tap(); await p.wait_for_timeout(300); ok(await p.locator('.toast').locator('b').inner_text()=='Hold the moon to go to sleep' and not await sent(p),'a tap says to hold'); await p.wait_for_timeout(2700)
    await hold(p,c,'.cu-moon svg',500); await p.wait_for_timeout(300); ok(not await sent(p) and not await n(p,'.cu'),'letting go early does nothing')
    await hold(p,c,'.cu-moon svg',1400); await p.wait_for_timeout(300); ok(await sent(p)==[BED],'said good night once',await sent(p))
    ok(await sub(p)==f'{her} is still up','waiting',await sub(p)); ok(await dark(p)=='dark','lights off'); await p.wait_for_timeout(500); await shot(p,'2-crawling')
    # a redraw halfway through doesn't start the crawl again
    t="document.querySelector('.cu-in')?.getAnimations()[0]?.currentTime??-1"; t0=await p.evaluate(t); await p.evaluate("dispatchEvent(new Event('resize'))"); await arrive(p,None); await p.wait_for_timeout(500); t1=await p.evaluate(t); ok(t0<0 or t1<0 or t1>=t0,'carries on through a redraw',[t0,t1])
    await p.wait_for_timeout(2500); await shot(p,'3-one-in'); await p.wait_for_timeout(1500)
    await arrive(p,JOIN); await p.wait_for_timeout(1200); ok(await n(p,'.cu-entering')==1,'they climb in'); ok(await sub(p)==f'{her}’s the big spoon','big spoon',await sub(p)); await p.wait_for_timeout(5000); await shot(p,'4-both')
    ok(not await n(p,'.toast-card'),'no card over the bed'); await p.locator('.panel-top.cu').tap(position={'x':200,'y':150}); await p.wait_for_timeout(300); ok(await n(p,'.cu-snug')==1,'a tap snuggles'); ok(len(await sent(p))==1,'and tells nobody')
    await p.wait_for_timeout(5500); await p.evaluate("__skip(5.2*36e5)"); await p.wait_for_function("document.querySelector('.cu-3am')",timeout=25000); ok(await sub(p)=='You’re both asleep','late'); await shot(p,'5-late')
    await hold(p,c,'.panel-top.cu',1900,.6); await p.wait_for_timeout(500); ok((await sent(p))[-1]==UP,'holding the bed gets you up'); ok(await sub(p)=='There’s room for you','they stay in',await sub(p)); ok(await dark(p)==theme,'lights back'); await shot(p,'6-got-up')
    await hold(p,c,'.cu-moon svg',1400); await p.wait_for_timeout(500); ok((await sent(p))[-1]==JOIN,'and back in')
  async def second():
    p,c=await page('bed=you:3',E); await p.wait_for_timeout(200); ok(await sub(p)=='There’s room for you','their bed',await sub(p)); ok(await dark(p)==theme,'your lights stay on'); await p.wait_for_timeout(3500); await shot(p,'7-room')
    await hold(p,c,'.cu-moon svg',1400); await p.wait_for_timeout(300); ok(await sent(p)==[JOIN],'joined',await sent(p)); ok(await sub(p)=='You’re the big spoon','big',await sub(p)); await p.wait_for_timeout(4500); await shot(p,'8-big')
    await p.evaluate("location.hash='#jar'"); await p.wait_for_timeout(900); ok(not await p.evaluate("document.body.matches('.cu-night,.cu-deep')"),'other pages aren’t dimmed'); await shot(p,'9-other-page')
    await p.evaluate("location.hash='#diary'"); await p.wait_for_timeout(900); ok(await n(p,'.panel-top.cu')==1 and not await n(p,'.cu-entering'),'bed is as you left it')
  async def morning():
    p,c=await page('bed=me:500,you:480',M); ok(await sub(p)==f'{her} is still asleep','first up',await sub(p)); ok(await dark(p)==theme,'lights on'); await p.wait_for_timeout(1200); await shot(p,'10-morning')
    await p.locator('[data-kiss]').tap(); await p.wait_for_timeout(650); await shot(p,'11-kiss'); ok(await sent(p)==[KISS],'kiss sent',await sent(p)); await p.wait_for_timeout(1800); await shot(p,'12-kissed')
    ok(await n(p,'.cu-lips')==1 and await n(p,'[data-up]')==1 and not await n(p,'[data-kiss]'),'one mark, one button'); await p.locator('[data-up]').tap(); await p.wait_for_timeout(400); ok(not await n(p,'.cu') and await n(p,'.panel-char')>=1,'back to Home'); await shot(p,'13-up')
  async def woken():
    p,c=await page('bed=me:500,you:480,kiss-you:5,up-you:4',M); ok(await n(p,'.cu-can')==1,'no mark before the kiss'); ok(await sub(p)==f'{her} left you a kiss','found the kiss',await sub(p)); await p.wait_for_selector('.cu-kissing',timeout=6000); await p.wait_for_timeout(450); await shot(p,'14-kissing'); await p.wait_for_timeout(2000)
    ok(not await n(p,'.cu-can,.cu-kissing') and await n(p,'.cu-lips')==1 and await n(p,'[data-up]')==1,'the kiss lands'); await shot(p,'14-found')
    await p.reload(); await p.wait_for_selector('.panel-top.cu'); await p.wait_for_function("!document.querySelector('#splash')"); await p.wait_for_timeout(400); ok(not await n(p,'.cu-can'),'plays once'); await p.locator('[data-up]').tap(); await p.wait_for_timeout(400); ok(await sent(p)==[UP] and not await n(p,'.cu'),'up')
    p,c=await page('bed=me:500,you:480,up-you:4',M); await p.wait_for_timeout(1000); ok(await sub(p)==f'{her} is already up','no kiss',await sub(p)); await shot(p,'15-already-up')
    p,c=await page('bed=',E,'jar'); await p.wait_for_timeout(500); await arrive(p,BED); await p.wait_for_timeout(500); ok(await p.locator('.toast-card .tc-text span').inner_text()=='se fue a la camita','a card on other pages'); await shot(p,'16-card'); await arrive(p,UP); await p.wait_for_timeout(300); ok('levant' not in await p.locator('.toast').inner_text(),'getting up is quiet')
  async def live():   # you're both up, and the kiss lands while you're looking
    p,c=await page('bed=me:500,you:480',M); await p.wait_for_timeout(600); await arrive(p,KISS); await p.wait_for_selector('.cu-kissing',timeout=6000); await arrive(p,None); await p.wait_for_timeout(2500)
    ok(not await n(p,'.cu-can,.cu-kissing') and await n(p,'.cu-lips')==1,'seen live, through a redraw'); ok(await sub(p)==f'{her} left you a kiss','says who')
  async def bar():   # the phone only re-reads its status bar's colour when something pinned to the top is added, so a strip in the page's colour must come and go with every change
    WATCH="window.__bars=[];new MutationObserver((l)=>l.forEach(m=>m.addedNodes.forEach(n=>{if(n.className=='bar-paint'){const r=n.getBoundingClientRect(),c=getComputedStyle(n);__bars.push([c.backgroundColor,c.position,r.top,r.height>=16&&r.width==innerWidth,getComputedStyle(document.body).backgroundColor])}}))).observe(document.body,{childList:true})"
    D,W='rgb(20, 20, 20)','rgb(248, 245, 240)'; mine=D if theme=='dark' else W; meta=lambda p:p.evaluate("document.querySelector('meta[name=theme-color]').content.toLowerCase()")
    good=lambda b,c:len(b)==1 and b[0]==[c,'fixed',0,True,c]
    p,c=await page('bed=you:3',E); await p.evaluate(WATCH); await hold(p,c,'.cu-moon svg',1400); await p.wait_for_timeout(900); b=await p.evaluate('__bars'); ok(good(b,D) if theme=='light' else b==[],'the bar goes dark',b); ok(await meta(p)=='#141414' and not await n(p,'.bar-paint'),'and the strip is gone')
    first=await p.evaluate("(async()=>{const f=document.createElement('iframe');f.src='/?signedout';document.body.append(f);await new Promise(r=>f.onload=r);const t=f.contentDocument.documentElement.dataset.theme;f.remove();return t})()"); ok(first=='dark','reopening starts out dark',first)
    await p.evaluate('__bars.length=0'); await p.wait_for_timeout(3200); await hold(p,c,'.panel-top.cu',1900,.6); await p.wait_for_timeout(900); b=await p.evaluate('__bars'); ok(good(b,mine) if theme=='light' else b==[],'and back when you get up',b); ok(await p.evaluate("localStorage.getItem('us-lights-off')") is None,'next opening is normal'); ok(await meta(p)==('#141414' if theme=='dark' else '#f8f5f0'),'colour back')
    # got up on another device since: it opens dark, then finds out the night is over for you
    p,c=await page('bed=',E); await p.evaluate("localStorage.setItem('us-lights-off',String(Date.now()+36e5))"); await p.reload(); await p.wait_for_selector('.cu-moon'); await p.wait_for_timeout(600); ok(await dark(p)==theme and await p.evaluate("localStorage.getItem('us-lights-off')") is None,'an old night is forgotten')
    p,c=await page('bed=me:30,you:20',E); ok(await dark(p)=='dark' and await meta(p)=='#141414','opened while in bed'); await p.evaluate(WATCH); await p.evaluate("__skip(8.7*36e5)"); await p.wait_for_selector('.cu-day',timeout=25000); await p.wait_for_timeout(600); b=await p.evaluate('__bars'); ok(good(b,mine) if theme=='light' else b==[],'morning comes',b)
  async def edges():
    p,c=await page('bed=&nosend',E); await hold(p,c,'.cu-moon svg',1400); await p.wait_for_selector('.toast'); ok('didn’t send' in await p.locator('.toast').inner_text(),'owns up'); ok(not await n(p,'.cu') and await n(p,'.cu-moon')==1 and await dark(p)==theme,'and undoes it')
    p,c=await page('bed=me:900,you:890','2026-12-21T15:00:00+08:00'); ok(not await n(p,'.cu,.cu-moon'),'nothing in the afternoon')
    p,c=await page('bed=','2026-12-20T20:58:00+08:00'); ok(not await n(p,'.cu-moon'),'no moon before 9'); await p.evaluate('__skip(3*6e4)'); await p.wait_for_selector('.cu-moon',timeout=25000); ok(True,'and it comes out at 9 by itself')
    for m in ('sad','hungry','happy','space','tired'):
      p,c=await page(f'bed=&her={m}',E); await p.wait_for_timeout(300); await p.locator('.panel').first.screenshot(path=str(OUT/f'{tag}-mood-{m}.png'))
      hit=await p.evaluate("(()=>{const r=document.querySelector('.cu-moon svg').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.cu-moon')})()"); ok(hit,'the moon can be reached with mood '+m)
    ok(await p.evaluate("document.documentElement.scrollWidth<=innerWidth"),'no overflow')
  async def cards():   # the page dims at night, the cards that pop up over it don't
    if dn=='iphone-wide': return   # the turn-back screen covers it
    clear="[+getComputedStyle(document.querySelector('.toast-card')).opacity,+getComputedStyle(document.querySelector('.tiles')).opacity]"
    for k,qs,at,dim in (('one-in','bed=me:30',E,.55),('deep','bed=me:300,you:290',L,.28)):
      p,c=await page(qs,at); await p.wait_for_selector('.panel-top.cu'); await p.wait_for_timeout(900); await p.locator('.t-kiss').tap(); await p.wait_for_selector('.toast-card'); await p.wait_for_timeout(1000)
      o=await p.evaluate(clear); ok(o[0]==1 and abs(o[1]-dim)<.02,'a clear card over the dimmed page, '+k,o); await shot(p,'card-'+k)
  for f in (night,second,morning,woken,live,bar,edges,cards):
    if PARTS and f.__name__ not in PARTS: continue
    try: await f()
    except Exception as e: ok(False,f.__name__,str(e)[:300])
    for c in ctxs: await c.close()
    ctxs.clear()
  ok(not errs,'errors',errs[:3]); print(tag,'done')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); jobs=[(d,t,m) for d in ([a for a in sys.argv[3:] if a[0]!='+'] or DEV) for t,m in (('light',0),('dark',1))]
    for i in range(0,len(jobs),2): await asyncio.gather(*(run(b,*j) for j in jobs[i:i+2]))
    await b.close(); print('failures:',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
