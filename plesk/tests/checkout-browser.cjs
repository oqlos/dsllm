// Start on the local isolated demo only. Never contacts an external service.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const host='http://127.0.0.1:8413', portal='https://szybkawycena.pl';
const rows=[
['kuchnie-poznan','korpus','','12:00','pay ship deliver approve finish receive'],
['cnc-lodz','panel','2','','pay ship deliver receive'],
['cnc-lodz','uchwyt','2','','pay ship deliver receive'],
['serwis-gdansk','opony','3','09:00','pay finish receive']
];
(async()=>{
const browser=await chromium.launch({executablePath:process.env.SW26_CHROMIUM,args:['--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=1','--no-proxy-server']});
const errors=[];
try{
 for(const [slug,sku,num,slot,sequence] of rows){
   const ctx=await browser.newContext({viewport:{width:360,height:810},locale:'pl-PL',reducedMotion:'reduce'});
   await ctx.route('**/*',r=>['http://127.0.0.1:8414',host].includes(new URL(r.request().url()).origin)?r.continue():r.abort());
   const p=await ctx.newPage(); p.setDefaultTimeout(7500);
   p.on('pageerror',e=>errors.push(e.name));
   const idle=()=>p.locator('[aria-busy=true]').waitFor({state:'detached'});
   const click=async selector=>{await p.locator(selector).click();await idle()};
   const snap=async label=>{if(process.env.SW_SHOTS)await p.screenshot({path:process.env.SW_SHOTS+'/'+label+'.jpg',type:'jpeg',quality:86,animations:'disabled',fullPage:true})};
   await p.goto(host+'/zakupy/'+slug);await p.locator('#prompt').waitFor();await idle();
   if(sku==='uchwyt'){await p.locator('#prompt').fill('Potrzebuję uchwytu');await click('[data-act=match]')}
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await snap(sku+'-start');
   if(sku==='korpus'){await p.setViewportSize({width:1152,height:800});await snap('korpus-wide');await p.setViewportSize({width:360,height:810})}
   await p.locator('#account a').click();
   await p.locator('[name=password]').fill(process.env.SW_CODE);
   await p.locator('button[value="customer'+num+'"]').click();
   await p.locator('[data-act=logout]').waitFor();await idle();
   if(sku==='korpus'){await p.locator('#prompt').fill('Potrzebuję korpusu szafki z montażem');await click('[data-act=match]');assert(await p.locator('#assembly').isChecked())}
   if(sku==='panel'){await click('[data-act=plan]');assert.match(await p.locator('#notice').innerText(),/DXF/);await p.locator('#corrected').click()}
   if(sku==='uchwyt'){await p.locator('#prompt').fill('Potrzebuję uchwytu');await click('[data-act=match]');await p.locator('#point').check()}
   if(slot){await p.locator('#day').fill(new Date(Date.now()+19*86400000).toISOString().slice(0,10));await click('[data-slot="'+slot+'"]')}
   await click('[data-act=plan]');await click('[data-act=create]');
   for(const action of sequence.split(' '))await click('[data-step='+action+']');
   assert.equal(await p.locator('h1').innerText(),'Odebrano');
   assert(await p.locator('a[download]').evaluate(async a=>(await (await fetch(a.href)).text()).includes('svgdoc-collection')));
   console.log('PASS 360px',slug,sku,sequence,'SVGDoc');
   await ctx.close();
 }
 for(const slug of new Set(rows.map(r=>r[0]))){
    const c=await browser.newContext({serviceWorkers:'block',locale:'pl-PL'});
    let items;
    await c.route('**/*',async r=>{
      const u=new URL(r.request().url());if(u.origin!==portal)return r.abort();
      const response=await c.request.get(host+u.pathname+u.search,{maxRedirects:0});
      if(u.pathname.endsWith('/catalog'))items=(await response.json()).items;
      await r.fulfill({response});
    });
    const page=await c.newPage();page.setDefaultTimeout(6500);
    page.on('pageerror',e=>errors.push(e.name));
    await page.goto(portal+'/s/'+slug+'/app/');
    await page.locator('#prices34').click();
    await page.waitForFunction(()=>!document.querySelector('#prices34').disabled);
    const output=await page.locator('#prices34 + [role=status]').innerText();
    assert(items?.length&&items.every(x=>output.includes(x.name))&&output.includes('zł'));
    console.log('PASS intercepted shop origin → real loopback PHP catalog',slug,items.length);
    await c.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
