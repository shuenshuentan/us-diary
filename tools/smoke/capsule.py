# The time capsule: writes predictions on the recap's last page, seals them, checks both sides, no signal, no table, and opening it a year later.
# (The opening is tested with answers from the first version too, which asked more.)
# Usage: python3 capsule.py APP_DIR OUT_DIR [write|states|open]
import sys, asyncio
from pathlib import Path
src=(Path(__file__).parent/'recap.py').read_text(); __argv=sys.argv; exec(src[:src.index('async def full(')])
PARTS=sys.argv[3:] or ['write','states','open']; NYE='2026-12-31T21:00:00+08:00'
DEV['iphone-small']=dict(viewport={'width':320,'height':568},device_scale_factor=2,is_mobile=True,has_touch=True)
sent=lambda pg:pg.evaluate("window.__sent.filter(s=>s[0]=='nudges').map(s=>s[1].message)")
caps=lambda pg:pg.evaluate("window.__capsules()")
inside="s=>{const w=innerWidth;return [...document.querySelectorAll(s)].every(e=>{const r=e.getBoundingClientRect();return !r.width||(r.left>=0&&r.right<=w+.5)})}"
async def enter(pg,at='capsula'):
  await pg.locator('.rcard').click(); await pg.wait_for_selector('.recap .rc-page.on')
  while await pg.locator('.rc-page.on').get_attribute('data-id')!=at:   # wait for each page to turn: on a busy machine a second tap could land on Again
    was=await pg.locator('.rc-page.on').get_attribute('data-id'); await pg.locator('.rc-next').click()
    await pg.wait_for_function("w=>document.querySelector('.rc-page.on').dataset.id!==w",arg=was); await pg.wait_for_timeout(700)
  await pg.wait_for_timeout(400)
async def write(b,dn,theme,her):
  me,you=('Claudia','Shuen') if her else ('Shuen','Claudia'); n=f'{dn} {theme} {me}'; k=f'{dn}-{theme}-{me}'; errs=[]; ctx,pg=await page(b,dn,theme,NYE,errs,'as=her' if her else ''); shot=lambda x:pg.screenshot(path=str(OUT/f'{k}-{x}.png'))
  await enter(pg); await shot('1-page'); s=pg.locator('[data-id=capsula]')
  fit=await s.evaluate("s=>{const l=s.querySelector('.cap-go').getBoundingClientRect(),a=s.querySelector('.rc-art').getBoundingClientRect();return innerWidth>=innerHeight?l.bottom<innerHeight:l.bottom<=a.top+2}"); check(fit,n+' page words fit')
  check(await pg.evaluate("()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('[data-id=capsula] h2'));const h=r.getBoundingClientRect(),x=document.querySelector('.rc-x').getBoundingClientRect();return h.right<x.left-12||h.top>x.bottom-6}"),n+' title clear of the X')
  await pg.locator('.cap-go').click(); await pg.wait_for_selector('.cap-write'); await pg.wait_for_timeout(400); f=pg.locator('.cap-field'); b2=pg.locator('.cap-seal')
  check(await b2.is_disabled(),n+' nothing to seal yet'); await f.fill('learn to <i>surf</i>'); await shot('2-write'); bottom=await b2.evaluate("e=>e.getBoundingClientRect().bottom"); check(bottom<(345 if dn=='iphone-small' else 412),f'{n} button clear of the keyboard {bottom}')   # the safe area on a real iPhone adds about 60
  await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(200); check(await pg.locator('.rc-page.on').get_attribute('data-id')=='capsula',n+' arrows stay in the text')
  await b2.click(); check(await b2.inner_text()=='Sure? Tap to seal' and not await caps(pg),n+' asks once'); await f.press('End'); await pg.keyboard.press('Enter'); await pg.keyboard.type('bebé'); check(await b2.inner_text()=='Seal it',n+' typing starts over')
  await pg.locator('.cap-x').click(); check(await pg.locator('.cap-go').inner_text()=='Keep writing',n+' keeps the draft'); await pg.reload(); await pg.wait_for_timeout(1200); await enter(pg); await pg.locator('.cap-go').click()
  check(await f.input_value()=='learn to <i>surf</i>\nbebé' and await f.evaluate("e=>e.selectionStart===e.value.length"),n+' back where you were'); check(await pg.evaluate(inside,'.cap-write *'),n+' nothing off the side')
  await b2.click(); await shot('3-sure'); await b2.click(); await pg.wait_for_timeout(450); await shot('6-flying'); await pg.wait_for_timeout(1700); await shot('7-sealed')
  c=await caps(pg); check(len(c)==1 and c[0]['data']=={'finally':'learn to <i>surf</i>\nbebé'},f'{n} saved {c}'); check(await sent(pg)==['sealed predictions for 2027. Your turn 💌'],f'{n} told {await sent(pg)}')
  check('surf' not in str(await pg.evaluate("JSON.stringify(localStorage)")),n+' nothing left on the phone to read'); check(await s.locator('h2').inner_text()=='Yours is sealed' and not await pg.locator('.cap-go').is_visible(),n+' sealed')
  await s.locator('.rc-tap').click(); check(await s.locator('.rc-tip').inner_text()=='No peeking.' and not await pg.locator('.cap-write').count(),n+' no peeking')
  await pg.locator('.rc-next').click(); await pg.wait_for_timeout(1200); check(await pg.locator('.rc-page.on').get_attribute('data-id')=='cover',n+' again'); await pg.locator('.rc-x').click(); check(not errs,f'{n} {errs[:3]}'); await ctx.close()
