# Mi ciclo: starting, logging, sharing (and not), without the table or signal, and two phones. Usage: python3 ciclo.py APP_DIR OUT_DIR [pages|flow|save|two ...]
import sys, asyncio
from playwright.async_api import async_playwright
sys.argv[3:]=sys.argv[3:] or ['pages','flow','save','two']; WHAT=sys.argv[3:]
import importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('vjt',Path(__file__).parent/'viajes.py'); src=Path(spec.origin).read_text().rsplit('asyncio.run(main())',1)[0]; V={'__file__':spec.origin,'__name__':'vjt'}; exec(compile(src,spec.origin,'exec'),V)
check,ctx_,OUT,TXT,OVER=(V[k] for k in ('check','ctx_','OUT','TXT','OVER')); page_=V['page_']
V['DEV']['iphone-small']=(320,640); DEV=V['DEV']
DAY="(n)=>{const x=new Date();x.setDate(x.getDate()+n);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`}"
MINE="()=>window.__cycle().filter(r=>r.author==='u-me')"
async def pages(b,dn,th):
  who=f'{dn} {th}'; c=await ctx_(b,dn,th)
  async def one(url,n):
    p=await page_(c,url,1900); check(who,n+' fits',not (await p.evaluate(OVER)),await p.evaluate(OVER)); await p.screenshot(path=str(OUT/f'{dn}-{th}-{n}.png'),full_page=True)
    if 'diary' in url:
      check(who,n+' tile',await p.locator('.cy-tile').count()==1 and await p.evaluate("()=>[...document.querySelectorAll('.cy-tile .cy-tt *,.vj-tile .vj-tt *')].every(e=>e.scrollWidth<=e.clientWidth+1)"))
      if dn=='ipad-wide': check(who,n+' Home still fits one screen',await p.evaluate("()=>document.documentElement.scrollHeight<=innerHeight+1"),await p.evaluate("()=>[document.documentElement.scrollHeight,innerHeight]"))
    check(who,n+' no errors',not p.errs,p.errs); await p.close()
  await asyncio.gather(*[one(u,n) for u,n in (('#ciclo','new'),('#diary','home-new'),('?cycle=mid#ciclo','mid'),('?cycle=on#ciclo','on'),('?cycle=late&theirs=all#diary','home-both'),('?cycle=spring#ciclo','spring'),('?cycle=autumn#ciclo','autumn'),('?cycle=mid&private#ciclo','told'))])
  p=await page_(c,'?cycle=mid&theirs=all#ciclo'); await p.locator('[data-cy=who][data-k=her]').click(); await p.wait_for_timeout(200); check(who,'hers fits',not (await p.evaluate(OVER)),await p.evaluate(OVER)); check(who,'hers is read only',await p.locator('[data-cy=flow],[data-cy=feel],[data-cy=day],[data-cy=began]').count()==0)
  await p.screenshot(path=str(OUT/f'{dn}-{th}-hers.png'),full_page=True); check(who,'no errors hers',not p.errs,p.errs); await c.close()
