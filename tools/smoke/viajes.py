# Viajes: the list, planning, the app while you're away, home again, changes made without the table or
# without signal, and two phones at once. Usage: python3 viajes.py APP_DIR OUT_DIR [pages|flow|save|two ...]
import sys, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True); WHAT=sys.argv[3:] or ['pages','flow','save','two']
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'ipad':(820,1180),'ipad-wide':(1180,820)}
bad=0
def check(who,name,ok,info=''):
  global bad
  if not ok: bad+=1
  print('ok  ' if ok else 'FAIL',who,name,'' if ok else info,flush=True)
async def ctx_(b,dn,th):
  w,h=DEV[dn]; c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=True,has_touch=True,service_workers='block',color_scheme=th,timezone_id='Asia/Hong_Kong')
  async def r(route):
    u=route.request.url
    if 'cdn.jsdelivr.net' in u: return await route.fulfill(body=FAKE,content_type='text/javascript')
    if not u.startswith('http://app.test/'): return await route.fulfill(status=404,body='')
    p=u.split('http://app.test/',1)[1].split('?')[0].split('#')[0] or 'index.html'
    if p=='config.js': return await route.fulfill(body=CFG,content_type='text/javascript')
    f=APP/p
    if not f.exists(): return await route.fulfill(status=404,body='')
    await route.fulfill(body=f.read_bytes(),content_type=TYPES.get(f.suffix,'application/octet-stream'))
  await c.route('**/*',r); return c
async def page_(c,url,wait=2300):
  p=await c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
  await p.goto('http://app.test/'+url); await p.wait_for_timeout(wait); return p
OVER="()=>[...document.querySelectorAll('.view *')].filter(e=>!e.closest('.vj-days,svg,.toast,.dtabs,.snow,.pass,.tkw,.go-love,.panel-top,.suggest,.feed')&&e.getBoundingClientRect().width&&e.getBoundingClientRect().right>innerWidth+2).slice(0,3).map(e=>e.className||e.tagName)"
TXT="()=>document.querySelector('.view').innerText"
async def pages(b,dn,th):
  who=f'{dn} {th}'; c=await ctx_(b,dn,th)
  for st,tab in (('','viajes'),('','diary'),('plan','viajes'),('plan','diary'),('there','diary'),('back','viajes'),('back','diary')):
    p=await page_(c,f'?{"trip="+st if st else ""}#{tab}'); n=f'{st or "none"}-{tab}'
    check(who,n+' fits',not (await p.evaluate(OVER)),await p.evaluate(OVER))
    await p.screenshot(path=str(OUT/f'{dn}-{th}-{n}.png'),full_page=True)
    if tab=='diary' and st!='there':
      o=await p.evaluate("()=>{const y=(s)=>document.querySelector(s).getBoundingClientRect();return [y('.vj-tile').top,y('.vj-tile').bottom,y('.suggest').top,y('.gos').bottom]}")
      check(who,n+' tile in its spot',o[0]>=o[3] and (dn=='ipad' or o[1]<=o[2]),o)
    if st=='there':
      check(who,'trip colours on',await p.evaluate("()=>document.documentElement.hasAttribute('data-trip')"))
      for k in ('plan','post','money'):
        await p.locator(f'.vj-nav [data-k={k}]').click(); await p.wait_for_timeout(350); check(who,k+' fits',not (await p.evaluate(OVER)),await p.evaluate(OVER))
        await p.screenshot(path=str(OUT/f'{dn}-{th}-there-{k}.png'),full_page=True)
      await p.locator('.vj-nav [data-k=home]').click(); await p.locator('[data-vj=us]').click(); await p.wait_for_timeout(300)
      check(who,'normal Home while away',not await p.evaluate("()=>document.documentElement.hasAttribute('data-trip')") and await p.locator('.vj-peek').count()==1 and await p.locator('.panel-top').count()==1)
      await p.locator('.vj-peek').click(); await p.wait_for_timeout(300); check(who,'and back',await p.locator('.vj-home').count()==1)
    check(who,n+' no errors',not p.errs,p.errs); await p.close()
  await c.close()
