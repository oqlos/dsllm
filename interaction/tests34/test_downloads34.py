from pathlib import Path
from playwright.sync_api import sync_playwright
from hashlib import sha256
import os,sys,time
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('SW26_CHROMIUM'),args=['--disable-dev-shm-usage','--disable-gpu','--disable-software-rasterizer','--renderer-process-limit=1','--enable-low-end-device-mode','--disable-features=BackForwardCache'])
 ctx=b.new_context(accept_downloads=True,offline=True,viewport={'width':1152,'height':940},reduced_motion="reduce")
 p=ctx.new_page()
 p.set_default_timeout(60000)
 p.on('pageerror',lambda e: print('Error',str(e)[:160],flush=True))
 p.on('crash',lambda *a: print('Crash',flush=True))
 p.goto(Path('DSLLM-v34.svgdoc.svg').resolve().as_uri(),wait_until='commit')
 p.locator('iframe').wait_for()
 f=p.frames[-1]
 f.locator('section > .pv > nav').wait_for()
 f.get_by_role('button',name='Pliki (18)',exact=True).click()
 rows=f.locator('section > .pv > .pv-stage .pv-row')
 assert rows.count()==18
 sums={name:sha for sha,name in (r.split('  ',1) for r in Path('unpacked/SHA256SUMS.txt').read_text().splitlines())}
 sums['SHA256SUMS.txt']=sha256(Path('unpacked/SHA256SUMS.txt').read_bytes()).hexdigest()
 seen=set()
 for r in rows.all():
  time.sleep(0.65)
  target=r.locator('strong').first.inner_text()
  assert target not in seen and target in sums
  with p.expect_download(timeout=10000) as ev:
   r.get_by_role('button',name='Pobierz',exact=True).click()
  d=ev.value
  assert d.suggested_filename==target,(target,d.suggested_filename)
  assert sha256(d.path().read_bytes()).hexdigest()==sums[target]
  print(target, 'OK',flush=True)
  d.delete()
  seen.add(target)
 print('PASS 18/18 downloads from actual browser buttons with matching original SHA-256',flush=True)
 ctx.close();b.close()
