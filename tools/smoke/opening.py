# Opening and pull to refresh, with the real service worker and a pretend slow connection: times both, then ships a pretend
# new version and checks it arrives, then checks it opens offline. Usage: python3 opening.py APP_DIR [iphone|ipad|ipad-wide]
import asyncio, sys, shutil, tempfile, threading, time, hashlib, re
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from playwright.async_api import async_playwright
SRC = Path(sys.argv[1]).resolve(); ONLY = sys.argv[2:] or ['iphone', 'ipad', 'ipad-wide']
NET = .12   # seconds every request takes, to GitHub and to Supabase alike
DEV = {'iphone': dict(viewport={'width':390,'height':844}), 'ipad': dict(viewport={'width':820,'height':1180}), 'ipad-wide': dict(viewport={'width':1180,'height':820})}
TYPES = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
def copy_app(to):
    shutil.copytree(SRC, to, ignore=shutil.ignore_patterns('.git', 'tools', 'supabase'))
    f = to/'app.js'; f.write_text(re.sub(r"https://cdn\.jsdelivr\.net/[^']+", './fake-sb.js', f.read_text()))
    fake = (Path(__file__).parent/'fake-supabase.js').read_text()
    ms = int(NET*1000)
    fake = fake.replace('Promise.resolve(res).then(ok, bad)', f'new Promise((r) => setTimeout(() => r(res), {ms})).then(ok, bad)')
    fake = fake.replace("rpc: async () => ({ data: true, error: null })", f"rpc: () => new Promise((r) => setTimeout(() => r({{ data: true, error: null }}), {ms}))")
    (to/'fake-sb.js').write_text(fake)
def serve(root):
    class H(BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'
        def log_message(self, *a): pass
        def do_GET(self):
            time.sleep(NET)
            f = root/(self.path.split('?')[0].lstrip('/') or 'index.html')
            if not f.is_file(): self.send_response(404); self.send_header('Content-Length','0'); self.end_headers(); return
            b = f.read_bytes(); tag = '"%s"' % hashlib.md5(b).hexdigest()
            hit = self.headers.get('If-None-Match') == tag
            self.send_response(304 if hit else 200); self.send_header('ETag', tag); self.send_header('Cache-Control','max-age=600')
            self.send_header('Content-Type', TYPES.get(f.suffix,'application/octet-stream')); self.send_header('Content-Length', '0' if hit else str(len(b))); self.end_headers()
            if not hit: self.wfile.write(b)
    s = ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
WATCH = """()=>{window.__t={};const go=()=>{const s=document.getElementById('splash');if(s?.classList.contains('out')&&!__t.out)__t.out=performance.now();
 if(document.body&&document.getElementById('app')?.children.length&&!s&&!__t.done)return void(__t.done=performance.now());requestAnimationFrame(go)};requestAnimationFrame(go)}"""
async def main():
    fails = []
    def check(ok, what): print('  ', 'ok  ' if ok else 'FAIL', what); ok or fails.append(what)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for dn in ONLY:
          for theme in ('light', 'dark'):
            root = Path(tempfile.mkdtemp())/'app'; copy_app(root); srv = serve(root); url = f'http://127.0.0.1:{srv.server_port}/'
            ctx = await b.new_context(**DEV[dn], device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=theme)
            errs = []
            async def page():
                pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script('('+WATCH+')()'); return pg
            done = lambda pg: pg.wait_for_function('window.__t?.done', timeout=15000)
            pg = await page(); await pg.goto(url); await pg.wait_for_timeout(5000); await pg.close()   # first ever open: installs
            times = []
            for _ in range(3):
                pg = await page(); await pg.goto(url); await done(pg); times.append(await pg.evaluate('[__t.out,__t.done]')); await pg.close()
            o, d = (sorted(x)[1] for x in zip(*times)); print(f'{dn} {theme}: opening, heart leaves at {o:.0f} ms, page fully shown at {d:.0f} ms')
            async def pull(pg):
                await pg.wait_for_timeout(700); await pg.evaluate('window.scrollTo(0,0); window.__old = 1')
                c = await ctx.new_cdp_session(pg); x = DEV[dn]['viewport']['width']//2
                await c.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[dict(x=x, y=70)]))
                for y in range(80, 330, 25): await c.send('Input.dispatchTouchEvent', dict(type='touchMove', touchPoints=[dict(x=x, y=y)]))
                t = time.time(); await c.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
                await pg.wait_for_function('!window.__old && window.__t?.done', timeout=20000); return (time.time()-t)*1000
            pg = await page(); await pg.goto(url); await done(pg)
            print(f'   pull to refresh, letting go to page fully shown: {await pull(pg):.0f} ms')
            if theme == 'light':
                # a new version, picked up by pulling to refresh
                sw = root/'sw.js'; js = root/'config.js'
                sw.write_text(re.sub(r"us-v\d+", 'us-v99901', sw.read_text(), count=1)); js.write_text(js.read_text()+'\nwindow.__new = 1;')
                await pull(pg); check(await pg.evaluate('window.__new') == 1, 'pull to refresh brings the new version')
                await pg.wait_for_timeout(1500)
                # another, picked up just by opening
                sw.write_text(sw.read_text().replace('us-v99901', 'us-v99902')); js.write_text(js.read_text()+'\nwindow.__new = 2;')
                await pg.close(); pg = await page(); await pg.goto(url)
                try: await pg.wait_for_function('window.__new === 2 && window.__t.done', timeout=9000); ok = True
                except Exception: ok = False
                check(ok, 'opening brings the new version by itself')
                # shipped without a new VERSION: there from the next open
                js.write_text(js.read_text()+'\nwindow.__new = 3;'); await pg.close()
                pg = await page(); await pg.goto(url); await pg.wait_for_timeout(7500); await pg.close()
                pg = await page(); await pg.goto(url); await done(pg)
                check(await pg.evaluate('window.__new') == 3, 'a change without a new VERSION arrives by the next open')
                check(len(await pg.evaluate("caches.keys()")) <= 2, 'old versions are cleared away')
            (root/'index.html').rename(root/'gone'); await pg.close(); srv.shutdown(); srv.server_close()
            pg = await page(); await pg.goto(url+'?x=1#jar'); await pg.wait_for_timeout(1500)
            check(await pg.evaluate("!!document.getElementById('app')"), 'the app still opens with no connection')
            errs = [e for e in errs if 'fake-sb' not in e]; check(not errs, f'no page errors {errs[:3] or ""}')
            await ctx.close()
        await b.close()
    sys.exit(1 if fails else 0)
asyncio.run(main())