async def flow(b,dn,th):
  who=f'{dn} {th} flow'; c=await ctx_(b,dn,th); p=await page_(c,'#ciclo'); t=lambda q:p.locator(q).first; txt=lambda:p.evaluate(TXT)
  await t('.cy-start .btn.dark').click(); await p.wait_for_timeout(150); check(who,'needs a day',await p.locator('.cy-start').count()==1)
  d=await p.evaluate(f"()=>({DAY})(-2)"); await p.fill('[data-keep=cy-from]',d); await t('[data-cy=step][data-k=cycle][data-n="1"]').click(); await t('[data-cy=step][data-k=days][data-n="-1"]').click()
  check(who,'the day stays while you tap',await p.input_value('[data-keep=cy-from]')==d); await t('.cy-start .btn.dark').click(); await p.wait_for_timeout(400); x=await txt()
  check(who,'day 3 of it','Day 3 of your period' in x and '\n29\n' in x,x); r=await p.evaluate(MINE); check(who,'3 days saved, nothing ahead, seen by both',sum(q['kind']=='flow' for q in r)==3 and any(q['kind']=='share' and q['data']=={'s':'all'} for q in r),r)
  await t('[data-cy=flow][data-k=heavy]').click(); await t('[data-cy=feel][data-k=cramps]').click(); await t('[data-cy=feel][data-k=tired]').click(); await t('[data-cy=feel][data-k=tired]').click()
  await p.fill('.cy-note textarea','Chocolate <b>\nplease'); await t('[data-cy=feel][data-k=good]').click(); await p.wait_for_timeout(200); r=await p.evaluate(MINE); n=await p.evaluate(f"()=>({DAY})(0)"); f=[q['data'] for q in r if q['kind']=='feel' and q['day']==n]
  check(who,'note and the tap that left it both kept',f==[{'l':['cramps','good'],'t':'Chocolate <b>\nplease'}],f); check(who,'flow kept',any(q['day']==n and q['data']=={'f':'heavy'} for q in r))
  await t('[data-cy=over]').click(); await p.wait_for_timeout(200); x=await txt(); check(who,'over','Next one in' in x and await p.locator('[data-cy=still]').count()==1,x); await t('[data-cy=still]').click(); await p.wait_for_timeout(150); check(who,'undone','Day 3 of your' in await txt() and any(q['day']==n and q['data']=={'f':'heavy'} for q in await p.evaluate(MINE)))
  y=await p.evaluate(f"()=>({DAY})(-1)")
  if await p.locator(f'[data-cy=day][data-d="{y}"]').count()==0: await t('[data-cy=month][data-n="-1"]').click()
  await t(f'[data-cy=day][data-d="{y}"]').click(); await p.wait_for_timeout(100); await p.wait_for_timeout(600); check(who,'and is on screen',await p.evaluate("()=>{const b=document.querySelector('.cy-log').getBoundingClientRect();return b.top>=0&&b.top<innerHeight-100}")); check(who,'note box is one line',await p.evaluate("()=>document.querySelector('.cy-note textarea').offsetHeight<60")); check(who,'yesterday opens','Yesterday' in await txt()); check(who,'today’s note stays with today',await p.input_value('.cy-note textarea')==''); await t('[data-cy=flow][data-k=light]').click(); await p.wait_for_timeout(100); check(who,'yesterday changed',any(q['day']==y and q['data']=={'f':'light'} for q in await p.evaluate(MINE)))
  check(who,'days ahead can’t be logged',await p.evaluate(f"()=>[...document.querySelectorAll('.cy-d[data-d]')].every(e=>e.disabled===(e.dataset.d>({DAY})(0)))"))
  check(who,'no sharing question',await p.locator('[data-cy=share],.cy-both').count()==0); a=await t('.cy-bubble').inner_text(); await p.evaluate('scrollTo(0,0)'); await t('[data-cy=talk]').click(); await p.wait_for_timeout(100); check(who,'tapped: says something else',await t('.cy-bubble').inner_text()!=a)
  await p.reload(); await p.wait_for_timeout(300); check(who,'there straight away next time',await p.locator('.cy-hero').count()==1 or await p.locator('#splash').count()==1); check(who,'nothing sent to her phone',not any(s[0]=='nudges' for s in await p.evaluate("()=>window.__sent")))
  await p.wait_for_timeout(1800); check(who,'no errors',not p.errs,p.errs); await p.close()
  p=await page_(c,'?cycle=autumn#ciclo'); x=await txt(); check(who,'heads-up the week before','you often log irritable and emotional' in x,x); await p.close(); p=await page_(c,'?cycle=late#ciclo'); x=await txt(); check(who,'late, said kindly','3 days later than usual' in x and '\n28\n' in x,x); await t('[data-cy=began]').click(); await p.wait_for_timeout(900); check(who,'a moment for it',await p.locator('.cy-party').count()==1); await p.screenshot(path=str(OUT/f'{dn}-{th}-party.png')); await p.wait_for_timeout(2500); check(who,'and it clears up',await p.locator('.cy-party').count()==0); check(who,'starts again','Day 1 of your period' in await txt()); x=await txt(); check(who,'what’s usual','The week before' in x and 'Irritable' in x.split('The week before')[1].split('During')[0] and 'Cramps' in x.split('During')[1],x)
  await t('[data-cy=wipe]').click(); await p.wait_for_timeout(400); check(who,'all deleted',await p.locator('.cy-start').count()==1 and not await p.evaluate(MINE) and await p.evaluate("()=>localStorage.getItem('us-ciclo-u-me')")=='[]'); await c.close()
