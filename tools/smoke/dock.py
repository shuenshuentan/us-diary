# The dock stays at the bottom of the iPhone when the phone goes on reporting a keyboard-sized screen after the keyboard has gone,
# after a date box has had focus, and after a redraw takes the box you were typing in away. Usage: python3 dock.py APP_DIR OUT_DIR
import sys, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
APP=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
FAKE=(Path(__file__).parent/'fake-supabase.js').read_text(); CFG=(APP/'config.js').read_text().replace("zljzixcpmunngwkylgdf.supabase.co","demo.supabase.co")
TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'}
FAKESIZE='''(()=>{Object.defineProperty(navigator,'standalone',{value:true});window.__short=0;
const W=Object.getOwnPropertyDescriptor(window,'innerHeight').get,V=Object.getOwnPropertyDescriptor(VisualViewport.prototype,'height').get,C=Object.getOwnPropertyDescriptor(Element.prototype,'clientHeight').get;
Object.defineProperty(window,'innerHeight',{get(){return window.__short||W.call(window)},configurable:true});Object.defineProperty(VisualViewport.prototype,'height',{get(){return window.__short||V.call(this)}});
Object.defineProperty(Element.prototype,'clientHeight',{get(){return this===document.documentElement&&window.__short||C.call(this)}});
window.__say=(h)=>{window.__short=h;visualViewport.dispatchEvent(new Event('resize'));window.dispatchEvent(new Event('scroll'))}})()'''
DOCK="()=>{const e=document.querySelector('.nav');return getComputedStyle(e).display==='none'?-1:Math.round(e.getBoundingClientRect().bottom)}"
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome'); bad=0
    async def run(tab,th):
      nonlocal bad
      c=await b.new_context(viewport={'width':390,'height':844},screen={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block',color_scheme=th); await c.add_init_script(FAKESIZE); p=await c.new_page(); errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
      async def h(route):
        u=route.request.url
        if 'cdn.jsdelivr.net' in u: return await route.fulfill(body=FAKE,content_type='text/javascript')
        if not u.startswith('http://app.test/'): return await route.fulfill(status=404,body='')
        f=u.split('http://app.test/',1)[1].split('?')[0].split('#')[0] or 'index.html'
        if f=='config.js': return await route.fulfill(body=CFG,content_type='text/javascript')
        f=APP/f; await (route.fulfill(body=f.read_bytes(),content_type=TYPES.get(f.suffix,'application/octet-stream')) if f.exists() else route.fulfill(status=404,body=''))
      await p.route('**/*',h)
      def check(n,ok,i=''):
        nonlocal bad
        bad+=not ok; print('ok  ' if ok else 'FAIL',tab,th,n,'' if ok else i,flush=True)
      await p.goto(f'http://app.test/#{tab}'); await p.wait_for_timeout(2400); low=await p.evaluate(DOCK); check('dock at the bottom',low>750,low)
      await p.evaluate('__say(471)'); await p.wait_for_timeout(100); d=await p.evaluate(DOCK); check('stays there when every size is short',d==low,d)
      await p.reload(); await p.evaluate('__say(471)'); await p.wait_for_timeout(2400); d=await p.evaluate(DOCK); check('and when it opens that way',d==low,d); await p.evaluate('__say(0)')
      if tab=='viajes':
        await p.fill('[data-keep=vj-place]','Oslo'); await p.evaluate('__say(471)'); await p.wait_for_timeout(100); check('hidden while typing',await p.evaluate(DOCK)==-1)
        await p.locator('[data-vjf=place] .btn').click(); await p.wait_for_timeout(700); d=await p.evaluate(DOCK); check('back at the bottom after Add',d==low,d); await p.screenshot(path=str(OUT/f'{th}.png'))
        await p.evaluate('__say(0)'); await p.locator('.vj-row .btn').first.click(); await p.evaluate("()=>document.querySelector('[data-keep=vj-from]').focus()"); await p.evaluate('__say(471)'); await p.wait_for_timeout(200); d=await p.evaluate(DOCK); check('a date box doesn’t lift it',d==low,d)
      check('no errors',not errs,errs); await c.close()
    await asyncio.gather(*[run(t,th) for t in ('viajes','diary','question') for th in ('light','dark')]); await b.close(); print('failures:',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
