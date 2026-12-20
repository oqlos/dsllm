// Optional Playwright smoke test for tests/serve.sh. Run on a fresh demo volume only.
'use strict';
const assert=require('node:assert/strict');
const { chromium }=require('playwright');
const fs=require('node:fs');
const {SW_CODE,SW26_CHROMIUM,SW_SZYBKAWYCENA_URL='http://127.0.0.1:8413',SW_APPLICATION_URL='http://127.0.0.1:8412'}=process.env;
const sites=['kuchnie-poznan','cnc-lodz','serwis-gdansk'];
const errors=[];
const store=SW_SZYBKAWYCENA_URL;
const studio=SW_APPLICATION_URL;
for(const base of [store,studio])assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/);
assert(SW_CODE,'Set SW_CODE from bin/console.php code for an isolated test volume.');
async function account(browser,site,user){
  const page=await browser.newPage({viewport:{width:416,height:820}});
  page.setDefaultTimeout(7500);
  await page.context().route('**/*',route=>{
    const url=new URL(route.request().url());
    return url.hostname==='127.0.0.1'&&url.protocol==='http:'?route.continue():route.abort();
  });
  page.on('pageerror',e=>errors.push(e.name));
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname.split('/')[1]])});
  await page.goto(site+'/auth/start');await page.fill('input[name=password]',SW_CODE);
  await Promise.all([page.waitForURL(site+'/**'),page.click('[name=user][value="'+user+'"]')]);
  await page.locator('[data-action=logout]').first().waitFor();
  return page;
}
async function checkout(browser,slug,i){
  const suffix=i===0?'':String(i+1);
  const page=await account(browser,store,'customer'+suffix),seller=await account(browser,store,'business'+suffix);
  const open=store+'/shop/'+slug;
  await page.goto(store+'/s/'+slug+'/app/');
  const url=await page.locator('#store28').getAttribute('href');
  assert.equal(url,'https://szybkawycena.pl/zakupy/'+slug);
  await page.goto(open);
  const action=(p,name)=>p.locator('[data-action=shop-'+name+']').first().click();
  await action(page,'choose');await action(page,'order');await action(page,'checkout');
  await page.click('[name=action][value=pay]');await page.getByText('Opłacono',{exact:true}).first().waitFor();
  await seller.goto(open);
  await seller.click('[data-action=shop-schedule] button');
  if(i===2)await action(seller,'perform');
  else{
    await action(seller,'produce');await action(seller,'pack');
    await seller.fill('[name=tracking]','TEST-2026-1200');await seller.click('[data-action=shop-ship] button');
  }
  await seller.locator('[data-action=shop-ship], [data-action=shop-perform]').waitFor({state:'detached'});
  await page.reload();await action(page,'receive');await page.locator('[data-action=shop-star]').last().click();
  await page.getByText('Ocena 5/5',{exact:true}).first().waitFor();
  await seller.context().close();await page.context().close();
  console.log('PASS '+slug+' · PWA, formularz, płatność, realizacja, odbiór i ocena');
}
(async()=>{
  const browser=await chromium.launch({executablePath:SW26_CHROMIUM||undefined,
    args:['--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=3','--no-proxy-server']});
  try{
    const panel=await account(browser,studio,'admin');
    await panel.locator('[href$="project?native=true"]').first().waitFor();
    assert.equal(await panel.locator('[href$="project?native=true"]').count(),3);
    for(const slug of sites){
      const [download]=await Promise.all([panel.waitForEvent('download'),panel.locator('[href*="/'+slug+'/versions/1/project?native=true"]').first().click()]);
      assert.equal(await download.failure(),null);
      assert(fs.statSync(await download.path()).size>9000000);
      assert(download.suggestedFilename().endsWith('.svgdoc.svg'));
      await download.delete();
    }
    await panel.context().close();console.log('PASS Studio · pobrano 3 zestawy instalatorów SVGDoc');
    for(const [i,slug] of sites.entries())await checkout(browser,slug,i);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(err=>{console.error(err.message.replace(/[A-Za-z0-9_-]{22,}/g,'test-id'));process.exitCode=1;});