async def states(b,dn,theme):
  n=f'{dn} {theme}'; errs=[]
  ctx,pg=await page(b,dn,theme,NYE,errs,'capsule=theirs'); check('Claudia sealed her predictions. Your turn' in await pg.locator('.rcard').inner_text(),n+' card says your turn'); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-turn-home.png'))
  check(await pg.locator('.rcard').evaluate("e=>[...e.querySelectorAll('span')].every(x=>x.getBoundingClientRect().bottom<=e.getBoundingClientRect().bottom)"),n+' card fits')
  await pg.locator('.rcard').click(); await pg.wait_for_selector('.recap'); await pg.wait_for_timeout(700); check(await pg.locator('.rc-page.on').get_attribute('data-id')=='capsula',n+' goes straight there'); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-turn.png'))
  await pg.evaluate('window.__offline=1'); await pg.locator('.cap-go').click()
  await pg.locator('.cap-field').fill('x'); [await pg.locator('.cap-seal').click() for _ in range(2)]; await pg.wait_for_timeout(1700)
  t=await pg.locator('[data-id=capsula] .rc-p').inner_text(); check('as soon as there’s signal' in t,f'{n} no signal {t!r}'); check(not await sent(pg),n+' tells nobody yet'); await pg.reload(); await pg.wait_for_timeout(1500)
  check(len(await caps(pg))==2 and await sent(pg)==['sealed 2027 predictions too. No peeking 🤐'],f'{n} sent later {await sent(pg)}'); await enter(pg); check(await pg.locator('[data-id=capsula] h2').inner_text()=='Sealed, both of them',n+' both'); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-both.png')); await ctx.close()
  ctx,pg=await page(b,dn,theme,NYE,errs,'nocapsule'); await enter(pg); await pg.locator('.cap-go').click(); await pg.locator('.cap-field').fill('x'); [await pg.locator('.cap-seal').click() for _ in range(2)]; await pg.wait_for_timeout(1700)
  check('until the capsule is switched on' in await pg.locator('[data-id=capsula] .rc-p').inner_text(),n+' no table yet'); await ctx.close()
  ctx,pg=await page(b,dn,theme,NYE,errs,''); await pg.evaluate("window.__capsules().push({author:'u-you',year:2027,data:{}});window.__fakeIn('nudges',{id:'z9',author:'u-you',message:'sealed predictions for 2027. Your turn 💌'})")
  await pg.wait_for_timeout(700); check('sealed predictions' in await pg.locator('.toast-card').inner_text(),n+' card arrives'); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-told.png')); await pg.locator('.toast-card').click(); await pg.wait_for_timeout(900); check(await pg.locator('.rc-page.on').get_attribute('data-id')=='capsula',n+' card opens it'); await ctx.close()
  check(not errs,f'{n} {errs[:3]}')
async def opened(b,dn,theme):
  n=f'{dn} {theme}'; errs=[]
  for day,q,want in (('2027-12-30T23:50:00+08:00','capsule=both',0),('2027-12-31T00:01:00+08:00','capsule=both',1),('2028-01-08T00:01:00+08:00','capsule=both',0),('2027-12-31T09:00:00+08:00','',0),('2027-03-01T09:00:00+08:00','capsule=both',0)):
    ctx,pg=await page(b,dn,theme,day,errs,q); check(await pg.locator('.rcard').count()==want,f'{n} card on {day} {q}')
    if want:
      await pg.screenshot(path=str(OUT/f'{dn}-{theme}-year-home.png')); await pg.locator('.rcard').click(); await pg.wait_for_selector('.cap-open'); await pg.wait_for_timeout(400); it=pg.locator('.cap-item > button'); check(await it.count()==5,f'{n} items {await it.count()}')
      check(not await pg.locator('.cap-line').first.is_visible(),n+' shut at first'); await it.nth(0).click(); await it.nth(1).click(); await it.nth(2).click(); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-year.png'))
      t=await pg.locator('.cap-list').inner_text(); check(all(x in t for x in ('learn to surf','get a dog','Claudia','12,000','900')),f'{n} {t!r}'); await it.nth(4).click(); check('<b>last year</b>' in await pg.locator('.cap-list').inner_text(),n+' text stays text')
      check(await pg.evaluate(inside,'.cap-open *'),n+' year: nothing off the side'); await pg.locator('.cap-open .rc-x').click(); check(await pg.locator('.cap-open').count()==0,n+' closes')
    await ctx.close()
  check(not errs,f'{n} {errs[:3]}')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); D=('iphone','ipad','ipad-wide')
    if 'write' in PARTS: await asyncio.gather(*[write(b,d,t,h) for d,t,h in (('iphone','light',0),('iphone','dark',1),('iphone-small','light',1),('ipad','light',1),('ipad','dark',0),('ipad-wide','dark',1),('ipad-wide','light',0))])
    if 'states' in PARTS: await asyncio.gather(*[states(b,d,t) for d in D for t in ('light','dark')])
    if 'open' in PARTS: await asyncio.gather(*[opened(b,d,t) for d in D for t in ('light','dark')])
    await b.close(); print('PROBLEMS',bad) if bad else print('all good',PARTS); sys.exit(1 if bad else 0)
asyncio.run(main())
