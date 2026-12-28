# The cards for what your partner sends you (besito, besitos, hug, snack, notita): right words, face and picture, on screen, clear of the tabs, and gone by themselves or on a tap.
# Usage: python3 sent.py APP_DIR OUT_DIR [devices...] [light|dark]
import sys, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text()
CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
DEV={'iphone':(390,844),'iphone-small':(320,568),'ipad':(820,1180),'ipad-wide':(1180,820)}
LONG='Hace mucho frío hoy, ponte la chaqueta gorda y no te olvides de la bufanda <3 que luego te pones malito y me preocupo muchísimo por ti, mi amor. Y come algo rico, bebé, que te quiero mucho mucho mucho!'
SENDS=[('besito',None,'te mandó un besito'),('besitos',None,'te mandó 2 besitos'),('hug','sent you a hug 🤗','sent you a hug'),('snack','sent you a snack 🍪','sent you a snack'),('notita','Ponte la chaqueta','Ponte la chaqueta'),('long',LONG,LONG)]
# [name, table, event, row (as JS, with `her`, `me`, `mine` = a page of yours), words, where a tap goes (None: no card)]
NEWS=[
 ('page','entries','INSERT','{id:"e1",author:her,body:"x"}','wrote a new page',''),
 ('letter','entries','INSERT','{id:"e2",author:her,body:"x",open_at:"2099-01-01"}','wrote you a letter','diary'),
 ('own page','entries','INSERT','{id:"e3",author:me,body:"x"}',None,''),
 ('reply','replies','INSERT','{id:"r1",author:her,entry_id:mine}','replied to your page',''),
 ('reaction','reactions','INSERT','{author:her,entry_id:mine,emoji:"🫶"}','reacted to your page',''),
 ('answer','answers','INSERT','{id:"a1",author:her,question_date:day,body:"x"}','answered today’s question','question'),
 ('answer edit','answers','UPDATE','{id:"a1",author:her,question_date:day,body:"y"}',None,''),
 ('secret ask','answers','INSERT','{id:"a2",author:her,question_date:day,body:ask+"x"}',None,''),
 ('mood','daily_moods','UPDATE','{user_id:her,day,mood:"sad"}','is feeling sad today','diary'),
 ('love','love_items','UPDATE','(()=>{const l=st.loveItems.find(x=>x.for_user===me)||(st.loveItems.push({id:"lv",for_user:me,title:"Flowers"}),st.loveItems.at(-1));return {...l,title:"Flowers",done_count:(l.done_count||0)+1}})()','did something on your list: Flowers','loved'),
 ('countdown','countdowns','INSERT','{id:"c1",created_by:her,title:"Tokio"}','added a countdown: Tokio','plans/coming'),
 ('idea','date_ideas','INSERT','{id:"i1",added_by:her,title:"Picnic",created_at:"2026-01-02"}','dropped a date idea in the jar: Picnic','jar'),
 ('been','date_ideas','INSERT','{id:"i2",added_by:her,title:"Ramen",created_at:"2026-01-02",done_at:"2026-01-01"}','added a date you’ve been on: Ramen','plans/been'),
 ('watch','watch_items','INSERT','{id:"w1",added_by:her,title:"Up"}','added to the watch list: Up','plans/watch'),
 ('pizza','pizza_places','INSERT','{id:"p1",added_by:her,name:"Ciak",slices:4}','gave a pizza place 4 slices: Ciak','plans/pizza'),
 ('book','books','INSERT','{id:"b1",added_by:her,title:"Dune"}','added a book to the book club: Dune','plans/books'),
 ('bill','bills','INSERT','{id:"l1",added_by:her,place:"Yardbird",lines:[]}','added a bill to split: Yardbird','plans/bills'),
 ('suggestion','suggestions','INSERT','{id:"s1",added_by:her,body:"Can we have <3 stickers for our pages?"}','dropped a suggestion in the box: Can we have <3 stickers for our pages?','diary'),
 ('suggestion done','suggestions','UPDATE','(()=>{st.suggestions.unshift({id:"s1",added_by:me,body:"Stickers"});return {id:"s1",added_by:me,body:"Stickers",done_at:"2026-01-03"}})()','crossed off a suggestion: Stickers','diary'),
 ('reminder','reminders','INSERT','{id:"m1",created_by:her,title:"Milk"}','added a reminder: Milk','diary'),
 ('round','doodle_rounds','INSERT','{id:"o1",created_by:her,prompt:"A cat"}','wants you both to draw: A cat','draw'),
 ('drawing','doodles','INSERT','{id:"d1",author:her,kind:"note"}','drew you something',''),
 ('deleted','watch_items','DELETE','{id:"w9",added_by:her}',None,''),
]
async def news(pg,check,dn,theme,me):
  for name,table,ev,row,words,to in NEWS:
    r=await pg.evaluate('''([table,ev,row])=>{const st=window.__st,her=window.__her(),me=st.user.id,mine=st.entries.find(e=>e.author===me)?.id,day=window.__day(),ask=window.__ask;st.message='';st.card=null;
      const n=eval('('+row+')');window.__news(table,{eventType:ev,new:n});const t=document.querySelector('.toast-card');if(!st.message)return null;
      const b=t.getBoundingClientRect();return {line:t.querySelector('.tc-text span').textContent,go:t.dataset.go,pic:!!t.querySelector('.tc-emo')?.textContent,l:b.left,r:b.right}}''',[table,ev,row])
    if words is None: check('news '+name+' stays quiet',r is None,r); continue
    check('news '+name,r and r['line']==words and (r['pic'] or name=='mood') and (not to or r['go']==to) and r['l']>=8 and r['r']<=pg.viewport_size['width']-8,r)
    if name in('page','answer','mood','countdown','reaction','drawing','suggestion'): await pg.wait_for_timeout(420); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{me[-3:]}-news-{name}.png'),clip={'x':0,'y':0,'width':pg.viewport_size['width'],'height':230})
  await pg.evaluate('window.__news("answers",{eventType:"INSERT",new:{id:"zz",author:window.__her(),question_date:window.__day(),body:"x"}})'); await pg.wait_for_timeout(450)
  await pg.locator('.toast-card').click(timeout=2000); await pg.wait_for_timeout(300)
  check('a tap goes there',await pg.evaluate('window.__st.tab')=='question' and await pg.locator('.toast').count()==0)
  # a drawing opens the drawing itself; a page opens on that page
  await pg.evaluate('''()=>{const st=window.__st,her=window.__her(),id='11111111-2222-3333-4444-555555555555',d={id,author:her,kind:'note',strokes:[{c:'#000',w:8,p:[100,100,300,300]}],created_at:new Date().toISOString()};window.__news('doodles',{eventType:'INSERT',new:d});st.doodles.unshift(d)}''')
  await pg.wait_for_timeout(450); await pg.locator('.toast-card').click(timeout=2000); await pg.wait_for_timeout(700)
  await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{me[-3:]}-tap-drawing.png'))
  check('a drawing opens',await pg.evaluate('window.__st.tab')=='draw' and await pg.get_by_text('Draw back').is_visible())
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); bad=0
    for dn,(w,h_) in DEV.items():
      if set(DEV)&set(sys.argv[3:]) and dn not in sys.argv[3:]: continue
      for theme in [x for x in ('light','dark') if x in sys.argv[3:] or not {'light','dark'}&set(sys.argv[3:])]:
        for me in ('','as=her'):
          ctx=await b.new_context(viewport={'width':w,'height':h_},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block',color_scheme=theme)
          pg=await ctx.new_page(); errs=[]
          pg.on('pageerror',lambda e:errs.append(str(e)))
          async def h(route):
            u=route.request.url
            if 'cdn.jsdelivr.net' in u: return await route.fulfill(body=FAKE,content_type='text/javascript')
            if not u.startswith('http://app.test/'): return await route.fulfill(status=404,body='')
            path=u.split('http://app.test/',1)[1].split('?')[0].split('#')[0] or 'index.html'
            if path=='config.js': return await route.fulfill(body=CFG,content_type='text/javascript')
            f=APP/path
            if not f.exists(): return await route.fulfill(status=404,body='')
            body=f.read_bytes()
            if path=='app.js': body+=b'\nwindow.__in = (id, message) => besitoIn({ id, message, author: partnerId(), created_at: new Date().toISOString() }); window.__flash = flash; window.__care = sendCare; window.__fail = fail; window.__secret = () => { const s = SECRETS.find((x) => !secretsFound().has(x.key)); findSecret(s.key); }; window.__news = newsIn; window.__st = state; window.__her = () => partnerId(); window.__day = dateKey; window.__ask = ASK_MARK;'
            await route.fulfill(body=body,content_type=TYPES.get(f.suffix,'application/octet-stream'))
          await pg.route('**/*',h)
          def check(name,ok,info=''):
            nonlocal bad
            if not ok: bad+=1; print('FAIL',dn,theme,me,name,info)
          await pg.goto(f'http://app.test/?{me}#diary')
          try: await pg.wait_for_function('!!window.__in', timeout=8000)
          except Exception: print('did not load', dn, errs); sys.exit(1)
          await pg.wait_for_timeout(1500)
          for i,(name,msg,words) in enumerate(SENDS):
            await pg.evaluate('([i,m])=>window.__in("sent"+i,m)',[i,msg]); await pg.wait_for_timeout(600)
            r=await pg.evaluate('''()=>{const t=document.querySelector('.toast-card');if(!t)return null;const b=t.getBoundingClientRect(),nav=document.querySelector('.pad nav')?.getBoundingClientRect();
              return {n:document.querySelectorAll('.toast').length,line:t.querySelector('.tc-text span').textContent,art:t.querySelector('.tc-emo')?.textContent,face:!!t.querySelector('.tc-face svg'),kind:t.querySelector('.tc-face').className,who:t.querySelector('b').textContent,l:b.left,r:b.right,t:b.top,b:b.bottom,nav:nav?[nav.left,nav.top,nav.right,nav.bottom]:null}}''')
            check(name,r and r['n']==1 and r['line']==words and r['face'] and r['art']=={'besito':'💋','besitos':'💋','hug':'🤗','snack':'🍪','notita':'✉️','long':'✉️'}[name],r)
            if r:
              check(name+' on screen',r['l']>=8 and r['r']<=w-8 and r['t']>=0 and r['b']<=h_,r)
              check(name+' in the middle',abs((r['l']+r['r'])/2-w/2)<2,r)
              n=r['nav']; check(name+' clear of tabs',not n or r['r']<=n[0] or r['l']>=n[2] or r['b']<=n[1] or r['t']>=n[3],r)
              if name=='hug': check('who',r['kind']==('tc-face tc-arch' if me else 'tc-face tc-cloud'),r); print(dn,theme,r['who'],r['nav'],r['t'])
            if name=='long': check('a long note shows whole',await pg.evaluate('(()=>{const e=document.querySelector(".tc-text span");return e.scrollHeight<=e.clientHeight+1})()'))
            await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{me[-3:]}-{name}.png'))
          # what you send yourself: the same card with your own face. The besito button and the note box, tapped for real; the rest through the code they call
          mine='tc-cloud' if me else 'tc-arch'; to='Shuen' if me else 'Claudia'
          async def own(name,title,line,emo,face=mine):
            await pg.wait_for_timeout(450); r=await pg.evaluate('''()=>{const t=document.querySelector('.toast-card');if(!t)return null;const b=t.getBoundingClientRect();return [t.querySelector('b').textContent,t.querySelector('.tc-text span').textContent,t.querySelector('.tc-emo').textContent,t.querySelector('.tc-face').classList[1],b.left>=8&&b.right<=innerWidth-8&&Math.abs((b.left+b.right)/2-innerWidth/2)<2]}''')
            check('sent '+name,r==[title,line,emo,face,True],r); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{me[-3:]}-own-{name}.png'))
          await pg.locator('.t-kiss').click(); await own('besito','Besito enviado',f'a {to}','💋')
          await pg.locator('.t-kiss').click(); await own('besitos','2 besitos enviados',f'a {to}','💋')
          await pg.locator('input[name=message]').fill('Hola'); await pg.locator('input[name=message]').press('Enter'); await own('notita','Notita enviada',f'a {to}','✉️')
          for k,ti,e in (('hug','Hug sent','🤗'),('snack','Snack sent','🍪')): await pg.evaluate('k=>window.__care(k)',k); await own(k,ti,f'to {to}',e)
          await pg.evaluate('window.__in("y",null)'); await pg.wait_for_timeout(450); await pg.locator('.toast-card').click(timeout=2000); check('tap closes',await pg.locator('.toast').count()==0)
          await pg.evaluate('window.__in("z",null)'); await pg.wait_for_timeout(3100); check('leaves by itself',await pg.locator('.toast').count()==0)
          await pg.evaluate('window.__in("w",null)'); await pg.evaluate('window.__fail(new Error("No signal"))'); await pg.wait_for_timeout(100); check('an error after a card shows the error',await pg.locator('.toast-card').count()==0 and (await pg.locator('.toast').inner_text()).split()==['No','signal','😕'])
          # everything else: the same card, shorter, with no face, and its emoji on the right
          for name,msg,words,emo in (('settled','Settled. You’re even! 💸','Settled. You’re even!','💸'),('hint','Hold it to settle up 👆','Hold it to settle up','👆'),('drawn','You’ve already drawn this one ✏️','You’ve already drawn this one','✏️'),('no emoji','Chapter 3','Chapter 3',None),('long error','This phone isn’t signed up yet. Turn them off and on again. 😕','This phone isn’t signed up yet. Turn them off and on again.','😕')):
            await pg.evaluate('m=>window.__flash(m)',msg); await pg.wait_for_timeout(500)
            r=await pg.evaluate("""()=>{const t=document.querySelector('.toast-slim'),b=t.getBoundingClientRect(),e=t.querySelector('.tc-emo');return {words:t.querySelector('b').textContent,emo:e?e.textContent:null,face:!!t.querySelector('.tc-face'),l:b.left,r:b.right,h:b.height,w:b.width}}""")
            check('short card '+name,r['words']==words and r['emo']==emo and not r['face'] and r['h']<(76 if name=='long error' or w<350 else 52) and abs((r['l']+r['r'])/2-w/2)<2 and r['l']>=8 and abs(r['w']-min(330,w-40))<6,r); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{me[-3:]}-short-{name.replace(" ","-")}.png'))
          await pg.locator('.toast').click(timeout=2000)
          await pg.evaluate("""()=>{const s=window.__secret()}"""); await pg.wait_for_selector('.secret-pop',timeout=3000); await pg.wait_for_timeout(700)
          r=await pg.evaluate("""()=>{const b=document.querySelector('.secret-pop').getBoundingClientRect();return [b.left,b.right,b.height,b.top]}"""); check('found secret',abs((r[0]+r[1])/2-w/2)<2 and r[2]<60 and abs(r[3]-(108 if dn.startswith('ipad') else 40))<4,r); await pg.screenshot(path=str(OUT/f'{dn}-{theme}-{me[-3:]}-secret.png')); await pg.evaluate("document.querySelector('.secret-pop').remove()")
          await news(pg,check,dn,theme,me)
          check('errors',not errs,errs[:3]); await ctx.close()
    await b.close(); print('failures:',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
