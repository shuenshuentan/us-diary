# ¿Me conoces?: playing, going back, leaving halfway, turning the cards, without the table or signal, and two phones. Usage: python3 quiz.py APP_DIR OUT_DIR [pages|flow|save|two ...]
import sys, asyncio
from playwright.async_api import async_playwright
sys.argv[3:]=sys.argv[3:] or ['pages','flow','save','two']; WHAT=sys.argv[3:]
import importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('vjt',Path(__file__).parent/'viajes.py'); src=Path(spec.origin).read_text().rsplit('asyncio.run(main())',1)[0]; V={'__file__':spec.origin,'__name__':'vjt'}; exec(compile(src,spec.origin,'exec'),V)
check,ctx_,OUT,TXT,OVER,page_=(V[k] for k in ('check','ctx_','OUT','TXT','OVER','page_'))
V['DEV']['iphone-small']=(320,640); DEV=V['DEV']
MINE="(w)=>window.__quiz().filter(r=>r.author===w)"
TOLD="()=>window.__sent.filter(([t,r])=>t==='nudges'&&/Me conoces/.test(r.message||'')).map(([,r])=>r.message)"
async def tap(p,n): await p.locator(f'.qz-opt[data-n="{n}"]').click(); await p.wait_for_timeout(340)
async def play(p,a,g):
  for x,y in zip(a,g): await tap(p,x); await tap(p,y)
async def pages(b,dn,th):
  who=f'{dn} {th}'; c=await ctx_(b,dn,th)
  for u,n in (('#games','games'),('#conoces','new'),('?quiz=turn#conoces','turn'),('?quiz=wait#conoces','wait'),('?quiz=past#conoces','past')):
    p=await page_(c,u); check(who,n+' fits',not (await p.evaluate(OVER)),await p.evaluate(OVER)); await p.screenshot(path=str(OUT/f'{dn}-{th}-{n}.png'),full_page=True); check(who,n+' no errors',not p.errs,p.errs)
    if n=='turn': check(who,'her answers aren’t given away','Snooze' not in await p.evaluate(TXT) and 'Your turn' in await p.evaluate(TXT))
    if n=='past':
      x=await p.evaluate(TXT); check(who,'total from turned rounds only','From 2 rounds' in x and '90%' in x and '50%' in x,x); n0=await p.locator('.qz-row').count(); check(who,'finished rounds are folded away','You 4, Claudia 3' not in x); await p.locator('.qz-past').click(); await p.wait_for_timeout(100); check(who,'and open',await p.locator('.qz-row').count()==n0+2 and 'You 4, Claudia 3' in await p.evaluate(TXT)); await p.screenshot(path=str(OUT/f'{dn}-{th}-folded.png'),full_page=True)
      await p.locator('.qz-hero .btn').click(); await p.wait_for_timeout(200)
      await p.locator('.qz-card').nth(1).click(); await p.wait_for_timeout(900); check(who,'cards fit',not (await p.evaluate(OVER)),await p.evaluate(OVER)); await p.screenshot(path=str(OUT/f'{dn}-{th}-cards.png'),full_page=True)
      await p.locator('[data-qz=all]').click(); await p.wait_for_timeout(1300); await p.screenshot(path=str(OUT/f'{dn}-{th}-party.png')); await p.wait_for_timeout(2700); await p.screenshot(path=str(OUT/f'{dn}-{th}-done.png'),full_page=True); check(who,'party clears up',await p.locator('.qz-party').count()==0); check(who,'done fits',not (await p.evaluate(OVER)),await p.evaluate(OVER))
    await p.close()
  # every question, both ways, on screen: nothing runs under the dock or off the side
  p=await page_(c,'#conoces'); bad=await p.evaluate("""async()=>{const {ROUNDS}=await import('/quizset.js');const bad=[];if(ROUNDS.some(r=>r.q.length!==5||r.q.some(q=>q.length!==3||q[2].length!==4||new Set(q[2]).size!==4||!/\\{n\\}/.test(q[1]))))bad.push('shape');return bad}"""); check(who,'questions well formed',not bad,bad)
  await p.locator('.qz-hero .btn').click(); await p.wait_for_timeout(500); await p.screenshot(path=str(OUT/f'{dn}-{th}-play1.png'))
  r=await p.evaluate("""async()=>{const {ROUNDS}=await import('/quizset.js'),bad=[],h=document.querySelector('.qz-ask h2'),o=[...document.querySelectorAll('.qz-opt')],dock=document.querySelector('.nav').getBoundingClientRect(),floor=dock.top>innerHeight/2?dock.top:innerHeight;
    for(const r of ROUNDS)for(const q of r.q)for(const t of [q[0],q[1].replaceAll('{n}','Claudia')]){h.textContent=t;o.forEach((e,i)=>{e.textContent=q[2][i]});const end=o[3].getBoundingClientRect().bottom;if(end>floor||h.scrollWidth>h.clientWidth+1||o.some(e=>e.scrollWidth>e.clientWidth+1))bad.push([t,Math.round(end),Math.round(floor)])}return bad}"""); check(who,'every question fits above the dock',not r,[len(r),r[:3]])
  await p.close(); p=await page_(c,'#conoces'); await p.locator('.qz-hero .btn').click(); await tap(p,1); await p.wait_for_timeout(300); await p.screenshot(path=str(OUT/f'{dn}-{th}-play2.png')); check(who,'no errors playing',not p.errs,p.errs); await c.close()