async def flow(b,dn,th):
  who=f'{dn} {th} flow'; c=await ctx_(b,dn,th); p=await page_(c,'#viajes'); t=lambda q:p.locator(q).first
  txt=await p.evaluate(TXT); check(who,'five places, no emojis beside them',all(x in txt for x in ('Ibiza','Japan','Spain','Bali','Maldives')) and not any(e in txt for e in '🤤🌸❤💋🐟'),txt)
  check(who,'nobody named on the list',await p.locator('.vj-both .mini').count()==0)
  await p.fill('[data-keep=vj-place]','Lisbon <b>'); await t('[data-vjf=place] .btn').click(); await p.wait_for_timeout(200); check(who,'place added','Lisbon <b>' in await p.evaluate(TXT)); check(who,'box emptied',await p.input_value('[data-keep=vj-place]')=='')
  check(who,'straight to the list, nothing to choose',await p.locator('.vj-duel,.vj-card').count()==0 and '¿Cuál' not in txt)
  await t('.vj-row:has-text("Lisbon") .vj-open').click(); await p.wait_for_timeout(200); check(who,'a place you added opens','Lisbon <b>' in await p.evaluate(TXT) and await p.locator('.vj-place .vj-item').count()==6)
  await t('[data-vj=unplace]').click(); await p.wait_for_timeout(200); check(who,'place removed','Lisbon' not in await p.evaluate(TXT) and await p.locator('.vj-both').count()==1)
  # inside a place: its ideas change here, and go into the plan
  await p.evaluate("()=>scrollTo(0,60)"); await t('.vj-row:has-text("Japan") .vj-open').click(); await p.wait_for_timeout(200); x=await p.evaluate(TXT); check(who,'a place opens at its top',all(q in x for q in ('Japan','Best time to go','1 hour ahead of Hong Kong','Onsen for two','daisuki')) and await p.evaluate('scrollY')==0,x)
  check(who,'inside fits',not (await p.evaluate(OVER)),await p.evaluate(OVER)); await p.screenshot(path=str(OUT/f'{dn}-{th}-place.png'),full_page=True)
  await t('[data-vj=noidea][data-t="Matcha parfait"]').click(); await p.fill('[data-keep=vj-wish]','Ramen <i>'); await t('[data-vjf=wish] .btn').click(); await p.wait_for_timeout(200); x=await p.evaluate(TXT); check(who,'ideas come and go','Matcha' not in x and 'Ramen <i>' in x,x)
  await t('[data-vj=shut]').click(); await p.wait_for_timeout(200); check(who,'back to the list',await p.locator('.vj-both').count()==1)
  # taken off, then typed again: it comes back whole
  await t('.vj-row:has-text("Bali") .vj-open').click(); await t('[data-vj=unplace]').click(); await p.wait_for_timeout(200); check(who,'Bali off','Bali' not in await p.evaluate(TXT))
  await p.fill('[data-keep=vj-place]','bali'); await t('[data-vjf=place] .btn').click(); await p.wait_for_timeout(200); check(who,'and back with its picture',await p.locator('.vj-row:has-text("Bali")').count()==1 and await p.locator('.vj-row').count()==5)
  await p.evaluate("()=>{const db=window.__trips();db.push({id:'g1',kind:'gone',trip:null,data:{p:'bali'},author:'x',created_at:'2026-12-28T08:44:00+00:00'},{id:'g2',kind:'gone',trip:null,data:{p:'spain'},author:'x',created_at:'2026-12-28T08:44:00+00:00'});Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); await p.wait_for_timeout(1500); x=await p.evaluate(TXT); check(who,'only the accidental Bali is undone','Bali' in x and 'Spain' not in x,x)
  await t('.vj-row:has-text("Japan") .vj-open').click(); await t('.vj-go .btn').click(); await p.wait_for_timeout(500); await p.screenshot(path=str(OUT/f'{dn}-{th}-place-when.png'))
  await t('.vj-when .btn').click(); await p.wait_for_timeout(500); check(who,'booked',await p.locator('.vj-hero').count()==1 and await p.locator('.vj-days button').count()==6)
  check(who,'said so',await p.evaluate("()=>window.__sent.some(([t,r])=>t==='nudges'&&/going to Japan/.test(r.message))")); x=await p.evaluate("()=>window.__trips().filter(r=>r.kind==='item').map(r=>r.data.t).join()"); check(who,'your ideas are in the plan','Ramen <i>' in x and 'Matcha' not in x,x)
  await p.fill('[data-keep=vj-item]','Ramen dinner'); await p.fill('[data-keep=vj-at]','19:30'); await t('[data-vjf=item] .btn').click(); await p.wait_for_timeout(200)
  i=await t('.vj-item').inner_text(); check(who,'planned with a time and a kind','Ramen dinner' in i and '19:30' in i and '🍜' in i,i)
  n=await p.locator('.vj-ideas > span').count(); await t('.vj-ideas button').click(); await p.wait_for_timeout(150); check(who,'idea used',await p.locator('.vj-ideas > span').count()==n-1 and await p.locator('.vj-item').count()==2)
  if dn=='iphone': await t('[data-vj=seg][data-k=pack]').click()
  for w in ('me','her','both'):
    await t(f'[data-vj=who][data-k={w}]').click(); await p.wait_for_timeout(60)
    while await p.locator('.vj-out [data-vj=pack]').count(): await t('.vj-out [data-vj=pack]').click(); await p.wait_for_timeout(40)
  check(who,'suitcase shuts',await p.locator('.vj-case.shut').count()==1); await p.wait_for_timeout(500); await p.screenshot(path=str(OUT/f'{dn}-{th}-shut.png'))
  if dn=='iphone': await t('[data-vj=seg][data-k=papers]').click()
  await p.fill('[data-keep=vj-paper]','Hotel'); await p.fill('[data-keep=vj-code]','4410-829'); await t('[data-vjf=paper] .btn').click(); await p.wait_for_timeout(200); check(who,'paper kept','4410-829' in await p.evaluate(TXT))
  await t('[data-vj=dates]').click(); f=await p.evaluate("()=>{const x=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};return [x(0),x(2)]}")
  await p.fill('.vj-dates [data-keep=vj-from]',f[0]); await p.fill('.vj-dates [data-keep=vj-to]',f[1]); await t('.vj-dates .btn').click(); await p.wait_for_timeout(600)
  check(who,'dates moved to today: the app changes',await p.evaluate("()=>document.documentElement.hasAttribute('data-trip')") and 'Día 1 de 3' in await p.evaluate(TXT))
  await t('[data-vj=kiss]').click(); await t('[data-vj=kiss]').click(); check(who,'besitos counted','2 this trip' in await t('[data-vj=kiss]').inner_text())
  await t('[data-vj=what][data-k=rest]').click(); await t('[data-vj=again]').click(); await t('[data-vj=go]').click(); await p.wait_for_timeout(150); await t('.vj-today .check').click(); check(who,'done things tick',await p.locator('.vj-item.done').count()==1)
  await p.locator('.vj-nav [data-k=post]').click(); await p.set_input_files('[data-vjphoto]',str(APP/'icons/icon-512.png')); await p.wait_for_timeout(500); await p.fill('[data-keep=vj-post]','Foxes everywhere'); await t('.vj-make .btn.dark').click(); await p.wait_for_timeout(400)
  check(who,'postcard with its photo',await p.locator('.vj-post img[src^="data:image/jpeg"]').count()==1 and await p.locator('.vj-make').count()==0)
  await p.locator('.vj-nav [data-k=money]').click(); await p.fill('[data-vjrate=per]','6'); await p.locator('[data-vjrate=per]').blur(); await p.wait_for_timeout(200); await p.fill('[data-vjamt]','1000'); o=await t('.vj-amt output').inner_text(); check(who,'rate can be changed',o=='HK$60',o)
  await p.fill('[data-keep=vj-for]','Ramen'); await t('.vj-money form .btn').click(); await p.wait_for_timeout(200); check(who,'who owes what','Claudia owes you HK$30' in await p.evaluate(TXT),await p.evaluate(TXT))
  await p.wait_for_timeout(300); k=await p.evaluate("()=>window.__trips().map((r)=>r.kind)"); check(who,'all saved',all(x in k for x in ('trip','item','pack','paper','kisses','card','photo','spend'))  ,k)
  check(who,'no errors',not p.errs,p.errs); await p.close()
  p=await page_(c,'?trip=back#viajes'); check(who,'home again','besitos de verdad' in await p.evaluate(TXT) and '7' in await p.locator('.vj-tally').inner_text())
  await p.locator('[data-vj=bill]').click(); await p.wait_for_timeout(500); check(who,'printed as a bill',await p.evaluate("()=>window.__sent.some(([t,r])=>t==='bills'&&r.place==='Japan'&&r.lines.map((l)=>l.amount).join()==='17000,6000')") and 'plans' in p.url,await p.evaluate("()=>JSON.stringify(window.__sent)"))
  await p.goto('http://app.test/?trip=back&x#viajes'); await p.wait_for_timeout(2000); await p.locator('[data-vj=next]').click(); await p.wait_for_timeout(200); check(who,'next: dreaming again, stamp kept',await p.locator('.vj-both').count()==1 and await p.locator('button.vj-stamp').count()==1)
  await p.locator('button.vj-stamp').click(); await p.wait_for_timeout(200); check(who,'the stamp opens it again',await p.locator('.vj-tally').count()==1); check(who,'no errors after',not p.errs,p.errs); await c.close()
async def save(b):
  who='save'; c=await ctx_(b,'iphone','light'); p=await page_(c,'?notrips#viajes')
  await p.fill('[data-keep=vj-place]','Lisbon'); await p.locator('[data-vjf=place] .btn').click(); await p.wait_for_timeout(300)
  check(who,'works before the table is there','Lisbon' in await p.evaluate(TXT) and not p.errs,p.errs)
  await p.goto('http://app.test/?notrips&2#viajes'); await p.wait_for_timeout(2000); check(who,'still here next time','Lisbon' in await p.evaluate(TXT))
  await p.goto('http://app.test/#viajes'); await p.wait_for_timeout(2300); check(who,'sent once it is',await p.evaluate("()=>window.__trips().some((r)=>r.data.name==='Lisbon')")) 
  await p.evaluate("()=>{window.__offline=true}"); await p.fill('[data-keep=vj-place]','Oslo'); await p.locator('[data-vjf=place] .btn').click(); await p.wait_for_timeout(300); check(who,'no signal: kept',not await p.evaluate("()=>window.__trips().some((r)=>r.data.name==='Oslo')") and 'Oslo' in await p.evaluate(TXT))
  await p.evaluate("()=>{window.__offline=false;Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); await p.wait_for_timeout(1200); check(who,'then sent',await p.evaluate("()=>window.__trips().some((r)=>r.data.name==='Oslo')")); await c.close()
async def two(b):
  who='two'; c=await ctx_(b,'iphone','light'); a=await page_(c,'?live#viajes'); c2=await ctx_(b,'iphone','light')
  h=await c.new_page(); h.errs=[]; h.on('pageerror',lambda e:h.errs.append(str(e))); h.on('dialog',lambda d:asyncio.ensure_future(d.accept())); await h.goto('http://app.test/?live&as=her#viajes'); await h.wait_for_timeout(2300)
  await h.fill('[data-keep=vj-place]','Lisbon'); await h.locator('[data-vjf=place] .btn').click(); await a.wait_for_timeout(400); check(who,'a place shows on the other phone','Lisbon' in await a.evaluate(TXT))
  await h.locator('.vj-row',has_text='Lisbon').locator('.vj-open').click(); await a.locator('.vj-row',has_text='Lisbon').locator('.vj-open').click(); await h.fill('[data-keep=vj-wish]','Trams'); await h.locator('[data-vjf=wish] .btn').click(); await a.wait_for_timeout(400); check(who,'an idea shows on the other phone','Trams' in await a.evaluate(TXT))
  await h.locator('[data-vj=unplace]').click(); await a.wait_for_timeout(400); check(who,'and goes from both','Lisbon' not in await a.evaluate(TXT))
  await a.locator('.vj-row',has_text='Japan').locator('.btn').click(); await a.locator('.vj-when .btn').click(); await h.wait_for_timeout(900); check(who,'the trip opens on both',await h.locator('.vj-hero').count()==1 and await a.locator('.vj-hero').count()==1)
  for p in (a,h): await p.locator('[data-vj=seg][data-k=pack]').click(); await p.locator('.vj-out [data-vj=pack]').first.click()
  await a.wait_for_timeout(500); x=[await p.locator('.vj-in button').count() for p in (a,h)]; check(who,'packing at once',x==[2,2],x)
  await h.locator('[data-vj=cancel]').click(); await a.wait_for_timeout(700); check(who,'cancelled on both',await a.locator('.vj-hero').count()==0 and await a.evaluate("()=>window.__trips().length")==0,await a.evaluate("()=>JSON.stringify(window.__trips())")); check(who,'no errors',not a.errs+h.errs,a.errs+h.errs); await c.close(); await c2.close()
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome'); j=[]
    if 'pages' in WHAT: j+=[pages(b,d,t) for d in DEV for t in ('light','dark')]
    if 'flow' in WHAT: j+=[flow(b,d,t) for d,t in (('iphone','light'),('ipad','dark'),('ipad-wide','light'))]
    if 'save' in WHAT: j.append(save(b))
    if 'two' in WHAT: j.append(two(b))
    for r in await asyncio.gather(*j,return_exceptions=True):
      if isinstance(r,Exception): check('run','finished',False,repr(r)[:500])
    await b.close(); print('failures:',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
