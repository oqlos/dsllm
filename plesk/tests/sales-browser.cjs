// Optional UI test, launch on a clean tests/serve.sh instance with local SW_CODE.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = 'http://127.0.0.1:8411';
const errors = [];
let last;
function ui(page, action, id='') {
    last=page;
    return page.locator('[data-action="'+action+'"]'+(id?'[data-id="'+id+'"]':''));
}
async function account(browser) {
    const page=await browser.newPage({viewport:{width:420,height:880}});
    page.setDefaultTimeout(5000);
    page.on('pageerror', e=>errors.push(e.name));
    page.on('response', r=>{if(r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname.replace(/[a-zA-Z0-9_-]{16,}/g,'-id-')]);});
    return page;
}
async function authorize(page, user, entry) {
    last=page;
    if (entry) await page.locator(entry).first().click();
    else await page.goto(origin+'/auth/start');
    await page.locator('[name=password]').fill(process.env.SW_CODE);
    await page.locator('button[value="'+user+'"]').click();
    await page.waitForURL(origin+"/?**");
    await page.locator('#account [data-action=logout]').waitFor();
}
async function dash(page) {
    const data=await page.evaluate(async()=>await (await fetch('/api/p0/dashboard')).json());
    assert(Array.isArray(data.offers));
    return data;
}
async function order(browser,id,provider,n,amount) {
    const partner=await account(browser), actor='partner'+n, buyer='business'+n;
    await authorize(partner,actor);
    await authorize(partner,actor,'#screen a[href*="step_up=1"]');
    await ui(partner,'terms').click();
    await ui(partner,'newLink',id).click();
    const code=await ui(partner,'copy').getAttribute('data-id');
    const url=(await dash(partner)).links[0].url;
    assert.equal(url,origin+'/r/'+code);
    const client=await account(browser);
    last=client;
    await client.goto(url);
    await authorize(client,buyer,'#account a');
    await ui(client,'consent').click();
    await ui(client,'noConsent').waitFor();
    await ui(client,'offer').locator('button').click();
    await ui(client,'accept').click();
    await authorize(client,buyer,'#screen a[href*="step_up=1"]');
    await ui(client,'sign').locator('input[type=checkbox]').check();
    await ui(client,'sign').locator('button').click();
    await ui(client,'issue').click();
    await ui(client,'checkout').click();
    await client.waitForURL(origin+'/'+provider+'/*');
    await client.locator('button[value=pay]').click();
    await client.waitForURL(/:8411\/\?checkout/);
    await client.locator('#screen a[href*=":8412"]').waitFor();
    const orders=(await dash(client)).offers;
    assert.equal(orders.length,1);
    assert.equal(orders[0].status,'paid');
    await ui(partner,'tab','claims').click();
    await ui(partner,'document').locator('button').click();
    await ui(partner,'document').waitFor({state:'detached'});
    const data=await dash(partner),claim=data.commissions[0];
    assert.equal(data.commissions.length,1);
    assert.equal(claim.status,'documented');
    assert.equal(claim.amount_minor,amount);
    assert.equal(data.stats.paid,1);
    assert.equal(data.stats.visits,1);
    assert.equal(data.stats.clicks,1);
    assert.equal(data.stats.interactions,1);
    const admin=await account(browser);
    await authorize(admin,'admin');
    await authorize(admin,'admin','#screen a[href*="step_up=1"]');
    await ui(admin,'settle',claim.id).locator('button').click();
    await ui(admin,'settle',claim.id).waitFor({state:'detached'});
    assert.equal((await dash(partner)).commissions[0].status,'settled');
    for (const p of [client,partner,admin]) await p.context().close();
    console.log('PASS BROWSER SALES',id,provider,amount);
}
(async()=>{
    assert(process.env.SW_CODE);
    const browser=await chromium.launch({executablePath:process.env.SW26_CHROMIUM||undefined,
      args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-software-rasterizer','--renderer-process-limit=1','--enable-low-end-device-mode','--disable-features=BackForwardCache','--no-proxy-server']});
    try {
        await order(browser,'kitchen','stripe','',60000);
        await order(browser,'cnc','payu','2',90000);
        await order(browser,'service','p24','3',30000);
        assert.deepEqual(errors,[]);
    } catch (e) {
        console.error(e.message.split('\n')[0].split('?')[0],e.stack.split('\n').filter(l=>l.includes('sales-browser.cjs')).join('\n'), errors);
        if(last&&!last.isClosed())console.error((await last.locator('body').innerText()).slice(0,320).replace(/[a-zA-Z0-9_-]{16,}/g,'-id-'));
        process.exitCode=1;
    } finally {await browser.close();}
})();