async def flow(b,dn,th):
  who=f'{dn} {th} flow'; c=await ctx_(b,dn,th); p=await page_(c,'#games'); txt=lambda:p.evaluate(TXT)
  await p.locator('[data-action=open-conoces]').click(); await p.wait_for_timeout(200); check(who,'opens from Juegos',await p.locator('.qz-hero').count()==1 and p.url.endswith('#conoces'))
  await p.locator('.qz-hero .btn').click(); await p.wait_for_timeout(150); o=p.locator('.qz-opt[data-n="2"]'); await o.click(); await p.evaluate("()=>document.querySelector('.qz-opt[data-n=\"0\"]').click()"); await p.wait_for_timeout(400); check(who,'two quick taps count once','Guess Claudia' in await txt() and await p.locator('.qz-bar .on').count()==1)
  await p.locator('[data-qz=back]').click(); await p.wait_for_timeout(100); check(who,'back','About you' in await txt() and await p.locator('.qz-bar .on').count()==0); await tap(p,1); await tap(p,3); await tap(p,2)
  await p.locator('[data-qz=hub]').click(); await p.wait_for_timeout(100); check(who,'halfway','halfway through Mornings' in await txt()); await p.reload(); await p.wait_for_timeout(2300); check(who,'still halfway after closing the app','halfway through Mornings' in await txt()); check(who,'nothing sent yet',not await p.evaluate(MINE,'u-me') and not await p.evaluate(TOLD))
  await p.locator('.qz-hero .btn').click(); await p.wait_for_timeout(100); check(who,'right where you left it',await p.locator('.qz-bar .on').count()==3); await tap(p,0); await play(p,[0,1,2],[1,1,1]); await p.wait_for_timeout(500)
  r=await p.evaluate(MINE,'u-me'); check(who,'saved',[q['data'] for q in r]==[{'a':[1,2,0,1,2],'g':[3,0,1,1,1]}],r); check(who,'told once',await p.evaluate(TOLD)==['played ¿Me conoces? Your turn 🤔'],await p.evaluate(TOLD)); check(who,'waiting','Waiting for Claudia' in await txt())
  for k in range(2): await p.locator('.qz-hero .btn').click(); await play(p,[0]*5,[0]*5); await p.wait_for_timeout(200)
  check(who,'not more than three ahead','catching up' in await txt() and await p.locator('[data-qz=play]').count()==0); check(who,'no errors',not p.errs,p.errs); await p.close()
  p=await page_(c,'?quiz=turn#diary'); check(who,'Home says it’s your turn','It’s your turn' in await txt()); await c.close()
