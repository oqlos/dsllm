// Optional real-browser test. Run on a fresh instance of tests/serve.sh with SW_CODE from bin/console.php code.
'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = 'http://127.0.0.1:8413';
const slugs=['kuchnie-poznan','cnc-lodz','serwis-gdansk'];
const errors=[];
async function download(page, selector) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()]);
    return {name:download.suggestedFilename(),mimeType:'image/svg+xml',buffer:fs.readFileSync(await download.path())};
}
async function account(browser, user, invitation) {
    const page=await browser.newPage({viewport:invitation?{width:390,height:844}:{width:980,height:820}});
    page.setDefaultTimeout(5000);
    page.on('pageerror', err=>errors.push(err.name));
    page.on('response', r=>{if(r.status()>=400)console.error(r.status(),new URL(r.url()).pathname.replace(/[a-zA-Z0-9_-]{20,}/g,'-id-'));});
    if(invitation) {
        await page.goto(invitation);
        await page.locator('#account a').click();
    } else await page.goto(base+'/auth/start');
    await page.locator('[name=password]').fill(process.env.SW_CODE);
    await page.locator('button[value="'+user+'"]').click();
    if(!invitation) {
        await page.waitForURL(/:8413\/\?signed/);
        await page.goto(base+'/?projects=1');
        await page.locator('.v-start').waitFor();
    }
    return page;
}
async function verify(page,file) {
    assert(await page.evaluate(async svg=>{
        const issuer=await (await fetch('/api/p1/projects/issuer')).json();
        return (await Secure30.verify(svg,issuer.publicKey)).trusted;
    },file.buffer.toString()));
}
async function standard(browser) {
    const page=await account(browser,'customer');
    assert.equal(await page.locator('.v-start a.v-demo').count(),3);
    const version=n=>page.locator('#vault29 .pill').filter({hasText:'Wersja pliku '+n}).waitFor();
    for(const slug of slugs) {
        const [editor]=await Promise.all([
            page.waitForEvent('popup'), page.locator('a[href="/s/'+slug+'/edit/"]').click()
        ]);
        editor.setDefaultTimeout(5000);
        await editor.locator('#cards22 .pick22').first().click();
        await editor.locator('#editorTabs22 [data-tab]').first().waitFor();
        assert.equal(new URL(editor.url()).pathname,'/s/'+slug+'/app/');
        await editor.close();
        const sample=await download(page,'.v-start a[href*="'+slug+'/demo"]');
        await verify(page,sample);
        await page.locator('#v-svg').setInputFiles(sample);
        await page.locator('[data-v29=import]').click();
        const title=page.locator('#v-title'), before=await title.inputValue();
        const files=await page.locator('.v-asset').count();
        await title.fill('Edycja '+slug);
        await page.locator('#v-notes').fill('Sprawdź wymiary');
        const png=await page.locator('.v-send').screenshot();
        await page.locator('#v-photo').setInputFiles({name:'Wynik.png',mimeType:'image/png',buffer:png});
        await page.locator('.v-send a[aria-disabled=true]').waitFor();
        await page.locator('#v-save button').click();
        await version(2);
        assert.equal(await title.inputValue(),'Edycja '+slug);
        assert.equal(await page.locator('.v-asset').count(),files+1);
        await verify(page,await download(page,'.v-send a'));
        await page.locator('.v-revisions summary').click();
        await page.locator('[data-v29=restore][data-revision="1"]').click();
        await page.locator('[data-v29=confirm]').click();
        await version(3);
        assert.equal(await title.inputValue(),before);
        await page.locator('[data-v29=list]').click();
        await page.locator('.v-start').waitFor();
        console.log('PASS',slug,'PWA editor/download/import/edit/PNG/signed export/restore');
    }
    await page.context().close();
}
const {randomUUID}=require('node:crypto');
const field=(p,k)=>p.locator('[data-e31="'+k+'"]');
const press=(p,k)=>field(p,k).click();
const revision=(p,n)=>field(p,'revision').filter({hasText:'Wersja '+n}).waitFor();
const fingerprint=async (p,k='fingerprint')=>(await field(p,k).textContent()).replace(/\s/g,'').toLowerCase();
async function peer(browser, markers, address) {
    const page=await account(browser,address?'customer3':'customer2',address);
    page.on('request',req=>{
       const data=[req.url(),req.postData()||''].join(' ');
       if(markers.some(value=>data.includes(value))) errors.push('private data sent');
    });
    if(!address) await press(page,'enter');
    const pwd=randomUUID();
    markers.push(pwd);
    await field(page,'password').fill(pwd);
    await field(page,'repeat').fill(pwd);
    const key=await download(page,'[data-e31=make]');
    assert(key.buffer.includes('SDC1.')&&!key.buffer.includes('<script')&&!key.buffer.includes('SDPUBLIC1.'));
    await press(page,'continue');
    return page;
}
async function sharing(browser,slug) {
    const name=randomUUID(), note=randomUUID(), edit=randomUUID(), markers=[name,note,edit];
    const owner=await peer(browser,markers);
    const ownerId=await fingerprint(owner);
    assert(/^[a-f0-9]{64}$/.test(ownerId));
    await owner.locator('[data-e31=sample][data-slug="'+slug+'"]').click();
    await revision(owner,1);
    await field(owner,'name').fill(name);
    await field(owner,'notes').fill(note);
    await press(owner,'save');
    await revision(owner,2);
    await press(owner,'invite');
    const address=await field(owner,'link').inputValue();
    assert(address.startsWith(base+'/?projects=1#private=')&&address.endsWith(ownerId));
    const guest=await peer(browser,markers,address);
    assert(await fingerprint(guest,'owner-fingerprint')===ownerId);
    const guestId=await fingerprint(guest);
    assert(guestId!==ownerId);
    await press(guest,'join');
    await field(guest,'refresh').waitFor();
    assert.equal(await field(guest,'open').count(),0);
    await press(owner,'refresh');
    assert(await fingerprint(owner,'request-fingerprint')===guestId);
    assert(await field(owner,'approve').isDisabled());
    await field(owner,'verified').check();
    await press(owner,'approve');
    await revision(owner,3);
    await press(guest,'refresh');
    await press(guest,'open');
    await revision(guest,3);
    assert((await field(guest,'history').innerText()).includes(note));
    assert.equal(await field(guest,'save').count(),0);
    await press(owner,'change');
    await revision(owner,4);
    await press(guest,'refresh');
    await revision(guest,4);
    await field(guest,'notes').fill(edit);
    await press(guest,'save');
    await revision(guest,5);
    await press(owner,'refresh');
    await revision(owner,5);
    assert((await field(owner,'history').innerText()).includes(edit));
    await press(owner,'change');
    await revision(owner,6);
    await press(owner,'revoke');
    await press(owner,'confirm-revoke');
    await revision(owner,7);
    const response=await guest.request.get(base+'/api/p1/private/'+address.split('#private=')[1].slice(0,32));
    assert([403,404].includes(response.status()));
    for (const p of [owner,guest]) {
       const storage=await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
       assert(!markers.some(value=>storage.includes(value)));
       await p.context().close();
    }
    console.log('PASS',slug,'E2EE two accounts, keys, request + approval, read, edit, revoke, 7 revisions');
}

(async()=>{
   assert(process.env.SW_CODE);
   const browser=await chromium.launch({executablePath:process.env.SW26_CHROMIUM||undefined,
      args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-software-rasterizer','--renderer-process-limit=2','--enable-low-end-device-mode','--disable-features=BackForwardCache','--no-proxy-server']});
   try {
      await standard(browser);
      if(!process.argv.includes('--standard'))for(const slug of slugs)await sharing(browser,slug);
      assert.deepEqual(errors,[]);
   } catch (e) {
      console.error(e.message.split('\n')[0].split('?')[0],e.stack.split('\n').filter(l=>l.includes('projects-browser.cjs')).join('\n'), errors);
      process.exitCode=1;
   } finally {await browser.close();}
})();