async def save(b):
  who='save'; c=await ctx_(b,'iphone','light'); p=await page_(c,'?nociclo#ciclo')
  await p.fill('[data-keep=cy-from]',await p.evaluate(f"()=>({DAY})(-1)")); await p.locator('.cy-start .btn.dark').click(); await p.wait_for_timeout(300); check(who,'works before the table is there','Day 2 of your' in await p.evaluate(TXT) and not await p.evaluate(MINE) and not p.errs,p.errs); await p.close()
  p=await page_(c,'#ciclo'); check(who,'sent once it is',len(await p.evaluate(MINE))==4,await p.evaluate(MINE)); await p.evaluate("()=>{window.__offline=true}"); await p.locator('[data-cy=feel][data-k=moody]').click(); await p.wait_for_timeout(200); check(who,'no signal: kept',await p.locator('[data-k=moody].on').count()==1 and not any(r['kind']=='feel' for r in await p.evaluate(MINE)))
  await p.evaluate("()=>{window.__offline=false;Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); await p.wait_for_timeout(1300); check(who,'then sent',any(r['data']=={'l':['moody']} for r in await p.evaluate(MINE))); check(who,'no errors',not p.errs,p.errs); await c.close()
async def two(b):
  who='two'; c=await ctx_(b,'iphone','light'); a=await page_(c,'?live&cycle=on&private&bed=#ciclo'); h=await page_(c,'?live&as=her#ciclo'); her=lambda:h.evaluate(TXT)
  await h.locator('[data-cy=who][data-k=her]').click(); await h.wait_for_timeout(200); x=await her(); check(who,'logged when it was private: she sees nothing yet','hasn’t started' in x and 'Day 2' not in x,x); check(who,'and I am told first','for both of you now' in await a.evaluate(TXT))
  await a.locator('[data-cy=ok]').click(); await h.wait_for_timeout(900); x=await her(); check(who,'after OK she sees it all','Day 2 of her period' in x and 'Cramps' in x,x); check(who,'told once',await a.locator('.cy-both').count()==0)
  check(who,'not kept on her phone','flow' not in (await h.evaluate("()=>localStorage.getItem('us-ciclo-u-you')||''")))
  await h.locator('[data-cy=gift][data-k=choco]').click(); await h.locator('[data-cy=gift][data-k=choco]').click(force=True); await h.wait_for_timeout(400); check(who,'chocolate sent once',await h.evaluate("()=>window.__sent.filter(([t,r])=>t==='nudges'&&/chocolate/.test(r.message)).length")==1 and await h.locator('[data-k=choco]').is_disabled())
  await a.evaluate("()=>window.__fakeIn('nudges',{message:'te manda chocolate 🍫'})"); await a.wait_for_timeout(500); await a.screenshot(path=str(OUT/'gift-card.png')); check(who,'it arrives as a card and sits with me',await a.locator('.toast-card').count()==1 and await a.locator('.cy-got svg').count()==1,[await a.locator('.toast-card').count(),await a.locator('.cy-got svg').count(),await a.evaluate('document.hidden')]); await a.locator('.toast-card').click(); await a.wait_for_timeout(300); check(who,'the card opens Mi ciclo','ciclo' in a.url)
  await a.evaluate("()=>{location.hash='diary'}"); check(who,'no errors',not a.errs+h.errs,a.errs+h.errs); await c.close()
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome'); j=[]
    if 'pages' in WHAT: j+=[pages(b,d,t) for d in DEV for t in ('light','dark')]
    if 'flow' in WHAT: j+=[flow(b,d,t) for d,t in (('iphone','light'),('ipad','dark'),('ipad-wide','light'))]
    if 'save' in WHAT: j.append(save(b))
    if 'two' in WHAT: j.append(two(b))
    sem=asyncio.Semaphore(5)
    async def go(x):
      async with sem: return await x
    for r in await asyncio.gather(*map(go,j),return_exceptions=True):
      if isinstance(r,Exception): check('run','finished',False,repr(r)[:500])
    await b.close(); print('failures:',V['bad']); sys.exit(1 if V['bad'] else 0)
asyncio.run(main())