async def save(b):
  who='save'; c=await ctx_(b,'iphone','light'); p=await page_(c,'?noquiz#conoces'); await p.locator('.qz-hero .btn').click(); await play(p,[0]*5,[1]*5); await p.wait_for_timeout(700)
  check(who,'works before the table is there',not p.errs and 'saved on this phone' in await p.evaluate(TXT) and not await p.evaluate(TOLD),[p.errs,await p.evaluate(TXT)]); await p.close()
  p=await page_(c,'#conoces'); check(who,'sent and told once it is',len(await p.evaluate(MINE,'u-me'))==1 and len(await p.evaluate(TOLD))==1); await p.evaluate("()=>{window.__offline=true}"); await p.locator('.qz-hero .btn').click(); await play(p,[0]*5,[1]*5); await p.wait_for_timeout(300); check(who,'no signal: kept','as soon as there’s signal' in await p.evaluate(TXT) and len(await p.evaluate(MINE,'u-me'))==1)
  await p.evaluate("()=>{window.__offline=false;Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); await p.wait_for_timeout(1500); check(who,'then sent',len(await p.evaluate(MINE,'u-me'))==2); check(who,'no errors',not p.errs,p.errs); await c.close()
async def two(b):
  who='two'; c=await ctx_(b,'iphone','light'); a=await page_(c,'?live#conoces'); h=await page_(c,'?live&as=her#conoces')
  await a.bring_to_front(); await a.locator('.qz-hero .btn').click(); await play(a,[1,0,2,0,1],[0,0,1,2,3]); await h.bring_to_front(); await h.wait_for_timeout(900); x=await h.evaluate(TXT); check(who,'her phone says it’s her turn','Shuen has played Mornings' in x and 'Snooze' not in x,x)
  await h.locator('.qz-hero .btn').click(); await play(h,[0,0,1,1,3],[1,2,2,3,1]); await h.wait_for_timeout(500); check(who,'she goes straight to the cards',await h.locator('button.qz-card').count()==5); check(who,'she says the cards are ready',await h.evaluate(TOLD)==['played ¿Me conoces? too. Turn the cards over 👀'],await h.evaluate(TOLD))
  await h.locator('[data-qz=all]').click(); await h.wait_for_timeout(200); s=await h.locator('.qz-score b').all_inner_texts(); check(who,'her score',s==['3','4'],s); t=await h.evaluate(TXT); check(who,'and who won','You know' not in t and 'Shuen knows you better' in t,t)
  await a.bring_to_front(); await a.wait_for_timeout(900); check(who,'mine are ready too','both played Mornings' in await a.evaluate(TXT)); await a.locator('.qz-hero .btn').click(); await a.locator('[data-qz=all]').click(); await a.wait_for_timeout(200); s=await a.locator('.qz-score b').all_inner_texts(); check(who,'same result from my side',s==['4','3'],s)
  await a.evaluate("()=>window.__fakeIn('nudges',{message:'played ¿Me conoces? Your turn 🤔'})"); await a.wait_for_timeout(400); check(who,'arrives as a card',await a.locator('.toast-card').count()==1); await a.screenshot(path=str(OUT/'news-card.png'))
  check(who,'no errors',not a.errs+h.errs,a.errs+h.errs); await c.close()
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome'); j=[]
    if 'pages' in WHAT: j+=[pages(b,d,t) for d in DEV for t in ('light','dark')]
    if 'flow' in WHAT: j+=[flow(b,d,t) for d,t in (('iphone','light'),('ipad','dark'),('ipad-wide','light'))]
    if 'save' in WHAT: j.append(save(b))
    if 'two' in WHAT: j.append(two(b))
    sem=asyncio.Semaphore(4)
    async def go(x):
      async with sem: return await x
    for r in await asyncio.gather(*map(go,j),return_exceptions=True):
      if isinstance(r,Exception): check('run','finished',False,repr(r)[:500])
    await b.close(); print('failures:',V['bad']); sys.exit(1 if V['bad'] else 0)
asyncio.run(main())
